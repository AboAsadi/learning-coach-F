// Deliberate fault injection in a disposable, offline renderer only.
import {browser,expect} from '@wdio/globals';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.env.DEVLAB_ROOT,id='markdown-learning-coach-v5';
const plan=JSON.parse(await readFile(path.join(root,'plan.json'),'utf8'));
const markerPath=path.join(root,'crash-intent.json');
if(process.env.DEVLAB_NETWORK_ISOLATED!=='1')throw Error('offline crash harness required');
async function ready(){await browser.waitUntil(()=>browser.execute(id=>{const p=window.app?.plugins?.plugins?.[id];return !!p?.telemetry?.isLogging&&!p.researchRecorder?.startPromise;},id),{timeout:60000});}
describe('Abrupt renderer WAL recovery (synthetic)',()=>{
 it('durably injects WAL then crashes only the disposable renderer, or verifies restart',async()=>{
   await ready();
   if(plan.case==='crash-write'){
     const marker=await browser.execute(async id=>{
       const t=window.app.plugins.plugins[id].telemetry;
       if(process.type!=='renderer'||typeof process.kill!=='function')throw Error('renderer_crash_api_unavailable');
       t.stopTimers();
       for(let i=0;i<64&&(t.queue.length||t.flushPromise||t.droppedRecords);i++)await t.flush();
       if(t.queue.length||t.flushPromise||t.storageSuspended)throw Error('pre_crash_flush_failed');
       // Same fault window as production flush: atomic WAL written before the
       // SQLite journal index and canonical append. The record is synthetic.
       const seq=t.nextSequence('forensic'),sid=t.sessionId;
       const record={v:2,q:seq.q,sq:seq.sq,t:t.elapsedMs(),e:'devlab_wal_fault_marker',c:'logger',s:'devlab'};
       await t.rAtomicJson(t.rJournal(sid),{version:1,session_id:sid,groups:{forensic:[record]}});
       return {sid,q:seq.q,sq:seq.sq};
     },id);
     await writeFile(markerPath,JSON.stringify(marker),{flag:'wx'});
     // Electron renderer only; no host PID lookup or broad process termination.
     let disconnected=false;
     try{await browser.execute(()=>{process.kill(process.pid,'SIGKILL');});}
     catch(error){disconnected=/disconnected|invalid session id|chrome not reachable|target closed|tab crashed|session deleted|no such window|renderer/i.test(String(error?.message||error));}
     if(!disconnected)throw Error('renderer_crash_not_observed');
     console.log('DEVLAB_RENDERER_DISCONNECTED');
     // A disconnect is not proof by itself. Shell verifies original running
     // manifest and WAL presence before starting phase two.
     return;
   }
   if(plan.case!=='crash-recover')throw Error('invalid_crash_phase');
   const marker=JSON.parse(await readFile(markerPath,'utf8'));
   const result=await browser.execute(async ({id,marker})=>{
     const t=window.app.plugins.plugins[id].telemetry;
     if(t.sessionId===marker.sid)throw Error('fresh_session_not_started');
     await t.rReplayAllJournals();
     const state=await t.v4ReadState(marker.sid);
     await t.v4RecoverInterruptedSession(marker.sid,state);
     const adapter=window.app.vault.adapter;
     const mf=JSON.parse(await adapter.read(t.sessionPath(marker.sid)));
     const rows=(await adapter.read(t.streamPath('forensic',marker.sid))).split('\n').filter(Boolean).map(JSON.parse);
     const matches=rows.filter(r=>r.q===marker.q&&r.sq===marker.sq&&r.e==='devlab_wal_fault_marker').length;
     const report=typeof t.rQualityReport==='function'?await t.rQualityReport(marker.sid,null,{refresh:true}):null;
     return {old_status:mf.status,old_record_replayed_exactly_once:matches===1,old_boundary_unknown:report?report.capture.completeness===null:null,
       wal_removed:!(await adapter.exists(t.logRoot+'/wal-'+marker.sid+'.json')),new_session_active:t.isLogging};
   },{id,marker});
   await writeFile(path.join(root,'crash-recovery-result.json'),JSON.stringify(result,null,2));
   console.log('DEVLAB_CRASH_RESULT '+JSON.stringify(result));
   expect(result.old_status).toBe('interrupted');
   expect(result.old_record_replayed_exactly_once).toBe(true);
   expect(result.wal_removed).toBe(true);
   expect(result.new_session_active).toBe(true);
   expect(result.old_boundary_unknown).toBe(true);
 });
});
