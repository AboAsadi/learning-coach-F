'use strict';
// Automatic per-install enrollment, like Telemetry. No shared bearer in ZIP.
const fsp=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const crypto=require('node:crypto');
const SnapshotEnrollment=require('./snapshot-enrollment.cjs');
const SnapshotQueue=require('./snapshot-queue.cjs');
const ENDPOINT=SnapshotEnrollment.ENDPOINT;
const MIN_INTERVAL_MS=60*1000;
const MAX_LOCAL_BYTES=2*1024*1024*1024;
const MAX_UPLOADS_PER_TICK=6;
const LOCAL_RETENTION_MS=30*24*60*60*1000;
const ARCHIVE_EXT='.jsonl.gz';
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
function vaultRoot(app) {
  const adapter=app?.vault?.adapter;
  const base=typeof adapter?.getBasePath==='function' ?adapter.getBasePath():adapter?.basePath;
  if(typeof base!=='string'||!path.isAbsolute(base))
    throw new Error('team_backup_desktop_vault_path_required');
  return base;
}
function privateDirectory(appId, home=os.homedir()) {
  if(typeof appId!=='string'||!appId||appId.length>512)
    throw new Error('team_backup_stable_vault_identity_required');
  return path.join(home,'.learning-coach-team-snapshots',digest(appId).slice(0,24));
}
function vaultFingerprint(core, app) {
  const { files } = core.stableFileList(app.vault);
  const sha = crypto.createHash('sha256');
  // Empty-folder creation, deletion and rename must also create a new snapshot.
  // The native file list already excludes PDFs, images and other attachments.
  const folders = typeof core.stableFolders === 'function' ? core.stableFolders(app.vault) : [];
  for (const folder of folders) sha.update(JSON.stringify(['folder', folder]) + '\n');
  for (const file of files) {
    const stat = file.stat || {};
    if (!Number.isFinite(stat.mtime) || !Number.isFinite(stat.size))
      throw new Error('team_backup_missing_vault_file_timestamp');
    sha.update(JSON.stringify([file.path, stat.size, stat.mtime, stat.ctime ?? null]) + '\n');
  }
  return sha.digest('hex');
}
async function recoveryFingerprint(core, app) {
  const rows = await core.readCoreRecovery(app);
  const source = vaultRoot(app);
  const scoped = core.inspectRecoveryRows(rows, source, {
    allowRelative: await core.perVaultRecoveryDatabaseConfirmed(app),
  });
  // Do not silently omit malformed records from what claims to be a complete backup.
  if (scoped.stats.unsupported) throw new Error('team_backup_unsupported_recovery_records');
  if (scoped.stats.ambiguous_unscoped_relative_paths)
    throw new Error('team_backup_unscoped_relative_recovery_paths');
  const sha = crypto.createHash('sha256');
  for (const {row} of scoped.selected) {
    sha.update(JSON.stringify(row) + '\n');
  }
  return { fingerprint: sha.digest('hex'), count: scoped.selected.length };
}
async function directoryUsed(folder) {
  let total = 0;
  for (const entry of await fsp.readdir(folder, { withFileTypes: true })) {
    // Include incomplete/interrupted archives and private metadata in the cap.
    if (!entry.isFile()) continue;
    const stat = await fsp.lstat(path.join(folder, entry.name));
    if (!stat.isSymbolicLink()) total += stat.size;
  }
  return total;
}
async function safePrivateDir(directory) {
  await fsp.mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await fsp.lstat(directory);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('team_backup_directory_is_not_private');
  if (process.platform !== 'win32') {
    await fsp.chmod(directory, 0o700);
  }
}
class TeamSnapshotAutoSync {
  constructor({ app, pluginId, pluginVersion = '6.4.2-beta.5', core, uploader,
                enrollment=null, telemetryProvider=null,
                statusReporter=SnapshotEnrollment.postOperationalStatus,
                onStatus = () => {}, home = os.homedir(),
                intervalMs = MIN_INTERVAL_MS, queueFactory=SnapshotQueue.open, performanceManager=null } = {}) {
    if (!core || !uploader) throw new Error('team_backup_core_and_uploader_required');
    if (!Number.isInteger(intervalMs) || intervalMs < MIN_INTERVAL_MS)
      throw new Error('team_backup_interval_too_short');
    this.app=app;
    this.pluginId=pluginId;
    this.core=core;
    this.uploader=uploader;
    this.onStatus=onStatus;
    this.intervalMs=intervalMs;
    this.home=home;
    this.enrollment=enrollment;
    this.telemetryProvider=telemetryProvider;
    this.statusReporter=statusReporter;
    this.lastStatusReportAt=0;
    this.pluginVersion=pluginVersion;
    this.directory=null;
    this.timer=null;
    this.onlineHandler=null;
    this.running=false;
    this.busy=false;
    this.vaultLast=null;
    this.vaultInitialCapturePending=true;
    this.ackedNames=new Set();
    this.retryAfter=new Map();
    this.localQuotaPaused=false;
    this.lastVaultError=null;
    this.lastError=null;
    this.lastUploadedAt=null;
    this.state='inactive';
    this.queueFactory=queueFactory;
    this.performanceManager=performanceManager;
    this.queueStore=null;
    this.queueClient=null;
  }
  status(state, error = null) {
    this.state=state;
    this.lastError=error ? String(error?.message || error).slice(0,240) : null;
    this.onStatus({state, lastError:this.lastError, lastUploadedAt:this.lastUploadedAt,recoveryStorage:this.recoveryStorage||null});
  }
  async start() {
    if (this.running) return;
    const directory = privateDirectory(this.app?.appId,this.home);
    try { await safePrivateDir(directory); }
    catch (error) { this.status('local_storage_error',error); return; }
    this.directory=directory;
    if (!this.enrollment) this.enrollment=new SnapshotEnrollment.SnapshotEnrollment({
      appId:this.app.appId,directory,pluginVersion:this.pluginVersion,
      telemetryProvider:this.telemetryProvider,
    });
    this.running=true;
    this.status('starting');
    this.timer=setInterval(() => {void this.tick();},this.intervalMs);
    // Wake soon after Obsidian layout is ready. A failure retains local archives.
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      this.onlineHandler = () => { void this.tick(); };
      window.addEventListener('online',this.onlineHandler);
    }
    void this.tick({vaultNow:true});
  }
  stop() {
    this.running=false;
    if (this.timer) clearInterval(this.timer);
    this.timer=null;
    if (this.onlineHandler && typeof window !== 'undefined')
      window.removeEventListener('online',this.onlineHandler);
    this.onlineHandler=null;
    // Never remove local archives, receipts, or in-progress backups on shutdown.
    this.status('stopped');
  }
  async captureChanged({vaultNow=false}={}) {
    const used = await directoryUsed(this.directory);
    if (used > MAX_LOCAL_BYTES) {
      this.localQuotaPaused=true;
      return; // Sending existing archives must continue even if no new capture fits.
    }
    this.localQuotaPaused=false;
    // A full Vault archive is produced when the Vault opens (and on explicit
    // manual request), never on the one-minute Recovery timer.
    this.lastVaultError=null;
    if (vaultNow || this.vaultInitialCapturePending) {
      try {
        const currentVault=vaultFingerprint(this.core,this.app);
        if (currentVault !== this.vaultLast) {
          await this.core.captureLocal(this.app,'vault',{directory:this.directory});
          this.vaultLast=currentVault;
        }
        this.vaultInitialCapturePending=false;
      } catch (error) {
        // A failed current-Vault capture must not block Recovery deltas or
        // retrying already queued uploads. Retry the Vault on a later tick.
        this.vaultInitialCapturePending=true;
        this.lastVaultError=String(error?.message || error).slice(0,240);
      }
    }
    // File Recovery may not yet be ready after startup. Vault capture is independent.
    this.lastRecoveryError=null;
    try {
      // Scan the current Vault's native-document File Recovery only. Persist
      // deduplication identities locally and archive just newly seen records.
      // Never use the unscoped recovery-incremental forensic export for upload.
      const result=await this.core.captureLocal(this.app,'recovery',{
        directory:this.directory,incremental:true,storage:'auto',
      });
      this.recoveryStorage=result?.recovery_storage || null;
      if(result?.recovery_warning) this.lastRecoveryError=result.recovery_warning;
    } catch (error) {
      // Do not silently report a complete backup when the source is unavailable.
      this.lastRecoveryError=String(error?.message || error).slice(0,240);
    }
  }
  async uploadWithToken(filename,timeout=120000,attempts=2,initialCredentials=null) {
    const latestVault=path.basename(filename).startsWith('learning-coach-vault-');
    const scoped=path.basename(filename).startsWith('learning-coach-scoped-recovery-');
    const send=async(credentials,n)=>{
      const upload=receiptStore=>this.uploader.uploadArchive({
        endpoint:ENDPOINT,token:credentials.token,
        filename,appId:this.app.appId,directory:this.directory,attempts:n,timeout,
        latestVault,receiptStore,
      });
      // A migrated ledger will refuse to upload an uncommitted or corrupt
      // Recovery archive. Legacy JSON installations keep their old protocol.
      const receipt=await (scoped&&this.core.withRecoveryReceiptStore?
        this.core.withRecoveryReceiptStore(this.app.appId,this.directory,filename,credentials.client_id,upload):upload(null));
      return {...receipt,client_id:credentials.client_id};
    };
    let credentials=initialCredentials||await this.enrollment.credential();
    try {return await send(credentials,attempts);}
    catch(error) {
      if(!/http_401/.test(String(error?.message||error))) throw error;
      credentials=await this.enrollment.credential({force:true});
      return send(credentials,1);
    }
  }
  async uploadPending() {
    const archives=(await this.uploader.listArchives(this.directory))
      .filter(a=>SnapshotQueue.NAME.test(a.name)).sort((a,b)=>a.modified-b.modified);
    let credentials=null;
    if(this.queueStore){
      await this.queueStore.reconcile(archives);
      this.ackedNames.clear();
      credentials=await this.enrollment.credential();
      this.queueClient=credentials.client_id;
      for(const a of archives)if(this.queueStore.confirmed(a.name,this.queueClient,ENDPOINT))this.ackedNames.add(a.name);
    }
    let uploaded=0;
    const errors=[];
    // Never allow an older queued full Vault image to replace a newer one.
    const newestVault=archives.filter(a=>a.name.startsWith('learning-coach-vault-'))
      .sort((a,b)=>b.modified-a.modified || b.name.localeCompare(a.name))[0];
    // If cleanup of old Vaults was interrupted, re-confirm the newest before
    // deleting them, even when its cached receipt is still fresh.
    if(newestVault&&archives.some(a=>a.name.startsWith('learning-coach-vault-')&&a.name!==newestVault.name))this.ackedNames.delete(newestVault.name);
    const queue=[
      ...(newestVault ? [newestVault] : []),
      ...archives.filter(a=>!a.name.startsWith('learning-coach-vault-')),
    ];
    // Prioritize the one current Vault, then append-only Recovery deltas.
    for (const archive of queue) {
      if (!this.running || uploaded >= MAX_UPLOADS_PER_TICK) break;
      if (this.ackedNames.has(archive.name)) continue;
      const retryAt=this.queueStore?this.queueStore.get(archive.name)?.retry_at:this.retryAfter.get(archive.name);
      if (Date.now() < (retryAt || 0)) continue;
      // The uploader verifies the exact server receipt and persists it durably.
      try {
        const receipt=await this.uploadWithToken(archive.filename,120000,2,credentials);
        credentials=null; // refresh through enrollment on subsequent sends
        if(this.queueStore){
          if(receipt.client_id!==this.queueClient){this.ackedNames.clear();this.queueClient=receipt.client_id;credentials=null;}
          await this.queueStore.ack(archive.name,receipt,ENDPOINT);
        }
        this.ackedNames.add(archive.name);
        this.retryAfter.delete(archive.name);
        uploaded++;
        this.lastUploadedAt=new Date().toISOString();
        if (archive.name === newestVault?.name) {
          // Old full Vault archives are deleted ONLY after a verified receipt
          // for the current version. Recovery history is never coalesced.
          for (const old of archives) {
            if (!old.name.startsWith('learning-coach-vault-') ||
                old.name === archive.name) continue;
            // Persist retirement only after deletion; a crash is conservatively
            // visible as a missing row, never as an acknowledged new archive.
            await fsp.unlink(old.filename);
            this.queueStore?.removed(old.name);
            this.ackedNames.delete(old.name);
            this.retryAfter.delete(old.name);
          }
        }
      } catch (error) {
        const errorText=String(error?.message || error).slice(0,100);
        const permanent=/rejected_http_(401|403|413|422)|snapshot_hash_conflict/.test(errorText);
        const retryAt=Date.now()+(permanent?15*60*1000:2*60*1000);
        if(this.queueStore)this.queueStore.fail(archive.name,retryAt);
        else this.retryAfter.set(archive.name,retryAt);
        errors.push(archive.name.split('-')[2] + ': ' + errorText);
        if (errors.length >= MAX_UPLOADS_PER_TICK) break;
      }
    }
    if (errors.length) throw new Error('team_backup_upload_pending:' + errors.slice(0,3).join(';'));
    return uploaded;
  }
  async pruneConfirmedArchives(now = Date.now()) {
    // 30-day local history. Only prune a previously confirmed upload; do not
    // touch pending/failed archives even when disk is full.
    const archives=(await this.uploader.listArchives(this.directory)).filter(a=>SnapshotQueue.NAME.test(a.name));
    let removed=0;
    for (const archive of archives) {
      if (!this.ackedNames.has(archive.name)) continue;
      // The scoped incremental index requires its append-only source batches:
      // never prune these automatically or the dedupe ledger would fail closed.
      if (archive.name.startsWith('learning-coach-scoped-recovery-')) continue;
      const stat=await fsp.lstat(archive.filename);
      if (!stat.isFile() || stat.isSymbolicLink() ||
          now - stat.mtimeMs < LOCAL_RETENTION_MS) continue;
      // Revalidate the server immediately before pruning the last local copy.
      // The uploader's durable receipt can no longer be trusted if the server
      // has subsequently lost or evicted its stored archive.
      try {
        await this.uploadWithToken(archive.filename,30000,1);
      } catch (error) {
        // Keep the local copy for retry. Storage back-pressure is preferable
        // to deleting the only surviving historical backup.
        continue;
      }
      await fsp.unlink(archive.filename);
      this.queueStore?.removed(archive.name);
      this.ackedNames.delete(archive.name);
      removed++;
    }
    return removed;
  }
  async reportOperationalStatus() {
    if (!this.running || !this.directory || !this.enrollment) return;
    const now=Date.now();
    if (now-this.lastStatusReportAt < 5*60*1000) return;
    // Server only receives counts/state, never file names, paths, contents,
    // vault details, exceptions, or Telemetry credentials.
    const all=await this.uploader.listArchives(this.directory);
    const pending_count=this.queueStore?this.queueStore.pendingCount(this.queueClient,ENDPOINT):all.filter(a=>SnapshotQueue.NAME.test(a.name)&&!this.ackedNames.has(a.name)).length;
    const state=String(this.state||'retry_pending');
    if(!['starting','ok','partial_recovery_unavailable','retry_pending',
         'local_quota_paused','local_storage_error'].includes(state)) return;
    const creds=await this.enrollment.credential();
    await this.statusReporter({
      state,pending_count:Math.min(pending_count,100000),
      last_ack_utc:this.lastUploadedAt || null,
    },creds.token);
    this.lastStatusReportAt=now;
  }
  async tick({vaultNow=false}={}) {
    if (!this.running || this.busy) return;
    this.busy=true;
    try {
      this.queueStore=await this.queueFactory(this.directory,this.app.appId);
      const manager=this.performanceManager;
      const run=(label,fn)=>manager?manager.measure(label,fn):fn();
      // Recovery and initial/manual vault capture keep their original schedule.
      await run('snapshot_capture',()=>this.captureChanged({vaultNow}));
      let uploadError=null;
      try {
        if(manager&&!vaultNow)await manager.waitForBackground({cancelled:()=>!this.running});
        if(this.running)await run('snapshot_upload',()=>this.uploadPending());
      }
      catch (error) { uploadError=error; }
      if(this.running)await run('snapshot_cleanup',()=>this.pruneConfirmedArchives());
      const pending=this.queueStore?.pendingCount(this.queueClient,ENDPOINT)||0;
      if (uploadError || this.lastVaultError || pending)
        this.status('retry_pending',uploadError || new Error(this.lastVaultError?'vault_capture_pending:'+this.lastVaultError:'snapshot_queue_pending:'+pending));
      else if (this.localQuotaPaused) this.status('local_quota_paused',new Error('Private 2GiB archive cap reached; confirmed uploads continue, pending files retained.'));
      else this.status(this.lastRecoveryError ? 'partial_recovery_unavailable' : 'ok',
        this.lastRecoveryError ? new Error(this.lastRecoveryError) : null);
    } catch (error) {
      this.status('retry_pending',error);
    } finally {
      // Keep the queue connection and busy guard until status completes.
      try {await this.reportOperationalStatus();}
      catch (_) { /* Best-effort heartbeat; next tick retries. */ }
      finally {try{this.queueStore?.close();}finally{this.queueStore=null;this.busy=false;}}
    }
  }
}
module.exports = { ENDPOINT, MIN_INTERVAL_MS, MAX_LOCAL_BYTES, LOCAL_RETENTION_MS,
  privateDirectory, vaultFingerprint, recoveryFingerprint, TeamSnapshotAutoSync };
