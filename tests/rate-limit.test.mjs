process.env.ENABLE_RATE_LIMIT = '1';
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createRateLimiter, applicationHandler } from '../local/server.mjs';

function mockReq({ method = 'GET', url = '/api/runtime', ip = '10.0.0.1', headers = {} } = {}) {
 const req = new EventEmitter();
 req.method = method;
 req.url = url;
 req.headers = { host: '127.0.0.1:3000', ...headers };
 req.socket = { remoteAddress: ip };
 req[Symbol.asyncIterator] = async function* () {};
 return req;
}

function mockRes() {
 const res = {
  statusCode: 200,
  headers: {},
  body: '',
  headersSent: false,
  setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
  writeHead(status, hdrs = {}) {
   this.statusCode = status;
   for (const [k, v] of Object.entries(hdrs)) this.headers[k.toLowerCase()] = v;
   this.headersSent = true;
  },
  end(chunk = '') {
   this.body += chunk ? String(chunk) : '';
  }
 };
 return res;
}

test('sliding-window rate limiter allows up to 60 read/min and 15 write/min per IP + bucket', () => {
 let nowMs = 1_000_000;
 const limiter = createRateLimiter({ now: () => nowMs });

 for (let i = 0; i < 60; i++) {
  if (i > 0 && i % 15 === 0) nowMs += 2500;
  const r = limiter.check('192.168.1.10', 'read');
  assert.equal(r.allowed, true, `read request ${i + 1} should be allowed`);
 }
 nowMs += 2500;
 const read61 = limiter.check('192.168.1.10', 'read');
 assert.equal(read61.allowed, false);
 assert.equal(read61.status, 429);
 assert.ok(read61.retryAfter >= 1);

 // Write bucket for the same IP is independent
 nowMs += 2500;
 for (let i = 0; i < 15; i++) {
  if (i > 0 && i % 10 === 0) nowMs += 2500;
  const w = limiter.check('192.168.1.10', 'write');
  assert.equal(w.allowed, true, `write request ${i + 1} should be allowed`);
 }
 const write16 = limiter.check('192.168.1.10', 'write');
 assert.equal(write16.allowed, false);
 assert.equal(write16.status, 429);

 // Sliding window expires after 60s
 nowMs += 61_000;
 assert.equal(limiter.check('192.168.1.10', 'read').allowed, true);
 assert.equal(limiter.check('192.168.1.10', 'write').allowed, true);
});

test('burst spam (>15 requests in 2s) blocks only that IP for 5 minutes and reports stats', () => {
 let nowMs = 2_000_000;
 const limiter = createRateLimiter({ now: () => nowMs });

 for (let i = 0; i < 15; i++) {
  assert.equal(limiter.check('203.0.113.5', 'read').allowed, true);
 }
 // 16th request within 2 seconds triggers 5-minute block
 const blocked = limiter.check('203.0.113.5', 'read');
 assert.equal(blocked.allowed, false);
 assert.equal(blocked.status, 429);
 assert.equal(blocked.reason, 'burst_spam');
 assert.equal(blocked.retryAfter, 300);

 // Other IPs remain completely unaffected
 assert.equal(limiter.check('203.0.113.6', 'read').allowed, true);

 const stats = limiter.getStats();
 assert.equal(stats.totalAllowedRequests, 16);
 assert.equal(stats.suspiciousHitCounts.total, 1);
 assert.equal(stats.suspiciousHitCounts.byIp['203.0.113.5'], 1);
 assert.equal(stats.activeBlockedIps.length, 1);
 assert.equal(stats.activeBlockedIps[0].ip, '203.0.113.5');
 assert.equal(stats.activeBlockedIps[0].reason, 'burst_spam');

 // Still blocked at 4m59s, unblocked at 5m
 nowMs += 299_000;
 assert.equal(limiter.check('203.0.113.5', 'read').allowed, false);
 nowMs += 1_000;
 assert.equal(limiter.check('203.0.113.5', 'read').allowed, true);
 assert.equal(limiter.getStats().activeBlockedIps.length, 0);
});

test('repeated violations (3 within 2 minutes) block only that IP for 5 minutes', () => {
 let nowMs = 3_000_000;
 const limiter = createRateLimiter({ now: () => nowMs });

 for (let i = 0; i < 15; i++) {
  if (i === 10) nowMs += 2500;
  assert.equal(limiter.check('198.51.100.7', 'write').allowed, true);
 }
 // Violation 1 & 2 (spaced out so not burst spam)
 nowMs += 2500;
 const v1 = limiter.check('198.51.100.7', 'write');
 assert.equal(v1.allowed, false);
 assert.equal(v1.blocked, false);

 nowMs += 2500;
 const v2 = limiter.check('198.51.100.7', 'write');
 assert.equal(v2.allowed, false);
 assert.equal(v2.blocked, false);

 // Violation 3 triggers 5-minute block
 nowMs += 2500;
 const v3 = limiter.check('198.51.100.7', 'write');
 assert.equal(v3.allowed, false);
 assert.equal(v3.blocked, true);
 assert.equal(v3.reason, 'repeated_violations');
 assert.equal(v3.retryAfter, 300);

 // Other IP is unaffected
 assert.equal(limiter.check('198.51.100.8', 'write').allowed, true);
});

test('HTTP middleware allows normal traffic, blocks burst spam with 429 + Retry-After, and protects admin stats', async () => {
 // Unauthenticated request to /api/admin/rate-limit-stats is rejected
 const unauthRes = mockRes();
 await applicationHandler(mockReq({ method: 'GET', url: '/api/admin/rate-limit-stats', ip: '10.10.0.99' }), unauthRes);
 assert.ok([401, 403].includes(unauthRes.statusCode), `expected 401/403, got ${unauthRes.statusCode}`);

 // Normal traffic passes
 for (let i = 0; i < 15; i++) {
  const res = mockRes();
  await applicationHandler(mockReq({ method: 'GET', url: '/api/runtime', ip: '10.10.0.1' }), res);
  assert.equal(res.statusCode, 200, `normal request ${i + 1} should return 200`);
 }

 // 16th request in <2s triggers 429 with Retry-After header
 const spamRes = mockRes();
 await applicationHandler(mockReq({ method: 'GET', url: '/api/runtime', ip: '10.10.0.1' }), spamRes);
 assert.equal(spamRes.statusCode, 429);
 assert.ok(Number(spamRes.headers['retry-after']) >= 1, 'Retry-After header must be present');

 // Different IP still succeeds
 const otherRes = mockRes();
 await applicationHandler(mockReq({ method: 'GET', url: '/api/runtime', ip: '10.10.0.2' }), otherRes);
 assert.equal(otherRes.statusCode, 200);
});
