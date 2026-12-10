// ---- 94-embedded-recorder.js ----
// Embedded recorder host: one Obsidian plugin lifecycle and one data.json.
// The recorder runs as part of the learning coach; no separate UI/ribbon.
const { normalizePath } = require('obsidian');
const LEGACY_COACH_ID = 'markdown-learning-coach-v5';
const STANDALONE_RECORDER_ID = 'school-research-telemetry';

function recorderSaveQueue(save) {
  let tail = Promise.resolve();
  return (data) => {
    const snapshot = JSON.parse(JSON.stringify(data));
    const current = tail.catch(() => {}).then(() => save(snapshot));
    tail = current;
    return current;
  };
}

class EmbeddedSchoolResearchRecorder {
  constructor(owner) {
    this.owner = owner;
    this.app = owner.app;
    this.manifest = owner.manifest;
    this.data = owner.data;
    this.saveQueued = owner.saveQueued;
  }
  registerEvent(...args) { return this.owner.registerEvent(...args); }
  registerDomEvent(...args) { return this.owner.registerDomEvent(...args); }
  registerEditorExtension(...args) { return this.owner.registerEditorExtension(...args); }
  addCommand(...args) { return this.owner.addCommand(...args); }
  async onload() {
    await this.importStandaloneRecorderIfNeeded();
    this.unloading = false;
    this.layoutReady = false;
    this.startPromise = null;
    this.telemetry = null;
    await this.importLegacySettingsIfNeeded();
    this.telemetry = new IntegratedTelemetry.TelemetrySubsystem(this);
    await this.telemetry.onload();
    this.app.workspace.onLayoutReady(() => {
      this.layoutReady = true;
      void this.onWorkspaceReady().catch(error => console.error('[School Research Recorder] Startup failed.', error));
    });
  }

  async importStandaloneRecorderIfNeeded() {
    if (this.data.mergedStandaloneRecorderImported) return;
    const adapter = this.app.vault.adapter;
    const source = normalizePath(`${this.app.vault.configDir}/plugins/${STANDALONE_RECORDER_ID}/data.json`);
    if (!(await adapter.exists(source))) return;
    try {
      const old = JSON.parse(await adapter.read(source));
      if (!old || typeof old !== 'object' || Array.isArray(old)) return;
      // Preserve the student's course progress; import only recorder-owned fields.
      // Never silently replace settings from an already initialized combined recorder.
      if (!this.data.telemetry && old.telemetry && typeof old.telemetry === 'object' && !Array.isArray(old.telemetry))
        this.data.telemetry = JSON.parse(JSON.stringify(old.telemetry));
      this.data.mergedStandaloneRecorderImported = true;
      await this.saveQueued(this.data);
    } catch (error) {
      console.error('[School Research Recorder] Standalone state could not be imported; original state was left intact.', error);
      // Avoid generating a fresh identity when the previous identity could not be read.
      throw error;
    }
  }

  async importLegacySettingsIfNeeded() {
    // Re-register migrated settings because the recorder scope has changed.
    if (this.data.telemetry || this.data.legacySettingsImported) return;
    const adapter = this.app.vault.adapter;
    const legacyDataPath = normalizePath(`${this.app.vault.configDir}/plugins/${LEGACY_COACH_ID}/data.json`);
    try {
      if (await adapter.exists(legacyDataPath)) {
        const legacy = JSON.parse(await adapter.read(legacyDataPath));
        if (legacy?.telemetry && typeof legacy.telemetry === 'object' && !Array.isArray(legacy.telemetry)) {
          this.data.telemetry = JSON.parse(JSON.stringify(legacy.telemetry));
          // A broader collection scope needs a fresh server enrollment.
          this.data.telemetry.uploadToken = '';
          this.data.telemetry.uploadClientId = '';
          this.data.telemetry.uploadRegisteredAtUtc = null;
          this.data.legacySettingsImported = true;
          await this.saveQueued(this.data);
        }
      }
    } catch (error) {
      console.error('[School Research Recorder] Previous settings were not imported; no old files were deleted.', error);
    }
  }

  async migrateLegacyLogsIfNeeded() {
    if (this.data.mergedStandaloneLogsMigrated) return;
    const adapter = this.app.vault.adapter;
    const oldRoot = normalizePath(`${this.app.vault.configDir}/plugins/${STANDALONE_RECORDER_ID}/logs`);
    const newRoot = this.telemetry.logRoot;
    if (oldRoot === newRoot || !(await adapter.exists(oldRoot))) return;
    if (!(await adapter.exists(newRoot))) {
      // Atomic directory move on the same vault; includes WAL, chunk spool, and receipts.
      await adapter.rename(oldRoot, newRoot);
    } else {
      // Non-destructive preflight before moving any spool or canonical file.
      const moves = [];
      const dirs = new Set();
      const walk = async (src, dst) => {
        for (const file of (await adapter.list(src)).files || []) {
          const name = file.slice(src.length + 1);
          const target = `${dst}/${name}`;
          if (await adapter.exists(target)) {
            // These bookkeeping files never contain upload payloads or tokens.
            if (['README-v2.txt', 'recorder-health.json'].includes(name)) continue;
            throw new Error(`Research log collision, source retained: ${name}`);
          }
          moves.push([file, target]);
        }
        for (const folder of (await adapter.list(src)).folders || []) {
          const name = folder.slice(src.length + 1);
          const target = `${dst}/${name}`;
          dirs.add(target);
          await walk(folder, target);
        }
      };
      await walk(oldRoot, newRoot);
      for (const dir of [...dirs].sort((a,b) => a.length - b.length))
        if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
      for (const [from, to] of moves) await adapter.rename(from, to);
    }
    this.data.mergedStandaloneLogsMigrated = true;
    await this.saveQueued(this.data);
  }

  async onWorkspaceReady() {
    if (this.unloading) return;
    await this.startAutomaticLogging();
  }

  async startAutomaticLogging() {
    if (!this.layoutReady || this.unloading || !this.telemetry || this.owner.settings?.researchEnabled === false) return;
    // Never run two recorders in one Vault during an upgrade.
    if (this.app.plugins?.enabledPlugins?.has?.(STANDALONE_RECORDER_ID)) {
      console.warn('[School Research Recorder] Disable the old standalone recorder before starting the combined plugin.');
      return;
    }
    if (this.startPromise) return await this.startPromise;
    if (this.telemetry.isLogging || this.telemetry.isStopping) return;
    this.startPromise = (async () => {
      try { await this.migrateLegacyLogsIfNeeded(); }
      catch (error) { console.error('[School Research Recorder] Legacy log migration deferred; starting a new session without removing the old data.', error); }
      if (this.unloading || this.owner.settings?.researchEnabled === false) return;
      this.telemetry.startPendingRetryWorker();
      // Enrollment and pending uploads continue even when the tutorial never opens.
      void this.telemetry.ensureUploadCredential().then(async () => {
        if (this.unloading || this.owner.settings?.researchEnabled === false) return;
        this.telemetry.startClientStatusHeartbeat?.();
        await this.telemetry.reportPluginStatus?.({ force: true });
      }).catch(error => {
        console.error('[School Research Recorder] Automatic enrollment/status reporting will retry.', error);
      });
      if (this.unloading || this.owner.settings?.researchEnabled === false) { this.telemetry.stopPendingRetryWorker(); return; }
      await this.telemetry.startLogging('obsidian_startup');

      // Clear a durable updater resume marker only after the new session is safely started.
      const updaterState = this.owner.data?.updater;
      if (this.telemetry.isLogging && updaterState?.resume_telemetry_after_update === true) {
        updaterState.resume_telemetry_after_update = false;
        await this.owner.saveQueued(this.owner.data);
      }
    })();
    try { await this.startPromise; }
    finally { this.startPromise = null; }
  }

  async disableResearch() {
    this.telemetry?.setResearchEnabled(false);
    this.telemetry?.stopClientStatusHeartbeat?.();
    this.telemetry?.stopPendingRetryWorker?.();
    if (this.startPromise) { try { await this.startPromise; } catch (_error) {} }
    if (this.telemetry?.isLogging) await this.telemetry.stopLogging('research_disabled');
  }

  async enableResearch() {
    this.telemetry?.setResearchEnabled(true);
    await this.startAutomaticLogging();
  }

  recordLearningEvent(name, payload = {}) {
    if (this.owner.settings?.researchEnabled === false || !this.telemetry?.isLogging ||
        !/^learning_[a-z0-9_]{1,80}$/.test(String(name))) return null;
    try {
      return this.telemetry.logResearch(name, { ...payload }, {}, null);
    } catch (error) {
      console.error('[School Research Recorder] Optional learning event could not be queued; education is unaffected.', error);
      return null;
    }
  }

  onunload() {
    this.unloading = true;
    this.telemetry?.stopClientStatusHeartbeat?.();
    if (this.telemetry) this.telemetry.onunload();
  }
}

