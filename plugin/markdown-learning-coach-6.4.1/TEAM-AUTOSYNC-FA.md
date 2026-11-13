# راهنمای Learning Coach — هویت مشترک Telemetry و Snapshot

## تجربه اعضای تیم

**فقط ZIP چهار فایل Obsidian را نصب کن.** افزونه بدون واردکردن نشانی یا رمز، همان `deviceId`، `uploadClientId` و `participantId` موجود Telemetry را حفظ می‌کند. Snapshot بعد از تأیید عضویت دستگاه توسط مدیر، از سرور یک توکن **مستقل** دریافت می‌کند. هیچ توکن مشترکی در GitHub Actions یا ZIP بسته نمی‌شود.

پس از راه‌اندازی، افزونه هر ۶۰ ثانیه تغییرات فایل‌های قابل مشاهده Vault و رکوردهای File Recovery قابل انتساب به همان Vault را بررسی می‌کند؛ آرشیو فشرده محلی خارج از Vault می‌سازد، با توکن Snapshot می‌فرستد، رسید SHA-256 می‌گیرد و در قطع اینترنت صف را نگه می‌دارد. فایل‌های ارسال‌نشده حذف نمی‌شوند. فایل‌های با رسید موفق فقط پس از ۳۰ روز و تأیید مجدد سرور قابل حذف‌اند.

از نوار وضعیت پایین Obsidian یا دستور `وضعیت مشترک Telemetry و Snapshot` وضعیت هر دو را ببین. افزونه وضعیت صف محلی و آخرین receipt را به Receiver گزارش می‌کند؛ **محتوای یادداشت یا نام فایل در این heartbeat وجود ندارد**.

## تایید یک‌باره تیم

اولین ثبت‌نام Telemetry طبق روال قبلی انجام می‌شود. در سمت سرور، مدیر تیم `client_id` همان نصب را از گزارش خصوصی می‌بیند و یک بار با CLI Snapshot تأیید می‌کند. تا وقتی تأیید انجام نشده، درخواست Snapshot پاسخ `403 team_client_not_approved` دارد و آرشیوهای محلی در صف می‌مانند؛ کاربر توکن یا آدرس وارد نمی‌کند.

امکان لغو جداگانه دسترسی Snapshot وجود دارد. اگر دسترسی نصب از Telemetry لغو شود، Receiver همان لحظه آپلود و رسید Snapshot را نیز متوقف می‌کند. سرورهای Telemetry و Snapshot همچنان توکن و ذخیره‌سازی **مستقل** دارند.

## مسیرهای خصوصی

- هویت Snapshot: `~/.learning-coach-team-snapshots/<hash>/.snapshot-linked-auth.json` (در Unix فایل ۰۶۰۰، دایرکتوری ۰۷۰۰). فایل قدیمی `.snapshot-client-auth.json` هنگام ارتقا حذف نمی‌شود.
- صف آرشیو و رسیدهای محلی در همان دایرکتوری مخصوص Vault می‌مانند و جزو ZIP نصب نیستند.
- انتقال به `https://telemetry.biotron.ir/v1/snapshots` با TLS و receipt تأییدشده انجام می‌شود.

## محدودیت‌های صریح

- این قابلیت **به تنظیمات داخلی Core File Recovery Obsidian دست نمی‌زند**؛ خطای `known_minute_day_setting_fields_not_exposed` ناشی از API خصوصی بود. دوره ۱ دقیقه و نگهداری محلی ۳۰ روز مربوط به آرشیو مستقل Learning Coach است، نه تنظیم فایل‌های Core Recovery.
- Snapshot Receiver فعلی در VPS هنوز نسخه جدید را دریافت نکرده و فقط سقف ۱۶MiB آپلود/۵۱۲MiB ذخیره دارد. بدون افزایش ظرفیت یا آپلود چندبخشی، Vault بزرگ ممکن است در صف بماند.
- تاریخچه File Recovery فقط تا جایی قابل آرشیو است که Obsidian روی دستگاه هنوز نگه داشته و بتوان آن را به Vault فعلی نسبت داد.
- تا قبل از استقرار Bridge و Receiver جدید، تأیید مدیر و آزمون کاملاً ساختگی E2E، **هیچ ادعایی درباره ارسال خودکار موفق از نصب واقعی وجود ندارد**.

## راهنمای مدیر سرور

[مستند جامع استقرار، مجوزدهی تیم، گزارش HTML خصوصی، آزمایش و rollback](https://github.com/helliprojects/pkm-telemetry-server/blob/feature/snapshot-stage3-readiness/docs/unified-identity-rollout-FA.md)

## انتشار نسخه

این نسخه در GitHub Actions از روی `main` با Build و تست ساخته می‌شود. برای نصب فقط `main.js`، `manifest.json`، `styles.css` و `telemetry-v4-worker.js` لازم است. هنگام ارتقا `data.json`، `logs`، `.transport-v4` و فایل‌های هویتی/صف Snapshot خارج از Vault را نگه دار؛ هیچ migration یا پاکسازی خودکار انجام نده.
