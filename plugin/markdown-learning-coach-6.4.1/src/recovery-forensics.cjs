'use strict';
// Complete read-only inventory of the existing Obsidian core File Recovery IDB.
// No database open/create/delete/write; no network, telemetry or vault writes.
const crypto = require('node:crypto');

const FORMAT = 'idb-structured-v1';
const MAX_RECORDS = 100000;
const MAX_ENCODED_BYTES = 768 * 1024 * 1024;
const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');

function names(collection) {
  if (collection == null) return null;
  if (Array.isArray(collection)) return [...collection].map(String);
  try { return Array.from(collection).map(String); }
  catch { return null; }
}

function requestPromise(request) {
  if (request && typeof request.then === 'function') return request;
  if (!request || typeof request !== 'object' || !('onsuccess' in request) || !('onerror' in request))
    throw new Error('file_recovery_unsupported_idb_request');
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('file_recovery_idb_request_failed'));
  });
}

function keyPath(value) {
  if (value == null || typeof value === 'string') return value ?? null;
  const list = names(value);
  if (!list) throw new Error('file_recovery_unsupported_idb_keypath');
  return list;
}

function describeStore(store) {
  const indexNames = names(store.indexNames);
  if (!indexNames) throw new Error('file_recovery_index_inventory_unavailable:' + store.name);
  const indexes = indexNames.map(name => {
    const index = store.index(name);
    return { name, key_path: keyPath(index.keyPath), unique: Boolean(index.unique), multi_entry: Boolean(index.multiEntry) };
  });
  return { name: String(store.name), key_path: keyPath(store.keyPath),
    auto_increment: Boolean(store.autoIncrement), indexes };
}

// Handles a standard native IDBRequest (continue() MUST occur in onsuccess),
// or the promise-based cursor used by idb wrappers.
async function readCursorRows(store, storeName, maxRows) {
  if (!store || typeof store.openCursor !== 'function')
    throw new Error('file_recovery_cursor_not_supported:' + storeName);
  const request = store.openCursor();
  const rows = [];
  const push = cursor => {
    if (rows.length >= maxRows) throw new Error('file_recovery_exceeds_record_limit');
    rows.push({ store: storeName, key: cursor.key, primaryKey: cursor.primaryKey ?? cursor.key, value: cursor.value });
  };
  if (request && typeof request.then === 'function') {
    let cursor = await request;
    while (cursor) {
      push(cursor);
      cursor = await cursor.continue();
    }
    return rows;
  }
  if (!request || !('onsuccess' in request) || !('onerror' in request))
    throw new Error('file_recovery_cursor_request_invalid:' + storeName);
  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = error => { if (!settled) { settled = true; reject(error); } };
    request.onerror = () => fail(request.error || new Error('file_recovery_cursor_failed:' + storeName));
    request.onsuccess = () => {
      if (settled) return;
      try {
        const cursor = request.result;
        if (!cursor) { settled = true; resolve(rows); return; }
        push(cursor);
        cursor.continue();
      } catch (error) { fail(error); }
    };
  });
}

async function scanDatabase(app, { includeOtherStores = false } = {}) {
  const core = app?.internalPlugins?.plugins?.['file-recovery'];
  if (!core?.instance) throw new Error('core_file_recovery_not_enabled');
  const db = await core.instance.db;
  if (!db || typeof db.transaction !== 'function') throw new Error('core_file_recovery_db_unavailable');
  const available = names(db.objectStoreNames);
  if (!available || !available.includes('backups'))
    throw new Error('file_recovery_store_inventory_unavailable_or_no_backups');
  const selected = includeOtherStores ? available : ['backups'];
  const tx = db.transaction(selected, 'readonly');
  const stores = [];
  const rows = [];
  let countVerified = true;
  for (const name of selected) {
    const store = typeof tx.objectStore === 'function' ? tx.objectStore(name) :
      selected.length === 1 ? tx.store : null;
    if (!store) throw new Error('file_recovery_object_store_unavailable:' + name);
    const schema = describeStore(store);
    let expected = null;
    if (typeof store.count === 'function') expected = await requestPromise(store.count());
    else countVerified = false;
    const entries = await readCursorRows(store, name, MAX_RECORDS - rows.length);
    if (expected !== null && expected !== entries.length)
      throw new Error('file_recovery_count_mismatch:' + name);
    stores.push({ ...schema, record_count: entries.length, idb_count_verified: expected !== null });
    rows.push(...entries);
  }
  if (tx.done && typeof tx.done.then === 'function') await tx.done;
  if (includeOtherStores && !countVerified) throw new Error('file_recovery_store_count_verification_unavailable');
  const backupRows = rows.filter(row => row.store === 'backups');
  return {
    metadata: {
      database_name: typeof db.name === 'string' ? db.name : null,
      database_version: Number.isSafeInteger(db.version) ? db.version : null,
      stores_present: available,
      stores_read: selected,
      all_stores_read: includeOtherStores,
      transaction_mode: 'readonly',
      scan_consistency: 'one_readonly_transaction',
      primary_keys_captured: true,
      idb_count_verified: countVerified,
      record_count: rows.length,
      object_stores: stores,
    },
    backupRows,
    otherRows: rows.filter(row => row.store !== 'backups'),
  };
}

// Structured Clone-aware, unambiguous JSON serialization. No JSON.stringify
// conversion of Date/Blob/typed arrays, and repeated references remain references.
async function encodeStructured(input) {
  const seen = new Map();
  let nextId = 1;
  async function visit(value) {
    if (value === null) return { t: 'null' };
    const kind = typeof value;
    if (kind === 'undefined') return { t: 'undefined' };
    if (kind === 'string') return { t: 'string', v: value };
    if (kind === 'boolean') return { t: 'boolean', v: value };
    if (kind === 'bigint') return { t: 'bigint', v: String(value) };
    if (kind === 'number') return { t: 'number', v: Number.isNaN(value) ? 'NaN' :
      value === Infinity ? 'Infinity' : value === -Infinity ? '-Infinity' :
      Object.is(value, -0) ? '-0' : value };
    if (kind !== 'object') throw new Error('file_recovery_unsupported_structured_type:' + kind);
    if (seen.has(value)) return { ref: seen.get(value) };
    const id = nextId++;
    seen.set(value, id);
    if (value instanceof Date) return { id, t: 'Date', ms: Number.isNaN(value.getTime()) ? 'NaN' : value.getTime() };
    if (value instanceof RegExp) return { id, t: 'RegExp', source: value.source, flags: value.flags, lastIndex: value.lastIndex };
    if (value instanceof ArrayBuffer) return { id, t: 'ArrayBuffer', b64: Buffer.from(value).toString('base64') };
    if (typeof SharedArrayBuffer !== 'undefined' && value instanceof SharedArrayBuffer)
      return { id, t: 'SharedArrayBuffer', b64: Buffer.from(value).toString('base64') };
    if (ArrayBuffer.isView(value)) return { id, t: 'ArrayBufferView', subtype: value.constructor?.name || 'unknown',
      byte_offset: value.byteOffset, byte_length: value.byteLength, buffer: await visit(value.buffer) };
    if (typeof Blob !== 'undefined' && value instanceof Blob) {
      const b64 = Buffer.from(await value.arrayBuffer()).toString('base64');
      return { id, t: 'Blob', mime: value.type, size: value.size, b64,
        ...(typeof value.name === 'string' ? { name: value.name, last_modified: value.lastModified ?? null } : {}) };
    }
    if (value instanceof Map) {
      const entries = [];
      for (const [k, v] of value.entries()) entries.push([await visit(k), await visit(v)]);
      return { id, t: 'Map', entries };
    }
    if (value instanceof Set) {
      const items = [];
      for (const item of value.values()) items.push(await visit(item));
      return { id, t: 'Set', items };
    }
    if (Array.isArray(value)) {
      // Preserve holes vs explicit undefined.
      const entries = [];
      for (let i = 0; i < value.length; i++) if (Object.hasOwn(value, i))
        entries.push([i, await visit(value[i])]);
      return { id, t: 'Array', length: value.length, entries };
    }
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null)
      throw new Error('file_recovery_unsupported_structured_object:' + (value.constructor?.name || 'unknown'));
    const entries = [];
    for (const key of Object.keys(value)) entries.push([key, await visit(value[key])]);
    if (Object.getOwnPropertySymbols(value).length)
      throw new Error('file_recovery_symbol_property_unrepresentable');
    return { id, t: 'Object', null_proto: proto === null, entries };
  }
  return { encoding: FORMAT, root: await visit(input) };
}

function inspectRecoverySettings(app) {
  const core = app?.internalPlugins?.plugins?.['file-recovery'];
  const sources = [
    ['core_instance_settings', core?.instance?.settings],
    ['core_instance_options', core?.instance?.options],
    ['core_plugin_settings', core?.settings],
    ['core_instance_data', core?.instance?.data],
  ];
  const keys = /(?:snapshot.*interval|interval.*snapshot|retention|keep.*days|days.*keep|history.*days|days.*history|history.*length|snapshot.*frequency|save.*interval|snapshot.*period)/i;
  const values = [];
  for (const [source, object] of sources) {
    if (!object || typeof object !== 'object' || Array.isArray(object)) continue;
    for (const key of Object.keys(object)) {
      const value = object[key];
      if (!keys.test(key) || !['number','boolean','string'].includes(typeof value)) continue;
      if (typeof value === 'string' && value.length > 100) continue;
      values.push({ source, key, value });
    }
  }
  return { status: values.length ? 'observed_internal_values' : 'not_exposed_by_runtime',
    values, authoritative: false,
    note: 'Internal File Recovery settings are undocumented; units and meaning must be validated against the UI.' };
}

module.exports = { FORMAT, MAX_RECORDS, MAX_ENCODED_BYTES, scanDatabase,
  encodeStructured, inspectRecoverySettings, sha256 };
