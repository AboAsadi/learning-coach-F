// ---- 60-workspace-targeting.js ----
function getActiveMarkdownView(app) { return app.workspace.getActiveViewOfType(MarkdownView); }
function getActiveFile(app) { return getActiveMarkdownView(app)?.file || null; }
function activeLeafContent() { return document.querySelector('.workspace-leaf.mod-active .view-content') || document.querySelector('.workspace-leaf.mod-active'); }
function findActiveEditor() {
  return [...document.querySelectorAll('.workspace-leaf.mod-active .markdown-source-view .cm-editor, .workspace-leaf.mod-active .markdown-source-view .cm-scroller, .workspace-leaf.mod-active .markdown-source-view')].find(isElementVisible) || null;
}


function findActiveNoteTitleElement() {
  const activeLeaf = document.querySelector('.workspace-leaf.mod-active');
  if (!activeLeaf) return null;
  const selectors = [
    '.inline-title[contenteditable="true"]',
    '.inline-title',
    '.view-header-title[contenteditable="true"]',
    '.view-header-title',
    '.view-header-title-container'
  ];
  for (const selector of selectors) {
    const el = activeLeaf.querySelector(selector);
    if (el && isElementVisible(el)) return el;
  }
  return null;
}

function findFileTreeItem(path) {
  const explorer = findVisibleFileExplorer();
  if (!explorer || !path) return null;
  const esc = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(path) : path.replace(/"/g, '\\"');
  const direct = explorer.querySelector(`[data-path="${esc}"]`);
  if (direct) {
    const item = direct.closest('.nav-file, .nav-folder, .tree-item, [data-path]') || direct;
    return isElementVisible(item) ? item : null;
  }
  const name = path.split('/').pop()?.replace(/\.md$/i, '');
  const candidates = [...explorer.querySelectorAll('[data-path]')];
  const found = candidates.find(el => {
    const p = el.getAttribute('data-path') || '';
    const base = p.split('/').pop()?.replace(/\.md$/i, '');
    return p === path || (name && isFlexibleNameMatch(base, name));
  });
  if (!found) return null;
  const item = found.closest('.nav-file, .nav-folder, .tree-item, [data-path]') || found;
  return isElementVisible(item) ? item : null;
}

// A File Explorer leaf may exist in an inactive tab while Search is in front.
// Never infer "Files is open" merely from a hidden file-explorer DOM node.
function isExplorerTabSelected(root) {
  const leaf = root?.closest?.('.workspace-leaf');
  const tabs = leaf?.closest?.('.workspace-tabs');
  if (!tabs || !leaf) return true; // Single-leaf layouts have no tab switcher.
  const activeHeader = tabs.querySelector('.workspace-tab-header.is-active');
  if (!activeHeader) return true;
  // Prefer identity by paired header/leaf order in Obsidian's tab containers.
  const headers = [...tabs.querySelectorAll('.workspace-tab-header-container-inner > .workspace-tab-header')];
  const leaves = [...tabs.querySelectorAll('.workspace-tab-container > .workspace-leaf')];
  const selectedIndex = headers.indexOf(activeHeader);
  if (selectedIndex >= 0 && headers.length === leaves.length && leaves.length > 1) {
    return leaves[selectedIndex] === leaf;
  }
  // Some layouts expose the view type on the tab header instead.
  const headerType = activeHeader.getAttribute('data-type');
  if (headerType && headerType !== 'file-explorer') return false;
  const activeLeaf = tabs.querySelector('.workspace-tab-container > .workspace-leaf.mod-active');
  if (activeLeaf && activeLeaf !== leaf) return false;
  return true;
}
function isExplorerActuallyVisible(root) {
  if (!root || !isElementVisible(root)) return false;
  for (let node = root; node instanceof HTMLElement; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (node.hidden || node.getAttribute('aria-hidden') === 'true' ||
        node.classList.contains('is-hidden') || style.display === 'none' ||
        style.visibility === 'hidden' || style.opacity === '0') return false;
  }
  return isExplorerTabSelected(root);
}
function findVisibleFileExplorer() {
  const left = document.querySelector('.workspace-split.mod-left-split');
  if (!left) return null;
  const splitRect = left.getBoundingClientRect();
  if (left.classList.contains('is-sidedock-collapsed') || left.classList.contains('is-collapsed') || splitRect.width < 70) return null;
  const roots = [...left.querySelectorAll('.workspace-leaf-content[data-type="file-explorer"]')];
  return roots.find(isExplorerActuallyVisible) || null;
}
function isLeftSidebarOpen() {
  const split = document.querySelector('.workspace-split.mod-left-split');
  if (!split) return false;
  const r = split.getBoundingClientRect();
  const body = document.body;
  const collapsed = split.classList.contains('is-sidedock-collapsed') || split.classList.contains('is-collapsed') ||
    body.classList.contains('is-left-sidedock-collapsed') || body.classList.contains('is-left-sidebar-collapsed');
  return !collapsed && r.width > 70 && r.right > 20;
}
function findLeftSidebarToggle(wantOpen = true) {
  const phrases = wantOpen
    ? ['expand left sidebar','open left sidebar','show left sidebar','toggle left sidebar','باز کردن نوار کناری چپ','باز کردن نوار سمت چپ','نمایش نوار کناری چپ','تغییر وضعیت نوار کناری چپ']
    : ['collapse left sidebar','close left sidebar','hide left sidebar','بستن نوار کناری چپ','جمع کردن نوار سمت چپ'];
  const all = [...document.querySelectorAll('[aria-label], [data-tooltip-position]')];
  for (const el of all) {
    const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''}`.toLowerCase();
    if (phrases.some(p => label.includes(p.toLowerCase())) && isElementVisible(el)) return normalizeTargetElement(el);
  }
  for (const icon of ['panel-left-open','panel-left-close','panel-left']) {
    const svg = document.querySelector(`svg.lucide-${icon}, [data-icon="${icon}"]`);
    const btn = svg?.closest('.sidebar-toggle-button,.clickable-icon,button,[role="button"]');
    if (btn && isElementVisible(btn)) return normalizeTargetElement(btn);
  }
  const fallback = document.querySelector('.sidebar-toggle-button.mod-left, .workspace-ribbon .sidebar-toggle-button');
  return isElementVisible(fallback) ? normalizeTargetElement(fallback) : null;
}
function isFileExplorerOpener(el) {
  if (!(el instanceof HTMLElement)) return false;
  const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''} ${el.getAttribute('title') || ''} ${el.getAttribute('data-type') || ''}`.toLowerCase();
  const matchLabel = /(^|\W)(files|file explorer)(\W|$)/i.test(label) ||
    ['فایل‌ها','فایل ها','مرورگر فایل','کاوشگر فایل','file-explorer'].some(term => label.includes(term));
  const icon = el.querySelector('svg.lucide-files, svg.lucide-folder-open, svg.lucide-folder, [data-icon="files"]');
  return !!(matchLabel || icon);
}
function findFileExplorerOpener() {
  // If Search is the selected left tab, highlight the actual Files tab, not an old hidden view.
  const tabs = document.querySelectorAll('.workspace-split.mod-left-split .workspace-tab-header');
  for (const tab of tabs) {
    if (isElementVisible(tab) && isFileExplorerOpener(tab)) return tab;
  }
  // The left ribbon can also expose Files depending on theme/Obsidian version.
  const ribbon = document.querySelector('.workspace-ribbon.mod-left');
  if (ribbon) {
    for (const el of ribbon.querySelectorAll('.side-dock-ribbon-action, .clickable-icon, button, [role="button"]')) {
      const target = normalizeTargetElement(el);
      if (target && isElementVisible(target) && isFileExplorerOpener(target)) return target;
    }
  }
  return null; // No misleading spotlight when there is no reliable target.
}
function findExplorerToolbar(explorer = findVisibleFileExplorer()) {
  // Limit button targeting to the actual File Explorer header, never the whole Files view.
  if (!explorer) return null;
  return explorer.querySelector('.nav-header .nav-buttons-container, .nav-header, .nav-buttons-container');
}
function findExplorerAction(labels, icons) {
  const toolbar = findExplorerToolbar();
  if (!toolbar) return null;
  const normalizedLabels = labels.map(x => x.toLowerCase());
  const candidates = [...toolbar.querySelectorAll('button, .nav-action-button, .clickable-icon, [role="button"]')]
    .map(el => normalizeTargetElement(el))
    .filter((el, index, arr) => el && arr.indexOf(el) === index && isElementVisible(el) && toolbar.contains(el));
  let best = null;
  for (const el of candidates) {
    const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''} ${el.getAttribute('title') || ''}`.toLowerCase();
    const iconEl = el.querySelector('svg[class*="lucide-"], [data-icon]');
    const iconText = `${iconEl?.getAttribute?.('data-icon') || ''} ${iconEl?.getAttribute?.('class') || ''}`.toLowerCase();
    const labelMatch = normalizedLabels.some(x => label === x || label.includes(x));
    const iconMatch = icons.some(x => iconText.includes(`lucide-${x.toLowerCase()}`) || iconText.includes(`data-icon-${x.toLowerCase()}`) || iconText.trim() === x.toLowerCase());
    if (!labelMatch && !iconMatch) continue;
    const score = (labelMatch ? 100 : 0) + (iconMatch ? 60 : 0);
    if (!best || score > best.score) best = { el, score };
  }
  return best?.el || null;
}
function findNewNoteButton() {
  return findExplorerAction(
    ['new note','create new note','new file','یادداشت جدید','ساخت یادداشت','فایل جدید'],
    ['file-plus-2','file-plus','file-pen-line','square-pen']
  );
}
function findNewFolderButton() {
  return findExplorerAction(
    ['new folder','create new folder','پوشه جدید','ساخت پوشه'],
    ['folder-plus','folder-plus-2']
  );
}
function findFileNode(path) {
  const item = findFileTreeItem(path);
  if (!item) return null;
  const title = item.querySelector?.('.nav-file-title, .nav-folder-title, .tree-item-inner, .nav-file-title-content, .nav-folder-title-content');
  return title && isElementVisible(title) ? title : item;
}
function findModeToggle() {
  const leaf = document.querySelector('.workspace-leaf.mod-active'); if (!leaf) return null;
  const all = [...leaf.querySelectorAll('[aria-label], [data-tooltip], .view-action')];
  const phrases = ['edit','editing view','reading view','source mode','ویرایش','نمای خواندن','حالت منبع'];
  const found = all.find(el => phrases.some(p => `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''}`.toLowerCase().includes(p.toLowerCase())) && isElementVisible(el));
  return normalizeTargetElement(found);
}
function normalizeTargetElement(el) {
  if (!(el instanceof HTMLElement)) return null;
  return el.closest('button,.clickable-icon,.nav-action-button,.side-dock-ribbon-action,.sidebar-toggle-button,[role="button"]') || el;
}
function normalizeSpotlightRect(el, fallback) {
  const target = normalizeTargetElement(el);
  const r = target?.getBoundingClientRect?.();
  return isRectVisible(r) ? r : fallback;
}
function normalizeLearningName(value) {
  return String(value || '')
    .replace(/\.md$/i, '')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .toLowerCase()
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .replace(/[–—−ـ_]+/g, '-')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b0+(\d+)\b/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
function isFlexibleNameMatch(actual, expected) {
  const a = normalizeLearningName(actual), b = normalizeLearningName(expected);
  return !!a && a === b;
}

function isPlaceholderNoteName(name) {
  const n = normalizeLearningName(name);
  return !n || /^(untitled|بدون نام|یادداشت جدید|new note)( \d+)?$/.test(n);
}
function findFlexibleFolder(app, expected) {
  const folders = app.vault.getAllLoadedFiles?.().filter(x => x instanceof TFolder) || [];
  const matches = folders.filter(f => isFlexibleNameMatch(f.name, expected));
  return matches.length === 1 ? matches[0] : null;
}
function findFlexibleFile(app, expectedBase, parentPath = null) {
  const files = app.vault.getMarkdownFiles?.() || [];
  if (!parentPath) return null;
  const matches = files.filter(f => f.parent?.path === parentPath && isFlexibleNameMatch(f.basename, expectedBase));
  return matches.length === 1 ? matches[0] : null;
}

function isElementVisible(el) {
  if (!(el instanceof HTMLElement)) return false;
  const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
  return r.width > 2 && r.height > 2 && r.right > 0 && r.bottom > 0 && r.left < window.innerWidth && r.top < window.innerHeight && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
}
function isRectVisible(r) { return r && r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth; }

