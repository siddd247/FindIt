import { performance } from 'node:perf_hooks';

const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const SEARCH_PATH = '/api/search?q=iphone';
const TARGET_URL = `${BASE_URL}${SEARCH_PATH}`;

const CONCURRENCY_LEVELS = [10, 50, 100];
const DURATION_MS = 10_000;
const BURST_IP = '10.0.99.99';
const BURST_REQUESTS = 25;

function ipForWorker(index) {
  const third = Math.floor(index / 254);
  const fourth = (index % 254) + 1;
  return `10.0.${third}.${fourth}`;
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

function summarize(label, elapsedMs, results) {
  const total = results.length;
  let ok2xx = 0;
  let rateLimited429 = 0;
  let errors = 0;
  const latencies = [];

  for (const r of results) {
    latencies.push(r.latencyMs);
    if (r.status >= 200 && r.status < 300) ok2xx++;
    else if (r.status === 429) rateLimited429++;
    else errors++;
  }

  latencies.sort((a, b) => a - b);
  const sum = latencies.reduce((acc, v) => acc + v, 0);
  const avg = total ? sum / total : 0;
  const p95 = percentile(latencies, 95);
  const throughput = elapsedMs > 0 ? (total / (elapsedMs / 1000)) : 0;

  return {
    label,
    total,
    ok2xx,
    rateLimited429,
    errors,
    throughput: throughput.toFixed(2),
    avgLatency: avg.toFixed(2),
    p95Latency: p95.toFixed(2)
  };
}

async function sendOne(ip) {
  const start = performance.now();
  try {
    const res = await fetch(TARGET_URL, {
      method: 'GET',
      headers: { 'X-Forwarded-For': ip }
    });
    await res.arrayBuffer();
    return { status: res.status, latencyMs: performance.now() - start };
  } catch {
    return { status: 0, latencyMs: performance.now() - start };
  }
}

async function runConcurrencyBenchmark(concurrency, durationMs) {
  const results = [];
  const start = performance.now();
  const deadline = start + durationMs;

  const workers = Array.from({ length: concurrency }, (_, i) => {
    const ip = ipForWorker(i);
    return (async () => {
      while (performance.now() < deadline) {
        results.push(await sendOne(ip));
      }
    })();
  });

  await Promise.all(workers);
  const elapsedMs = performance.now() - start;
  return summarize(String(concurrency), elapsedMs, results);
}

async function runBurstTest() {
  const start = performance.now();
  const results = await Promise.all(
    Array.from({ length: BURST_REQUESTS }, () => sendOne(BURST_IP))
  );
  const elapsedMs = performance.now() - start;
  return summarize(`Burst (${BURST_IP})`, elapsedMs, results);
}

function printMarkdownTable(rows) {
  const headers = [
    'Concurrency',
    'Total Requests',
    'Successful (2xx)',
    'Rate-Limited (429)',
    'Errors',
    'Throughput (Req/sec)',
    'Avg Latency (ms)',
    'P95 Latency (ms)'
  ];

  const dataRows = rows.map((r) => [
    r.label,
    String(r.total),
    String(r.ok2xx),
    String(r.rateLimited429),
    String(r.errors),
    r.throughput,
    r.avgLatency,
    r.p95Latency
  ]);

  const widths = headers.map((h, col) =>
    Math.max(h.length, ...dataRows.map((row) => row[col].length))
  );

  const formatRow = (cols) =>
    `| ${cols.map((c, i) => c.padEnd(widths[i])).join(' | ')} |`;

  const separator = `| ${widths.map((w) => '-'.repeat(w)).join(' | ')} |`;

  console.log('');
  console.log(formatRow(headers));
  console.log(separator);
  for (const row of dataRows) {
    console.log(formatRow(row));
  }
  console.log('');
}

async function main() {
  console.log(`Target: ${TARGET_URL}`);
  console.log(`Running ${CONCURRENCY_LEVELS.join(', ')} concurrent user benchmarks (${DURATION_MS / 1000}s each)...`);

  const rows = [];
  for (const concurrency of CONCURRENCY_LEVELS) {
    console.log(`-> Benchmarking ${concurrency} concurrent users...`);
    rows.push(await runConcurrencyBenchmark(concurrency, DURATION_MS));
  }

  console.log(`-> Running ${BURST_REQUESTS}-request burst test from ${BURST_IP}...`);
  rows.push(await runBurstTest());

  printMarkdownTable(rows);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
