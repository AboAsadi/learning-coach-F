import assert from 'node:assert/strict';
import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { browser } from '@wdio/globals';
import { evidenceFor, makeFixture, seed } from './fixture.mjs';
import { restoreSnapshot } from './restore.mjs';

import { captureArchive, plugin } from './capture.mjs';
import { generateVaultScenario } from './scenario-engine.mjs';

describe('Learning Coach seeded Vault snapshot restoration', () => {
  it('restores two snapshots into fresh Vaults and verifies exact content', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.ok(process.env.DEVLAB_ROOT);
    const root = resolve(process.env.DEVLAB_ROOT);
    const runRoot = join(root, '.devlab-snapshot-fixture');
    const fixture = makeFixture(seed);
    const { before, after, excluded } = fixture;
    const plan = generateVaultScenario(fixture);
    const trace = join(root, '.devlab-reports', 'scenario-trace.jsonl');
    const record = value => appendFile(trace, JSON.stringify(value) + '\n', { mode: 0o600 });
    await record({ seed, initial: evidenceFor(before), expected: evidenceFor(after),
      steps: plan.map(({ id, operation }) => ({ id, operation })) });
    const initial = await browser.executeObsidian(({ app }, id) => ({
      vaultPath: app.vault.adapter.getBasePath(),
      pluginVersion: app.plugins.getPlugin(id)?.manifest?.version
    }), plugin);
    assert.equal(initial.vaultPath, join(root, '.devlab-runtime', 'vault'));
    assert.match(initial.pluginVersion, /^\d+\.\d+\.\d+/);
    const a = await restoreSnapshot((await captureArchive(browser, 'vault')).bytes, join(runRoot, 'restored-before'), before);

    const completed = [];
    for (const step of plan) {
      try {
        await browser.executeObsidian(async ({ app }, action) => {
          const file = app.vault.getAbstractFileByPath(action.path);
          switch (action.operation) {
            case 'edit':
              if (!file) throw new Error('Missing synthetic edit source');
              await app.vault.modify(file, action.content);
              break;
            case 'rename':
              if (!file || app.vault.getAbstractFileByPath(action.target)) throw new Error('Invalid synthetic rename state');
              await app.fileManager.renameFile(file, action.target);
              break;
            case 'delete':
              if (!file) throw new Error('Missing synthetic delete source');
              await app.vault.delete(file);
              break;
            case 'create':
              if (file) throw new Error('Synthetic create target already exists');
              await app.vault.create(action.path, action.content);
              break;
            default:
              throw new Error('Unsupported synthetic scenario action');
          }
        }, step);
      } catch (error) {
        await record({ step: step.id, status: 'failed' }).catch(() => {});
        throw new Error('Vault scenario failed at ' + step.id, { cause: error });
      }
      completed.push(step.id);
      await record({ step: step.id, status: 'passed' });
    }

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
      actions: ['capture', ...plan.map(step => step.operation), 'capture'],
      completedSteps: completed,
      excludedUnchanged: evidenceFor(excluded),
      before: a,
      after: b,
      result: 'PASS'
    }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  });
});
