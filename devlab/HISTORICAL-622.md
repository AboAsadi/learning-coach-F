# Historical 6.2.2 offline artifact intake
The Git history reviewed begins with the exact 6.4.1 import. The 6.2.2 package is not in that reviewed history. Do not fetch it from the real update endpoint as part of a diagnostic session.
 
An authorized operator may supply an existing, separately obtained copy of the signed channel envelope (named channel-envelope.json) and the four release files main.js, manifest.json, styles.css, telemetry-v4-worker.js in a new private input folder. No production signing key, tokens, user profiles, Vaults or participant data.
 
```bash
node devlab/verify-historical-622.mjs INPUT_FOLDER NEW_OUTPUT_FOLDER
```
 
This verifier uses the pinned trusted public key, checks signature over exact payload bytes, checks 6.2.2 identity and all four SHA-256 values before producing a fresh directory. It does not retrieve or publish anything and is not the Auto Updater. Use the resulting artifact only in the disconnected disposable lab. The historical-run workflow currently automates 6.4.1 -> 6.4.2, not 6.2.2 -> 6.4.2; adding a 6.2.2 scenario requires the actual verified package and checking its command/state schema. Never run either historic version with real data or a production network. The intake script has not yet been exercised against the genuine 6.2.2 envelope.

## Extended experiment
A separate workflow can acquire the exact public signed stable 6.2.2 envelope and four artifacts in a read-only bounded acquisition step before any private plugin launch. It stops on mismatched version, invalid signature or hash; no redirects, upload, enrollment or publication. The historical build executes only in the isolated Linux lab. If stable changes, supply a saved signed package. No complete database migration or production auto-update result is implied. A separate two-hour synthetic soak records a 30-minute checkpoint. No release or consent architecture changes.

First extended run 46601166486: exact 6.2.2 Ed25519 and four SHA-256 files verified; the first real historical session failed with File already exists. The revised test separates identity, fixture creation, course start/stop and persisted-state verification into explicit steps. A pre-existing fixture is accepted only with the exact synthetic bytes; no invariant or version check is removed. Historical retry on PR synchronization does not launch a second two-hour soak.

The first two-hour attempt reached the desktop but stopped at the harness-level 90-second timeout (run 46601166486), not a demonstrated plugin crash. The reviewed generic harness now allows a bounded per-session runner timeout; the soak session sets duration + 120 seconds, and historical session 120 seconds. New execution is required. The extended PR runs its two experiments on synchronization for this diagnostic iteration; long runs must be kept opt-in before general use.

Runs 46601635358 and 46601834226 independently verified historical identity and fixture creation, but course-start failed to complete within 120s. The course assertion remains unchanged in the full experiment. The separate note-only experiment checks exact note bytes and an edit after manual upgrade without starting a course; it cannot establish course-state or database migration. Its report is stored separately in historical-622-note-only. Synchronization runs only that bounded experiment; does not repeat the ongoing two-hour soak. No historical runtime source changes.

Verified run 46607333871: note-only 6.2.2 -> 6.4.2 experiment passed both actual desktop sessions, exact synthetic revision preserved and another edit succeeded. The two full historical course-start timeouts remain separate failed observations. Dashboard now distinguishes course-state upgrade, note-only upgrade, and 30-minute checkpoint from full soak. Missing results are not passes.
