'use strict';
// Unofficial File Recovery internals. Never guess units or write unknown fields.
// A persisted opt-in in Learning Coach is required before calling tryApply.
const TARGET = Object.freeze({ snapshot_interval_minutes: 1, history_length_days: 30 });
const CANDIDATE_FIELDS = Object.freeze([
  ['snapshotInterval', 'historyLength'],
  ['snapshotIntervalMinutes', 'historyLengthDays'],
]);
function discover(app) {
  const plugin = app?.internalPlugins?.plugins?.['file-recovery'];
  const instance = plugin?.instance;
  if (!instance) return { supported: false, reason: 'core_file_recovery_not_enabled' };
  for (const [label, object] of [['instance.settings', instance.settings], ['instance.options', instance.options], ['core.settings', plugin.settings]]) {
    if (!object || typeof object !== 'object' || Array.isArray(object)) continue;
    for (const [interval, history] of CANDIDATE_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(object, interval) || !Object.prototype.hasOwnProperty.call(object, history)) continue;
      const minutes = object[interval], days = object[history];
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440 || !Number.isInteger(days) || days < 1 || days > 3650)
        continue;
      // Persistence must be provided by the object owner. An in-memory mutation is NOT success.
      const owner = label === 'core.settings' ? plugin : instance;
      const method = typeof owner.saveSettings === 'function' ? 'saveSettings' :
        typeof owner.saveOptions === 'function' ? 'saveOptions' : null;
      if (!method) return { supported: false, reason: 'safe_persistence_method_not_exposed', detected: {label, interval, history, minutes, days} };
      return { supported: true, label, object, owner, method, interval, history, current: {minutes, days} };
    }
  }
  return { supported: false, reason: 'known_minute_day_setting_fields_not_exposed' };
}
async function tryApply(app) {
  const source = discover(app);
  if (!source.supported) return { status: 'unsupported', reason: source.reason, detected: source.detected || null };
  const { object, owner, method, interval, history, current } = source;
  if (current.minutes === 1 && current.days === 30) return { status: 'already_configured', observed: TARGET };
  try {
    object[interval] = 1;
    object[history] = 30;
    await owner[method]();
    if (object[interval] !== 1 || object[history] !== 30)
      throw new Error('recovery_settings_readback_mismatch');
    // The private API does not prove persistence across restart. Do not report verified success.
    return { status: 'applied_runtime_unverified_restart', previous: current, observed: TARGET,
      method, fields: [interval, history] };
  } catch (error) {
    object[interval] = current.minutes;
    object[history] = current.days;
    throw new Error('recovery_settings_apply_failed:' + String(error?.message || error));
  }
}
module.exports = { TARGET, discover, tryApply };
