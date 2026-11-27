'use strict';
// Isolated metadata pressure test; no actual Vault content or server traffic.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const {performance}=require('node:perf_hooks');
const L=require('../src/recovery-incremental.cjs');
const S=require('../src/recovery-store.cjs');
const appId='synthetic-stress-vault';
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
(async()=>{
  const directory=await fs.mkdtemp(path.join(os.tmpdir(),'lc-sqlite-stress-'));
  const index=L.indexLocation(directory,appId,{scoped:true});
  const levels=[1000,10000,100000,1000000,2000000];
  let store;
  try{
    await L.withLock(index,async()=>{
      store=await S.open(index,appId);
      assert.ok(store,'node:sqlite required for pressure test');
      const db=store.db;
      // Seed only metadata, not note bytes. Bypass normal archive verification
      // solely in this throwaway benchmark to isolate the index workload.
      const name='learning-coach-scoped-recovery-synthetic.jsonl.gz';
      db.prepare('INSERT INTO archives VALUES (?,?,?,?,?,?,?,?)').run(name,'0'.repeat(64),1,2000000,new Date().toISOString(),0,0,Date.now());
      const insert=db.prepare('INSERT INTO recovery_records VALUES (?,?)');
      const known=Array.from({length:1000},(_,i)=>({store:'backups',primaryKey:i,value:{path:'test.md',ts:i,data:'synthetic'}}));
      const ids=[];
      for(const row of known)ids.push(await L.recordIdentity('synthetic-db',row));
      let previous=0;
      const results=[];
      for(const n of levels){
        const start=performance.now();let maxBatch=0;
        for(let i=previous;i<n;i+=1000){
          const t=performance.now();
          db.exec('BEGIN IMMEDIATE');
          for(let j=i;j<Math.min(i+1000,n);j++)insert.run(j<1000?ids[j]:sha('stress-'+j),name);
          db.exec('COMMIT');
          maxBatch=Math.max(maxBatch,performance.now()-t);
          await new Promise(resolve=>setImmediate(resolve));
        }
        const insertMs=performance.now()-start;
        const startPlan=performance.now();
        const plan=await store.plan({metadata:{database_name:'synthetic-db'},backupRows:known,otherRows:[]});
        const planMs=performance.now()-startPlan;
        assert.equal(plan.pending.length,0);assert.equal(plan.alreadyArchived,1000);
        assert.equal(db.prepare('SELECT count(*) AS n FROM recovery_records').get().n,n);
        assert.equal(db.prepare('SELECT 1 FROM recovery_records WHERE record_id=?').get(sha('absent')),undefined);
        db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
        const bytes=(await fs.stat(S.dbName(index))).size;
        results.push({records:n,insert_delta_ms:Math.round(insertMs),max_1000_batch_ms:Math.round(maxBatch),lookup_1000_ms:Math.round(planMs),database_bytes:bytes});
        console.log(JSON.stringify(results.at(-1)));
        previous=n;
      }
      assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
      console.log('PASS: two million indexed identities and membership checks');
      store.close();store=null;
    });
  }finally{if(store)store.close();await fs.rm(directory,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
