// Only used for a verified isolated, generated educational fixture. No raw artifact.
import {readFile} from 'node:fs/promises';
const [log,scratch,repo]=process.argv.slice(2);
if(!log||!scratch||!repo)throw Error('expected synthetic diagnostic paths');
let text=await readFile(log,'utf8');
text=text.replace(/\x1b\[[0-9;]*m/g,'').replaceAll(scratch,'[scratch]').replaceAll(repo,'[repo]').replace(/https?:\/\/[^\s]+/g,'[url]').replace(/(?:Bearer\s+|token[=:]\s*)[^\s]+/gi,'[redacted]');
const rows=text.split('\n').filter(Boolean).slice(-35).map(x=>x.slice(0,500));
console.log('DEVLAB_SYNTHETIC_FAILURE_TAIL '+JSON.stringify(rows));
