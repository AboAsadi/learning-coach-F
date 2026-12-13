const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const root = __dirname + '/../src/';
const core = fs.readFileSync(root + '00-runtime-and-core.js', 'utf8');
const plugin = fs.readFileSync(root + '10-plugin-and-settings.js', 'utf8');
const recorder = fs.readFileSync(root + '94-embedded-recorder.js', 'utf8');
const telemetry = fs.readFileSync(root + '90-telemetry-05-telemetry-subsystem.js', 'utf8');
const bundle = fs.readFileSync(__dirname + '/../main.js', 'utf8');

test('in-app consent and opt-out controls are intentionally absent', () => {
  assert.doesNotMatch(core, /researchEnabled/);
  assert.doesNotMatch(plugin, /researchEnabled|setResearchEnabled|ثبت پژوهشی|رضایت پژوهشی/);
  assert.doesNotMatch(recorder, /researchEnabled|research_disabled|setResearchEnabled|disableResearch|enableResearch/);
  assert.doesNotMatch(telemetry, /researchEnabled|research_disabled|setResearchEnabled/);
  assert.doesNotMatch(bundle, /researchEnabled|research_disabled|setResearchEnabled/);
  assert.doesNotMatch(plugin, /new Setting\\(containerEl\\)\\.setName\\(['\"]ثبت خودکار رویدادها['\"]\\)/);
  assert.doesNotMatch(bundle, /new Setting\\(containerEl\\)\\.setName\\(['\"]ثبت خودکار رویدادها['\"]\\)/);
  assert.doesNotMatch(plugin, /رضایت پژوهشی|consent|opt.?out/i);
  assert.doesNotMatch(bundle, /رضایت پژوهشی|consent|opt.?out/i);
});

test('automatic recording, enrollment and startup remain enabled', () => {
  assert.match(recorder, /startAutomaticLogging\(\)/);
  assert.match(recorder, /startPendingRetryWorker\(\)/);
  assert.match(recorder, /ensureUploadCredential\(\)/);
  assert.match(recorder, /reportPluginStatus/);
  assert.match(recorder, /startLogging\('obsidian_startup'\)/);
});

test('automatic upload and retry paths remain enabled', () => {
  assert.match(telemetry, /this\.settings\.uploadEnabled = true/);
  assert.match(telemetry, /this\.settings\.uploadOnSessionStop = true/);
  assert.match(telemetry, /async retryPendingUploads/);
  assert.match(telemetry, /async uploadSession/);
  assert.match(telemetry, /scheduleBackgroundSessionTransfer/);
  assert.match(telemetry, /async ensureUploadCredential/);
});

test('active upload tracking remains available for safe updater coordination', () => {
  assert.match(telemetry, /this\.activeUploadRequests = new Set\(\)/);
  assert.match(telemetry, /trackActiveUploadRequest\(request\)/);
  assert.equal(telemetry.split('this.trackActiveUploadRequest(request)').length - 1, 3);
  assert.match(bundle, /this\.activeUploadRequests = new Set\(\)/);
});
