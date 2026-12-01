# بررسی آفلاین بازیابی Telemetry — فقط کپی آزمایشی

ابزار `tools/export-telemetry-offline.cjs` نسخه فعلی state را از SQLite می‌خواند، نه نسخه منجمد قبل از مهاجرت. DB با readOnly و query_only باز می‌شود. کل پوشه logRoot مصنوعی را بعد از بسته شدن کامل Obsidian در مسیر مستقل کپی کنید؛ فایل‌های SQLite همراه را حذف نکنید. اگر sidecar باقی است، ابزار متوقف می‌شود. برای این مرحله هیچ داده واقعی به کار نبرید.

```bash
node tools/export-telemetry-offline.cjs --offline-copy COPIED_LOG_ROOT SYNTHETIC_SESSION_ID SYNTHETIC_VAULT_APP_ID NEW_PRIVATE_OUTPUT.json
node --test tests/telemetry-offline-restore.test.cjs
```

خروجی جدید و خارج از مسیر ورودی است؛ overwrite ممنوع. نتیجه شامل state قدیمی‌سازگار، وضعیت ACK جدید، شواهد هش و پوشش بازه‌های sequence است. خروجی خصوصی است؛ شناسه و metadata دارد، به GitHub یا چت نفرستید. روی Windows مجوز خصوصی پوشه را جداگانه تنظیم کنید. خلاصه stdout فقط تعداد chunk و revision است. ابزار هیچ فایل منبعی را جایگزین نمی‌کند، هیچ اتصال شبکه ندارد و نصب نسخه قبلی انجام نمی‌دهد.

حالت‌های توقف: DB/marker/identity نامعتبر، intent باز، WAL خام، sidecar، فایل خام/در انتظار، checksum یا پوشش ناقص، compacted session و فایل chunk خارج از فهرست. تطبیق بازه‌های sequence جای اثبات کامل payload و بررسی بسته فشرده را نمی‌گیرد. جلسات compacted، بازگرداندن داده کامل و تطبیق رسید سرور نیاز به ابزار/آزمون جداگانه دارند. این PR فقط توسعه ابزار بررسی است، مجوز downgrade یا عرضه نیست. نسخه اصلی پلاگین و چهار فایل انتشار عمداً تغییر نمی‌کنند.

آزمون محلی Node 22 نشان داد که SQLite در حالت WAL حتی با readOnly ممکن است sidecar ایجاد کند. بنابراین ابزار تنها DB را در مسیر موقت خصوصی کپی و نسخه موقت را باز می‌کند؛ DB ورودی هرگز با SQLite باز نمی‌شود. آزمون رگرسیون نبود sidecar در ورودی اضافه شده است.

## بررسی جداگانه جلسات compacted
`--offline-compacted-copy` فقط روی کپی مصنوعی جلسه بسته و uploaded، با ACKهای کامل، manifest سازگار، آرشیو pack منطبق با فهرست دقیق chunkهای SQLite، و هش بسته نهایی و metadata کار می‌کند. اگر pack از canonical دوباره با مرز متفاوت ساخته شده، یا داده/رسید ناقص است، ابزار رد می‌کند. نتیجه فقط اعتبار بایت فشرده است؛ پوشش canonical، برابری کامل محتوا یا بازگرداندن داده اثبات نمی‌شود. هیچ downgrade انجام نمی‌شود. تست جدید با pack مصنوعی است.
