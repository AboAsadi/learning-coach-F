'use strict';
// Explicit, manual, user-authenticated transfer of local snapshot archives.
// No token persistence, no automatic sending, no integration with telemetry consent.
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const http = require('node:http');
const https = require('node:https');
const zlib = require('node:zlib');

const RECEIPT_SCHEMA = 'learning-coach-snapshot-upload-receipts-v1';
const ARCHIVE_RE = /^learning-coach-(vault|both|recovery|recovery-all|recovery-incremental|scoped-recovery)-[A-Za-z0-9-]+\.jsonl\.gz$/;
const MAX_UPLOAD_BYTES = 256 * 1024 * 1024;
const MAX_RESPONSE_BYTES = 16 * 1024;
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const validHash = h => typeof h === 'string' && /^[a-f0-9]{64}$/.test(h);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function validateEndpoint(raw) {
  const url = new URL(raw);
  const local = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if (!((url.protocol === 'https:') || (url.protocol === 'http:' && local)) ||
      url.username || url.password || url.search || url.hash ||
      url.pathname !== '/v1/snapshots') throw new Error('snapshot_endpoint_must_be_https_v1_snapshots_or_localhost_http');
  return url;
}
function requireToken(token) {
  if (typeof token !== 'string' || token.length < 32 || token.length > 4096 || /[\r\n]/.test(token))
    throw new Error('snapshot_upload_token_required');
  return token;
}
function receiptFile(directory, appId) {
  if (typeof appId !== 'string' || !appId || appId.length > 512) throw new Error('missing_vault_identity');
  return path.join(directory, '.learning-coach-upload-receipts-' + sha256(appId).slice(0, 20) + '.json');
}
async function listArchives(directory = path.join(os.homedir(),'Downloads')) {
  const items=[];
  for (const name of await fsp.readdir(directory)) {
    if (!ARCHIVE_RE.test(name)) continue;
    const filename=path.join(directory,name);
    const stat=await fsp.lstat(filename);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size<=0 || stat.size>MAX_UPLOAD_BYTES) continue;
    items.push({name,filename,size:stat.size,modified:stat.mtimeMs});
  }
  return items.sort((a,b)=>b.modified-a.modified);
}
async function fileDigest(filename) {
  const h=crypto.createHash('sha256');
  for await (const chunk of fs.createReadStream(filename)) h.update(chunk);
  return h.digest('hex');
}
async function readReceipts(filename, appId) {
  let raw;
  try { raw=await fsp.readFile(filename,'utf8'); }
  catch(e) { if(e.code==='ENOENT') return {schema:RECEIPT_SCHEMA, vault_hash:sha256(appId), receipts:[]}; throw e; }
  if (raw.length>20*1024*1024) throw new Error('upload_receipts_too_large');
  let data;
  try{data=JSON.parse(raw);}catch{throw new Error('upload_receipts_corrupt_fail_closed');}
  if(!data || data.schema!==RECEIPT_SCHEMA || data.vault_hash!==sha256(appId) ||
    !Array.isArray(data.receipts) || data.receipts.length>50000 ||
    !data.receipts.every(r => validHash(r.sha256) && typeof r.endpoint==='string' &&
      Number.isSafeInteger(r.bytes) && r.bytes>0 && typeof r.received_at_utc==='string'))
    throw new Error('upload_receipts_invalid_fail_closed');
  return data;
}
async function writeReceipts(filename, value) {
  const temp=filename+'.'+crypto.randomBytes(6).toString('hex')+'.partial';
  try {
    await fsp.writeFile(temp,JSON.stringify(value)+'\n',{encoding:'utf8',mode:0o600,flag:'wx'});
    await fsp.rename(temp,filename);
  } catch(e) { await fsp.unlink(temp).catch(()=>{}); throw e; }
}
function requestJson(url, method, token, headers={}, bodyStream=null, timeout=60000) {
  return new Promise((resolve,reject)=>{
    const transport=url.protocol==='https:'?https:http;
    const req=transport.request(url,{method,headers:{Authorization:'Bearer '+token,...headers},timeout},res=>{
      let bufs=[],total=0;
      res.on('data',b=>{total+=b.length;if(total>MAX_RESPONSE_BYTES){req.destroy(new Error('snapshot_server_response_too_large'));return;}bufs.push(b);});
      res.on('end',()=>{
        let data;
        try{data=JSON.parse(Buffer.concat(bufs).toString('utf8'));}catch{reject(new Error('snapshot_server_invalid_json'));return;}
        resolve({status:res.statusCode,data});
      });
      res.on('error',reject);
    });
    req.on('timeout',()=>req.destroy(new Error('snapshot_upload_timeout')));
    req.on('error',reject);
    if (bodyStream) {
      bodyStream.on('error',e=>req.destroy(e));
      bodyStream.pipe(req);
    } else req.end();
  });
}
function retryable(error) { return !(error && error.permanent); }
function permanent(message) {const e=new Error(message); e.permanent=true;return e;}
async function uploadArchive({endpoint, token, filename, appId, directory, timeout=120000, attempts=3, latestVault=false, receiptStore=null}) {
  const url=validateEndpoint(endpoint);
  requireToken(token);
  if (!Number.isInteger(attempts) || attempts<1 || attempts>5) throw new Error('invalid_attempts');
  const folder=directory || path.join(os.homedir(),'Downloads');
  if (path.resolve(filename)!==path.join(path.resolve(folder),path.basename(filename)) || !ARCHIVE_RE.test(path.basename(filename)))
    throw new Error('archive_must_be_in_downloads');
  if (latestVault && !path.basename(filename).startsWith('learning-coach-vault-'))
    throw new Error('latest_policy_requires_vault_archive');
  const stat=await fsp.lstat(filename);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size<=0 || stat.size>MAX_UPLOAD_BYTES) throw new Error('invalid_archive_file');
  const h=await fileDigest(filename);
  if(receiptStore && (latestVault || receiptStore.expected?.sha256!==h || receiptStore.expected?.bytes!==stat.size))
    throw permanent('snapshot_sqlite_archive_hash_or_size_mismatch');
  const ledgerName=receiptFile(folder,appId);
  const ledger=receiptStore?null:await readReceipts(ledgerName,appId);
  const endpointKey=url.origin+url.pathname;
  const hasReceipt=receiptStore?receiptStore.find(endpointKey,h,stat.size):ledger.receipts.some(r=>r.sha256===h && r.endpoint===endpointKey && r.bytes===stat.size);
  if (!latestVault && hasReceipt) {
    // A local receipt is not authoritative forever: confirm the remote archive still exists.
    const check=new URL('/v1/snapshots/'+h,url.origin);
    const remote=await requestJson(check,'GET',token,{},null,timeout);
    if(remote.status===200 && remote.data?.stored===true && remote.data?.sha256===h && remote.data?.bytes===stat.size) {
      if(receiptStore) receiptStore.save({endpoint:endpointKey,sha256:h,bytes:stat.size,received_at_utc:new Date().toISOString(),receipt_status:'confirmed'});
      return {status:'already_acknowledged_and_confirmed',sha256:h,bytes:stat.size};
    }
    if(remote.status!==404) throw new Error('remote_receipt_status_unexpected_http_'+remote.status);
    // Remote copy was deleted: re-send and repair remote storage idempotently.
  }
  let result;
  for(let n=0;n<attempts;n++) {
    try {
      result=await requestJson(url,'POST',token,{ 'Content-Type':'application/gzip',
        'Content-Length':String(stat.size), 'X-Archive-SHA256':h,
        'Idempotency-Key':h,
        ...(latestVault ? {'X-Archive-Policy':'vault-latest-v1'} : {})
      },fs.createReadStream(filename),timeout);
      if (result.status===401 || result.status===403 || result.status===404 || result.status===413 || result.status===422)
        throw permanent('snapshot_upload_rejected_http_'+result.status);
      if (result.status===409) throw permanent('snapshot_hash_conflict');
      if (![200,201].includes(result.status)) throw new Error('snapshot_server_http_'+result.status);
      if (latestVault && result.data?.latest_vault !== true)
        throw permanent('snapshot_server_latest_policy_not_supported');
      if (result.data?.stored!==true || result.data?.sha256!==h || result.data?.bytes!==stat.size)
        throw new Error('snapshot_ack_mismatch');
      // Verify local file did not change while being streamed.
      const final=await fsp.stat(filename);
      if(final.size!==stat.size || final.mtimeMs!==stat.mtimeMs || (await fileDigest(filename))!==h)
        throw permanent('snapshot_changed_during_transfer');
      const receipt={endpoint:endpointKey,sha256:h,bytes:stat.size,
        received_at_utc:new Date().toISOString(),archive_name:path.basename(filename),
        receipt_status:result.data.duplicate?'duplicate':'stored'};
      if(receiptStore) receiptStore.save(receipt);
      else {
        ledger.receipts=ledger.receipts.filter(r=>!(r.sha256===h && r.endpoint===endpointKey));
        ledger.receipts.push(receipt);
        await writeReceipts(ledgerName,ledger);
      }
      return {status:result.data.duplicate?'duplicate_on_server':'uploaded',sha256:h,bytes:stat.size};
    } catch(e) {if(!retryable(e) || n===attempts-1) throw e;await wait(400*2**n);}
  }
  throw new Error('snapshot_upload_unreachable');
}
async function testUpload({endpoint,token,timeout=30000}) {
  const url=validateEndpoint(endpoint);requireToken(token);
  const tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'lc-upload-test-'));
  const name='learning-coach-vault-1970-01-01T00-00-00-'+crypto.randomBytes(6).toString('hex')+'.jsonl.gz';
  const filename=path.join(tmp,name);
  const header={type:'header',schema:'learning-coach-local-snapshot-v1',mode:'vault'};
  const raw=JSON.stringify(header)+'\n';
  const counts={files:0,folders:0,recovery_snapshots:0,graph_edges:0,vault_bytes:0,recovery_bytes:0};
  const footer={type:'footer',schema:header.schema,counts,stream_sha256:sha256(raw)};
  await fsp.writeFile(filename,zlib.gzipSync(Buffer.from(raw+JSON.stringify(footer)+'\n')),{flag:'wx',mode:0o600});
  try { return await uploadArchive({endpoint:url.href,token,filename,appId:'__synthetic_test__',directory:tmp,timeout}); }
  finally {await fsp.rm(tmp,{recursive:true,force:true});}
}
module.exports={RECEIPT_SCHEMA,validateEndpoint,listArchives,readReceipts,receiptFile,fileDigest,
  uploadArchive,testUpload};
