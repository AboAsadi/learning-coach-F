'use strict';
// Derived queue metadata; the archive files and validated server receipts
// remain authoritative. No note text, token or unscoped forensic file enters.
const path=require('node:path');
const fs=require('node:fs/promises');
const O=require('./operational-sqlite.cjs');
const NAME=/^learning-coach-(vault|scoped-recovery)-[A-Za-z0-9-]+\.jsonl\.gz$/;
const HASH=/^[a-f0-9]{64}$/;
const CHECK_MS=24*60*60*1000;
const DDL=[
'CREATE TABLE identity(key TEXT PRIMARY KEY,value TEXT NOT NULL) STRICT;',
'CREATE TABLE queue(name TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN (\'vault\',\'scoped-recovery\')),bytes INTEGER NOT NULL,mtime REAL NOT NULL,ctime REAL NOT NULL,present INTEGER NOT NULL DEFAULT 1,sha256 TEXT,client_id TEXT,endpoint TEXT,confirmed_at INTEGER,retry_at INTEGER NOT NULL DEFAULT 0,failures INTEGER NOT NULL DEFAULT 0,status TEXT NOT NULL DEFAULT \'pending\') STRICT;',
'CREATE INDEX queue_ready ON queue(present,status,retry_at,kind);',
'PRAGMA user_version=1;'
].join('\n');
class Queue {
  constructor(db,folder){this.db=db;this.folder=folder;}
  close(){this.db.close();}
  async reconcile(archives){
    const rows=[];
    for(const a of archives){
      const m=NAME.exec(a.name);if(!m)continue;
      const file=path.join(this.folder,a.name);
      if(path.resolve(a.filename)!==path.resolve(file))throw Error('snapshot_queue_path_mismatch');
      const s=await fs.lstat(file);
      if(!s.isFile()||s.isSymbolicLink()||s.size<=0)throw Error('snapshot_queue_invalid_file');
      rows.push({name:a.name,kind:m[1],bytes:s.size,mtime:s.mtimeMs,ctime:s.ctimeMs});
    }
    O.tx(this.db,()=>{
      // Mark missing files for diagnosis; never treat absence as confirmation.
      const current=new Map(this.db.prepare('SELECT * FROM queue WHERE present=1').all().map(r=>[r.name,r]));
      const names=new Set(rows.map(r=>r.name));
      const missing=this.db.prepare('UPDATE queue SET present=0 WHERE name=?');
      for(const name of current.keys())if(!names.has(name))missing.run(name);
      const get=this.db.prepare('SELECT * FROM queue WHERE name=?');
      const add=this.db.prepare('INSERT INTO queue(name,kind,bytes,mtime,ctime) VALUES (?,?,?,?,?)');
      const unchanged=this.db.prepare('UPDATE queue SET present=1 WHERE name=?');
      const changed=this.db.prepare("UPDATE queue SET bytes=?,mtime=?,ctime=?,present=1,sha256=NULL,client_id=NULL,endpoint=NULL,confirmed_at=NULL,retry_at=0,failures=0,status='pending' WHERE name=?");
      for(const r of rows){
        const old=current.get(r.name)||get.get(r.name);
        if(!old)add.run(r.name,r.kind,r.bytes,r.mtime,r.ctime);
        else if(old.bytes===r.bytes&&old.mtime===r.mtime&&old.ctime===r.ctime&&old.status!=='retired'){if(!old.present)unchanged.run(r.name);}
        else changed.run(r.bytes,r.mtime,r.ctime,r.name);
      }
    });
  }
  get(name){return this.db.prepare('SELECT * FROM queue WHERE name=? AND present=1').get(name);}
  confirmed(name,client,endpoint,now=Date.now()){
    const r=this.get(name);
    return !!(r&&r.status==='confirmed'&&r.client_id===client&&r.endpoint===endpoint&&HASH.test(r.sha256||'')&&
      Number.isSafeInteger(r.confirmed_at)&&r.confirmed_at<=now&&now-r.confirmed_at<CHECK_MS);
  }
  async ack(name,receipt,endpoint,now=Date.now()){
    const r=this.get(name);
    if(!r||!receipt||!HASH.test(receipt.sha256||'')||receipt.bytes!==r.bytes||
       typeof receipt.client_id!=='string'||!receipt.client_id||receipt.client_id.length>512||
       !['uploaded','duplicate_on_server','already_acknowledged_and_confirmed'].includes(receipt.status))
      throw Error('snapshot_queue_receipt_invalid');
    const s=await fs.lstat(path.join(this.folder,name));
    if(!s.isFile()||s.isSymbolicLink()||s.size!==r.bytes||s.mtimeMs!==r.mtime||s.ctimeMs!==r.ctime)
      throw Error('snapshot_queue_file_changed');
    this.db.prepare("UPDATE queue SET status='confirmed',sha256=?,client_id=?,endpoint=?,confirmed_at=?,retry_at=0,failures=0 WHERE name=?")
      .run(receipt.sha256,receipt.client_id,endpoint,now,name);
  }
  fail(name,retryAt){
    this.db.prepare("UPDATE queue SET status='retry',retry_at=?,failures=failures+1 WHERE name=? AND present=1").run(retryAt,name);
  }
  removed(name){this.db.prepare("UPDATE queue SET present=0,status='retired' WHERE name=?").run(name);}
  pendingCount(client,endpoint,now=Date.now()){
    // Acknowledgments are recent, exact local metadata and client scoped.
    // Missing non-retired items count as unresolved; their files are never deleted here.
    return this.db.prepare("SELECT count(*) AS n FROM queue WHERE status<>'retired' AND (present=0 OR status<>'confirmed' OR client_id IS NOT ? OR endpoint IS NOT ? OR confirmed_at>? OR confirmed_at<=?)").get(client||null,endpoint,now,now-CHECK_MS).n;
  }
}
async function open(folder,appId){
  const file=path.join(folder,'.snapshot-queue.sqlite3'),marker=file+'.initialized';
  const identity=O.sha(appId),present=await O.exists(file),marked=await O.exists(marker);
  const existing=present||marked||await O.hasSidecars(file);
  if(!O.runtime()){if(existing)throw Error('snapshot_queue_sqlite_runtime_required');return null;}
  if(!present){
    if(existing)throw Error('snapshot_queue_sqlite_missing');
    await O.publish(file,DDL,db=>db.prepare('INSERT INTO identity VALUES (?,?)').run('vault',identity));
  }
  const db=await O.openExisting(file);
  try{
    if(db.prepare('PRAGMA user_version').get().user_version!==1||
      db.prepare("SELECT value FROM identity WHERE key='vault'").get()?.value!==identity)throw Error('snapshot_queue_identity_mismatch');
    if(marked&&await fs.readFile(marker,'utf8')!==identity+'\n')throw Error('snapshot_queue_marker_mismatch');
    if(!marked)await O.atomicWrite(marker,identity+'\n');
    return new Queue(db,folder);
  }catch(e){db.close();throw e;}
}
module.exports={open,NAME,CHECK_MS};
