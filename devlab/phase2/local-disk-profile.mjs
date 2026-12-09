// Explicit local backup only, disposable synthetic files. Never open a user Vault or IDB.
import {mkdir,mkdtemp,writeFile,readFile,stat,rm} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {performance,monitorEventLoopDelay} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const core=require('../../plugin/markdown-learning-coach-6.4.1/src/snapshot-core.cjs');
const hash=v=>createHash('sha256').update(v).digest('hex');
const name=i=>'Synthetic-'+String(i).padStart(6,'0')+'.md';
const cases=[{notes:100,big:0},{notes:5000,big:0},{notes:20000,big:0},{notes:100,big:16*1024*1024}];
const summarize=arr=>{const a=[...arr].sort((a,b)=>a-b);return {median:a[Math.floor(a.length/2)],min:a[0],max:a.at(-1)};};
const args=process.argv.slice(2);
if(args[0]==='--child'){
 const [notes,big]=args.slice(1).map(Number);
 if(args.length!==3||!cases.some(c=>c.notes===notes&&c.big===big))throw Error('invalid synthetic case');
 const root=await mkdtemp(path.join(tmpdir(),'devlab-manual-disk-'));
 const vaultDir=path.join(root,'vault'),output=path.join(root,'output');
 try{
  await mkdir(vaultDir);await mkdir(output);
  const files=[],expected=new Map(),resolvedLinks={};
  for(let i=0;i<notes;i++){
   const p=name(i);const data=Buffer.from('# Synthetic '+i+'\n\n[[Synthetic concept]]\n');
   await writeFile(path.join(vaultDir,p),data,{flag:'wx'});
   const info=await stat(path.join(vaultDir,p));files.push({path:p,stat:{size:info.size}});expected.set(p,hash(data));
   resolvedLinks[p]=Object.fromEntries(Array.from({length:5},(_,j)=>[name((i+j+1)%notes),1]));
  }
  if(big){
   const p='Large-synthetic.md',data=Buffer.from('# Synthetic local backup\n'.repeat(Math.ceil(big/25)).slice(0,big).padEnd(big,'a'));
   assert.equal(data.length,big);await writeFile(path.join(vaultDir,p),data,{flag:'wx'});files.push({path:p,stat:{size:data.length}});expected.set(p,hash(data));
  }
  for(const p of ['.hidden.md','attachment.png']){await writeFile(path.join(vaultDir,p),'excluded');files.push({path:p,stat:{size:8}});}
  const lookup=p=>{if(!expected.has(p))throw Error('read outside fixture allowlist');return path.join(vaultDir,p);};
  const vault={getFiles:()=>files,getAllFolders:()=>[],adapter:{stat:async p=>{const s=await stat(lookup(p));return {size:s.size,mtime:s.mtimeMs,ctime:s.ctimeMs};}},readBinary:async file=>readFile(lookup(file.path))};
  const hist=monitorEventLoopDelay({resolution:10});hist.enable();await new Promise(r=>setTimeout(r,25));hist.reset();
  const rssBefore=process.memoryUsage().rss,cpuBefore=process.cpuUsage(),start=performance.now();
  let archive;
  try{archive=await core.captureLocal({appId:'devlab-explicit-local-fixture',version:'synthetic',vault,metadataCache:{resolvedLinks,unresolvedLinks:{}}},'vault',{directory:output});}
  finally{hist.disable();}
  const wall=performance.now()-start,cpu=process.cpuUsage(cpuBefore),rssAfter=process.memoryUsage().rss,maxRSS=process.resourceUsage().maxRSS;
  const lag=hist.count?hist.percentile(95)/1e6:null;
  // Validate separately, outside capture timer. Hash the exact decompressed stream and files.
  const compressedHash=createHash('sha256');
  for await(const chunk of createReadStream(archive.file))compressedHash.update(chunk);
  assert.equal(compressedHash.digest('hex'),archive.compressed_sha256);
  const lineHash=createHash('sha256'),seen=new Set();let edges=0,footer=false,header=false;
  const input=createReadStream(archive.file);const gz=input.pipe(createGunzip());const lines=createInterface({input:gz,crlfDelay:Infinity});
  for await(const line of lines){
   if(footer)throw Error('record after footer');const row=JSON.parse(line);
   if(row.type==='footer'){assert.equal(lineHash.digest('hex'),row.stream_sha256);assert.equal(row.counts.files,expected.size);assert.equal(row.counts.graph_edges,notes*5);footer=true;continue;}
   lineHash.update(line+'\n');
   if(row.type==='header'){assert.equal(header,false);header=true;assert.equal(row.mode,'vault');}
   else if(row.type==='file'){assert.ok(expected.has(row.path)&&!seen.has(row.path));const data=Buffer.from(row.base64,'base64');assert.equal(hash(data),expected.get(row.path));assert.equal(row.sha256,expected.get(row.path));seen.add(row.path);}
   else if(row.type==='graph_edge'){assert.ok(expected.has(row.source)&&expected.has(row.target));assert.equal(row.count,1);edges++;}
   else throw Error('unexpected record');
  }
  assert.ok(header&&footer);assert.equal(seen.size,expected.size);assert.equal(edges,notes*5);
  console.log(JSON.stringify({notes,big,verified:true,files:seen.size,edges,wall_ms:wall,cpu_us:cpu.user+cpu.system,rss_before_bytes:rssBefore,rss_after_bytes:rssAfter,process_peak_rss_kib:maxRSS,node_loop_delay_p95_ms:lag,compressed_bytes:archive.compressed_bytes,uncompressed_vault_bytes:archive.counts.vault_bytes}));
 }finally{await rm(root,{recursive:true,force:true});}
}else{
 if(args.length)throw Error('no external fixture arguments accepted');
 const rows=[];
 for(const c of cases){
  const passes=[];
  for(let i=0;i<5;i++){
   const x=spawnSync(process.execPath,[import.meta.filename,'--child',String(c.notes),String(c.big)],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
   if(x.error||x.status!==0)throw Error('synthetic child failed: '+(x.error?.message||x.stderr.slice(0,2000)));
   const row=JSON.parse(x.stdout);assert.equal(row.verified,true);passes.push(row);
  }
  const metrics={};
  for(const key of ['wall_ms','cpu_us','rss_before_bytes','rss_after_bytes','process_peak_rss_kib','node_loop_delay_p95_ms','compressed_bytes','uncompressed_vault_bytes']){const values=passes.map(p=>p[key]).filter(Number.isFinite);metrics[key]=values.length?summarize(values):null;}
  rows.push({...c,repeats:passes.length,metrics,passes});
 }
 console.log('DEVLAB_LOCAL_DISK '+JSON.stringify({synthetic:true,scope:'explicit manual local backup, real temporary files and archive; capture wall excludes fixture generation and post-capture integrity verification; separate fresh child per pass; file caches not flushed; peak RSS includes fixture setup; Node loop delay not Renderer',node:process.version,platform:process.platform,rows}));
}
