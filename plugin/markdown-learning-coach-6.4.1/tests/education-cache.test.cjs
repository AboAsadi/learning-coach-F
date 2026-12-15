'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load(file, name, context) {
  const src = fs.readFileSync(path.join(__dirname, '../src', file), 'utf8');
  return vm.runInNewContext(src + '\n' + name, context, {filename: file});
}

test('unchanged exercise reuses one read and validation, never stale across edits or lessons', async () => {
  class TFile {}
  let value = 'first', reads = 0, checks = 0;
  const editor = {cm: {state: {doc: {}}}, getValue() { reads++; return value; }};
  const view = {editor, file: {path: 'A.md'}, getMode: () => 'source'};
  const Controller = load('20-tutorial-controller.js', 'TutorialController', {
    Component: class {}, TFile, getActiveMarkdownView: () => view,
    locateExercise: (text, ex) => ({valid: !!ex.anchor, start: 0, text}),
    validateLesson(id, text) { checks++; return {complete: text === 'second', next: id}; },
  });
  const controller = Object.create(Controller.prototype);
  const ex = {lessonId: 'one', notePath: 'A.md', anchor: 'A'};
  controller.state = {exercise: ex, lessonIndex: 0};
  controller.lessons = [{id: 'one'}, {id: 'two'}];
  controller.app = {vault: {getAbstractFileByPath: () => new TFile()}};
  const check = () => controller.validateCurrentExercise();
  for (let i = 0; i < 100; ++i) {
    controller.readExercise(editor, ex);
    assert.equal((await check()).complete, false);
  }
  assert.deepEqual([reads, checks], [1, 1]);
  value = 'second';
  editor.cm.state.doc = {};
  assert.equal((await check()).complete, true);
  ex.anchor = '';
  assert.equal((await check()).complete, false);
  ex.anchor = 'B';
  assert.equal((await check()).complete, true);
  ex.lessonId = 'two';
  controller.state.lessonIndex = 1;
  assert.equal((await check()).next, 'two');
  assert.deepEqual([reads, checks], [5, 4]);
  delete editor.cm;
  assert.equal((await check()).complete, true);
  value = 'third';
  assert.equal((await check()).complete, false);
  assert.deepEqual([reads, checks], [7, 6]);
});

test('hub caches static lesson IDs only, recomputes progress and releases on close', async () => {
  let builds = 0;
  const progress = [];
  const course = {id: 'a', group: 'test', lessonBuilder() {
    builds++;
    return [{id: 'one'}, {id: 'two'}];
  }};
  const Hub = load('15-course-hub.js', 'LearningCourseHubView', {
    ItemView: class {}, MLL_COACH_LOGO_DATA_URL: '', setIcon() {},
    COURSE_CATALOG: [course], isCourseAvailable: () => true,
  });
  const state = {completed: []};
  const hub = new Hub({}, {data: {courses: {a: state}}});
  hub.contentEl = {
    empty() {}, removeClass() {}, createSpan() { return this; }, createEl() { return this; },
    createDiv(opts) {
      if (opts.attr?.role === 'progressbar') progress.push(opts.attr['aria-valuenow']);
      return this;
    },
  };
  hub.render();
  state.completed.push('one', 'one', 'obsolete');
  hub.render();
  assert.equal(builds, 1);
  await hub.onClose();
  state.completed.push('two');
  hub.render();
  assert.equal(builds, 2);
  assert.deepEqual(progress, ['0', '1', '2']);
});
