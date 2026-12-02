import assert from 'node:assert/strict';
import { browser } from '@wdio/globals';

describe('Native File Recovery in the synthetic desktop profile', () => {
  it('identifies the available recovery store and configured interval', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    const info = await browser.executeObsidian(async ({ app }) => {
      const core = app.internalPlugins.plugins['file-recovery'];
      const instance = core?.instance;
      if (!instance) return { enabled: false };
      const db = await instance.db;
      const methods = new Set();
      for (const owner of [instance, Object.getPrototypeOf(instance)]) {
        for (const [name, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(owner))) {
          if (typeof descriptor.value === 'function' && /^[a-zA-Z0-9_]{1,60}$/.test(name)) {
            methods.add(name);
          }
        }
      }
      return {
        enabled: true,
        backups: Array.from(db.objectStoreNames).includes('backups'),
        settingsKeys: Object.keys(instance.options ?? instance.settings ?? {}).sort(),
        methods: [...methods].sort()
      };
    });
    console.log('SYNTHETIC_RECOVERY_RUNTIME ' + JSON.stringify(info));
    assert.equal(info.enabled, true);
    assert.equal(info.backups, true);
  });
});
