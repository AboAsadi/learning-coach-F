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

