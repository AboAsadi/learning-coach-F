// Explicit allowlist for the desktop education and opt-in study runtime.
// Legacy telemetry, graph analysis, automatic archive and device-management
// modules intentionally have no path into this bundle.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.join(dir,'src',file),'utf8');
const parts = [
  'bundle-header.js','00-runtime-and-core.js','05-course-registry.js',
  ['LearningCoachResources','resource-manager.cjs'],['CoachStudy','study-events.cjs'],
  '10-plugin-and-settings.js','12-study-settings.js','15-course-hub.js',
  '20-tutorial-controller.js','30-editor-guidance.js','40-lessons.js',
  '41-git-course.js','42-git-terminal-course.js','50-course-files.js',
  '60-workspace-targeting.js','70-positioning.js','80-help-and-assist.js','99-export.js'
];
const code = parts.map(part => typeof part === 'string' ? read(part) :
  'const ' + part[0] + ' = (() => { const module = {exports:{}};\n' +
    read(part[1]) + '\nreturn module.exports; })();\n').join('\n');
fs.writeFileSync(path.join(dir,'main.js'),code);
console.log('Built desktop runtime (' + Buffer.byteLength(code) + ' bytes).');
