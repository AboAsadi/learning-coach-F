import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { browser } from '@wdio/globals';

const name = 'آموزش/بایگانی/تاریخچه ساختگی.md';
const expected = [
  '# Synthetic File Recovery v1\n\nآزمایش نسخهٔ اول\n',
  '# Synthetic File Recovery v2\n\nآزمایش نسخهٔ دوم\n'
];
const digest = value => createHash('sha256').update(value, 'utf8').digest('hex');

function nativeKey(encoded) {
  const { t, v, entries, length } = encoded;
  if ((t === 'number' && Number.isFinite(v)) || (t === 'string' && typeof v === 'string')) return v;
  if (t === 'Array' && entries.length === length && entries.every(([index], position) => index === position)) {
    return entries.map(([, value]) => nativeKey(value));
  }
  throw new Error('Unsupported key in synthetic archive');
}

describe('Archived File Recovery records in a second native Obsidian profile', () => {
  it('imports the verified native records into an empty IndexedDB and reads them after reopening it', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    const root = resolve(process.env.DEVLAB_ROOT);
    const vault = join(root, '.devlab-native-import', 'vault');
    await assert.rejects(lstat(join(vault, name)), { code: 'ENOENT' });
    const archive = join(root, '.devlab-snapshot-fixture', 'native-recovery-source.jsonl.gz');
    const plugin = join(root, 'plugin', 'markdown-learning-coach-6.4.1');
    const { verifySnapshotArchive } = await import(pathToFileURL(join(plugin, 'tools', 'verify-snapshot.mjs')).href);
    const { encodeStructured } = (await import(pathToFileURL(join(plugin, 'src', 'recovery-forensics.cjs')).href)).default;
    const verified = await verifySnapshotArchive(archive);
    const source = JSON.parse(await readFile(join(root, '.devlab-reports', 'core-recovery-restore.json'), 'utf8'));
    assert.equal(verified.valid, true);
    assert.equal(verified.mode, 'recovery');
    assert.equal(verified.compressed_sha256, source.archiveSha256);
    const records = gunzipSync(await readFile(archive), { maxOutputLength: 2 * 1024 * 1024 })
      .toString('utf8').trimEnd().split('\n').map(line => JSON.parse(line));
    const schema = records[0].recovery_database.object_stores.find(store => store.name === 'backups');
    assert.ok(schema?.idb_count_verified);
    const history = records.filter(record => record.type === 'file_recovery_snapshot' && record.relative_path === name)
      .sort((a, b) => a.original.ts - b.original.ts);
    assert.equal(history.length, 2);
    const rows = [];
    for (const [index, record] of history.entries()) {
      assert.equal(record.source_scope, 'current_vault');
      assert.equal(record.idb_store, 'backups');
      assert.equal(record.original_format, 'json_projection');
      assert.deepEqual(await encodeStructured(record.original), record.idb_value);
      const absoluteSource = join(root, '.devlab-runtime', 'vault', name);
      assert.ok([name, absoluteSource].includes(record.original.path));
      const targetPath = record.original.path === name ? name : join(vault, name);
      assert.equal(record.original.data, expected[index]);
      assert.equal(record.text_sha256, digest(expected[index]));
      rows.push({ value: { ...record.original, path: targetPath }, key: nativeKey(record.idb_primary_key.root) });
    }

    const result = await browser.executeObsidian(async ({ app }, expectedVault, filename, data, sourceSchema, origin) => {
      if (app.vault.adapter.getBasePath() !== expectedVault || app.vault.getAbstractFileByPath(filename)) {
        throw new Error('Import target is not the expected empty synthetic Vault');
      }
      if (window.location.origin !== origin || localStorage.getItem('devlab.synthetic.recovery.source') !== null) {
        throw new Error('Destination profile has the wrong origin or retained the source profile marker');
      }
      const request = pending => typeof pending?.then === 'function' ? pending : new Promise((ok, fail) => {
        pending.onsuccess = () => ok(pending.result);
        pending.onerror = () => fail(pending.error);
      });
      const txDone = tx => tx.done ?? new Promise((ok, fail) => {
        tx.oncomplete = ok;
        tx.onabort = () => fail(tx.error ?? new Error('IndexedDB write transaction aborted'));
      });
      const original = await app.internalPlugins.plugins['file-recovery'].instance.db;
      const tx = original.transaction('backups', 'readwrite');
      const store = tx.objectStore('backups');
      const before = await request(store.count());
      if (before !== 0 || JSON.stringify(store.keyPath) !== JSON.stringify(sourceSchema.key_path) ||
          store.autoIncrement !== sourceSchema.auto_increment) throw new Error('Unexpected IndexedDB contents or schema');
      const indexNames = Array.from(store.indexNames);
      if (indexNames.length !== sourceSchema.indexes.length || sourceSchema.indexes.some(index => {
        if (!indexNames.includes(index.name)) return true;
        const target = store.index(index.name);
        return JSON.stringify(target.keyPath) !== JSON.stringify(index.key_path) ||
          target.unique !== index.unique || target.multiEntry !== index.multi_entry;
      })) throw new Error('File Recovery index schema changed');
      const finished = txDone(tx);
      const keys = await Promise.all(data.map(row => request(store.keyPath === null ? store.add(row.value, row.key) : store.add(row.value))));
      await finished;
      const reopened = await request(window.indexedDB.open(original.name, original.version));
      try {
        const verification = reopened.transaction('backups', 'readonly').objectStore('backups');
        const [values, readKeys] = await Promise.all([
          Promise.all(keys.map(key => request(verification.get(key)))), request(verification.getAllKeys())
        ]);
        return { before, keys, readKeys, values, dbVersion: reopened.version };
      } finally {
        reopened.close();
      }
    }, vault, name, rows, schema, source.storageOrigin);

    assert.equal(result.before, 0);
    assert.equal(result.dbVersion, records[0].recovery_database.database_version);
    assert.deepEqual(new Set(result.readKeys.map(key => JSON.stringify(key))),
      new Set(result.keys.map(key => JSON.stringify(key))));
    if (schema.key_path === null) assert.deepEqual(result.keys, rows.map(row => row.key));
    assert.deepEqual(result.values, rows.map(row => row.value));

    await browser.executeObsidian(async ({ app }, filename, content) => {
      await app.vault.create(filename, content);
    }, name, result.values[0].data);
    assert.equal(await readFile(join(vault, name), 'utf8'), expected[0]);
    await writeFile(join(root, '.devlab-reports', 'native-import', 'indexeddb-restore.json'), JSON.stringify({
      schema: 1, result: 'PASS', sourceArchiveSha256: verified.compressed_sha256,
      obsidianVersion: await browser.getObsidianVersion(), installerVersion: await browser.getObsidianInstallerVersion(),
      databaseVersion: result.dbVersion, initialRecordCount: result.before, reopenedRecordCount: result.readKeys.length,
      timestampsPreserved: true, distinctProfile: true, nativeRevisions: result.values.map(value => digest(value.data)),
      restoredNoteSha256: digest(await readFile(join(vault, name), 'utf8'))
    }, null, 2) + '\n', { flag: 'wx' });
  });
});
