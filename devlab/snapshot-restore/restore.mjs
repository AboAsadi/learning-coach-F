import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { evidenceFor, sha256, writeVault } from './fixture.mjs';

export async function readVault(directory, relative = '') {
  const files = new Map();
  for (const entry of await readdir(join(directory, relative), { withFileTypes: true })) {
    const name = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      for (const [path, bytes] of await readVault(directory, name)) files.set(path, bytes);
    } else {
      assert.ok(entry.isFile(), 'Unexpected restored filesystem entry');
      files.set(name, await readFile(join(directory, name)));
    }
  }
  return files;
}

// Only the paths in the deterministic fixture are eligible for restoration.
export async function restoreSnapshot(compressed, directory, expected) {
  const lines = gunzipSync(compressed, { maxOutputLength: 2 * 1024 * 1024 })
    .toString('utf8').trimEnd().split('\n');
  const records = lines.map(line => JSON.parse(line));
  const header = records.shift();
  const footer = records.pop();
  assert.equal(header?.type, 'header');
  assert.equal(header?.mode, 'vault');
  assert.match(header.schema, /^learning-coach-local-snapshot-v[12]$/);
  for (const record of records) {
    assert.ok(['file', 'folder', 'graph_edge'].includes(record.type), 'Unexpected Vault snapshot record');
  }
  assert.equal(footer?.type, 'footer');
  assert.equal(footer.schema, header.schema);
  assert.equal(footer.stream_sha256, sha256(lines.slice(0, -1).join('\n') + '\n'));
  const payloads = new Map();
  for (const record of records.filter(record => record.type === 'file')) {
    assert.ok(expected.has(record.path), 'Archive has an unexpected file');
    assert.ok(!payloads.has(record.path), 'Archive has a duplicate file');
    const bytes = Buffer.from(record.base64, 'base64');
    assert.equal(bytes.length, record.bytes);
    assert.equal(sha256(bytes), record.sha256);
    payloads.set(record.path, bytes);
  }
  assert.equal(footer.counts?.files, expected.size);
  assert.deepEqual(evidenceFor(payloads), evidenceFor(expected), 'Archive differs from independent ground truth');

  await writeVault(directory, payloads);
  const restored = await readVault(directory);
  assert.deepEqual(restored, expected, 'Restored bytes and paths differ from the expected snapshot');
  return {
    archiveSha256: sha256(compressed),
    restored: evidenceFor(restored),
    files: restored.size
  };
}
