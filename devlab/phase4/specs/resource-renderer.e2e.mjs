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
  const groups={baseline:[],managed:[]};
  const p95=x=>[...x].sort((a,b)=>a-b)[Math.ceil(.95*x.length)-1];
  const median=x=>[...x].sort((a,b)=>a-b)[Math.floor(x.length/2)];
  for(let i=0;i<5;i++){
   for(const kind of i%2?['managed','baseline']:['baseline','managed']){
    const row=await browser.execute(async kind=>{
     const p=window.app.plugins.plugins['devlab-course-only'],f=p.__resourceFixture;
     const times=[],frames=[];
     p.educationalResources=kind==='managed'?f.manager:null;
     try{
      for(let j=0;j<30;j++){
       const start=performance.now();f.view.render();times.push(performance.now()-start);
       await new Promise(resolve=>requestAnimationFrame(()=>{frames.push(performance.now()-start);resolve();}));
       if(f.fingerprint()!==f.expected)throw Error('educational DOM changed');
      }
     }finally{p.educationalResources=f.manager;}
     return {times,frames};
    },kind);
    groups[kind].push({count:row.times.length,render_p95_ms:p95(row.times),callback_p95_ms:p95(row.frames)});
   }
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
  const result={synthetic:true,scope:'actual educational-only renderer; inline monitoring overhead; no full plugin or background capture',network_policy:process.platform==='win32'?'windows-firewall-program-block':'linux-network-namespace',groups,baseline_median_p95_ms:median(groups.baseline.map(x=>x.render_p95_ms)),managed_median_p95_ms:median(groups.managed.map(x=>x.render_p95_ms)),...state,appVersion:String(await browser.getObsidianVersion()),installerVersion:String(await browser.getObsidianInstallerVersion())};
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
