// Reproducible development build based on the exact-source 6.4.1 modules.
// Adds the independently tested local snapshot module; no network uploader added.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const parts = [
  'bundle-header.js',
  "00-runtime-and-core.js",
  "05-course-registry.js",
  "08-auto-updater-core.js",
  "09-auto-updater.js",
  "10-plugin-and-settings.js",
  "11-assigned-plugins.js",
  "15-course-hub.js",
  "20-tutorial-controller.js",
  "30-editor-guidance.js",
  "40-lessons.js",
  "41-git-course.js",
  "42-git-terminal-course.js",
  "50-course-files.js",
  "60-workspace-targeting.js",
  "70-positioning.js",
  "80-help-and-assist.js",
  "90-telemetry-05-telemetry-subsystem.js",
  "91-telemetry-06-telemetry-codec-v4.js",
  "92-telemetry-07-telemetry-transport-v4.js",
  "93-telemetry-08-resilience.js",
  "94-embedded-recorder.js",
  "95-update-integration.js",
  "96-snapshot-ui.js",
  "99-export.js",
];
const bytes = Buffer.concat(parts.map(name => {
  if (name === '10-plugin-and-settings.js') {
    const source=fs.readFileSync(path.join(dir,'src','resource-manager.cjs'),'utf8');
    return Buffer.concat([Buffer.from('const LearningCoachResources = (() => { const module = { exports: {} };\n'+source+'\nreturn module.exports; })();\n'),fs.readFileSync(path.join(dir,'src',name))]);
  }
  if (name === '90-telemetry-05-telemetry-subsystem.js') {
    const wrap=(name,source)=>Buffer.from('const '+name+' = (() => { const module = { exports: {} };\n'+source+'\nreturn module.exports; })();\n');
    const read=f=>fs.readFileSync(path.join(dir,'src',f),'utf8');
    return Buffer.concat([
      wrap('LearningCoachPerformance',read('performance-monitor.cjs')),
      wrap('OperationalSqlite',read('operational-sqlite.cjs')),
      wrap('TelemetryStateStore',read('telemetry-state-store.cjs').replace("const O=require('./operational-sqlite.cjs');",'const O=OperationalSqlite;')),
      wrap('SnapshotQueue',read('snapshot-queue.cjs').replace("const O=require('./operational-sqlite.cjs');",'const O=OperationalSqlite;')),
      fs.readFileSync(path.join(dir,'src',name))]);
  }
  if (name === '93-telemetry-08-resilience.js') {
    const source=fs.readFileSync(path.join(dir,'src','session-quality.cjs'),'utf8');
    return Buffer.concat([Buffer.from('const SessionQuality = (() => { const module = { exports: {} };\n'+source+'\nreturn module.exports; })();\n'),fs.readFileSync(path.join(dir,'src',name))]);
  }
  if (name === '96-snapshot-ui.js') {
    // Keep the tested Node core available to the Obsidian renderer without runtime file reads.
    const core = fs.readFileSync(path.join(dir, 'src', 'snapshot-core.cjs')).toString('utf8')
      .replace("const RecoveryForensics = require('./recovery-forensics.cjs');", '')
      .replace("const RecoveryIncremental = require('./recovery-incremental.cjs');", '')
      .replace("const RecoverySqlite = require('./recovery-store.cjs');", '');
    const incremental = fs.readFileSync(path.join(dir, 'src', 'recovery-incremental.cjs')).toString('utf8')
      .replace("require('./recovery-forensics.cjs')", 'RecoveryForensics');
    const sqlite = fs.readFileSync(path.join(dir, 'src', 'recovery-store.cjs')).toString('utf8')
      .replace("const Legacy=require('./recovery-incremental.cjs');", 'const Legacy=RecoveryIncremental;')
      .replace("const O=require('./operational-sqlite.cjs');", 'const O=OperationalSqlite;');
    const settings = fs.readFileSync(path.join(dir, 'src', 'recovery-settings.cjs'));
    const uploader = fs.readFileSync(path.join(dir, 'src', 'snapshot-uploader.cjs'));
    const enrollment = fs.readFileSync(path.join(dir, 'src', 'snapshot-enrollment.cjs'));
    const auto = fs.readFileSync(path.join(dir, 'src', 'snapshot-auto.cjs')).toString('utf8')
      .replace("const SnapshotEnrollment=require('./snapshot-enrollment.cjs');", '')
      .replace("const SnapshotQueue=require('./snapshot-queue.cjs');", '');
    const forensic = fs.readFileSync(path.join(dir, 'src', 'recovery-forensics.cjs'));
    const forensicStart = Buffer.from('const RecoveryForensics = (() => { const module = { exports: {} };\n');
    const forensicEnd = Buffer.from('\nreturn module.exports; })();\n');
    const wrapperStart = Buffer.from('const VaultSnapshotCore = (() => { const module = { exports: {} };\n');
    const wrapperEnd = Buffer.from('\nreturn module.exports; })();\n');
    const incrementalStart = Buffer.from('const RecoveryIncremental = (() => { const module = { exports: {} };\n');
    const settingsStart = Buffer.from('const RecoverySettings = (() => { const module = { exports: {} };\n');
    return Buffer.concat([forensicStart, forensic, forensicEnd,
      incrementalStart, Buffer.from(incremental), forensicEnd,
      Buffer.from('const RecoverySqlite = (() => { const module = { exports: {} };\n'), Buffer.from(sqlite), forensicEnd,
      settingsStart, settings, forensicEnd,
      Buffer.from('const SnapshotUploader = (() => { const module = { exports: {} };\n'), uploader, forensicEnd,
      Buffer.from('const SnapshotEnrollment = (() => { const module = { exports: {} };\n'), enrollment, forensicEnd,
      Buffer.from('const TeamSnapshotAuto = (() => { const module = { exports: {} };\n'), Buffer.from(auto), forensicEnd,
      wrapperStart, Buffer.from(core), wrapperEnd, fs.readFileSync(path.join(dir, 'src', name))]);
  }
  return fs.readFileSync(path.join(dir, 'src', name));
}));
fs.writeFileSync(path.join(dir, 'main.js'), bytes);
console.log(`Built main.js (${bytes.byteLength} bytes) from ${parts.length - 1} modules plus snapshot core.`);
