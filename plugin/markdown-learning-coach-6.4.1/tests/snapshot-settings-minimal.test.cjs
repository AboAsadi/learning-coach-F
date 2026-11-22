'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function makeManager() {
  const commands=[];
  const notices=[];
  const statusBar={text:null,title:null,
    setText(value){this.text=value;},
    setAttribute(name,value){if(name==='title')this.title=value;},
  };
  class FakeAutoBackup {
    constructor({onStatus}) {
      this.onStatus=onStatus;
      this.running=true;
      this.busy=false;
      this.calls=[];
    }
    async tick(options) {
      this.calls.push(options);
      this.onStatus({state:'ok',lastError:null,lastUploadedAt:'2026-11-22T20:00:00Z'});
    }
    stop(){this.running=false;}
  }
  const source=fs.readFileSync(path.join(__dirname,'../src/96-snapshot-ui.js'),'utf8');
  const context={
    Modal:class {},
    Notice:class {constructor(message){notices.push(String(message));}},
    Setting:class {constructor(){throw new Error('No Settings controls should render.');}},
    TeamSnapshotAuto:{TeamSnapshotAutoSync:FakeAutoBackup},
    VaultSnapshotCore:{},SnapshotUploader:{},
    console,
  };
  vm.runInNewContext(source+'\n;this.VaultSnapshotManager=VaultSnapshotManager;',context);
  const plugin={
    app:{},manifest:{id:'markdown-learning-coach-v5',version:'6.4.2-beta.6'},
    addStatusBarItem:()=>statusBar,
    addCommand:command=>{commands.push(command);},
  };
  const manager=new context.VaultSnapshotManager(plugin);
  manager.register();
  return {manager,commands,notices,statusBar};
}

test('no Vault/Recovery/auto-backup settings panels are rendered',()=>{
  const {manager,commands}=makeManager();
  const forbidden={createEl:()=>{throw new Error('Settings should stay empty');}};
  assert.equal(manager.renderSettings(forbidden),undefined);
  assert.ok(commands.length>0,'tools are still registered as Obsidian commands');
  assert.ok(commands.some(x=>x.id==='team-autobackup-status'));
  assert.ok(commands.some(x=>x.id==='team-autobackup-sync-now'));
  assert.ok(commands.some(x=>x.id==='inspect-vault-snapshot'));
});

test('manual sync remains available through Command Palette, with honest status',async()=>{
  const {manager,commands,notices,statusBar}=makeManager();
  const sync=commands.find(x=>x.id==='team-autobackup-sync-now');
  assert.ok(sync,'manual sync command must replace removed settings button');
  await manager.syncNow();
  assert.equal(manager.autoBackup.calls.length,1);
  assert.equal(manager.autoBackup.calls[0].vaultNow,true);
  assert.equal(statusBar.text,'LC Backup: ✓');
  assert.ok(notices.some(x=>x.includes('آخرین رسید تأییدشده')));
});

test('manual sync refuses stopped or busy auto-backup without claiming upload',async()=>{
  const {manager,notices}=makeManager();
  manager.autoBackup.running=false;
  await manager.syncNow();
  assert.equal(manager.autoBackup.calls.length,0);
  assert.ok(notices.some(x=>x.includes('آماده نیست')));
  manager.autoBackup.running=true;
  manager.autoBackup.busy=true;
  await manager.syncNow();
  assert.equal(manager.autoBackup.calls.length,0);
  assert.ok(notices.some(x=>x.includes('قبلاً در حال اجراست')));
});
