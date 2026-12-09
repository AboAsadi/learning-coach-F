// Explicit allowlist of reviewed offline learning and local metadata primitives.
// Do NOT load main.js, Obsidian, recorder, snapshot capture, or network code.
import {mkdir,mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {profileWorkload,writeProfileReports} from './helpers/node-profiler.mjs';
import {hostConditions} from './helpers/system-metrics.mjs';
import {localGraphWork,localBackupWork,checkScope} from './local-backup-fixtures.mjs';
const require=createRequire(import.meta.url);
const src=path.resolve(import.meta.dirname,'../../plugin/markdown-learning-coach-6.4.1/src');
const [dest,...extra]=process.argv.slice(2);
if(!dest||extra.length)throw Error('Usage: node devlab/phase2/profile-modules.mjs NEW_OUTPUT');
const out=path.resolve(dest);await mkdir(out);
const coreText=await readFile(path.join(src,'00-runtime-and-core.js'),'utf8');
const start=coreText.indexOf("'use strict';");
const end=coreText.indexOf('return module.exports; })();',start);
if(start<0||end<=start||!coreText.slice(start,end).includes('module.exports = { DEFAULT_SETTINGS'))throw Error('learning core boundary changed; review required');
const pure=vm.runInNewContext('(function(){const module={exports:{}};\n'+coreText.slice(start,end)+'\nreturn module.exports;})()',Object.create(null),{filename:'learning-core.js',timeout:2000,contextCodeGeneration:{strings:false,wasm:false}});
if(typeof pure.validateLesson!=='function'||typeof pure.DemoBuffer!=='function')throw Error('missing reviewed exports');
const local=require(path.join(src,'operational-sqlite.cjs'));
const backupCore=require(path.join(src,'snapshot-core.cjs'));
const {WindowStats}=require(path.join(src,'performance-monitor.cjs'));
const updaterSandbox={module:{exports:{}},URL};
vm.runInNewContext(await readFile(path.join(src,'08-auto-updater-core.js'),'utf8'),updaterSandbox,{filename:'updater-core.js',timeout:2000,contextCodeGeneration:{strings:false,wasm:false}});
const updater=updaterSandbox.module.exports;
if(!Array.isArray(updater.ALLOWED_FILES)||typeof updater.validateReleasePayload!=='function')throw Error('reviewed updater exports missing');
const checksum=s=>createHash('sha256').update(s).digest('hex');
const sourceDigests=Object.fromEntries(await Promise.all(['00-runtime-and-core.js','operational-sqlite.cjs','performance-monitor.cjs','08-auto-updater-core.js','snapshot-core.cjs'].map(async name=>[name,checksum(await readFile(path.join(src,name)))])));
const text='## Synthetic heading\n\n- [ ] Synthetic task\n\n[[Synthetic concept]]\n\n> [!question]\n> What is a synthetic question?\n\n'.repeat(20);
function learningValidation(){
 let passed=0;
 for(let i=0;i<2000;i++){if(pure.validateLesson('headings',text).complete)passed++;if(pure.validateLesson('headings','no heading here').complete)throw Error('invalid fixture accepted');}
 if(passed!==2000)throw Error('heading fixture failed');return {validations:4000,passed,fixture_chars:text.length};
}
function learningDemo(){
 const b=new pure.DemoBuffer();for(let i=0;i<1200;i++)b.replaceRange('synthetic line\n',b.getCursor());
 if(b.getValue()!=='synthetic line\n'.repeat(1200))throw Error('demo output mismatch');
 return {operations:1200,output_chars:b.getValue().length};
}
function monitorStats(){
 const s=new WindowStats();for(let i=0;i<100000;i++)s.add(i%100);
 const r=s.report();if(r.count!==100000||r.recent_samples!==256||r.max_ms!==99)throw Error('stats output mismatch');
 return {operations:r.count,recent_samples:r.recent_samples,mean_ms:r.mean_ms};
}
async function sqliteMetadata(){
 if(!local.runtime())throw Error('node:sqlite unavailable; no fallback or fake result');
 const dir=await mkdtemp(path.join(tmpdir(),'devlab-neutral-db-'));const file=path.join(dir,'fixture.sqlite');let db;
 try{
  await local.publish(file,'CREATE TABLE items(id INTEGER PRIMARY KEY, label TEXT NOT NULL)',()=>{});
  db=await local.openExisting(file);const insert=db.prepare('INSERT INTO items(id,label) VALUES (?,?)');
  for(let batch=0;batch<10;batch++)local.tx(db,()=>{for(let i=0;i<100;i++){const id=batch*100+i;insert.run(id,'fixture-'+id);}});
  const get=db.prepare('SELECT label FROM items WHERE id=?');let found=0;
  for(let i=0;i<1000;i++)if(get.get(i)?.label==='fixture-'+i)found++;
  if(found!==1000||db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('synthetic database mismatch');
  return {inserted:1000,lookups:1000,found,integrity:'ok'};
 }finally{db?.close();await rm(dir,{recursive:true,force:true});}
}
function updaterValidation(){
 const options={pluginId:'synthetic-fixture',channel:'stable',baseUrl:'https://fixture.invalid',currentMinAppVersion:'1.7.2'};
 const payload={plugin_id:options.pluginId,channel:'stable',version:'9.0.0',release_id:'synthetic-9',rollback:false,min_app_version:'1.7.2',rollout:{percentage:100,salt:'synthetic-only'},files:updater.ALLOWED_FILES.map(path=>({path,size:10,sha256:'a'.repeat(64),url:'/releases/9.0.0/'+path}))};
 const rejected={...payload,files:payload.files.map((f,i)=>i===0?{...f,url:'https://wrong.invalid/releases/9.0.0/'+f.path}:f)};
 for(let i=0;i<2000;i++){
   if(!updater.validateReleasePayload(payload,options).ok||updater.validateReleasePayload(rejected,options).ok)throw Error('release validation mismatch');
 }
 return {accepted:2000,rejected:2000,network_requests:0};
}
const scopeCheck=checkScope(backupCore);
console.log('DEVLAB_SCOPE_CHECK '+JSON.stringify(scopeCheck));
const workloads={'local-manual-graph-5000':()=>localGraphWork(backupCore,5000),'explicit-local-backup-100':()=>localBackupWork(backupCore,100),'updater-manifest-validation':updaterValidation,'learning-validation':learningValidation,'learning-demo':learningDemo,'local-sqlite-metadata':sqliteMetadata,'monitor-window-statistics':monitorStats};
await writeFile(path.join(out,'environment.json'),JSON.stringify({synthetic:true,node:process.version,host:hostConditions(),source_sha256:sourceDigests,harness_commit:'b1bb69c0b0e42a4eff4ad5c620ee37425f8d979b',scope:'allowlisted actual source primitives in Node; not full Obsidian or full module attribution'},null,2));
const rows=[];
for(const [name,work] of Object.entries(workloads)){
 const expected=JSON.stringify(await work());const reports=[];
 for(const mode of ['plain','cpu','plain','allocation','plain','trace','plain','plain']){
  const result=await profileWorkload(work,{mode});if(JSON.stringify(result.result)!==expected)throw Error('profile pass output differs: '+name);
  reports.push(result);
 }
 await writeProfileReports(out,name,reports);
 const plain=reports.filter(r=>r.mode==='plain').map(r=>r.wall_ms).sort((a,b)=>a-b);
 const row={workload:name,plain_runs:plain.length,wall_median_ms:plain[2],wall_min_ms:plain[0],wall_max_ms:plain[4],cpu_samples:reports.find(r=>r.cpu).cpu.sample_count};
 rows.push(row);console.log('DEVLAB_MODULE_PROFILE '+JSON.stringify(row));
}
await writeFile(path.join(out,'summary.json'),JSON.stringify({synthetic:true,scope:'descriptive independent primitive workloads; do not rank total plugin share',rows},null,2));
