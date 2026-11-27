'use strict';
// Shared local metadata primitives. No capture, network, or credential access.
const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const clone=v=>JSON.parse(JSON.stringify(v));
let checked=false,engine=null;
function runtime(){
  if(!checked){
    checked=true;
    try{
      const {DatabaseSync}=require('node:sqlite');
      const db=new DatabaseSync(':memory:');
      try{db.prepare('SELECT 1').get();engine=DatabaseSync;}finally{db.close();}
    }catch(_){engine=null;}
  }
  return engine;
}
async function exists(file){
  try{const st=await fs.lstat(file);if(!st.isFile()||st.isSymbolicLink())throw Error('operational_sqlite_unsafe_path');return true;}
  catch(e){if(e.code==='ENOENT')return false;throw e;}
}
async function syncDir(dir){
  if(process.platform==='win32')return;
  const h=await fs.open(dir,'r');try{await h.sync();}finally{await h.close();}
}
async function atomicWrite(file,bytes){
  const tmp=file+'.'+crypto.randomBytes(12).toString('hex')+'.partial';
  let h;
  try{
    h=await fs.open(tmp,'wx',0o600);await h.writeFile(bytes);await h.sync();await h.close();h=null;
    await fs.rename(tmp,file);await syncDir(path.dirname(file));
  }finally{if(h)await h.close().catch(()=>{});await fs.unlink(tmp).catch(()=>{});}
}
function tx(db,work){
  db.exec('BEGIN IMMEDIATE');
  try{const v=work();db.exec('COMMIT');return v;}
  catch(e){try{db.exec('ROLLBACK');}catch(_){}throw e;}
}
function configure(db){db.exec('PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=50; PRAGMA synchronous=FULL;');}
function wal(db){if(db.prepare('PRAGMA journal_mode=WAL').get().journal_mode!=='wal')throw Error('operational_sqlite_wal_unavailable');}
const chains=new Map();
function serial(key,work){
  const before=chains.get(key)||Promise.resolve();
  const current=before.catch(()=>{}).then(work);
  chains.set(key,current);
  return current.finally(()=>{if(chains.get(key)===current)chains.delete(key);});
}
// Create a fully initialized database off to the side. A crash before
// publication leaves the legacy source unchanged. Never overwrite a DB.
async function publish(file,ddl,initialize){
  const Engine=runtime();
  const tmp=file+'.migration-'+crypto.randomBytes(12).toString('hex');
  const h=await fs.open(tmp,'wx',0o600);await h.close();
  let db;
  try{
    db=new Engine(tmp);configure(db);db.exec('PRAGMA journal_mode=DELETE');
    tx(db,()=>{db.exec(ddl);initialize(db);});
    if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)
      throw Error('operational_sqlite_initial_integrity_failed');
    db.close();db=null;
    const fd=await fs.open(tmp,'r+');try{await fd.sync();}finally{await fd.close();}
    try{await fs.link(tmp,file);}catch(e){if(e.code!=='EEXIST')throw e;}
    await syncDir(path.dirname(file));
  }finally{if(db)db.close();await fs.unlink(tmp).catch(()=>{});await fs.unlink(tmp+'-journal').catch(()=>{});}
}
async function openExisting(file){
  if(!await exists(file))throw Error('operational_sqlite_database_missing');
  for(const suffix of ['-wal','-shm','-journal'])await exists(file+suffix);
  const Engine=runtime();
  if(!Engine)throw Error('operational_sqlite_runtime_required');
  const db=new Engine(file);
  try{configure(db);wal(db);return db;}catch(e){db.close();throw e;}
}
async function hasSidecars(file){for(const suffix of ['-wal','-shm','-journal'])if(await exists(file+suffix))return true;return false;}
module.exports={runtime,sha,clone,exists,atomicWrite,syncDir,tx,serial,publish,openExisting,hasSidecars};
