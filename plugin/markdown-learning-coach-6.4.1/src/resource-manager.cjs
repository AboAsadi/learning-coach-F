'use strict';
// Local educational resources only. No recorder, automatic snapshots, uploads,
// data persistence, or scheduling of correctness-critical operations.
const {performance}=require('node:perf_hooks');
const os=require('node:os');
const kinds=Object.freeze(['education_cpu','education_io','education_worker']);
const now=()=>performance.now();
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const error=code=>Object.assign(new Error(code),{code});
const limits=Object.freeze({concurrency:2,cpu:1,io:1,queue:32,workers:1,cacheEntries:32,memoryBytes:8*1024*1024,pollMs:100,maxWaitMs:5000,freeRatio:.08,systemCpuRatio:.90,lagMs:40});
function options(overrides={}){
 const x={...limits,...overrides};
 for(const k of Object.keys(overrides))if(!Object.hasOwn(limits,k))throw error('unknown_resource_limit');
 for(const [k,min,max] of [['concurrency',1,4],['cpu',1,4],['io',1,4],['queue',1,128],['workers',1,2],['cacheEntries',1,128],['memoryBytes',1024,64*1024*1024],['pollMs',20,1000],['maxWaitMs',20,60000]])if(!integer(x[k],min,max))throw error('invalid_resource_limit');
 if(!finite(x.freeRatio)||x.freeRatio>1||!finite(x.systemCpuRatio)||x.systemCpuRatio>1||!finite(x.lagMs)||x.lagMs>1000||x.cpu>x.concurrency||x.io>x.concurrency||x.workers>x.cpu)throw error('invalid_resource_policy');
 return Object.freeze(x);
}
class PerformanceMonitor {
 constructor(clock=now){this.clock=clock;this.stats=Object.fromEntries(['interactive',...kinds].map(k=>[k,{count:0,failed:0,total_ms:0,max_ms:0}]));}
 begin(kind){const s=this.stats[kind];if(!s)throw error('unknown_resource_kind');const t=this.clock();let done=false;return failed=>{if(done)return;done=true;const ms=Math.max(0,this.clock()-t);s.count++;s.total_ms+=ms;s.max_ms=Math.max(s.max_ms,ms);if(failed)s.failed++;};}
 report(){return Object.fromEntries(Object.entries(this.stats).map(([k,s])=>[k,{...s,mean_ms:s.count?s.total_ms/s.count:null}]));}
}
class SystemPressureMonitor {
 constructor(policy,{clock=now,system=os,proc=process}={}){this.policy=policy;this.clock=clock;this.system=system;this.proc=proc;this.last=null;this.cpuBaseline=null;this.hostCpuBaseline=null;}
 sample(lag=null){
  let free=null,total=null,cpu=null,rss=null,heap=null,hostCpu=null;
  try{const t=this.system.totalmem(),f=this.system.freemem();if(finite(t)&&t>0&&finite(f)&&f<=t){free=f;total=t;}}catch{}
  try{
   const t=this.clock(),u=this.proc.cpuUsage(),mem=this.proc.memoryUsage();
   rss=finite(mem.rss)?mem.rss:null;heap=finite(mem.heapUsed)?mem.heapUsed:null;
   const us=u.user+u.system;
   if(finite(us)){
    if(!this.cpuBaseline)this.cpuBaseline={t,us};
    else if(t-this.cpuBaseline.t>=250){const d=us-this.cpuBaseline.us;cpu=d>=0?d/((t-this.cpuBaseline.t)*10):null;this.cpuBaseline={t,us};}
    else cpu=this.last?.process_cpu_percent_one_core??null;
   }
  }catch{}
  try{
   const t=this.clock(),prev=this.hostCpuBaseline;
   if(!prev||t-prev.t>=250){
    const cpus=this.system.cpus();let idle=0,totalTicks=0;
    for(const c of cpus){idle+=c.times.idle;totalTicks+=Object.values(c.times).reduce((a,v)=>a+v,0);}
    if(cpus.length&&finite(idle)&&finite(totalTicks)){
     if(prev&&prev.cores===cpus.length&&totalTicks>prev.totalTicks&&idle>=prev.idle&&idle-prev.idle<=totalTicks-prev.totalTicks)hostCpu=1-(idle-prev.idle)/(totalTicks-prev.totalTicks);
     this.hostCpuBaseline={t,idle,totalTicks,cores:cpus.length};
    }
   }else hostCpu=this.last?.system_cpu_busy_ratio??null;
  }catch{}
  const ratio=total===null?null:free/total,loop=finite(lag)?lag:null;
  const reasons=[];if(ratio!==null&&ratio<this.policy.freeRatio)reasons.push('low_system_free_memory');if(loop!==null&&loop>=this.policy.lagMs)reasons.push('event_loop_delay');if(hostCpu!==null&&hostCpu>=this.policy.systemCpuRatio)reasons.push('system_cpu_busy');
  this.last={level:reasons.length?'high':ratio===null&&loop===null&&hostCpu===null?'unknown':'normal',reasons,system_free_bytes:free,system_total_bytes:total,system_free_ratio:ratio,system_cpu_busy_ratio:hostCpu,process_cpu_percent_one_core:cpu,process_rss_bytes:rss,process_heap_bytes:heap,event_loop_delay_ms:loop};
  return this.last;
 }
}
class MemoryManager {
 constructor(policy){this.maxBytes=policy.memoryBytes;this.maxEntries=policy.cacheEntries;this.cache=new Map();this.cacheBytes=0;this.reservedBytes=0;this.evictions=0;this.closed=false;}
 get(key){if(!this.cache.has(key))return undefined;const item=this.cache.get(key);this.cache.delete(key);this.cache.set(key,item);return item.value;}
 evictOne(){const k=this.cache.keys().next().value;if(k===undefined)return false;const v=this.cache.get(k);this.cache.delete(k);this.cacheBytes-=v.bytes;this.evictions++;return true;}
 reserve(bytes){if(this.closed||!integer(bytes,0,this.maxBytes)||this.reservedBytes+bytes>this.maxBytes)return null;
  while(this.cacheBytes+this.reservedBytes+bytes>this.maxBytes&&this.evictOne()){}
  if(this.cacheBytes+this.reservedBytes+bytes>this.maxBytes)return null;
  this.reservedBytes+=bytes;let done=false;return ()=>{if(done)return;done=true;this.reservedBytes-=bytes;};
 }
 set(key,value,bytes){
  if(this.closed||typeof key!=='string'||!key||key.length>100||!integer(bytes,0,this.maxBytes)||this.reservedBytes+bytes>this.maxBytes)return false;
  const prior=this.cache.get(key);if(prior){this.cache.delete(key);this.cacheBytes-=prior.bytes;}
  while((this.cache.size>=this.maxEntries||this.cacheBytes+this.reservedBytes+bytes>this.maxBytes)&&this.evictOne()){}
  if(this.cacheBytes+this.reservedBytes+bytes>this.maxBytes)return false;
  this.cache.set(key,{value,bytes});this.cacheBytes+=bytes;return true;
 }
 clear(){this.cache.clear();this.cacheBytes=0;}
 close(){this.closed=true;this.clear();}
 report(){return {budget_bytes:this.maxBytes,cache_entries:this.cache.size,cache_bytes:this.cacheBytes,reserved_bytes:this.reservedBytes,evictions:this.evictions,scope:'caller-estimated owned allocations, not a process RAM limit'};}
}
class HealthMonitor {
 constructor(){this.counters={accepted:0,completed:0,failed:0,queue_full:0,memory_rejected:0,expired:0,cancelled:0,pressure_waits:0,worker_failures:0};this.peakQueue=0;this.peakActive=0;}
 add(key){this.counters[key]++;}
 report(){return {...this.counters,peak_queue:this.peakQueue,peak_active:this.peakActive};}
}
class IOCoordinator {
 constructor(limit){this.limit=limit;this.active=0;}
 canStart(){return this.active<this.limit;}
 acquire(){if(!this.canStart())return null;this.active++;let done=false;return ()=>{if(!done){done=true;this.active--;}};}
}
class TaskScheduler {
 constructor(policy,{pressure,memory,monitor,health,io,clock=now}){
  Object.assign(this,{policy,pressure,memory,monitor,health,io,clock});
  this.queue=[];this.running=new Set();this.cpuActive=0;this.workerActive=0;this.timer=null;this.timerDue=null;this.lag=null;this.closed=false;this.pumping=false;
 }
 enqueue(kind,work,{bytes=0,priority='normal',waitMs=this.policy.maxWaitMs,signal}={}){
  if(this.closed)return Promise.reject(error('resource_closed'));
  if(!kinds.includes(kind)||typeof work!=='function'||!['normal','low'].includes(priority)||!integer(bytes,0,this.policy.memoryBytes)||!integer(waitMs,1,this.policy.maxWaitMs))return Promise.reject(error('invalid_resource_task'));
  if(signal!==undefined&&(!signal||typeof signal.addEventListener!=='function'||typeof signal.removeEventListener!=='function'||typeof signal.aborted!=='boolean'))return Promise.reject(error('invalid_resource_signal'));
  if(signal?.aborted)return Promise.reject(error('resource_cancelled'));
  if(this.queue.length>=this.policy.queue){this.health.add('queue_full');return Promise.reject(error('resource_queue_full'));}
  // Include admitted queued inputs in the estimated owned-memory budget.
  const releaseMem=this.memory.reserve(bytes);
  if(!releaseMem){this.health.add('memory_rejected');return Promise.reject(error('resource_memory_budget'));}
  return new Promise((resolve,reject)=>{
   const t={kind,work,bytes,priority,expires:this.clock()+waitMs,resolve,reject,signal,controller:new AbortController(),remove:null,releaseMem};
   const abort=()=>{if(this.running.has(t))t.controller.abort();else if(this.queue.includes(t)){this.queue.splice(this.queue.indexOf(t),1);this.reject(t,'resource_cancelled','cancelled');this.pump();}};
   if(signal){try{signal.addEventListener('abort',abort,{once:true});t.remove=()=>signal.removeEventListener('abort',abort);}catch(e){releaseMem();reject(error('invalid_resource_signal'));return;}}
   this.queue.push(t);this.health.add('accepted');this.health.peakQueue=Math.max(this.health.peakQueue,this.queue.length);this.pump();
  });
 }
 reject(t,code,count){t.remove?.();t.releaseMem();this.health.add(count);t.reject(error(code));}
 wake(){
  if(this.closed||!this.queue.length||this.timer!==null)return;
  const delay=Math.max(1,Math.min(this.policy.pollMs,...this.queue.map(t=>t.expires-this.clock())));
  this.timerDue=this.clock()+delay;
  this.timer=setTimeout(()=>{this.timer=null;this.lag=Math.max(0,this.clock()-this.timerDue);this.timerDue=null;this.pump();},delay);
 }
 pump(){
  if(this.closed||this.pumping)return;this.pumping=true;
  try{
   if(this.timer!==null){clearTimeout(this.timer);this.timer=null;this.timerDue=null;}
   const t0=this.clock();
   for(let i=this.queue.length-1;i>=0;i--)if(this.queue[i].expires<=t0){const [t]=this.queue.splice(i,1);this.reject(t,'resource_deadline','expired');}
   if(!this.queue.length)return;
   let p;try{p=this.pressure.sample(this.lag);}catch{p={level:'unknown'};}
   if(p.level==='high'){this.health.add('pressure_waits');return;}
   // FIFO within priority; allow an available lane to progress. A low-priority
   // job may expire rather than starve the renderer or bypass limits.
   while(this.running.size<this.policy.concurrency){
    const eligible=t=>t.kind==='education_io'?this.io.canStart():this.cpuActive<this.policy.cpu&&(t.kind!=='education_worker'||this.workerActive<this.policy.workers);
    const order=[...this.queue.filter(t=>t.priority==='normal'),...this.queue.filter(t=>t.priority==='low')];
    const chosen=order.find(eligible);
    if(!chosen)break;
    this.queue.splice(this.queue.indexOf(chosen),1);
    const isIO=chosen.kind==='education_io',releaseIO=isIO?this.io.acquire():null;
    if(!isIO)this.cpuActive++;
    if(chosen.kind==='education_worker')this.workerActive++;
    this.running.add(chosen);this.health.peakActive=Math.max(this.health.peakActive,this.running.size);
    const finish=this.monitor.begin(chosen.kind);
    const settle=(failed,value)=>{
     this.running.delete(chosen);chosen.releaseMem();releaseIO?.();if(!isIO)this.cpuActive--;if(chosen.kind==='education_worker')this.workerActive--;chosen.remove?.();
     finish(failed);this.health.add(failed?'failed':'completed');if(failed)chosen.reject(value);else chosen.resolve(value);this.pump();
    };
    Promise.resolve().then(()=>{if(chosen.controller.signal.aborted)throw error('resource_cancelled');return chosen.work(chosen.controller.signal);}).then(v=>settle(false,v),e=>settle(true,e));
   }
  }finally{this.pumping=false;this.wake();}
 }
 close(){
  if(this.closed)return;this.closed=true;if(this.timer!==null)clearTimeout(this.timer);this.timer=null;this.timerDue=null;
  for(const t of this.queue.splice(0))this.reject(t,'resource_closed','cancelled');
  // Cooperative cancellation of active optional work; never terminate arbitrary
  // callbacks or claim they have stopped until they actually settle.
  for(const t of this.running)t.controller.abort();
 }
 report(){return {queued:this.queue.length,active:this.running.size,cpu_active:this.cpuActive,worker_slots_active:this.workerActive,io_active:this.io.active,timer_active:this.timer!==null,closed:this.closed};}
}
// Fixed pure educational operation. No arbitrary worker source or filesystem IO.
function summarizeDemoText(text){let lines=1,words=0,inWord=false;for(const c of text){if(c==='\n')lines++;if(/\s/u.test(c))inWord=false;else if(!inWord){words++;inWord=true;}}return {utf16_units:text.length,lines,words};}
const workerCode="'use strict';const {parentPort,workerData}=require('node:worker_threads');const summarize="+summarizeDemoText.toString()+";parentPort.postMessage(summarize(workerData));";
// Chromium renderer uses its native Web Worker API, not Electron's optional
// Node worker_threads bridge. Both execute exactly the same fixed pure function.
const browserWorkerCode="'use strict';const summarize="+summarizeDemoText.toString()+";self.onmessage=e=>self.postMessage(summarize(e.data));";
function openEducationalWorker(text,environment){
 if(environment){
  if(typeof environment.Worker!=='function'||typeof environment.Blob!=='function'||typeof environment.URL?.createObjectURL!=='function'||typeof environment.URL?.revokeObjectURL!=='function')throw error('resource_web_worker_unavailable');
  const url=environment.URL.createObjectURL(new environment.Blob([browserWorkerCode],{type:'text/javascript'}));
  let worker;
  try{worker=new environment.Worker(url);}catch{environment.URL.revokeObjectURL(url);throw error('resource_web_worker_start_failed');}
  let stopped=false;
  return {backend:'web_worker',worker,listen(message,failed){
   worker.addEventListener('message',e=>message(e.data),{once:true});
   worker.addEventListener('error',e=>{e.preventDefault?.();failed('resource_web_worker_failed');},{once:true});
   worker.addEventListener('messageerror',()=>failed('resource_worker_message_failed'),{once:true});
   worker.postMessage(text);
  },async stop(){if(stopped)return;stopped=true;try{worker.terminate();}finally{environment.URL.revokeObjectURL(url);}}};
 }
 let worker;
 try{const {Worker}=require('node:worker_threads');worker=new Worker(workerCode,{eval:true,workerData:text,resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8}});}
 catch{throw error('resource_node_worker_start_failed');}
 return {backend:'node_thread',worker,listen(message,failed){
  worker.once('message',message);worker.once('error',()=>failed('resource_worker_failed'));worker.once('exit',()=>failed('resource_worker_no_result'));
 },async stop(){await worker.terminate();}};
}
function validSummary(v,text){return v&&v.utf16_units===text.length&&integer(v.lines,1,text.length+1)&&integer(v.words,0,text.length);}
class WorkerManager {
 constructor(policy,health,{environment=typeof window!=='undefined'&&window.document?window:null}={}){
  this.limit=policy.workers;this.health=health;this.active=new Map();this.closed=false;this.environment=environment;this.backend=environment?'web_worker':'node_thread';
 }
 runDemoSummary(text,signal){
  if(this.closed||signal?.aborted)return Promise.reject(error('resource_cancelled'));
  if(typeof text!=='string'||text.length>131072)return Promise.reject(error('invalid_educational_input'));
  if(this.active.size>=this.limit)return Promise.reject(error('resource_worker_limit'));
  return new Promise((resolve,reject)=>{
   let handle;try{handle=openEducationalWorker(text,this.environment);}catch(e){this.health.add('worker_failures');reject(error(e?.code||'resource_worker_start_failed'));return;}
   let settled=false,timer=null;
   const done=(failure,value)=>{
    if(settled)return;settled=true;if(timer!==null)clearTimeout(timer);signal?.removeEventListener('abort',abort);
    // Node waits for exit; Web Worker terminate is synchronous and has no exit ack.
    Promise.resolve().then(()=>handle.stop()).then(()=>{this.active.delete(handle.worker);if(failure)reject(value);else resolve(value);},()=>{this.active.delete(handle.worker);this.health.add('worker_failures');reject(error('resource_worker_termination_failed'));});
   };
   const abort=()=>done(true,error('resource_cancelled'));
   const fail=code=>{if(settled)return;this.health.add('worker_failures');done(true,error(code));};
   this.active.set(handle.worker,abort);
   timer=setTimeout(()=>fail('resource_worker_execution_timeout'),10000);
   try{
    signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted){abort();return;}
    handle.listen(v=>{if(!validSummary(v,text)){fail('resource_worker_invalid_result');return;}done(false,{utf16_units:v.utf16_units,lines:v.lines,words:v.words});},fail);
   }catch{fail('resource_worker_message_failed');}
  });
 }
 close(){this.closed=true;for(const abort of this.active.values())abort();}
 report(){return {limit:this.limit,active:this.active.size,closed:this.closed,backend:this.backend};}
}
class ResourceManager {
 constructor(overrides={},deps={}){
  this.policy=options(overrides);this.clock=deps.clock||now;this.performance=new PerformanceMonitor(this.clock);
  this.pressure=deps.pressure||new SystemPressureMonitor(this.policy,{clock:this.clock});this.memory=new MemoryManager(this.policy);this.health=new HealthMonitor();this.io=new IOCoordinator(this.policy.io);this.workers=new WorkerManager(this.policy,this.health);
  this.scheduler=new TaskScheduler(this.policy,{pressure:this.pressure,memory:this.memory,monitor:this.performance,health:this.health,io:this.io,clock:this.clock});
 }
 // Inline, synchronous measurement only. User-facing work is never deferred.
 measureInteractive(work){const done=this.performance.begin('interactive');try{const result=work();done(false);return result;}catch(e){done(true);throw e;}}
 schedule(kind,work,opts){if(kind==='education_worker')return Promise.reject(error('use_fixed_worker_api'));return this.scheduler.enqueue(kind,work,opts);}
 summarizeDemoInWorker(text,opts={}){
  if(typeof text!=='string'||text.length>131072)return Promise.reject(error('invalid_educational_input'));
  return this.scheduler.enqueue('education_worker',signal=>this.workers.runDemoSummary(text,signal),{...opts,bytes:Math.max(text.length*4,1024)});
 }
 close(){this.scheduler.close();this.workers.close();this.memory.close();}
 samplePressure(){return this.pressure.sample(this.scheduler.lag);}
 report(){return {schema_version:'1.0.0',scope:'educational-only local aggregates; optional admission, no OS quotas; no automatic recording or uploads',policy:this.policy,performance:this.performance.report(),pressure:this.pressure.last??null,scheduler:this.scheduler.report(),workers:this.workers.report(),memory:this.memory.report(),health:this.health.report()};}
}
module.exports={ResourceManager,PerformanceMonitor,SystemPressureMonitor,TaskScheduler,WorkerManager,MemoryManager,IOCoordinator,HealthMonitor,summarizeDemoText,options};
