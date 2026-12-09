import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url);
const {AdaptivePolicy,options}=require('../../plugin/markdown-learning-coach-6.4.1/src/resource-manager.cjs');
const good={level:'normal',system_cpu_busy_ratio:.2,system_free_ratio:.5,event_loop_delay_ms:5};
const rows=[];let t=0;const p=new AdaptivePolicy(options({concurrency:3,cpu:2}),{clock:()=>t});
for(let i=0;i<=30;i++){
 t=i*1000;let signal=good,onBattery=false;
 if(i<3)signal={...good,system_cpu_busy_ratio:null};
 if(i>=15&&i<=17)signal={...good,level:'high',system_cpu_busy_ratio:.96};
 if(i===20)p.noteInteractive();
 if(i>=25)onBattery=true;
 const d=p.decide(signal,{fresh:true,onBattery});
 rows.push({second:i,effective:d.effective,concurrency:d.concurrency,defer:d.defer,reasons:d.reasons});
}
assert.equal(rows[0].effective,'efficiency');assert.equal(rows[14].effective,'performance');assert.equal(rows[15].defer,true);assert.equal(rows[20].defer,true);assert.equal(rows[30].effective,'efficiency');
const start=performance.now();for(let i=0;i<100000;i++)p.decide(good);const elapsed=performance.now()-start;
console.log('DEVLAB_ADAPTIVE_SIM '+JSON.stringify({synthetic:true,scope:'deterministic policy simulation; no physical hardware or whole-plugin performance claim',rows,policy_microbenchmark:{decisions:100000,wall_ms:elapsed}}));
