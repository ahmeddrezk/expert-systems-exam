/* ============================================================
   إعدادات الموقع — عدّل هنا بس
   ============================================================ */
window.ES_CONFIG = {
  // لينك الـ Web App بتاع Google Apps Script (هتحطه بعد ما تعمل Deploy)
  SHEET_URL: "https://script.google.com/macros/s/AKfycbyE88BKQBlKiTHQjbRzYHBYdv5Sioe4gzYUQQoP5maObh2tnZzBk6QENPkHC7GKoQ9F3A/exec",

  // عدد الأسئلة في كل محاولة (100 = كل البنك). لو أقل، بيختار عشوائي بنفس نسب السكاشن
  QUESTIONS_PER_ATTEMPT: 100,

  // وقت كل نوع سؤال بالثواني
  TIMERS: { tf: 30, mcq: 45, code: 90 },

  // اسمك وبياناتك اللي بتظهر تحت
  OWNER: "Eng. Ahmed Rezk",

  // لينكاتك: سيب أي لينك فاضي "" ومش هيظهر
  LINKS: {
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
