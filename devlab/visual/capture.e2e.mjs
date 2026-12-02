import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { browser } from '@wdio/globals';

const command = 'markdown-learning-coach-v5:open-course-library';
const cases = [
  { id: 'light-wide', theme: 'light', width: 1440, height: 1000 },
  { id: 'dark-narrow', theme: 'dark', width: 920, height: 740 }
];

async function observe() {
  return browser.execute(() => {
    const header = document.querySelector('.mlh-header');
    const description = header?.querySelector('.mlh-header-desc');
    const first = document.querySelector('.mlh-course');
    if (!header || !description || !first) return null;
    const rect = header.getBoundingClientRect();
    const midpoint = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return {
      crop: { x: Math.floor(rect.x), y: Math.floor(rect.y),
        width: Math.ceil(rect.right) - Math.floor(rect.x), height: Math.ceil(rect.bottom) - Math.floor(rect.y) },
      viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
      direction: getComputedStyle(header).direction,
      persian: /[\u0600-\u06ff]/u.test(description.textContent),
      descriptionVisible: getComputedStyle(description).visibility === 'visible',
      zOrder: header.contains(midpoint),
      overflows: [header, description, first].some(element => element.scrollWidth > element.clientWidth + 1),
      theme: document.body.classList.contains('theme-dark') ? 'dark' : 'light'
    };
  });
}

describe('Visual regression for the real Learning Coach course-library sidebar', () => {
  it('captures bounded Persian RTL regions in two themes and window sizes', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    const phase = process.env.DEVLAB_VISUAL_PHASE;
    assert.ok(['baseline', 'replay'].includes(phase));
    const dir = join(process.env.DEVLAB_ROOT, '.devlab-reports', 'visual', phase);
    await mkdir(dir, { recursive: true });
    const identity = { app: await browser.getObsidianVersion(), installer: await browser.getObsidianInstallerVersion(),
      platform: process.platform, arch: process.arch };
    assert.equal(identity.app, '1.15.1');
    for (const { id, theme, width, height } of cases) {
      await browser.sendCommandAndGetResult('Emulation.setDeviceMetricsOverride', {
        width, height, deviceScaleFactor: 1, mobile: false
      });
      await browser.execute(value => {
        document.body.classList.toggle('theme-dark', value === 'dark');
        document.body.classList.toggle('theme-light', value === 'light');
        if (!document.getElementById('devlab-visual-freeze')) {
          const style = document.createElement('style');
          style.id = 'devlab-visual-freeze';
          style.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
          document.head.append(style);
        }
      }, theme);
      await browser.executeObsidianCommand(command);
      await browser.waitUntil(async () => Boolean(await observe()), { timeout: 10000 });
      await browser.execute(() => document.querySelector('.mlh-header').scrollIntoView({ block: 'start', inline: 'nearest' }));
      await browser.executeAsync(done => document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(done))));
      const state = await observe();
      await writeFile(join(dir, id + '.png'), Buffer.from(await browser.takeScreenshot(), 'base64'), { flag: 'wx' });
      await writeFile(join(dir, id + '.json'), JSON.stringify({ ...identity, ...state }, null, 2), { flag: 'wx' });
      assert.deepEqual(state.viewport, { width, height, dpr: 1 });
      assert.equal(state.theme, theme);
      assert.equal(state.direction, 'rtl');
      assert.equal(state.persian && state.descriptionVisible && state.zOrder, true);
      assert.equal(state.overflows, false);
      assert.ok(state.crop.width > 100 && state.crop.height > 50);
      assert.ok(state.crop.x >= 0 && state.crop.y >= 0 && state.crop.x + state.crop.width <= state.viewport.width &&
        state.crop.y + state.crop.height <= state.viewport.height,
      `Course header clipped in ${id}: ${JSON.stringify(state.crop)}`);
      if (phase === 'replay' && id === 'dark-narrow') {
        await browser.execute(() => { document.querySelector('.mlh-header-desc').style.visibility = 'hidden'; });
        assert.equal((await observe()).descriptionVisible, false);
        await writeFile(join(dir, 'negative-dark-narrow.png'), Buffer.from(await browser.takeScreenshot(), 'base64'), { flag: 'wx' });
      }
      await browser.executeObsidian(({ app }) => {
        app.workspace.iterateAllLeaves(leaf => {
          if (leaf.view.containerEl.querySelector('.mlh-header')) leaf.detach();
        });
      });
      await browser.waitUntil(async () => !(await observe()), { timeout: 5000 });
    }
  });
});
