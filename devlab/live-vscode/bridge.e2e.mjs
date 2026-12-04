import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { $, browser } from '@wdio/globals';

const root = process.env.DEVLAB_ROOT;
const require = createRequire(import.meta.url);
const bridge = require(join(root, 'extensions', 'learning-coach-vscode', 'bridge.cjs'));
const out = join(root, '.devlab-reports', 'live-vscode');
const plugin = 'markdown-learning-coach-v5';
const launcher = '.mlh-launch[data-course-id="git-vscode-live"]';
const practiceButton = text => `//div[@class='mlv-controls']/button[normalize-space(.)='${text}']`;
async function click(locator) {
  const element = await $(locator);
  await element.waitForClickable({ timeout: 10000 });
  await element.click();
}
async function progress() {
  return browser.executeObsidian(({ app }, id) => {
    const controller = app.plugins.getPlugin(id)?.controller;
    return controller ? {
      course: controller.courseDefinition.id, lesson: controller.lesson.id,
      session: controller.state.vscodePracticeId, completed: controller.state.completed,
    } : null;
  }, plugin);
}

describe('Real Obsidian and VS Code practice bridge', () => {
  it('exchanges lesson goals and actual Git evidence across both desktop applications', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    await mkdir(out, { recursive: true });
    await browser.executeObsidianCommand(`${plugin}:open-course-library`);
    for (const id of ['git-vscode', 'git-terminal']) {
      assert.equal(await $(`.mlh-launch[data-course-id="${id}"]`).isExisting(), true);
    }
    await click(launcher);
    await click(practiceButton('آماده‌کردن پوشهٔ تمرینی'));
    await browser.waitUntil(async () => Boolean((await progress())?.session));
    const { session: id } = await progress();
    const session = await bridge.openSession(id);
    await browser.waitUntil(async () => await bridge.readGoal(session).catch(() => null) === 'initialize');
    assert.equal(await bridge.readStatus(session), null);

    // Drive the real VS Code app with a disposable profile. Use precisely the
    // folder encoded in the production launch URL, without a desktop default handler.
    const uri = new URL(bridge.codeUri(session));
    assert.deepEqual([uri.protocol, uri.hostname], ['vscode:', 'file']);
    const workspace = decodeURIComponent(uri.pathname.replace(/\/$/, ''));
    assert.equal(workspace, session.workspace);
    const code = spawn(join(root, '.devlab-vscode', 'code'), [
      '--no-sandbox', '--disable-gpu', '--disable-workspace-trust', '--skip-welcome',
      '--skip-release-notes', '--disable-updates', '--disable-telemetry',
      '--user-data-dir', join(root, '.devlab-vscode-user'),
      '--extensions-dir', join(root, '.devlab-vscode-extensions'),
      '--extensionDevelopmentPath', join(root, 'devlab', 'live-vscode', 'vscode-tests'),
      '--extensionTestsPath', join(root, 'devlab', 'live-vscode', 'vscode-tests', 'test.cjs'),
      workspace,
    ], { env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let logs = '';
    for (const stream of [code.stdout, code.stderr]) stream.on('data', chunk => { logs = (logs + chunk).slice(-60000); });
    const exit = new Promise((resolve, reject) => {
      code.once('error', reject);
      code.once('exit', (status, signal) => resolve({ status, signal }));
    });
    try {
      const expect = ['initialize', 'stage', 'commit'];
      const answers = ['در پوشهٔ تمرینی همین رایانه', 'README.md', 'یک نسخه در تاریخچهٔ Git ثبت کرد'];
      for (let i = 0; i < expect.length; i++) {
        const step = expect[i];
        await browser.waitUntil(async () => (await progress())?.lesson === step);
        await browser.waitUntil(async () => Boolean((await bridge.readStatus(session))?.[step]), {
          timeout: 18000, timeoutMsg: `VS Code has not reported ${step}`,
        });
        await click(practiceButton('تأیید قدم و ادامه'));
        await click(`.mll5-option=${answers[i]}`);
        await click('.mll5-primary');
      }
      await browser.waitUntil(async () => (await progress())?.lesson === 'publish');
      await browser.waitUntil(async () => await bridge.readGoal(session) === 'publish');
      const final = await progress();
      assert.equal(final.course, 'git-vscode-live');
      assert.deepEqual(final.completed, expect);
      assert.equal(final.session, id);
      const result = await exit;
      assert.deepEqual(result, { status: 0, signal: null }, logs);
      assert.equal(JSON.parse(await readFile(join(out, 'vscode-results.json'), 'utf8')).version, '1.105.1');
      await browser.saveScreenshot(join(out, 'obsidian-received-progress.png'));
      await writeFile(join(out, 'obsidian-results.json'), JSON.stringify({
        version: await browser.getObsidianVersion(), completed: final.completed,
        next: final.lesson, onlineVerified: false,
      }, null, 2) + '\n');
    } finally {
      if (code.exitCode === null) code.kill('SIGTERM');
      await writeFile(join(out, 'vscode-process.log'), logs);
    }
  });
});
