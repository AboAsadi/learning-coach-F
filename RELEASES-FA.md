# ساخت و انتشار بسته نصب Obsidian

مخزن: https://github.com/helliprojects/learning-coach

این مخزن دو خروجی متفاوت دارد:

- **Workflow artifact:** بسته ZIP تست‌شده‌ای که پس از هر Push به `main` یا اجرای دستی Workflow برای بررسی ساخته می‌شود.
- **GitHub Release:** بسته ZIP عمومی که فقط پس از Push یک Tag با الگوی `v*` و موفقیت تمام تست‌ها منتشر می‌شود.

## محتوای بسته نصب

`markdown-learning-coach-v5.zip` دقیقاً این چهار فایل را در ریشه ZIP دارد:

- `main.js`
- `manifest.json`
- `styles.css`
- `telemetry-v4-worker.js`

ZIP عمداً پوشه `data.json`، `logs/`، `.transport-v4/`، WAL، صف‌های انتقال، رسیدهای آپلود، Snapshotها، تنظیمات کاربر و فایل‌های Vault را شامل نمی‌شود.

## گردش‌کار خودکار

Workflow در `.github/workflows/obsidian-release.yml` قرار دارد.

1. Push به `main`: اجرای `npm run check`، کنترل قابل‌بازتولید بودن `main.js`، اعتبارسنجی نسخه و فایل‌های لازم، ساخت ZIP و SHA-256 و ذخیره آن به‌عنوان Artifact با مهلت نگهداری ۳۰ روز.
2. اجرای دستی از تب Actions: همین بسته را برای بررسی می‌سازد؛ اجرای دستی روی `main` به‌تنهایی Release عمومی ایجاد نمی‌کند.
3. Push یک Tag مانند `v6.4.2-beta.6`: ابتدا همان تست‌ها و ساخت ZIP اجرا می‌شود. فقط در صورت موفقیت، GitHub Release ساخته و ZIP و فایل checksum به آن ضمیمه می‌شوند.

برای نسخه‌هایی که نامشان شامل خط تیره است (مثل `6.4.2-beta.6`)، Release به‌صورت Pre-release منتشر می‌شود. نسخه پایدار بدون پسوند (مثل `6.4.3`) به‌صورت Release عادی منتشر می‌شود.

## انتشار نسخه جدید

ابتدا تغییرات سورس را در `main` آماده کن. نسخه `manifest.json` و `package.json` باید دقیقاً یکسان باشند. سپس در پوشه افزونه Build و تست را اجرا کن:

```bash
cd plugin/markdown-learning-coach-6.4.1
npm run check
git diff --exit-code -- main.js
```

اگر `main.js` تغییر کرده باشد، باید فایل Build‌شده را همراه سورس در یک Commit ثبت کنی. Workflow عمداً در صورت اختلاف خروجی Build با `main.js` ثبت‌شده متوقف می‌شود.

پس از Commit و Push تغییرات نسخه به `main`، Tag را دقیقاً مطابق نسخه `manifest.json` بساز. مثال برای نسخه بعدی:

```bash
git tag -a v6.4.2-beta.6 -m "Markdown Learning Coach v6.4.2-beta.6"
git push origin v6.4.2-beta.6
```

Tag باید روی Commitای باشد که همان شماره نسخه را در هر دو فایل `manifest.json` و `package.json` دارد. اگر نسخه Tag با Manifest یکسان نباشد، انتشار متوقف می‌شود. Tag موجود را برای انتشار مجدد جابه‌جا یا بازنویسی نکن؛ برای اصلاح، شماره نسخه جدید بساز.

## بررسی خروجی

- وضعیت اجراها: https://github.com/helliprojects/learning-coach/actions/workflows/obsidian-release.yml
- صفحه Releaseها: https://github.com/helliprojects/learning-coach/releases
- نام بسته: `markdown-learning-coach-v5.zip`
- نام checksum: `markdown-learning-coach-v5.zip.sha256`

در Linux/macOS، پس از قرار دادن هر دو فایل در یک پوشه:

```bash
sha256sum -c markdown-learning-coach-v5.zip.sha256
```

در Windows PowerShell:

```powershell
Get-FileHash .\markdown-learning-coach-v5.zip -Algorithm SHA256
```

هش محاسبه‌شده باید با مقدار درج‌شده در فایل `.sha256` یکسان باشد.

## نصب دستی

Obsidian را ببند و ZIP را مستقیماً در مسیر زیر استخراج کن:

`.obsidian/plugins/markdown-learning-coach-v5/`

چهار فایل باید مستقیماً در این پوشه قرار بگیرند. هنگام ارتقا، `data.json`، `logs/`، `.transport-v4/`، WAL و صف‌های انتقال را حفظ کن.

## مرز انتشار

این Workflow فقط ZIP نصب دستی Obsidian و GitHub Release را مدیریت می‌کند. انتشار Manifest امضاشده روی VPS برای Auto Updater، استقرار Receiver یا تغییر سرویس Telemetry را انجام نمی‌دهد. این مسیرها جدا هستند و به بررسی و مجوز مستقل نیاز دارند.

همچنین ایجاد GitHub Release به معنی پذیرش خودکار افزونه در فهرست Community Plugins ابسیدین نیست؛ برای آن باید فرایند جداگانه مخزن `obsidian-releases` طی شود.
