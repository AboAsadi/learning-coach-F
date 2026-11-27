# Markdown Learning Coach — 6.4.2

Current internal development-team release: **6.4.2**. The historical source directory `plugin/markdown-learning-coach-6.4.1/` and Obsidian plugin ID `markdown-learning-coach-v5` are retained to preserve compatibility and build paths. The original 6.4.1 installer and its historical hashes remain unchanged.

This version includes the existing Vault and scoped incremental File Recovery synchronization, crash-resilient recovery, and SQLite operational metadata for Recovery, Snapshot queues and Telemetry transport. It preserves the Telemetry v4 and Snapshot wire formats and the existing receiver API. See [SQLite architecture and migration notes](plugin/markdown-learning-coach-6.4.1/OPERATIONAL-SQLITE-FA.md) and [installation instructions](plugin/markdown-learning-coach-6.4.1/README-INSTALL-FA.md).

## Build and verify

```bash
cd plugin/markdown-learning-coach-6.4.1
npm run check
git diff --exit-code -- main.js
```

The internal installer is named `learning-coach-6.4.2.zip`, containing main.js, manifest.json, styles.css and telemetry-v4-worker.js. Verify its SHA-256 before installation. The original reconstructed source is not claimed to be the lost original Git history.

## Scope and restrictions

Private development-team release, not research-cohort approval. Version naming does not establish safety, completeness, consent or measured performance. Use isolated synthetic vaults for validation. The inherited consent gate and the missing complete Telemetry downgrade tool remain release limitations; do not distribute to real participants until consent, revocation, retention/deletion, encryption and governance are implemented and reviewed. No forced update, signed VPS updater publication, channel promotion, participant enrollment or expanded collection is part of this release. The repository contains source/build artifacts only, not participant data or credentials.

Server and dashboard: [pkm-telemetry-server](https://github.com/helliprojects/pkm-telemetry-server). Private repository; no open-source license has been assigned.
