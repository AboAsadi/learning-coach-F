#!/usr/bin/env node
'use strict';
// Build a disposable legacy-format candidate from a frozen SYNTHETIC logRoot.
// Never installs a plugin, opens a live DB, or writes into the source.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {extract}=require('./export-telemetry-offline.cjs');
const MAX_FILE=128*1024*1024,MAX_TOTAL=256*1024*1024,MAX_ENTRIES=10000;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function check(x,code){if(!x)throw Error(code);}
function inside(root,p){const rel=path.relative(root,p);return rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel));}
function exists(p){try{fs.lstatSync(p);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
function directory(p){check(fs.lstatSync(p).isDirectory()&&fs.realpathSync(p)===p,'unsafe_directory');}
function inventory(root){
 directory(root);const result=[];let total=0;
 function walk(dir,depth){
  check(depth<=24,'tree_depth_limit');
  for(const name of fs.readdirSync(dir).sort()){
   const p=path.join(dir,name),s=fs.lstatSync(p),rel=path.relative(root,p);
   check(result.length<MAX_ENTRIES&&!s.isSymbolicLink()&&fs.realpathSync(p)===p,'unsafe_entry_or_count_limit');
   if(s.isDirectory()){result.push({path:rel,kind:'directory'});walk(p,depth+1);continue;}
   check(s.isFile()&&s.size<=MAX_FILE,'unsupported_or_large_file');total+=s.size;check(total<=MAX_TOTAL,'synthetic_copy_size_limit');
   const b=fs.readFileSync(p);check(b.length===s.size,'source_changed');result.push({path:rel,kind:'file',bytes:b.length,sha256:sha(b)});
  }
 }
 walk(root,0);return result;
}
function writeNew(p,b){const fd=fs.openSync(p,'wx',0o600);try{fs.writeFileSync(fd,b);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}}
function copyInventory(src,dst,entries,changes=new Map()){
 fs.mkdirSync(dst,{mode:0o700});
 for(const e of entries){
  if(changes.has(e.path)&&changes.get(e.path)===null)continue;
  const p=path.join(dst,e.path);
  if(e.kind==='directory'){fs.mkdirSync(p,{mode:0o700});continue;}
  const bytes=fs.readFileSync(path.join(src,e.path));
  check(bytes.length===e.bytes&&sha(bytes)===e.sha256,'source_changed_during_copy');
  writeNew(p,changes.get(e.path)??bytes);
 }
}
function build(source,vault,output,{includeCompacted=false}={}){
 source=path.resolve(source);output=path.resolve(output);directory(source);directory(path.dirname(output));
 check(!inside(source,output)&&!inside(output,source)&&!exists(output),'output_must_be_new_and_outside_source');
 const original=inventory(source),transport=path.join(source,'.transport-v4');directory(transport);
 const sessions=fs.readdirSync(transport).sort().filter(n=>n!=='_metadata');
 check(sessions.length>0&&sessions.length<=100,'session_count_limit');
 const changes=new Map(),reports=[];
 for(const id of sessions){
  check(/^[A-Za-z0-9._-]{1,200}$/.test(id)&&id!=='.'&&id!=='..','invalid_session');
  const dir=path.join(transport,id);directory(dir);
  let review;
  try{review=extract(source,id,vault,{verifyPayload:true});}
  catch(e){
   if(!includeCompacted||e.message!=='compacted_session_requires_separate_archive_review')throw e;
   review=extract(source,id,vault,{compactedReview:true});
  }
  // For compacted sessions keep the verified original pack, bundle and metadata.
  // Never synthesize canonical JSONL or change ACKs from lossy codec output.
  const rel=path.relative(source,dir),marker=path.join(rel,'state.json'),db=path.join(rel,'state.sqlite3');
  check(original.some(e=>e.path===marker&&e.kind==='file')&&original.some(e=>e.path===db&&e.sha256===review.databaseSha256),'source_inventory_mismatch');
  changes.set(marker,Buffer.from(JSON.stringify(review.legacyState)+'\n'));changes.set(db,null);
  reports.push({session:id,revision:review.revision,mode:review.legacyState.local_storage?.compacted===true?'compacted-archive-byte-preserved':'exact-indexed-journals',verifiedJournalDigests:review.verifiedJournalDigests,stateSha256:sha(changes.get(marker)),originalDatabaseSha256:review.databaseSha256,artifacts:review.artifacts});
 }
 // Refuse unknown SQLite stores/markers anywhere in the candidate rather than
 // accidentally opening them with a legacy runtime. Frozen backups stay in snapshot.
 for(const e of original.filter(e=>e.kind==='file')){
  if(/(?:\.sqlite3?|\.db)(?:-(?:wal|shm|journal))?$/i.test(e.path))check(changes.get(e.path)===null,'unreviewed_database');
  if(/^wal-.*\.json$/i.test(path.basename(e.path)))throw Error('unreviewed_raw_journal');
 }
 fs.mkdirSync(output,{mode:0o700});
 try{
  const snapshot=path.join(output,'source-snapshot'),legacy=path.join(output,'legacy-logRoot');
  copyInventory(source,snapshot,original);assert.deepEqual(inventory(snapshot),original,'snapshot_verification_failed');
  copyInventory(snapshot,legacy,original,changes);
  const expected=original.filter(e=>changes.get(e.path)!==null).map(e=>changes.has(e.path)?{...e,bytes:changes.get(e.path).length,sha256:sha(changes.get(e.path))}:e);
  assert.deepEqual(inventory(legacy),expected,'legacy_inventory_verification_failed');
  assert.deepEqual(inventory(source),original,'source_changed_during_build');
  const report={kind:'synthetic-legacy-candidate-not-downgrade-authorization',sourceInventorySha256:sha(JSON.stringify(original)),legacyInventorySha256:sha(JSON.stringify(expected)),sessions:reports,limitations:['Only frozen, migrated Telemetry sessions accepted. Compacted sessions require explicit opt-in and exact indexed pack validation.','Compacted archive bytes are retained; canonical JSONL and original journal digests cannot be reconstructed or claimed equivalent.','No actual 6.2.2 runtime or remote receipt reconciliation tested.','Recovery and Snapshot stores are outside this tool.','Do not install or upload this output.']};
  writeNew(path.join(output,'review.json'),JSON.stringify(report,null,2)+'\n');
  writeNew(path.join(output,'COMPLETE'),sha(fs.readFileSync(path.join(output,'review.json')))+'\n');
  return {ok:true,kind:report.kind,sessions:reports.length,verifiedJournalDigests:reports.reduce((n,r)=>n+(r.verifiedJournalDigests??0),0),compactedSessions:reports.filter(r=>r.mode==='compacted-archive-byte-preserved').length,sourceUnchanged:true};
 }catch(e){fs.rmSync(output,{recursive:true,force:true});throw e;}
}
if(require.main===module){
 try{check(process.argv.length===6&&['--synthetic-copy','--synthetic-copy-with-compacted'].includes(process.argv[2]),'usage');console.log(JSON.stringify(build(...process.argv.slice(3),{includeCompacted:process.argv[2]==='--synthetic-copy-with-compacted'})));}
 catch(e){console.error('Synthetic legacy candidate refused; inspect the local copy.');process.exitCode=1;}
}
module.exports={build};
