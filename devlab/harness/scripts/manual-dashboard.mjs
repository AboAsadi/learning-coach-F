// Foreground local report generator for aggregate synthetic observer output.
// No HTTP server, browser automation, network, or note content.
import {readFileSync,writeFileSync,lstatSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
const keys=['elapsedMs','entries','added','removed','modified'];
export function parseSamples(raw){
 if(Buffer.byteLength(raw)>2*1024*1024)throw Error('Timeline exceeds report limit');
 const lines=raw.split('\n').filter(Boolean);
 if(lines.length>1801)throw Error('Too many samples');
 let previous=-1;
 return lines.map((line)=>{
  const x=JSON.parse(line);
  if(!x||Object.keys(x).sort().join(',')!==[...keys].sort().join(','))throw Error('Unexpected non-aggregate sample');
  for(const key of keys)if(!Number.isSafeInteger(x[key])||x[key]<0||x[key]>(key==='elapsedMs'?1900000:5000))throw Error('Invalid aggregate value');
  if(x.elapsedMs<previous)throw Error('Non-monotonic elapsed time');
  previous=x.elapsedMs;
  return Object.fromEntries(keys.map(k=>[k,x[k]]));
 });
}
export function html(rows){
 const totals=rows.reduce((a,r)=>({added:a.added+r.added,removed:a.removed+r.removed,modified:a.modified+r.modified}),{added:0,removed:0,modified:0});
 const max=Math.max(1,...rows.map(r=>r.added+r.removed+r.modified));
 const bars=rows.map((r,i)=>{
  const n=r.added+r.removed+r.modified, h=100*n/max;
  return '<rect x="'+(i*1000/Math.max(1,rows.length)).toFixed(3)+'" y="'+(100-h).toFixed(2)+'" width="'+(1000/Math.max(1,rows.length)).toFixed(3)+'" height="'+h.toFixed(2)+'" fill="#3268a8"><title>'+r.elapsedMs+' ms: '+n+' changes</title></rect>';
 }).join('');
 const table=rows.slice(-120).reverse().map(r=>'<tr>'+keys.map(k=>'<td>'+r[k]+'</td>').join('')+'</tr>').join('');
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>DevLab manual synthetic dashboard</title><style>body{font:15px system-ui;max-width:1000px;margin:32px auto;padding:0 20px;color:#21314b;background:#f7f9fc}h1{font-size:26px}section{display:flex;gap:12px;flex-wrap:wrap}article{padding:14px;background:white;border:1px solid #d5dfea;border-radius:8px;min-width:120px}strong{display:block;font-size:26px}table{width:100%;border-collapse:collapse;background:white}td,th{padding:8px;border-bottom:1px solid #dde4ee;text-align:right}svg{width:100%;height:160px;background:white}</style><h1>Manual synthetic lab</h1><p>Aggregate file metadata only. Missing samples are not a pass. These counts do not establish plugin-specific behavior or network isolation.</p><section><article>Samples<strong>'+rows.length+'</strong></article>'+Object.entries(totals).map(([k,v])=>'<article>'+k+'<strong>'+v+'</strong></article>').join('')+'</section><h2>Changes per sample</h2><svg viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="Aggregate changes per sample">'+bars+'</svg><h2>Latest 120 samples</h2><table><thead><tr>'+keys.map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+table+'</tbody></table><p>Generated locally. Refresh after rerunning the report generator.</p></html>';
}
function main(){
 const root=fileURLToPath(new URL('.',import.meta.url));
 const directory=path.join(root,'manual-diagnostics');
 if(!lstatSync(directory).isDirectory()||lstatSync(directory).isSymbolicLink())throw Error('Expected local manual diagnostics directory');
 const file=path.join(directory,'timeline.jsonl'),s=lstatSync(file);
 if(!s.isFile()||s.size>2*1024*1024)throw Error('Invalid aggregate timeline');
 const rows=parseSamples(readFileSync(file,'utf8'));
 writeFileSync(path.join(directory,'dashboard.html'),html(rows),{flag:'w'});
 console.log('Local aggregate dashboard generated; open manual-diagnostics/dashboard.html inside disposable VM.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
