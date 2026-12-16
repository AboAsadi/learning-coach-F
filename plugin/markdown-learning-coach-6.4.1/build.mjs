// Explicit allowlist for the desktop education and opt-in study runtime.
// Legacy telemetry, graph analysis, automatic archive and device-management
// modules intentionally have no path into this bundle.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.join(dir,'src',file),'utf8');
const wrap = (name, source) => 'const ' + name + ' = (() => { const module = {exports:{}};\n' +
  source + '\nreturn module.exports; })();\n';

function snapshotRuntime() {
  const core = read('snapshot-core.cjs')
    .replace("const RecoveryForensics = require('./recovery-forensics.cjs');", '')
    .replace("const RecoveryIncremental = require('./recovery-incremental.cjs');", '')
    .replace("const RecoverySqlite = require('./recovery-store.cjs');", '');
  const incremental = read('recovery-incremental.cjs')
    .replace("require('./recovery-forensics.cjs')", 'RecoveryForensics');
  const sqlite = read('recovery-store.cjs')
    .replace("const Legacy=require('./recovery-incremental.cjs');", 'const Legacy=RecoveryIncremental;')
    .replace("const O=require('./operational-sqlite.cjs');", 'const O=OperationalSqlite;');
  const auto = read('snapshot-auto.cjs')
    .replace("const SnapshotEnrollment=require('./snapshot-enrollment.cjs');", '')
    .replace("const SnapshotQueue=require('./snapshot-queue.cjs');", '');
  return [
    wrap('OperationalSqlite', read('operational-sqlite.cjs')),
    wrap('SnapshotQueue', read('snapshot-queue.cjs').replace("const O=require('./operational-sqlite.cjs');", 'const O=OperationalSqlite;')),
    wrap('RecoveryForensics', read('recovery-forensics.cjs')),
    wrap('RecoveryIncremental', incremental),
    wrap('RecoverySqlite', sqlite),
    wrap('RecoverySettings', read('recovery-settings.cjs')),
    wrap('SnapshotUploader', read('snapshot-uploader.cjs')),
    wrap('SnapshotEnrollment', read('snapshot-enrollment.cjs')),
    wrap('TeamSnapshotAuto', auto),
    wrap('VaultSnapshotCore', core),
    read('96-snapshot-ui.js'),
  ].join('\n');
}

const parts = [
  'bundle-header.js','00-runtime-and-core.js','05-course-registry.js',
  ['LearningCoachResources','resource-manager.cjs'],['CoachStudy','study-events.cjs'],
  ['SnapshotIdentityModule','snapshot-identity.cjs','SnapshotTelemetryIdentity'],
  '10-plugin-and-settings.js','12-study-recorder.js','15-course-hub.js',
  '20-tutorial-controller.js','30-editor-guidance.js','40-lessons.js',
  '41-git-course.js','42-git-terminal-course.js','50-course-files.js',
  '60-workspace-targeting.js','70-positioning.js','80-help-and-assist.js',
  'snapshot-runtime','99-export.js'
];
const code = parts.map(part => part === 'snapshot-runtime' ? snapshotRuntime() :
  typeof part === 'string' ? read(part) :
    wrap(part[0], read(part[1])) + (part[2] ? 'const ' + part[2] + ' = ' + part[0] + '.' + part[2] + ';\n' : '')).join('\n');
fs.writeFileSync(path.join(dir,'main.js'),code);
console.log('Built desktop runtime (' + Buffer.byteLength(code) + ' bytes).');
