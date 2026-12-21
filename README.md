# Expert Systems Exam — Eng. Ahmed Rezk

موقع امتحان مراجعة لسكاشن مادة نظم خبيرة (S1–S9): 100 سؤال، تايمر لكل سؤال، تصحيح فوري، والنتايج بتتجمع في Google Sheet.

## الملفات
| الملف | فايدته |
| --- | --- |
| `index.html` / `style.css` / `app.js` | الموقع نفسه |
| `config.js` | **الإعدادات**: لينك الشيت، عدد الأسئلة، التايمرات، لينكاتك |
| `data.js` | بنك الأسئلة (متشفر عشان الإجابات متبانش) |
| `google-apps-script/Code.gs` | الكود اللي بيستقبل النتايج في الشيت |

## تشغيل الشيت (مرة واحدة)
1. افتح [Google Sheets](https://sheets.new) واعمل شيت جديد.
2. **Extensions → Apps Script**، امسح الموجود والزق محتوى `google-apps-script/Code.gs`، ودوس Save.
3. **Deploy → New deployment** ← النوع **Web app** ← Execute as: **Me** ← Who has access: **Anyone** ← Deploy.
4. اعمل Authorize، وانسخ لينك الـ Web app (بيخلص بـ `/exec`).
5. حطه في `config.js` في `SHEET_URL`.
6. (اختياري) عشان يجيلك إيميل ملخص كل يوم الساعة 10 بالليل: في Apps Script اختار الدالة `setupDailyEmail` ودوس Run مرة واحدة.

## الرفع على GitHub Pages
Settings → Pages → Source: **Deploy from a branch** → Branch: `main` / root → Save. اللينك هيبقى `https://<username>.github.io/<repo>/`.
