// Explicit local-only synthetic backup and graph fixtures. No recorder, IDB, or uploader.
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
const hash=v=>createHash('sha256').update(v).digest('hex');
const name=i=>'Synthetic-'+String(i).padStart(6,'0')+'.md';
function graphFixture(n){
 const resolvedLinks={};
 for(let i=0;i<n;i++)resolvedLinks[name(i)]=Object.fromEntries(Array.from({length:5},(_,j)=>[name((i+j+1)%n),1]));
 resolvedLinks['.hidden.md']={[name(0)]:1};
 resolvedLinks[name(0)]['invalid-zero']=0;
 return {resolvedLinks,unresolvedLinks:{}};
}
export function localGraphWork(core,n){
 const graph=graphFixture(n),rows=core.graphSnapshotRecords({metadataCache:graph});
 if(rows.length!==n*5||rows.some(r=>r.source==='.hidden.md'||r.count!==1||r.kind!=='resolved'))throw Error('synthetic graph mismatch');
 return {nodes:n,expected_edges:n*5,observed_edges:rows.length};
}
export async function localBackupWork(core,n){
 const directory=await mkdtemp(path.join(tmpdir(),'devlab-explicit-backup-'));
 const content=new Map(Array.from({length:n},(_,i)=>[name(i),Buffer.from('# Synthetic note '+i+'\n\n[[Synthetic concept]]\n')]));
 content.set('.hidden.md',Buffer.from('excluded synthetic fixture'));content.set('attachment.png',Buffer.from('excluded synthetic fixture'));
 const statFor=p=>({size:content.get(p).length,mtime:100,ctime:100});
 const files=[...content.keys()].map(p=>({path:p,stat:statFor(p)}));
 const vault={getFiles:()=>files,getAllFolders:()=>[],adapter:{stat:async p=>statFor(p)},readBinary:async file=>Buffer.from(content.get(file.path))};
 try{
  // Mode is deliberately explicit manual local vault export; no recovery or automatic sync.
  const result=await core.captureLocal({appId:'devlab-synthetic-only',version:'synthetic',vault,metadataCache:graphFixture(n)},'vault',{directory});
  const compressed=await readFile(result.file);
  if(hash(compressed)!==result.compressed_sha256)throw Error('archive hash mismatch');
  const raw=gunzipSync(compressed).toString('utf8'),lines=raw.trimEnd().split('\n'),rows=lines.map(JSON.parse);
  const footer=rows.at(-1),fileRows=rows.filter(r=>r.type==='file'),edges=rows.filter(r=>r.type==='graph_edge');
  if(footer.type!=='footer'||hash(lines.slice(0,-1).join('\n')+'\n')!==footer.stream_sha256||fileRows.length!==n||edges.length!==n*5||result.counts.files!==n)throw Error('synthetic archive structure mismatch');
  const seen=new Set();
  for(const row of fileRows){
    if(!/^Synthetic-\d{6}\.md$/.test(row.path)||seen.has(row.path)||!content.has(row.path))throw Error('unexpected or duplicate archive path');
    seen.add(row.path);const data=Buffer.from(row.base64,'base64');
    if(!data.equals(content.get(row.path))||hash(data)!==row.sha256)throw Error('archive file mismatch');
  }
  return {files:n,edges:edges.length,uncompressed_vault_bytes:result.counts.vault_bytes,excluded_files:2,verified:true};
 }finally{await rm(directory,{recursive:true,force:true});}
}
// Functional privacy-scope check only, no profiling or access to File Recovery.
export function checkScope(core){
 const base='/devlab-synthetic/vault',data='synthetic';
 const rows=[{path:base+'/allowed.md',ts:1,data},{path:'/devlab-synthetic/other/note.md',ts:2,data},{path:base+'/.hidden.md',ts:3,data},{path:base+'/image.png',ts:4,data},{path:'relative.md',ts:5,data}];
 const s=core.inspectRecoveryRows(rows,base,{allowRelative:false}).stats;
 if(s.included!==1||s.excluded_outside_vault_or_hidden!==2||s.ignored_non_native_records!==1||s.ambiguous_unscoped_relative_paths!==1)throw Error('scope fixture failed');
 return {included:1,outside_or_hidden_excluded:2,non_native_excluded:1,unverified_relative_excluded:1};
}
