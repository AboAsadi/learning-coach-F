'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const packs = require('../src/course-packages.cjs');

const root = path.join(__dirname, '..');
const sample = fs.readFileSync(path.join(root, 'courses/first-note.mlc.json'), 'utf8');
const example = () => packs.parse(sample);
const clone = value => JSON.parse(JSON.stringify(value));

test('course template round-trips with all four supported types and keeps code samples as text', () => {
  const clean = example();
  assert.deepEqual(clean.lessons.map(step => step.type), Object.keys(packs.TYPES));
  assert.deepEqual(packs.parse('\uFEFF' + packs.serialize(clean)), clean);
  assert.match(packs.serialize(clean), /"version": 1/);
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'courses/course.schema.json'), 'utf8'));
  assert.deepEqual(schema.$defs.lesson.properties.type.enum, Object.keys(packs.TYPES));
  assert.deepEqual(schema.$defs.check.properties.kind.enum, Object.keys(packs.CHECKS));
  clean.lessons[0].example = '<b>متن نمونه</b>';
  assert.equal(packs.validate(clean).lessons[0].example, '<b>متن نمونه</b>');
});

test('rejects invalid IDs, extensions to the format, bad choices, and oversized imports', () => {
  assert.throws(() => packs.parse('{'), { field: 'course' });
  assert.throws(() => packs.parse('آ'.repeat(packs.MAX_FILE_BYTES)), { field: 'course' });
  assert.throws(() => packs.validate({ ...example(), version: 2 }), { field: 'version' });
  assert.throws(() => packs.validate({ ...example(), id: '../notes' }), { field: 'id' });
  assert.throws(() => packs.parse(sample.replace('"id": "first-note"', '"__proto__": {}, "id": "first-note"')), { field: 'course.__proto__' });
  const clean = example();
  clean.lessons[2].correctIndex = clean.lessons[2].options.length;
  assert.throws(() => packs.validate(clean), { field: 'lessons[2].correctIndex' });
  clean.lessons[2].correctIndex = 0;
  clean.lessons[3].checks[0].kind = 'regex';
  assert.throws(() => packs.validate(clean), { field: 'lessons[3].checks[0].kind' });
  clean.lessons[3].checks[0].kind = 'lineStartsWith';
  clean.lessons[0].type = { toString: 1 };
  assert.throws(() => packs.validate(clean), { field: 'lessons[0].type' });
  clean.lessons[0].type = 'read';
  clean.lessons[0].id = clean.lessons[1].id;
  assert.throws(() => packs.validate(clean), { field: 'lessons' });
  assert.deepEqual(packs.readCatalog([clean, example(), example()]), [example()]);
});

test('exercise accepts only actual matching text and progress follows stable unchanged steps', () => {
  const pack = example();
  const task = pack.lessons.at(-1);
  assert.equal(packs.checkAnswer(task, '# عنوان'), true);
  assert.equal(packs.checkAnswer(task, '  # عنوان'), false);
  assert.equal(packs.checkAnswer(task, '#عنوان'), false);
  assert.equal(packs.checkAnswer(task, ' '), false);
  assert.equal(packs.checkAnswer(task, '# عنوان' + 'x'.repeat(packs.MAX_INPUT)), false);
  const together = { checks: [{ kind: 'includes', value: 'é' }, { kind: 'equals', value: '# é' }] };
  assert.equal(packs.checkAnswer(together, ' # é\r\n'), true);
  assert.equal(packs.checkAnswer(together, 'é'), false);

  const revised = clone(pack);
  revised.lessons[2].prompt = 'سؤال تازه';
  revised.lessons.unshift(revised.lessons.pop());
  const state = packs.reconcileProgress(pack, revised, { completed: pack.lessons.map(step => step.id) });
  assert.deepEqual(state, { active: false, completed: ['try', 'intro', 'show'], lessonIndex: 3, stage: 'QUESTION' });
  const same = packs.reconcileProgress(pack, pack, { completed: pack.lessons.map(step => step.id) });
  assert.equal(same.stage, 'FINISHED');
  assert.equal(same.lessonIndex, 3);
});

const sandbox = { Plugin: class {}, PluginSettingTab: class {}, CoursePackages: packs };
const pluginSource = fs.readFileSync(path.join(root, 'src/10-plugin-and-settings.js'), 'utf8');
const { prototype } = vm.runInNewContext(pluginSource + '\nMarkdownLearningCoachV5Plugin', sandbox);

test('course management writes and rolls back only its own entries, and rejects stale revisions', async () => {
  const old = example();
  const future = { ...old, id: 'later', version: 2 };
  const id = packs.key(old.id);
  const state = { completed: ['intro', 'show'] };
  const other = { completed: ['intro'] };
  const app = {
    data: { coursePackages: [old, future], courses: { [id]: state, markdown: other }, activeCourseId: id },
    coursePackages: [old], activeCourseId: id, controller: null, transitioning: false,
    saveQueued: async () => {},
    refreshHub() {},
  };
  const update = prototype.reviseCoursePackage.bind(app);
  const newer = example();
  newer.lessons[0].title = 'عنوان تازه';
  await assert.rejects(update(old.id, null, newer), /تغییر کرده/);
  await assert.rejects(update('later', null, { ...newer, id: 'later' }), /قالب دیگر/);
  let failed = false;
  app.saveQueued = async () => {
    if (!failed) { failed = true; throw Error('disk write failed'); }
  };
  await assert.rejects(update(old.id, old, newer), /disk write failed/);
  assert.equal(app.data.courses[id], state);
  assert.equal(app.coursePackages[0], old);
  assert.equal(app.data.coursePackages[1], future);
  await update(old.id, old, newer);
  assert.deepEqual(clone(app.data.courses[id]).completed, ['show']);
  assert.equal(app.data.courses.markdown, other);
  const installed = app.coursePackages[0];
  await update(installed.id, installed, null);
  assert.ok(!app.data.courses[id]);
  assert.equal(app.data.activeCourseId, 'markdown');
  assert.equal(app.activeCourseId, 'markdown');
  assert.equal(app.data.courses.markdown, other);
  assert.deepEqual(clone(app.data.coursePackages), [future]);
});
