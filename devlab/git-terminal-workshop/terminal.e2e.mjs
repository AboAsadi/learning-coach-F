import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { $, browser } from '@wdio/globals';

const plugin = 'markdown-learning-coach-v5';
const out = join(process.env.DEVLAB_ROOT, '.devlab-reports', 'git-terminal-workshop');
const hub = `${plugin}:open-course-library`;
const card = '.mlh-launch[data-course-id="git-terminal"]';

async function click(locator) {
  const button = await $(locator);
  await button.waitForClickable({ timeout: 8000 });
  await button.click();
}
async function submit(command) {
  const field = await $('.mlt-command input');
  await field.waitForDisplayed();
  await field.setValue(command);
  await click('.mlt-command button');
}
async function shot(name) {
  await writeFile(join(out, `${name}.png`), Buffer.from(await browser.takeScreenshot(), 'base64'));
}

describe('Git terminal workshop in the Obsidian desktop course hub', () => {
  it('types commands, checks output and progress, and keeps the two Git courses separate', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.equal(await browser.getObsidianVersion(), '1.15.1');
    await mkdir(out, { recursive: true });
    await browser.sendCommandAndGetResult('Emulation.setDeviceMetricsOverride', {
      width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false,
    });
    await browser.sendCommandAndGetResult('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    await browser.executeObsidianCommand(hub);
    const groups = await browser.execute(() => ['git-terminal', 'git-vscode'].map(id =>
      document.querySelector(`.mlh-launch[data-course-id="${id}"]`)?.closest('.mlh-group')?.querySelector('h3')?.textContent));
    assert.deepEqual(groups, ['کارگاه ترمینال', 'آموزش‌های فعال']);
    await click(card);
    await submit('git init -b main && git status');
    assert.equal(await (await $('.mlg-feedback')).getAttribute('data-result'), 'retry');
    await click('.mlt-practice .mlg-secondary');
    assert.equal(await (await $('.mlt-hint')).getText(), 'git init -b main');

    const lessons = [
      { commands: ['git init -b main', 'git status -s'], answer: 'فایل هنوز تحت پیگیری Git نیست', output: '?? README.md' },
      { commands: ['git add README.md', 'git diff --staged', 'git rm --cached -- README.md', 'git add README.md', 'git status --short'],
        answer: 'فقط README.md', output: '?? draft.txt' },
      { commands: ['git commit -m "Add README"', 'git log --oneline -1'],
        answer: 'در تاریخچهٔ همین مخزن محلی ثبت شده است', output: '13ac02f Add README' },
      { commands: ['git switch -c feature/announcements', 'git branch --show-current', 'git add agenda.md', 'git commit -m "Add club agenda"'],
        answer: 'تا مطمئن شویم پیشنهاد را روی شاخهٔ تمرینی ثبت می‌کنیم', output: '5c33e1a' },
      { commands: ['gh auth login --web --git-protocol https', 'gh auth status', 'gh auth setup-git', 'git switch main',
        'gh repo create club-terminal --private --source=. --remote=origin --push', 'git remote -v'],
        answer: 'نام پیش‌فرض یک نشانی راه دور در تنظیمات Git', output: 'practice-student/club-terminal.git' },
      { commands: ['git switch feature/announcements', 'git push -u origin feature/announcements',
        'gh pr create --base main --head feature/announcements --title "Add club agenda" --body "Adds the first club meeting agenda."', 'gh pr diff'],
        answer: 'main', output: 'First club meeting' },
      { commands: ['git switch main', 'git fetch origin', 'git diff main..origin/main -- agenda.md', 'git pull --ff-only origin main', 'git log --oneline -3'],
        answer: 'اطلاعات شاخهٔ آنلاین origin/main', output: 'Fast-forward' },
      { commands: ['git merge lab/room-choice', 'git status --short', 'git diff -- room.txt', 'git add room.txt', 'git commit -m "Resolve room choice"'],
        answer: 'این فایل هنوز تعارض حل‌نشده دارد', output: 'UU room.txt' },
      { commands: ['git status --short', 'git restore --staged -- README.md', 'git diff -- README.md'],
        answer: 'با git revert یک Commit تازه می‌سازم', output: '+# School club draft' },
    ];
    for (const [index, lesson] of lessons.entries()) {
      if (index === 0) {
        const input = await $('.mlt-command input');
        await input.setValue(lesson.commands[0]);
        await browser.keys('Enter');
        await browser.waitUntil(async () => (await $('.mlt-output').getText()).includes('Initialized'));
        await shot('01-terminal-init');
      }
      for (const command of lesson.commands.slice(index === 0 ? 1 : 0)) await submit(command);
      const transcript = await $('.mlt-transcript');
      await transcript.waitForDisplayed();
      assert.ok((await transcript.getText()).includes(lesson.output));
      if (index === 7) await shot('02-conflict-output');
      await click(`.mll5-option=${lesson.answer}`);
      await click('.mll5-primary');
      if (index === 0) {
        await (await $('.mlt-command input')).waitForDisplayed();
        await click('.mlg-course-card .mll5-close');
        await browser.waitUntil(async () => await browser.execute(() => document.querySelector('.mlg-course-card') === null));
        await browser.executeObsidianCommand(hub);
        assert.match(await (await $(card)).getAttribute('aria-label'), /1/);
        await click('.mlh-launch[data-course-id="git-vscode"]');
        await (await $('.mlg-window')).waitForDisplayed();
        await click('.mlg-course-card .mll5-close');
        await browser.waitUntil(async () => await browser.execute(() => document.querySelector('.mlg-course-card') === null));
        await browser.executeObsidianCommand(hub);
        assert.match(await (await $('.mlh-launch[data-course-id="git-vscode"]')).getAttribute('aria-label'), /0/);
        await click(card);
      }
    }
    await (await $('.mll5-finish-screen')).waitForDisplayed();
    assert.match(await (await $('.mll5-finish-screen h2')).getText(), /از اولین Commit تا کار تیمی پیش رفتی/);
    await shot('03-finished');
  });
});
