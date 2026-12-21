<p align="center">
  <img src="docs/banner.svg" alt="Expert Systems Exam" width="100%">
</p>

<p align="center">
  <a href="https://ahmeddrezk.github.io/expert-systems-exam/"><img src="https://img.shields.io/badge/▶_Start_the_exam-1877F2?style=for-the-badge" alt="Start the exam"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Google_Sheets-34A853?style=flat-square&logo=googlesheets&logoColor=white" alt="Google Sheets">
  <img src="https://img.shields.io/badge/GitHub_Pages-222222?style=flat-square&logo=githubpages&logoColor=white" alt="GitHub Pages">
</p>

<div dir="rtl" align="right">

### 👋 أهلًا بيك

ده امتحان مراجعة تفاعلي لسكاشن مادة **نظم خبيرة (Expert Systems)**، من السكشن 1 للسكشن 9.
بتسجل اسمك ورقم الطالب، وبتحل **100 سؤال** بتايمر لكل سؤال، وبتعرف الإجابة الصح وشرحها على طول، وفي الآخر بتاخد درجتك بالتفصيل لكل سكشن.

**🔗 لينك الامتحان:** https://ahmeddrezk.github.io/expert-systems-exam/

</div>

---

## ✨ Features

| | |
| --- | --- |
| 🧑‍🎓 **Student login** | Full name and 11‑digit student ID. Every attempt is recorded, and a returning student is told it's their 2nd, 3rd… attempt. |
| 🔀 **Different every time** | Question order and answer positions are shuffled on each attempt. |
| ⏱️ **Timer per question** | 30 s for True/False, 45 s for MCQ, 90 s for code and problems. |
| ✅ **Choose → Confirm → Feedback** | Instant grading with the correct answer and a short explanation in Arabic. |
| 📊 **Detailed result** | Final grade, a score bar for every section, your weakest section, and a review of every wrong answer. |
| 🌗 **Light & dark mode** | Remembers your choice. |
| 📱 **Phone & laptop** | Fully responsive. Keyboard shortcuts on laptop (`1–4` / `A–D`, `Enter`). |
| 🔄 **Safe on refresh** | A refresh or a dropped connection resumes from the same question. Results are queued and sent when you're back online. |
| 🛡️ **Fair play** | No going back, copying and text selection are disabled, and leaving the page is counted. |
| 📈 **Results in Google Sheets** | Every attempt lands in the instructor's sheet automatically. |

## 📚 What's covered

| Section | Topic | Qs |
| :---: | --- | :---: |
| S1 | Prolog basics: facts, rules, queries | 8 |
| S2 | Propositional logic and truth tables | 12 |
| S3 | Predicate logic (∀, ∃, negation) | 12 |
| S4 | Clausal form, CNF and Skolemization | 12 |
| S5 | Knowledge representation, backtracking and cut | 12 |
| S6 | Rule‑based systems and Prolog lists | 12 |
| S7 | Production systems, forward and backward chaining | 14 |
| S8 | Case‑Based Reasoning | 10 |
| S9 | Expert system shell and architecture | 8 |
| | **Total** | **100** |

## 📸 Screenshots

<p align="center">
  <img src="docs/question-light.png" width="250" alt="Question, light mode">
  &nbsp;
  <img src="docs/feedback-light.png" width="250" alt="Instant feedback">
  &nbsp;
  <img src="docs/result-light.png" width="250" alt="Result page">
</p>
<p align="center">
  <img src="docs/login-dark.png" width="780" alt="Login page, dark mode">
</p>

## 🧭 How to take the exam

1. Open the **[exam link](https://ahmeddrezk.github.io/expert-systems-exam/)**.
2. Enter your full name and your 11‑digit student ID.
3. Read the instructions, then press **ابدأ الامتحان** (Start).
4. For each question, choose an answer and press **تأكيد الإجابة** (Confirm) before the time runs out.
5. At the end you'll see your grade, and your result is sent to Eng. Ahmed automatically.

---

<details>
<summary><b>🛠️ For instructors: run your own copy</b></summary>

<br>

**Files**

| File | Purpose |
| --- | --- |
| `index.html`, `style.css`, `app.js` | The site |
| `config.js` | Settings: Sheet link, number of questions, timers, footer links |
| `data.js` | The question bank (encoded so answers aren't visible) |
| `google-apps-script/Code.gs` | Receives results and writes them to the Sheet |

**1. Results sheet**
1. Create a new [Google Sheet](https://sheets.new) → **Extensions → Apps Script**.
2. Paste the contents of `google-apps-script/Code.gs` and save.
3. **Deploy → New deployment → Web app**. Set *Execute as*: **Me** and *Who has access*: **Anyone**.
4. Copy the Web app URL (ends with `/exec`) into `SHEET_URL` in `config.js`.
5. Optional: run `setupDailyEmail` once to get a daily summary email.

After editing `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

**2. Publish**
Repo **Settings → Pages → Deploy from a branch → `main` / root → Save**.

</details>

---

<h2 align="center">👨‍🏫 Made with care by Eng. Ahmed Rezk</h2>

<p align="center">
  <a href="https://wa.me/201286686528"><img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp"></a>
  <a href="https://www.linkedin.com/in/ahmed-rezk-ramadan"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
  <a href="https://github.com/ahmeddrezk"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"></a>
</p>

<p align="center"><sub>If this helped you study, leave a ⭐ on the repo.</sub></p>
