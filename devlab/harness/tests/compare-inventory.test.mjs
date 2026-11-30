import test from 'node:test';
import assert from 'node:assert/strict';
import {compare} from '../scripts/compare-inventory.mjs';
test('classifies added, removed and size-changed files',()=>{
 const f=(path,size)=>({path,kind:'file',size});
 const a=compare({files:[f('old.md',3),f('edit.md',2),f('same.md',4)]},{files:[f('new.md',1),f('edit.md',3),f('same.md',4)]});
 assert.deepEqual(a.added.map(x=>x.path),['new.md']);
 assert.deepEqual(a.removed.map(x=>x.path),['old.md']);
 assert.deepEqual(a.changed.map(x=>x.path),['edit.md']);
});

test('detects equal-size files with changed hashes',()=>{const f=sha256=>({path:'test.md',kind:'file',size:2,sha256});assert.equal(compare({files:[f('a')]},{files:[f('b')]}).changed.length,1);});
