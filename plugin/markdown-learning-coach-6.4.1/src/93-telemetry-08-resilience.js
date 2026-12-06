// ---- 93-telemetry-08-resilience.js ----
// Local resilience layer for v4. No network request is ever awaited by an editor callback.
// No content-capture settings are changed here.
const R_fs = require('node:fs');
const R_path = require('node:path');
const R_crypto = require('node:crypto');
const R_Telemetry = IntegratedTelemetry.TelemetrySubsystem;
const R_legacyStart = R_Telemetry.prototype.startLogging;
const R_legacyOnload = R_Telemetry.prototype.onload;
const R_legacyRecover = R_Telemetry.prototype.v4RecoverInterruptedSession;
const R_legacyAllPending = R_Telemetry.prototype.v4ProcessAllPending;

R_Telemetry.prototype.onload = async function () {
  await R_legacyOnload.call(this);
  this.queueBytes = 0;
  this.flushFailureCount = 0;
  this.lastKnownLocalBytes = 0;
  this.lastBudgetScanAt = 0;
  this.storageSuspended = false;
  this.rStagingGap = false;
  this.qualityDrops = Object.create(null);
};

R_Telemetry.prototype.rFull = function (relative) { return this.v4FullPath(relative); };
R_Telemetry.prototype.rJournal = function (id = this.sessionId) {
  return this.rFull(`${this.logRoot}/wal-${id}.json`);
};
R_Telemetry.prototype.rAtomicJson = async function (filename, value) {
  await R_fs.promises.mkdir(R_path.dirname(filename), { recursive: true });
  await OperationalSqlite.atomicWrite(filename,JSON.stringify(value));
};

// Reconcile a torn last line after hard power loss, then return the latest committed
// stream sequence. Read from the end instead of loading multi-day logs into memory.
R_Telemetry.prototype.rLastSequence = async function (filename) {
  let handle;
  try { handle = await R_fs.promises.open(filename, 'r+'); }
  catch (error) { if (error?.code === 'ENOENT') return 0; throw error; }
  try {
    let size = (await handle.stat()).size;
    if (!size) return 0;
    // A normal line can be large (e.g. paste); progressively read at most 32 MiB.
    let span = Math.min(size, 65536);
    while (true) {
      const data = Buffer.alloc(span);
      await handle.read(data, 0, span, size - span);
      const text = data.toString('utf8');
      const lastNewline = text.lastIndexOf('\n');
      if (lastNewline === -1 || (lastNewline === text.length - 1 && text.lastIndexOf('\n', lastNewline - 1) === -1 && span < size)) {
        if (span < Math.min(size, 32 * 1024 * 1024)) { span = Math.min(size, span * 2); continue; }
        if (span !== size) throw new Error('Record exceeds maximum recoverable tail size');
      }
      const priorNewline = text.lastIndexOf('\n', lastNewline - 1);
      const finalLine = text.slice(priorNewline + 1, lastNewline === text.length - 1 ? lastNewline : text.length);
      let q = 0;
      if (lastNewline === text.length - 1) {
        try { q = Number(JSON.parse(finalLine).sq); }
        catch (error) { throw new Error(`Corrupt completed JSONL record in ${filename}: ${error.message}`); }
      } else {
        // The last write was torn. Reclaim only the incomplete tail; the WAL
        // contains its original records and can replay them.
        const valid = text.slice(priorNewline + 1, lastNewline);
        const newlineByte = data.lastIndexOf(10);
        const trimTo = size - span + newlineByte + 1;
        await handle.truncate(trimTo);
        await handle.sync();
        if (valid) q = Number(JSON.parse(valid).sq);
        this.tornTailCount = (this.tornTailCount || 0) + 1;
      }
      if (!Number.isSafeInteger(q) || q < 0) throw new Error('Invalid stream sequence');
      return q;
    }
  } finally { await handle.close(); }
};

R_Telemetry.prototype.rAppendOnce = async function (stream, records, sessionId) {
  const filename = this.rFull(this.streamPath(stream, sessionId));
  const last = await this.rLastSequence(filename);
  const pending = records.filter(record => Number(record.sq) > last);
  if (!pending.length) return '';
  // A gap inside this stream means the session is not fully recoverable; do not
  // silently claim continuity. Different streams intentionally interleave q's.
  // Intentional adaptive sampling can leave sequence gaps; quality records describe them.
  // Never confuse gaps with duplicate committed records.
  const content = pending.map(r => JSON.stringify(r)).join('\n') + '\n';
  await R_fs.promises.mkdir(R_path.dirname(filename), { recursive: true });
  const h=await R_fs.promises.open(filename,'a',0o600);
  try {await h.writeFile(content,'utf8');await h.sync();}finally{await h.close();}
  await OperationalSqlite.syncDir(R_path.dirname(filename));
  return content;
};

R_Telemetry.prototype.rJournalIndexArgs = function(sessionId){
  return [this.v4FullPath(this.v4StatePath(sessionId)),this.v4DefaultState(sessionId),this.app.appId];
};
R_Telemetry.prototype.rReplayJournal = async function (sessionId) {
  const filename = this.rJournal(sessionId);
  let journal;
  try { journal = JSON.parse(await R_fs.promises.readFile(filename, 'utf8')); }
  catch (error) {
    if(error?.code==='ENOENT') {await TelemetryStateStore.assertNoPending(...this.rJournalIndexArgs(sessionId));return false;}
    throw error;
  }
  if (journal.session_id !== sessionId || !journal.groups || journal.version !== 1) throw new Error('Invalid WAL identity/schema');
  await TelemetryStateStore.beginJournal(...this.rJournalIndexArgs(sessionId),journal);
  for (const [stream, records] of Object.entries(journal.groups)) {
    if (!['forensic','research','episodes','checkpoints','errors'].includes(stream) || !Array.isArray(records)) throw new Error('Invalid WAL stream');
    await this.rAppendOnce(stream, records, sessionId);
  }
  await TelemetryStateStore.finishJournal(...this.rJournalIndexArgs(sessionId),journal);
  await R_fs.promises.unlink(filename);
  await OperationalSqlite.syncDir(R_path.dirname(filename));
  // v4 canonical forensic recovery makes up any crash window between local append
  // and spool append. The journal is never treated as network acknowledgement.
  return true;
};

// An unclean shutdown can tear a canonical tail even after its WAL was removed.
// Repair only manifests still marked running, once per application launch, before
// v4 tries to read the complete JSONL streams of interrupted sessions.
R_Telemetry.prototype.rRepairInterruptedTails = async function (names) {
  const root = this.rFull(this.logRoot);
  for (const name of names.filter(n => /^session-[A-Za-z0-9._-]+\.json$/.test(n))) {
    let manifest;
    try { manifest = JSON.parse(await R_fs.promises.readFile(R_path.join(root,name),'utf8')); }
    catch (error) { console.error('[School Recorder] Cannot inspect interrupted manifest.',name,error); continue; }
    const id = manifest?.session_id;
    if (!id || manifest.status !== 'running' || (this.isLogging && id === this.sessionId)) continue;
    for (const stream of ['forensic','research','episodes','checkpoints','errors']) {
      await this.rLastSequence(this.rFull(this.streamPath(stream,id)));
    }
  }
};

R_Telemetry.prototype.rReplayAllJournals = async function () {
  if (this.rReplayPromise) return this.rReplayPromise;
  this.rReplayPromise = (async () => {
    const dir = this.rFull(this.logRoot);
    let names;
    try { names = await R_fs.promises.readdir(dir); }
    catch (error) { if (error?.code === 'ENOENT') return; throw error; }
    if (!this.rTailsRecovered) {
      await this.rRepairInterruptedTails(names);
      this.rTailsRecovered = true;
    }
    const journals=names.filter(n => /^wal-[A-Za-z0-9._-]+\.json$/.test(n));
    for(const id of await this.v4ListSessionIds()){
      if(this.isLogging&&id===this.sessionId)continue;
      if(!journals.includes('wal-'+id+'.json'))await TelemetryStateStore.assertNoPending(...this.rJournalIndexArgs(id));
    }
    for (const name of journals) {
      const id = name.slice(4, -5);
      if (this.isLogging && id === this.sessionId) continue; // active flush owns its journal
      await this.rReplayJournal(id);
    }
  })();
  try { return await this.rReplayPromise; }
  finally { this.rReplayPromise = null; }
};

R_Telemetry.prototype.startLogging = async function (...args) {
  // Replay before a new session starts; never overwrite a previous uncommitted batch.
  try { await this.rReplayAllJournals(); }
  catch (error) {
    console.error('[School Recorder] WAL recovery failed; capture paused to protect previous data.', error);
    this.rSuspend('wal_recovery_failed', error);
    return;
  }
  this.queueBytes = 0;
  this.storageSuspended = false;
  this.rStagingGap = false;
  this.flushFailureCount = 0;
  return R_legacyStart.apply(this, args);
};
R_Telemetry.prototype.v4RecoverInterruptedSession = async function (sessionId, state) {
  if (!(this.isLogging && this.sessionId === sessionId)) await this.rReplayJournal(sessionId);
  return R_legacyRecover.call(this, sessionId, state);
};
R_Telemetry.prototype.v4ProcessAllPending = async function (...args) {
  await this.rReplayAllJournals();
  return R_legacyAllPending.apply(this, args);
};

R_Telemetry.prototype.rReportHealth = async function (kind, error) {
  const filename = this.rFull(`${this.logRoot}/recorder-health.json`);
  const report = { session_id: this.sessionId, at_utc: new Date().toISOString(), status: kind,
    error_code: error?.code || error?.name || 'unknown', queue_bytes: this.queueBytes || 0,
    pending_records: this.queue?.length || 0, dropped_records: this.droppedRecords || 0,
    torn_tail_count: this.tornTailCount || 0, dropped_by_event: this.qualityDrops || {} };
  try { await this.rAtomicJson(filename, report); }
  catch (writeError) { console.error('[School Recorder] Health report could not be persisted.', writeError); }
};
R_Telemetry.prototype.rSuspend = function (reason, error) {
  if (this.storageSuspended) return;
  this.storageSuspended = true;
  if (this.flushTimer) window.clearTimeout(this.flushTimer);
  this.flushTimer = null;
  this.isLogging = false; // next boot marks previous manifest as interrupted.
  this.stopTimers();
  console.error('[School Recorder] Capture paused; lessons and Obsidian remain unaffected.', reason, error);
  void this.rReportHealth(reason, error);
};
R_Telemetry.prototype.rOptional = function (stream, record) {
  return stream === 'forensic' && (
    ['pointer_move','pointermove','mouse_move','mousemove','wheel','scroll','scroll_event','editor_ui_update','layout_changed','workspace_resized'].includes(record.e) ||
    (record.c === 'pointer' && /move/.test(record.e))
  );
};
R_Telemetry.prototype.rNoteDrop = function (stream, record) {
  this.droppedRecords++;
  this.qualityDrops[record.e] = (this.qualityDrops[record.e] || 0) + 1;
  // Counters are incremented before enqueue by the base recorder. Drop accounting
  // must reflect the actual committed stream or v4 server validation rejects it.
  const group = this.counts?.[stream];
  if (group && group[record.e] > 0) group[record.e]--;
};
R_Telemetry.prototype.enqueue = function (stream, record) {
  if (this.storageSuspended) return false;
  // Serialize once: exact UTF-8 budget and no repeat JSON encoding in flush.
  let line;
  try { line = JSON.stringify(record) + '\n'; }
  catch (error) { this.rSuspend('serialization_error', error); return false; }
  const bytes = Buffer.byteLength(line, 'utf8');
  const limit = Math.max(65536, Number(this.settings.maxBufferedBytes) || 8 * 1024 * 1024);
  const optional = this.rOptional(stream, record);
  if (bytes > limit) {
    // A single huge patch cannot be buffered safely. Explicitly flag the gap and
    // pause capture, rather than silently truncating changes and corrupting replay.
    this.rNoteDrop(stream,record);
    this.rSuspend('oversize_essential_record', new Error(`Record bytes ${bytes} exceed queue budget ${limit}`));
    return false;
  }
  if (optional && (this.queueBytes + bytes > limit * .8 || this.queue.length >= this.settings.maxBufferedRecords)) {
    this.rNoteDrop(stream,record);
    return false;
  }
  // Sacrifice already buffered optional records first, never essential text edits.
  if (this.queueBytes + bytes > limit || this.queue.length >= this.settings.maxBufferedRecords) {
    for (let i=this.queue.length-1; i>=0 && (this.queueBytes + bytes > limit || this.queue.length >= this.settings.maxBufferedRecords); i--) {
      const item = this.queue[i];
      if (this.rOptional(item.stream, item.record)) {
        this.queue.splice(i,1); this.queueBytes -= item.bytes || Buffer.byteLength(item.line || '', 'utf8');
        this.rNoteDrop(item.stream,item.record);
      }
    }
  }
  if (this.queueBytes + bytes > limit || this.queue.length >= this.settings.maxBufferedRecords) {
    this.rNoteDrop(stream,record);
    this.rSuspend('buffer_capacity_exhausted', new Error('Critical record cannot fit in bounded memory'));
    return false;
  }
  this.queue.push({stream,record,line,bytes});
  this.queueBytes += bytes;
  if (!this.flushTimer && !this.flushPromise) {
    this.flushTimer = window.setTimeout(() => { this.flushTimer=null; void this.flush(); }, Math.max(100,this.settings.flushIntervalMs));
  }
  return true;
};

R_Telemetry.prototype.rDiskBudget = async function (incomingBytes) {
  const now = Date.now();
  const fullRoot = this.rFull(this.logRoot);
  if (now - this.lastBudgetScanAt > 60000) {
    let total = 0;
    const visit = async (dir) => {
      for (const item of await R_fs.promises.readdir(dir,{withFileTypes:true})) {
        const full = R_path.join(dir,item.name);
        if (item.isDirectory()) await visit(full);
        else if (item.isFile()) total += (await R_fs.promises.stat(full)).size;
      }
    };
    try { await visit(fullRoot); }
    catch (error) { if (error?.code !== 'ENOENT') throw error; }
    this.lastKnownLocalBytes = total; this.lastBudgetScanAt = now;
  }
  const limit = Number(this.settings.maxLocalLogBytes) || 100*1024*1024;
  if (this.lastKnownLocalBytes + incomingBytes > limit) {
    const err = new Error(`Local telemetry budget ${limit} bytes exceeded`); err.code = 'TELEMETRY_QUOTA'; throw err;
  }
  if (typeof R_fs.promises.statfs === 'function') {
    const stat = await R_fs.promises.statfs(fullRoot);
    const free = Number(stat.bavail) * Number(stat.bsize);
    if (free - incomingBytes < (Number(this.settings.minFreeDiskBytes) || 500*1024*1024)) {
      const err = new Error('Reserved disk free space would be exhausted'); err.code='TELEMETRY_DISK_RESERVE'; throw err;
    }
  }
};

R_Telemetry.prototype.flush = async function () {
  if (this.flushPromise) return this.flushPromise;
  if (this.storageSuspended) return;
  if (this.flushTimer) window.clearTimeout(this.flushTimer);
  this.flushTimer = null;
  if (!this.queue?.length && !this.droppedRecords) return;
  this.flushPromise = (async () => {
    let batch;
    try {
      await this.ensureFolder(this.logRoot);
      await this.rReplayJournal(this.sessionId); // idempotent after partial failure
      const dropped = this.droppedRecords;
      const droppedByType = this.qualityDrops;
      // Bound work per turn: normally <=512 KiB canonical payload per disk flush.
      // A single valid larger record remains atomic, subject to the 8 MiB buffer cap.
      let take = 0, batchBytes = 0;
      const target = 512 * 1024;
      for (const item of this.queue) {
        const itemBytes = item.bytes || Buffer.byteLength(JSON.stringify(item.record) + '\n');
        if (take && batchBytes + itemBytes > target) break;
        batchBytes += itemBytes; take++;
      }
      batch = this.queue.splice(0, take);
      this.queueBytes = Math.max(0, this.queueBytes - batchBytes);
      this.droppedRecords = 0; this.qualityDrops = Object.create(null);
      if (dropped) {
        const seq = this.nextSequence('errors');
        batch.push({stream:'errors',record:{v:2,q:seq.q,sq:seq.sq,t:this.elapsedMs(),e:'records_dropped',c:'error',s:'logger',
          x:{count:dropped,by_event:droppedByType,reason:'adaptive_capacity',max_buffered_bytes:this.settings.maxBufferedBytes}}});
        this.count('errors','records_dropped');
      }
      const groups = {};
      for (const item of batch) (groups[item.stream] ||= []).push(item.record);
      const estimate = batch.reduce((sum,item)=>sum+(item.bytes || Buffer.byteLength(JSON.stringify(item.record)+'\n')),0);
      await this.rDiskBudget(estimate * 4 + 4096); // transient canonical + WAL + spool headroom
      // Atomic journal first. Replayed after crash, reconciled by stream sequence.
      const journal={version:1,session_id:this.sessionId,groups};
      await this.rAtomicJson(this.rJournal(),journal);
      await TelemetryStateStore.beginJournal(...this.rJournalIndexArgs(this.sessionId),journal);
      let forensic = '';
      for (const [stream,records] of Object.entries(groups)) {
        const added = await this.rAppendOnce(stream,records,this.sessionId);
        if (stream === 'forensic') forensic = added;
      }
      await TelemetryStateStore.finishJournal(...this.rJournalIndexArgs(this.sessionId),journal);
      await R_fs.promises.unlink(this.rJournal());
      await OperationalSqlite.syncDir(R_path.dirname(this.rJournal()));
      this.lastKnownLocalBytes += estimate * 2; // canonical + staged transport (conservative until next scan)
      this.flushFailureCount = 0;
      // The canonical stream is authoritative; v4 recovery heals staging gaps.
      if (forensic && !this.rStagingGap) {
        try { await this.v4StageForensicContent(forensic); }
        catch (error) {
          // Never stage later q ranges ahead of an earlier missing range. v4's
          // closed-session canonical recovery appends the entire missing suffix.
          this.rStagingGap = true;
          console.error('[School Recorder] Spool deferred; canonical log remains durable.',error);
        }
      }
    } catch (error) {
      if (batch?.some(item => item.stream === 'forensic')) this.rStagingGap = true;
      if (batch) {
        this.queue.unshift(...batch);
        this.queueBytes += batch.reduce((sum,item)=>sum + (item.bytes || Buffer.byteLength(JSON.stringify(item.record)+'\n')),0);
      }
      this.flushFailureCount++;
      console.error('[School Recorder] Flush deferred.',error);
      if (['ENOSPC','EDQUOT','EROFS','EACCES','TELEMETRY_QUOTA','TELEMETRY_DISK_RESERVE'].includes(error?.code) || this.flushFailureCount >= 5) {
        this.rSuspend('storage_unavailable',error);
      } else { void this.rReportHealth('flush_retry',error); }
    }
  })();
  try { await this.flushPromise; }
  finally {
    this.flushPromise=null;
    if (!this.storageSuspended && (this.queue.length || this.droppedRecords)) {
      const pause=this.flushFailureCount ? Math.min(60000,1000 * 2 ** Math.min(this.flushFailureCount,6)) : 100;
      if (!this.flushTimer) this.flushTimer=window.setTimeout(()=>{this.flushTimer=null;void this.flush();},pause);
    }
  }
};



// Quality diagnostics use only counters, clock comparisons and existing course state.
// No new raw capture, no new destination, no change to the transport version.
R_Telemetry.prototype.rQualityClockSample=function(){
  const d=this.qualityDiagnostics;if(!d)return;
  const wall=Date.now(),mono=performance.now();
  if(Math.abs((wall-d.lastWall)-(mono-d.lastMono))>2000)d.clockDiscontinuities++;
  d.lastWall=wall;d.lastMono=mono;d.clockSamples++;
};
R_Telemetry.prototype.rQualityExercise=function(assisted){
  if(!this.isLogging||this.qualityCaptureSealed||!this.qualityDiagnostics)return;
  this.qualityDiagnostics.completed++;
  if(assisted===true)this.qualityDiagnostics.assisted++;
};
const R_qualityManifest=R_Telemetry.prototype.writeSessionManifest;
R_Telemetry.prototype.writeSessionManifest=async function(status,reason){
  if(status==='completed'){
    this.rQualityClockSample();
    const d=this.qualityDiagnostics;
    const boundary={schema_version:'1.0.0',session_id:this.sessionId,generated_q:this.globalSequence,
      generated_sq:{...this.streamSequences},
      clock_discontinuities:d?.clockDiscontinuities??null,clock_sample_count:d?.clockSamples??null,
      completed_exercises:d?.completed??null,assisted_exercises:d?.assisted??null,
      wall_monotonic_delta_ms:Date.now()-Date.parse(this.sessionStartedUtc)-this.elapsedMs()};
    if(!SessionQuality.validBoundary(boundary,this.sessionId))throw Error('invalid_session_quality_boundary');
    await this.rAtomicJson(this.rFull(this.logRoot+'/quality-boundary-'+this.sessionId+'.json'),boundary);
  }
  const id=this.sessionId;
  const result=await R_qualityManifest.call(this,status,reason);
  // Ordinary closed sessions get a local report without needing connectivity.
  // Shutdown does not wait for a potentially large stream audit; the retry worker
  // or explicit offline audit can finish it next time.
  if(status==='completed'&&!this.unloaded&&reason!=='app_quit'&&reason!=='plugin_unload'){
    void this.rQualityReport(id,null).catch(error=>console.error('[Learning Coach] Local quality audit deferred.',error));
  }
  return result;
};
R_Telemetry.prototype.rQualityReport=async function(id,state,{refresh=false}={}){
  const filename=this.rFull(this.logRoot+'/quality-report-'+id+'.json');
  return OperationalSqlite.serial('session-quality:'+filename,async()=>{
  let report;
  if(!refresh){
    try{report=JSON.parse(await R_fs.promises.readFile(filename,'utf8'));}
    catch(e){if(e.code!=='ENOENT')throw e;}
  }
  if(report&&(report.session_id!==id||report.quality_schema_version!=='1.0.0'))throw Error('invalid_retained_quality_report');
  if(!report)report=await SessionQuality.auditDirectory(this.rFull(this.logRoot),id);
  if(state)report.upload=SessionQuality.uploadQuality(report,state);
  await this.rAtomicJson(filename,report);
  return report;
  });
};
R_Telemetry.prototype.rQualityClaim=async function(id){
  // Read canonical data afresh, not an earlier mutable report, prior to bundle construction.
  const report=await this.rQualityReport(id,null,{refresh:true});
  const boundary=await this.v4ReadJsonIfExists(this.logRoot+'/quality-boundary-'+id+'.json');
  return SessionQuality.makeClaim(report,boundary);
};
const R_qualityCompact=R_Telemetry.prototype.v4CompactLocalStorageAfterUpload;
R_Telemetry.prototype.v4CompactLocalStorageAfterUpload=async function(state){
  if(state?.status==='uploaded'&&state.session_closed&&!state.local_storage?.compacted){
    try{await this.rQualityReport(state.session_id,state);}
    catch(e){console.error('[Learning Coach] Canonical logs retained because quality report is unavailable.',e);return state;}
  }
  return R_qualityCompact.call(this,state);
};
const R_qualityProcess=R_Telemetry.prototype.v4ProcessSession;
R_Telemetry.prototype.v4ProcessSession=async function(id,...args){
  const state=await R_qualityProcess.call(this,id,...args);
  if(state?.session_closed){
    try{await this.rQualityReport(id,state);}
    catch(e){console.error('[Learning Coach] Session quality status unavailable.',e);}
  }
  return state;
};


// Timing wrappers preserve existing arguments, return values, promises and failures.
// Never instrument input event callbacks or alter capture settings.
for(const [method,label] of [
  ['flush','flush'],['captureGraphCheckpoint','graph'],['captureFileCheckpoint','file_checkpoint'],
  ['captureWorkspaceCheckpoint','workspace_checkpoint'],['v4EncodeAndStoreRaw','codec'],
  ['v4ProcessAllPending','transport'],['v4BuildFinalBundle','bundle']
]){
  const original=R_Telemetry.prototype[method];
  if(typeof original!=='function')continue;
  R_Telemetry.prototype[method]=function(...args){
    const manager=this.host?.owner?.performanceManager;
    return manager?manager.measure(label,()=>original.apply(this,args)):original.apply(this,args);
  };
}
const R_performanceNoteDrop=R_Telemetry.prototype.rNoteDrop;
R_Telemetry.prototype.rNoteDrop=function(...args){
  this.host?.owner?.performanceManager?.noteDrop();
  return R_performanceNoteDrop.apply(this,args);
};
