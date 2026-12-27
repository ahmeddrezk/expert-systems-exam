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

// كل امتحان ليه تاب لوحده في الشيت: "Lectures" و "Sections"
var EXAM_SHEETS = { Lectures: "Lectures", Sections: "Sections" };
var HEADERS = ["Time", "Name", "Student ID", "Attempt", "Score", "Percent %",
  "Duration", "Tab switches", "Per section / lecture", "Status", "UID"];

function getSheet_(exam) {
  var name = EXAM_SHEETS[exam] || "Sections";
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#1877F2").setFontColor("#ffffff");
    sh.setFrozenRows(1);
    sh.hideColumns(HEADERS.length); // UID: used only to ignore duplicate sends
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
    out.count = countAttempts_(getSheet_(e.parameter.exam), e.parameter.id || "");
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = JSON.parse(e.postData.contents);
    var sh = getSheet_(p.exam);
    // ignore duplicates (same attempt sent twice)
    var last = sh.getLastRow();
    if (last >= 2) {
      var uids = sh.getRange(2, HEADERS.length, last - 1, 1).getValues();
      for (var i = 0; i < uids.length; i++) if (uids[i][0] === p.uid) return json_({ ok: true, dup: true });
    }
    var attempt = countAttempts_(sh, p.id) + 1; // server-side attempt number
    sh.appendRow([new Date(), p.name, String(p.id), attempt, "'" + p.score + "/" + p.total, p.percent,
      p.duration, p.tabSwitches, p.perSection, p.status || "", p.uid]);
    var row = sh.getLastRow();
    if (attempt > 1) sh.getRange(row, 4).setBackground("#fff3cd");
    if (p.tabSwitches >= 3) sh.getRange(row, 8).setBackground("#f8d7da");
    if (String(p.status || "").indexOf("اتقفل") === 0) sh.getRange(row, 10).setBackground("#f8d7da").setFontColor("#a3241b");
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
  var since = new Date(Date.now() - 24 * 3600 * 1000), lines = [], count = 0, sum = 0;
  Object.keys(EXAM_SHEETS).forEach(function (exam) {
    var sh = getSheet_(exam), last = sh.getLastRow();
    if (last < 2) return;
    var rows = sh.getRange(2, 1, last - 1, HEADERS.length).getValues().filter(function (r) { return r[0] >= since; });
    if (!rows.length) return;
    lines.push("== " + exam + " (" + rows.length + ") ==");
    rows.forEach(function (r) {
      count++; sum += Number(r[5]);
      lines.push(r[1] + " (" + r[2] + ") — " + r[4] + " — attempt " + r[3] + (r[7] >= 3 ? " — tab switches: " + r[7] : ""));
    });
  });
  if (!count) return;
  MailApp.sendEmail(Session.getActiveUser().getEmail(),
    "Expert Systems Exam — " + count + " attempts today (avg " + (sum / count).toFixed(1) + "%)",
    lines.join("\n") + "\n\nSheet: " + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}
