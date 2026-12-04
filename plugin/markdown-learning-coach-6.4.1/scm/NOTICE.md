# Third-party notices and upstream provenance

Reference: Microsoft Visual Studio Code (Code-OSS), commit 2ea39bfa1b4e9289afdc41979197057aaa246568.

- [GitStatusParser](https://github.com/microsoft/vscode/blob/2ea39bfa1b4e9289afdc41979197057aaa246568/extensions/git/src/git.ts): the NUL-delimited status parsing approach and XY status model are adapted in src/status.cjs. Preserve Microsoft copyright and MIT license (LICENSE.microsoft.txt).
- [Git repository model](https://github.com/microsoft/vscode/blob/2ea39bfa1b4e9289afdc41979197057aaa246568/extensions/git/src/repository.ts), [Git extension contributions](https://github.com/microsoft/vscode/blob/2ea39bfa1b4e9289afdc41979197057aaa246568/extensions/git/package.json), [SCM view](https://github.com/microsoft/vscode/blob/2ea39bfa1b4e9289afdc41979197057aaa246568/src/vs/workbench/contrib/scm/browser/scmViewPane.ts): reviewed for behavior and organization; not bundled or transplanted. The Obsidian UI and Git command adapter are new implementations. No Microsoft logos, proprietary VS Code binaries, telemetry, or GitHub authentication extension are included.
- The Git executable is provided by the user's OS and is not distributed in this package.

The owner's license for original project code has not been selected. Upstream portions remain under MIT.

Monaco Editor 0.52.2 (Microsoft, MIT) is bundled from npm with the standalone editor and inline editor worker. See LICENSE.monaco.txt in the built plugin. The integration does not include VS Code Workbench or its proprietary distribution.

SCM density and status/graph layout metrics adapted from Code-OSS scm.css (Microsoft MIT): https://github.com/microsoft/vscode/blob/2ea39bfa1b4e9289afdc41979197057aaa246568/src/vs/workbench/contrib/scm/browser/media/scm.css . Namespaced rules in styles.css; no global Workbench CSS imported.

Command palette labels and checkout picker behavior reference Code-OSS extensions/git/package.json, package.nls.json and src/commands.ts at 2ea39bfa1b4e9289afdc41979197057aaa246568. The registry and Obsidian integration are original implementations.
