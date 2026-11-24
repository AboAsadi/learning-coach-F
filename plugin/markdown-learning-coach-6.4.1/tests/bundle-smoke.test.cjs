'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('production bundle initializes snapshot and settings modules without self-referential bindings', () => {
  const bundle=fs.readFileSync(path.join(__dirname,'../main.js'),'utf8');
  const start=bundle.indexOf('const RecoveryForensics = (() => { const module = { exports: {} };');
  const end=bundle.indexOf('// ---- 99-export.js ----',start);
  assert.ok(start > 0 && end > start);
  const sharedStart=bundle.indexOf('const OperationalSqlite = (() => { const module = { exports: {} };');
  const sharedEnd=bundle.indexOf('// ---- 90-telemetry-05-telemetry-subsystem.js ----',sharedStart);
  assert.ok(sharedStart>0 && sharedEnd>sharedStart);
  const code=bundle.slice(sharedStart,sharedEnd)+bundle.slice(start,end)+'\n({ VaultSnapshotCore, RecoveryForensics, RecoveryIncremental, RecoverySettings, SnapshotUploader, VaultSnapshotManager, OperationalSqlite, TelemetryStateStore, SnapshotQueue })';
  const sandbox={require,Buffer,Blob,console,setTimeout,clearTimeout,Modal:class Modal {},Setting:class Setting {},Notice:class Notice {}};
  const modules=vm.runInNewContext(code,sandbox,{timeout:3000});
  assert.equal(typeof modules.VaultSnapshotCore.captureLocal,'function');
  assert.equal(typeof modules.TelemetryStateStore.read,'function');
  assert.equal(typeof modules.SnapshotQueue.open,'function');
  assert.equal(typeof modules.RecoveryIncremental.plan,'function');
  assert.equal(typeof modules.RecoverySettings.tryApply,'function');
  assert.equal(typeof modules.SnapshotUploader.uploadArchive,'function');
  assert.equal(typeof modules.SnapshotUploader.testUpload,'function');
  assert.equal(typeof modules.VaultSnapshotManager,'function');
});
