# Command palette audit

Upstream: [Code-OSS Git extension manifest](https://github.com/microsoft/vscode/blob/2ea39bfa1b4e9289afdc41979197057aaa246568/extensions/git/package.json). Comparison uses unique `menus.commandPalette` entries with at least one `when` other than literal `false`. A mapping means there is an implemented handler; it does not mean complete behavior parity or individual end-to-end verification.

Registered local commands: 117. Upstream palette entries considered: 106. Mapped: 102.

| Upstream command | Local ID / limitation |
|---|---|
| `git.clone` | `clone` |
| `git.cloneRecursive` | `clone-recursive` |
| `git.init` | `init` |
| `git.openRepository` | `open-repository` |
| `git.close` | `close-repository` |
| `git.closeOtherRepositories` | `close-other-repositories` |
| `git.openWorktree` | `open-worktree` |
| `git.openWorktreeInNewWindow` | Obsidian vault/window lifecycle differs; not implemented. |
| `git.refresh` | `refresh` |
| `git.openFile` | `open-file` |
| `git.openHEADFile` | `open-head-file` |
| `git.openChange` | `open-change` |
| `git.stage` | `stage` |
| `git.stageAll` | `stage-all` |
| `git.stageAllTracked` | `stage-all-tracked` |
| `git.stageAllUntracked` | `stage-all-untracked` |
| `git.stageAllMerge` | `stage-all-merge` |
| `git.stageSelectedRanges` | `stage-selected-ranges` |
| `git.revertSelectedRanges` | `revert-selected-ranges` |
| `git.unstage` | `unstage` |
| `git.unstageAll` | `unstage-all` |
| `git.unstageSelectedRanges` | `unstage-selected-ranges` |
| `git.clean` | `clean` |
| `git.cleanAll` | `clean-all` |
| `git.cleanAllTracked` | `clean-all-tracked` |
| `git.cleanAllUntracked` | `clean-all-untracked` |
| `git.rename` | `rename` |
| `git.delete` | `delete` |
| `git.commit` | `commit` |
| `git.commitAmend` | `commit-amend` |
| `git.commitSigned` | `commit-signed` |
| `git.commitStaged` | `commit-staged` |
| `git.commitEmpty` | `commit-empty` |
| `git.commitStagedSigned` | `commit-staged-signed` |
| `git.commitStagedAmend` | `commit-staged-amend` |
| `git.commitAll` | `commit-all` |
| `git.commitAllSigned` | `commit-all-signed` |
| `git.commitAllAmend` | `commit-all-amend` |
| `git.rebaseAbort` | `rebase-abort` |
| `git.commitNoVerify` | `commit-no-verify` |
| `git.commitStagedNoVerify` | `commit-staged-no-verify` |
| `git.commitEmptyNoVerify` | `commit-empty-no-verify` |
| `git.commitStagedSignedNoVerify` | `commit-staged-signed-no-verify` |
| `git.commitAmendNoVerify` | `commit-amend-no-verify` |
| `git.commitSignedNoVerify` | `commit-signed-no-verify` |
| `git.commitStagedAmendNoVerify` | `commit-staged-amend-no-verify` |
| `git.commitAllNoVerify` | `commit-all-no-verify` |
| `git.commitAllSignedNoVerify` | `commit-all-signed-no-verify` |
| `git.commitAllAmendNoVerify` | `commit-all-amend-no-verify` |
| `git.undoCommit` | `undo-commit` |
| `git.checkout` | `checkout` |
| `git.branch` | `branch` |
| `git.branchFrom` | `branch-from` |
| `git.deleteBranch` | `delete-branch` |
| `git.deleteRemoteBranch` | `delete-remote-branch` |
| `git.renameBranch` | `rename-branch` |
| `git.cherryPick` | `cherry-pick` |
| `git.cherryPickAbort` | `cherry-pick-abort` |
| `git.pull` | `pull` |
| `git.pullFrom` | `pull-from` |
| `git.pullRebase` | `pull-rebase` |
| `git.merge` | `merge` |
| `git.mergeAbort` | `merge-abort` |
| `git.rebase` | `rebase` |
| `git.createTag` | `create-tag` |
| `git.deleteTag` | `delete-tag` |
| `git.migrateWorktreeChanges` | Cross-worktree migration is not implemented; use Git CLI. |
| `git.createWorktree` | `create-worktree` |
| `git.deleteWorktree` | `delete-worktree` |
| `git.deleteRemoteTag` | `delete-remote-tag` |
| `git.fetch` | `fetch` |
| `git.fetchPrune` | `fetch-prune` |
| `git.fetchAll` | `fetch-all` |
| `git.push` | `push` |
| `git.pushForce` | `push-force` |
| `git.pushTo` | `push-to` |
| `git.pushToForce` | `push-to-force` |
| `git.pushWithTags` | `push-with-tags` |
| `git.pushWithTagsForce` | `push-with-tags-force` |
| `git.pushTags` | `push-tags` |
| `git.addRemote` | `add-remote` |
| `git.removeRemote` | `remove-remote` |
| `git.sync` | `sync` |
| `git.syncRebase` | `sync-rebase` |
| `git.publish` | `publish` |
| `git.showOutput` | `show-output` |
| `git.ignore` | `ignore` |
| `git.stashIncludeUntracked` | `stash-include-untracked` |
| `git.stash` | `stash` |
| `git.stashStaged` | `stash-staged` |
| `git.stashPop` | `stash-pop` |
| `git.stashPopLatest` | `stash-pop-latest` |
| `git.stashApply` | `stash-apply` |
| `git.stashApplyLatest` | `stash-apply-latest` |
| `git.stashDrop` | `stash-drop` |
| `git.stashDropAll` | `stash-drop-all` |
| `git.closeAllDiffEditors` | `close-all-diff-editors` |
| `git.openMergeEditor` | `open-merge-editor` |
| `git.manageUnsafeRepositories` | No automatic safe.directory trust bypass; use Git CLI after reviewing ownership. |
| `git.openRepositoriesInParentFolders` | Intentionally excluded: only repositories inside current vault. |
| `git.stashView` | `stash-view` |
| `git.viewChanges` | `view-changes` |
| `git.viewStagedChanges` | `view-staged-changes` |
| `git.viewUntrackedChanges` | `view-untracked-changes` |
| `git.diff.stageHunk` | `stage-block` |
| `git.diff.stageSelection` | `stage-selection` |

## Differences
- Obsidian prefixes command names with plugin name; all registered actions are searchable by Git labels, with context checks on execution.
- Stage/revert selected ranges use selected changed lines in one ordinary tracked-text patch hunk. Monaco is a separate view mode. Open All Changes is bounded to 30 unique files.
- Force pushes use force-with-lease only, disabled by default; No Verify is disabled by default. Pull defaults to fast-forward only. Undo Last Commit uses soft reset and backup; initial commit undo is not supported.
- Discard requires closed editor tabs and verifies a content/index snapshot before mutation. Rename/delete currently limited to regular files; ignored untracked files cannot be deleted through this command. No workspace trust bypass.
- Git Output logs operation and command names, exit status, duration; not raw arguments or command output. No automatic credential storage.
- No pixel-exact parity with VS Code Workbench; no macOS acceptance requirement.
