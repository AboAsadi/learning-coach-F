// Single validation calls, not the aggregate loop time of thousands of calls.
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const source='plugin/markdown-learning-coach-6.4.1/src/00-runtime-and-core.js',baseline='18aa18eb747ca91883040749a048c3109c1f2456';
function load(s){
 const start=s.indexOf("'use strict';"),end=s.indexOf('return module.exports; })();',start);
 if(start<0||end<=start||!s.slice(start,end).includes('module.exports = { DEFAULT_SETTINGS'))throw Error('core boundary changed');
 return vm.runInNewContext('(function(){const module={exports:{}};\n'+s.slice(start,end)+'\nreturn module.exports;})()',Object.create(null),{filename:'learning-core.js',timeout:2000,contextCodeGeneration:{strings:false,wasm:false}}).validateLesson;
}
const old=load(execFileSync('git',['show',baseline+':'+source],{encoding:'utf8'})),next=load(await readFile(source,'utf8'));
const ids=['headings','emphasis','spacing','table','final'];
const sample='## Synthetic lesson\n\n- [ ] Synthetic task\n\n[[Synthetic concept]]\n\n> [!question]\n> What is a synthetic question?\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n**bold** and *italic*\n';
const summarize=arr=>{const a=[...arr].sort((a,b)=>a-b);return {count:a.length,p50_ms:a[Math.ceil(a.length*.5)-1],p95_ms:a[Math.ceil(a.length*.95)-1],max_ms:a.at(-1)};};
const rows=[];
for(const chars of [1024,65536,262144,1048576]){
 const text=sample.repeat(Math.ceil(chars/sample.length)).slice(0,chars);
 for(const id of ids){
  const expected=JSON.stringify(old(id,text));assert.equal(JSON.stringify(next(id,text)),expected);
  const a=[],b=[];
  function one(fn,dest){const t=performance.now();const result=fn(id,text);dest.push(performance.now()-t);assert.equal(JSON.stringify(result),expected);}
  for(let i=0;i<3;i++){old(id,text);next(id,text);}
  for(let i=0;i<25;i++){if(i%2){one(next,b);one(old,a);}else{one(old,a);one(next,b);}}
  rows.push({chars,lesson:id,baseline:summarize(a),candidate:summarize(b),equal:true});
 }
}
console.log('DEVLAB_VALIDATION_SCALING '+JSON.stringify({synthetic:true,baseline,node:process.version,source_sha256:createHash('sha256').update(await readFile(source)).digest('hex'),rows,limitations:'25 single-call samples per size/lesson and variant in independent Node VM contexts; same process alternating order; no Renderer or hardware guarantee. P95 is descriptive; no P99 claim.'}));
