/**
 * SOD+A Lab Time · the one script
 *
 * One script, owned by SOD+A, serves every school. It lives in SOD+A's
 * control sheet, whose Schools tab lists each school and its Google Sheet.
 * Only sheets on that list are ever opened, so this script cannot be
 * pointed at anything else.
 *
 * Adding a school (control sheet menu, Lab Time, Add a school) makes the
 * school's sheet, shares it with the facilitator and emails them the steps.
 * The facilitator fills in the Settings tab and pastes the sheet's link on
 * sodachallenge.org/lab-time. No Apps Script, no deploying, for them.
 *
 * A school's sheet
 *   Settings tab   group name, teacher key, weeks, days, time slots with
 *                  minutes, prompt lists, checkbox question, phase dates,
 *                  and whether students see the board and the map
 *   Answers tab    one row per student, written by this script
 *   Visits tab     one row per check-in, written by this script
 *
 * Students are known by an icon they draw and the prompt they picked from
 * the school's lists. No names or personal information anywhere. Each
 * student gets a six-character code on their first save, for Load my
 * settings and for checking in.
 *
 * Setup for SOD+A is in apps-script/lab-time/SETUP.md.
 */

// The control sheet's list of schools. Only these sheets are opened.
const SCHOOLS = 'Schools';
const SCHOOL_COLS = ['School', 'City', 'Latitude', 'Longitude', 'Sheet', 'Facilitator', 'Added'];
const SITE = 'https://sodachallenge.org/lab-time/';
// Student codes: six characters that are hard to misread (no 0, O, 1, I, L).
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const SETTINGS = 'Settings';
const ANSWERS = 'Answers';
const VISITS = 'Visits';
// Visit columns: short headers, short cells, with a note on each header
// for anything more. Slots and ID are for the page, so they are hidden.
const VISIT_COLS = ['Prompt', 'Date', 'Time', 'Min', 'Slots', 'ID'];
const VISIT_NOTES = ['The student\'s prompt.', 'Day of the check-in.', 'The times they checked in for.', 'Minutes those times count for.', 'For the page.', 'For the page.'];

// Written into a brand-new Settings tab. Generic on purpose: each
// facilitator types their own timetable over these.
// Hints in the Settings tab's third column. Short, so the tab stays narrow.
// Sheets with older, longer hints get these on their next load.
const HINTS = {
  'group name': 'On the student page',
  'teacher key': 'Opens your team board',
  'weeks': '1 to 4, for a rotating timetable',
  'days': 'Separated by commas',
  'checkbox question': 'Empty hides it',
  'techniques': 'Students pick one',
  'themes': 'Students pick one',
  'twists': 'Optional. Empty hides it',
  'students see the board': 'Yes shows icons, prompts, times',
  'show on the sod+a map': 'Yes shares icons and prompts',
  'phase 1 due': 'Double-click for a calendar',
  'school days lost before phase 1': 'Still ahead. Lower as they pass',
  'phase 2 due': 'Double-click for a calendar',
  'school days lost in phase 2': 'Holidays, PD days, events',
};
const hint_ = (label) => HINTS[label.toLowerCase()] || '';

const DEFAULTS = {
  group: '',
  key: '',
  weeks: '2',
  days: 'Mon, Tue, Wed, Thu, Fri',
  checkbox: 'I would love to come in on some Saturdays',
  slots: [['Before school', '', '30'], ['Lunch', '', '45'], ['After school', '', '60']], // label, time, minutes
  // Prompt lists, from the 2026-27 working doc's examples. Each school
  // replaces them with the techniques, themes and twists it gives out.
  techniques: 'CAD, laser cutting, 3D printing, sewing, embroidery, electronics, coding, sound recording, photography, video, animation, projection, physical computing',
  themes: 'protection, identity, movement, memory, play, balance, connection, performance, comfort, control, rhythm, change, communication, belonging',
  twists: 'soft, rigid, invisible, mathematical, modular, temporary, reflective, awkward, fragile, quiet, flexible, translucent, hidden',
};

// Settings added after the first version, in the order they appear in the
// tab. A sheet made before any of them gets the missing rows on its next
// load (upgradeSettings_), so every facilitator finds them in one place.
const ADDED_ROWS = [
  // The prompt lists. Students pick from these rather than typing, so
  // what they enter is the school's prompt and nothing else.
  ['Techniques', DEFAULTS.techniques, hint_('Techniques')],
  ['Themes', DEFAULTS.themes, hint_('Themes')],
  ['Twists', DEFAULTS.twists, hint_('Twists')],
  // Off unless the facilitator types Yes. Seeing who else is in is what
  // gets students into the lab, but it is the facilitator's call.
  ['Students see the board', 'No', hint_('Students see the board')],
  // The SOD+A map. Off unless the facilitator types Yes.
  ['Show on the SOD+A map', 'No', hint_('Show on the SOD+A map')],
  // The hours counter. Students see how much lab time their schedule
  // gives them before each due date, so the project reads as time.
  // Dates shift, so they are typed here and can change any time. Days
  // lost are school days, not hours: each student's hours lost then
  // follow their own schedule (a PD day costs a daily student more than a
  // weekly one), and a single day off can be entered, not just whole weeks.
  ['Phase 1 due', '', hint_('Phase 1 due')],
  ['School days lost before Phase 1', '0', hint_('School days lost before Phase 1')],
  ['Phase 2 due', '', hint_('Phase 2 due')],
  ['School days lost in Phase 2', '0', hint_('School days lost in Phase 2')],
];
const SLOT_HEAD = ['Time slot', 'Time', 'Min per visit', 'Renaming a slot starts it empty'];
// The choices in the Minutes per visit list. Coarse on purpose.
const VISIT_MINUTES = ['15', '30', '45', '60', '75', '90', '120'];
// Rows replaced by a newer setting: old label, new label, how to convert.
// Weeks off became school days lost (a week is one school week of days).
const RENAMED_ROWS = [
  ['weeks off before phase 1', 'School days lost before Phase 1', (v, days) => String(Math.round((parseFloat(v) || 0) * days))],
  ['weeks off in phase 2', 'School days lost in Phase 2', (v, days) => String(Math.round((parseFloat(v) || 0) * days))],
];

// Answer columns that never move. The day columns come after them and
// follow whatever the Settings say. Slots, Icon and ID are for the
// student page and the board, so they are hidden in the sheet.
// Who is the facilitator's own column: students give no names, so this is
// where a facilitator can note who is who. The script never reads it out
// and keeps it when a student saves again.
// Answers: one short row per student, a summary to read at a glance.
// Numbers rather than sentences, short headers with notes on them. The
// day-by-day schedule is on the team board, where it reads as a picture
// rather than ten columns of text. The first column is the student's
// icon as a picture, so a row is recognised at a glance, the way the
// student is recognised on the board. The last four columns are for the
// page and stay hidden; Pixels is the icon as the page stores it. No Who
// column: names must never be typed into a sheet SOD+A holds. The code
// and estimate reach only the student's own pages and the teacher.
const FIXED = ['Icon', 'Prompt', 'Code', 'Plan h/wk', 'Estimate h', 'Done h', '✓', 'Updated', 'Phase', 'Slots', 'Pixels', 'ID'];
const FIXED_NOTES = [
  'The icon the student drew.',
  'Picked by the student from your lists.',
  "The student's code, for Load my settings and checking in. Tell them if they forget it.",
  'Hours a week from the times they picked.',
  "The student's own guess at the hours their plan needs, for the current phase.",
  'Hours checked in during the current phase.',
  '', // set from the checkbox question in Settings
  'Last saved.',
  'The phase the estimate is for.', 'For the page.', 'For the page.', 'For the page.',
];
const COL = { pic: 1, prompt: 2, code: 3, plan: 4, est: 5, done: 6, box: 7, updated: 8, phase: 9, slots: 10, icon: 11, id: 12 };
const VISIBLE = 8; // columns after this are hidden

// The page's palette, in the page's order (public/lab-time/index.html). An
// icon is one hex digit per pixel, an index into this list; 0 is empty.
const PALETTE = ['', '#1a1a1a', '#ffffff', '#f15060', '#ff6c2f', '#ffe800', '#00a95c', '#00838a',
  '#3d5588', '#765ba7', '#ff48b0', '#bb8b41', '#ffb511', '#82d8d5', '#5ec8e5', '#9d7ad2'];
const sameHeader_ = (row) => FIXED.every((h, i) => String(row[i] || '') === h);

/* ================================================================
   Schools. Each request opens one school's sheet, by its id, and only
   if the control sheet lists it.
   ================================================================ */

let SS = null;      // the school's spreadsheet for this request
let SCHOOL = null;  // its row in the Schools tab
const school_ = () => SS;
// Each school's own time zone (its sheet's, File > Settings), for "today".
const tz_ = () => (SS && SS.getSpreadsheetTimeZone()) || Session.getScriptTimeZone();

function schoolsTab_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); // the control sheet
  let sh = ss.getSheetByName(SCHOOLS);
  if (!sh) {
    sh = ss.insertSheet(SCHOOLS, 0);
    sh.getRange(1, 1, 1, SCHOOL_COLS.length).setValues([SCHOOL_COLS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    [[1, 180], [2, 120], [3, 80], [4, 80], [5, 320], [6, 220], [7, 90]].forEach(([c, w]) => sh.setColumnWidth(c, w));
  }
  return sh;
}
// A sheet's id from its link, or the id itself.
function sheetId_(v) {
  const t = String(v || '').trim();
  const m = t.match(/\/d\/([A-Za-z0-9_-]{25,})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{25,}$/.test(t) ? t : '';
}
function schools_() {
  const sh = schoolsTab_();
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, SCHOOL_COLS.length).getValues()
    .map((r) => ({ name: String(r[0]).trim(), city: String(r[1]).trim(), lat: r[2], lon: r[3], id: sheetId_(r[4]) }))
    .filter((x) => x.id);
}
function openSchool_(s) {
  const id = sheetId_(s);
  const row = id ? schools_().filter((x) => x.id === id)[0] : null;
  if (!row) return false;
  SS = SpreadsheetApp.openById(id);
  SCHOOL = row;
  return true;
}

/* ================================================================
   The control sheet menu
   ================================================================ */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Lab Time')
    .addItem('Add a school', 'addSchool')
    .addItem('Add a school that already has a sheet', 'addExistingSheet')
    .addToUi();
  schoolsTab_();
}

// Makes the school's sheet, shares it with the facilitator, finds the city
// on the map, lists the school and emails the facilitator the steps.
function addSchool() {
  const ui = SpreadsheetApp.getUi();
  const ask = (q) => {
    const r = ui.prompt('Add a school', q, ui.ButtonSet.OK_CANCEL);
    if (r.getSelectedButton() !== ui.Button.OK) throw new Error('cancelled');
    return r.getResponseText().trim();
  };
  try {
    const name = ask('School name, as students will see it');
    if (!name) return;
    const city = ask('City, for the SOD+A map');
    const email = ask("Facilitator's email. They get the sheet and the steps. Leave empty to share it yourself.");
    const ss = SpreadsheetApp.create('SOD+A Lab Time · ' + name);
    SS = ss;
    settingsSheet_().getRange(2, 2).setValue(name); // Group name
    const blank = ss.getSheetByName('Sheet1');
    if (blank) ss.deleteSheet(blank);
    if (email) ss.addEditor(email);
    const [lat, lon] = geocode_(city);
    schoolsTab_().appendRow([name, city, lat, lon, ss.getUrl(), email, new Date()]);
    if (email) MailApp.sendEmail({ to: email, subject: 'SOD+A Lab Time for ' + name, body: welcome_(name, ss.getUrl()) });
    ui.alert('Added ' + name,
      (email ? 'The sheet is shared with ' + email + ' and the steps are on their way.' : 'Share the sheet with the facilitator.') +
      (lat === '' ? ' The city was not found, so type its latitude and longitude in the Schools tab.' : '') + '\n\n' + ss.getUrl(),
      ui.ButtonSet.OK);
  } catch (err) {
    if (String(err && err.message) !== 'cancelled') ui.alert('Could not add the school', String((err && err.message) || err), ui.ButtonSet.OK);
  }
}

// A sheet made before the one script, like LCC's first Lab Time sheet.
// Its Settings and Answers carry over: the Answers tab is converted on
// the next load, and each student gets a code. Its own old script can
// stay or go; nothing points to it any more.
function addExistingSheet() {
  const ui = SpreadsheetApp.getUi();
  const ask = (q) => {
    const r = ui.prompt('Add a school that already has a sheet', q, ui.ButtonSet.OK_CANCEL);
    if (r.getSelectedButton() !== ui.Button.OK) throw new Error('cancelled');
    return r.getResponseText().trim();
  };
  try {
    const link = ask("The school's Lab Time sheet link");
    const id = sheetId_(link);
    if (!id) throw new Error('That is not a Google Sheet link.');
    if (schools_().some((x) => x.id === id)) throw new Error('That sheet is already in the Schools tab.');
    const ss = SpreadsheetApp.openById(id); // fails if this account cannot edit it
    const name = ask('School name, as students will see it');
    if (!name) return;
    const city = ask('City, for the SOD+A map');
    const [lat, lon] = geocode_(city);
    schoolsTab_().appendRow([name, city, lat, lon, ss.getUrl(), '', new Date()]);
    ui.alert('Added ' + name, 'Paste the sheet link on ' + SITE + ' for the new student link and poster.' +
      (lat === '' ? ' The city was not found, so type its latitude and longitude in the Schools tab.' : ''), ui.ButtonSet.OK);
  } catch (err) {
    if (String(err && err.message) !== 'cancelled') ui.alert('Could not add the sheet', String((err && err.message) || err), ui.ButtonSet.OK);
  }
}

// A city's place on the map. Empty if Google cannot find it, and then the
// latitude and longitude can be typed in the Schools tab.
function geocode_(city) {
  try {
    const g = Maps.newGeocoder().geocode(city);
    if (g.status === 'OK' && g.results.length) return [g.results[0].geometry.location.lat, g.results[0].geometry.location.lng];
  } catch (err) {}
  return ['', ''];
}

function welcome_(name, url) {
  return [
    'Hello,',
    '',
    'Here is the Lab Time sheet for ' + name + ', for the SOD+A Challenge.',
    url,
    '',
    '1. Open the sheet and fill in the Settings tab: your time slots, the phase dates and your prompt lists.',
    '2. Go to ' + SITE + ' and paste the sheet\'s link.',
    '3. You get your student link and a check-in poster for the lab door.',
    '',
    'Lab Time uses no student names or personal information. Students are known only by an icon they draw and the prompt they are working on.',
    '',
    'SOD+A Challenge',
  ].join('\n');
}

// The SOD+A map: every listed school with a place, and today's icons and
// prompts for those whose Settings say Yes. Kept for a minute, so many
// people watching the map do not mean many reads of every sheet.
function mapPulse_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('map');
  if (hit) return JSON.parse(hit);
  const labs = schools_().filter((s) => s.lat !== '' && s.lon !== '' && isFinite(s.lat) && isFinite(s.lon)).map((s) => {
    let icons = [];
    try {
      SS = SpreadsheetApp.openById(s.id);
      const cfg = readSettings_();
      if (cfg.onMap) {
        const here = inToday_();
        icons = readRows_().filter((r) => here[r.id]).map((r) => ({ icon: r.icon, prompt: r.prompt }));
      }
    } catch (err) { /* a sheet that can't be read shows as a dot */ }
    return { city: s.city, lat: Number(s.lat), lon: Number(s.lon), icons: icons };
  });
  const out = { ok: true, labs: labs };
  try { cache.put('map', JSON.stringify(out), 60); } catch (err) {}
  return out;
}

/* ================================================================
   Requests
   ================================================================ */

/** Student page and setup page read from here. */
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.map != null) return json_(mapPulse_());
    if (!openSchool_(p.s)) return json_({ ok: false, error: 'not-a-school' });
    let cfg = readSettings_();
    if (cfg.needsUpgrade) { upgradeSettings_(); cfg = readSettings_(); }
    if (answersOutdated_()) {
      const lock = LockService.getScriptLock();
      if (lock.tryLock(5000)) { try { answersSheet_(cfg); } finally { lock.releaseLock(); } }
    }
    if (!cfg.group) cfg.group = SCHOOL.name;
    const pub = publicConfig_(cfg);

    // Team board. Only with the teacher key from the Settings tab.
    if (p.key != null) {
      if (!cfg.key) return json_({ ok: false, error: 'no-key-set' });
      if (String(p.key).trim() !== cfg.key) return json_({ ok: false, error: 'wrong-key' });
      const rows = readRows_();
      const here = inToday_();
      return json_({ ok: true, config: pub, rows: rows, today: rows.filter((r) => here[r.id]).map((r) => r.id) });
    }
    // Student board. Only when the Settings tab says Yes.
    if (p.board != null) {
      if (!cfg.studentBoard) return json_({ ok: false, error: 'board-off' });
      const rows = readRows_();
      const here = inToday_();
      return json_({ ok: true, config: pub, rows: studentRows_(rows),
        today: rows.map((r, i) => (here[r.id] ? 'r' + i : '')).filter(Boolean) });
    }
    // One student's own settings, from their code: Load my settings, their
    // phone, the check-in screen. The code is the key, so it returns the row.
    if (p.code != null) {
      const code = cleanCode_(p.code);
      const row = code ? readRows_().filter((r) => r.code === code)[0] : null;
      if (!row) return json_({ ok: false, error: 'unknown-code' });
      return json_({ ok: true, config: pub, visits: readVisits_(row.id), id: row.id, code: row.code,
        row: { prompt: row.prompt, parts: row.parts, icon: row.icon, slots: row.slots, checkbox: row.checkbox, estimate: row.estimate } });
    }
    // The lab tablet's picker: initials and icons, with tokens instead of
    // ids. Only when the board is open to students, since it shows the group.
    if (p['in'] != null) {
      if (!cfg.studentBoard) return json_({ ok: false, error: 'board-off' });
      const here = inToday_();
      return json_({ ok: true, config: pub, roster: readRows_().map((r) => ({
        who: token_(r.id), prompt: r.prompt, icon: r.icon, slots: r.slots, here: !!here[r.id] })) });
    }
    // Form settings. Never includes the teacher key itself.
    return json_({ ok: true, config: pub, hasKey: !!cfg.key, school: SCHOOL.name });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

/** Students save here. One row per student: saving again updates it. */
function doPost(e) {
  // The lock stops two students who save at the same moment from
  // landing in the same row.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse(e.postData.contents);
    if (!openSchool_((e.parameter && e.parameter.s) || (body && body.s))) return json_({ ok: false, error: 'not-a-school' });
    const cfg = readSettings_();
    const sheet = answersSheet_(cfg); // also converts an older Answers tab
    if (body && body.action === 'checkin') return json_(checkIn_(body, cfg));
    const entry = clean_(body, cfg);
    const last = sheet.getLastRow();
    let target = 0;
    if (last > 1) {
      const ids = sheet.getRange(2, COL.id, last - 1, 1).getValues();
      const i = ids.findIndex((r) => r[0] === entry.id);
      if (i >= 0) target = i + 2;
    }
    // The code is made on the first save and never changes after.
    const old = target ? cleanCode_(sheet.getRange(target, COL.code, 1, 1).getValues()[0][0]) : '';
    const code = old || newCode_(codesIn_(sheet));
    const est = entry.estimate;
    const row = ['', safe_(entry.prompt), code, planHours_(cfg, entry.slots), est ? est.hours : '', doneHours_(cfg, entry.id),
      entry.checkbox ? '✓' : '', new Date(), est ? est.phase : '', entry.slots.join(','), entry.icon, entry.id];
    if (target) sheet.getRange(target, 1, 1, row.length).setValues([row]);
    else { sheet.appendRow(row); target = sheet.getLastRow(); }
    setPicture_(sheet, target, entry.icon);
    sheet.getRange(1, COL.box).setNote(cfg.checkbox || 'The checkbox question in Settings.');
    return json_({ ok: true, code: code });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ================================================================
   Settings
   ================================================================ */

// Due dates are real date cells with a calendar, shown as "Feb 10, 2027".
// However a date is typed, the sheet turns it into a date and shows it
// back with the month spelled out, so a facilitator sees at once how it
// was read. Anything that isn't a date is refused.
const DATE_FORMAT = 'mmm d, yyyy';
const DUE_LABELS = ['phase 1 due', 'phase 2 due'];

function settingsSheet_() {
  const ss = school_();
  let sh = ss.getSheetByName(SETTINGS);
  if (sh) return sh;
  sh = ss.insertSheet(SETTINGS, 0);
  const top = [
    ['Lab Time settings', '', ''],
    ['Group name', DEFAULTS.group, hint_('Group name')],
    ['Teacher key', DEFAULTS.key, hint_('Teacher key')],
    ['Weeks', DEFAULTS.weeks, hint_('Weeks')],
    ['Days', DEFAULTS.days, hint_('Days')],
    ['Checkbox question', DEFAULTS.checkbox, hint_('Checkbox question')],
  ].concat(ADDED_ROWS, [['', '', '']]);
  const rows = top.map((r) => [r[0], r[1], r[2], ''])
    .concat([SLOT_HEAD], DEFAULTS.slots.map((s) => [s[0], s[1], s[2], '']));
  const head = top.length + 1; // the Time slot row
  sh.getRange('B:B').setNumberFormat('@'); // plain text, so "8:15" stays "8:15"
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
  dateCells_(sh);
  sh.getRange('A1').setFontWeight('bold').setFontSize(13);
  sh.getRange(head, 1, 1, 3).setFontWeight('bold');
  // Column C holds hints for the settings (grey) and minutes for the
  // time slots (ink), so each part reads as what it is.
  sh.getRange('C:D').setFontColor('#777777');
  sh.getRange(head, 3, sh.getMaxRows() - head + 1, 1).setFontColor('#0e0d0c');
  minutesList_(sh, head);
  sh.setColumnWidth(1, 220);
  sh.setColumnWidth(2, 300);
  sh.setColumnWidth(3, 230);
  sh.setColumnWidth(4, 230);
  return sh;
}

// A sheet made before some settings existed gets the missing rows just
// above its time slots, and its slot table gets the Minutes heading.
// Runs on a page load, inside a lock, and checks again once it holds the
// lock, so two students loading at once cannot add the rows twice.
// The Minutes per visit dropdown, on every time slot row below the heading.
function minutesList_(sh, head) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(VISIT_MINUTES, true)
    .setAllowInvalid(false)
    .setHelpText('Pick how many minutes one visit at this time counts for.')
    .build();
  sh.getRange(head + 1, 3, 30, 1).setDataValidation(rule);
}

function upgradeSettings_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const sh = settingsSheet_();
    let values = sh.getDataRange().getDisplayValues();
    let labels = values.map((r) => String(r[0]).trim().toLowerCase());
    // Rows from an older version become their new setting in place, with
    // the value converted, so nothing the facilitator typed is lost.
    const days = String((values[labels.indexOf('days')] || [])[1] || DEFAULTS.days).split(',').filter((d) => d.trim()).length || 5;
    RENAMED_ROWS.forEach(([old, label, convert]) => {
      const at = labels.indexOf(old);
      const row = ADDED_ROWS.filter((r) => r[0] === label)[0];
      if (at < 0 || !row || labels.indexOf(label.toLowerCase()) >= 0) return;
      sh.getRange(at + 1, 1, 1, 3).setValues([[row[0], convert(values[at][1], days), row[2]]]);
    });
    values = sh.getDataRange().getDisplayValues();
    labels = values.map((r) => String(r[0]).trim().toLowerCase());
    let head = labels.indexOf(SLOT_HEAD[0].toLowerCase()) + 1; // sheet row of Time slot
    if (head < 2) return;
    const above = labels.slice(0, head - 1);
    const missing = ADDED_ROWS.filter((r) => above.indexOf(r[0].toLowerCase()) < 0);
    if (missing.length) {
      // Keep the blank row that separates the settings from the time slots.
      const blankAbove = values[head - 2].every((v) => String(v).trim() === '');
      const at = blankAbove ? head - 1 : head;
      sh.insertRowsBefore(at, missing.length);
      sh.getRange(at, 1, missing.length, 3).setValues(missing).setFontWeight('normal');
      sh.getRange(at, 3, missing.length, 1).setFontColor('#777777');
      head += missing.length;
    }
    // Older, longer hints become the short ones.
    const now = sh.getDataRange().getDisplayValues();
    for (let r = 0; r < head - 1; r++) {
      const h = hint_(String(now[r][0]).trim());
      if (h && String(now[r][2]) !== h) sh.getRange(r + 1, 3).setValue(h);
    }
    if (String(values[labels.indexOf(SLOT_HEAD[0].toLowerCase())][2]).trim().toLowerCase() !== SLOT_HEAD[2].toLowerCase()) {
      sh.getRange(head, 3, 1, 2).setValues([SLOT_HEAD.slice(2)]);
      sh.getRange(head, 3).setFontWeight('bold').setFontColor('#0e0d0c');
      sh.getRange(head, 4).setFontWeight('normal').setFontColor('#777777');
      sh.getRange(head + 1, 3, Math.max(1, sh.getMaxRows() - head), 1).setFontColor('#0e0d0c');
      minutesList_(sh, head);
    }
    dateCells_(sh);
  } finally {
    lock.releaseLock();
  }
}

// Makes the due date cells into calendar cells. A date already typed as
// text (from before, when the column was plain text) becomes a real date,
// read with dateText_; one that can't be read stays as typed and the
// sheet marks it, so the facilitator can pick it again.
function dateCells_(sh) {
  const values = sh.getDataRange().getDisplayValues();
  const labels = values.map((r) => String(r[0]).trim().toLowerCase());
  const rows = DUE_LABELS.map((l) => labels.indexOf(l)).filter((r) => r >= 0);
  const texts = rows.map((r) => String(values[r][1]).trim());
  const dayFirst = dayFirst_(texts);
  const rule = SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false)
    .setHelpText('Pick a date. Double-click for a calendar.').build();
  rows.forEach((r, k) => {
    const cell = sh.getRange(r + 1, 2);
    const raw = cell.getValue();
    cell.setNumberFormat(DATE_FORMAT); // this cell only; the rest of the column stays plain text
    if (!(raw instanceof Date) && texts[k]) {
      const iso = dateText_(raw, texts[k], dayFirst);
      cell.setValue(iso || texts[k]); // "2027-02-10" in a date cell becomes the date
    }
    cell.setDataValidation(rule);
  });
}

function readSettings_() {
  const range = settingsSheet_().getDataRange();
  // Display values, so a time typed as 8:15 comes back as "8:15", not a
  // date. Raw values too, for a due date the sheet has made into a date.
  const values = range.getDisplayValues();
  const raw = range.getValues();
  const formats = range.getNumberFormats();
  const map = {};
  const rawMap = {};
  let staleHints = false;
  let plainDates = false; // a due date cell that isn't a calendar cell yet
  let i = 0;
  for (; i < values.length; i++) {
    const label = String(values[i][0]).trim().toLowerCase();
    if (label === 'time slot') break;
    if (label) { map[label] = String(values[i][1]).trim(); rawMap[label] = raw[i][1]; }
    if (hint_(label) && String(values[i][2]) !== hint_(label)) staleHints = true;
    if (DUE_LABELS.indexOf(label) >= 0 && formats[i][1] !== DATE_FORMAT) plainDates = true;
  }
  const needsUpgrade = i < values.length && (staleHints || plainDates ||
    ADDED_ROWS.some((r) => !(r[0].toLowerCase() in map)) || String(values[i][2]).trim().toLowerCase() !== SLOT_HEAD[2].toLowerCase());

  const slots = [];
  const seen = {};
  for (i += 1; i < values.length; i++) {
    const label = String(values[i][0]).replace(/\s+/g, ' ').trim().slice(0, 40);
    const time = String(values[i][1]).replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!label) continue;
    let k = slotKey_(label, time);
    while (seen[k]) k += 'x';
    seen[k] = true;
    slots.push([k, label, time].concat(slotTimes_(values[i][2], time)));
    if (slots.length >= 12) break;
  }

  const days = [];
  const seenDay = {};
  String(map['days'] || DEFAULTS.days).split(',').forEach((d) => {
    const label = d.trim().slice(0, 12);
    if (!label || days.length >= 7) return;
    let k = label.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 3) || 'd' + days.length;
    while (seenDay[k]) k += 'x';
    seenDay[k] = true;
    days.push([k, label]);
  });

  // Dates typed with slashes (02/10/2027) are read in the order the
  // facilitator used: a date like 04/30/2027 can only be month first, so
  // the other one is read the same way. See dayFirst_.
  const dueTexts = [map['phase 1 due'], map['phase 2 due']];
  const phase = (n, dueLabel, lostLabel) => {
    const text = map[dueLabel] || '';
    const due = dateText_(rawMap[dueLabel], text, dayFirst_(dueTexts));
    return { name: 'Phase ' + n, due: due, unreadable: !!text && !due, lost: Math.max(0, Math.min(200, Math.round(parseFloat(map[lostLabel]) || 0))) };
  };

  const weeks = Math.max(1, Math.min(4, parseInt(map['weeks'], 10) || 2));
  return {
    group: String(map['group name'] || '').slice(0, 60),
    key: String(map['teacher key'] || '').trim(),
    weeks: weeks,
    days: days,
    slots: slots.length ? slots : DEFAULTS.slots.map((s) => [slotKey_(s[0], s[1]), s[0], s[1]].concat(slotTimes_(s[2], s[1]))),
    checkbox: String(map['checkbox question'] || '').slice(0, 120),
    // Yes, or a ticked checkbox if the facilitator turned the cell into one.
    studentBoard: yes_(map['students see the board']),
    onMap: yes_(map['show on the sod+a map']),
    prompts: {
      techniques: list_(map['techniques']),
      themes: list_(map['themes']),
      twists: list_(map['twists']),
    },
    phases: [phase(1, 'phase 1 due', 'school days lost before phase 1'), phase(2, 'phase 2 due', 'school days lost in phase 2')],
    needsUpgrade: needsUpgrade,
  };
}

// A slot's [minutes, start]. Minutes: the Minutes cell if it has one,
// otherwise worked out from the time when it is a range ("3 to 4pm",
// "12:00 to 12:45", "15h30 à 16h30"); 0 means unknown and adds no hours.
// Start: minutes after midnight, or -1 if the time has none. The check-in
// screen uses it to pick the slot that is on now.
function slotTimes_(cell, time) {
  const t = String(time).toLowerCase();
  const to24 = (h, mer) => (mer === 'pm' && h < 12 ? h + 12 : mer === 'am' && h === 12 ? 0 : h);
  // Every length lands on a 15-minute step, typed or worked out, so the
  // hours stay simple: "12:00 to 12:40" counts as 45.
  const step = (n) => (n > 0 && n <= 600 ? Math.max(15, Math.round(n / 15) * 15) : 0);
  const given = step(parseInt(String(cell).trim(), 10));
  const m = t.match(/(\d{1,2})(?:[:h.](\d{2}))?\s*(am|pm)?\s*(?:to|-|–|—|à|a)\s*(\d{1,2})(?:[:h.](\d{2}))?\s*(am|pm)?/);
  if (m) {
    let a = to24(+m[1], m[3]) * 60 + (+m[2] || 0);
    let b = to24(+m[4], m[6]) * 60 + (+m[5] || 0);
    if (!m[3] && m[6] === 'pm' && a + 720 <= b) a += 720; // "3 to 4pm": the pm is for both
    if (b <= a) b += 720;                                    // "12:30 to 1:15"
    const d = b - a;
    return [given || step(d), a % 1440];
  }
  // A single time, like "8:15". School hours, so 1 to 6 without am means pm.
  const one = t.match(/(\d{1,2})(?:[:h.](\d{2}))?\s*(am|pm)?/);
  if (one && +one[1] <= 23) {
    let h = to24(+one[1], one[3]);
    if (!one[3] && h >= 1 && h <= 6) h += 12;
    return [given, h * 60 + (+one[2] || 0)];
  }
  return [given, -1];
}

const yes_ = (v) => /^(yes|y|true|on|oui|si|sí)$/i.test(String(v || '').trim());
// A prompt list typed as "laser cutting, CAD, sewing". "+" is taken out,
// since it joins the parts of a prompt.
function list_(v) {
  const seen = {};
  return String(v || '').split(',').map((x) => x.replace(/\+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30))
    .filter((x) => x && !seen[x.toLowerCase()] && (seen[x.toLowerCase()] = true)).slice(0, 40);
}

// Due dates go to the page as yyyy-mm-dd. 2027-02-12 and "Feb 12 2027"
// both work, and so does a cell the sheet has already made a date.
// 12/02/2027 does not: it could be December or February.
function dateText_(raw, text, dayFirst) {
  const iso = (d) => Utilities.formatDate(d, tz_(), 'yyyy-MM-dd');
  const two = (v) => ('0' + v).slice(-2);
  if (raw instanceof Date && !isNaN(raw)) return iso(raw);
  const t = String(text || '').trim();
  const m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return m[1] + '-' + two(m[2]) + '-' + two(m[3]);
  // 02/10/2027, 2/10/27, 10.02.2027
  const s = t.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{2}|\d{4})$/);
  if (s) {
    const a = +s[1], b = +s[2];
    const [mo, d] = a > 12 ? [b, a] : b > 12 ? [a, b] : dayFirst ? [b, a] : [a, b];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    return (s[3].length === 2 ? '20' + s[3] : s[3]) + '-' + two(mo) + '-' + two(d);
  }
  if (/[a-z]/i.test(t)) {
    const d = new Date(t);
    if (!isNaN(d)) return iso(d);
  }
  return '';
}

// Day first or month first, for slash dates that could be either. A date
// that can only be one way (30 can't be a month) decides for both due
// dates; otherwise the sheet's language does: month first for US English,
// day first for everywhere else.
function dayFirst_(texts) {
  for (const t of texts) {
    const s = String(t || '').trim().match(/^(\d{1,2})[\/.](\d{1,2})[\/.]\d{2,4}$/);
    if (s && +s[1] > 12) return true;
    if (s && +s[2] > 12) return false;
  }
  let loc = '';
  try { loc = school_().getSpreadsheetLocale(); } catch (err) {}
  return !/^en_US/i.test(loc);
}

// Everything the student page needs, and nothing it shouldn't see.
function publicConfig_(cfg) {
  return {
    group: cfg.group, weeks: cfg.weeks, days: cfg.days, slots: cfg.slots, checkbox: cfg.checkbox,
    studentBoard: cfg.studentBoard, phases: cfg.phases, prompts: cfg.prompts, onMap: cfg.onMap,
  };
}

// A slot's id comes from its words, not its row. Moving rows around keeps
// students' answers. Changing a slot's words makes it a new, empty slot,
// which is right when the time itself has changed.
function slotKey_(label, time) {
  const s = (label + '|' + time).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function allSlotIds_(cfg) {
  const ids = [];
  for (let w = 1; w <= cfg.weeks; w++) cfg.days.forEach((d) => cfg.slots.forEach((s) => ids.push('w' + w + '-' + d[0] + '-' + s[0])));
  return ids;
}

// "After school" can appear twice, so a repeated label gets its time added.
function slotName_(cfg, s) {
  return cfg.slots.filter((x) => x[1] === s[1]).length > 1 && s[2] ? s[1] + ' ' + s[2] : s[1];
}

/* ================================================================
   Answers
   ================================================================ */

const answersTab_ = () => school_().getSheetByName(ANSWERS);
function answersOutdated_() {
  const sh = answersTab_();
  return !!sh && sh.getLastRow() >= 1 && !sameHeader_(sh.getRange(1, 1, 1, FIXED.length).getValues()[0]);
}

// The Answers tab with the current columns. A tab from an earlier version
// is converted in place, row by row by column name, so nothing is lost and
// no extra tabs pile up. Only a tab with no prompts at all (from the
// initials version) can't be converted; it is renamed and kept.
// Call inside the script lock.
function answersSheet_(cfg) {
  const ss = school_();
  let sh = ss.getSheetByName(ANSWERS);
  if (sh && answersOutdated_()) {
    const all = sh.getDataRange().getValues();
    const head = all[0].map(String);
    const at = (...names) => { for (const n of names) { const i = head.indexOf(n); if (i >= 0) return i; } return -1; };
    const c = {
      prompt: at('Prompt'), code: at('Code'), est: at('Estimate h', 'Estimate (hours)'),
      phase: at('Phase', 'Estimate for'), box: at('✓', 'Checkbox'), updated: at('Updated'),
      slots: at('Slots'), icon: at('Pixels', 'Icon'), id: at('ID'), // Icon held the pixels before the picture column
    };
    if (c.prompt < 0 || c.id < 0) {
      let name = 'Answers before update', n = 2;
      while (ss.getSheetByName(name)) name = 'Answers before update ' + n++;
      sh.setName(name);
      sh = null;
    } else {
      const get = (r, i) => (i >= 0 ? r[i] : '');
      const visits = allVisits_();
      // Codes for rows from before codes, unique within the school. A Who
      // column from an earlier version is left out on purpose.
      const taken = {};
      all.slice(1).forEach((r) => { const k = cleanCode_(get(r, c.code)); if (k) taken[k] = true; });
      const rows = all.slice(1).filter((r) => get(r, c.prompt) && get(r, c.id)).map((r) => {
        const slots = String(get(r, c.slots) || '').split(',').filter(Boolean);
        const est = Number(get(r, c.est)) || '';
        let code = cleanCode_(get(r, c.code));
        if (!code) { code = newCode_(taken); taken[code] = true; }
        return ['', get(r, c.prompt), code, planHours_(cfg, slots), est, doneHours_(cfg, String(get(r, c.id)), visits),
          /yes|✓/i.test(String(get(r, c.box))) ? '✓' : '', get(r, c.updated),
          est ? (/2/.test(String(get(r, c.phase))) ? 2 : 1) : '', slots.join(','), get(r, c.icon), get(r, c.id)];
      });
      sh.clear();
      sh.getRange(1, 1, 1, FIXED.length).setValues([FIXED]);
      if (rows.length) sh.getRange(2, 1, rows.length, FIXED.length).setValues(rows);
      rows.forEach((r, i) => setPicture_(sh, i + 2, r[COL.icon - 1]));
      styleAnswers_(sh, cfg);
    }
  }
  if (!sh) {
    sh = ss.insertSheet(ANSWERS);
    sh.getRange(1, 1, 1, FIXED.length).setValues([FIXED]);
    styleAnswers_(sh, cfg);
  }
  return sh;
}

// Narrow, short and readable: no extra columns, cells clipped rather than
// wrapped, numbers centred, dates as "Nov 26", notes on the headers.
function styleAnswers_(sh, cfg) {
  sh.showColumns(1, sh.getMaxColumns());
  if (sh.getMaxColumns() > FIXED.length) sh.deleteColumns(FIXED.length + 1, sh.getMaxColumns() - FIXED.length);
  const notes = FIXED_NOTES.slice();
  notes[COL.box - 1] = (cfg && cfg.checkbox) || 'The checkbox question in Settings.';
  sh.getRange(1, 1, 1, FIXED.length).setFontWeight('bold').setNotes([notes]);
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2); // icon and prompt stay in view
  sh.hideColumns(VISIBLE + 1, FIXED.length - VISIBLE);
  const rows = sh.getMaxRows();
  sh.getRange(1, 1, rows, VISIBLE).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.getRange(1, COL.plan, rows, COL.box - COL.plan + 1).setHorizontalAlignment('center');
  sh.getRange(2, COL.updated, Math.max(1, rows - 1), 1).setNumberFormat('mmm d');
  [[COL.pic, 36], [COL.prompt, 250], [COL.code, 80], [COL.plan, 76], [COL.est, 84], [COL.done, 64], [COL.box, 36], [COL.updated, 70]]
    .forEach(([col, w]) => sh.setColumnWidth(col, w));
}

// The icon as a picture in its row's first cell. Made here from the
// stored pixels, not sent by the page, so the picture always matches what
// the page shows. A picture that fails never stops a save.
function setPicture_(sh, row, hex) {
  try {
    if (!/^[0-9a-f]{144}$/.test(String(hex))) return;
    const img = SpreadsheetApp.newCellImage().setSourceUrl(iconDataUrl_(String(hex), 4)).setAltTextTitle('Icon').build();
    sh.getRange(row, COL.pic).setValue(img);
    sh.setRowHeight(row, 30);
  } catch (err) { /* the row is saved; only the picture is missing */ }
}

// A 12 x 12 icon as a small PNG, each pixel scale x scale, empty pixels
// see-through. Written by hand because Apps Script has no canvas: an
// indexed PNG with the palette above and uncompressed image data.
function iconDataUrl_(hex, scale) {
  const G = 12, S = G * scale;
  const raw = [];
  for (let y = 0; y < S; y++) {
    raw.push(0); // no filter on this line
    for (let x = 0; x < S; x++) raw.push(parseInt(hex[Math.floor(y / scale) * G + Math.floor(x / scale)], 16) || 0);
  }
  let a = 1, b = 0; // Adler-32, for the zlib wrapper
  raw.forEach((v) => { a = (a + v) % 65521; b = (b + a) % 65521; });
  const n = raw.length; // one stored block holds up to 65535 bytes; 48 x 49 is 2352
  const zlib = [0x78, 0x01, 0x01, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255].concat(raw, [b >> 8, b & 255, a >> 8, a & 255]);
  const be = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  const chunk = (type, data) => {
    const body = type.split('').map((ch) => ch.charCodeAt(0)).concat(data);
    return be(data.length).concat(body, be(crc32_(body)));
  };
  const plte = [];
  PALETTE.forEach((h) => { const t = h || '#ffffff'; plte.push(parseInt(t.slice(1, 3), 16), parseInt(t.slice(3, 5), 16), parseInt(t.slice(5, 7), 16)); });
  const png = [137, 80, 78, 71, 13, 10, 26, 10]
    .concat(chunk('IHDR', be(S).concat(be(S), [8, 3, 0, 0, 0])))
    .concat(chunk('PLTE', plte))
    .concat(chunk('tRNS', [0])) // colour 0 is see-through
    .concat(chunk('IDAT', zlib))
    .concat(chunk('IEND', []));
  return 'data:image/png;base64,' + Utilities.base64Encode(png.map((v) => (v > 127 ? v - 256 : v)));
}
let CRC_TABLE_ = null;
function crc32_(bytes) {
  if (!CRC_TABLE_) {
    CRC_TABLE_ = [];
    for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC_TABLE_.push(c >>> 0); }
  }
  let c = 0xffffffff;
  bytes.forEach((v) => { c = CRC_TABLE_[(c ^ v) & 255] ^ (c >>> 8); });
  return (c ^ 0xffffffff) >>> 0;
}

// Hours a week from the picked times: their minutes, averaged over the
// rotation, in half hours.
function planHours_(cfg, slots) {
  const min = {};
  cfg.slots.forEach((s) => { min[s[0]] = s[3]; });
  const total = slots.reduce((t, id) => t + (min[String(id).split('-')[2]] || 0), 0);
  return Math.round((total / cfg.weeks / 60) * 2) / 2;
}

// The days of the current phase: after the last due date passed, up to the
// next one. With no dates set, everything counts.
function phaseWindow_(cfg) {
  const t = today_();
  let prev = '';
  for (const ph of cfg.phases) {
    if (!ph.due) continue;
    if (ph.due > t) return [prev, ph.due];
    prev = ph.due;
  }
  return [prev, '9999-12-31'];
}
// Hours checked in during the current phase, in half hours.
function doneHours_(cfg, id, visits) {
  const [from, to] = phaseWindow_(cfg);
  const min = (visits || allVisits_()).filter((v) => v.id === id && v.date > from && v.date <= to)
    .reduce((t, v) => t + v.minutes, 0);
  return Math.round((min / 60) * 2) / 2;
}

function readRows_() {
  const sh = answersTab_();
  if (!sh || sh.getLastRow() < 2 || answersOutdated_()) return []; // converted on the next load or save
  const v = (r, col) => r[col - 1];
  return sh.getRange(2, 1, sh.getLastRow() - 1, FIXED.length).getValues()
    .map((r, i) => ({ r: r, row: i + 2 }))
    .filter((x) => v(x.r, COL.prompt) && v(x.r, COL.id))
    .map((x) => ({
      row: x.row, // sheet row, for updating Done h
      prompt: String(v(x.r, COL.prompt)).replace(/^'/, ''),
      parts: String(v(x.r, COL.prompt)).replace(/^'/, '').split(' + '),
      code: cleanCode_(v(x.r, COL.code)),
      estimate: Number(v(x.r, COL.est)) > 0 ? { hours: Number(v(x.r, COL.est)), phase: Number(v(x.r, COL.phase)) === 2 ? 2 : 1 } : null,
      checkbox: String(v(x.r, COL.box)) === '✓',
      slots: String(v(x.r, COL.slots) || '').split(',').filter(Boolean),
      icon: String(v(x.r, COL.icon) || ''),
      id: String(v(x.r, COL.id)),
    }));
}

// What students see on their board: icon, prompt, times and the checkbox.
// Not the row ids. A save finds its row by id, so a student who knew
// someone else's id could overwrite their times.
function studentRows_(rows) {
  return rows.map((r, i) => ({ prompt: r.prompt, icon: r.icon, slots: r.slots, checkbox: r.checkbox, id: 'r' + i }));
}

/* ================================================================
   Visits. A check-in at the lab is one short row: prompt, date, the
   times, and the minutes they count for.
   ================================================================ */

function visitsSheet_() {
  const ss = school_();
  const sh = ss.getSheetByName(VISITS) || ss.insertSheet(VISITS);
  const head = sh.getLastRow() >= 1 ? sh.getRange(1, 1, 1, VISIT_COLS.length).getValues()[0] : [];
  // New, or headed the older, longer way: same columns, so only the look changes.
  if (VISIT_COLS.some((h, i) => String(head[i] || '') !== h)) {
    sh.showColumns(1, sh.getMaxColumns());
    if (sh.getMaxColumns() > VISIT_COLS.length) sh.deleteColumns(VISIT_COLS.length + 1, sh.getMaxColumns() - VISIT_COLS.length);
    sh.getRange(1, 1, 1, VISIT_COLS.length).setValues([VISIT_COLS]).setFontWeight('bold').setNotes([VISIT_NOTES]);
    sh.setFrozenRows(1);
    sh.hideColumns(5, 2); // Slots, ID
    const rows = sh.getMaxRows();
    sh.getRange(1, 1, rows, 4).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
    sh.getRange(2, 2, Math.max(1, rows - 1), 1).setNumberFormat('mmm d');
    sh.getRange(1, 4, rows, 1).setHorizontalAlignment('center');
    [[1, 250], [2, 70], [3, 170], [4, 50]].forEach(([col, w]) => sh.setColumnWidth(col, w));
  }
  return sh;
}

const today_ = () => Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd');

function allVisits_() {
  const sh = school_().getSheetByName(VISITS);
  if (!sh || sh.getLastRow() < 2) return [];
  const tz = tz_();
  return sh.getRange(2, 1, sh.getLastRow() - 1, VISIT_COLS.length).getValues()
    .filter((r) => r[1] instanceof Date && r[5])
    .map((r) => ({ id: String(r[5]), date: Utilities.formatDate(r[1], tz, 'yyyy-MM-dd'),
      minutes: Number(r[3]) || 0, slots: String(r[4] || '').split(',').filter(Boolean) }));
}
// One student's visits, without the id, for their own page.
function readVisits_(id) {
  return allVisits_().filter((v) => v.id === id).map((v) => ({ date: v.date, minutes: v.minutes, slots: v.slots }));
}
// Ids of everyone who has checked in today.
function inToday_() {
  const t = today_();
  const seen = {};
  allVisits_().forEach((v) => { if (v.date === t) seen[v.id] = true; });
  return seen;
}

// A stand-in for a row id that cannot be turned back into it, for the lab
// tablet's picker. The id is what a save uses to find a row, so the
// picker never sees it.
function token_(id) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'lab-time:' + id)
    .slice(0, 8).map((b) => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

// A check-in: who, and which of today's times. By id from the student's own
// phone, or by token from the lab tablet, which works only while the board
// is open to students. A time already logged today is not counted twice.
function checkIn_(d, cfg) {
  const rows = readRows_();
  let row = null;
  if (d.id) row = rows.filter((r) => r.id === String(d.id))[0];
  // A code, typed or scanned from a check-in card.
  else if (d.code) row = rows.filter((r) => r.code === cleanCode_(d.code))[0];
  // A token from the tablet picker, which shows icons, never codes.
  else if (d.who) row = rows.filter((r) => token_(r.id) === String(d.who))[0];
  if (!row) return { ok: false, error: 'unknown' };
  const byKey = {};
  cfg.slots.forEach((s) => { byKey[s[0]] = s; });
  const asked = (Array.isArray(d.slots) ? d.slots : []).map(String).filter((k) => byKey[k]).slice(0, 12);
  if (!asked.length) return { ok: false, error: 'no-times' };

  const today = today_();
  const visits = readVisits_(row.id);
  const done = {};
  visits.filter((v) => v.date === today).forEach((v) => v.slots.forEach((k) => { done[k] = true; }));
  const fresh = asked.filter((k) => !done[k]);
  if (fresh.length) {
    const minutes = fresh.reduce((n, k) => n + byKey[k][3], 0);
    visitsSheet_().appendRow([safe_(row.prompt), new Date(),
      safe_(fresh.map((k) => slotName_(cfg, byKey[k])).join(', ')), minutes, fresh.join(','), row.id]);
    visits.push({ date: today, minutes: minutes, slots: fresh });
    // The student's Done h in Answers follows each check-in.
    school_().getSheetByName(ANSWERS).getRange(row.row, COL.done).setValue(doneHours_(cfg, row.id));
  }
  // Back to the device that checked in only: the student's own prompt, icon,
  // planned times and estimate, for the planned-against-done sentence.
  return { ok: true, prompt: row.prompt, icon: row.icon, slots: row.slots, estimate: row.estimate, visits: visits, added: fresh.length };
}

/* ================================================================
   Helpers
   ================================================================ */

// The page is public, so every field is untrusted. Keep it small and
// keep only slots that exist in this sheet's Settings.
function clean_(d, cfg) {
  if (!d || typeof d !== 'object') throw new Error('bad request');
  const id = String(d.id || '');
  if (!/^[a-z0-9-]{8,40}$/i.test(id)) throw new Error('bad id');
  const prompt = prompt_(d.prompt, cfg);
  if (!prompt) throw new Error('prompt missing');
  // The icon is how a student is recognized, so it is required.
  const icon = String(d.icon || '');
  if (!/^[0-9a-f]{16,400}$/.test(icon) || /^0+$/.test(icon)) throw new Error('icon missing');
  const valid = {};
  allSlotIds_(cfg).forEach((s) => { valid[s] = true; });
  const slots = (Array.isArray(d.slots) ? d.slots : []).map(String).filter((s) => valid[s]).slice(0, 400);
  // The estimate: hours in half-hour steps, and the phase it is for.
  const e = d.estimate || {};
  const hours = Math.round((parseFloat(e.hours) || 0) * 2) / 2;
  const estimate = hours > 0 && hours <= 500 && (e.phase === 1 || e.phase === 2) ? { hours: hours, phase: e.phase } : null;
  return { id: id, prompt: prompt, icon: icon, slots: slots, estimate: estimate, checkbox: !!d.checkbox && !!cfg.checkbox };
}

// A prompt as "laser cutting + protection + mathematical". Each part must
// be on the facilitator's lists, so nothing a student types freely is kept.
// The twist is optional, and ignored if the school has no twists.
function prompt_(p, cfg) {
  if (!p || typeof p !== 'object') return '';
  const pick = (v, list) => list.filter((x) => x.toLowerCase() === String(v || '').trim().toLowerCase())[0] || '';
  const technique = pick(p.technique, cfg.prompts.techniques);
  const theme = pick(p.theme, cfg.prompts.themes);
  const twist = pick(p.twist, cfg.prompts.twists);
  if (!technique || !theme) return '';
  return [technique, theme].concat(twist ? [twist] : []).join(' + ');
}

// Codes. Stored as six characters ("K7P2QX"), shown with a dash
// ("K7P-2QX"). Typed codes are read without dashes or spaces, any case.
const cleanCode_ = (v) => { const t = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-Z0-9]{6}$/.test(t) ? t : ''; };
function codesIn_(sheet) {
  const taken = {};
  if (sheet.getLastRow() > 1) sheet.getRange(2, COL.code, sheet.getLastRow() - 1, 1).getValues().forEach((r) => { const k = cleanCode_(r[0]); if (k) taken[k] = true; });
  return taken;
}
function newCode_(taken) {
  for (;;) {
    let c = '';
    for (let i = 0; i < 6; i++) c += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    if (!taken[c]) return c;
  }
}

// A cell starting with = + - @ would run as a formula in Sheets.
// The apostrophe keeps it plain text.
function safe_(v) {
  const s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
