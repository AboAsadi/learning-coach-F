// Generic synthetic-vault benchmark. No consumer plugin code or note text retained.
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
const key='__devlabPerformanceProbe';
export function summarize(values){
  const v=values.filter(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0).sort((a,b)=>a-b);
  const q=p=>v.length?v[Math.ceil(v.length*p)-1]:null;
  return {count:v.length,p50_ms:q(.5),p95_ms:q(.95),p99_ms:q(.99),max_ms:v.length?v.at(-1):null};
}
export async function beginProbe(browser){
  await browser.execute((key)=>{
    window[key]?.stop?.();
    const timerDelays=[],inputToFrame=[];let inputs=0,pending=0,stopped=false;
    let last=performance.now();
    const timer=setInterval(()=>{const now=performance.now();if(timerDelays.length<20000)timerDelays.push(Math.max(0,now-last-20));last=now;},20);
    const handler=e=>{
      if(!e.target?.closest?.('.cm-content'))return;
      inputs++;const t=performance.now();
      if(pending>=1000||inputToFrame.length>=10000)return;pending++;
      requestAnimationFrame(()=>{pending--;if(!stopped)inputToFrame.push(Math.max(0,performance.now()-t));});
    };
    document.addEventListener('input',handler,true);
    window[key]={stop(){if(!stopped){stopped=true;clearInterval(timer);document.removeEventListener('input',handler,true);}return {timerDelays,inputToFrame,inputs};}};
  },key);
}
export async function finishProbe(browser){
  const raw=await browser.execute(key=>{const out=window[key]?.stop?.();delete window[key];return out??null;},key);
  if(!raw)throw Error('performance_probe_missing');
  return {input_events:raw.inputs,timer_delay:summarize(raw.timerDelays),input_to_next_animation_callback:summarize(raw.inputToFrame)};
}
export async function benchmarkTyping(browser,editor,{count=30}={}){
  if(!Number.isInteger(count)||count<1||count>1000)throw Error('invalid_synthetic_count');
  await editor.click();
  const webdriverRoundTrip=[];let report;
  await beginProbe(browser);
  try{
    for(let i=0;i<count;i++){const t=performance.now();await browser.keys('a');webdriverRoundTrip.push(performance.now()-t);}
    await browser.pause(1200);
  }finally{report=await finishProbe(browser);}
  return {...report,requested_keystrokes:count,webdriver_key_round_trip:summarize(webdriverRoundTrip)};
}
export async function saveBenchmark(name,data){
  if(!/^[a-z0-9-]{1,60}$/.test(name))throw Error('invalid_benchmark_name');
  const root=process.env.DEVLAB_ROOT;
  if(!root)throw Error('DEVLAB_ROOT_required');
  const dir=path.join(root,'.devlab-reports');await mkdir(dir,{recursive:true});
  await writeFile(path.join(dir,name+'.json'),JSON.stringify({schema_version:'1.0.0',scope:'synthetic editor input and renderer timer; not physical latency or plugin CPU attribution',platform:process.platform,arch:process.arch,...data},null,2));
}
