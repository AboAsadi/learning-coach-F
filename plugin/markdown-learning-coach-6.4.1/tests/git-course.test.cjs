'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

class Element {
  constructor(tag, options = {}) {
    this.tag = tag;
    this.className = options.cls || '';
    this.text = options.text || '';
    this.attrs = { ...options.attr };
    this.children = [];
    this.events = {};
    this.value = '';
  }
  createEl(tag, options) {
    const child = new Element(tag, options);
    child.parent = this;
    this.children.push(child);
    return child;
  }
  createDiv(options) { return this.createEl('div', options); }
  createSpan(options) { return this.createEl('span', options); }
  empty() { this.children = []; }
  remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
  setText(text) { this.text = text; }
  get textContent() { return this.text; }
  addClass(name) { this.className += ' ' + name; }
  setAttribute(name, value) { this.attrs[name] = value; }
  focus() {}
  find(predicate) {
    if (predicate(this)) return this;
    for (const child of this.children) {
      const match = child.find(predicate);
      if (match) return match;
    }
  }
  querySelector(selector) {
    return this.find(node => selector.startsWith('.')
      ? node.className.split(' ').includes(selector.slice(1)) : node.tag === selector);
  }
  async click(label) {
    const control = this.find(node => node.tag === 'button' && (node.text === label || node.attrs['aria-label'] === label));
    assert.ok(control, `button found: ${label}`);
    assert.equal(Boolean(control.disabled), false);
    await control.events.click();
  }
}

const root = path.join(__dirname, '..', 'src');
const source = name => fs.readFileSync(path.join(root, name), 'utf8');
const sandbox = {
  Component: class {},
  buildLessons: () => [{ id: 'markdown-example' }],
  setIcon() {},
  VscodePracticeCourse: require('../../../extensions/learning-coach-vscode/course.cjs'),
};
const { TutorialController, getCourseDefinition } = vm.runInNewContext([
  source('05-course-registry.js'), source('20-tutorial-controller.js'), source('41-git-course.js'), source('42-git-terminal-course.js'), source('43-live-vscode-course.js'),
  '({ TutorialController, getCourseDefinition })',
].join('\n'), sandbox);
const course = getCourseDefinition('git-vscode');

function makeCoach(state, definition = course) {
  const saved = [];
  const coach = new TutorialController({ app: {} }, state, next => saved.push(next), definition);
  coach.card = new Element('main');
  coach.renderTop = () => {};
  coach.showInlineFeedback = () => {};
  coach.launchConfetti = () => {};
  coach.registerDomEvent = (element, type, listener) => { element.events[type] = listener; };
  coach.render = async () => {
    coach.card.empty();
    if (coach.state.stage === 'FINISHED') {
      coach.resetCard = () => coach.card.empty();
      coach.renderFinished();
    } else coach.renderQuestion();
  };
  return { coach, saved };
}

test('Git workshop requires the actual simulation and question, persists progress, and reaches the reviewable finish', async () => {
  const initial = { active: true, stage: 'QUESTION', lessonIndex: 0, answers: {}, demoDone: {}, completed: [], assisted: {} };
  const { coach, saved } = makeCoach(initial);
  const clicks = [
    ['Source Control', 'Initialize Repository'],
    ['README.md', '+ Stage Changes', 'Commit'],
    ['main', 'Create new branch…', 'team/mascot', 'Save'],
    ['README.md', '+ Stage Changes', 'Commit', 'Publish Branch'],
    ['GitHub Pull Requests', 'Create Pull Request', 'team/mascot → main', 'Create'],
    ['Checkout main', '…', 'Pull', 'نام ربات · جرقه'],
  ];
  await coach.render();
  assert.equal(coach.card.querySelector('.mll5-quick-check'), undefined);
  const sceneControl = label => coach.card.find(node => node.tag === 'button' && node.attrs['aria-label'] === label);
  assert.equal(coach.card.querySelector('.mlg-prompt').attrs['data-mlg-reveal'], 'prompt');
  assert.equal(coach.card.querySelector('.mlg-rail-icons').attrs['data-mlg-reveal'], 'rail');
  assert.equal(coach.card.querySelector('.mlg-editor-body').attrs['data-mlg-reveal'], 'editor');
  assert.equal(sceneControl('Source Control').parent, coach.card.querySelector('.mlg-rail-icons'));
  assert.equal(sceneControl('Source Control').attrs['data-mlg-reveal'], 'control');
  assert.equal(sceneControl('Extensions').attrs['data-mlg-reveal'], 'next-control');
  assert.equal(sceneControl('Source Control').attrs['data-mlg-hinted'], undefined);
  await coach.card.click('Extensions');
  assert.match(coach.card.querySelector('.mlg-feedback').text, /نصب افزونه/);
  await coach.card.click('راهنمای این کلیک');
  assert.equal(coach.card.querySelector('.mlg-feedback').attrs['data-result'], 'hint');
  assert.equal(sceneControl('Source Control').attrs['data-mlg-hinted'], '');
  assert.equal(sceneControl('Extensions').attrs['data-mlg-hinted'], undefined);

  for (const [i, actions] of clicks.entries()) {
    for (const action of actions) {
      if (action === '+ Stage Changes') {
        assert.equal(sceneControl(action).parent, coach.card.querySelector('.mlg-file-tools'));
        assert.ok(coach.card.querySelector('.mlg-diff-side'));
      }
      if (action === 'Create new branch…') assert.equal(sceneControl(action).parent, coach.card.querySelector('.mlg-picker'));
      if (action === 'main') assert.equal(sceneControl(action).parent, coach.card.querySelector('.mlg-status-branch'));
      if (action === 'Save') {
        await coach.card.click('Save');
        assert.equal(coach.card.querySelector('.mlg-feedback').attrs['data-result'], 'retry');
        coach.card.querySelector('input').value = '  جرقه  ';
      }
      await coach.card.click(action);
    }
    const lesson = coach.lesson;
    assert.equal(saved.at(-1).demoDone[lesson.id], true);
    assert.ok(coach.card.querySelector('.mll5-quick-check'));
    const wrong = lesson.question.options.find(option => !option.correct);
    await coach.card.click(wrong.label);
    assert.equal(coach.card.querySelector('.mll5-primary'), undefined);
    const right = lesson.question.options.find(option => option.correct);
    await coach.card.click(right.label);
    await coach.card.click('ادامه');
    assert.equal(saved.at(-1).completed.length, i + 1);
  }
  assert.equal(coach.state.stage, 'FINISHED');
  const reopened = makeCoach(saved.at(-1)).coach;
  await reopened.render();
  await reopened.card.click('مرور آخرین مأموریت');
  assert.equal(reopened.state.stage, 'QUESTION');
  await reopened.card.click('تکرار تمرین کلیکی');
  await reopened.card.click('Checkout main');
  assert.equal(reopened.state.completed.length, 6);
});

test('separate terminal workshop rejects unrelated input, demonstrates each command and completes independently', async () => {
  const definition = getCourseDefinition('git-terminal');
  assert.equal(definition.group, 'کارگاه ترمینال');
  assert.notEqual(definition.group, course.group);
  const initial = { active: true, stage: 'QUESTION', lessonIndex: 0, answers: {}, demoDone: {}, completed: [], assisted: {} };
  const { coach, saved } = makeCoach(initial, definition);
  await coach.render();
  async function submit(command) {
    const field = coach.card.querySelector('input');
    assert.equal(Boolean(field.disabled), false);
    field.value = command;
    await coach.card.querySelector('form').events.submit({ preventDefault() {} });
  }
  await submit('git init -b main && git status');
  assert.equal(saved.length, 0);
  assert.equal(coach.card.querySelector('.mlg-feedback').attrs['data-result'], 'retry');
  assert.equal(coach.card.querySelector('.mll5-quick-check'), undefined);
  await coach.card.click('دیدن دستور این قدم');
  assert.equal(coach.card.querySelector('.mlt-hint').text, 'git init -b main');

  const curriculum = [
    ['git init -b main', 'git status -s'],
    ['git add README.md', 'git diff --cached', 'git rm --cached -- README.md', 'git add README.md', 'git status --short'],
    ["git commit -m 'Add README'", 'git log -1 --oneline'],
    ['git switch -c feature/announcements', 'git branch --show-current', 'git add agenda.md', 'git commit -m "Add club agenda"'],
    ['gh auth login --web --git-protocol https', 'gh auth status', 'gh auth setup-git', 'git switch main',
      'gh repo create club-terminal --private --source=. --remote=origin --push', 'git remote -v'],
    ['git switch feature/announcements', 'git push -u origin feature/announcements',
      'gh pr create --base main --head feature/announcements --title "Add club agenda" --body "Adds the first club meeting agenda."', 'gh pr diff'],
    ['git switch main', 'git fetch origin', 'git diff main..origin/main -- agenda.md', 'git pull --ff-only origin main', 'git log --oneline -3'],
    ['git merge lab/room-choice', 'git status -s', 'git diff room.txt', 'git add room.txt', "git commit -m 'Resolve room choice'"],
    ['git status --short', 'git restore --staged README.md', 'git diff README.md'],
  ];
  for (const [i, actions] of curriculum.entries()) {
    for (const action of actions) await submit(action);
    assert.ok(coach.card.querySelector('.mlt-transcript').text.includes(actions.at(-1)));
    assert.ok(coach.card.querySelector('.mll5-quick-check'));
    const right = coach.lesson.question.options.find(option => option.correct);
    await coach.card.click(right.label);
    await coach.card.click('ادامه');
    assert.equal(saved.at(-1).completed.length, i + 1);
    assert.ok(saved.at(-1).completed.every(id => !course.lessonBuilder().some(lesson => lesson.id === id)));
  }
  assert.equal(coach.state.stage, 'FINISHED');
  const reopened = makeCoach(saved.at(-1), definition).coach;
  await reopened.render();
  await reopened.card.click('مرور آخرین مأموریت');
  await reopened.card.click('تکرار تمرین ترمینال');
  assert.ok(reopened.card.querySelector('input'));
  assert.equal(reopened.state.completed.length, 9);
});
