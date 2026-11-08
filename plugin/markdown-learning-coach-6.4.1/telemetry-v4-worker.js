// ============================================================================
// Telemetry transport v4 binary codec (pure JS; no Obsidian dependency)
//
// This is a transport codec, not a research schema. Canonical JSON/JSONL remains
// unchanged on disk and is reconstructed by the server. The codec removes
// representation redundancy using dictionaries, context deltas, target
// references and specialized pointer/keyboard payloads before gzip.
// ============================================================================

const V4C_crypto = require('crypto');

const V4C_RECORD_MAGIC = Buffer.from('PKM4RS01', 'ascii');
const V4C_BUNDLE_MAGIC = Buffer.from('PKM4B001', 'ascii');
const V4C_PACK_MAGIC = Buffer.from('PKM4PK01', 'ascii');
const V4C_CODEC_VERSION = 1;

const V4C_TAG_NULL = 0;
const V4C_TAG_FALSE = 1;
const V4C_TAG_TRUE = 2;
const V4C_TAG_INT = 3;
const V4C_TAG_FLOAT64 = 4;
const V4C_TAG_STRING = 5;
const V4C_TAG_ARRAY = 6;
const V4C_TAG_OBJECT = 7;
const V4C_TAG_TARGET = 8;
const V4C_TAG_POINTER = 9;
const V4C_TAG_KEYBOARD = 10;

function v4cSha256Buffer(buffer) {
  return V4C_crypto.createHash('sha256').update(buffer).digest();
}

function v4cIdentityDigest(identity) {
  return v4cSha256Buffer(Buffer.from(String(identity), 'utf8')).subarray(0, 16);
}

function v4cRoundTenths(value) {
  if (value == null || !Number.isFinite(Number(value))) return null;
  return Math.round(Number(value) * 10);
}

function v4cStableTargetKey(target) {
  if (!target || typeof target !== 'object' || Array.isArray(target)) return null;
  const known = ['tag', 'id', 'cls', 'role', 'semantic', 'text'];
  const extra = {};
  for (const key of Object.keys(target).sort()) if (!known.includes(key)) extra[key] = target[key];
  return JSON.stringify([
    target.tag ?? null,
    target.id ?? null,
    Array.isArray(target.cls) ? target.cls : [],
    target.role ?? null,
    target.semantic ?? null,
    target.text ?? null,
    extra,
  ]);
}

class V4CWriter {
  constructor() { this.parts = []; this.length = 0; }
  bytes(value) { const b = Buffer.isBuffer(value) ? value : Buffer.from(value); this.parts.push(b); this.length += b.length; }
  u8(value) { const b = Buffer.allocUnsafe(1); b[0] = Number(value) & 0xff; this.bytes(b); }
  uvar(value) {
    let n = Number(value);
    if (!Number.isSafeInteger(n) || n < 0) throw new Error(`Invalid unsigned varint: ${value}`);
    const out = [];
    while (n >= 128) { out.push((n % 128) + 128); n = Math.floor(n / 128); }
    out.push(n);
    this.bytes(Buffer.from(out));
  }
  svar(value) {
    const n = Number(value);
    if (!Number.isSafeInteger(n)) throw new Error(`Invalid signed varint: ${value}`);
    const zz = n >= 0 ? n * 2 : (-n * 2) - 1;
    this.uvar(zz);
  }
  f64(value) { const b = Buffer.allocUnsafe(8); b.writeDoubleLE(Number(value), 0); this.bytes(b); }
  string(value) { const b = Buffer.from(String(value), 'utf8'); this.uvar(b.length); this.bytes(b); }
  finish() { return Buffer.concat(this.parts, this.length); }
}

class V4CReader {
  constructor(buffer) { this.buffer = Buffer.from(buffer); this.offset = 0; }
  need(n) { if (this.offset + n > this.buffer.length) throw new Error('Unexpected end of v4 binary payload'); }
  bytes(n) { this.need(n); const b = this.buffer.subarray(this.offset, this.offset + n); this.offset += n; return b; }
  u8() { this.need(1); return this.buffer[this.offset++]; }
  uvar() {
    let value = 0; let mul = 1; let count = 0;
    while (true) {
      const byte = this.u8(); count += 1;
      value += (byte & 0x7f) * mul;
      if ((byte & 0x80) === 0) break;
      mul *= 128;
      if (count > 8 || value > Number.MAX_SAFE_INTEGER) throw new Error('Invalid v4 varint');
    }
    return value;
  }
  svar() { const zz = this.uvar(); return (zz % 2 === 0) ? zz / 2 : -((zz + 1) / 2); }
  f64() { this.need(8); const value = this.buffer.readDoubleLE(this.offset); this.offset += 8; return value; }
  string() { const n = this.uvar(); return this.bytes(n).toString('utf8'); }
  done() { return this.offset === this.buffer.length; }
}

function v4cCollectStrings(value, set) {
  if (typeof value === 'string') { set.add(value); return; }
  if (Array.isArray(value)) { for (const item of value) v4cCollectStrings(item, set); return; }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) { set.add(key); v4cCollectStrings(item, set); }
  }
}

function v4cBuildTables(records) {
  const strings = new Set();
  const targets = [];
  const targetMap = new Map();
  for (const record of records) {
    v4cCollectStrings(record, strings);
    const target = record?.x?.target;
    if (target && typeof target === 'object' && !Array.isArray(target)) {
      const key = v4cStableTargetKey(target);
      if (key != null && !targetMap.has(key)) { targetMap.set(key, targets.length); targets.push(target); }
    }
  }
  const stringList = Array.from(strings);
  const stringMap = new Map(stringList.map((value, index) => [value, index]));
  return { strings: stringList, stringMap, targets, targetMap };
}

function v4cWriteStringRef(writer, tables, value) {
  if (value == null) { writer.uvar(0); return; }
  const idx = tables.stringMap.get(String(value));
  if (idx == null) throw new Error(`Missing v4 string dictionary value: ${value}`);
  writer.uvar(idx + 1);
}

function v4cReadStringRef(reader, tables) {
  const encoded = reader.uvar();
  if (encoded === 0) return null;
  const idx = encoded - 1;
  if (idx < 0 || idx >= tables.strings.length) throw new Error('v4 string dictionary index out of range');
  return tables.strings[idx];
}

function v4cWriteTarget(writer, tables, target) {
  v4cWriteStringRef(writer, tables, target?.tag ?? null);
  v4cWriteStringRef(writer, tables, target?.id ?? null);
  const classes = Array.isArray(target?.cls) ? target.cls : [];
  writer.uvar(classes.length);
  for (const cls of classes) v4cWriteStringRef(writer, tables, cls);
  v4cWriteStringRef(writer, tables, target?.role ?? null);
  v4cWriteStringRef(writer, tables, target?.semantic ?? null);
  v4cWriteStringRef(writer, tables, target?.text ?? null);
  const extra = {};
  for (const [key, value] of Object.entries(target ?? {})) {
    if (!['tag', 'id', 'cls', 'role', 'semantic', 'text'].includes(key)) extra[key] = value;
  }
  v4cWriteGeneric(writer, tables, extra, null);
}

function v4cReadTarget(reader, tables) {
  const target = {
    tag: v4cReadStringRef(reader, tables),
    id: v4cReadStringRef(reader, tables),
    cls: Array.from({ length: reader.uvar() }, () => v4cReadStringRef(reader, tables)),
    role: v4cReadStringRef(reader, tables),
    semantic: v4cReadStringRef(reader, tables),
    text: v4cReadStringRef(reader, tables),
  };
  const extra = v4cReadGeneric(reader, tables, null);
  if (extra && typeof extra === 'object' && !Array.isArray(extra)) Object.assign(target, extra);
  return target;
}

function v4cTargetIndex(tables, target) {
  const key = v4cStableTargetKey(target);
  if (key == null) return null;
  const idx = tables.targetMap.get(key);
  return idx == null ? null : idx;
}

function v4cWritePointerPayload(writer, tables, eventName, payload) {
  writer.u8(V4C_TAG_POINTER);
  const isMove = eventName === 'pointermove';
  let flags = 0;
  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,
        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,
        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;
  if (Object.prototype.hasOwnProperty.call(payload, 'x')) flags |= X;
  if (Object.prototype.hasOwnProperty.call(payload, 'y')) flags |= Y;
  if (Object.prototype.hasOwnProperty.call(payload, 'sx')) { flags |= SX; if (payload.sx === payload.x) flags |= SXEQ; }
  if (Object.prototype.hasOwnProperty.call(payload, 'sy')) { flags |= SY; if (payload.sy === payload.y) flags |= SYEQ; }
  if (Number(payload.b || 0) !== 0) flags |= B_NZ;
  if (Number(payload.bs || 0) !== 0) flags |= BS_NZ;
  if (Object.prototype.hasOwnProperty.call(payload, 'pt') && payload.pt == null) flags |= PT_NULL;
  else if (payload.pt != null && payload.pt !== 'mouse') flags |= PT_NON_MOUSE;
  if (Object.prototype.hasOwnProperty.call(payload, 'p') && payload.p == null) flags |= P_NULL;
  else if (Number(payload.p || 0) !== 0) flags |= P_NZ;
  if (payload.ctrl === true) flags |= CTRL;
  if (payload.shift === true) flags |= SHIFT;
  if (payload.alt === true) flags |= ALT;
  if (payload.meta === true) flags |= META;
  const targetIndex = v4cTargetIndex(tables, payload.target);
  if (targetIndex != null) flags |= TARGET;
  const known = new Set(['x','y','sx','sy','b','bs','pt','p','ctrl','shift','alt','meta','target']);
  const rest = {};
  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;
  if (Object.keys(rest).length) flags |= REST;
  writer.uvar(flags);
  if (flags & X) writer.f64(payload.x);
  if (flags & Y) writer.f64(payload.y);
  if ((flags & SX) && !(flags & SXEQ)) writer.f64(payload.sx);
  if ((flags & SY) && !(flags & SYEQ)) writer.f64(payload.sy);
  if (flags & B_NZ) writer.svar(Math.trunc(Number(payload.b)));
  if (flags & BS_NZ) writer.svar(Math.trunc(Number(payload.bs)));
  if (flags & PT_NON_MOUSE) v4cWriteStringRef(writer, tables, payload.pt);
  if (flags & P_NZ) writer.f64(payload.p);
  if (flags & TARGET) writer.uvar(targetIndex + 1);
  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);
}

function v4cReadPointerPayload(reader, tables, eventName) {
  const isMove = eventName === 'pointermove';
  const flags = reader.uvar();
  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,
        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,
        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;
  const payload = {};
  if (flags & X) payload.x = reader.f64();
  if (flags & Y) payload.y = reader.f64();
  if (flags & SX) payload.sx = (flags & SXEQ) ? payload.x : reader.f64();
  if (flags & SY) payload.sy = (flags & SYEQ) ? payload.y : reader.f64();
  if (!isMove) payload.b = (flags & B_NZ) ? reader.svar() : 0;
  payload.bs = (flags & BS_NZ) ? reader.svar() : 0;
  payload.pt = (flags & PT_NULL) ? null : ((flags & PT_NON_MOUSE) ? v4cReadStringRef(reader, tables) : 'mouse');
  payload.p = (flags & P_NULL) ? null : ((flags & P_NZ) ? reader.f64() : 0);
  if (!isMove) {
    payload.ctrl = Boolean(flags & CTRL);
    payload.shift = Boolean(flags & SHIFT);
    payload.alt = Boolean(flags & ALT);
    payload.meta = Boolean(flags & META);
  }
  if (flags & TARGET) {
    const idx = reader.uvar() - 1;
    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');
    payload.target = tables.targets[idx];
  }
  if (flags & REST) {
    const rest = v4cReadGeneric(reader, tables, null);
    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);
  }
  return payload;
}

function v4cWriteKeyboardPayload(writer, tables, payload) {
  writer.u8(V4C_TAG_KEYBOARD);
  v4cWriteStringRef(writer, tables, payload.key ?? null);
  v4cWriteStringRef(writer, tables, payload.code ?? null);
  let flags = 0;
  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;
  if (Number(payload.loc || 0) !== 0) flags |= LOC_NZ;
  if (payload.rep === true) flags |= REP;
  if (payload.comp === true) flags |= COMP;
  if (payload.ctrl === true) flags |= CTRL;
  if (payload.shift === true) flags |= SHIFT;
  if (payload.alt === true) flags |= ALT;
  if (payload.meta === true) flags |= META;
  const targetIndex = v4cTargetIndex(tables, payload.target);
  if (targetIndex != null) flags |= TARGET;
  const known = new Set(['key','code','loc','rep','comp','ctrl','shift','alt','meta','target']);
  const rest = {};
  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;
  if (Object.keys(rest).length) flags |= REST;
  writer.uvar(flags);
  if (flags & LOC_NZ) writer.svar(Math.trunc(Number(payload.loc)));
  if (flags & TARGET) writer.uvar(targetIndex + 1);
  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);
}

function v4cReadKeyboardPayload(reader, tables) {
  const key = v4cReadStringRef(reader, tables);
  const code = v4cReadStringRef(reader, tables);
  const flags = reader.uvar();
  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;
  const payload = {
    key, code,
    loc: (flags & LOC_NZ) ? reader.svar() : 0,
    rep: Boolean(flags & REP), comp: Boolean(flags & COMP), ctrl: Boolean(flags & CTRL),
    shift: Boolean(flags & SHIFT), alt: Boolean(flags & ALT), meta: Boolean(flags & META),
  };
  if (flags & TARGET) {
    const idx = reader.uvar() - 1;
    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');
    payload.target = tables.targets[idx];
  }
  if (flags & REST) {
    const rest = v4cReadGeneric(reader, tables, null);
    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);
  }
  return payload;
}

function v4cWriteGeneric(writer, tables, value, keyContext = null) {
  if (value == null) { writer.u8(V4C_TAG_NULL); return; }
  if (value === false) { writer.u8(V4C_TAG_FALSE); return; }
  if (value === true) { writer.u8(V4C_TAG_TRUE); return; }
  if (typeof value === 'number') {
    if (Number.isSafeInteger(value)) { writer.u8(V4C_TAG_INT); writer.svar(value); }
    else { writer.u8(V4C_TAG_FLOAT64); writer.f64(value); }
    return;
  }
  if (typeof value === 'string') { writer.u8(V4C_TAG_STRING); v4cWriteStringRef(writer, tables, value); return; }
  if (Array.isArray(value)) {
    writer.u8(V4C_TAG_ARRAY); writer.uvar(value.length);
    for (const item of value) v4cWriteGeneric(writer, tables, item, null);
    return;
  }
  if (typeof value === 'object') {
    if (keyContext === 'target') {
      const idx = v4cTargetIndex(tables, value);
      if (idx != null) { writer.u8(V4C_TAG_TARGET); writer.uvar(idx + 1); return; }
    }
    writer.u8(V4C_TAG_OBJECT);
    const entries = Object.entries(value);
    writer.uvar(entries.length);
    for (const [key, item] of entries) {
      v4cWriteStringRef(writer, tables, key);
      v4cWriteGeneric(writer, tables, item, key);
    }
    return;
  }
  throw new Error(`Unsupported v4 value type: ${typeof value}`);
}

function v4cReadGeneric(reader, tables, keyContext = null) {
  const tag = reader.u8();
  if (tag === V4C_TAG_NULL) return null;
  if (tag === V4C_TAG_FALSE) return false;
  if (tag === V4C_TAG_TRUE) return true;
  if (tag === V4C_TAG_INT) return reader.svar();
  if (tag === V4C_TAG_FLOAT64) return reader.f64();
  if (tag === V4C_TAG_STRING) return v4cReadStringRef(reader, tables);
  if (tag === V4C_TAG_ARRAY) return Array.from({ length: reader.uvar() }, () => v4cReadGeneric(reader, tables, null));
  if (tag === V4C_TAG_OBJECT) {
    const count = reader.uvar(); const out = {};
    for (let i = 0; i < count; i += 1) {
      const key = v4cReadStringRef(reader, tables);
      out[key] = v4cReadGeneric(reader, tables, key);
    }
    return out;
  }
  if (tag === V4C_TAG_TARGET) {
    const idx = reader.uvar() - 1;
    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');
    return tables.targets[idx];
  }
  throw new Error(`Unsupported v4 generic tag ${tag}`);
}

function v4cWritePayload(writer, tables, eventName, payload) {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    if (['pointermove','pointerdown','pointerup','click','dblclick'].includes(eventName)) {
      v4cWritePointerPayload(writer, tables, eventName, payload); return;
    }
    if (['keydown','keyup'].includes(eventName)) {
      v4cWriteKeyboardPayload(writer, tables, payload); return;
    }
  }
  v4cWriteGeneric(writer, tables, payload, null);
}

function v4cReadPayload(reader, tables, eventName) {
  const tag = reader.buffer[reader.offset];
  if (tag === V4C_TAG_POINTER) { reader.offset += 1; return v4cReadPointerPayload(reader, tables, eventName); }
  if (tag === V4C_TAG_KEYBOARD) { reader.offset += 1; return v4cReadKeyboardPayload(reader, tables); }
  return v4cReadGeneric(reader, tables, null);
}

function v4cWriteTables(writer, tables) {
  writer.uvar(tables.strings.length);
  for (const value of tables.strings) writer.string(value);
  writer.uvar(tables.targets.length);
  for (const target of tables.targets) v4cWriteTarget(writer, tables, target);
}

function v4cReadTables(reader) {
  const strings = Array.from({ length: reader.uvar() }, () => reader.string());
  const stringMap = new Map(strings.map((value, index) => [value, index]));
  const tables = { strings, stringMap, targets: [], targetMap: new Map() };
  const targetCount = reader.uvar();
  for (let i = 0; i < targetCount; i += 1) tables.targets.push(v4cReadTarget(reader, tables));
  return tables;
}

function v4cGetExtra(record, known) {
  const extra = {};
  for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
  return extra;
}

function v4cEncodeRecordSet(records, kind = 'event', { identity = '', rawBytes = 0 } = {}) {
  const tables = v4cBuildTables(records);
  const writer = new V4CWriter();
  writer.bytes(V4C_RECORD_MAGIC);
  writer.uvar(V4C_CODEC_VERSION);
  writer.u8(kind === 'episode' ? 1 : 0);
  writer.bytes(v4cIdentityDigest(identity));
  writer.uvar(Math.max(0, Number(rawBytes) || 0));
  writer.uvar(records.length);
  writer.uvar(Math.max(0, Number(records[0]?.q) || 0));
  writer.uvar(Math.max(0, Number(records[records.length - 1]?.q) || 0));
  writer.uvar(Number(records[0]?.v) || 2);
  v4cWriteTables(writer, tables);
  writer.uvar(records.length);

  let previousQ = 0, previousSq = 0, previousT = 0;
  let ce = Symbol('unset'), cc = Symbol('unset'), cs = Symbol('unset'), cf = Symbol('unset'), cl = Symbol('unset'), cp = Symbol('unset');
  for (const record of records) {
    const q = Number(record.q) || 0, sq = Number(record.sq) || 0;
    writer.uvar(Math.max(0, q - previousQ));
    writer.uvar(Math.max(0, sq - previousSq));
    if (kind === 'episode' || record.t0 != null) {
      const t0 = v4cRoundTenths(record.t0) ?? 0;
      const t1 = v4cRoundTenths(record.t1) ?? t0;
      writer.svar(t0 - previousT); writer.svar(t1 - t0); writer.svar(v4cRoundTenths(record.dur) ?? (t1 - t0));
      let mask = 0;
      const e = record.e ?? null, f = Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null, path = record.path ?? null;
      if (e !== ce) mask |= 1;
      if (f !== cf) mask |= 2;
      if (path !== cp) mask |= 4;
      if (Object.prototype.hasOwnProperty.call(record,'src')) mask |= 8;
      if (Object.prototype.hasOwnProperty.call(record,'x')) mask |= 16;
      const extra = v4cGetExtra(record, new Set(['v','q','sq','t0','t1','dur','e','f','path','src','x']));
      if (Object.keys(extra).length) mask |= 32;
      writer.uvar(mask);
      if (mask & 1) v4cWriteStringRef(writer, tables, e);
      if (mask & 2) writer.svar(f == null ? -1 : Number(f));
      if (mask & 4) v4cWriteStringRef(writer, tables, path);
      if (mask & 8) v4cWriteGeneric(writer, tables, record.src, null);
      if (mask & 16) v4cWritePayload(writer, tables, e, record.x);
      if (mask & 32) v4cWriteGeneric(writer, tables, extra, null);
      ce=e; cf=f; cp=path; previousT=t0;
    } else {
      const t = v4cRoundTenths(record.t) ?? 0;
      writer.svar(t - previousT);
      const e=record.e??null, c=record.c??null, s=record.s??null;
      const f=Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null;
      const l=Object.prototype.hasOwnProperty.call(record,'l') ? record.l : null;
      const path=record.path??null;
      let mask=0;
      if(e!==ce) mask|=1; if(c!==cc) mask|=2; if(s!==cs) mask|=4; if(f!==cf) mask|=8; if(l!==cl) mask|=16; if(path!==cp) mask|=32;
      if(Object.prototype.hasOwnProperty.call(record,'src')) mask|=64;
      if(Object.prototype.hasOwnProperty.call(record,'x')) mask|=128;
      const extra=v4cGetExtra(record,new Set(['v','q','sq','t','e','c','s','f','l','path','src','x']));
      if(Object.keys(extra).length) mask|=256;
      writer.uvar(mask);
      if(mask&1) v4cWriteStringRef(writer,tables,e);
      if(mask&2) v4cWriteStringRef(writer,tables,c);
      if(mask&4) v4cWriteStringRef(writer,tables,s);
      if(mask&8) writer.svar(f==null?-1:Number(f));
      if(mask&16) v4cWriteGeneric(writer,tables,l,null);
      if(mask&32) v4cWriteStringRef(writer,tables,path);
      if(mask&64) v4cWriteGeneric(writer,tables,record.src,null);
      if(mask&128) v4cWritePayload(writer,tables,e,record.x);
      if(mask&256) v4cWriteGeneric(writer,tables,extra,null);
      ce=e; cc=c; cs=s; cf=f; cl=l; cp=path; previousT=t;
    }
    previousQ=q; previousSq=sq;
  }
  return writer.finish();
}

function v4cInspectRecordSet(buffer, { identity = null } = {}) {
  const reader = new V4CReader(buffer);
  if (!reader.bytes(8).equals(V4C_RECORD_MAGIC)) throw new Error('Invalid v4 record-set magic');
  const version = reader.uvar(); if (version !== V4C_CODEC_VERSION) throw new Error('Unsupported v4 record-set version');
  const kind = reader.u8() === 1 ? 'episode' : 'event';
  const identityDigest = reader.bytes(16);
  if (identity != null && !identityDigest.equals(v4cIdentityDigest(identity))) throw new Error('v4 record-set identity mismatch');
  return { version, kind, identityDigest, rawBytes: reader.uvar(), eventCount: reader.uvar(), firstQ: reader.uvar(), lastQ: reader.uvar(), recordVersion: reader.uvar(), reader };
}

function v4cDecodeRecordSet(buffer, { identity = null } = {}) {
  const inspected = v4cInspectRecordSet(buffer, { identity });
  const { reader, kind, eventCount, recordVersion: rv } = inspected;
  const tables = v4cReadTables(reader);
  const rowCount = reader.uvar();
  if (rowCount !== eventCount) throw new Error('v4 record-set event count mismatch');
  const result=[];
  let q=0,sq=0,t=0,ce=null,cc=null,cs=null,cf=null,cl=null,cp=null;
  for(let i=0;i<rowCount;i+=1){
    q += reader.uvar(); sq += reader.uvar();
    if(kind==='episode'){
      t += reader.svar(); const t1=t+reader.svar(); const dur=reader.svar(); const mask=reader.uvar();
      if(mask&1) ce=v4cReadStringRef(reader,tables);
      if(mask&2){ const f=reader.svar(); cf=f<0?null:f; }
      if(mask&4) cp=v4cReadStringRef(reader,tables);
      const r={v:rv,q,sq,t0:t/10,t1:t1/10,dur:dur/10,e:ce};
      if(cf!=null) r.f=cf; if(cp!=null) r.path=cp;
      if(mask&8) r.src=v4cReadGeneric(reader,tables,null);
      if(mask&16) r.x=v4cReadPayload(reader,tables,ce);
      if(mask&32){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }
      result.push(r);
    }else{
      t += reader.svar(); const mask=reader.uvar();
      if(mask&1) ce=v4cReadStringRef(reader,tables);
      if(mask&2) cc=v4cReadStringRef(reader,tables);
      if(mask&4) cs=v4cReadStringRef(reader,tables);
      if(mask&8){ const f=reader.svar(); cf=f<0?null:f; }
      if(mask&16) cl=v4cReadGeneric(reader,tables,null);
      if(mask&32) cp=v4cReadStringRef(reader,tables);
      const r={v:rv,q,sq,t:t/10,e:ce,c:cc,s:cs};
      if(cf!=null) r.f=cf; if(cl!=null) r.l=cl; if(cp!=null) r.path=cp;
      if(mask&64) r.src=v4cReadGeneric(reader,tables,null);
      if(mask&128) r.x=v4cReadPayload(reader,tables,ce);
      if(mask&256){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }
      result.push(r);
    }
  }
  if(!reader.done()) throw new Error('Unexpected trailing v4 record-set bytes');
  return { ...inspected, records: result };
}

function v4cEncodeBundle({ participantId, sessionId, environmentRef, researchSchemaVersion='2.0.0', streams, summary, session, expectedEventCounts }) {
  const writer=new V4CWriter(); writer.bytes(V4C_BUNDLE_MAGIC); writer.uvar(V4C_CODEC_VERSION);
  writer.bytes(v4cIdentityDigest(`${participantId}\0${sessionId}\0bundle`));
  const env=Buffer.from(String(environmentRef),'hex'); if(env.length!==32) throw new Error('Invalid v4 environment hash'); writer.bytes(env);
  writer.string(researchSchemaVersion);
  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){
    const records=streams?.[name]??[];
    const canonical=records.length?`${records.map(r=>JSON.stringify(r)).join('\n')}\n`:'';
    const blob=v4cEncodeRecordSet(records,kind,{identity:`${participantId}\0${sessionId}\0${name}`,rawBytes:Buffer.byteLength(canonical,'utf8')});
    writer.uvar(blob.length); writer.bytes(blob);
  }
  for(const value of [summary,session,expectedEventCounts]){
    const b=Buffer.from(JSON.stringify(value??null),'utf8'); writer.uvar(b.length); writer.bytes(b);
  }
  return writer.finish();
}

function v4cDecodeBundle(buffer,{participantId,sessionId}){
  const reader=new V4CReader(buffer); if(!reader.bytes(8).equals(V4C_BUNDLE_MAGIC)) throw new Error('Invalid v4 bundle magic');
  const version=reader.uvar(); if(version!==V4C_CODEC_VERSION) throw new Error('Unsupported v4 bundle version');
  if(!reader.bytes(16).equals(v4cIdentityDigest(`${participantId}\0${sessionId}\0bundle`))) throw new Error('v4 bundle identity mismatch');
  const environmentRef=reader.bytes(32).toString('hex'); const researchSchemaVersion=reader.string();
  const streams={};
  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){
    const n=reader.uvar(); const blob=reader.bytes(n); streams[name]=v4cDecodeRecordSet(blob,{identity:`${participantId}\0${sessionId}\0${name}`}).records;
  }
  const readJson=()=>{const n=reader.uvar(); return JSON.parse(reader.bytes(n).toString('utf8'));};
  const summary=readJson(), session=readJson(), expectedEventCounts=readJson();
  if(!reader.done()) throw new Error('Unexpected trailing v4 bundle bytes');
  return {version,environmentRef,researchSchemaVersion,streams,summary,session,expectedEventCounts};
}



const { parentPort } = require('worker_threads');
const V4W_zlib = require('zlib');
const V4W_fs = require('fs');

function v4wParseJsonl(text) {
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    if (line.trim()) out.push(JSON.parse(line));
  }
  return out;
}

function v4wReadJsonl(pathname) {
  if (!pathname) return [];
  try { return v4wParseJsonl(V4W_fs.readFileSync(pathname, 'utf8')); }
  catch (error) { if (error && error.code === 'ENOENT') return []; throw error; }
}

function v4wRoundTenths(value) {
  if (value == null || !Number.isFinite(Number(value))) return null;
  return Math.round(Number(value) * 10);
}

function v4wDictIndex(map, list, value) {
  if (value == null) return null;
  const key = String(value);
  if (!map.has(key)) { map.set(key, list.length); list.push(value); }
  return map.get(key);
}

function v4wCompactRecords(records, kind = 'event') {
  const eventDict = [], categoryDict = [], sourceDict = [], pathDict = [];
  const eventMap = new Map(), categoryMap = new Map(), sourceMap = new Map(), pathMap = new Map();
  const rows = [];
  let previousQ = 0, previousSq = 0, previousT = 0;
  for (const record of records) {
    const q = Number(record.q) || 0, sq = Number(record.sq) || 0;
    if (kind === 'episode' || record.t0 != null) {
      const t0 = v4wRoundTenths(record.t0) ?? 0;
      const t1 = v4wRoundTenths(record.t1) ?? t0;
      const dur = v4wRoundTenths(record.dur) ?? Math.max(0, t1 - t0);
      const known = new Set(['v','q','sq','t0','t1','dur','e','f','path','src','x']);
      const extra = {};
      for (const [key,value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
      const row = [
        q - previousQ, sq - previousSq, t0 - previousT, t1 - t0, dur,
        v4wDictIndex(eventMap,eventDict,record.e), record.f ?? null,
        v4wDictIndex(pathMap,pathDict,record.path), record.src ?? null, record.x ?? null,
        Object.keys(extra).length ? extra : null,
      ];
      while (row.length && row[row.length - 1] == null) row.pop();
      rows.push(row); previousT = t0;
    } else {
      const t = v4wRoundTenths(record.t) ?? 0;
      const known = new Set(['v','q','sq','t','e','c','s','f','l','path','src','x']);
      const extra = {};
      for (const [key,value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
      const row = [
        q - previousQ, sq - previousSq, t - previousT,
        v4wDictIndex(eventMap,eventDict,record.e),
        v4wDictIndex(categoryMap,categoryDict,record.c),
        v4wDictIndex(sourceMap,sourceDict,record.s),
        record.f ?? null, record.l ?? null, v4wDictIndex(pathMap,pathDict,record.path),
        record.src ?? null, record.x ?? null, Object.keys(extra).length ? extra : null,
      ];
      while (row.length && row[row.length - 1] == null) row.pop();
      rows.push(row); previousT = t;
    }
    previousQ = q; previousSq = sq;
  }
  return {
    f: 'pkm-t3-records', v: 1, k: kind === 'episode' ? 'p' : 'e', rv: records[0]?.v ?? 2,
    d: { e: eventDict, c: categoryDict, s: sourceDict, p: pathDict }, r: rows,
  };
}

function v4wEncodeBundle(message) {
  const streams = {
    research: v4wReadJsonl(message.paths?.research),
    episodes: v4wReadJsonl(message.paths?.episodes),
    checkpoints: v4wReadJsonl(message.paths?.checkpoints),
    errors: v4wReadJsonl(message.paths?.errors),
  };
  const args = {
    participantId: String(message.participantId || ''),
    sessionId: String(message.sessionId || ''),
    environmentRef: String(message.environmentRef || ''),
    researchSchemaVersion: String(message.researchSchemaVersion || '2.0.0'),
    streams,
    summary: message.summary || {},
    session: message.session || {},
    expectedEventCounts: message.expectedEventCounts || null,
  };
  const binary = v4cEncodeBundle(args);
  const binaryCompressed = V4W_zlib.gzipSync(binary, { level: 6 });
  const jsonBundle = {
    f: 'pkm-t4-bundle-json', v: 1,
    participant_id: args.participantId,
    session_id: args.sessionId,
    research_schema_version: args.researchSchemaVersion,
    environment_ref: args.environmentRef,
    streams: {
      research: v4wCompactRecords(streams.research, 'event'),
      episodes: v4wCompactRecords(streams.episodes, 'episode'),
      checkpoints: v4wCompactRecords(streams.checkpoints, 'event'),
      errors: v4wCompactRecords(streams.errors, 'event'),
    },
    summary: args.summary,
    session: args.session,
    expected_event_counts: args.expectedEventCounts,
  };
  const jsonCompressed = V4W_zlib.gzipSync(Buffer.from(JSON.stringify(jsonBundle), 'utf8'), { level: 6 });
  if (binaryCompressed.length < jsonCompressed.length) {
    return { compressed: binaryCompressed, codec: 'pkm-v4-bundle-bin1', streamCounts: Object.fromEntries(Object.entries(streams).map(([k,v]) => [k,v.length])) };
  }
  return { compressed: jsonCompressed, codec: 'pkm-v4-bundle-json1', streamCounts: Object.fromEntries(Object.entries(streams).map(([k,v]) => [k,v.length])) };
}

parentPort.on('message', (message) => {
  try {
    if (!message || !message.type) throw new Error('Unsupported worker request');
    if (message.type === 'encode-forensic') {
      const rawText = String(message.rawText || '');
      const records = v4wParseJsonl(rawText);
      const binary = v4cEncodeRecordSet(records, 'event', {
        identity: String(message.identity || ''),
        rawBytes: Buffer.byteLength(rawText, 'utf8'),
      });
      const compressed = V4W_zlib.gzipSync(binary, { level: 6 });
      parentPort.postMessage({
        id: message.id, ok: true, operation: 'encode-forensic', compressed,
        rawBytes: Buffer.byteLength(rawText, 'utf8'), eventCount: records.length,
        firstQ: records[0]?.q ?? null, lastQ: records[records.length - 1]?.q ?? null,
      });
      return;
    }
    if (message.type === 'encode-bundle') {
      const result = v4wEncodeBundle(message);
      parentPort.postMessage({ id: message.id, ok: true, operation: 'encode-bundle', ...result });
      return;
    }
    throw new Error('Unsupported worker request');
  } catch (error) {
    parentPort.postMessage({ id: message?.id, ok: false, error: { name: error?.name || 'Error', message: String(error?.message || error), stack: error?.stack || null } });
  }
});
