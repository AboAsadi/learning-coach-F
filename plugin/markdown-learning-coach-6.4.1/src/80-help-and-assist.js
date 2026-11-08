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

