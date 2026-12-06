'use strict';
// Synthetic instrumentation overhead only; not a real Obsidian comparison.
const {performance}=require('node:perf_hooks');
const {PerformanceManager}=require('../src/performance-monitor.cjs');
const N=100000;
function workload(i){return Buffer.byteLength(JSON.stringify({q:i,sq:i,t:i*25,e:'synthetic',x:{n:i%20}}));}
function run(instrument){const m=new PerformanceManager({profile:'observe'});let total=0;const start=performance.now();for(let i=0;i<N;i++){const f=()=>workload(i);total+=instrument?m.measure('graph',f):f();}return {duration_ms:performance.now()-start,bytes:total,operations:instrument?m.report().operations.graph:null};}
run(false);run(true);
const runs=[];for(let i=0;i<5;i++){const pair=i%2?[run(true),run(false)].reverse():[run(false),run(true)];if(pair[0].bytes!==pair[1].bytes)throw Error('synthetic output mismatch');runs.push({baseline:pair[0],instrumented:pair[1]});}
console.log(JSON.stringify({schema_version:'1.0.0',scope:'synthetic instrumentation overhead only',node:process.version,platform:process.platform,arch:process.arch,iterations:N,runs},null,2));
