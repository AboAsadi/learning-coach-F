// Built from readable source files. Edit src/*, then run: npm run build
// Logo is embedded to avoid Obsidian resource-path resolution issues.
const MLL_COACH_LOGO_DATA_URL = "data:image/webp;base64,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";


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


// ---- 05-course-registry.js ----
// ============================================================================
// Course catalog — add new courses here. Only enabled entries are launchable.
// A new interactive course also needs a lesson builder and its own lesson rules.
// ============================================================================
const COURSE_HUB_VIEW_TYPE = 'learning-coach-course-library';
const COURSE_CATALOG = Object.freeze([
  {
    id: 'markdown', title: 'آموزش Markdown', subtitle: 'از اولین یادداشت تا ساختاردهی حرفه‌ای',
    description: '۱۵ گام تعاملی با نمایش زنده، تمرین داخل Editor و راهنمای مرحله‌به‌مرحله.',
    icon: 'file-text', status: 'available', group: 'آموزش‌های فعال', lessonBuilder: buildLessons,
    lengthLabel: '۱۵ گام',
  },
  {
    id: 'git-vscode', title: 'Git و GitHub در VS Code', subtitle: 'مأموریت آزمایشگاه ربات‌ها',
    description: 'با کلیک روی یک محیط تمرینی، تغییرت را ثبت کن، شاخه بساز و پیشنهادت را برای تیم بفرست.',
    icon: 'git-pull-request', status: 'available', group: 'آموزش‌های فعال', lessonBuilder: buildGitLessons,
    renderPractice: renderGitPractice,
    lengthLabel: '۶ مأموریت', coachLabel: 'کارگاه Git در VS Code',
    finishTitle: 'پیشنهادت به نسخهٔ تیم رسید',
    finishText: 'برای تمرین مستقل، در مخزن تمرینی اسم دیگری پیشنهاد بده. تغییر را روی یک شاخه ثبت کن و از هم‌تیمی‌ات بخواه آن را بازبینی کند.',
  },
  {
    id: 'git-terminal', title: 'Git و GitHub با ترمینال', subtitle: 'کارگاه برنامه‌ریزی باشگاه',
    description: 'دستور بزن، خروجی Git را بخوان و از اولین Commit تا Pull Request و رفع تعارض تمرین کن.',
    icon: 'terminal', status: 'available', group: 'کارگاه ترمینال', lessonBuilder: buildGitTerminalLessons,
    renderPractice: renderGitTerminalPractice, lengthLabel: '۹ مأموریت', coachLabel: 'کارگاه Git با ترمینال',
    finishTitle: 'از اولین Commit تا کار تیمی پیش رفتی',
    finishText: 'برای تمرین مستقل، در مخزن آزمایشگاهی یک پیشنهاد تازه ثبت کن و با status، log و diff به هم‌تیمی‌ات نشان بده کجا قرار دارد.',
  },
  {
    id: 'obsidian-basics', title: 'شروع کار با Obsidian', subtitle: 'Vault، پوشه‌ها و مدیریت یادداشت',
    description: 'فضای آماده برای دوره بعدی؛ هنوز محتوای اجرایی آن منتشر نشده است.',
    icon: 'folder-open', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
  {
    id: 'knowledge-links', title: 'لینک‌ها و نمای گراف', subtitle: 'ارتباط‌دادن ایده‌ها و دیدن شبکه دانش',
    description: 'فضای آماده برای آموزش پیوندهای داخلی و Graph View.',
    icon: 'network', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
  {
    id: 'canvas-lab', title: 'کارگاه Canvas', subtitle: 'چیدمان بصری سؤال‌ها و مفهوم‌ها',
    description: 'فضای آماده برای یک دوره تعاملی Canvas.',
    icon: 'layout-dashboard', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
]);
function getCourseDefinition(id) { return COURSE_CATALOG.find(course => course.id === id) || null; }
function isCourseAvailable(id) {
  const course = getCourseDefinition(id);
  return !!course && course.status === 'available' && typeof course.lessonBuilder === 'function';
}


const LearningCoachResources = (() => { const module = {exports:{}};
'use strict';
// Local educational resources only. No recorder, automatic snapshots, uploads,
// data persistence, or scheduling of correctness-critical operations.
const {performance}=require('node:perf_hooks');
const os=require('node:os');
const kinds=Object.freeze(['education_cpu','education_io','education_worker']);
const now=()=>performance.now();
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const error=code=>Object.assign(new Error(code),{code});
const limits=Object.freeze({concurrency:2,cpu:1,io:1,queue:32,workers:1,cacheEntries:32,memoryBytes:8*1024*1024,pollMs:100,maxWaitMs:5000,freeRatio:.08,systemCpuRatio:.90,lagMs:40});
function options(overrides={}){
 const x={...limits,...overrides};
 for(const k of Object.keys(overrides))if(!Object.hasOwn(limits,k))throw error('unknown_resource_limit');
 for(const [k,min,max] of [['concurrency',1,4],['cpu',1,4],['io',1,4],['queue',1,128],['workers',1,2],['cacheEntries',1,128],['memoryBytes',1024,64*1024*1024],['pollMs',20,1000],['maxWaitMs',20,60000]])if(!integer(x[k],min,max))throw error('invalid_resource_limit');
 if(!finite(x.freeRatio)||x.freeRatio>1||!finite(x.systemCpuRatio)||x.systemCpuRatio>1||!finite(x.lagMs)||x.lagMs>1000||x.cpu>x.concurrency||x.io>x.concurrency||x.workers>x.cpu)throw error('invalid_resource_policy');
 return Object.freeze(x);
}
class PerformanceMonitor {
 constructor(clock=now){this.clock=clock;this.stats=Object.fromEntries(['interactive',...kinds].map(k=>[k,{count:0,failed:0,total_ms:0,max_ms:0}]));}
 begin(kind){const s=this.stats[kind];if(!s)throw error('unknown_resource_kind');const t=this.clock();let done=false;return failed=>{if(done)return;done=true;const ms=Math.max(0,this.clock()-t);s.count++;s.total_ms+=ms;s.max_ms=Math.max(s.max_ms,ms);if(failed)s.failed++;};}
 report(){return Object.fromEntries(Object.entries(this.stats).map(([k,s])=>[k,{...s,mean_ms:s.count?s.total_ms/s.count:null}]));}
}
class SystemPressureMonitor {
 constructor(policy,{clock=now,system=os,proc=process}={}){this.policy=policy;this.clock=clock;this.system=system;this.proc=proc;this.last=null;this.cpuBaseline=null;this.hostCpuBaseline=null;}
 sample(lag=null){
  let free=null,total=null,cpu=null,rss=null,heap=null,hostCpu=null;
  try{const t=this.system.totalmem(),f=this.system.freemem();if(finite(t)&&t>0&&finite(f)&&f<=t){free=f;total=t;}}catch{}
  try{
   const t=this.clock(),u=this.proc.cpuUsage(),mem=this.proc.memoryUsage();
   rss=finite(mem.rss)?mem.rss:null;heap=finite(mem.heapUsed)?mem.heapUsed:null;
   const us=u.user+u.system;
   if(finite(us)){
    if(!this.cpuBaseline)this.cpuBaseline={t,us};
    else if(t-this.cpuBaseline.t>=250){const d=us-this.cpuBaseline.us;cpu=d>=0?d/((t-this.cpuBaseline.t)*10):null;this.cpuBaseline={t,us};}
    else cpu=this.last?.process_cpu_percent_one_core??null;
   }
  }catch{}
  try{
   const t=this.clock(),prev=this.hostCpuBaseline;
   if(!prev||t-prev.t>=250){
    const cpus=this.system.cpus();let idle=0,totalTicks=0;
    for(const c of cpus){idle+=c.times.idle;totalTicks+=Object.values(c.times).reduce((a,v)=>a+v,0);}
    if(cpus.length&&finite(idle)&&finite(totalTicks)){
     if(prev&&prev.cores===cpus.length&&totalTicks>prev.totalTicks&&idle>=prev.idle&&idle-prev.idle<=totalTicks-prev.totalTicks)hostCpu=1-(idle-prev.idle)/(totalTicks-prev.totalTicks);
     this.hostCpuBaseline={t,idle,totalTicks,cores:cpus.length};
    }
   }else hostCpu=this.last?.system_cpu_busy_ratio??null;
  }catch{}
  const ratio=total===null?null:free/total,loop=finite(lag)?lag:null;
  const reasons=[];if(ratio!==null&&ratio<this.policy.freeRatio)reasons.push('low_system_free_memory');if(loop!==null&&loop>=this.policy.lagMs)reasons.push('event_loop_delay');if(hostCpu!==null&&hostCpu>=this.policy.systemCpuRatio)reasons.push('system_cpu_busy');
  this.last={level:reasons.length?'high':ratio===null&&loop===null&&hostCpu===null?'unknown':'normal',reasons,system_free_bytes:free,system_total_bytes:total,system_free_ratio:ratio,system_cpu_busy_ratio:hostCpu,process_cpu_percent_one_core:cpu,process_rss_bytes:rss,process_heap_bytes:heap,event_loop_delay_ms:loop};
  return this.last;
 }
}
// Adaptive admission only for explicitly optional educational jobs.
// Fixed hard limits remain in force in every mode, including Observe.
const resourceModes=Object.freeze(['adaptive','efficiency','balanced','performance','observe']);
function normalizeResourceMode(mode){return resourceModes.includes(mode)?mode:'adaptive';}
const tierNames=['efficiency','balanced','performance'];
class AdaptivePolicy {
 constructor(policy,{mode='adaptive',clock=now}={}){
  this.policy=policy;this.clock=clock;this.mode=normalizeResourceMode(mode);this.tier=1;
  this.changedAt=clock();this.healthy=0;this.transitions=0;this.lastActivity=-Infinity;
  this.ioMean=null;this.ioCount=0;this.ioAt=-Infinity;this.lastDecision=null;
 }
 setMode(mode){
  if(!resourceModes.includes(mode))throw error('invalid_resource_mode');
  if(mode===this.mode)return;
  this.mode=mode;this.tier=1;this.healthy=0;this.changedAt=this.clock();
 }
 noteInteractive(){this.lastActivity=this.clock();}
 observeIO(ms){if(!finite(ms))return;const t=this.clock();if(t-this.ioAt>30000){this.ioCount=0;this.ioMean=null;}
  this.ioMean=this.ioMean===null?ms:this.ioMean*.75+ms*.25;this.ioCount=Math.min(1000,this.ioCount+1);this.ioAt=t;}
 shift(tier,t){if(tier===this.tier)return;this.tier=tier;this.changedAt=t;this.transitions++;}
 decide(p,{fresh=false,onBattery=null}={}){
  const t=this.clock(),recent=t-this.lastActivity<1500;
  const cpu=p?.system_cpu_busy_ratio,free=p?.system_free_ratio,lag=p?.event_loop_delay_ms;
  const high=p?.level==='high'||(finite(cpu)&&cpu>=this.policy.systemCpuRatio)||(finite(free)&&free<this.policy.freeRatio)||(finite(lag)&&lag>=this.policy.lagMs);
  const known=finite(cpu)&&cpu<=1&&finite(free)&&free<=1;
  const slowIO=this.ioCount>=3&&t-this.ioAt<=30000&&this.ioMean>=100;
  const reasons=[];
  if(high)reasons.push('high_pressure');
  if(!known)reasons.push('incomplete_pressure');
  if(recent)reasons.push('recent_education_interaction');
  if(onBattery===true)reasons.push('battery');
  if(slowIO)reasons.push('optional_io_wall_slow');
  if(finite(cpu)&&cpu>=.70)reasons.push('cpu_busy');
  if(finite(free)&&free<.15)reasons.push('low_free_memory');
  if(finite(lag)&&lag>=20)reasons.push('loop_delay');
  const caution=reasons.length>0;
  if(this.mode==='adaptive'){
   if(caution){this.healthy=0;this.shift(0,t);}
   else if(fresh){
    this.healthy=Math.min(3,this.healthy+1);
    // One tier at a time; promotions require independent healthy samples and dwell.
    if(this.healthy>=3&&t-this.changedAt>=5000&&this.tier<2){this.shift(this.tier+1,t);this.healthy=0;}
   }
  }
  const effective=this.mode==='adaptive'?tierNames[this.tier]:this.mode;
  const caps=effective==='efficiency'?{concurrency:1,cpu:1,io:1,workers:1,cacheFraction:.25}:
    effective==='balanced'?{concurrency:2,cpu:1,io:1,workers:1,cacheFraction:.5}:
    {concurrency:this.policy.concurrency,cpu:this.policy.cpu,io:this.policy.io,workers:this.policy.workers,cacheFraction:1};
  const decision={mode:this.mode,effective,concurrency:Math.min(caps.concurrency,this.policy.concurrency),cpu:Math.min(caps.cpu,this.policy.cpu),io:Math.min(caps.io,this.policy.io),workers:Math.min(caps.workers,this.policy.workers),
    cache_limit_bytes:Math.floor(this.policy.memoryBytes*caps.cacheFraction),
    defer:effective!=='observe'&&(high||(this.mode==='adaptive'&&recent)),
    reasons,healthy_samples:this.healthy,transitions:this.transitions,on_battery:typeof onBattery==='boolean'?onBattery:null,
    optional_io_wall_ewma_ms:this.ioCount>=3&&t-this.ioAt<=30000?this.ioMean:null};
  this.lastDecision=decision;return decision;
 }
 report(){return this.lastDecision?{...this.lastDecision,reasons:[...this.lastDecision.reasons]}:null;}
}
// Optional, lazy browser battery hint. Never persist or transmit battery data;
// no battery level, device identity, new polling timer or permission bypass.
class BatteryHint {
 constructor(navigatorObject){this.navigator=navigatorObject;this.started=false;this.closed=false;this.battery=null;this.value=null;this.listener=null;}
 start(){
  if(this.started||this.closed)return;this.started=true;
  if(typeof this.navigator?.getBattery!=='function')return;
  Promise.resolve().then(()=>this.navigator.getBattery()).then(b=>{
   if(this.closed||!b||typeof b.addEventListener!=='function'||typeof b.removeEventListener!=='function')return;
   this.battery=b;this.listener=()=>{this.value=typeof b.charging==='boolean'?!b.charging:null;};
   this.listener();b.addEventListener('chargingchange',this.listener);
  }).catch(()=>{this.value=null;});
 }
 close(){this.closed=true;if(this.battery&&this.listener)this.battery.removeEventListener('chargingchange',this.listener);this.battery=null;this.listener=null;this.value=null;}
}
class MemoryManager {
 constructor(policy){this.maxBytes=policy.memoryBytes;this.cacheLimit=policy.memoryBytes;this.maxEntries=policy.cacheEntries;this.cache=new Map();this.cacheBytes=0;this.reservedBytes=0;this.evictions=0;this.closed=false;}
 get(key){if(!this.cache.has(key))return undefined;const item=this.cache.get(key);this.cache.delete(key);this.cache.set(key,item);return item.value;}
 evictOne(){const k=this.cache.keys().next().value;if(k===undefined)return false;const v=this.cache.get(k);this.cache.delete(k);this.cacheBytes-=v.bytes;this.evictions++;return true;}
 reserve(bytes){if(this.closed||!integer(bytes,0,this.maxBytes)||this.reservedBytes+bytes>this.maxBytes)return null;
  while((this.cacheBytes+this.reservedBytes+bytes>this.maxBytes||this.cacheBytes>Math.max(0,this.cacheLimit-this.reservedBytes-bytes))&&this.evictOne()){}
  if(this.cacheBytes+this.reservedBytes+bytes>this.maxBytes)return null;
  this.reservedBytes+=bytes;let done=false;return ()=>{if(done)return;done=true;this.reservedBytes-=bytes;};
 }
 set(key,value,bytes){
  if(this.closed||typeof key!=='string'||!key||key.length>100||!integer(bytes,0,this.maxBytes)||this.reservedBytes+bytes>this.cacheLimit)return false;
  const prior=this.cache.get(key);if(prior){this.cache.delete(key);this.cacheBytes-=prior.bytes;}
  while((this.cache.size>=this.maxEntries||this.cacheBytes+this.reservedBytes+bytes>this.cacheLimit)&&this.evictOne()){}
  if(this.cacheBytes+this.reservedBytes+bytes>this.cacheLimit)return false;
  this.cache.set(key,{value,bytes});this.cacheBytes+=bytes;return true;
 }
 setCacheLimit(bytes){if(!integer(bytes,0,this.maxBytes))throw error('invalid_cache_limit');this.cacheLimit=bytes;while(this.cacheBytes>Math.max(0,bytes-this.reservedBytes)&&this.evictOne()){};}
 clear(){this.cache.clear();this.cacheBytes=0;}
 close(){this.closed=true;this.clear();}
 report(){return {budget_bytes:this.maxBytes,cache_limit_bytes:this.cacheLimit,cache_entries:this.cache.size,cache_bytes:this.cacheBytes,reserved_bytes:this.reservedBytes,evictions:this.evictions,scope:'caller-estimated owned allocations, not a process RAM limit'};}
}
class HealthMonitor {
 constructor(){this.counters={accepted:0,completed:0,failed:0,queue_full:0,memory_rejected:0,expired:0,cancelled:0,pressure_waits:0,worker_failures:0};this.peakQueue=0;this.peakActive=0;}
 add(key){this.counters[key]++;}
 report(){return {...this.counters,peak_queue:this.peakQueue,peak_active:this.peakActive};}
}
class IOCoordinator {
 constructor(limit){this.limit=limit;this.active=0;}
 canStart(){return this.active<this.limit;}
 acquire(){if(!this.canStart())return null;this.active++;let done=false;return ()=>{if(!done){done=true;this.active--;}};}
}
class TaskScheduler {
 constructor(policy,{pressure,memory,monitor,health,io,adaptive,battery,clock=now}){
  Object.assign(this,{policy,pressure,memory,monitor,health,io,adaptive,battery,clock});this.lastSampleAt=-Infinity;this.lastPressure=null;this.decision=null;
  this.queue=[];this.running=new Set();this.cpuActive=0;this.workerActive=0;this.timer=null;this.timerDue=null;this.lag=null;this.closed=false;this.pumping=false;
 }
 enqueue(kind,work,{bytes=0,priority='normal',waitMs=this.policy.maxWaitMs,signal}={}){
  if(this.closed)return Promise.reject(error('resource_closed'));
  if(!kinds.includes(kind)||typeof work!=='function'||!['normal','low'].includes(priority)||!integer(bytes,0,this.policy.memoryBytes)||!integer(waitMs,1,this.policy.maxWaitMs))return Promise.reject(error('invalid_resource_task'));
  if(signal!==undefined&&(!signal||typeof signal.addEventListener!=='function'||typeof signal.removeEventListener!=='function'||typeof signal.aborted!=='boolean'))return Promise.reject(error('invalid_resource_signal'));
  if(signal?.aborted)return Promise.reject(error('resource_cancelled'));
  if(this.queue.length>=this.policy.queue){this.health.add('queue_full');return Promise.reject(error('resource_queue_full'));}
  // Include admitted queued inputs in the estimated owned-memory budget.
  const releaseMem=this.memory.reserve(bytes);
  if(!releaseMem){this.health.add('memory_rejected');return Promise.reject(error('resource_memory_budget'));}
  return new Promise((resolve,reject)=>{
   const t={kind,work,bytes,priority,expires:this.clock()+waitMs,resolve,reject,signal,controller:new AbortController(),remove:null,releaseMem};
   const abort=()=>{if(this.running.has(t))t.controller.abort();else if(this.queue.includes(t)){this.queue.splice(this.queue.indexOf(t),1);this.reject(t,'resource_cancelled','cancelled');this.pump();}};
   if(signal){try{signal.addEventListener('abort',abort,{once:true});t.remove=()=>signal.removeEventListener('abort',abort);}catch(e){releaseMem();reject(error('invalid_resource_signal'));return;}}
   this.queue.push(t);this.battery.start();this.health.add('accepted');this.health.peakQueue=Math.max(this.health.peakQueue,this.queue.length);this.pump();
  });
 }
 reject(t,code,count){t.remove?.();t.releaseMem();this.health.add(count);t.reject(error(code));}
 wake(){
  if(this.closed||!this.queue.length||this.timer!==null)return;
  const delay=Math.max(1,Math.min(this.policy.pollMs,...this.queue.map(t=>t.expires-this.clock())));
  this.timerDue=this.clock()+delay;
  this.timer=setTimeout(()=>{this.timer=null;this.lag=Math.max(0,this.clock()-this.timerDue);this.timerDue=null;this.pump();},delay);
 }
 evaluate(force=false){
  const t=this.clock();let fresh=false;
  if(t-this.lastSampleAt>=1000){this.lastSampleAt=t;fresh=true;try{this.lastPressure=this.pressure.sample(this.lag);}catch{this.lastPressure={level:'unknown'};}}
  this.decision=this.adaptive.decide(this.lastPressure,{fresh,onBattery:this.battery.value});
  this.memory.setCacheLimit(this.decision.cache_limit_bytes);return this.decision;
 }
 pump(){
  if(this.closed||this.pumping)return;this.pumping=true;
  try{
   if(this.timer!==null){clearTimeout(this.timer);this.timer=null;this.timerDue=null;}
   const t0=this.clock();
   for(let i=this.queue.length-1;i>=0;i--)if(this.queue[i].expires<=t0){const [t]=this.queue.splice(i,1);this.reject(t,'resource_deadline','expired');}
   if(!this.queue.length)return;
   const decision=this.evaluate();
   if(decision.defer){this.health.add('pressure_waits');return;}
   // FIFO within priority; allow an available lane to progress. A low-priority
   // job may expire rather than starve the renderer or bypass limits.
   while(this.running.size<decision.concurrency){
    const eligible=t=>t.kind==='education_io'?this.io.active<decision.io&&this.io.canStart():this.cpuActive<decision.cpu&&(t.kind!=='education_worker'||this.workerActive<decision.workers);
    const order=[...this.queue.filter(t=>t.priority==='normal'),...this.queue.filter(t=>t.priority==='low')];
    const chosen=order.find(eligible);
    if(!chosen)break;
    this.queue.splice(this.queue.indexOf(chosen),1);
    const isIO=chosen.kind==='education_io',releaseIO=isIO?this.io.acquire():null;
    if(!isIO)this.cpuActive++;
    if(chosen.kind==='education_worker')this.workerActive++;
    this.running.add(chosen);this.health.peakActive=Math.max(this.health.peakActive,this.running.size);
    const finish=this.monitor.begin(chosen.kind),startedAt=this.clock();
    const settle=(failed,value)=>{
     this.running.delete(chosen);chosen.releaseMem();releaseIO?.();if(!isIO)this.cpuActive--;if(chosen.kind==='education_worker')this.workerActive--;chosen.remove?.();
     if(isIO&&!failed)this.adaptive.observeIO(Math.max(0,this.clock()-startedAt));
     finish(failed);this.health.add(failed?'failed':'completed');if(failed)chosen.reject(value);else chosen.resolve(value);this.pump();
    };
    Promise.resolve().then(()=>{if(chosen.controller.signal.aborted)throw error('resource_cancelled');return chosen.work(chosen.controller.signal);}).then(v=>settle(false,v),e=>settle(true,e));
   }
  }finally{this.pumping=false;this.wake();}
 }
 close(){
  if(this.closed)return;this.closed=true;this.battery.close();if(this.timer!==null)clearTimeout(this.timer);this.timer=null;this.timerDue=null;
  for(const t of this.queue.splice(0))this.reject(t,'resource_closed','cancelled');
  // Cooperative cancellation of active optional work; never terminate arbitrary
  // callbacks or claim they have stopped until they actually settle.
  for(const t of this.running)t.controller.abort();
 }
 report(){return {queued:this.queue.length,active:this.running.size,cpu_active:this.cpuActive,worker_slots_active:this.workerActive,io_active:this.io.active,timer_active:this.timer!==null,closed:this.closed};}
}
// Fixed pure educational operation. No arbitrary worker source or filesystem IO.
function summarizeDemoText(text){let lines=1,words=0,inWord=false;for(const c of text){if(c==='\n')lines++;if(/\s/u.test(c))inWord=false;else if(!inWord){words++;inWord=true;}}return {utf16_units:text.length,lines,words};}
const workerCode="'use strict';const {parentPort,workerData}=require('node:worker_threads');const summarize="+summarizeDemoText.toString()+";parentPort.postMessage(summarize(workerData));";
// Chromium renderer uses its native Web Worker API, not Electron's optional
// Node worker_threads bridge. Both execute exactly the same fixed pure function.
const browserWorkerCode="'use strict';const summarize="+summarizeDemoText.toString()+";self.onmessage=e=>self.postMessage(summarize(e.data));";
function openEducationalWorker(text,environment){
 if(environment){
  if(typeof environment.Worker!=='function'||typeof environment.Blob!=='function'||typeof environment.URL?.createObjectURL!=='function'||typeof environment.URL?.revokeObjectURL!=='function')throw error('resource_web_worker_unavailable');
  const url=environment.URL.createObjectURL(new environment.Blob([browserWorkerCode],{type:'text/javascript'}));
  let worker;
  try{worker=new environment.Worker(url);}catch{environment.URL.revokeObjectURL(url);throw error('resource_web_worker_start_failed');}
  let stopped=false;
  return {backend:'web_worker',worker,listen(message,failed){
   worker.addEventListener('message',e=>message(e.data),{once:true});
   worker.addEventListener('error',e=>{e.preventDefault?.();failed('resource_web_worker_failed');},{once:true});
   worker.addEventListener('messageerror',()=>failed('resource_worker_message_failed'),{once:true});
   worker.postMessage(text);
  },async stop(){if(stopped)return;stopped=true;try{worker.terminate();}finally{environment.URL.revokeObjectURL(url);}}};
 }
 let worker;
 try{const {Worker}=require('node:worker_threads');worker=new Worker(workerCode,{eval:true,workerData:text,resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8}});}
 catch{throw error('resource_node_worker_start_failed');}
 return {backend:'node_thread',worker,listen(message,failed){
  worker.once('message',message);worker.once('error',()=>failed('resource_worker_failed'));worker.once('exit',()=>failed('resource_worker_no_result'));
 },async stop(){await worker.terminate();}};
}
function validSummary(v,text){return v&&v.utf16_units===text.length&&integer(v.lines,1,text.length+1)&&integer(v.words,0,text.length);}
class WorkerManager {
 constructor(policy,health,{environment=typeof window!=='undefined'&&window.document?window:null}={}){
  this.limit=policy.workers;this.health=health;this.active=new Map();this.closed=false;this.environment=environment;this.backend=environment?'web_worker':'node_thread';
 }
 runDemoSummary(text,signal){
  if(this.closed||signal?.aborted)return Promise.reject(error('resource_cancelled'));
  if(typeof text!=='string'||text.length>131072)return Promise.reject(error('invalid_educational_input'));
  if(this.active.size>=this.limit)return Promise.reject(error('resource_worker_limit'));
  return new Promise((resolve,reject)=>{
   let handle;try{handle=openEducationalWorker(text,this.environment);}catch(e){this.health.add('worker_failures');reject(error(e?.code||'resource_worker_start_failed'));return;}
   let settled=false,timer=null;
   const done=(failure,value)=>{
    if(settled)return;settled=true;if(timer!==null)clearTimeout(timer);signal?.removeEventListener('abort',abort);
    // Node waits for exit; Web Worker terminate is synchronous and has no exit ack.
    Promise.resolve().then(()=>handle.stop()).then(()=>{this.active.delete(handle.worker);if(failure)reject(value);else resolve(value);},()=>{this.active.delete(handle.worker);this.health.add('worker_failures');reject(error('resource_worker_termination_failed'));});
   };
   const abort=()=>done(true,error('resource_cancelled'));
   const fail=code=>{if(settled)return;this.health.add('worker_failures');done(true,error(code));};
   this.active.set(handle.worker,abort);
   timer=setTimeout(()=>fail('resource_worker_execution_timeout'),10000);
   try{
    signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted){abort();return;}
    handle.listen(v=>{if(!validSummary(v,text)){fail('resource_worker_invalid_result');return;}done(false,{utf16_units:v.utf16_units,lines:v.lines,words:v.words});},fail);
   }catch{fail('resource_worker_message_failed');}
  });
 }
 close(){this.closed=true;for(const abort of this.active.values())abort();}
 report(){return {limit:this.limit,active:this.active.size,closed:this.closed,backend:this.backend};}
}
class ResourceManager {
 constructor(overrides={},deps={}){
  this.policy=options(overrides);this.clock=deps.clock||now;this.adaptive=new AdaptivePolicy(this.policy,{clock:this.clock,mode:deps.mode});this.battery=new BatteryHint(deps.navigator??(typeof window!=='undefined'?window.navigator:null));this.performance=new PerformanceMonitor(this.clock);
  this.pressure=deps.pressure||new SystemPressureMonitor(this.policy,{clock:this.clock});this.memory=new MemoryManager(this.policy);this.health=new HealthMonitor();this.io=new IOCoordinator(this.policy.io);this.workers=new WorkerManager(this.policy,this.health);
  this.scheduler=new TaskScheduler(this.policy,{pressure:this.pressure,memory:this.memory,monitor:this.performance,health:this.health,io:this.io,adaptive:this.adaptive,battery:this.battery,clock:this.clock});
  this.memory.setCacheLimit(this.adaptive.decide(null).cache_limit_bytes);
 }
 // Inline, synchronous measurement only. User-facing work is never deferred.
 measureInteractive(work){this.noteInteractive();const done=this.performance.begin('interactive');try{const result=work();done(false);return result;}catch(e){done(true);throw e;}}
 schedule(kind,work,opts){if(kind==='education_worker')return Promise.reject(error('use_fixed_worker_api'));return this.scheduler.enqueue(kind,work,opts);}
 summarizeDemoInWorker(text,opts={}){
  if(typeof text!=='string'||text.length>131072)return Promise.reject(error('invalid_educational_input'));
  return this.scheduler.enqueue('education_worker',signal=>this.workers.runDemoSummary(text,signal),{...opts,bytes:Math.max(text.length*4,1024)});
 }
 close(){this.scheduler.close();this.workers.close();this.memory.close();}
 noteInteractive(){if(!this.scheduler.closed)this.adaptive.noteInteractive();}
 setMode(mode){if(this.scheduler.closed)throw error('resource_closed');this.adaptive.setMode(mode);const d=this.adaptive.decide(this.scheduler.lastPressure,{onBattery:this.battery.value});this.memory.setCacheLimit(d.cache_limit_bytes);if(this.scheduler.queue.length)this.scheduler.pump();}
 samplePressure(){if(this.scheduler.closed)return this.pressure.last??null;this.scheduler.evaluate();return this.scheduler.lastPressure;}
 report(){return {schema_version:'2.0.0',adaptive:this.adaptive.report(),scope:'educational-only local aggregates; optional admission, no OS quotas; no automatic recording or uploads',policy:this.policy,performance:this.performance.report(),pressure:this.pressure.last??null,scheduler:this.scheduler.report(),workers:this.workers.report(),memory:this.memory.report(),health:this.health.report()};}
}
module.exports={ResourceManager,PerformanceMonitor,SystemPressureMonitor,TaskScheduler,WorkerManager,MemoryManager,IOCoordinator,HealthMonitor,summarizeDemoText,options,AdaptivePolicy,BatteryHint,normalizeResourceMode,resourceModes};

return module.exports; })();

const CoachStudy = (() => { const module = {exports:{}};
'use strict';
// A separate format and namespace. Never import previous recordings, settings or credentials.
const {createHash, randomBytes} = require('node:crypto');
const host = 'telemetry.biotron.ir';
const kinds = new Set(['open','create','modify','rename','delete','edit','copy','cut','paste',
  'course_start','progress','course_close','session_start','session_end']);
const digest = value => createHash('sha256').update(value).digest('hex');
const randomId = () => randomBytes(16).toString('hex');
const capacity = 256, batchSize = 128;

function post(path, body, token, signal) {
  return new Promise((resolve, reject) => {
    const headers = {'Content-Type':'application/json','Content-Length': Buffer.byteLength(body)};
    if (token) headers.Authorization = 'Bearer ' + token;
    const req = require('node:https').request({hostname: host, path, method:'POST', headers, signal}, res => {
      let text = '';
      res.setEncoding('utf8');
      res.on('error', reject);
      res.on('data', chunk => {
        if (text.length + chunk.length > 4096) res.destroy(new Error('oversize receipt'));
        else text += chunk;
      });
      res.on('end', () => {
        try {
          if (res.statusCode !== 200) throw new Error('receipt unavailable');
          resolve(JSON.parse(text));
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => req.destroy(new Error('timeout')));
    req.end(body);
  });
}

// Revalidate persisted batches before transport. No strings from an event object,
// local settings, clipboard or file may become part of a research event.
function valid(body) {
  const b = JSON.parse(body);
  return b?.v === 1 && Number.isSafeInteger(b.seq) && b.seq >= 0 &&
    Number.isSafeInteger(b.consented) && b.consented > 0 &&
    Array.isArray(b.events) && b.events.length > 0 && b.events.length <= batchSize &&
    b.events.every(row => Array.isArray(row) && row.length === 2 &&
      Number.isSafeInteger(row[0]) && row[0] >= 0 && kinds.has(row[1])) &&
    body === JSON.stringify({v:1,consented:b.consented,seq:b.seq,events:b.events});
}

class Study {
  constructor(scope, storage, send = post) {
    if (!scope) throw new Error('missing local scope');
    this.prefix = 'lc.study.1.' + digest(scope) + '.';
    this.storage = storage;
    this.send = send;
    this.active = false;
    this.cleanups = [];
    this.buffer = [];
    this.error = '';
    this.run = 0;
    this.ticks = 0;
  }
  get choice() { return this.storage.getItem(this.prefix + 'choice'); }
  get pending() { return this.state ? this.state.next - this.state.first : 0; }
  key(index) { return this.prefix + 'batch.' + (index % capacity); }
  save(state) {
    this.storage.setItem(this.prefix + 'state', JSON.stringify(state));
    this.state = state;
  }
  choose(yes, app) {
    this.stop(false);
    // Drop the previous grant first, even if a full quota prevents new writes.
    this.storage.removeItem(this.prefix + 'choice');
    this.storage.removeItem(this.prefix + 'state');
    for (let i=0; i<capacity; i++) this.storage.removeItem(this.key(i));
    this.state = null;
    this.error = '';
    if (yes) this.save({id:randomId(), install:randomId(), consented:Math.floor(Date.now()/1000), first:0, next:0});
    this.storage.setItem(this.prefix + 'choice', yes ? 'yes' : 'no');
    if (yes) this.start(app);
  }
  start(app) {
    if (this.active || this.choice !== 'yes') return;
    const s = JSON.parse(this.storage.getItem(this.prefix + 'state'));
    if (!s || ![s.id,s.install].every(x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x)) ||
        !Number.isSafeInteger(s.consented) || s.consented <= 0 ||
        ![s.first,s.next].every(n => Number.isSafeInteger(n) && n >= 0) || s.next < s.first ||
        s.next - s.first > capacity || (s.token !== undefined && !/^[A-Za-z0-9_-]{43}$/.test(s.token)))
      throw new Error('invalid local consent state');
    this.state = s;
    this.active = true;
    const run = ++this.run;
    this.abort = new AbortController();
    const listen = (source, name, fn) => {
      const ref = source.on(name, (...args) => { if (this.active && this.run === run) fn(...args); });
      this.cleanups.push(() => source.offref(ref));
    };
    try {
      const md = f => f?.extension === 'md';
      for (const kind of ['create','modify','rename','delete'])
        listen(app.vault, kind, file => { if (md(file)) this.record(kind); });
      listen(app.workspace, 'file-open', file => { if (md(file)) this.record('open'); });
      listen(app.workspace, 'editor-change', (_, view) => { if (md(view?.file)) this.record('edit'); });
      // Only the event type in this Vault's active Markdown editor. No key listeners.
      const doc = app.workspace.containerEl?.ownerDocument;
      if (doc) for (const kind of ['copy','cut','paste']) {
        const handle = event => {
          const leaf = app.workspace.activeLeaf?.view;
          const editor = event.target?.closest?.('.markdown-source-view .cm-content');
          if (editor && md(leaf?.file) && leaf.containerEl?.contains(editor)) this.record(kind);
        };
        doc.addEventListener(kind, handle, true);
        this.cleanups.push(() => doc.removeEventListener(kind, handle, true));
      }
      this.record('session_start');
      this.timer = setInterval(() => this.tick(), 5000);
      if (this.pending) void this.drain();
    } catch (err) { this.stop(false); throw err; }
  }
  record(kind) {
    if (!this.active || !kinds.has(kind)) return;
    if (this.buffer.length >= batchSize) {
      this.error = 'full';
      return;
    }
    this.buffer.push([Math.floor(Date.now()/1000), kind]);
    if (this.buffer.length === batchSize) this.flush();
  }
  flush() {
    if (!this.active || !this.buffer.length) return;
    if (this.pending >= capacity) { this.error = 'full'; return; }
    try {
      const seq = this.state.next;
      this.storage.setItem(this.key(seq), JSON.stringify({v:1,consented:this.state.consented,seq,events:this.buffer}));
      this.save({...this.state, next:seq+1});
      this.buffer = [];
    } catch { this.error = 'full'; }
  }
  tick() {
    if (!this.active) return;
    this.flush();
    if (this.ticks++ % 6 === 0 || this.pending >= 4) void this.drain();
  }
  async drain() {
    if (!this.active || !this.pending || this.busy || Date.now() < (this.retryAt || 0)) return;
    const run = this.run, signal = this.abort.signal;
    this.busy = true;
    try {
      const participant = 'study-' + this.state.id;
      if (!this.state.token) {
        const result = await this.send('/register', JSON.stringify({
          participant_id: participant, install_id:'study-' + this.state.install,
          plugin_id:'markdown-learning-coach-v5', plugin_version:'6.5.0'
        }), null, signal);
        if (run !== this.run) return;
        if (!result?.ok || result.participant_id !== participant ||
            typeof result.token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(result.token)) throw new Error('registration');
        this.save({...this.state,token:result.token});
      }
      for (let n=0; n<4 && this.pending && run === this.run; n++) {
        const i = this.state.first;
        const body = this.storage.getItem(this.key(i));
        if (!body || !valid(body) || JSON.parse(body).seq !== i ||
            JSON.parse(body).consented !== this.state.consented) throw new Error('invalid queue');
        const result = await this.send('/v4/upload/activity/' + participant, body, this.state.token, signal);
        if (run !== this.run) return;
        if (!result?.ok || result.sha256 !== digest(body)) throw new Error('receipt');
        this.save({...this.state,first:i+1});
        this.storage.removeItem(this.key(i));
      }
      if (this.error === 'network') this.error = '';
    } catch {
      if (run === this.run) {
        if (!this.error) this.error = 'network';
        this.retryAt = Date.now()+60000;
      }
    } finally { if (run === this.run) this.busy = false; }
  }
  stop(keep = true) {
    if (this.active && keep) { this.record('session_end'); this.flush(); }
    this.active = false;
    this.run++;
    clearInterval(this.timer);
    this.abort?.abort();
    this.busy = false;
    this.retryAt = this.ticks = 0;
    for (const fn of this.cleanups.splice(0)) { try { fn(); } catch {} }
    this.buffer = [];
  }
}
module.exports = {Study,host};

return module.exports; })();

// ---- 10-plugin-and-settings.js ----
// ============================================================================
// Plugin lifecycle, course-specific progress, native Sidebar View and Settings.
// Previous v5.8.2 data.tutorial is migrated into data.courses.markdown once.
// ============================================================================
class MarkdownLearningCoachV5Plugin extends Plugin {
  async onload() {
    const loaded = await this.loadData();
    this.data = loaded && typeof loaded === 'object' && !Array.isArray(loaded) ? loaded : {};
    this.settings = normalizeSettings(this.data.settings);
    this.saveQueued = createSaveQueue(snapshot => this.saveData(snapshot));
    const savedCourses = this.data.courses;
    this.data.courses = savedCourses && typeof savedCourses === 'object' && !Array.isArray(savedCourses) ? savedCourses : {};
    if (!this.data.courses.markdown && this.data.tutorial && typeof this.data.tutorial === 'object') {
      // Only copy the old progress; never reset the user's notes or Vault.
      this.data.courses.markdown = JSON.parse(JSON.stringify(this.data.tutorial));
    }
    this.activeCourseId = isCourseAvailable(this.data.activeCourseId) ? this.data.activeCourseId : 'markdown';
    this.data.activeCourseId = this.activeCourseId;
    this.controller = null;
    this.generation = 0;
    this.unloading = false;
    this.transitioning = false;
    this.educationalResources = new LearningCoachResources.ResourceManager({concurrency:3,cpu:2},{mode:LearningCoachResources.normalizeResourceMode(this.data.educationResourceMode)});
    this.data.educationResourceMode = this.educationalResources.adaptive.mode;
    for(const mode of LearningCoachResources.resourceModes)this.addCommand({id:'education-resource-mode-'+mode,name:'Educational resource mode: '+mode,callback:async()=>{
      await this.setEducationalResourceMode(mode);new Notice('Educational resources: '+mode);
    }});
    this.addCommand({id:'education-resource-report',name:'گزارش منابع محلی بخش آموزش',callback:()=>{
      this.educationalResources.samplePressure();
      const modal=new Modal(this.app);modal.titleEl.setText('Learning Coach — Educational resources');
      modal.contentEl.createEl('pre',{text:JSON.stringify(this.educationalResources.report(),null,2)});modal.open();
    }});
    this.registerView(COURSE_HUB_VIEW_TYPE, leaf => new LearningCourseHubView(leaf, this));
    this.addSettingTab(new CoachSettingsTab(this.app, this));
    this.addCommand({id:'open-native-file-recovery',name:'باز کردن بازیابی محلی فایل‌ها',callback:()=>{
      const settings = this.app.setting;
      if (settings?.openTabById && settings?.open && this.app.internalPlugins?.plugins?.['file-recovery']?.enabled) {
        settings.open();
        settings.openTabById('file-recovery');
      } else new Notice('در تنظیمات Obsidian، افزونهٔ اصلی File Recovery را فعال و بخش Snapshots را باز کن.');
    }});
    this.addRibbonIcon('book-open', 'مرکز آموزش', () => this.openHub());
    this.addCommand({ id: 'open-course-library', name: 'باز کردن مرکز آموزش', callback: () => this.openHub() });
    // Keep existing commands for upgrades, shortcuts and user muscle memory.
    this.addCommand({ id: 'start-contextual-markdown-coach', name: 'شروع / ادامه آموزش Markdown', callback: () => this.startCourse('markdown') });
    this.addCommand({ id: 'restart-contextual-markdown-coach', name: 'شروع دوباره آموزش Markdown؛ یادداشت‌ها حفظ می‌شوند', callback: () => this.startCourse('markdown', true) });
    this.addCommand({ id: 'stop-contextual-markdown-coach', name: 'بستن مربی شناور', callback: () => this.stop(true) });
    this.app.workspace.onLayoutReady(async () => {
      if (this.unloading) return;
      initializeStudy(this);
      const saved = this.data.courses[this.activeCourseId];
      const updaterState = this.data.updater || {};
      // A manual update records this durable marker before replacing files.
      // Restore the active lesson only after the new runtime and workspace are ready.
      if (updaterState.resume_tutorial_after_update === true && saved?.active && saved?.stage !== 'FINISHED') {
        try {
          await this.startCourse(this.activeCourseId, false);
          if (this.data.updater) {
            this.data.updater.resume_tutorial_after_update = false;
            await this.saveQueued(this.data);
          }
        } catch (error) {
          console.error('[Learning Center] Tutorial resume after update was deferred.', error);
        }
      } else if (this.settings.autoResume && saved?.active) {
        // The library opens first during ordinary restarts; the learner chooses the course.
        await this.openHub();
      }
    });
  }

  async setEducationalResourceMode(mode) {
    if(this.unloading)return;
    this.educationalResources.setMode(mode);this.data.educationResourceMode=mode;
    try{await this.saveQueued(this.data);}catch(error){this.reportError(error);}
  }

  // Legacy public entry point: start(false) and start(true) still launch Markdown.
  async start(reset = false) { return this.startCourse('markdown', reset); }

  async openHub() {
    if (this.unloading) return;
    try {
      const existing = this.app.workspace.getLeavesOfType(COURSE_HUB_VIEW_TYPE);
      if (existing.length) {
        await this.app.workspace.revealLeaf(existing[0]);
        this.refreshHub();
        return;
      }
      const getLeaf = this.settings.librarySide === 'left' ? 'getLeftLeaf' : 'getRightLeaf';
      // true requests a new leaf so existing Sidebar views are not overwritten.
      const leaf = this.app.workspace[getLeaf]?.(true);
      if (!leaf) { new Notice('پنل کناری در این چیدمان در دسترس نیست.'); return; }
      await leaf.setViewState({ type: COURSE_HUB_VIEW_TYPE, active: true });
      await this.app.workspace.revealLeaf(leaf);
      this.refreshHub();
    } catch (error) { this.reportError(error); }
  }

  async relocateHub() {
    // Explicit user setting change: detach only this plugin's view, not other panes.
    this.app.workspace.detachLeavesOfType(COURSE_HUB_VIEW_TYPE);
    await this.openHub();
  }

  refreshHub() {
    if (this.unloading) return;
    for (const leaf of this.app.workspace.getLeavesOfType(COURSE_HUB_VIEW_TYPE) || []) {
      if (leaf.view?.getViewType?.() === COURSE_HUB_VIEW_TYPE) leaf.view.render?.();
    }
  }

  async startCourse(id, reset = false) {
    if (this.unloading || this.transitioning) return;
    const definition = getCourseDefinition(id);
    if (!isCourseAvailable(id)) { new Notice('این دوره هنوز آماده نشده است.'); return; }
    if (this.controller && this.activeCourseId === id && !reset) {
      this.controller.minimized = false;
      this.controller.card?.removeClass('is-minimized');
      this.controller.scheduleReposition();
      this.refreshHub();
      return;
    }
    this.transitioning = true;
    try {
      // Persist the old course before switching. One floating Coach runs at a time.
      if (this.controller) {
        this.controller.state.active = false;
        await this.controller.persistState();
        this.controller.destroy();
        this.controller = null;
      }
      const generation = ++this.generation;
      this.activeCourseId = id;
      this.data.activeCourseId = id;
      const lessons = definition.lessonBuilder();
      const saved = reset ? DEFAULT_STATE : this.data.courses[id];
      const state = normalizeState(saved, DEFAULT_STATE, lessons.map(lesson => lesson.id));
      state.active = true;
      const controller = new TutorialController(this, state, next => {
        if (generation !== this.generation || this.unloading) return Promise.resolve();
        this.data.courses[id] = next;
        // Keep the old field up to date for backward-compatible backups.
        if (id === 'markdown') this.data.tutorial = next;
        this.data.activeCourseId = id;
        const pending = this.saveQueued(this.data);
        this.study?.record('progress');
        this.refreshHub();
        return pending;
      }, definition);
      this.controller = this.addChild(controller);
      try { await controller.start();
        this.study?.record('course_start');
      }
      catch (error) { this.reportError(error); controller.destroy(); }
      this.refreshHub();
    } finally { this.transitioning = false; }
  }

  async stop(userInitiated = true) {
    const controller = this.controller;
    let saving = Promise.resolve();
    if (userInitiated) {
      if (controller) {
        controller.state.active = false;
        saving = controller.persistState();
      } else if (this.data.courses?.[this.activeCourseId]) {
        this.data.courses[this.activeCourseId].active = false;
        if (this.activeCourseId === 'markdown') this.data.tutorial = this.data.courses.markdown;
        saving = this.saveQueued(this.data);
      }
    }
    controller?.destroy();
    if (userInitiated && controller) this.study?.record('course_close');
    this.controller = null;
    ++this.generation;
    try { await saving; } catch (error) { this.reportError(error); }
    this.refreshHub();
  }

  async saveSettings() {
    this.data.settings = { ...this.settings };
    try { await this.saveQueued(this.data); } catch (error) { this.reportError(error); }
  }

  reportError(error) {
    console.error('[Learning Center]', error);
    new Notice('اجرای این عمل ناموفق بود؛ داده‌های قبلی را پاک نکردم. دوباره تلاش کن.');
  }
  onunload() {
    this.unloading = true;
    this.educationalResources?.close();
    this.studyDialog?.close();
    this.study?.stop();
    this.stop(false);
    this.app.workspace.detachLeavesOfType(COURSE_HUB_VIEW_TYPE);
  }
}

class CoachSettingsTab extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.setAttribute('dir', 'rtl');
    containerEl.createEl('h2', { text: 'مرکز آموزش' });
    new Setting(containerEl).setName('محل فهرست دوره‌ها').setDesc('مرکز آموزش در کدام Sidebar باز شود؟')
      .addDropdown(dropdown => dropdown.addOptions({ right: 'پنل راست', left: 'پنل چپ' })
        .setValue(this.plugin.settings.librarySide)
        .onChange(async value => {
          if (value === this.plugin.settings.librarySide) return;
          this.plugin.settings.librarySide = value === 'left' ? 'left' : 'right';
          await this.plugin.saveSettings();
          await this.plugin.relocateHub();
        }));
    new Setting(containerEl).setName('باز کردن مرکز آموزش').setDesc('فهرست دوره‌ها را در پنل کناری نشان بده.')
      .addButton(button => button.setButtonText('نمایش دوره‌ها').onClick(() => this.plugin.openHub()));
    new Setting(containerEl).setName('سرعت نمایش نمونه').addDropdown(dropdown => dropdown
      .addOptions({ slow: 'آهسته', normal: 'معمولی', instant: 'بدون انیمیشن' }).setValue(this.plugin.settings.demoSpeed)
      .onChange(async value => { this.plugin.settings.demoSpeed = value; await this.plugin.saveSettings(); }));
    new Setting(containerEl).setName('نمایش مرکز آموزش پس از بازشدن آبسیدین').setDesc('اگر آخرین دوره ناتمام باز مانده باشد، ابتدا فهرست دوره‌ها باز می‌شود؛ خود مربی با انتخاب دوره ظاهر می‌شود.')
      .addToggle(toggle => toggle.setValue(this.plugin.settings.autoResume)
        .onChange(async value => { this.plugin.settings.autoResume = value; await this.plugin.saveSettings(); }));
    new Setting(containerEl).setName('جای ثابت مربی').setDesc('اگر خاموش باشد، مربی متناسب با فضای آزاد حرکت می‌کند.')
      .addToggle(toggle => toggle.setValue(this.plugin.settings.fixedPosition)
        .onChange(async value => { this.plugin.settings.fixedPosition = value; await this.plugin.saveSettings(); this.plugin.controller?.scheduleReposition(); }));
    new Setting(containerEl).setName('مدیریت منابع بخش آموزش').setDesc('تنظیم خودکار پیش‌فرض است؛ فقط کارهای اختیاری آموزشی، بدون تغییر در ذخیره‌سازی یا ثبت رویدادها.')
      .addDropdown(d=>d.addOptions({adaptive:'Adaptive — خودکار',efficiency:'Efficiency — کم‌مصرف',balanced:'Balanced — متعادل',performance:'Performance — سریع‌تر',observe:'Observe — مشاهده'}).setValue(this.plugin.educationalResources.adaptive.mode).onChange(mode=>this.plugin.setEducationalResourceMode(mode)));
    renderStudy(this);

    new Setting(containerEl).setName('شروع دوباره آموزش Markdown')
      .setDesc('فقط پیشرفت این دوره از ابتدا شروع می‌شود؛ یادداشت‌های ساخته‌شده حذف نمی‌شوند.')
      .addButton(button => {
        button.setButtonText('ری‌استارت دوره');
        button.buttonEl?.addClass('mod-warning');
        button.onClick(async () => {
          await this.plugin.startCourse('markdown', true);
          new Notice('آموزش Markdown از ابتدا شروع شد؛ یادداشت‌ها حفظ شدند.');
        });
      });
  }
}


// Consent and queue belong to this desktop profile and Vault. Never read a
// grant out of synced data.json, including on upgrade from the previous recorder.
const STUDY_DESCRIPTION = 'با موافقت تو، زمان رضایت و زمان و نوع فعالیت در این والت، حتی بیرون از مربی، با شناسهٔ تصادفی ذخیره و به ' + CoachStudy.host + ' ارسال می‌شود. این فعالیت‌ها شامل کار با یادداشت‌ها، کپی، برش، چسباندن و پیشرفت دوره‌اند. نام و متن فایل، کلیدها، محتوای کلیپ‌بورد و تاریخچهٔ بازیابی ارسال نمی‌شوند. آموزش بدون مشارکت هم در دسترس است.';
const STUDY_CONTROL = 'در تنظیمات مربی می‌توانی مشارکت را متوقف کنی. با توقف، صف محلی پاک می‌شود و داده‌های قبلاً دریافت‌شده روی سرور باقی می‌مانند.';

function decideStudy(plugin, yes) {
  try {
    plugin.study.choose(yes, plugin.app);
    return true;
  } catch {
    plugin.study.stop(false);
    new Notice('ثبت پژوهشی متوقف است. ذخیرهٔ انتخاب ممکن نشد. فضای ذخیره‌سازی دستگاه را بررسی کن.');
    return false;
  }
}

class StudyChoice extends Modal {
  constructor(plugin) { super(plugin.app); this.plugin = plugin; }
  onOpen() {
    this.contentEl.setAttribute('dir','rtl');
    this.titleEl.setText('آیا در پژوهش آموزشی شرکت می‌کنی؟');
    this.contentEl.createEl('p',{text:STUDY_DESCRIPTION});
    this.contentEl.createEl('p',{text:STUDY_CONTROL});
    const choose = yes => {
      if (this.plugin.unloading || this.done) return;
      this.done = true;
      decideStudy(this.plugin, yes);
      this.close();
    };
    new Setting(this.contentEl)
      .addButton(b => b.setButtonText('شرکت نمی‌کنم').onClick(() => choose(false)))
      .addButton(b => b.setButtonText('موافقم').onClick(() => choose(true)));
  }
  onClose() {
    if (!this.done && !this.plugin.unloading) decideStudy(this.plugin,false);
    this.plugin.studyDialog = null;
    this.contentEl.empty();
  }
}

function initializeStudy(plugin) {
  if (plugin.unloading || plugin.study) return;
  try {
    const base = plugin.app.vault.adapter.getBasePath();
    if (!base) return;
    const study = new CoachStudy.Study(base, window.localStorage);
    plugin.study = study;
    plugin.registerDomEvent(window,'storage',event => {
      if (study.active && (event.key === null || event.key === study.prefix + 'choice')) study.stop(false);
    });
    if (study.choice === null) {
      plugin.studyDialog = new StudyChoice(plugin);
      plugin.studyDialog.open();
    } else study.start(plugin.app);
  } catch {
    plugin.study?.stop(false);
    new Notice('ثبت پژوهشی فعال نشد. آموزش در دسترس است.');
  }
}

function renderStudy(tab) {
  const {plugin,containerEl} = tab;
  const study = plugin.study;
  containerEl.createEl('h3',{text:'مشارکت در پژوهش'});
  if (!study) {
    containerEl.createEl('p',{text:'ثبت پژوهشی خاموش است. حافظهٔ محلی این والت در دسترس نیست.'});
    return;
  }
  containerEl.createEl('p',{text:STUDY_DESCRIPTION});
  new Setting(containerEl).setName('ثبت و ارسال رویدادهای پژوهشی').setDesc(STUDY_CONTROL)
    .addToggle(t => t.setValue(study.active).onChange(yes => {
      decideStudy(plugin, yes);
      tab.display();
    }));
  if (study.active) {
    const status = study.error === 'full' ? 'حافظه یا صف پر شده و ممکن است رویدادهایی از دست رفته باشند.' :
      study.error === 'network' ? 'دریافت تأیید نشده است. ارسال دوباره خودکار است.' : '';
    containerEl.createEl('p',{text:'بسته‌های در انتظار ارسال ' + study.pending + (status ? ' · ' + status : '')});
    containerEl.createEl('p',{text:'شناسهٔ پیگیری پژوهش study-' + study.state.id});
  }
}

// ---- 15-course-hub.js ----
// ============================================================================
// Native Obsidian Sidebar View — course library, separate from the floating Coach.
// No markup or script is written to a learner's Markdown notes by this view.
// ============================================================================
class LearningCourseHubView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.courseMetadata = new Map();
  }
  getViewType() { return COURSE_HUB_VIEW_TYPE; }
  getDisplayText() { return 'مرکز آموزش'; }
  getIcon() { return 'book-open'; }
  async onOpen() {
    this.contentEl.setAttribute('dir', 'rtl');
    this.contentEl.addClass('mlh-library');
    this.registerDomEvent(this.contentEl, 'click', async event => {
      const button = event.target?.closest?.('button[data-course-id]');
      if (!button || !this.contentEl.contains(button) || button.disabled) return;
      const id = button.getAttribute('data-course-id');
      if (!isCourseAvailable(id)) return;
      button.disabled = true;
      try { await this.plugin.startCourse(id); }
      catch (error) { this.plugin.reportError(error); }
      finally { if (button.isConnected) button.disabled = false; }
    });
    this.render();
  }
  async onClose() {
    this.courseMetadata.clear();
    this.contentEl.removeClass('mlh-library');
  }
  render() {
    const resources=this.plugin.educationalResources;
    return resources ? resources.measureInteractive(()=>this.renderContent()) : this.renderContent();
  }
  renderContent() {
    const el = this.contentEl;
    if (!el) return;
    el.empty();
    const header = el.createDiv({ cls: 'mlh-header' });
    const brand = header.createDiv({ cls: 'mlh-brand' });
    brand.createEl('img', { cls: 'mlh-logo', attr: { src: MLL_COACH_LOGO_DATA_URL, alt: '' } });
    const names = brand.createDiv({ cls: 'mlh-brand-copy' });
    names.createDiv({ cls: 'mlh-eyebrow', text: 'LEARNING CENTER' });
    names.createEl('h2', { text: 'مرکز آموزش' });
    header.createEl('p', { cls: 'mlh-header-desc', text: 'یک آموزش را انتخاب کن؛ مربی در همان محیط آبسیدین همراهت می‌شود.' });

    for (const group of new Set(COURSE_CATALOG.map(course => course.group))) {
      const groupEl = el.createDiv({ cls: 'mlh-group' });
      groupEl.createEl('h3', { text: group });
      for (const course of COURSE_CATALOG.filter(course => course.group === group)) {
        const available = isCourseAvailable(course.id);
        const card = groupEl.createDiv({ cls: `mlh-course ${available ? 'is-available' : 'is-planned'}` });
        const top = card.createDiv({ cls: 'mlh-course-top' });
        const icon = top.createSpan({ cls: 'mlh-course-icon', attr: { 'aria-hidden': 'true' } });
        try { setIcon(icon, course.icon); } catch (_) { icon.setText('✦'); }
        const title = top.createDiv({ cls: 'mlh-course-copy' });
        title.createEl('h4', { text: course.title });
        title.createDiv({ cls: 'mlh-course-subtitle', text: course.subtitle });
        top.createSpan({ cls: 'mlh-course-length', text: course.lengthLabel });
        card.createEl('p', { cls: 'mlh-course-description', text: course.description });
        if (available) {
          if (!this.courseMetadata.has(course.id)) {
            const lessons = course.lessonBuilder();
            this.courseMetadata.set(course.id, { length: lessons.length, validIds: new Set(lessons.map(lesson => lesson.id)) });
          }
          const { length, validIds } = this.courseMetadata.get(course.id);
          const state = this.plugin.data.courses?.[course.id];
          const completed = new Set(Array.isArray(state?.completed) ? state.completed : []);
          const done = [...completed].filter(id => validIds.has(id)).length;
          const percent = Math.round(100 * done / Math.max(1, length));
          const progress = card.createDiv({ cls: 'mlh-progress' });
          const label = progress.createDiv({ cls: 'mlh-progress-label' });
          label.createSpan({ text: `${done} از ${length} گام` });
          label.createSpan({ text: `${percent}٪` });
          const rail = progress.createDiv({ cls: 'mlh-progress-rail', attr: { role: 'progressbar', 'aria-label': `پیشرفت ${course.title}`, 'aria-valuemin': '0', 'aria-valuemax': String(length), 'aria-valuenow': String(done) } });
          rail.createDiv({ cls: 'mlh-progress-fill', attr: { style: `width:${percent}%` } });
          const isCurrent = this.plugin.controller && this.plugin.activeCourseId === course.id;
          card.createEl('button', { cls: 'mlh-launch', text: done >= length ? 'مرور دوره' : isCurrent ? 'باز کردن مربی' : done || state?.lessonIndex ? 'ادامه آموزش' : 'شروع آموزش', attr: { type: 'button', 'data-course-id': course.id, 'aria-label': `${course.title}، ${done} گام انجام شده` } });
        } else card.createDiv({ cls: 'mlh-coming', text: 'به‌زودی' });
      }
    }
    el.createDiv({ cls: 'mlh-footnote', text: 'پیشرفت دوره‌ها جدا ذخیره می‌شود؛ بستن مربی آن را پاک نمی‌کند.' });
  }
}


// ---- 20-tutorial-controller.js ----
// ============================================================================
// Tutorial state machine + Coach UI
// ============================================================================
class TutorialController extends Component {
  constructor(plugin, state, persist, courseDefinition = null) {
    super();
    this.plugin = plugin;
    this.app = plugin.app;
    this.state = state;
    this.persist = persist;
    this.courseDefinition = courseDefinition;
    this.lessons = courseDefinition?.lessonBuilder?.() || buildLessons();
    this.card = null;
    this.overlay = null;
    this.spotlight = null;
    this.currentTarget = null;
    this.demoHintEl = null;
    this.demoPreviewEl = null;
    this.livePreviewEpoch = 0;
    this.isBusy = false;
    this.raf = null;
    this.lastContextKey = '';
    this.resizeObserver = null;
    this.pointer = { x: -1, y: -1 };
    this.fastForwardDemo = false;
    this.demoPaused = false;
    this.demoAbort = false;
    this.demoAnchorRect = null;
    this.assistBusy = false;
    this.tickBusy = false;
    this.tickPending = false;
    this.timers = new Set();
    this.waiters = new Map();
    this.createdWhileWaiting = new Set();
    this.renderScope = null;
    this.minimized = false;
    this.positionEpoch = 0;
    this.lastPlacement = null;
    this.lastCardPosition = null;
    this.manualPosition = null;
    this.manualPositionScope = null;
    this.dragState = null;
    this.dragCleanup = null;
    this.confettiLayers = new Set();
    this.revisitHold = null;
    this.renderedStage = null;
    this.completePinnedPosition = null;
    this.demoPinnedPosition = null;
    this.exerciseCache = null;
    this.celebratedLessons = new Set();
    this.finishCelebrated = false;
  }

  get lesson() { return this.lessons[this.state.lessonIndex]; }

  async start() {
    this.buildShell();
    this.bindEvents();
    await this.normalizeState();
    if (this.isDestroyed) return;
    await this.render();
    if (this.isDestroyed) return;
    this.registerInterval(window.setInterval(() => this.requestTick(), 1500));
  }

  async normalizeState() {
    this.state = normalizeState(this.state, DEFAULT_STATE, this.lessons.map(l => l.id));
    await this.persistState();
  }

  // Removed cards release their event handlers and Markdown render children.
  resetCard() {
    if (this.renderScope) this.removeChild(this.renderScope);
    this.renderScope = this.addChild(new Component());
    this.card.empty();
    this.livePreviewEpoch++;
  }

  registerDomEvent(el, event, callback, options) {
    const guarded = (...args) => {
      if (this.isDestroyed) return;
      try { Promise.resolve(callback(...args)).catch(err => this.plugin.reportError(err)); }
      catch (err) { this.plugin.reportError(err); }
    };
    if (this.renderScope && this.card?.contains(el)) return this.renderScope.registerDomEvent(el, event, guarded, options);
    return super.registerDomEvent(el, event, guarded, options);
  }

  wait(ms) {
    if (this.isDestroyed) return Promise.resolve();
    return new Promise(resolve => {
      const timer = window.setTimeout(() => { this.timers.delete(timer); this.waiters.delete(timer); resolve(); }, ms);
      this.timers.add(timer);
      this.waiters.set(timer, resolve);
    });
  }

  requestTick(force = false) {
    if (this.isDestroyed || this.tickTimer) return;
    this.tickTimer = window.setTimeout(() => {
      this.timers.delete(this.tickTimer);
      this.tickTimer = null;
      this.tick(force).catch(err => this.plugin.reportError(err));
    }, 100);
    this.timers.add(this.tickTimer);
  }

  buildShell() {
    const root = document.body.createDiv({ cls: 'mll5-root' });
    this.root = root;
    this.spotlight = root.createDiv({ cls: 'mll5-spotlight' });
    this.card = root.createDiv({ cls: 'mll5-card' });
    this.card.setAttribute('dir', 'rtl');
    this.card.setAttribute('role', 'region');
    this.card.setAttribute('aria-label', this.courseDefinition?.title || 'مربی یادگیری Markdown');
    this.overlay = new ExerciseOverlay(this);
    this.addChild(this.overlay);

    this.resizeObserver = new ResizeObserver(() => this.scheduleReposition());
    this.resizeObserver.observe(document.body);
    this.resizeObserver.observe(this.card);
  }

  bindEvents() {
    this.registerEvent(this.app.vault.on('create', file => {
      let changed = false;
      const contextKey = this.state.stage === 'CONTEXT' ? this.resolveContext()?.key : '';
      if (file instanceof TFile && file.extension === 'md' && contextKey === 'new-note' && !this.state.createdCandidate) {
        this.createdWhileWaiting.add(file.path);
      }
      if (file instanceof TFolder && contextKey === 'create-folder' && file.parent?.path === '/') {
        this.state.courseFolderPath = file.path;
        changed = true;
      }
      if (changed) this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      const folder = file instanceof TFolder;
      if (this.createdWhileWaiting.delete(oldPath)) this.createdWhileWaiting.add(file.path);
      this.state.createdCandidate = remapPath(this.state.createdCandidate, oldPath, file.path, folder);
      this.state.courseFolderPath = remapPath(this.state.courseFolderPath, oldPath, file.path, folder);
      if (this.state.exercise) this.state.exercise.notePath = remapPath(this.state.exercise.notePath, oldPath, file.path, folder);
      for (const key of Object.keys(this.state.bindings)) this.state.bindings[key] = remapPath(this.state.bindings[key], oldPath, file.path, folder);
      this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('delete', file => {
      const gone = file.path;
      const isDeletedPath = path => path === gone || (file instanceof TFolder && path?.startsWith(`${gone}/`));
      if (isDeletedPath(this.state.createdCandidate)) { this.state.createdCandidate = null; this.state.candidateVerified = false; }
      if (isDeletedPath(this.state.courseFolderPath)) this.state.courseFolderPath = null;
      for (const [key, value] of Object.entries(this.state.bindings || {})) {
        if (isDeletedPath(value)) delete this.state.bindings[key];
      }
      this.createdWhileWaiting.delete(gone);
      if (isDeletedPath(this.state.exercise?.notePath)) this.overlay?.hide();
      this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('modify', file => {
      if (file.path === this.state.exercise?.notePath) this.requestTick(true);
    }));
    this.registerEvent(this.app.workspace.on('editor-change', (_editor, view) => {
      if (view.file?.path === this.state.exercise?.notePath) { this.plugin.educationalResources?.noteInteractive(); this.requestTick(true); }
    }));
    this.registerEvent(this.app.workspace.on('file-open', file => {
      if (file instanceof TFile && this.state.stage === 'CONTEXT' && !this.state.createdCandidate &&
          this.createdWhileWaiting.has(file.path) && this.resolveContext()?.key === 'new-note') {
        this.state.createdCandidate = file.path;
        this.state.candidateVerified = true;
        this.createdWhileWaiting.clear();
        this.persistState().catch(err => this.plugin.reportError(err));
      }
      this.requestTick(true);
    }));
    for (const event of ['active-leaf-change', 'layout-change']) {
      this.registerEvent(this.app.workspace.on(event, () => this.requestTick(true)));
    }


    this.registerDomEvent(window, 'resize', () => {
      // Re-score position on a genuine viewport change; do not remain pinned off-screen.
      this.demoPinnedPosition = null;
      this.completePinnedPosition = null;
      this.scheduleReposition();
    });
    this.registerDomEvent(document, 'scroll', () => this.scheduleReposition(), true);
    this.registerDomEvent(document, 'pointermove', e => {
      this.pointer = { x: e.clientX, y: e.clientY };
      this.overlay?.updateHover(this.pointer);
    });
    this.registerDomEvent(document, 'keyup', () => this.overlay?.refresh());
    this.registerDomEvent(document, 'click', () => this.requestTick(true));
  }

  async tick(force = false) {
    if (this.isDestroyed || !this.state.active || this.isBusy || !this.lesson) return;
    if (this.tickBusy) { this.tickPending = true; return; }
    this.tickBusy = true;
    const lessonId = this.lesson.id;
    try {
      if (this.state.stage === 'CONTEXT') {
        // Some Obsidian versions emit file-open before our create listener completes.
        // Promote only a path observed by the create event, never an arbitrary active file.
        if (!this.state.createdCandidate) {
          const active = getActiveFile(this.app);
          if (active instanceof TFile && this.createdWhileWaiting.has(active.path)) {
            this.state.createdCandidate = active.path;
            this.state.candidateVerified = true;
            this.createdWhileWaiting.delete(active.path);
            await this.persistState();
          }
        }
        const ctx = this.resolveContext();
        const key = JSON.stringify([ctx.done, ctx.key, ctx.text, ctx.detail]);
        if (ctx.done) {
          if (this.isRevisitHeld('CONTEXT')) {
            this.renderHeldContextIfNeeded();
            return;
          }
          this.state.stage = 'DEMO_READY';
          this.lastContextKey = '';
          await this.persistState();
          if (!this.isDestroyed) await this.render();
          return;
        }
        if (key !== this.lastContextKey) { this.lastContextKey = key; await this.renderContext(ctx); }
        this.updateTarget(ctx.target);
      } else if (this.state.stage === 'EXERCISE') {
        const result = await this.validateCurrentExercise();
        if (this.isDestroyed || this.lesson.id !== lessonId || this.state.stage !== 'EXERCISE') return;
        this.overlay?.refresh();
        if (result.complete) {
          if (this.isRevisitHeld('EXERCISE')) {
            this.updateExerciseStatus({ next: 'این تمرین قبلاً کامل شده؛ اگر خواستی مرورش کن و بعد «ادامه» را بزن.' });
            return;
          }
          this.completePinnedPosition = this.captureCardPosition();
          this.state.stage = 'COMPLETE';
          if (!this.state.completed.includes(lessonId)) this.state.completed.push(lessonId);
          this.overlay?.hide();
          await this.persistState();
          if (!this.isDestroyed) await this.render();
        } else this.updateExerciseStatus(result);
      }
      this.scheduleReposition();
    } finally {
      this.tickBusy = false;
      if (this.tickPending) { this.tickPending = false; this.requestTick(true); }
    }
  }

  async render() {
    if (this.isDestroyed || !this.card || !this.lesson) return;
    const restoreFocus = this.card.contains(document.activeElement);
    const scope = this.positionScopeKey();
    if (this.manualPositionScope && this.manualPositionScope !== scope) {
      this.manualPosition = null;
      this.manualPositionScope = null;
    }
    if (this.renderedStage && this.renderedStage !== this.state.stage && this.state.stage !== 'COMPLETE') this.completePinnedPosition = null;
    if (!['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage)) this.demoPinnedPosition = null;
    this.renderedStage = this.state.stage;
    this.resetCard();
    this.card.className = `mll5-card mll5-stage-${this.state.stage.toLowerCase()}`;
    this.card.toggleClass('mlg-course-card', Boolean(this.lesson.simulation));
    this.card.toggleClass('mlg-vscode-card', this.courseDefinition?.id === 'git-vscode' && this.state.stage === 'QUESTION');
    if (this.state.stage !== 'DEMO_RUNNING') this.demoAnchorRect = null;
    this.spotlight.removeClass('is-visible');
    this.updateTarget(null);

    if (this.state.stage === 'QUESTION') this.renderQuestion();
    else if (this.state.stage === 'CONTEXT') {
      const ctx = this.resolveContext();
      if (ctx.done && this.isRevisitHeld('CONTEXT')) this.renderHeldContext();
      else await this.renderContext(ctx);
    }
    else if (this.state.stage === 'DEMO_READY') this.renderDemoReady();
    else if (this.state.stage === 'DEMO_RUNNING') this.renderDemoRunning();
    else if (this.state.stage === 'DEMO_REVIEW') await this.renderDemoReview();
    else if (this.state.stage === 'EXERCISE') await this.renderExercise();
    else if (this.state.stage === 'COMPLETE') this.renderComplete();
    else if (this.state.stage === 'FINISHED') this.renderFinished();

    this.card.toggleClass('is-minimized', this.minimized);
    this.restartCardEntranceAnimation();
    const workbenchPrompt = this.minimized ? null : this.card.querySelector('.mlg-prompt');
    if (!this.isDestroyed && workbenchPrompt) workbenchPrompt.focus({ preventScroll: true });
    else if (restoreFocus && !this.isDestroyed) this.card.querySelector('.mll5-primary:not([disabled]), .mll5-option:not([disabled]), .mll5-close')?.focus({ preventScroll: true });
    this.scheduleReposition();
  }


  renderTop(label) {
    const top = this.card.createDiv({ cls: 'mll5-top mll5-drag-handle', attr: { title: 'برای جابه‌جایی مربی، این نوار را بکش' } });
    const meta = top.createDiv({ cls: 'mll5-top-meta' });
    const mascot = meta.createDiv({ cls: 'mll5-mascot', attr: { 'aria-hidden': 'true' } });
    mascot.createEl('img', { cls: 'mll5-mascot-img', attr: { src: MLL_COACH_LOGO_DATA_URL, alt: '' } });
    const kickerWrap = meta.createDiv({ cls: 'mll5-kicker-wrap' });
    const grip = kickerWrap.createSpan({ cls: 'mll5-grip', attr: { 'aria-hidden': 'true' } });
    try { setIcon(grip, 'grip-horizontal'); } catch (_) { grip.setText('⋮⋮'); }
    kickerWrap.createDiv({ cls: 'mll5-kicker', text: label });
    kickerWrap.createDiv({ cls: 'mll5-kicker-sub', text: this.courseDefinition?.coachLabel || 'مربی تعاملی Markdown' });
    meta.createDiv({ cls: 'mll5-count', text: `${this.state.lessonIndex + 1} از ${this.lessons.length}` });
    this.registerDomEvent(top, 'pointerdown', event => this.beginCoachDrag(event, top));

    const actions = top.createDiv({ cls: 'mll5-top-actions' });
    if (this.canGoBack()) {
      const back = actions.createEl('button', { cls: 'mll5-nav-icon', attr: { type: 'button', 'aria-label': 'برگشت کامل به مرحلهٔ قبل', title: 'مرحلهٔ قبل' } });
      try { setIcon(back, 'arrow-right'); } catch (_) { back.setText('↩'); }
      this.registerDomEvent(back, 'click', () => this.goBack());
    }
    const minimize = actions.createEl('button', { cls: 'mll5-nav-icon', attr: { type: 'button', 'aria-label': 'کوچک یا بزرگ کردن مربی', 'aria-expanded': String(!this.minimized), title: 'کوچک / بزرگ' } });
    minimize.setText(this.minimized ? '+' : '−');
    this.registerDomEvent(minimize, 'click', () => {
      this.minimized = !this.minimized;
      this.card.toggleClass('is-minimized', this.minimized);
      minimize.setText(this.minimized ? '+' : '−');
      minimize.setAttribute('aria-expanded', String(!this.minimized));
      this.scheduleReposition();
    });
    const close = actions.createEl('button', { cls: 'mll5-nav-icon mll5-close', attr: { type: 'button', 'aria-label': 'بستن آموزش؛ پیشرفت حفظ می‌شود', title: 'بستن آموزش؛ پیشرفت حفظ می‌شود' } });
    close.setText('×');
    this.registerDomEvent(close, 'click', () => this.plugin.stop(true));

    const count = this.state.completed.length;
    const progress = this.card.createDiv({ cls: 'mll5-progress', attr: { role: 'progressbar', 'aria-label': 'درس‌های تکمیل‌شده', 'aria-valuenow': String(count), 'aria-valuemin': '0', 'aria-valuemax': String(this.lessons.length) } });
    progress.createDiv({ cls: 'mll5-progress-fill', attr: { style: `width:${count / this.lessons.length * 100}%` } });
  }

  positionScopeKey() {
    return `${this.lesson?.id || 'none'}:${this.state.stage}`;
  }

  captureCardPosition() {
    if (!this.card?.isConnected) return null;
    const r = this.card.getBoundingClientRect();
    return isRectVisible(r) ? { left: r.left, top: r.top, scope: this.positionScopeKey() } : null;
  }

  beginCoachDrag(event, handle) {
    if (event.button !== 0 || event.target.closest('button, a, input, select, textarea')) return;
    this.dragCleanup?.();
    const rect = this.card.getBoundingClientRect();
    this.dragState = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startLeft: rect.left, startTop: rect.top };
    this.manualPositionScope = this.positionScopeKey();
    this.manualPosition = { left: rect.left, top: rect.top };
    this.completePinnedPosition = null;
    this.demoPinnedPosition = null;
    this.card.addClass('is-dragging');
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();

    const move = e => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const cardRect = this.card.getBoundingClientRect();
      const left = clamp(this.dragState.startLeft + e.clientX - this.dragState.startX, 8, Math.max(8, window.innerWidth - cardRect.width - 8));
      const top = clamp(this.dragState.startTop + e.clientY - this.dragState.startY, 8, Math.max(8, window.innerHeight - cardRect.height - 8));
      this.manualPosition = { left, top };
      this.card.style.left = `${left}px`;
      this.card.style.top = `${top}px`;
      this.card.dataset.placement = 'manual';
      this.lastCardPosition = { left, top };
    };
    const cleanupDrag = () => {
      this.dragState = null;
      this.card?.removeClass('is-dragging');
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', end, true);
      document.removeEventListener('pointercancel', end, true);
      this.dragCleanup = null;
    };
    const end = e => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      try { handle.releasePointerCapture?.(e.pointerId); } catch (_) {}
      cleanupDrag();
    };
    this.dragCleanup = cleanupDrag;
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', end, true);
    document.addEventListener('pointercancel', end, true);
  }

  restartCardEntranceAnimation() {
    if (!this.card || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.card.removeClass('mll5-animate-in');
    void this.card.offsetWidth;
    this.card.addClass('mll5-animate-in');
  }

  isRevisitHeld(stage = this.state.stage) {
    return !!this.revisitHold && this.revisitHold.lessonId === this.lesson?.id && this.revisitHold.stage === stage;
  }

  holdCurrentStageAfterBack() {
    this.revisitHold = { lessonId: this.lesson?.id, stage: this.state.stage };
  }

  clearRevisitHold() { this.revisitHold = null; }

  renderHeldContextIfNeeded() {
    if (this.state.stage === 'CONTEXT' && this.isRevisitHeld('CONTEXT')) this.renderHeldContext();
  }

  renderHeldContext() {
    this.resetCard();
    this.card.className = 'mll5-card mll5-stage-context';
    this.renderTop('مرور مرحله');
    this.card.createEl('h2', { text: 'این قدم قبلاً انجام شده' });
    this.card.createEl('p', { cls: 'mll5-short', text: 'برگشتی تا این بخش را مرور کنی. وقتی آماده‌ای، خودت ادامه بده.' });
    const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
    this.registerDomEvent(next, 'click', async () => {
      this.clearRevisitHold();
      this.state.stage = 'DEMO_READY';
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    });
    this.updateTarget(null);
  }

  canGoBack() {
    return !(this.state.lessonIndex === 0 && this.state.stage === 'QUESTION');
  }

  async goBack() {
    if ((this.isBusy && this.state.stage !== 'DEMO_RUNNING') || this.isDestroyed || !this.state.active || !this.canGoBack()) return;
    const alreadyBusy = this.isBusy;
    if (!alreadyBusy) this.isBusy = true;
    try {
      if (this.state.stage === 'DEMO_RUNNING') {
        this.demoAbort = true;
        this.demoPaused = false;
        this.fastForwardDemo = false;
        this.state.stage = 'DEMO_READY';
      } else if (this.state.stage === 'FINISHED') {
        this.state.lessonIndex = Math.max(0, this.lessons.length - 1);
        this.state.stage = this.lesson.simulation ? 'QUESTION' : 'COMPLETE';
      } else if (this.state.stage === 'COMPLETE') {
        // Reviewing a previous stage must not erase completion or immediately auto-forward.
        this.state.stage = this.state.exercise?.lessonId === this.lesson.id ? 'EXERCISE' : (this.state.demoDone[this.lesson.id] ? 'DEMO_REVIEW' : 'DEMO_READY');
      } else if (this.state.stage === 'EXERCISE') {
        this.overlay?.hide();
        this.state.stage = this.state.demoDone[this.lesson.id] ? 'DEMO_REVIEW' : 'DEMO_READY';
      } else if (this.state.stage === 'DEMO_REVIEW') {
        this.state.stage = 'DEMO_READY';
      } else if (this.state.stage === 'DEMO_READY' || this.state.stage === 'CONTEXT') {
        this.state.stage = 'QUESTION';
      } else if (this.state.stage === 'QUESTION' && this.state.lessonIndex > 0) {
        this.state.lessonIndex -= 1;
        const prev = this.lessons[this.state.lessonIndex];
        this.state.stage = !prev.simulation && this.state.completed.includes(prev.id) ? 'COMPLETE' : 'QUESTION';
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
        if (this.state.exercise?.lessonId !== prev.id) this.state.exercise = null;
      }
      if (this.state.stage !== 'DEMO_READY') this.demoAbort = false;
      this.holdCurrentStageAfterBack();
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { if (!alreadyBusy) this.isBusy = false; }
  }


  renderQuestion() {
    const l = this.lesson;
    this.renderTop('آماده شو');
    if (!l.simulation && this.state.lessonIndex === 0 && !this.state.completed.length) {
      const welcome = this.card.createDiv({ cls: 'mll5-welcome' });
      welcome.createDiv({ cls: 'mll5-welcome-emblem', text: '✦', attr: { 'aria-hidden': 'true' } });
      welcome.createDiv({ cls: 'mll5-welcome-eyebrow', text: 'به کارگاه یادگیری خوش آمدی' });
      welcome.createEl('p', { text: '۱۵ قدم کوتاه؛ هر بار فقط یک کار.' });
    }
    this.card.createEl('h2', { text: l.title });
    this.card.createEl('p', { cls: 'mll5-overview', text: l.overview || l.explain || '' });
    if (l.simulation) {
      this.courseDefinition.renderPractice(this, l);
      if (!this.state.demoDone[l.id]) return;
    }
    const check = this.card.createDiv({ cls: 'mll5-quick-check' });
    check.createDiv({ cls: 'mll5-quick-check-label', text: 'یک سؤال کوتاه' });
    check.createEl('p', { cls: 'mll5-quick-check-question', text: l.question.q });
    const options = this.card.createDiv({ cls: 'mll5-options' });
    const selected = this.state.answers[l.id];
    const answered = l.question.options.some(opt => opt.id === selected && opt.correct);
    l.question.options.forEach(opt => {
      const btn = options.createEl('button', { cls: 'mll5-option', text: opt.label, attr: { type: 'button' } });
      if (selected === opt.id) btn.addClass(opt.correct ? 'is-correct' : 'is-wrong');
      btn.disabled = answered;
      this.registerDomEvent(btn, 'click', async () => {
        if (this.isBusy || this.state.stage !== 'QUESTION') return;
        this.isBusy = true;
        try {
          this.state.answers[l.id] = opt.id;
          await this.persistState();
          if (this.isDestroyed) return;
          await this.render();
          this.showInlineFeedback(opt.correct ? l.question.feedback : opt.feedback || 'یک بار دیگر از زاویهٔ کاربرد به سؤال نگاه کن.', opt.correct);
        } finally { this.isBusy = false; }
      });
    });
    this.card.createDiv({ cls: 'mll5-inline-feedback', attr: { 'aria-live': 'polite' } });
    if (answered) {
      this.showInlineFeedback(l.question.feedback, true);
      const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
      this.registerDomEvent(next, 'click', () => this.continueQuestion());
    } else if (!l.simulation) this.renderAssistButton('پاسخ را نشان بده', 'question');
  }

  async finishPractice(lesson, feedback, transcript = '') {
    if (this.isBusy || this.isDestroyed || this.lesson !== lesson || this.state.stage !== 'QUESTION') return;
    this.isBusy = true;
    this.state.demoDone[lesson.id] = true;
    try {
      await this.persistState();
      if (this.isDestroyed) return;
      await this.render();
      const announcement = this.card.querySelector('.mlg-feedback');
      announcement?.setText(feedback);
      announcement?.setAttribute('data-result', 'ok');
      if (transcript) this.card.querySelector('.mlt-transcript')?.setText(transcript);
      this.card.querySelector('.mll5-quick-check')?.scrollIntoView?.({ block: 'nearest' });
      this.card.querySelector('.mll5-option')?.focus({ preventScroll: true });
    } finally { this.isBusy = false; }
  }

  async continueQuestion() {
    if (this.isBusy || this.state.stage !== 'QUESTION') return;
    const l = this.lesson;
    if (l.simulation && !this.state.demoDone[l.id]) return;
    if (!l.question.options.some(opt => opt.correct && opt.id === this.state.answers[l.id])) return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      if (l.questionOnly) {
        if (!this.state.completed.includes(l.id)) this.state.completed.push(l.id);
        if (this.state.lessonIndex === this.lessons.length - 1) this.state.stage = 'FINISHED';
        else {
          this.state.lessonIndex += 1;
          this.state.stage = 'QUESTION';
        }
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
      } else this.state.stage = 'CONTEXT';
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  renderAssistButton(label, mode) {
    const wrap = this.card.createDiv({ cls: 'mll5-assist-wrap' });
    const btn = wrap.createEl('button', { cls: 'mll5-assist', attr: { type: 'button' } });
    const icon = btn.createSpan({ cls: 'mll5-assist-icon' });
    try { setIcon(icon, mode === 'fast-forward' ? 'fast-forward' : 'mouse-pointer-click'); } catch (_) {}
    btn.createSpan({ text: label });
    btn.disabled = this.assistBusy;
    this.registerDomEvent(btn, 'click', async () => {
      if (this.assistBusy) return;
      this.assistBusy = true;
      btn.disabled = true;
      btn.addClass('is-busy');
      try { await this.assistCurrentStep(mode); }
      catch (err) {
        console.error('[MLL v5.1] assist error', err);
        new Notice('نتوانستم این گام را خودکار انجام بدهم؛ می‌توانی خودت ادامه بدهی.');
      }
      finally {
        this.assistBusy = false;
        if (btn.isConnected) { btn.disabled = false; btn.removeClass('is-busy'); }
      }
    });
  }

  async assistCurrentStep(mode) {
    if (!this.lesson || !this.state.active) return;
    if (mode === 'question' || this.state.stage === 'QUESTION') return this.assistQuestion();
    if (mode === 'context' || this.state.stage === 'CONTEXT') return this.assistContext(this.resolveContext());
    if (mode === 'demo' || this.state.stage === 'DEMO_READY') {
      await this.markAssisted('demo');
      return this.runDemo();
    }
    if (mode === 'fast-forward' || this.state.stage === 'DEMO_RUNNING') {
      this.fastForwardDemo = true;
      await this.markAssisted('demo-fast-forward');
      this.setDemoHint('»', 'نمونه را سریع‌تر کامل می‌کنم.');
      return;
    }
    if (mode === 'exercise' || this.state.stage === 'EXERCISE') return this.assistExercise();
  }

  async assistQuestion() {
    if (this.isBusy || this.state.stage !== 'QUESTION') return;
    const correct = this.lesson.question.options.find(option => option.correct);
    if (!correct) return;
    this.isBusy = true;
    try {
      this.state.answers[this.lesson.id] = correct.id;
      await this.markAssisted('question');
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  async assistContext(ctx) {
    if (!ctx || ctx.done) {
      this.state.stage = 'DEMO_READY';
      await this.persistState();
      await this.render();
      return;
    }
    await this.markAssisted(`context:${ctx.key}`);
    await this.persistState();
    if (this.isDestroyed || !this.state.active) return;
    const key = ctx.key || '';

    if (key === 'open-left-sidebar') {
      await this.openLeftSidebar();
    } else if (key === 'show-file-explorer' || key === 'open-explorer') {
      await this.openFileExplorer();
    } else if (key === 'create-folder') {
      if (!this.getCourseFolderPath()) {
        await this.app.vault.createFolder(COURSE_FOLDER);
        this.state.courseFolderPath = COURSE_FOLDER;
      }
    } else if (key === 'new-note') {
      await this.createUntitledCandidate();
    } else if (key === 'rename-note') {
      await this.renameCandidateForLesson();
    } else if (key === 'move-note') {
      await this.moveCandidateToCourseFolder();
    } else if (key === 'open-target-note' || key.startsWith('open:')) {
      const path = key.startsWith('open:') ? key.slice(5) : this.resolveBoundPath(this.lesson.notePath);
      await this.openNotePath(path);
    } else if (key === 'edit-mode') {
      await this.ensureEditMode();
    } else if (key === 'missing-seed') {
      const seeded = await ensureSeedNotes(this.app, this.getCourseFolderPath() || COURSE_FOLDER, () => !this.isDestroyed);
      Object.assign(this.state.bindings, seeded);
    } else {
      new Notice('برای این گام اقدام خودکار ایمن تعریف نشده است؛ لطفاً خودت آن را انجام بده.');
    }

    await this.wait(120);
    await this.tick(true);
  }

  async openLeftSidebar() {
    if (isLeftSidebarOpen()) return;
    if (this.app.workspace.leftSplit?.expand) { this.app.workspace.leftSplit.expand(); return; }
    const toggle = findLeftSidebarToggle(true);
    if (toggle instanceof HTMLElement && typeof toggle.click === 'function') {
      toggle.click();
      await this.wait(240);
    }
  }

  async openFileExplorer() {
    if (findVisibleFileExplorer()) return;
    if (!isLeftSidebarOpen()) {
      await this.openLeftSidebar();
      if (this.isDestroyed || !isLeftSidebarOpen()) return;
    }
    const opener = findFileExplorerOpener();
    if (opener instanceof HTMLElement && typeof opener.click === 'function') {
      opener.click();
      await this.wait(260);
      if (this.isDestroyed || findVisibleFileExplorer()) return;
    }
    try {
      const leaves = this.app.workspace.getLeavesOfType?.('file-explorer') || [];
      if (leaves.length && this.app.workspace.revealLeaf) {
        await this.app.workspace.revealLeaf(leaves[0]);
        return;
      }
      const leaf = this.app.workspace.getLeftLeaf?.(false);
      if (leaf?.setViewState) {
        await leaf.setViewState({ type: 'file-explorer', active: true });
        if (this.app.workspace.revealLeaf) await this.app.workspace.revealLeaf(leaf);
      }
    } catch (err) { console.debug('[MLL v5.2] open explorer fallback failed', err); }
  }

  getCourseFolderPath() {
    const saved = this.state.courseFolderPath;
    if (saved && this.app.vault.getAbstractFileByPath(saved) instanceof TFolder) return saved;
    const exact = this.app.vault.getAbstractFileByPath(COURSE_FOLDER);
    if (exact instanceof TFolder) { this.state.courseFolderPath = exact.path; return exact.path; }
    const flexible = findFlexibleFolder(this.app, COURSE_FOLDER);
    if (flexible) { this.state.courseFolderPath = flexible.path; return flexible.path; }
    return null;
  }

  resolveBoundPath(canonicalPath) {
    if (!canonicalPath) return null;
    const bound = this.state.bindings?.[canonicalPath];
    if (bound && this.app.vault.getAbstractFileByPath(bound) instanceof TFile) return bound;
    const base = canonicalPath?.split('/').pop()?.replace(/\.md$/i, '');
    const folderPath = this.getCourseFolderPath();
    const scopedPath = folderPath ? `${folderPath}/${canonicalPath.split('/').pop()}` : canonicalPath;
    if (this.app.vault.getAbstractFileByPath(scopedPath) instanceof TFile) return scopedPath;
    const flexible = base ? findFlexibleFile(this.app, base, folderPath) : null;
    if (flexible) {
      if (!this.state.bindings) this.state.bindings = {};
      this.state.bindings[canonicalPath] = flexible.path;
      return flexible.path;
    }
    return canonicalPath;
  }

  bindCanonical(canonicalPath, actualPath) {
    if (!canonicalPath || !actualPath) return;
    if (!this.state.bindings) this.state.bindings = {};
    this.state.bindings[canonicalPath] = actualPath;
  }

  // Only files created while this tutorial step was active may become candidates.
  // Never infer ownership from a filename, location, or whichever note happens to be active.
  getCreationCandidateFile() {
    const path = this.state.createdCandidate;
    const file = path ? this.app.vault.getAbstractFileByPath(path) : null;
    return this.state.candidateVerified === true && file instanceof TFile && file.extension === 'md' ? file : null;
  }

  desiredTargetInfo() {
    if (this.lesson.context === 'CREATE_FIRST_NOTE') return { path: NOTES.structure, base: 'آموزش 01 - ساختار متن' };
    if (this.lesson.context === 'CREATE_FINAL_NOTE') return { path: NOTES.final, base: 'سؤال‌های مرور من' };
    return { path: this.lesson.notePath, base: this.lesson.notePath?.split('/').pop()?.replace(/\.md$/i, '') || 'یادداشت' };
  }

  async createUntitledCandidate() {
    let n = 0, path;
    do {
      const name = n === 0 ? 'بدون نام.md' : `بدون نام ${n + 1}.md`;
      path = name;
      n += 1;
    } while (this.app.vault.getAbstractFileByPath(path));
    const file = await this.app.vault.create(path, '');
    this.state.createdCandidate = file.path;
    this.state.candidateVerified = true;
    await this.persistState();
    if (!this.isDestroyed) await this.app.workspace.getLeaf(false).openFile(file);
  }

  async renameCandidateForLesson() {
    const info = this.desiredTargetInfo();
    const candidate = this.getCreationCandidateFile();
    if (!(candidate instanceof TFile)) { new Notice('Note مربوط به این مرحله پیدا نشد. Note تازه را فعال کن و دوباره بزن.'); return; }
    const parent = candidate.parent?.path && candidate.parent.path !== '/' ? `${candidate.parent.path}/` : '';
    const newPath = `${parent}${info.base}.md`;
    if (candidate.path === newPath) return;
    if (this.app.vault.getAbstractFileByPath(newPath)) { new Notice('یادداشتی با این نام وجود دارد؛ نام دیگری انتخاب کن.'); return; }
    if (this.app.fileManager?.renameFile) await this.app.fileManager.renameFile(candidate, newPath);
    else if (this.app.vault.rename) await this.app.vault.rename(candidate, newPath);
    this.state.createdCandidate = newPath;
    await this.persistState();
  }

  async moveCandidateToCourseFolder() {
    const info = this.desiredTargetInfo();
    const candidate = this.getCreationCandidateFile();
    if (!(candidate instanceof TFile)) { new Notice('Note مربوط به این مرحله پیدا نشد. Note تازه را فعال کن و دوباره بزن.'); return; }
    let folderPath = this.getCourseFolderPath();
    if (!folderPath) {
      await this.app.vault.createFolder(COURSE_FOLDER);
      folderPath = COURSE_FOLDER;
      this.state.courseFolderPath = folderPath;
    }
    if (this.isDestroyed || !this.state.active) return;
    const destination = `${folderPath}/${candidate.name}`;
    if (candidate.path !== destination && this.app.vault.getAbstractFileByPath(destination)) { new Notice('در پوشهٔ تمرین یادداشتی با این نام وجود دارد. نام را تغییر بده.'); return; }
    if (candidate.path !== destination) {
      if (this.app.fileManager?.renameFile) await this.app.fileManager.renameFile(candidate, destination);
      else if (this.app.vault.rename) await this.app.vault.rename(candidate, destination);
      this.state.createdCandidate = destination;
    }
    this.bindCanonical(info.path, this.state.createdCandidate || destination);
    await this.persistState();
    const movedPath = this.state.createdCandidate || destination;
    if (!this.isDestroyed && getActiveFile(this.app)?.path !== movedPath) await this.openNotePath(movedPath);
  }

  async openNotePath(path) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) return;
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    try { this.app.workspace.setActiveLeaf?.(leaf, { focus: true }); } catch (_) {}
  }

  async ensureEditMode() {
    const view = getActiveMarkdownView(this.app);
    if (!view || view.getMode() === 'source') return;
    await view.leaf.setViewState({ ...view.leaf.getViewState(), state: { ...view.getState(), mode: 'source' } });
    if (!this.isDestroyed) view.editor?.focus();
  }

  async assistExercise() {
    if (this.isBusy || this.isDestroyed) return;
    const l = this.lesson, ex = this.state.exercise;
    const view = getActiveMarkdownView(this.app);
    if (!ex || ex.lessonId !== l.id || view?.file?.path !== ex.notePath || view.getMode() !== 'source') {
      new Notice('برای افزودن نمونه، یادداشت تمرین را در حالت ویرایش باز کن.'); return;
    }
    const { region, length } = this.readExercise(view.editor, ex);
    if (!region.valid) { new Notice('محدودهٔ تمرین پیدا نشد؛ از «فضای تمرین تازه» استفاده کن.'); return; }
    const sample = getAssistExerciseText(l.id);
    if (!sample) return;
    const at = view.editor.offsetToPos(region.end);
    const hasFollowingSection = region.end < length;
    const prefix = region.text.trim() ? (region.text.endsWith('\n') ? '\n' : '\n\n') : '';
    view.editor.replaceRange(prefix + sample + (hasFollowingSection ? '\n\n' : ''), at);
    await this.markAssisted('exercise');
    await this.persistState();
    this.requestTick(true);
  }

  async markAssisted(kind) {
    const id = this.lesson?.id || 'unknown';
    if (!this.state.assisted) this.state.assisted = {};
    if (!Array.isArray(this.state.assisted[id])) this.state.assisted[id] = [];
    if (!this.state.assisted[id].includes(kind)) this.state.assisted[id].push(kind);
  }

  showInlineFeedback(text, good) {
    const el = this.card.querySelector('.mll5-inline-feedback');
    if (!el) return;
    el.textContent = text || '';
    el.className = `mll5-inline-feedback ${good ? 'is-good' : 'is-soft'}`;
  }

  async renderContext(ctx) {
    if (this.isDestroyed || !this.card) return;
    this.resetCard();
    this.card.className = 'mll5-card mll5-stage-context';
    this.card.toggleClass('is-minimized', this.minimized);
    this.lastContextKey = JSON.stringify([ctx.done, ctx.key, ctx.text, ctx.detail]);
    this.renderTop('یک قدم');
    this.card.createEl('h2', { text: ctx.title || 'محیط را آماده کن' });
    const action = this.card.createDiv({ cls: 'mll5-one-action' });
    action.createDiv({ cls: 'mll5-action-icon', text: '→' });
    action.createDiv({ cls: 'mll5-action-text', text: ctx.text });
    if (ctx.detail) this.card.createDiv({ cls: 'mll5-note', text: ctx.detail });
    this.renderAssistButton('این گام را برایم انجام بده', 'context');
    this.updateTarget(ctx.target);
  }

  renderDemoReady() {
    const l = this.lesson;
    this.renderTop('نگاه کن');
    this.card.createEl('h2', { text: l.title });
    this.card.createEl('p', { cls: 'mll5-short', text: l.explain });
    if (l.syntaxFacts?.length) {
      const facts = this.card.createDiv({ cls: 'mll5-syntax-facts' });
      l.syntaxFacts.slice(0, 3).forEach(f => {
        const row = facts.createDiv({ cls: 'mll5-syntax-row' });
        row.createEl('code', { text: f.token });
        row.createSpan({ text: f.meaning });
      });
    }
    const btn = this.card.createEl('button', { cls: 'mll5-primary', text: l.demoLabel || 'نمونه را ببین', attr: { type: 'button' } });
    this.registerDomEvent(btn, 'click', () => this.runDemo());
    const practice = this.card.createEl('button', { cls: 'mll5-help', text: 'خودم از حافظه تمرین می‌کنم', attr: { type: 'button' } });
    this.registerDomEvent(practice, 'click', () => this.insertExercise(false));
    this.card.createDiv({ cls: 'mll5-note', text: 'نمونه ابتدا اینجا نمایش داده می‌شود؛ افزودن آن به یادداشت با انتخاب توست.' });
    this.updateTarget(findActiveEditor());
  }

  renderDemoRunning() {
    this.renderTop('نگاه کن');
    this.card.createEl('h2', { text: 'علامت‌ها را دنبال کن' });
    this.demoHintEl = this.card.createDiv({ cls: 'mll5-demo-hint', attr: { 'aria-live': 'polite' } });
    this.demoHintEl.createEl('code', { text: '…' });
    this.demoHintEl.createSpan({ text: 'Syntax آهسته‌تر نوشته می‌شود؛ به علامت‌ها نگاه کن.' });
    const panels = this.card.createDiv({ cls: 'mll5-demo-panels' });
    const sourcePanel = panels.createDiv({ cls: 'mll5-panel mll5-panel-source' });
    sourcePanel.createDiv({ cls: 'mll5-panel-title', text: 'Markdown' });
    this.demoSourceEl = sourcePanel.createEl('pre', { cls: 'mll5-demo-source', attr: { dir: 'auto', tabindex: '0', 'aria-label': 'متن Markdown نمونه' } });
    this.demoPreviewEl = panels.createDiv({ cls: 'mll5-demo-preview mll5-panel mll5-panel-preview' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-panel-title mll5-demo-preview-title', text: 'پیش‌نمایش' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-demo-preview-body' });
    const controls = this.card.createDiv({ cls: 'mll5-demo-controls' });
    const pause = controls.createEl('button', { cls: 'mll5-demo-control', text: this.demoPaused ? 'ادامه' : 'توقف', attr: { type: 'button' } });
    const skip = controls.createEl('button', { cls: 'mll5-demo-control', text: 'نمایش کامل', attr: { type: 'button' } });
    this.registerDomEvent(pause, 'click', () => {
      this.demoPaused = !this.demoPaused;
      pause.setText(this.demoPaused ? 'ادامه' : 'توقف');
    });
    this.registerDomEvent(skip, 'click', async () => {
      this.fastForwardDemo = true;
      this.demoPaused = false;
      await this.markAssisted('demo-fast-forward');
      this.setDemoHint('»', 'باقی نمونه را یک‌جا کامل می‌کنم.');
    });
    this.updateTarget(null);
  }

  setDemoHint(token, meaning) {
    if (!this.demoHintEl) return;
    this.demoHintEl.empty();
    if (token) this.demoHintEl.createEl('code', { text: token });
    this.demoHintEl.createSpan({ text: meaning || 'به شکل ساخته‌شدن Markdown نگاه کن.' });
  }

  // Render at semantic segment boundaries, not every character (avoids flicker and heavy DOM work).
  async updateLiveDemoPreview(markdown) {
    const preview = this.demoPreviewEl;
    const body = preview?.querySelector('.mll5-demo-preview-body');
    if (!(body instanceof HTMLElement) || !markdown?.trim()) return;
    const epoch = ++this.livePreviewEpoch;
    body.empty();
    try {
      await MarkdownRenderer.render(this.app, markdown, body, this.resolveBoundPath(this.lesson.notePath) || '', this.renderScope);
      if (epoch !== this.livePreviewEpoch || this.isDestroyed || !body.isConnected) return;
      preview.addClass('is-visible');
    } catch (_) {
      if (epoch === this.livePreviewEpoch && body.isConnected) { body.setText(markdown); preview.addClass('is-visible'); }
    }
  }

  async showDemoPreview() {
    const markdown = this.lesson.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
    if (!markdown || !this.demoPreviewEl) return;
    const body = this.demoPreviewEl.querySelector('.mll5-demo-preview-body');
    if (!(body instanceof HTMLElement)) return;
    body.empty?.();
    try {
      await MarkdownRenderer.render(this.app, markdown, body, this.resolveBoundPath(this.lesson.notePath) || '', this.renderScope);
      if (this.isDestroyed || !body.isConnected) return;
      this.demoPreviewEl.addClass('is-visible');
      this.scheduleReposition();
    } catch (_) { body.setText(markdown); this.demoPreviewEl?.addClass('is-visible'); }
  }

  updateDemoAnchor() {
    this.scheduleReposition();
  }

  async waitForDemoResume() {
    while (this.demoPaused && !this.fastForwardDemo && this.state.active && this.state.stage === 'DEMO_RUNNING' && !this.isDestroyed) {
      await this.wait(80);
    }
  }

  async renderExercise() {
    const l = this.lesson;
    this.renderTop('حالا تو');
    this.card.createEl('h2', { text: l.exerciseTitle || 'همین کار را خودت انجام بده' });
    this.card.createEl('p', { cls: 'mll5-short', text: l.task });
    const status = this.card.createDiv({ cls: 'mll5-exercise-status', attr: { 'aria-live': 'polite' } });
    const result = await this.validateCurrentExercise();
    if (this.isDestroyed || !status.isConnected) return;
    status.setText(this.isRevisitHeld('EXERCISE') && result.complete
      ? 'این تمرین قبلاً کامل شده؛ می‌توانی مرورش کنی یا خودت ادامه بدهی.'
      : (result.next || 'در همان فضای مشخص‌شده بنویس.'));
    if (this.isRevisitHeld('EXERCISE') && result.complete) {
      const continueBtn = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
      this.registerDomEvent(continueBtn, 'click', async () => {
        this.clearRevisitHold();
        if (!this.state.completed.includes(this.lesson.id)) this.state.completed.push(this.lesson.id);
        this.state.stage = 'COMPLETE';
        await this.persistState();
        if (!this.isDestroyed) await this.render();
      });
    }
    const help = this.card.createEl('button', { cls: 'mll5-help', text: 'اگر گیر کردم', attr: { type: 'button' } });
    this.registerDomEvent(help, 'click', async () => {
      await this.markAssisted('hint');
      await this.persistState();
      if (this.isDestroyed) return;
      const guide = getHelpGuide(l);
      const box = document.createElement('div');
      box.className = 'mll5-help-text';
      const title = document.createElement('strong');
      title.textContent = 'این را تایپ کن:';
      box.appendChild(title);
      const text = document.createElement('p');
      text.textContent = guide.text;
      box.appendChild(text);
      if (guide.example) {
        const code = document.createElement('code');
        code.textContent = guide.example;
        box.appendChild(code);
      }
      help.replaceWith(box);
      this.scheduleReposition();
    });
    this.renderAssistButton('یک نمونه برایم بنویس', 'exercise');
    const open = this.card.createEl('button', { cls: 'mll5-help', text: 'باز کردن یادداشت تمرین', attr: { type: 'button' } });
    this.registerDomEvent(open, 'click', async () => { await this.openNotePath(this.state.exercise.notePath); if (!this.isDestroyed) await this.ensureEditMode(); });
    const fresh = this.card.createEl('button', { cls: 'mll5-help', text: 'فضای تمرین تازه', attr: { type: 'button' } });
    this.registerDomEvent(fresh, 'click', () => this.insertExercise(false));
    this.overlay?.showForCurrentExercise();
    this.updateTarget(this.overlay?.getProtectedElement() || findActiveEditor());
  }

  updateExerciseStatus(result) {
    const el = this.card?.querySelector('.mll5-exercise-status');
    if (el && result?.next) el.textContent = result.next;
  }

  renderComplete() {
    this.renderTop('عالیه!');
    if (!this.celebratedLessons.has(this.lesson.id)) {
      this.celebratedLessons.add(this.lesson.id);
      this.launchConfetti(false);
    }
    const badge = this.card.createDiv({ cls: 'mll5-success-eyebrow', text: 'یک قدم جلوتر' });
    const box = this.card.createDiv({ cls: 'mll5-success' });
    const icon = box.createDiv({ cls: 'mll5-success-icon' }); setIcon(icon, 'check');
    box.createDiv({ cls: 'mll5-success-text', text: this.state.assisted[this.lesson.id]?.includes('exercise') ? 'ساختار نمونه درست است. این تمرین با کمک انجام شد؛ برای سنجش یادگیری، یک بار هم از حافظه تکرارش کن.' : this.lesson.success || 'ساختار درست است؛ معنای نوشته‌ات را هم خودت بررسی کن.' });
    const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
    this.registerDomEvent(next, 'click', () => this.advanceAfterSuccess());
    const retry = this.card.createEl('button', { cls: 'mll5-help', text: 'دوباره از حافظه تمرین می‌کنم', attr: { type: 'button' } });
    this.registerDomEvent(retry, 'click', () => this.insertExercise(false, true));
  }

  renderFinished() {
    this.resetCard();
    this.card.className = 'mll5-card mll5-finish mll5-finish-screen';
    if (!this.finishCelebrated) {
      this.finishCelebrated = true;
      this.launchConfetti(true);
    }
    const close = this.card.createEl('button', { cls: 'mll5-close mll5-close-finish', text: '×', attr: { type: 'button', 'aria-label': 'بستن آموزش' } });
    this.registerDomEvent(close, 'click', () => this.plugin.stop(true));
    this.card.createDiv({ cls: 'mll5-finish-eyebrow', text: 'پایان کارگاه · شروع تمرین مستقل' });
    const icon = this.card.createDiv({ cls: 'mll5-finish-icon' }); setIcon(icon, 'sparkles');
    this.card.createEl('h2', { text: this.courseDefinition?.finishTitle || 'حالا Markdown فقط علامت نیست.' });
    this.card.createEl('p', { text: this.courseDefinition?.finishText || 'دوره را تمام کردی. این بررسی، شکل Markdown را می‌سنجد؛ برای سنجش یادگیری، بعداً بدون دیدن نمونه یک یادداشت تازه بساز.' });
    const helped = Object.keys(this.state.assisted).filter(id => this.state.assisted[id]?.some(kind => ['exercise', 'question', 'hint'].includes(kind))).length;
    this.card.createEl('p', { text: this.lesson.simulation
      ? `${this.state.completed.length} مأموریت تمرینی کامل شد.`
      : `${this.state.completed.length} درس تکمیل شد؛ در ${helped} درس از پاسخ یا راهنمایی استفاده کردی.` });
    if (this.lesson.simulation) {
      const review = this.card.createEl('button', { cls: 'mll5-help', text: 'مرور آخرین مأموریت', attr: { type: 'button' } });
      this.registerDomEvent(review, 'click', () => this.goBack());
    }
    const btn = this.card.createEl('button', { cls: 'mll5-primary', text: 'تمام', attr: { type: 'button' } });
    this.registerDomEvent(btn, 'click', () => this.plugin.stop(true));
  }

  launchConfetti(big = false) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.body.createDiv({ cls: `mll5-confetti-layer ${big ? 'is-big' : 'is-small'}` });
    this.confettiLayers.add(layer);
    const palette = ['#8b5cf6','#22c55e','#f59e0b','#06b6d4','#ec4899','#f43f5e'];
    const total = big ? 72 : 18;
    const origin = this.card?.getBoundingClientRect?.();
    const ox = origin ? origin.left + origin.width / 2 : window.innerWidth / 2;
    const oy = origin ? origin.top + Math.min(origin.height * .45, 90) : window.innerHeight / 2;
    for (let i = 0; i < total; i++) {
      const bit = layer.createDiv({ cls: 'mll5-confetti-bit' });
      const angle = (Math.PI * 2 * i / total) + (Math.random() - .5) * .7;
      const distance = (big ? 170 : 85) + Math.random() * (big ? 300 : 95);
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - (big ? 90 : 35);
      bit.style.left = `${ox}px`;
      bit.style.top = `${oy}px`;
      bit.style.setProperty('--dx', `${dx}px`);
      bit.style.setProperty('--dy', `${dy}px`);
      bit.style.setProperty('--spin', `${(Math.random() * 720 - 360).toFixed(0)}deg`);
      bit.style.setProperty('--delay', `${(Math.random() * (big ? 180 : 80)).toFixed(0)}ms`);
      bit.style.setProperty('--mll-confetti-color', palette[i % palette.length]);
      bit.style.width = `${5 + Math.random() * 6}px`;
      bit.style.height = `${8 + Math.random() * 10}px`;
      if (i % 5 === 0) bit.addClass('is-round');
    }
    const confettiTimer = window.setTimeout(() => {
      this.timers.delete(confettiTimer);
      layer.remove();
      this.confettiLayers.delete(layer);
    }, big ? 2100 : 1250);
    this.timers.add(confettiTimer);
  }

  resolveContext() {
    const l = this.lesson;
    if (l.context === 'NONE') return { done: true, key: 'none', text: '' };
    if (l.context === 'CREATE_FIRST_NOTE') return this.resolveCreateNoteContext(NOTES.structure, 'آموزش 01 - ساختار متن', false);
    if (l.context === 'CREATE_FINAL_NOTE') return this.resolveCreateNoteContext(NOTES.final, 'سؤال‌های مرور من', true);
    return this.resolveExistingNoteContext(l.notePath);
  }

  resolveCreateNoteContext(targetPath, desiredBase, finalNote) {
    const readyPath = this.resolveBoundPath(targetPath);
    const readyView = getActiveMarkdownView(this.app);
    if (readyView?.file?.path === readyPath && readyView.getMode() === 'source') return { done: true, key: 'ready', text: '' };
    if (!isLeftSidebarOpen()) return {
      done: false, key: 'open-left-sidebar', title: 'اول نوار فایل‌ها را باز کن',
      text: 'نوار سمت چپ بسته است. آن را باز کن.',
      target: findLeftSidebarToggle(true),
      detail: 'فعلاً فقط همین یک کار را انجام بده.'
    };

    const explorer = findVisibleFileExplorer();
    if (!explorer) return {
      done: false, key: 'show-file-explorer', title: 'اول Files را انتخاب کن',
      text: 'از تب‌های نوار کناری، Files را باز کن.',
      target: findFileExplorerOpener(),
      detail: 'بعد از انتخاب Files، دکمه ساخت پوشه مشخص می‌شود.'
    };

    let folderPath = this.getCourseFolderPath();
    if (!folderPath) return {
      done: false, key: 'create-folder', title: 'یک پوشه برای تمرین بساز',
      text: `یک پوشه بساز؛ اسمش می‌تواند مثلاً «${COURSE_FOLDER}» باشد.`,
      target: findNewFolderButton(),
      detail: 'نام دقیق مهم نیست؛ فقط یک پوشه مشخص برای تمرین‌ها داشته باش.'
    };

    let actualPath = this.resolveBoundPath(targetPath);
    let targetFile = this.app.vault.getAbstractFileByPath(actualPath);
    const candidate = this.getCreationCandidateFile();

    if (!(targetFile instanceof TFile)) {
      if (candidate instanceof TFile && candidate.extension === 'md') {
        if (isPlaceholderNoteName(candidate.basename)) return {
          done: false, key: 'rename-note', title: 'برای Note یک اسم بگذار',
          text: finalNote ? 'یک اسم معنادار برای Note انتخاب کن.' : `یک اسم معنادار بگذار؛ مثلاً «${desiredBase}».`,
          target: getActiveFile(this.app)?.path === candidate.path ? (findActiveNoteTitleElement() || findFileNode(candidate.path)) : findFileNode(candidate.path),
          detail: 'کادر بنفش باید روی عنوان خود Note باشد. لازم نیست دقیقاً همان نمونه را تایپ کنی.'
        };
        if (candidate.parent?.path !== folderPath) return {
          done: false, key: 'move-note', title: 'Note را داخل پوشه تمرین ببر',
          text: `از File Explorer خودِ Note را بگیر و داخل پوشه «${folderPath.split('/').pop()}» رها کن.`,
          target: findFileNode(candidate.path),
          detail: 'اگر Note را در Explorer نمی‌بینی، پوشه‌ای که داخلش است را باز کن.'
        };
        this.bindCanonical(targetPath, candidate.path);
        actualPath = candidate.path;
        targetFile = candidate;
      } else {
        return {
          done: false, key: 'new-note', title: finalNote ? 'یک Note برای خودت بساز' : 'یک Note جدید بساز',
          text: 'روی New note کلیک کن.',
          target: findNewNoteButton(),
        };
      }
    }

    const active = getActiveFile(this.app);
    if (!active || active.path !== actualPath) return {
      done: false, key: `open:${actualPath}`, title: 'حالا خودت پیدایش کن',
      text: `از File Explorer یادداشت «${targetFile.basename}» را پیدا کن و بازش کن.`,
      target: findFileNode(actualPath),
      detail: 'اگر همین Note همین حالا باز است، آموزش باید خودکار این قدم را رد کند.',
    };

    if (getActiveMarkdownView(this.app)?.getMode() !== 'source') return {
      done: false, key: 'edit-mode', title: 'برای نوشتن آماده شو',
      text: 'Note را در حالت ویرایش قرار بده.',
      target: findModeToggle() || activeLeafContent(),
    };

    return { done: true, key: 'ready', text: '' };
  }

  resolveExistingNoteContext(canonicalPath) {
    const actualPath = this.resolveBoundPath(canonicalPath);
    const file = this.app.vault.getAbstractFileByPath(actualPath);
    const readyView = getActiveMarkdownView(this.app);
    if (file instanceof TFile && readyView?.file?.path === file.path && readyView.getMode() === 'source') return { done: true, key: 'ready', text: '' };
    if (!(file instanceof TFile)) return { done: false, key: 'missing-seed', title: 'یک لحظه', text: 'یادداشت تمرین آماده نیست. می‌توانی از گزینه «برایم انجام بده» استفاده کنی.', target: null };

    if (!isLeftSidebarOpen()) return {
      done: false, key: 'open-left-sidebar', title: 'نوار سمت چپ را باز کن',
      text: 'برای پیدا کردن Note بعدی، ابتدا نوار سمت چپ را باز کن.',
      target: findLeftSidebarToggle(true),
    };

    const active = getActiveFile(this.app);
    if (!active || active.path !== actualPath) {
      const explorer = findVisibleFileExplorer();
      if (!explorer) return {
        done: false, key: 'show-file-explorer', title: 'اول Files را انتخاب کن',
        text: 'از تب‌های نوار کناری، Files را باز کن تا یادداشت‌ها دیده شوند.',
        target: findFileExplorerOpener(),
      };
      return {
        done: false, key: `open:${actualPath}`, title: 'یادداشت بعدی را پیدا کن',
        text: `از File Explorer یادداشت «${file.basename}» را پیدا کن و بازش کن.`,
        target: findFileNode(actualPath),
        detail: 'کادر بنفش باید روی خود نام Note قرار بگیرد، نه کل Files.',
      };
    }

    if (getActiveMarkdownView(this.app)?.getMode() !== 'source') return {
      done: false, key: 'edit-mode', title: 'حالت ویرایش',
      text: 'Note را در حالت ویرایش قرار بده.',
      target: findModeToggle() || activeLeafContent()
    };
    return { done: true, key: 'ready', text: '' };
  }

  async typeDemoSyntax(editor, seg, reduced) {
    const text = seg.text || '';
    if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
    const start = editor.getCursor();
    this.setDemoHint('', seg.meaning || 'این علامت بخشی از syntax است.');
    if (reduced || this.fastForwardDemo) {
      editor.replaceRange(text, start);
      const end = advanceCursor(start, text);
      editor.setSelection(start, end);
      this.setDemoHint(text, seg.meaning || 'این علامت بخشی از syntax است.');
      this.updateDemoAnchor();
      await this.wait(reduced ? 0 : 160);
      editor.setCursor(end);
      return;
    }
    let end = start;
    for (const ch of [...text]) {
      await this.waitForDemoResume();
      if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
      if (this.fastForwardDemo) {
        const typedLen = editor.posToOffset(end) - editor.posToOffset(start);
        const remaining = text.slice(typedLen);
        editor.setCursor(end);
        editor.replaceRange(remaining, end);
        end = advanceCursor(end, remaining);
        break;
      }
      editor.setCursor(end);
      editor.replaceRange(ch, end);
      end = advanceCursor(end, ch);
      editor.setSelection(start, end);
      this.setDemoHint(editor.getRange(start, end), seg.meaning || 'به این علامت‌ها دقت کن.');
      this.updateDemoAnchor();
      await this.wait(seg.charPause || 165);
    }
    editor.setSelection(start, end);
    this.setDemoHint(text, seg.meaning || 'این علامت بخشی از syntax است.');
    this.updateDemoAnchor();
    await this.waitForDemoResume();
    if (!this.fastForwardDemo) await this.wait(seg.pause || 1050);
    editor.setCursor(end);
  }

  async typeDemoText(editor, text, speed, reduced) {
    if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
    if (reduced || this.fastForwardDemo || !speed) {
      const p = editor.getCursor();
      editor.replaceRange(text, p);
      editor.setCursor(advanceCursor(p, text));
      this.updateDemoAnchor();
      return;
    }
    const chars = [...text];
    for (let i = 0; i < chars.length; i++) {
      await this.waitForDemoResume();
      if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
      const p = editor.getCursor();
      if (this.fastForwardDemo) {
        const remaining = chars.slice(i).join('');
        editor.replaceRange(remaining, p);
        editor.setCursor(advanceCursor(p, remaining));
        this.updateDemoAnchor();
        return;
      }
      const ch = chars[i];
      editor.replaceRange(ch, p);
      editor.setCursor(advanceCursor(p, ch));
      this.updateDemoAnchor();
      let delay = speed;
      if (ch === '\n') delay *= 3.2;
      else if (/[،؛.!؟?]/.test(ch)) delay *= 2.1;
      await this.wait(delay);
    }
  }

  async runDemo() {
    if (this.isBusy || this.isDestroyed || this.state.stage !== 'DEMO_READY') return;
    this.clearRevisitHold();
    this.isBusy = true;
    this.demoAbort = false;
    this.fastForwardDemo = false;
    this.demoPaused = false;
    try {
      this.state.stage = 'DEMO_RUNNING';
      await this.persistState();
      if (this.isDestroyed) return;
      await this.render();
      let lastPaint = null;
      const editor = new DemoBuffer(buffer => {
        if (this.isDestroyed || !this.demoSourceEl?.isConnected) return;
        const el = this.demoSourceEl;
        const selection = buffer.selection;
        const from = selection ? selection[0] : null;
        const to = selection ? selection[1] : null;
        // A cursor-only update often follows insertion. If the displayed value
        // and highlight are identical, do not recreate text and mark nodes.
        if (!lastPaint || lastPaint.el !== el || lastPaint.value !== buffer.value ||
            lastPaint.selected !== !!selection || lastPaint.from !== from || lastPaint.to !== to) {
          el.empty();
          if (selection) {
            el.appendText(buffer.value.slice(0, from));
            el.createEl('mark', { text: buffer.value.slice(from, to) });
            el.appendText(buffer.value.slice(to));
          } else el.setText(buffer.value);
          lastPaint = { el, value: buffer.value, selected: !!selection, from, to };
        }
        // Preserve the original scroll behavior, including cursor-only updates.
        el.scrollTop = el.scrollHeight;
      });
      const reduced = this.plugin.settings.demoSpeed === 'instant' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const factor = this.plugin.settings.demoSpeed === 'normal' ? 0.45 : 1;
      for (const seg of this.lesson.demo) {
        await this.waitForDemoResume();
        if (this.isDestroyed || this.demoAbort || !this.state.active) return;
        if (seg.kind === 'pause') { if (!reduced && !this.fastForwardDemo) await this.wait((seg.ms || 650) * factor); }
        else if (seg.kind === 'syntax') await this.typeDemoSyntax(editor, { ...seg, charPause: (seg.charPause || 165) * factor, pause: (seg.pause || 1050) * factor }, reduced);
        else {
          this.setDemoHint('', seg.meaning || 'حالا متن معمولی نوشته می‌شود.');
          await this.typeDemoText(editor, seg.text, (seg.speed || 68) * factor, reduced);
        }
        if (this.isDestroyed || this.demoAbort) return;
        if (seg.kind !== 'pause') await this.updateLiveDemoPreview(editor.getValue());
      }
      if (this.isDestroyed || !this.state.active) return;
      this.state.stage = 'DEMO_REVIEW';
      this.state.demoDone[this.lesson.id] = true;
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } catch (err) {
      if (this.isDestroyed || err?.message === 'MLL_DEMO_ABORT') return;
      this.state.stage = 'DEMO_READY';
      this.plugin.reportError(err);
      await this.render();
    } finally { this.isBusy = false; }
  }

  async renderDemoReview() {
    this.renderTop('نمونه را بررسی کن');
    this.card.createEl('h2', { text: this.lesson.title });
    const markdown = this.lesson.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
    const panels = this.card.createDiv({ cls: 'mll5-demo-panels' });
    const sourcePanel = panels.createDiv({ cls: 'mll5-panel mll5-panel-source' });
    sourcePanel.createDiv({ cls: 'mll5-panel-title', text: 'Markdown' });
    sourcePanel.createEl('pre', { cls: 'mll5-demo-source', text: markdown, attr: { dir: 'auto', tabindex: '0', 'aria-label': 'متن Markdown نمونه' } });
    this.demoPreviewEl = panels.createDiv({ cls: 'mll5-demo-preview mll5-panel mll5-panel-preview' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-panel-title mll5-demo-preview-title', text: 'نتیجهٔ همین Markdown' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-demo-preview-body' });
    const insert = this.card.createEl('button', { cls: 'mll5-primary', text: 'افزودن نمونه و شروع تمرین', attr: { type: 'button' } });
    this.registerDomEvent(insert, 'click', () => this.insertExercise(true));
    const practice = this.card.createEl('button', { cls: 'mll5-help', text: 'فقط فضای تمرین؛ از حافظه می‌نویسم', attr: { type: 'button' } });
    this.registerDomEvent(practice, 'click', () => this.insertExercise(false));
    await this.showDemoPreview();
  }

  async insertExercise(includeDemo, retry = false) {
    if (this.isBusy || this.isDestroyed || !this.state.active) return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      const l = this.lesson;
      const path = this.state.exercise?.notePath || this.resolveBoundPath(l.notePath);
      const view = getActiveMarkdownView(this.app);
      if (!path || view?.file?.path !== path || view.getMode() !== 'source') {
        new Notice('ابتدا یادداشت تمرین را در حالت ویرایش باز کن.');
        return;
      }
      const editor = view.editor, content = editor.getValue();
      if (splitFences(content).openFence) {
        new Notice('یک بلوک کد در یادداشت باز مانده است؛ ابتدا آن را با علامت پایانی ببند، سپس تمرین را اضافه کن.');
        return;
      }
      const markdown = l.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
      const demo = includeDemo ? `${content ? '\n\n' : ''}## نمونه · ${l.demoName || l.title}\n\n${markdown}\n\n` : '';
      const section = createExerciseSection(content + demo, l);
      // A single synchronous insertion preserves all existing text and the undo boundary.
      editor.replaceRange(demo + section.addition, editor.offsetToPos(content.length));
      this.state.exercise = { lessonId: l.id, notePath: view.file.path, start: section.start, anchor: section.anchor };
      this.bindCanonical(l.notePath, view.file.path);
      if (retry) {
        this.state.completed = this.state.completed.filter(id => id !== l.id);
        this.state.assisted[l.id] = (this.state.assisted[l.id] || []).filter(kind => !['exercise', 'hint'].includes(kind));
      }
      this.state.stage = 'EXERCISE';
      editor.setCursor(editor.offsetToPos(section.start));
      editor.focus();
      await this.persistState();
      if (!this.isDestroyed) { await this.render(); this.overlay?.showForCurrentExercise(true); }
    } finally { this.isBusy = false; }
  }

  readExercise(editor, exercise) {
    // CodeMirror 6 replaces its immutable Text object on each document edit.
    // Without that version marker always read from the editor again.
    const doc = editor.cm?.state?.doc;
    const cached = this.exerciseCache;
    if (doc && cached?.doc === doc && cached.anchor === exercise.anchor && cached.lesson === this.lesson) {
      return cached;
    }
    const value = editor.getValue();
    const region = locateExercise(value, exercise);
    const entry = { doc, anchor: exercise.anchor, lesson: this.lesson, region, length: value.length };
    this.exerciseCache = doc ? entry : null;
    return entry;
  }

  async validateCurrentExercise() {
    const ex = this.state.exercise, l = this.lesson;
    if (!ex || ex.lessonId !== l.id) return { complete: false, next: l.task };
    const file = this.app.vault.getAbstractFileByPath(ex.notePath);
    if (!(file instanceof TFile)) return { complete: false, next: 'یادداشت تمرین پیدا نشد؛ آن را بازیابی کن یا دوره را دوباره شروع کن.' };
    const view = getActiveMarkdownView(this.app);
    if (view?.file?.path !== ex.notePath || view.getMode() !== 'source') return { complete: false, next: 'برای ادامه، یادداشت تمرین را در حالت ویرایش باز کن.' };
    const entry = this.readExercise(view.editor, ex);
    const { region } = entry;
    if (!region.valid) return { complete: false, next: ex.anchor ? 'عنوان محدودهٔ تمرین تغییر کرده یا تکراری است. «فضای تمرین تازه» را بزن و پاسخ را آنجا بنویس.' : 'این تمرین از نسخهٔ قدیمی است. «فضای تمرین تازه» را بزن و پاسخ قبلی را به آن منتقل کن.' };
    ex.start = region.start;
    entry.result ??= validateLesson(l.id, region.text);
    return entry.result;
  }

  async advanceAfterSuccess() {
    if (this.isDestroyed || this.isBusy || !this.state.active || this.state.stage !== 'COMPLETE') return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      if (this.state.exercise) {
        const result = await this.validateCurrentExercise();
        if (this.isDestroyed) return;
        if (!result.complete) {
          // A closed note or switched view does not invalidate an already completed exercise.
          // Return to the exercise with a recoverable message instead of erasing progress.
          const file = this.app.vault.getAbstractFileByPath(this.state.exercise.notePath);
          if (!(file instanceof TFile)) {
            new Notice('یادداشت تمرین در دسترس نیست. فایل را بازیابی کن؛ پیشرفت قبلی حفظ شد.');
            return;
          }
          const activeView = getActiveMarkdownView(this.app);
          if (activeView?.file?.path !== file.path || activeView.getMode() !== 'source') {
            new Notice('برای بررسی دوباره، یادداشت تمرین را در حالت ویرایش باز کن.');
            return;
          }
          this.state.stage = 'EXERCISE';
          this.state.completed = this.state.completed.filter(id => id !== this.lesson.id);
          await this.persistState();
          if (!this.isDestroyed) await this.render();
          return;
        }
      }
      if (this.lesson.id === 'note') {
        const seeded = await ensureSeedNotes(this.app, this.getCourseFolderPath() || COURSE_FOLDER, () => !this.isDestroyed);
        if (this.isDestroyed) return;
        Object.assign(this.state.bindings, seeded);
      }
      this.overlay?.hide();
      this.state.exercise = null;
      if (this.state.lessonIndex >= this.lessons.length - 1) this.state.stage = 'FINISHED';
      else {
        this.state.lessonIndex += 1;
        this.state.stage = 'QUESTION';
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
      }
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  async persistState() {
    if (this.isDestroyed) return;
    await this.persist({
      active: this.state.active,
      lessonIndex: this.state.lessonIndex,
      stage: this.state.stage,
      answers: { ...(this.state.answers || {}) },
      completed: [...(this.state.completed || [])],
      demoDone: { ...(this.state.demoDone || {}) },
      exercise: this.state.exercise ? { ...this.state.exercise } : null,
      createdCandidate: this.state.createdCandidate || null,
      candidateVerified: this.state.candidateVerified === true,
      assisted: { ...(this.state.assisted || {}) },
      bindings: { ...(this.state.bindings || {}) },
      courseFolderPath: this.state.courseFolderPath || null,
    });
  }

  updateTarget(target) {
    const normalized = normalizeTargetElement(target);
    if (this.currentTarget && this.currentTarget !== normalized) this.currentTarget.classList.remove('mll5-target');
    this.currentTarget = normalized;
    if (this.currentTarget) this.currentTarget.classList.add('mll5-target');
    this.scheduleReposition();
  }

  scheduleReposition() {
    if (this.isDestroyed || !this.card || this.raf) return;
    this.raf = window.requestAnimationFrame(() => {
      this.raf = null;
      this.reposition();
      this.overlay?.reposition();
    });
  }

  reposition() {
    if (this.isDestroyed || !this.card || this.dragState) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const margin = 12;
    const cardRect = this.card.getBoundingClientRect();
    const protectedRects = collectProtectedRects(this);
    const elementRect = this.currentTarget?.getBoundingClientRect?.() || null;
    const stageAnchor = getStageAnchorRect(this);
    const targetRect = isRectVisible(elementRect) ? elementRect : (isRectVisible(this.demoAnchorRect) ? this.demoAnchorRect : stageAnchor);
    if (targetRect) protectedRects.push(expandRect(targetRect, this.state.stage === 'DEMO_RUNNING' ? 58 : 14));

    let best = null;
    if (this.manualPosition && this.manualPositionScope === this.positionScopeKey()) {
      best = { ...this.manualPosition, kind: 'manual', penalty: -1e12 };
    } else if (this.card.hasClass('mlg-vscode-card') && !this.minimized) {
      best = { left: (vw - cardRect.width) / 2, top: (vh - cardRect.height) / 2, kind: 'workshop' };
    } else if (this.plugin.settings.fixedPosition) {
      best = { left: vw - cardRect.width - margin, top: margin, kind: 'fixed', penalty: -1e11 };
    } else if (['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage) && this.demoPinnedPosition) {
      best = { left: this.demoPinnedPosition.left, top: this.demoPinnedPosition.top, kind: 'demo-pinned', penalty: -1e10 };
    } else if (this.state.stage === 'COMPLETE' && this.completePinnedPosition) {
      best = { left: this.completePinnedPosition.left, top: this.completePinnedPosition.top, kind: 'complete-pinned', penalty: -1e10 };
    } else {
      const candidates = buildCoachCandidates(cardRect.width, cardRect.height, vw, vh, targetRect);
      for (const c of candidates) {
        const rect = { left: c.left, top: c.top, right: c.left + cardRect.width, bottom: c.top + cardRect.height, width: cardRect.width, height: cardRect.height };
        let penalty = 0;
        protectedRects.forEach(r => { penalty += overlapArea(rect, r) * 45; });
        if (targetRect) penalty += distancePenalty(rect, targetRect) * 0.62;
        if (!targetRect && c.kind === 'sidebar') penalty -= 1200;
        if (targetRect && ['left','right','top','bottom','editor-gutter'].includes(c.kind)) penalty -= 1250;
        if (this.state.stage === 'EXERCISE' && c.kind === 'bottom') penalty -= 380;
        if (this.state.stage === 'DEMO_RUNNING' && ['left','right'].includes(c.kind)) penalty -= 420;
        // Hysteresis: staying near the previous placement is preferable to small up/down jumps.
        if (this.lastPlacement === c.kind) penalty -= 260;
        if (this.lastCardPosition) penalty += Math.hypot(c.left - this.lastCardPosition.left, c.top - this.lastCardPosition.top) * 0.12;
        if (rect.left < margin || rect.top < margin || rect.right > vw - margin || rect.bottom > vh - margin) penalty += 1e9;
        if (!best || penalty < best.penalty) best = { ...c, penalty };
      }
    }
    if (!best) best = { left: margin, top: margin, kind: 'fallback' };

    const left = clamp(best.left, margin, Math.max(margin, vw - cardRect.width - margin));
    const top = clamp(best.top, margin, Math.max(margin, vh - cardRect.height - margin));
    this.card.style.left = `${left}px`;
    this.card.style.top = `${top}px`;
    this.card.dataset.placement = best.kind;
    this.lastPlacement = best.kind;
    this.lastCardPosition = { left, top };
    if (['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage) && !this.demoPinnedPosition && best.kind !== 'manual') {
      this.demoPinnedPosition = { left, top };
    }

    if (elementRect && isRectVisible(elementRect)) {
      const target = normalizeSpotlightRect(this.currentTarget, elementRect);
      const pad = 6;
      this.spotlight.addClass('is-visible');
      this.spotlight.style.left = `${target.left - pad}px`;
      this.spotlight.style.top = `${target.top - pad}px`;
      this.spotlight.style.width = `${target.width + pad * 2}px`;
      this.spotlight.style.height = `${target.height + pad * 2}px`;
    } else {
      this.spotlight.removeClass('is-visible');
    }
  }

  destroy() {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.demoAbort = true;
    if (this.plugin.controller === this) this.plugin.controller = null;
    this.plugin.removeChild(this);
  }

  onunload() {
    this.isDestroyed = true;
    this.exerciseCache = null;
    this.demoAbort = true;
    this.dragCleanup?.();
    for (const layer of this.confettiLayers) layer.remove();
    this.confettiLayers.clear();
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
    for (const resolve of this.waiters.values()) resolve();
    this.waiters.clear();
    this.createdWhileWaiting.clear();
    this.overlay?.hide();
    this.currentTarget?.classList.remove('mll5-target');
    this.resizeObserver?.disconnect();
    if (this.raf) window.cancelAnimationFrame(this.raf);
    this.root?.remove();
  }
}


// ---- 30-editor-guidance.js ----
// ============================================================================
// Editor guidance overlay: exercise zone, ghost text and Caret beacon
// ============================================================================
class ExerciseOverlay extends Component {
  constructor(controller) {
    super();
    this.controller = controller;
    this.el = null;
    this.label = null;
    this.ghost = null;
    this.hover = false;
    this.focus = false;
    this.beacon = null;
    this.caretTip = null;
  }

  onload() {
    this.el = document.body.createDiv({ cls: 'mll5-exercise-zone' });
    this.el.setAttribute('dir', 'rtl');
    this.label = this.el.createDiv({ cls: 'mll5-exercise-label', text: '✍️ حالا تو' });
    this.ghost = this.el.createDiv({ cls: 'mll5-ghost' });
    this.beacon = document.body.createDiv({ cls: 'mll5-caret-beacon' });
    this.caretTip = document.body.createDiv({ cls: 'mll5-caret-tip', text: 'از اینجا شروع کن' });
    this.caretTip.setAttribute('dir', 'rtl');
  }

  getProtectedElement() { return this.el; }

  async showForCurrentExercise(forceCursor = false) {
    if (!this.el) return;
    this.el.addClass('is-visible');
    const l = this.controller.lesson;
    this.ghost.setText(l.ghost || 'اینجا بنویس…');
    if (this.caretTip) this.caretTip.setText(l.caretGuide || l.task || 'از اینجا شروع کن');
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    if (forceCursor && ex && view && getActiveFile(this.controller.app)?.path === ex.notePath) {
      try { view.editor.setCursor(view.editor.offsetToPos(ex.start)); view.editor.focus(); } catch (_) {}
    }
    await this.refresh();
  }

  hide() {
    this.el?.removeClass('is-visible', 'has-text', 'is-focus', 'is-hover');
    if (this.el) this.el.style.visibility = 'visible';
    this.beacon?.removeClass('is-visible');
    this.caretTip?.removeClass('is-visible');
  }

  async refresh() {
    if (!this.el || this.controller.isDestroyed || this.controller.state.stage !== 'EXERCISE') { this.hide(); return; }
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    const active = getActiveFile(this.controller.app);
    if (!ex || !view || active?.path !== ex.notePath || view.getMode() !== 'source') { this.hide(); return; }
    this.el.addClass('is-visible');
    const entry = this.controller.readExercise(view.editor, ex);
    const { region } = entry;
    if (!region.valid) { this.hide(); return; }
    const start = region.start;
    ex.start = start;
    const text = region.text;
    const cursorOffset = view.editor.posToOffset(view.editor.getCursor());
    this.focus = cursorOffset >= start && cursorOffset <= region.end;
    const hasText = text.trim().length > 0;
    this.el.toggleClass('has-text', hasText);
    this.el.toggleClass('is-focus', this.focus);
    this.ghost.toggleClass('is-hidden', hasText);
    const result = this.controller.lesson?.validate ? (entry.guide ??= this.controller.lesson.validate(text)) : null;
    if (this.caretTip) this.caretTip.setText(getAdaptiveCaretGuide(this.controller.lesson, text, result));
    this.caretTip?.toggleClass('is-dimmed', !!result?.complete);
    this.reposition(region);
  }

  updateHover(pointer) {
    if (!this.el?.hasClass('is-visible')) return;
    const r = this.el.getBoundingClientRect();
    this.hover = pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
    this.el.toggleClass('is-hover', this.hover);
  }

  reposition(currentRegion) {
    if (!this.el?.hasClass('is-visible')) return;
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    const active = getActiveFile(this.controller.app);
    if (!ex || !view || active?.path !== ex.notePath) return;
    const editorDom = findActiveEditor();
    if (!editorDom) return;
    const editorRect = editorDom.getBoundingClientRect();
    const region = currentRegion ?? this.controller.readExercise(view.editor, ex).region;
    if (!region.valid) { this.hide(); return; }
    const start = region.start;
    let top = editorRect.top + 80;
    let left = editorRect.left + 28;
    let right = editorRect.right - 28;
    let height = 74;
    try {
      const cm = view.editor.cm;
      if (cm?.coordsAtPos) {
        const a = cm.coordsAtPos(start);
        const b = cm.coordsAtPos(region.end);
        if (a) {
          if (a.bottom < editorRect.top || a.top > editorRect.bottom) {
            this.el.style.visibility = 'hidden';
            this.beacon?.removeClass('is-visible');
            this.caretTip?.removeClass('is-visible');
            return;
          }
          this.el.style.visibility = 'visible';
          top = a.top - 8;
          left = Math.max(editorRect.left + 18, a.left - 18);
          right = editorRect.right - 24;
          if (b) height = clamp((b.bottom - a.top) + 48, 74, 220);
        }
      }
    } catch (_) {}
    if (!Number.isFinite(top) || !Number.isFinite(left)) { this.hide(); return; }
    const width = Math.max(40, Math.min(right - left, editorRect.right - left - 8));
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;
    this.el.style.width = `${width}px`;
    this.el.style.minHeight = `${height}px`;

    // A visual-only Caret guide: no marker or helper text is written to Markdown.
    try {
      const cm = view.editor.cm;
      const cursorOffset = view.editor.posToOffset(view.editor.getCursor());
      const guideOffset = this.focus ? cursorOffset : start;
      const caret = cm?.coordsAtPos?.(guideOffset);
      if (caret && caret.bottom > editorRect.top && caret.top < editorRect.bottom && this.beacon && this.caretTip) {
        const x = clamp(caret.left, editorRect.left + 8, editorRect.right - 8);
        const y = clamp(caret.top, editorRect.top + 8, editorRect.bottom - 26);
        this.beacon.style.left = `${x - 7}px`;
        this.beacon.style.top = `${y + 2}px`;
        this.beacon.addClass('is-visible');
        const tipWidth = 170;
        const gap = 44;
        const placeRight = x + tipWidth + gap < editorRect.right;
        const tipLeft = placeRight ? x + gap : Math.max(editorRect.left + 8, x - tipWidth - gap);
        this.caretTip.style.left = `${tipLeft}px`;
        this.caretTip.style.top = `${Math.max(editorRect.top + 8, y - 12)}px`;
        this.caretTip.toggleClass('is-right-of-caret', placeRight);
        this.caretTip.toggleClass('is-left-of-caret', !placeRight);
        this.caretTip.addClass('is-visible');
      } else {
        this.beacon?.removeClass('is-visible');
        this.caretTip?.removeClass('is-visible');
      }
    } catch (_) {}
  }

  onunload() {
    this.el?.remove();
    this.beacon?.remove();
    this.caretTip?.remove();
  }
}


// ---- 40-lessons.js ----
// ============================================================================
// Lesson content
// ============================================================================
function buildLessons() {
  const q = (text, options, feedback) => ({ q: text, options, feedback });
  const opt = (id, label, correct, feedback) => ({ id, label, correct, feedback });

  const lessons = [
    {
      id: 'intro', title: 'یادگیری بهتر، نه یادداشت بیشتر', context: 'NONE', notePath: null, questionOnly: true,
      question: q('وقتی مطلبی را خواندی، کدام کار بیشتر تو را مجبور می‌کند واقعاً آن را به یاد بیاوری؟', [
        opt('reread', 'همان متن را دوباره بخوانم', false),
        opt('retrieve', 'منبع را ببندم و از حافظه جواب بدهم', true),
        opt('mark', 'بخش‌های بیشتری را رنگی کنم', false),
      ], 'قرار است Markdown را برای ساختن فرصت‌های فکر کردن، بازیابی و مرور به کار ببریم.'),
      explain: 'Markdown یک روش ساده برای ساختار دادن به متن است.',
      syntaxFacts: [{ token: '#', meaning: 'علامت‌ها به متن نقش می‌دهند.' }],
      demoName: 'شروع',
      demo: [{ kind: 'text', text: 'این دوره را با ساختن یک دفتر واقعی شروع می‌کنیم.' }],
      task: 'یک جمله کوتاه بنویس: دوست داری چه چیزی را بهتر یاد بگیری؟',
      ghost: 'مثلاً: می‌خواهم زیست را طوری بخوانم که هفته بعد هم یادم بماند…',
      hint: 'فقط یک جمله از خودت کافی است.',
      success: 'خوبه؛ حالا برای این هدف یک محیط واقعی می‌سازیم.',
    },
    {
      id: 'note', title: 'Note؛ جایی برای فکر کردن', context: 'CREATE_FIRST_NOTE', notePath: NOTES.structure,
      question: q('برای تمرین Markdown بهتر است کجا کار کنی؟', [
        opt('popup', 'فقط داخل پنجره آموزش', false), opt('note', 'داخل یک Note واقعی در Obsidian', true), opt('memory', 'فقط syntax را حفظ کنم', false)
      ], 'چیزی که داخل Note واقعی می‌سازی بعد از پایان آموزش هم باقی می‌ماند.'),
      explain: 'Note همان فایل Markdown است؛ واحد اصلی نوشتن در Obsidian.',
      syntaxFacts: [], demoName: 'اولین Note',
      demo: [{ kind: 'text', text: 'این Note قرار است دفتر تمرین من باشد.' }],
      task: 'در فضای مشخص‌شده یک موضوع واقعی برای یادگیری بنویس.',
      ghost: 'مثلاً: موضوع من برای این هفته «حافظه و یادگیری» است…',
      hint: 'یک عبارت کوتاه کافی است؛ هنوز Markdown خاصی لازم نیست.',
      success: 'دفتر آماده شد؛ حالا به متن ساختار می‌دهیم.',
    },
    {
      id: 'headings', title: 'Heading؛ نقشه‌ی متن', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('برای اینکه یک Note بلند را سریع‌تر مرور کنی، کدام ساختار مناسب‌تر است؟', [
        opt('allbold', 'همه متن را Bold کنم', false), opt('heading', 'بخش‌ها را با Heading نام‌گذاری کنم', true), opt('url', 'لینک خارجی اضافه کنم', false)
      ], 'Headingها به چشم نشان می‌دهند هر بخش درباره چیست.'),
      explain: 'Heading متن را به بخش‌های قابل مرور تقسیم می‌کند.',
      syntaxFacts: [
        { token: '#', meaning: 'عنوان اصلی' }, { token: '##', meaning: 'زیرعنوان' }, { token: '###', meaning: 'یک سطح پایین‌تر' }
      ], demoName: 'Heading',
      demo: [
        { kind: 'syntax', text: '#', meaning: '# یعنی عنوان اصلی' }, { kind: 'text', text: ' یادگیری بهتر\n' },
        { kind: 'syntax', text: '##', meaning: '## یعنی زیرعنوان' }, { kind: 'text', text: ' سؤال‌های مرور\n' },
        { kind: 'syntax', text: '###', meaning: '### یعنی بخش کوچک‌تر' }, { kind: 'text', text: ' مثال شخصی' },
      ],
      task: 'یک H2 برای بخشی که می‌خواهی بعداً مرور کنی بساز.',
      ghost: 'با ## شروع کن؛ مثلاً: ## چیزهایی که هنوز نمی‌فهمم',
      hint: 'دو # بنویس، یک فاصله بده، بعد عنوان را بنویس.',
    },
    {
      id: 'emphasis', title: 'تأکید؛ فقط روی چیز مهم', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('اگر تقریباً همه متن را Bold کنی چه اتفاقی می‌افتد؟', [
        opt('strong', 'همه چیز واضح‌تر می‌شود', false), opt('lost', 'تأکید بصری ارزش خودش را از دست می‌دهد', true), opt('memory', 'همه چیز حتماً حفظ می‌شود', false)
      ], 'تأکید وقتی مفید است که انتخابی باشد.'),
      explain: 'Bold و Italic برای برجسته‌کردن محدودند، نه برای رنگی‌کردن همه صفحه.',
      syntaxFacts: [{ token: '**متن**', meaning: 'Bold' }, { token: '*متن*', meaning: 'Italic' }], demoName: 'Bold و Italic',
      demo: [
        { kind: 'syntax', text: '**', meaning: 'دو ستاره یعنی شروع Bold' }, { kind: 'text', text: 'اصل مهم' }, { kind: 'syntax', text: '**', meaning: 'دو ستاره Bold را می‌بندد' },
        { kind: 'text', text: ': قبل از نگاه کردن، تلاش کن.\n' },
        { kind: 'syntax', text: '*', meaning: 'یک ستاره یعنی Italic' }, { kind: 'text', text: 'یادآوری کوتاه' }, { kind: 'syntax', text: '*', meaning: 'Italic تمام شد' },
      ],
      task: 'یک نکته را Bold و یک واژه یا عبارت دیگر را Italic کن.',
      ghost: 'مثلاً: **اصل من:** ... و *یادآوری:* ...',
      hint: 'Bold: **متن**  |  Italic: *متن*',
    },
    {
      id: 'bullets', title: 'Bullet؛ ایده‌های هم‌سطح', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('سه نکته هم‌سطح داری و ترتیبشان مهم نیست. بهترین ساختار چیست؟', [
        opt('paragraph', 'یک پاراگراف', false), opt('bullet', 'Bullet list', true), opt('order', 'فهرست شماره‌دار', false)
      ], 'Bullet برای چند نکته هم‌سطح و بدون ترتیب اجباری مناسب است.'),
      explain: 'Bullet چند ایده مستقل را از دل یک پاراگراف بیرون می‌کشد.',
      syntaxFacts: [{ token: '- ', meaning: 'شروع یک Bullet' }], demoName: 'Bullet list',
      demo: [
        { kind: 'syntax', text: '- ', meaning: 'خط تیره + فاصله یعنی Bullet' }, { kind: 'text', text: 'قبل از مطالعه سؤال بساز\n' },
        { kind: 'syntax', text: '- ', meaning: 'هر خط یک Bullet تازه' }, { kind: 'text', text: 'بدون نگاه جواب بده\n' },
        { kind: 'syntax', text: '- ', meaning: 'همان ساختار تکرار می‌شود' }, { kind: 'text', text: 'اشتباه را اصلاح کن' },
      ],
      task: 'سه Bullet درباره روش مطالعه خودت بنویس.',
      ghost: 'هر خط را با - و یک فاصله شروع کن…', hint: 'نمونه: - سؤال بساز',
    },
    {
      id: 'ordered', title: 'فهرست شماره‌دار؛ وقتی ترتیب مهم است', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('برای یک فرایند سه‌مرحله‌ای که ترتیبش مهم است، کدام مناسب‌تر است؟', [
        opt('bullet', 'Bullet', false), opt('ordered', 'فهرست شماره‌دار', true), opt('quote', 'Quote', false)
      ], 'شماره‌ها نشان می‌دهند ترتیب انجام بخشی از معناست.'),
      explain: 'فهرست شماره‌دار یک فرایند را قابل اجرا و دنبال‌کردن می‌کند.',
      syntaxFacts: [{ token: '1. ', meaning: 'مرحله اول' }, { token: '2. ', meaning: 'مرحله بعد' }], demoName: 'Ordered list',
      demo: [
        { kind: 'syntax', text: '1. ', meaning: 'عدد + نقطه + فاصله' }, { kind: 'text', text: 'منبع را ببند\n' },
        { kind: 'syntax', text: '2. ', meaning: 'مرحله دوم' }, { kind: 'text', text: 'از حافظه جواب بده\n' },
        { kind: 'syntax', text: '3. ', meaning: 'مرحله سوم' }, { kind: 'text', text: 'جوابت را بررسی کن' },
      ],
      task: 'یک فرایند سه‌مرحله‌ای برای مرور یا خودآزمایی بنویس.',
      ghost: '1. ...\n2. ...\n3. ...', hint: 'هر خط: عدد، نقطه، فاصله، متن.',
    },
    {
      id: 'self-explain', title: 'Blockquote؛ توضیح با زبان خودت', context: 'EXISTING_NOTE', notePath: NOTES.retrieval,
      question: q('کدام کار بیشتر نشان می‌دهد مطلب را واقعاً فهمیده‌ای؟', [
        opt('copy', 'جمله منبع را عیناً کپی کنم', false), opt('own', 'با زبان خودم توضیح بدهم', true), opt('color', 'آن را Highlight کنم', false)
      ], 'وقتی با زبان خودت توضیح می‌دهی، باید رابطه میان ایده‌ها را دوباره بسازی.'),
      explain: 'Blockquote می‌تواند توضیح شخصی تو را از متن منبع جدا کند.',
      syntaxFacts: [{ token: '> ', meaning: 'شروع Quote' }], demoName: 'Blockquote',
      demo: [
        { kind: 'syntax', text: '> ', meaning: '> و فاصله یعنی Quote' },
        { kind: 'text', text: 'به زبان خودم: بازیابی فعال یعنی قبل از دیدن جواب، اول خودم تلاش کنم.' },
      ],
      task: 'یک جمله درباره یادگیری با زبان خودت داخل Blockquote بنویس.',
      ghost: '> به زبان خودم: ...', hint: 'خط را با > و یک فاصله شروع کن.',
    },
    {
      id: 'question-callout', title: 'Question Callout؛ یادداشت را به سؤال تبدیل کن', context: 'EXISTING_NOTE', notePath: NOTES.retrieval,
      question: q('برای مرور آینده کدام یادداشت مفیدتر است؟', [
        opt('answer', 'فقط جواب نهایی را ذخیره کنم', false), opt('question', 'سؤالی بسازم که مجبورم کند جواب را یادآوری کنم', true), opt('title', 'فقط عنوان موضوع را بنویسم', false)
      ], 'یک سؤال خوب Note را از انبار اطلاعات به ابزار تمرین تبدیل می‌کند.'),
      explain: 'Question Callout سؤال مرور را واضح و سریع‌پیدا می‌کند.',
      syntaxFacts: [{ token: '> [!question]', meaning: 'شروع Question Callout' }, { token: '> ', meaning: 'متن داخل Callout' }], demoName: 'Question Callout',
      demo: [
        { kind: 'syntax', text: '> ', meaning: '> یعنی این خط بخشی از Quote/Callout است', pause: 900 },
        { kind: 'syntax', text: '[!question]', meaning: '[!question] نوع Callout را «سؤال» می‌کند', pause: 1350 },
        { kind: 'pause', ms: 650 }, { kind: 'text', text: '\n' },
        { kind: 'syntax', text: '> ', meaning: 'هر خط محتوای Callout هم با > شروع می‌شود', pause: 950 },
        { kind: 'text', text: 'چرا بازیابی از حافظه می‌تواند مفید باشد؟', speed: 72 },
      ],
      task: 'یک Question Callout بساز و داخلش یک سؤال واقعی بنویس.',
      ghost: '> [!question]\n> سؤال خودت را اینجا بنویس…', hint: 'خط اول: > [!question]  |  خط دوم: > سؤال؟',
    },
    {
      id: 'spacing', title: 'Task؛ مرور را قابل پیگیری کن', context: 'EXISTING_NOTE', notePath: NOTES.spacing,
      question: q('برای یک مطلب مهم کدام برنامه مرور منطقی‌تر است؟', [
        opt('cram', 'همه مرورها را یک‌جا انجام بدهم', false), opt('space', 'مرورها را در زمان‌های جدا پخش کنم', true), opt('none', 'فقط یک بار بخوانم', false)
      ], 'مرورهای جدا از هم فرصت‌های تازه‌ای برای بازیابی ایجاد می‌کنند.'),
      explain: 'Checkbox یک مرور آینده را به کاری قابل دیدن تبدیل می‌کند.',
      syntaxFacts: [{ token: '- [ ] ', meaning: 'Task انجام‌نشده' }, { token: '- [x] ', meaning: 'Task انجام‌شده' }], demoName: 'Task list',
      demo: [
        { kind: 'syntax', text: '- [ ] ', meaning: '- [ ] یعنی یک Task باز' }, { kind: 'text', text: 'مرور اول\n' },
        { kind: 'syntax', text: '- [ ] ', meaning: 'Task بعدی' }, { kind: 'text', text: 'مرور دوم\n' },
        { kind: 'syntax', text: '- [ ] ', meaning: 'Task بعدی' }, { kind: 'text', text: 'خودآزمایی' },
      ],
      task: 'سه Task برای مرورهای آینده بساز.',
      ghost: '- [ ] مرور اول\n- [ ] ...\n- [ ] ...', hint: 'خط تیره، فاصله، [ ]، فاصله، متن.',
    },
    {
      id: 'table', title: 'Table؛ مقایسه را کنار هم ببین', context: 'EXISTING_NOTE', notePath: NOTES.spacing,
      question: q('برای مقایسه دو روش بر اساس چند معیار ثابت، کدام ساختار مناسب‌تر است؟', [
        opt('table', 'Table', true), opt('quote', 'Quote', false), opt('code', 'Code block', false)
      ], 'جدول وقتی مفید است که چند چیز را با معیارهای مشترک مقایسه کنی.'),
      explain: 'Table اطلاعات قابل مقایسه را در ستون‌های ثابت کنار هم می‌گذارد.',
      syntaxFacts: [{ token: '|', meaning: 'مرز ستون' }, { token: '---', meaning: 'ردیف جداکننده سربرگ' }], demoName: 'Table',
      demo: [
        { kind: 'syntax', text: '|', meaning: '| مرز ستون است', pause: 850 }, { kind: 'text', text: ' روش ' },
        { kind: 'syntax', text: '|', meaning: 'این | ستون دوم را شروع می‌کند', pause: 850 }, { kind: 'text', text: ' کار اصلی ' },
        { kind: 'syntax', text: '|', meaning: 'این | ردیف سربرگ را می‌بندد', pause: 850 }, { kind: 'text', text: '\n' },
        { kind: 'pause', ms: 650 },
        { kind: 'syntax', text: '|---|---|', meaning: 'خط --- زیر سربرگ به Markdown می‌گوید این ساختار یک جدول است', charPause: 190, pause: 1500 },
        { kind: 'text', text: '\n' }, { kind: 'pause', ms: 650 },
        { kind: 'syntax', text: '|', meaning: 'حالا یک ردیف داده می‌سازیم' }, { kind: 'text', text: ' بازخوانی ' }, { kind: 'syntax', text: '|', meaning: 'ستون بعدی' }, { kind: 'text', text: ' دوباره دیدن ' }, { kind: 'syntax', text: '|', meaning: 'پایان ردیف' },
        { kind: 'text', text: '\n' },
        { kind: 'syntax', text: '|', meaning: 'ردیف داده بعدی' }, { kind: 'text', text: ' بازیابی فعال ' }, { kind: 'syntax', text: '|', meaning: 'ستون بعدی' }, { kind: 'text', text: ' تلاش از حافظه ' }, { kind: 'syntax', text: '|', meaning: 'پایان جدول' },
      ],
      task: 'یک جدول دو ستونه با حداقل یک ردیف محتوایی بساز.',
      ghost: '| موضوع | توضیح |\n|---|---|\n| ... | ... |', hint: 'سه خط کافی است: سربرگ، ---، و یک ردیف.',
    },
    {
      id: 'links', title: 'Internal Link؛ ایده‌ها را تنها نگذار', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('اگر مفهوم جدیدی به چیزی که قبلاً می‌دانی مرتبط باشد، بهترین کار چیست؟', [
        opt('copy', 'همان متن را در دو Note کپی کنم', false), opt('link', 'ارتباط را با Internal Link ثبت کنم', true), opt('ignore', 'ارتباط را فقط در ذهن نگه دارم', false)
      ], 'لینک داخلی رابطه میان دو مفهوم را صریح و قابل برگشت می‌کند.'),
      explain: 'Internal Link با [[...]] یک مفهوم یا Note را به موضوع دیگر وصل می‌کند.',
      syntaxFacts: [{ token: '[[', meaning: 'شروع لینک داخلی' }, { token: ']]', meaning: 'پایان لینک داخلی' }], demoName: 'Internal Link',
      demo: [
        { kind: 'text', text: 'خواب می‌تواند با ' }, { kind: 'syntax', text: '[[', meaning: 'دو براکت مربع لینک را شروع می‌کنند' }, { kind: 'text', text: 'حافظه' }, { kind: 'syntax', text: ']]', meaning: 'دو براکت لینک را می‌بندند' }, { kind: 'text', text: ' مرتبط باشد.' },
      ],
      task: 'یک Internal Link به مفهومی که برایت معنی دارد بساز.',
      ghost: 'مثلاً: [[خواب]] یا [[حافظه کاری]]', hint: 'دو [ باز، نام مفهوم، دو ] بسته.',
    },
    {
      id: 'source-link', title: 'External Link؛ راه برگشت به منبع', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('کدام لینک بعداً قابل فهم‌تر است؟', [
        opt('raw', 'فقط https://…', false), opt('named', 'یک عنوان روشن همراه با لینک', true), opt('none', 'بدون لینک، فقط اسم منبع', false)
      ], 'عنوان توصیفی قبل از باز کردن لینک می‌گوید مقصد چیست.'),
      explain: 'External Link یک عنوان خوانا را به آدرس بیرونی وصل می‌کند.',
      syntaxFacts: [{ token: '[عنوان]', meaning: 'متنی که می‌بینی' }, { token: '(https://…)', meaning: 'آدرس مقصد' }], demoName: 'External Link',
      demo: [
        { kind: 'syntax', text: '[', meaning: '[ شروع عنوان لینک' }, { kind: 'text', text: 'راهنمای Obsidian' }, { kind: 'syntax', text: '](', meaning: ']( عنوان را به آدرس وصل می‌کند' }, { kind: 'text', text: 'https://help.obsidian.md' }, { kind: 'syntax', text: ')', meaning: ') لینک را می‌بندد' },
      ],
      task: 'یک لینک Markdown با عنوان روشن و آدرس https بساز.',
      ghost: '[عنوان منبع](https://...)', hint: 'فرمت: [عنوان](https://example.com)',
    },
    {
      id: 'footnote', title: 'Footnote؛ جزئیات را از مسیر خواندن کنار بزن', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('اگر توضیح منبع طولانی است و وسط متن مزاحم خواندن می‌شود، چه کار می‌کنی؟', [
        opt('delete', 'منبع را حذف کنم', false), opt('footnote', 'جزئیات را به Footnote ببرم', true), opt('bold', 'همه جزئیات را Bold کنم', false)
      ], 'Footnote متن اصلی را روان نگه می‌دارد و جزئیات را پایین صفحه حفظ می‌کند.'),
      explain: 'Footnote از یک نشانه در متن و یک تعریف هم‌نام پایین‌تر ساخته می‌شود.',
      syntaxFacts: [{ token: '[^1]', meaning: 'نشانه ارجاع' }, { token: '[^1]:', meaning: 'تعریف همان ارجاع' }], demoName: 'Footnote',
      demo: [
        { kind: 'text', text: 'مرور فاصله‌دار می‌تواند مفید باشد.' }, { kind: 'syntax', text: '[^1]', meaning: '[^1] نشانه ارجاع است' }, { kind: 'text', text: '\n\n' },
        { kind: 'syntax', text: '[^1]:', meaning: 'همان شناسه + : تعریف Footnote را شروع می‌کند' }, { kind: 'text', text: ' منبع یا توضیح کوتاه.' },
      ],
      task: 'یک Footnote با marker و تعریف هماهنگ بساز.',
      ghost: 'یک جمله.[^1]\n\n[^1]: توضیح منبع', hint: 'شناسه دو طرف باید یکی باشد؛ مثلاً هر دو 1.',
    },
    {
      id: 'code', title: 'Code؛ وقتی شکل دقیق مهم است', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('برای نمایش چیزی که شکل دقیقش مهم است—مثل یک دستور—چه قالبی مناسب‌تر است؟', [
        opt('code', 'Code formatting', true), opt('heading', 'Heading', false), opt('footnote', 'Footnote', false)
      ], 'Code formatting چیزی را که باید دقیقاً همان‌طور دیده شود از متن معمولی جدا می‌کند.'),
      explain: 'یک backtick برای Inline Code است؛ سه backtick یک Code Block می‌سازد.',
      syntaxFacts: [{ token: '`متن`', meaning: 'Inline Code' }, { token: '```', meaning: 'شروع/پایان Code Block' }], demoName: 'Code',
      demo: [
        { kind: 'text', text: 'تابع امروز: ' }, { kind: 'syntax', text: '`', meaning: 'یک backtick Inline Code را شروع می‌کند' }, { kind: 'text', text: 'print()' }, { kind: 'syntax', text: '`', meaning: 'backtick آن را می‌بندد' },
        { kind: 'text', text: '\n\n' }, { kind: 'syntax', text: '```python', meaning: 'سه backtick + python یک Code Block پایتون می‌سازد' }, { kind: 'text', text: '\nquestions = ["مرور", "بازیابی"]\nfor item in questions:\n    print(item)\n' }, { kind: 'syntax', text: '```', meaning: 'سه backtick Code Block را می‌بندد' },
      ],
      task: 'یک Inline Code و یک Code Block کوتاه پایتون بساز.',
      ghost: 'مثلاً `print()` و بعد یک بلوک ```python کوتاه…', hint: 'Inline: `print()`  |  Block: با ```python شروع کن و با ``` ببند.',
    },
    {
      id: 'final', title: 'حالا یک Note برای خودت بساز', context: 'CREATE_FINAL_NOTE', notePath: NOTES.final,
      question: q('اگر بخواهی Note برای مرور آینده واقعاً کاربردی باشد، بهتر است چه چیزی در آن باشد؟', [
        opt('copy', 'فقط متن منبع را کپی کنم', false), opt('active', 'ساختار، سؤال، کار مرور و ارتباط با موضوع دیگر', true), opt('design', 'فقط ظاهر زیبا و رنگ زیاد', false)
      ], 'در پایان چند ابزار را با هدف مشخص کنار هم می‌گذاری؛ نه برای تزئین، برای استفاده بعدی.'),
      explain: 'این بار نمونه کوچک است؛ انتخاب ترکیب ابزارها با توست.',
      syntaxFacts: [{ token: '##', meaning: 'ساختار' }, { token: '> [!question]', meaning: 'سؤال مرور' }, { token: '- [ ]', meaning: 'مرور آینده' }], demoName: 'کارت مرور',
      demo: [
        { kind: 'syntax', text: '##', meaning: 'یک بخش مشخص بساز' }, { kind: 'text', text: ' کارت مرور من\n\n' },
        { kind: 'syntax', text: '> [!question]', meaning: 'یک سؤال برای بازیابی' }, { kind: 'text', text: '\n> ...؟\n\n' },
        { kind: 'syntax', text: '- [ ] ', meaning: 'یک مرور آینده' }, { kind: 'text', text: 'مرور بعدی\n\n' },
        { kind: 'syntax', text: '[[', meaning: 'ارتباط با یک مفهوم' }, { kind: 'text', text: 'موضوع مرتبط' }, { kind: 'syntax', text: ']]', meaning: 'لینک تمام شد' },
      ],
      task: 'یک H2، یک Question Callout، یک Task و یک Internal Link از خودت بساز.',
      ghost: 'این بار از حافظه شروع کن؛ اگر گیر کردی «اگر گیر کردم» را بزن.',
      hint: 'H2 با ##، سؤال با > [!question]، Task با - [ ] و لینک با [[...]].',
      success: 'تمام شد؛ این Note را خودت ساختی و مسیرش را هم خودت پیدا کردی.',
    },
  ];
  const overview = {
    intro: 'قرار نیست Markdown را مثل یک سری علامت حفظ کنی. در این دوره از آن برای ساختن یادداشت‌هایی استفاده می‌کنیم که مرور، سؤال‌سازی و یادآوری را ساده‌تر کنند.',
    note: 'Note در Obsidian یک فایل Markdown واقعی است. هر چیزی که اینجا تمرین می‌کنی بعداً هم در Vault تو باقی می‌ماند و می‌توانی دوباره به آن برگردی.',
    headings: 'Headingها مثل تابلوهای راهنما داخل یک متن‌اند. با چند سطح عنوان، چشم خیلی سریع می‌فهمد هر بخش درباره چیست و کجا باید برگردد.',
    emphasis: 'Bold و Italic برای تأکید انتخابی‌اند. اگر فقط بخش‌های واقعاً مهم را مشخص کنی، مرور بعدی سریع‌تر و واضح‌تر می‌شود.',
    bullets: 'Bullet list چند نکته هم‌سطح را از یک پاراگراف شلوغ جدا می‌کند. وقتی ترتیب مهم نیست، Bullet معمولاً خواناتر است.',
    ordered: 'فهرست شماره‌دار وقتی به درد می‌خورد که ترتیب انجام مهم باشد؛ مثلاً مراحل یک روش مطالعه یا آزمایش.',
    'self-explain': 'Blockquote فقط برای نقل‌قول نیست؛ می‌توانی توضیح خودت را از متن منبع جدا کنی تا مشخص باشد چه چیزی را واقعاً با زبان خودت فهمیده‌ای.',
    'question-callout': 'Question Callout یک سؤال مرور را جلوی چشم نگه می‌دارد. به‌جای ذخیره‌کردن فقط جواب، یک فرصت برای بازیابی فعال می‌سازی.',
    spacing: 'Taskها کمک می‌کنند مرور آینده از یک تصمیم مبهم به یک کار قابل‌پیگیری تبدیل شود؛ مخصوصاً وقتی مرورها را در چند زمان جدا پخش می‌کنی.',
    table: 'Table برای مقایسه عالی است. وقتی چند روش یا مفهوم را با معیارهای یکسان کنار هم می‌گذاری، تفاوت‌ها خیلی سریع‌تر دیده می‌شوند.',
    links: 'Internal Link یعنی ثبت رابطه بین دو ایده. به‌جای اینکه یادداشت‌ها جزیره‌ای بمانند، می‌توانی مسیر رفت‌وبرگشت بین مفاهیم بسازی.',
    'source-link': 'External Link مسیر برگشت به منبع بیرونی را نگه می‌دارد. عنوان خوانا باعث می‌شود بعداً بدون بازکردن لینک هم بفهمی مقصد چیست.',
    footnote: 'Footnote جزئیات و منبع را نگه می‌دارد بدون اینکه متن اصلی شلوغ شود. یک نشانه کوتاه در متن به توضیح پایین‌تر وصل می‌شود.',
    code: 'Code formatting وقتی مفید است که شکل دقیق متن مهم باشد؛ مثل نام تابع، یک دستور یا چند خط کد پایتون که نباید مثل متن معمولی رندر شود.',
    final: 'در مرحله آخر چند ابزار را کنار هم می‌گذاری تا یک Note واقعاً قابل مرور بسازی: ساختار، سؤال، کار مرور و ارتباط با یک مفهوم دیگر.'
  };
  const checks = {
    intro: 'برای یادگیری فعال، کدام انتخاب بهتر است؟',
    note: 'تمرین‌های این دوره را کجا انجام می‌دهیم؟',
    headings: 'برای جدا کردن بخش‌های یک Note، کدام ابزار مناسب‌تر است؟',
    emphasis: 'برای برجسته‌کردن چند نکته محدود، کدام انتخاب بهتر است؟',
    bullets: 'وقتی چند نکته هم‌سطح داری و ترتیب مهم نیست، کدام مناسب‌تر است؟',
    ordered: 'وقتی ترتیب مراحل مهم است، کدام ساختار مناسب‌تر است؟',
    'self-explain': 'برای ثبت توضیح خودت جدا از متن منبع، کدام انتخاب بهتر است؟',
    'question-callout': 'برای ساختن یک سؤال واضح برای مرور آینده، کدام انتخاب بهتر است؟',
    spacing: 'برای ثبت مرورهای آینده به‌صورت قابل پیگیری، کدام ابزار مناسب‌تر است؟',
    table: 'برای مقایسه چند مورد با ستون‌های مشترک، کدام ساختار مناسب‌تر است؟',
    links: 'برای وصل کردن دو مفهوم داخل Vault، کدام انتخاب مناسب‌تر است؟',
    'source-link': 'برای نگه‌داشتن مسیر برگشت به یک منبع وب، کدام انتخاب بهتر است؟',
    footnote: 'برای نگه‌داشتن جزئیات منبع بدون شلوغ کردن متن اصلی، کدام ابزار مناسب‌تر است؟',
    code: 'برای نمایش دقیق کد پایتون بدون رندر شدن مثل متن معمولی، کدام قالب مناسب‌تر است؟',
    final: 'برای ساختن یک Note قابل مرور، کدام ترکیب مفیدتر است؟'
  };
  return lessons.map(lesson => {
    const correct = lesson.question.options.find(option => option.correct);
    const wrong = lesson.question.options.find(option => !option.correct);
    const options = lesson.question.options.filter(option => option === correct || option === wrong);
    return {
      ...lesson,
      overview: overview[lesson.id] || lesson.explain,
      question: { ...lesson.question, q: checks[lesson.id] || lesson.question.q, options },
      validate: text => validateLesson(lesson.id, text)
    };
  });
}


// ---- 41-git-course.js ----
function buildGitLessons() {
  const branch = 'team/mascot';
  const original = 'نام ربات · هنوز انتخاب نشده';
  const changed = 'نام ربات · جرقه';
  const file = 'README.md';
  const source = 'Source Control';
  const pulls = 'GitHub Pull Requests';
  const preview = (panel = source, head = 'main', lines = [original]) => ({ panel, head, lines });
  const scene = (view, prompt, area, action, wrong, hint, feedback) => ({
    ...view, prompt, area, action, wrong, hint, feedback,
  });
  const lesson = (id, title, overview, simulation, practice, correct, wrong, explanation) => ({
    id, title, overview, simulation, practice, questionOnly: true,
    question: {
      q: practice.check,
      options: (id === 'first-commit' || id === 'publish' || id === 'bring-home')
        ? [{ ...wrong, id: 'retry' }, { label: correct, id: 'right', correct: true }]
        : [{ label: correct, id: 'right', correct: true }, { ...wrong, id: 'retry' }],
      feedback: explanation,
    },
  });
  const retry = (label, feedback) => ({ label, feedback });
  return [
    lesson('open-git', 'مأموریت آزمایشگاه ربات‌ها', 'اسم ربات باشگاه را پیشنهاد بده و تغییرت را به تیم برسان. اول برای پوشهٔ تمرینی یک تاریخچه می‌سازیم.', [
      scene(preview('Explorer', '', [original]), 'در نوار سمت چپ، Source Control را باز کن.', 'rail', source,
        retry('Extensions', 'Extensions برای نصب افزونه‌هاست.'), 'آیکون شاخه در نوار سمت چپ را پیدا کن.', 'پنل Source Control باز شد.'),
      scene(preview(source, '', [original]), 'برای همین پوشه مخزن بساز.', 'panel', 'Initialize Repository',
        retry('Publish to GitHub', 'Publish to GitHub برای انتشار است. اول یک مخزن محلی بساز.'), 'پوشهٔ تمرینی را باز کرده‌ایم. روی Initialize Repository بزن.', 'Git حالا می‌تواند تغییرات این پوشه را ثبت کند.'),
    ], {
      steps: ['در VS Code با File → Open Folder پوشه‌ای خالی به اسم club-mascot باز کن.', 'در Explorer با New File فایل README.md را بساز. داخلش یک خط بنویس و آن را ذخیره کن.', 'در Source Control روی Initialize Repository بزن.'],
      sample: original, evidence: 'فایل README.md در بخش Changes دیده می‌شود.',
      check: 'فعلاً مخزن کجاست؟',
    }, 'روی همین رایانه', retry('روی GitHub', 'تا پروژه را منتشر نکنی، مخزن روی رایانهٔ خودت است.'), 'Git تاریخچه را روی رایانه نگه می‌دارد. GitHub جایی است که نسخهٔ مشترک را نگه می‌داریم.'),
    lesson('first-commit', 'اولین نسخه را ثبت کن', 'فایل را اول ببین، بعد برای ثبت انتخابش کن و در آخر یک پیام کوتاه بنویس.', [
      scene(preview(), 'فایل تازه را در Changes باز کن و نگاهش کن.', 'panel', file,
        retry('Commit', 'اول ببین چه فایلی قرار است ثبت شود.'), 'روی نام فایل در بخش Changes کلیک کن.', 'تغییر فایل در پنجرهٔ مقایسه باز شد.'),
      scene(preview(source, 'main', ['+ ' + original]), 'فقط README.md را برای ثبت انتخاب کن.', 'file-tools', '+ Stage Changes',
        retry('Discard Changes', 'Discard تغییر را دور می‌اندازد. می‌خواهیم این فایل را نگه داریم.'), 'علامت + کنار فایل را پیدا کن.', 'فایل به Staged Changes رفت.'),
      scene({ ...preview(source, 'main', ['+ ' + original]), group: 'Staged Changes', message: 'Add club README' },
        'پیام نمونه آماده است. نسخه را ثبت کن.', 'panel', 'Commit',
        retry('Push', 'اول نسخه‌ای را روی رایانه ثبت کن تا چیزی برای فرستادن داشته باشی.'), 'دکمهٔ Commit زیر پیام است.', 'نسخهٔ اول در تاریخچهٔ محلی ثبت شد.'),
    ], {
      steps: ['در Changes روی README.md بزن و محتوایش را ببین.', 'با + کنار فایل آن را به Staged Changes ببر.', 'بالای پنل، Add club README را بنویس و Commit را بزن.', 'بعد از ثبت، روی Publish to GitHub بزن، وارد حساب تمرینی‌ات شو و گزینهٔ Private را انتخاب کن. نام شاخهٔ اصلی در این درس main است. در صورت تفاوت، از منوی شاخهٔ Source Control با Rename Branch یکسانش کن و سپس منتشر کن.'],
      evidence: 'پیام Commit را در Source Control Graph می‌بینی و README.md در مخزن تمرینی GitHub هم هست.',
      check: 'خودِ دکمهٔ Commit چه کاری انجام می‌دهد؟',
    }, 'یک نسخه در تاریخچهٔ Git ثبت می‌کند', retry('فایل را به GitHub می‌فرستد', 'فرستادن نسخه به مخزن آنلاین در مرحلهٔ Publish یا Push انجام می‌شود.'), 'Commit یعنی ثبت یک نسخه. Publish یا Push آن را به مخزن آنلاین می‌فرستد.'),
    lesson('branch-out', 'برای پیشنهادت یک شاخه بساز', 'پیشنهاد اسم ربات را روی شاخهٔ خودت آماده کن تا نسخهٔ اصلی همان‌طور بماند.', [
      scene(preview(), 'نام شاخهٔ فعلی را در نوار پایین پیدا کن.', 'status', 'main',
        retry('Ln 1, Col 1', 'این نشانگر سطر و ستون فایل است.'), 'نام main در گوشهٔ پایین کنار آیکون شاخه است.', 'منوی شاخه‌ها باز شد.'),
      scene(preview(), 'از همین نسخه یک شاخهٔ جدید بساز.', 'picker', 'Create new branch…',
        retry('Checkout main', 'با انتخاب main در همان شاخه می‌مانی.'), 'گزینه‌ای را بزن که یک شاخهٔ تازه می‌سازد.', 'برای شاخهٔ تازه باید یک نام انتخاب کنی.'),
      scene({ ...preview(), pickerLabel: 'Branch name' }, 'نام شاخهٔ تمرینی را تأیید کن.', 'picker', branch,
        retry('Cancel', 'با Cancel شاخهٔ تازه ساخته نمی‌شود.'), 'نام team/mascot را برای این تمرین انتخاب کن.', 'حالا روی شاخهٔ team/mascot هستی.'),
      scene({ ...preview(source, branch, [original]), field: { label: 'نام ربات', expected: 'جرقه' } },
        'در یادداشت، اسم «جرقه» را بنویس و ذخیره کن.', 'editor', 'Save',
        retry('Close Editor', 'اول اسم را ذخیره کن تا Git بتواند تغییر را ببیند.'), '«جرقه» را در کادر بنویس و روی Save بزن.', 'README.md تغییر کرد. Git می‌تواند نسخهٔ جدید را ببیند.'),
    ], {
      steps: ['روی نام شاخه در نوار پایین بزن. Create new branch… را انتخاب کن.', 'team/mascot را بنویس، Enter بزن و نام شاخه را در پایین پنجره بررسی کن.', 'در README.md خط نام ربات را به متن نمونه تغییر بده و فایل را ذخیره کن.'],
      sample: changed, evidence: 'در نوار پایین team/mascot را می‌بینی و README.md در Changes ظاهر شده است.',
      check: 'نام شاخه در پایین VS Code چه چیزی را نشان می‌دهد؟',
    }, 'شاخه‌ای که الان روی آن کار می‌کنم', retry('شاخه‌ای که همیشه باید در آن تغییر بدهم', 'نام نوار پایین با جابه‌جایی بین شاخه‌ها عوض می‌شود.'), 'قبل از ویرایش یا ثبت، نوار پایین را نگاه کن و شاخهٔ فعلی را بخوان.'),
    lesson('publish', 'پیشنهاد را آنلاین کن', 'فرق نسخهٔ قدیمی و تازه را ببین. بعد تغییر را ثبت کن و شاخه‌ات را به GitHub بفرست.', [
      scene(preview(source, branch, [changed]), 'در Changes تفاوت فایل را باز کن.', 'panel', file,
        retry('Publish Branch', 'تغییر جدید هنوز ثبت نشده. اول تفاوت را مرور کن.'), 'روی README.md کلیک کن تا Diff باز شود.', 'سطر حذف‌شده با − و سطر اضافه‌شده با + نشان داده می‌شوند.'),
      scene(preview(source, branch, ['− ' + original, '+ ' + changed]), 'تغییر بررسی‌شده را برای ثبت انتخاب کن.', 'file-tools', '+ Stage Changes',
        retry('Discard Changes', 'اگر تغییر را دور بیندازی، پیشنهاد اسم «جرقه» حذف می‌شود.'), 'برای انتخاب تغییر، از علامت + کنار فایل استفاده کن.', 'تغییر در Staged Changes قرار گرفت.'),
      scene({ ...preview(source, branch, ['− ' + original, '+ ' + changed]), group: 'Staged Changes', message: 'Suggest robot name' },
        'تغییر را با پیام نمونه ثبت کن.', 'panel', 'Commit',
        retry('Sync Changes', 'اول Commit را بساز تا تغییر در تاریخچه قرار بگیرد.'), 'زیر پیام Suggest robot name روی Commit بزن.', 'پیشنهاد روی شاخهٔ خودت ثبت شد.'),
      scene({ ...preview(source, branch, [changed]), group: 'Outgoing changes' }, 'برای اولین بار این شاخه را به GitHub بفرست.', 'panel', 'Publish Branch',
        retry('Pull', 'Pull تغییرهای آنلاین را می‌گیرد. الان باید شاخهٔ خودت را بفرستی.'), 'به دنبال دکمهٔ Publish Branch بگرد.', 'حالا شاخهٔ پیشنهاد روی GitHub هم وجود دارد.'),
    ], {
      steps: ['روی README.md در Changes بزن و خط قدیمی و تازه را در Diff مقایسه کن.', 'فقط همین فایل را Stage کن و با پیام Suggest robot name یک Commit بساز.', 'روی Publish Branch بزن. اگر شاخه از قبل آنلاین است، از منوی … گزینهٔ Push را بزن.'],
      evidence: 'در فهرست شاخه‌های مخزن تمرینی GitHub، team/mascot را می‌بینی.',
      check: 'بعد از Publish Branch، تغییر روی کدام شاخه در GitHub است؟',
    }, 'روی team/mascot', retry('مستقیم روی main', 'انتشار شاخه، main را عوض نمی‌کند.'), 'شاخهٔ تمرینی آنلاین است. برای آوردن پیشنهاد به main، نوبت درخواست بازبینی است.'),
    lesson('ask-for-review', 'از هم‌تیمی‌ات بازبینی بخواه', 'Pull Request یا PR از تیم می‌خواهد تغییر شاخه‌ات را ببیند و دربارهٔ اضافه‌کردنش به نسخهٔ اصلی تصمیم بگیرد.', [
      scene(preview(source, branch, [changed]), 'نمای افزونهٔ GitHub را باز کن.', 'rail', pulls,
        retry('Explorer', 'Explorer فایل‌ها را نشان می‌دهد.'), 'نمای GitHub Pull Requests در نوار کناری است.', 'نمای درخواست‌های بازبینی باز شد.'),
      scene(preview(pulls, branch, [changed]), 'یک درخواست بازبینی تازه شروع کن.', 'panel', 'Create Pull Request',
        retry('Issues', 'Issue برای طرح یک کار یا مشکل است. اینجا می‌خواهیم تغییر آماده را برای بازبینی بفرستیم.'), 'در نمای GitHub Pull Requests، Create Pull Request را انتخاب کن.', 'حالا باید بگویی تغییر از کدام شاخه به کدام شاخه می‌رود.'),
      scene({ ...preview(pulls, branch, [changed]), group: 'Branches' }, 'مسیر درست پیشنهاد را انتخاب کن.', 'panel', 'team/mascot → main',
        retry('main → team/mascot', 'جهت برعکس است. main مقصد تغییر است.'), 'Compare شاخهٔ پیشنهاد و Base شاخهٔ مقصد است.', 'Compare روی team/mascot و Base روی main است.'),
      scene({ ...preview(pulls, branch, ['− ' + original, '+ ' + changed]), group: 'Files Changed', message: 'Suggest robot name' },
        'تغییر را مرور و درخواست را ثبت کن.', 'panel', 'Create',
        retry('Cancel', 'با بستن فرم، تیم هنوز درخواستی برای بازبینی ندارد.'), 'بعد از مرور تغییر و عنوان، Create را بزن.', 'درخواست باز شد. هم‌تیمی می‌تواند تغییر را ببیند.'),
    ], {
      steps: ['افزونهٔ GitHub Pull Requests and Issues از Microsoft را در VS Code نصب کن و در همان حساب تمرینی وارد شو.', 'در نمای GitHub Pull Requests روی Create Pull Request بزن. Base را main و Compare را team/mascot بگذار.', 'عنوان Suggest robot name را بنویس و Create را بزن. اگر از مرورگر استفاده می‌کنی، در مخزن تمرینی به Pull requests → New pull request برو.'],
      evidence: 'PR باز است. در Files changed فقط تغییر خط نام ربات دیده می‌شود.',
      check: 'در این PR، Base چه مفهومی دارد؟',
    }, 'شاخهٔ مقصد تغییر', retry('شاخه‌ای که پیشنهاد در آن ساخته شده', 'شاخه‌ای که پیشنهاد در آن ساخته شده Compare است.'), 'Base روی main است چون قرار است پیشنهاد بعد از بازبینی به نسخهٔ اصلی برسد.'),
    lesson('bring-home', 'نسخهٔ تیم را بگیر', 'هم‌تیمی‌ات تغییر را دیده و مسئول تمرین PR را ادغام کرده است. حالا نسخهٔ تازهٔ تیم را روی رایانه‌ات بیاور.', [
      scene(preview(source, branch, [changed]), 'از فهرست شاخه‌های نوار پایین، به شاخهٔ اصلی برگرد.', 'picker', 'Checkout main',
        retry('Stay on team/mascot', 'برای دیدن نتیجهٔ مشترک باید روی main بروی.'), 'شاخهٔ main را در فهرست انتخاب کن.', 'الان روی main محلی هستی. شاید هنوز نسخهٔ قبلی را ببینی.'),
      scene(preview(), 'منوی کارهای بیشتر Source Control را باز کن.', 'panel-heading', '…',
        retry('Commit', 'چیزی در رایانه تغییر نداده‌ای که نیاز به Commit داشته باشد.'), 'سه‌نقطهٔ بالای پنل Source Control را باز کن.', 'منوی Pull و Push باز شد.'),
      scene(preview(source), 'نسخهٔ تازهٔ تیم را از GitHub بگیر.', 'panel-menu', 'Pull',
        retry('Push', 'Push تغییرهای محلی را می‌فرستد. این بار می‌خواهیم نسخهٔ آنلاین را بگیریم.'), 'Pull یعنی گرفتن تغییرهای مخزن آنلاین در شاخهٔ فعلی.', 'نسخهٔ تازه وارد main شد.'),
      scene(preview(source, 'main', [changed]), 'نتیجهٔ مشترک را در فایل بررسی کن.', 'editor', changed,
        retry('بستن فایل', 'پیش از بستن فایل، اسم تازه را در متن پیدا کن.'), 'در README.md دنبال نام «جرقه» بگرد.', 'نام ربات در شاخهٔ اصلی هم «جرقه» است.'),
    ], {
      steps: ['هم‌تیمی در Files changed بررسی کند که فقط نام ربات عوض شده است. مسئول مخزن تمرینی می‌تواند در GitHub روی Merge pull request و سپس Confirm merge بزند.', 'در VS Code از نوار پایین شاخهٔ main را انتخاب کن. در Source Control منوی … و سپس Pull را بزن.', 'README.md را باز کن، اسم ربات را بخوان و با نسخهٔ داخل GitHub مقایسه کن.'],
      evidence: 'روی main هر دو نسخه، نام ربات «جرقه» است. اگر ادغام انجام نشده، نتیجه را در شبیه‌ساز تمرین کن.',
      check: 'چالش آخر. وقتی هم‌تیمی نسخهٔ اصلی را به‌روز کرده، برای گرفتنش چه می‌کنی؟',
    }, 'به main برمی‌گردم و Pull می‌زنم', retry('روی شاخهٔ پیشنهاد Push می‌زنم', 'Push نسخهٔ ما را می‌فرستد. برای دیدن نسخهٔ تازهٔ تیم، از main آنلاین دریافت کن.'), 'در گراف Source Control دنبال Commit تازه بگرد و نتیجه را در خود README.md بررسی کن.'),
  ];
}

const GIT_WORKBENCH_VIEWS = [
  ['Explorer', 'files'], ['Source Control', 'git-branch'],
  ['GitHub Pull Requests', 'git-pull-request'], ['Extensions', 'blocks'],
];

function workbenchIcon(parent, icon) {
  setIcon(parent.createSpan({ cls: 'mlg-icon', attr: { 'aria-hidden': 'true' } }), icon);
}

// The frame stays still while each scene introduces the parts the learner needs.
function renderGitPractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlg-practice' });
  const guide = box.createEl('section', { cls: 'mlg-guide', attr: { dir: 'rtl', 'aria-label': 'راهنمای گام' } });
  const count = guide.createDiv({ cls: 'mlg-step-count' });
  const instruction = guide.createDiv();
  const live = guide.createEl('p', { cls: 'mlg-feedback', attr: { role: 'status' } });
  const tools = guide.createDiv({ cls: 'mlg-guide-actions' });
  const desk = box.createDiv({ cls: 'mlg-desk' });
  const listen = (element, event, handler) => coach.registerDomEvent(element, event, handler);
  let index = 0;
  let solved = coach.state.demoDone[lesson.id] === true;
  let replaying = false;

  function showScene(focus = false) {
    instruction.empty();
    tools.empty();
    desk.empty();
    if (solved && !replaying) {
      box.setAttribute('data-mode', 'review');
      count.setText('تمرین کلیکی انجام شد');
      const replay = tools.createEl('button', { cls: 'mlg-secondary', text: 'تکرار تمرین کلیکی', attr: { type: 'button' } });
      listen(replay, 'click', () => {
        replaying = true;
        index = 0;
        live.setText('');
        showScene(true);
      });
      if (focus) replay.focus();
      return;
    }
    const scene = lesson.simulation[index];
    const previous = lesson.simulation[index - 1];
    box.setAttribute('data-mode', 'practice');
    box.setAttribute('data-mlg-sequence', previous ? 'next' : 'entry');
    count.setText(`کلیک ${index + 1} از ${lesson.simulation.length}`);
    const prompt = instruction.createEl('h3', {
      cls: 'mlg-prompt', attr: { tabindex: '-1', 'data-mlg-reveal': 'prompt' },
    });
    // Isolate names copied from the workbench so Persian punctuation does not split them.
    const fragments = scene.prompt.split(/([A-Za-z][A-Za-z0-9._/-]*(?: [A-Za-z][A-Za-z0-9._/-]*)*)/);
    fragments.forEach((text, part) => {
      if (!text) return;
      if (part % 2) prompt.createEl('bdi', { cls: 'mlg-prompt-term', text, attr: { dir: 'ltr' } });
      else prompt.createSpan({ text });
    });
    const location = {
      rail: 'Activity Bar', panel: scene.panel, 'file-tools': scene.panel, 'panel-heading': scene.panel,
      'panel-menu': scene.panel, picker: 'Quick Pick', editor: 'Editor', status: 'Status Bar',
    }[scene.area];
    instruction.createSpan({ cls: 'mlg-guide-location', text: location, attr: { dir: 'ltr', 'data-mlg-reveal': 'rail' } });
    let field;
    let correctControl;
    let actionCount = 0;

    function choice(target, expected, { icon, compact = false, ...attributes } = {}) {
      const label = expected ? scene.action : scene.wrong.label;
      const button = target.createEl('button', {
        cls: 'mlg-choice',
        attr: { type: 'button', 'aria-label': label, 'data-mlg-reveal': actionCount++ ? 'next-control' : 'control', ...attributes },
      });
      if (icon) workbenchIcon(button, icon);
      if (compact) button.setAttribute('title', label);
      else button.createSpan({ cls: 'mlg-choice-text', text: label, attr: { dir: 'auto' } });
      if (expected) correctControl = button;
      listen(button, 'click', async () => {
        if (coach.isBusy) return;
        if (!expected) {
          live.setText(scene.wrong.feedback);
          live.setAttribute('data-result', 'retry');
          return;
        }
        if (field && field.value.trim() !== scene.field.expected) {
          live.setText('برای این مأموریت اسم «جرقه» را بنویس و دوباره Save را بزن.');
          live.setAttribute('data-result', 'retry');
          field.focus({ preventScroll: true });
          return;
        }
        live.setText(scene.feedback);
        live.setAttribute('data-result', 'ok');
        index += 1;
        if (index < lesson.simulation.length) { showScene(true); return; }
        replaying = false;
        if (solved) { showScene(true); return; }
        solved = true;
        await coach.finishPractice(lesson, scene.feedback);
      });
      return button;
    }

    const ui = desk.createDiv({ cls: 'mlg-window', attr: { dir: 'ltr', 'aria-label': 'شبیه‌ساز VS Code' } });
    const top = ui.createDiv({ cls: 'mlg-window-top' });
    const project = top.createDiv({ cls: 'mlg-project' });
    workbenchIcon(project, 'folder-open');
    project.createEl('strong', { text: 'club-mascot' });
    top.createSpan({ cls: 'mlg-lab-label', text: 'محیط تمرینی', attr: { dir: 'rtl' } });
    const rail = ui.createDiv({ cls: 'mlg-rail', attr: { role: 'group', 'aria-label': 'Activity Bar' } });
    const railIcons = rail.createDiv({ cls: 'mlg-rail-icons' });
    if (!previous) railIcons.setAttribute('data-mlg-reveal', 'rail');
    for (const [name, icon] of GIT_WORKBENCH_VIEWS) {
      if (scene.area === 'rail' && (name === scene.action || name === scene.wrong.label)) {
        choice(railIcons, name === scene.action, { icon, compact: true });
      } else {
        const tab = railIcons.createSpan({
          cls: 'mlg-rail-icon' + (scene.panel === name ? ' is-active' : ''),
          attr: { title: name, 'aria-hidden': 'true' },
        });
        workbenchIcon(tab, icon);
      }
    }

    const panel = ui.createDiv({ cls: 'mlg-panel', attr: { role: 'group', 'aria-label': scene.panel } });
    const heading = panel.createDiv({ cls: 'mlg-panel-heading' });
    heading.createEl('strong', { text: scene.panel });
    const body = panel.createDiv({ cls: 'mlg-panel-body' });
    if (!previous || previous.panel !== scene.panel || previous.group !== scene.group
      || previous.message !== scene.message || previous.area === 'panel-heading') {
      body.setAttribute('data-mlg-reveal', 'panel');
    }
    if (!previous || previous.panel !== scene.panel) heading.setAttribute('data-mlg-reveal', 'panel');
    if (scene.area === 'panel-heading') choice(heading, true, { icon: 'ellipsis', compact: true });
    if (scene.message) body.createDiv({ cls: 'mlg-message', text: scene.message });
    const committing = scene.action === 'Commit';
    if (committing) choice(body, true, { icon: 'check' });

    if (scene.panel === 'Explorer') {
      const folder = body.createDiv({ cls: 'mlg-group' });
      workbenchIcon(folder, 'chevron-down');
      folder.createEl('strong', { text: 'club-mascot' });
    } else if (scene.group || (scene.panel === 'Source Control' && scene.head)) {
      const group = body.createDiv({ cls: 'mlg-group' });
      workbenchIcon(group, 'chevron-down');
      group.createSpan({ text: scene.group || 'Changes' });
    }

    if (scene.panel === 'Explorer' || scene.area === 'file-tools' || committing
      || (scene.panel === 'Source Control' && scene.head && scene.area !== 'panel')) {
      const file = body.createDiv({ cls: 'mlg-file-row' });
      const name = file.createSpan({ cls: 'mlg-file-name' });
      workbenchIcon(name, 'file-text');
      name.createSpan({ text: 'README.md' });
      if (scene.area === 'file-tools') {
        const fileTools = file.createDiv({ cls: 'mlg-file-tools' });
        choice(fileTools, false, { icon: 'undo-2', compact: true });
        choice(fileTools, true, { icon: 'plus', compact: true });
      }
    }
    if (scene.area === 'panel') {
      if (!committing) choice(body, true, { icon: scene.action === 'README.md' ? 'file-text' : undefined });
      choice(body, false);
    }
    if (scene.area === 'panel-heading') choice(body, false);
    let menu;
    if (scene.area === 'panel-menu') {
      menu = body.createDiv({ cls: 'mlg-popup mlg-menu', attr: { 'data-mlg-reveal': 'panel' } });
      choice(menu, true, { icon: 'arrow-down' });
      choice(menu, false, { icon: 'arrow-up' });
    }

    const editor = ui.createDiv({ cls: 'mlg-editor', attr: { role: 'group', 'aria-label': 'Editor' } });
    const tabs = editor.createDiv({ cls: 'mlg-editor-tabs' });
    const tab = tabs.createSpan({ cls: 'mlg-tab' });
    const diff = scene.lines.some(line => /^([+−]) /.test(line));
    workbenchIcon(tab, diff ? 'git-compare' : 'file-text');
    tab.createSpan({ text: diff ? 'README.md · Diff' : 'README.md' });
    let picker;
    if (scene.area === 'picker') {
      picker = editor.createDiv({ cls: 'mlg-popup mlg-picker', attr: { 'data-mlg-reveal': 'panel' } });
      const search = picker.createDiv({ cls: 'mlg-picker-label' });
      workbenchIcon(search, 'git-branch');
      search.createSpan({ text: scene.pickerLabel || 'Select a branch' });
      choice(picker, true);
      choice(picker, false);
    }

    const editorBody = editor.createDiv({ cls: 'mlg-editor-body' });
    if (!previous || scene.lines.join('\n') !== previous.lines.join('\n') || scene.area === 'editor') {
      editorBody.setAttribute('data-mlg-reveal', 'editor');
    }

    if (diff) {
      const comparison = editorBody.createDiv({ cls: 'mlg-diff', attr: { 'aria-label': 'مقایسهٔ متن قبل و بعد' } });
      for (const [prefix, name, cls] of [
        ['−', 'Before', 'is-removed'], ['+', 'After', 'is-added'],
      ]) {
        const side = comparison.createDiv({ cls: 'mlg-diff-side' });
        side.createEl('strong', { text: name });
        const line = scene.lines.find(text => text.startsWith(prefix));
        const row = side.createDiv({ cls: 'mlg-line mlg-diff-row ' + (line ? cls : '') });
        if (line) row.createSpan({ cls: 'mlg-mark', text: prefix });
        row.createSpan({ text: line ? line.slice(2) : 'No tracked version', attr: { dir: 'auto' } });
      }
    } else {
      const header = editorBody.createDiv({ cls: 'mlg-line mlg-document-title' });
      header.createSpan({ cls: 'mlg-line-number', text: '1', attr: { 'aria-hidden': 'true' } });
      header.createSpan({ cls: 'mlg-mark', text: '#' });
      header.createSpan({ text: 'باشگاه رباتیک', attr: { dir: 'rtl' } });
      const row = editorBody.createDiv({ cls: 'mlg-line mlg-document-row' });
      row.createSpan({ cls: 'mlg-line-number', text: '2', attr: { 'aria-hidden': 'true' } });
      if (scene.field) {
        const label = row.createEl('label', { cls: 'mlg-field' });
        label.createSpan({ text: scene.field.label, attr: { dir: 'rtl' } });
        field = label.createEl('input', { attr: {
          type: 'text', dir: 'rtl', maxlength: '32', autocomplete: 'off', 'data-mlg-reveal': 'control',
        } });
      } else if (scene.area === 'editor') choice(row, true);
      else row.createSpan({ text: scene.lines[0], attr: { dir: 'auto' } });
      if (scene.area === 'editor') {
        const actions = editorBody.createDiv({ cls: 'mlg-editor-actions' });
        if (field) choice(actions, true, { icon: 'save' });
        choice(actions, false, { icon: 'x' });
      }
    }

    const status = ui.createDiv({ cls: 'mlg-status', attr: { role: 'group', 'aria-label': 'Status Bar' } });
    const branch = status.createDiv({ cls: 'mlg-status-branch' });
    const column = status.createDiv({ cls: 'mlg-status-column' });
    if (!previous || previous.head !== scene.head) branch.setAttribute('data-mlg-reveal', 'status');
    if (!previous) column.setAttribute('data-mlg-reveal', 'status');
    if (scene.area === 'status') {
      choice(branch, true, { icon: 'git-branch' });
      choice(column, false);
    } else {
      if (scene.head) {
        workbenchIcon(branch, 'git-branch');
        branch.createSpan({ text: scene.head });
      }
      column.createSpan({ text: 'Ln 2, Col 1' });
    }
    column.createSpan({ cls: 'mlg-language', text: 'Markdown' });

    const attention = { rail: railIcons, panel: body, 'file-tools': body, 'panel-heading': heading,
      'panel-menu': menu, picker, editor: editorBody, status: branch }[scene.area];
    attention.setAttribute('data-mlg-attention', '');
    const help = tools.createEl('button', {
      cls: 'mlg-secondary', text: 'راهنمای این کلیک', attr: { type: 'button', 'data-mlg-reveal': 'help' },
    });
    listen(help, 'click', () => {
      live.setAttribute('data-result', 'hint');
      live.setText(scene.hint);
      let target = correctControl;
      if (field && field.value.trim() !== scene.field.expected) target = field;
      target?.setAttribute('data-mlg-hinted', '');
    });
    if (focus) prompt.focus({ preventScroll: true });
  }

  showScene();
  const details = coach.card.createEl('details', { cls: 'mlg-real' });
  details.createEl('summary', { text: 'همین کار را در VS Code انجام بده' });
  const list = details.createEl('ol');
  for (const step of lesson.practice.steps) list.createEl('li', { text: step });
  if (lesson.practice.sample) details.createEl('pre', { text: lesson.practice.sample });
  const evidence = details.createEl('p');
  evidence.createEl('strong', { text: 'نشانهٔ موفقیت' });
  evidence.createSpan({ text: lesson.practice.evidence });
}

// ---- 42-git-terminal-course.js ----
function buildGitTerminalLessons() {
  const step = (command, task, output, aliases = []) => ({ command, task, output, aliases });
  const lesson = (id, title, overview, simulation, setup, evidence, q, choices, correct, feedback) => ({
    id, title, overview, simulation, setup, evidence, questionOnly: true,
    question: {
      q,
      options: choices.map((label, index) => ({
        id: String(index), label, correct: index === correct,
        feedback: index === correct ? feedback : 'خروجی آخر را دوباره بخوان. ' + feedback,
      })),
      feedback,
    },
  });
  return [
    lesson('init', 'اولین مخزن را بساز', 'باشگاه مدرسه یک برنامهٔ جلسه می‌خواهد. پوشهٔ تمرینی club-terminal را در نظر بگیر. README.md اولین فایل آن است.', [
      step('git init -b main', 'تاریخچهٔ همین پوشه را با شاخهٔ main بساز. از init و گزینهٔ -b استفاده کن.', 'Initialized empty Git repository in club-terminal/.git/'),
      step('git status --short', 'با status و گزینهٔ کوتاه، فایل‌های ثبت‌نشده را پیدا کن.', '?? README.md', ['git status -s']),
    ], [
      'در VS Code یک پوشهٔ خالی به اسم club-terminal باز کن. در آن README.md را بساز، یک عنوان بنویس و ذخیره کن.',
      'ترمینال داخلی VS Code را با Terminal → New Terminal باز کن. اگر Git روی دستگاه نصب نشده، ابتدا آن را نصب کن. برای git init -b به Git 2.28 یا جدیدتر نیاز داری.',
    ], 'خروجی ?? کنار README.md نشان می‌دهد Git فایل جدید را دیده است.', 'علامت ?? چه می‌گوید؟',
    ['فایل قبلاً Commit شده است', 'فایل هنوز تحت پیگیری Git نیست'], 1, '?? یعنی فایل تازه است و هنوز برای ثبت انتخاب نشده.'),
    lesson('stage', 'انتخاب کن چه چیزی ثبت شود', 'دو فایل داریم. README.md آماده است و draft.txt برای فکرهای خام است. فقط فایل آماده را انتخاب کن.', [
      step('git add README.md', 'با add فقط README.md را انتخاب کن.', ''),
      step('git diff --staged', 'تغییرهایی را ببین که در Commit بعدی ثبت می‌شوند.', 'diff --git a/README.md b/README.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# School club', ['git diff --cached']),
      step('git rm --cached -- README.md', 'برای تمرین، فایل تازه را از فهرست ثبت بردار. چون هنوز اولین Commit را نداریم، از rm با --cached استفاده کن.', "rm 'README.md'"),
      step('git add README.md', 'فایل را دوباره برای ثبت انتخاب کن.', ''),
      step('git status --short', 'مطمئن شو فقط README.md برای Commit آماده است.', 'A  README.md\n?? draft.txt', ['git status -s']),
    ], [
      'یک فایل تمرینی draft.txt هم بساز. مرحلهٔ برداشتن از Stage فقط روی فایل جدید و دستکاری‌نشدهٔ همین تمرین است.',
      'گزینهٔ --cached فایل را از Stage کنار می‌گذارد و فایل را روی دیسک نگه می‌دارد. دقت کن همین گزینه در دستور باشد.',
    ], 'README.md در Stage است و draft.txt هنوز با ?? دیده می‌شود.', 'کدام فایل در Commit بعدی ثبت می‌شود؟',
    ['فقط README.md', 'هر دو فایل'], 0, 'Commit فقط محتویات Stage را ثبت می‌کند. draft.txt هنوز انتخاب نشده است.'),
    lesson('commit', 'یک ایستگاه در تاریخچه ثبت کن', 'Commit مثل یک نقطهٔ مشخص در تاریخچه است. با یک پیام کوتاه بگو چه چیزی اضافه کردی.', [
      step('git commit -m "Add README"', 'با commit و گزینهٔ -m نسخه‌ای با پیام Add README ثبت کن.', '[main (root-commit) 13ac02f] Add README\n 1 file changed, 1 insertion(+)', ["git commit -m 'Add README'"]),
      step('git log --oneline -1', 'فقط تازه‌ترین Commit را در یک خط نشان بده.', '13ac02f Add README', ['git log -1 --oneline']),
    ], [
      'اگر Git هویت Commit را خواست، فقط در همین پوشه نام club-student و نشانی student@example.invalid یا مقادیر حساب تمرینی مدرس را تنظیم کن.',
      'برای تنظیم جداگانهٔ همین مخزن از git config user.name "club-student" و git config user.email "student@example.invalid" استفاده کن.',
    ], 'در log پیام Add README را می‌بینی. شناسهٔ واقعی Commit روی رایانهٔ تو فرق دارد.', 'این Commit الان کجاست؟',
    ['خودکار به GitHub رسیده است', 'در تاریخچهٔ همین مخزن محلی ثبت شده است'], 1, 'Git نسخه را ابتدا محلی ثبت می‌کند. ارسال به GitHub مرحلهٔ جداگانه است.'),
    lesson('branch', 'پیشنهادت را روی یک شاخه آماده کن', 'می‌خواهیم برنامهٔ جلسه را اضافه کنیم. تا زمان بازبینی، شاخهٔ اصلی به همان شکل قبلی می‌ماند.', [
      step('git switch -c feature/announcements', 'یک شاخهٔ تازه به اسم feature/announcements بساز و به آن برو.', "Switched to a new branch 'feature/announcements'"),
      step('git branch --show-current', 'نام شاخهٔ فعلی را بررسی کن.', 'feature/announcements'),
      step('git add agenda.md', 'بعد از ساخت فایل جلسه، فقط agenda.md را برای ثبت انتخاب کن.', ''),
      step('git commit -m "Add club agenda"', 'پیشنهاد را با پیام Add club agenda ثبت کن.', '[feature/announcements 5c33e1a] Add club agenda\n 1 file changed, 1 insertion(+)', ["git commit -m 'Add club agenda'"]),
    ], [
      'بعد از ساخت شاخه، agenda.md را در ویرایشگر VS Code بساز. یک خط برای موضوع جلسه بنویس و فایل را ذخیره کن.',
      'draft.txt را به‌عنوان یادداشت ثبت‌نشده نگه دار. با نام فایل مشخص Stage کن.',
    ], 'نام شاخه feature/announcements است و Commit برنامهٔ جلسه روی آن دیده می‌شود.', 'چرا اول نام شاخه را بررسی می‌کنیم؟',
    ['تا مطمئن شویم پیشنهاد را روی شاخهٔ تمرینی ثبت می‌کنیم', 'چون دستور branch خودش فایل را ثبت می‌کند'], 0, 'نام شاخه نشان می‌دهد Commit بعدی روی کدام مسیر ثبت می‌شود.'),
    lesson('remote', 'GitHub را به مخزن وصل کن', 'Git مخزن محلی‌ات را مدیریت می‌کند. برای ساخت مخزن خصوصی و رسیدگی به PR در ترمینال از GitHub CLI یا gh استفاده می‌کنیم.', [
      step('gh auth login --web --git-protocol https', 'ورود حساب تمرینی را در مرورگر آغاز کن و HTTPS را برای Git انتخاب کن.', '✓ Browser authorization completed.'),
      step('gh auth status', 'بررسی کن با حساب درست وارد شده‌ای.', 'github.com\n  ✓ Logged in to github.com account practice-student'),
      step('gh auth setup-git', 'Git را برای استفاده از ورود gh روی HTTPS آماده کن.', ''),
      step('git switch main', 'قبل از انتشار اولیه به main برگرد.', "Switched to branch 'main'"),
      step('gh repo create club-terminal --private --source=. --remote=origin --push', 'مخزن تمرینی را خصوصی بساز، همتای راه دور را origin بنام و main را بفرست.', '✓ Created private repository practice-student/club-terminal\n✓ Pushed commits to origin'),
      step('git remote -v', 'آدرس مقصدهای خواندن و نوشتن را بررسی کن.', 'origin  https://github.com/practice-student/club-terminal.git (fetch)\norigin  https://github.com/practice-student/club-terminal.git (push)'),
    ], [
      'برای تمرین واقعی gh را نصب کن. با حساب تمرینی خودت در مرورگر وارد شو. شبیه‌ساز فقط خروجی نمونه نشان می‌دهد و جایی برای وارد کردن رمز یا کد ورود ندارد.',
      'اگر club-terminal در حساب تمرینی‌ات قبلاً وجود دارد، نام تازه‌ای انتخاب کن. پوشه را بررسی کن و فقط مخزن تمرینی خودت را خصوصی منتشر کن.',
    ], 'git remote -v آدرس همان مخزن تمرینی را نشان می‌دهد و شاخهٔ main در GitHub دیده می‌شود.', 'origin چیست؟',
    ['نام پیش‌فرض یک نشانی راه دور در تنظیمات Git', 'نام دیگری برای شاخهٔ main'], 0, 'origin نامی است که به آدرس یک مخزن راه دور داده‌ایم. نام شاخه همچنان main است.'),
    lesson('pr', 'شاخه را بفرست و بازبینی بخواه', 'حالا هم‌تیمی باید پیشنهاد جلسه را ببیند. شاخه را بفرست و برای آن Pull Request باز کن.', [
      step('git switch feature/announcements', 'به شاخهٔ پیشنهاد برگرد.', "Switched to branch 'feature/announcements'"),
      step('git push -u origin feature/announcements', 'شاخه را بفرست و ارتباط آن را با شاخهٔ آنلاین ثبت کن.', " * [new branch] feature/announcements -> feature/announcements\nbranch 'feature/announcements' set up to track 'origin/feature/announcements'."),
      step('gh pr create --base main --head feature/announcements --title "Add club agenda" --body "Adds the first club meeting agenda."', 'درخواست را از شاخهٔ پیشنهاد به main باز کن. عنوان Add club agenda و متن Adds the first club meeting agenda. را قرار بده.', 'https://github.com/practice-student/club-terminal/pull/1', ["gh pr create --base main --head feature/announcements --title 'Add club agenda' --body 'Adds the first club meeting agenda.'"]),
      step('gh pr diff', 'به هم‌تیمی نشان بده دقیقاً چه فایلی در درخواست تغییر کرده است.', 'diff --git a/agenda.md b/agenda.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# First club meeting'),
    ], [
      'صاحب مخزن می‌تواند فایل‌های PR را روی همان صفحه با هم‌تیمی مرور کند. اگر از حساب هم‌تیمی استفاده می‌کنید، او باید دسترسی به مخزن خصوصی داشته باشد.',
      'پس از تأیید هم‌تیمی، صاحب مخزن تمرینی می‌تواند از همان شاخه gh pr merge --merge را اجرا کند. اگر مخزن Merge commit را اجازه نمی‌دهد، روش ادغام مجاز را از نمای GitHub انتخاب کند.',
    ], 'PR باز است و diff فقط agenda.md را نشان می‌دهد. برای مأموریت بعد، درخواست باید ادغام شده باشد.', 'در این درخواست، Base کدام شاخه است؟',
    ['feature/announcements', 'main'], 1, 'Base جایی است که پیشنهاد بعد از ادغام وارد آن می‌شود. Head شاخهٔ پیشنهاد است.'),
    lesson('sync', 'نسخهٔ مشترک را بگیر', 'درخواست ادغام شد. اول ببین روی GitHub چه عوض شده، بعد main محلی را به‌روز کن.', [
      step('git switch main', 'به شاخهٔ اصلی برگرد.', "Switched to branch 'main'"),
      step('git fetch origin', 'اطلاعات تازهٔ GitHub را بگیر و فعلاً فایل‌های محلی را دست نزن.', '   13ac02f..8210def  main -> origin/main'),
      step('git diff main..origin/main -- agenda.md', 'با diff ببین نسخهٔ آنلاین چه چیزی به agenda.md اضافه کرده است.', 'diff --git a/agenda.md b/agenda.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# First club meeting'),
      step('git pull --ff-only origin main', 'main را تا نسخهٔ آنلاین جلو ببر. اگر تاریخچه‌ها واگرا باشند، این گزینه عملیات را متوقف می‌کند.', 'Updating 13ac02f..8210def\nFast-forward\n agenda.md | 1 +'),
      step('git log --oneline -3', 'سه Commit اخیر را ببین و دنبال ثبت برنامه بگرد.', "8210def Merge pull request #1 from feature/announcements\n5c33e1a Add club agenda\n13ac02f Add README", ['git log -3 --oneline']),
    ], [
      'این تمرین را پس از ادغام PR انجام بده. اگر pull اعلام کرد شاخه‌ها واگرا شده‌اند، اول log را با مدرس مرور کن.',
      'در پایان agenda.md را در ویرایشگر هم باز کن. اگر مدرس از Squash استفاده کرده، پیام‌های log با نمونه فرق دارند.',
    ], 'agenda.md در main محلی وجود دارد و با نسخهٔ روی GitHub یکی است.', 'پس از fetch و پیش از pull، چه چیزی به‌روز شده است؟',
    ['اطلاعات شاخهٔ آنلاین origin/main', 'خود شاخهٔ محلی main و فایل‌های آن'], 0, 'fetch آدرس‌های پیگیری از راه دور را به‌روزرسانی می‌کند. pull می‌تواند شاخه و فایل‌های محلی را هم جلو ببرد.'),
    lesson('conflict', 'تعارض را با کمک Git حل کن', 'دو گروه برای یک جلسه دو اتاق متفاوت نوشته‌اند. در یک مخزن آزمایشگاهی جدا، تفاوت را می‌بینیم و یک نسخهٔ مشترک انتخاب می‌کنیم.', [
      step('git merge lab/room-choice', 'از شاخهٔ main، پیشنهاد گروه دوم را ادغام کن.', 'Auto-merging room.txt\nCONFLICT (content): Merge conflict in room.txt\nAutomatic merge failed; fix conflicts and then commit the result.'),
      step('git status --short', 'فایل درست‌نشده را پیدا کن.', 'UU room.txt', ['git status -s']),
      step('git diff -- room.txt', 'دو پیشنهاد و خطوط نشانهٔ تعارض را ببین.', '<<<<<<< HEAD\nRoom A\n=======\nRoom B\n>>>>>>> lab/room-choice', ['git diff room.txt']),
      step('git add room.txt', 'پس از انتخاب Room B و پاک‌کردن نشانه‌ها، فایل حل‌شده را برای ثبت انتخاب کن.', ''),
      step('git commit -m "Resolve room choice"', 'نتیجهٔ مشترک را با پیام Resolve room choice ثبت کن.', '[main 4ee614b] Resolve room choice', ["git commit -m 'Resolve room choice'"]),
    ], [
      'مخزن جداگانه و قابل‌حذف conflict-lab بساز، git init -b main را اجرا کن و هویت Commit این مخزن را هم تنظیم کن. در room.txt بنویس Room TBD و پس از git add room.txt آن را Commit کن.',
      'شاخهٔ lab/room-choice را بساز. خط فایل را به Room B تغییر بده، Stage و Commit کن. به main برگرد، همان خط را به Room A تغییر بده، Stage و Commit کن.',
      'پس از دیدن تعارض، در ویرایشگر فقط Room B را نگه دار، همهٔ نشانه‌های تعارض را بردار و ذخیره کن. سپس add و commit را اجرا کن. برای لغو ادغامِ در حال اجرا، پیش از Commit از git merge --abort استفاده کن.',
    ], 'پس از Commit، git status --short باید خالی باشد و در room.txt فقط Room B بماند.', 'علامت UU یعنی چه؟',
    ['فایل از مخزن آنلاین حذف شده است', 'این فایل هنوز تعارض حل‌نشده دارد'], 1, 'Git هنوز نمی‌داند کدام متن نتیجهٔ مشترک است. نتیجه را در ویرایشگر بساز و بعد Stage کن.'),
    lesson('recover', 'بین کنار گذاشتن تغییر و برگشت Commit فرق بگذار', 'در شاخه‌ای تمرینی، نوع اشتباه تعیین می‌کند از چه دستوری استفاده کنیم. اول خروجی را ببین.', [
      step('git status --short', 'وضعیت فایل تمرینی را بررسی کن.', 'M  README.md', ['git status -s']),
      step('git restore --staged -- README.md', 'فایل را از Stage بیرون بیاور و تغییرش را روی دیسک نگه دار.', '', ['git restore --staged README.md']),
      step('git diff -- README.md', 'بررسی کن تغییر هنوز در فایل باقی مانده است.', 'diff --git a/README.md b/README.md\n@@ -1 +1 @@\n-# School club\n+# School club draft', ['git diff README.md']),
    ], [
      'در یک مخزن تمرینی با دست‌کم یک Commit، README.md را ویرایش و Stage کن. دستورهای شبیه‌ساز را اجرا کن و تغییر را با diff ببین.',
      'اگر قرار است Commit قبلیِ یک شاخهٔ مشترک برگردد، برای تمرین ساده ابتدا شناسهٔ یک Commit معمولی را با git log --oneline پیدا کن. پس از بررسی با مدرس، git revert <commit-hash> یک Commit تازه می‌سازد.',
    ], 'بعد از restore --staged، تغییر هنوز در diff دیده می‌شود. با revert، نسخهٔ قبلی در تاریخچه می‌ماند.', 'برای برگرداندن یک Commit معمولی که تیم استفاده کرده چه می‌کنی؟',
    ['با git revert یک Commit تازه می‌سازم', 'با git restore --staged تاریخچهٔ مشترک را عوض می‌کنم'], 0, 'revert تغییر معکوس را در یک Commit تازه ثبت می‌کند. restore --staged فقط انتخاب‌های Commit بعدی را تغییر می‌دهد.'),
  ];
}

function renderGitTerminalPractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlt-practice' });
  const title = box.createDiv({ cls: 'mlg-heading' });
  title.createEl('strong', { text: 'ترمینال تمرینی' });
  const count = title.createSpan();
  const live = box.createEl('p', { cls: 'mlg-feedback', attr: { role: 'status' } });
  const stage = box.createDiv();
  const listen = (element, event, handler) => coach.registerDomEvent(element, event, handler);
  let index = 0;

  function showResult(focus = false) {
    count.setText('انجام شد');
    stage.empty();
    stage.createEl('pre', { cls: 'mlt-transcript', attr: { dir: 'ltr', tabindex: '0' } });
    const replay = stage.createEl('button', { text: 'تکرار تمرین ترمینال', attr: { type: 'button' } });
    listen(replay, 'click', () => {
      index = 0;
      live.setText('');
      showTerminal(true);
    });
    if (focus) replay.focus();
  }

  function showTerminal(focus = false) {
    stage.empty();
    const terminal = stage.createDiv({ cls: 'mlt-terminal', attr: { dir: 'ltr' } });
    terminal.createDiv({ cls: 'mlt-name', text: 'Git Lab · Practice shell' });
    const output = terminal.createEl('pre', {
      cls: 'mlt-output', attr: { tabindex: '0', role: 'log', 'aria-label': 'خروجی ترمینال تمرینی' },
    });
    const form = terminal.createEl('form', { cls: 'mlt-command' });
    form.createSpan({ text: '$', attr: { 'aria-hidden': 'true' } });
    const field = form.createEl('input', { attr: {
      type: 'text', 'aria-label': 'دستور تمرینی Git', maxlength: '280', autocomplete: 'off',
      spellcheck: 'false', autocapitalize: 'off',
    } });
    form.createEl('button', { text: 'اجرا', attr: { type: 'submit' } });
    const prompt = stage.createEl('p', { cls: 'mlt-prompt' });
    const hint = stage.createEl('button', { cls: 'mlg-secondary', text: 'دیدن دستور این قدم', attr: { type: 'button' } });
    const help = stage.createEl('code', { cls: 'mlt-hint', attr: { dir: 'ltr' } });
    help.hidden = true;

    const refresh = () => {
      count.setText(`${index + 1} از ${lesson.simulation.length} دستور`);
      prompt.setText(lesson.simulation[index].task);
      help.hidden = true;
    };
    listen(hint, 'click', () => {
      help.setText(lesson.simulation[index].command);
      help.hidden = false;
      field.focus();
    });
    listen(form, 'submit', async event => {
      event.preventDefault();
      if (coach.isBusy) return;
      const typed = field.value.trim().replace(/\s+/g, ' ');
      if (!typed) { field.focus(); return; }
      const step = lesson.simulation[index];
      if (typed !== step.command && !step.aliases.includes(typed)) {
        live.setAttribute('data-result', 'retry');
        live.setText('این دستور برای این قدم جواب نمی‌دهد. پیام تمرین را بخوان یا نمونهٔ دستور را ببین.');
        field.focus();
        return;
      }
      const log = `$ ${typed}\n${step.output}`.trimEnd();
      output.setText(output.textContent ? `${output.textContent}\n\n${log}` : log);
      output.scrollTop = output.scrollHeight;
      field.value = '';
      index += 1;
      live.setAttribute('data-result', 'ok');
      const done = index === lesson.simulation.length;
      live.setText(done ? 'تمرین کامل شد. خروجی را مرور کن و به سؤال جواب بده.' : 'دستور درست بود. یک قدم جلوتر رفتی.');
      if (done) {
        field.disabled = true;
        form.querySelector('button').disabled = true;
        hint.hidden = true;
        help.hidden = true;
        prompt.setText('خروجی‌ها را مرور کن.');
        if (coach.state.demoDone[lesson.id]) {
          count.setText('انجام شد');
          const replay = stage.createEl('button', { text: 'تکرار تمرین ترمینال', attr: { type: 'button' } });
          listen(replay, 'click', () => { index = 0; showTerminal(true); });
          replay.focus();
        } else await coach.finishPractice(lesson, live.textContent, output.textContent);
      } else {
        refresh();
        field.focus();
      }
    });
    refresh();
    if (focus) field.focus();
  }

  if (coach.state.demoDone[lesson.id]) showResult();
  else showTerminal();

  const details = coach.card.createEl('details', { cls: 'mlg-real' });
  details.createEl('summary', { text: 'تمرین همین مرحله در ترمینال واقعی' });
  const list = details.createEl('ol');
  for (const step of lesson.setup) list.createEl('li', { text: step });
  const commands = details.createEl('ol', { cls: 'mlt-real-commands' });
  for (const step of lesson.simulation) {
    const item = commands.createEl('li');
    item.createEl('p', { text: step.task });
    item.createEl('code', { attr: { dir: 'ltr' }, text: step.command });
  }
  const evidence = details.createEl('p');
  evidence.createEl('strong', { text: 'نشانهٔ موفقیت' });
  evidence.createSpan({ text: lesson.evidence });
}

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


// ---- 80-help-and-assist.js ----
function getHelpGuide(lesson) {
  const map = {
    intro: { text: 'فقط یک جمله معمولی بنویس؛ Markdown خاصی لازم نیست.', example: 'می‌خواهم زیست را طوری یاد بگیرم که هفته بعد هم یادم بماند.' },
    note: { text: 'یک موضوع واقعی بنویس؛ فقط متن معمولی کافی است.', example: 'موضوع من: حافظه و یادگیری' },
    headings: { text: 'دو علامت # بنویس، یک فاصله بگذار و بعد عنوان را بنویس.', example: '## سؤال‌های مرور' },
    emphasis: { text: 'برای Bold دو ستاره قبل و بعد؛ برای Italic یک ستاره قبل و بعد قرار بده.', example: '**نکته مهم**  و  *یادآوری*' },
    bullets: { text: 'هر Bullet را با خط تیره و یک فاصله شروع کن.', example: '- سؤال بساز' },
    ordered: { text: 'هر خط را با شماره، نقطه و فاصله شروع کن.', example: '1. سؤال را بخوان' },
    'self-explain': { text: 'اول خط علامت > و یک فاصله بگذار، بعد جمله خودت را بنویس.', example: '> به زبان خودم یعنی...' },
    'question-callout': { text: 'خط اول نوع Callout است؛ خط دوم سؤال توست. هر دو خط با > شروع می‌شوند.', example: '> [!question]\n> چرا این موضوع مهم است؟' },
    spacing: { text: 'خط تیره، فاصله، براکت خالی، فاصله و سپس متن Task.', example: '- [ ] مرور فردا' },
    table: { text: 'سه خط کافی است: سربرگ، خط جداکننده با --- و یک ردیف داده.', example: '| روش | کاربرد |\n|---|---|\n| بازیابی | تمرین یادآوری |' },
    links: { text: 'دو براکت باز، نام Note یا مفهوم، سپس دو براکت بسته.', example: '[[حافظه کاری]]' },
    'source-link': { text: 'عنوان را داخل [] و آدرس را بلافاصله داخل () قرار بده.', example: '[راهنمای Obsidian](https://help.obsidian.md)' },
    footnote: { text: 'یک marker در متن بساز و پایین‌تر همان شناسه را با : تعریف کن.', example: 'یک جمله.[^1]\n\n[^1]: توضیح منبع' },
    code: { text: 'Inline Code با یک backtick در دو طرف؛ برای پایتون Code Block را با ```python شروع کن و با ``` ببند.', example: '`print()`\n\n```python\nfor i in range(3):\n    print(i)\n```' },
    final: { text: 'چهار جزء را یکی‌یکی بساز: H2، Question Callout، Task و Internal Link.', example: '## کارت مرور من\n\n> [!question]\n> سؤال من؟\n\n- [ ] مرور بعدی\n\n[[موضوع مرتبط]]' },
  };
  return map[lesson?.id] || { text: lesson?.hint || 'نمونه را دوباره نگاه کن و همان الگو را با محتوای خودت بساز.', example: '' };
}

function getAssistExerciseText(id) {
  const samples = {
    note: 'موضوع من برای این هفته «حافظه و یادگیری» است.',
    headings: '## چیزهایی که هنوز نمی‌فهمم',
    emphasis: '**اصل مهم:** قبل از نگاه کردن تلاش می‌کنم.\n\n*یادآوری:* اشتباه‌ها را بررسی می‌کنم.',
    bullets: '- قبل از مطالعه سؤال می‌سازم\n- بدون نگاه پاسخ می‌دهم\n- اشتباه‌ها را بررسی می‌کنم',
    ordered: '1. سؤال را می‌خوانم\n2. بدون نگاه جواب می‌دهم\n3. پاسخ را بررسی می‌کنم',
    'self-explain': '> بازیابی فعال یعنی قبل از دیدن جواب، خودم تلاش می‌کنم آن را از حافظه بیرون بکشم.',
    'question-callout': '> [!question]\n> چرا تلاش برای یادآوری می‌تواند به یادگیری کمک کند؟',
    spacing: '- [ ] مرور فردا\n- [ ] مرور سه روز بعد\n- [ ] خودآزمایی هفته آینده',
    table: '| روش | کاربرد |\n|---|---|\n| بازیابی | سنجش یادآوری |\n| فاصله‌گذاری | مرور در زمان‌های جدا |',
    links: '[[حافظه کاری]]',
    'source-link': '[راهنمای Obsidian](https://help.obsidian.md)',
    footnote: 'مرور فاصله‌دار می‌تواند مفید باشد.[^1]\n\n[^1]: توضیح منبع یا یادداشت تکمیلی.',
    code: '`print()`\n\n```python\nfor i in range(3):\n    print(i)\n```',
    final: '## کارت مرور من\n\n> [!question]\n> چرا مرور فاصله‌دار مفید است؟\n\n- [ ] مرور بعدی\n\n[[بازیابی فعال]]',
  };
  return samples[id] || '';
}

function getAdaptiveCaretGuide(lesson, text, result) {
  const id = lesson?.id;
  const value = String(text || '').replace(/\r\n?/g, '\n');
  const trimmed = value.trim();
  if (!trimmed) return lesson?.caretGuide || lesson?.task || 'از اینجا شروع کن';

  if (result?.complete) return 'آفرین؛ ساختار درست شد. حالا معنای نوشته‌ات را یک بار بخوان.';

  switch (id) {
    case 'headings':
      if (/^\s*#(?!#)/m.test(value)) return 'اینجا H2 می‌خواهیم؛ یک # دیگر اضافه کن تا اول خط ## شود.';
      if (/^\s*##[^ #\t]/m.test(value)) return 'بعد از ## یک فاصله بگذار؛ بعد عنوانت را بنویس.';
      if (!/^\s*##\s+/m.test(value)) return 'اول خط دو # و بعد یک فاصله بنویس:  ## عنوان';
      break;
    case 'emphasis': {
      const bold = /\*\*[^*\n]+\*\*/.test(value) || /__[^_\n]+__/.test(value);
      const italic = /(^|[^*])\*[^*\n]+\*(?!\*)/m.test(value) || /(^|[^_])_[^_\n]+_(?!_)/m.test(value);
      const doubleStars = (value.match(/\*\*/g) || []).length;
      if (doubleStars % 2 === 1) return 'Bold باز مانده؛ دو ستاره دیگر در انتهای عبارت بگذار.';
      if (!bold) return 'اول یک عبارت را با دو ستاره در دو طرف Bold کن: **نکته مهم**';
      if (!italic) return 'Bold درست شد؛ حالا یک عبارت جدا را با یک ستاره در دو طرف Italic کن.';
      break;
    }
    case 'bullets': {
      const count = (value.match(/^\s*[-*+]\s+\S.*$/gm) || []).length;
      if (/^\s*-(?!\s)/m.test(value)) return 'بعد از خط تیره یک فاصله بگذار تا Bullet ساخته شود.';
      return `${count} Bullet داری؛ ${Math.max(0, 3 - count)} مورد دیگر لازم است.`;
    }
    case 'ordered': {
      const count = (value.match(/^\s*\d+[.)]\s+\S.*$/gm) || []).length;
      if (/^\s*\d+[.)](?!\s)/m.test(value)) return 'بعد از شماره و نقطه یک فاصله بگذار.';
      return `${count} مرحله داری؛ ${Math.max(0, 3 - count)} مرحله دیگر اضافه کن.`;
    }
    case 'self-explain':
      if (/^\s*>(?!\s)/m.test(value)) return 'بعد از > یک فاصله بگذار، بعد توضیحت را بنویس.';
      if (!/^\s*>\s+/m.test(value)) return 'خط را با > و یک فاصله شروع کن؛ بعد با زبان خودت توضیح بده.';
      return 'Quote ساخته شد؛ جمله‌ات را کمی کامل‌تر کن.';
    case 'question-callout':
      if (/\[!question\]/i.test(value) && !/^\s*>\s*\[!question\]/im.test(value)) return 'خود [!question] درست است؛ فقط اول خط > و یک فاصله هم لازم است.';
      if (!/^\s*>\s*\[!question\]/im.test(value)) return 'خط اول را این‌طور بساز:  > [!question]';
      if (!/[?؟]/.test(value)) return 'Callout درست شد؛ حالا داخلش یک سؤال واقعی با ؟ بنویس.';
      break;
    case 'spacing': {
      const tasks = (value.match(/^\s*[-*+]\s+\[[ xX]\]\s+\S.*$/gm) || []).length;
      if (/^\s*-\s*\[\s*\](?!\s)/m.test(value)) return 'بعد از [ ] یک فاصله بگذار و متن Task را بنویس.';
      return `${tasks} Task داری؛ ${Math.max(0, 3 - tasks)} مرور دیگر اضافه کن.`;
    }
    case 'table': {
      const lines = value.split('\n').filter(line => line.trim());
      if (lines.length === 1) return 'سربرگ را داری؛ خط بعدی باید جداکننده باشد:  |---|---|';
      if (lines.length >= 2 && !/^\s*\|?\s*:?-{2,}:?\s*\|/.test(lines[1])) return 'خط دوم جدول باید فقط جداکننده ستون‌ها باشد؛ مثل |---|---|';
      return 'حالا یک ردیف داده اضافه کن و تعداد ستون‌ها را مثل سربرگ نگه دار.';
    }
    case 'links':
      if (/\[\[[^\]]*$/.test(value)) return 'لینک را شروع کردی؛ در انتها دو ] بگذار تا بسته شود.';
      if (!/\[\[/.test(value)) return 'دو [ باز بنویس، نام مفهوم را وارد کن و با دو ] ببند.';
      break;
    case 'source-link':
      if (/\[[^\]]+\]\([^)]*$/.test(value)) return 'عنوان آماده است؛ آدرس https را داخل پرانتز کامل کن و ) را ببند.';
      if (/\]\(http:\/\//i.test(value)) return 'برای این تمرین از آدرس https استفاده کن.';
      if (!/\[[^\]]+\]\(/.test(value)) return 'اول عنوان را داخل [] بنویس و بلافاصله آدرس را داخل () بگذار.';
      break;
    case 'footnote':
      if (/\[\^([^\]\s]+)\]/.test(value) && !/^\s*\[\^[^\]\s]+\]:/m.test(value)) return 'ارجاع ساخته شد؛ پایین‌تر همان شناسه را با : تعریف کن.';
      if (/^\s*\[\^([^\]\s]+)\]:/m.test(value) && !/\[\^[^\]\s]+\](?!:)/.test(value)) return 'تعریف Footnote را داری؛ همان شناسه را داخل متن هم ارجاع بده.';
      break;
    case 'code': {
      const inline = /(^|[^`])`[^`\n]+`(?!`)/m.test(value);
      const fences = (value.match(/^\s*```/gm) || []).length;
      if (!inline) return 'اول یک Inline Code کوتاه مثل `print()` بساز.';
      if (fences === 1) return 'Code Block باز مانده؛ پایین کد سه backtick دیگر بگذار تا بسته شود.';
      if (fences < 2) return 'Inline Code درست شد؛ حالا یک بلوک ```python کوتاه اضافه کن.';
      break;
    }
    case 'final':
      return result?.next || 'یک جزء مانده؛ پیام راهنما می‌گوید کدام بخش را اضافه کنی.';
  }
  return result?.next || lesson?.hint || 'نمونه را دوباره نگاه کن و همان الگو را با محتوای خودت بساز.';
}


// ---- 99-export.js ----
module.exports = MarkdownLearningCoachV5Plugin;
