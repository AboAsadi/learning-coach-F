import {browser,$,expect} from '@wdio/globals';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {benchmarkTyping,saveBenchmark} from './_devlab/performance.mjs';
import {auditSession} from './audit-session.mjs';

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
     const resourceModes=['adaptive','efficiency','balanced','performance','observe'];
     if(resourceModes.includes(kind)){
       if(!p.educationalResources?.setMode||!p.educationalResources?.report)throw Error('educational resource manager missing');
       p.educationalResources.setMode(kind);
       p.educationalResources.samplePressure();
       const state=p.educationalResources.report();
       if(state.adaptive?.mode!==kind)throw Error('educational resource mode was not applied');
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
     const started=Date.now();let cycles=0;const memory={samples:0,first_rss_bytes:null,last_rss_bytes:null,peak_rss_bytes:null,first_heap_bytes:null,last_heap_bytes:null,peak_heap_bytes:null};
     // Optional local endurance: repeated actual editor transactions, no fixed
     // wall-time claim from the short CI. Retain only aggregate sample counts.
     while(Date.now()-started<plan.duration_seconds*1000){
       await benchmarkTyping(browser,editor,{count:10});cycles++;
       const m=await browser.execute(()=>{try{const v=process.memoryUsage();return {rss:v.rss,heap:v.heapUsed};}catch(_){return null;}});
       if(m&&Number.isFinite(m.rss)&&Number.isFinite(m.heap)){memory.samples++;memory.first_rss_bytes??=m.rss;memory.first_heap_bytes??=m.heap;memory.last_rss_bytes=m.rss;memory.last_heap_bytes=m.heap;memory.peak_rss_bytes=Math.max(memory.peak_rss_bytes||0,m.rss);memory.peak_heap_bytes=Math.max(memory.peak_heap_bytes||0,m.heap);}
       await browser.pause(Math.min(10000,Math.max(0,plan.duration_seconds*1000-(Date.now()-started))));
     }
     endurance={duration_ms:Date.now()-started,cycles,memory};
   }
   let integrity=null,performanceReport=null,educationResourceReport=null;
   if(!reference){
     const collected=await browser.execute(async ({id,kind})=>{
       const p=window.app.plugins.plugins[id],t=p.telemetry;
       if(['adaptive','efficiency','balanced','performance','observe'].includes(kind)){
         const resources=p.educationalResources;
         if(!resources)throw Error('educational resource manager missing');
         const cpu=await resources.schedule('education_cpu',()=>({completed:true,mode:kind}),{bytes:1024});
         const worker=await resources.summarizeDemoInWorker('Synthetic educational worker benchmark');
         if(cpu.completed!==true||worker.words<1)throw Error('educational resource workload failed');
         const report=resources.report();
         if(report.adaptive?.mode!==kind||report.scheduler?.active!==0||report.scheduler?.queued!==0||report.workers?.active!==0||report.memory?.reserved_bytes!==0)throw Error('educational resource cleanup or mode mismatch');
         window.__devlabEducationResourceReport=report;
       }
       const sid=t.sessionId,allocatedBeforeStop=t.globalSequence,insertedChars=t.metrics.inserted_chars;
       if(window.app.vault.configDir!=='.obsidian')throw Error('unexpected fixture config directory');
       await t.stopLogging('plugin_unload');
       // Combined candidate: compare the recorder's own report with the lab audit.
       let quality=null;
       if(typeof t.rQualityClaim==='function'){
         const claim=await t.rQualityClaim(sid);
         const report=await t.rQualityReport(sid,null);
         quality={claim_available:!!claim,generated:claim?.generated_q??null,missing:report.capture?.missing_event_count??null,completeness:report.capture?.completeness??null,stream_claim_records:claim?Object.fromEntries(Object.entries(claim.streams).map(([k,v])=>[k,v.records])):null};
       }
       return {sid,allocatedBeforeStop,insertedChars,quality,performance:p.getPerformanceReport?.()??null};
     },{id,kind:plan.case});
     educationResourceReport=await browser.execute(()=>window.__devlabEducationResourceReport??null);
     integrity=await auditSession(path.join(root,'.devlab-runtime','vault','.obsidian','plugins',id,'logs'),collected.sid,collected);
     performanceReport=collected.performance;
     integrity.recorder_quality=collected.quality;
     if(plan.require_quality&&plan.case!=='baseline'&&!collected.quality)throw Error('combined_candidate_quality_missing');
   }
   const processStats=await browser.execute(()=>{try{const m=process.memoryUsage();return {rss_bytes:m.rss,heap_used_bytes:m.heapUsed};}catch(_){return null;}});
   const row={...results,case:plan.case,vault_notes:plan.vault_notes,workload:plan.duration_seconds>0?'typing-pointer-endurance':'typing-pointer-short',duration_seconds:plan.duration_seconds,
     appVersion:String(await browser.getObsidianVersion()),installerVersion:String(await browser.getObsidianInstallerVersion()),plugin:info,integrity,performance:performanceReport,educational_resources:educationResourceReport,process:processStats,endurance};
   await saveBenchmark('learning-coach-benchmark',row);
   // Explicit aggregate-only stdout marker also survives service report-path issues.
   console.log('DEVLAB_BENCHMARK_JSON '+JSON.stringify({schema_version:'1.0.0',platform:process.platform,arch:process.arch,...row}));
   if(!reference){
     expect(integrity.manifest_status).toBe('completed');
     expect(integrity.editor_updates).toBeGreaterThan(0);
     expect(integrity.pointer_records).toBeGreaterThan(0);
     expect(integrity.issues.malformed).toBe(0);
     expect(integrity.issues.duplicates).toBe(0);
     expect(integrity.issues.stream_order).toBe(0);
     // Deliberately fail if capture is incomplete: don't hide loss as optimization.
     expect(integrity.status).toBe('observed_sequences_ok');
     if(plan.require_quality&&plan.case!=='baseline'){
       expect(integrity.recorder_quality.claim_available).toBe(true);
       expect(integrity.recorder_quality.generated).toBe(integrity.boundary_generated_q);
       expect(integrity.recorder_quality.missing).toBe(integrity.exact_missing);
       expect(integrity.recorder_quality.completeness).toBe(integrity.exact_capture_completeness);
       expect(integrity.recorder_quality.stream_claim_records).toEqual(integrity.stream_counts);
     }
   }
 });
});
