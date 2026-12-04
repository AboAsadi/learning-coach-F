'use strict';

const FORMAT = 'learning-coach-course';
const VERSION = 1;
const MAX_FILE_BYTES = 256 * 1024;
const MAX_COURSES = 50;
const MAX_LESSONS = 40;
const MAX_INPUT = 6000;
const TYPES = Object.freeze({
  read: 'توضیح',
  walkthrough: 'نمایش مرحله‌ای',
  quiz: 'سؤال چندگزینه‌ای',
  practice: 'تمرین متنی',
});
const CHECKS = Object.freeze({
  equals: 'برابر با متن',
  includes: 'شامل این متن',
  lineStartsWith: 'یک سطر با این متن شروع شود',
});

class CoursePackageError extends Error {
  constructor(field, message) {
    super(`${field} · ${message}`);
    this.name = 'CoursePackageError';
    this.field = field;
  }
}

function fail(field, message) { throw new CoursePackageError(field, message); }

function fields(value, allowed, field) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)
    || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) fail(field, 'باید یک شیء JSON باشد.');
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) fail(`${field}.${key}`, 'این فیلد در قالب نسخهٔ ۱ تعریف نشده است.');
  }
}

function text(value, field, max = 6000, { optional = false, verbatim = false } = {}) {
  if (value === undefined && optional) return '';
  if (typeof value !== 'string' || value.length > max || (!optional && !value.trim())) {
    fail(field, `متن ${optional ? 'با حداکثر' : 'غیرخالی با حداکثر'} ${max} نویسه لازم است.`);
  }
  const normalized = value.replace(/\r\n?/g, '\n').normalize('NFC');
  return verbatim ? normalized : normalized.trim();
}

function id(value, field) {
  if (typeof value !== 'string' || !/^[a-z][a-z0-9-]{0,47}$/.test(value)) {
    fail(field, 'شناسه را با یک حرف کوچک انگلیسی شروع کن. فقط حرف کوچک، رقم و خط تیره مجاز است.');
  }
  return value;
}

function list(value, min, max, field) {
  if (!Array.isArray(value) || value.length < min || value.length > max) {
    fail(field, `بین ${min} و ${max} مورد لازم است.`);
  }
  return value;
}

const common = ['id', 'type', 'title', 'body', 'example'];
const extras = {
  read: [],
  walkthrough: ['pages'],
  quiz: ['prompt', 'options', 'correctIndex', 'feedback'],
  practice: ['prompt', 'starter', 'checks', 'hint'],
};

function lesson(value, index) {
  const field = `lessons[${index}]`;
  if (typeof value?.type !== 'string' || !Object.hasOwn(TYPES, value.type)) fail(`${field}.type`, 'نوع این گام پشتیبانی نمی‌شود.');
  fields(value, [...common, ...extras[value.type]], field);
  const step = {
    id: id(value.id, `${field}.id`), type: value.type, title: text(value.title, `${field}.title`, 100),
    body: text(value.body, `${field}.body`, 6000, { optional: value.type !== 'read' }),
    example: text(value.example, `${field}.example`, 3000, { optional: true, verbatim: true }),
  };
  if (step.type === 'walkthrough') {
    step.pages = list(value.pages, 2, 12, `${field}.pages`).map((page, i) => text(page, `${field}.pages[${i}]`, 1600));
  }
  if (step.type === 'quiz') {
    step.prompt = text(value.prompt, `${field}.prompt`, 600);
    step.options = list(value.options, 2, 6, `${field}.options`).map((option, i) => text(option, `${field}.options[${i}]`, 240));
    if (new Set(step.options).size !== step.options.length) fail(`${field}.options`, 'گزینه‌ها باید متفاوت باشند.');
    if (!Number.isInteger(value.correctIndex) || value.correctIndex < 0 || value.correctIndex >= step.options.length) {
      fail(`${field}.correctIndex`, 'یک گزینهٔ درست در محدودهٔ گزینه‌ها انتخاب کن. شماره‌گذاری فایل از صفر شروع می‌شود.');
    }
    step.correctIndex = value.correctIndex;
    step.feedback = text(value.feedback, `${field}.feedback`, 600, { optional: true });
  }
  if (step.type === 'practice') {
    step.prompt = text(value.prompt, `${field}.prompt`, 600);
    step.starter = text(value.starter, `${field}.starter`, MAX_INPUT, { optional: true, verbatim: true });
    step.hint = text(value.hint, `${field}.hint`, 600, { optional: true });
    step.checks = list(value.checks, 1, 6, `${field}.checks`).map((check, i) => {
      const key = `${field}.checks[${i}]`;
      fields(check, ['kind', 'value'], key);
      if (typeof check.kind !== 'string' || !Object.hasOwn(CHECKS, check.kind)) fail(`${key}.kind`, 'این روش بررسی پشتیبانی نمی‌شود.');
      return { kind: check.kind, value: text(check.value, `${key}.value`, 600, { verbatim: true }) };
    });
  }
  return step;
}

function validate(value) {
  fields(value, ['format', 'version', 'id', 'title', 'description', 'lessons'], 'course');
  if (value.format !== FORMAT) fail('format', `مقدار باید ${FORMAT} باشد.`);
  if (value.version !== VERSION) fail('version', 'در این نسخه از افزونه، قالب نسخهٔ ۱ پشتیبانی می‌شود.');
  const result = {
    format: FORMAT, version: VERSION, id: id(value.id, 'id'), title: text(value.title, 'title', 120),
    description: text(value.description, 'description', 600, { optional: true }),
    lessons: list(value.lessons, 1, MAX_LESSONS, 'lessons').map(lesson),
  };
  const ids = result.lessons.map(step => step.id);
  if (new Set(ids).size !== ids.length) fail('lessons', 'شناسهٔ هر گام در دوره باید یکتا باشد.');
  if (new TextEncoder().encode(JSON.stringify(result, null, 2) + '\n').length > MAX_FILE_BYTES) {
    fail('course', 'حجم فایل دوره باید کمتر از ۲۵۶ کیلوبایت باشد.');
  }
  return result;
}

function parse(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_FILE_BYTES || new TextEncoder().encode(raw).length > MAX_FILE_BYTES) {
    fail('course', 'حجم فایل دوره باید کمتر از ۲۵۶ کیلوبایت باشد.');
  }
  let value;
  try { value = JSON.parse(raw.replace(/^\uFEFF/, '')); }
  catch { fail('course', 'متن فایل JSON معتبر نیست. کوتیشن‌ها و ویرگول‌ها را بررسی کن.'); }
  return validate(value);
}

function serialize(pack) { return JSON.stringify(validate(pack), null, 2) + '\n'; }
function key(id) { return `course-package:${id}`; }

function readCatalog(raw) {
  const items = new Map();
  if (Array.isArray(raw)) {
    for (const item of raw) {
      try {
        const pack = validate(item);
        if (!items.has(pack.id)) items.set(pack.id, pack);
        if (items.size >= MAX_COURSES) break;
      } catch (error) {
        if (!(error instanceof CoursePackageError)) throw error;
      }
    }
  }
  return [...items.values()];
}

function checkAnswer(step, answer) {
  if (typeof answer !== 'string' || answer.length > MAX_INPUT || !answer.trim()) return false;
  const normalized = answer.replace(/\r\n?/g, '\n').normalize('NFC');
  return step.checks.every(({ kind, value }) => {
    if (kind === 'equals') return normalized.trim() === value.trim();
    if (kind === 'includes') return normalized.includes(value);
    return kind === 'lineStartsWith' && normalized.split('\n').some(line => line.startsWith(value));
  });
}

function reconcileProgress(previous, next, saved) {
  const old = new Map(previous?.lessons.map(step => [step.id, JSON.stringify(step)]) ?? []);
  const completed = new Set(Array.isArray(saved?.completed) ? saved.completed : []);
  const kept = next.lessons.filter(step => completed.has(step.id) && old.get(step.id) === JSON.stringify(step)).map(step => step.id);
  const first = next.lessons.findIndex(step => !kept.includes(step.id));
  return {
    active: false, completed: kept, stage: first < 0 ? 'FINISHED' : 'QUESTION',
    lessonIndex: first < 0 ? next.lessons.length - 1 : first,
  };
}

module.exports = {
  FORMAT, VERSION, MAX_FILE_BYTES, MAX_COURSES, MAX_LESSONS, MAX_INPUT, TYPES, CHECKS, CoursePackageError,
  validate, parse, serialize, key, readCatalog, checkAnswer, reconcileProgress,
};
