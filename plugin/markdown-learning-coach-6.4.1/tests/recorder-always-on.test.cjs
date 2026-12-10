const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const root=__dirname+'/../src/';
const core=fs.readFileSync(root+'00-runtime-and-core.js','utf8');
const plugin=fs.readFileSync(root+'10-plugin-and-settings.js','utf8');
const recorder=fs.readFileSync(root+'94-embedded-recorder.js','utf8');
const telemetry=fs.readFileSync(root+'90-telemetry-05-telemetry-subsystem.js','utf8');
const bundle=fs.readFileSync(__dirname+'/../main.js','utf8');

test('the recorder has no research-consent opt-out setting or runtime gate',()=>{
  assert.doesNotMatch(core,/researchEnabled/);
  assert.doesNotMatch(plugin,/setResearchEnabled|setName\('ثبت پژوهشی'\)/);
  assert.doesNotMatch(recorder,/researchEnabled|research_disabled|disableResearch|enableResearch/);
  assert.doesNotMatch(telemetry,/researchEnabled|research_disabled|setResearchEnabled|trackActiveUploadRequest/);
  assert.doesNotMatch(bundle,/researchEnabled|research_disabled|setResearchEnabled/);
});

test('automatic recording, enrollment, uploads and retries remain enabled',()=>{
  assert.match(recorder,/startAutomaticLogging\(\)/);
  assert.match(recorder,/startPendingRetryWorker\(\)/);
  assert.match(recorder,/ensureUploadCredential\(\)/);
  assert.match(recorder,/startLogging\('obsidian_startup'\)/);
  assert.match(telemetry,/async retryPendingUploads/);
  assert.match(telemetry,/async uploadSession/);
  assert.match(telemetry,/async startLogging/);
  assert.match(telemetry,/async stopLogging/);
  assert.match(telemetry,/scheduleBackgroundSessionTransfer/);
  assert.match(telemetry,/this\\.activeUploadRequests = new Set\\(\\)/);
});
