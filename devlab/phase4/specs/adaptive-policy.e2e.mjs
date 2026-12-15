import {browser,expect} from '@wdio/globals';
const assertOfflinePolicy=()=>{
 if(process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw Error('network isolation required');
 if(process.platform==='win32'&&process.env.DEVLAB_WINDOWS_EGRESS_BLOCKED!=='1')throw Error('Windows Obsidian egress firewall block required');
};
describe('adaptive educational resources in an isolated actual renderer',()=>{
 it('changes policy on controlled signals without changing educational DOM or bypassing limits',async function(){
  this.timeout(90000);
  assertOfflinePolicy();
  const results=await browser.execute(async()=>{
   const p=window.app.plugins.plugins['devlab-course-only'];if(!p)throw Error('fixture absent');
   p.resetAdaptiveFixture();const r=p.educationalResources,f=p.__adaptiveFixture;
   const view=await p.openHub();const fingerprint=()=>JSON.stringify([...view.contentEl.querySelectorAll('.mlh-course')].map(e=>e.textContent));
   const expected=fingerprint(),rows=[];
   const good={level:'normal',system_cpu_busy_ratio:.2,system_free_ratio:.4,event_loop_delay_ms:5};
   function sample(t,pressure){f.t=t;f.pressure=pressure;r.samplePressure();const d=r.report().adaptive;rows.push({t,effective:d.effective,concurrency:d.concurrency,defer:d.defer});return d;}
   sample(0,f.pressure);
   for(let i=0;i<100;i++)r.samplePressure();
   if(f.samples!==1)throw Error('sampling not bounded');
   for(let i=1;i<=5;i++)sample(i*1000,good);
   const balanced=r.report().adaptive.effective;
   for(let i=6;i<=10;i++)sample(i*1000,good);
   const performance=r.report().adaptive.effective;
   const high=sample(11000,{...good,level:'high',system_cpu_busy_ratio:.96});
   f.ran=0;f.job='pending';
   r.schedule('education_cpu',()=>{f.ran++;return 7;},{bytes:1024}).then(v=>{f.job=v===7?'complete':'invalid';},()=>{f.job='rejected';});
   const queued=r.report().scheduler.queued;
   f.t=12000;f.pressure=good;view.render();r.scheduler.pump();
   const activity=r.report().adaptive.defer,stillQueued=r.report().scheduler.queued;
   f.t=14000;r.scheduler.pump();
   const domEqual=fingerprint()===expected;
   return {initial:rows[0].effective,balanced,performance,high:high.defer,queued,activity,stillQueued,domEqual,samples:f.samples,rows};
  });
  expect(results.initial).toBe('efficiency');expect(results.balanced).toBe('balanced');expect(results.performance).toBe('performance');
  expect(results.high).toBe(true);expect(results.queued).toBe(1);expect(results.activity).toBe(true);expect(results.stillQueued).toBe(1);expect(results.domEqual).toBe(true);
  await browser.waitUntil(async()=>await browser.execute(()=>window.app.plugins.plugins['devlab-course-only'].__adaptiveFixture.job!=='pending'),{timeout:10000,interval:100});
  const end=await browser.execute(()=>{
   const p=window.app.plugins.plugins['devlab-course-only'],r=p.educationalResources,f=p.__adaptiveFixture;
   const modes=[];for(const m of ['efficiency','balanced','performance','observe','adaptive']){r.setMode(m);modes.push(r.report().adaptive.mode);}
   const before=r.report();r.close();const after=r.report();delete p.__adaptiveFixture;
   return {modes,job:f.job,ran:f.ran,idle:!before.scheduler.timer_active&&!before.scheduler.active&&!before.scheduler.queued,closed:after.scheduler.closed,reserved_bytes:after.memory.reserved_bytes};
  });
  expect(end.job).toBe('complete');expect(end.ran).toBe(1);expect(end.modes).toEqual(['efficiency','balanced','performance','observe','adaptive']);expect(end.idle).toBe(true);expect(end.closed).toBe(true);expect(end.reserved_bytes).toBe(0);
  console.log('DEVLAB_ADAPTIVE_RENDERER '+JSON.stringify({synthetic:true,network_policy:process.platform==='win32'?'windows-firewall-program-block':'linux-network-namespace',scope:'actual educational-only Chromium renderer with injected pressure/clock; not physical hardware',...results,...end}));
 });
});
