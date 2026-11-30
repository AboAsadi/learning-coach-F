import test from 'node:test';
import assert from 'node:assert/strict';
import {startMock} from '../scripts/mock-loopback.mjs';
test('synthetic retry sequence and request metadata only',async()=>{
 const mock=await startMock([{method:'POST',path:'/lab/test',status:503},{method:'POST',path:'/lab/test',status:200}]);
 try{
  for(const status of [503,200]){
   const r=await fetch(mock.url+'/lab/test',{method:'POST',body:'synthetic'});
   assert.equal(r.status,status);await r.json();
  }
  assert.equal(mock.complete(),true);
  assert.deepEqual(mock.events.map(e=>e.status),[503,200]);
  assert.ok(mock.events.every(e=>e.bytes===9));
  assert.ok(!JSON.stringify(mock.events).includes('synthetic'));
 }finally{await mock.close();}
});
