import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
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
