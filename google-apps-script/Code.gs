/**
 * Expert Systems Exam — results collector
 * ---------------------------------------
 * 1) افتح Google Sheet جديد  →  Extensions  →  Apps Script
 * 2) امسح أي كود والزق الكود دا كله  →  Save
 * 3) Deploy → New deployment → Select type: Web app
 *      Execute as: Me      Who has access: Anyone
 * 4) اعمل Authorize وانسخ لينك الـ Web app وحطه في config.js  (SHEET_URL)
 *
 * اختياري: لو عايز إيميل ملخص كل يوم، شغّل الدالة setupDailyEmail مرة واحدة من فوق.
 */

var SHEET_NAME = "Results";
var HEADERS = ["Timestamp", "Name", "Student ID", "Attempt", "Score", "Total", "Percent %",
  "Duration", "Answered", "Timeouts", "Tab switches", "Status", "Per section", "Wrong question IDs",
  "Device", "Started at", "Finished at", "UID"];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#4f46e5").setFontColor("#ffffff");
    sh.setFrozenRows(1);
    sh.getRange("C:C").setNumberFormat("@");
  }
  return sh;
}

function countAttempts_(sh, id) {
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var ids = sh.getRange(2, 3, last - 1, 1).getDisplayValues();
  var n = 0;
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) n++;
  return n;
}

function doGet(e) {
  var out = { ok: true };
  if (e && e.parameter && e.parameter.action === "count") {
    out.count = countAttempts_(getSheet_(), e.parameter.id || "");
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = JSON.parse(e.postData.contents);
    var sh = getSheet_();
    // ignore duplicates (same attempt sent twice)
    var last = sh.getLastRow();
    if (last >= 2) {
      var uids = sh.getRange(2, HEADERS.length, last - 1, 1).getValues();
      for (var i = 0; i < uids.length; i++) if (uids[i][0] === p.uid) return json_({ ok: true, dup: true });
    }
    var attempt = countAttempts_(sh, p.id) + 1; // server-side attempt number
    sh.appendRow([new Date(), p.name, String(p.id), attempt, p.score, p.total, p.percent,
      p.duration, p.answered, p.timeouts, p.tabSwitches, p.status, p.perSection, p.wrong,
      p.device, p.startedAt, p.finishedAt, p.uid]);
    var row = sh.getLastRow();
    if (attempt > 1) sh.getRange(row, 4).setBackground("#fff3cd");
    if (p.tabSwitches >= 3) sh.getRange(row, 11).setBackground("#f8d7da");
    return json_({ ok: true, attempt: attempt });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- optional: daily summary email ---------- */
function setupDailyEmail() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "sendDailySummary") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("sendDailySummary").timeBased().everyDays(1).atHour(22).create();
}

function sendDailySummary() {
  var sh = getSheet_(), last = sh.getLastRow();
  if (last < 2) return;
  var rows = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  var since = new Date(Date.now() - 24 * 3600 * 1000);
  var today = rows.filter(function (r) { return r[0] >= since; });
  if (!today.length) return;
  var avg = today.reduce(function (s, r) { return s + Number(r[6]); }, 0) / today.length;
  var lines = today.map(function (r) {
    return r[1] + " (" + r[2] + ") — " + r[4] + "/" + r[5] + " — attempt " + r[3] + (r[10] >= 3 ? " — tab switches: " + r[10] : "");
  });
  MailApp.sendEmail(Session.getActiveUser().getEmail(),
    "Expert Systems Exam — " + today.length + " attempts today (avg " + avg.toFixed(1) + "%)",
    lines.join("\n") + "\n\nSheet: " + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}
