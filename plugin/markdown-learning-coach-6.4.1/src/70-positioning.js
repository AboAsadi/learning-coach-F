// ---- 70-positioning.js ----
function getStageAnchorRect(controller) {
  if (!controller || controller.isDestroyed) return null;
  if (controller.state.stage === 'EXERCISE') {
    const zone = controller.overlay?.el;
    const zr = zone?.getBoundingClientRect?.();
    if (zone?.hasClass?.('is-visible') && isRectVisible(zr)) return zr;
    const cursor = getCursorRect(controller.app);
    if (cursor) return cursor;
  }
  if (controller.state.stage === 'DEMO_RUNNING') {
    if (isRectVisible(controller.demoAnchorRect)) return controller.demoAnchorRect;
    const cursor = getCursorRect(controller.app);
    if (cursor) return cursor;
  }
  if (['DEMO_READY','DEMO_REVIEW','COMPLETE'].includes(controller.state.stage)) {
    const cursor = getCursorRect(controller.app);
    if (cursor) return cursor;
  }
  const editor = findActiveEditor();
  if (editor && isElementVisible(editor)) {
    const r = editor.getBoundingClientRect();
    const y = r.top + Math.min(110, Math.max(50, r.height * .22));
    return { left: r.left + r.width * .52, right: r.left + r.width * .52 + 4, top: y, bottom: y + 22, width: 4, height: 22 };
  }
  return null;
}

function collectProtectedRects(controller) {
  const out = [];
  const overlay = controller.overlay?.el;
  if (overlay && overlay.hasClass('is-visible')) out.push(expandRect(overlay.getBoundingClientRect(), 18));
  const tip = controller.overlay?.caretTip;
  if (tip && tip.hasClass('is-visible')) out.push(expandRect(tip.getBoundingClientRect(), 8));
  const cursor = getCursorRect(controller.app);
  if (cursor && (controller.state.stage === 'DEMO_RUNNING' || controller.state.stage === 'EXERCISE')) out.push(expandRect(cursor, 62));
  if (controller.demoAnchorRect && controller.state.stage === 'DEMO_RUNNING') out.push(expandRect(controller.demoAnchorRect, 72));
  return out.filter(isRectVisible);
}
function getCursorRect(app) {
  const view = getActiveMarkdownView(app); if (!view) return null;
  try {
    const cm = view.editor.cm;
    const off = view.editor.posToOffset(view.editor.getCursor());
    const r = cm?.coordsAtPos?.(off);
    if (r) return { left: r.left, right: r.right || r.left + 2, top: r.top, bottom: r.bottom, width: Math.max(2, (r.right || r.left + 2) - r.left), height: Math.max(18, r.bottom - r.top) };
  } catch (_) {}
  const line = document.querySelector('.workspace-leaf.mod-active .cm-activeLine');
  return line?.getBoundingClientRect?.() || null;
}
function buildCoachCandidates(w, h, vw, vh, target) {
  const m = 14, gap = 18, out = [];
  const leftSidebar = document.querySelector('.workspace-split.mod-left-split');
  const rightSidebar = document.querySelector('.workspace-split.mod-right-split');
  if (leftSidebar && isElementVisible(leftSidebar)) { const r = leftSidebar.getBoundingClientRect(); if (r.width >= w + 16) out.push({ left: r.left + 8, top: clamp((vh-h)/2, m, vh-h-m), kind: 'sidebar' }); }
  if (rightSidebar && isElementVisible(rightSidebar)) { const r = rightSidebar.getBoundingClientRect(); if (r.width >= w + 16) out.push({ left: r.right - w - 8, top: clamp((vh-h)/2, m, vh-h-m), kind: 'sidebar' }); }
  const editor = findActiveEditor();
  const content = document.querySelector('.workspace-leaf.mod-active .markdown-source-view .cm-content');
  if (editor && content) {
    const er = editor.getBoundingClientRect(), cr = content.getBoundingClientRect();
    if (cr.left - er.left >= w + gap) out.push({ left: cr.left - w - gap, top: clamp(cr.top + 18, m, vh-h-m), kind: 'editor-gutter' });
    if (er.right - cr.right >= w + gap) out.push({ left: cr.right + gap, top: clamp(cr.top + 18, m, vh-h-m), kind: 'editor-gutter' });
  }
  if (target) {
    out.push({ left: target.left - w - gap, top: target.top + target.height/2 - h/2, kind: 'left' });
    out.push({ left: target.right + gap, top: target.top + target.height/2 - h/2, kind: 'right' });
    out.push({ left: target.left + target.width/2 - w/2, top: target.top - h - gap, kind: 'top' });
    out.push({ left: target.left + target.width/2 - w/2, top: target.bottom + gap, kind: 'bottom' });
  }
  out.push({ left: m, top: m, kind: 'corner' });
  out.push({ left: vw - w - m, top: m, kind: 'corner' });
  out.push({ left: m, top: vh - h - m, kind: 'corner' });
  out.push({ left: vw - w - m, top: vh - h - m, kind: 'corner' });
  return out;
}
function overlapArea(a,b) { const x = Math.max(0, Math.min(a.right,b.right)-Math.max(a.left,b.left)); const y = Math.max(0, Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)); return x*y; }
function distancePenalty(a,b) { const ax=(a.left+a.right)/2, ay=(a.top+a.bottom)/2, bx=(b.left+b.right)/2, by=(b.top+b.bottom)/2; return Math.hypot(ax-bx, ay-by); }
function expandRect(r,p) { return { left:r.left-p, top:r.top-p, right:r.right+p, bottom:r.bottom+p, width:r.width+p*2, height:r.height+p*2 }; }
function clamp(v,min,max) { return Math.min(Math.max(v,min),max); }
function advanceCursor(pos,text) { const lines=text.split('\n'); return lines.length===1?{line:pos.line,ch:pos.ch+text.length}:{line:pos.line+lines.length-1,ch:lines[lines.length-1].length}; }

