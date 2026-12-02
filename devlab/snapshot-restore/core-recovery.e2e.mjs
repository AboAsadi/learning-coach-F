import assert from 'node:assert/strict';
import { lstat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { browser } from '@wdio/globals';
import { captureArchive, plugin } from './capture.mjs';
import { evidenceFor, seed, sha256, writeVault } from './fixture.mjs';
import { readVault } from './restore.mjs';

const relative = 'آموزش/بایگانی/تاریخچه ساختگی.md';
const versions = [
  '# Synthetic File Recovery v1\n\nآزمایش نسخهٔ اول\n',
  '# Synthetic File Recovery v2\n\nآزمایش نسخهٔ دوم\n'
];

describe('Native File Recovery in the synthetic desktop profile', () => {
  it('restores two native historical note versions after deleting the source', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.ok(process.env.DEVLAB_ROOT);
    const root = resolve(process.env.DEVLAB_ROOT);
    const vault = join(root, '.devlab-runtime', 'vault');
    const fact = await browser.executeObsidian(async ({ app }, expectedVault, id) => {
      if (app.vault.adapter.getBasePath() !== expectedVault) return { disposable: false };
      if (localStorage.getItem('devlab.synthetic.recovery.source') !== null) throw new Error('Source profile reused');
      localStorage.setItem('devlab.synthetic.recovery.source', 'only-in-source');
      const core = app.internalPlugins.plugins['file-recovery']?.instance;
      const db = await core?.db;
      return {
        disposable: true,
        storageOrigin: window.location.origin,
        nativeWriter: typeof core?.forceAdd === 'function',
        backups: Boolean(db && Array.from(db.objectStoreNames).includes('backups')),
        pluginVersion: app.plugins.getPlugin(id)?.manifest?.version
      };
    }, vault, plugin);
    const { storageOrigin, ...native } = fact;
    assert.match(storageOrigin, /^app:\/\//);
    assert.deepEqual({ ...native, pluginVersion: Boolean(native.pluginVersion) }, {
      disposable: true, nativeWriter: true, backups: true, pluginVersion: true
    });

    await browser.executeObsidian(async ({ app }, name, content) => {
      if (app.vault.getAbstractFileByPath(name)) throw new Error('Existing synthetic history fixture');
      const file = await app.vault.create(name, content);
      const core = app.internalPlugins.plugins['file-recovery'].instance;
      await core.forceAdd(file.path, await app.vault.read(file));
    }, relative, versions[0]);
    await browser.executeObsidian(async ({ app }, name, content) => {
      const file = app.vault.getAbstractFileByPath(name);
      await app.vault.modify(file, content);
      const core = app.internalPlugins.plugins['file-recovery'].instance;
      await core.forceAdd(file.path, await app.vault.read(file));
      await app.vault.delete(file);
    }, relative, versions[1]);
    await assert.rejects(lstat(join(vault, relative)), { code: 'ENOENT' });

    const archive = await captureArchive(browser, 'recovery');
    const tool = join(root, 'plugin', 'markdown-learning-coach-6.4.1', 'tools', 'verify-snapshot.mjs');
    const { verifySnapshotArchive } = await import(pathToFileURL(tool).href);
    const check = await verifySnapshotArchive(archive.file);
    assert.equal(check.valid, true);
    assert.equal(check.mode, 'recovery');
    assert.equal(check.compressed_sha256, sha256(archive.bytes));
    await writeFile(join(root, '.devlab-snapshot-fixture', 'native-recovery-source.jsonl.gz'),
      archive.bytes, { flag: 'wx', mode: 0o600 });
    const lines = gunzipSync(archive.bytes, { maxOutputLength: 2 * 1024 * 1024 }).toString('utf8').trimEnd().split('\n');
    const history = lines.map(line => JSON.parse(line))
      .filter(record => record.type === 'file_recovery_snapshot' && record.relative_path === relative)
      .sort((left, right) => left.original.ts - right.original.ts);
    assert.equal(history.length, versions.length, 'Native IndexedDB archive did not retain both note revisions');
    assert.ok(history[0].original.ts < history[1].original.ts);
    const restored = [];
    for (const [index, record] of history.entries()) {
      assert.equal(record.source_scope, 'current_vault');
      assert.equal(record.original.data, versions[index]);
      const reference = new Map([[relative, Buffer.from(versions[index], 'utf8')]]);
      const destination = join(root, '.devlab-snapshot-fixture', 'restored-native-' + index);
      await writeVault(destination, new Map([[relative, Buffer.from(record.original.data, 'utf8')]]));
      const output = await readVault(destination);
      assert.deepEqual(output, reference);
      assert.equal(record.text_sha256, evidenceFor(output)[0].sha256);
      restored.push(evidenceFor(output)[0]);
    }
    await writeFile(join(root, '.devlab-reports', 'core-recovery-restore.json'), JSON.stringify({
      schema: 1, seed, source: 'native-file-recovery-indexeddb', pluginVersion: fact.pluginVersion,
      obsidianVersion: await browser.getObsidianVersion(),
      installerVersion: await browser.getObsidianInstallerVersion(),
      archiveSha256: check.compressed_sha256, sourceDeleted: true, restored, result: 'PASS',
      storageOrigin: fact.storageOrigin
    }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  });
});
