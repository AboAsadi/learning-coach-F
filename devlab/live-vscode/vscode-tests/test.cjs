'use strict';

const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { promisify } = require('node:util');
const vscode = require('vscode');
const root = process.env.DEVLAB_ROOT;
const bridge = require(join(root, 'extensions', 'learning-coach-vscode', 'bridge.cjs'));

async function waitFor(work, label) {
  for (let i = 0; i < 120; i++) {
    if (await work()) return;
    await delay(250);
  }
  throw new Error(`Timed out: ${label}`);
}

exports.run = async () => {
  assert.equal(process.env.DEVLAB_ISOLATED, '1');
  assert.match(vscode.env.appName, /Visual Studio Code/);
  assert.equal(vscode.version, '1.105.1');
  const workspace = vscode.workspace.workspaceFolders[0].uri;
  const session = await bridge.fromWorkspace(workspace.fsPath);
  assert.ok(session);
  const companion = vscode.extensions.getExtension('learning-coach-devlab.learning-coach-vscode');
  assert.ok(companion, 'VSIX installed in the disposable VS Code profile');
  await companion.activate();
  const api = (await vscode.extensions.getExtension('vscode.git').activate()).getAPI(1);
  await waitFor(async () => (await bridge.readGoal(session)) === 'initialize', 'receive the initial Obsidian goal');
  const empty = await bridge.readStatus(session);
  assert.equal(empty.initialize, false);
  await vscode.commands.executeCommand('workbench.view.scm');

  const repository = await api.init(workspace, { defaultBranch: 'main' });
  assert.ok(repository);
  await repository.setConfig('user.name', 'DevLab Synthetic');
  await repository.setConfig('user.email', 'devlab@example.invalid');
  await waitFor(async () => (await bridge.readStatus(session))?.initialize, 'report repository detection');
  await waitFor(async () => (await bridge.readGoal(session)) === 'stage', 'receive the stage goal');
  assert.equal((await bridge.readStatus(session)).stage, false);
  const readme = vscode.Uri.joinPath(workspace, bridge.file);
  const document = await vscode.workspace.openTextDocument(readme);
  await vscode.window.showTextDocument(document);
  assert.equal(document.getText(), bridge.initial);
  await repository.add([readme.fsPath]);
  await waitFor(async () => (await bridge.readStatus(session))?.stage, 'report index changes');
  const out = join(root, '.devlab-reports', 'live-vscode');
  await promisify(execFile)('scrot', ['-o', join(out, 'vscode-source-control.png')]);
  await waitFor(async () => (await bridge.readGoal(session)) === 'commit', 'receive the commit goal');
  await repository.commit('Add club README');
  await waitFor(async () => (await bridge.readStatus(session))?.commit, 'report committed README');
  await waitFor(async () => (await bridge.readGoal(session)) === 'publish', 'receive the publish goal');

  assert.equal((await bridge.readStatus(session)).publish, false);
  await repository.createBranch(bridge.feature, true);
  const edit = new vscode.WorkspaceEdit();
  edit.replace(readme, new vscode.Range(new vscode.Position(0, 0), document.positionAt(document.getText().length)), bridge.revised);
  assert.equal(await vscode.workspace.applyEdit(edit), true);
  assert.equal(await document.save(), true);
  await repository.add([readme.fsPath]);
  await repository.commit('Suggest robot name');
  await waitFor(async () => (await bridge.readStatus(session))?.branch, 'report the actual practice branch and correct text');
  const actualChecks = await bridge.readStatus(session);
  assert.deepEqual(actualChecks, {
    initialize: true, stage: true, commit: true, publish: false,
    branch: true, push: false, review: false, pull: false,
  });
  assert.equal(repository.state.HEAD.name, bridge.feature);
  assert.equal(await repository.show(repository.state.HEAD.commit, bridge.file), bridge.revised);
  await writeFile(join(out, 'vscode-results.json'), JSON.stringify({
    application: vscode.env.appName, version: vscode.version, companion: companion.packageJSON.version,
    nativeGit: ['init', 'stage', 'commit', 'createBranch', 'edit-and-save', 'commit'],
    finalGitChecks: actualChecks,
  }, null, 2) + '\n');
};
