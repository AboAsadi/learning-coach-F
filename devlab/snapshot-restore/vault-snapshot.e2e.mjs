import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { browser } from '@wdio/globals';
import { evidenceFor, makeFixture, seed } from './fixture.mjs';
import { restoreSnapshot } from './restore.mjs';

import { captureArchive, plugin } from './capture.mjs';

describe('Learning Coach seeded Vault snapshot restoration', () => {
  it('restores two snapshots into fresh Vaults and verifies exact content', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.ok(process.env.DEVLAB_ROOT);
    const root = resolve(process.env.DEVLAB_ROOT);
    const runRoot = join(root, '.devlab-snapshot-fixture');
    const fixture = makeFixture(seed);
    const { actions, before, after, excluded } = fixture;
    const initial = await browser.executeObsidian(({ app }, id) => ({
      vaultPath: app.vault.adapter.getBasePath(),
      pluginVersion: app.plugins.getPlugin(id)?.manifest?.version
    }), plugin);
    assert.equal(initial.vaultPath, join(root, '.devlab-runtime', 'vault'));
    assert.match(initial.pluginVersion, /^\d+\.\d+\.\d+/);
    const a = await restoreSnapshot((await captureArchive(browser, 'vault')).bytes, join(runRoot, 'restored-before'), before);

    await browser.executeObsidian(async ({ app }, paths, contents) => {
      const file = name => {
        const f = app.vault.getAbstractFileByPath(name);
        if (!f) throw new Error('Expected synthetic document is missing');
        return f;
      };
      await app.vault.modify(file(paths.lesson), contents.lesson);
      await app.fileManager.renameFile(file(paths.canvas), paths.renamed);
      await app.vault.delete(file(paths.removed));
      await app.vault.create(paths.created, contents.created);
    }, actions, {
      lesson: after.get(actions.lesson).toString('utf8'),
      created: after.get(actions.created).toString('utf8')
    });

    const b = await restoreSnapshot((await captureArchive(browser, 'vault')).bytes, join(runRoot, 'restored-after'), after);
    assert.notEqual(a.archiveSha256, b.archiveSha256);
    for (const [file, bytes] of excluded) {
      assert.deepEqual(await readFile(join(initial.vaultPath, file)), bytes,
        'Excluded synthetic file changed on the source Vault');
    }
    await writeFile(join(root, '.devlab-reports', 'snapshot-restore.json'), JSON.stringify({
      schema: 1,
      seed,
      source: 'learning-coach-desktop-vault-command',
      pluginVersion: initial.pluginVersion,
      obsidianVersion: await browser.getObsidianVersion(),
      installerVersion: await browser.getObsidianInstallerVersion(),
      platform: process.platform,
      actions: ['capture', 'edit', 'rename', 'delete', 'create', 'capture'],
      excludedUnchanged: evidenceFor(excluded),
      before: a,
      after: b,
      result: 'PASS'
    }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  });
});
