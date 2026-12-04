'use strict';

const courses = [
  {
    id: 'initialize', title: 'مخزن تمرینی را در VS Code بساز',
    action: 'در پنجرهٔ تمرینی VS Code، Source Control را از نوار سمت چپ باز کن و Initialize Repository را بزن.',
    evidence: 'افزونهٔ Git در VS Code مخزن را در همین پوشه شناخته است.',
    question: 'Git در این مرحله کجا تاریخچه را نگه می‌دارد؟', right: 'در پوشهٔ تمرینی همین رایانه', wrong: 'در حساب GitHub',
    feedback: 'Initialize Repository یک مخزن محلی ایجاد می‌کند.',
  },
  {
    id: 'stage', title: 'README را برای ثبت انتخاب کن',
    action: 'در Changes، روی README.md بزن تا تغییر را ببینی. بعد روی + کنار همان فایل بزن.',
    evidence: 'VS Code تأیید کرد README.md برای Commit انتخاب شده یا قبلاً در تاریخچه ثبت شده است.',
    question: 'کدام فایل برای Commit انتخاب شد؟', right: 'README.md', wrong: 'تمام فایل‌های رایانه',
    feedback: 'علامت + کنار فایل فقط همان فایل را به Staged Changes می‌برد.',
  },
  {
    id: 'commit', title: 'نسخهٔ اولیه را ثبت کن',
    action: 'بالای Source Control پیام Add club README را بنویس و Commit بزن. اگر Git نام و ایمیل خواست، با مدرس هویت تمرینی Git را تنظیم کن.',
    evidence: 'نسخهٔ اولیهٔ README.md در Commit فعلی پیدا شد.',
    question: 'Commit چه کاری کرد؟', right: 'یک نسخه در تاریخچهٔ Git ثبت کرد', wrong: 'یک درخواست بازبینی در GitHub باز کرد',
    feedback: 'Commit محلی است. ارسال آن به GitHub گام بعدی است.',
  },
  {
    id: 'publish', title: 'نسخهٔ اصلی را در GitHub منتشر کن',
    action: 'در نوار پایین نام شاخه را بررسی کن. اگر main نیست، از منوی Source Control → … → Branch → Rename Branch نامش را main بگذار. سپس Publish to GitHub را بزن و یک مخزن تمرینی خصوصی بساز.',
    evidence: 'شاخهٔ main به شاخه‌ای هم‌نام روی github.com متصل و از آن جلو یا عقب نیست.',
    question: 'برای چه این پوشهٔ جداگانه را منتشر می‌کنیم؟', right: 'تا فقط دادهٔ ساختگی تمرین به GitHub برود', wrong: 'تا یادداشت‌های Obsidian هم منتشر شوند',
    feedback: 'مخزن این تمرین همان پوشهٔ ساخته‌شده با README ساختگی است.',
  },
  {
    id: 'branch', title: 'پیشنهاد اسم ربات را روی شاخه‌ات آماده کن',
    action: 'روی نام شاخه در نوار پایین بزن. Create new branch… را انتخاب کن و team/mascot بنویس. در README.md خط نام را به «نام ربات · جرقه» تغییر بده، ذخیره کن، Diff را ببین و تغییر را Stage و Commit کن.',
    evidence: 'VS Code شاخهٔ team/mascot و متن تغییرکردهٔ README در Commit فعلی را تأیید کرد.',
    question: 'پیشنهاد اسم روی کدام شاخه ثبت شد؟', right: 'team/mascot', wrong: 'main',
    feedback: 'شاخهٔ پیشنهاد محل کار جداگانه است. main تا ادغام PR نسخهٔ مشترک را نگه می‌دارد.',
  },
  {
    id: 'push', title: 'شاخهٔ پیشنهاد را بفرست',
    action: 'با Publish Branch شاخهٔ team/mascot را به همان مخزن تمرینی GitHub بفرست. اگر قبلاً منتشر شده، از منوی Source Control گزینهٔ Push را بزن.',
    evidence: 'شاخهٔ پیشنهاد با شاخهٔ هم‌نام GitHub همگام است.',
    question: 'آیا فرستادن شاخه به‌تنهایی main را تغییر می‌دهد؟', right: 'خیر، شاخهٔ پیشنهاد منتشر می‌شود', wrong: 'بله، main خودکار تغییر می‌کند',
    feedback: 'شاخهٔ آنلاین آمادهٔ ساخت Pull Request است.',
  },
  {
    id: 'review', title: 'درخواست بازبینی را در GitHub باز کن',
    action: 'افزونهٔ رسمی GitHub Pull Requests and Issues را در VS Code نصب کن. در نمای Pull Requests یک درخواست از team/mascot به main بساز. سپس در Command Palette دستور Learning Coach: Verify Practice Pull Request را اجرا کن.',
    evidence: 'GitHub وجود PR واقعی از team/mascot به main را در همان مخزن تمرینی تأیید کرد.',
    question: 'شاخهٔ Base در این PR کدام است؟', right: 'main، مقصد تغییر', wrong: 'team/mascot، شاخهٔ پیشنهاد',
    feedback: 'هم‌تیمی تغییر را در Files Changed می‌بیند و صاحب مخزن تمرینی می‌تواند آن را ادغام کند.',
  },
  {
    id: 'pull', title: 'نسخهٔ مشترک تیم را بگیر',
    action: 'بعد از ادغام PR توسط صاحب مخزن، در VS Code به main برگرد و از منوی Source Control گزینهٔ Pull را بزن. README.md را باز کن و اسم ربات را بخوان. سپس Verify Practice Pull Request را دوباره اجرا کن تا ادغام هم بررسی شود.',
    evidence: 'Commit محلی main با GitHub همگام است و README.md داخل همان Commit نام «جرقه» دارد.',
    question: 'از کجا فهمیدی تغییر تیم به رایانه‌ات رسید؟', right: 'README.md در main نام جرقه را نشان داد', wrong: 'چون به شاخهٔ پیشنهاد Push زدم',
    feedback: 'در پایان نسخهٔ مشترک اصلی و نسخهٔ روی دستگاه یک تغییر را نشان می‌دهند.',
  },
];

module.exports = courses;
