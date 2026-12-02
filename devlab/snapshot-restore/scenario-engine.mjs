import assert from 'node:assert/strict';
import { evidenceFor, sha256 } from './fixture.mjs';

export function transition(files, step) {
  const hasSource = files.has(step.path);
  switch (step.operation) {
    case 'create':
      assert.equal(hasSource, false, 'Create requires an absent path');
      files.set(step.path, Buffer.from(step.content, 'utf8'));
      break;
    case 'edit':
      assert.equal(hasSource, true, 'Edit requires an existing path');
      files.set(step.path, Buffer.from(step.content, 'utf8'));
      break;
    case 'rename':
      assert.equal(hasSource, true, 'Rename requires an existing source');
      assert.equal(files.has(step.target), false, 'Rename requires an absent target');
      files.set(step.target, files.get(step.path));
      files.delete(step.path);
      break;
    case 'delete':
      assert.equal(hasSource, true, 'Delete requires an existing path');
      files.delete(step.path);
      break;
    default:
      throw new Error('Unsupported scenario operation');
  }
  return files;
}

export function generateVaultScenario(fixture) {
  const { seed, before, after, actions } = fixture;
  const temporary = 'آموزش/Temporary seeded work.md';
  const movedTemporary = 'آموزش/بایگانی/Temporary seeded work.md';
  const label = sha256(seed).slice(0, 12);
  const remaining = [
    { id: 'edit-lesson', operation: 'edit', path: actions.lesson, content: after.get(actions.lesson).toString('utf8') },
    { id: 'move-canvas', operation: 'rename', path: actions.canvas, target: actions.renamed },
    { id: 'delete-old-note', operation: 'delete', path: actions.removed },
    { id: 'create-new-note', operation: 'create', path: actions.created, content: after.get(actions.created).toString('utf8') },
    { id: 'create-temporary', operation: 'create', path: temporary, content: '# Synthetic temporary ' + label + '\n' },
    { id: 'edit-temporary', operation: 'edit', path: temporary, content: '# Synthetic edited ' + label + '\n', after: 'create-temporary' },
    { id: 'move-temporary', operation: 'rename', path: temporary, target: movedTemporary, after: 'edit-temporary' },
    { id: 'delete-temporary', operation: 'delete', path: movedTemporary, after: 'move-temporary' }
  ];
  const steps = [];
  const completed = new Set();
  const model = new Map(before);
  while (remaining.length) {
    const ready = remaining.filter(step => !step.after || completed.has(step.after));
    assert.ok(ready.length, 'Scenario prerequisites are cyclic');
    const roll = Number.parseInt(sha256(seed + ':' + steps.length).slice(0, 8), 16);
    const step = ready[roll % ready.length];
    const { after: prerequisite, ...action } = step;
    transition(model, action);
    steps.push(action);
    completed.add(step.id);
    remaining.splice(remaining.indexOf(step), 1);
  }
  assert.deepEqual(evidenceFor(model), evidenceFor(after), 'Scenario does not reach independent fixture ground truth');
  return steps;
}
