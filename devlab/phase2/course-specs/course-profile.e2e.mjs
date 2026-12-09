import {browser,expect} from '@wdio/globals';
import {profileRenderer} from './_devlab/chromium-profiler.mjs';
import {traceRenderer} from './_devlab/chromium-trace.mjs';
import {summarize} from './_devlab/performance.mjs';
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
describe('actual educational course hub in a disposable Obsidian renderer',()=>{
 it('measures repeated real render and separate CDP passes',async function(){
  this.timeout(180000);
  if(process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw Error('network isolation required');
  const opened=await browser.execute(async()=>{
   const p=window.app.plugins.plugins['devlab-course-only'];if(!p)throw Error('educational fixture missing');
   const start=performance.now();await p.openHub();return performance.now()-start;
  });
  const states=await browser.execute(()=>{
   const p=window.app.plugins.plugins['devlab-course-only'],view=window.app.workspace.getLeavesOfType('learning-coach-course-library')[0].view;
   const inputs=[{}, {markdown:{completed:['intro','note','note','unknown'],lessonIndex:2},'git-vscode':{completed:['open-git']},'git-terminal':{completed:['init']}}];
   const out=[];
   for(let i=0;i<inputs.length;i++){
    p.data.courses=inputs[i];p.controller=i?{}:null;p.activeCourseId=i?'markdown':null;view.render();
    out.push([...view.contentEl.querySelectorAll('.mlh-course')].map(card=>({text:card.textContent,progress:card.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')??null,label:card.querySelector('button')?.getAttribute('aria-label')??null})));
   }
   p.data.courses={};p.controller=null;p.activeCourseId=null;view.render();
   if(out[0][0].progress!=='0'||out[1][0].progress!=='2')throw Error('synthetic progress mismatch');
   return out;
  });
  const lifecycle=await browser.execute(async()=>{
   const p=window.app.plugins.plugins['devlab-course-only'];
   const leaf=window.app.workspace.getLeavesOfType('learning-coach-course-library')[0];
   const view=leaf.view;const cacheBefore=view.lessonMeta instanceof Map?view.lessonMeta.size:null;
   await leaf.detach();
   const cacheAfter=view.lessonMeta instanceof Map?view.lessonMeta.size:null;
   if(cacheBefore!==null&&(cacheBefore!==3||cacheAfter!==0))throw Error('course view cache lifecycle mismatch');
   const newView=await p.openHub();const cards=newView.contentEl.querySelectorAll('.mlh-course').length;
   if(cards!==6)throw Error('reopened course library mismatch');
   return {cacheBefore,cacheAfter,cards};
  });
  const work=()=>browser.execute(async()=>{
   const view=window.app.workspace.getLeavesOfType('learning-coach-course-library')[0]?.view;
   if(!view||typeof view.render!=='function')throw Error('course view missing');
   const times=[],frames=[];let cards=0,available=0,nodes=0;
   for(let i=0;i<30;i++){
    const t=performance.now();view.render();times.push(performance.now()-t);
    await new Promise(resolve=>requestAnimationFrame(()=>{frames.push(performance.now()-t);resolve();}));
    cards=view.contentEl.querySelectorAll('.mlh-course').length;available=view.contentEl.querySelectorAll('.mlh-launch').length;nodes=view.contentEl.querySelectorAll('*').length;
    if(cards!==6||available!==3)throw Error('unexpected catalog shape');
   }
   return {cards,available,nodes,times,frames};
  });
  function aggregate(r){const {times,frames,...rest}=r.result;return {...r,result:{...rest,render_ms:summarize(times),render_to_callback_ms:summarize(frames)}};}
  const plain=[];for(let i=0;i<5;i++)plain.push(aggregate({status:'measured',result:await work()}));
  const profiles=[];for(const mode of ['metrics','cpu'])profiles.push(aggregate({mode,...await profileRenderer(browser,work,{mode,synthetic:true})}));
  profiles.push(aggregate({mode:'trace',...await traceRenderer(browser,work,{synthetic:true})}));
  const output={synthetic:true,scope:'actual course hub source only; no full plugin or research recorder; open-view wall time, not app startup',appVersion:String(await browser.getObsidianVersion()),installerVersion:String(await browser.getObsidianInstallerVersion()),open_view_ms:opened,states,lifecycle,plain,profiles};
  await writeFile(path.join(process.env.DEVLAB_ROOT,'course-hub-profile.json'),JSON.stringify(output,null,2));
  expect(plain.length).toBe(5);expect(plain[0].result.cards).toBe(6);
  console.log('DEVLAB_COURSE_PROFILE '+JSON.stringify({open_view_ms:opened,render_p95_ms:plain.map(x=>x.result.render_ms.p95_ms),cdp:profiles.map(x=>({mode:x.mode,status:x.status,samples:x.cpu?.sample_count??null}))}));
 });
});
