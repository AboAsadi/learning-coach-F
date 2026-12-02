import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { browser } from '@wdio/globals';
import { evidenceFor, makeFixture, seed } from './fixture.mjs';
import { restoreSnapshot } from './restore.mjs';

const plugin = 'markdown-learning-coach-v5';
const prefix = 'learning-coach-vault-';

async function captureArchive() {
  const downloads = await browser.executeObsidian(({ require }) => {
    const fs = require('node:fs');
    const path = require('node:path');
    const location = path.join(require('node:os').homedir(), 'Downloads');
    fs.mkdirSync(location, { recursive: true, mode: 0o700 });
    return location;
  });
  const listCompleted = () => browser.executeObsidian(({ require }, location, prefix) =>
    require('node:fs').readdirSync(location).filter(
      (name) => name.startsWith(prefix) && name.endsWith('.jsonl.gz')
    ), downloads, prefix);
  const old = new Set(await listCompleted());
  await browser.executeObsidianCommand(`${plugin}:capture-local-vault`);
  let added;
  await browser.waitUntil(async () => {
    added = (await listCompleted()).filter((name) => !old.has(name));
    return added.length > 0;
  }, { timeout: 20000, interval: 200, timeoutMsg: 'Vault command did not publish a completed local Snapshot' });
  assert.equal(added.length, 1, 'Expected exactly one completed snapshot for the command');
  assert.match(added[0], /^learning-coach-vault-[0-9TZ-]+-[a-f0-9]{12}\.jsonl\.gz$/);
  const file = join(downloads, added[0]);
  assert.equal(dirname(file), downloads);
  return readFile(file);
}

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
    const a = await restoreSnapshot(await captureArchive(), join(runRoot, 'restored-before'), before);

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

    const b = await restoreSnapshot(await captureArchive(), join(runRoot, 'restored-after'), after);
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
