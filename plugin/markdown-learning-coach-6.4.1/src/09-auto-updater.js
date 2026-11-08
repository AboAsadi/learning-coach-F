// ---- 09-auto-updater.js ----
// Signed, idle-safe self updater for the integrated Learning Coach + Telemetry plugin.
// No UI, no status-bar indicator, and no learner interaction are added.
const PluginAutoUpdater = (() => {
  const { FileSystemAdapter } = require('obsidian');
  const fs = require('fs');
  const fsp = fs.promises;
  const path = require('path');
  const https = require('https');
  const crypto = require('crypto');
  const vm = require('vm');

  const UPDATE_BASE_URL = 'https://updates.biotron.ir';
  const DEFAULT_UPDATE_CHANNEL = 'stable';
  const UPDATE_PUBLIC_KEY_PEM = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAN2FC7tTv6sTtNrtniefQ2rL+v3zFr3CgwB95cRDxFP4=\n-----END PUBLIC KEY-----";
  const UPDATE_LEGACY_PUBLIC_KEY_PEM = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAN2FC7tTv6sTtNrtniefQ2rL+v3zFr3CgwB95cRDxFP4=\n-----END PUBLIC KEY-----";
  const CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000;
  const IDLE_POLL_INTERVAL_MS = 60 * 1000;
  const MIN_IDLE_MS = 10 * 60 * 1000;
  const MIN_WINDOW_BLUR_MS = 2 * 60 * 1000;
  const REQUEST_TIMEOUT_MS = 45 * 1000;
  const MAX_MANIFEST_BYTES = 64 * 1024;
  const MAX_FILE_BYTES = 5 * 1024 * 1024;
  const JOURNAL_NAME = '.pkm-update-journal.json';
  const STAGING_DIR_NAME = '.pkm-update-staging';
  const BACKUP_DIR_NAME = '.pkm-update-backups';
  const MAX_BACKUPS = 2;

  function getPluginDirectory(host) {
    const adapter = host?.app?.vault?.adapter;
    if (!(adapter instanceof FileSystemAdapter) || typeof adapter.getBasePath !== 'function') {
      throw new Error('desktop_filesystem_unavailable');
    }
    const base = adapter.getBasePath();
    const configDir = String(host.app.vault.configDir || '.obsidian');
    const pluginId = String(host.manifest?.id || '');
    if (!/^[A-Za-z0-9._-]+$/.test(pluginId)) throw new Error('plugin_id_invalid');
    return path.resolve(base, configDir, 'plugins', pluginId);
  }

  async function exists(filePath) {
    try { await fsp.access(filePath); return true; } catch (_error) { return false; }
  }

  async function atomicWriteJson(filePath, value) {
    const temporary = `${filePath}.tmp`;
    await fsp.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
    const handle = await fsp.open(temporary, 'r+');
    try { await handle.sync(); } finally { await handle.close(); }
    await fsp.rename(temporary, filePath);
  }

  async function readJson(filePath) {
    return JSON.parse(await fsp.readFile(filePath, 'utf8'));
  }

  async function hashFile(filePath) {
    return await new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = fs.createReadStream(filePath);
      stream.on('data', chunk => hash.update(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(hash.digest('hex')));
    });
  }

  function verifyEnvelope(envelope) {
    if (!envelope || envelope.format !== 'pkm-plugin-update-manifest-v1' || envelope.signature_alg !== 'Ed25519') {
      throw new Error('manifest_envelope_invalid');
    }
    if (typeof envelope.payload_b64 !== 'string' || typeof envelope.signature_b64 !== 'string') {
      throw new Error('manifest_signature_missing');
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(envelope.payload_b64) || !/^[A-Za-z0-9+/]+={0,2}$/.test(envelope.signature_b64)) {
      throw new Error('manifest_base64_invalid');
    }
    const payloadBytes = Buffer.from(envelope.payload_b64, 'base64');
    const signature = Buffer.from(envelope.signature_b64, 'base64');
    if (!payloadBytes.length || payloadBytes.length > MAX_MANIFEST_BYTES || signature.length !== 64) {
      throw new Error('manifest_size_invalid');
    }
    const trustedKeys = [UPDATE_PUBLIC_KEY_PEM, UPDATE_LEGACY_PUBLIC_KEY_PEM].filter(value => typeof value === 'string' && value.includes('BEGIN PUBLIC KEY'));
    const verified = trustedKeys.some(publicKey => crypto.verify(null, payloadBytes, publicKey, signature));
    if (!verified) throw new Error('manifest_signature_invalid');
    let payload;
    try { payload = JSON.parse(payloadBytes.toString('utf8')); }
    catch (_error) { throw new Error('manifest_payload_invalid'); }
    return payload;
  }

  function requestBuffer(urlValue, maxBytes, headers = {}) {
    return new Promise((resolve, reject) => {
      let url;
      try { url = new URL(urlValue); } catch (_error) { reject(new Error('url_invalid')); return; }
      if (url.protocol !== 'https:' || url.hostname !== 'updates.biotron.ir' || url.port) {
        reject(new Error('update_host_not_allowed'));
        return;
      }
      const request = https.get(url, {
        headers: {
          Accept: 'application/json, application/octet-stream',
          'User-Agent': 'Markdown-Learning-Coach-Updater/1',
          ...headers,
        },
      }, response => {
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`http_status_${response.statusCode || 0}`));
          return;
        }
        const contentLength = Number(response.headers['content-length'] || 0);
        if (contentLength > maxBytes) {
          response.destroy(new Error('response_too_large'));
          reject(new Error('response_too_large'));
          return;
        }
        const chunks = [];
        let total = 0;
        response.on('data', chunk => {
          total += chunk.length;
          if (total > maxBytes) {
            response.destroy(new Error('response_too_large'));
            return;
          }
          chunks.push(chunk);
        });
        response.on('error', reject);
        response.on('end', () => resolve(Buffer.concat(chunks, total)));
      });
      request.setTimeout(REQUEST_TIMEOUT_MS, () => request.destroy(new Error('request_timeout')));
      request.on('error', reject);
    });
  }

  async function downloadResumable(urlValue, partPath, expectedSize) {
    const parsed = new URL(urlValue);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'updates.biotron.ir' || parsed.port) throw new Error('download_host_not_allowed');
    let offset = 0;
    if (await exists(partPath)) {
      const stat = await fsp.stat(partPath);
      offset = stat.size;
      if (offset > expectedSize) {
        await fsp.unlink(partPath);
        offset = 0;
      }
      if (offset === expectedSize) return;
    }

    await new Promise((resolve, reject) => {
      const headers = { Accept: 'application/octet-stream', 'User-Agent': 'Markdown-Learning-Coach-Updater/1' };
      if (offset > 0) headers.Range = `bytes=${offset}-`;
      const request = https.get(parsed, { headers }, response => {
        let writeOffset = offset;
        let flags = offset > 0 ? 'a' : 'w';
        if (offset > 0 && response.statusCode === 206) {
          const range = String(response.headers['content-range'] || '').match(/^bytes (\d+)-(\d+)\/(\d+)$/);
          if (!range || Number(range[1]) !== offset || Number(range[3]) !== expectedSize) {
            response.resume();
            reject(new Error('range_response_invalid'));
            return;
          }
        } else if (response.statusCode === 200) {
          writeOffset = 0;
          flags = 'w';
        } else if (response.statusCode === 416 && offset === expectedSize) {
          response.resume();
          resolve();
          return;
        } else {
          const status = response.statusCode || 0;
          response.resume();
          reject(new Error(`download_http_status_${status}`));
          return;
        }

        const stream = fs.createWriteStream(partPath, { flags, mode: 0o600 });
        let received = 0;
        let settled = false;
        const fail = error => {
          if (settled) return;
          settled = true;
          stream.destroy();
          reject(error);
        };
        response.on('data', chunk => {
          received += chunk.length;
          if (writeOffset + received > expectedSize || writeOffset + received > MAX_FILE_BYTES) {
            response.destroy(new Error('download_size_limit_exceeded'));
            fail(new Error('download_size_limit_exceeded'));
          }
        });
        response.on('error', fail);
        stream.on('error', fail);
        stream.on('finish', () => {
          if (settled) return;
          settled = true;
          stream.close(error => error ? reject(error) : resolve());
        });
        response.pipe(stream);
      });
      request.setTimeout(REQUEST_TIMEOUT_MS, () => request.destroy(new Error('download_timeout')));
      request.on('error', reject);
    });

    const stat = await fsp.stat(partPath);
    if (stat.size !== expectedSize) throw new Error('download_incomplete');
  }

  async function verifyFileSyntax(filePath, fileName) {
    if (fileName !== 'main.js' && fileName !== 'telemetry-v4-worker.js') return;
    const source = await fsp.readFile(filePath, 'utf8');
    new vm.Script(source, { filename: fileName });
  }

  async function restoreFromBackup(pluginDir, journal) {
    const backupDir = path.resolve(pluginDir, String(journal.backup_dir || ''));
    const allowedRoot = path.resolve(pluginDir, BACKUP_DIR_NAME);
    if (!backupDir.startsWith(`${allowedRoot}${path.sep}`)) throw new Error('rollback_path_invalid');
    for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
      const backupFile = path.join(backupDir, fileName);
      if (!(await exists(backupFile))) throw new Error(`rollback_backup_missing_${fileName}`);
      const target = path.join(pluginDir, fileName);
      const temporary = `${target}.rollback.tmp`;
      await fsp.copyFile(backupFile, temporary);
      await fsp.rename(temporary, target);
    }
  }

  async function pruneBackups(pluginDir) {
    const backupRoot = path.join(pluginDir, BACKUP_DIR_NAME);
    if (!(await exists(backupRoot))) return;
    const entries = await fsp.readdir(backupRoot, { withFileTypes: true });
    const directories = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const fullPath = path.join(backupRoot, entry.name);
      const stat = await fsp.stat(fullPath);
      directories.push({ fullPath, mtimeMs: stat.mtimeMs });
    }
    directories.sort((a, b) => b.mtimeMs - a.mtimeMs);
    for (const entry of directories.slice(MAX_BACKUPS)) await fsp.rm(entry.fullPath, { recursive: true, force: true });
  }

  async function cleanupStage(pluginDir, releaseId) {
    if (!/^[A-Za-z0-9._-]{1,100}$/.test(String(releaseId || ''))) return;
    const stageRoot = path.join(pluginDir, STAGING_DIR_NAME);
    const stageDir = path.resolve(stageRoot, releaseId);
    if (stageDir.startsWith(`${path.resolve(stageRoot)}${path.sep}`)) {
      await fsp.rm(stageDir, { recursive: true, force: true });
    }
  }

  async function recoverInterruptedInstall(host) {
    let pluginDir;
    try { pluginDir = getPluginDirectory(host); }
    catch (_error) { return { recovered: false, reason: 'filesystem_unavailable' }; }
    const journalPath = path.join(pluginDir, JOURNAL_NAME);
    if (!(await exists(journalPath))) return { recovered: false, reason: 'no_journal' };
    const journal = await readJson(journalPath);
    if (!journal || journal.schema !== 1 || !['prepared', 'applying', 'installed'].includes(journal.phase)) {
      throw new Error('update_journal_invalid');
    }
    const manifestPath = path.join(pluginDir, 'manifest.json');
    let diskVersion = null;
    try { diskVersion = (await readJson(manifestPath)).version ?? null; } catch (_error) { diskVersion = null; }
    let installedHashesMatch = journal.phase === 'installed' && diskVersion === journal.to_version && host.manifest?.version === journal.to_version;
    if (installedHashesMatch) {
      for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
        const expected = journal.file_hashes?.[fileName];
        if (!/^[a-f0-9]{64}$/.test(String(expected || '')) || !(await exists(path.join(pluginDir, fileName))) || await hashFile(path.join(pluginDir, fileName)) !== expected) {
          installedHashesMatch = false;
          break;
        }
      }
    }
    if (installedHashesMatch) {
      await fsp.unlink(journalPath);
      await cleanupStage(pluginDir, journal.release_id);
      await pruneBackups(pluginDir);
      return { recovered: true, reason: 'committed', version: diskVersion };
    }
    await restoreFromBackup(pluginDir, journal);
    await fsp.unlink(journalPath).catch(() => {});
    await cleanupStage(pluginDir, journal.release_id);
    return { recovered: true, reason: 'rolled_back', version: journal.from_version };
  }

  class AutoUpdater {
    constructor(host) {
      this.host = host;
      this.stopped = false;
      this.busy = false;
      this.checkInFlight = false;
      this.checkPromise = null;
      this.manualCheckRequested = false;
      this.processPromise = null;
      this.pendingRelease = null;
      this.lastActivityAt = Date.now();
      this.windowBlurAt = this.windowIsFocused() ? null : Date.now();
      this.failureCount = 0;
      this.checkFailureCount = 0;
      this.nextAttemptAt = 0;
      this.initialTimer = null;
      this.checkTimer = null;
      this.checkRetryTimer = null;
      this.idleTimer = null;
      this.onlineHandler = null;
      this.activityHandler = null;
      this.blurHandler = null;
      this.focusHandler = null;
      this.pluginDir = null;
      this.channel = DEFAULT_UPDATE_CHANNEL;
    }

    async onload() {
      if (this.stopped) return;
      try { this.pluginDir = getPluginDirectory(this.host); }
      catch (error) {
        console.warn('[Learning Coach Updater] Disabled on this platform:', error.message);
        return;
      }
      await fsp.mkdir(this.pluginDir, { recursive: true });
      this.host.data.updater = this.host.data.updater && typeof this.host.data.updater === 'object'
        ? this.host.data.updater : { schema: 1 };
      this.channel = ['stable', 'pilot'].includes(this.host.data.updater.channel)
        ? this.host.data.updater.channel : DEFAULT_UPDATE_CHANNEL;
      this.host.data.updater.channel = this.channel;
      await this.host.saveQueued(this.host.data);
      this.attachActivityTracking();
      const initialDelay = 60 * 1000 + Math.floor(Math.random() * 120 * 1000);
      this.initialTimer = window.setTimeout(() => void this.checkForUpdates(), initialDelay);
      this.checkTimer = window.setInterval(() => void this.checkForUpdates(), CHECK_INTERVAL_MS);
      this.idleTimer = window.setInterval(() => void this.processPendingUpdate(), IDLE_POLL_INTERVAL_MS);
      this.onlineHandler = () => {
        if (!this.stopped) {
          this.nextAttemptAt = 0;
          void this.checkForUpdates();
          void this.processPendingUpdate();
        }
      };
      window.addEventListener('online', this.onlineHandler);
    }

    onunload() {
      this.stopped = true;
      for (const timer of [this.initialTimer, this.checkTimer, this.checkRetryTimer, this.idleTimer]) {
        if (timer) window.clearTimeout(timer);
        if (timer) window.clearInterval(timer);
      }
      this.initialTimer = this.checkTimer = this.checkRetryTimer = this.idleTimer = null;
      if (this.onlineHandler) window.removeEventListener('online', this.onlineHandler);
      if (this.activityHandler) {
        for (const eventName of ['keydown', 'pointerdown', 'mousedown', 'wheel', 'touchstart', 'input', 'change', 'scroll']) {
          window.removeEventListener(eventName, this.activityHandler, true);
        }
      }
      if (this.blurHandler) window.removeEventListener('blur', this.blurHandler);
      if (this.focusHandler) window.removeEventListener('focus', this.focusHandler);
      this.onlineHandler = this.activityHandler = this.blurHandler = this.focusHandler = null;
    }

    attachActivityTracking() {
      this.activityHandler = () => this.markActivity();
      for (const eventName of ['keydown', 'pointerdown', 'mousedown', 'wheel', 'touchstart', 'input', 'change', 'scroll']) {
        window.addEventListener(eventName, this.activityHandler, { capture: true, passive: true });
      }
      this.blurHandler = () => { this.windowBlurAt = Date.now(); };
      this.focusHandler = () => { this.windowBlurAt = null; this.markActivity(); };
      window.addEventListener('blur', this.blurHandler);
      window.addEventListener('focus', this.focusHandler);
      for (const eventName of ['file-open', 'active-leaf-change', 'layout-change']) {
        try {
          this.host.registerEvent(this.host.app.workspace.on(eventName, () => this.markActivity()));
        } catch (_error) { /* Event availability differs across Obsidian versions. */ }
      }
    }

    markActivity() {
      this.lastActivityAt = Date.now();
      if (this.windowIsFocused()) this.windowBlurAt = null;
    }

    windowIsFocused() {
      try {
        if (typeof window.hasFocus === 'function') return window.hasFocus();
        return document.hasFocus();
      } catch (_error) { return true; }
    }

    isIdleNow() {
      const focused = this.windowIsFocused();
      if (focused) {
        this.windowBlurAt = null;
        return false;
      }
      if (this.windowBlurAt == null) this.windowBlurAt = Date.now();
      return AutoUpdaterCore.isIdleEligible({
        now: Date.now(),
        lastActivityAt: this.lastActivityAt,
        windowBlurAt: this.windowBlurAt,
        windowFocused: false,
        minIdleMs: MIN_IDLE_MS,
        minBlurMs: MIN_WINDOW_BLUR_MS,
      });
    }

    isLearningActive() {
      const state = this.host.data?.tutorial ?? {};
      const active = Boolean(state.active && state.stage !== 'FINISHED');
      const controllerState = this.host.controller?.state;
      const controllerActive = Boolean(controllerState?.active && controllerState.stage !== 'FINISHED');
      return active || controllerActive || Boolean(this.host.controller?.isBusy);
    }

    async persistState(patch) {
      const current = this.host.data.updater && typeof this.host.data.updater === 'object' ? this.host.data.updater : { schema: 1 };
      this.host.data.updater = { ...current, ...patch, schema: 1, updated_at_utc: new Date().toISOString() };
      await this.host.saveQueued(this.host.data);
      const report = this.host.telemetry?.reportPluginStatus?.();
      if (report && typeof report.catch === 'function') {
        void report.catch(error => console.debug('[Learning Coach Updater] Status report deferred:', error?.message || error));
      }
    }

    async fetchSignedManifest() {
      const url = `${UPDATE_BASE_URL}/v1/channels/${this.channel}.json`;
      const bytes = await requestBuffer(url, MAX_MANIFEST_BYTES, { Accept: 'application/json' });
      let envelope;
      try { envelope = JSON.parse(bytes.toString('utf8')); }
      catch (_error) { throw new Error('manifest_json_invalid'); }
      const payload = verifyEnvelope(envelope);
      const validation = AutoUpdaterCore.validateReleasePayload(payload, {
        pluginId: this.host.manifest.id,
        channel: this.channel,
        baseUrl: UPDATE_BASE_URL,
        currentMinAppVersion: this.host.manifest.minAppVersion,
      });
      if (!validation.ok) throw new Error(validation.reason);
      return payload;
    }

    async checkForUpdates({ manual = false } = {}) {
      if (this.stopped || !this.pluginDir) return { status: 'unavailable' };
      if (this.busy) {
        if (manual && this.pendingRelease) return await this.processPendingUpdate({ manual: true });
        return { status: 'busy' };
      }
      if (this.checkPromise) {
        // A user click upgrades an already-running scheduled check to the manual
        // path. Both callers await the same manifest request and installation.
        if (manual) this.manualCheckRequested = true;
        return await this.checkPromise;
      }

      this.manualCheckRequested = Boolean(manual);
      this.checkInFlight = true;
      const checkTask = this.performUpdateCheck();
      this.checkPromise = checkTask;
      try {
        return await checkTask;
      } finally {
        if (this.checkPromise === checkTask) this.checkPromise = null;
        this.checkInFlight = false;
        this.manualCheckRequested = false;
      }
    }

    async performUpdateCheck() {
      try {
        await this.persistState({ channel: this.channel, update_status: 'checking', last_error_code: null });
        const payload = await this.fetchSignedManifest();
        this.checkFailureCount = 0;
        if (this.checkRetryTimer) window.clearTimeout(this.checkRetryTimer);
        this.checkRetryTimer = null;
        const currentVersion = String(this.host.manifest.version || '0.0.0');
        const comparison = AutoUpdaterCore.compareVersions(payload.version, currentVersion);
        const shouldApply = payload.rollback ? comparison < 0 : comparison > 0;
        const identity = this.host.telemetry?.settings?.deviceId || this.host.telemetry?.settings?.participantId || '';
        const eligible = AutoUpdaterCore.isRolloutEligible(identity, payload.rollout.salt, payload.rollout.percentage);
        await this.persistState({ channel: this.channel, last_check_utc: new Date().toISOString(), last_error_code: null });
        if (!shouldApply || !eligible) {
          this.pendingRelease = null;
          const status = eligible ? 'up_to_date' : 'outside_rollout';
          await this.persistState({ pending_version: null, update_status: status });
          return { status };
        }

        this.pendingRelease = payload;
        await this.persistState({ pending_version: payload.version, update_status: 'available' });
        if (this.manualCheckRequested) {
          return await this.processPendingUpdate({ manual: true });
        }
        void this.processPendingUpdate();
        return { status: 'available', version: payload.version };
      } catch (error) {
        const code = String(error?.message || 'update_check_failed').slice(0, 80);
        this.checkFailureCount += 1;
        const backoff = Math.min(6 * 60 * 60 * 1000, 5 * 60 * 1000 * (2 ** Math.min(this.checkFailureCount - 1, 6)));
        console.warn('[Learning Coach Updater] Update check deferred:', code);
        await this.persistState({ last_check_utc: new Date().toISOString(), last_error_code: code, update_status: 'deferred' }).catch(() => {});
        if (!this.stopped && !this.checkRetryTimer) {
          this.checkRetryTimer = window.setTimeout(() => {
            this.checkRetryTimer = null;
            void this.checkForUpdates();
          }, backoff);
        }
        return { status: 'deferred', error: code };
      }
    }

    async telemetrySafetySnapshot({ allowPendingUploads = false } = {}) {
      const telemetry = this.host.telemetry;
      if (!telemetry) return { safe: true, blockers: [] };
      if (typeof telemetry.getUpdateSafetySnapshot !== 'function') return { safe: false, blockers: ['telemetry_guard_unavailable'] };
      return await telemetry.getUpdateSafetySnapshot({ flushLocalQueue: true, allowPendingUploads });
    }

    async processPendingUpdate({ manual = false } = {}) {
      if (this.stopped || !this.pendingRelease) return { status: 'busy' };
      if (this.busy) {
        if (!manual || !this.processPromise) return { status: 'busy' };
        // Let a scheduled attempt finish its current safety check. If it deferred
        // because telemetry/tutorial was active, immediately retry through the
        // explicit manual path rather than making the user click a second time.
        await this.processPromise.catch(() => {});
        await new Promise(resolve => window.setTimeout(resolve, 0));
        if (this.stopped || !this.pendingRelease) return { status: 'already_handled' };
        if (this.busy) return { status: 'busy' };
        return await this.processPendingUpdate({ manual: true });
      }
      if (!manual && Date.now() < this.nextAttemptAt) return { status: 'backoff' };
      if (!manual && (!this.isIdleNow() || this.isLearningActive())) return { status: 'waiting_for_idle' };
      if (manual) this.nextAttemptAt = 0;

      this.busy = true;
      const processTask = this.runPendingUpdateProcess({ manual });
      this.processPromise = processTask;
      try {
        return await processTask;
      } finally {
        if (this.processPromise === processTask) this.processPromise = null;
        this.busy = false;
      }
    }

    async runPendingUpdateProcess({ manual = false } = {}) {
      let pauseState = null;
      try {
        const telemetry = this.host.telemetry;
        if (!telemetry || typeof telemetry.pauseForUpdate !== 'function') {
          throw new Error('telemetry_update_pause_unavailable');
        }
        // Telemetry 6.4 records for the whole Obsidian session, not only while a
        // lesson is open. Both scheduled and manual installs must seal that session.
        // Pending uploads may remain on disk; the updater never replaces logs/spools.
        pauseState = await telemetry.pauseForUpdate();

        const snapshot = await this.telemetrySafetySnapshot({ allowPendingUploads: true });
        const safety = AutoUpdaterCore.evaluateSafety({
          tutorialActive: manual ? false : this.isLearningActive(),
          controllerBusy: manual ? false : Boolean(this.host.controller?.isBusy),
          telemetrySafe: snapshot.safe === true,
          saveQueueSafe: true,
        });
        if (!safety.safe) {
          throw new Error(`${manual ? 'manual_' : ''}update_safety_blocked_${safety.blockers.join('_')}`);
        }

        await this.host.saveQueued(this.host.data);
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) {
          throw new Error('idle_gate_changed_before_download');
        }

        const release = this.pendingRelease;
        await this.persistState({ update_status: 'downloading', pending_version: release.version, last_attempt_utc: new Date().toISOString() });
        const stageDir = await this.downloadAndVerifyRelease(release);
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) {
          throw new Error('idle_gate_changed_after_download');
        }

        const finalSnapshot = await this.telemetrySafetySnapshot({ allowPendingUploads: true });
        if (!finalSnapshot.safe) {
          throw new Error(`update_final_safety_blocked_${(finalSnapshot.blockers || []).join('_')}`);
        }
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) {
          throw new Error('idle_gate_changed_before_install');
        }

        const applyResult = await this.applyRelease(release, stageDir, { manual, pauseState });
        return { status: applyResult?.status || 'updated', version: release.version, manual };
      } catch (error) {
        this.failureCount += 1;
        const backoff = Math.min(6 * 60 * 60 * 1000, 60 * 1000 * (2 ** Math.min(this.failureCount, 8)));
        this.nextAttemptAt = Date.now() + backoff;
        const code = String(error?.message || 'update_apply_failed').slice(0, 80);
        console.warn('[Learning Coach Updater] Update deferred safely:', code);
        await this.persistState({ update_status: 'deferred', last_error_code: code, pending_version: this.pendingRelease?.version ?? null }).catch(() => {});
        if (pauseState && !this.stopped && !this.host.unloading) {
          const courseState = this.host.data?.courses?.[this.host.activeCourseId] || this.host.data?.tutorial;
          if (pauseState.tutorialWasActive && !this.host.controller &&
              courseState?.active && courseState?.stage !== 'FINISHED') {
            try {
              if (typeof this.host.startCourse === 'function') await this.host.startCourse(this.host.activeCourseId || 'markdown', false);
              else if (typeof this.host.start === 'function') await this.host.start(false);
            } catch (resumeError) {
              console.error('[Learning Coach Updater] Tutorial resume after deferred update was deferred.', resumeError);
            }
          }
          await this.host.telemetry?.resumeAfterUpdate?.(pauseState, manual ? 'manual_update_failed' : 'scheduled_update_deferred');
        }
        return { status: 'deferred', error: code, manual };
      }
    }

    async downloadAndVerifyRelease(release) {
      const stageRoot = path.join(this.pluginDir, STAGING_DIR_NAME);
      const stageDir = path.join(stageRoot, release.release_id);
      await fsp.mkdir(stageDir, { recursive: true, mode: 0o700 });
      for (const file of release.files) {
        const finalPath = path.join(stageDir, file.path);
        const partPath = `${finalPath}.part`;
        if (await exists(finalPath)) {
          const stat = await fsp.stat(finalPath);
          if (stat.size === file.size && await hashFile(finalPath) === file.sha256) continue;
          await fsp.unlink(finalPath);
        }
        await downloadResumable(file.url, partPath, file.size);
        const actualHash = await hashFile(partPath);
        if (actualHash !== file.sha256) {
          await fsp.unlink(partPath).catch(() => {});
          throw new Error(`file_hash_mismatch_${file.path}`);
        }
        await fsp.rename(partPath, finalPath);
        await verifyFileSyntax(finalPath, file.path);
      }

      const downloadedManifest = await readJson(path.join(stageDir, 'manifest.json'));
      if (downloadedManifest.id !== this.host.manifest.id || downloadedManifest.version !== release.version || downloadedManifest.minAppVersion !== release.min_app_version || downloadedManifest.isDesktopOnly !== true) {
        throw new Error('release_manifest_mismatch');
      }
      await verifyFileSyntax(path.join(stageDir, 'main.js'), 'main.js');
      await verifyFileSyntax(path.join(stageDir, 'telemetry-v4-worker.js'), 'telemetry-v4-worker.js');
      return stageDir;
    }

    async createBackupDirectory(release) {
      const backupRoot = path.join(this.pluginDir, BACKUP_DIR_NAME);
      await fsp.mkdir(backupRoot, { recursive: true, mode: 0o700 });
      await pruneBackups(this.pluginDir);
      const safeFrom = String(this.host.manifest.version || 'unknown').replace(/[^A-Za-z0-9._-]/g, '_');
      const safeTo = String(release.version).replace(/[^A-Za-z0-9._-]/g, '_');
      const backupName = `${Date.now()}-${safeFrom}-to-${safeTo}`;
      const backupDir = path.join(backupRoot, backupName);
      await fsp.mkdir(backupDir, { mode: 0o700 });
      for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
        const source = path.join(this.pluginDir, fileName);
        if (!(await exists(source))) throw new Error(`installed_file_missing_${fileName}`);
        await fsp.copyFile(source, path.join(backupDir, fileName));
      }
      return backupDir;
    }

    async applyRelease(release, stageDir, { manual = false, pauseState = null } = {}) {
      const manager = this.host.app?.plugins;
      const canReload = typeof manager?.disablePlugin === 'function' && typeof manager?.enablePlugin === 'function';
      const backupDir = await this.createBackupDirectory(release);
      const backupRelative = path.relative(this.pluginDir, backupDir);
      const journalPath = path.join(this.pluginDir, JOURNAL_NAME);
      const journal = {
        schema: 1,
        phase: 'prepared',
        from_version: this.host.manifest.version,
        to_version: release.version,
        backup_dir: backupRelative,
        release_id: release.release_id,
        files: [...AutoUpdaterCore.ALLOWED_FILES],
        file_hashes: Object.fromEntries(release.files.map(file => [file.path, file.sha256])),
        started_at_utc: new Date().toISOString(),
      };
      await atomicWriteJson(journalPath, journal);
      journal.phase = 'applying';
      await atomicWriteJson(journalPath, journal);
      let filesTouched = false;
      let pluginDisabled = false;

      try {
        // Persist the final controller snapshot before destroying its UI resources.
        await this.host.controller?.persistState?.();
        await this.host.saveQueued(this.host.data);
        // Persist the final controller snapshot before replacing files. A manual
        // update may proceed while the learner is active because telemetry has
        // already been paused and the session has been durably sealed.
        await this.host.stop(false);
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) throw new Error('idle_gate_changed_before_install');
        const preInstallSnapshot = await this.telemetrySafetySnapshot({ allowPendingUploads: true });
        if (!preInstallSnapshot.safe) throw new Error('telemetry_gate_changed_before_install');
        for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
          const source = path.join(stageDir, fileName);
          const target = path.join(this.pluginDir, fileName);
          const temporary = `${target}.pkm-new`;
          await fsp.copyFile(source, temporary);
          const handle = await fsp.open(temporary, 'r+');
          try { await handle.sync(); } finally { await handle.close(); }
          filesTouched = true;
          await fsp.unlink(target).catch(error => { if (error.code !== 'ENOENT') throw error; });
          await fsp.rename(temporary, target);
        }

        const installedManifest = await readJson(path.join(this.pluginDir, 'manifest.json'));
        if (installedManifest.id !== this.host.manifest.id || installedManifest.version !== release.version) {
          throw new Error('installed_manifest_verification_failed');
        }
        for (const file of release.files) {
          if (await hashFile(path.join(this.pluginDir, file.path)) !== file.sha256) throw new Error(`installed_hash_mismatch_${file.path}`);
        }
        journal.phase = 'installed';
        journal.installed_at_utc = new Date().toISOString();
        await atomicWriteJson(journalPath, journal);
        await this.persistState({ update_status: canReload ? 'reloading' : 'installed_pending_restart', pending_version: release.version });

        if (!canReload) {
          // No stable PluginManager reload API: leave verified files in place for next Obsidian launch.
          // The old runtime remains active, so explicitly resume the logger and retry worker.
          if (pauseState?.tutorialWasActive) {
            const courseState = this.host.data?.courses?.[this.host.activeCourseId] || this.host.data?.tutorial;
            if (courseState?.active && courseState?.stage !== 'FINISHED' && !this.host.controller) {
              if (typeof this.host.startCourse === 'function') await this.host.startCourse(this.host.activeCourseId || 'markdown', false);
              else if (typeof this.host.start === 'function') await this.host.start(false);
            }
          }
          await this.host.telemetry?.resumeAfterUpdate?.(
            pauseState,
            manual ? 'manual_update_installed_pending_restart' : 'scheduled_update_installed_pending_restart'
          );
          this.pendingRelease = null;
          this.onunload();
          return { status: 'installed_pending_restart' };
        }

        const pluginId = this.host.manifest.id;
        await manager.disablePlugin(pluginId);
        pluginDisabled = true;
        await manager.enablePlugin(pluginId);
        pluginDisabled = false;
        await new Promise(resolve => setTimeout(resolve, 1200));
        const loaded = manager.plugins?.[pluginId] ?? manager.plugins?.get?.(pluginId) ?? null;
        const loadedVersion = loaded?.manifest?.version ?? manager.manifests?.[pluginId]?.version ?? null;
        if (loadedVersion !== release.version || typeof loaded?.telemetry?.getUpdateSafetySnapshot !== 'function' || !loaded?.updater) {
          throw new Error('plugin_reload_health_check_failed');
        }
        await loaded.updater.persistState({
          update_status: 'installed',
          pending_version: null,
          last_error_code: null,
          installed_version: release.version,
        }).catch(error => console.warn('[Learning Coach Updater] Installed status could not be saved:', error));
        this.pendingRelease = null;
        this.failureCount = 0;
        return { status: 'updated' };
      } catch (error) {
        try {
          if (!filesTouched) {
            await fsp.unlink(journalPath).catch(() => {});
            await fsp.rm(backupDir, { recursive: true, force: true });
            await cleanupStage(this.pluginDir, journal.release_id);
            if (this.host.hasTelemetryConsent?.()) this.host.telemetry?.startPendingRetryWorker?.();
            throw error;
          }
          if (canReload && !pluginDisabled) await manager.disablePlugin(this.host.manifest.id).catch(() => {});
          await restoreFromBackup(this.pluginDir, journal);
          await fsp.unlink(journalPath).catch(() => {});
          await cleanupStage(this.pluginDir, journal.release_id);
          if (canReload) await manager.enablePlugin(this.host.manifest.id);
          await this.persistState({ update_status: 'rolled_back', pending_version: null, last_error_code: String(error?.message || 'rollback_after_update_failure').slice(0, 80) }).catch(() => {});
        } catch (rollbackError) {
          if (rollbackError === error) throw error;
          console.error('[Learning Coach Updater] Automatic rollback needs manual attention:', rollbackError);
          await this.persistState({ update_status: 'rollback_failed', last_error_code: 'rollback_failed' }).catch(() => {});
        }
        throw error;
      }
    }
  }

  return { AutoUpdater, recoverInterruptedInstall };
})();

