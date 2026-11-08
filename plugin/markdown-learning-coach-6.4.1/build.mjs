// Lossless build: concatenates verbatim sections extracted from the uploaded main.js.
// No transforms, minifiers, dependency installs, replacements or code modifications.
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
  "99-export.js",
];
const bytes = Buffer.concat(parts.map(name => fs.readFileSync(path.join(dir, 'src', name))));
fs.writeFileSync(path.join(dir, 'main.js'), bytes);
console.log(`Rebuilt unmodified main.js (${bytes.byteLength} bytes) from ${parts.length - 1} extracted modules.`);
