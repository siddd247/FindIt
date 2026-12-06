import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createMockCloudinaryStorage, createApplicationImageStorage } from '../local/image-storage.mjs';

test('mock Cloudinary assets survive adapter recreation and cannot overwrite existing files', async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'nearbuy-cloudinary-mock-'));
  const file = '123e4567-e89b-12d3-a456-426614174000.jpg';
  const bytes = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  try {
    const first = createMockCloudinaryStorage({ directory: dir });
    const stored = await first.upload(bytes, file);
    assert.equal(first.provider, 'mock-cloudinary');
    assert.equal(stored.url, `/uploads/${file}`);
    assert.deepEqual(await first.read(file), bytes);
    const recreatedAfterRedeploy = createMockCloudinaryStorage({ directory: dir });
    assert.deepEqual(await recreatedAfterRedeploy.read(file), bytes);
    await assert.rejects(recreatedAfterRedeploy.upload(Buffer.from('different'), file), error => error.code === 'EEXIST');
    assert.deepEqual(await recreatedAfterRedeploy.read(file), bytes);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('hosted image selection requires complete Cloudinary configuration without fallback', () => {
  for (const env of [{ VERCEL: '1' }, { IMAGE_STORAGE: 'cloudinary' }, { VERCEL: '1', CLOUDINARY_CLOUD_NAME: 'fixture-cloud' }]) {
    assert.throws(() => createApplicationImageStorage({ env }), /required for Cloudinary storage/);
  }
  assert.throws(() => createApplicationImageStorage({ env: { VERCEL: '1', IMAGE_STORAGE: 'mock-cloudinary' } }), /Vercel requires persistent Cloudinary/);
  const storage = createApplicationImageStorage({ env: { VERCEL: '1', CLOUDINARY_CLOUD_NAME: 'fixture-cloud', CLOUDINARY_API_KEY: 'fixture-key', CLOUDINARY_API_SECRET: 'fixture-secret' } });
  assert.equal(storage.provider, 'cloudinary');
});

test('local application image selection retains filesystem upload and read APIs', async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'nearbuy-image-selection-'));
  try {
    const storage = createApplicationImageStorage({ directory: dir, env: { IMAGE_STORAGE: 'mock-cloudinary' } });
    const file = '123e4567-e89b-12d3-a456-426614174000.jpg', bytes = Buffer.from([255, 216, 255, 217]);
    assert.equal(storage.provider, 'mock-cloudinary');
    assert.equal((await storage.upload(bytes, file)).url, '/uploads/' + file);
    assert.deepEqual(await storage.read(file), bytes);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

