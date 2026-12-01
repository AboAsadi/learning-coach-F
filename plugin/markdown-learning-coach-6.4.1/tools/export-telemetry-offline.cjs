#!/usr/bin/env node
'use strict';
// Offline recovery candidate only. Never invoke the live state-store writer.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),os=require('node:os');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const safeId=x=>typeof x==='string'&&/^[A-Za-z0-9._-]{1,200}$/.test(x)&&x!=='.'&&x!=='..';
const STREAMS={forensic:'forensic-raw',research:'research-events',episodes:'research-episodes',checkpoints:'checkpoints',errors:'errors'};
const MAX=128*1024*1024;
function requireThat(v,code){if(!v)throw Error(code);}
function regular(p,max=MAX){
 const s=fs.lstatSync(p);requireThat(s.isFile()&&!s.isSymbolicLink()&&fs.realpathSync(p)===p&&s.size<=max,'unsafe_or_oversize_file');return s;
}
function exists(p){try{fs.lstatSync(p);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
function read(p,max){regular(p,max);return fs.readFileSync(p);}
function directory(p){requireThat(fs.lstatSync(p).isDirectory()&&fs.realpathSync(p)===p,'unsafe_directory');}
function artifact(p,m){
 requireThat(hash(m.sha256)&&Number.isSafeInteger(m.bytes)&&m.bytes>0,'invalid_artifact_metadata');
 const b=read(p);requireThat(b.length===m.bytes&&sha(b)===m.sha256,'artifact_checksum_mismatch');
 return {bytes:b.length,sha256:m.sha256};
}
function scanStream(root,session,stream){
 const p=path.join(root,STREAMS[stream]+'-'+session+'.jsonl'),gz=p+'.gz';
 requireThat(!(exists(p)&&exists(gz)),'ambiguous_canonical_stream');
 if(!exists(p)&&!exists(gz))return {rows:[],evidence:null};
 requireThat(!exists(gz)||stream==='forensic','unsupported_compressed_stream');
 const file=exists(p)?p:gz,b=read(file);
 const raw=file===gz?zlib.gunzipSync(b,{maxOutputLength:MAX}):b;
 const rows=[];let q=0,sq=0;
 for(const line of raw.toString('utf8').split(/\r?\n/)){
  if(!line.trim())continue;
  const r=JSON.parse(line);
  requireThat(Number.isSafeInteger(r.q)&&r.q>q&&Number.isSafeInteger(r.sq)&&r.sq>sq,'canonical_sequence_invalid');
  q=r.q;sq=r.sq;rows.push({q,sq,record:r});
 }
 return {rows,evidence:{records:rows.length,bytes:b.length,sha256:sha(b)}};
}
// Verify compressed member bytes, not canonical event equivalence.
function verifyIndexedPack(dir,state){
 const storage=state.local_storage,meta=storage.forensic_archive;
 requireThat(state.status==='uploaded'&&state.session_closed===true&&state.chunks.length>0&&state.chunks.every(c=>c.acked===true)&&state.bundle?.acked===true&&state.metadata?.acked===true,'compacted_receipts_incomplete');
 requireThat(meta?.file==='forensic-archive.pkm4pack'&&meta.codec==='pkm-v4-pack1','invalid_pack_metadata');
 const manifest=JSON.parse(read(path.join(dir,'local-storage.json'),1024*1024).toString('utf8'));
 requireThat(require('node:util').isDeepStrictEqual(manifest,storage),'local_storage_manifest_mismatch');
 const p=path.join(dir,meta.file),buf=read(p);
 requireThat(hash(meta.sha256)&&meta.bytes===buf.length&&sha(buf)===meta.sha256,'pack_checksum_mismatch');
 let pos=0;
 function take(n){requireThat(Number.isSafeInteger(n)&&n>=0&&n<=buf.length-pos,'pack_truncated');const part=buf.subarray(pos,pos+n);pos+=n;return part;}
 function uvar(){
  let value=0,mult=1;
  for(let i=0;i<8;i++){const b=take(1)[0];value+=(b&127)*mult;requireThat(Number.isSafeInteger(value),'pack_integer_invalid');if(!(b&128))return value;mult*=128;}
  throw Error('pack_integer_invalid');
 }
 requireThat(take(8).equals(Buffer.from('PKM4PK01'))&&uvar()===1,'pack_format_invalid');
 const identity=crypto.createHash('sha256').update(state.participant_id+'\0'+state.session_id+'\0pack').digest().subarray(0,16);
 requireThat(take(16).equals(identity),'pack_identity_mismatch');
 const count=uvar();requireThat(count===state.chunks.length&&count===meta.chunks&&count>=1&&count<=64,'pack_chunk_count_mismatch');
 const desc=[];let totalRaw=0,totalEvents=0;
 for(let i=0;i<count;i++){
  const id=String(uvar()).padStart(8,'0'),digest=take(32).toString('hex'),bytes=uvar(),raw=uvar(),events=uvar(),first=uvar(),last=uvar(),c=state.chunks[i];
  requireThat(id===c.id&&digest===c.sha256&&bytes===c.bytes&&raw===c.raw_bytes&&events===c.event_count&&first===(c.first_q??0)&&last===(c.last_q??0),'pack_index_mismatch');
  totalRaw+=raw;totalEvents+=events;requireThat(Number.isSafeInteger(totalRaw)&&Number.isSafeInteger(totalEvents),'pack_count_overflow');
  desc.push({id,sha256:digest,bytes});
 }
 for(const c of desc)requireThat(sha(take(c.bytes))===c.sha256,'pack_member_checksum_mismatch');
 requireThat(pos===buf.length&&totalRaw===meta.raw_bytes&&totalEvents===meta.event_count,'pack_trailing_or_count_mismatch');
 requireThat(storage.final_bundle?.file===state.bundle.file&&storage.final_bundle.sha256===state.bundle.sha256&&storage.final_bundle.bytes===state.bundle.bytes&&storage.final_bundle.codec===state.bundle.codec&&storage.metadata_ref===state.metadata.id,'compacted_bundle_reference_mismatch');
 return {bytes:buf.length,sha256:meta.sha256,members:desc,rawBytes:totalRaw,eventCount:totalEvents};
}

// The journal hash includes group insertion order; SQLite stores no such order.
// Try at most 5! orders, with a bounded total hashing budget. Do not equate
// unindexed pre-migration records or compacted codec data with exact journals.
function verifyJournalDigests(db,session,groups){
 const intents=db.prepare('SELECT digest FROM journal_intents ORDER BY digest').all();
 const prefix='{"version":1,"session_id":'+JSON.stringify(session)+',"groups":{';
 let verified=0,budget=512*1024*1024;
 for(const {digest} of intents){
  requireThat(hash(digest)&&groups.has(digest),'journal_index_missing');
  const items=groups.get(digest);
  requireThat(items.length>0&&items.length<=5,'journal_group_count_invalid');
  const entries=items.map(([name,records])=>JSON.stringify(name)+':'+JSON.stringify(records));
  const size=Buffer.byteLength(prefix)+2+entries.reduce((n,e)=>n+Buffer.byteLength(e)+1,0);
  requireThat(size<=32*1024*1024,'journal_payload_too_large');
  function search(order,remaining){
   if(!remaining.length){
    budget-=size;requireThat(budget>=0,'journal_hash_budget_exceeded');
    return sha(prefix+order.join(',')+'}}')===digest;
   }
   for(let i=0;i<remaining.length;i++)if(search([...order,remaining[i]],remaining.filter((_,k)=>k!==i)))return true;
   return false;
  }
  requireThat(search([],entries),'journal_payload_digest_mismatch');
  verified++;
 }
 return verified;
}

function extract(root,session,vault,{compactedReview=false,verifyPayload=false}={}){
 requireThat(safeId(session)&&typeof vault==='string'&&vault.length>0&&vault.length<=512,'invalid_identity');
 root=path.resolve(root);directory(root);
 const transport=path.join(root,'.transport-v4'),dir=path.join(transport,session);directory(transport);directory(dir);
 const dbPath=path.join(dir,'state.sqlite3'),marker=path.join(dir,'state.json');
 for(const suffix of ['-wal','-shm','-journal'])requireThat(!exists(dbPath+suffix),'sqlite_sidecars_present_close_and_checkpoint_copy');
 requireThat(!exists(path.join(root,'wal-'+session+'.json')),'raw_journal_present');
 requireThat(!exists(path.join(dir,'forensic.pending.jsonl'))||regular(path.join(dir,'forensic.pending.jsonl')).size===0,'pending_forensic_payload_present');
 const rawDir=path.join(dir,'raw');
 if(exists(rawDir)){directory(rawDir);requireThat(fs.readdirSync(rawDir).length===0,'unsealed_raw_payload_present');}
 const dbBytes=read(dbPath),original=sha(dbBytes),markerText=read(marker,1024).toString('utf8');
 // SQLite WAL mode can create sidecars even on a readOnly connection.
 // Inspect a private disposable copy, never open the input DB with SQLite.
 const tmpBase=fs.realpathSync(os.tmpdir());
 requireThat(tmpBase!==root&&!tmpBase.startsWith(root+path.sep),'temporary_directory_inside_source');
 const scratch=fs.mkdtempSync(path.join(tmpBase,'lc-telemetry-sql-review-'));
 let result,db;
 try{
  const scratchDb=path.join(scratch,'state.sqlite3');
  fs.writeFileSync(scratchDb,dbBytes,{flag:'wx',mode:0o600});
  const {DatabaseSync}=require('node:sqlite');db=new DatabaseSync(scratchDb,{readOnly:true});
  db.exec('PRAGMA query_only=ON; PRAGMA trusted_schema=OFF;');
  requireThat(db.prepare('PRAGMA user_version').get().user_version===1,'unsupported_sqlite_schema');
  requireThat(db.prepare('PRAGMA integrity_check').all().every(r=>r.integrity_check==='ok')&&!db.prepare('PRAGMA foreign_key_check').all().length,'sqlite_integrity_failed');
  const meta=Object.fromEntries(db.prepare('SELECT key,value FROM identity').all().map(r=>[r.key,r.value]));
  requireThat(meta.session_id===session&&meta.vault_hash===sha(vault)&&hash(meta.source_hash),'identity_mismatch');
  requireThat(markerText==='LC-SQLITE-TRANSPORT-V1\n'+sha(vault+'\0'+session+'\0'+meta.source_hash)+'\n','marker_mismatch');
  const row=db.prepare('SELECT revision,body FROM session_state WHERE singleton=1').get();
  requireThat(row&&Number.isSafeInteger(row.revision)&&row.revision>=0,'invalid_state_revision');
  const state=JSON.parse(row.body);
  requireThat(state&&state.schema_version==='4.0.0'&&state.transport_version===4&&state.session_id===session&&typeof state.participant_id==='string'&&state.participant_id.length>0,'invalid_state');
  const compacted=state.local_storage?.compacted===true;
  requireThat(compacted===compactedReview,compacted?'compacted_session_requires_separate_archive_review':'not_compacted_session');
  requireThat(!db.prepare('SELECT digest FROM journal_intents WHERE completed_at IS NULL').get(),'pending_sqlite_intent');
  const chunks=db.prepare('SELECT * FROM chunks ORDER BY id').all();
  state.chunks=chunks.map(r=>{
   const c=JSON.parse(r.body);
   requireThat(/^\d{8}$/.test(r.id)&&c.id===r.id&&c.file===r.id+'.pkt4.gz'&&c.sha256===r.sha256&&c.bytes===r.bytes&&c.first_q===r.first_q&&c.last_q===r.last_q&&typeof c.acked==='boolean'&&Number(c.acked)===r.acked,'chunk_metadata_mismatch');
   requireThat((c.first_q===null||Number.isSafeInteger(c.first_q))&&(c.last_q===null||Number.isSafeInteger(c.last_q))&&(c.first_q===null||c.last_q===null||c.first_q<=c.last_q),'invalid_chunk_sequence');
   return c;
  });
  requireThat(Number.isSafeInteger(state.next_chunk_id)&&state.next_chunk_id>0&&state.chunks.every(c=>Number(c.id)<state.next_chunk_id),'invalid_next_chunk');
  const chunkDir=path.join(dir,'chunks');
  if(exists(chunkDir)){directory(chunkDir);const known=new Set(state.chunks.map(c=>c.file));requireThat(fs.readdirSync(chunkDir).every(f=>known.has(f)),'unindexed_chunk_or_temporary_file');}
  const artifacts=compacted?{pack:verifyIndexedPack(dir,state)}:{chunks:state.chunks.map(c=>artifact(path.join(chunkDir,c.file),c))};
  if(compacted&&exists(chunkDir))for(const c of state.chunks)if(exists(path.join(chunkDir,c.file)))artifact(path.join(chunkDir,c.file),c);
  if(state.bundle){requireThat(state.bundle.file==='final-bundle.pkm4.gz','invalid_bundle_path');artifacts.bundle=artifact(path.join(dir,state.bundle.file),state.bundle);}
  else requireThat(!exists(path.join(dir,'final-bundle.pkm4.gz')),'unindexed_bundle');
  if(state.metadata){requireThat(hash(state.metadata.id)&&state.metadata.file===state.metadata.id+'.json.gz','invalid_metadata_path');artifacts.metadata=artifact(path.join(transport,'_metadata',state.metadata.file),state.metadata);}
  const streams={};
  for(const name of Object.keys(STREAMS))streams[name]=scanStream(root,session,name);
  const batches=db.prepare('SELECT * FROM stream_batches').all(),groups=new Map();
  requireThat(!compacted||!verifyPayload,'compacted_payload_equivalence_not_proven');
  if(!compacted)for(const b of batches){
   requireThat(Object.hasOwn(streams,b.stream)&&Number.isSafeInteger(b.records)&&b.records>0,'invalid_stream_batch');
   const rows=streams[b.stream].rows;
   const lower=(sq,strict)=>{let lo=0,hi=rows.length;while(lo<hi){const mid=(lo+hi)>>>1;if(rows[mid].sq<sq||(strict&&rows[mid].sq===sq))lo=mid+1;else hi=mid;}return lo;};
   const start=lower(b.first_sq,false),end=lower(b.last_sq,true);
   requireThat(end-start===b.records&&rows[start].q===b.first_q&&rows[end-1].q===b.last_q&&rows[start].sq===b.first_sq&&rows[end-1].sq===b.last_sq,'canonical_batch_coverage_mismatch');
   if(verifyPayload){if(!groups.has(b.digest))groups.set(b.digest,[]);groups.get(b.digest).push([b.stream,rows.slice(start,end).map(r=>r.record)]);}
  }
  const verifiedJournalDigests=verifyPayload?verifyJournalDigests(db,session,groups):null;
  result={verifiedJournalDigests,schema:'lc-telemetry-offline-recovery-candidate-v1',kind:compacted?'compacted-archive-integrity-only-not-downgrade-authorization':'private-review-only-not-downgrade-authorization',revision:row.revision,databaseSha256:original,legacyState:state,artifacts,canonical:Object.fromEntries(Object.entries(streams).map(([k,v])=>[k,v.evidence])),limitations:compacted?['Exact compressed member checks only; canonical coverage and payload equivalence not proven.','Repacked archives with different indexed chunk boundaries are refused.','No automatic restore or downgrade.']:[verifyPayload?'Indexed completed journal digests matched; unindexed records and remote receipts are not proven.':'Batch ranges and counts are not full payload equivalence.','No live state, SQLite markers, or payloads are changed.','No automatic restore or downgrade; compacted sessions require separate review.']};
 }finally{try{if(db)db.close();}finally{fs.rmSync(scratch,{recursive:true,force:true});}}
 requireThat(sha(read(dbPath))===original&&read(marker,1024).toString('utf8')===markerText,'source_changed_during_review');
 for(const suffix of ['-wal','-shm','-journal'])requireThat(!exists(dbPath+suffix),'source_sidecar_changed');
 return result;
}
function writeCandidate(root,session,vault,output,options){
 root=path.resolve(root);output=path.resolve(output);
 const parent=path.dirname(output);directory(parent);
 requireThat(output!==root&&!output.startsWith(root+path.sep)&&!exists(output),'output_must_be_new_and_outside_source');
 const result=extract(root,session,vault,options);
 const fd=fs.openSync(output,'wx',0o600);
 try{fs.writeFileSync(fd,JSON.stringify(result,null,2)+'\n');fs.fsyncSync(fd);}catch(e){try{fs.unlinkSync(output);}catch{}throw e;}finally{fs.closeSync(fd);}
 return {ok:true,kind:result.kind,revision:result.revision,chunkCount:result.legacyState.chunks.length};
}
if(require.main===module){
 try{
  requireThat(process.argv.length===7&&['--offline-copy','--offline-compacted-copy','--offline-exact-journals'].includes(process.argv[2]),'usage_offline_copy_logroot_session_vault_output');
  console.log(JSON.stringify(writeCandidate(...process.argv.slice(3),{compactedReview:process.argv[2]==='--offline-compacted-copy',verifyPayload:process.argv[2]==='--offline-exact-journals'})));
 }catch(e){console.error('Offline recovery review failed. Source left unchanged. Inspect the private copy locally.');process.exitCode=1;}
}
module.exports={extract,writeCandidate};
