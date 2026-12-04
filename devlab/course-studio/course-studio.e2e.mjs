import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { $, $$, browser } from '@wdio/globals';

const root = process.env.DEVLAB_ROOT;
const out = join(root, '.devlab-reports', 'course-studio');
const plugin = 'markdown-learning-coach-v5';
const source = join(root, 'plugin', 'markdown-learning-coach-6.4.1');
const packs = createRequire(import.meta.url)(join(source, 'src', 'course-packages.cjs'));
const manager = '.mlh-manage-courses';
const sampleCard = 'button[data-course-id="course-package:first-note"]';
const modal = '.mlcs-modal';
const next = '.mll5-card .mlp-next';

async function click(locator) {
  const button = await $(locator);
  await button.waitForDisplayed({ timeout: 8000 });
  await button.scrollIntoView({ block: 'center' });
  await button.waitForClickable({ timeout: 8000 });
  await button.click();
}
async function set(field, value) {
  const input = await $([modal, `[data-package-field="${field}"]`].join(' '));
  await input.setValue(value);
}
async function persisted() {
  return browser.executeObsidian(async ({ app }, id) => {
    const data = await app.plugins.getPlugin(id).loadData() || {};
    return { packages: data.coursePackages || [], courses: data.courses || {} };
  }, plugin);
}
async function upload(contents) {
  // Feed the real upload input without depending on the OS file chooser.
  await browser.execute(text => {
    const input = document.querySelector('.mlcs-file');
    const chosen = new DataTransfer();
    chosen.items.add(new File([text], 'first-note.mlc.json', { type: 'application/json' }));
    input.files = chosen.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, contents);
}
async function screenshot(name) {
  await browser.saveScreenshot(join(out, `${name}.png`));
}
async function openHub() {
  await browser.executeObsidianCommand(`${plugin}:open-course-library`);
}
async function studio() {
  await openHub();
  await click(manager);
  await (await $(modal)).waitForDisplayed();
}
async function closeStudio() {
  await click(`${modal} .modal-close-button`);
  await browser.waitUntil(async () => !(await $(modal).isExisting()));
}
async function courseStep(type) {
  await (await $(`.mll5-card .mlp-step[data-step-type="${type}"]`)).waitForDisplayed();
}
async function title(expected) {
  await browser.waitUntil(async () => await $('.mlcs-modal h2').getText() === expected);
}

describe('Portable course authoring and playback on Obsidian desktop', () => {
  it('creates, imports, previews, validates, runs, exports, revises and removes courses in the real UI', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.equal(await browser.getObsidianVersion(), '1.15.1');
    await mkdir(out, { recursive: true });
    await browser.sendCommandAndGetResult('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    const text = await readFile(join(source, 'courses', 'first-note.mlc.json'), 'utf8');
    const sample = packs.parse(text);
    const invalid = { ...sample, version: 99 };
    await studio();
    await upload(JSON.stringify(invalid));
    await (await $(`${modal} .mlcs-message.is-error`)).waitForDisplayed();
    assert.match(await $(`${modal} .mlcs-message`).getText(), /version/);
    assert.deepEqual((await persisted()).packages, []);

    await upload(text);
    await title('پیش‌نمایش دوره');
    assert.ok((await $(`${modal} .mlcs-preview-panel`).getText()).includes(sample.lessons[0].title));
    await screenshot('01-import-preview');
    assert.equal(await $(sampleCard).isExisting(), false);
    await click('.mlcs-save');
    await title('مدیریت دوره‌ها');
    await closeStudio();
    assert.equal(await $('button[data-course-id="git-vscode"]').isExisting(), true);
    assert.equal(await $('button[data-course-id="git-terminal"]').isExisting(), true);
    await click(sampleCard);
    await courseStep('read');
    await click(next);
    await courseStep('walkthrough');
    assert.equal((await $$('.mll5-card .mlp-walkthrough li')).length, 1);
    assert.equal(await $(next).isEnabled(), false);
    await click('.mll5-card .mlp-reveal');
    await click('.mll5-card .mlp-reveal');
    assert.equal((await $$('.mll5-card .mlp-walkthrough li')).length, 3);
    await screenshot('02-step-by-step');
    await click(next);
    await courseStep('quiz');
    await click('.mll5-card .mlp-options button:nth-child(1)');
    assert.equal(await $(next).isEnabled(), false);
    await click('.mll5-card .mlp-options button:nth-child(2)');
    await click(next);
    await courseStep('practice');
    const field = await $('.mll5-card .mlp-answer');
    await field.setValue('برنامهٔ امروز');
    await click('.mll5-card .mlp-check');
    assert.equal(await $(next).isEnabled(), false);
    await field.setValue('# برنامهٔ امروز');
    await click('.mll5-card .mlp-check');
    await click(next);
    await (await $('.mll5-finish-screen')).waitForDisplayed();
    const saved = await persisted();
    assert.deepEqual(saved.courses['course-package:first-note'].completed, sample.lessons.map(step => step.id));
    await click('.mll5-finish-screen button.mll5-primary');

    await studio();
    await browser.sendCommandAndGetResult('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: out });
    await click('[data-package-id="first-note"] .mlcs-export');
    const exportPath = join(out, 'first-note.mlc.json');
    await browser.waitUntil(async () => Boolean(await readFile(exportPath).catch(() => null)), {
      timeout: 12000, timeoutMsg: 'Course file download did not finish',
    });
    assert.deepEqual(packs.parse(await readFile(exportPath, 'utf8')), sample);

    await click('.mlcs-new');
    await title('طراحی دوره');
    const name = 'تمرین فرم دوره‌سازی';
    await set('title', name);
    await set('lessons[0].title', 'گام اول این دوره');
    await set('lessons[0].body', 'این متن از خود فرم طراحی ذخیره شد.');
    await screenshot('03-course-authoring');
    await click('.mlcs-add-step');
    await set('lessons[1].title', 'گام دوم این دوره');
    await set('lessons[1].body', 'این گام هم از فرم اضافه شد.');
    await click('.mlcs-preview');
    await title('پیش‌نمایش دوره');
    await click('.mlcs-save');
    await title('مدیریت دوره‌ها');
    assert.equal(await $('[data-package-id="course-1"]').isExisting(), true);

    await click('[data-package-id="first-note"] .mlcs-edit');
    await set('lessons[0].body', 'توضیح گام اول در ویرایش دوم تغییر کرد.');
    await click('.mlcs-preview');
    await title('پیش‌نمایش دوره');
    assert.match(await $('.mlcs-replace').getText(), /3 از 4/);
    await click('.mlcs-save');
    await title('مدیریت دوره‌ها');
    await click('[data-package-id="course-1"] .mlcs-remove');
    await title('حذف دوره');
    await click('.mlcs-confirm-remove');
    await title('مدیریت دوره‌ها');
    assert.equal(await $('[data-package-id="course-1"]').isExisting(), false);
    await closeStudio();

    await click(sampleCard);
    await courseStep('read');
    assert.match(await $('.mll5-card .mlp-step-text').getText(), /ویرایش دوم/);
    const updated = await persisted();
    assert.deepEqual(updated.courses['course-package:first-note'].completed, ['show', 'check', 'try']);
    assert.equal(updated.packages.length, 1);
    assert.equal(updated.packages[0].id, 'first-note');
    assert.equal(updated.courses['course-package:course-1'], undefined);
    await writeFile(join(out, 'course-studio-result.json'), JSON.stringify({
      obsidian: await browser.getObsidianVersion(), imported: sample.id, run: saved.courses['course-package:first-note'].completed,
      editedAndRetained: updated.courses['course-package:first-note'].completed, removed: 'course-1',
    }, null, 2) + '\n');
  });
});
