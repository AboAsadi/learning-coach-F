import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { $, browser } from '@wdio/globals';

const plugin = 'markdown-learning-coach-v5';
const out = join(process.env.DEVLAB_ROOT, '.devlab-reports', 'guided-vscode-workshop');
const hub = `${plugin}:open-course-library`;
const card = '.mlh-launch[data-course-id="git-vscode"]';
const missions = [
  { actions: ['Source Control', 'Initialize Repository'], answer: 'روی همین رایانه' },
  { actions: ['README.md', '+ Stage Changes', 'Commit'], answer: 'یک نسخه در تاریخچهٔ Git ثبت می‌کند' },
  { actions: ['main', 'Create new branch…', 'team/mascot', 'Save'], answer: 'شاخه‌ای که الان روی آن کار می‌کنم' },
  { actions: ['README.md', '+ Stage Changes', 'Commit', 'Publish Branch'], answer: 'روی team/mascot' },
  { actions: ['GitHub Pull Requests', 'Create Pull Request', 'team/mascot → main', 'Create'], answer: 'شاخهٔ مقصد تغییر' },
  { actions: ['Checkout main', '…', 'Pull', 'نام ربات · جرقه'], answer: 'به main برمی‌گردم و Pull می‌زنم' },
];

async function click(locator) {
  const button = await $(locator);
  await button.waitForClickable({ timeout: 8000 });
  await button.click();
}
const control = name => `.mlg-window button[aria-label="${name}"]`;
async function shot(name) {
  await writeFile(join(out, `${name}.png`), Buffer.from(await browser.takeScreenshot(), 'base64'));
}
async function size(width, height) {
  await browser.sendCommandAndGetResult('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: false,
  });
}
async function motion(value) {
  await browser.sendCommandAndGetResult('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value }],
  });
}
async function layout() {
  return browser.execute(() => {
    const card = document.querySelector('.mlg-vscode-card');
    const window = card?.querySelector('.mlg-window');
    const header = card?.querySelector('.mll5-top');
    if (!window || !header) return null;
    return {
      card: card.getBoundingClientRect().toJSON(),
      workbench: window.getBoundingClientRect().toJSON(),
      width: innerWidth,
      height: innerHeight,
      coachDirection: getComputedStyle(card).direction,
      desktopDirection: getComputedStyle(window).direction,
      horizontalOverflow: [card, window].some(el => el.scrollWidth > el.clientWidth + 1),
    };
  });
}
async function settled() {
  await browser.waitUntil(async () => await browser.execute(() => {
    const editor = document.querySelector('.mlg-window');
    return editor && editor.getAnimations({ subtree: true }).every(animation => animation.playState === 'finished');
  }));
}
async function ensureClosed() {
  await browser.waitUntil(async () => await browser.execute(() => !document.querySelector('.mlg-course-card')));
}

describe('Animated VS Code practice workbench in Obsidian', () => {
  it('reveals the first scene in order and completes all six interactive missions', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.equal(await browser.getObsidianVersion(), '1.15.1');
    await mkdir(out, { recursive: true });
    await size(1440, 1000);
    await motion('no-preference');
    await browser.execute(() => {
      window.gitWorkbenchReveal = [];
      document.addEventListener('animationstart', event => {
        if (!['mlg-reveal', 'mlg-control-in'].includes(event.animationName)) return;
        const part = event.target.getAttribute('data-mlg-reveal');
        if (!part || !event.target.closest('.mlg-practice')) return;
        const firstControl = document.querySelector('.mlg-window button[aria-label="Source Control"]');
        window.gitWorkbenchReveal.push({
          part, milliseconds: performance.now(),
          firstControlVisibility: firstControl ? getComputedStyle(firstControl).visibility : null,
        });
      }, true);
    });
    await browser.executeObsidianCommand(hub);
    await click(card);
    await (await $('.mlg-window')).waitForDisplayed();
    await settled();
    assert.equal(await browser.execute(() => document.activeElement?.classList.contains('mlg-prompt')), true);
    assert.equal(await (await $('.mlg-prompt bdi')).getText(), 'Source Control');
    const first = await browser.execute(() => window.gitWorkbenchReveal.slice());
    const sequence = ['prompt', 'rail', 'panel', 'editor', 'status', 'control', 'next-control'];
    const times = sequence.map(phase => first.findIndex(entry => entry.part === phase));
    assert.deepEqual(times, [...times].sort((a, b) => a - b));
    assert.ok(times.every(time => time >= 0));
    assert.equal(first.find(entry => entry.part === 'prompt').firstControlVisibility, 'hidden');
    assert.equal(await (await $(control('Source Control'))).isClickable(), true);
    const wide = await layout();
    assert.ok(wide.card.width > 1000 && wide.workbench.height >= 440);
    assert.ok(Math.abs((wide.width - wide.card.width) / 2 - wide.card.left) < 3);
    assert.deepEqual([wide.coachDirection, wide.desktopDirection, wide.horizontalOverflow], ['rtl', 'ltr', false]);
    await shot('01-open-source-control');
    await click(control('Extensions'));
    assert.equal(await (await $('.mlg-feedback')).getAttribute('data-result'), 'retry');
    await click('.mlg-guide .mlg-secondary');
    assert.equal(await (await $(control('Source Control'))).getAttribute('data-mlg-hinted'), '');
    assert.equal(await (await $(control('Extensions'))).getAttribute('data-mlg-hinted'), null);
    await shot('02-source-control-hint');

    for (const [index, mission] of missions.entries()) {
      for (const action of mission.actions) {
        if (action === 'Save') {
          await click(control(action));
          assert.equal(await (await $('.mlg-feedback')).getAttribute('data-result'), 'retry');
          await (await $('.mlg-window input')).setValue('جرقه');
        }
        if (action === 'Create new branch…') {
          assert.equal(await (await $(`.mlg-picker button[aria-label="${action}"]`)).isExisting(), true);
          await browser.execute(() => {
            document.body.classList.remove('theme-light');
            document.body.classList.add('theme-dark');
          });
          await settled();
          await shot('03-dark-branch-picker');
        }
        if (index === 3 && action === '+ Stage Changes') {
          await settled();
          assert.equal(await (await $('.mlg-diff-side .is-added')).isDisplayed(), true);
          assert.equal(await (await $('.mlg-diff-side .is-removed')).isDisplayed(), true);
          assert.equal(await (await $('.mlg-file-tools button[aria-label="+ Stage Changes"]')).isDisplayed(), true);
          await shot('04-side-by-side-diff');
        }
        await click(control(action));
      }
      await click(`.mll5-option=${mission.answer}`);
      await click('.mll5-primary');
      if (index === 0) {
        await (await $('.mlg-window')).waitForDisplayed();
        await click('.mlg-vscode-card .mll5-close');
        await ensureClosed();
        await browser.executeObsidianCommand(hub);
        assert.match(await (await $(card)).getAttribute('aria-label'), /1/);
        await click(card);
      }
    }

    await (await $('.mll5-finish-screen')).waitForDisplayed();
    assert.match(await (await $('.mll5-finish-screen h2')).getText(), /پیشنهادت به نسخهٔ تیم رسید/);
    await click('.mll5-finish-screen .mll5-help');
    await size(374, 820);
    await motion('reduce');
    await browser.execute(() => { document.documentElement.style.fontSize = '18px'; });
    await click('.mlg-guide .mlg-secondary');
    const narrow = await layout();
    assert.ok(narrow.card.left >= 0 && narrow.card.right <= narrow.width);
    assert.equal(narrow.horizontalOverflow, false);
    assert.equal(await browser.execute(() =>
      document.querySelector('.mlg-practice').getAnimations({ subtree: true }).some(a => a.animationName?.startsWith('mlg-'))), false);
    await click(control('Checkout main'));
    await settled();
    assert.equal(await browser.execute(() => {
      const title = document.querySelector('.mlg-panel-heading strong').firstChild;
      const word = document.createRange();
      word.setStart(title, 'Source '.length);
      word.setEnd(title, title.length);
      return word.getClientRects().length;
    }), 1);
    await shot('05-compact-reduced-motion');

    await click('.mlg-vscode-card .mll5-close');
    await ensureClosed();
    await size(1000, 600);
    await browser.execute(() => { document.documentElement.style.fontSize = ''; });
    await browser.executeObsidianCommand(hub);
    await click('.mlh-launch[data-course-id="git-terminal"]');
    await (await $('.mlt-command input')).waitForDisplayed();
    assert.equal(await browser.execute(() => {
      const terminal = document.querySelector('.mll5-card');
      return !terminal.classList.contains('mlg-vscode-card') && terminal.getBoundingClientRect().width <= 531;
    }), true);

    await writeFile(join(out, 'layout-and-motion.json'), JSON.stringify({ wide, narrow, first }, null, 2) + '\n');
  });
});
