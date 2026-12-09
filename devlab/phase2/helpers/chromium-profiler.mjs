// Explicitly opt-in, disposable synthetic renderer only. Never attach to a live user session.
import {summarizeCpu} from './node-profiler.mjs';
const selected=['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration','LayoutCount','RecalcStyleCount','JSHeapUsedSize','JSHeapTotalSize','Nodes','Documents'];
const gauges=new Set(['JSHeapUsedSize','JSHeapTotalSize','Nodes','Documents']);
const finite=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
export function metricDelta(before,after){
 const a=new Map((before?.metrics||[]).map(x=>[x.name,x.value]));
 const b=new Map((after?.metrics||[]).map(x=>[x.name,x.value]));
 return Object.fromEntries(selected.map(k=>[k,gauges.has(k)?{before:finite(a.get(k))?a.get(k):null,after:finite(b.get(k))?b.get(k):null}:finite(a.get(k))&&finite(b.get(k))&&b.get(k)>=a.get(k)?b.get(k)-a.get(k):null]));
}
export async function profileRenderer(browser,work,{mode='metrics',synthetic=false}={}){
 if(synthetic!==true)throw Error('synthetic renderer authorization required');
 if(!['metrics','cpu'].includes(mode))throw Error('invalid renderer profiler mode');
 const send=typeof browser.sendCommandAndGetResult==='function'?(name,args={})=>browser.sendCommandAndGetResult(name,args):null;
 if(!send)return {status:'unavailable',reason:'chromium_command_missing',result:await work()};
 const domain=mode==='cpu'?'Profiler':'Performance';
 try{await send(domain+'.enable');}catch{
   return {status:'unavailable',reason:'chromium_domain_enable_failed',result:await work()};
 }
 let started=false;
 try{
   if(mode==='metrics'){
     const before=await send('Performance.getMetrics'),result=await work(),after=await send('Performance.getMetrics');
     const metrics=metricDelta(before,after);
     if(!finite(metrics.TaskDuration))throw Error('required chromium task duration missing');
     return {status:'measured',mode,metrics,result,scope:'Chromium renderer cumulative counters; durations seconds; not physical display latency or exclusive module time'};
   }
   await send('Profiler.setSamplingInterval',{interval:1000});await send('Profiler.start');started=true;
   const result=await work();const {profile}=await send('Profiler.stop');started=false;
   const cpu=summarizeCpu(profile);
   if(!cpu.sample_count)throw Error('empty chromium CPU profile');
   return {status:'measured',mode,cpu,result,scope:'Chromium target sampled intervals; not exact CPU time'};
 }finally{
   if(started)try{await send('Profiler.stop');}catch{}
   await send(domain+'.disable');
 }
}
