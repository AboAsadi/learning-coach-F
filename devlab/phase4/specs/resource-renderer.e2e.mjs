import {browser,expect} from '@wdio/globals';
const assertOfflinePolicy=()=>{
 if(process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw Error('network isolation required');
 if(process.platform==='win32'&&process.env.DEVLAB_WINDOWS_EGRESS_BLOCKED!=='1')throw Error('Windows Obsidian egress firewall block required');
};
describe('resource manager in actual educational-only Obsidian renderer',()=>{
 it('preserves DOM, measures inline render, keeps idle queue stopped and closes',async function(){
  this.timeout(180000);
  assertOfflinePolicy();
  const opened=await browser.execute(async()=>{
   const p=window.app.plugins.plugins['devlab-course-only'];if(!p)throw Error('fixture absent');
   const manager=p.educationalResources,view=await p.openHub();
   if(!manager||!view||manager.report().scheduler.timer_active)throw Error('unexpected idle manager');
   const fingerprint=()=>JSON.stringify([...view.contentEl.querySelectorAll('.mlh-course')].map(c=>({text:c.textContent,progress:c.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')??null,label:c.querySelector('button')?.getAttribute('aria-label')??null})));
   p.__resourceFixture={manager,view,initialCount:manager.report().performance.interactive.count,fingerprint,expected:fingerprint()};
   return true;
  });
  expect(opened).toBe(true);
  // Warm both modes before collecting measurements, then alternate their order.
  // Aggregate raw samples across rounds rather than taking a percentile of only 30 samples.
  const groups={baseline:{times:[],frames:[],rounds:[]},managed:{times:[],frames:[],rounds:[]}};
  const percentile=(values,q)=>{const sorted=[...values].sort((a,b)=>a-b);return sorted[Math.max(0,Math.ceil(q*sorted.length)-1)];};
  const median=values=>percentile(values,.5);
  async function measure(kind,count){
   return await browser.execute(async (kind,count)=>{
    const p=window.app.plugins.plugins['devlab-course-only'],f=p.__resourceFixture;
    const times=[],frames=[];
    p.educationalResources=kind==='managed'?f.manager:null;
    try{
     for(let j=0;j<count;j++){
      const start=performance.now();f.view.render();times.push(performance.now()-start);
      await new Promise(resolve=>requestAnimationFrame(()=>{frames.push(performance.now()-start);resolve();}));
      if(f.fingerprint()!==f.expected)throw Error('educational DOM changed');
     }
    }finally{p.educationalResources=f.manager;}
    return {times,frames};
   },kind,count);
  }
  for(const kind of ['baseline','managed'])await measure(kind,20);
  for(let round=0;round<10;round++){
   for(const kind of round%2?['managed','baseline']:['baseline','managed']){
    const row=await measure(kind,50);
    groups[kind].times.push(...row.times);groups[kind].frames.push(...row.frames);
    groups[kind].rounds.push({render_p95_ms:percentile(row.times,.95),callback_p95_ms:percentile(row.frames,.95)});
   }
  }
  for(const kind of ['baseline','managed']){
   groups[kind]={count:groups[kind].times.length,render_median_ms:median(groups[kind].times),render_p95_ms:percentile(groups[kind].times,.95),
    callback_median_ms:median(groups[kind].frames),callback_p95_ms:percentile(groups[kind].frames,.95),rounds:groups[kind].rounds};
  }
  const state=await browser.execute(()=>{
   const p=window.app.plugins.plugins['devlab-course-only'],f=p.__resourceFixture,manager=f.manager;
   const observed=manager.report().performance.interactive.count-f.initialCount;
   const idle=manager.report();if(idle.scheduler.timer_active||idle.scheduler.queued||idle.scheduler.active||idle.workers.active)throw Error('idle resource leak');
   manager.samplePressure();manager.close();const closed=manager.report();
   if(!closed.scheduler.closed||closed.scheduler.timer_active||closed.workers.active||closed.memory.reserved_bytes)throw Error('close resource leak');
   delete p.__resourceFixture;
   return {measured_renders:observed,idle_timer_active:idle.scheduler.timer_active,closed:closed.scheduler.closed,pressure:closed.pressure?.level??null};
  });
  expect(state.measured_renders).toBe(150);
  const result={synthetic:true,scope:'actual educational-only renderer; inline monitoring overhead; no full plugin or background capture',network_policy:process.platform==='win32'?'windows-firewall-program-block':'linux-network-namespace',groups,baseline_render_p95_ms:groups.baseline.render_p95_ms,managed_render_p95_ms:groups.managed.render_p95_ms,render_p95_delta_percent:groups.baseline.render_p95_ms?((groups.managed.render_p95_ms/groups.baseline.render_p95_ms)-1)*100:null,...state,appVersion:String(await browser.getObsidianVersion()),installerVersion:String(await browser.getObsidianInstallerVersion())};
  console.log('DEVLAB_RESOURCE_RENDERER '+JSON.stringify(result));
 });
 it('independently tests explicit fixed worker in Electron and verifies release',async function(){
  this.timeout(90000);
  assertOfflinePolicy();
  await browser.execute(()=>{
   const p=window.app.plugins.plugins['devlab-course-only'];p.resetResourceFixture();
   p.__workerProbe={status:'pending'};
   p.educationalResources.summarizeDemoInWorker('سلام دنیا\nsynthetic demo').then(
    value=>{p.__workerProbe={status:'completed',value};},
    e=>{p.__workerProbe={status:'failed',code:String(e?.code||'unknown')};}
   );
   return true;
  });
  await browser.waitUntil(async()=>await browser.execute(()=>window.app.plugins.plugins['devlab-course-only'].__workerProbe?.status!=='pending'),{timeout:15000,interval:100});
  const result=await browser.execute(()=>{
   const p=window.app.plugins.plugins['devlab-course-only'],probe=p.__workerProbe;
   p.educationalResources.close();const state=p.educationalResources.report();delete p.__workerProbe;
   return {probe,backend:state.workers.backend,worker_active:state.workers.active,reserved_bytes:state.memory.reserved_bytes,closed:state.scheduler.closed};
  });
  console.log('DEVLAB_RESOURCE_WORKER '+JSON.stringify({synthetic:true,network_policy:process.platform==='win32'?'windows-firewall-program-block':'linux-network-namespace',...result}));
  expect(result.backend).toBe('web_worker');expect(result.probe.status).toBe('completed');expect(result.probe.value.lines).toBe(2);expect(result.probe.value.words).toBe(4);
  expect(result.worker_active).toBe(0);expect(result.reserved_bytes).toBe(0);expect(result.closed).toBe(true);
 });
});
