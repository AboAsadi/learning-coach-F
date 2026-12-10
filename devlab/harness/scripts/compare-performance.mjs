// Compare independent per-run aggregate JSONs; no raw events or note text.
import {readFile,readdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const median=values=>{const v=values.filter(x=>typeof x==='number'&&Number.isFinite(x)).sort((a,b)=>a-b);return v.length?(v[Math.floor((v.length-1)/2)]+v[Math.ceil((v.length-1)/2)])/2:null;};
export function compare(rows){
  const valid=rows.filter(r=>r&&typeof r.case==='string'&&typeof r.appVersion==='string'&&typeof r.installerVersion==='string');
  const groups=new Map();
  for(const r of valid){const key=JSON.stringify([r.vault_notes,r.appVersion,r.installerVersion,r.platform,r.arch,r.workload]);const g=groups.get(key)||{};(g[r.case] ||= []).push(r);groups.set(key,g);}
  return [...groups].map(([key,cases])=>{
    const report={};
    for(const [name,runs] of Object.entries(cases)){
      report[name]={runs:runs.length,input_to_frame_p95_median_ms:median(runs.map(r=>r.input_to_next_animation_callback?.p95_ms)),timer_delay_p95_median_ms:median(runs.map(r=>r.timer_delay?.p95_ms)),webdriver_p95_median_ms:median(runs.map(r=>r.webdriver_key_round_trip?.p95_ms)),missing_events_max:runs.every(r=>Number.isSafeInteger(r.integrity?.observed_missing))?Math.max(...runs.map(r=>r.integrity.observed_missing)):null,process_rss_median_bytes:median(runs.map(r=>r.process?.rss_bytes)),
        educational_resource_mode:runs[0]?.educational_resources?.adaptive?.mode??null,
        educational_resource_effective:runs[0]?.educational_resources?.adaptive?.effective??null,
        educational_resource_cpu_mean_ms:median(runs.map(r=>r.educational_resources?.performance?.education_cpu?.mean_ms)),
        educational_resource_io_mean_ms:median(runs.map(r=>r.educational_resources?.performance?.education_io?.mean_ms)),
        educational_worker_backend:runs[0]?.educational_resources?.workers?.backend??null,
        educational_worker_failures_max:runs.every(r=>Number.isSafeInteger(r.educational_resources?.health?.worker_failures))?Math.max(...runs.map(r=>r.educational_resources.health.worker_failures)):null,
        educational_resource_cleanup_ok:runs.every(r=>r.educational_resources&&r.educational_resources.scheduler?.active===0&&r.educational_resources.scheduler?.queued===0&&r.educational_resources.workers?.active===0&&r.educational_resources.memory?.reserved_bytes===0),
        integrity_failures:runs.filter(r=>r.integrity?.status==='incomplete').length};
    }
    const base=report.baseline;
    for(const [name,r] of Object.entries(report))if(name!=='baseline'&&base){const b=base.input_to_frame_p95_median_ms,c=r.input_to_frame_p95_median_ms;r.input_to_frame_delta_percent=b>0&&c!==null?(c-b)/b*100:null;}
    return {conditions:JSON.parse(key),cases:report,complete:['reference','baseline','adaptive','efficiency','balanced','performance','observe'].every(n=>report[n]?.runs>=5)};
  });
}
async function walk(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else if(e.isFile()&&e.name==='learning-coach-benchmark.json')out.push(JSON.parse(await readFile(p,'utf8')));}return out;}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(import.meta.filename)){const [dir,out]=process.argv.slice(2);if(!dir||!out)throw Error('Usage: compare-performance.mjs reports-directory output.json');const rows=await walk(dir);await writeFile(out,JSON.stringify({schema_version:'1.0.0',observed_runs:rows.length,groups:compare(rows),limitations:'No causal or statistical significance claim; identical reported versions and workload required, at least five runs per case for complete flag. Missing metrics remain null.'},null,2));if(!rows.length)process.exitCode=2;}
