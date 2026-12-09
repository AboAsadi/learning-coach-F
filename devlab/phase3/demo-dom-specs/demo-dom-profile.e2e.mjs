import {browser,expect} from '@wdio/globals';
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
describe('real educational demo source DOM comparison',()=>{
 it('compares exact visible state and measured DOM mutations in an isolated renderer',async function(){
  this.timeout(180000);
  if(process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw Error('network isolation required');
  const result=await browser.execute(async()=>{
   const p=window.app.plugins.plugins['devlab-course-only'];
   if(!p||typeof p.makeBaselinePaint!=='function'||typeof p.makeCandidatePaint!=='function')throw Error('reviewed callbacks absent');
   const root=document.createElement('div');root.style.cssText='position:fixed;left:8px;top:8px;width:420px;height:180px;z-index:10000;pointer-events:none;';document.body.appendChild(root);
   function create(){
    const el=root.createEl('pre',{cls:'mll5-demo-source'});
    el.style.cssText='display:block;width:400px;height:140px;overflow:auto;white-space:pre-wrap;';
    return el;
   }
   function factory(which,el){
    const ctx={isDestroyed:false,demoSourceEl:el};
    const cb=p[which==='baseline'?'makeBaselinePaint':'makeCandidatePaint'].call(ctx);
    return {ctx,cb};
   }
   const state=el=>JSON.stringify({html:el.innerHTML,text:el.textContent,scrollTop:el.scrollTop});
   const median=a=>{const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)];};
   try{
    const elA=create(),elB=create(),a=factory('baseline',elA),b=factory('candidate',elB);
    let comparisons=0;
    for(const value of ['','سلام','a😀\nline','a\r\nb','last\n'.repeat(100)]){
     for(const selection of [null,null,[0,1],[0,1],[1,1],null]){
      a.cb({value,selection});b.cb({value,selection});
      if(state(elA)!==state(elB))throw Error('DOM state mismatch');comparisons++;
     }
    }
    elA.remove();elB.remove();
    async function run(which,n){
     const el=create(),{cb}=factory(which,el);
     const mo=new MutationObserver(()=>{});mo.observe(el,{childList:true,subtree:true,characterData:true});
     let value='',records=0,wall=0;
     try{
      // Chunk the test harness itself so a calibration does not monopolize the renderer.
      for(let i=0;i<n;i++){
       value+=i%17===0?'\n':'a';const start=performance.now();
       cb({value,selection:null});cb({value,selection:null});
       if(i%10===0){cb({value,selection:[0,value.length]});cb({value,selection:[0,value.length]});cb({value,selection:null});}
       wall+=performance.now()-start;records+=mo.takeRecords().length;
       if(i%50===49)await new Promise(r=>requestAnimationFrame(r));
      }
      if(el.textContent!==value||el.querySelector('mark'))throw Error('final DOM mismatch');
      return {callback_wall_ms:wall,mutation_records:records,final_chars:value.length};
     }finally{mo.disconnect();el.remove();}
    }
    const rows=[];
    for(const n of [100,1000]){
     await run('baseline',n);await run('candidate',n);
     const before=[],after=[];
     for(let i=0;i<5;i++){
      if(i%2){after.push(await run('candidate',n));before.push(await run('baseline',n));}
      else{before.push(await run('baseline',n));after.push(await run('candidate',n));}
     }
     if(before.some(x=>x.final_chars!==n)||after.some(x=>x.final_chars!==n))throw Error('length mismatch');
     rows.push({n,repeats:5,before,after,before_median_ms:median(before.map(x=>x.callback_wall_ms)),after_median_ms:median(after.map(x=>x.callback_wall_ms)),before_median_mutations:median(before.map(x=>x.mutation_records)),after_median_mutations:median(after.map(x=>x.mutation_records))});
    }
    return {comparisons,rows};
   }finally{root.remove();}
  });
  expect(result.comparisons).toBe(30);
  expect(result.rows.length).toBe(2);
  for(const row of result.rows){expect(row.before_median_mutations).toBeGreaterThan(row.after_median_mutations);}
  const report={synthetic:true,scope:'actual reviewed source callbacks in real isolated Obsidian DOM; same renderer alternating runs; callback wall time includes forced scroll/layout reads, excludes animation wait; not full demo duration or pixel latency',appVersion:String(await browser.getObsidianVersion()),installerVersion:String(await browser.getObsidianInstallerVersion()),...result};
  await writeFile(path.join(process.env.DEVLAB_ROOT,'demo-dom-profile.json'),JSON.stringify(report,null,2));
  console.log('DEVLAB_REAL_DEMO_DOM '+JSON.stringify(report));
 });
});
