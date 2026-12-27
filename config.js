/* ============================================================
   إعدادات الموقع — عدّل هنا بس
   ============================================================ */
window.ES_CONFIG = {
  // لينك الـ Web App بتاع Google Apps Script (هتحطه بعد ما تعمل Deploy)
  SHEET_URL: "https://script.google.com/macros/s/AKfycbyE88BKQBlKiTHQjbRzYHBYdv5Sioe4gzYUQQoP5maObh2tnZzBk6QENPkHC7GKoQ9F3A/exec",

  // عدد الأسئلة في كل محاولة (لكل امتحان). بيختار عشوائي بنفس نسب السكاشن / المحاضرات
  QUESTIONS_PER_ATTEMPT: 60,

  // عدد مرات الخروج من صفحة الامتحان اللي بعدها الامتحان بيتقفل (التحذير الأخير بيظهر قبلها بمرة)
  MAX_EXITS: 5,

  // وقت الامتحان كله بالدقايق (عداد واحد للامتحان كله)
  EXAM_MINUTES: 60,

  // اسمك وبياناتك اللي بتظهر تحت
  OWNER: "Eng. Ahmed Rezk",

  // لينكاتك: سيب أي لينك فاضي "" ومش هيظهر
  LINKS: {
    // فولدر ملفات المادة (زرار في الصفحة الأولى)
    drive: "https://drive.google.com/drive/folders/1bTkRRJEnCdMbRKbnAPcaoAMmpVIo2gKt?usp=sharing",
    facebook: "",
    linkedin: "https://www.linkedin.com/in/ahmed-rezk-ramadan",
    github: "https://github.com/ahmeddrezk",
    whatsapp: "201286686528",
    telegram: "",
    youtube: "",
    instagram: "",
    email: ""
  }
};
