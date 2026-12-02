import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import transport from '../../plugin/markdown-learning-coach-6.4.1/src/telemetry-state-store.cjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const seeds = ['lc-outbox-01', 'lc-outbox-02', 'lc-outbox-03'];

function makeOutbox(seed) {
  const identity = {
    schema_version: '4.0.0', transport_version: 4, participant_id: 'synthetic-' + seed,
    session_id: seed, status: 'pending', session_closed: false, next_chunk_id: 1,
    chunks: [], bundle: null, metadata: null, attempt_count: 2, next_retry_at_ms: 123000
  };
  const vault = 'synthetic-vault-' + seed;
  const contents = new Map();
  let q = 1;
  function chunk(number) {
    const id = String(number).padStart(8, '0');
    const count = 2 + Number.parseInt(hash(`${seed}:${id}`).slice(0, 1), 16) % 4;
    const records = Array.from({ length: count }, () => {
      const current = q++;
      return { q: current, event_id: hash(`${seed}:${current}`), kind: 'synthetic-lesson' };
    });
    const file = id + '.pkt4.gz';
    // Opaque local payloads for the metadata store. The production packet codec is outside this rehearsal.
    const bytes = gzipSync(records.map(value => JSON.stringify(value)).join('\n') + '\n');
    contents.set(file, bytes);
    return {
      id, file, sha256: hash(bytes), bytes: bytes.length, first_q: records[0].q,
      last_q: records.at(-1).q, event_count: count, codec: 'pkm-v4-bin1', acked: number % 3 === 0
    };
  }
  const chunks = Array.from({ length: 8 }, (_, i) => chunk(i + 1));
  return { vault, identity, contents, chunks, chunk };
}

async function temp(t) {
  const directory = await mkdtemp(join(tmpdir(), 'lc-outbox-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

for (const seed of seeds) {
  test(`reopens the seeded ${seed} metadata migration without losing pending bytes`, async t => {
    const directory = await temp(t);
    const stateFile = join(directory, 'state.json');
    const { vault, identity, contents, chunks, chunk } = makeOutbox(seed);
    const legacy = { ...identity, chunks, next_chunk_id: 9 };
    const exactLegacy = JSON.stringify(legacy) + '\n';
    await writeFile(stateFile, exactLegacy);
    for (const [file, bytes] of contents) await writeFile(join(directory, file), bytes);

    assert.deepEqual(await transport.read(stateFile, identity, vault), legacy);
    assert.deepEqual(await transport.read(stateFile, identity, vault), legacy);
    const backup = stateFile + '.legacy-' + hash('present:' + exactLegacy);
    assert.equal(await readFile(backup, 'utf8'), exactLegacy);
    assert.ok((await readFile(stateFile, 'utf8')).startsWith(transport.MARK));

    const sending = await transport.read(stateFile, identity, vault);
    const sealing = await transport.read(stateFile, identity, vault);
    const ninth = chunk(9);
    await writeFile(join(directory, ninth.file), contents.get(ninth.file), { flag: 'wx' });
    sealing.chunks.push(ninth);
    sealing.next_chunk_id = 10;
    sending.chunks[0].acked = true;
    await transport.write(stateFile, sealing, vault);
    await transport.write(stateFile, sending, vault);

    const want = [{ ...chunks[0], acked: true }, ...chunks.slice(1), ninth];
    const current = await transport.read(stateFile, identity, vault);
    assert.deepEqual(current.chunks, want);
    assert.equal(current.next_chunk_id, 10);
    assert.equal(current.participant_id, identity.participant_id);
    assert.equal(current.next_retry_at_ms, identity.next_retry_at_ms);

    for (const record of want) {
      const bytes = await readFile(join(directory, record.file));
      assert.deepEqual(bytes, contents.get(record.file));
      assert.equal(hash(bytes), record.sha256);
    }
    const originalDatabase = transport.dbFile(stateFile);
    for (const suffix of ['-wal', '-shm', '-journal']) {
      await assert.rejects(lstat(originalDatabase + suffix), { code: 'ENOENT' });
    }
    const copy = join(directory, 'inspection.sqlite3');
    await copyFile(originalDatabase, copy);
    const db = new DatabaseSync(copy, { readOnly: true });
    try {
      assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
      assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
      assert.deepEqual(db.prepare('SELECT id, sha256, acked FROM chunks ORDER BY id').all()
        .map(row => [row.id, row.sha256, row.acked]),
      want.map(row => [row.id, row.sha256, Number(row.acked)]));
    } finally {
      db.close();
    }
    t.diagnostic(`seed=${seed} migrated=${chunks.length} preserved=${want.length} pending=${want.filter(r => !r.acked).length}`);
  });
}

test('duplicate legacy chunk IDs fail before SQLite publication or replacement of the legacy JSON', async t => {
  const directory = await temp(t);
  const stateFile = join(directory, 'state.json');
  const { identity, vault, chunks } = makeOutbox(seeds[0]);
  const raw = JSON.stringify({ ...identity, next_chunk_id: 9, chunks: [...chunks, chunks[0]] });
  await writeFile(stateFile, raw);
  await assert.rejects(transport.read(stateFile, identity, vault), /telemetry_sqlite_invalid_chunk/);
  assert.equal(await readFile(stateFile, 'utf8'), raw);
  await assert.rejects(lstat(transport.dbFile(stateFile)), { code: 'ENOENT' });
});
