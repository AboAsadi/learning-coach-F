import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
const dir=process.argv[2];if(!dir)throw Error('Report directory required');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(name){try{return JSON.parse(readFileSync(path.join(dir,name),'utf8'));}catch{return null;}}
const diff=read('vault-diff.json'),sql=read('sqlite-inspection.json');
const names=readdirSync(dir).filter(n=>/^\d+-[a-zA-Z0-9_-]+\.json$/.test(n));
const tests=names.map(read).filter(x=>x&&typeof x.passed==='boolean');
const rows=(items,render)=>items.length?items.map(render).join(''):'<tr><td colspan="4">No observations recorded</td></tr>';
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DevLab diagnostic report</title><style>body{font:15px system-ui;margin:32px auto;max-width:980px;padding:0 16px;color:#17233a;background:#f8fafc}h1,h2{color:#203754}table{border-collapse:collapse;width:100%;background:white}th,td{text-align:left;padding:10px;border-bottom:1px solid #dfe5ec;overflow-wrap:anywhere}p{line-height:1.55}.muted{color:#52657b}</style><h1>DevLab diagnostic report</h1><p class="muted">Synthetic lab evidence only. Missing observations are not passes. This report does not determine release eligibility.</p>'+
'<h2>Recorded test diagnostics</h2><table><tr><th>Scenario</th><th>Result</th><th>Duration (ms)</th></tr>'+rows(tests,t=>'<tr><td>'+esc(t.title)+'</td><td>'+(t.passed?'Passed':'Failed')+'</td><td>'+esc(t.duration)+'</td></tr>')+'</table>'+
'<h2>Vault changes</h2><p>'+ (diff?'Added '+esc(diff.added.length)+' · removed '+esc(diff.removed.length)+' · changed '+esc(diff.changed.length):'Not recorded')+'</p>'+
'<table><tr><th>Path</th><th>Change</th></tr>'+rows(diff?[...diff.added.map(x=>({...x,change:'added'})),...diff.removed.map(x=>({...x,change:'removed'})),...diff.changed.map(x=>({...x,change:'changed'}))].slice(0,200):[],x=>'<tr><td>'+esc(x.path)+'</td><td>'+esc(x.change)+'</td></tr>')+'</table>'+
'<h2>SQLite (closed synthetic vault only)</h2><table><tr><th>Path</th><th>Status</th><th>Tables</th></tr>'+rows(sql?.databases??[],x=>'<tr><td>'+esc(x.path)+'</td><td>'+esc(x.status)+'</td><td>'+esc(x.tables?.join(', ')??x.reason)+'</td></tr>')+'</table>'+
'<p class="muted">Hashing and database checks are bounded. See JSON, JUnit and GitHub Actions for detailed evidence and actual run status.</p></html>';
writeFileSync(path.join(dir,'index.html'),html);
