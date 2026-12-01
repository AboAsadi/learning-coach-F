import {readFileSync,writeFileSync,mkdirSync,existsSync,lstatSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Use isolated build runner');
const root=process.env.DEVLAB_ROOT,out=path.join(root,'.devlab-manual-bundle'),plugin=path.join(root,'plugin/markdown-learning-coach-6.4.1');
if(existsSync(out))throw Error('Fresh bundle directory required');
const m=JSON.parse(readFileSync(path.join(plugin,'manifest.json')));
if(m.id!=='markdown-learning-coach-v5'||m.version!=='6.4.2')throw Error('Unexpected artifact');
const dest=path.join(out,'vault','.obsidian','plugins',m.id);mkdirSync(dest,{recursive:true});
const files={};
for(const name of ['main.js','manifest.json','styles.css','telemetry-v4-worker.js']){
 const source=path.join(plugin,name);if(!lstatSync(source).isFile())throw Error('Expected regular file');
 const target=path.join(dest,name);copyFileSync(source,target);files[path.relative(out,target).split(path.sep).join('/')]=createHash('sha256').update(readFileSync(target)).digest('hex');
}
writeFileSync(path.join(out,'vault','Welcome.md'),'# Synthetic manual lab only\nNo personal data. Use a disconnected disposable VM.\n');
files['vault/Welcome.md']=createHash('sha256').update(readFileSync(path.join(out,'vault','Welcome.md'))).digest('hex');
writeFileSync(path.join(out,'SHA256.json'),JSON.stringify({schema:1,files},null,2));
copyFileSync(path.join(root,'devlab/manual-preflight.mjs'),path.join(out,'manual-preflight.mjs'));
copyFileSync(path.join(root,'devlab/harness/scripts/manual-observer.mjs'),path.join(out,'manual-observer.mjs'));
copyFileSync(path.join(root,'devlab/harness/scripts/manual-dashboard.mjs'),path.join(out,'manual-dashboard.mjs'));
writeFileSync(path.join(out,'README.txt'),'PRIVATE synthetic lab package. Do not install on a real user device or online Obsidian profile. In a fresh disposable VM install a trusted Obsidian/Node first, disconnect the VM network at the hypervisor, remove shared folders and real profiles, then transfer this package. Run node manual-preflight.mjs inside the offline VM. Optional foreground observation: node manual-observer.mjs --confirm-disconnected-synthetic-vm --seconds 60; use the VM console and Ctrl+C to stop. After stopping, run node manual-dashboard.mjs and open manual-diagnostics/dashboard.html inside the VM. Open only the bundled vault and explicitly enable the plugin in this offline environment. The preflight does not prove hypervisor isolation. Close and destroy/restore the VM before reconnecting. No production keys or credentials included. Consent startup audit is known to fail; no actual user data permitted.\n');
