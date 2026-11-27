'use strict';
// Offline operator utility. Run only with all Obsidian instances closed.
// It never activates the v1 index, removes data or changes the live DB schema.
const path=require('node:path');
const L=require('../src/recovery-incremental.cjs');
const S=require('../src/recovery-store.cjs');
(async()=>{
  const [directory,appId,output]=process.argv.slice(2);
  if(!directory||!appId||!output||process.argv.length!==5)
    throw Error('Usage: node tools/export-recovery-legacy.cjs PRIVATE_SNAPSHOT_DIRECTORY APP_ID NEW_OUTPUT_DIRECTORY');
  const index=L.indexLocation(path.resolve(directory),appId,{scoped:true});
  if(!await S.hasSqliteState(index))throw Error('No migrated SQLite state');
  await L.withLock(index,async()=>{
    const store=await S.open(index,appId,{enable:false});
    if(!store)throw Error('No SQLite store');
    try{console.log(JSON.stringify(await store.exportLegacy(path.resolve(output)),null,2));}
    finally{store.close();}
  });
})().catch(e=>{console.error(e.message);process.exitCode=1;});
