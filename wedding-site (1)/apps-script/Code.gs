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
 *  4. Set VITE_RSVP_SCRIPT_URL in .env.local or the GitHub Actions repository variable.
 *     The React app defaults to the existing deployment URL.
 *  5. For updates: Deploy > Manage deployments > Edit > New version > Deploy.
 *
 * Each RSVP is added as a new row. Headers and a summary are created on first use.
 */

const SHEET_NAME = 'Responses';
const HEADERS = ['Name', 'Are you coming?', 'Additional guests', 'Names of additional guests', 'Submitted'];
const YES = "Absolutely, wouldn't miss it!";

function doPost(e) {
  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    lock.waitLock(10000);
    locked = true;
    const p = (e && e.parameter) || {};
    const rawName = String(p.name || '').trim();
    if (!rawName || rawName.length > 120) return json_({ ok: false, error: 'Please enter a name of up to 120 characters.' });
    if (p.attending !== YES && p.attending !== "Can't make it this time.") {
      return json_({ ok: false, error: 'Please select whether you are coming.' });
    }
    const name = clean_(p.name, 120);
    const attending = p.attending;
    const guests = attending === YES ? Number(p.guests || 0) : 0;
    if (!Number.isInteger(guests) || guests < 0 || guests > 10) {
      return json_({ ok: false, error: 'Please enter a whole number of additional guests from 0 to 10.' });
    }
    const rawGuestNames = String(p.guestNames || '').trim();
    if (guests > 0 && (!rawGuestNames || rawGuestNames.length > 500)) {
      return json_({ ok: false, error: 'Please enter the names of additional guests (up to 500 characters).' });
    }
    const guestNames = guests > 0 ? clean_(p.guestNames, 500) : '';

    const sheet = getSheet_();
    sheet.appendRow([name, attending, guests, guestNames, new Date()]);
    SpreadsheetApp.flush();
    return json_({ ok: true });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: 'Your RSVP could not be saved. Please try again.' });
  } finally {
    if (locked) lock.releaseLock();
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
