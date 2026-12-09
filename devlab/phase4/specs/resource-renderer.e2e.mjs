import {browser,expect} from '@wdio/globals';
describe('resource manager in actual educational-only Obsidian renderer',()=>{
 it('preserves DOM, measures inline render, keeps idle queue stopped, runs fixed worker and closes',async function(){
  this.timeout(180000);
  if(process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw Error('network isolation required');
  const result=await browser.execute(async()=>{
   const p=window.app.plugins.plugins['devlab-course-only'];if(!p)throw Error('fixture absent');
   const manager=p.educationalResources,view=await p.openHub();
   if(!manager||!view||manager.report().scheduler.timer_active)throw Error('unexpected idle manager');
   const initialCount=manager.report().performance.interactive.count;
   const fingerprint=()=>JSON.stringify([...view.contentEl.querySelectorAll('.mlh-course')].map(c=>({text:c.textContent,progress:c.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')??null,label:c.querySelector('button')?.getAttribute('aria-label')??null})));
   const expected=fingerprint();
   const groups={baseline:[],managed:[]};
   const p95=x=>[...x].sort((a,b)=>a-b)[Math.ceil(.95*x.length)-1];
   const median=x=>[...x].sort((a,b)=>a-b)[Math.floor(x.length/2)];
   try{
    for(let i=0;i<5;i++){
     for(const kind of i%2?['managed','baseline']:['baseline','managed']){
      p.educationalResources=kind==='managed'?manager:null;
      const times=[],frames=[];
      for(let j=0;j<30;j++){
       const start=performance.now();view.render();times.push(performance.now()-start);
       await new Promise(resolve=>requestAnimationFrame(()=>{frames.push(performance.now()-start);resolve();}));
       if(fingerprint()!==expected)throw Error('educational DOM changed');
      }
      groups[kind].push({count:30,render_p95_ms:p95(times),callback_p95_ms:p95(frames)});
     }
    }
   }finally{p.educationalResources=manager;}
   const observed=manager.report().performance.interactive.count-initialCount;
   if(observed!==150)throw Error('unexpected render count: '+observed);
   const idle=manager.report();if(idle.scheduler.timer_active||idle.scheduler.queued||idle.scheduler.active||idle.workers.active)throw Error('idle resource leak');
   manager.samplePressure();
   const worker=await manager.summarizeDemoInWorker('سلام دنیا\nsynthetic demo');
   if(worker.lines!==2||worker.words!==4)throw Error('worker output mismatch');
   manager.close();
   const closed=manager.report();
   if(!closed.scheduler.closed||closed.scheduler.timer_active||closed.workers.active||closed.memory.reserved_bytes)throw Error('close resource leak');
   return {synthetic:true,scope:'actual educational-only renderer; inline monitoring overhead; no full plugin or background capture',groups,measured_renders:observed,baseline_median_p95_ms:median(groups.baseline.map(x=>x.render_p95_ms)),managed_median_p95_ms:median(groups.managed.map(x=>x.render_p95_ms)),worker_verified:true,idle_timer_active:idle.scheduler.timer_active,closed:closed.scheduler.closed,pressure:closed.pressure?.level??null};
  });
  expect(result.measured_renders).toBe(150);
  console.log('DEVLAB_RESOURCE_RENDERER '+JSON.stringify({...result,appVersion:String(await browser.getObsidianVersion()),installerVersion:String(await browser.getObsidianInstallerVersion())}));
 });
});
