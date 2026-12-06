import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {auditSession} from '../specs/audit-session.mjs';
test('streamed merge checks gaps, manifest counts and absence of exact trailing proof',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'lc-audit-'));
 try{
   const counts={forensic:{pointermove:1,editor_update:1},research:{x:1},episodes:{},checkpoints:{},errors:{}};
   await writeFile(path.join(dir,'session-s1.json'),JSON.stringify({session_id:'s1',status:'completed',event_counts:counts}));
   const lines=a=>a.map(x=>JSON.stringify(x)+'\n').join('');
   await writeFile(path.join(dir,'forensic-raw-s1.jsonl.gz'),gzipSync(lines([{q:1,sq:1,e:'pointermove'},{q:3,sq:2,e:'editor_update'}])));
   await writeFile(path.join(dir,'research-events-s1.jsonl'),lines([{q:2,sq:1,e:'x'}]));
   let r=await auditSession(dir,'s1',{allocatedBeforeStop:3});assert.equal(r.status,'observed_sequences_ok');assert.equal(r.observed_missing,0);assert.equal(r.exact_capture_completeness,null);
   r=await auditSession(dir,'s1',{allocatedBeforeStop:4});assert.equal(r.status,'incomplete');assert.equal(r.observed_missing,1);
   await writeFile(path.join(dir,'research-events-s1.jsonl'),lines([{q:1,sq:1,e:'x'}]));
   r=await auditSession(dir,'s1');assert.equal(r.status,'incomplete');assert.equal(r.issues.duplicates,1);assert.equal(r.observed_missing,null);
 }finally{await rm(dir,{recursive:true,force:true});}
});
