// Starts local event recording after Obsidian's workspace is ready.
function initializeStudy(plugin) {
  if (plugin.unloading || plugin.study) return;
  try {
    const base = plugin.app.vault.adapter.getBasePath();
    if (!base) throw new Error('study_local_vault_path_unavailable');
    const study = new CoachStudy.Study(base, window.localStorage);
    plugin.study = study;
    study.start(plugin.app);
  } catch (error) {
    plugin.study?.stop(false);
    console.error('[Learning Coach] Automatic activity logging did not start.', error);
    new Notice('ثبت خودکار فعالیت شروع نشد؛ فضای ذخیره‌سازی محلی و وضعیت والت را بررسی کن.');
  }
}
