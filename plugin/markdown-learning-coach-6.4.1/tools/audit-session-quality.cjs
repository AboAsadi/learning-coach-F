'use strict';
// Read only an explicitly selected local, closed session; no server or credential access.
const {auditDirectory}=require('../src/session-quality.cjs');
const [dir,id]=process.argv.slice(2);
if(!dir||!id){console.error('Usage: node tools/audit-session-quality.cjs <log-directory> <session-id>');process.exitCode=2;}
else auditDirectory(dir,id).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e.message);process.exitCode=1;});
