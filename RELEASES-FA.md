# ساخت و انتشار بسته نصب Obsidian

مخزن: https://github.com/helliprojects/learning-coach

این مخزن دو خروجی متفاوت دارد:

- **Workflow artifact:** بسته ZIP تست‌شده‌ای که پس از Push به `main` یا اجرای آزمایشی انتشار از رابط GitHub برای بررسی ساخته می‌شود.
- **GitHub Release:** بسته ZIP خصوصی که فقط پس از Push یک Tag با الگوی `v*` و موفقیت تمام تست‌ها منتشر می‌شود.

## محتوای بسته نصب

`markdown-learning-coach-v5.zip` دقیقاً این چهار فایل را در ریشه ZIP دارد:

- `main.js`
- `manifest.json`
- `styles.css`
- `telemetry-v4-worker.js`

ZIP عمداً پوشه `data.json`، `logs/`، `.transport-v4/`، WAL، صف‌های انتقال، رسیدهای آپلود، Snapshotها، تنظیمات کاربر، توکن‌های سرور و فایل‌های Vault را شامل نمی‌شود. نصب افزونه پس از اجرا خودش برای دریافت توکن اختصاصی در Snapshot Receiver ثبت‌نام می‌کند؛ هیچ Secret مشترکی در GitHub Actions یا ZIP لازم نیست.

## انتشار کاملاً از داخل GitHub

Workflow اصلی انتشار از طریق رابط GitHub در `.github/workflows/release-from-github.yml` قرار دارد. برای استفاده، هیچ دستور محلی یا دسترسی به VPS لازم نیست.

1. مخزن خصوصی را باز کن و به تب **Actions** برو.
2. از فهرست سمت چپ **Release Obsidian plugin from GitHub** را انتخاب کن.
3. روی **Run workflow** بزن و حتماً شاخه `main` را انتخاب کن.
4. نوع انتشار را انتخاب کن:
   - `beta`: شماره beta را یک واحد بالا می‌برد؛ مثلاً `6.4.2-beta.5` به `6.4.2-beta.6`.
   - `stable`: beta فعلی را به نسخه پایدار همان شماره تبدیل می‌کند؛ مثلاً `6.4.2-beta.6` به `6.4.2`.
   - `patch`: شماره Patch را بالا می‌برد؛ مثلاً `6.4.2` به `6.4.3`.
   - `minor`: شماره Minor را بالا می‌برد؛ مثلاً `6.4.2` به `6.5.0`.
   - `major`: شماره Major را بالا می‌برد؛ مثلاً `6.4.2` به `7.0.0`.
5. در اولین اجرا، گزینه `dry_run` به‌طور پیش‌فرض روشن است. این حالت تست‌ها را اجرا و ZIP را می‌سازد، اما هیچ Commit، Tag یا Release ایجاد نمی‌کند. پس از بررسی خروجی، دوباره همین Workflow را اجرا کن و `dry_run` را خاموش کن.
6. در اجرای واقعی، GitHub نسخه را در هر دو فایل `manifest.json` و `package.json` ثبت می‌کند، Commit می‌سازد، Tag متناظر را ایجاد می‌کند، ZIP و SHA-256 را تولید می‌کند و یک GitHub Release خصوصی منتشر می‌کند.

GitHub Actions با حساب خودکار `github-actions[bot]` تغییر نسخه و Tag را ثبت می‌کند. چون مخزن Private است، Release نیز خصوصی می‌ماند و فقط برای کسانی که به مخزن دسترسی دارند قابل مشاهده است.

Tagها تغییرناپذیرند. اگر Tag نسخه‌ای از قبل وجود داشته باشد، Workflow متوقف می‌شود و آن را بازنویسی نمی‌کند.

## ساخت Artifact و مسیر جایگزین

Workflow در `.github/workflows/obsidian-release.yml` پس از Push به `main` بسته تست‌شده را به‌عنوان Artifact با مهلت نگهداری ۳۰ روز می‌سازد. انتشار Release تنها بر عهده Workflow `release-from-github.yml` است؛ از انتشار دوگانه یک Tag جلوگیری شده است.

## انتشار از ترمینال (اختیاری)

روش توصیه‌شده همان رابط GitHub در بخش قبل است و به اجرای دستور محلی نیاز ندارد. روش ساخت دستی Tag فقط برای مواقع اضطراری یا زمانی است که عمداً بخواهی خارج از Workflow انتشار انجام بدهی. در استفاده روزمره، نسخه را از فرم Actions انتخاب کن تا فایل‌های نسخه، Commit، Tag و Release هماهنگ و قابل ردیابی بمانند.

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
