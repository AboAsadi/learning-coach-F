import vm from 'node:vm';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Isolated synthetic lab required');
const root=fileURLToPath(new URL('../',import.meta.url));
const src=path.join(root,'plugin/markdown-learning-coach-6.4.1/src');
const report=path.join(root,'.devlab-reports');
mkdirSync(report,{recursive:true});
const results=[];
function getClass(file,name){
 const ctx=vm.createContext({console:{warn(){},error(){},info(){}},require(id){if(id==='obsidian')return {normalizePath:x=>x};throw Error('Unexpected dependency in isolated audit: '+id);}});
 vm.runInContext(readFileSync(path.join(src,file),'utf8')+'\nglobalThis.AuditClass='+name+';',ctx,{timeout:1000,filename:file});
 return ctx.AuditClass;
}
async function check(title,work){
 try{
  const actions=await work();
  results.push({title,passed:actions.length===0,status:actions.length?'FAIL':'PASS',actions,scope:'Startup dispatch only; downstream authorization not tested'});
 }catch{results.push({title,passed:false,status:'ERROR',actions:[],scope:'Audit could not run; not a pass'});}
}
await check('No explicit consent: recorder startup must not start collection or enrollment',async()=>{
 const Recorder=getClass('94-embedded-recorder.js','EmbeddedSchoolResearchRecorder');
 const actions=[];
 const owner={app:{plugins:{enabledPlugins:new Set()}},manifest:{id:'synthetic'},data:{},saveQueued:async()=>{}};
 const r=new Recorder(owner);
 r.layoutReady=true;r.unloading=false;r.startPromise=null;
 r.migrateLegacyLogsIfNeeded=async()=>{};
 r.telemetry={settings:{},isLogging:false,isStopping:false,
  startPendingRetryWorker(){actions.push('retry-worker');},
  async ensureUploadCredential(){actions.push('enrollment');},
  startClientStatusHeartbeat(){actions.push('heartbeat');},
  async reportPluginStatus(){actions.push('status-report');},
  async startLogging(){actions.push('start-logging');}};
 await r.startAutomaticLogging();
 await new Promise(resolve=>setImmediate(resolve));
 return actions;
});
await check('No explicit consent: Snapshot startup must not dispatch automatic capture',async()=>{
 const Manager=getClass('96-snapshot-ui.js','VaultSnapshotManager');
 const actions=[];
 const synthetic={plugin:{data:{},settings:{}},autoBackup:{async start(){actions.push('automatic-snapshot-start');}}};
 await Manager.prototype.startAutomatic.call(synthetic);
 return actions;
});
for(const [i,result] of results.entries()){
 writeFileSync(path.join(report,'90'+i+'-consent-audit.json'),JSON.stringify(result,null,2));
 console.log('[consent audit] '+result.status+': '+result.title+'; '+result.actions.join(', '));
}
writeFileSync(path.join(report,'consent-audit.json'),JSON.stringify({schema:1,results},null,2));
if(results.some(r=>!r.passed))process.exitCode=2;
