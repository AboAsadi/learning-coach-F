import {browser,$,expect} from '@wdio/globals';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {benchmarkTyping,saveBenchmark} from './_devlab/performance.mjs';

const root=process.env.DEVLAB_ROOT;
const plan=JSON.parse(await readFile(path.join(root,'plan.json'),'utf8'));
const id='markdown-learning-coach-v5';
const pluginReady=()=>browser.execute(id=>{
  const p=window.app?.plugins?.plugins?.[id];return !!p?.telemetry?.isLogging&&!p.researchRecorder?.startPromise;
},id);
describe('Learning Coach synthetic offline comparison',()=>{
 it('exercises real editor, pointer capture, local persistence and background work',async()=>{
   if(plan.case!=='warmup'&&process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw Error('consumer test requires isolated runner');
   const reference=plan.case==='warmup'||plan.case==='reference';
   if(!reference)await browser.waitUntil(pluginReady,{timeout:60000,timeoutMsg:'Learning Coach did not start recorder'});
   const info=await browser.execute(async ({id,kind})=>{
     const app=window.app;if(!app)throw Error('Obsidian app unavailable');
     const p=app.plugins.plugins[id];
     if(kind==='reference'||kind==='warmup'){if(p)throw Error('reference unexpectedly loaded Learning Coach');}
     else if(!p?.telemetry)throw Error('missing recorder');
     if(kind==='observe'||kind==='balanced'){
       if(!p.performanceManager||!p.getPerformanceReport)throw Error('candidate performance manager missing');
       p.performanceManager.setProfile(kind);
     }
     const file=app.vault.getAbstractFileByPath('Welcome.md');
     if(!file)throw Error('synthetic fixture missing');
     await app.workspace.getLeaf(false).openFile(file,{state:{mode:'source'}});
     const t=p?.telemetry;
     return {version:p?.manifest?.version??null,pointer_sample_ms:t?.settings?.pointerMoveSampleMs??null,flush_ms:t?.settings?.flushIntervalMs??null,heartbeat_s:t?.settings?.heartbeatSeconds??null};
   },{id,kind:plan.case});
   if(!reference){
     expect(info.pointer_sample_ms).toBe(25);expect(info.flush_ms).toBe(750);expect(info.heartbeat_s).toBe(30);
   }
   const editor=$('.markdown-source-view .cm-content[contenteditable="true"]');
   await editor.waitForDisplayed({timeout:30000});
   // Open a synthetic note, then use real WebDriver key input. Pointer stress is
   // generated DOM input with a fixed cadence, not a physical mouse benchmark.
   const before=await browser.execute(()=>window.app.workspace.activeLeaf.view.editor.getValue().length);
   await browser.execute(({id,reference})=>{
     const app=window.app,p=app.plugins.plugins[id],t=p?.telemetry;
     window.__devlabPointerCount=0;
     const target=document.querySelector('.markdown-source-view .cm-content');
     if(!target)throw Error('editor target missing');
     const timer=setInterval(()=>{
       const i=++window.__devlabPointerCount;
       target.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:20+i%200,clientY:20+i%100,pointerType:'mouse'}));
       if(i>=100)clearInterval(timer);
     },35);
     if(!reference){
       // The canonical recorder and backup code run unmodified; no network access.
       void t.captureGraphCheckpoint('manual_command');
       const a=p.snapshotManager?.autoBackup;
       if(a?.running&&!a.busy)void a.tick();
     }
   },{id,reference});
   const results=await benchmarkTyping(browser,editor,{count:30});
   await browser.waitUntil(async()=>await browser.execute(()=>window.__devlabPointerCount>=100),{timeout:15000});
   const after=await browser.execute(()=>window.app.workspace.activeLeaf.view.editor.getValue().length);
   expect(after-before).toBe(30);
   expect(results.input_events).toBeGreaterThan(0);
   expect(results.timer_delay.count).toBeGreaterThan(0);
   expect(results.input_to_next_animation_callback.count).toBeGreaterThan(0);
   let endurance=null;
   if(plan.duration_seconds>0){
     const started=Date.now();let cycles=0;
     // Optional local endurance: repeated actual editor transactions, no fixed
     // wall-time claim from the short CI. Retain only aggregate sample counts.
     while(Date.now()-started<plan.duration_seconds*1000){
       await benchmarkTyping(browser,editor,{count:10});cycles++;
       await browser.pause(Math.min(10000,Math.max(0,plan.duration_seconds*1000-(Date.now()-started))));
     }
     endurance={duration_ms:Date.now()-started,cycles};
   }
   let integrity=null,performanceReport=null;
   if(!reference){
     const collected=await browser.execute(async id=>{
       const p=window.app.plugins.plugins[id],t=p.telemetry;
       const sid=t.sessionId;
       const allocatedBeforeStop=t.globalSequence;
       const edits=t.metrics.inserted_chars;
       await t.stopLogging('plugin_unload');
       const adapter=window.app.vault.adapter;
       const manifest=JSON.parse(await adapter.read(t.sessionPath(sid)));
       const seen=new Set(),counts={},issues={duplicates:0,malformed:0,stream_order:0};
       let drops=0,pointers=0,editorUpdates=0,highest=0;
       for(const stream of ['forensic','research','episodes','checkpoints','errors']){
         const filename=t.streamPath(stream,sid);let previous=0,sq=0;
         if(!(await adapter.exists(filename))){counts[stream]=0;continue;}
         const lines=(await adapter.read(filename)).split('\n').filter(Boolean);counts[stream]=lines.length;
         for(const line of lines){
           let r;try{r=JSON.parse(line);}catch(_){issues.malformed++;continue;}
           if(!Number.isSafeInteger(r.q)||r.q<=0||!Number.isSafeInteger(r.sq)||r.sq<=0){issues.malformed++;continue;}
           if(r.q<=previous||r.sq<=sq)issues.stream_order++;previous=r.q;sq=r.sq;
           if(seen.has(r.q))issues.duplicates++;seen.add(r.q);highest=Math.max(highest,r.q);
           if(r.e==='records_dropped'&&Number.isSafeInteger(r.x?.count))drops+=r.x.count;
           if(r.e==='pointermove')pointers++;
           if(r.e==='editor_update')editorUpdates++;
         }
       }
       const observedMissing=highest-seen.size;
       const bad=manifest.status!=='completed'||Object.values(issues).some(Boolean)||observedMissing>0||drops>0||editorUpdates===0||pointers===0;
       // Legacy recorder has no sealed end boundary: highest observed ID is not
       // proof that no trailing events were lost. Report the observed lower bound.
       const report={status:bad?'incomplete':'observed_sequences_ok',observed_missing:observedMissing,highest_observed_q:highest,
         allocated_before_stop:allocatedBeforeStop,unique_records:seen.size,stream_counts:counts,issues,reported_drops:drops,
         pointer_records:pointers,editor_updates:editorUpdates,inserted_chars_before_stop:edits,manifest_status:manifest.status,
         exact_capture_completeness:null};
       return {integrity:report,performance:p.getPerformanceReport?.()??null};
     },id);
     integrity=collected.integrity;performanceReport=collected.performance;
   }
   const processStats=await browser.execute(()=>{try{const m=process.memoryUsage();return {rss_bytes:m.rss,heap_used_bytes:m.heapUsed};}catch(_){return null;}});
   const row={...results,case:plan.case,vault_notes:plan.vault_notes,workload:plan.duration_seconds>0?'typing-pointer-endurance':'typing-pointer-short',duration_seconds:plan.duration_seconds,
     appVersion:String(await browser.getObsidianVersion()),installerVersion:String(await browser.getObsidianInstallerVersion()),plugin:info,integrity,performance:performanceReport,process:processStats,endurance};
   await saveBenchmark('learning-coach-benchmark',row);
   if(!reference){
     expect(integrity.manifest_status).toBe('completed');
     expect(integrity.editor_updates).toBeGreaterThan(0);
     expect(integrity.pointer_records).toBeGreaterThan(0);
     expect(integrity.issues.malformed).toBe(0);
     expect(integrity.issues.duplicates).toBe(0);
     expect(integrity.issues.stream_order).toBe(0);
     // Deliberately fail if capture is incomplete: don't hide loss as optimization.
     expect(integrity.status).toBe('observed_sequences_ok');
   }
 });
});
