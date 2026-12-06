import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash, createHmac } from 'node:crypto';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { makeTestDirectory, freePort, stopServer } from './helpers/runtime.mjs';

const digest = token => createHash('sha256').update(token).digest('hex');

test('database-backed owner/admin sessions work across handlers without reviving removed or expired tokens', async t => {
  const dir = makeTestDirectory(path.resolve('.local/session-reliability-'));
  const children = [];
  t.after(async () => { for (const child of children) await stopServer(child); });
  async function start() {
    const port = await freePort(), base = 'http://127.0.0.1:' + port;
    const child = spawn(process.execPath, ['tests/helpers/vercel-function-process.mjs'], {
      env: { ...process.env, VERCEL: '0', LOCAL_DATA_DIR: dir, PORT: String(port), NEARBY_DATABASE: 'sqlite', IMAGE_STORAGE: 'mock-cloudinary', SEED_SAMPLE_DATA: '0', COOKIE_SECURE: '0' },
      windowsHide: true, stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    });
    children.push(child);
    await new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => reject(Error('Session test startup timed out: ' + output)), 12000);
      child.stdout.on('data', c => { output += c; if (output.includes('harness ready')) { clearTimeout(timer); resolve(); } });
      child.stderr.on('data', c => { output += c; });
      child.once('error', reject);
      child.once('exit', code => { clearTimeout(timer); reject(Error('Session test exited: ' + code + ' ' + output)); });
    });
    return async (route, body, cookie = '') => {
      const response = await fetch(base + '/api/' + route, {
        ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
        headers: { Origin: base, 'Content-Type': 'application/json', Cookie: cookie },
      });
      return { status: response.status, data: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0], cookieHeader: response.headers.get('set-cookie') };
    };
  }
  const first = await start(), second = await start();
  const db = new DatabaseSync(path.join(dir, 'stock.sqlite')); t.after(() => db.close());
  const credentials = { email: 'sessions@fixture.invalid', password: 'owner-session-password' };
  const owner = await first('auth/signup', credentials); assert.equal(owner.status, 200);
  assert.match(owner.cookie, /^nearby_session=[a-f0-9]{64}$/);
  assert.match(owner.cookieHeader, /HttpOnly; SameSite=Lax/);
  const ownerId = owner.data.user.id;
  assert.equal((await second('session', null, owner.cookie)).data.user.id, ownerId);
  assert.equal((await first('owner', null, owner.cookie)).status, 200);
  assert.equal((await second('auth/logout', {}, owner.cookie)).status, 200);
  assert.equal((await first('owner', null, owner.cookie)).status, 401);
  const login = await first('auth/login', credentials); assert.equal(login.status, 200);
  db.prepare('UPDATE sessions SET expires_at=? WHERE id=?').run(new Date(Date.now() - 1000).toISOString(), digest(login.cookie.split('=')[1]));
  for (const call of [first, second, first]) assert.equal((await call('owner', null, login.cookie)).status, 401);
  assert.equal((await first('owner', null, 'nearby_session=invalid')).status, 401);

  // Existing four-part cookies stay compatible ONLY while their DB row is valid.
  const userHash = db.prepare('SELECT password_hash FROM users WHERE id=?').get(ownerId).password_hash;
  const issued = Date.now(), rand = 'legacy-fixture', sig = createHmac('sha256', 'nearbuy-session-secret-key-2026:' + userHash).update(`${rand}:${ownerId}:${issued}`).digest('hex');
  const legacyToken = `${rand}.${ownerId}.${issued}.${sig}`, legacyCookie = 'nearby_session=' + legacyToken;
  db.prepare('INSERT INTO sessions(id,user_id,expires_at) VALUES (?,?,?)').run(digest(legacyToken), ownerId, new Date(Date.now() + 60000).toISOString());
  assert.equal((await second('owner', null, legacyCookie)).status, 200);
  db.prepare('DELETE FROM sessions WHERE id=?').run(digest(legacyToken));
  assert.equal((await first('owner', null, legacyCookie)).status, 401);
  assert.equal(db.prepare('SELECT id FROM sessions WHERE id=?').get(digest(legacyToken)), undefined);

  const settings = JSON.parse(readFileSync(path.join(dir, 'security.json'), 'utf8'));
  const adminCredentials = { email: 'admin-sessions@fixture.invalid', password: 'admin-session-password' };
  assert.equal((await first('admin/setup', { ...adminCredentials, token: settings.setupToken })).status, 200);
  const admin = await first('admin/login', adminCredentials); assert.equal(admin.status, 200);
  assert.match(admin.cookie, /^nearby_admin=[a-f0-9]{64}$/);
  assert.match(admin.cookieHeader, /HttpOnly; SameSite=Strict/);
  assert.equal((await second('admin/dashboard', null, admin.cookie)).status, 200);
  assert.equal((await second('owner', null, admin.cookie)).status, 401);
  assert.equal((await second('admin/dashboard', null, login.cookie)).status, 401);
  db.prepare('UPDATE admin_sessions SET last_seen_at=?').run(new Date(Date.now() - 31 * 60000).toISOString());
  for (const call of [second, first, second]) assert.equal((await call('admin/dashboard', null, admin.cookie)).status, 401);
  const admin2 = await first('admin/login', adminCredentials);
  db.prepare('UPDATE admin_sessions SET expires_at=?').run(new Date(Date.now() - 1000).toISOString());
  for (const call of [first, second]) assert.equal((await call('admin/dashboard', null, admin2.cookie)).status, 401);
  const admin3 = await first('admin/login', adminCredentials);
  assert.equal((await second('admin/logout', {}, admin3.cookie)).status, 200);
  assert.equal((await first('admin/dashboard', null, admin3.cookie)).status, 401);

  const account = db.prepare('SELECT id,password_hash FROM admins').get();
  const adminSig = createHmac('sha256', 'nearbuy-session-secret-key-2026:' + account.password_hash).update(`${rand}:${account.id}:${issued}`).digest('hex');
  const oldAdmin = `${rand}.${account.id}.${issued}.${adminSig}`, oldAdminCookie = 'nearby_admin=' + oldAdmin;
  const now = new Date().toISOString();
  db.prepare('INSERT INTO admin_sessions(id,admin_id,created_at,last_seen_at,expires_at) VALUES (?,?,?,?,?)').run(digest(oldAdmin), account.id, now, now, new Date(Date.now() + 60000).toISOString());
  assert.equal((await second('admin/dashboard', null, oldAdminCookie)).status, 200);
  db.prepare('DELETE FROM admin_sessions WHERE id=?').run(digest(oldAdmin));
  for (const call of [first, second]) assert.equal((await call('admin/dashboard', null, oldAdminCookie)).status, 401);
  assert.equal(db.prepare('SELECT id FROM admin_sessions WHERE id=?').get(digest(oldAdmin)), undefined);
});
