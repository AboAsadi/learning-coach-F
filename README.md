# Markdown Learning Coach 6.5.0

Internal team desktop build. The plugin ID and historical directory are unchanged. [Persian test and data guide](docs/study-FA.md) · [Offline graph guide](docs/offline-graph-FA.md) · [Receiver changes](https://github.com/AboAsadi/pkm-telemetry-server-f/pull/8)

## Current runtime

- Course material, progress, the sidebar and adaptive education settings remain available. Unchanged exercises and course metadata are reused.
- The team activity recorder and automatic Vault/File Recovery snapshots start after Obsidian is ready. Activity events contain timestamps and event types, not note text, filenames, key values or clipboard contents.
- Snapshot archives are a separate payload and can contain eligible Vault documents and scoped File Recovery data. They are gzip-compressed locally; the client checks the archive SHA-256 before transfer and verifies the server receipt and local file integrity before acknowledging it. Failed or unconfirmed uploads remain queued for retry.
- Graph analysis is not performed on the user's computer. Event logs and authorized snapshots are available for later offline analysis. The runtime excludes the legacy graph-analysis recorder, remote assignments and signed updater. Old archives and server records are untouched.

## Build and verify

```bash
cd plugin/markdown-learning-coach-6.4.1
npm run check
git diff --exit-code -- main.js
```

The desktop test package consists of main.js, manifest.json and styles.css only. Start with an isolated synthetic Vault and a staged receiver. No rollout, deployment or signed release is included. This build is intended for the informed internal team; confirm the receiver, access controls, retention and deletion process before wider use.
