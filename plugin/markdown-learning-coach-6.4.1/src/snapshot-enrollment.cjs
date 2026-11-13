'use strict';
// Automatic Snapshot Receiver enrollment. Separate from legacy Telemetry;
// same zero-input UX: server issues a unique upload bearer to each install.
// No token is embedded in source, ZIP, manifest, or Obsidian data.json.
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const path = require('node:path');
const https = require('node:https');

const ENDPOINT = 'https://telemetry.biotron.ir/v1/snapshots';
const REGISTER = ENDPOINT + '/register';
const SCHEMA = 'learning-coach-snapshot-install-auth-v1';
const FILE = '.snapshot-client-auth.json';
const REFRESH_BEFORE_MS = 7 * 24 * 60 * 60 * 1000;

const hash = x => crypto.createHash('sha256').update(x).digest('hex');
const hex32 = x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x);
const hex64 = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const goodToken = x => typeof x === 'string' && x.length >= 32 && x.length <= 256 && !/[\r\n]/.test(x);

function createIdentity(appId) {
  if (typeof appId !== 'string' || !appId || appId.length > 512)
    throw new Error('snapshot_client_vault_id_invalid');
  return {
    schema:SCHEMA,
    install_id:crypto.randomBytes(16).toString('hex'),
    recovery_proof:crypto.randomBytes(32).toString('hex'),
    vault_id:hash(appId),
    client_id:null,
    token:null,
    expires_at_unix:0,
  };
}
function validateState(s, appId) {
  if (!s || s.schema !== SCHEMA || !hex32(s.install_id) || !hex64(s.recovery_proof) ||
      !hex64(s.vault_id) || s.vault_id !== hash(appId) ||
      !(s.client_id === null || hex32(s.client_id)) ||
      !(s.token === null || goodToken(s.token)) ||
      !Number.isSafeInteger(s.expires_at_unix) || s.expires_at_unix < 0)
    throw new Error('snapshot_client_auth_corrupt_fail_closed');
  return s;
}
async function writeState(file, state) {
  const tmp = file + '.' + crypto.randomBytes(8).toString('hex') + '.partial';
  try {
    const data = JSON.stringify(state) + '\n';
    await fs.writeFile(tmp,data,{flag:'wx',mode:0o600});
    await fs.rename(tmp,file);
    if (process.platform !== 'win32') await fs.chmod(file,0o600);
  } catch (error) {
    await fs.unlink(tmp).catch(()=>{});
    throw error;
  }
}
async function loadOrCreate(directory, appId) {
  const file=path.join(directory,FILE);
  let stat;
  try {stat=await fs.lstat(file);}
  catch(error) {if(error.code!=='ENOENT') throw error;}
  if (stat) {
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 8192 ||
        (process.platform !== 'win32' && (stat.mode & 0o077)))
      throw new Error('snapshot_client_auth_not_private');
    return {file,state:validateState(JSON.parse(await fs.readFile(file,'utf8')),appId)};
  }
  const state=createIdentity(appId);
  // A crash before enrollment still leaves the stable proof on disk.
  try {
    await fs.writeFile(file,JSON.stringify(state)+'\n',{mode:0o600,flag:'wx'});
  } catch(error) {
    if(error.code==='EEXIST') return loadOrCreate(directory,appId);
    throw error;
  }
  return {file,state};
}
function postEnrollment(payload, timeout=15000) {
  const url=new URL(REGISTER);
  if(url.protocol!=='https:'||url.hostname!=='telemetry.biotron.ir'||
      url.pathname!=='/v1/snapshots/register'||url.search)
    throw new Error('snapshot_registration_endpoint_invalid');
  const body=Buffer.from(JSON.stringify(payload));
  if(body.length>4096) throw new Error('snapshot_registration_payload_too_large');
  return new Promise((resolve,reject)=>{
    const req=https.request(url,{
      method:'POST',
      timeout,
      headers:{
        'Content-Type':'application/json',
        'Content-Length':String(body.length),
        'User-Agent':'LearningCoach-Snapshot/1',
      },
    },res=>{
      const bufs=[];
      let length=0;
      res.on('data',chunk=>{
        length+=chunk.length;
        if(length>8192){req.destroy(new Error('snapshot_registration_response_too_large'));return;}
        bufs.push(chunk);
      });
      res.on('error',reject);
      res.on('end',()=>{
        let value;
        try {value=JSON.parse(Buffer.concat(bufs).toString('utf8'));}
        catch {reject(new Error('snapshot_registration_invalid_response'));return;}
        resolve({status:res.statusCode||0,data:value});
      });
    });
    req.on('timeout',()=>req.destroy(new Error('snapshot_registration_timeout')));
    req.on('error',reject);
    req.end(body);
  });
}
class SnapshotEnrollment {
  constructor({appId, directory, pluginVersion, request=postEnrollment}={}) {
    if(typeof pluginVersion!=='string'||!pluginVersion||
       !/^[A-Za-z0-9.-]{1,48}$/.test(pluginVersion))
      throw new Error('snapshot_client_plugin_version_invalid');
    this.appId=appId;
    this.directory=directory;
    this.pluginVersion=pluginVersion;
    this.request=request;
    this.loaded=null;
    this.inFlight=null;
  }
  async load() {
    if(!this.loaded) this.loaded=await loadOrCreate(this.directory,this.appId);
    return this.loaded.state;
  }
  async credential({force=false}={}) {
    if(this.inFlight) return this.inFlight;
    this.inFlight=this._credential(force);
    try {return await this.inFlight;}
    finally {this.inFlight=null;}
  }
  async _credential(force) {
    const state=await this.load();
    const now=Date.now();
    if(!force && goodToken(state.token) &&
       state.expires_at_unix*1000 > now + REFRESH_BEFORE_MS)
      return {token:state.token,client_id:state.client_id};
    const response=await this.request({
      install_id:state.install_id,
      recovery_proof:state.recovery_proof,
      vault_id:state.vault_id,
      plugin_id:'markdown-learning-coach-v5',
      plugin_version:this.pluginVersion,
    });
    if(![200,201].includes(response.status)) {
      const reason=typeof response.data?.error==='string'
        ?response.data.error.replace(/[^a-z0-9_]/g,'').slice(0,72)
        :'server_error';
      throw new Error('snapshot_registration_http_'+response.status+'_'+reason);
    }
    const {token,client_id,expires_at_unix}=response.data||{};
    if(!goodToken(token)||!hex32(client_id)||
      !Number.isSafeInteger(expires_at_unix)||
      expires_at_unix*1000 < now+60_000)
      throw new Error('snapshot_registration_invalid_credential');
    state.token=token;
    state.client_id=client_id;
    state.expires_at_unix=expires_at_unix;
    await writeState(this.loaded.file,state);
    return {token,client_id};
  }
}
module.exports={ENDPOINT,REGISTER,FILE,SCHEMA,REFRESH_BEFORE_MS,
  createIdentity,validateState,loadOrCreate,postEnrollment,SnapshotEnrollment};
