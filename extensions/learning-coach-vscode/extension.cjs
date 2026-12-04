'use strict';

const vscode = require('vscode');
const bridge = require('./bridge.cjs');
const course = require('./course.cjs');
const { observeRepository, verifyPullRequest } = require('./observe.cjs');

function currentFolder() {
  const folders = vscode.workspace.workspaceFolders;
  return folders?.length === 1 && folders[0].uri.scheme === 'file' ? folders[0].uri.fsPath : null;
}

async function activate(context) {
  const originalFolder = currentFolder();
  const session = originalFolder ? await bridge.fromWorkspace(originalFolder).catch(() => null) : null;
  if (!session) return;
  const gitExtension = vscode.extensions.getExtension('vscode.git');
  const gitExports = await gitExtension?.activate().catch(() => null);
  const git = gitExports?.getAPI(1);
  const repository = () => git?.repositories.find(repo => bridge.samePath(repo.rootUri.fsPath, session.workspace));
  const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 80);
  item.name = 'Learning Coach';
  item.command = 'learningCoachVscode.showPractice';
  let refreshing = false;
  let verifying = false;
  let disposed = false;
  let proof = null;
  let goal;
  const isActive = () => !disposed && currentFolder() === originalFolder;

  async function refresh() {
    if (!isActive()) { item.hide(); return; }
    if (refreshing) return;
    refreshing = true;
    try {
      goal = await bridge.readGoal(session).catch(() => null);
      const { checks } = await observeRepository(repository(), session.workspace, proof);
      if (!isActive()) return;
      await bridge.writeStatus(session, checks);
      const step = course.find(entry => entry.id === goal);
      item.text = step && checks[goal] ? '$(check) Learning Coach' : '$(mortar-board) Learning Coach';
      item.tooltip = step ? step.title : 'راهنمای تمرین Git و GitHub';
      item.show();
    } finally { refreshing = false; }
  }

  const update = () => void refresh().catch(() => item.hide());
  const timer = setInterval(update, 1600);
  context.subscriptions.push(item, { dispose() { disposed = true; clearInterval(timer); } });
  context.subscriptions.push(vscode.commands.registerCommand('learningCoachVscode.showPractice', async () => {
    if (!isActive()) return;
    const step = course.find(entry => entry.id === goal);
    if (!step) {
      await vscode.window.showInformationMessage('قدم فعلی را در مرکز آموزش Obsidian باز کن.');
      return;
    }
    const choices = ['Source Control'];
    if (['review', 'pull'].includes(step.id)) choices.push('Verify Practice Pull Request');
    const chosen = await vscode.window.showInformationMessage(step.title, { detail: step.action, modal: true }, ...choices);
    if (chosen === 'Source Control') await vscode.commands.executeCommand('workbench.view.scm');
    if (chosen === 'Verify Practice Pull Request') await vscode.commands.executeCommand('learningCoachVscode.verifyPr');
  }));
  context.subscriptions.push(vscode.commands.registerCommand('learningCoachVscode.verifyPr', async () => {
    if (!isActive() || verifying) return;
    verifying = true;
    try {
      const current = await observeRepository(repository(), session.workspace, proof);
      if (!current.slug) {
        await vscode.window.showWarningMessage('ابتدا شاخهٔ تمرینی را به مخزن github.com متصل و منتشر کن.');
        return;
      }
      const account = await vscode.authentication.getSession('github', ['repo'], {
        createIfNone: { detail: 'برای بررسی درخواست بازبینی همین مخزن تمرینی در GitHub' },
      });
      if (!account || !isActive()) return;
      const verified = await verifyPullRequest(current.slug, account.accessToken);
      if (!isActive()) return;
      proof = verified;
      await refresh();
      await vscode.window.showInformationMessage(verified.merged
        ? 'درخواست بازبینی ادغام شده است.' : verified.present
          ? 'درخواست بازبینی تمرینی تأیید شد.' : 'درخواست باز از team/mascot به main پیدا نشد.');
    } catch {
      await vscode.window.showWarningMessage('بررسی GitHub انجام نشد. حساب، دسترسی مخزن تمرینی و اتصال را بررسی کن.');
    } finally { verifying = false; }
  }));
  await refresh();
}

module.exports = { activate };
