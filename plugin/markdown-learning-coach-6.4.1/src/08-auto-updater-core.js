// ---- 08-auto-updater-core.js ----
// Pure helpers for the signed, idle-safe updater. Kept separate for unit tests.
const AutoUpdaterCore = (() => {
  const ALLOWED_FILES = Object.freeze([
    'main.js',
    'manifest.json',
    'styles.css',
    'telemetry-v4-worker.js',
  ]);

  function parseVersion(value) {
    const match = String(value ?? '').trim().match(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
    if (!match) return null;
    return {
      major: Number(match[1]),
      minor: Number(match[2]),
      patch: Number(match[3]),
      prerelease: match[4] ?? null,
    };
  }

  function comparePrerelease(left, right) {
    if (left === right) return 0;
    if (left == null) return 1;
    if (right == null) return -1;
    const a = left.split('.');
    const b = right.split('.');
    const length = Math.max(a.length, b.length);
    for (let index = 0; index < length; index += 1) {
      if (a[index] == null) return -1;
      if (b[index] == null) return 1;
      if (a[index] === b[index]) continue;
      const an = /^\d+$/.test(a[index]);
      const bn = /^\d+$/.test(b[index]);
      if (an && bn) return Number(a[index]) < Number(b[index]) ? -1 : 1;
      if (an !== bn) return an ? -1 : 1;
      return a[index] < b[index] ? -1 : 1;
    }
    return 0;
  }

  function compareVersions(left, right) {
    const a = parseVersion(left);
    const b = parseVersion(right);
    if (!a || !b) throw new Error('Invalid semantic version.');
    for (const key of ['major', 'minor', 'patch']) {
      if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
    }
    return comparePrerelease(a.prerelease, b.prerelease);
  }

  function rolloutBucket(identity, salt) {
    const input = `${String(identity ?? '')}:${String(salt ?? '')}`;
    // FNV-1a 32-bit: deterministic cohort assignment without sending an ID to the server.
    let hash = 0x811c9dc5;
    for (let index = 0; index < input.length; index += 1) {
      hash ^= input.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash % 100;
  }

  function isRolloutEligible(identity, salt, percentage) {
    const amount = Number(percentage);
    if (!Number.isFinite(amount) || amount < 0 || amount > 100) return false;
    if (amount >= 100) return true;
    if (amount <= 0) return false;
    if (!String(identity ?? '').trim()) return false;
    return rolloutBucket(identity, salt) < amount;
  }

  function isSafeReleasePath(value) {
    return ALLOWED_FILES.includes(String(value ?? ''));
  }

  function validateReleasePayload(payload, options = {}) {
    const pluginId = String(options.pluginId ?? '');
    const channel = String(options.channel ?? 'stable');
    const baseUrl = String(options.baseUrl ?? 'https://updates.biotron.ir');
    const currentMinAppVersion = String(options.currentMinAppVersion ?? '');
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return { ok: false, reason: 'payload_invalid' };
    if (payload.plugin_id !== pluginId) return { ok: false, reason: 'plugin_id_mismatch' };
    if (payload.channel !== channel) return { ok: false, reason: 'channel_mismatch' };
    if (!parseVersion(payload.version)) return { ok: false, reason: 'version_invalid' };
    if (!/^[A-Za-z0-9._-]{1,100}$/.test(String(payload.release_id ?? ''))) return { ok: false, reason: 'release_id_invalid' };
    if (typeof payload.rollback !== 'boolean') return { ok: false, reason: 'rollback_flag_invalid' };
    if (!payload.min_app_version || !parseVersion(payload.min_app_version)) return { ok: false, reason: 'min_app_version_invalid' };
    // The updater deliberately fails closed if a release raises the Obsidian minimum.
    // A future updater can relax this after reliable app-version detection is added.
    if (currentMinAppVersion && payload.min_app_version !== currentMinAppVersion) return { ok: false, reason: 'min_app_version_changed' };

    const rollout = payload.rollout;
    if (!rollout || typeof rollout !== 'object' || !Number.isFinite(Number(rollout.percentage)) || Number(rollout.percentage) < 0 || Number(rollout.percentage) > 100) {
      return { ok: false, reason: 'rollout_invalid' };
    }
    if (typeof rollout.salt !== 'string' || rollout.salt.length < 4 || rollout.salt.length > 128) return { ok: false, reason: 'rollout_salt_invalid' };

    if (!Array.isArray(payload.files) || payload.files.length !== ALLOWED_FILES.length) return { ok: false, reason: 'file_list_invalid' };
    const seen = new Set();
    let origin;
    try { origin = new URL(baseUrl).origin; } catch (_error) { return { ok: false, reason: 'base_url_invalid' }; }
    for (const file of payload.files) {
      if (!file || typeof file !== 'object' || !isSafeReleasePath(file.path) || seen.has(file.path)) return { ok: false, reason: 'file_path_invalid' };
      seen.add(file.path);
      if (!Number.isInteger(file.size) || file.size < 1 || file.size > 5 * 1024 * 1024) return { ok: false, reason: 'file_size_invalid' };
      if (!/^[a-f0-9]{64}$/.test(String(file.sha256 ?? ''))) return { ok: false, reason: 'file_hash_invalid' };
      try {
        const url = new URL(String(file.url ?? ''), baseUrl);
        if (url.protocol !== 'https:' || url.origin !== origin || url.pathname !== `/releases/${payload.version}/${file.path}` || url.search || url.hash) {
          return { ok: false, reason: 'file_url_invalid' };
        }
      } catch (_error) { return { ok: false, reason: 'file_url_invalid' }; }
    }
    if (ALLOWED_FILES.some(file => !seen.has(file))) return { ok: false, reason: 'file_list_incomplete' };
    return { ok: true, reason: null };
  }

  function isIdleEligible(input = {}) {
    const now = Number(input.now ?? Date.now());
    const lastActivityAt = Number(input.lastActivityAt ?? 0);
    const windowBlurAt = Number(input.windowBlurAt ?? 0);
    if (input.windowFocused !== false) return false;
    if (!windowBlurAt || !lastActivityAt) return false;
    const minIdleMs = Number(input.minIdleMs ?? 10 * 60 * 1000);
    const minBlurMs = Number(input.minBlurMs ?? 2 * 60 * 1000);
    return now - lastActivityAt >= minIdleMs && now - windowBlurAt >= minBlurMs;
  }

  function evaluateSafety(input = {}) {
    const blockers = [];
    if (input.tutorialActive) blockers.push('learning_active');
    if (input.controllerBusy) blockers.push('controller_busy');
    if (input.telemetrySafe !== true) blockers.push('telemetry_not_drained');
    if (input.saveQueueSafe === false) blockers.push('plugin_state_not_saved');
    return { safe: blockers.length === 0, blockers };
  }

  return {
    ALLOWED_FILES,
    parseVersion,
    compareVersions,
    rolloutBucket,
    isRolloutEligible,
    isSafeReleasePath,
    validateReleasePayload,
    isIdleEligible,
    evaluateSafety,
  };
})();

if (typeof module !== 'undefined') module.exports = AutoUpdaterCore;

