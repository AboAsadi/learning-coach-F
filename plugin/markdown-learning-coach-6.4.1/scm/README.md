# Helli Source Control (obsidiangit)

Independent desktop Obsidian plugin inspired by VS Code Source Control. Development candidate 0.1.2 — not full feature parity or a verified release yet.

## Implemented
- Source Control left sidebar, repository/branch header, staged/working/conflict groups, badges, file actions, filter and grouped-folder mode.
- Stage/unstage individual files and all changes, commit/amend, confirmed discard for ordinary tracked files, Git diff viewer with unified and approximate side-by-side display.
- Branch switch/create/merged delete, merge and abort, fetch, fast-forward-only pull, push, publish upstream, sync, add remote, stash apply/pop/drop.
- Commit history and a graphical topological lane graph with clickable commit diff. Manual and periodic status refresh.
- Git executable via argument arrays (no shell interpolation), literal pathspecs, vault-bound repository discovery, non-interactive network commands. No credential storage in plugin.
- Real Git integration tests and WebdriverIO real Obsidian E2E on Windows and Linux.

## Setup
Install Git for your platform and Node 22 for development. Run npm install, npm test, npm run build. Copy dist/helli-source-control into a disposable vault's .obsidian/plugins/ and enable the plugin. Open Source Control using the ribbon or command palette. Configure Git executable path and repository folder in plugin settings. A Git repository must be inside the vault. Set user.name and user.email with Git normally. Set up credential manager or SSH externally for remote operations. Git prompts are disabled; remote operations can fail if credentials are unavailable.

## Safety
Use a test vault first. Git commands operate on the selected repository; stage all includes all non-ignored files (including .obsidian if not ignored), so review .gitignore and staging before committing. Do not commit credentials or personal notes to a remote unintentionally. Git hooks, credential helpers, filters and other Git config may execute local code: trust your repositories. Never use force push or reset --hard via this UI. Discard, amend, stash drop, sync and branch deletion have confirmation. No background push or commit.

## Remaining work
Not a direct port of Workbench: see NOTICE.md for upstream provenance and license. No full VS Code parity yet: line-range staging, full interactive conflict editor, accurate aligned diff with line numbers, advanced graph filters and pagination, simultaneous multi-repository pane, nested submodules/worktrees, full clone wizard, branch rebase/cherry-pick controls, remote credential UI, inline blame, file decorations, complete VS Code command palette, cancellation, theme/accessibility and macOS GUI coverage remain. Tests are first-pass, no claim of passing until CI results. No public release or license of original code selected.

The original DevLab design is reused locally (wdio + disposable vault + artifacts), because the central DevLab repo is currently private and cross-repo checkout may require additional credentials. No secrets copied. Use real CI results under Actions to validate.

Upstream: 2ea39bfa1b4e9289afdc41979197057aaa246568. MIT notice included for adapted parser.

Added partial staging by entire diff hunk for ordinary tracked text files, with stale-patch protection; clone into a new vault subfolder; file history/blame; tag creation; accept ours/theirs with explicit confirmation. Full editor-grade merge, advanced graph history controls and line-range staging remain outstanding. Git environment is sanitized to avoid inherited GIT_DIR or GIT_WORK_TREE redirecting commands outside the selected repository.

CI test fixtures explicitly use LF and disable autocrlf so assertions are portable. The actual plugin respects the user's repository line-ending configuration.

0.1.2 adds graphical commit lanes, cherry-pick from commit context menu, branch status bar, and Git actions from the native file context menu. Graph rendering is bounded to the latest 100 commits.

## 0.2.0 advanced candidate
Adds selected changed-line staging/unstaging within a single ordinary text hunk; three-way conflict text panes and editable result with stale checks (both-modified UTF-8 only); multiple explicitly registered in-vault repositories with simultaneous status summaries and one active detail pane; graph ref filter, search highlighting and up to 1000 commits; file explorer status marks (private DOM, version-sensitive); worktree add/remove, submodule status/update, rebase continue/skip/abort. This is not a full port of Monaco's conflict editor: per-conflict block resolution, mixed file conflict types, interactive rebase todo, recursive discovery, remote branch workflows and exact pixel parity remain out of scope. Use a disposable vault; no data loss guarantee. New features require actual CI and manual testing.

Advanced E2E coverage: selected lines through UI, multi-repository selection and actual conflicting index stages, merge result staging, graphical history and native explorer decoration. Tests use synthetic repositories and never contact production remotes. Graph search highlights matching commits rather than hiding connecting lanes.

Merge editor also parses conventional Git conflict markers for independent accept ours/theirs/both (base available for diff3 markers). Applying block selections regenerates the result with explicit confirmation if manually edited. Windows canonical paths are used for worktree and merge safety checks.

Unified and side-by-side diff now have old/new line numbers and selected-line controls. Inactive registered repositories can expand to show their own working/index/conflict groups, commit drafts, fetch/pull/push and stage actions without changing the active detail pane. Advanced actions still open in the selected repo; all mutations are serialized through a single busy guard.

## 0.3.0 candidate
Optional actual standalone Monaco diff editor (full index/worktree text, read-only; return to patch mode to stage individual lines) and Monaco merge result editor. Local worker bundled offline. If another plugin already owns MonacoEnvironment, use the built-in editor. Interactive rebase supports pick/edit/squash/fixup/drop and reordering a clean linear ancestor range of up to 100 commits, with local backup branch, explicit confirmation and stale-plan validation. No automatic force push; no arbitrary exec or reword action. Non-UTF-8, symbolic links, binary diffs and rename diffs fall back to patch mode. No exact VS Code workbench parity or stable release is claimed. Verify CI before installing.

Advanced repository discovery is explicit and bounded (6 levels, 2000 directories, 20 registered roots; hidden directories and symlink traversal excluded). Remote branch tracking, branch rename, upstream configuration and remote editing/removal are available. Text merge now handles regular-file add/add and modify/delete stages with explicit deletion resolution, but not binary/submodule/symlink conflicts. Only the local Git state is modified when managing remotes; credentials remain external.

Monaco theme follows Obsidian's css-change event. E2E now exercises the actual Monaco merge result editor and captures explicit live Diff screenshots in both light and dark themes. Keyboard access to file/commit entries added. These are visual smoke tests and screenshots, not pixel-exact comparison against the VS Code workbench.

Monaco explicitly preserves both columns at narrower Obsidian window widths, and the Unified/Side by side button switches the actual Monaco editor too. The theme E2E inspects both real editor panes rather than the hidden internal gutter. Compact SCM commit styling uses VS Code-inspired blue with the surrounding Obsidian theme.

## 0.4.0 development candidate
Acceptance platforms: Windows and Linux only. macOS GUI is not required. Adds whole-blob binary conflict selection (regular files up to 32 MB, no automatic binary merge) with exact index hash, and direct Reword with UTF-8 message via encoded Git todo command. Rebase still requires a clean linear ancestor range, and Git for Windows or a Unix Git with sh/base64. Reword is tested with shell-looking literal text. Existing release remains unchanged until this candidate passes CI.

Live conflict block choices update the result immediately, preserve non-overlapping manual changes, and disable automatic replacement of manually edited blocks. Monaco input panes scroll together proportionally and result navigation focuses a conflict. Binary selection and Reword are exposed in the UI. Exact VS Code visual parity is not claimed.

0.4.0 UI uses upstream SCM's 22 px row density, 16 px status/icon geometry, inline path and compact repository toolbar. E2E includes live two-block resolution in Monaco, binary choice via confirmation and actual Reword modal. Skip is deliberately blocked if the pending next rebase step is a Reword message action, to avoid amending the wrong commit after skipping. The plugin remains a native Obsidian integration, not a pixel-identical Workbench copy.

Monaco opening reports patch/loading/ready/error state and prevents duplicate clicks during initialization. E2E allows one additional real click only if the first event never reached the handler. No successful editor state is simulated.

Repository switches and explicit Git actions reserve the operation guard and wait for an in-flight read-only refresh instead of silently rejecting clicks during polling. Actions check that the selected repository has not changed before mutating Git. E2E asserts the actual selected repository before starting Reword.

## Git ignore behavior
The plugin delegates ignore semantics to native Git status and add (not a custom glob matcher). `.gitignore` is normally a tracked file, so it appears in Changes when new/modified and disappears after a clean commit. Rules apply from the saved working-tree file even before commit, and continue to apply afterwards. Already tracked or staged files do not become untracked merely by adding a rule. Diagnose a file using `git ls-files -- path/to/file` and `git check-ignore -v --no-index -- path/to/file` from the correct repository. To deliberately stop tracking an already tracked file while retaining it locally, review `git rm --cached -- path/to/file` and commit the staged removal; do not do this automatically or for files collaborators need. Nested rules and exceptions follow Git semantics. A rule for a parent repository does not apply to a separately registered nested repository. Regression tests cover this behavior and real Obsidian UI commit. A .gitignore.txt file is not a .gitignore; check actual filenames on Windows.

## 0.5.0 development candidate
Command registry and branch picker work in progress. Acceptance platforms remain Windows and Linux.

Command palette registers Git-prefixed action names even before SCM is opened. Obsidian prefixes the plugin name itself. Status bar branch opens a searchable keyboard-accessible checkout picker (local/remote branches and tags); sync/publish is separate. Force-with-lease and No Verify are disabled by default and explicitly confirmed. Git Output contains local operation status, not credentials or full Git argument values. Git actions without an active repo give a notice rather than disappearing.

Additional audit fixes: separate file context and staged/unstaged filters, safe literal paths, no overwrite of existing rename destinations, explicit confirmation before destructive actions, refuse destructive file edits with open editor tabs, selected-range discard with stale-patch validation, and local backup before undo commit. Unit and real Obsidian tests cover the actual palette, bottom branch picker, tracking a remote ref and committing through commands. No claim of all VS Code features or pixel-exact parity.

See [command parity audit](docs/command-parity.md) for per-command mappings and explicit limitations. Destructive discard now captures the working-file SHA-256, Git index and HEAD before showing confirmation and refuses stale snapshots. Git Output adds command name, exit status and runtime for explicit operations; no raw argument values.
