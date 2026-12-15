# Markdown Learning Coach 6.5.0

Internal desktop test build. The plugin ID and historical directory are unchanged. [Persian test and data guide](docs/study-FA.md) · [Offline graph guide](docs/offline-graph-FA.md) · [Receiver changes](https://github.com/AboAsadi/pkm-telemetry-server-f/pull/8)

## Current runtime

- Course material, progress, the sidebar and adaptive education settings remain available without study participation. Unchanged exercises and course metadata are reused.
- One voluntary choice per local desktop profile and Vault. A close or refusal leaves research off. Settings allow withdrawal and clear unsent activity. Old preferences and queues never confer permission.
- Consenting users contribute only time and action type in that Vault, including ordinary Markdown work outside lessons. No note names, content, key values, clipboard data, Recovery history or graph scans. The built-in File Recovery panel is available manually.
- The allowlisted bundle excludes all legacy recording, automatic archives, device management, remote assignments, signed updater and background performance polling. Legacy modules and tests remain for historical compatibility. Old archives, settings, server records and installer files are untouched. Do not install older packages to test this branch.

## Build and verify

```bash
cd plugin/markdown-learning-coach-6.4.1
npm run check
git diff --exit-code -- main.js
```

The desktop test package consists of main.js, manifest.json and styles.css only. Start with an isolated synthetic Vault and a staged receiver. No rollout, deployment or signed release is included. Confirm the recipient, study approval, deletion process and retention policy before using real data.
