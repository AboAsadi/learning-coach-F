'use strict';
// Transport metadata only. Raw events, canonical JSONL, WAL payload, chunks,
// bundle files and all network contracts are unchanged.
const fs=require('node:fs/promises');
const path=require('node:path');
const O=require('./operational-sqlite.cjs');
const MARK='LC-SQLITE-TRANSPORT-V1\n';
const HASH=/^[a-f0-9]{64}$/;
const ID=/^[A-Za-z0-9._-]{1,200}$/;
const STREAMS=['forensic','research','episodes','checkpoints','errors'];
const MAX_BYTES=32*1024*1024;
const DDL=[
'CREATE TABLE identity(key TEXT PRIMARY KEY,value TEXT NOT NULL) STRICT;',
'CREATE TABLE session_state(singleton INTEGER PRIMARY KEY CHECK(singleton=1),revision INTEGER NOT NULL,body TEXT NOT NULL) STRICT;',
'CREATE TABLE chunks(id TEXT PRIMARY KEY,sha256 TEXT NOT NULL,bytes INTEGER NOT NULL,first_q INTEGER,last_q INTEGER,acked INTEGER NOT NULL CHECK(acked IN (0,1)),body TEXT NOT NULL) STRICT;',
'CREATE INDEX chunks_pending ON chunks(acked,id);',
'CREATE TABLE journal_intents(digest TEXT PRIMARY KEY,created_at TEXT NOT NULL,completed_at TEXT) STRICT;',
'CREATE UNIQUE INDEX single_pending_intent ON journal_intents((1)) WHERE completed_at IS NULL;',
'CREATE TABLE stream_batches(digest TEXT NOT NULL REFERENCES journal_intents(digest),stream TEXT NOT NULL,records INTEGER NOT NULL,first_q INTEGER NOT NULL,last_q INTEGER NOT NULL,first_sq INTEGER NOT NULL,last_sq INTEGER NOT NULL,PRIMARY KEY(digest,stream)) STRICT;',
'CREATE INDEX stream_batch_sequence ON stream_batches(stream,last_sq);',
'PRAGMA user_version=1;'
].join('\n');
const baselines=new WeakMap();
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const dbFile=file=>path.join(path.dirname(file),'state.sqlite3');
function validateIdentity(id,vault){
  if(typeof id!=='string'||!ID.test(id)||id==='.'||id==='..'||typeof vault!=='string'||!vault||vault.length>512)
    throw Error('telemetry_sqlite_invalid_identity');
}
function validate(state,id){
  if(!state||typeof state!=='object'||state.session_id!==id||
    state.schema_version!=='4.0.0'||typeof state.participant_id!=='string'||!state.participant_id||
    !Array.isArray(state.chunks)||state.chunks.length>100000)
    throw Error('telemetry_sqlite_invalid_state');
  const seen=new Set();
  for(const c of state.chunks){
    if(!c||!(/^\d{8}$/.test(c.id))||seen.has(c.id)||!HASH.test(c.sha256||'')||
       !Number.isSafeInteger(c.bytes)||c.bytes<=0||typeof c.acked!=='boolean'||
       (c.first_q!==null&&!Number.isSafeInteger(c.first_q))||
       (c.last_q!==null&&!Number.isSafeInteger(c.last_q))||
       (c.first_q!==null&&c.last_q!==null&&c.first_q>c.last_q))
      throw Error('telemetry_sqlite_invalid_chunk');
    seen.add(c.id);
  }
  if(!Number.isSafeInteger(state.next_chunk_id)||state.next_chunk_id<1||
     state.chunks.some(c=>Number(c.id)>=state.next_chunk_id))throw Error('telemetry_sqlite_invalid_next_chunk_id');
  if(Buffer.byteLength(JSON.stringify(state))>MAX_BYTES)throw Error('telemetry_sqlite_state_too_large');
}
function setChunk(db,c){
  db.prepare('INSERT INTO chunks VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET sha256=excluded.sha256,bytes=excluded.bytes,first_q=excluded.first_q,last_q=excluded.last_q,acked=excluded.acked,body=excluded.body')
    .run(c.id,c.sha256,c.bytes,c.first_q,c.last_q,c.acked?1:0,JSON.stringify(c));
}
function body(state){const {chunks,...rest}=state;return JSON.stringify(rest);}
function readState(db,id){
  const row=db.prepare('SELECT revision,body FROM session_state WHERE singleton=1').get();
  if(!row)throw Error('telemetry_sqlite_missing_state');
  const state=JSON.parse(row.body);
  state.chunks=db.prepare('SELECT body FROM chunks ORDER BY id').all().map(x=>JSON.parse(x.body));
  validate(state,id);return {state,revision:row.revision};
}
async function readLegacy(file){
  if(!await O.exists(file))return null;
  const st=await fs.stat(file);
  if(st.size>MAX_BYTES)throw Error('telemetry_sqlite_legacy_state_too_large');
  return await fs.readFile(file,'utf8');
}
const sourceHash=raw=>O.sha(raw===null?'absent:state.json':'present:'+raw);
async function open(file,id,vault,defaults,{create=true}={}){
  validateIdentity(id,vault);
  const dbPath=dbFile(file);
  const present=await O.exists(dbPath);
  const raw=await readLegacy(file);
  const marked=typeof raw==='string'&&raw.startsWith(MARK);
  const existing=present||marked||await O.hasSidecars(dbPath);
  if(!O.runtime()){if(existing)throw Error('telemetry_sqlite_runtime_required_after_migration');return null;}
  if(!existing&&!create)return null;
  if(!present){
    if(existing)throw Error('telemetry_sqlite_database_missing');
    const legacy=raw===null?defaults:JSON.parse(raw);
    validate(legacy,id);
    if(raw!==null){
      const backup=file+'.legacy-'+sourceHash(raw);
      if(!await O.exists(backup))await O.atomicWrite(backup,raw);
      else if(await fs.readFile(backup,'utf8')!==raw)throw Error('telemetry_sqlite_legacy_backup_mismatch');
    }
    await fs.mkdir(path.dirname(file),{recursive:true,mode:0o700});
    await O.publish(dbPath,DDL,db=>{
      const put=db.prepare('INSERT INTO identity VALUES (?,?)');
      for(const [k,v] of Object.entries({vault_hash:O.sha(vault),session_id:id,source_hash:sourceHash(raw)}))put.run(k,v);
      db.prepare('INSERT INTO session_state VALUES (1,0,?)').run(body(legacy));
      for(const c of legacy.chunks)setChunk(db,c);
    });
  }
  const db=await O.openExisting(dbPath);
  try{
    const meta=k=>db.prepare('SELECT value FROM identity WHERE key=?').get(k)?.value;
    if(db.prepare('PRAGMA user_version').get().user_version!==1||meta('vault_hash')!==O.sha(vault)||meta('session_id')!==id||!HASH.test(meta('source_hash')||''))
      throw Error('telemetry_sqlite_identity_mismatch');
    const marker=MARK+O.sha(vault+'\0'+id+'\0'+meta('source_hash'))+'\n';
    if(marked){if(raw!==marker)throw Error('telemetry_sqlite_marker_mismatch');}
    else{
      const row=db.prepare('SELECT revision FROM session_state WHERE singleton=1').get();
      // A published DB with an unchanged source may finish interrupted
      // migration. Never accept an old file restored after new writes.
      if(row?.revision!==0||sourceHash(raw)!==meta('source_hash'))throw Error('telemetry_sqlite_legacy_state_changed');
      await O.atomicWrite(file,marker);
    }
    return db;
  }catch(e){db.close();throw e;}
}
async function withDb(file,id,vault,defaults,work,options){
  return O.serial(file,async()=>{
    const db=await open(file,id,vault,defaults,options);
    if(!db)return null;
    try{return await work(db);}finally{db.close();}
  });
}
function remember(state){baselines.set(state,O.clone(state));return state;}
async function read(file,defaults,vault){
  return withDb(file,defaults.session_id,vault,defaults,db=>remember(readState(db,defaults.session_id).state));
}
// Three-way merge prevents a stale async ACK writer from erasing newly sealed
// chunks or vice versa. Conflicting edits to the same field fail closed.
function merge(base,proposed,current,field){
  if(eq(proposed,base))return current;
  if(eq(current,base)||eq(current,proposed))return proposed;
  const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  if(obj(base)&&obj(proposed)&&obj(current)){
    const out={};
    for(const k of new Set([...Object.keys(base),...Object.keys(proposed),...Object.keys(current)])){
      if(['__proto__','constructor','prototype'].includes(k))throw Error('telemetry_sqlite_unsafe_field');
      const v=merge(base[k],proposed[k],current[k],field+'.'+k);
      if(v!==undefined)out[k]=v;
    }
    return out;
  }
  throw Error('telemetry_sqlite_concurrent_state_conflict:'+field);
}
function combine(base,proposed,current){
  const without=s=>{const {chunks,updated_at_utc,...rest}=s;return rest;};
  const result=merge(without(base),without(proposed),without(current),'session');
  const by=s=>new Map(s.chunks.map(c=>[c.id,c]));
  const b=by(base),p=by(proposed),c=by(current);
  result.chunks=[];
  for(const id of new Set([...b.keys(),...p.keys(),...c.keys()])){
    // Chunks are immutable except their acknowledged status and future
    // additive metadata. A stale writer cannot delete an existing chunk.
    if(b.has(id)&&!p.has(id))throw Error('telemetry_sqlite_chunk_removal_refused');
    const v=merge(b.get(id),p.get(id),c.get(id),'chunk:'+id);
    if(v){
      const old=c.get(id);
      if(old&&(old.sha256!==v.sha256||old.bytes!==v.bytes||old.first_q!==v.first_q||old.last_q!==v.last_q))
        throw Error('telemetry_sqlite_chunk_identity_conflict');
      result.chunks.push(v);
    }
  }
  result.chunks.sort((a,b)=>Number(a.id)-Number(b.id));
  result.updated_at_utc=new Date().toISOString();
  return result;
}
async function write(file,state,vault){
  return withDb(file,state.session_id,vault,state,db=>{
    validate(state,state.session_id);
    const base=baselines.get(state);
    if(!base)throw Error('telemetry_sqlite_write_without_read');
    const updated=O.tx(db,()=>{
      const {state:current,revision}=readState(db,state.session_id);
      const next=combine(base,state,current);
      validate(next,state.session_id);
      const old=new Map(current.chunks.map(c=>[c.id,c]));
      for(const c of next.chunks)if(!eq(c,old.get(c.id)))setChunk(db,c);
      db.prepare('UPDATE session_state SET body=?,revision=? WHERE singleton=1').run(body(next),revision+1);
      return next;
    });
    for(const k of Object.keys(state))if(!Object.prototype.hasOwnProperty.call(updated,k))delete state[k];
    Object.assign(state,updated);remember(state);return true;
  });
}
function journalMeta(journal,id){
  if(!journal||journal.version!==1||journal.session_id!==id||!journal.groups||Array.isArray(journal.groups))
    throw Error('telemetry_sqlite_invalid_journal');
  const rows=[];
  for(const [stream,records] of Object.entries(journal.groups)){
    if(!STREAMS.includes(stream)||!Array.isArray(records)||!records.length)throw Error('telemetry_sqlite_invalid_journal_stream');
    let prevQ=0,prevSq=0;
    for(const r of records){
      if(!Number.isSafeInteger(r.q)||!Number.isSafeInteger(r.sq)||r.q<=prevQ||r.sq<=prevSq)
        throw Error('telemetry_sqlite_invalid_journal_sequence');
      prevQ=r.q;prevSq=r.sq;
    }
    rows.push([stream,records.length,records[0].q,prevQ,records[0].sq,prevSq]);
  }
  return {digest:O.sha(JSON.stringify(journal)),rows};
}
async function beginJournal(file,defaults,vault,journal){
  return withDb(file,defaults.session_id,vault,defaults,db=>O.tx(db,()=>{
    const m=journalMeta(journal,defaults.session_id);
    const active=db.prepare('SELECT digest FROM journal_intents WHERE completed_at IS NULL').get();
    if(active&&active.digest!==m.digest)throw Error('telemetry_sqlite_journal_conflict');
    const existing=db.prepare('SELECT digest FROM journal_intents WHERE digest=?').get(m.digest);
    if(!existing){
      db.prepare('INSERT INTO journal_intents VALUES (?,?,NULL)').run(m.digest,new Date().toISOString());
      const put=db.prepare('INSERT INTO stream_batches VALUES (?,?,?,?,?,?,?)');
      for(const row of m.rows)put.run(m.digest,...row);
    }
    return m.digest;
  }));
}
async function finishJournal(file,defaults,vault,journal){
  const m=journalMeta(journal,defaults.session_id);
  return withDb(file,defaults.session_id,vault,defaults,db=>O.tx(db,()=>{
    if(!db.prepare('SELECT digest FROM journal_intents WHERE digest=?').get(m.digest))throw Error('telemetry_sqlite_missing_journal_intent');
    db.prepare('UPDATE journal_intents SET completed_at=coalesce(completed_at,?) WHERE digest=?').run(new Date().toISOString(),m.digest);
    return true;
  }));
}
async function assertNoPending(file,defaults,vault){
  return withDb(file,defaults.session_id,vault,defaults,db=>{
    if(db.prepare('SELECT digest FROM journal_intents WHERE completed_at IS NULL').get())
      throw Error('telemetry_sqlite_pending_journal_payload_missing');
    return true;
  },{create:false});
}
module.exports={read,write,beginJournal,finishJournal,assertNoPending,dbFile,MARK,combine,journalMeta};
