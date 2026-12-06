// Read a single aggregate report from the expected file or explicit stdout marker.
// Never copy raw test output into artifacts.
import {readFile,writeFile} from 'node:fs/promises';
const [log,file,kind,notes,duration,out]=process.argv.slice(2);
if(!out)throw Error('aggregate_extract_args_missing');
let row;
try{row=JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
if(!row){
  const text=await readFile(log,'utf8'),marker='DEVLAB_BENCHMARK_JSON ';
  const candidates=text.split('\n').filter(l=>l.includes(marker)).map(l=>l.slice(l.indexOf(marker)+marker.length).trim());
  if(candidates.length!==1)throw Error('aggregate_report_missing_or_ambiguous');
  row=JSON.parse(candidates[0]);
}
if(row.schema_version!=='1.0.0'||row.case!==kind||row.vault_notes!==+notes||row.duration_seconds!==+duration||
  typeof row.appVersion!=='string'||!row.appVersion||typeof row.installerVersion!=='string'||!row.installerVersion||
  !['linux','win32','darwin'].includes(row.platform)||!Number.isSafeInteger(row.input_events)||row.input_events<=0)
  throw Error('aggregate_report_identity_or_measurement_invalid');
await writeFile(out,JSON.stringify(row,null,2));
