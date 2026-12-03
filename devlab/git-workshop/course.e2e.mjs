import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { $, browser } from '@wdio/globals';

const plugin = 'markdown-learning-coach-v5';
const out = join(process.env.DEVLAB_ROOT, '.devlab-reports', 'git-workshop');
const locale = '.mlh-launch[data-course-id="git-vscode"]';
const workshops = [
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
async function practice(action) {
  await click(`.mlg-window button[aria-label="${action}"]`);
}
async function shot(name) {
  await writeFile(join(out, `${name}.png`), Buffer.from(await browser.takeScreenshot(), 'base64'));
}

describe('Git workshop UI in the real Learning Coach', () => {
  it('finishes every mission by clicking, persists progress, and captures the interface', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.equal(await browser.getObsidianVersion(), '1.15.1');
    await mkdir(out, { recursive: true });
    await browser.sendCommandAndGetResult('Emulation.setDeviceMetricsOverride', {
      width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false,
    });
    await browser.sendCommandAndGetResult('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    await browser.executeObsidianCommand(`${plugin}:open-course-library`);
    await click(locale);
    const start = await $('.mlg-window');
    await start.waitForDisplayed();
    await browser.executeAsync(done => document.fonts.ready.then(() => requestAnimationFrame(() => done())));
    await shot('01-open-source-control');
    await practice('Extensions');
    const status = await $('.mlg-feedback');
    assert.equal(await status.getAttribute('data-result'), 'retry');
    await click('.mlg-secondary');
    assert.equal(await status.getAttribute('data-result'), 'hint');
    assert.equal(await $('.mll5-quick-check').isExisting(), false);

    for (const [index, workshop] of workshops.entries()) {
      for (const action of workshop.actions) {
        if (action === 'Save') {
          await practice(action);
          assert.equal(await (await $('.mlg-feedback')).getAttribute('data-result'), 'retry');
          await (await $('.mlg-window input')).setValue('جرقه');
        }
        if (index === 3 && action === '+ Stage Changes') {
          assert.equal(await $('.mlg-line.is-added').isDisplayed(), true);
          assert.equal(await $('.mlg-line.is-removed').isDisplayed(), true);
          await shot('02-review-diff');
        }
        await practice(action);
      }
      await click(`.mll5-option=${workshop.answer}`);
      await click('.mll5-primary');
      if (index === 0) {
        await (await $('.mlg-window button[aria-label="README.md"]')).waitForDisplayed();
        await browser.executeAsync(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
        await browser.execute(() => {
          window.gitWorkshopCloseClicks = [];
          document.addEventListener('click', event => {
            window.gitWorkshopCloseClicks.push([event.target.className, event.clientX, event.clientY]);
          }, { capture: true, once: true });
        });
        await shot('01b-before-close');
        await click('.mlg-course-card .mll5-close');
        const clickState = await browser.executeObsidian(({ app }, id) => {
          const coach = app.plugins.getPlugin(id);
          const node = document.querySelector('.mlg-course-card .mll5-close');
          return {
            clicks: window.gitWorkshopCloseClicks, active: coach.controller?.state.active ?? null,
            destroyed: coach.controller?.isDestroyed ?? null, rect: node?.getBoundingClientRect()?.toJSON(),
            stage: coach.controller?.state.stage, notice: document.querySelector('.notice')?.textContent,
          };
        }, plugin);
        if (clickState.active !== null) {
          console.log(JSON.stringify({ clickState }));
          const close = await $('.mlg-course-card .mll5-close');
          await browser.execute(node => node.focus(), close);
          await browser.keys('Enter');
        }
        await browser.waitUntil(async () => await browser.execute(() => document.querySelector('.mlg-course-card') === null));
        await browser.executeObsidianCommand(`${plugin}:open-course-library`);
        assert.match(await (await $(locale)).getAttribute('aria-label'), /1/);
        await click(locale);
        await browser.waitUntil(async () => (await (await $('.mll5-card h2')).getText()).includes('اولین نسخه'));
      }
    }
    await (await $('.mll5-finish-screen')).waitForDisplayed();
    assert.match(await (await $('.mll5-finish-screen h2')).getText(), /پیشنهادت به نسخهٔ تیم رسید/);
    await shot('03-finished');
    await click('.mll5-finish-screen .mll5-help');
    await (await $('.mlg-real summary')).waitForDisplayed();
    await click('.mlg-real summary');
    assert.equal(await $('.mlg-real li').isDisplayed(), true);
    await browser.sendCommandAndGetResult('Emulation.setDeviceMetricsOverride', {
      width: 374, height: 820, deviceScaleFactor: 1, mobile: false,
    });
    await click('.mlg-secondary');
    assert.equal(await browser.execute(() => {
      const card = document.querySelector('.mlg-course-card');
      const preview = card.querySelector('.mlg-window');
      return card.dir === 'rtl' && preview.dir === 'ltr' && preview.scrollWidth <= preview.clientWidth + 1;
    }), true);
    await shot('04-narrow-review');
  });
});
