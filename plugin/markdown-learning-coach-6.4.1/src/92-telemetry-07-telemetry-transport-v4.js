// ---- 92-telemetry-07-telemetry-transport-v4.js ----
// ============================================================================
// Telemetry transport v4
// Production-oriented, disk-backed transport for IntegratedTelemetry.
//
// Research/storage files remain the canonical local format. Network transport is
// deliberately different: forensic records are delta/dictionary encoded, gzip
// compressed, checksummed and uploaded as durable chunks. Small semantic streams
// are compacted into one gzip bundle. The server reconstructs readable research
// files only after every required component is present and validated.
// ============================================================================

const V4_fs = require('fs');
const V4_path = require('path');
const V4_zlib = require('zlib');
const V4_http = require('http');
const V4_https = require('https');
const V4_crypto = require('crypto');
const V4_readline = require('readline');
const { Worker: V4Worker } = require('worker_threads');
const V4_INLINE_WORKER_SOURCE = "// ============================================================================\n// Telemetry transport v4 binary codec (pure JS; no Obsidian dependency)\n//\n// This is a transport codec, not a research schema. Canonical JSON/JSONL remains\n// unchanged on disk and is reconstructed by the server. The codec removes\n// representation redundancy using dictionaries, context deltas, target\n// references and specialized pointer/keyboard payloads before gzip.\n// ============================================================================\n\nconst V4C_crypto = require('crypto');\n\nconst V4C_RECORD_MAGIC = Buffer.from('PKM4RS01', 'ascii');\nconst V4C_BUNDLE_MAGIC = Buffer.from('PKM4B001', 'ascii');\nconst V4C_PACK_MAGIC = Buffer.from('PKM4PK01', 'ascii');\nconst V4C_CODEC_VERSION = 1;\n\nconst V4C_TAG_NULL = 0;\nconst V4C_TAG_FALSE = 1;\nconst V4C_TAG_TRUE = 2;\nconst V4C_TAG_INT = 3;\nconst V4C_TAG_FLOAT64 = 4;\nconst V4C_TAG_STRING = 5;\nconst V4C_TAG_ARRAY = 6;\nconst V4C_TAG_OBJECT = 7;\nconst V4C_TAG_TARGET = 8;\nconst V4C_TAG_POINTER = 9;\nconst V4C_TAG_KEYBOARD = 10;\n\nfunction v4cSha256Buffer(buffer) {\n  return V4C_crypto.createHash('sha256').update(buffer).digest();\n}\n\nfunction v4cIdentityDigest(identity) {\n  return v4cSha256Buffer(Buffer.from(String(identity), 'utf8')).subarray(0, 16);\n}\n\nfunction v4cRoundTenths(value) {\n  if (value == null || !Number.isFinite(Number(value))) return null;\n  return Math.round(Number(value) * 10);\n}\n\nfunction v4cStableTargetKey(target) {\n  if (!target || typeof target !== 'object' || Array.isArray(target)) return null;\n  const known = ['tag', 'id', 'cls', 'role', 'semantic', 'text'];\n  const extra = {};\n  for (const key of Object.keys(target).sort()) if (!known.includes(key)) extra[key] = target[key];\n  return JSON.stringify([\n    target.tag ?? null,\n    target.id ?? null,\n    Array.isArray(target.cls) ? target.cls : [],\n    target.role ?? null,\n    target.semantic ?? null,\n    target.text ?? null,\n    extra,\n  ]);\n}\n\nclass V4CWriter {\n  constructor() { this.parts = []; this.length = 0; }\n  bytes(value) { const b = Buffer.isBuffer(value) ? value : Buffer.from(value); this.parts.push(b); this.length += b.length; }\n  u8(value) { const b = Buffer.allocUnsafe(1); b[0] = Number(value) & 0xff; this.bytes(b); }\n  uvar(value) {\n    let n = Number(value);\n    if (!Number.isSafeInteger(n) || n < 0) throw new Error(`Invalid unsigned varint: ${value}`);\n    const out = [];\n    while (n >= 128) { out.push((n % 128) + 128); n = Math.floor(n / 128); }\n    out.push(n);\n    this.bytes(Buffer.from(out));\n  }\n  svar(value) {\n    const n = Number(value);\n    if (!Number.isSafeInteger(n)) throw new Error(`Invalid signed varint: ${value}`);\n    const zz = n >= 0 ? n * 2 : (-n * 2) - 1;\n    this.uvar(zz);\n  }\n  f64(value) { const b = Buffer.allocUnsafe(8); b.writeDoubleLE(Number(value), 0); this.bytes(b); }\n  string(value) { const b = Buffer.from(String(value), 'utf8'); this.uvar(b.length); this.bytes(b); }\n  finish() { return Buffer.concat(this.parts, this.length); }\n}\n\nclass V4CReader {\n  constructor(buffer) { this.buffer = Buffer.from(buffer); this.offset = 0; }\n  need(n) { if (this.offset + n > this.buffer.length) throw new Error('Unexpected end of v4 binary payload'); }\n  bytes(n) { this.need(n); const b = this.buffer.subarray(this.offset, this.offset + n); this.offset += n; return b; }\n  u8() { this.need(1); return this.buffer[this.offset++]; }\n  uvar() {\n    let value = 0; let mul = 1; let count = 0;\n    while (true) {\n      const byte = this.u8(); count += 1;\n      value += (byte & 0x7f) * mul;\n      if ((byte & 0x80) === 0) break;\n      mul *= 128;\n      if (count > 8 || value > Number.MAX_SAFE_INTEGER) throw new Error('Invalid v4 varint');\n    }\n    return value;\n  }\n  svar() { const zz = this.uvar(); return (zz % 2 === 0) ? zz / 2 : -((zz + 1) / 2); }\n  f64() { this.need(8); const value = this.buffer.readDoubleLE(this.offset); this.offset += 8; return value; }\n  string() { const n = this.uvar(); return this.bytes(n).toString('utf8'); }\n  done() { return this.offset === this.buffer.length; }\n}\n\nfunction v4cCollectStrings(value, set) {\n  if (typeof value === 'string') { set.add(value); return; }\n  if (Array.isArray(value)) { for (const item of value) v4cCollectStrings(item, set); return; }\n  if (value && typeof value === 'object') {\n    for (const [key, item] of Object.entries(value)) { set.add(key); v4cCollectStrings(item, set); }\n  }\n}\n\nfunction v4cBuildTables(records) {\n  const strings = new Set();\n  const targets = [];\n  const targetMap = new Map();\n  for (const record of records) {\n    v4cCollectStrings(record, strings);\n    const target = record?.x?.target;\n    if (target && typeof target === 'object' && !Array.isArray(target)) {\n      const key = v4cStableTargetKey(target);\n      if (key != null && !targetMap.has(key)) { targetMap.set(key, targets.length); targets.push(target); }\n    }\n  }\n  const stringList = Array.from(strings);\n  const stringMap = new Map(stringList.map((value, index) => [value, index]));\n  return { strings: stringList, stringMap, targets, targetMap };\n}\n\nfunction v4cWriteStringRef(writer, tables, value) {\n  if (value == null) { writer.uvar(0); return; }\n  const idx = tables.stringMap.get(String(value));\n  if (idx == null) throw new Error(`Missing v4 string dictionary value: ${value}`);\n  writer.uvar(idx + 1);\n}\n\nfunction v4cReadStringRef(reader, tables) {\n  const encoded = reader.uvar();\n  if (encoded === 0) return null;\n  const idx = encoded - 1;\n  if (idx < 0 || idx >= tables.strings.length) throw new Error('v4 string dictionary index out of range');\n  return tables.strings[idx];\n}\n\nfunction v4cWriteTarget(writer, tables, target) {\n  v4cWriteStringRef(writer, tables, target?.tag ?? null);\n  v4cWriteStringRef(writer, tables, target?.id ?? null);\n  const classes = Array.isArray(target?.cls) ? target.cls : [];\n  writer.uvar(classes.length);\n  for (const cls of classes) v4cWriteStringRef(writer, tables, cls);\n  v4cWriteStringRef(writer, tables, target?.role ?? null);\n  v4cWriteStringRef(writer, tables, target?.semantic ?? null);\n  v4cWriteStringRef(writer, tables, target?.text ?? null);\n  const extra = {};\n  for (const [key, value] of Object.entries(target ?? {})) {\n    if (!['tag', 'id', 'cls', 'role', 'semantic', 'text'].includes(key)) extra[key] = value;\n  }\n  v4cWriteGeneric(writer, tables, extra, null);\n}\n\nfunction v4cReadTarget(reader, tables) {\n  const target = {\n    tag: v4cReadStringRef(reader, tables),\n    id: v4cReadStringRef(reader, tables),\n    cls: Array.from({ length: reader.uvar() }, () => v4cReadStringRef(reader, tables)),\n    role: v4cReadStringRef(reader, tables),\n    semantic: v4cReadStringRef(reader, tables),\n    text: v4cReadStringRef(reader, tables),\n  };\n  const extra = v4cReadGeneric(reader, tables, null);\n  if (extra && typeof extra === 'object' && !Array.isArray(extra)) Object.assign(target, extra);\n  return target;\n}\n\nfunction v4cTargetIndex(tables, target) {\n  const key = v4cStableTargetKey(target);\n  if (key == null) return null;\n  const idx = tables.targetMap.get(key);\n  return idx == null ? null : idx;\n}\n\nfunction v4cWritePointerPayload(writer, tables, eventName, payload) {\n  writer.u8(V4C_TAG_POINTER);\n  const isMove = eventName === 'pointermove';\n  let flags = 0;\n  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,\n        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,\n        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;\n  if (Object.prototype.hasOwnProperty.call(payload, 'x')) flags |= X;\n  if (Object.prototype.hasOwnProperty.call(payload, 'y')) flags |= Y;\n  if (Object.prototype.hasOwnProperty.call(payload, 'sx')) { flags |= SX; if (payload.sx === payload.x) flags |= SXEQ; }\n  if (Object.prototype.hasOwnProperty.call(payload, 'sy')) { flags |= SY; if (payload.sy === payload.y) flags |= SYEQ; }\n  if (Number(payload.b || 0) !== 0) flags |= B_NZ;\n  if (Number(payload.bs || 0) !== 0) flags |= BS_NZ;\n  if (Object.prototype.hasOwnProperty.call(payload, 'pt') && payload.pt == null) flags |= PT_NULL;\n  else if (payload.pt != null && payload.pt !== 'mouse') flags |= PT_NON_MOUSE;\n  if (Object.prototype.hasOwnProperty.call(payload, 'p') && payload.p == null) flags |= P_NULL;\n  else if (Number(payload.p || 0) !== 0) flags |= P_NZ;\n  if (payload.ctrl === true) flags |= CTRL;\n  if (payload.shift === true) flags |= SHIFT;\n  if (payload.alt === true) flags |= ALT;\n  if (payload.meta === true) flags |= META;\n  const targetIndex = v4cTargetIndex(tables, payload.target);\n  if (targetIndex != null) flags |= TARGET;\n  const known = new Set(['x','y','sx','sy','b','bs','pt','p','ctrl','shift','alt','meta','target']);\n  const rest = {};\n  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;\n  if (Object.keys(rest).length) flags |= REST;\n  writer.uvar(flags);\n  if (flags & X) writer.f64(payload.x);\n  if (flags & Y) writer.f64(payload.y);\n  if ((flags & SX) && !(flags & SXEQ)) writer.f64(payload.sx);\n  if ((flags & SY) && !(flags & SYEQ)) writer.f64(payload.sy);\n  if (flags & B_NZ) writer.svar(Math.trunc(Number(payload.b)));\n  if (flags & BS_NZ) writer.svar(Math.trunc(Number(payload.bs)));\n  if (flags & PT_NON_MOUSE) v4cWriteStringRef(writer, tables, payload.pt);\n  if (flags & P_NZ) writer.f64(payload.p);\n  if (flags & TARGET) writer.uvar(targetIndex + 1);\n  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);\n}\n\nfunction v4cReadPointerPayload(reader, tables, eventName) {\n  const isMove = eventName === 'pointermove';\n  const flags = reader.uvar();\n  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,\n        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,\n        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;\n  const payload = {};\n  if (flags & X) payload.x = reader.f64();\n  if (flags & Y) payload.y = reader.f64();\n  if (flags & SX) payload.sx = (flags & SXEQ) ? payload.x : reader.f64();\n  if (flags & SY) payload.sy = (flags & SYEQ) ? payload.y : reader.f64();\n  if (!isMove) payload.b = (flags & B_NZ) ? reader.svar() : 0;\n  payload.bs = (flags & BS_NZ) ? reader.svar() : 0;\n  payload.pt = (flags & PT_NULL) ? null : ((flags & PT_NON_MOUSE) ? v4cReadStringRef(reader, tables) : 'mouse');\n  payload.p = (flags & P_NULL) ? null : ((flags & P_NZ) ? reader.f64() : 0);\n  if (!isMove) {\n    payload.ctrl = Boolean(flags & CTRL);\n    payload.shift = Boolean(flags & SHIFT);\n    payload.alt = Boolean(flags & ALT);\n    payload.meta = Boolean(flags & META);\n  }\n  if (flags & TARGET) {\n    const idx = reader.uvar() - 1;\n    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');\n    payload.target = tables.targets[idx];\n  }\n  if (flags & REST) {\n    const rest = v4cReadGeneric(reader, tables, null);\n    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);\n  }\n  return payload;\n}\n\nfunction v4cWriteKeyboardPayload(writer, tables, payload) {\n  writer.u8(V4C_TAG_KEYBOARD);\n  v4cWriteStringRef(writer, tables, payload.key ?? null);\n  v4cWriteStringRef(writer, tables, payload.code ?? null);\n  let flags = 0;\n  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;\n  if (Number(payload.loc || 0) !== 0) flags |= LOC_NZ;\n  if (payload.rep === true) flags |= REP;\n  if (payload.comp === true) flags |= COMP;\n  if (payload.ctrl === true) flags |= CTRL;\n  if (payload.shift === true) flags |= SHIFT;\n  if (payload.alt === true) flags |= ALT;\n  if (payload.meta === true) flags |= META;\n  const targetIndex = v4cTargetIndex(tables, payload.target);\n  if (targetIndex != null) flags |= TARGET;\n  const known = new Set(['key','code','loc','rep','comp','ctrl','shift','alt','meta','target']);\n  const rest = {};\n  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;\n  if (Object.keys(rest).length) flags |= REST;\n  writer.uvar(flags);\n  if (flags & LOC_NZ) writer.svar(Math.trunc(Number(payload.loc)));\n  if (flags & TARGET) writer.uvar(targetIndex + 1);\n  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);\n}\n\nfunction v4cReadKeyboardPayload(reader, tables) {\n  const key = v4cReadStringRef(reader, tables);\n  const code = v4cReadStringRef(reader, tables);\n  const flags = reader.uvar();\n  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;\n  const payload = {\n    key, code,\n    loc: (flags & LOC_NZ) ? reader.svar() : 0,\n    rep: Boolean(flags & REP), comp: Boolean(flags & COMP), ctrl: Boolean(flags & CTRL),\n    shift: Boolean(flags & SHIFT), alt: Boolean(flags & ALT), meta: Boolean(flags & META),\n  };\n  if (flags & TARGET) {\n    const idx = reader.uvar() - 1;\n    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');\n    payload.target = tables.targets[idx];\n  }\n  if (flags & REST) {\n    const rest = v4cReadGeneric(reader, tables, null);\n    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);\n  }\n  return payload;\n}\n\nfunction v4cWriteGeneric(writer, tables, value, keyContext = null) {\n  if (value == null) { writer.u8(V4C_TAG_NULL); return; }\n  if (value === false) { writer.u8(V4C_TAG_FALSE); return; }\n  if (value === true) { writer.u8(V4C_TAG_TRUE); return; }\n  if (typeof value === 'number') {\n    if (Number.isSafeInteger(value)) { writer.u8(V4C_TAG_INT); writer.svar(value); }\n    else { writer.u8(V4C_TAG_FLOAT64); writer.f64(value); }\n    return;\n  }\n  if (typeof value === 'string') { writer.u8(V4C_TAG_STRING); v4cWriteStringRef(writer, tables, value); return; }\n  if (Array.isArray(value)) {\n    writer.u8(V4C_TAG_ARRAY); writer.uvar(value.length);\n    for (const item of value) v4cWriteGeneric(writer, tables, item, null);\n    return;\n  }\n  if (typeof value === 'object') {\n    if (keyContext === 'target') {\n      const idx = v4cTargetIndex(tables, value);\n      if (idx != null) { writer.u8(V4C_TAG_TARGET); writer.uvar(idx + 1); return; }\n    }\n    writer.u8(V4C_TAG_OBJECT);\n    const entries = Object.entries(value);\n    writer.uvar(entries.length);\n    for (const [key, item] of entries) {\n      v4cWriteStringRef(writer, tables, key);\n      v4cWriteGeneric(writer, tables, item, key);\n    }\n    return;\n  }\n  throw new Error(`Unsupported v4 value type: ${typeof value}`);\n}\n\nfunction v4cReadGeneric(reader, tables, keyContext = null) {\n  const tag = reader.u8();\n  if (tag === V4C_TAG_NULL) return null;\n  if (tag === V4C_TAG_FALSE) return false;\n  if (tag === V4C_TAG_TRUE) return true;\n  if (tag === V4C_TAG_INT) return reader.svar();\n  if (tag === V4C_TAG_FLOAT64) return reader.f64();\n  if (tag === V4C_TAG_STRING) return v4cReadStringRef(reader, tables);\n  if (tag === V4C_TAG_ARRAY) return Array.from({ length: reader.uvar() }, () => v4cReadGeneric(reader, tables, null));\n  if (tag === V4C_TAG_OBJECT) {\n    const count = reader.uvar(); const out = {};\n    for (let i = 0; i < count; i += 1) {\n      const key = v4cReadStringRef(reader, tables);\n      out[key] = v4cReadGeneric(reader, tables, key);\n    }\n    return out;\n  }\n  if (tag === V4C_TAG_TARGET) {\n    const idx = reader.uvar() - 1;\n    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');\n    return tables.targets[idx];\n  }\n  throw new Error(`Unsupported v4 generic tag ${tag}`);\n}\n\nfunction v4cWritePayload(writer, tables, eventName, payload) {\n  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {\n    if (['pointermove','pointerdown','pointerup','click','dblclick'].includes(eventName)) {\n      v4cWritePointerPayload(writer, tables, eventName, payload); return;\n    }\n    if (['keydown','keyup'].includes(eventName)) {\n      v4cWriteKeyboardPayload(writer, tables, payload); return;\n    }\n  }\n  v4cWriteGeneric(writer, tables, payload, null);\n}\n\nfunction v4cReadPayload(reader, tables, eventName) {\n  const tag = reader.buffer[reader.offset];\n  if (tag === V4C_TAG_POINTER) { reader.offset += 1; return v4cReadPointerPayload(reader, tables, eventName); }\n  if (tag === V4C_TAG_KEYBOARD) { reader.offset += 1; return v4cReadKeyboardPayload(reader, tables); }\n  return v4cReadGeneric(reader, tables, null);\n}\n\nfunction v4cWriteTables(writer, tables) {\n  writer.uvar(tables.strings.length);\n  for (const value of tables.strings) writer.string(value);\n  writer.uvar(tables.targets.length);\n  for (const target of tables.targets) v4cWriteTarget(writer, tables, target);\n}\n\nfunction v4cReadTables(reader) {\n  const strings = Array.from({ length: reader.uvar() }, () => reader.string());\n  const stringMap = new Map(strings.map((value, index) => [value, index]));\n  const tables = { strings, stringMap, targets: [], targetMap: new Map() };\n  const targetCount = reader.uvar();\n  for (let i = 0; i < targetCount; i += 1) tables.targets.push(v4cReadTarget(reader, tables));\n  return tables;\n}\n\nfunction v4cGetExtra(record, known) {\n  const extra = {};\n  for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;\n  return extra;\n}\n\nfunction v4cEncodeRecordSet(records, kind = 'event', { identity = '', rawBytes = 0 } = {}) {\n  const tables = v4cBuildTables(records);\n  const writer = new V4CWriter();\n  writer.bytes(V4C_RECORD_MAGIC);\n  writer.uvar(V4C_CODEC_VERSION);\n  writer.u8(kind === 'episode' ? 1 : 0);\n  writer.bytes(v4cIdentityDigest(identity));\n  writer.uvar(Math.max(0, Number(rawBytes) || 0));\n  writer.uvar(records.length);\n  writer.uvar(Math.max(0, Number(records[0]?.q) || 0));\n  writer.uvar(Math.max(0, Number(records[records.length - 1]?.q) || 0));\n  writer.uvar(Number(records[0]?.v) || 2);\n  v4cWriteTables(writer, tables);\n  writer.uvar(records.length);\n\n  let previousQ = 0, previousSq = 0, previousT = 0;\n  let ce = Symbol('unset'), cc = Symbol('unset'), cs = Symbol('unset'), cf = Symbol('unset'), cl = Symbol('unset'), cp = Symbol('unset');\n  for (const record of records) {\n    const q = Number(record.q) || 0, sq = Number(record.sq) || 0;\n    writer.uvar(Math.max(0, q - previousQ));\n    writer.uvar(Math.max(0, sq - previousSq));\n    if (kind === 'episode' || record.t0 != null) {\n      const t0 = v4cRoundTenths(record.t0) ?? 0;\n      const t1 = v4cRoundTenths(record.t1) ?? t0;\n      writer.svar(t0 - previousT); writer.svar(t1 - t0); writer.svar(v4cRoundTenths(record.dur) ?? (t1 - t0));\n      let mask = 0;\n      const e = record.e ?? null, f = Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null, path = record.path ?? null;\n      if (e !== ce) mask |= 1;\n      if (f !== cf) mask |= 2;\n      if (path !== cp) mask |= 4;\n      if (Object.prototype.hasOwnProperty.call(record,'src')) mask |= 8;\n      if (Object.prototype.hasOwnProperty.call(record,'x')) mask |= 16;\n      const extra = v4cGetExtra(record, new Set(['v','q','sq','t0','t1','dur','e','f','path','src','x']));\n      if (Object.keys(extra).length) mask |= 32;\n      writer.uvar(mask);\n      if (mask & 1) v4cWriteStringRef(writer, tables, e);\n      if (mask & 2) writer.svar(f == null ? -1 : Number(f));\n      if (mask & 4) v4cWriteStringRef(writer, tables, path);\n      if (mask & 8) v4cWriteGeneric(writer, tables, record.src, null);\n      if (mask & 16) v4cWritePayload(writer, tables, e, record.x);\n      if (mask & 32) v4cWriteGeneric(writer, tables, extra, null);\n      ce=e; cf=f; cp=path; previousT=t0;\n    } else {\n      const t = v4cRoundTenths(record.t) ?? 0;\n      writer.svar(t - previousT);\n      const e=record.e??null, c=record.c??null, s=record.s??null;\n      const f=Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null;\n      const l=Object.prototype.hasOwnProperty.call(record,'l') ? record.l : null;\n      const path=record.path??null;\n      let mask=0;\n      if(e!==ce) mask|=1; if(c!==cc) mask|=2; if(s!==cs) mask|=4; if(f!==cf) mask|=8; if(l!==cl) mask|=16; if(path!==cp) mask|=32;\n      if(Object.prototype.hasOwnProperty.call(record,'src')) mask|=64;\n      if(Object.prototype.hasOwnProperty.call(record,'x')) mask|=128;\n      const extra=v4cGetExtra(record,new Set(['v','q','sq','t','e','c','s','f','l','path','src','x']));\n      if(Object.keys(extra).length) mask|=256;\n      writer.uvar(mask);\n      if(mask&1) v4cWriteStringRef(writer,tables,e);\n      if(mask&2) v4cWriteStringRef(writer,tables,c);\n      if(mask&4) v4cWriteStringRef(writer,tables,s);\n      if(mask&8) writer.svar(f==null?-1:Number(f));\n      if(mask&16) v4cWriteGeneric(writer,tables,l,null);\n      if(mask&32) v4cWriteStringRef(writer,tables,path);\n      if(mask&64) v4cWriteGeneric(writer,tables,record.src,null);\n      if(mask&128) v4cWritePayload(writer,tables,e,record.x);\n      if(mask&256) v4cWriteGeneric(writer,tables,extra,null);\n      ce=e; cc=c; cs=s; cf=f; cl=l; cp=path; previousT=t;\n    }\n    previousQ=q; previousSq=sq;\n  }\n  return writer.finish();\n}\n\nfunction v4cInspectRecordSet(buffer, { identity = null } = {}) {\n  const reader = new V4CReader(buffer);\n  if (!reader.bytes(8).equals(V4C_RECORD_MAGIC)) throw new Error('Invalid v4 record-set magic');\n  const version = reader.uvar(); if (version !== V4C_CODEC_VERSION) throw new Error('Unsupported v4 record-set version');\n  const kind = reader.u8() === 1 ? 'episode' : 'event';\n  const identityDigest = reader.bytes(16);\n  if (identity != null && !identityDigest.equals(v4cIdentityDigest(identity))) throw new Error('v4 record-set identity mismatch');\n  return { version, kind, identityDigest, rawBytes: reader.uvar(), eventCount: reader.uvar(), firstQ: reader.uvar(), lastQ: reader.uvar(), recordVersion: reader.uvar(), reader };\n}\n\nfunction v4cDecodeRecordSet(buffer, { identity = null } = {}) {\n  const inspected = v4cInspectRecordSet(buffer, { identity });\n  const { reader, kind, eventCount, recordVersion: rv } = inspected;\n  const tables = v4cReadTables(reader);\n  const rowCount = reader.uvar();\n  if (rowCount !== eventCount) throw new Error('v4 record-set event count mismatch');\n  const result=[];\n  let q=0,sq=0,t=0,ce=null,cc=null,cs=null,cf=null,cl=null,cp=null;\n  for(let i=0;i<rowCount;i+=1){\n    q += reader.uvar(); sq += reader.uvar();\n    if(kind==='episode'){\n      t += reader.svar(); const t1=t+reader.svar(); const dur=reader.svar(); const mask=reader.uvar();\n      if(mask&1) ce=v4cReadStringRef(reader,tables);\n      if(mask&2){ const f=reader.svar(); cf=f<0?null:f; }\n      if(mask&4) cp=v4cReadStringRef(reader,tables);\n      const r={v:rv,q,sq,t0:t/10,t1:t1/10,dur:dur/10,e:ce};\n      if(cf!=null) r.f=cf; if(cp!=null) r.path=cp;\n      if(mask&8) r.src=v4cReadGeneric(reader,tables,null);\n      if(mask&16) r.x=v4cReadPayload(reader,tables,ce);\n      if(mask&32){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }\n      result.push(r);\n    }else{\n      t += reader.svar(); const mask=reader.uvar();\n      if(mask&1) ce=v4cReadStringRef(reader,tables);\n      if(mask&2) cc=v4cReadStringRef(reader,tables);\n      if(mask&4) cs=v4cReadStringRef(reader,tables);\n      if(mask&8){ const f=reader.svar(); cf=f<0?null:f; }\n      if(mask&16) cl=v4cReadGeneric(reader,tables,null);\n      if(mask&32) cp=v4cReadStringRef(reader,tables);\n      const r={v:rv,q,sq,t:t/10,e:ce,c:cc,s:cs};\n      if(cf!=null) r.f=cf; if(cl!=null) r.l=cl; if(cp!=null) r.path=cp;\n      if(mask&64) r.src=v4cReadGeneric(reader,tables,null);\n      if(mask&128) r.x=v4cReadPayload(reader,tables,ce);\n      if(mask&256){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }\n      result.push(r);\n    }\n  }\n  if(!reader.done()) throw new Error('Unexpected trailing v4 record-set bytes');\n  return { ...inspected, records: result };\n}\n\nfunction v4cEncodeBundle({ participantId, sessionId, environmentRef, researchSchemaVersion='2.0.0', streams, summary, session, expectedEventCounts }) {\n  const writer=new V4CWriter(); writer.bytes(V4C_BUNDLE_MAGIC); writer.uvar(V4C_CODEC_VERSION);\n  writer.bytes(v4cIdentityDigest(`${participantId}\\0${sessionId}\\0bundle`));\n  const env=Buffer.from(String(environmentRef),'hex'); if(env.length!==32) throw new Error('Invalid v4 environment hash'); writer.bytes(env);\n  writer.string(researchSchemaVersion);\n  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){\n    const records=streams?.[name]??[];\n    const canonical=records.length?`${records.map(r=>JSON.stringify(r)).join('\\n')}\\n`:'';\n    const blob=v4cEncodeRecordSet(records,kind,{identity:`${participantId}\\0${sessionId}\\0${name}`,rawBytes:Buffer.byteLength(canonical,'utf8')});\n    writer.uvar(blob.length); writer.bytes(blob);\n  }\n  for(const value of [summary,session,expectedEventCounts]){\n    const b=Buffer.from(JSON.stringify(value??null),'utf8'); writer.uvar(b.length); writer.bytes(b);\n  }\n  return writer.finish();\n}\n\nfunction v4cDecodeBundle(buffer,{participantId,sessionId}){\n  const reader=new V4CReader(buffer); if(!reader.bytes(8).equals(V4C_BUNDLE_MAGIC)) throw new Error('Invalid v4 bundle magic');\n  const version=reader.uvar(); if(version!==V4C_CODEC_VERSION) throw new Error('Unsupported v4 bundle version');\n  if(!reader.bytes(16).equals(v4cIdentityDigest(`${participantId}\\0${sessionId}\\0bundle`))) throw new Error('v4 bundle identity mismatch');\n  const environmentRef=reader.bytes(32).toString('hex'); const researchSchemaVersion=reader.string();\n  const streams={};\n  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){\n    const n=reader.uvar(); const blob=reader.bytes(n); streams[name]=v4cDecodeRecordSet(blob,{identity:`${participantId}\\0${sessionId}\\0${name}`}).records;\n  }\n  const readJson=()=>{const n=reader.uvar(); return JSON.parse(reader.bytes(n).toString('utf8'));};\n  const summary=readJson(), session=readJson(), expectedEventCounts=readJson();\n  if(!reader.done()) throw new Error('Unexpected trailing v4 bundle bytes');\n  return {version,environmentRef,researchSchemaVersion,streams,summary,session,expectedEventCounts};\n}\n\n\n\nconst { parentPort } = require('worker_threads');\nconst V4W_zlib = require('zlib');\nconst V4W_fs = require('fs');\n\nfunction v4wParseJsonl(text) {\n  const out = [];\n  for (const line of String(text || '').split(/\\r?\\n/)) {\n    if (line.trim()) out.push(JSON.parse(line));\n  }\n  return out;\n}\n\nfunction v4wReadJsonl(pathname) {\n  if (!pathname) return [];\n  try { return v4wParseJsonl(V4W_fs.readFileSync(pathname, 'utf8')); }\n  catch (error) { if (error && error.code === 'ENOENT') return []; throw error; }\n}\n\nfunction v4wRoundTenths(value) {\n  if (value == null || !Number.isFinite(Number(value))) return null;\n  return Math.round(Number(value) * 10);\n}\n\nfunction v4wDictIndex(map, list, value) {\n  if (value == null) return null;\n  const key = String(value);\n  if (!map.has(key)) { map.set(key, list.length); list.push(value); }\n  return map.get(key);\n}\n\nfunction v4wCompactRecords(records, kind = 'event') {\n  const eventDict = [], categoryDict = [], sourceDict = [], pathDict = [];\n  const eventMap = new Map(), categoryMap = new Map(), sourceMap = new Map(), pathMap = new Map();\n  const rows = [];\n  let previousQ = 0, previousSq = 0, previousT = 0;\n  for (const record of records) {\n    const q = Number(record.q) || 0, sq = Number(record.sq) || 0;\n    if (kind === 'episode' || record.t0 != null) {\n      const t0 = v4wRoundTenths(record.t0) ?? 0;\n      const t1 = v4wRoundTenths(record.t1) ?? t0;\n      const dur = v4wRoundTenths(record.dur) ?? Math.max(0, t1 - t0);\n      const known = new Set(['v','q','sq','t0','t1','dur','e','f','path','src','x']);\n      const extra = {};\n      for (const [key,value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;\n      const row = [\n        q - previousQ, sq - previousSq, t0 - previousT, t1 - t0, dur,\n        v4wDictIndex(eventMap,eventDict,record.e), record.f ?? null,\n        v4wDictIndex(pathMap,pathDict,record.path), record.src ?? null, record.x ?? null,\n        Object.keys(extra).length ? extra : null,\n      ];\n      while (row.length && row[row.length - 1] == null) row.pop();\n      rows.push(row); previousT = t0;\n    } else {\n      const t = v4wRoundTenths(record.t) ?? 0;\n      const known = new Set(['v','q','sq','t','e','c','s','f','l','path','src','x']);\n      const extra = {};\n      for (const [key,value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;\n      const row = [\n        q - previousQ, sq - previousSq, t - previousT,\n        v4wDictIndex(eventMap,eventDict,record.e),\n        v4wDictIndex(categoryMap,categoryDict,record.c),\n        v4wDictIndex(sourceMap,sourceDict,record.s),\n        record.f ?? null, record.l ?? null, v4wDictIndex(pathMap,pathDict,record.path),\n        record.src ?? null, record.x ?? null, Object.keys(extra).length ? extra : null,\n      ];\n      while (row.length && row[row.length - 1] == null) row.pop();\n      rows.push(row); previousT = t;\n    }\n    previousQ = q; previousSq = sq;\n  }\n  return {\n    f: 'pkm-t3-records', v: 1, k: kind === 'episode' ? 'p' : 'e', rv: records[0]?.v ?? 2,\n    d: { e: eventDict, c: categoryDict, s: sourceDict, p: pathDict }, r: rows,\n  };\n}\n\nfunction v4wEncodeBundle(message) {\n  const streams = {\n    research: v4wReadJsonl(message.paths?.research),\n    episodes: v4wReadJsonl(message.paths?.episodes),\n    checkpoints: v4wReadJsonl(message.paths?.checkpoints),\n    errors: v4wReadJsonl(message.paths?.errors),\n  };\n  const args = {\n    participantId: String(message.participantId || ''),\n    sessionId: String(message.sessionId || ''),\n    environmentRef: String(message.environmentRef || ''),\n    researchSchemaVersion: String(message.researchSchemaVersion || '2.0.0'),\n    streams,\n    summary: message.summary || {},\n    session: message.session || {},\n    expectedEventCounts: message.expectedEventCounts || null,\n  };\n  const binary = v4cEncodeBundle(args);\n  const binaryCompressed = V4W_zlib.gzipSync(binary, { level: 6 });\n  const jsonBundle = {\n    f: 'pkm-t4-bundle-json', v: 1,\n    participant_id: args.participantId,\n    session_id: args.sessionId,\n    research_schema_version: args.researchSchemaVersion,\n    environment_ref: args.environmentRef,\n    streams: {\n      research: v4wCompactRecords(streams.research, 'event'),\n      episodes: v4wCompactRecords(streams.episodes, 'episode'),\n      checkpoints: v4wCompactRecords(streams.checkpoints, 'event'),\n      errors: v4wCompactRecords(streams.errors, 'event'),\n    },\n    summary: args.summary,\n    session: args.session,\n    expected_event_counts: args.expectedEventCounts,\n  };\n  const jsonCompressed = V4W_zlib.gzipSync(Buffer.from(JSON.stringify(jsonBundle), 'utf8'), { level: 6 });\n  if (binaryCompressed.length < jsonCompressed.length) {\n    return { compressed: binaryCompressed, codec: 'pkm-v4-bundle-bin1', streamCounts: Object.fromEntries(Object.entries(streams).map(([k,v]) => [k,v.length])) };\n  }\n  return { compressed: jsonCompressed, codec: 'pkm-v4-bundle-json1', streamCounts: Object.fromEntries(Object.entries(streams).map(([k,v]) => [k,v.length])) };\n}\n\nparentPort.on('message', (message) => {\n  try {\n    if (!message || !message.type) throw new Error('Unsupported worker request');\n    if (message.type === 'encode-forensic') {\n      const rawText = String(message.rawText || '');\n      const records = v4wParseJsonl(rawText);\n      const binary = v4cEncodeRecordSet(records, 'event', {\n        identity: String(message.identity || ''),\n        rawBytes: Buffer.byteLength(rawText, 'utf8'),\n      });\n      const compressed = V4W_zlib.gzipSync(binary, { level: 6 });\n      parentPort.postMessage({\n        id: message.id, ok: true, operation: 'encode-forensic', compressed,\n        rawBytes: Buffer.byteLength(rawText, 'utf8'), eventCount: records.length,\n        firstQ: records[0]?.q ?? null, lastQ: records[records.length - 1]?.q ?? null,\n      });\n      return;\n    }\n    if (message.type === 'encode-bundle') {\n      const result = v4wEncodeBundle(message);\n      parentPort.postMessage({ id: message.id, ok: true, operation: 'encode-bundle', ...result });\n      return;\n    }\n    throw new Error('Unsupported worker request');\n  } catch (error) {\n    parentPort.postMessage({ id: message?.id, ok: false, error: { name: error?.name || 'Error', message: String(error?.message || error), stack: error?.stack || null } });\n  }\n});\n";
const { FileSystemAdapter: V4FileSystemAdapter, Notice: V4Notice } = require('obsidian');

const V4_TRANSPORT_VERSION = 4;
const V4_STATE_SCHEMA = '4.0.0';
// Chunk-pack magic is defined by the v4 codec file.
const V4_PACK_MAGIC = V4C_PACK_MAGIC;
const V4_CHUNK_TARGET_BYTES = 256 * 1024;
const V4_CHUNK_TIMER_MS = 10 * 1000;
const V4_CHUNK_MAX_AGE_MS = 60 * 1000;
const V4_MAX_BATCH_CHUNKS = 4;
const V4_MAX_BATCH_COMPRESSED_BYTES = 1024 * 1024;
const V4_RETRY_BASE_MS = 3000;
const V4_RETRY_MAX_MS = 5 * 60 * 1000;
const V4_WORKER_TICK_MS = 10 * 1000;
const V4_FIRST_RETRY_MS = 1500;
// Transport v4.1 is wire-compatible with stored v4 chunks. Only request scheduling
// and optional multipart bundle upload are new; never recompress a queued chunk.
const V4_MIN_PACK_BYTES = 64 * 1024;
const V4_BUNDLE_PART_BYTES = 128 * 1024;
const V4_MAX_RESPONSE_BYTES = 2 * 1024 * 1024;

function v4ProtocolError(message, status = 0) {
  const error = new Error(message);
  error.httpStatus = status;
  error.protocol = true;
  return error;
}
function v4RetryAfterMs(header) {
  if (!header) return null;
  const seconds = Number(header);
  const ms = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - Date.now();
  return Number.isFinite(ms) && ms >= 0 ? Math.min(ms, 24 * 3600 * 1000) : null;
}
function v4NetworkProfile(telemetry) {
  return telemetry.v4Network ||= { targetBytes: V4_MAX_BATCH_COMPRESSED_BYTES, successes: 0, failures: 0, throughputBps: null, lastLatencyMs: null };
}
function v4ObserveTransfer(telemetry, bytes, ms) {
  const profile = v4NetworkProfile(telemetry);
  const rate = 1000 * bytes / Math.max(ms, 1);
  profile.throughputBps = profile.throughputBps == null ? rate : profile.throughputBps * 0.75 + rate * 0.25;
  profile.lastLatencyMs = ms;
  profile.successes++;
  profile.failures = 0;
  // Additive increase, multiplicative decrease: slow links are not flooded.
  if (profile.throughputBps < 16 * 1024 || ms > 30000) {
    profile.targetBytes = Math.max(V4_MIN_PACK_BYTES, Math.floor(profile.targetBytes / 2));
  } else if (profile.successes % 3 === 0 && ms < 20000) {
    profile.targetBytes = Math.min(V4_MAX_BATCH_COMPRESSED_BYTES, profile.targetBytes + 64 * 1024);
  }
}
function v4ObserveFailure(telemetry) {
  const profile = v4NetworkProfile(telemetry);
  profile.failures++;
  profile.successes = 0;
  profile.targetBytes = Math.max(V4_MIN_PACK_BYTES, Math.floor(profile.targetBytes / 2));
}
function v4ClassifyError(error) {
  const status = Number(error?.httpStatus || 0);
  if (status === 409 && ['missing_metadata','missing_chunks','missing_chunk_file'].includes(error?.response?.json?.detail?.code)) return 'transient';
  if (error?.protocol || [400, 403, 409, 413, 422].includes(status)) return 'blocked';
  if (status === 401) return 'auth_blocked';
  return 'transient';
}

IntegratedTelemetry.DEFAULT_SETTINGS.uploadChunkIntervalSeconds = 60;
IntegratedTelemetry.DEFAULT_SETTINGS.uploadChunkTargetBytes = V4_CHUNK_TARGET_BYTES;
IntegratedTelemetry.DEFAULT_SETTINGS.transportVersion = V4_TRANSPORT_VERSION;

const V4Telemetry = IntegratedTelemetry.TelemetrySubsystem;
const V4LegacyFlush = V4Telemetry.prototype.flush;
const V4LegacyMigrateSettings = V4Telemetry.prototype.migrateSettings;

V4Telemetry.prototype.migrateSettings = function () {
  V4LegacyMigrateSettings.call(this);
  // Transport tuning is application-managed. Upgrade older 15 s / 128 KiB values
  // automatically so existing installations actually receive the v4 batching model.
  this.settings.transportVersion = V4_TRANSPORT_VERSION;
  this.settings.uploadChunkIntervalSeconds = 60;
  this.settings.uploadChunkTargetBytes = V4_CHUNK_TARGET_BYTES;
  this.settings.uploadMetadataIds = Array.isArray(this.settings.uploadMetadataIds) ? this.settings.uploadMetadataIds.slice(-16) : [];
};

function v4Json(value) {
  return JSON.stringify(value);
}

function v4Error(error) {
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack ?? null };
  }
  return { name: typeof error, message: String(error), stack: null };
}

function v4Sha256Buffer(buffer) {
  return V4_crypto.createHash('sha256').update(buffer).digest('hex');
}
async function v4Sha256File(filename) {
  const digest = V4_crypto.createHash('sha256');
  for await (const chunk of V4_fs.createReadStream(filename, {highWaterMark:64*1024})) digest.update(chunk);
  return digest.digest('hex');
}

function v4Gzip(buffer) {
  return new Promise((resolve, reject) => {
    V4_zlib.gzip(buffer, { level: 6 }, (error, output) => error ? reject(error) : resolve(output));
  });
}

function v4Gunzip(buffer) {
  return new Promise((resolve, reject) => {
    V4_zlib.gunzip(buffer, (error, output) => error ? reject(error) : resolve(output));
  });
}

function v4RoundTenths(value) {
  if (value == null || !Number.isFinite(Number(value))) return null;
  return Math.round(Number(value) * 10);
}

function v4RestoreTenths(value) {
  return value == null ? null : Number(value) / 10;
}

function v4DictIndex(map, list, value) {
  if (value == null) return null;
  const key = String(value);
  if (!map.has(key)) {
    map.set(key, list.length);
    list.push(value);
  }
  return map.get(key);
}

function v4CompactRecords(records, kind = 'event') {
  const eventDict = [];
  const categoryDict = [];
  const sourceDict = [];
  const pathDict = [];
  const eventMap = new Map();
  const categoryMap = new Map();
  const sourceMap = new Map();
  const pathMap = new Map();
  const rows = [];
  let previousQ = 0;
  let previousSq = 0;
  let previousT = 0;

  for (const record of records) {
    const q = Number(record.q) || 0;
    const sq = Number(record.sq) || 0;
    if (kind === 'episode' || record.t0 != null) {
      const t0 = v4RoundTenths(record.t0) ?? 0;
      const t1 = v4RoundTenths(record.t1) ?? t0;
      const dur = v4RoundTenths(record.dur) ?? Math.max(0, t1 - t0);
      const known = new Set(['v', 'q', 'sq', 't0', 't1', 'dur', 'e', 'f', 'path', 'src', 'x']);
      const extra = {};
      for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
      const row = [
        q - previousQ,
        sq - previousSq,
        t0 - previousT,
        t1 - t0,
        dur,
        v4DictIndex(eventMap, eventDict, record.e),
        record.f ?? null,
        v4DictIndex(pathMap, pathDict, record.path),
        record.src ?? null,
        record.x ?? null,
        Object.keys(extra).length ? extra : null,
      ];
      while (row.length && row[row.length - 1] == null) row.pop();
      rows.push(row);
      previousT = t0;
    } else {
      const t = v4RoundTenths(record.t) ?? 0;
      const known = new Set(['v', 'q', 'sq', 't', 'e', 'c', 's', 'f', 'l', 'path', 'src', 'x']);
      const extra = {};
      for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
      const row = [
        q - previousQ,
        sq - previousSq,
        t - previousT,
        v4DictIndex(eventMap, eventDict, record.e),
        v4DictIndex(categoryMap, categoryDict, record.c),
        v4DictIndex(sourceMap, sourceDict, record.s),
        record.f ?? null,
        record.l ?? null,
        v4DictIndex(pathMap, pathDict, record.path),
        record.src ?? null,
        record.x ?? null,
        Object.keys(extra).length ? extra : null,
      ];
      while (row.length && row[row.length - 1] == null) row.pop();
      rows.push(row);
      previousT = t;
    }
    previousQ = q;
    previousSq = sq;
  }

  return {
    f: 'pkm-t3-records',
    v: 1,
    k: kind === 'episode' ? 'p' : 'e',
    rv: records[0]?.v ?? 2,
    d: { e: eventDict, c: categoryDict, s: sourceDict, p: pathDict },
    r: rows,
  };
}

function v4ParseJsonl(text) {
  const records = [];
  for (const line of String(text ?? '').split(/\r?\n/)) {
    if (!line.trim()) continue;
    records.push(JSON.parse(line));
  }
  return records;
}

function v4CountByEvent(records) {
  const counts = {};
  for (const record of records) {
    const key = String(record?.e ?? 'unknown');
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

function v4SplitJsonlByBytes(text, targetBytes) {
  const output = [];
  let lines = [];
  let bytes = 0;
  for (const rawLine of String(text ?? '').split(/(?<=\n)/)) {
    if (!rawLine) continue;
    const lineBytes = Buffer.byteLength(rawLine, 'utf8');
    if (lines.length && bytes + lineBytes > targetBytes) {
      output.push(lines.join(''));
      lines = [];
      bytes = 0;
    }
    lines.push(rawLine);
    bytes += lineBytes;
  }
  if (lines.length) output.push(lines.join(''));
  return output.filter((item) => item.trim().length > 0);
}

function v4BackoffMs(failures) {
  const exponent = Math.max(0, Math.min(8, Number(failures) || 0));
  const base = Math.min(V4_RETRY_MAX_MS, V4_RETRY_BASE_MS * (2 ** exponent));
  const jitter = 0.8 + Math.random() * 0.4;
  return Math.round(base * jitter);
}

V4Telemetry.prototype.v4Adapter = function () {
  const adapter = this.app.vault.adapter;
  if (!(adapter instanceof V4FileSystemAdapter)) {
    throw new Error('Telemetry transport v4 requires Obsidian Desktop with FileSystemAdapter.');
  }
  return adapter;
};

V4Telemetry.prototype.v4FullPath = function (relativePath) {
  return V4_path.join(this.v4Adapter().getBasePath(), relativePath);
};

V4Telemetry.prototype.v4TransportRoot = function () {
  return `${this.logRoot}/.transport-v4`;
};

V4Telemetry.prototype.v4SessionDir = function (sessionId) {
  return `${this.v4TransportRoot()}/${sessionId}`;
};

V4Telemetry.prototype.v4StatePath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/state.json`;
};

V4Telemetry.prototype.v4PendingPath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/forensic.pending.jsonl`;
};

V4Telemetry.prototype.v4RawDir = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/raw`;
};

V4Telemetry.prototype.v4ChunkDir = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/chunks`;
};

V4Telemetry.prototype.v4BundlePath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/final-bundle.pkm4.gz`;
};

V4Telemetry.prototype.v4LocalForensicArchivePath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/forensic-archive.pkm4pack`;
};

V4Telemetry.prototype.v4LocalStorageManifestPath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/local-storage.json`;
};

V4Telemetry.prototype.v4MetadataDir = function () {
  return `${this.v4TransportRoot()}/_metadata`;
};

V4Telemetry.prototype.v4EnsureDir = async function (relativePath) {
  await V4_fs.promises.mkdir(this.v4FullPath(relativePath), { recursive: true });
};

V4Telemetry.prototype.v4AtomicWriteJson = async function (relativePath, value) {
  const full = this.v4FullPath(relativePath);
  await V4_fs.promises.mkdir(V4_path.dirname(full), { recursive: true });
  const temp = `${full}.${process.pid}.${Date.now()}.tmp`;
  await V4_fs.promises.writeFile(temp, JSON.stringify(value), 'utf8');
  await V4_fs.promises.rename(temp, full);
};

V4Telemetry.prototype.v4DefaultState = function (sessionId, participantId = this.settings.participantId) {
  return {
    schema_version: V4_STATE_SCHEMA,
    transport_version: V4_TRANSPORT_VERSION,
    participant_id: participantId,
    session_id: sessionId,
    status: 'open',
    session_closed: false,
    next_chunk_id: 1,
    chunks: [],
    bundle: null,
    metadata: null,
    attempt_count: 0,
    failure_count: 0,
    next_retry_at_ms: 0,
    blocked_reason: null,
    last_attempt_utc: null,
    uploaded_at_utc: null,
    last_error: null,
  };
};

V4Telemetry.prototype.v4ReadState = async function (sessionId, participantId = this.settings.participantId) {
  const full = this.v4FullPath(this.v4StatePath(sessionId));
  const defaults=this.v4DefaultState(sessionId,participantId);
  const state=await TelemetryStateStore.read(full,defaults,this.app.appId);
  if(state!==null)return state;
  try {return JSON.parse(await V4_fs.promises.readFile(full,'utf8'));}
  catch(error){if(error?.code!=='ENOENT')throw error;return defaults;}
};

V4Telemetry.prototype.v4WriteState = async function (state) {
  state.updated_at_utc = new Date().toISOString();
  const full=this.v4FullPath(this.v4StatePath(state.session_id));
  if(await TelemetryStateStore.write(full,state,this.app.appId))return;
  await this.v4AtomicWriteJson(this.v4StatePath(state.session_id), state);
};

V4Telemetry.prototype.v4WithSpoolLock = function (task) {
  this.v4SpoolChain ||= Promise.resolve();
  const run = this.v4SpoolChain.catch(() => {}).then(task);
  this.v4SpoolChain = run.catch(() => {});
  return run;
};

V4Telemetry.prototype.v4InitializeSession = async function (sessionId, participantId) {
  await this.v4EnsureDir(this.v4SessionDir(sessionId));
  await this.v4EnsureDir(this.v4RawDir(sessionId));
  await this.v4EnsureDir(this.v4ChunkDir(sessionId));
  const state = await this.v4ReadState(sessionId, participantId);
  if (!state.created_at_utc) state.created_at_utc = new Date().toISOString();
  state.participant_id ||= participantId;
  state.session_id = sessionId;
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.createLiveUploadState = function (sessionId, participantId) {
  // Only tiny identifiers live in RAM. The actual queue is always disk-backed.
  return { sessionId, participantId };
};

V4Telemetry.prototype.v4StageForensicContent = async function (content) {
  if (!content || !this.sessionId || !this.settings.uploadEnabled || !this.host.hasTelemetryConsent?.()) return;
  const sessionId = this.sessionId;
  const participantId = this.settings.participantId;
  const bytes = Buffer.byteLength(content, 'utf8');
  await this.v4WithSpoolLock(async () => {
    await this.v4InitializeSession(sessionId, participantId);
    const pendingFull = this.v4FullPath(this.v4PendingPath(sessionId));
    await V4_fs.promises.appendFile(pendingFull, content, 'utf8');
    if (!(this.v4PendingBytes > 0)) this.v4PendingSinceMs = Date.now();
    this.v4PendingBytes = (this.v4PendingBytes ?? 0) + bytes;
  });
  if ((this.v4PendingBytes ?? 0) >= Math.max(64 * 1024, Number(this.settings.uploadChunkTargetBytes) || V4_CHUNK_TARGET_BYTES)) {
    void this.v4SealPending(sessionId, participantId, 'size');
  }
};

V4Telemetry.prototype.stageLiveForensicUpload = function (content) {
  // Compatibility shim. v4 flush awaits v4StageForensicContent directly.
  void this.v4StageForensicContent(content).catch((error) => {
    console.error('[Telemetry v4] Failed to stage forensic content.', error);
  });
};


V4Telemetry.prototype.v4RejectCodecWorkerPending = function (error) {
  const pending = this.v4CodecWorkerPending;
  this.v4CodecWorkerPending = new Map();
  if (!pending) return;
  for (const item of pending.values()) item.reject(error);
};

V4Telemetry.prototype.v4EnsureCodecWorker = async function () {
  if (this.v4CodecWorker) return this.v4CodecWorker;
  const pluginDir = this.v4FullPath(`${this.app.vault.configDir}/plugins/${this.manifest.id}`);
  const workerPath = V4_path.join(pluginDir, 'telemetry-v4-worker.js');
  let worker;
  try {
    await V4_fs.promises.access(workerPath);
    worker = new V4Worker(workerPath);
    this.v4CodecWorkerMode = 'file';
  } catch (fileError) {
    if (!V4_INLINE_WORKER_SOURCE) throw fileError;
    worker = new V4Worker(V4_INLINE_WORKER_SOURCE, { eval: true });
    this.v4CodecWorkerMode = 'inline';
  }
  this.v4CodecWorkerPending ||= new Map();
  worker.on('message', (message) => {
    const item = this.v4CodecWorkerPending?.get(message?.id);
    if (!item) return;
    this.v4CodecWorkerPending.delete(message.id);
    if (!message?.ok) {
      const error = new Error(message?.error?.message || 'Telemetry v4 worker failed.');
      if (message?.error?.stack) error.stack = message.error.stack;
      item.reject(error);
      return;
    }
    item.resolve({
      ...message,
      compressed: message.compressed != null ? Buffer.from(message.compressed) : null,
      rawBytes: Number(message.rawBytes) || 0,
      eventCount: Number(message.eventCount) || 0,
      firstQ: message.firstQ ?? null,
      lastQ: message.lastQ ?? null,
      offThread: true,
    });
  });
  const reset = (error) => {
    if (this.v4CodecWorker === worker) this.v4CodecWorker = null;
    this.v4RejectCodecWorkerPending(error instanceof Error ? error : new Error(String(error)));
  };
  worker.on('error', reset);
  worker.on('exit', (code) => {
    if (code !== 0) reset(new Error(`Telemetry v4 worker exited with code ${code}.`));
    else if (this.v4CodecWorker === worker) this.v4CodecWorker = null;
  });
  this.v4CodecWorker = worker;
  return worker;
};

V4Telemetry.prototype.v4EncodeForensicPiece = async function (rawText, identity) {
  const rawBytes = Buffer.byteLength(rawText, 'utf8');
  try {
    const worker = await this.v4EnsureCodecWorker();
    const id = (this.v4CodecWorkerSeq = (Number(this.v4CodecWorkerSeq) || 0) + 1);
    return await new Promise((resolve, reject) => {
      this.v4CodecWorkerPending.set(id, { resolve, reject });
      worker.postMessage({ type: 'encode-forensic', id, rawText, identity });
    });
  } catch (workerError) {
    // Worker failures must never lose data. The durable raw sealing file remains
    // until this function succeeds. Synchronous fallback is only a compatibility
    // path for unusual desktop runtimes where worker_threads is unavailable.
    const records = v4ParseJsonl(rawText);
    const binary = v4cEncodeRecordSet(records, 'event', { identity, rawBytes });
    const compressed = await v4Gzip(binary);
    return {
      compressed,
      rawBytes,
      eventCount: records.length,
      firstQ: records[0]?.q ?? null,
      lastQ: records[records.length - 1]?.q ?? null,
      offThread: false,
      workerError: v4Error(workerError),
    };
  }
};

V4Telemetry.prototype.v4EncodeBundleInWorker = async function ({ participantId, sessionId, environmentRef, researchSchemaVersion, paths, summary, session, expectedEventCounts }) {
  const worker = await this.v4EnsureCodecWorker();
  const id = (this.v4CodecWorkerSeq = (Number(this.v4CodecWorkerSeq) || 0) + 1);
  return await new Promise((resolve, reject) => {
    this.v4CodecWorkerPending.set(id, { resolve, reject });
    worker.postMessage({
      type: 'encode-bundle', id, participantId, sessionId, environmentRef,
      researchSchemaVersion, paths, summary, session, expectedEventCounts,
    });
  });
};

V4Telemetry.prototype.v4EncodeAndStoreRaw = async function (sessionId, participantId, rawText, requestedChunkId = null) {
  if (!rawText?.trim()) return [];
  const targetBytes = Math.max(64 * 1024, Number(this.settings.uploadChunkTargetBytes) || V4_CHUNK_TARGET_BYTES);
  const pieces = v4SplitJsonlByBytes(rawText, targetBytes);
  const created = [];

  for (const piece of pieces) {
    const state = await this.v4ReadState(sessionId, participantId);
    let numericId;
    if (requestedChunkId != null && pieces.length === 1) numericId = Number(requestedChunkId);
    else numericId = Number(state.next_chunk_id) || 1;
    const chunkId = String(numericId).padStart(8, '0');
    state.next_chunk_id = Math.max(Number(state.next_chunk_id) || 1, numericId + 1);

    // v4: binary record set before gzip. Heavy dictionary construction and
    // gzip run in telemetry-v4-worker.js, off the Obsidian UI thread.
    const encoded = await this.v4EncodeForensicPiece(piece, `${participantId}\0${sessionId}\0${chunkId}`);
    const compressed = encoded.compressed;
    const sha256 = v4Sha256Buffer(compressed);
    const relative = `${this.v4ChunkDir(sessionId)}/${chunkId}.pkt4.gz`;
    const full = this.v4FullPath(relative);
    await V4_fs.promises.mkdir(V4_path.dirname(full), { recursive: true });
    const temp = `${full}.${Date.now()}.tmp`;
    await V4_fs.promises.writeFile(temp, compressed);
    await V4_fs.promises.rename(temp, full);

    const existing = (state.chunks ?? []).find((item) => item.id === chunkId);
    const metadata = {
      id: chunkId,
      file: V4_path.basename(relative),
      sha256,
      bytes: compressed.length,
      raw_bytes: encoded.rawBytes,
      event_count: encoded.eventCount,
      first_q: encoded.firstQ,
      last_q: encoded.lastQ,
      acked: existing?.acked === true,
      codec: 'pkm-v4-bin1',
    };
    state.chunks = (state.chunks ?? []).filter((item) => item.id !== chunkId);
    state.chunks.push(metadata);
    state.chunks.sort((a, b) => Number(a.id) - Number(b.id));
    await this.v4WriteState(state);
    created.push(metadata);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return created;
};

V4Telemetry.prototype.v4SealPending = function (sessionId, participantId, _reason = 'interval') {
  this.v4SealPromise ||= Promise.resolve();
  const task = this.v4SealPromise.catch(() => {}).then(async () => {
    let rawFull = null;
    let rawText = '';
    await this.v4WithSpoolLock(async () => {
      await this.v4InitializeSession(sessionId, participantId);
      const pendingFull = this.v4FullPath(this.v4PendingPath(sessionId));
      try {
        const stat = await V4_fs.promises.stat(pendingFull);
        if (!stat.size) return;
      } catch (error) {
        if (error?.code === 'ENOENT') return;
        throw error;
      }
      const rawName = `sealing-${Date.now()}-${V4_crypto.randomBytes(3).toString('hex')}.jsonl`;
      rawFull = this.v4FullPath(`${this.v4RawDir(sessionId)}/${rawName}`);
      await V4_fs.promises.rename(pendingFull, rawFull);
      this.v4PendingBytes = 0;
      this.v4PendingSinceMs = null;
    });
    if (!rawFull) return [];
    try {
      rawText = await V4_fs.promises.readFile(rawFull, 'utf8');
      const created = await this.v4EncodeAndStoreRaw(sessionId, participantId, rawText);
      await V4_fs.promises.unlink(rawFull).catch(() => {});
      if (created.length) this.v4KickTransportWorker();
      return created;
    } catch (error) {
      // Keep the raw sealing file. Startup recovery will retry compression.
      console.error('[Telemetry v4] Failed to seal forensic spool; durable raw file retained.', error);
      throw error;
    }
  });
  this.v4SealPromise = task;
  return task;
};

V4Telemetry.prototype.queueLiveForensicChunk = function (state, reason = 'interval') {
  if (!state?.sessionId) return Promise.resolve();
  return this.v4SealPending(state.sessionId, state.participantId, reason);
};

V4Telemetry.prototype.v4RecoverRawFiles = async function (sessionId, participantId) {
  await this.v4InitializeSession(sessionId, participantId);
  const rawDir = this.v4FullPath(this.v4RawDir(sessionId));
  let names = [];
  try { names = await V4_fs.promises.readdir(rawDir); } catch (_error) { names = []; }
  for (const name of names.filter((item) => item.endsWith('.jsonl')).sort()) {
    const full = V4_path.join(rawDir, name);
    const rawText = await V4_fs.promises.readFile(full, 'utf8');
    await this.v4EncodeAndStoreRaw(sessionId, participantId, rawText);
    await V4_fs.promises.unlink(full).catch(() => {});
  }
};

V4Telemetry.prototype.v4RecoverChunkMetadata = async function (sessionId, participantId) {
  const state = await this.v4ReadState(sessionId, participantId);
  const known = new Map((state.chunks ?? []).map((item) => [item.id, item]));
  const dir = this.v4FullPath(this.v4ChunkDir(sessionId));
  let names = [];
  try { names = await V4_fs.promises.readdir(dir); } catch (_error) { names = []; }
  let changed = false;
  for (const name of names.filter((item) => /^\d{8}\.pkt4\.gz$/.test(item)).sort()) {
    const id = name.slice(0, 8);
    if (known.has(id)) continue;
    const compressed = await V4_fs.promises.readFile(V4_path.join(dir, name));
    const binary = await v4Gunzip(compressed);
    let inspected;
    try {
      inspected = v4cInspectRecordSet(binary, { identity: `${participantId}\0${sessionId}\0${id}` });
    } catch (_error) { continue; }
    const meta = {
      id,
      file: name,
      sha256: v4Sha256Buffer(compressed),
      bytes: compressed.length,
      raw_bytes: inspected.rawBytes,
      event_count: inspected.eventCount,
      first_q: inspected.firstQ,
      last_q: inspected.lastQ,
      acked: false,
      codec: 'pkm-v4-bin1',
    };
    state.chunks.push(meta);
    state.next_chunk_id = Math.max(Number(state.next_chunk_id) || 1, Number(id) + 1);
    changed = true;
  }
  if (changed) {
    state.chunks.sort((a, b) => Number(a.id) - Number(b.id));
    await this.v4WriteState(state);
  }
  return state;
};

V4Telemetry.prototype.v4MaxStagedQ = async function (sessionId, participantId) {
  let state = await this.v4RecoverChunkMetadata(sessionId, participantId);
  let maxQ = 0;
  for (const chunk of state.chunks ?? []) maxQ = Math.max(maxQ, Number(chunk.last_q) || 0);
  const pendingFull = this.v4FullPath(this.v4PendingPath(sessionId));
  try {
    const text = await V4_fs.promises.readFile(pendingFull, 'utf8');
    for (const line of text.trim().split(/\r?\n/)) {
      if (!line) continue;
      const record = JSON.parse(line);
      maxQ = Math.max(maxQ, Number(record.q) || 0);
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  return maxQ;
};

V4Telemetry.prototype.v4RecoverFromCanonicalForensic = async function (sessionId, participantId) {
  const maxStagedQ = await this.v4MaxStagedQ(sessionId, participantId);
  const adapter = this.v4Adapter();
  const plainRelative = this.streamPath('forensic', sessionId);
  const gzipRelative = `${plainRelative}.gz`;
  let full = null;
  let source = null;
  if (await adapter.exists(plainRelative)) {
    full = this.v4FullPath(plainRelative);
    source = V4_fs.createReadStream(full, { encoding: 'utf8' });
  } else if (await adapter.exists(gzipRelative)) {
    full = this.v4FullPath(gzipRelative);
    source = V4_fs.createReadStream(full).pipe(V4_zlib.createGunzip()).setEncoding('utf8');
  } else {
    return 0;
  }
  const rl = V4_readline.createInterface({ input: source, crlfDelay: Infinity });
  let recovered = '';
  let recoveredBytes = 0;
  let recoveredRecords = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    let record;
    try { record = JSON.parse(line); } catch (_error) { continue; }
    if ((Number(record.q) || 0) <= maxStagedQ) continue;
    const out = `${line}\n`;
    recovered += out;
    recoveredBytes += Buffer.byteLength(out, 'utf8');
    recoveredRecords += 1;
    if (recoveredBytes >= V4_CHUNK_TARGET_BYTES) {
      await this.v4WithSpoolLock(async () => {
        await V4_fs.promises.appendFile(this.v4FullPath(this.v4PendingPath(sessionId)), recovered, 'utf8');
      });
      recovered = '';
      recoveredBytes = 0;
    }
  }
  if (recovered) {
    await this.v4WithSpoolLock(async () => {
      await V4_fs.promises.appendFile(this.v4FullPath(this.v4PendingPath(sessionId)), recovered, 'utf8');
    });
  }
  return recoveredRecords;
};

V4Telemetry.prototype.v4RecoverSession = async function (sessionId, participantId) {
  await this.v4InitializeSession(sessionId, participantId);
  // Never race startup/retry recovery with a compression already in flight.
  if (this.v4SealPromise) await this.v4SealPromise.catch(() => {});
  await this.v4RecoverRawFiles(sessionId, participantId);
  const state = await this.v4ReadState(sessionId, participantId);
  // Canonical-gap recovery is only needed for a closed/crashed session. Doing it
  // against the currently active session could race a fresh flush and duplicate q's.
  const isCurrentOpenSession = this.isLogging && this.sessionId === sessionId && !state.session_closed;
  if (!isCurrentOpenSession) {
    await this.v4RecoverFromCanonicalForensic(sessionId, participantId);
    await this.v4SealPending(sessionId, participantId, 'recovery');
  }
  return await this.v4ReadState(sessionId, participantId);
};

V4Telemetry.prototype.v4ReadJsonIfExists = async function (relativePath) {
  const adapter = this.v4Adapter();
  if (!(await adapter.exists(relativePath))) return null;
  return JSON.parse(await V4_fs.promises.readFile(this.v4FullPath(relativePath), 'utf8'));
};

V4Telemetry.prototype.v4ReadJsonlIfExists = async function (relativePath) {
  const adapter = this.v4Adapter();
  if (!(await adapter.exists(relativePath))) return [];
  return v4ParseJsonl(await V4_fs.promises.readFile(this.v4FullPath(relativePath), 'utf8'));
};

V4Telemetry.prototype.v4RecoverInterruptedSession = async function (sessionId, state) {
  if (state.session_closed) return state;
  if (this.isLogging && this.sessionId === sessionId) return state;

  const session = await this.v4ReadJsonIfExists(this.sessionPath(sessionId));
  if (!session) return state;
  if (session.status === 'completed' || session.status === 'interrupted') {
    state.session_closed = true;
    state.status = state.status === 'uploaded' ? 'uploaded' : 'pending';
    state.next_retry_at_ms = 0;
    await this.v4WriteState(state);
    return state;
  }

  const streamNames = ['forensic', 'research', 'episodes', 'checkpoints', 'errors'];
  const recordsByStream = {};
  let maxT = 0;
  for (const stream of streamNames) {
    const relative = this.streamPath(stream, sessionId);
    let records = [];
    try {
      records = await this.v4ReadJsonlIfExists(relative);
    } catch (_error) {
      records = [];
    }
    recordsByStream[stream] = records;
    for (const record of records) {
      if (record.t != null) maxT = Math.max(maxT, Number(record.t) || 0);
      if (record.t1 != null) maxT = Math.max(maxT, Number(record.t1) || 0);
    }
  }

  const eventCounts = {};
  for (const stream of streamNames) eventCounts[stream] = v4CountByEvent(recordsByStream[stream]);
  const startedMs = Date.parse(session.started_at_utc || '') || Date.now();
  const endedUtc = new Date(startedMs + maxT).toISOString();
  const reason = 'unclean_shutdown_recovery';
  const recoveredSession = {
    ...session,
    status: 'interrupted',
    ended_at_utc: endedUtc,
    duration_ms: maxT,
    reason,
    event_counts: eventCounts,
    recovered_after_unclean_shutdown: true,
  };
  await this.v4AtomicWriteJson(this.sessionPath(sessionId), recoveredSession);

  const existingSummary = await this.v4ReadJsonIfExists(this.summaryPath(sessionId));
  if (!existingSummary) {
    const summary = {
      schema_version: session.schema_version ?? '2.0.0',
      participant_id: state.participant_id,
      session_id: sessionId,
      start_utc: session.started_at_utc ?? null,
      end_utc: endedUtc,
      duration_ms: maxT,
      reason,
      event_counts: eventCounts,
      metrics: {
        recovered_after_unclean_shutdown: true,
        active_ms: null,
        idle_ms: null,
        window_blur_ms: null,
        inserted_chars: null,
        deleted_chars: null,
        edit_operations: null,
        notes_opened: null,
        unique_notes_opened: null,
        links_added: null,
        links_removed: null,
        files_created: null,
        files_deleted: null,
        files_renamed_or_moved: null,
        active_ratio: null,
      },
      graph_start: null,
      graph_end: null,
      graph_change: null,
      file_dictionary: session.file_dictionary ?? {},
    };
    await this.v4AtomicWriteJson(this.summaryPath(sessionId), summary);
  }

  await this.writeUploadStatus(sessionId, {
    participant_id: state.participant_id,
    server_url: this.settings.uploadServerUrl,
    status: 'pending',
    last_attempt_utc: null,
    last_error: null,
  }).catch(() => {});
  state.session_closed = true;
  state.status = 'pending';
  state.next_retry_at_ms = 0;
  state.recovered_after_unclean_shutdown = true;
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.v4PrepareMetadata = async function (environment) {
  const raw = Buffer.from(JSON.stringify(environment ?? {}), 'utf8');
  const id = v4Sha256Buffer(raw);
  const relative = `${this.v4MetadataDir()}/${id}.json.gz`;
  const full = this.v4FullPath(relative);
  try {
    await V4_fs.promises.access(full);
  } catch (_error) {
    await V4_fs.promises.mkdir(V4_path.dirname(full), { recursive: true });
    const compressed = await v4Gzip(raw);
    const temp = `${full}.${Date.now()}.tmp`;
    await V4_fs.promises.writeFile(temp, compressed);
    await V4_fs.promises.rename(temp, full);
  }
  const stat = await V4_fs.promises.stat(full);
  const compressed = await V4_fs.promises.readFile(full);
  return { id, relative, bytes: stat.size, sha256: v4Sha256Buffer(compressed) };
};

V4Telemetry.prototype.v4BuildFinalBundle = async function (sessionId, participantId) {
  const bundleRelative = this.v4BundlePath(sessionId);
  const bundleFull = this.v4FullPath(bundleRelative);
  const existingState = await this.v4ReadState(sessionId, participantId);
  if (existingState.bundle?.sha256) {
    try {
      const bytes = await V4_fs.promises.readFile(bundleFull);
      if (v4Sha256Buffer(bytes) === existingState.bundle.sha256) return existingState;
    } catch (_error) { /* rebuild */ }
  }

  const summary = await this.v4ReadJsonIfExists(this.summaryPath(sessionId));
  const session = await this.v4ReadJsonIfExists(this.sessionPath(sessionId));
  if (!summary || !session) throw new Error(`Session ${sessionId} is not finalized locally yet.`);

  const environment = session.environment ?? {};
  const metadata = await this.v4PrepareMetadata(environment);
  const sessionTransport = { ...session };
  delete sessionTransport.environment;
  sessionTransport.environment_ref = metadata.id;
  const expectedEventCounts = session.event_counts ?? summary.event_counts ?? null;

  const adapter = this.v4Adapter();
  const toFullIfExists = async (relative) => (await adapter.exists(relative)) ? this.v4FullPath(relative) : null;
  const paths = {
    research: await toFullIfExists(this.streamPath('research', sessionId)),
    episodes: await toFullIfExists(this.streamPath('episodes', sessionId)),
    checkpoints: await toFullIfExists(this.streamPath('checkpoints', sessionId)),
    errors: await toFullIfExists(this.streamPath('errors', sessionId)),
  };

  // All semantic JSONL parsing, dictionary construction, binary serialization and
  // gzip happen in the codec worker. The UI thread only performs small state/file IO.
  let encoded;
  try {
    encoded = await this.v4EncodeBundleInWorker({
      participantId, sessionId, environmentRef: metadata.id,
      researchSchemaVersion: session.schema_version ?? '2.0.0',
      paths, summary, session: sessionTransport, expectedEventCounts,
    });
  } catch (workerError) {
    // Rare compatibility fallback. The durable canonical files remain untouched.
    const research = await this.v4ReadJsonlIfExists(this.streamPath('research', sessionId));
    const episodes = await this.v4ReadJsonlIfExists(this.streamPath('episodes', sessionId));
    const checkpoints = await this.v4ReadJsonlIfExists(this.streamPath('checkpoints', sessionId));
    const errors = await this.v4ReadJsonlIfExists(this.streamPath('errors', sessionId));
    const binary = v4cEncodeBundle({
      participantId, sessionId, environmentRef: metadata.id,
      researchSchemaVersion: session.schema_version ?? '2.0.0',
      streams: { research, episodes, checkpoints, errors }, summary,
      session: sessionTransport, expectedEventCounts,
    });
    const binaryCompressed = await v4Gzip(binary);
    const jsonBundle = {
      f: 'pkm-t4-bundle-json', v: 1,
      participant_id: participantId, session_id: sessionId,
      research_schema_version: session.schema_version ?? '2.0.0',
      environment_ref: metadata.id,
      streams: {
        research: v4CompactRecords(research, 'event'),
        episodes: v4CompactRecords(episodes, 'episode'),
        checkpoints: v4CompactRecords(checkpoints, 'event'),
        errors: v4CompactRecords(errors, 'event'),
      },
      summary, session: sessionTransport, expected_event_counts: expectedEventCounts,
    };
    const jsonCompressed = await v4Gzip(Buffer.from(JSON.stringify(jsonBundle), 'utf8'));
    encoded = binaryCompressed.length < jsonCompressed.length
      ? { compressed: binaryCompressed, codec: 'pkm-v4-bundle-bin1', offThread: false, workerError: v4Error(workerError) }
      : { compressed: jsonCompressed, codec: 'pkm-v4-bundle-json1', offThread: false, workerError: v4Error(workerError) };
  }

  const compressed = encoded.compressed;
  if (!Buffer.isBuffer(compressed) || !compressed.length) throw new Error('Telemetry v4 bundle encoder returned an empty payload.');
  const bundleCodec = encoded.codec || 'pkm-v4-bundle-bin1';
  const sha256 = v4Sha256Buffer(compressed);
  await V4_fs.promises.mkdir(V4_path.dirname(bundleFull), { recursive: true });
  const temp = `${bundleFull}.${Date.now()}.tmp`;
  await V4_fs.promises.writeFile(temp, compressed);
  await V4_fs.promises.rename(temp, bundleFull);

  const state = await this.v4ReadState(sessionId, participantId);
  state.bundle = {
    file: V4_path.basename(bundleRelative), sha256, bytes: compressed.length,
    acked: false, codec: bundleCodec, encoded_off_thread: encoded.offThread !== false,
  };
  state.metadata = {
    id: metadata.id, file: V4_path.basename(metadata.relative),
    sha256: metadata.sha256, bytes: metadata.bytes, acked: false,
  };
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.v4NormalizeUrl = function (pathname) {
  const base = this.normalizeUploadUrl();
  base.pathname = pathname;
  base.search = '';
  return base;
};

V4Telemetry.prototype.v4GetAgent = function (url) {
  if (url.protocol === 'https:') {
    this.v4HttpsAgent ||= new V4_https.Agent({ keepAlive: true, maxSockets: 2, maxFreeSockets: 1 });
    return this.v4HttpsAgent;
  }
  this.v4HttpAgent ||= new V4_http.Agent({ keepAlive: true, maxSockets: 2, maxFreeSockets: 1 });
  return this.v4HttpAgent;
};

V4Telemetry.prototype.v4Request = async function (url, { method = 'POST', headers = {}, body = null } = {}) {
  if (!this.host.hasTelemetryConsent?.() || this.unloaded) throw new Error('Research consent is inactive.');
  const token = await this.ensureUploadCredential();
  if (!this.host.hasTelemetryConsent?.() || this.unloaded) throw new Error('Research consent was revoked.');
  const transport = url.protocol === 'https:' ? V4_https : V4_http;
  const bodyBuffer = body == null ? null : Buffer.isBuffer(body) ? body : Buffer.from(body);
  const started = Date.now();
  return await new Promise((resolve, reject) => {
    const request = transport.request(url, {
      method, agent: this.v4GetAgent(url),
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': `School-Research-Recorder/${this.manifest.version}`,
        ...(bodyBuffer ? { 'Content-Length': String(bodyBuffer.length) } : {}), ...headers,
      },
    }, (response) => {
      const chunks = []; let total = 0; let oversized = false;
      response.on('data', (chunk) => {
        total += chunk.length;
        if (total > V4_MAX_RESPONSE_BYTES) { oversized = true; request.destroy(v4ProtocolError('Server response exceeds safe size.')); }
        else chunks.push(chunk);
      });
      response.on('end', () => {
        if (oversized) return;
        const responseBody = Buffer.concat(chunks).toString('utf8');
        let parsed = null;
        try { parsed = responseBody ? JSON.parse(responseBody) : null; } catch (_error) { parsed = null; }
        const result = { status: response.statusCode ?? 0, body: responseBody, json: parsed, headers: response.headers, durationMs: Date.now() - started };
        if (result.status >= 200 && result.status < 300) resolve(result);
        else {
          const error = new Error(`Telemetry HTTP ${result.status}: ${responseBody.slice(0, 1200)}`);
          error.httpStatus = result.status; error.response = result;
          error.retryAfterMs = v4RetryAfterMs(response.headers['retry-after']);
          reject(error);
        }
      });
      response.on('error', reject);
    });
    this.activeUploadRequests?.add(request);
    request.on('close', () => this.activeUploadRequests?.delete(request));
    request.on('error', reject);
    const profile = v4NetworkProfile(this);
    const sizeMs = bodyBuffer && profile.throughputBps ? Math.ceil(bodyBuffer.length / Math.max(1024, profile.throughputBps) * 2500) : 0;
    const timeout = Math.min(10 * 60 * 1000, Math.max(15000, (Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, sizeMs));
    request.setTimeout(timeout, () => request.destroy(new Error('Telemetry request timed out.')));
    request.end(bodyBuffer ?? undefined);
  });
};

V4Telemetry.prototype.cancelInFlightUploads = function () {
  for (const request of this.activeUploadRequests ?? []) request.destroy(new Error('Research consent revoked.'));
  this.activeUploadRequests?.clear();
};

V4Telemetry.prototype.v4RequestWithCredentialRetry = async function (url, options) {
  if (!this.host.hasTelemetryConsent?.() || this.unloaded) throw new Error('Research consent is inactive.');
  try {
    return await this.v4Request(url, options);
  } catch (error) {
    if (error?.httpStatus !== 401) throw error;
    await this.resetUploadCredential();
    await this.ensureUploadCredential();
    return await this.v4Request(url, options);
  }
};

V4Telemetry.prototype.v4MetadataExistsRemotely = async function (state) {
  const url = this.v4NormalizeUrl('/v4/metadata/status');
  url.searchParams.set('participant_id', state.participant_id);
  url.searchParams.set('metadata_id', state.metadata.id);
  try {
    const response = await this.v4RequestWithCredentialRetry(url, { method: 'GET' });
    if (response.json?.ok !== true || response.json?.participant_id !== state.participant_id || response.json?.metadata_id !== state.metadata.id || response.json?.stored !== true) {
      throw v4ProtocolError('Invalid metadata status receipt.');
    }
    return true;
  } catch (error) {
    if (error.httpStatus === 404) return false;
    // Server-first rollout: older servers have no metadata/status endpoint.
    // Never trust the local metadata cache; upload idempotently instead.
    if (error.httpStatus === 405) return false;
    throw error;
  }
};

V4Telemetry.prototype.v4UploadMetadata = async function (state) {
  if (!state.metadata?.id) return state;
  if (state.metadata.acked && state.metadata.verified_app_instance === this.appInstanceId) return state;
  if (await this.v4MetadataExistsRemotely(state)) {
    state.metadata.acked = true;
    state.metadata.verified_app_instance = this.appInstanceId;
    await this.v4WriteState(state);
    return state;
  }
  state.metadata.acked = false;
  const relative = `${this.v4MetadataDir()}/${state.metadata.id}.json.gz`;
  const body = await V4_fs.promises.readFile(this.v4FullPath(relative));
  const hash = v4Sha256Buffer(body);
  if (hash !== state.metadata.sha256) throw v4ProtocolError('Local metadata checksum mismatch.');
  const response = await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/metadata'), {
    headers: { 'Content-Type': 'application/gzip', 'X-Participant-Id': state.participant_id, 'X-Metadata-Id': state.metadata.id, 'X-Content-SHA256': hash }, body,
  });
  if (response.json?.ok !== true || response.json?.metadata_id !== state.metadata.id) throw v4ProtocolError('Missing or invalid metadata acknowledgement.');
  state.metadata.acked = true;
  state.metadata.verified_app_instance = this.appInstanceId;
  this.settings.uploadMetadataIds = Array.from(new Set([...(this.settings.uploadMetadataIds ?? []), state.metadata.id])).slice(-16);
  await this.persistSettings();
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.v4BuildChunkPackBuffer = function (state, descriptors, buffers) {
  // Shared encoder for network batches and the reversible local archive.
  // Never call this method recursively (the old shim prevented compaction).
  if (!Array.isArray(descriptors) || !Array.isArray(buffers) || descriptors.length !== buffers.length || !descriptors.length || descriptors.length > 64) {
    throw new Error('Invalid chunk pack descriptor/buffer count.');
  }
  const writer = new V4CWriter();
  writer.bytes(V4C_PACK_MAGIC);
  writer.uvar(V4C_CODEC_VERSION);
  writer.bytes(v4cIdentityDigest(`${state.participant_id}\0${state.session_id}\0pack`));
  writer.uvar(descriptors.length);
  for (let i = 0; i < descriptors.length; i++) {
    const meta = descriptors[i], body = buffers[i];
    if (!Buffer.isBuffer(body) || meta.sha256 !== v4Sha256Buffer(body) || Number(meta.size) !== body.length) throw new Error(`Invalid local chunk ${meta.id}.`);
    writer.uvar(Number(meta.id));
    writer.bytes(Buffer.from(meta.sha256,'hex'));
    writer.uvar(meta.size);
    writer.uvar(Math.max(0,Number(meta.raw_bytes)||0));
    writer.uvar(Math.max(0,Number(meta.event_count)||0));
    writer.uvar(Math.max(0,Number(meta.first_q)||0));
    writer.uvar(Math.max(0,Number(meta.last_q)||0));
  }
  for (const body of buffers) writer.bytes(body);
  return writer.finish();
};

V4Telemetry.prototype.v4BuildChunkPack = async function (state, chunkMetas) {
  const descriptors = [];
  const buffers = [];
  for (const meta of chunkMetas) {
    const body = await V4_fs.promises.readFile(this.v4FullPath(`${this.v4ChunkDir(state.session_id)}/${meta.file}`));
    const sha256 = v4Sha256Buffer(body);
    if (sha256 !== meta.sha256) throw new Error(`Local chunk checksum mismatch for ${meta.id}.`);
    descriptors.push({ ...meta, sha256, size: body.length });
    buffers.push(body);
  }
  return this.v4BuildChunkPackBuffer(state, descriptors, buffers);
};

V4Telemetry.prototype.v4UploadChunkBatch = async function (state, chunkMetas) {
  if (!chunkMetas.length) return state;
  const pack = await this.v4BuildChunkPack(state, chunkMetas);
  const started = Date.now();
  let response;
  try {
    response = await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/upload/chunks'), {
      headers: { 'Content-Type': 'application/octet-stream', 'X-Participant-Id': state.participant_id, 'X-Session-Id': state.session_id, 'X-Content-SHA256': v4Sha256Buffer(pack) }, body: pack,
    });
  } catch (error) { v4ObserveFailure(this); state.reconciled_app_instance = null; throw error; }
  if (response.json?.ok !== true || response.json?.participant_id !== state.participant_id || response.json?.session_id !== state.session_id || !Array.isArray(response.json?.accepted) || !Array.isArray(response.json?.duplicates)) {
    throw v4ProtocolError('Invalid chunk acknowledgement: explicit receipt is required.');
  }
  const receiptIds = [...response.json.accepted, ...response.json.duplicates].map(String);
  const expected = new Map(chunkMetas.map(meta => [String(meta.id), meta.sha256]));
  if (new Set(receiptIds).size !== receiptIds.length || receiptIds.some(id => !expected.has(id))) throw v4ProtocolError('Server returned unknown or repeated chunk acknowledgement.');
  let receipts = response.json.receipts;
  if (!Array.isArray(receipts)) {
    // Older v4 server: verify hashes by reading the authenticated status endpoint.
    const remote = await this.v4GetServerStatus(state);
    receipts = remote.chunks || [];
  }
  const byId = new Map(receipts.map(item => [String(item.id), item]));
  for (const id of receiptIds) {
    if (byId.get(id)?.sha256 !== expected.get(id)) throw v4ProtocolError(`Chunk ${id} receipt checksum mismatch.`);
  }
  for (const chunk of state.chunks ?? []) if (receiptIds.includes(chunk.id)) chunk.acked = true;
  v4ObserveTransfer(this, pack.length, Date.now() - started);
  state.network_stats = { ...v4NetworkProfile(this), last_success_utc: new Date().toISOString() };
  await this.v4WriteState(state);
  if (receiptIds.length !== chunkMetas.length) throw new Error('Partial chunk acknowledgement: unresolved items retained for retry.');
  return state;
};

V4Telemetry.prototype.v4GetServerStatus = async function (state) {
  const url = this.v4NormalizeUrl('/v4/session/status');
  url.searchParams.set('participant_id', state.participant_id);
  url.searchParams.set('session_id', state.session_id);
  const response = await this.v4RequestWithCredentialRetry(url, { method: 'GET' });
  const remote = response.json;
  if (remote?.ok !== true || remote.participant_id !== state.participant_id || remote.session_id !== state.session_id || !Array.isArray(remote.chunks)) throw v4ProtocolError('Invalid server session status.');
  return remote;
};

V4Telemetry.prototype.v4ReconcileServer = async function (state) {
  if (state.reconciled_app_instance === this.appInstanceId) return state;
  try {
    const remote = await this.v4GetServerStatus(state);
    const received = new Map(remote.chunks.map(item => [String(item.id), item]));
    for (const chunk of state.chunks ?? []) {
      const item = received.get(chunk.id);
      if (item && item.sha256 !== chunk.sha256) throw v4ProtocolError(`Remote chunk ${chunk.id} has conflicting checksum.`, 409);
      if (item) chunk.acked = true;
      else chunk.acked = false;
    }
    if (remote.status === 'analysis_failed') {
      let reason = null;
      try { reason = JSON.parse(remote.analysis_error || 'null'); } catch (_error) { /* unknown failure */ }
      if (reason?.code === 'missing_metadata' && state.metadata) {
        state.metadata.acked = false;
        state.metadata.verified_app_instance = null;
      }
      if (['missing_chunks','missing_chunk_file'].includes(reason?.code)) {
        const missing = new Set([...(reason?.missing ?? []), ...(reason?.chunk_id ? [reason.chunk_id] : [])].map(String));
        for (const chunk of state.chunks ?? []) if (missing.has(chunk.id)) chunk.acked = false;
      }
      if (!['missing_metadata','missing_chunks','missing_chunk_file'].includes(reason?.code)) {
        const error = v4ProtocolError('Server analysis cannot complete: ' + (reason?.code || 'unknown'),
          ['analysis_exception'].includes(reason?.code) ? 503 : 422);
        throw error;
      }
      state.analysis_status = 'analysis_failed';
    }
    if (remote.status === 'completed') {
      if (!state.session_closed || !state.bundle?.sha256 || remote.bundle_sha256 !== state.bundle.sha256) throw v4ProtocolError('Remote completed bundle does not match local session.', 409);
      state.status = 'uploaded';
      state.uploaded_at_utc = remote.completed_at_utc ?? new Date().toISOString();
      state.bundle.acked = true;
      state.failure_count = 0; state.next_retry_at_ms = 0; state.last_error = null;
      await this.writeUploadStatus(state.session_id, { participant_id: state.participant_id, server_url: this.settings.uploadServerUrl, status: 'uploaded', attempt_count: state.attempt_count ?? 0, uploaded_at_utc: state.uploaded_at_utc, response_status: 200, response_body: JSON.stringify({mode:'transport-v4-reconciled'}), last_error: null }).catch(() => {});
      state = await this.v4CompactLocalStorageAfterUpload(state).catch(error => { console.error('[Telemetry v4] Compaction deferred:', error); return state; });
    }
    state.reconciled_app_instance = this.appInstanceId;
    await this.v4WriteState(state);
  } catch (error) {
    if (error?.httpStatus !== 404) throw error;
    // Server has never seen this session: no ACKs are valid.
    for (const chunk of state.chunks ?? []) chunk.acked = false;
    if (state.metadata) state.metadata.acked = false;
    state.reconciled_app_instance = this.appInstanceId;
    await this.v4WriteState(state);
  }
  return state;
};

V4Telemetry.prototype.v4UploadReadyChunks = async function (state) {
  const pending = (state.chunks ?? []).filter(item => !item.acked).sort((a,b) => Number(a.id)-Number(b.id));
  let index = 0;
  while (index < pending.length) {
    const batch = []; let total = 0;
    const target = v4NetworkProfile(this).targetBytes;
    while (index < pending.length && batch.length < V4_MAX_BATCH_CHUNKS) {
      const item = pending[index];
      if (batch.length && total + Number(item.bytes || 0) > target) break;
      batch.push(item); total += Number(item.bytes || 0); index++;
    }
    try { await this.v4UploadChunkBatch(state, batch); }
    catch (error) {
      if (error.httpStatus === 413 && batch.length > 1) {
        // The items are immutable and recoverable: split the request, not its chunks.
        for (const item of batch) await this.v4UploadChunkBatch(state, [item]);
      } else throw error;
    }
  }
  return state;
};

V4Telemetry.prototype.v4ReadCanonicalForensicText = async function (sessionId) {
  const adapter = this.v4Adapter();
  const plainRelative = this.streamPath('forensic', sessionId);
  const gzipRelative = `${plainRelative}.gz`;
  if (await adapter.exists(plainRelative)) return await V4_fs.promises.readFile(this.v4FullPath(plainRelative), 'utf8');
  if (await adapter.exists(gzipRelative)) {
    const compressed = await V4_fs.promises.readFile(this.v4FullPath(gzipRelative));
    return (await v4Gunzip(compressed)).toString('utf8');
  }
  return '';
};

V4Telemetry.prototype.v4BuildLocalForensicArchive = async function (state) {
  const archiveRelative = this.v4LocalForensicArchivePath(state.session_id);
  const archiveFull = this.v4FullPath(archiveRelative);
  if (state.local_storage?.forensic_archive?.sha256) {
    try {
      const existing = await V4_fs.promises.readFile(archiveFull);
      if (v4Sha256Buffer(existing) === state.local_storage.forensic_archive.sha256) return state.local_storage.forensic_archive;
    } catch (_error) { /* rebuild */ }
  }

  let descriptors = [];
  let buffers = [];
  let allPresent = Boolean((state.chunks ?? []).length);
  for (const meta of state.chunks ?? []) {
    try {
      const body = await V4_fs.promises.readFile(this.v4FullPath(`${this.v4ChunkDir(state.session_id)}/${meta.file}`));
      const sha256 = v4Sha256Buffer(body);
      if (sha256 !== meta.sha256) throw new Error(`Local chunk checksum mismatch for ${meta.id}.`);
      descriptors.push({ ...meta, sha256, size: body.length });
      buffers.push(body);
    } catch (_error) { allPresent = false; break; }
  }

  if (!allPresent) {
    descriptors = [];
    buffers = [];
    const rawText = await this.v4ReadCanonicalForensicText(state.session_id);
    if (!rawText.trim()) return null;
    const pieces = v4SplitJsonlByBytes(rawText, Math.max(64 * 1024, Number(this.settings.uploadChunkTargetBytes) || V4_CHUNK_TARGET_BYTES));
    let idx = 1;
    for (const piece of pieces) {
      const id = String(idx++).padStart(8, '0');
      const encoded = await this.v4EncodeForensicPiece(piece, `${state.participant_id}\0${state.session_id}\0${id}`);
      const body = encoded.compressed;
      const sha256 = v4Sha256Buffer(body);
      descriptors.push({
        id, sha256, size: body.length, raw_bytes: encoded.rawBytes,
        event_count: encoded.eventCount, first_q: encoded.firstQ, last_q: encoded.lastQ,
      });
      buffers.push(body);
    }
  }

  const pack = this.v4BuildChunkPackBuffer(state, descriptors, buffers);
  await V4_fs.promises.mkdir(V4_path.dirname(archiveFull), { recursive: true });
  const temp = `${archiveFull}.${Date.now()}.tmp`;
  await V4_fs.promises.writeFile(temp, pack);
  await V4_fs.promises.rename(temp, archiveFull);
  return {
    file: V4_path.basename(archiveRelative), sha256: v4Sha256Buffer(pack), bytes: pack.length,
    chunks: descriptors.length, event_count: descriptors.reduce((n, m) => n + (Number(m.event_count) || 0), 0),
    raw_bytes: descriptors.reduce((n, m) => n + (Number(m.raw_bytes) || 0), 0), codec: 'pkm-v4-pack1',
  };
};

V4Telemetry.prototype.v4CompactLocalStorageAfterUpload = async function (state) {
  if (!state || state.status !== 'uploaded' || !state.session_closed) return state;
  if (state.local_storage?.compacted) return state;

  const forensicArchive = await this.v4BuildLocalForensicArchive(state);
  if (!forensicArchive) return state; // keep canonical files if compact archive cannot be proven durable

  const removable = [
    this.streamPath('forensic', state.session_id), `${this.streamPath('forensic', state.session_id)}.gz`,
    this.streamPath('research', state.session_id), this.streamPath('episodes', state.session_id),
    this.streamPath('checkpoints', state.session_id), this.streamPath('errors', state.session_id),
  ];
  const removed = [];
  for (const relative of removable) {
    try {
      await V4_fs.promises.rm(this.v4FullPath(relative), { force: true });
      removed.push(V4_path.basename(relative));
    } catch (_error) { /* keep going; compact archive is already durable */ }
  }
  await V4_fs.promises.rm(this.v4FullPath(this.v4ChunkDir(state.session_id)), { recursive: true, force: true }).catch(() => {});
  await V4_fs.promises.rm(this.v4FullPath(this.v4RawDir(state.session_id)), { recursive: true, force: true }).catch(() => {});
  await V4_fs.promises.rm(this.v4FullPath(this.v4PendingPath(state.session_id)), { force: true }).catch(() => {});

  state.local_storage = {
    compacted: true, compacted_at_utc: new Date().toISOString(),
    forensic_archive: forensicArchive,
    final_bundle: state.bundle ? { file: state.bundle.file, sha256: state.bundle.sha256, bytes: state.bundle.bytes, codec: state.bundle.codec } : null,
    metadata_ref: state.metadata?.id ?? null,
    readable_retained: [V4_path.basename(this.summaryPath(state.session_id)), V4_path.basename(this.sessionPath(state.session_id)), V4_path.basename(this.uploadStatusPath(state.session_id))],
    canonical_removed: removed,
  };
  await this.v4WriteState(state);
  const manifestFull = this.v4FullPath(this.v4LocalStorageManifestPath(state.session_id));
  await V4_fs.promises.writeFile(manifestFull, `${JSON.stringify(state.local_storage, null, 2)}\n`, 'utf8');
  return state;
};

V4Telemetry.prototype.v4UploadBundleParts = async function (state, filename, totalBytes) {
  const hash = state.bundle.sha256;
  const total = Math.ceil(totalBytes / V4_BUNDLE_PART_BYTES);
  if (total > 256) throw v4ProtocolError('Bundle exceeds multipart transport size limit.');
  const url = this.v4NormalizeUrl('/v4/upload/bundle-parts/status');
  url.searchParams.set('participant_id', state.participant_id);
  url.searchParams.set('session_id', state.session_id);
  url.searchParams.set('bundle_sha256', hash);
  let known = new Map();
  try {
    const reply = await this.v4RequestWithCredentialRetry(url, { method: 'GET' });
    if (reply.json?.ok !== true || reply.json?.bundle_sha256 !== hash || reply.json?.participant_id !== state.participant_id || reply.json?.session_id !== state.session_id || !Array.isArray(reply.json.parts)) throw v4ProtocolError('Invalid bundle-part status.');
    if (reply.json.status === 'completed') {
      return {status: 200, json: {ok:true,status:'completed',participant_id:state.participant_id,session_id:state.session_id,bundle_sha256:hash,completed_at_utc:reply.json.completed_at_utc}};
    }
    known = new Map(reply.json.parts.map(part => [part.index, part.sha256]));
  } catch (error) { if (error.httpStatus !== 404) throw error; }
  const input = await V4_fs.promises.open(filename, 'r');
  try {
    for (let index = 0; index < total; index++) {
      if (this.unloaded || !this.host.hasTelemetryConsent?.()) throw new Error('Consent no longer active.');
      const offset = index * V4_BUNDLE_PART_BYTES;
      const size = Math.min(V4_BUNDLE_PART_BYTES, totalBytes - offset);
      const part = Buffer.allocUnsafe(size);
      let got = 0;
      while (got < size) {
        const result = await input.read(part, got, size - got, offset + got);
        if (!result.bytesRead) throw v4ProtocolError('Local bundle truncated during transfer.');
        got += result.bytesRead;
      }
      const partHash = v4Sha256Buffer(part);
      if (known.has(index)) {
        if (known.get(index) !== partHash) throw v4ProtocolError(`Bundle part ${index} conflicts with server.`, 409);
        continue;
      }
      const started = Date.now();
      const response = await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/upload/bundle-part'), {
        headers: { 'Content-Type': 'application/octet-stream', 'X-Participant-Id': state.participant_id, 'X-Session-Id': state.session_id, 'X-Bundle-SHA256': hash, 'X-Part-SHA256': partHash, 'X-Part-Index': String(index), 'X-Part-Count': String(total), 'X-Bundle-Bytes': String(totalBytes) }, body: part,
      });
      if (response.json?.ok !== true || response.json?.index !== index || response.json?.part_sha256 !== partHash || response.json?.bundle_sha256 !== hash) throw v4ProtocolError(`Invalid acknowledgement for bundle part ${index}.`);
      v4ObserveTransfer(this, part.length, Date.now() - started);
    }
  } finally { await input.close(); }
  return await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/upload/bundle-parts/commit'), {
    headers: { 'Content-Type': 'application/json', 'X-Participant-Id': state.participant_id, 'X-Session-Id': state.session_id, 'X-Bundle-SHA256': hash, 'X-Expected-Chunks': String((state.chunks ?? []).length), 'X-Bundle-Codec': state.bundle.codec ?? 'pkm-v4-bundle-bin1' },
  });
};

V4Telemetry.prototype.v4UploadAndCommitBundle = async function (state) {
  if (!state.session_closed || !state.bundle?.sha256 || state.status === 'uploaded') return state;
  const filename = this.v4FullPath(this.v4BundlePath(state.session_id));
  const stat = await V4_fs.promises.stat(filename);
  if (stat.size > 16 * 1024 * 1024) throw v4ProtocolError('Final bundle exceeds server transport limit; source remains on disk.');
  if (await v4Sha256File(filename) !== state.bundle.sha256) throw v4ProtocolError('Final bundle checksum mismatch on local disk.');
  const expectedChunks = (state.chunks ?? []).length;
  const url = this.v4NormalizeUrl('/v4/upload/bundle');
  try {
    let response;
    try { response = await this.v4UploadBundleParts(state, filename, stat.size); }
    catch (error) {
      if (error.httpStatus !== 404 && error.httpStatus !== 405) throw error;
      response = await this.v4RequestWithCredentialRetry(url, {
      headers: {
        'Content-Type': 'application/gzip',
        'X-Participant-Id': state.participant_id,
        'X-Session-Id': state.session_id,
        'X-Content-SHA256': state.bundle.sha256,
        'X-Expected-Chunks': String(expectedChunks),
        'X-Bundle-Codec': state.bundle.codec ?? 'pkm-v4-bundle-bin1',
      },
      body: await V4_fs.promises.readFile(filename),
    });
    }
    if (response.json?.ok !== true || response.json?.participant_id !== state.participant_id || response.json?.session_id !== state.session_id || response.json?.bundle_sha256 !== state.bundle.sha256) {
      // Old v4 single-request server may omit the hash on completion; verify via status.
      const remote = response.json?.status === 'completed' ? await this.v4GetServerStatus(state) : null;
      if (!remote || remote.status !== 'completed' || remote.bundle_sha256 !== state.bundle.sha256) throw v4ProtocolError('Bundle receipt identity/checksum mismatch.');
      response.json = { ...response.json, bundle_sha256: remote.bundle_sha256, participant_id: state.participant_id, session_id: state.session_id };
    }
    if (['received', 'processing', 'analysis_failed'].includes(response.json.status)) {
      state.status = 'awaiting_analysis';
      state.reconciled_app_instance = null;
      state.next_retry_at_ms = Date.now() + 15000;
      state.analysis_status = response.json.status;
      await this.v4WriteState(state);
      return state;
    }
    if (response.json.status !== 'completed') throw v4ProtocolError('Unknown server bundle state.');
    state.bundle.acked = true;
    state.status = 'uploaded';
    state.uploaded_at_utc = response.json.completed_at_utc ?? new Date().toISOString();
    state.failure_count = 0;
    state.next_retry_at_ms = 0;
    state.last_error = null;
    await this.v4WriteState(state);
    await this.writeUploadStatus(state.session_id, {
      participant_id: state.participant_id,
      server_url: this.settings.uploadServerUrl,
      status: 'uploaded',
      attempt_count: state.attempt_count,
      uploaded_at_utc: state.uploaded_at_utc,
      response_status: response.status,
      response_body: JSON.stringify({ mode: 'transport-v4-binary', chunks: expectedChunks, bundle_sha256: state.bundle.sha256 }),
      last_error: null,
    });
    // Once the server has atomically completed the session, compact local storage.
    // The server keeps readable research JSON/JSONL; locally we retain a reversible
    // forensic pack + final semantic bundle + small human-readable manifests.
    state = await this.v4CompactLocalStorageAfterUpload(state).catch((error) => {
      console.error('[Telemetry v4] Local post-upload compaction failed; canonical files retained.', error);
      return state;
    });
    return state;
  } catch (error) {
    const detail = error?.response?.json?.detail;
    if (error?.httpStatus === 409 && detail?.code === 'missing_metadata') {
      state.metadata.acked = false;
      this.settings.uploadMetadataIds = (this.settings.uploadMetadataIds ?? []).filter((id) => id !== state.metadata?.id);
      await this.persistSettings();
      await this.v4WriteState(state);
    }
    if (error?.httpStatus === 409 && detail?.code === 'missing_chunks') {
      const missing = new Set((detail.missing ?? []).map(String));
      for (const chunk of state.chunks ?? []) if (missing.has(chunk.id)) chunk.acked = false;
      await this.v4WriteState(state);
    }
    throw error;
  }
};

V4Telemetry.prototype.v4ProcessSession = async function (sessionId, { force = false, retryBlocked = false } = {}) {
  if (!this.host.hasTelemetryConsent?.() || this.unloaded) return await this.v4ReadState(sessionId);
  let state = await this.v4ReadState(sessionId);
  if (await this.host.isSessionUploadBlocked?.(sessionId, state)) return state;
  state = await this.v4RecoverInterruptedSession(sessionId, state);
  if (state.status === 'uploaded') return state;
  const now = Date.now();
  if (state.status === 'blocked' && !retryBlocked) return state;
  if (state.status === 'blocked' && retryBlocked) { state.status = 'pending'; state.blocked_reason = null; state.reconciled_app_instance = null; await this.v4WriteState(state); }
  if (!force && Number(state.next_retry_at_ms || 0) > now) return state;

  state.attempt_count = (Number(state.attempt_count) || 0) + 1;
  state.last_attempt_utc = new Date().toISOString();
  state.status = state.session_closed ? 'uploading' : 'open';
  await this.v4WriteState(state);

  try {
    await this.v4RecoverSession(sessionId, state.participant_id);
    state = await this.v4ReadState(sessionId, state.participant_id);
    state = await this.v4ReconcileServer(state);
    if (state.status === 'uploaded') return state;
    if (state.session_closed) {
      state = await this.v4BuildFinalBundle(sessionId, state.participant_id);
      // Local canonical compression happens in this background worker, never in the
      // session-stop path. This keeps the manifest's .jsonl.gz reference truthful
      // without making Obsidian shutdown wait for gzip.
      if (this.settings.compressForensicOnStop) {
        await this.compressForensicFile(sessionId, { captureError: false });
      }
    }
    if (state.metadata) state = await this.v4UploadMetadata(state);
    state = await this.v4UploadReadyChunks(state);
    if (state.session_closed) state = await this.v4UploadAndCommitBundle(state);
    state.failure_count = 0;
    if (state.status !== 'awaiting_analysis') state.next_retry_at_ms = 0;
    state.last_error = null; state.blocked_reason = null;
    await this.v4WriteState(state);
    return state;
  } catch (error) {
    state = await this.v4ReadState(sessionId, state.participant_id);
    const classification = v4ClassifyError(error);
    state.status = classification === 'transient' ? (state.session_closed ? 'failed' : 'open') : 'blocked';
    state.blocked_reason = classification === 'transient' ? null : { classification, status: error?.httpStatus || null, code: error?.response?.json?.detail?.code || null };
    state.reconciled_app_instance = null; // ambiguous network outcome: query the server on next attempt
    v4ObserveFailure(this);
    state.failure_count = (Number(state.failure_count) || 0) + 1;
    state.next_retry_at_ms = classification === 'transient' ? Date.now() + Math.max(v4BackoffMs(state.failure_count - 1), error?.retryAfterMs ?? 0) : 0;
    state.last_error = v4Error(error);
    await this.v4WriteState(state);
    if (state.session_closed) {
      await this.writeUploadStatus(sessionId, {
        participant_id: state.participant_id,
        server_url: this.settings.uploadServerUrl,
        status: 'failed',
        attempt_count: state.attempt_count,
        last_attempt_utc: state.last_attempt_utc,
        last_error: state.last_error,
      }).catch(() => {});
    }
    throw error;
  }
};

V4Telemetry.prototype.v4ListSessionIds = async function () {
  const root = this.v4FullPath(this.v4TransportRoot());
  let entries = [];
  try { entries = await V4_fs.promises.readdir(root, { withFileTypes: true }); } catch (_error) { return []; }
  return entries.filter((entry) => entry.isDirectory() && entry.name !== '_metadata').map((entry) => entry.name).sort();
};

V4Telemetry.prototype.v4ImportLegacyPending = async function () {
  const adapter = this.v4Adapter();
  if (!(await adapter.exists(this.logRoot))) return;
  const listing = await adapter.list(this.logRoot);
  const statusFiles = (listing.files ?? []).filter((item) => V4_path.basename(item).startsWith('upload-status-') && item.endsWith('.json'));
  const statusBySession = new Map();

  for (const statusPath of statusFiles) {
    try {
      const status = JSON.parse(await adapter.read(statusPath));
      if (!status.session_id) continue;
      statusBySession.set(status.session_id, status);
      if (!['pending', 'failed', 'uploading'].includes(status.status)) continue;
      const state = await this.v4InitializeSession(status.session_id, status.participant_id ?? this.settings.participantId);
      if (state.imported_legacy_pending || ['uploaded','blocked'].includes(state.status)) continue;
      state.imported_legacy_pending = true;
      state.session_closed = true;
      if (!state.attempt_count && state.status === 'open') { state.status = 'pending'; state.next_retry_at_ms = 0; }
      await this.v4WriteState(state);
    } catch (error) {
      console.error('[Telemetry v4] Failed to import legacy pending session.', error);
    }
  }

  // Crash recovery: an abrupt power/app kill may leave session-*.json with
  // status=running and no upload-status marker. Import those canonical sessions
  // into the durable v4 queue; v4RecoverInterruptedSession will close them as
  // interrupted and preserve every record that reached disk.
  const sessionFiles = (listing.files ?? []).filter((item) => /^session-.+\.json$/.test(V4_path.basename(item)));
  for (const sessionPath of sessionFiles) {
    try {
      const session = JSON.parse(await adapter.read(sessionPath));
      const sessionId = session?.session_id;
      if (!sessionId || (this.isLogging && this.sessionId === sessionId)) continue;
      const status = statusBySession.get(sessionId);
      if (status?.status === 'uploaded') continue;
      const state = await this.v4InitializeSession(sessionId, session?.participant_id ?? status?.participant_id ?? this.settings.participantId);
      if (state.imported_legacy_session || ['uploaded','blocked'].includes(state.status)) continue;
      state.imported_legacy_session = true;
      if (session.status === 'completed' || session.status === 'interrupted') {
        state.session_closed = true;
        if (!state.attempt_count && state.status === 'open') { state.status = 'pending'; state.next_retry_at_ms = 0; }
      }
      await this.v4WriteState(state);
    } catch (error) {
      console.error('[Telemetry v4] Failed to discover recoverable canonical session.', sessionPath, error);
    }
  }
};

V4Telemetry.prototype.v4ProcessAllPending = async function ({ force = false, retryBlocked = false } = {}) {
  if (!this.host.hasTelemetryConsent?.() || !this.settings.uploadEnabled || this.unloaded) return { attempted: 0, uploaded: 0 };
  await this.v4ImportLegacyPending();
  const ids = await this.v4ListSessionIds();
  let attempted = 0;
  let uploaded = 0;
  for (const sessionId of ids) {
    if (this.unloaded || !this.host.hasTelemetryConsent?.()) break;
    let state;
    try {state=await this.v4ReadState(sessionId);}
    catch(error){console.error('[Telemetry v4] Session metadata unavailable; retained for review.',sessionId,error);continue;}
    if (await this.host.isSessionUploadBlocked?.(sessionId, state)) continue;
    if (state.status === 'blocked' && !retryBlocked) continue;
    if (state.status === 'uploaded') {
      if (!state.local_storage?.compacted) {
        try { await this.v4CompactLocalStorageAfterUpload(state); }
        catch (error) { console.error(`[Telemetry v4] Deferred local compaction failed for ${sessionId}.`, error); }
      }
      continue;
    }
    if (!force && Number(state.next_retry_at_ms || 0) > Date.now()) continue;
    attempted += 1;
    try {
      state = await this.v4ProcessSession(sessionId, { force, retryBlocked });
      if (state.status === 'uploaded') uploaded += 1;
    } catch (error) {
      console.error(`[Telemetry v4] Background transfer failed for ${sessionId}; durable queue retained.`, error);
    }
  }
  return { attempted, uploaded };
};

V4Telemetry.prototype.v4GetTransportHealth = async function () {
  const health = { sessions: 0, uploaded: 0, pending: 0, blocked: 0, awaiting_analysis: 0,
    pending_chunks: 0, pending_compressed_bytes: 0, last_uploaded_at_utc: null,
    network: { ...v4NetworkProfile(this) } };
  for (const sessionId of await this.v4ListSessionIds()) {
    try {
      const state = await this.v4ReadState(sessionId);
      health.sessions++;
      if (state.status === 'uploaded') {
        health.uploaded++;
        if (state.uploaded_at_utc && (!health.last_uploaded_at_utc || state.uploaded_at_utc > health.last_uploaded_at_utc)) health.last_uploaded_at_utc = state.uploaded_at_utc;
      } else if (state.status === 'blocked') health.blocked++;
      else if (state.status === 'awaiting_analysis') health.awaiting_analysis++;
      else health.pending++;
      if (state.status !== 'uploaded') for (const chunk of state.chunks ?? []) {
        if (!chunk.acked) { health.pending_chunks++; health.pending_compressed_bytes += Number(chunk.bytes) || 0; }
      }
    } catch (error) { health.blocked++; /* retain invalid state file for forensic diagnosis */ }
  }
  return health;
};

V4Telemetry.prototype.v4KickTransportWorker = function () {
  if (this.unloaded || this.v4WorkerInFlight || !this.host.hasTelemetryConsent?.() || !this.settings.uploadEnabled) return;
  queueMicrotask(() => void this.runPendingRetryCycle());
};

V4Telemetry.prototype.startPendingRetryWorker = function () {
  this.stopPendingRetryWorker();
  const kick = () => this.v4KickTransportWorker();
  this.pendingRetryTimer = window.setTimeout(kick, V4_FIRST_RETRY_MS);
  this.pendingRetryInterval = window.setInterval(kick, V4_WORKER_TICK_MS);
  this.pendingRetryOnlineHandler = () => {
    // Online transition bypasses backoff once; server endpoints are idempotent.
    this.v4ForceNextRetry = true;
    kick();
  };
  window.addEventListener('online', this.pendingRetryOnlineHandler);
};

V4Telemetry.prototype.stopPendingRetryWorker = function () {
  if (this.pendingRetryTimer) window.clearTimeout(this.pendingRetryTimer);
  if (this.pendingRetryInterval) window.clearInterval(this.pendingRetryInterval);
  this.pendingRetryTimer = null;
  this.pendingRetryInterval = null;
  if (this.pendingRetryOnlineHandler) window.removeEventListener('online', this.pendingRetryOnlineHandler);
  this.pendingRetryOnlineHandler = null;
  this.v4HttpsAgent?.destroy?.();
  this.v4HttpAgent?.destroy?.();
  this.v4HttpsAgent = null;
  this.v4HttpAgent = null;
  if (this.v4CodecWorker) {
    const worker = this.v4CodecWorker;
    this.v4CodecWorker = null;
    worker.terminate().catch(() => {});
  }
  this.v4RejectCodecWorkerPending?.(new Error('Telemetry v4 worker stopped.'));
};

V4Telemetry.prototype.runPendingRetryCycle = async function () {
  if (this.v4WorkerInFlight || this.unloaded) return;
  this.v4WorkerInFlight = true;
  try {
    await this.ensureUploadCredential();
    const force = Boolean(this.v4ForceNextRetry);
    this.v4ForceNextRetry = false;
    await this.v4ProcessAllPending({ force });
  } catch (error) {
    console.error('[Telemetry v4] Queue worker cycle failed.', error);
  } finally {
    this.v4WorkerInFlight = false;
  }
};

V4Telemetry.prototype.retryPendingUploads = async function ({ showNotice = true } = {}) {
  const result = await this.v4ProcessAllPending({ force: true, retryBlocked: true });
  if (showNotice) new V4Notice(`تلاش دوباره Upload آموزش: ${result.uploaded}/${result.attempted} uploaded.`, 3500);
  return result;
};

V4Telemetry.prototype.scheduleBackgroundSessionTransfer = function (sessionId, participantId, _state) {
  // Never tie stopLogging to a network promise. Mark the durable state closed and
  // let the worker pick it up. The returned task is intentionally not awaited.
  const task = (async () => {
    const state = await this.v4InitializeSession(sessionId, participantId);
    state.session_closed = true;
    state.status = 'pending';
    state.next_retry_at_ms = 0;
    await this.v4WriteState(state);
    await this.v4SealPending(sessionId, participantId, 'session_end').catch(() => {});
    this.v4KickTransportWorker();
  })().catch((error) => console.error('[Telemetry v4] Failed to enqueue completed session.', error));
  this.backgroundTransferTasks?.add?.(task);
  task.finally(() => this.backgroundTransferTasks?.delete?.(task));
  return task;
};

V4Telemetry.prototype.uploadSession = async function (sessionId = this.sessionId, _participantId = this.settings.participantId, { showNotice = true } = {}) {
  if (!sessionId) throw new Error('No session is available to upload.');
  let state = await this.v4ReadState(sessionId);
  state.session_closed = true;
  state.status = 'pending';
  state.next_retry_at_ms = 0;
  await this.v4WriteState(state);
  state = await this.v4ProcessSession(sessionId, { force: true });
  if (showNotice && state.status === 'uploaded') new V4Notice(`Session آموزش ارسال شد: ${sessionId}`, 3500);
  return state.status === 'uploaded';
};

// Canonical local flush + durable disk staging. No network and no compression are
// awaited here. The only extra synchronous contract is a small append to the spool.
V4Telemetry.prototype.flush = async function () {
  if (this.flushPromise) return this.flushPromise;
  if (!this.queue.length && !this.droppedRecords) return;

  this.flushPromise = (async () => {
    await this.ensureFolder(this.logRoot);
    const batch = this.queue.splice(0, this.queue.length);
    if (this.droppedRecords > 0) {
      const count = this.droppedRecords;
      this.droppedRecords = 0;
      const seq = this.nextSequence('errors');
      batch.unshift({
        stream: 'errors',
        record: {
          v: 2, q: seq.q, sq: seq.sq, t: this.elapsedMs(), e: 'records_dropped', c: 'error', s: 'logger',
          x: { count, max_buffered_records: this.settings.maxBufferedRecords },
        },
      });
      this.count('errors', 'records_dropped');
    }

    const groups = new Map();
    for (const item of batch) {
      if (!groups.has(item.stream)) groups.set(item.stream, []);
      groups.get(item.stream).push(item.record);
    }

    try {
      let forensicContent = null;
      for (const [stream, records] of groups) {
        const content = `${records.map((record) => JSON.stringify(record)).join('\n')}\n`;
        await this.appendText(this.streamPath(stream), content);
        if (stream === 'forensic') forensicContent = content;
      }
      // Critical durability ordering: canonical append first, transport spool second.
      // Startup recovery compares q ranges with the canonical file to heal the tiny
      // crash window between these two writes.
      if (forensicContent) await this.v4StageForensicContent(forensicContent);
    } catch (error) {
      this.queue.unshift(...batch);
      console.error('[Telemetry v4] Local flush failed', error);
    } finally {
    }
  })();

  try {
    await this.flushPromise;
  } finally {
    this.flushPromise = null;
    if (this.queue.length) window.setTimeout(() => void this.flush(), 250);
  }
};

// Patch the existing timer cadence only for transport sealing. Capture/checkpoint
// timers remain exactly as defined by the research logger.
const V4LegacyStartTimers = V4Telemetry.prototype.startTimers;
V4Telemetry.prototype.startTimers = function () {
  V4LegacyStartTimers.call(this);
  if (this.liveUploadTimer) window.clearInterval(this.liveUploadTimer);
  this.liveUploadTimer = window.setInterval(() => {
    const state = this.liveUploadState;
    const age = this.v4PendingSinceMs ? Date.now() - this.v4PendingSinceMs : 0;
    if (state?.sessionId && (this.v4PendingBytes ?? 0) > 0 && age >= V4_CHUNK_MAX_AGE_MS) {
      void this.v4SealPending(state.sessionId, state.participantId, 'max_age').catch(() => {});
    }
  }, V4_CHUNK_TIMER_MS);
};

// Session-close durability uses the existing upload-status file written by stopLogging.
// On app shutdown no v4 compression or network work is started; the next launch
// imports that marker and upgrades/rebuilds the disk-backed queue.

