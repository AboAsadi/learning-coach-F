// ---- 90-telemetry-05-telemetry-subsystem.js ----
// ============================================================================
// Integrated PKM telemetry subsystem (derived from PKM Telemetry Logger 2.1.0)
// It runs under the standalone recorder host, independently of the course UI.
// ============================================================================
const IntegratedTelemetry = (() => {
/*
 * PKM Telemetry Logger v2.2.0 transport layer
 * Dual-stream research prototype for Obsidian.
 *
 * Stream A: compact forensic raw events for reconstruction.
 * Stream B: live semantic research events + episodes.
 * Session end: checkpoints, summary, and optional gzip compression.
 */

const {
  Plugin,
  PluginSettingTab,
  Setting,
  Notice,
  TFile,
  TFolder,
  MarkdownView,
  FileSystemAdapter,
  normalizePath,
  editorInfoField,
  apiVersion,
  Platform,
} = require('obsidian');
const { EditorView } = require('@codemirror/view');
const { Transaction } = require('@codemirror/state');

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { pipeline } = require('stream/promises');
const http = require('http');
const https = require('https');

const SCHEMA_VERSION = '2.0.0';

const DEFAULT_SETTINGS = {
  participantId: '',
  deviceId: '',
  vaultId: '',
  autoStart: true,

  // Health and storage
  heartbeatSeconds: 30,
  idleThresholdSeconds: 30,
  flushIntervalMs: 750,
  maxBufferedRecords: 25000,
  // Performance and durable storage limits.
  maxBufferedBytes: 8 * 1024 * 1024,
  maxLocalLogBytes: 100 * 1024 * 1024,
  minFreeDiskBytes: 500 * 1024 * 1024,
  compressForensicOnStop: true,
  keepPlainForensicAfterCompression: false,

  // Forensic stream
  captureKeyboard: true,
  capturePointer: true,
  capturePointerMove: true,
  pointerMoveSampleMs: 25,
  captureClipboardContent: true,
  captureRawMetadata: false,
  captureDocumentEveryTransaction: false,

  // Checkpoints
  captureFullContentInCheckpoints: true,
  activeFileCheckpointSeconds: 300,
  graphCheckpointSeconds: 900,

  // Live semantic aggregation
  editBurstGapMs: 800,
  scrollEpisodeGapMs: 450,
  restructuringGapMs: 5000,

  // Automatic server upload. Users never type a token.
  uploadEnabled: true,
  uploadOnSessionStop: true,
  uploadServerUrl: 'https://telemetry.biotron.ir/upload',
  uploadRegistrationUrl: 'https://telemetry.biotron.ir/register',
  uploadToken: '',
  uploadClientId: '',
  uploadRegisteredAtUtc: null,
  uploadTimeoutSeconds: 120,
  uploadChunkIntervalSeconds: 15,
  uploadChunkTargetBytes: 128 * 1024,

  // Persistent file dictionary
  fileIds: {},
  nextFileId: 1,
};

function makeId(prefix = 'id') {
  const raw = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${raw}`;
}

function pad(value, length = 2) {
  return String(value).padStart(length, '0');
}

function compactDate(date = new Date()) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function errorPayload(error) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack ?? null,
      cause: error.cause ? String(error.cause) : null,
    };
  }
  return { name: typeof error, message: String(error), stack: null, cause: null };
}

function safeStringify(value, pretty = false) {
  const seen = new WeakSet();
  return JSON.stringify(value, (_key, item) => {
    if (typeof item === 'bigint') return item.toString();
    if (item instanceof Error) return errorPayload(item);
    if (typeof item === 'object' && item !== null) {
      if (seen.has(item)) return '[Circular]';
      seen.add(item);
    }
    return item;
  }, pretty ? 2 : 0);
}


function sanitizeMultipartValue(value) {
  return String(value ?? '').replace(/[\r\n]/g, ' ');
}

function sanitizeMultipartFilename(value) {
  return path.basename(String(value ?? 'file.bin')).replace(/[\r\n\"]/g, '_');
}

async function writeRequestChunk(request, chunk) {
  if (request.write(chunk)) return;
  await new Promise((resolve, reject) => {
    const cleanup = () => {
      request.off('drain', onDrain);
      request.off('error', onError);
    };
    const onDrain = () => { cleanup(); resolve(); };
    const onError = (error) => { cleanup(); reject(error); };
    request.once('drain', onDrain);
    request.once('error', onError);
  });
}

async function gzipBuffer(buffer) {
  return await new Promise((resolve, reject) => {
    zlib.gzip(buffer, { level: 6 }, (error, compressed) => {
      if (error) reject(error);
      else resolve(compressed);
    });
  });
}

async function sha256(text) {
  try {
    const bytes = new TextEncoder().encode(text);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
  } catch (_error) {
    return null;
  }
}

function targetDescriptor(target) {
  if (!target || typeof target !== 'object' || target.nodeType !== 1) {
    return { tag: null, id: null, cls: [], role: null, semantic: null, text: null };
  }

  const element = target;
  const semanticCandidates = [
    ['.markdown-source-view', 'markdown_source_view'],
    ['.markdown-preview-view', 'markdown_reading_view'],
    ['.nav-file-title', 'file_explorer_file'],
    ['.nav-folder-title', 'file_explorer_folder'],
    ['.workspace-tab-header', 'workspace_tab'],
    ['.workspace-leaf', 'workspace_leaf'],
    ['.search-input-container', 'search_input'],
    ['.prompt-input', 'prompt_input'],
    ['.suggestion-item', 'suggestion_item'],
    ['.modal', 'modal'],
    ['.menu-item', 'menu_item'],
    ['.graph-view', 'graph_view'],
    ['.view-header', 'view_header'],
    ['.status-bar', 'status_bar'],
    ['.ribbon-action', 'ribbon_action'],
    ['.backlink-pane', 'backlink_pane'],
    ['.outgoing-link-pane', 'outgoing_link_pane'],
  ];

  let semantic = null;
  for (const [selector, label] of semanticCandidates) {
    try {
      if (element.closest(selector)) {
        semantic = label;
        break;
      }
    } catch (_error) {
      // Best effort across Obsidian versions.
    }
  }

  const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 240) || null;
  return {
    tag: element.tagName?.toLowerCase?.() ?? null,
    id: element.id || null,
    cls: Array.from(element.classList ?? []).slice(0, 12),
    role: element.getAttribute?.('role') ?? null,
    semantic,
    text,
  };
}

function multisetFrom(values) {
  const result = {};
  for (const value of values) result[value] = (result[value] ?? 0) + 1;
  return result;
}

function multisetDiff(before = {}, after = {}) {
  const added = [];
  const removed = [];
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    const delta = (after[key] ?? 0) - (before[key] ?? 0);
    if (delta > 0) added.push({ value: key, count: delta });
    if (delta < 0) removed.push({ value: key, count: -delta });
  }
  return { added, removed };
}

function normalizeMetadata(cache) {
  return {
    links: multisetFrom((cache?.links ?? []).map((item) => item.link)),
    embeds: multisetFrom((cache?.embeds ?? []).map((item) => item.link)),
    tags: multisetFrom((cache?.tags ?? []).map((item) => item.tag)),
    headings: multisetFrom((cache?.headings ?? []).map((item) => `${item.level}|${item.heading}`)),
    frontmatter: cache?.frontmatter ?? null,
  };
}

function cloneMetadata(cache) {
  if (!cache) return null;
  return {
    links: cache.links ?? [],
    embeds: cache.embeds ?? [],
    tags: cache.tags ?? [],
    headings: cache.headings ?? [],
    footnotes: cache.footnotes ?? [],
    footnoteRefs: cache.footnoteRefs ?? [],
    referenceLinks: cache.referenceLinks ?? [],
    sections: cache.sections ?? [],
    listItems: cache.listItems ?? [],
    frontmatter: cache.frontmatter ?? null,
    frontmatterPosition: cache.frontmatterPosition ?? null,
    frontmatterLinks: cache.frontmatterLinks ?? [],
    blocks: cache.blocks ?? {},
  };
}

class TelemetrySubsystem {
  constructor(host) {
    this.host = host;
    this.app = host.app;
    this.manifest = host.manifest;
  }

  async loadData() {
    return this.host.data?.telemetry ?? {};
  }

  async saveData(value) {
    this.host.data.telemetry = JSON.parse(JSON.stringify(value));
    await this.host.saveQueued(this.host.data);
  }

  registerEvent(ref) { return this.host.registerEvent(ref); }
  registerDomEvent(...args) { return this.host.registerDomEvent(...args); }
  registerEditorExtension(extension) { return this.host.registerEditorExtension(extension); }
  addCommand(command) { return this.host.addCommand(command); }
  addRibbonIcon(...args) { return this.host.addRibbonIcon(...args); }
  setResearchEnabled(enabled) {
    this.researchEnabled = Boolean(enabled);
    if (!this.researchEnabled) {
      this.stopPendingRetryWorker();
      for (const request of [...this.activeUploadRequests]) {
        try { request.destroy(new Error('research_disabled')); } catch (_error) {}
      }
    }
  }
  trackActiveUploadRequest(request) {
    this.activeUploadRequests.add(request);
    request.once('close', () => this.activeUploadRequests.delete(request));
    return request;
  }
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) ?? {});
    this.researchEnabled = this.host.owner?.settings?.researchEnabled !== false;
    this.migrateSettings();
    this.settings.deviceId ||= makeId('device');
    this.settings.vaultId ||= makeId('vault');
    // Participant IDs are generated locally and silently. This gives every install
    // a stable upload namespace without asking the learner to configure anything.
    if (!/^[A-Za-z0-9._-]+$/.test(String(this.settings.participantId || '')) ||
        (this.settings.participantId === 'P001' && !this.settings.uploadToken)) {
      this.settings.participantId = `P-${makeId('participant').replace(/[^A-Za-z0-9]/g, '').slice(-12)}`;
    }

    this.appInstanceId = makeId('app');
    this.isLogging = false;
    this.isStopping = false;
    this.unloaded = false;
    this.sessionId = null;
    this.sessionStartedUtc = null;
    this.sessionStartMonotonic = 0;
    this.globalSequence = 0;
    this.streamSequences = { forensic: 0, research: 0, episodes: 0, checkpoints: 0, errors: 0 };
    this.queue = [];
    this.flushTimer = null;
    this.flushPromise = null;
    this.droppedRecords = 0;
    this.uploadPromise = null;
    this.enrollmentPromise = null;
    this.liveUploadState = null;
    this.backgroundTransferTasks = new Set();
    this.pendingRetryTimer = null;
    this.pendingRetryInterval = null;
    this.pendingRetryInFlight = false;
    this.activeUploadRequests = new Set();

    this.heartbeatTimer = null;
    this.idleTimer = null;
    this.activeCheckpointTimer = null;
    this.graphCheckpointTimer = null;
    this.liveUploadTimer = null;
    this.settingsSaveTimer = null;
    this.checkpointTimers = new Map();
    this.graphDebounceTimer = null;

    this.leafIds = new WeakMap();
    this.nextLeafId = 1;
    this.metadataState = new Map();
    this.dirtyFiles = new Set();
    this.baselineFiles = new Set();
    this.lastEditorChangeAt = new Map();
    this.lastGraphCaptureAt = 0;
    this.lastInteractionT = 0;
    this.idleStartT = null;
    this.windowFocused = document.hasFocus();
    this.currentInactiveStartT = this.windowFocused ? null : 0;
    this.currentInactiveReason = this.windowFocused ? null : 'window_blur';

    this.activeVisit = null;
    this.noteVisitCounts = new Map();
    this.editBursts = new Map();
    this.scrollEpisode = null;
    this.restructuringEpisode = null;
    this.lastPointerMoveWrittenT = -Infinity;

    this.counts = {
      forensic: {}, research: {}, episodes: {}, checkpoints: {}, errors: {},
    };
    this.metrics = {
      active_ms: 0,
      idle_ms: 0,
      window_blur_ms: 0,
      inserted_chars: 0,
      deleted_chars: 0,
      edit_operations: 0,
      notes_opened: 0,
      unique_notes_opened: new Set(),
      links_added: 0,
      links_removed: 0,
      files_created: 0,
      files_deleted: 0,
      files_renamed_or_moved: 0,
    };
    this.graphStartStats = null;
    this.graphEndStats = null;

    this.registerCodeMirrorTelemetry();
    this.registerWorkspaceEvents();
    this.registerMetadataEvents();
    this.registerGlobalDomEvents(window);

    this.app.workspace.onLayoutReady(async () => {
      if (this.unloaded) return;
      this.registerVaultEvents();
      await this.persistSettings();
      // The standalone recorder host starts capture and the upload worker after
      // layout-ready; this subsystem only binds events.

    });
  }

  onunload() {
    this.unloaded = true;
    this.stopPendingRetryWorker();
    void this.stopLogging('plugin_unload');
  }

  startPendingRetryWorker() {
    if (!this.researchEnabled) return;
    if (this.pendingRetryTimer) window.clearTimeout(this.pendingRetryTimer);
    if (this.pendingRetryInterval) window.clearInterval(this.pendingRetryInterval);

    const kick = () => {
      if (this.unloaded || !this.settings.uploadEnabled) return;
      void this.runPendingRetryCycle();
    };

    // Fast recovery after opening the originating Vault.
    this.pendingRetryTimer = window.setTimeout(kick, 2500);
    // Keep trying while Obsidian stays open; one transient outage must not postpone
    // recovery until another application restart.
    this.pendingRetryInterval = window.setInterval(kick, 30000);

    if (!this.pendingRetryOnlineHandler) {
      this.pendingRetryOnlineHandler = () => kick();
      window.addEventListener('online', this.pendingRetryOnlineHandler);
    }
  }

  stopPendingRetryWorker() {
    if (this.pendingRetryTimer) window.clearTimeout(this.pendingRetryTimer);
    if (this.pendingRetryInterval) window.clearInterval(this.pendingRetryInterval);
    this.pendingRetryTimer = null;
    this.pendingRetryInterval = null;
    if (this.pendingRetryOnlineHandler) {
      window.removeEventListener('online', this.pendingRetryOnlineHandler);
      this.pendingRetryOnlineHandler = null;
    }
  }

  async runPendingRetryCycle() {
    if (!this.researchEnabled || this.pendingRetryInFlight || this.unloaded) return;
    this.pendingRetryInFlight = true;
    try {
      await this.ensureUploadCredential();
      await this.retryPendingUploads({ showNotice: false });
    } catch (error) {
      console.error('[Markdown Learning Coach / Telemetry] Pending upload retry cycle failed; another retry is scheduled.', error);
    } finally {
      this.pendingRetryInFlight = false;
    }
  }

  migrateSettings() {
    // Upload configuration is application-managed by the integrated telemetry subsystem.
    this.settings.uploadEnabled = true;
    this.settings.uploadOnSessionStop = true;
    this.settings.uploadServerUrl = 'https://telemetry.biotron.ir/upload';
    this.settings.uploadRegistrationUrl = 'https://telemetry.biotron.ir/register';
    // v5.8 could contain a manually entered shared/master token. Never carry such
    // a credential into the automatic-enrollment design.
    if (this.settings.uploadToken && !this.settings.uploadClientId) {
      this.settings.uploadToken = '';
      this.settings.uploadRegisteredAtUtc = null;
    }
    this.settings.fileIds = this.settings.fileIds ?? {};
    let next = Number(this.settings.nextFileId) || 1;
    const migrated = {};
    for (const filePath of Object.keys(this.settings.fileIds)) {
      const existing = this.settings.fileIds[filePath];
      if (Number.isInteger(existing) && existing > 0) {
        migrated[filePath] = existing;
        next = Math.max(next, existing + 1);
      } else {
        migrated[filePath] = next++;
      }
    }
    this.settings.fileIds = migrated;
    this.settings.nextFileId = next;
  }

  get logRoot() {
    return normalizePath(`${this.app.vault.configDir}/plugins/${this.manifest.id}/logs`);
  }

  streamPath(stream, sessionId = this.sessionId) {
    const session = sessionId ?? 'no-session';
    const names = {
      forensic: `forensic-raw-${session}.jsonl`,
      research: `research-events-${session}.jsonl`,
      episodes: `research-episodes-${session}.jsonl`,
      checkpoints: `checkpoints-${session}.jsonl`,
      errors: `errors-${session}.jsonl`,
    };
    return normalizePath(`${this.logRoot}/${names[stream]}`);
  }

  sessionPath(sessionId = this.sessionId) {
    return normalizePath(`${this.logRoot}/session-${sessionId}.json`);
  }

  summaryPath(sessionId = this.sessionId) {
    return normalizePath(`${this.logRoot}/summary-${sessionId}.json`);
  }

  uploadStatusPath(sessionId = this.sessionId) {
    return normalizePath(`${this.logRoot}/upload-status-${sessionId}.json`);
  }

  elapsedMs() {
    return Math.max(0, Math.round((performance.now() - this.sessionStartMonotonic) * 10) / 10);
  }

  nextSequence(stream) {
    this.globalSequence += 1;
    this.streamSequences[stream] = (this.streamSequences[stream] ?? 0) + 1;
    return { q: this.globalSequence, sq: this.streamSequences[stream] };
  }

  count(stream, eventName) {
    const group = this.counts[stream] ?? (this.counts[stream] = {});
    group[eventName] = (group[eventName] ?? 0) + 1;
  }

  async ensureFolder(folderPath) {
    const adapter = this.app.vault.adapter;
    const normalized = normalizePath(folderPath);
    const parts = normalized.split('/').filter(Boolean);
    let current = normalized.startsWith('/') ? '/' : '';
    for (const part of parts) {
      current = current ? normalizePath(`${current}/${part}`) : part;
      if (!(await adapter.exists(current))) {
        try {
          await adapter.mkdir(current);
        } catch (error) {
          if (!(await adapter.exists(current))) throw error;
        }
      }
    }
  }

  async persistSettings() {
    await this.saveData(this.settings);
  }

  scheduleSettingsSave() {
    window.clearTimeout(this.settingsSaveTimer);
    this.settingsSaveTimer = window.setTimeout(() => {
      void this.persistSettings().catch((error) => this.captureError('settings_save_failed', error));
    }, 750);
  }

  getFileId(fileOrPath) {
    const filePath = typeof fileOrPath === 'string' ? fileOrPath : fileOrPath?.path;
    if (!filePath) return null;
    if (!this.settings.fileIds[filePath]) {
      this.settings.fileIds[filePath] = this.settings.nextFileId++;
      this.scheduleSettingsSave();
    }
    return this.settings.fileIds[filePath];
  }

  migrateFileId(oldPath, newPath) {
    const id = this.settings.fileIds[oldPath] ?? this.settings.nextFileId++;
    delete this.settings.fileIds[oldPath];
    this.settings.fileIds[newPath] = id;
    this.scheduleSettingsSave();
    return id;
  }

  getLeafId(leaf) {
    if (!leaf) return null;
    if (!this.leafIds.has(leaf)) this.leafIds.set(leaf, this.nextLeafId++);
    return this.leafIds.get(leaf);
  }

  fileContext(fileOrPath) {
    const file = typeof fileOrPath === 'string' ? this.app.vault.getAbstractFileByPath(fileOrPath) : fileOrPath;
    const filePath = typeof fileOrPath === 'string' ? fileOrPath : file?.path;
    if (!filePath) return { f: null, path: null };
    const context = { f: this.getFileId(filePath), path: filePath };
    if (file instanceof TFile) {
      context.ext = file.extension;
      context.size = file.stat?.size ?? null;
      context.mtime = file.stat?.mtime ?? null;
    }
    if (file instanceof TFolder) context.folder = true;
    return context;
  }

  leafContext(leaf) {
    const view = leaf?.view;
    const file = view?.file instanceof TFile ? view.file : null;
    return {
      l: this.getLeafId(leaf),
      vt: view?.getViewType?.() ?? null,
      vm: view instanceof MarkdownView ? view.getMode() : null,
      ...this.fileContext(file),
    };
  }

  buildCompactRecord(stream, eventName, category, source, payload = {}, context = {}, sourceRange = null) {
    const seq = this.nextSequence(stream);
    const record = {
      v: 2,
      q: seq.q,
      sq: seq.sq,
      t: this.elapsedMs(),
      e: eventName,
      c: category,
      s: source,
    };
    if (context.f != null) record.f = context.f;
    if (context.l != null) record.l = context.l;
    if (context.path != null && stream !== 'forensic') record.path = context.path;
    if (sourceRange) record.src = sourceRange;
    if (payload && Object.keys(payload).length) record.x = payload;
    return record;
  }

  logForensic(category, eventName, source, payload = {}, context = {}) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled && category !== 'logger') return null;
    if (!this.isLogging && category !== 'logger' && category !== 'error') return null;
    const record = this.buildCompactRecord('forensic', eventName, category, source, payload, context);
    this.count('forensic', eventName);
    if (this.enqueue('forensic', record) === false) return null;
    return record.q;
  }

  logResearch(eventName, payload = {}, context = {}, sourceRange = null) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return null;
    const record = this.buildCompactRecord('research', eventName, 'research', 'derived_live', payload, context, sourceRange);
    this.count('research', eventName);
    if (this.enqueue('research', record) === false) return null;
    return record.q;
  }

  logEpisode(eventName, startT, endT, payload = {}, context = {}, sourceRange = null) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return null;
    const seq = this.nextSequence('episodes');
    const record = {
      v: 2,
      q: seq.q,
      sq: seq.sq,
      t0: Math.round(startT * 10) / 10,
      t1: Math.round(endT * 10) / 10,
      dur: Math.max(0, Math.round((endT - startT) * 10) / 10),
      e: eventName,
    };
    if (context.f != null) record.f = context.f;
    if (context.path != null) record.path = context.path;
    if (sourceRange) record.src = sourceRange;
    if (payload && Object.keys(payload).length) record.x = payload;
    this.count('episodes', eventName);
    if (this.enqueue('episodes', record) === false) return null;
    return record.q;
  }

  logCheckpoint(eventName, payload = {}, context = {}) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return null;
    const record = this.buildCompactRecord('checkpoints', eventName, 'checkpoint', 'derived', payload, context);
    this.count('checkpoints', eventName);
    if (this.enqueue('checkpoints', record) === false) return null;
    return record.q;
  }

  enqueue(stream, record) {
    if (this.queue.length >= this.settings.maxBufferedRecords) {
      this.droppedRecords += 1;
      return;
    }
    this.queue.push({ stream, record });
    if (!this.flushTimer) {
      this.flushTimer = window.setTimeout(() => {
        this.flushTimer = null;
        void this.flush();
      }, Math.max(100, this.settings.flushIntervalMs));
    }
  }

  async appendText(filePath, text) {
    const adapter = this.app.vault.adapter;
    if (!(await adapter.exists(filePath))) {
      await adapter.write(filePath, text);
      return;
    }
    if (typeof adapter.append === 'function') {
      await adapter.append(filePath, text);
      return;
    }
    const previous = await adapter.read(filePath);
    await adapter.write(filePath, previous + text);
  }

  async flush() {
    if (this.flushPromise) return this.flushPromise;
    if (!this.queue.length && !this.droppedRecords) return;

    this.flushPromise = (async () => {
      await this.ensureFolder(this.logRoot);
      const batch = this.queue.splice(0, this.queue.length);
      if (this.droppedRecords > 0) {
        const count = this.droppedRecords;
        this.droppedRecords = 0;
        const seq = this.nextSequence('errors');
        batch.unshift({
          stream: 'errors',
          record: {
            v: 2, q: seq.q, sq: seq.sq, t: this.elapsedMs(), e: 'records_dropped', c: 'error', s: 'logger',
            x: { count, max_buffered_records: this.settings.maxBufferedRecords },
          },
        });
        this.count('errors', 'records_dropped');
      }

      const groups = new Map();
      for (const item of batch) {
        if (!groups.has(item.stream)) groups.set(item.stream, []);
        groups.get(item.stream).push(item.record);
      }

      try {
        let forensicContentForUpload = null;
        for (const [stream, records] of groups) {
          const content = `${records.map((record) => safeStringify(record)).join('\n')}\n`;
          await this.appendText(this.streamPath(stream), content);
          if (stream === 'forensic') forensicContentForUpload = content;
        }
        // Network transfer is never awaited by the local flush. We only stage bytes
        // after the local append succeeds, so the local files remain the source of truth.
        if (forensicContentForUpload) this.stageLiveForensicUpload(forensicContentForUpload);
      } catch (error) {
        this.queue.unshift(...batch);
        console.error('[Markdown Learning Coach / Telemetry] Flush failed', error);
      } finally {
        }
    })();

    try {
      await this.flushPromise;
    } finally {
      this.flushPromise = null;
      if (this.queue.length) window.setTimeout(() => void this.flush(), 250);
    }
  }

  createLiveUploadState(sessionId, participantId) {
    return {
      sessionId,
      participantId,
      pending: [],
      pendingBytes: 0,
      nextChunkId: 1,
      chain: Promise.resolve(),
      failed: false,
      lastError: null,
      uploadedChunks: 0,
    };
  }

  stageLiveForensicUpload(content) {
    const state = this.liveUploadState;
    if (!state || state.sessionId !== this.sessionId || !this.settings.uploadEnabled) return;
    state.pending.push(content);
    state.pendingBytes += Buffer.byteLength(content, 'utf8');
    if (state.pendingBytes >= Math.max(16 * 1024, Number(this.settings.uploadChunkTargetBytes) || 128 * 1024)) {
      this.queueLiveForensicChunk(state, 'size');
    }
  }

  queueLiveForensicChunk(state, reason = 'interval') {
    if (!state || !state.pending.length) return state?.chain ?? Promise.resolve();
    const text = state.pending.join('');
    state.pending = [];
    state.pendingBytes = 0;
    const chunkId = String(state.nextChunkId++).padStart(8, '0');
    state.chain = state.chain.then(async () => {
      try {
        await this.uploadForensicChunk(state.participantId, state.sessionId, chunkId, text, reason);
        state.uploadedChunks += 1;
      } catch (error) {
        state.failed = true;
        state.lastError = errorPayload(error);
        console.error(`[Markdown Learning Coach / Telemetry] Live forensic chunk ${chunkId} failed; final upload will fall back to the local session file.`, error);
      }
    });
    return state.chain;
  }

  normalizeChunkUploadUrl() {
    const url = this.normalizeUploadUrl();
    url.pathname = '/upload/chunk';
    return url;
  }

  normalizeFinalizeUploadUrl() {
    const url = this.normalizeUploadUrl();
    url.pathname = '/upload/finalize';
    return url;
  }

  async postGzipChunk(url, participantId, sessionId, chunkId, compressed) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const token = await this.ensureUploadCredential();
    const transport = url.protocol === 'https:' ? https : http;
    let request;
    const responsePromise = new Promise((resolve, reject) => {
      request = transport.request(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/gzip',
          'Content-Length': String(compressed.length),
          'X-Participant-Id': sanitizeMultipartValue(participantId),
          'X-Session-Id': sanitizeMultipartValue(sessionId),
          'X-Chunk-Id': sanitizeMultipartValue(chunkId),
          'User-Agent': `Markdown-Learning-Coach/${this.manifest.version}`,
        },
      }, (response) => {
        const chunks = [];
        let length = 0;
        response.on('data', (chunk) => {
          if (length < 1024 * 1024) {
            chunks.push(chunk);
            length += chunk.length;
          }
        });
        response.on('end', () => resolve({
          status: response.statusCode ?? 0,
          body: Buffer.concat(chunks).toString('utf8').slice(0, 1024 * 1024),
        }));
      });
      this.trackActiveUploadRequest(request);
      request.on('error', reject);
      request.setTimeout(Math.max(10, Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, () => {
        request.destroy(new Error('Live telemetry chunk upload timed out.'));
      });
    });
    request.end(compressed);
    const response = await responsePromise;
    if (response.status < 200 || response.status >= 300) {
      const error = new Error(`Chunk upload failed with HTTP ${response.status}: ${response.body.slice(0, 1000)}`);
      error.httpStatus = response.status;
      throw error;
    }
    return response;
  }

  async uploadForensicChunk(participantId, sessionId, chunkId, text, _reason) {
    if (!text) return true;
    const compressed = await gzipBuffer(Buffer.from(text, 'utf8'));
    const url = this.normalizeChunkUploadUrl();
    try {
      await this.postGzipChunk(url, participantId, sessionId, chunkId, compressed);
    } catch (error) {
      if (error?.httpStatus !== 401) throw error;
      await this.resetUploadCredential();
      await this.ensureUploadCredential();
      await this.postGzipChunk(url, participantId, sessionId, chunkId, compressed);
    }
    return true;
  }

  async collectSessionFinalBundleFiles(sessionId) {
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) {
      throw new Error('Server upload requires Obsidian Desktop with FileSystemAdapter.');
    }
    const relativePaths = [
      this.summaryPath(sessionId),
      this.streamPath('research', sessionId),
      this.streamPath('episodes', sessionId),
      this.streamPath('checkpoints', sessionId),
      this.streamPath('errors', sessionId),
      this.sessionPath(sessionId),
    ];
    const files = [];
    for (const relativePath of relativePaths) {
      if (!(await adapter.exists(relativePath))) continue;
      const fullPath = path.join(adapter.getBasePath(), relativePath);
      const stat = await fs.promises.stat(fullPath);
      if (stat.isFile()) files.push({ relativePath, fullPath, filename: path.basename(relativePath), size: stat.size });
    }
    return files;
  }

  async uploadFinalBundle(sessionId, participantId) {
    const files = await this.collectSessionFinalBundleFiles(sessionId);
    const url = this.normalizeFinalizeUploadUrl();
    try {
      return await this.postMultipartSession(url, participantId, sessionId, files);
    } catch (error) {
      if (error?.httpStatus !== 401) throw error;
      await this.resetUploadCredential();
      await this.ensureUploadCredential();
      return await this.postMultipartSession(url, participantId, sessionId, files);
    }
  }

  scheduleBackgroundSessionTransfer(sessionId, participantId, state) {
    if (!this.researchEnabled) return;
    const task = (async () => {
      try {
        let previous = {};
        try {
          const adapter = this.app.vault.adapter;
          const statusPath = this.uploadStatusPath(sessionId);
          if (await adapter.exists(statusPath)) previous = JSON.parse(await adapter.read(statusPath));
        } catch (_error) { previous = {}; }
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: this.settings.uploadServerUrl,
          status: 'uploading',
          attempt_count: (Number(previous.attempt_count) || 0) + 1,
          last_attempt_utc: new Date().toISOString(),
          last_error: null,
        });
        if (state) {
          this.queueLiveForensicChunk(state, 'session_end');
          await state.chain;
        }

        if (state?.failed) {
          // Network failed during live chunks. Compress locally in the background and
          // fall back to one complete multipart request; local data is never deleted.
          if (this.settings.compressForensicOnStop) {
            await this.compressForensicFile(sessionId, { captureError: false });
          }
          await this.uploadSession(sessionId, participantId, { showNotice: false });
        } else {
          // Normal fast path: forensic data has already travelled in gzip chunks.
          // Send all small final files together in one request, and let the server
          // concatenate the gzip members into the final forensic .jsonl.gz file.
          await this.uploadFinalBundle(sessionId, participantId);
          await this.writeUploadStatus(sessionId, {
            participant_id: participantId,
            server_url: this.settings.uploadServerUrl,
            status: 'uploaded',
            uploaded_at_utc: new Date().toISOString(),
            response_status: 200,
            response_body: safeStringify({ mode: 'chunked', live_chunks: state?.uploadedChunks ?? 0 }),
            last_error: null,
          });
          if (this.settings.compressForensicOnStop) {
            await this.compressForensicFile(sessionId, { captureError: false });
          }
        }
      } catch (error) {
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: this.settings.uploadServerUrl,
          status: 'failed',
          last_attempt_utc: new Date().toISOString(),
          last_error: errorPayload(error),
        }).catch(() => {});
        console.error(`[Markdown Learning Coach / Telemetry] Background session transfer failed for ${sessionId}; it will retry next launch.`, error);
      }
    })();
    this.backgroundTransferTasks.add(task);
    void task.finally(() => this.backgroundTransferTasks.delete(task));
  }

  async writeUploadStatus(sessionId, patch = {}) {
    if (!sessionId) return;
    const adapter = this.app.vault.adapter;
    const statusPath = this.uploadStatusPath(sessionId);
    let previous = {};
    try {
      if (await adapter.exists(statusPath)) previous = JSON.parse(await adapter.read(statusPath));
    } catch (_error) {
      previous = {};
    }
    const pick = (key, fallback) => Object.prototype.hasOwnProperty.call(patch, key)
      ? patch[key]
      : (Object.prototype.hasOwnProperty.call(previous, key) ? previous[key] : fallback);
    const data = {
      schema_version: '1.0.0',
      participant_id: pick('participant_id', this.settings.participantId),
      session_id: sessionId,
      server_url: pick('server_url', this.settings.uploadServerUrl),
      status: pick('status', 'pending'),
      attempt_count: pick('attempt_count', 0),
      last_attempt_utc: pick('last_attempt_utc', null),
      uploaded_at_utc: pick('uploaded_at_utc', null),
      files: pick('files', []),
      response_status: pick('response_status', null),
      response_body: pick('response_body', null),
      transport_version: pick('transport_version', null),
      shutdown_local_finalize_ms: pick('shutdown_local_finalize_ms', null),
      bytes_uploaded: pick('bytes_uploaded', null),
      http_requests: pick('http_requests', null),
      last_error: pick('last_error', null),
    };
    await adapter.write(statusPath, safeStringify(data, true));
  }

  async collectSessionUploadFiles(sessionId) {
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) {
      throw new Error('Server upload requires Obsidian Desktop with FileSystemAdapter.');
    }

    // Upload data files first and the session manifest last. On the server,
    // the manifest can therefore act as a practical completion marker.
    const relativePaths = [
      this.summaryPath(sessionId),
      this.streamPath('research', sessionId),
      this.streamPath('episodes', sessionId),
      this.streamPath('checkpoints', sessionId),
      this.streamPath('errors', sessionId),
    ];

    const forensicPlain = this.streamPath('forensic', sessionId);
    const forensicGzip = `${forensicPlain}.gz`;
    if (await adapter.exists(forensicGzip)) relativePaths.push(forensicGzip);
    else relativePaths.push(forensicPlain);
    relativePaths.push(this.sessionPath(sessionId));

    const files = [];
    for (const relativePath of relativePaths) {
      if (!(await adapter.exists(relativePath))) continue;
      const fullPath = path.join(adapter.getBasePath(), relativePath);
      const stat = await fs.promises.stat(fullPath);
      if (!stat.isFile()) continue;
      files.push({
        relativePath,
        fullPath,
        filename: path.basename(relativePath),
        size: stat.size,
      });
    }

    if (!files.some((file) => file.relativePath === this.sessionPath(sessionId))) {
      throw new Error(`Session manifest not found for ${sessionId}.`);
    }
    if (!files.some((file) => file.relativePath === this.summaryPath(sessionId))) {
      throw new Error(`Session summary not found for ${sessionId}; stop the session before uploading.`);
    }
    return files;
  }

  normalizeRegistrationUrl() {
    const raw = String(this.settings.uploadRegistrationUrl ?? '').trim();
    if (!raw) throw new Error('Registration server URL is empty.');
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Registration URL must use HTTP or HTTPS.');
    const localHttp = url.protocol === 'http:' && ['127.0.0.1', 'localhost', '::1'].includes(url.hostname);
    if (url.protocol !== 'https:' && !localHttp) throw new Error('Remote registration URL must use HTTPS.');
    if (!url.pathname || url.pathname === '/') url.pathname = '/register';
    return url;
  }

  async postJson(url, payload, extraHeaders = {}) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const body = Buffer.from(JSON.stringify(payload), 'utf8');
    const transport = url.protocol === 'https:' ? https : http;
    let request;
    const responsePromise = new Promise((resolve, reject) => {
      request = transport.request(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': String(body.length),
          'User-Agent': `Markdown-Learning-Coach/${this.manifest.version}`,
          ...extraHeaders,
        },
      }, (response) => {
        const chunks = [];
        let length = 0;
        response.on('data', (chunk) => {
          if (length < 1024 * 1024) {
            chunks.push(chunk);
            length += chunk.length;
          }
        });
        response.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8').slice(0, 1024 * 1024);
          let json = null;
          try { json = text ? JSON.parse(text) : null; } catch (_error) { json = null; }
          resolve({ status: response.statusCode ?? 0, body: text, json });
        });
      });
      this.trackActiveUploadRequest(request);
      request.on('error', reject);
      request.setTimeout(Math.max(10, Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, () => {
        request.destroy(new Error('Registration request timed out.'));
      });
    });
    request.end(body);
    const response = await responsePromise;
    if (response.status < 200 || response.status >= 300) {
      const error = new Error(`Registration failed with HTTP ${response.status}: ${response.body.slice(0, 1000)}`);
      error.httpStatus = response.status;
      throw error;
    }
    return response;
  }

  async ensureUploadCredential() {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const existing = String(this.settings.uploadToken ?? '').trim();
    if (existing) return existing;
    if (this.enrollmentPromise) return await this.enrollmentPromise;

    this.enrollmentPromise = (async () => {
      const url = this.normalizeRegistrationUrl();
      const response = await this.postJson(url, {
        install_id: this.settings.deviceId,
        participant_id: this.settings.participantId,
        plugin_id: this.manifest.id,
        plugin_version: this.manifest.version,
      });
      const token = String(response.json?.token ?? '').trim();
      if (!token) throw new Error('Registration succeeded but the server did not return an upload token.');
      const clientId = String(response.json?.client_id ?? '').trim();
      const participantId = String(response.json?.participant_id ?? '').trim();
      if (participantId && /^[A-Za-z0-9._-]+$/.test(participantId)) this.settings.participantId = participantId;
      this.settings.uploadToken = token;
      this.settings.uploadClientId = clientId;
      this.settings.uploadRegisteredAtUtc = new Date().toISOString();
      await this.persistSettings();
      return token;
    })();

    try {
      return await this.enrollmentPromise;
    } finally {
      this.enrollmentPromise = null;
    }
  }

  async resetUploadCredential() {
    this.settings.uploadToken = '';
    this.settings.uploadClientId = '';
    this.settings.uploadRegisteredAtUtc = null;
    await this.persistSettings();
  }

  normalizeUploadUrl() {
    const raw = String(this.settings.uploadServerUrl ?? '').trim();
    if (!raw) throw new Error('Upload server URL is empty.');
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Upload URL must use HTTP or HTTPS.');
    const localHttp = url.protocol === 'http:' && ['127.0.0.1', 'localhost', '::1'].includes(url.hostname);
    if (url.protocol !== 'https:' && !localHttp) throw new Error('Remote upload URL must use HTTPS.');
    if (!url.pathname || url.pathname === '/') url.pathname = '/upload';
    return url;
  }

  async postMultipartSession(url, participantId, sessionId, files) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const token = await this.ensureUploadCredential();

    const boundary = `----PKMTelemetry${makeId('upload').replace(/[^A-Za-z0-9]/g, '')}`;
    const participantPart = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name=\"participant_id\"\r\n\r\n${sanitizeMultipartValue(participantId)}\r\n`,
      'utf8',
    );
    const sessionPart = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name=\"session_id\"\r\n\r\n${sanitizeMultipartValue(sessionId)}\r\n`,
      'utf8',
    );
    const fileHeaders = files.map((file) => Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name=\"files\"; filename=\"${sanitizeMultipartFilename(file.filename)}\"\r\nContent-Type: application/octet-stream\r\n\r\n`,
      'utf8',
    ));
    const betweenFile = Buffer.from('\r\n', 'utf8');
    const closing = Buffer.from(`--${boundary}--\r\n`, 'utf8');
    const contentLength = participantPart.length
      + sessionPart.length
      + files.reduce((sum, file, index) => sum + fileHeaders[index].length + file.size + betweenFile.length, 0)
      + closing.length;

    const transport = url.protocol === 'https:' ? https : http;
    let request;
    const responsePromise = new Promise((resolve, reject) => {
      request = transport.request(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': String(contentLength),
          'User-Agent': `Markdown-Learning-Coach/${this.manifest.version}`,
        },
      }, (response) => {
        const chunks = [];
        let length = 0;
        response.on('data', (chunk) => {
          if (length < 1024 * 1024) {
            chunks.push(chunk);
            length += chunk.length;
          }
        });
        response.on('end', () => {
          resolve({
            status: response.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf8').slice(0, 1024 * 1024),
          });
        });
      });
      this.trackActiveUploadRequest(request);
      request.on('error', reject);
      request.setTimeout(Math.max(10, Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, () => {
        request.destroy(new Error('Upload request timed out.'));
      });
    });

    await writeRequestChunk(request, participantPart);
    await writeRequestChunk(request, sessionPart);
    for (let index = 0; index < files.length; index += 1) {
      await writeRequestChunk(request, fileHeaders[index]);
      const stream = fs.createReadStream(files[index].fullPath);
      for await (const chunk of stream) await writeRequestChunk(request, chunk);
      await writeRequestChunk(request, betweenFile);
    }
    request.end(closing);

    const response = await responsePromise;
    if (response.status < 200 || response.status >= 300) {
      const error = new Error(`Upload failed with HTTP ${response.status}: ${response.body.slice(0, 1000)}`);
      error.httpStatus = response.status;
      throw error;
    }
    return response;
  }

  async uploadSession(sessionId = this.sessionId, participantId = this.settings.participantId, { showNotice = true } = {}) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    if (!sessionId) throw new Error('No session is available to upload.');
    if (!this.settings.uploadEnabled) throw new Error('Server upload is disabled in settings.');
    if (!/^[A-Za-z0-9._-]+$/.test(String(participantId))) throw new Error('Participant ID for server upload may only contain letters, numbers, dot, underscore, and hyphen.');
    if (!/^[A-Za-z0-9._-]+$/.test(String(sessionId))) throw new Error('Session ID contains unsupported characters for server upload.');

    if (this.uploadPromise) {
      try { await this.uploadPromise; } catch (_error) { /* Previous upload failure must not block a retry. */ }
    }
    this.uploadPromise = (async () => {
      const url = this.normalizeUploadUrl();
      const files = await this.collectSessionUploadFiles(sessionId);
      const adapter = this.app.vault.adapter;
      const statusPath = this.uploadStatusPath(sessionId);
      let previous = {};
      try {
        if (await adapter.exists(statusPath)) previous = JSON.parse(await adapter.read(statusPath));
      } catch (_error) {
        previous = {};
      }
      const attemptCount = (Number(previous.attempt_count) || 0) + 1;
      await this.writeUploadStatus(sessionId, {
        participant_id: participantId,
        server_url: url.toString(),
        status: 'uploading',
        attempt_count: attemptCount,
        last_attempt_utc: new Date().toISOString(),
        files: files.map((file) => file.filename),
        response_status: null,
        response_body: null,
        last_error: null,
      });

      try {
        // Fallback/retry uses one multipart request for the whole session instead of
        // six sequential HTTPS handshakes. The server already accepts multiple files.
        let response;
        try {
          response = await this.postMultipartSession(url, participantId, sessionId, files);
        } catch (error) {
          if (error?.httpStatus !== 401) throw error;
          await this.resetUploadCredential();
          await this.ensureUploadCredential();
          response = await this.postMultipartSession(url, participantId, sessionId, files);
        }
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: url.toString(),
          status: 'uploaded',
          attempt_count: attemptCount,
          uploaded_at_utc: new Date().toISOString(),
          files: files.map((file) => file.filename),
          response_status: response.status,
          response_body: response.body.slice(0, 4000),
          last_error: null,
        });
        if (showNotice) new Notice(`Session آموزش ارسال شد: ${sessionId}`, 3500);
        return true;
      } catch (error) {
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: url.toString(),
          status: 'failed',
          attempt_count: attemptCount,
          last_attempt_utc: new Date().toISOString(),
          files: files.map((file) => file.filename),
          last_error: errorPayload(error),
        });
        if (showNotice) new Notice(`Upload ناموفق بود؛ فایل‌ها برای تلاش دوباره محلی ماندند.`, 5000);
        throw error;
      }
    })();

    try {
      return await this.uploadPromise;
    } finally {
      this.uploadPromise = null;
    }
  }

  async retryPendingUploads({ showNotice = true } = {}) {
    if (!this.researchEnabled || !this.settings.uploadEnabled) return { attempted: 0, uploaded: 0 };
    const adapter = this.app.vault.adapter;
    if (!(await adapter.exists(this.logRoot))) return { attempted: 0, uploaded: 0 };
    const listing = await adapter.list(this.logRoot);
    const statusFiles = (listing.files ?? []).filter((filePath) => path.basename(filePath).startsWith('upload-status-') && filePath.endsWith('.json'));
    let attempted = 0;
    let uploaded = 0;

    for (const statusPath of statusFiles) {
      try {
        const status = JSON.parse(await adapter.read(statusPath));
        if (!['pending', 'failed', 'uploading'].includes(status.status)) continue;
        if (!status.session_id) continue;
        attempted += 1;
        try {
          if (this.settings.compressForensicOnStop) {
            await this.compressForensicFile(status.session_id, { captureError: false });
          }
          await this.uploadSession(status.session_id, status.participant_id ?? this.settings.participantId, { showNotice: false });
          uploaded += 1;
        } catch (error) {
          console.error(`[PKM Telemetry Logger] Pending upload failed for ${status.session_id}`, error);
        }
      } catch (error) {
        console.error('[Markdown Learning Coach / Telemetry] Failed to read upload status', statusPath, error);
      }
    }

    if (showNotice) new Notice(`تلاش دوباره Upload آموزش: ${uploaded}/${attempted} uploaded.`, 3500);
    return { attempted, uploaded };
  }

  async startLogging(reason = 'manual_start') {
    if (!this.researchEnabled || this.isLogging || this.isStopping) return;
    await this.ensureFolder(this.logRoot);

    this.sessionId = `${this.settings.participantId}-${compactDate()}-${makeId('s').split('-').pop().slice(0, 8)}`;
    this.sessionStartedUtc = new Date().toISOString();
    this.sessionStartMonotonic = performance.now();
    this.qualityCaptureSealed = false;
    this.qualityDiagnostics = {lastWall:Date.now(),lastMono:performance.now(),clockSamples:1,clockDiscontinuities:0,completed:0,assisted:0};
    this.globalSequence = 0;
    this.streamSequences = { forensic: 0, research: 0, episodes: 0, checkpoints: 0, errors: 0 };
    this.queue = [];
    this.droppedRecords = 0;
    this.lastInteractionT = 0;
    this.idleStartT = null;
    this.currentInactiveStartT = this.windowFocused ? null : 0;
    this.currentInactiveReason = this.windowFocused ? null : 'window_blur';
    this.activeVisit = null;
    this.noteVisitCounts.clear();
    this.editBursts.clear();
    this.scrollEpisode = null;
    this.restructuringEpisode = null;
    this.metadataState.clear();
    this.dirtyFiles.clear();
    this.baselineFiles.clear();
    this.lastEditorChangeAt.clear();
    this.lastGraphCaptureAt = 0;
    this.lastPointerMoveWrittenT = -Infinity;
    this.resetCountsAndMetrics();
    this.isLogging = true;
    this.liveUploadState = this.settings.uploadEnabled
      ? this.createLiveUploadState(this.sessionId, this.settings.participantId)
      : null;

    await this.writeReadme();
    this.seedMetadataState();
    await this.writeSessionManifest('running', reason);
    const sourceQ = this.logForensic('logger', 'session_started', 'logger', { reason });
    this.logResearch('session_started', { reason }, {}, sourceQ ? [sourceQ, sourceQ] : null);
    await this.captureWorkspaceCheckpoint('session_start');
    await this.captureGraphCheckpoint('session_start');
    this.startTimers();

    const activeFile = this.app.workspace.getActiveFile();
    if (activeFile) {
      this.startVisit(activeFile, null, 'session_start');
      await this.captureFileCheckpoint(activeFile, 'session_start');
    }

  }

  resetCountsAndMetrics() {
    this.counts = { forensic: {}, research: {}, episodes: {}, checkpoints: {}, errors: {} };
    this.metrics = {
      active_ms: 0,
      idle_ms: 0,
      window_blur_ms: 0,
      inserted_chars: 0,
      deleted_chars: 0,
      edit_operations: 0,
      notes_opened: 0,
      unique_notes_opened: new Set(),
      links_added: 0,
      links_removed: 0,
      files_created: 0,
      files_deleted: 0,
      files_renamed_or_moved: 0,
    };
    this.graphStartStats = null;
    this.graphEndStats = null;
  }

  async stopLogging(reason = 'manual_stop') {
    if (!this.isLogging || this.isStopping) return;
    const stopStartedAt = performance.now();
    this.isStopping = true;
    this.stopTimers();
    const completedSessionId = this.sessionId;
    const completedParticipantId = this.settings.participantId;
    let completed = false;

    try {
      await this.flushAllAggregates('session_stop');
      this.closeVisit(this.elapsedMs(), 'session_stop');

      if (this.idleStartT !== null) this.endIdle('session_stop');
      if (this.currentInactiveStartT !== null) this.endInactive('session_stop');

      const activeFile = this.app.workspace.getActiveFile();
      // No repeated full-document snapshot on normal session end: initial baseline +
      // ordered editor patches are enough; server derives interval/final checkpoints.
      if (activeFile && !this.baselineFiles.has(activeFile.path)) await this.captureFileCheckpoint(activeFile, 'session_end_baseline');
      await this.captureGraphCheckpoint('session_end');

      const sourceQ = this.logForensic('logger', 'session_ended', 'logger', { reason });
      this.logResearch('session_ended', { reason }, {}, sourceQ ? [sourceQ, sourceQ] : null);
      // Establish a closed allocation boundary before the final durable flush.
      this.qualityCaptureSealed = true;
      await this.flush();
      // A flush already in progress may have left newly enqueued records behind.
      for (let retry = 0; retry < 64 && (this.queue.length || this.droppedRecords) && !this.storageSuspended; retry++) await this.flush();
      if (this.queue.length || this.droppedRecords || this.storageSuspended) throw new Error('Session cannot be marked complete while local records are pending');
      await this.writeSummary(reason);
      // Compression and all network I/O happen after stopLogging returns. This keeps
      // Obsidian shutdown independent from upload speed.
      await this.writeSessionManifest('completed', reason);
      completed = true;
    } catch (error) {
      this.qualityCaptureSealed = false;
      this.captureError('session_stop_failed', error, { reason });
      await this.flush();
    } finally {
      // Stop telemetry before any potentially slow network upload. Otherwise user
      // activity during upload could be appended after the final session manifest.
      this.isLogging = false;
      this.isStopping = false;
    }

    const localFinalizeMs = Math.max(0, performance.now() - stopStartedAt);
    const completedLiveUploadState = this.liveUploadState;
    this.liveUploadState = null;
    if (completed && this.settings.uploadEnabled) {
      try {
        await this.writeUploadStatus(completedSessionId, {
          participant_id: completedParticipantId,
          server_url: this.settings.uploadServerUrl,
          status: 'pending',
          last_attempt_utc: null,
          transport_version: 4,
          shutdown_local_finalize_ms: Math.round(localFinalizeMs * 10) / 10,
        });
        if (this.researchEnabled && this.settings.uploadOnSessionStop && !this.unloaded && reason !== 'plugin_unload' && reason !== 'app_quit' && reason !== 'research_disabled') {
          // During an ordinary tutorial stop, transfer in the background. During
          // actual plugin/app shutdown, do NOT start fresh network I/O: leave the
          // complete local session as pending and let the retry worker recover it
          // shortly after the next launch of this Vault.
          this.scheduleBackgroundSessionTransfer(completedSessionId, completedParticipantId, completedLiveUploadState);
        }
      } catch (error) {
        console.error('[Markdown Learning Coach / Telemetry] Failed to prepare session upload status.', error);
      }
    }
  }

  startTimers() {
    this.stopTimers();
    this.heartbeatTimer = window.setInterval(() => {
      this.rQualityClockSample?.();
      this.logForensic('session', 'heartbeat', 'logger', {
        queue: this.queue.length,
        visibility: document.visibilityState,
        focused: this.windowFocused,
      });
    }, Math.max(5, this.settings.heartbeatSeconds) * 1000);

    this.idleTimer = window.setInterval(() => this.checkIdleState(), 1000);

    this.activeCheckpointTimer = window.setInterval(() => {
      const file = this.app.workspace.getActiveFile();
      // Full periodic snapshots are derived from baseline and change log on the server.
    }, Math.max(30, this.settings.activeFileCheckpointSeconds) * 1000);

    this.graphCheckpointTimer = window.setInterval(() => {
      void this.captureGraphCheckpoint('periodic');
    }, Math.max(60, this.settings.graphCheckpointSeconds) * 1000);

    this.liveUploadTimer = window.setInterval(() => {
      const state = this.liveUploadState;
      if (state?.pending.length) this.queueLiveForensicChunk(state, 'interval');
    }, Math.max(5, Number(this.settings.uploadChunkIntervalSeconds) || 15) * 1000);
  }

  stopTimers() {
    for (const timer of [this.heartbeatTimer, this.idleTimer, this.activeCheckpointTimer, this.graphCheckpointTimer, this.liveUploadTimer]) {
      if (timer) window.clearInterval(timer);
    }
    this.heartbeatTimer = null;
    this.idleTimer = null;
    this.activeCheckpointTimer = null;
    this.graphCheckpointTimer = null;
    this.liveUploadTimer = null;

    for (const timer of this.checkpointTimers.values()) window.clearTimeout(timer);
    this.checkpointTimers.clear();
    window.clearTimeout(this.graphDebounceTimer);
    this.graphDebounceTimer = null;

    for (const burst of this.editBursts.values()) window.clearTimeout(burst.timer);
    if (this.scrollEpisode?.timer) window.clearTimeout(this.scrollEpisode.timer);
    if (this.restructuringEpisode?.timer) window.clearTimeout(this.restructuringEpisode.timer);
  }

  markInteraction(source) {
    if (!this.researchEnabled || !this.isLogging) return;
    const now = this.elapsedMs();
    this.lastInteractionT = now;
    if (this.idleStartT !== null) this.endIdle(source);
  }

  checkIdleState() {
    if (!this.researchEnabled || !this.isLogging || this.idleStartT !== null) return;
    const now = this.elapsedMs();
    if (now - this.lastInteractionT >= this.settings.idleThresholdSeconds * 1000) {
      const start = this.lastInteractionT + this.settings.idleThresholdSeconds * 1000;
      this.idleStartT = start;
      this.beginInactive(start, 'idle');
      const q = this.logForensic('session', 'idle_started', 'derived', { threshold_ms: this.settings.idleThresholdSeconds * 1000 });
      this.logResearch('idle_started', {}, {}, q ? [q, q] : null);
    }
  }

  endIdle(resumedBy) {
    if (this.idleStartT === null) return;
    const now = this.elapsedMs();
    const duration = Math.max(0, now - this.idleStartT);
    this.metrics.idle_ms += duration;
    const q = this.logForensic('session', 'idle_ended', 'derived', { duration_ms: duration, resumed_by: resumedBy });
    this.logEpisode('idle_episode', this.idleStartT, now, { resumed_by: resumedBy }, {}, q ? [q, q] : null);
    this.logResearch('idle_ended', { duration_ms: duration, resumed_by: resumedBy }, {}, q ? [q, q] : null);
    this.idleStartT = null;
    this.endInactive(resumedBy);
  }

  beginInactive(startT, reason) {
    if (this.currentInactiveStartT === null) {
      this.currentInactiveStartT = startT;
      this.currentInactiveReason = reason;
      if (this.activeVisit) this.activeVisit.inactiveReason = reason;
    }
  }

  endInactive(_reason) {
    if (this.currentInactiveStartT === null) return;
    const now = this.elapsedMs();
    const duration = Math.max(0, now - this.currentInactiveStartT);
    if (this.activeVisit) this.activeVisit.inactiveMs += duration;
    if (this.currentInactiveReason === 'window_blur') this.metrics.window_blur_ms += duration;
    this.currentInactiveStartT = null;
    this.currentInactiveReason = null;
  }

  registerCommands() {
    this.addCommand({
      id: 'flush-learning-telemetry-now',
      name: 'ثبت آموزش: نوشتن فوری لاگ‌ها روی دیسک',
      callback: async () => {
        await this.flushAllAggregates('manual_flush');
        await this.flush();
        new Notice('لاگ‌های آموزش روی دیسک نوشته شدند.', 2000);
      },
    });

    this.addCommand({
      id: 'capture-learning-telemetry-checkpoints',
      name: 'ثبت آموزش: گرفتن Checkpoint از Note و Graph',
      callback: async () => {
        const file = this.app.workspace.getActiveFile();
        if (file) await this.captureFileCheckpoint(file, 'manual_command');
        await this.captureGraphCheckpoint('manual_command');
        new Notice('Checkpointهای آموزش ثبت شدند.', 2000);
      },
    });

  }

  registerVaultEvents() {
    this.registerEvent(this.app.vault.on('create', (file) => {
      if (this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      const event = file instanceof TFolder ? 'folder_created' : 'file_created';
      const q = this.logForensic('vault', event, 'obsidian_api', { path: file.path }, context);
      this.logResearch(event, { path: file.path }, context, q ? [q, q] : null);
      this.addStructuralAction(event, context, { path: file.path }, q);
      if (file instanceof TFile) {
        this.metrics.files_created += 1;
        this.dirtyFiles.add(file.path);
        this.scheduleFileCheckpoint(file, 'file_created', 1000);
      }
    }));

    this.registerEvent(this.app.vault.on('modify', (file) => {
      if (this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      this.logForensic('vault', 'file_modified', 'obsidian_api', { size: file.stat?.size ?? null, mtime: file.stat?.mtime ?? null }, context);
      if (file instanceof TFile) {
        this.dirtyFiles.add(file.path);
        // Obsidian's own delayed write follows CodeMirror updates. Avoid repeatedly
        // snapshotting it; reconcile a modification with no recent editor event.
        if (Date.now() - (this.lastEditorChangeAt.get(file.path) || 0) > 5000) {
          this.baselineFiles.delete(file.path);
          this.scheduleFileCheckpoint(file, 'external_modify', 2800);
        }
      }
    }));

    this.registerEvent(this.app.vault.on('delete', (file) => {
      if (this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      const event = file instanceof TFolder ? 'folder_deleted' : 'file_deleted';
      const q = this.logForensic('vault', event, 'obsidian_api', { path: file.path }, context);
      this.logResearch(event, { path: file.path }, context, q ? [q, q] : null);
      this.addStructuralAction(event, context, { path: file.path }, q);
      this.metrics.files_deleted += file instanceof TFile ? 1 : 0;
      this.dirtyFiles.delete(file.path);
      this.baselineFiles.delete(file.path);
      this.lastEditorChangeAt.delete(file.path);
    }));

    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      if (this.isOwnPath(oldPath) || this.isOwnPath(file.path)) return;
      const id = this.migrateFileId(oldPath, file.path);
      const context = { ...this.fileContext(file), f: id };
      const oldParent = oldPath.split('/').slice(0, -1).join('/');
      const newParent = file.path.split('/').slice(0, -1).join('/');
      const moved = oldParent !== newParent;
      const event = file instanceof TFolder ? 'folder_renamed_or_moved' : (moved ? 'file_moved' : 'file_renamed');
      const payload = { old_path: oldPath, new_path: file.path };
      const q = this.logForensic('vault', event, 'obsidian_api', payload, context);
      this.logResearch(event, payload, context, q ? [q, q] : null);
      this.addStructuralAction(event, context, payload, q);
      this.metrics.files_renamed_or_moved += file instanceof TFile ? 1 : 0;
      if (file instanceof TFile) {
        this.dirtyFiles.delete(oldPath);
        this.dirtyFiles.add(file.path);
        if (this.baselineFiles.delete(oldPath)) this.baselineFiles.add(file.path);
        if (this.lastEditorChangeAt.has(oldPath)) {
          this.lastEditorChangeAt.set(file.path, this.lastEditorChangeAt.get(oldPath));
          this.lastEditorChangeAt.delete(oldPath);
        }
      }
    }));
  }

  registerWorkspaceEvents() {
    this.registerEvent(this.app.workspace.on('file-open', (file) => {
      const context = this.fileContext(file);
      const q = this.logForensic('workspace', file ? 'file_opened' : 'file_closed', 'obsidian_api', {}, context);
      this.closeVisit(this.elapsedMs(), 'file_change');
      if (file) this.startVisit(file, q, 'file_opened');
      if (file) this.scheduleFileCheckpoint(file, 'file_opened', 1200);
    }));

    this.registerEvent(this.app.workspace.on('active-leaf-change', (leaf) => {
      const context = this.leafContext(leaf);
      this.logForensic('workspace', 'active_leaf_changed', 'obsidian_api', { vt: context.vt, vm: context.vm }, context);
    }));

    this.registerEvent(this.app.workspace.on('layout-change', () => {
      this.logForensic('workspace', 'layout_changed', 'obsidian_api', {});
    }));

    this.registerEvent(this.app.workspace.on('resize', () => {
      this.logForensic('workspace', 'workspace_resized', 'obsidian_api', { w: window.innerWidth, h: window.innerHeight });
    }));

    this.registerEvent(this.app.workspace.on('window-open', (_workspaceWindow, newWindow) => {
      this.logForensic('workspace', 'window_opened', 'obsidian_api', { w: newWindow.innerWidth, h: newWindow.innerHeight });
      this.registerGlobalDomEvents(newWindow);
    }));

    this.registerEvent(this.app.workspace.on('window-close', (_workspaceWindow, closedWindow) => {
      this.logForensic('workspace', 'window_closed', 'obsidian_api', { w: closedWindow.innerWidth, h: closedWindow.innerHeight });
    }));

    this.registerEvent(this.app.workspace.on('css-change', () => {
      this.logForensic('environment', 'css_changed', 'obsidian_api', { dark: this.app.isDarkMode?.() ?? document.body.classList.contains('theme-dark') });
    }));

    this.registerEvent(this.app.workspace.on('quick-preview', (file, data) => {
      if (this.isOwnPath(file.path)) return;
      this.dirtyFiles.add(file.path);
      this.logForensic('editor', 'quick_preview_changed', 'obsidian_api', { len: data.length }, this.fileContext(file));
    }));

    this.registerEvent(this.app.workspace.on('editor-change', (editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      if (file) {
        this.dirtyFiles.add(file.path);
        this.lastEditorChangeAt.set(file.path, Date.now());
      }
      this.logForensic('editor', 'editor_change_applied', 'obsidian_api', {
        cursor: editor.getCursor?.() ?? null,
        selection_len: editor.getSelection?.()?.length ?? 0,
        lines: editor.lineCount?.() ?? null,
      }, this.fileContext(file));
    }));

    this.registerEvent(this.app.workspace.on('editor-paste', (event, editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      this.markInteraction('editor_paste');
      const payload = {
        types: Array.from(event.clipboardData?.types ?? []),
        file_count: event.clipboardData?.files?.length ?? 0,
        cursor: editor.getCursor?.() ?? null,
      };
      if (this.settings.captureClipboardContent) {
        payload.text = event.clipboardData?.getData('text/plain') ?? null;
        payload.html = event.clipboardData?.getData('text/html') ?? null;
      }
      const q = this.logForensic('clipboard', 'editor_paste', 'obsidian_api', payload, this.fileContext(file));
      this.logResearch('paste', { chars: payload.text?.length ?? null, types: payload.types }, this.fileContext(file), q ? [q, q] : null);
    }));

    this.registerEvent(this.app.workspace.on('editor-drop', (event, editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      this.markInteraction('editor_drop');
      const transferredFiles = Array.from(event.dataTransfer?.files ?? []).map((item) => ({ name: item.name, size: item.size, type: item.type }));
      const payload = { types: Array.from(event.dataTransfer?.types ?? []), files: transferredFiles, x: event.clientX, y: event.clientY, cursor: editor.getCursor?.() ?? null };
      if (this.settings.captureClipboardContent) payload.text = event.dataTransfer?.getData('text/plain') ?? null;
      const q = this.logForensic('clipboard', 'editor_drop', 'obsidian_api', payload, this.fileContext(file));
      this.logResearch('drop', { file_count: transferredFiles.length, chars: payload.text?.length ?? null }, this.fileContext(file), q ? [q, q] : null);
    }));

    this.registerEvent(this.app.workspace.on('file-menu', (_menu, file, source, leaf) => {
      this.logForensic('ui', 'file_context_menu_opened', 'obsidian_api', { source }, { ...this.fileContext(file), l: this.getLeafId(leaf) });
    }));

    this.registerEvent(this.app.workspace.on('editor-menu', (_menu, editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      this.logForensic('ui', 'editor_context_menu_opened', 'obsidian_api', { cursor: editor.getCursor?.() ?? null, selection_len: editor.getSelection?.()?.length ?? 0 }, this.fileContext(file));
    }));

    this.registerEvent(this.app.workspace.on('quit', (tasks) => {
      tasks.addPromise(this.stopLogging('app_quit'));
    }));
  }

  seedMetadataState() {
    for (const file of this.app.vault.getMarkdownFiles()) {
      this.metadataState.set(file.path, normalizeMetadata(this.app.metadataCache.getFileCache(file)));
    }
  }

  registerMetadataEvents() {
    this.registerEvent(this.app.metadataCache.on('changed', (file, data, cache) => {
      if (this.isOwnPath(file.path)) return;
      const current = normalizeMetadata(cache);
      const previous = this.metadataState.get(file.path);
      this.metadataState.set(file.path, current);
      const context = this.fileContext(file);

      const rawPayload = { len: data.length };
      if (this.settings.captureRawMetadata) rawPayload.cache = cloneMetadata(cache);
      const rawQ = this.logForensic('metadata', 'metadata_changed', 'obsidian_api', rawPayload, context);

      if (previous) {
        this.emitMetadataDiff(file, previous, current, rawQ);
      }
      this.scheduleGraphCheckpoint('metadata_changed');
    }));

    this.registerEvent(this.app.metadataCache.on('deleted', (file, previousCache) => {
      this.metadataState.delete(file.path);
      const payload = this.settings.captureRawMetadata ? { cache: cloneMetadata(previousCache) } : {};
      this.logForensic('metadata', 'metadata_deleted', 'obsidian_api', payload, this.fileContext(file));
      this.scheduleGraphCheckpoint('metadata_deleted');
    }));

    this.registerEvent(this.app.metadataCache.on('resolve', (file) => {
      this.logForensic('metadata', 'links_resolved', 'obsidian_api', {
        resolved: this.app.metadataCache.resolvedLinks[file.path] ?? {},
        unresolved: this.app.metadataCache.unresolvedLinks[file.path] ?? {},
      }, this.fileContext(file));
    }));
  }

  emitMetadataDiff(file, previous, current, sourceQ) {
    const context = this.fileContext(file);
    const linkDiff = multisetDiff(previous.links, current.links);
    const embedDiff = multisetDiff(previous.embeds, current.embeds);
    const tagDiff = multisetDiff(previous.tags, current.tags);
    const headingDiff = multisetDiff(previous.headings, current.headings);

    for (const item of linkDiff.added) {
      const targetFile = this.app.metadataCache.getFirstLinkpathDest(item.value, file.path);
      const payload = { link_text: item.value, count: item.count, target_file_id: targetFile ? this.getFileId(targetFile) : null, target_path: targetFile?.path ?? null, resolved: Boolean(targetFile) };
      this.logResearch('link_added', payload, context, sourceQ ? [sourceQ, sourceQ] : null);
      this.metrics.links_added += item.count;
      this.addStructuralAction('link_added', context, payload, sourceQ);
      if (this.activeVisit?.f === context.f) { this.activeVisit.linkChanges += item.count; this.activeVisit.lastQ = sourceQ ?? this.activeVisit.lastQ; }
    }

    for (const item of linkDiff.removed) {
      const payload = { link_text: item.value, count: item.count };
      this.logResearch('link_removed', payload, context, sourceQ ? [sourceQ, sourceQ] : null);
      this.metrics.links_removed += item.count;
      this.addStructuralAction('link_removed', context, payload, sourceQ);
      if (this.activeVisit?.f === context.f) { this.activeVisit.linkChanges += item.count; this.activeVisit.lastQ = sourceQ ?? this.activeVisit.lastQ; }
    }

    for (const item of embedDiff.added) this.logResearch('embed_added', { target: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of embedDiff.removed) this.logResearch('embed_removed', { target: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of tagDiff.added) this.logResearch('tag_added', { tag: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of tagDiff.removed) this.logResearch('tag_removed', { tag: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of headingDiff.added) this.logResearch('heading_added', { heading: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of headingDiff.removed) this.logResearch('heading_removed', { heading: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);

    if (safeStringify(previous.frontmatter) !== safeStringify(current.frontmatter)) {
      this.logResearch('frontmatter_changed', {}, context, sourceQ ? [sourceQ, sourceQ] : null);
    }
  }

  registerCodeMirrorTelemetry() {
    const extension = EditorView.updateListener.of((update) => {
      if (!this.researchEnabled || !this.isLogging) return;
      try {
      if (!(update.docChanged || update.selectionSet || update.viewportChanged || update.focusChanged || update.geometryChanged)) return;
      let info = null;
      try { info = update.state.field(editorInfoField, false); } catch (_error) { /* best effort */ }
      const file = info?.file ?? this.app.workspace.getActiveFile();
      if (file && this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      const now = Date.now();
      if (!update.docChanged) {
        // UI-only changes need not allocate per-transaction change arrays.
        // Keep the original collection switches intact; coalesce high-rate updates.
        if (now - (this.lastUiEditorEventAt || 0) < 200 && !update.focusChanged) return;
        this.lastUiEditorEventAt = now;
        this.markInteraction('codemirror_ui');
        this.logForensic('editor', 'editor_ui_update', 'codemirror', {
          ss: update.selectionSet, vc: update.viewportChanged,
          fc: update.focusChanged, gc: update.geometryChanged,
          sel: update.selectionSet ? update.state.selection.ranges.map(r => ({a:r.anchor,h:r.head,f:r.from,t:r.to,empty:r.empty})) : null,
          vp: update.viewportChanged ? { f:update.view.viewport.from,t:update.view.viewport.to,
            st:update.view.scrollDOM.scrollTop,sl:update.view.scrollDOM.scrollLeft } : null,
          focus: update.view.hasFocus,
        }, context);
        return;
      }
      // Never let a huge pre-existing document block the editing UI to construct
      // a baseline which cannot fit within the protected memory budget.
      if (file && !this.baselineFiles.has(file.path) && update.startState.doc.length * 2 > this.settings.maxBufferedBytes * .75) {
        this.rSuspend('oversized_editor_baseline',new Error('Initial editor document exceeds safe baseline budget'));
        return;
      }
      // A baseline must precede patches. Capture the actual *pre-update* document,
      // not an asynchronous vault.read which can race subsequent edits.
      if (file && !this.baselineFiles.has(file.path)) {
        this.baselineFiles.add(file.path);
        this.logCheckpoint('file_checkpoint', {
          reason: 'editor_baseline', content: this.settings.captureFullContentInCheckpoints ? update.startState.doc.toString() : undefined,
          chars: update.startState.doc.length, reconstruction_baseline: true,
        }, context);
      }
      const transactions = update.transactions.map((transaction, index) => {
        const changes = [];
        transaction.changes.iterChanges((fromBefore,toBefore,fromAfter,toAfter,inserted) => {
          if ((toBefore-fromBefore+inserted.length)*2 > this.settings.maxBufferedBytes * .75) {
            throw new Error('Oversized edit exceeds safe local recording budget');
          }
          changes.push({fb:fromBefore,tb:toBefore,fa:fromAfter,ta:toAfter,
            // Each transaction has its own startState; update.startState is wrong
            // for a batch of multiple successive transactions.
            del:transaction.startState.doc.sliceString(fromBefore,toBefore),ins:inserted.toString()});
        });
        return {i:index,ue:transaction.annotation(Transaction.userEvent) ?? null,ch:changes,
          sel: transaction.newSelection ? transaction.newSelection.ranges.map(r=>({a:r.anchor,h:r.head,f:r.from,t:r.to})) : null};
      });
      const payload = {dc:true, lb:update.startState.doc.length, la:update.state.doc.length, tr:transactions};
      if (this.settings.captureDocumentEveryTransaction) payload.doc = update.state.doc.toString();
      this.markInteraction('codemirror_update');
      const q = this.logForensic('editor','editor_update','codemirror',payload,context);
      if (file) {
        this.lastEditorChangeAt.set(file.path, now);
        this.dirtyFiles.add(file.path);
        this.addToEditBurst(context, transactions, q);
      }
      } catch (error) { this.rSuspend('editor_capture_failed',error); }
    });
    this.registerEditorExtension(extension);
  }

  addToEditBurst(context, transactions, sourceQ) {
    if (context.f == null) return;
    const now = this.elapsedMs();
    let burst = this.editBursts.get(context.f);
    if (!burst) {
      burst = {
        f: context.f,
        path: context.path,
        start: now,
        end: now,
        firstQ: sourceQ,
        lastQ: sourceQ,
        inserted: 0,
        deleted: 0,
        operations: 0,
        transactionCount: 0,
        userEvents: new Set(),
        timer: null,
      };
      this.editBursts.set(context.f, burst);
    }

    burst.end = now;
    burst.lastQ = sourceQ ?? burst.lastQ;
    burst.transactionCount += transactions.length;
    for (const transaction of transactions) {
      if (transaction.ue) burst.userEvents.add(transaction.ue);
      for (const change of transaction.ch) {
        burst.inserted += change.ins.length;
        burst.deleted += change.del.length;
        burst.operations += 1;
      }
    }

    window.clearTimeout(burst.timer);
    burst.timer = window.setTimeout(() => void this.flushEditBurst(context.f), Math.max(150, this.settings.editBurstGapMs));
  }

  async flushEditBurst(fileId) {
    const burst = this.editBursts.get(fileId);
    if (!burst) return;
    window.clearTimeout(burst.timer);
    this.editBursts.delete(fileId);
    const duration = Math.max(0, burst.end - burst.start);
    const payload = {
      inserted_chars: burst.inserted,
      deleted_chars: burst.deleted,
      operations: burst.operations,
      transaction_count: burst.transactionCount,
      user_events: Array.from(burst.userEvents),
      net_chars: burst.inserted - burst.deleted,
    };
    this.logEpisode('edit_burst', burst.start, burst.end, payload, { f: burst.f, path: burst.path }, burst.firstQ ? [burst.firstQ, burst.lastQ] : null);
    this.logResearch('edit_burst_completed', { ...payload, duration_ms: duration }, { f: burst.f, path: burst.path }, burst.firstQ ? [burst.firstQ, burst.lastQ] : null);
    this.metrics.inserted_chars += burst.inserted;
    this.metrics.deleted_chars += burst.deleted;
    this.metrics.edit_operations += burst.operations;
    if (this.activeVisit?.f === burst.f) {
      this.activeVisit.lastQ = burst.lastQ ?? this.activeVisit.lastQ;
      this.activeVisit.editingMs += duration;
      this.activeVisit.inserted += burst.inserted;
      this.activeVisit.deleted += burst.deleted;
      this.activeVisit.editBursts += 1;
    }
  }

  registerGlobalDomEvents(targetWindow) {
    const doc = targetWindow.document;

    this.registerDomEvent(targetWindow, 'focus', () => {
      this.windowFocused = true;
      this.markInteraction('window_focus');
      this.endInactive('window_focus');
      const q = this.logForensic('session', 'window_focus', 'dom', {});
      this.logResearch('window_focus', {}, {}, q ? [q, q] : null);
    });

    this.registerDomEvent(targetWindow, 'blur', () => {
      this.windowFocused = false;
      const now = this.elapsedMs();
      this.beginInactive(now, 'window_blur');
      const q = this.logForensic('session', 'window_blur', 'dom', {});
      this.logResearch('window_blur', {}, {}, q ? [q, q] : null);
    });

    this.registerDomEvent(doc, 'visibilitychange', () => {
      const event = doc.visibilityState === 'visible' ? 'document_visible' : 'document_hidden';
      this.logForensic('session', event, 'dom', { state: doc.visibilityState });
    });

    this.registerDomEvent(targetWindow, 'error', (event) => {
      this.captureError('window_error', event.error ?? event.message, { filename: event.filename, line: event.lineno, col: event.colno });
    });

    this.registerDomEvent(targetWindow, 'unhandledrejection', (event) => {
      this.captureError('unhandled_promise_rejection', event.reason);
    });

    if (this.settings.captureKeyboard) {
      for (const type of ['keydown', 'keyup']) {
        this.registerDomEvent(doc, type, (event) => {
          this.markInteraction(type);
          const context = this.fileContext(this.app.workspace.getActiveFile());
          const q = this.logForensic('keyboard', type, 'dom', {
            key: event.key,
            code: event.code,
            loc: event.location,
            rep: event.repeat,
            comp: event.isComposing,
            ctrl: event.ctrlKey,
            shift: event.shiftKey,
            alt: event.altKey,
            meta: event.metaKey,
            target: targetDescriptor(event.target),
          }, context);
          if (type === 'keydown' && (event.ctrlKey || event.metaKey || event.altKey)) {
            this.logResearch('shortcut_used', { key: event.key, code: event.code, ctrl: event.ctrlKey, shift: event.shiftKey, alt: event.altKey, meta: event.metaKey }, context, q ? [q, q] : null);
          }
        }, true);
      }

      for (const type of ['compositionstart', 'compositionupdate', 'compositionend']) {
        this.registerDomEvent(doc, type, (event) => {
          this.markInteraction(type);
          this.logForensic('keyboard', type, 'dom', { data: event.data, target: targetDescriptor(event.target) }, this.fileContext(this.app.workspace.getActiveFile()));
        }, true);
      }
    }

    if (this.settings.capturePointer) {
      for (const type of ['pointerdown', 'pointerup', 'click', 'dblclick', 'contextmenu']) {
        this.registerDomEvent(doc, type, (event) => {
          this.markInteraction(type);
          const target = targetDescriptor(event.target);
          const context = this.fileContext(this.app.workspace.getActiveFile());
          const q = this.logForensic('pointer', type, 'dom', {
            x: event.clientX,
            y: event.clientY,
            sx: event.screenX,
            sy: event.screenY,
            b: event.button,
            bs: event.buttons,
            pt: event.pointerType ?? null,
            p: event.pressure ?? null,
            ctrl: event.ctrlKey,
            shift: event.shiftKey,
            alt: event.altKey,
            meta: event.metaKey,
            target,
          }, context);
          if (type === 'click' && target.semantic) {
            this.logResearch('ui_click', { target: target.semantic, text: target.text }, context, q ? [q, q] : null);
          }
        }, true);
      }

      if (this.settings.capturePointerMove) {
        this.registerDomEvent(doc, 'pointermove', (event) => {
          if (!this.researchEnabled || !this.isLogging) return;
          const now = this.elapsedMs();
          if (this.settings.pointerMoveSampleMs > 0 && now - this.lastPointerMoveWrittenT < this.settings.pointerMoveSampleMs) return;
          this.lastPointerMoveWrittenT = now;
          this.logForensic('pointer', 'pointermove', 'dom', {
            x: event.clientX,
            y: event.clientY,
            sx: event.screenX,
            sy: event.screenY,
            bs: event.buttons,
            pt: event.pointerType ?? null,
            p: event.pressure ?? null,
            target: targetDescriptor(event.target),
          }, this.fileContext(this.app.workspace.getActiveFile()));
        }, { capture: true, passive: true });
      }

      this.registerDomEvent(doc, 'wheel', (event) => {
        this.markInteraction('wheel');
        const context = this.fileContext(this.app.workspace.getActiveFile());
        const q = this.logForensic('pointer', 'wheel', 'dom', {
          dx: event.deltaX,
          dy: event.deltaY,
          dz: event.deltaZ,
          mode: event.deltaMode,
          x: event.clientX,
          y: event.clientY,
          target: targetDescriptor(event.target),
        }, context);
        this.addToScrollEpisode(context, event, q);
      }, { capture: true, passive: true });
    }

    for (const type of ['copy', 'cut', 'paste']) {
      this.registerDomEvent(doc, type, (event) => {
        this.markInteraction(type);
        const context = this.fileContext(this.app.workspace.getActiveFile());
        const payload = {
          types: Array.from(event.clipboardData?.types ?? []),
          target: targetDescriptor(event.target),
        };
        if (this.settings.captureClipboardContent) {
          payload.text = event.clipboardData?.getData('text/plain') ?? (type !== 'paste' ? this.app.workspace.activeEditor?.editor?.getSelection?.() ?? null : null);
          payload.html = event.clipboardData?.getData('text/html') ?? null;
        }
        const q = this.logForensic('clipboard', `dom_${type}`, 'dom', payload, context);
        this.logResearch(type, { chars: payload.text?.length ?? null, types: payload.types }, context, q ? [q, q] : null);
      }, true);
    }

    this.registerDomEvent(doc, 'input', (event) => {
      const target = targetDescriptor(event.target);
      const value = typeof event.target?.value === 'string' ? event.target.value : null;
      const context = this.fileContext(this.app.workspace.getActiveFile());
      const q = this.logForensic('ui', 'dom_input', 'dom', { target, value }, context);
      if (target.semantic === 'search_input') {
        this.logResearch('search_query_changed', { query: value }, context, q ? [q, q] : null);
      } else if (target.semantic === 'prompt_input') {
        this.logResearch('prompt_query_changed', { query: value }, context, q ? [q, q] : null);
      }
    }, true);
  }

  addToScrollEpisode(context, event, sourceQ) {
    const now = this.elapsedMs();
    if (!this.scrollEpisode || this.scrollEpisode.f !== context.f) {
      this.flushScrollEpisode();
      this.scrollEpisode = {
        f: context.f,
        path: context.path,
        start: now,
        end: now,
        firstQ: sourceQ,
        lastQ: sourceQ,
        dx: 0,
        dy: 0,
        count: 0,
        timer: null,
      };
    }
    this.scrollEpisode.end = now;
    this.scrollEpisode.lastQ = sourceQ ?? this.scrollEpisode.lastQ;
    this.scrollEpisode.dx += event.deltaX;
    this.scrollEpisode.dy += event.deltaY;
    this.scrollEpisode.count += 1;
    window.clearTimeout(this.scrollEpisode.timer);
    this.scrollEpisode.timer = window.setTimeout(() => this.flushScrollEpisode(), Math.max(100, this.settings.scrollEpisodeGapMs));
  }

  flushScrollEpisode() {
    const episode = this.scrollEpisode;
    if (!episode) return;
    window.clearTimeout(episode.timer);
    this.scrollEpisode = null;
    this.logEpisode('scroll_episode', episode.start, episode.end, { delta_x: episode.dx, delta_y: episode.dy, wheel_events: episode.count }, { f: episode.f, path: episode.path }, episode.firstQ ? [episode.firstQ, episode.lastQ] : null);
  }

  startVisit(file, sourceQ, reason) {
    const context = this.fileContext(file);
    if (context.f == null) return;
    const now = this.elapsedMs();
    const count = (this.noteVisitCounts.get(context.f) ?? 0) + 1;
    this.noteVisitCounts.set(context.f, count);
    this.metrics.notes_opened += 1;
    this.metrics.unique_notes_opened.add(context.f);
    this.activeVisit = {
      f: context.f,
      path: context.path,
      start: now,
      firstQ: sourceQ,
      lastQ: sourceQ,
      visitIndex: count,
      inactiveMs: 0,
      editingMs: 0,
      inserted: 0,
      deleted: 0,
      editBursts: 0,
      linkChanges: 0,
    };
    this.logResearch('note_opened', { visit_index: count, revisit: count > 1, reason }, context, sourceQ ? [sourceQ, sourceQ] : null);
  }

  closeVisit(endT, reason) {
    const visit = this.activeVisit;
    if (!visit) return;
    if (this.currentInactiveStartT !== null) {
      visit.inactiveMs += Math.max(0, endT - this.currentInactiveStartT);
      this.currentInactiveStartT = endT;
    }
    const gross = Math.max(0, endT - visit.start);
    const active = Math.max(0, gross - visit.inactiveMs);
    const reading = Math.max(0, active - visit.editingMs);
    this.metrics.active_ms += active;
    this.logEpisode('note_visit', visit.start, endT, {
      visit_index: visit.visitIndex,
      gross_ms: gross,
      active_ms: active,
      inactive_ms: visit.inactiveMs,
      editing_ms: visit.editingMs,
      reading_or_navigation_ms: reading,
      inserted_chars: visit.inserted,
      deleted_chars: visit.deleted,
      edit_bursts: visit.editBursts,
      link_changes: visit.linkChanges,
      end_reason: reason,
    }, { f: visit.f, path: visit.path }, visit.firstQ ? [visit.firstQ, visit.lastQ ?? visit.firstQ] : null);
    this.activeVisit = null;
  }

  addStructuralAction(type, context, payload, sourceQ) {
    const now = this.elapsedMs();
    if (!this.restructuringEpisode) {
      this.restructuringEpisode = {
        start: now,
        end: now,
        firstQ: sourceQ,
        lastQ: sourceQ,
        files: new Set(),
        counts: {},
        actions: [],
        timer: null,
      };
    }
    const episode = this.restructuringEpisode;
    episode.end = now;
    episode.lastQ = sourceQ ?? episode.lastQ;
    if (context.f != null) episode.files.add(context.f);
    episode.counts[type] = (episode.counts[type] ?? 0) + (payload.count ?? 1);
    episode.actions.push({ type, f: context.f ?? null, target_file_id: payload.target_file_id ?? null });
    window.clearTimeout(episode.timer);
    episode.timer = window.setTimeout(() => this.flushRestructuringEpisode(), Math.max(1000, this.settings.restructuringGapMs));
  }

  flushRestructuringEpisode() {
    const episode = this.restructuringEpisode;
    if (!episode) return;
    window.clearTimeout(episode.timer);
    this.restructuringEpisode = null;
    this.logEpisode('restructuring_episode', episode.start, episode.end, {
      files: Array.from(episode.files),
      counts: episode.counts,
      action_count: episode.actions.length,
      actions: episode.actions,
    }, {}, episode.firstQ ? [episode.firstQ, episode.lastQ] : null);
  }

  async flushAllAggregates(_reason) {
    const ids = Array.from(this.editBursts.keys());
    for (const id of ids) await this.flushEditBurst(id);
    this.flushScrollEpisode();
    this.flushRestructuringEpisode();
  }

  scheduleFileCheckpoint(file, reason, delay = 2500) {
    if (!this.researchEnabled || !this.isLogging || !file || this.isOwnPath(file.path)) return;
    if (this.baselineFiles.has(file.path) && reason !== 'manual_command') return;
    const previous = this.checkpointTimers.get(file.path);
    if (previous) window.clearTimeout(previous);
    const timer = window.setTimeout(() => {
      this.checkpointTimers.delete(file.path);
      void this.captureFileCheckpoint(file, reason);
    }, delay);
    this.checkpointTimers.set(file.path, timer);
  }

  async captureFileCheckpoint(file, reason) {
    if (!this.researchEnabled || !this.isLogging || !(file instanceof TFile) || this.isOwnPath(file.path)) return;
    if (this.baselineFiles.has(file.path) && reason !== 'manual_command') return;
    try {
      const content = file.extension === 'md' || file.extension === 'txt' ? await this.app.vault.read(file) : null;
      const payload = {
        reason,
        // Expensive hash/word/line statistics are derived by server replay.
        hash: null,
        chars: content?.length ?? null,
        lines: null,
        words_approx: null,
      };
      if (this.settings.captureFullContentInCheckpoints) payload.content = content;
      if (this.settings.captureRawMetadata && file.extension === 'md') payload.metadata = cloneMetadata(this.app.metadataCache.getFileCache(file));
      // An editor transaction may have captured a synchronous pre-edit baseline
      // while vault.read was awaiting disk: never append an out-of-order snapshot.
      if (this.baselineFiles.has(file.path) && reason !== 'manual_command') return;
      payload.reconstruction_baseline = true;
      this.logCheckpoint('file_checkpoint', payload, this.fileContext(file));
      this.baselineFiles.add(file.path);
      this.dirtyFiles.delete(file.path);
    } catch (error) {
      this.captureError('file_checkpoint_failed', error, { file_path: file.path, reason });
    }
  }

  scheduleGraphCheckpoint(reason) {
    window.clearTimeout(this.graphDebounceTimer);
    const wait = Math.max(2500, 60000 - (Date.now() - (this.lastGraphCaptureAt || 0)));
    this.graphDebounceTimer = window.setTimeout(() => {
      this.graphDebounceTimer = null;
      void this.captureGraphCheckpoint(reason);
    }, wait);
  }

  async captureGraphCheckpoint(reason) {
    if (!this.researchEnabled || !this.isLogging) return;
    if (!['session_start','session_end','manual_command'].includes(reason) && Date.now() - (this.lastGraphCaptureAt || 0) < 60000) return;
    this.lastGraphCaptureAt = Date.now();
    try {
      const files = this.app.vault.getMarkdownFiles();
      const nodes = files.map((file) => ({ f: this.getFileId(file), path: file.path, size: file.stat.size, mtime: file.stat.mtime }));
      const resolved = [];
      const unresolved = [];

      for (const [sourcePath, targets] of Object.entries(this.app.metadataCache.resolvedLinks ?? {})) {
        for (const [targetPath, count] of Object.entries(targets ?? {})) {
          resolved.push({ s: this.getFileId(sourcePath), t: this.getFileId(targetPath), n: count });
        }
      }
      for (const [sourcePath, targets] of Object.entries(this.app.metadataCache.unresolvedLinks ?? {})) {
        for (const [targetText, count] of Object.entries(targets ?? {})) {
          unresolved.push({ s: this.getFileId(sourcePath), target: targetText, n: count });
        }
      }

      const degree = new Map(nodes.map((node) => [node.f, 0]));
      for (const edge of resolved) {
        degree.set(edge.s, (degree.get(edge.s) ?? 0) + edge.n);
        degree.set(edge.t, (degree.get(edge.t) ?? 0) + edge.n);
      }
      const orphans = Array.from(degree.entries()).filter(([, d]) => d === 0).map(([f]) => f);
      const stats = {
        nodes: nodes.length,
        resolved_pairs: resolved.length,
        resolved_occurrences: resolved.reduce((sum, edge) => sum + Number(edge.n), 0),
        unresolved_pairs: unresolved.length,
        unresolved_occurrences: unresolved.reduce((sum, edge) => sum + Number(edge.n), 0),
        orphans: orphans.length,
      };
      if (reason === 'session_start') this.graphStartStats = stats;
      if (reason === 'session_end') this.graphEndStats = stats;
      this.logCheckpoint('graph_checkpoint', { reason, stats, nodes, resolved_edges: resolved, unresolved_edges: unresolved, orphan_file_ids: orphans });
    } catch (error) {
      this.captureError('graph_checkpoint_failed', error, { reason });
    }
  }

  async captureWorkspaceCheckpoint(reason) {
    if (!this.researchEnabled || !this.isLogging) return;
    try {
      const leaves = [];
      this.app.workspace.iterateAllLeaves((leaf) => leaves.push(this.leafContext(leaf)));
      this.logCheckpoint('workspace_checkpoint', { reason, layout: this.app.workspace.getLayout(), leaves });
    } catch (error) {
      this.captureError('workspace_checkpoint_failed', error, { reason });
    }
  }

  captureError(eventName, error, extra = {}) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return;
    const seq = this.nextSequence('errors');
    const record = { v: 2, q: seq.q, sq: seq.sq, t: this.elapsedMs(), e: eventName, c: 'error', s: 'logger', x: { error: errorPayload(error), ...extra } };
    this.count('errors', eventName);
    this.enqueue('errors', record);
  }

  isOwnPath(filePath) {
    if (!filePath) return false;
    const normalized = normalizePath(filePath);
    return normalized === this.logRoot || normalized.startsWith(`${this.logRoot}/`);
  }

  environmentSnapshot() {
    const appAny = this.app;
    let enabledCommunityPlugins = null;
    let enabledCorePlugins = null;
    try {
      enabledCommunityPlugins = Array.from(appAny.plugins?.enabledPlugins ?? []);
      enabledCorePlugins = Object.entries(appAny.internalPlugins?.plugins ?? {})
        .filter(([, plugin]) => plugin?._loaded || plugin?.enabled)
        .map(([id]) => id);
    } catch (_error) {
      // Internal API fields are best effort.
    }
    return {
      obsidian_api_version: apiVersion,
      obsidian_app_from_user_agent: (navigator.userAgent.match(/obsidian\/([^\s]+)/i) ?? [])[1] ?? null,
      plugin_version: this.manifest.version,
      platform: {
        desktop: Platform.isDesktop,
        mobile: Platform.isMobile,
        windows: Platform.isWin,
        macos: Platform.isMacOS,
        linux: Platform.isLinux,
        ios: Platform.isIosApp,
        android: Platform.isAndroidApp,
      },
      navigator_platform: navigator.platform ?? null,
      user_agent: navigator.userAgent ?? null,
      language: navigator.language ?? null,
      languages: navigator.languages ?? [],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? null,
      screen: globalThis.screen ? {
        width: screen.width,
        height: screen.height,
        available_width: screen.availWidth,
        available_height: screen.availHeight,
        device_pixel_ratio: globalThis.devicePixelRatio,
      } : null,
      window: { inner_width: window.innerWidth, inner_height: window.innerHeight, outer_width: window.outerWidth, outer_height: window.outerHeight },
      vault_name: this.app.vault.getName(),
      config_dir: this.app.vault.configDir,
      dark_mode: this.app.isDarkMode?.() ?? document.body.classList.contains('theme-dark'),
      enabled_community_plugins_experimental: enabledCommunityPlugins,
      enabled_core_plugins_experimental: enabledCorePlugins,
    };
  }

  fileDictionary() {
    return Object.fromEntries(Object.entries(this.settings.fileIds).map(([filePath, id]) => [String(id), filePath]));
  }

  async writeSessionManifest(status, reason) {
    const data = {
      schema_version: SCHEMA_VERSION,
      status,
      participant_id: this.settings.participantId,
      session_id: this.sessionId,
      started_at_utc: this.sessionStartedUtc,
      ended_at_utc: status === 'completed' ? new Date().toISOString() : null,
      duration_ms: status === 'completed' ? this.elapsedMs() : null,
      reason,
      app_instance_id: this.appInstanceId,
      device_id: this.settings.deviceId,
      vault_id: this.settings.vaultId,
      environment: this.environmentSnapshot(),
      settings: {
        ...this.settings,
        fileIds: undefined,
        uploadToken: undefined,
        uploadClientId: undefined,
        uploadRegisteredAtUtc: undefined,
        uploadRegistrationUrl: undefined,
        uploadTokenConfigured: Boolean(this.settings.uploadToken),
      },
      streams: {
        forensic: status === 'completed' && this.settings.compressForensicOnStop && !this.settings.keepPlainForensicAfterCompression
          ? `${this.streamPath('forensic')}.gz`
          : this.streamPath('forensic'),
        forensic_compressed_copy: status === 'completed' && this.settings.compressForensicOnStop
          ? `${this.streamPath('forensic')}.gz`
          : null,
        research: this.streamPath('research'),
        episodes: this.streamPath('episodes'),
        checkpoints: this.streamPath('checkpoints'),
        errors: this.streamPath('errors'),
      },
      file_dictionary: this.fileDictionary(),
      event_counts: this.counts,
    };
    await this.app.vault.adapter.write(this.sessionPath(), safeStringify(data, true));
  }

  async writeSummary(reason) {
    const duration = this.elapsedMs();
    const summary = {
      schema_version: SCHEMA_VERSION,
      participant_id: this.settings.participantId,
      session_id: this.sessionId,
      start_utc: this.sessionStartedUtc,
      end_utc: new Date().toISOString(),
      duration_ms: duration,
      reason,
      event_counts: this.counts,
      metrics: {
        ...this.metrics,
        unique_notes_opened: this.metrics.unique_notes_opened.size,
        active_ratio: duration > 0 ? this.metrics.active_ms / duration : null,
      },
      graph_start: this.graphStartStats,
      graph_end: this.graphEndStats,
      graph_change: this.graphStartStats && this.graphEndStats ? {
        nodes: this.graphEndStats.nodes - this.graphStartStats.nodes,
        resolved_pairs: this.graphEndStats.resolved_pairs - this.graphStartStats.resolved_pairs,
        resolved_occurrences: this.graphEndStats.resolved_occurrences - this.graphStartStats.resolved_occurrences,
        unresolved_pairs: this.graphEndStats.unresolved_pairs - this.graphStartStats.unresolved_pairs,
        orphans: this.graphEndStats.orphans - this.graphStartStats.orphans,
      } : null,
      file_dictionary: this.fileDictionary(),
    };
    await this.app.vault.adapter.write(this.summaryPath(), safeStringify(summary, true));
  }

  async compressForensicFile(sessionId = this.sessionId, { captureError = true } = {}) {
    try {
      const adapter = this.app.vault.adapter;
      if (!(adapter instanceof FileSystemAdapter)) {
        if (captureError && this.isLogging && sessionId === this.sessionId) {
          this.captureError('forensic_compression_skipped', new Error('FileSystemAdapter is unavailable.'));
        }
        return false;
      }
      const relative = this.streamPath('forensic', sessionId);
      const compressedRelative = `${relative}.gz`;
      if (await adapter.exists(compressedRelative)) return true;
      if (!(await adapter.exists(relative))) return false;
      const fullInput = path.join(adapter.getBasePath(), relative);
      const fullOutput = path.join(adapter.getBasePath(), compressedRelative);
      const temporary = `${fullOutput}.tmp`;
      await pipeline(fs.createReadStream(fullInput), zlib.createGzip({ level: 6 }), fs.createWriteStream(temporary));
      await fs.promises.rename(temporary, fullOutput);
      if (!this.settings.keepPlainForensicAfterCompression) await fs.promises.unlink(fullInput);
      return true;
    } catch (error) {
      if (captureError && this.isLogging && sessionId === this.sessionId) {
        this.captureError('forensic_compression_failed', error);
        await this.flush();
      } else {
        console.error(`[Markdown Learning Coach / Telemetry] Background forensic compression failed for ${sessionId}`, error);
      }
      return false;
    }
  }

  async writeReadme() {
    const readmePath = normalizePath(`${this.logRoot}/README-v2.txt`);
    if (await this.app.vault.adapter.exists(readmePath)) return;
    const text = [
      'School Research Recorder 6.3 local telemetry output',
      '',
      'session-<id>.json             Session metadata and file dictionary',
      'forensic-raw-<id>.jsonl(.gz)  Compact raw events for reconstruction',
      'research-events-<id>.jsonl    Live semantic PKM events',
      'research-episodes-<id>.jsonl  Aggregated note visits, edit bursts, scrolling, restructuring, idle',
      'checkpoints-<id>.jsonl        File baselines/recovery snapshots, graph and workspace checkpoints',
      'wal-<id>.json                Atomic recovery journal (transient)',
      'recorder-health.json         Latest known local recording health (best effort)',
      'summary-<id>.json             Final session metrics and graph change',
      'errors-<id>.jsonl             Logger errors and dropped records',
      'upload-status-<id>.json        Local upload state; never contains the API token',
      '',
      'All JSONL files contain one independent JSON object per line.',
      'Time field t is milliseconds since session start. q is global order; sq is order inside the stream.',
    ].join('\n');
    await this.app.vault.adapter.write(readmePath, text);
  }
}



return { TelemetrySubsystem, DEFAULT_SETTINGS };
})();

