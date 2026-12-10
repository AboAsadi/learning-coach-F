import os from 'node:os';
import path from 'node:path';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {Worker} from 'node:worker_threads';
import {spawn,execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const sha=value=>createHash('sha256').update(value).digest('hex');
async function cpuLoad(ms,workers=Math.max(1,Math.min(2,os.availableParallelism()))){
 const shared=new SharedArrayBuffer(4),flag=new Int32Array(shared);
 const source="const {workerData,parentPort}=require('node:worker_threads');const stop=new Int32Array(workerData);let n=0;while(Atomics.load(stop,0)===0){n=(n+1)>>>0;}parentPort.postMessage(n);";
 const pool=Array.from({length:workers},()=>new Worker(source,{eval:true,workerData:shared}));
 await delay(ms);Atomics.store(flag,0,1);await Promise.all(pool.map(w=>w.terminate()));
 return {workers,wallMs:ms};
}
async function memoryLoad(bytes){
 const before=process.memoryUsage().rss,buffer=Buffer.alloc(bytes);
 for(let i=0;i<buffer.length;i+=4096)buffer[i]=0x5a;
 const touched=buffer.length,after=process.memoryUsage().rss;
 return {allocatedBytes:touched,rssBefore:before,rssAfter:after,rssDelta:after-before,checksum:buffer[0]+buffer[buffer.length-1]};
}
async function workload(root,count,prefix='0'){
 const start=performance.now();let bytes=0;
 for(let i=0;i<count;i++){
  const value='# synthetic '+i+'\n\n'+('markdown content '.repeat(64))+i;
  const digest=sha(value),file=path.join(root,'work-'+prefix+'-'+i+'.md');
  await writeFile(file,value,{flag:'wx'});const read=await readFile(file,'utf8');
  if(sha(read)!==digest)throw new Error('synthetic_workload_integrity');
  bytes+=Buffer.byteLength(value);
 }
 return {operations:count,bytes,wallMs:performance.now()-start};
}
async function slowDisk(root,count=12,latencyMs=20){
 const start=performance.now();let bytes=0;
 for(let i=0;i<count;i++){
  await delay(latencyMs);const data=Buffer.alloc(4096,i),file=path.join(root,'slow-'+i+'.bin');
  await writeFile(file,data,{flag:'wx'});const read=await readFile(file);
  if(!read.equals(data))throw new Error('slow_disk_integrity');bytes+=data.length;
 }
 return {operations:count,bytes,injectedLatencyMs:latencyMs,wallMs:performance.now()-start,physicalDiskClaim:false};
}
async function quotaDisk(){
 const limit=64*1024;let used=0;const writes=[];
 async function write(data){
  if(used+data.length>limit){const e=new Error('synthetic disk quota exceeded');e.code='ENOSPC';throw e;}
  used+=data.length;writes.push(data.length);return used;
 }
 await write(Buffer.alloc(48*1024));
 let code=null;try{await write(Buffer.alloc(32*1024));}catch(e){code=e.code;}
 if(code!=='ENOSPC'||used!==48*1024)throw new Error('quota_enospc_not_enforced');
 return {quotaBytes:limit,usedBytes:used,writeOperations:writes.length,error:code,hostDiskFilled:false};
}
async function offlineCheck(){
 if(process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw new Error('offline_test_requires_network_isolated_container');
 const interfaces=Object.values(os.networkInterfaces()).flat().filter(x=>x&&!x.internal);
 if(interfaces.length!==0)throw new Error('offline_container_has_non_loopback_interface');
 let failed=false,reason='';
 try{await fetch('https://example.com',{signal:AbortSignal.timeout(1500)});}catch(e){failed=true;reason=String(e.cause?.code||e.name||'network_error');}
 if(!failed)throw new Error('offline_network_was_reachable');
 return {networkIsolated:true,nonLoopbackInterfaces:interfaces.length,externalFetchBlocked:true,reason};
}
async function sleepResume(){
 if(process.platform==='win32')return {supported:false,reason:'SIGSTOP/SIGCONT unavailable on Windows',wholeSystemSleep:false};
 const child=spawn(process.execPath,['-e',"process.on('SIGCONT',()=>process.stdout.write('RESUMED\\n'));process.stdout.write('READY\\n');setInterval(()=>{},1000);"],{stdio:['ignore','pipe','ignore']});
 const rl=createInterface({input:child.stdout});let readyResolve,resumeResolve;
 const ready=new Promise(r=>readyResolve=r),resumed=new Promise(r=>resumeResolve=r);
 rl.on('line',line=>{if(line==='READY')readyResolve();if(line==='RESUMED')resumeResolve();});
 try{
  await Promise.race([ready,delay(5000).then(()=>{throw new Error('resume_child_not_ready');})]);
  const start=performance.now();child.kill('SIGSTOP');await delay(200);child.kill('SIGCONT');
  await Promise.race([resumed,delay(5000).then(()=>{throw new Error('resume_child_not_resumed');})]);
  const wallMs=performance.now()-start;child.kill('SIGTERM');await once(child,'exit');
  return {supported:true,pausedMs:wallMs,processResumed:true,wholeSystemSleep:false};
 }finally{rl.close();if(child.exitCode===null&&child.signalCode===null)child.kill('SIGKILL');}
}
async function unexpectedShutdown(root){
 const journal=path.join(root,'synthetic-journal.jsonl');
 const code="const fs=require('node:fs');const p=process.argv[1];let n=0;const timer=setInterval(()=>{n++;fs.appendFileSync(p,JSON.stringify({seq:n,checksum:String(n*7919)})+'\\n');console.log('ROW '+n);if(n>=20)clearInterval(timer);},20);";
 const child=spawn(process.execPath,['-e',code,journal],{stdio:['ignore','pipe','ignore']});
 const rl=createInterface({input:child.stdout});let killed=false;
 const done=once(child,'exit');
 rl.on('line',line=>{if(line==='ROW 5'&&!killed){killed=true;child.kill('SIGKILL');}});
 const [exitCode,signal]=await Promise.race([done,delay(5000).then(()=>{child.kill('SIGKILL');throw new Error('crash_fixture_timeout');})]);
 rl.close();if(!killed||signal!=='SIGKILL')throw new Error('synthetic_crash_not_injected');
 const lines=(await readFile(journal,'utf8')).trim().split('\n').filter(Boolean),rows=lines.map(x=>JSON.parse(x));
 if(rows.length!==5||rows.some((r,i)=>r.seq!==i+1||r.checksum!==String(r.seq*7919)))throw new Error('journal_recovery_mismatch');
 return {injectedSignal:'SIGKILL',durableRecords:rows.length,recoveredLastSequence:rows.at(-1).seq,exitCode,hostShutdown:false};
}
async function runnerInfo(){
 let cgroup={cpuCores:null,memoryBytes:null,source:null};
 try{
  const cpu=(await readFile('/sys/fs/cgroup/cpu.max','utf8')).trim().split(/\s+/);
  const memory=(await readFile('/sys/fs/cgroup/memory.max','utf8')).trim();
  if(cpu[0]!=='max'&&Number(cpu[1])>0)cgroup.cpuCores=Number(cpu[0])/Number(cpu[1]);
  if(memory!=='max')cgroup.memoryBytes=Number(memory);
  cgroup.source='cgroup-v2';
 }catch{}
 let storageDevices=[];if(process.platform==='linux'){try{storageDevices=execFileSync('lsblk',['-dn','-o','NAME,ROTA'],{encoding:'utf8'}).trim().split('\n').filter(Boolean).map(line=>{const [name,rota]=line.trim().split(/\s+/);return {name,rotational:rota==='1'};});}catch{}}
 return {platform:process.platform,arch:process.arch,availableCpus:os.availableParallelism(),reportedCpus:os.cpus().length,totalRamBytes:os.totalmem(),freeRamBytes:os.freemem(),cgroup,storageDevices};
}
const PROFILES={
 'very-low':{cpu:2,ramMiB:4096,container:true},
 low:{cpu:2,ramMiB:8192},
 medium:{cpu:4,ramMiB:8192,container:true},
 high:{cpu:4,ramMiB:16384},
 'very-high':{cpu:8,ramMiB:32768}
};
async function assertProfile(profile,info){
 const p=PROFILES[profile];if(!p)throw new Error('unknown_hardware_profile');
 if(p.container){
  if(info.availableCpus<p.cpu||info.totalRamBytes<p.ramMiB*1024*1024*.90)throw new Error('host_capacity_below_profile');
  if(!info.cgroup.cpuCores||Math.abs(info.cgroup.cpuCores-p.cpu)>0.05)throw new Error('cpu_cgroup_limit_mismatch');
  if(!info.cgroup.memoryBytes||Math.abs(info.cgroup.memoryBytes-p.ramMiB*1024*1024)>1024*1024)throw new Error('memory_cgroup_limit_mismatch');
 }else{
  if(info.availableCpus<p.cpu)throw new Error('runner_cpu_capacity_insufficient');
  if(info.totalRamBytes<p.ramMiB*1024*1024*.90)throw new Error('runner_memory_capacity_insufficient');
  if(profile==='very-high'&&!info.storageDevices.some(x=>/^nvme/.test(x.name)&&!x.rotational))throw new Error('nvme_device_not_detected');
 }
}
export async function runScenario(scenario,{profile=null,memoryMiB=128,latencyMs=20}={}){
 const root=await mkdtemp(path.join(tmpdir(),'devlab-phase6-'));const start=performance.now();
 try{
  const info=await runnerInfo();if(profile)await assertProfile(profile,info);
  let result={};
  if(scenario==='idle'){
   const before=process.cpuUsage(),rss=process.memoryUsage().rss;await delay(300);
   const cpu=process.cpuUsage(before);result={idleMs:300,cpuUserUs:cpu.user,cpuSystemUs:cpu.system,rssBeforeBytes:rss,rssAfterBytes:process.memoryUsage().rss};
  }else if(scenario==='normal-usage')result=await workload(root,20);
  else if(scenario==='heavy-usage'){
   const groups=await Promise.all(Array.from({length:4},(_,group)=>workload(root,20,'g'+group)));
   result={groups:groups.length,operations:groups.reduce((n,x)=>n+x.operations,0),bytes:groups.reduce((n,x)=>n+x.bytes,0),wallMs:Math.max(...groups.map(x=>x.wallMs))};
  }else if(scenario==='cpu-contention'){
   const load=cpuLoad(350);const work=workload(root,20);const [cpu,io]=await Promise.all([load,work]);result={cpu,work:io};
  }else if(scenario==='memory-pressure')result=await memoryLoad(memoryMiB*1024*1024);
  else if(scenario==='slow-disk')result=await slowDisk(root,12,latencyMs);
  else if(scenario==='low-disk-space')result=await quotaDisk();
  else if(scenario==='offline')result=await offlineCheck();
  else if(scenario==='background-plugins'){
   const [cpu,disk,memory]=await Promise.all([cpuLoad(350),slowDisk(root,8,latencyMs),memoryLoad(memoryMiB*1024*1024)]);
   result={cpu,disk,memory,syntheticBackgroundPlugins:3};
  }else if(scenario==='sleep-resume')result=await sleepResume();
  else if(scenario==='unexpected-shutdown')result=await unexpectedShutdown(root);
  else throw new Error('unknown_scenario');
  return {synthetic:true,scenario,profile,wallMs:performance.now()-start,runner:info,result,scope:'synthetic DevLab process workload; not a whole-machine hardware benchmark'};
 }finally{await rm(root,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2),get=k=>{const i=args.indexOf('--'+k);return i<0?null:args[i+1];};
 const scenario=get('scenario'),profile=get('profile'),memoryMiB=Number(get('memory-mib')||128),latencyMs=Number(get('latency-ms')||20);
 if(!scenario)throw new Error('Usage: node scenario-runner.mjs --scenario NAME [--profile PROFILE]');
 const result=await runScenario(scenario,{profile,memoryMiB,latencyMs});
 const line='DEVLAB_PHASE6 '+JSON.stringify(result);console.log(line);
 if(process.env.GITHUB_STEP_SUMMARY)await (await import('node:fs/promises')).appendFile(process.env.GITHUB_STEP_SUMMARY,'\nJSON result:\n'+JSON.stringify(result,null,2)+'\n');
}
