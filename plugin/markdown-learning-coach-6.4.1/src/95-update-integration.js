// ---- 95-update-integration.js ----
// ============================================================================
// Signed-updater / Telemetry 6.4 integration.
// This layer keeps local capture durable while guaranteeing no active transport
// operation is interrupted by replacing the plugin runtime files.
// ============================================================================
const U_Telemetry = IntegratedTelemetry.TelemetrySubsystem;

U_Telemetry.prototype.waitForUpdateTransportIdle = async function ({ timeoutMs = 30000 } = {}) {
  const deadline = Date.now() + Math.max(1000, Number(timeoutMs) || 30000);
  while (Date.now() < deadline) {
    const active = Boolean(
      this.flushPromise || this.uploadPromise || this.pendingRetryInFlight ||
      this.enrollmentPromise || this.v4WorkerInFlight || this.v4SealInFlight ||
      this.v4CodecWorkerPending?.size || this.backgroundTransferTasks?.size ||
      this.activeUploadRequests?.size || this.clientStatusReportPromise
    );
    if (!active) return true;
    await new Promise(resolve => window.setTimeout(resolve, 50));
  }
  return false;
};

U_Telemetry.prototype.getUpdateSafetySnapshot = async function ({
  flushLocalQueue = true,
  allowPendingUploads = true,
} = {}) {
  const blockers = [];
  if (this.isLogging) blockers.push('session_active');
  if (this.isStopping) blockers.push('session_stopping');
  if (this.storageSuspended) blockers.push('local_storage_suspended');

  if (!this.isLogging && !this.isStopping && flushLocalQueue) {
    if (this.flushTimer) {
      window.clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    try {
      if (this.queue?.length || this.droppedRecords > 0) await this.flush();
      if (this.flushPromise) await this.flushPromise;
    } catch (_error) {
      blockers.push('local_flush_failed');
    }
  }

  if (this.queue?.length || this.droppedRecords > 0 || this.flushPromise || this.flushTimer) {
    blockers.push('local_queue_not_drained');
  }
  if (
    this.uploadPromise || this.pendingRetryInFlight || this.enrollmentPromise ||
    this.v4WorkerInFlight || this.v4SealInFlight || this.v4CodecWorkerPending?.size ||
    this.activeUploadRequests?.size || this.clientStatusReportPromise
  ) blockers.push('upload_operation_active');
  if (this.backgroundTransferTasks?.size) blockers.push('background_transfer_active');

  const live = this.liveUploadState;
  if (live && (live.pending?.length || live.pendingBytes > 0 || live.pendingTasks > 0 || live.failed)) {
    blockers.push('live_chunk_transfer_pending');
  }

  if (!allowPendingUploads && this.host.hasTelemetryConsent?.() && this.settings.uploadEnabled) {
    try {
      const adapter = this.app.vault.adapter;
      if (await adapter.exists(this.logRoot)) {
        const listing = await adapter.list(this.logRoot);
        const statusFiles = (listing.files ?? []).filter(filePath =>
          String(filePath).split('/').pop().startsWith('upload-status-') &&
          String(filePath).endsWith('.json')
        );
        for (const statusPath of statusFiles) {
          try {
            const status = JSON.parse(await adapter.read(statusPath));
            if (status.status !== 'uploaded') {
              blockers.push('pending_session_upload');
              break;
            }
          } catch (_error) {
            blockers.push('upload_status_unreadable');
            break;
          }
        }
      }
    } catch (_error) {
      blockers.push('upload_status_scan_failed');
    }
  }

  return {
    safe: blockers.length === 0,
    blockers: [...new Set(blockers)],
    queue_length: this.queue?.length ?? 0,
    flush_in_flight: Boolean(this.flushPromise),
    upload_in_flight: Boolean(
      this.uploadPromise || this.pendingRetryInFlight || this.v4WorkerInFlight ||
      this.v4SealInFlight || this.activeUploadRequests?.size || this.backgroundTransferTasks?.size
    ),
    active_session: Boolean(this.isLogging || this.isStopping),
    storage_suspended: Boolean(this.storageSuspended),
  };
};

// Prevent new background work once a pause is requested. Existing work is allowed
// to finish before the codec worker and HTTP agents are shut down.
const U_originalStartRetryWorker = U_Telemetry.prototype.startPendingRetryWorker;
U_Telemetry.prototype.startPendingRetryWorker = function (...args) {
  if (this.updatePauseActive) return;
  return U_originalStartRetryWorker.apply(this, args);
};

const U_originalRunRetryCycle = U_Telemetry.prototype.runPendingRetryCycle;
U_Telemetry.prototype.runPendingRetryCycle = async function (...args) {
  if (this.updatePauseActive) return;
  return await U_originalRunRetryCycle.apply(this, args);
};

if (typeof U_Telemetry.prototype.v4KickTransportWorker === 'function') {
  const U_originalKickTransportWorker = U_Telemetry.prototype.v4KickTransportWorker;
  U_Telemetry.prototype.v4KickTransportWorker = function (...args) {
    if (this.updatePauseActive) return;
    return U_originalKickTransportWorker.apply(this, args);
  };
}

const U_originalScheduleTransfer = U_Telemetry.prototype.scheduleBackgroundSessionTransfer;
U_Telemetry.prototype.scheduleBackgroundSessionTransfer = function (...args) {
  if (this.updatePauseActive) return Promise.resolve(false);
  return U_originalScheduleTransfer.apply(this, args);
};

U_Telemetry.prototype.pauseForUpdate = async function () {
  if (this.updatePauseActive && this.updatePauseState) return this.updatePauseState;

  const owner = this.host?.owner || this.host;
  const courseState = owner?.data?.courses?.[owner?.activeCourseId] ||
    owner?.data?.tutorial || owner?.controller?.state || null;
  const state = {
    wasLogging: Boolean(this.isLogging),
    tutorialWasActive: Boolean(courseState?.active && courseState?.stage !== 'FINISHED'),
    retryWorkerWasRunning: Boolean(
      this.pendingRetryTimer || this.pendingRetryInterval || this.pendingRetryOnlineHandler ||
      this.v4WorkerInFlight || this.pendingRetryInFlight
    ),
    paused_at_utc: new Date().toISOString(),
  };

  this.updatePauseActive = true;
  this.updatePauseState = state;
  this.stopClientStatusHeartbeat?.();

  try {
    // Persist intent before sealing the current session. If installation is
    // interrupted, the next plugin load knows which services should resume.
    const updaterState = this.host?.data?.updater && typeof this.host.data.updater === 'object'
      ? this.host.data.updater : { schema: 1 };
    this.host.data.updater = {
      ...updaterState,
      resume_telemetry_after_update: state.wasLogging,
      resume_tutorial_after_update: state.tutorialWasActive,
    };
    await this.host.saveQueued(this.host.data);

    if (!(await this.waitForUpdateTransportIdle({ timeoutMs: 30000 }))) {
      throw new Error('telemetry_transport_busy');
    }

    if (state.wasLogging) await this.stopLogging('plugin_update');
    if (!(await this.waitForUpdateTransportIdle({ timeoutMs: 30000 }))) {
      throw new Error('telemetry_session_seal_timeout');
    }

    // Flush and validate while the codec worker is still available. Only after
    // every local queue and active request is drained do we stop the worker/agents.
    const snapshot = await this.getUpdateSafetySnapshot({
      flushLocalQueue: true,
      allowPendingUploads: true,
    });
    if (!snapshot.safe) {
      throw new Error(`telemetry_not_safe_${snapshot.blockers.join('_') || 'unknown'}`);
    }
    // Pending uploads are safe to retain because updater replacement never touches
    // logs/, spool state, WAL files, or upload receipts.
    this.stopPendingRetryWorker();
    return state;
  } catch (error) {
    await this.resumeAfterUpdate(state, 'update_pause_failed');
    throw error;
  }
};

U_Telemetry.prototype.resumeAfterUpdate = async function (state, reason = 'update_resume') {
  if (this.unloaded) return { resumed: false, reason: 'plugin_unloaded' };
  this.updatePauseActive = false;

  const consented = Boolean(this.host.hasTelemetryConsent?.());
  let loggingResumed = !state?.wasLogging || Boolean(this.isLogging);
  if (state?.wasLogging && consented && !this.isLogging && !this.isStopping && !this.storageSuspended) {
    try {
      await this.startLogging(reason);
      loggingResumed = Boolean(this.isLogging);
    } catch (error) {
      console.error('[Learning Coach / Telemetry] Could not resume local recording after update.', error);
      loggingResumed = false;
    }
  } else if (!consented || !state?.wasLogging) {
    loggingResumed = true;
  }

  if (consented && this.settings.uploadEnabled) {
    this.startPendingRetryWorker();
    void this.ensureUploadCredential().then(async () => {
      this.startClientStatusHeartbeat?.();
      await this.reportPluginStatus?.({ force: true });
    }).catch(error => {
      console.debug('[Learning Coach / Telemetry] Post-update enrollment/report deferred.', error?.message || error);
    });
  }

  const owner = this.host?.owner || this.host;
  const tutorialState = owner?.data?.courses?.[owner?.activeCourseId] ||
    owner?.data?.tutorial || owner?.controller?.state || null;
  const tutorialStillActive = Boolean(tutorialState?.active && tutorialState?.stage !== 'FINISHED');
  const tutorialResumed = Boolean(owner?.controller && !owner.controller.isDestroyed);
  const updaterState = this.host?.data?.updater && typeof this.host.data.updater === 'object'
    ? this.host.data.updater : { schema: 1 };
  const clearTelemetryMarker = !state?.wasLogging || loggingResumed || !consented;
  const clearTutorialMarker = !state?.tutorialWasActive || tutorialResumed || !tutorialStillActive;
  if ((clearTelemetryMarker && updaterState.resume_telemetry_after_update) ||
      (clearTutorialMarker && updaterState.resume_tutorial_after_update)) {
    this.host.data.updater = {
      ...updaterState,
      ...(clearTelemetryMarker ? { resume_telemetry_after_update: false } : {}),
      ...(clearTutorialMarker ? { resume_tutorial_after_update: false } : {}),
    };
    await this.host.saveQueued(this.host.data).catch(error => {
      console.error('[Learning Coach / Telemetry] Could not clear update-resume marker.', error);
    });
  }

  this.updatePauseState = null;
  return {
    resumed: loggingResumed,
    retry_worker_started: Boolean(consented && this.settings.uploadEnabled),
  };
};

// Supplementary server heartbeat. It is deliberately best-effort and never blocks
// local capture, learning, or update installation.
U_Telemetry.prototype.startClientStatusHeartbeat = function () {
  if (this.unloaded || this.updatePauseActive || !this.host.hasTelemetryConsent?.()) return;
  if (this.clientStatusTimer) window.clearInterval(this.clientStatusTimer);
  this.clientStatusTimer = window.setInterval(() => {
    void this.reportPluginStatus().catch(error =>
      console.debug('[Learning Coach / Telemetry] Status heartbeat deferred.', error?.message || error)
    );
  }, 6 * 60 * 60 * 1000);
};

U_Telemetry.prototype.stopClientStatusHeartbeat = function () {
  if (this.clientStatusTimer) window.clearInterval(this.clientStatusTimer);
  this.clientStatusTimer = null;
};

U_Telemetry.prototype.reportPluginStatus = async function ({ force = false } = {}) {
  if (
    this.unloaded || this.updatePauseActive || !this.host.hasTelemetryConsent?.() ||
    this.settings.uploadEnabled === false
  ) return false;
  const token = String(this.settings.uploadToken ?? '').trim();
  if (!token) return false;

  const updater = this.host.data?.updater && typeof this.host.data.updater === 'object'
    ? this.host.data.updater : {};
  const allowed = new Set([
    'unknown', 'checking', 'up_to_date', 'outside_rollout', 'available',
    'downloading', 'deferred', 'reloading', 'installed_pending_restart',
    'installed', 'rolled_back', 'rollback_failed',
  ]);
  const rawStatus = String(updater.update_status || 'unknown');
  const rawError = String(updater.last_error_code || '');
  const payload = {
    participant_id: String(this.settings.participantId || ''),
    plugin_id: String(this.manifest.id || ''),
    plugin_version: String(this.manifest.version || ''),
    channel: ['stable', 'pilot'].includes(updater.channel) ? updater.channel : 'stable',
    update_status: allowed.has(rawStatus) ? rawStatus : 'unknown',
    pending_version: updater.pending_version ? String(updater.pending_version).slice(0, 32) : null,
    last_check_utc: updater.last_check_utc ? String(updater.last_check_utc).slice(0, 64) : null,
    last_error_code: /^[A-Za-z0-9._-]{1,80}$/.test(rawError) ? rawError : null,
    app_version: String(this.app?.version || '').slice(0, 32) || null,
    updater_schema: Number(updater.schema) || 1,
  };
  const signature = JSON.stringify([
    payload.participant_id, payload.plugin_id, payload.plugin_version, payload.channel,
    payload.update_status, payload.pending_version, payload.last_check_utc,
    payload.last_error_code, payload.app_version,
  ]);
  const now = Date.now();
  if (!force && signature === this.lastClientStatusSignature &&
      now - (this.lastClientStatusAt || 0) < 6 * 60 * 60 * 1000) return false;

  if (this.clientStatusReportPromise) {
    this.clientStatusReportQueued = true;
    return await this.clientStatusReportPromise;
  }

  this.clientStatusReportPromise = (async () => {
    try {
      const url = this.normalizeRegistrationUrl();
      url.pathname = '/client/heartbeat';
      url.search = '';
      url.hash = '';
      await this.postJson(url, payload, { Authorization: `Bearer ${token}` });
      this.lastClientStatusSignature = signature;
      this.lastClientStatusAt = Date.now();
      return true;
    } catch (error) {
      console.debug('[Learning Coach / Telemetry] Plugin status report deferred.', error?.message || error);
      return false;
    }
  })();

  try {
    return await this.clientStatusReportPromise;
  } finally {
    this.clientStatusReportPromise = null;
    if (this.clientStatusReportQueued && !this.unloaded && !this.updatePauseActive) {
      this.clientStatusReportQueued = false;
      void this.reportPluginStatus({ force: true });
    }
  }
};

const U_originalTelemetryOnload = U_Telemetry.prototype.onload;
U_Telemetry.prototype.onload = async function (...args) {
  await U_originalTelemetryOnload.apply(this, args);
  this.updatePauseActive = false;
  this.updatePauseState = null;
  this.clientStatusTimer = null;
  this.clientStatusReportPromise = null;
  this.clientStatusReportQueued = false;
  this.lastClientStatusSignature = null;
  this.lastClientStatusAt = 0;
};

const U_originalTelemetryOnunload = U_Telemetry.prototype.onunload;
U_Telemetry.prototype.onunload = function (...args) {
  this.stopClientStatusHeartbeat?.();
  return U_originalTelemetryOnunload.apply(this, args);
};

