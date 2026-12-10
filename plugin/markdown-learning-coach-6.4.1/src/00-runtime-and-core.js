// ---- 00-runtime-and-core.js ----
// Markdown Learning Coach 5.8.0 — smarter context targeting + adaptive guidance + celebration
const { Plugin, Component, ItemView, Notice, Modal, MarkdownView, TFile, TFolder, MarkdownRenderer, PluginSettingTab, Setting, setIcon } = require('obsidian');

const { normalizeState, normalizeSettings, createSaveQueue, remapPath, createExerciseSection, locateExercise, validateLesson, splitFences, DemoBuffer } = (() => { const module = { exports: {} };
'use strict';

// Pure helpers: no Obsidian, DOM, network, or filesystem dependency.
const STAGES = new Set(['QUESTION', 'CONTEXT', 'DEMO_READY', 'DEMO_RUNNING', 'DEMO_REVIEW', 'EXERCISE', 'COMPLETE', 'FINISHED']);
const DEFAULT_SETTINGS = { demoSpeed: 'slow', autoResume: true, fixedPosition: false, librarySide: 'right' };
const copy = value => JSON.parse(JSON.stringify(value));
const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const pathValue = value => typeof value === 'string' && value.length > 0 && !value.startsWith('/') && !value.split('/').includes('..') ? value : null;

function normalizeState(saved, defaults, lessonIds) {
  const input = record(saved), state = copy(defaults);
  state.active = input.active === true;
  state.lessonIndex = Number.isInteger(input.lessonIndex) && input.lessonIndex >= 0 && input.lessonIndex < lessonIds.length ? input.lessonIndex : 0;
  state.stage = STAGES.has(input.stage) ? input.stage : 'QUESTION';
  if (state.lessonIndex !== input.lessonIndex) state.stage = 'QUESTION';
  if (state.stage === 'DEMO_RUNNING') state.stage = 'DEMO_READY';
  for (const key of ['answers', 'demoDone', 'assisted']) {
    state[key] = Object.fromEntries(Object.entries(record(input[key])).filter(([id, value]) => lessonIds.includes(id) &&
      (key === 'answers' ? typeof value === 'string' : key === 'demoDone' ? typeof value === 'boolean' : Array.isArray(value)))
      .map(([id, value]) => [id, Array.isArray(value) ? value.filter(x => typeof x === 'string') : value]));
  }
  state.completed = [...new Set(Array.isArray(input.completed) ? input.completed.filter(id => lessonIds.includes(id)) : [])];
  state.bindings = Object.fromEntries(Object.entries(record(input.bindings)).filter(([key, value]) => pathValue(key) && pathValue(value)));
  state.courseFolderPath = pathValue(input.courseFolderPath);
  // Legacy v5.7 candidate paths were inferred heuristically; never migrate them into a write target.
  state.candidateVerified = input.candidateVerified === true;
  state.createdCandidate = state.candidateVerified ? pathValue(input.createdCandidate) : null;
  state.candidateVerified = !!state.createdCandidate;
  const ex = record(input.exercise);
  if (ex.lessonId === lessonIds[state.lessonIndex] && pathValue(ex.notePath)) {
    state.exercise = { lessonId: ex.lessonId, notePath: ex.notePath, start: Number.isInteger(ex.start) && ex.start >= 0 ? ex.start : 0,
      anchor: typeof ex.anchor === 'string' && ex.anchor.length <= 2048 ? ex.anchor : null };
  }
  if (state.stage === 'EXERCISE' && !state.exercise) state.stage = 'CONTEXT';
  return state;
}

function normalizeSettings(value) {
  const v = record(value);
  return { demoSpeed: ['slow', 'normal', 'instant'].includes(v.demoSpeed) ? v.demoSpeed : 'slow',
    autoResume: typeof v.autoResume === 'boolean' ? v.autoResume : true,
    fixedPosition: typeof v.fixedPosition === 'boolean' ? v.fixedPosition : false,
    researchEnabled: typeof v.researchEnabled === 'boolean' ? v.researchEnabled : true,
    librarySide: v.librarySide === 'left' ? 'left' : 'right' };
}

// Every write owns an immutable snapshot and runs after the previous one.
function createSaveQueue(save) {
  let tail = Promise.resolve();
  return value => {
    const snapshot = copy(value);
    const pending = tail.catch(() => {}).then(() => save(snapshot));
    tail = pending;
    return pending;
  };
}

function remapPath(path, oldPath, newPath, folder = false) {
  if (typeof path !== 'string') return path;
  if (path === oldPath) return newPath;
  return folder && path.startsWith(`${oldPath}/`) ? newPath + path.slice(oldPath.length) : path;
}

function createExerciseSection(content, lesson) {
  let number = 1, anchor;
  do { anchor = `## تمرین ${number++} · ${lesson.title}\n\n`; } while (content.includes(anchor));
  const addition = (content.endsWith('\n\n') || !content ? '' : content.endsWith('\n') ? '\n' : '\n\n') + anchor;
  return { addition, anchor, start: content.length + addition.length };
}

function locateExercise(content, exercise) {
  if (!exercise?.anchor) return { valid: false, reason: 'legacy' };
  // Line endings can change when syncing notes between operating systems.
  const anchor = content.includes(exercise.anchor) ? exercise.anchor : exercise.anchor.replace(/\n/g, '\r\n');
  const at = content.indexOf(anchor);
  if (at < 0 || content.indexOf(anchor, at + 1) !== -1 || (at > 0 && content[at - 1] !== '\n')) return { valid: false, reason: 'anchor' };
  if (!stripComments(content).includes(anchor) || splitFences(content.slice(0, at)).openFence) return { valid: false, reason: 'formatting' };
  const start = at + anchor.length;
  // Later coach sections cannot count as the learner's answer.
  const tail = content.slice(start);
  const end = tail.search(/^## (?:نمونه · |تمرین \d+ · )/m);
  return { valid: true, start, text: end < 0 ? tail : tail.slice(0, end), end: end < 0 ? content.length : start + end };
}

function stripComments(text) {
  return text.replace(/<!--[\s\S]*?(?:-->|$)/g, '').replace(/%%[\s\S]*?(?:%%|$)/g, '');
}
function splitFences(text) {
  let fence = null, body = [], prose = [], blocks = [];
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const open = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (!fence && open && !(open[1][0] === '`' && open[2].includes('`'))) {
      fence = open[1]; body = []; prose.push(''); continue;
    }
    if (fence) {
      const close = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
      if (close && close[1][0] === fence[0] && close[1].length >= fence.length) {
        blocks.push(body.join('\n')); fence = null;
      } else body.push(line);
      prose.push('');
    } else prose.push(/^(?: {4}|\t)/.test(line) ? '' : line);
  }
  return { prose: prose.join('\n'), blocks, openFence: fence };
}
function withoutInlineCode(text) { return text.replace(/(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g, ''); }
function unescapedMarkup(text) { return text.replace(/\\[!"#$%&'()*+,\-./:;<=>?@[\]\\^_`{|}~]/g, '\uFFFD'); }
function hasQuestion(text) {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const callout = lines[i].match(/^ {0,3}>[ \t]*\[!question\][+-]?(?:[ \t]+(.*))?$/i);
    if (!callout) continue;
    let body = callout[1] || '';
    for (let j = i + 1; j < lines.length && /^ {0,3}>/.test(lines[j]); j++) body += '\n' + lines[j].replace(/^ {0,3}>[ \t]?/, '');
    if (/[?؟]/.test(body) && /[\p{L}\p{N}]/u.test(body)) return true;
  }
  return false;
}
function tableCells(line) {
  let clean = line.trim();
  if (!clean.includes('|')) return null;
  if (clean.startsWith('|')) clean = clean.slice(1);
  if (clean.endsWith('|') && !clean.endsWith('\\|')) clean = clean.slice(0, -1);
  return clean.split(/(?<!\\)\|/).map(cell => cell.trim());
}
function hasTable(text) {
  const lines = text.split('\n');
  for (let i = 1; i + 1 < lines.length; i++) {
    const head = tableCells(lines[i - 1]), sep = tableCells(lines[i]), row = tableCells(lines[i + 1]);
    if (head?.length >= 2 && sep?.length === head.length && row?.length === head.length &&
        head.every(Boolean) && sep.every(cell => /^:?-{2,}:?$/.test(cell)) &&
        row.every(Boolean) && !row.every(cell => /^:?-+:?$/.test(cell))) return true;
  }
  return false;
}
function hasFootnote(text) {
  const definitions = [...text.matchAll(/^ {0,3}\[\^([^\]\s]+)\]:[ \t]*\S.*$/gm)].map(match => match[1]);
  const prose = text.replace(/^ {0,3}\[\^[^\]\s]+\]:.*$/gm, '');
  return [...prose.matchAll(/\[\^([^\]\s]+)\](?!:)/g)].some(match => definitions.includes(match[1]));
}
function hasInternalLink(text) {
  return [...text.matchAll(/(^|[^!\[])\[\[([^\[\]\n]+)\]\]/gm)].some(match => match[2].split('|')[0].trim().length > 0);
}
function hasExternalLink(text) {
  return [...text.matchAll(/(^|[^!])\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/gm)].some(match => {
    if (!match[2].trim()) return false;
    try { const url = new URL(match[3]); return url.protocol === 'https:' && !!url.hostname; } catch { return false; }
  });
}
function validateLesson(id, input) {
  const raw = String(input || '').replace(/\r\n?/g, '\n');
  const parsed = splitFences(stripComments(raw));
  const text = unescapedMarkup(withoutInlineCode(parsed.prose));
  const h2 = () => /^ {0,3}##[ \t]+[^\s#].*$/m.test(text);
  const bullets = () => (text.match(/^ {0,3}[-*+][ \t]+(?!\[[^\]\n]\])\S.*$/gm) || []).length;
  const ordered = () => (text.match(/^ {0,3}[0-9]{1,9}[.)][ \t]+\S.*$/gm) || []).length;
  const tasks = () => (text.match(/^ {0,3}[-*+][ \t]+\[[ xX]\][ \t]+\S.*$/gm) || []).length;
  const ok = (complete, next) => ({ complete, next: complete ? 'ساختار تمرین درست است؛ ادامه را بزن.' : next });
  switch (id) {
    case 'intro': return ok(text.trim().length >= 12, 'یک جمله درباره هدف یادگیری‌ات بنویس.');
    case 'note': return ok(text.replace(/[#>*_`\-]/g, '').trim().length >= 8, 'یک موضوع واقعی برای یادگیری بنویس.');
    case 'headings': return ok(h2(), 'یک خط با ##، فاصله و عنوان بساز.');
    case 'emphasis': {
      const bold = /(^|[^*])\*\*[^*\s](?:[^*\n]*[^*\s])?\*\*(?!\*)|(^|[^\p{L}\p{N}_])__[^_\s](?:[^_\n]*[^_\s])?__(?![\p{L}\p{N}_])/mu;
      const rest = text.replace(/\*\*[^*\n]+\*\*|__[^_\n]+__/g, ' ');
      const italic = /(^|[^*])\*[^*\s](?:[^*\n]*[^*\s])?\*(?!\*)|(^|[^\p{L}\p{N}_])_[^_\s](?:[^_\n]*[^_\s])?_(?![\p{L}\p{N}_])/mu;
      return ok(bold.test(text) && italic.test(rest), 'یک عبارت Bold و یک عبارت جداگانه Italic بساز.');
    }
    case 'bullets': { const count = bullets(); return ok(count >= 3, `سه Bullet با متن لازم است؛ اکنون ${count} مورد داری.`); }
    case 'ordered': return ok(ordered() >= 3, 'سه مرحله با ارقام انگلیسی، نقطه یا پرانتز و فاصله بساز.');
    case 'self-explain': return ok(/^ {0,3}>[ \t]+(?!\[!).{12,}$/m.test(text), 'یک جمله از خودت پس از > و فاصله بنویس.');
    case 'question-callout': return ok(hasQuestion(text), 'داخل همان Question Callout، سؤال دارای متن و ؟ بنویس.');
    case 'spacing': { const count = tasks(); return ok(count >= 3, `سه Task با متن لازم است؛ اکنون ${count} مورد داری.`); }
    case 'table': return ok(hasTable(parsed.prose), 'سربرگ، جداکننده و یک ردیف داده با تعداد ستون یکسان بساز.');
    case 'links': return ok(hasInternalLink(text), 'یک لینک [[نام مفهوم]] با مقصد غیرخالی بساز.');
    case 'source-link': return ok(hasExternalLink(text), 'یک عنوان غیرخالی و آدرس معتبر با https بساز.');
    case 'footnote': return ok(hasFootnote(text), 'هم ارجاع داخل متن و هم تعریف غیرخالی با همان شناسه لازم است.');
    case 'code': return ok(/(^|[^`])(`+)(?!`)[^\n]+?\2(?!`)/m.test(unescapedMarkup(parsed.prose)) && parsed.blocks.some(block => block.trim()), 'یک Inline Code و یک بلوک بسته با محتوای غیرخالی بساز.');
    case 'final': {
      const checks = [[h2(), 'H2 با عنوان'], [hasQuestion(text), 'Question Callout با سؤال'], [tasks() >= 1, 'Task با متن'], [hasInternalLink(text), 'Internal Link با مقصد']];
      const missing = checks.filter(([passed]) => !passed).map(([, label]) => label);
      return ok(!missing.length, `هنوز لازم است: ${missing.join('، ')}.`);
    }
    default: return ok(false, 'این درس شناخته نشد.');
  }
}

// A small in-memory editor drives the typewriter. It never writes to the vault.
class DemoBuffer {
  constructor(onChange = () => {}) { this.value = ''; this.cursor = { line: 0, ch: 0 }; this.selection = null; this.onChange = onChange; this._endValue = ''; this._endPosition = { line: 0, ch: 0 }; }
  getValue() { return this.value; }
  getCursor() { return { ...this.cursor }; }
  posToOffset(pos) { const lines = this.value.split('\n'); return lines.slice(0, pos.line).reduce((sum, line) => sum + line.length + 1, 0) + pos.ch; }
  offsetToPos(offset) { const lines = this.value.slice(0, offset).split('\n'); return { line: lines.length - 1, ch: lines.at(-1).length }; }
  replaceRange(text, pos) {
    // The typewriter normally appends at the known document end. Avoid splitting
    // the entire accumulated demo twice for every character. All other edits
    // retain the original coordinate conversion, including unusual positions.
    const end = this._endPosition;
    if (typeof text === 'string' && this.value === this._endValue && end &&
        pos.line === end.line && pos.ch === end.ch) {
      this.value += text;
      const lines = text.split('\n');
      this.cursor = lines.length === 1
        ? { line: end.line, ch: end.ch + text.length }
        : { line: end.line + lines.length - 1, ch: lines.at(-1).length };
      this._endValue = this.value;
      this._endPosition = { ...this.cursor };
    } else {
      const at = this.posToOffset(pos);
      this.value = this.value.slice(0, at) + text + this.value.slice(at);
      this.cursor = this.offsetToPos(at + text.length);
      this._endValue = null;
      this._endPosition = null;
      if (typeof text === 'string' && at + text.length === this.value.length) {
        this._endValue = this.value;
        this._endPosition = { ...this.cursor };
      }
    }
    this.selection = null;
    this.onChange(this);
  }
  setCursor(pos) { this.cursor = { ...pos }; this.selection = null; this.onChange(this); }
  setSelection(start, end) { this.cursor = { ...end }; this.selection = [this.posToOffset(start), this.posToOffset(end)]; this.onChange(this); }
  getRange(start, end) { return this.value.slice(this.posToOffset(start), this.posToOffset(end)); }
}

module.exports = { DEFAULT_SETTINGS, normalizeState, normalizeSettings, createSaveQueue, remapPath, createExerciseSection,
  locateExercise, validateLesson, splitFences, DemoBuffer };

return module.exports; })();

const COURSE_FOLDER = 'آموزش Markdown';
const NOTES = {
  structure: `${COURSE_FOLDER}/آموزش 01 - ساختار متن.md`,
  retrieval: `${COURSE_FOLDER}/آموزش 02 - بازیابی فعال.md`,
  spacing: `${COURSE_FOLDER}/آموزش 03 - مرور فاصله‌دار.md`,
  links: `${COURSE_FOLDER}/آموزش 04 - اتصال مفاهیم.md`,
  final: `${COURSE_FOLDER}/سؤال‌های مرور من.md`,
};

const DEFAULT_STATE = {
  active: false,
  lessonIndex: 0,
  stage: 'QUESTION',
  answers: {},
  completed: [],
  demoDone: {},
  exercise: null,
  createdCandidate: null,
  candidateVerified: false,
  assisted: {},
  bindings: {},
  courseFolderPath: null,
};

