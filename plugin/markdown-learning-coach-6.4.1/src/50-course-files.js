// ---- 50-course-files.js ----
async function ensureSeedNotes(app, folderPath = COURSE_FOLDER, alive = () => true) {
  let folder = app.vault.getAbstractFileByPath(folderPath);
  if (!(folder instanceof TFolder)) {
    if (!alive()) return {};
    try { await app.vault.createFolder(folderPath); } catch (err) { if (!(app.vault.getAbstractFileByPath(folderPath) instanceof TFolder)) throw err; }
    folder = app.vault.getAbstractFileByPath(folderPath);
  }
  const bindings = {};
  const seeds = [
    [NOTES.retrieval, 'بازیابی فعال'], [NOTES.spacing, 'مرور فاصله‌دار'], [NOTES.links, 'اتصال مفاهیم']
  ];
  for (const [canonical, title] of seeds) {
    if (!alive()) break;
    const expectedBase = canonical.split('/').pop().replace(/\.md$/i, '');
    let existing = findFlexibleFile(app, expectedBase, folderPath);
    if (!existing) {
      const path = `${folderPath}/${expectedBase}.md`;
      try { existing = await app.vault.create(path, `${title}\n\n`); } catch (err) { existing = app.vault.getAbstractFileByPath(path); if (!(existing instanceof TFile)) throw err; }
    }
    if (existing instanceof TFile) bindings[canonical] = existing.path;
  }
  return bindings;
}

