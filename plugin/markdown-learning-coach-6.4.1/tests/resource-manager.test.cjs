const test=require('node:test');
const assert=require('node:assert/strict');
const {ResourceManager,MemoryManager,SystemPressureMonitor,summarizeDemoText,options}=require('../src/resource-manager.cjs');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const latch=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
test('limits, LRU, reservation, close and explicit owned bytes',()=>{
 const m=new MemoryManager(options({memoryBytes:1024,cacheEntries:2}));
 assert.equal(m.set('a',1,400),true);assert.equal(m.set('b',2,400),true);assert.equal(m.get('a'),1);
 assert.equal(m.set('c',3,300),true);assert.equal(m.get('b'),undefined);
 const release=m.reserve(900);assert.ok(release);assert.equal(m.report().cache_bytes,0);assert.equal(m.reserve(200),null);release();release();assert.equal(m.report().reserved_bytes,0);m.close();assert.equal(m.set('x',1,1),false);
 assert.throws(()=>options({workers:2,cpu:1}),/invalid/);
});
test('CPU and IO can overlap, same lane cannot; interactive never deferred',async()=>{
 const r=new ResourceManager();const a=latch(),b=latch();const started=[];
 const p=r.schedule('education_cpu',async()=>{started.push('a');await a.promise;return 1;});
 const q=r.schedule('education_cpu',()=>{started.push('b');return 2;});
 const s=r.schedule('education_io',async()=>{started.push('io');await b.promise;return 3;});
 await Promise.resolve();assert.deepEqual(started,['a','io']);assert.equal(r.measureInteractive(()=>4),4);
 assert.equal(r.report().scheduler.active,2);a.resolve();b.resolve();assert.deepEqual(await Promise.all([p,q,s]),[1,2,3]);assert.equal(r.report().scheduler.timer_active,false);r.close();
});
test('pressure gates optional tasks, deadline rejects, UI still works',async()=>{
 let high=true;const r=new ResourceManager({pollMs:20,maxWaitMs:100},{pressure:{sample:()=>({level:high?'high':'normal'})}});let ran=0;
 const p=r.schedule('education_cpu',()=>++ran,{waitMs:35});assert.equal(r.measureInteractive(()=>9),9);
 await assert.rejects(p,{code:'resource_deadline'});assert.equal(ran,0);
 const q=r.schedule('education_cpu',()=>++ran);high=false;assert.equal(await q,1);assert.equal(r.report().health.expired,1);r.close();
});
test('bounded queue, cancellation and close preserve active accounting',async()=>{
 const r=new ResourceManager({queue:1});const gate=latch();let sig;
 const a=r.schedule('education_cpu',async s=>{sig=s;await gate.promise;return 1;},{bytes:1024});
 const ac=new AbortController();const b=r.schedule('education_cpu',()=>2,{signal:ac.signal});
 await assert.rejects(r.schedule('education_cpu',()=>3),{code:'resource_queue_full'});ac.abort();await assert.rejects(b,{code:'resource_cancelled'});
 const c=r.schedule('education_cpu',()=>4);await Promise.resolve();r.close();await assert.rejects(c,{code:'resource_closed'});assert.equal(sig.aborted,true);assert.equal(r.report().scheduler.active,1);
 gate.resolve();assert.equal(await a,1);assert.equal(r.report().memory.reserved_bytes,0);assert.equal(r.report().scheduler.active,0);assert.equal(r.report().scheduler.timer_active,false);
 await assert.rejects(r.schedule('education_cpu',()=>5),{code:'resource_closed'});
});
test('failure releases lanes and budget; no contents in report',async()=>{
 const r=new ResourceManager();await assert.rejects(r.schedule('education_io',()=>{throw Error('private-fixture');},{bytes:2048}),/private-fixture/);
 assert.equal(r.report().scheduler.io_active,0);assert.equal(r.report().memory.reserved_bytes,0);assert.equal(r.report().health.failed,1);assert.ok(!JSON.stringify(r.report()).includes('private-fixture'));r.close();
});
test('fixed worker uses real thread, identical output, cleans up and rejects invalid input',async()=>{
 const r=new ResourceManager();const text='سلام دنیا\n😀 two words';
 assert.deepEqual(await r.summarizeDemoInWorker(text),summarizeDemoText(text));assert.equal(r.report().workers.active,0);
 await assert.rejects(r.summarizeDemoInWorker('a'.repeat(131073)),{code:'invalid_educational_input'});
 const p=r.summarizeDemoInWorker(text.repeat(1000));await Promise.resolve();r.close();await assert.rejects(p,{code:'resource_cancelled'});assert.equal(r.report().workers.active,0);
});
test('system pressure handles missing metrics, reports free memory and delay',()=>{
 const m=new SystemPressureMonitor(options(),{clock:()=>0,system:{totalmem:()=>1000,freemem:()=>50},proc:{cpuUsage:()=>({user:0,system:0}),memoryUsage:()=>({rss:20,heapUsed:10})}});
 assert.equal(m.sample(50).level,'high');assert.deepEqual(m.last.reasons,['low_system_free_memory','event_loop_delay']);
 const unknown=new SystemPressureMonitor(options(),{system:{},proc:{}});assert.equal(unknown.sample().level,'unknown');
});
