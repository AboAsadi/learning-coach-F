const test=require('node:test');
const assert=require('node:assert/strict');
const {ResourceManager,MemoryManager,SystemPressureMonitor,summarizeDemoText,options}=require('../src/resource-manager.cjs');
const normal={sample:()=>({level:'normal'})};
const manager=(overrides={})=>new ResourceManager(overrides,{pressure:normal,mode:'observe'});
const latch=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
test('limits, LRU, reservation, close and explicit owned bytes',()=>{
 const m=new MemoryManager(options({memoryBytes:1024,cacheEntries:2}));
 assert.equal(m.set('a',1,400),true);assert.equal(m.set('b',2,400),true);assert.equal(m.get('a'),1);
 assert.equal(m.set('c',3,300),true);assert.equal(m.get('b'),undefined);
 const release=m.reserve(900);assert.ok(release);assert.equal(m.report().cache_bytes,0);assert.equal(m.reserve(200),null);release();release();assert.equal(m.report().reserved_bytes,0);m.close();assert.equal(m.set('x',1,1),false);
 assert.throws(()=>options({workers:2,cpu:1}),/invalid/);
});
test('CPU and IO can overlap, same lane cannot; interactive never deferred',async()=>{
 const r=manager();const a=latch(),b=latch();const started=[];
 const p=r.schedule('education_cpu',async()=>{started.push('a');await a.promise;return 1;});
 const q=r.schedule('education_cpu',()=>{started.push('b');return 2;});
 const s=r.schedule('education_io',async()=>{started.push('io');await b.promise;return 3;});
 await Promise.resolve();assert.deepEqual(started,['a','io']);assert.equal(r.measureInteractive(()=>4),4);
 assert.equal(r.report().scheduler.active,2);a.resolve();b.resolve();assert.deepEqual(await Promise.all([p,q,s]),[1,2,3]);assert.equal(r.report().scheduler.timer_active,false);r.close();
});
test('pressure gates optional tasks, deadline rejects, UI still works',async()=>{
 let high=true,offset=0;const r=new ResourceManager({pollMs:20,maxWaitMs:100},{mode:'balanced',clock:()=>performance.now()+offset,pressure:{sample:()=>({level:high?'high':'normal'})}});let ran=0;
 const p=r.schedule('education_cpu',()=>++ran,{waitMs:35});assert.equal(r.measureInteractive(()=>9),9);
 await assert.rejects(p,{code:'resource_deadline'});assert.equal(ran,0);
 high=false;offset=1000;const q=r.schedule('education_cpu',()=>++ran);assert.equal(await q,1);assert.equal(r.report().health.expired,1);r.close();
});
test('bounded queue, cancellation and close preserve active accounting',async()=>{
 const r=manager({queue:1});const gate=latch();let sig;
 const a=r.schedule('education_cpu',async s=>{sig=s;await gate.promise;return 1;},{bytes:1024});
 const ac=new AbortController();const b=r.schedule('education_cpu',()=>2,{signal:ac.signal});
 await assert.rejects(r.schedule('education_cpu',()=>3),{code:'resource_queue_full'});ac.abort();await assert.rejects(b,{code:'resource_cancelled'});
 const c=r.schedule('education_cpu',()=>4);await Promise.resolve();r.close();await assert.rejects(c,{code:'resource_closed'});assert.equal(sig.aborted,true);assert.equal(r.report().scheduler.active,1);
 gate.resolve();assert.equal(await a,1);assert.equal(r.report().memory.reserved_bytes,0);assert.equal(r.report().scheduler.active,0);assert.equal(r.report().scheduler.timer_active,false);
 await assert.rejects(r.schedule('education_cpu',()=>5),{code:'resource_closed'});
});
test('failure releases lanes and budget; no contents in report',async()=>{
 const r=manager();await assert.rejects(r.schedule('education_io',()=>{throw Error('private-fixture');},{bytes:2048}),/private-fixture/);
 assert.equal(r.report().scheduler.io_active,0);assert.equal(r.report().memory.reserved_bytes,0);assert.equal(r.report().health.failed,1);assert.ok(!JSON.stringify(r.report()).includes('private-fixture'));r.close();
});
test('fixed worker uses real thread, identical output, cleans up and rejects invalid input',async()=>{
 const r=manager();const text='سلام دنیا\n😀 two words';
 assert.deepEqual(await r.summarizeDemoInWorker(text),summarizeDemoText(text));assert.equal(r.report().workers.active,0);
 await assert.rejects(r.summarizeDemoInWorker('a'.repeat(131073)),{code:'invalid_educational_input'});
 const p=r.summarizeDemoInWorker(text.repeat(1000));await Promise.resolve();r.close();await assert.rejects(p,{code:'resource_cancelled'});assert.equal(r.report().workers.active,0);
});
test('system pressure handles missing metrics, reports free memory and delay',()=>{
 const m=new SystemPressureMonitor(options(),{clock:()=>0,system:{totalmem:()=>1000,freemem:()=>50},proc:{cpuUsage:()=>({user:0,system:0}),memoryUsage:()=>({rss:20,heapUsed:10})}});
 assert.equal(m.sample(50).level,'high');assert.deepEqual(m.last.reasons,['low_system_free_memory','event_loop_delay']);
 const unknown=new SystemPressureMonitor(options(),{system:{},proc:{}});assert.equal(unknown.sample().level,'unknown');
});

test('queued inputs reserve budget, rejection and cancellation do not leak',async()=>{
 const r=manager({memoryBytes:1024});const gate=latch();
 const active=r.schedule('education_cpu',()=>gate.promise,{bytes:600});
 const ac=new AbortController();const queued=r.schedule('education_cpu',()=>2,{bytes:400,signal:ac.signal});
 assert.equal(r.report().memory.reserved_bytes,1000);
 await assert.rejects(r.schedule('education_io',()=>3,{bytes:25}),{code:'resource_memory_budget'});
 ac.abort();await assert.rejects(queued,{code:'resource_cancelled'});assert.equal(r.report().memory.reserved_bytes,600);
 gate.resolve(1);assert.equal(await active,1);assert.equal(r.report().memory.reserved_bytes,0);r.close();
});
test('normal queued work is chosen before low priority; FIFO within priority',async()=>{
 const r=manager({concurrency:1});const gate=latch(),order=[];
 const a=r.schedule('education_cpu',()=>gate.promise);
 const low=r.schedule('education_cpu',()=>order.push('low'),{priority:'low'});
 const n1=r.schedule('education_cpu',()=>order.push('first'));
 const n2=r.schedule('education_cpu',()=>order.push('second'));
 gate.resolve();await Promise.all([a,low,n1,n2]);assert.deepEqual(order,['first','second','low']);r.close();
});
test('system CPU requires interval and recognizes high busy ratio',()=>{
 let clock=0,idle=100,user=100;
 const sys={totalmem:()=>1000,freemem:()=>500,cpus:()=>[{times:{idle,user,sys:0,nice:0,irq:0}}]};
 const p=new SystemPressureMonitor(options(),{clock:()=>clock,system:sys,proc:{}});
 assert.equal(p.sample().system_cpu_busy_ratio,null);clock=300;user=200;idle=105;
 const v=p.sample();assert.ok(v.system_cpu_busy_ratio>.9);assert.equal(v.level,'high');assert.deepEqual(v.reasons,['system_cpu_busy']);
});
test('invalid signals cannot retain memory',async()=>{
 const r=manager();await assert.rejects(r.schedule('education_cpu',()=>1,{bytes:200,signal:{}}),{code:'invalid_resource_signal'});assert.equal(r.report().memory.reserved_bytes,0);r.close();
});

test('worker slot independent from configured CPU lane capacity',async()=>{
 const r=manager({concurrency:2,cpu:2,workers:1});const a=r.summarizeDemoInWorker('first'),b=r.summarizeDemoInWorker('second');assert.equal(r.report().scheduler.worker_slots_active,1);assert.equal(r.report().scheduler.queued,1);assert.deepEqual(await Promise.all([a,b]),[summarizeDemoText('first'),summarizeDemoText('second')]);assert.equal(r.report().scheduler.worker_slots_active,0);r.close();
});

test('web worker adapter uses fixed source, validates output, revokes URL and cancels',async()=>{
 const {WorkerManager}=require('../src/resource-manager.cjs');let revoked=0,terminated=0,source='';const calls=[];
 class W{constructor(url){assert.equal(url,'blob:synthetic');this.events={};}addEventListener(k,fn){this.events[k]=fn;}postMessage(text){calls.push(text);if(text!=='pending')queueMicrotask(()=>this.events.message({data:summarizeDemoText(text)}));}terminate(){terminated++;}}
 const environment={Worker:W,Blob:class{constructor(parts){source=parts.join('');}},URL:{createObjectURL:()=> 'blob:synthetic',revokeObjectURL:url=>{assert.equal(url,'blob:synthetic');revoked++;}}};
 const health={add:()=>{}};const w=new WorkerManager(options(),health,{environment});
 assert.deepEqual(await w.runDemoSummary('سلام synthetic'),summarizeDemoText('سلام synthetic'));assert.ok(!source.includes('سلام synthetic'));assert.equal(w.report().backend,'web_worker');assert.equal(w.report().active,0);
 const a=w.runDemoSummary('pending');w.close();await assert.rejects(a,{code:'resource_cancelled'});assert.equal(revoked,2);assert.equal(terminated,2);assert.equal(w.report().active,0);assert.deepEqual(calls,['سلام synthetic','pending']);
 const unsupported=new WorkerManager(options(),health,{environment:{}});await assert.rejects(unsupported.runDemoSummary('synthetic'),{code:'resource_web_worker_unavailable'});assert.equal(unsupported.report().active,0);
});
