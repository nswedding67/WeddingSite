/**
 * RSVP receiver for the Neha & Sabarish invitation site.
 *
 * Setup (about 3 minutes):
 *  1. Create a blank Google Sheet (e.g. "Neha & Sabarish — RSVP Responses").
 *  2. In the sheet: Extensions > Apps Script. Replace the default code with this file. Save.
 *  3. Deploy > New deployment > type "Web app".
 *       Execute as: Me
 *       Who has access: Anyone
 *     Click Deploy and authorize when asked.
 *  4. Copy the Web app URL (ends in /exec) and paste it into SCRIPT_URL in index.html.
 *
 * Each RSVP is added as a new row. Headers and a summary are created on first use.
 */

const SHEET_NAME = 'Responses';
const HEADERS = ['Name', 'Are you coming?', 'Additional guests', 'Names of additional guests', 'Submitted'];
const YES = "Absolutely, wouldn't miss it!";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const p = (e && e.parameter) || {};
    const name = clean_(p.name, 120);
    const attending = p.attending === YES ? YES : "Can't make it this time.";
    let guests = parseInt(p.guests, 10);
    if (isNaN(guests) || guests < 0 || attending !== YES) guests = 0;
    guests = Math.min(guests, 10);
    const guestNames = attending === YES ? clean_(p.guestNames, 500) : '';
    if (!name) return json_({ ok: false, error: 'missing name' });

    sheet.appendRow([name, attending, guests, guestNames, new Date()]);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, message: 'RSVP endpoint is running.' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#f6e3ea');
    sheet.setFrozenRows(1);
    sheet.getRange('E:E').setNumberFormat('mmm d, yyyy h:mm am/pm');
    sheet.setColumnWidths(1, 1, 180);
    sheet.setColumnWidth(2, 220);
    sheet.setColumnWidth(4, 280);
    sheet.setColumnWidth(5, 170);
    // Live summary to the right of the table
    sheet.getRange('G1:H4').setValues([
      ['Responses', '=COUNTA(A2:A)'],
      ['Coming', '=COUNTIF(B2:B,"' + YES + '")'],
      ["Can't make it", '=COUNTIF(B2:B,"Can\'t make it this time.")'],
      ['Total guests expected', '=H2+SUMIFS(C2:C,B2:B,"' + YES + '")'],
    ]);
    sheet.getRange('G1:G4').setFontWeight('bold');
  }
  return sheet;
}

// Strip leading characters that would make Sheets treat text as a formula.
function clean_(v, max) {
  let s = String(v || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
