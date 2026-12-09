const test=require('node:test');
const assert=require('node:assert/strict');
const {ResourceManager,AdaptivePolicy,BatteryHint,options,normalizeResourceMode}=require('../src/resource-manager.cjs');
const good={level:'normal',system_cpu_busy_ratio:.2,system_free_ratio:.4,event_loop_delay_ms:5};
const high={...good,level:'high',system_cpu_busy_ratio:.96};
test('Adaptive default; fixed modes obey hard ceilings, Observe never bypasses budgets',()=>{
 assert.equal(normalizeResourceMode('invalid'),'adaptive');
 let t=0;const p=new AdaptivePolicy(options({concurrency:3,cpu:2}),{clock:()=>t});
 assert.equal(p.decide(null).effective,'efficiency');assert.equal(p.decide(high).defer,true);
 for(const [mode,cap] of [['efficiency',1],['balanced',2],['performance',3],['observe',3]]){
  p.setMode(mode);const d=p.decide(high);assert.equal(d.concurrency,cap);assert.equal(d.defer,mode!=='observe');
 }
 assert.throws(()=>p.setMode('invalid'),/invalid_resource_mode/);
});
test('hysteresis, fresh sample count, staged recovery, immediate downshift',()=>{
 let t=0;const p=new AdaptivePolicy(options({concurrency:3,cpu:2}),{clock:()=>t});p.decide(high);
 for(let i=0;i<100;i++)p.decide(good);assert.equal(p.report().healthy_samples,0);
 for(const x of [1000,2000,3000,4000]){t=x;p.decide(good,{fresh:true});}
 assert.equal(p.report().effective,'efficiency');
 t=5000;assert.equal(p.decide(good,{fresh:true}).effective,'balanced');
 for(const x of [6000,7000,8000,9000]){t=x;p.decide(good,{fresh:true});}
 assert.equal(p.report().effective,'balanced');t=10000;assert.equal(p.decide(good,{fresh:true}).effective,'performance');
 t=10001;assert.equal(p.decide(high,{fresh:true}).effective,'efficiency');assert.equal(p.report().defer,true);
});
test('educational activity, battery, missing data and slow IO are conservative',()=>{
 let t=0;const p=new AdaptivePolicy(options(),{clock:()=>t});
 p.noteInteractive();assert.equal(p.decide(good).defer,true);t=1500;assert.equal(p.decide(good).defer,false);
 assert.equal(p.decide(good,{onBattery:true}).effective,'efficiency');
 assert.equal(p.decide({...good,system_cpu_busy_ratio:null}).effective,'efficiency');
 for(let i=0;i<3;i++)p.observeIO(180);assert.ok(p.decide(good).reasons.includes('optional_io_wall_slow'));
 t+=30001;assert.ok(!p.decide(good).reasons.includes('optional_io_wall_slow'));
});
test('rate limited pressure sampling and cache budget only trims disposable memory',async()=>{
 let t=0,calls=0;const r=new ResourceManager({memoryBytes:4096,concurrency:3,cpu:2},{clock:()=>t,pressure:{sample:()=>{calls++;return good;}}});
 assert.equal(r.report().adaptive.mode,'adaptive');assert.equal(r.report().scheduler.timer_active,false);
 for(let i=0;i<100;i++)r.samplePressure();assert.equal(calls,1);
 t=1000;r.samplePressure();assert.equal(calls,2);
 r.setMode('performance');assert.equal(r.memory.set('fixture',1,2048),true);
 const release=r.memory.reserve(1536);assert.ok(release);r.setMode('efficiency');assert.equal(r.report().memory.cache_entries,0);assert.equal(r.report().memory.reserved_bytes,1536);
 assert.equal(r.memory.set('fixture2',1,1),false);release();assert.equal(r.report().memory.reserved_bytes,0);r.close();
 assert.equal(r.report().scheduler.timer_active,false);
});
test('mode downshift keeps running work; Observe obeys queue and reservation',async()=>{
 const r=new ResourceManager({concurrency:3,cpu:2,queue:1,memoryBytes:1024},{mode:'observe',pressure:{sample:()=>high}});
 let release;const gate=new Promise(resolve=>release=resolve);
 const a=r.schedule('education_cpu',()=>gate,{bytes:200}),b=r.schedule('education_cpu',()=>gate,{bytes:200});
 assert.equal(r.report().scheduler.active,2);r.setMode('efficiency');assert.equal(r.report().scheduler.active,2);
 const queued=r.schedule('education_cpu',()=>3,{bytes:300});
 await assert.rejects(r.schedule('education_cpu',()=>4),{code:'resource_queue_full'});
 r.setMode('observe');release(1);assert.deepEqual(await Promise.all([a,b,queued]),[1,1,3]);assert.equal(r.report().memory.reserved_bytes,0);r.close();
});
test('battery hint lazy, optional, cleans up and ignores late resolution',async()=>{
 let calls=0,removed=0,listener;const battery={charging:true,addEventListener:(k,fn)=>listener=fn,removeEventListener:(k,fn)=>{assert.equal(fn,listener);removed++;}};
 const hint=new BatteryHint({getBattery:async()=>{calls++;return battery;}});
 assert.equal(calls,0);hint.start();hint.start();await new Promise(r=>setImmediate(r));assert.equal(calls,1);assert.equal(hint.value,false);
 battery.charging=false;listener();assert.equal(hint.value,true);hint.close();assert.equal(removed,1);
 let resolve;const late=new BatteryHint({getBattery:()=>new Promise(r=>resolve=r)});late.start();await Promise.resolve();late.close();resolve(battery);await new Promise(r=>setImmediate(r));assert.equal(late.value,null);
});
