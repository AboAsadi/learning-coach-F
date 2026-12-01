import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('report exposes failed consent and escapes untrusted synthetic values',()=>{
 const d=mkdtempSync(path.join(tmpdir(),'devlab-report-'));
 try{
  writeFileSync(path.join(d,'consent-audit.json'),JSON.stringify({results:[{title:'<script>bad</script>',passed:false,status:'FAIL',actions:['start'] }]}));
  const result=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/report.mjs',import.meta.url)),d],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const html=readFileSync(path.join(d,'index.html'),'utf8');
  assert.match(html,/class="bad">FAIL/);
  assert.match(html,/&lt;script&gt;bad/);
  assert.ok(!html.includes('<script>bad</script>'));
  assert.match(html,/No observations recorded/);
  assert.match(html,/Historical manual upgrade/);
  assert.match(html,/Not recorded/);
  assert.match(html,/Synthetic protocol network metadata/);
 }finally{rmSync(d,{recursive:true,force:true});}
});

test('note-only evidence cannot mark course migration or full soak passed',()=>{
 const d=mkdtempSync(path.join(tmpdir(),'devlab-report-'));
 try{
  mkdirSync(path.join(d,'historical-622-note-only'));mkdirSync(path.join(d,'soak'));
  writeFileSync(path.join(d,'historical-622-note-only','summary.json'),JSON.stringify({passed:true,scope:'Notes only'}));
  writeFileSync(path.join(d,'soak','checkpoint-30min.json'),JSON.stringify({passed:true,scope:'Checkpoint only'}));
  const result=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/report.mjs',import.meta.url)),d],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const html=readFileSync(path.join(d,'index.html'),'utf8');
  assert.match(html,/Historical 6.2.2 course-state upgrade<\/td><td>Not recorded/);
  assert.match(html,/Historical 6.2.2 note-only upgrade<\/td><td>Passed/);
  assert.match(html,/Soak 30-minute checkpoint<\/td><td>Passed/);
  assert.match(html,/Time-bounded synthetic soak<\/td><td>Not recorded/);
 }finally{rmSync(d,{recursive:true,force:true});}
});
