// Compare pure educational validation, including exact feedback text.
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const source='plugin/markdown-learning-coach-6.4.1/src/00-runtime-and-core.js',baseline='18aa18eb747ca91883040749a048c3109c1f2456';
function load(s){
 const start=s.indexOf("'use strict';"),end=s.indexOf('return module.exports; })();',start);
 if(start<0||end<=start||!s.slice(start,end).includes('module.exports = { DEFAULT_SETTINGS'))throw Error('core boundary changed');
 return vm.runInNewContext('(function(){const module={exports:{}};\n'+s.slice(start,end)+'\nreturn module.exports;})()',Object.create(null),{filename:'learning-core.js',timeout:2000,contextCodeGeneration:{strings:false,wasm:false}}).validateLesson;
}
const old=load(execFileSync('git',['show',baseline+':'+source],{encoding:'utf8'})),next=load(await readFile(source,'utf8'));
const ids=['intro','note','headings','emphasis','bullets','ordered','self-explain','question-callout','spacing','table','links','source-link','footnote','code','final','unknown'];
const cases=['','ordinary text','سلام دنیا و آموزش Markdown','## heading','- one\n- two\n- three','1. one\n2. two\n3. three','- [ ] one\n- [x] two\n- [ ] three','**bold** and *italic*','> [!question]\n> What is this?','[[Synthetic]]','[Example](https://example.invalid)','a[^1]\n\n[^1]: note','| A | B |\n| --- | --- |\n| 1 | 2 |','`inline`\n\n```js\n42\n```','<!-- ## hidden -->\n%% [[hidden]] %%','## عنوان\r\n- [ ] نمونه\r\n[[یادداشت]]\r\n> [!question]\r\n> چرا؟','## \\*escaped\n- [ ] task\n~~~\n## fenced\n~~~'];
for(const id of ids)for(const value of [...cases,...cases.map(x=>x.repeat(100))])assert.equal(JSON.stringify(next(id,value)),JSON.stringify(old(id,value)),id);
function run(fn,kind,n){
 const text=cases.join('\n\n').repeat(kind==='large'?100:4);let complete=0,feedbackChars=0;
 const t=performance.now();for(let i=0;i<n;i++){const id=kind==='heading'?'headings':ids[i%ids.length];const r=fn(id,i%2?text:cases[i%cases.length]);complete+=Number(r.complete);feedbackChars+=r.next.length;}
 return {wall_ms:performance.now()-t,complete,feedbackChars};
}
const rows=[];
for(const [kind,n] of [['heading',4000],['mixed',4000],['large',1000]]){
 run(old,kind,n);run(next,kind,n);const before=[],after=[];
 for(let i=0;i<7;i++){const [a,b]=i%2?[run(next,kind,n),run(old,kind,n)].reverse():[run(old,kind,n),run(next,kind,n)];assert.equal(a.complete,b.complete);assert.equal(a.feedbackChars,b.feedbackChars);before.push(a.wall_ms);after.push(b.wall_ms);}
 const median=v=>[...v].sort((a,b)=>a-b)[3];
 rows.push({kind,n,repeats:7,before_ms:before,after_ms:after,before_median_ms:median(before),after_median_ms:median(after),output_equal:true});
}
console.log('DEVLAB_VALIDATION_BENCH '+JSON.stringify({synthetic:true,baseline,node:process.version,platform:process.platform,arch:process.arch,exact_equivalence_cases:ids.length*cases.length*2,rows,limitations:'Pure educational validator in VM, not full UI latency or whole plugin.'}));
