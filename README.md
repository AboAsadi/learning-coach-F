# Markdown Learning Coach — Source Repository

The operational Markdown Learning Coach **v6.4.1** is preserved in
[`plugin/markdown-learning-coach-6.4.1/`](plugin/markdown-learning-coach-6.4.1/).

The directory contains the **losslessly reconstructed source** (21 functional modules and the verbatim bundle header), the exact currently supplied installable files (`main.js`, `manifest.json`, `styles.css`, `telemetry-v4-worker.js`), the deterministic build script, baseline SHA-256 verification, Persian documentation, and the unchanged original installer ZIP.

### Verify the release baseline

```bash
cd plugin/markdown-learning-coach-6.4.1
npm run build
npm run check
```

The rebuild matches the user's supplied installer byte-for-byte when source is unchanged. The reconstructed module layout is **not claimed to be the lost original Git history**.

### Experimental File Recovery work

The independent, read-only File Recovery auditor is proposed in [draft PR #1](https://github.com/helliprojects/learning-coach/pull/1). It is **not part of the operational 6.4.1 build**, and is not merged here.

### Research data and consent

This repository contains **plugin source and distribution artifacts only**, not any participant archives, vaults, research recordings, queue states, access tokens, or secrets. The supplied v6.4.1 has prior consent-gate modifications that require an independent privacy review before deployment to real research participants. Importing its exact code to GitHub does not validate those behaviors.

This is a **private repository**; no open-source license has been assigned.
