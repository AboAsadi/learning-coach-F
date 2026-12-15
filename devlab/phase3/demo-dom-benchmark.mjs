import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const source='plugin/markdown-learning-coach-6.4.1/src/20-tutorial-controller.js',baseline='18aa18eb747ca91883040749a048c3109c1f2456';
function load(s){
 const start=s.indexOf('      '+(s.includes('let lastPaint = null;')?'let lastPaint = null;':'const editor = new DemoBuffer(buffer => {'));
 const end=s.indexOf('\n      const reduced',start);
 if(start<0||end<=start)throw Error('demo callback boundary changed');
 const box={DemoBuffer:class{constructor(cb){this.cb=cb;}}};
 return vm.runInNewContext('(function(){'+s.slice(start,end)+';return editor.cb;})',box,{filename:'demo-paint.js'});
}
const old=load(execFileSync('git',['show',baseline+':'+source],{encoding:'utf8'})),next=load(await readFile(source,'utf8'));
class FakeEl{
 constructor(){this.isConnected=true;this.nodes=[];this.ops=0;this.scrollTop=0;}
 empty(){this.nodes=[];this.ops++;}
 appendText(text){this.nodes.push({text});this.ops++;}
 createEl(tag,{text}){this.nodes.push({tag,text});this.ops++;}
 setText(text){this.nodes=[{text}];this.ops++;}
 get scrollHeight(){return this.nodes.reduce((n,x)=>n+x.text.length,0);}
}
function instance(fn){const ctx={isDestroyed:false,demoSourceEl:new FakeEl()};return {ctx,paint:fn.call(ctx)};}
function equiv(){
 const a=instance(old),b=instance(next);
 const update=(value,selection)=>{a.paint({value,selection});b.paint({value,selection});assert.deepEqual(a.ctx.demoSourceEl.nodes,b.ctx.demoSourceEl.nodes);assert.equal(a.ctx.demoSourceEl.scrollTop,b.ctx.demoSourceEl.scrollTop);};
 for(const value of ['','سلام','a😀\nline','a\r\nb','last']){
  update(value,null);update(value,null);update(value,[0,1]);update(value,[0,1]);update(value,[1,1]);update(value,null);
 }
 a.ctx.demoSourceEl=b.ctx.demoSourceEl=null;
 a.paint({value:'x',selection:null});b.paint({value:'x',selection:null});
 a.ctx.demoSourceEl=new FakeEl();b.ctx.demoSourceEl=new FakeEl();update('last',null);
 assert.deepEqual(a.ctx.demoSourceEl.nodes,b.ctx.demoSourceEl.nodes);
 a.ctx.isDestroyed=b.ctx.isDestroyed=true;update('ignored',null);
}
equiv();
function run(fn,n){
 const {ctx,paint}=instance(fn);let value='';const start=performance.now();
 for(let i=0;i<n;i++){value+=i%17===0?'\n':'a';paint({value,selection:null});paint({value,selection:null});if(i%10===0){paint({value,selection:[0,value.length]});paint({value,selection:[0,value.length]});paint({value,selection:null});}}
 const wall_ms=performance.now()-start;
 assert.equal(ctx.demoSourceEl.nodes[0].text,value);
 return {wall_ms,dom_mutation_calls:ctx.demoSourceEl.ops,final_chars:value.length};
}
const rows=[];
for(const n of [100,1000,5000]){
 run(old,n);run(next,n);const before=[],after=[];
 for(let i=0;i<7;i++){const [a,b]=i%2?[run(next,n),run(old,n)].reverse():[run(old,n),run(next,n)];assert.equal(a.final_chars,b.final_chars);before.push(a);after.push(b);}
 const median=arr=>[...arr].sort((a,b)=>a-b)[3];
 rows.push({n,repeats:7,before_calls:before[0].dom_mutation_calls,after_calls:after[0].dom_mutation_calls,before_median_ms:median(before.map(x=>x.wall_ms)),after_median_ms:median(after.map(x=>x.wall_ms)),output_equal:true});
}
console.log('DEVLAB_DEMO_DOM '+JSON.stringify({synthetic:true,baseline,node:process.version,rows,limitations:'Actual callback in a fake DOM; mutation calls and semantic equality, not real Chromium layout/paint or whole-plugin speed.'}));
