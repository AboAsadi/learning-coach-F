import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {inventory,delta} from '../scripts/manual-observer.mjs';
test('manual aggregate observer reports only bounded synthetic metadata changes',()=>{
 const d=mkdtempSync(path.join(tmpdir(),'devlab-observe-'));
 try{
  writeFileSync(path.join(d,'synthetic.md'),'synthetic');
  const before=inventory(d);
  writeFileSync(path.join(d,'synthetic.md'),'changed synthetic');
  mkdirSync(path.join(d,'new'));
  const after=inventory(d);
  assert.deepEqual(delta(before,after),{added:1,removed:0,modified:1});
  assert.ok(!JSON.stringify(delta(before,after)).includes('synthetic.md'));
 }finally{rmSync(d,{recursive:true,force:true});}
});
