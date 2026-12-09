// Benchmarks reviewed educational-only functions, no production plugin loading.
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const source='plugin/markdown-learning-coach-6.4.1/src/00-runtime-and-core.js';
const baseline='18aa18eb747ca91883040749a048c3109c1f2456';
const old=execFileSync('git',['show',baseline+':'+source],{encoding:'utf8'});
const current=await readFile(source,'utf8');
function load(s){
 const start=s.indexOf("'use strict';"),end=s.indexOf('return module.exports; })();',start);
 if(start<0||end<=start||!s.slice(start,end).includes('module.exports = { DEFAULT_SETTINGS'))throw Error('core boundary changed');
 return vm.runInNewContext('(function(){const module={exports:{}};\n'+s.slice(start,end)+'\nreturn module.exports;})()',Object.create(null),{filename:'learning-core.js',timeout:2000,contextCodeGeneration:{strings:false,wasm:false}}).DemoBuffer;
}
const Old=load(old),New=load(current);
const state=b=>JSON.stringify({value:b.getValue(),cursor:b.getCursor(),selection:b.selection});
function equivalence(){
 let na=0,nb=0;const a=new Old(()=>na++),b=new New(()=>nb++);
 const each=(method,...args)=>{const x=a[method](...args),y=b[method](...args);assert.equal(JSON.stringify(x),JSON.stringify(y));assert.equal(state(a),state(b));assert.equal(na,nb);};
 for(const text of ['سلام','\n','😀','\r\n','x\ny','','\n'])each('replaceRange',text,a.getCursor());
 each('setCursor',{line:0,ch:1});each('replaceRange','insert\n',{line:0,ch:1});
 each('setSelection',{line:0,ch:0},{line:1,ch:1});each('getRange',{line:0,ch:0},{line:1,ch:1});
 for(let i=0;i<500;i++){const offset=(Math.imul(i,71)>>>0)%(a.getValue().length+1);const pos=a.offsetToPos(offset);each('replaceRange',i%3?'a':'\n',pos);}
 a.value=b.value='externally reset\n';each('replaceRange','new',{line:1,ch:0});
}
equivalence();
function run(C,n,kind){
 const b=new C();let expected='';const start=performance.now();
 for(let i=0;i<n;i++){const text=kind==='line'?'synthetic line\n':i%20===19?'\n':'a';b.replaceRange(text,b.getCursor());expected+=text;}
 const wall_ms=performance.now()-start;
 assert.equal(b.getValue(),expected);assert.equal(JSON.stringify(b.getCursor()),JSON.stringify({line:expected.split('\n').length-1,ch:expected.split('\n').at(-1).length}));
 return {wall_ms,output_sha256:createHash('sha256').update(expected).digest('hex')};
}
const rows=[];
for(const [kind,n] of [['line',1200],['line',8000],['character',20000]]){
 run(Old,n,kind);run(New,n,kind);const before=[],after=[];
 for(let i=0;i<7;i++){const pair=i%2?[run(New,n,kind),run(Old,n,kind)].reverse():[run(Old,n,kind),run(New,n,kind)];assert.equal(pair[0].output_sha256,pair[1].output_sha256);before.push(pair[0].wall_ms);after.push(pair[1].wall_ms);}
 const median=v=>[...v].sort((a,b)=>a-b)[3];
 rows.push({kind,n,repeats:7,before_ms:before,after_ms:after,before_median_ms:median(before),after_median_ms:median(after),output_equal:true});
}
console.log('DEVLAB_DEMO_BENCH '+JSON.stringify({synthetic:true,baseline,node:process.version,platform:process.platform,arch:process.arch,rows,limitations:'Pure DemoBuffer, not renderer or whole plugin. Same process, alternating order; wall time includes expected string construction.'}));
