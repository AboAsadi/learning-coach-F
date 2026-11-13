'use strict';
// Team installer only: opt-in is the installation of the pre-provisioned private build.
// No endpoint/token input is required in the Obsidian settings UI.
// Tokens are never committed to Git; the private release installer provisions a
// dedicated snapshot-only bearer secret in snapshot-runtime.json.
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const ENDPOINT = 'https://telemetry.biotron.ir/v1/snapshots';
const CONFIG_NAME = 'snapshot-runtime.json';
const CONFIG_SCHEMA = 'learning-coach-team-autosync-v1';
const MIN_INTERVAL_MS = 60 * 1000;
const MAX_LOCAL_BYTES = 2 * 1024 * 1024 * 1024;
const MAX_UPLOADS_PER_TICK = 6;
const LOCAL_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const ARCHIVE_EXT = '.jsonl.gz';

function digest(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}
function vaultRoot(app) {
  const adapter = app?.vault?.adapter;
  const base = typeof adapter?.getBasePath === 'function' ? adapter.getBasePath() : adapter?.basePath;
  if (typeof base !== 'string' || !path.isAbsolute(base))
    throw new Error('team_backup_desktop_vault_path_required');
  return base;
}
function privateDirectory(appId, home = os.homedir()) {
  if (typeof appId !== 'string' || !appId || appId.length > 512)
    throw new Error('team_backup_stable_vault_identity_required');
  return path.join(home, '.learning-coach-team-snapshots', digest(appId).slice(0, 24));
}
function installedConfigPath(app, pluginId) {
  if (pluginId !== 'markdown-learning-coach-v5') throw new Error('unexpected_plugin_id');
  const configDir = app?.vault?.configDir || '.obsidian';
  if (typeof configDir !== 'string' || !/^[\w.-]+$/.test(configDir) || configDir === '..')
    throw new Error('unexpected_obsidian_config_directory');
  return path.join(vaultRoot(app), configDir, 'plugins', pluginId, CONFIG_NAME);
}
async function readTeamConfig(app, pluginId) {
  const file = installedConfigPath(app, pluginId);
  const stat = await fsp.lstat(file).catch(e => {
    if (e?.code === 'ENOENT') return null;
    throw e;
  });
  if (!stat) return null;
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 8192)
    throw new Error('team_backup_configuration_file_invalid');
  const config = JSON.parse(await fsp.readFile(file, 'utf8'));
  if (!config || config.schema !== CONFIG_SCHEMA || config.enabled !== true ||
      typeof config.token !== 'string' || config.token.length < 32 ||
      config.token.length > 4096 || /[\r\n]/.test(config.token))
    throw new Error('team_backup_configuration_invalid');
  return { endpoint: ENDPOINT, token: config.token };
}
function vaultFingerprint(core, app) {
  const { files } = core.stableFileList(app.vault);
  const sha = crypto.createHash('sha256');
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
    if (!entry.isFile() || !entry.name.endsWith(ARCHIVE_EXT)) continue;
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
  constructor({ app, pluginId, core, uploader, onStatus = () => {}, home = os.homedir(),
                intervalMs = MIN_INTERVAL_MS } = {}) {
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
    this.config=null;
    this.directory=null;
    this.timer=null;
    this.onlineHandler=null;
    this.running=false;
    this.busy=false;
    this.vaultLast=null;
    this.recoveryLast=null;
    this.ackedNames=new Set();
    this.retryAfter=new Map();
    this.localQuotaPaused=false;
    this.lastError=null;
    this.lastUploadedAt=null;
    this.state='inactive';
  }
  status(state, error = null) {
    this.state=state;
    this.lastError=error ? String(error?.message || error).slice(0,240) : null;
    this.onStatus({state, lastError:this.lastError, lastUploadedAt:this.lastUploadedAt});
  }
  async start() {
    if (this.running) return;
    let config;
    try { config = await readTeamConfig(this.app,this.pluginId); }
    catch (error) { this.status('configuration_error',error); return; }
    if (!config) { this.status('unprovisioned'); return; }
    const directory = privateDirectory(this.app?.appId,this.home);
    try { await safePrivateDir(directory); }
    catch (error) { this.status('local_storage_error',error); return; }
    this.config=config;
    this.directory=directory;
    this.running=true;
    this.status('starting');
    this.timer=setInterval(() => {void this.tick();},this.intervalMs);
    // Wake soon after Obsidian layout is ready. A failure retains local archives.
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      this.onlineHandler = () => { void this.tick(); };
      window.addEventListener('online',this.onlineHandler);
    }
    void this.tick();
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
  async captureChanged() {
    const used = await directoryUsed(this.directory);
    if (used > MAX_LOCAL_BYTES) {
      this.localQuotaPaused=true;
      return; // Sending existing archives must continue even if no new capture fits.
    }
    this.localQuotaPaused=false;
    const currentVault=vaultFingerprint(this.core,this.app);
    if (currentVault !== this.vaultLast) {
      await this.core.captureLocal(this.app,'vault',{directory:this.directory});
      this.vaultLast=currentVault;
    }
    // File Recovery may not yet be ready after startup. Vault capture is independent.
    this.lastRecoveryError=null;
    try {
      const currentRecovery = await recoveryFingerprint(this.core,this.app);
      if (currentRecovery.count && currentRecovery.fingerprint !== this.recoveryLast) {
        await this.core.captureLocal(this.app,'recovery',{directory:this.directory});
        this.recoveryLast=currentRecovery.fingerprint;
      }
    } catch (error) {
      // Do not silently report a complete backup when the source is unavailable.
      this.lastRecoveryError=String(error?.message || error).slice(0,240);
    }
  }
  async uploadPending() {
    const archives=(await this.uploader.listArchives(this.directory))
      .sort((a,b)=>a.modified-b.modified);
    let uploaded=0;
    const errors=[];
    for (const archive of archives) {
      if (!this.running || uploaded >= MAX_UPLOADS_PER_TICK) break;
      if (this.ackedNames.has(archive.name)) continue;
      if (Date.now() < (this.retryAfter.get(archive.name) || 0)) continue;
      // The uploader verifies the exact server receipt and persists it durably.
      try {
        await this.uploader.uploadArchive({
          endpoint:this.config.endpoint,token:this.config.token,
          filename:archive.filename,appId:this.app.appId,directory:this.directory,
          attempts:2,timeout:120000,
        });
        this.ackedNames.add(archive.name);
        this.retryAfter.delete(archive.name);
        uploaded++;
        this.lastUploadedAt=new Date().toISOString();
      } catch (error) {
        const errorText=String(error?.message || error).slice(0,100);
        const permanent=/rejected_http_(401|403|413|422)|snapshot_hash_conflict/.test(errorText);
        this.retryAfter.set(archive.name,Date.now()+(permanent?15*60*1000:2*60*1000));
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
    const archives=await this.uploader.listArchives(this.directory);
    let removed=0;
    for (const archive of archives) {
      if (!this.ackedNames.has(archive.name)) continue;
      const stat=await fsp.lstat(archive.filename);
      if (!stat.isFile() || stat.isSymbolicLink() ||
          now - stat.mtimeMs < LOCAL_RETENTION_MS) continue;
      // Revalidate the server immediately before pruning the last local copy.
      // The uploader's durable receipt can no longer be trusted if the server
      // has subsequently lost or evicted its stored archive.
      try {
        await this.uploader.uploadArchive({
          endpoint:this.config.endpoint,token:this.config.token,
          filename:archive.filename,appId:this.app.appId,
          directory:this.directory,attempts:1,timeout:30000,
        });
      } catch (error) {
        // Keep the local copy for retry. Storage back-pressure is preferable
        // to deleting the only surviving historical backup.
        continue;
      }
      await fsp.unlink(archive.filename);
      this.ackedNames.delete(archive.name);
      removed++;
    }
    return removed;
  }
  async tick() {
    if (!this.running || this.busy) return;
    this.busy=true;
    try {
      await this.captureChanged();
      let uploadError=null;
      try { await this.uploadPending(); }
      catch (error) { uploadError=error; }
      await this.pruneConfirmedArchives();
      if (uploadError) this.status('retry_pending',uploadError);
      else if (this.localQuotaPaused) this.status('local_quota_paused',new Error('Private 2GiB archive cap reached; confirmed uploads continue, pending files retained.'));
      else this.status(this.lastRecoveryError ? 'partial_recovery_unavailable' : 'ok');
    } catch (error) {
      this.status('retry_pending',error);
    } finally {
      this.busy=false;
    }
  }
}
module.exports = { ENDPOINT, CONFIG_NAME, CONFIG_SCHEMA, MIN_INTERVAL_MS,
  MAX_LOCAL_BYTES, LOCAL_RETENTION_MS, privateDirectory, installedConfigPath, readTeamConfig,
  vaultFingerprint, recoveryFingerprint, TeamSnapshotAutoSync };
