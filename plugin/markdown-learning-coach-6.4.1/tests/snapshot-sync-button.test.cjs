'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function setup({running=true,busy=false,state='ok',tickError=null}={}) {
  const messages=[];
  const commands=[];
  const settings=[];
  let ticks=0;
  let lastTickOptions=null;
  class Notice {
    constructor(message) { messages.push(String(message)); }
  }
  class Setting {
    constructor() { settings.push(this); }
  }
  const app={};
  const status={state,lastError:null,lastUploadedAt:'2026-11-22T12:00:00Z'};
  const backup={
    running,busy,
    async tick(options){
      ticks++;
      lastTickOptions=options;
      if(tickError) throw tickError;
      status.state='ok';
    },
  };
  const source=fs.readFileSync(path.join(__dirname,'../src/96-snapshot-ui.js'),'utf8');
  const context={
    Modal:class Modal{},Setting,Notice,
    TeamSnapshotAuto:{TeamSnapshotAutoSync:class {}},
    VaultSnapshotCore:{},SnapshotUploader:{},
    console:{error(){}},
  };
  const Manager=vm.runInNewContext(source+'\nVaultSnapshotManager',context);
  const manager=Object.create(Manager.prototype);
  manager.plugin={
    app,
    addCommand:command=>{commands.push(command);},
    addStatusBarItem:()=>({setText(){},setAttribute(){}}),
  };
  manager.autoBackup=backup;
  manager.autoState=status;
  const root={
    createEl(){throw new Error('Snapshot settings panel must be removed');},
  };
  manager.renderSettings(root);
  assert.equal(settings.length,0,'No Snapshot settings controls may be rendered.');
  manager.register();
  const sync=commands.find(x=>x.id==='team-autobackup-sync-now');
  assert.ok(sync?.callback,'Manual sync must remain a registered command.');
  return {sync,settings,messages,manager,backup,get ticks(){return ticks;},
    get lastTickOptions(){return lastTickOptions;}};
}
async function runSyncCommand(setupResult) {
  setupResult.sync.callback();
  // Obsidian's addCommand callback is fire-and-forget; allow async sync to settle.
  await new Promise(resolve=>setImmediate(resolve));
}

test('manual sync command reports stopped state instead of returning silently',async()=>{
  const s=setup({running:false});
  await runSyncCommand(s);
  assert.equal(s.ticks,0);
  assert.ok(s.messages.some(x=>x.includes('آماده نیست')));
});

test('manual sync command reports already-running tick',async()=>{
  const s=setup({busy:true});
  await runSyncCommand(s);
  assert.equal(s.ticks,0);
  assert.ok(s.messages.some(x=>x.includes('در حال اجراست')));
});

test('manual sync command waits for completion and reports last receipt without claiming fresh upload',async()=>{
  const s=setup();
  await runSyncCommand(s);
  assert.equal(s.ticks,1);
  assert.equal(s.lastTickOptions.vaultNow,true,'Manual command must capture current Vault.');
  assert.ok(s.messages.some(x=>x.includes('آغاز شد')));
  assert.ok(s.messages.some(x=>x.includes('نتیجه بررسی Snapshot:')));
  assert.ok(s.messages.some(x=>x.includes('آخرین رسید تأییدشده')));
});

test('manual sync command reports unexpected failures while leaving backup active',async()=>{
  const s=setup({tickError:new Error('synthetic')});
  await runSyncCommand(s);
  assert.equal(s.ticks,1);
  assert.ok(s.messages.some(x=>x.includes('با خطا مواجه شد')));
  assert.equal(s.backup.running,true);
});
