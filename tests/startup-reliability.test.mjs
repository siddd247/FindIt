import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('application startup and owner reads contain no hardcoded shop-ownership repair', () => {
  const server = readFileSync('local/server.mjs', 'utf8');
  const ownerOffers = readFileSync('local/shop-offers.mjs', 'utf8');
  // The removed block ran before const helpers initialized and swallowed its error.
  const startup = server.slice(0, server.indexOf('async function rate('));
  assert.doesNotMatch(startup, /UPDATE\s+shops\s+SET\s+owner_id/i);
  for (const source of [server, ownerOffers]) {
    assert.doesNotMatch(source, /shop-009|research-hp-rehari|startsWith\('sid'\)|mietjammu/);
  }
});
