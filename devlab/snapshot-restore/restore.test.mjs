import assert from 'node:assert/strict';
import { lstat, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { evidenceFor, makeFixture, sha256 } from './fixture.mjs';
import { restoreSnapshot } from './restore.mjs';
import { generateVaultScenario, transition } from './scenario-engine.mjs';

function archive(files) {
  const schema = 'learning-coach-local-snapshot-v2';
  const lines = [
    { type: 'header', mode: 'vault', schema },
    ...[...files].map(([path, value]) => ({
      type: 'file', path, bytes: value.length, sha256: sha256(value), base64: value.toString('base64')
    }))
  ].map(item => JSON.stringify(item)).join('\n') + '\n';
  const footer = { type: 'footer', schema, counts: { files: files.length }, stream_sha256: sha256(lines) };
  return gzipSync(lines + JSON.stringify(footer) + '\n');
}

test('replays a seed and restores exact synthetic UTF-8 paths and content', async (t) => {
  const parent = await mkdtemp(join(tmpdir(), 'lc-snapshot-test-'));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const fixture = makeFixture();
  assert.deepEqual(makeFixture(), fixture);
  assert.notDeepEqual(makeFixture('other-seed').before, fixture.before);
  for (const [label, expected] of [['before', fixture.before], ['after', fixture.after]]) {
    const result = await restoreSnapshot(archive([...expected]), join(parent, label), expected);
    assert.deepEqual(result.restored, evidenceFor(expected));
  }
});

test('rejects repeated, unknown, missing and corrupt data before creating a restore destination', async (t) => {
  const parent = await mkdtemp(join(tmpdir(), 'lc-snapshot-test-'));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const expected = makeFixture().before;
  const files = [...expected];
  const clean = archive(files);
  for (const [i, artifact] of [
    archive([...files, files[0]]),
    archive([...files.slice(1), ['unexpected.md', Buffer.from('synthetic')]]),
    archive(files.slice(1)),
    clean.subarray(0, clean.length - 4)
  ].entries()) {
    const destination = join(parent, `rejected-${i}`);
    await assert.rejects(restoreSnapshot(artifact, destination, expected));
    await assert.rejects(lstat(destination), { code: 'ENOENT' });
  }
});

test('generates and replays bounded Vault state transitions across seeds', () => {
  const orders = new Set();
  for (let index = 0; index < 16; index++) {
    const fixture = makeFixture('sequence-' + index);
    const plan = generateVaultScenario(fixture);
    assert.deepEqual(generateVaultScenario(fixture), plan);
    const model = new Map(fixture.before);
    for (const step of plan) transition(model, step);
    assert.deepEqual(evidenceFor(model), evidenceFor(fixture.after));
    assert.equal(plan.length, 8);
    orders.add(plan.map(step => step.id).join('/'));
  }
  assert.ok(orders.size >= 8, 'Seeds should exercise different legal action orders');
  assert.throws(() => transition(new Map(), { operation: 'delete', path: 'absent.md' }), /existing path/);
  assert.throws(() => transition(new Map(), { operation: 'unsupported', path: 'absent.md' }), /Unsupported/);
});
