// Isolated receiver for the Learning Coach snapshot upload contract.
// Run behind HTTPS reverse proxy on 127.0.0.1. Never expose raw HTTP to the Internet.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { Writable, Transform } from 'node:stream';
import { verifySnapshotArchive } from '../../tools/verify-snapshot.mjs';

const HASH=/^[a-f0-9]{64}$/;
const json=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));};
const sha256=buf=>crypto.createHash('sha256').update(buf).digest('hex');
function authorized(req, token) {
  const value=req.headers.authorization||'';
  if (!value.startsWith('Bearer ')) return false;
  const a=Buffer.from(value.slice(7)), b=Buffer.from(token);
  return a.length===b.length && crypto.timingSafeEqual(a,b);
}
async function safeVerifyGzip(file,maxBytes) {
  let bytes=0;
  await pipeline(fs.createReadStream(file),zlib.createGunzip(),new Writable({write(b,_e,cb){
    bytes+=b.length;cb(bytes>maxBytes?new Error('archive_decompressed_limit_exceeded'):null);
  }}));
}
export function createSnapshotReceiver({directory,token,maxBytes=256*1024*1024,maxDecompressedBytes=2*1024*1024*1024}={}) {
  if(typeof token!=='string'||token.length<32) throw new Error('receiver_requires_strong_token');
  if(typeof directory!=='string'||!path.isAbsolute(directory)) throw new Error('receiver_requires_absolute_data_directory');
  async function handler(req,res) {
    if(req.url!=='/v1/snapshots' && !/^\/v1\/snapshots\/[a-f0-9]{64}$/.test(req.url||''))
      return json(res,404,{error:'not_found'});
    if(!authorized(req,token)) return json(res,401,{error:'unauthorized'});
    if(req.method==='GET' && req.url!=='/v1/snapshots') {
      const h=req.url.slice('/v1/snapshots/'.length);
      const stat=await fsp.stat(path.join(directory,h+'.jsonl.gz')).catch(()=>null);
      if(!stat?.isFile()) return json(res,404,{error:'not_found'});
      const check=crypto.createHash('sha256');
      for await(const chunk of fs.createReadStream(path.join(directory,h+'.jsonl.gz'))) check.update(chunk);
      if(check.digest('hex')!==h) return json(res,409,{error:'stored_archive_corrupt'});
      return json(res,200,{stored:true,sha256:h,bytes:stat.size});
    }
    if(req.method!=='POST'||req.url!=='/v1/snapshots') return json(res,405,{error:'method_not_allowed'});
    const wanted=req.headers['x-archive-sha256'];
    if(!HASH.test(wanted)||req.headers['idempotency-key']!==wanted||req.headers['content-type']!=='application/gzip')
      return json(res,400,{error:'invalid_upload_metadata'});
    const length=Number(req.headers['content-length']);
    if(!Number.isSafeInteger(length)||length<1||length>maxBytes) return json(res,413,{error:'invalid_upload_size'});
    await fsp.mkdir(directory,{recursive:true,mode:0o700});
    const filename=path.join(directory,wanted+'.jsonl.gz');
    const existing=await fsp.stat(filename).catch(()=>null);
    if(existing?.isFile() && existing.size===length) {
      const check=crypto.createHash('sha256');
      for await(const chunk of fs.createReadStream(filename)) check.update(chunk);
      if(check.digest('hex')!==wanted) return json(res,409,{error:'stored_archive_corrupt'});
      req.resume();
      return json(res,200,{stored:true,duplicate:true,sha256:wanted,bytes:length});
    }
    if(existing) return json(res,409,{error:'digest_collision'});
    const temp=path.join(directory,'.incoming-'+crypto.randomBytes(16).toString('hex'));
    const h=crypto.createHash('sha256');let bytes=0;
    try {
      await pipeline(req,new Transform({transform(b,_e,cb){
        bytes+=b.length;
        if(bytes>maxBytes){cb(new Error('upload_limit_exceeded'));return;}
        h.update(b);cb(null,b);
      }}),fs.createWriteStream(temp,{flags:'wx',mode:0o600}));
      if(bytes!==length||h.digest('hex')!==wanted) return json(res,422,{error:'hash_or_length_mismatch'});
      await safeVerifyGzip(temp,maxDecompressedBytes);
      const verified=await verifySnapshotArchive(temp);
      if(!verified.valid||verified.compressed_sha256!==wanted) return json(res,422,{error:'archive_validation_failed'});
      // FlushFileBuffers on Windows needs a write-capable handle.
      const sync=await fsp.open(temp,'r+');try{await sync.sync();}finally{await sync.close();}
      try {await fsp.link(temp,filename);} catch(e){
        if(e.code!=='EEXIST') throw e;
        const other=await fsp.stat(filename);
        if(other.size!==length) return json(res,409,{error:'digest_collision'});
      }
      return json(res,201,{stored:true,duplicate:false,sha256:wanted,bytes:length,mode:verified.mode});
    } catch(e) {return json(res,422,{error:'archive_rejected'});}
    finally {await fsp.unlink(temp).catch(()=>{});}
  }
  return http.createServer((req,res)=>{handler(req,res).catch(()=>json(res,500,{error:'server_failure'}));});
}
if(process.argv[1] && import.meta.url===new URL('file://'+process.argv[1]).href) {
  const directory=process.env.SNAPSHOT_DATA_DIR;
  const token=process.env.SNAPSHOT_UPLOAD_TOKEN;
  const port=Number(process.env.SNAPSHOT_PORT||8743);
  const server=createSnapshotReceiver({directory,token});
  server.listen(port,'127.0.0.1',()=>console.log(`Snapshot receiver listening on 127.0.0.1:${port}`));
}
