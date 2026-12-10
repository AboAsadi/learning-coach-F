const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const root=__dirname+'/../src/';
const core=fs.readFileSync(root+'00-runtime-and-core.js','utf8');
const plugin=fs.readFileSync(root+'10-plugin-and-settings.js','utf8');
const recorder=fs.readFileSync(root+'94-embedded-recorder.js','utf8');
const telemetry=fs.readFileSync(root+'90-telemetry-05-telemetry-subsystem.js','utf8');
const bundle=fs.readFileSync(__dirname+'/../main.js','utf8');
test('research recording defaults to existing behaviour but supports explicit opt-out',()=>{
 assert.match(core,/researchEnabled: typeof v\.researchEnabled === 'boolean' \? v\.researchEnabled : true/);
 assert.match(plugin,/async setResearchEnabled\(enabled\)/);
 assert.match(plugin,/setName\('ثبت پژوهشی'\)/);
});
test('disabled research blocks startup, future uploads and retries',()=>{
 assert.match(recorder,/this\.owner\.settings\?\.researchEnabled === false/);
 assert.match(recorder,/disableResearch\(\)/);
 assert.match(recorder,/owner\.settings\?\.researchEnabled === false \|\| !this\.telemetry\?\.isLogging/);
 assert.match(telemetry,/if \(!this\.researchEnabled\) throw new Error\('research_disabled'\)/);
 assert.match(telemetry,/if \(!this\.researchEnabled \|\| this\.pendingRetryInFlight/);
 assert.match(telemetry,/if \(!this\.researchEnabled \|\| !this\.isLogging\)/);
 assert.match(telemetry,/activeUploadRequests/);
 assert.equal(telemetry.split('this.trackActiveUploadRequest(request)').length-1,3);
 assert.match(bundle,/research_disabled/);
});
test('disabling preserves local records and skips automatic transfer',()=>{
 assert.match(telemetry,/stopLogging\('research_disabled'\)/);
 assert.match(telemetry,/reason !== 'research_disabled'/);
 assert.match(telemetry,/request\.destroy\(new Error\('research_disabled'\)\)/);
});
