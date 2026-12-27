(function () {
  "use strict";
  var CFG = window.ES_CONFIG || {};
  var TIMERS = CFG.TIMERS || { tf: 30, mcq: 45, code: 90 };
  var STATE_KEY = "es_state_v1";
  var PRACTICE_KEY = "es_practice_v1";
  var HISTORY_KEY = "es_history_v1";
  var QUEUE_KEY = "es_queue_v1";
  var SECTION_NAMES = {
    1: "Prolog Basics", 2: "Propositional Logic", 3: "Predicate Logic",
    4: "Clausal Form", 5: "Knowledge Representation", 6: "Rule-Based Systems",
    7: "Production Systems & Chaining", 8: "Case-Based Reasoning", 9: "ES Shell & Architecture",
    10: "Prolog Review"
  };
  var LECTURE_NAMES = {
    1: "Introduction to Expert Systems", 2: "Propositional & First-Order Logic", 3: "Predicate Logic & Inference",
    4: "Knowledge Representation", 5: "Production Rules & Inference", 6: "Forward & Backward Chaining",
    7: "Case-Based Reasoning", 8: "Expert System Shell"
  };
  var EXAMS = {
    sec: { label: "Sections", ar: "السكاشن", unit: "S", unitAr: "سكشن", unitsAr: "سكاشن", names: SECTION_NAMES },
    lec: { label: "Lectures", ar: "المحاضرات", unit: "L", unitAr: "محاضرة", unitsAr: "محاضرات", names: LECTURE_NAMES }
  };
  var TYPE_NAMES = { mcq: "MCQ", tf: "True / False", code: "Code / Problem" };
  var LETTERS = ["A", "B", "C", "D", "E"];

  // ---------- helpers ----------
  function $(id) { return document.getElementById(id); }
  function decodeBank(s) {
    var key = "ES-AhmedRezk-2026", bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function toLatinDigits(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); });
  }
  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var toastTimer;
  function toast(msg, warn) {
    var cls = warn ? (warn === "bad" ? " bad" : " warn") : "";
    var t = $("toast"); t.textContent = msg; t.className = "toast show" + cls;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.className = "toast" + cls; }, 3200);
  }
  function show(screen) {
    document.querySelectorAll(".screen").forEach(function (s) { s.classList.remove("active"); });
    $("screen-" + screen).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  var BANKS = { sec: decodeBank(window.ES_DATA), lec: decodeBank(window.ES_DATA_LEC || window.ES_DATA) };
  var MODE = "sec", BANK = BANKS.sec, EX = EXAMS.sec;
  function setMode(m) { MODE = EXAMS[m] ? m : "sec"; BANK = BANKS[MODE]; EX = EXAMS[MODE]; }
  function unitLabel(n) { return EX.unit + n + " · " + EX.names[n]; }
  function isRight(q, c) { return c !== null && c !== undefined && (Array.isArray(q.answer) ? q.answer.indexOf(c) > -1 : c === q.answer); }
  function rightText(q) { return (Array.isArray(q.answer) ? q.answer : [q.answer]).map(function (i) { return q.options[i]; }).join("  /  "); }
  var state = null;   // current attempt (exam or practice)
  function SK() { return state && state.practice ? PRACTICE_KEY : STATE_KEY; }
  var tick = null;

  // ---------- theme ----------
  $("themeBtn").addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", cur);
    localStorage.setItem("es_theme", cur);
  });

  // ---------- footer ----------
  var ICONS = {
    facebook: '<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/>',
    linkedin: '<path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
    github: '<path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/>',
    whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6 0l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.1.1.7-.2 1.5z"/>',
    telegram: '<path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5l18.4-7.1c.9-.3 1.6.2 1.5 1.2z"/>',
    youtube: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.8 3.1z"/>',
    instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2.2c-2.7 0-3 0-4 .1-3.6.2-5.6 2.2-5.8 5.8-.1 1-.1 1.3-.1 4s0 3 .1 4c.2 3.6 2.2 5.6 5.8 5.8 1 .1 1.3.1 4 .1s3 0 4-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1 .1-1.3.1-4s0-3-.1-4c-.2-3.6-2.2-5.6-5.8-5.8-1-.1-1.3-.1-4-.1zm0 1.8c2.6 0 2.9 0 4 .1 2.6.1 3.8 1.4 3.9 3.9.1 1 .1 1.3.1 4s0 2.9-.1 4c-.1 2.5-1.3 3.8-3.9 3.9-1 .1-1.4.1-4 .1s-2.9 0-4-.1c-2.6-.1-3.8-1.4-3.9-3.9-.1-1-.1-1.4-.1-4s0-2.9.1-4C4.2 5.4 5.4 4.2 8 4.1c1-.1 1.4-.1 4-.1z"/>',
    email: '<path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5zm2 .9v.3l8 5.3 8-5.3v-.3zm16 2.7-7.4 4.9a1 1 0 0 1-1.2 0L4 9.1V18h16z"/>'
  };
  (function buildFooter() {
    
    var links = CFG.LINKS || {}, box = $("socials");
    Object.keys(ICONS).forEach(function (k) {
      var url = links[k];
      if (!url) return;
      if (k === "email" && url.indexOf("mailto:") !== 0) url = "mailto:" + url;
      if (k === "whatsapp" && /^\+?\d+$/.test(url)) url = "https://wa.me/" + url.replace("+", "");
      var a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.title = k; a.setAttribute("aria-label", k);
      a.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[k] + "</svg>";
      box.appendChild(a);
    });
  })();

  // ---------- anti-copy ----------
  ["copy", "cut", "contextmenu", "selectstart", "dragstart"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (e.target && e.target.tagName === "INPUT") return;
      e.preventDefault();
      if (ev === "copy" || ev === "cut") toast("النسخ مقفول في الامتحان", true);
    });
  });
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ["c", "x", "a", "p", "s", "u"].indexOf(k) > -1 && !(e.target.tagName === "INPUT" && k !== "p" && k !== "s" && k !== "u")) {
      e.preventDefault();
    }
    if (k === "f12" || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].indexOf(k) > -1)) e.preventDefault();
  });

  // ---------- question selection ----------
  // questions this student already saw in this exam (so the next attempt brings new ones)
  var SEEN_KEY = "es_seen_v1";
  function seenKey(id) { return MODE + ":" + id; }
  function getSeen(id) { if (!id) return []; var all = load(SEEN_KEY, {}); return all[seenKey(id)] || []; }
  function addSeen(id, ids) {
    var all = load(SEEN_KEY, {}), cur = all[seenKey(id)] || [];
    cur = cur.concat(ids.filter(function (x) { return cur.indexOf(x) < 0; }));
    if (cur.length >= BANK.length) cur = ids.slice(); // whole bank seen: start a new round
    all[seenKey(id)] = cur; save(SEEN_KEY, all);
  }
  function pickQuestions(studentId) {
    var seen = getSeen(studentId);
    function fresh(list) { // unseen first, then seen, each shuffled
      return shuffle(list.filter(function (q) { return seen.indexOf(q.id) < 0; }))
        .concat(shuffle(list.filter(function (q) { return seen.indexOf(q.id) > -1; })));
    }
    var n = Math.min(CFG.QUESTIONS_PER_ATTEMPT || BANK.length, BANK.length), chosen;
    if (n >= BANK.length) chosen = BANK.slice();
    else {
      // stratified: keep each section's share
      var bySec = {};
      BANK.forEach(function (q) { (bySec[q.s] = bySec[q.s] || []).push(q); });
      chosen = [];
      var secs = Object.keys(bySec), rem = [];
      secs.forEach(function (s) {
        var exact = bySec[s].length * n / BANK.length, take = Math.floor(exact);
        chosen = chosen.concat(fresh(bySec[s]).slice(0, take));
        rem.push({ s: s, frac: exact - take, used: take });
      });
      rem.sort(function (a, b) { return b.frac - a.frac; });
      for (var i = 0; chosen.length < n; i++) {
        var r = rem[i % rem.length], pool = bySec[r.s].filter(function (q) { return chosen.indexOf(q) < 0; });
        if (pool.length) chosen.push(fresh(pool)[0]);
      }
    }
    // swap repeats for unseen questions from any part of the bank
    var spare = shuffle(BANK.filter(function (q) { return seen.indexOf(q.id) < 0 && chosen.indexOf(q) < 0; }));
    chosen = chosen.map(function (q) { return seen.indexOf(q.id) > -1 && spare.length ? spare.pop() : q; });
    return shuffle(chosen).map(function (q) { return { id: q.id, order: makeOrder(q) }; });
  }
  function makeOrder(q) {
    {
      var idx = q.options.map(function (_, i) { return i; });
      if (q.type !== "tf") {
        // keep "All of the above" / "none of the answers" as last option
        var fixed = idx.filter(function (i) { return /of the above|none? of the answ/i.test(q.options[i]); });
        var free = shuffle(idx.filter(function (i) { return fixed.indexOf(i) < 0; }));
        idx = free.concat(fixed);
      }
      return idx;
    }
  }
  function bankQ(id) { for (var i = 0; i < BANK.length; i++) if (BANK[i].id === id) return BANK[i]; }
  function estMinutes(list) {
    var s = 0; list.forEach(function (it) { s += TIMERS[bankQ(it.id).type] || 45; });
    return Math.round(s / 60);
  }

  // ---------- results sheet (Google Apps Script) ----------
  function remoteAttemptCount(id) {
    if (!CFG.SHEET_URL) return Promise.resolve(null);
    var ctrl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { ctrl && ctrl.abort(); }, 6000);
    return fetch(CFG.SHEET_URL + "?action=count&exam=" + EX.label + "&id=" + encodeURIComponent(id), { signal: ctrl && ctrl.signal })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(to); return typeof j.count === "number" ? j.count : null; })
      .catch(function () { clearTimeout(to); return null; });
  }
  function sendResult(payload) {
    if (!CFG.SHEET_URL) return Promise.resolve("nourl");
    return fetch(CFG.SHEET_URL, {
      method: "POST", mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }).then(function () { return "ok"; });
  }
  function flushQueue() {
    var q = load(QUEUE_KEY, []);
    if (!q.length || !CFG.SHEET_URL) return;
    var item = q[0];
    sendResult(item).then(function () {
      var rest = load(QUEUE_KEY, []).filter(function (x) { return x.uid !== item.uid; });
      save(QUEUE_KEY, rest); if (rest.length) flushQueue();
    }).catch(function () {});
  }
  window.addEventListener("online", flushQueue);
  flushQueue();

  // ---------- login ----------
  var pending = null; // {name,id,attempt}
  function localAttempts(id) { return load(HISTORY_KEY, []).filter(function (h) { return h.id === id && (h.mode || "sec") === MODE; }).length; }

  $("inId").addEventListener("input", function () {
    var v = toLatinDigits(this.value).replace(/\D/g, "").slice(0, 11);
    if (this.value !== v) this.value = v;
  });

  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("inName").value.trim().replace(/\s+/g, " ");
    var id = toLatinDigits($("inId").value).replace(/\D/g, "");
    var ok = true;
    $("errName").textContent = ""; $("errId").textContent = "";
    $("inName").classList.remove("invalid"); $("inId").classList.remove("invalid");
    if (name.split(" ").length < 3 || name.length < 8) {
      $("errName").textContent = "اكتب اسمك الثلاثي على الأقل"; $("inName").classList.add("invalid"); ok = false;
    }
    if (!/^\d{11}$/.test(id)) {
      $("errId").textContent = "رقم الطالب لازم يكون 11 رقم بالظبط (دلوقتي " + id.length + ")"; $("inId").classList.add("invalid"); ok = false;
    }
    if (!ok) { $("loginForm").classList.add("shake"); setTimeout(function () { $("loginForm").classList.remove("shake"); }, 400); return; }

    var btn = $("loginBtn"); btn.disabled = true; btn.querySelector("span").textContent = "لحظة...";
    remoteAttemptCount(id).then(function (remote) {
      btn.disabled = false; btn.querySelector("span").textContent = "متابعة";
      var prev = Math.max(remote == null ? 0 : remote, localAttempts(id));
      pending = { name: name, id: id, attempt: prev + 1 };
      localStorage.setItem("es_last_name", name); localStorage.setItem("es_last_id", id);
      $("helloName").textContent = name.split(" ")[0];
      var pill = $("attemptPill");
      var ord = ["الأولى", "التانية", "التالتة", "الرابعة", "الخامسة", "السادسة", "السابعة", "التامنة", "التاسعة", "العاشرة"];
      pill.textContent = "دي محاولتك " + (ord[prev] || ("رقم " + (prev + 1)));
      pill.classList.toggle("repeat", prev > 0);
      if (prev > 0) toast("الرقم دا دخل قبل كدا. دي محاولتك رقم " + (prev + 1), true);
      show("rules");
    });
  });
  $("backBtn").addEventListener("click", function () { show("login"); });
  $("homeBtn").addEventListener("click", function () { show("home"); });

  // ---------- home: choose exam ----------
  function refreshLogin() {
    var preview = pickQuestions(), units = {};
    BANK.forEach(function (q) { units[q.s] = 1; });
    $("statQ").textContent = preview.length;
    $("statU").textContent = Object.keys(units).length;
    $("statUL").textContent = EX.unitsAr;
    $("statT").textContent = CFG.EXAM_MINUTES || 60;
    $("examTitle").textContent = EX.ar;
    $("examBadge").textContent = EX.label + " Exam";
    $("bankNote").textContent = "من بنك فيه " + BANK.length + " سؤال";
  }
  document.querySelectorAll("[data-exam]").forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.dataset.exam); refreshLogin(); show("login"); });
  });
  (function () {
    var per = CFG.QUESTIONS_PER_ATTEMPT || 60;
    $("cntAll").textContent = BANKS.sec.length + BANKS.lec.length; $("perAll").textContent = per;
    $("perSec").textContent = Math.min(per, BANKS.sec.length); $("perLec").textContent = Math.min(per, BANKS.lec.length);

    var d = $("driveBtn");
    if (CFG.LINKS && CFG.LINKS.drive) d.href = CFG.LINKS.drive; else d.classList.add("hidden");
  })();

  // prefill
  $("inName").value = localStorage.getItem("es_last_name") || "";
  $("inId").value = localStorage.getItem("es_last_id") || "";
  refreshLogin();

  // resume
  (function checkResume() {
    var s = load(STATE_KEY, null);
    if (s && !s.finished && s.list && s.cur < s.list.length) {
      $("resumeInfo").textContent = "امتحان " + EXAMS[s.mode || "sec"].ar + " · " + s.name + " · سؤال " + (s.cur + 1) + " من " + s.list.length;
      $("resumeBox").classList.remove("hidden");
    }
  })();
  $("resumeBtn").addEventListener("click", function () {
    state = load(STATE_KEY, null); $("resumeBox").classList.add("hidden"); setMode(state.mode || "sec");
    setupWatermark(); show("quiz"); renderQuestion(true);
  });
  $("discardBtn").addEventListener("click", function () {
    var s = load(STATE_KEY, null);
    if (s && !s.finished) { setMode(s.mode || "sec"); s.cur = s.list.length; finishAttempt(s, true); }
    localStorage.removeItem(STATE_KEY); $("resumeBox").classList.add("hidden");
  });

  // ---------- quiz ----------
  $("startBtn").addEventListener("click", function () {
    var list = pickQuestions(pending.id);
    addSeen(pending.id, list.map(function (it) { return it.id; }));
    state = {
      uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: pending.name, id: pending.id, attempt: pending.attempt, mode: MODE,
      list: list, cur: 0, answers: {}, score: 0, started: Date.now(), tabSwitches: 0,
      qStart: null, phase: "answer", finished: false
    };
    save(SK(), state);
    setupWatermark(); show("quiz"); renderQuestion(false);
  });

  function setupWatermark() {
    var w = $("watermark"), txt = state.practice ? "Expert Systems · تدريب" : state.name + " · " + state.id, html = "";
    for (var i = 0; i < 40; i++) html += "<span>" + txt.replace(/</g, "") + "</span>";
    w.innerHTML = html;
  }

  var selected = null;
  function renderQuestion(resuming) {
    clearInterval(tick);
    var item = state.list[state.cur], q = bankQ(item.id), total = state.list.length;
    if (state.practice) {
      $("qNum").textContent = state.score; $("qTotal").textContent = state.total; $("qLabel").textContent = "اتحل";
      $("progressBar").style.width = (state.score / state.total * 100) + "%";
    } else {
      $("qNum").textContent = state.cur + 1; $("qTotal").textContent = total; $("qLabel").textContent = "سؤال";
      $("progressBar").style.width = (state.cur / total * 100) + "%";
    }
    $("liveScore").textContent = state.score;
    $("exitPractice").classList.toggle("hidden", !state.practice);
    $("qhScore").classList.toggle("hidden", !!state.practice);
    $("qSection").textContent = unitLabel(q.s);
    $("qType").textContent = TYPE_NAMES[q.type];
    $("qText").textContent = q.q;
    if (q.code) { $("qCode").textContent = q.code; $("qCode").classList.remove("hidden"); }
    else $("qCode").classList.add("hidden");
    var box = $("options"); box.innerHTML = "";
    item.order.forEach(function (orig, pos) {
      var b = document.createElement("button");
      b.className = "opt"; b.type = "button"; b.dataset.orig = orig;
      b.innerHTML = '<span class="l">' + LETTERS[pos] + '</span><span class="t"></span>';
      b.querySelector(".t").textContent = q.options[orig];
      b.addEventListener("click", function () { choose(orig); });
      box.appendChild(b);
    });
    $("feedback").classList.add("hidden");
    $("confirmBtn").classList.remove("hidden"); $("nextBtn").classList.add("hidden");
    selected = null; $("confirmBtn").disabled = true;

    if (!resuming || !state.qStart || state.phase !== "answer") { state.qStart = Date.now(); state.phase = "answer"; }
    if (state.phase === "answer" && state.answers[item.id]) state.phase = "review";
    save(SK(), state);
    if (state.practice) { $("timerText").textContent = "∞"; $("timer").className = "timer free"; $("timerRing").style.strokeDashoffset = 0; }
    else startExamClock();
    if (state.phase === "review") { showFeedback(); return; }
  }

  // one clock for the whole exam (EXAM_MINUTES)
  function examMs() { return (CFG.EXAM_MINUTES || 60) * 60000; }
  function startExamClock() {
    clearInterval(tick);
    if (!state.deadline) { state.deadline = state.started + examMs(); save(SK(), state); }
    var ring = $("timerRing"), C = 119.4, total = examMs();
    function upd() {
      var left = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
      $("timerText").textContent = Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2);
      ring.style.strokeDashoffset = C * (1 - left * 1000 / total);
      $("timer").className = "timer clock" + (left <= 60 ? " danger" : left <= 300 ? " warn" : "");
      if (left <= 0) { clearInterval(tick); finishAttempt(state, false, false, true); }
    }
    upd(); tick = setInterval(upd, 500);
  }

  function choose(orig) {
    if (state.phase !== "answer") return;
    selected = orig;
    document.querySelectorAll(".opt").forEach(function (b) { b.classList.toggle("sel", +b.dataset.orig === orig); });
    $("confirmBtn").disabled = false;
  }
  $("confirmBtn").addEventListener("click", function () { if (selected !== null) submitAnswer(selected); });

  function submitAnswer(choice) {
    if (state.phase !== "answer") return;
    clearInterval(tick);
    var item = state.list[state.cur], q = bankQ(item.id);
    var correct = isRight(q, choice);
    state.answers[item.id] = { c: choice, ok: correct, t: Math.round((Date.now() - state.qStart) / 1000) };
    if (correct) state.score++;
    if (state.practice) {
      state.tries = (state.tries || 0) + 1;
      if (correct && state.missed.indexOf(item.id) < 0) state.firstTry++;
      if (!correct && state.missed.indexOf(item.id) < 0) state.missed.push(item.id);
    }
    state.phase = "review";
    save(SK(), state);
    $("liveScore").textContent = state.score;
    if (navigator.vibrate) navigator.vibrate(correct ? 30 : [40, 60, 40]);
    showFeedback();
  }

  function showFeedback() {
    var item = state.list[state.cur], q = bankQ(item.id), a = state.answers[item.id];
    document.querySelectorAll(".opt").forEach(function (b) {
      var o = +b.dataset.orig; b.disabled = true; b.classList.remove("sel");
      if (isRight(q, o)) b.classList.add("right");
      else if (a && o === a.c) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    var fb = $("feedback");
    fb.className = "feedback " + (a && a.ok ? "ok" : "bad");
    $("fbTitle").textContent = a && a.ok ? "إجابة صح 🎉" : (a && a.c === null ? "الوقت خلص ⏰" : "إجابة غلط");
    $("fbExp").textContent = q.exp;
    $("confirmBtn").classList.add("hidden");
    var nb = $("nextBtn"); nb.classList.remove("hidden");
    nb.textContent = state.cur + 1 >= state.list.length ? "عرض النتيجة" : "السؤال التالي";
    if (a && !a.ok) $("qCard").classList.add("shake");
    setTimeout(function () { $("qCard").classList.remove("shake"); }, 400);
    if (state.practice) { $("timerText").textContent = "✓"; $("timer").className = "timer free"; }
    setTimeout(function () { fb.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 50);
  }

  $("nextBtn").addEventListener("click", function () {
    if (state.practice) {
      var it = state.list[state.cur], pa = state.answers[it.id];
      if (pa && !pa.ok) { delete state.answers[it.id]; state.list.push({ id: it.id, order: makeOrder(bankQ(it.id)) }); }
      if (state.cur + 1 >= state.list.length) { practiceDone(); return; }
    }
    state.cur++;
    state.phase = "answer"; state.qStart = null;
    if (state.cur >= state.list.length) { finishAttempt(state, false); return; }
    save(SK(), state);
    renderQuestion(false);
  });

  // keyboard shortcuts
  document.addEventListener("keydown", function (e) {
    if (!$("screen-quiz").classList.contains("active") || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key.toUpperCase(), pos = "12345".indexOf(k);
    if (pos < 0) pos = LETTERS.indexOf(k);
    var opts = document.querySelectorAll(".opt");
    if (pos > -1 && opts[pos] && state.phase === "answer") { choose(+opts[pos].dataset.orig); e.preventDefault(); }
    if (k === "ENTER") {
      e.preventDefault();
      if (state.phase === "answer" && selected !== null) submitAnswer(selected);
      else if (state.phase === "review") $("nextBtn").click();
    }
  });

  // tab switching
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state && !state.practice && !state.finished && $("screen-quiz").classList.contains("active")) {
      state.tabSwitches++; save(SK(), state);
      var n = state.tabSwitches, max = CFG.MAX_EXITS || 5;
      if (n >= max) { finishAttempt(state, false, true); return; }
      if (n === max - 1) modal("⚠️ تحذير أخير", "خرجت من صفحة الامتحان " + n + " مرات. لو خرجت مرة كمان الامتحان هيتقفل وهتتسجل درجتك على اللي حليته بس.", true);
      else setTimeout(function () { toast("⚠️ خرجت من صفحة الامتحان (" + n + " من " + max + ") ودا بيتسجل", "bad"); }, 300);
    }
  });

  // ---------- result ----------
  function finishAttempt(s, abandoned, closed, timeUp) {
    clearInterval(tick);
    s.finished = true; s.ended = Date.now();
    var total = s.list.length, answered = Object.keys(s.answers).length;
    var per = {};
    s.list.forEach(function (it) {
      var q = bankQ(it.id), a = s.answers[it.id];
      per[q.s] = per[q.s] || { r: 0, t: 0 }; per[q.s].t++; if (a && a.ok) per[q.s].r++;
    });
    var wrongIds = s.list.filter(function (it) { var a = s.answers[it.id]; return !(a && a.ok); }).map(function (it) { return it.id; });
    var timeouts = s.list.filter(function (it) { var a = s.answers[it.id]; return a && a.c === null; }).length;
    var durSec = Math.round((s.ended - s.started) / 1000);
    var payload = {
      uid: s.uid, exam: EXAMS[s.mode || "sec"].label, name: s.name, id: s.id, attempt: s.attempt, score: s.score, total: total,
      percent: Math.round(s.score / total * 1000) / 10, durationSec: durSec, duration: fmtTime(durSec),
      answered: answered, timeouts: timeouts, tabSwitches: s.tabSwitches, status: closed ? "اتقفل: خرج " + s.tabSwitches + " مرات" : timeUp ? "الوقت خلص" : abandoned ? "لم يكمل" : "مكتمل",
      perSection: Object.keys(per).map(function (k) { return EX.unit + k + ": " + per[k].r + "/" + per[k].t; }).join(" | "),
      wrong: wrongIds.join(","), device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "Mobile" : "Desktop",
      startedAt: new Date(s.started).toISOString(), finishedAt: new Date(s.ended).toISOString()
    };
    var hist = load(HISTORY_KEY, []); hist.push({ id: s.id, mode: s.mode || "sec", score: s.score, total: total, at: s.ended }); save(HISTORY_KEY, hist);
    var q = load(QUEUE_KEY, []); q.push(payload); save(QUEUE_KEY, q);
    localStorage.removeItem(STATE_KEY);
    if (abandoned) { flushQueue(); return; }
    renderResult(s, payload, per, wrongIds);
    $("closedNote").classList.toggle("hidden", !closed);
    if (timeUp) modal("الوقت خلص ⏰", "وقت الامتحان (ساعة) خلص. درجتك اتحسبت على الأسئلة اللي حليتها، والباقي اتحسب غلط.", true);
    if (closed) modal("الامتحان اتقفل", "خرجت من صفحة الامتحان " + s.tabSwitches + " مرات، فالامتحان اتقفل. درجتك اتحسبت على الأسئلة اللي حليتها، والباقي اتحسب غلط.", true);
    var st = $("sendStatus");
    if (!CFG.SHEET_URL) { st.textContent = ""; st.className = "send-status"; return; }
    st.textContent = "جاري تسجيل نتيجتك..."; st.className = "send-status";
    sendResult(payload).then(function () {
      save(QUEUE_KEY, load(QUEUE_KEY, []).filter(function (x) { return x.uid !== payload.uid; }));
      st.textContent = "✓ نتيجتك اتسجلت عند المهندس أحمد"; st.className = "send-status ok";
    }).catch(function () {
      st.textContent = "النت فاصل — نتيجتك محفوظة وهتتبعت أول ما النت يرجع"; st.className = "send-status bad";
    });
  }

  function renderResult(s, p, per, wrongIds) {
    show("result");
    var pct = p.percent;
    $("resName").textContent = s.name + " · " + s.id;
    $("resScore").textContent = s.score + " / " + p.total;
    $("resAttempt").textContent = s.attempt;
    $("resTime").textContent = p.duration;
    $("resRight").textContent = s.score;
    $("resWrong").textContent = p.total - s.score;
    var grade = pct >= 85 ? "ممتاز 🏆" : pct >= 75 ? "جيد جداً 🌟" : pct >= 65 ? "جيد 👍" : pct >= 50 ? "مقبول 🙂" : "محتاج مراجعة 📚";
    $("resGrade").textContent = grade;
    var C = 326.7, ring = $("resRing");
    ring.style.stroke = pct >= 75 ? "var(--ok)" : pct >= 50 ? "var(--primary-text)" : "var(--bad)";
    var n = 0, step = Math.max(1, Math.round(pct / 40));
    var anim = setInterval(function () { n = Math.min(pct, n + step); $("resPct").textContent = Math.round(n) + "%"; if (n >= pct) clearInterval(anim); }, 30);
    setTimeout(function () { ring.style.strokeDashoffset = C * (1 - pct / 100); }, 80);

    var bars = $("secBars"); bars.innerHTML = "";
    var weakest = null;
    Object.keys(per).sort(function (a, b) { return a - b; }).forEach(function (k) {
      var v = per[k], pc = Math.round(v.r / v.t * 100);
      if (!weakest || pc < weakest.pc) weakest = { k: k, pc: pc };
      var d = document.createElement("div"); d.className = "sb";
      d.innerHTML = '<span class="n"></span><span class="v"></span><div class="bar"><i></i></div>';
      d.querySelector(".n").textContent = unitLabel(k);
      d.querySelector(".v").textContent = v.r + "/" + v.t;
      var bar = d.querySelector("i");
      bar.style.background = pc >= 75 ? "var(--ok)" : pc >= 50 ? "var(--primary-text)" : "var(--bad)";
      bars.appendChild(d);
      setTimeout(function () { bar.style.width = pc + "%"; }, 120);
    });
    $("resTip").textContent = weakest && weakest.pc < 100
      ? "💡 ركّز في المذاكرة على " + unitLabel(weakest.k) + " — دي أقل درجة عندك."
      : "💯 ما شاء الله! قفلت كل ال" + EX.unitsAr + ".";
    $("resExam").textContent = "امتحان " + EX.ar;
    $("perTitle").textContent = "درجتك في كل " + EX.unitAr;

    // review list
    var rl = $("reviewList"); rl.innerHTML = ""; rl.classList.add("hidden");
    $("reviewBtn").textContent = wrongIds.length ? "راجع أخطائك (" + wrongIds.length + ")" : "مفيش أخطاء 🎉";
    $("reviewBtn").disabled = !wrongIds.length;
    wrongIds.forEach(function (id, i) {
      var q = bankQ(id), a = s.answers[id], d = document.createElement("div"); d.className = "rv";
      d.innerHTML = '<span class="chip soft"></span><div class="rq"></div>' + (q.code ? "<pre></pre>" : "") +
        '<div class="ans bad"></div><div class="ans ok"></div><div class="exp"></div>';
      d.querySelector(".chip").textContent = EX.unit + q.s + " · " + TYPE_NAMES[q.type];
      d.querySelector(".rq").textContent = (i + 1) + ". " + q.q;
      if (q.code) d.querySelector("pre").textContent = q.code;
      d.querySelector(".ans.bad").textContent = "✗ Your answer: " + (a && a.c !== null && a.c !== undefined ? q.options[a.c] : "— (no answer)");
      d.querySelector(".ans.ok").textContent = "✓ Correct: " + rightText(q);
      d.querySelector(".exp").textContent = q.exp;
      rl.appendChild(d);
    });
    if (pct >= 75) confetti();
  }
  $("reviewBtn").addEventListener("click", function () { $("reviewList").classList.toggle("hidden"); });
  $("againBtn").addEventListener("click", function () {
    $("inName").value = localStorage.getItem("es_last_name") || "";
    $("inId").value = localStorage.getItem("es_last_id") || "";
    show("home");
  });

  // ---------- practice (no timer, no sheet) ----------
  var pMode = "lec";
  function unitsOf(m) {
    var c = {}; BANKS[m].forEach(function (q) { c[q.s] = (c[q.s] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return a - b; }).map(function (k) { return { s: +k, n: c[k] }; });
  }
  function renderPractice() {
    document.querySelectorAll("[data-pmode]").forEach(function (b) { b.classList.toggle("on", b.dataset.pmode === pMode); });
    var box = $("pUnits"); box.innerHTML = "";
    var ex = EXAMS[pMode], all = document.createElement("button");
    all.type = "button"; all.className = "unit all";
    all.innerHTML = "<b>كل " + ex.ar + "</b><span>" + BANKS[pMode].length + " سؤال</span>";
    all.addEventListener("click", function () { startPractice(pMode, 0); });
    box.appendChild(all);
    unitsOf(pMode).forEach(function (u) {
      var b = document.createElement("button"); b.type = "button"; b.className = "unit";
      b.innerHTML = '<b dir="ltr"></b><span></span>';
      b.querySelector("b").textContent = ex.unit + u.s + " · " + ex.names[u.s];
      b.querySelector("span").textContent = u.n + " سؤال";
      b.addEventListener("click", function () { startPractice(pMode, u.s); });
      box.appendChild(b);
    });
    var sv = load(PRACTICE_KEY, null);
    if (sv && sv.list) {
      var pex = EXAMS[sv.mode];
      $("pResumeInfo").textContent = (sv.unit ? pex.unit + sv.unit + " · " + pex.names[sv.unit] : "كل " + pex.ar) + " — اتحل " + sv.score + " من " + sv.total;
      $("pResume").classList.remove("hidden");
    } else $("pResume").classList.add("hidden");
  }
  function startPractice(m, unit) {
    setMode(m);
    var qs = shuffle(BANK.filter(function (q) { return !unit || q.s === unit; }).slice());
    state = {
      practice: true, mode: m, unit: unit, total: qs.length, name: "تدريب", id: "",
      list: qs.map(function (q) { return { id: q.id, order: makeOrder(q) }; }),
      cur: 0, answers: {}, score: 0, firstTry: 0, missed: [], tries: 0, phase: "answer", qStart: null, started: Date.now()
    };
    save(PRACTICE_KEY, state);
    setupWatermark(); show("quiz"); renderQuestion(false);
  }
  function practiceDone() {
    clearInterval(tick);
    var s = state; localStorage.removeItem(PRACTICE_KEY);
    var ex = EXAMS[s.mode];
    $("pdTitle").textContent = "خلّصت التدريب 🎉";
    $("pdUnit").textContent = s.unit ? ex.unit + s.unit + " · " + ex.names[s.unit] : "كل " + ex.ar;
    $("pdUnit").dir = s.unit ? "ltr" : "rtl";
    $("pdTotal").textContent = s.total;
    $("pdFirst").textContent = s.firstTry;
    $("pdRetry").textContent = s.missed.length;
    $("pdTip").textContent = s.missed.length
      ? "الأسئلة اللي غلطت فيها رجعتلك لحد ما حليتها صح. لو عايز تتأكد إنك فاكرها، ابدأ تدريب جديد على نفس الجزء."
      : "ما شاء الله! حليت كل الأسئلة صح من أول مرة.";
    state = null;
    show("pdone");
  }
  $("practiceBtn").addEventListener("click", function () { renderPractice(); show("practice"); });
  document.querySelectorAll("[data-pmode]").forEach(function (b) {
    b.addEventListener("click", function () { pMode = b.dataset.pmode; renderPractice(); });
  });
  $("pBack").addEventListener("click", function () { show("home"); });
  $("pResumeBtn").addEventListener("click", function () {
    state = load(PRACTICE_KEY, null); setMode(state.mode);
    setupWatermark(); show("quiz"); renderQuestion(true);
  });
  $("pDiscardBtn").addEventListener("click", function () { localStorage.removeItem(PRACTICE_KEY); renderPractice(); });
  $("exitPractice").addEventListener("click", function () {
    clearInterval(tick); save(PRACTICE_KEY, state); state = null; renderPractice(); show("practice");
    toast("تقدمك اتحفظ. تقدر تكمّل في أي وقت.");
  });
  $("pdAgain").addEventListener("click", function () { renderPractice(); show("practice"); });
  $("pdHome").addEventListener("click", function () { show("home"); });

  // ---------- modal ----------
  function modal(title, text, danger) {
    $("mTitle").textContent = title; $("mText").textContent = text;
    $("modal").classList.toggle("danger", !!danger);
    $("modal").classList.remove("hidden"); setTimeout(function () { $("mOk").focus(); }, 50);
  }
  $("mOk").addEventListener("click", function () { $("modal").classList.add("hidden"); });

  // confetti
  function confetti() {
    var cv = $("confetti"), ctx = cv.getContext("2d"), W = cv.width = cv.offsetWidth, H = cv.height = cv.offsetHeight;
    var cols = ["#1877F2", "#4599FF", "#0A66C2", "#22C55E", "#FBBF24", "#F472B6"], ps = [];
    for (var i = 0; i < 140; i++) ps.push({ x: Math.random() * W, y: -20 - Math.random() * H * .5, r: 4 + Math.random() * 5, c: cols[i % cols.length], vy: 2 + Math.random() * 3, vx: -1.5 + Math.random() * 3, a: Math.random() * 6 });
    var frames = 0;
    (function draw() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.y += p.vy; p.x += p.vx; p.a += .1; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6); ctx.restore(); });
      if (++frames < 220) requestAnimationFrame(draw); else ctx.clearRect(0, 0, W, H);
    })();
  }

  // warn before leaving mid-exam
  window.addEventListener("beforeunload", function (e) {
    if (state && !state.practice && !state.finished && $("screen-quiz").classList.contains("active")) { e.preventDefault(); e.returnValue = ""; }
  });
})();
