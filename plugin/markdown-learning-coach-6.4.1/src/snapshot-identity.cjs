'use strict';
const crypto = require('node:crypto');
const https = require('node:https');

const REGISTRATION_URL = 'https://telemetry.biotron.ir/register';
const stableId = value => typeof value === 'string' && /^[A-Za-z0-9._-]{1,128}$/.test(value);
const validToken = value => typeof value === 'string' && value.length >= 32 && value.length <= 256 && !/[\r\n]/.test(value);
const validClientId = value => typeof value === 'string' && /^client-[a-f0-9]{32}$/.test(value);
const randomId = prefix => prefix + '-' + crypto.randomBytes(16).toString('hex');

function postRegistration(payload, timeout = 15000) {
  const body = Buffer.from(JSON.stringify(payload));
  if (body.length > 4096) throw new Error('snapshot_identity_registration_payload_too_large');
  return new Promise((resolve, reject) => {
    const request = https.request(REGISTRATION_URL, {
      method: 'POST',
      timeout,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': String(body.length),
        'User-Agent': 'LearningCoach-SnapshotIdentity/1',
      },
    }, response => {
      const chunks = [];
      let size = 0;
      response.on('data', chunk => {
        size += chunk.length;
        if (size > 8192) {
          request.destroy(new Error('snapshot_identity_registration_response_too_large'));
          return;
        }
        chunks.push(chunk);
      });
      response.on('error', reject);
      response.on('end', () => {
        let json;
        try {
          json = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        } catch {
          reject(new Error('snapshot_identity_registration_invalid_json'));
          return;
        }
        resolve({ status: response.statusCode || 0, json });
      });
    });
    request.on('timeout', () => request.destroy(new Error('snapshot_identity_registration_timeout')));
    request.on('error', reject);
    request.end(body);
  });
}

class SnapshotTelemetryIdentity {
  constructor(plugin, request = postRegistration) {
    if (!plugin?.data || typeof plugin.saveQueued !== 'function')
      throw new Error('snapshot_identity_plugin_storage_required');
    this.plugin = plugin;
    this.request = request;
    const saved = plugin.data.telemetry && typeof plugin.data.telemetry === 'object' &&
      !Array.isArray(plugin.data.telemetry) ? plugin.data.telemetry : {};
    this.settings = {
      ...saved,
      deviceId: saved.deviceId,
      participantId: saved.participantId,
      uploadToken: saved.uploadToken || '',
      uploadClientId: saved.uploadClientId || '',
      uploadRegisteredAtUtc: saved.uploadRegisteredAtUtc || null,
    };
    const savedIdentity = stableId(this.settings.deviceId) && stableId(this.settings.participantId);
    if (!stableId(this.settings.deviceId)) this.settings.deviceId = randomId('device');
    if (!stableId(this.settings.participantId)) this.settings.participantId = 'P-' + crypto.randomBytes(6).toString('hex');
    this.persisted = savedIdentity;
    this.savePromise = null;
    this.enrollmentPromise = null;
  }

  async persistSettings() {
    if (this.savePromise) return await this.savePromise;
    this.plugin.data.telemetry = this.settings;
    this.savePromise = this.plugin.saveQueued(this.plugin.data).then(() => {
      this.persisted = true;
    }).finally(() => {
      this.savePromise = null;
    });
    return await this.savePromise;
  }

  async ensurePersisted() {
    if (!this.persisted) await this.persistSettings();
  }

  async provide({ withToken = false } = {}) {
    await this.ensurePersisted();
    const token = withToken ? await this.ensureUploadCredential() : null;
    return {
      install_id: this.settings.deviceId,
      client_id: this.settings.uploadClientId,
      participant_id: this.settings.participantId,
      token,
    };
  }

  async ensureUploadCredential() {
    await this.ensurePersisted();
    if (validToken(this.settings.uploadToken) && validClientId(this.settings.uploadClientId))
      return this.settings.uploadToken;
    if (this.enrollmentPromise) return await this.enrollmentPromise;

    this.enrollmentPromise = (async () => {
      const response = await this.request({
        install_id: this.settings.deviceId,
        participant_id: this.settings.participantId,
        plugin_id: this.plugin.manifest.id,
        plugin_version: this.plugin.manifest.version,
      });
      if (!response || response.status < 200 || response.status >= 300)
        throw new Error('snapshot_identity_registration_http_' + (response?.status || 0));
      const token = response.json?.token;
      const clientId = response.json?.client_id;
      const participantId = response.json?.participant_id;
      if (!validToken(token) || !validClientId(clientId))
        throw new Error('snapshot_identity_registration_invalid_credential');
      this.settings.uploadToken = token;
      this.settings.uploadClientId = clientId;
      this.settings.uploadRegisteredAtUtc = new Date().toISOString();
      if (stableId(participantId)) this.settings.participantId = participantId;
      await this.persistSettings();
      return token;
    })();

    try {
      return await this.enrollmentPromise;
    } finally {
      this.enrollmentPromise = null;
    }
  }
}

module.exports = { SnapshotTelemetryIdentity, postRegistration };
