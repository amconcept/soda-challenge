/**
 * SOD+A Registering Hours · the one script
 *
 * Students log the hours they spend on the SOD+A Challenge in creative
 * spaces: a lab, a makerspace, a studio. (Called Lab Time until
 * 2026-11-29.)
 *
 * One script, owned by SOD+A, serves every school. It lives in SOD+A's
 * control sheet, whose Schools tab lists each school and its Google Sheet.
 * Only sheets on that list are ever opened, so this script cannot be
 * pointed at anything else.
 *
 * Adding a school (control sheet menu, Registering Hours, Add a school) makes the
 * school's sheet, shares it with the facilitator and emails them the steps.
 * The facilitator fills in the Settings tab and pastes the sheet's link on
 * sodachallenge.org/hours. No Apps Script, no deploying, for them.
 *
 * A school's sheet. The sheet is the parent: the facilitator can change
 * anything in it, and the website follows.
 *   Settings tab   the school's links, group name, teacher key, weeks,
 *                  days, time slots with minutes, checkbox question, phase
 *                  dates, and whether students see the board and the map
 *   Students tab   one row per student, added by the facilitator: up to
 *                  three prompts, typed or pasted from a Rando Calrissian
 *                  report. This script gives each row a code; the student
 *                  adds their icon, times and estimate from the website.
 *   Visits tab     one row per visit a student registers
 *
 * Students are known by an icon they draw and the prompts their teacher
 * gave them. No names or personal information anywhere, and students type
 * nothing but their code and an estimate.
 *
 * Setup for SOD+A is in apps-script/hours/SETUP.md.
 */

// The control sheet's list of schools. Only these sheets are opened.
const SCHOOLS = 'Schools';
const SCHOOL_COLS = ['School', 'City', 'Latitude', 'Longitude', 'Sheet', 'Facilitator', 'Added'];
const SITE = 'https://sodachallenge.org/hours/';
// Student codes: six characters that are hard to misread (no 0, O, 1, I, L).
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const SETTINGS = 'Settings';
const STUDENTS = 'Students';
const OLD_ANSWERS = 'Answers'; // the tab's name before teachers set prompts
const PROMPTS = 'Prompts';     // the school's prompt lists, one per cell, for dropdowns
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
  'student link': 'For students: icon, times, hours',
  'teacher page': 'Yours. Signs you in: keep it private',
  'group name': 'On the student page',
  'teacher key': 'Opens your team board',
  'weeks': '1 to 4, for a rotating timetable',
  'days': 'Separated by commas',
  'checkbox question': 'Empty hides it',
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
};

// Settings added after the first version, in the order they appear in the
// tab. A sheet made before any of them gets the missing rows on its next
// load (upgradeSettings_), so every facilitator finds them in one place.
// (Techniques, Themes and Twists lists were here until teachers set each
// student's prompts in the Students tab. Rows left in older sheets are
// ignored.)
const ADDED_ROWS = [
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

// Students: one short row per student, the facilitator's roster. The
// facilitator fills the three Prompt columns (typed, or pasted from a
// Rando Calrissian report); everything else is written by this script.
// The first column is the student's icon as a picture, so a row is
// recognised at a glance, the way the student is on the board. Numbers
// rather than sentences, short headers with notes. The last four columns
// are for the page and stay hidden; Pixels is the icon as the page
// stores it. No name column: names must never go in a sheet SOD+A holds.
const FIXED = ['Icon', 'Prompt 1', 'Prompt 2', 'Prompt 3', 'Code', 'Plan h/wk', 'Estimate h', 'Done h', '✓', 'Updated', 'Phase', 'Slots', 'Pixels', 'ID'];
const FIXED_NOTES = [
  'The icon the student drew. Empty until they do.',
  'Yours to fill in: up to three prompts per student, typed or pasted from a Rando Calrissian report.',
  'Optional.',
  'Optional.',
  "Made by the script when the row has a prompt. The student's key: print it from your team board.",
  'Hours a week from the times they picked.',
  "The student's own guess at the hours their plan needs, for the current phase.",
  'Hours registered during the current phase.',
  '', // set from the checkbox question in Settings
  'Last saved by the student.',
  'The phase the estimate is for.', 'For the page.', 'For the page.', 'For the page.',
];
const COL = { pic: 1, p1: 2, p2: 3, p3: 4, code: 5, plan: 6, est: 7, done: 8, box: 9, updated: 10, phase: 11, slots: 12, icon: 13, id: 14 };
const VISIBLE = 10; // columns after this are hidden

// The pages' palette, in the same order (public/shared/icons.js). An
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
  SpreadsheetApp.getUi().createMenu('Registering Hours')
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
    const ss = SpreadsheetApp.create('SOD+A Registering Hours · ' + name);
    SS = ss;
    setSetting_('Group name', name);
    const key = setSetting_('Teacher key', newCode_({}).toLowerCase());
    setSetting_('Teacher page', teacherLink_(ss, key));
    studentsSheet_(readSettings_()); // ready for students
    const blank = ss.getSheetByName('Sheet1');
    if (blank) ss.deleteSheet(blank);
    if (email) ss.addEditor(email);
    const [lat, lon] = geocode_(city);
    schoolsTab_().appendRow([name, city, lat, lon, ss.getUrl(), email, new Date()]);
    if (email) MailApp.sendEmail({ to: email, subject: 'SOD+A Registering Hours for ' + name, body: welcome_(name, ss, key) });
    ui.alert('Added ' + name,
      (email ? 'The sheet is shared with ' + email + ' and the links are on their way.' : 'Share the sheet with the facilitator.') +
      (lat === '' ? ' The city was not found, so type its latitude and longitude in the Schools tab.' : '') + '\n\n' + links_(ss, key).join('\n'),
      ui.ButtonSet.OK);
  } catch (err) {
    if (String(err && err.message) !== 'cancelled') ui.alert('Could not add the school', String((err && err.message) || err), ui.ButtonSet.OK);
  }
}

// A sheet made before the one script, like LCC's first sheet.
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
    const link = ask("The school's sheet link");
    const id = sheetId_(link);
    if (!id) throw new Error('That is not a Google Sheet link.');
    if (schools_().some((x) => x.id === id)) throw new Error('That sheet is already in the Schools tab.');
    const ss = SpreadsheetApp.openById(id); // fails if this account cannot edit it
    const name = ask('School name, as students will see it');
    if (!name) return;
    const city = ask('City, for the SOD+A map');
    SS = ss;
    upgradeSettings_(); // the links rows, if the sheet is older than them
    if (!readSettings_().key) setSetting_('Teacher key', newCode_({}).toLowerCase());
    const key = readSettings_().key;
    setSetting_('Teacher page', teacherLink_(ss, key));
    const [lat, lon] = geocode_(city);
    schoolsTab_().appendRow([name, city, lat, lon, ss.getUrl(), '', new Date()]);
    ui.alert('Added ' + name, links_(ss, key).join('\n') +
      (lat === '' ? '\n\nThe city was not found, so type its latitude and longitude in the Schools tab.' : ''), ui.ButtonSet.OK);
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

// The school's two links: the teacher page, where everything happens, and
// the student link.
const studentLink_ = (ss) => SITE + '?s=' + ss.getId();
// The teacher page link carries the teacher key, so one click from the
// email signs the teacher in (Alec's choice). The page keeps the key on
// that device and takes it out of the address bar.
const teacherLink_ = (ss, key) => SITE + '?s=' + ss.getId() + (key ? '&key=' + encodeURIComponent(key) : '&team');
const links_ = (ss, key) => ['Your teacher page: ' + teacherLink_(ss, key), 'Student link: ' + studentLink_(ss), 'The sheet: ' + ss.getUrl()];

function welcome_(name, ss, key) {
  return [
    'Hello,',
    '',
    'Here is Registering Hours for ' + name + ', for the SOD+A Challenge.',
    '',
    'Students log the hours they spend on the challenge. You do not need a Google account to use the pages below. Nobody at the school signs in to Google.',
    '',
    'Your teacher page: ' + teacherLink_(ss, key),
    'This is where you set up the group. Keep this link to yourself. It signs you in.',
    '',
    'Student link: ' + studentLink_(ss),
    'Give this to students. They draw an icon, see the prompts you gave them, and pick their times. They cannot register hours from this link.',
    '',
    'How a student registers hours',
    'Only in the lab, on a tablet you have opened.',
    '1. On your teacher page, check Settings: the time slots and the phase dates.',
    '2. Add each student with up to three prompts. Load them from a Rando Calrissian report, or type them.',
    '3. Print a code card for each student.',
    '4. On the lab tablet, open Student login from your teacher page. It asks for your teacher key once, then remembers it.',
    '5. When a student is there, they tap their icon, type their code, or scan their card. They choose the times they are there for, and tap Register. The tablet returns to the icons for the next student.',
    'A phone cannot register hours. You can register a student yourself, the same way, on your own device.',
    '',
    'What is stored',
    'No student names. A student is an icon they draw, the prompts you gave them, and a code. The hours are kept with those.',
    'All of that is in a Google Sheet held by SOD+A: ' + ss.getUrl(),
    'You can open the sheet, and you do not have to. Opening it is the only step that needs a Google account. SOD+A\'s account can edit the sheet. That is how the pages save.',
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
        icons = readRows_().filter((r) => here[r.id] && r.icon).map((r) => ({ icon: r.icon, prompt: r.prompt }));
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
    if (studentsOutdated_()) {
      const lock = LockService.getScriptLock();
      if (lock.tryLock(5000)) { try { studentsSheet_(cfg); } finally { lock.releaseLock(); } }
    }
    // The teacher page link in Settings follows the key, if the teacher changed it.
    if (cfg.key && cfg.teacherPage !== teacherLink_(SS, cfg.key)) setSetting_('Teacher page', teacherLink_(SS, cfg.key));
    const editable = editableSettings_(cfg); // before the group name falls back to the school's
    if (!cfg.group) cfg.group = SCHOOL.name;
    const pub = publicConfig_(cfg);

    // The teacher page. Only with the teacher key from the Settings tab.
    if (p.key != null && p['in'] == null) {
      const refused = keyRefused_(p.key, cfg);
      if (refused) return json_({ ok: false, error: refused });
      // Rows the facilitator has just added get their codes here, so the
      // board can print them.
      const lock = LockService.getScriptLock();
      if (lock.tryLock(5000)) { try { giveCodes_(); } finally { lock.releaseLock(); } }
      const rows = readRows_();
      const here = inToday_();
      return json_({ ok: true, config: pub, rows: rows, today: rows.filter((r) => here[r.id]).map((r) => r.id),
        settings: editable, prompts: promptLists_(), sheetUrl: SS.getUrl(), school: SCHOOL.name });
    }
    // Student board. Only when the Settings tab says Yes.
    if (p.board != null) {
      if (!cfg.studentBoard) return json_({ ok: false, error: 'board-off' });
      const rows = readRows_();
      const here = inToday_();
      return json_({ ok: true, config: pub, rows: studentRows_(rows),
        today: rows.map((r, i) => (here[r.id] ? 'r' + i : '')).filter(Boolean) });
    }
    // One student's own row, from their code: Load my settings, their
    // phone, registering hours. The code is the key, so it returns the row.
    if (p.code != null) {
      const code = cleanCode_(p.code);
      const row = code ? readRows_().filter((r) => r.code === code)[0] : null;
      if (!row) return json_({ ok: false, error: 'unknown-code' });
      return json_({ ok: true, config: pub, visits: readVisits_(row.id), id: row.id, code: row.code,
        row: { prompt: row.prompt, parts: row.parts, icon: row.icon, slots: row.slots, checkbox: row.checkbox, estimate: row.estimate } });
    }
    // Student login's picker: icons and prompts, with tokens instead of ids.
    // Only with the teacher key, since student login registers hours, and
    // icons only when the board is open to students, since they show the
    // group. Codes and keytags work either way.
    if (p['in'] != null) {
      const refused = keyRefused_(p.key, cfg);
      if (refused) return json_({ ok: false, error: refused });
      if (!cfg.studentBoard) return json_({ ok: false, error: 'board-off', config: pub });
      const here = inToday_();
      return json_({ ok: true, config: pub, roster: readRows_().filter((r) => r.icon).map((r) => ({
        who: token_(r.id), prompt: r.prompt, icon: r.icon, slots: r.slots, here: !!here[r.id] })) });
    }
    // Form settings. Never includes the teacher key itself.
    return json_({ ok: true, config: pub, hasKey: !!cfg.key, school: SCHOOL.name });
  } catch (err) {
    return json_({ ok: false, error: publicError_(err) });
  }
}

/** Students save here: their icon, times and estimate, into the row their
 *  facilitator made. Found by their code; the prompts are the
 *  facilitator's and never change from here. */
function doPost(e) {
  // The lock stops two saves at the same moment from writing over each other.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse(e.postData.contents);
    if (!openSchool_((e.parameter && e.parameter.s) || (body && body.s))) return json_({ ok: false, error: 'not-a-school' });
    const cfg = readSettings_();
    const sheet = studentsSheet_(cfg); // also converts an older tab
    // From the team board, with the teacher key: students added from a
    // Rando Calrissian report (prompts only; the page drops the names),
    // and the report's prompt lists.
    const teacher = { addStudents: addStudents_, setPrompts: setPrompts_, saveStudent: saveStudent_, removeStudent: removeStudent_, saveSettings: saveSettings_, saveChanges: saveChanges_ };
    if (body && teacher[body.action]) {
      const refused = keyRefused_(body.key, cfg);
      if (refused) return json_({ ok: false, error: refused });
      return json_(teacher[body.action](body, sheet));
    }
    if (body && body.action === 'checkin') {
      // Hours are registered only in person, in the creative space, or by
      // the teacher (Alec): a device the teacher unlocked with the key.
      const refused = keyRefused_(body.key, cfg);
      return json_(refused ? { ok: false, error: refused } : checkIn_(body, cfg));
    }
    const entry = clean_(body, cfg);
    const row = readRows_().filter((r) => r.code === entry.code)[0];
    if (!row) return json_({ ok: false, error: 'unknown-code' });
    const est = entry.estimate;
    // Plan h/wk through Pixels: the columns the student's page owns.
    sheet.getRange(row.row, COL.plan, 1, COL.icon - COL.plan + 1).setValues([[
      planHours_(cfg, entry.slots), est ? est.hours : '', doneHours_(cfg, row.id), entry.checkbox ? '✓' : '',
      new Date(), est ? est.phase : '', entry.slots.join(','), entry.icon]]);
    setPicture_(sheet, row.row, entry.icon);
    sheet.getRange(1, COL.box).setNote(cfg.checkbox || 'The checkbox question in Settings.');
    return json_({ ok: true, code: row.code });
  } catch (err) {
    return json_({ ok: false, error: publicError_(err) });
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
    ['Registering Hours settings', '', ''],
  ].concat(linkRows_(ss), [
    ['Group name', DEFAULTS.group, hint_('Group name')],
    ['Teacher key', DEFAULTS.key, hint_('Teacher key')],
    ['Weeks', DEFAULTS.weeks, hint_('Weeks')],
    ['Days', DEFAULTS.days, hint_('Days')],
    ['Checkbox question', DEFAULTS.checkbox, hint_('Checkbox question')],
  ], ADDED_ROWS, [['', '', '']]);
  const rows = top.map((r) => [r[0], r[1], r[2], ''])
    .concat([SLOT_HEAD], DEFAULTS.slots.map((s) => [s[0], s[1], s[2], '']));
  const head = top.length + 1; // the Time slot row
  sh.getRange('B:B').setNumberFormat('@'); // plain text, so "8:15" stays "8:15"
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
  dateCells_(sh);
  choiceCells_(sh);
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

// The links, at the top of Settings, so a facilitator who loses the email
// still has them. Written by the script; the website doesn't read them.
const linkRows_ = (ss) => [
  ['Student link', studentLink_(ss), hint_('Student link')],
  ['Teacher page', teacherLink_(ss, ''), hint_('Teacher page')], // the key goes in once there is one
];
// Sets one setting by its label. Returns the value.
function setSetting_(label, value) {
  const sh = settingsSheet_();
  const labels = sh.getDataRange().getDisplayValues().map((r) => String(r[0]).trim().toLowerCase());
  const at = labels.indexOf(label.toLowerCase());
  if (at >= 0) sh.getRange(at + 1, 2).setValue(value);
  return value;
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
    // The links go just under the title.
    if (labels.indexOf('student link') < 0) {
      sh.insertRowsBefore(2, 2);
      sh.getRange(2, 1, 2, 3).setValues(linkRows_(school_())).setFontWeight('normal');
      sh.getRange(2, 3, 2, 1).setFontColor('#777777');
      values = sh.getDataRange().getDisplayValues();
      labels = values.map((r) => String(r[0]).trim().toLowerCase());
    }
    // The team board became the teacher page.
    if (labels.indexOf('team board') >= 0 && labels.indexOf('teacher page') < 0) {
      sh.getRange(labels.indexOf('team board') + 1, 1).setValue('Teacher page');
      values = sh.getDataRange().getDisplayValues();
      labels = values.map((r) => String(r[0]).trim().toLowerCase());
    }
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
    choiceCells_(sh);
  } finally {
    lock.releaseLock();
  }
}

// Settings with a fixed set of answers are dropdowns, so nothing has to be
// typed a particular way: Yes or No for the two switches, 1 to 4 weeks.
const CHOICES = { 'students see the board': ['Yes', 'No'], 'show on the sod+a map': ['Yes', 'No'], 'weeks': ['1', '2', '3', '4'] };
function choiceCells_(sh) {
  const labels = sh.getDataRange().getDisplayValues().map((r) => String(r[0]).trim().toLowerCase());
  Object.keys(CHOICES).forEach((label) => {
    const at = labels.indexOf(label);
    if (at < 0) return;
    sh.getRange(at + 1, 2).setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(CHOICES[label], true).setAllowInvalid(false).setHelpText('Pick from the list.').build());
  });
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
  const needsUpgrade = i < values.length && (staleHints || plainDates || !('student link' in map) || !('teacher page' in map) ||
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
    teacherPage: String(map['teacher page'] || ''), // the link in Settings, kept in step with the key
    weeks: weeks,
    days: days,
    slots: slots.length ? slots : DEFAULTS.slots.map((s) => [slotKey_(s[0], s[1]), s[0], s[1]].concat(slotTimes_(s[2], s[1]))),
    checkbox: String(map['checkbox question'] || '').slice(0, 120),
    // Yes, or a ticked checkbox if the facilitator turned the cell into one.
    studentBoard: yes_(map['students see the board']),
    onMap: yes_(map['show on the sod+a map']),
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
    studentBoard: cfg.studentBoard, phases: cfg.phases, onMap: cfg.onMap,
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

const studentsTab_ = () => school_().getSheetByName(STUDENTS) || school_().getSheetByName(OLD_ANSWERS);
function studentsOutdated_() {
  const sh = studentsTab_();
  return !!sh && (sh.getName() !== STUDENTS || (sh.getLastRow() >= 1 && !sameHeader_(sh.getRange(1, 1, 1, FIXED.length).getValues()[0])));
}

// The Students tab with the current columns. A tab from an earlier version
// (Answers, where students picked one prompt from lists) is converted in
// place by column name: its prompt is split into Prompt 1 to 3, and codes,
// icons, times and estimates carry over. Only a tab with no prompts at all
// (from the initials version) can't be converted; it is renamed and kept.
// Call inside the script lock.
function studentsSheet_(cfg) {
  const ss = school_();
  let sh = studentsTab_();
  if (sh && studentsOutdated_()) {
    const all = sh.getDataRange().getValues();
    const head = all[0].map(String);
    const at = (...names) => { for (const n of names) { const i = head.indexOf(n); if (i >= 0) return i; } return -1; };
    const c = {
      p1: at('Prompt 1'), p2: at('Prompt 2'), p3: at('Prompt 3'), prompt: at('Prompt'), code: at('Code'),
      est: at('Estimate h', 'Estimate (hours)'), phase: at('Phase', 'Estimate for'), box: at('✓', 'Checkbox'),
      updated: at('Updated'), slots: at('Slots'), icon: at('Pixels', 'Icon'), id: at('ID'),
    };
    if (c.p1 < 0 && c.prompt < 0) {
      let name = 'Answers before update', n = 2;
      while (ss.getSheetByName(name)) name = 'Answers before update ' + n++;
      sh.setName(name);
      sh = null;
    } else {
      const get = (r, i) => (i >= 0 ? r[i] : '');
      const visits = allVisits_();
      const rows = all.slice(1).map((r) => {
        const parts = c.p1 >= 0 ? [get(r, c.p1), get(r, c.p2), get(r, c.p3)]
          : String(get(r, c.prompt) || '').replace(/^'/, '').split(' + ');
        const prompts = [0, 1, 2].map((k) => String(parts[k] || '').trim());
        const slots = String(get(r, c.slots) || '').split(',').filter(Boolean);
        const est = Number(get(r, c.est)) || '';
        const id = String(get(r, c.id) || '');
        // The picture column held the pixels in one older version.
        const icon = /^[0-9a-f]{144,169}$/.test(String(get(r, c.icon))) ? String(get(r, c.icon)) : '';
        return [''].concat(prompts.map(safe_), [sheetCode_(cleanCode_(get(r, c.code))), planHours_(cfg, slots), est,
          id ? doneHours_(cfg, id, visits) : '', /yes|✓/i.test(String(get(r, c.box))) ? '✓' : '', get(r, c.updated),
          est ? (/2/.test(String(get(r, c.phase))) ? 2 : 1) : '', slots.join(','), icon, id]);
      }).filter((r) => r[1] || r[2] || r[3]);
      sh.clear();
      sh.setName(STUDENTS);
      sh.getRange(1, 1, 1, FIXED.length).setValues([FIXED]);
      if (rows.length) sh.getRange(2, 1, rows.length, FIXED.length).setValues(rows);
      rows.forEach((r, i) => setPicture_(sh, i + 2, r[COL.icon - 1]));
      styleStudents_(sh, cfg);
      giveCodes_();
    }
  }
  if (!sh) {
    sh = ss.insertSheet(STUDENTS);
    sh.getRange(1, 1, 1, FIXED.length).setValues([FIXED]);
    styleStudents_(sh, cfg);
  }
  return sh;
}

// A student's prompts from their three cells, however they were typed:
// one per cell, or all in one cell separated by commas, semicolons, "+"
// or new lines. Alec: a sheet that fails on the wrong format isn't simple
// enough. Up to three, each kept short.
function splitPrompts_(cells) {
  return cells.map((c) => String(c == null ? '' : c).replace(/^'/, ''))
    .join('\n').split(/[,;+|\n]+/).map((x) => x.replace(/\s+/g, ' ').trim().slice(0, 60)).filter(Boolean).slice(0, 3);
}

// Students added from the team board, from a Rando Calrissian report. The
// page has dropped the names already: only prompts arrive, at most 200
// students at a time. Returns their codes, in order, so the teacher's own
// computer can match codes to names; nothing here ever sees a name.
function addStudents_(d, sh) {
  const rows = (Array.isArray(d.rows) ? d.rows : []).slice(0, 200)
    .map((r) => splitPrompts_(Array.isArray(r) ? r.slice(0, 3) : [r]))
    .filter((ps) => ps.length);
  if (!rows.length) return { ok: false, error: 'no-students' };
  const start = sh.getLastRow() + 1;
  sh.getRange(start, 1, rows.length, FIXED.length).setValues(rows.map((ps) => {
    const r = FIXED.map(() => '');
    ps.forEach((x, k) => { r[COL.p1 - 1 + k] = safe_(x); });
    return r;
  }));
  giveCodes_();
  return { ok: true, codes: sh.getRange(start, COL.code, rows.length, 1).getValues().map((r) => cleanCode_(r[0])) };
}

// The teacher page's Save changes. Writes the prompts on the page, then
// redraws every icon picture from the pixels already stored, so a student
// who redrew their icon shows up in the first column.
function saveChanges_(d, sh) {
  const byCode = {};
  readRows_().forEach((r) => { byCode[r.code] = r; });
  (Array.isArray(d.students) ? d.students : []).forEach((s) => {
    const row = byCode[cleanCode_(s.code)];
    if (!row) return;
    const ps = splitPrompts_(Array.isArray(s.prompts) ? s.prompts.slice(0, 3) : []);
    if (!ps.length) return;
    sh.getRange(row.row, COL.p1, 1, 3).setValues([[0, 1, 2].map((k) => safe_(ps[k] || ''))]);
  });
  Object.keys(byCode).forEach((code) => {
    const row = byCode[code];
    if (row.icon) setPicture_(sh, row.row, row.icon);
  });
  return { ok: true };
}

// One student's prompts, changed on the teacher page. Found by code.
function saveStudent_(d, sh) {
  const row = readRows_().filter((r) => r.code === cleanCode_(d.code))[0];
  if (!row) return { ok: false, error: 'unknown-code' };
  const ps = splitPrompts_(Array.isArray(d.prompts) ? d.prompts.slice(0, 3) : []);
  if (!ps.length) return { ok: false, error: 'prompt missing' };
  sh.getRange(row.row, COL.p1, 1, 3).setValues([[0, 1, 2].map((k) => safe_(ps[k] || ''))]);
  return { ok: true, prompt: ps.join(' + ') };
}
// A student taken off the list, from the teacher page. Their visits stay
// in the Visits tab, so the school's hours still add up.
function removeStudent_(d, sh) {
  const row = readRows_().filter((r) => r.code === cleanCode_(d.code))[0];
  if (!row) return { ok: false, error: 'unknown-code' };
  sh.deleteRow(row.row);
  return { ok: true };
}

// The settings the teacher page shows as a form, as they are in the sheet.
function editableSettings_(cfg) {
  return {
    group: cfg.group, weeks: cfg.weeks, days: cfg.days.map((d) => d[1]), checkbox: cfg.checkbox,
    studentBoard: cfg.studentBoard, onMap: cfg.onMap,
    phases: cfg.phases.map((ph) => ({ due: ph.due, lost: ph.lost })),
    slots: cfg.slots.map((s) => [s[1], s[2], s[3]]), // name, time, minutes
  };
}
// The teacher page's form, written back to the Settings tab by label, so a
// facilitator who prefers the sheet sees the same values there. Every
// field is checked here: the page is public.
function saveSettings_(d) {
  const text = (v, n) => safe_(String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n));
  setSetting_('Group name', text(d.group, 60));
  setSetting_('Weeks', String(Math.max(1, Math.min(4, parseInt(d.weeks, 10) || 1))));
  const days = (Array.isArray(d.days) ? d.days : []).map((x) => text(x, 12)).filter(Boolean).slice(0, 7);
  if (days.length) setSetting_('Days', days.join(', '));
  setSetting_('Checkbox question', text(d.checkbox, 120));
  setSetting_('Students see the board', d.studentBoard ? 'Yes' : 'No');
  setSetting_('Show on the SOD+A map', d.onMap ? 'Yes' : 'No');
  const ph = Array.isArray(d.phases) ? d.phases : [];
  [['Phase 1 due', 'School days lost before Phase 1'], ['Phase 2 due', 'School days lost in Phase 2']].forEach(([due, lost], i) => {
    const x = ph[i] || {};
    setSetting_(due, /^\d{4}-\d{2}-\d{2}$/.test(String(x.due)) ? String(x.due) : ''); // a date cell makes it a date
    setSetting_(lost, String(Math.max(0, Math.min(200, Math.round(Number(x.lost) || 0)))));
  });
  // The time slots, rewritten under the Time slot heading. A renamed slot
  // starts empty for students, as in the sheet.
  const slots = (Array.isArray(d.slots) ? d.slots : []).map((x) => (Array.isArray(x) ? x : []))
    .map((x) => [text(x[0], 40), text(x[1], 40), VISIT_MINUTES.indexOf(String(x[2])) >= 0 ? String(x[2]) : ''])
    .filter((x) => x[0]).slice(0, 12);
  if (slots.length) {
    const sh = settingsSheet_();
    const labels = sh.getDataRange().getDisplayValues().map((r) => String(r[0]).trim().toLowerCase());
    const head = labels.indexOf(SLOT_HEAD[0].toLowerCase()) + 1;
    if (head > 0) {
      const n = Math.max(slots.length, sh.getLastRow() - head);
      sh.getRange(head + 1, 1, n, 3).setValues(Array.from({ length: n }, (_, i) => slots[i] || ['', '', '']));
    }
  }
  return { ok: true };
}
// The Prompts tab's lists, for suggestions on the teacher page.
function promptLists_() {
  const sh = school_().getSheetByName(PROMPTS);
  if (!sh || sh.getLastRow() < 1) return null;
  const v = sh.getDataRange().getDisplayValues();
  return { labels: (v[0] || []).slice(0, 3), lists: [0, 1, 2].map((k) => v.slice(1).map((r) => String(r[k] || '').trim()).filter(Boolean)) };
}

// The prompt lists, one word or phrase per cell, in a Prompts tab: from a
// Rando Calrissian setup, or typed there. The Students tab's prompt
// columns offer them as dropdowns, so a facilitator picks rather than
// types. Other words are still allowed, since a report's prompts don't
// always match the current lists.
function setPrompts_(d) {
  const labels = [0, 1, 2].map((k) => String(((d.labels || [])[k]) || '').trim().slice(0, 30));
  const lists = [0, 1, 2].map((k) => {
    const seen = {};
    return (Array.isArray((d.lists || [])[k]) ? d.lists[k] : []).map((x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 60))
      .filter((x) => x && !seen[x.toLowerCase()] && (seen[x.toLowerCase()] = true)).slice(0, 200);
  });
  if (!lists.some((l) => l.length)) return { ok: false, error: 'no-prompts' };
  const ss = school_();
  const sh = ss.getSheetByName(PROMPTS) || ss.insertSheet(PROMPTS);
  sh.clear();
  const head = labels.map((l, k) => 'Prompt ' + (k + 1) + (l ? ' · ' + l : ''));
  const n = Math.max.apply(null, lists.map((l) => l.length));
  const rows = [head].concat(Array.from({ length: n }, (_, i) => lists.map((l) => safe_(l[i] || ''))));
  sh.getRange(1, 1, rows.length, 3).setValues(rows);
  sh.getRange(1, 1, 1, 3).setFontWeight('bold');
  sh.setFrozenRows(1);
  [1, 2, 3].forEach((c) => sh.setColumnWidth(c, 200));
  const st = ss.getSheetByName(STUDENTS);
  if (st) head.forEach((h, k) => st.getRange(1, COL.p1 + k).setNote(h + '. Pick from the dropdown, or type your own.'));
  promptDropdowns_();
  return { ok: true, counts: lists.map((l) => l.length) };
}
function promptDropdowns_() {
  const ss = school_();
  const p = ss.getSheetByName(PROMPTS), st = ss.getSheetByName(STUDENTS);
  if (!p || !st) return;
  const rows = Math.max(1, st.getMaxRows() - 1);
  [0, 1, 2].forEach((k) => {
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInRange(p.getRange(2, k + 1, Math.max(1, p.getMaxRows() - 1), 1), true)
      .setAllowInvalid(true)
      .setHelpText('From your Prompts tab, or type your own.')
      .build();
    st.getRange(2, COL.p1 + k, rows, 1).setDataValidation(rule);
  });
}

// A code and an id for every row with a prompt that doesn't have them yet:
// rows the facilitator has just typed or pasted. Codes are unique within
// the school and never change once given. Call inside the script lock.
function giveCodes_() {
  const sh = school_().getSheetByName(STUDENTS);
  if (!sh || sh.getLastRow() < 2) return;
  const n = sh.getLastRow() - 1;
  const prompts = sh.getRange(2, COL.p1, n, 3).getDisplayValues();
  const codes = sh.getRange(2, COL.code, n, 1).getValues();
  const ids = sh.getRange(2, COL.id, n, 1).getValues();
  const taken = {};
  codes.forEach((r) => { const k = cleanCode_(r[0]); if (k) taken[k] = true; });
  let changed = false, tidied = false;
  prompts.forEach((p, i) => {
    if (!p.some((x) => String(x).trim())) return;
    // "air, embroidery, motion" in one cell becomes three cells.
    const ps = splitPrompts_(p);
    const tidy = [0, 1, 2].map((k) => ps[k] || '');
    if (tidy.some((x, k) => x !== String(p[k]).replace(/^'/, '').trim())) { prompts[i] = tidy.map(safe_); tidied = true; }
    if (!cleanCode_(codes[i][0])) { const c = newCode_(taken); taken[c] = true; codes[i][0] = sheetCode_(c); changed = true; }
    if (!String(ids[i][0])) { ids[i][0] = Utilities.getUuid(); changed = true; }
  });
  // Codes given before the sheet showed the dash get it now.
  codes.forEach((r) => { const k = cleanCode_(r[0]); if (k && r[0] !== sheetCode_(k)) { r[0] = sheetCode_(k); changed = true; } });
  if (tidied) sh.getRange(2, COL.p1, n, 3).setValues(prompts);
  if (!changed) return;
  // Plain text, so Sheets never reads a code as a date or a number.
  sh.getRange(2, COL.code, n, 1).setNumberFormat('@').setValues(codes);
  sh.getRange(2, COL.id, n, 1).setValues(ids);
}

// Narrow, short and readable: no extra columns, cells clipped rather than
// wrapped, numbers centred, dates as "Nov 26", notes on the headers.
function styleStudents_(sh, cfg) {
  sh.showColumns(1, sh.getMaxColumns());
  if (sh.getMaxColumns() > FIXED.length) sh.deleteColumns(FIXED.length + 1, sh.getMaxColumns() - FIXED.length);
  const notes = FIXED_NOTES.slice();
  notes[COL.box - 1] = (cfg && cfg.checkbox) || 'The checkbox question in Settings.';
  sh.getRange(1, 1, 1, FIXED.length).setFontWeight('bold').setNotes([notes]);
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2); // icon and first prompt stay in view
  sh.hideColumns(VISIBLE + 1, FIXED.length - VISIBLE);
  const rows = sh.getMaxRows();
  sh.getRange(1, 1, rows, VISIBLE).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.getRange(1, COL.plan, rows, COL.box - COL.plan + 1).setHorizontalAlignment('center');
  sh.getRange(2, COL.updated, Math.max(1, rows - 1), 1).setNumberFormat('mmm d');
  sh.getRange(1, COL.p1, rows, 3).setNumberFormat('@'); // prompts stay as typed
  sh.getRange(1, COL.code, rows, 1).setNumberFormat('@'); // K7P-2QX stays as written
  [[COL.pic, 36], [COL.p1, 150], [COL.p2, 150], [COL.p3, 150], [COL.code, 80], [COL.plan, 76], [COL.est, 84], [COL.done, 64], [COL.box, 36], [COL.updated, 70]]
    .forEach(([col, w]) => sh.setColumnWidth(col, w));
}

// The icon as a picture in its row's first cell. Made here from the
// stored pixels, not sent by the page, so the picture always matches what
// the page shows. A picture that fails never stops a save.
function setPicture_(sh, row, hex) {
  try {
    const src = iconHex_(hex);
    if (!src) return;
    const cell = sh.getRange(row, COL.pic);
    // Sheets keeps the first image in a cell. Clear it or a redrawn icon
    // never replaces the picture, even though the pixels were saved.
    cell.clearContent();
    SpreadsheetApp.flush();
    const img = SpreadsheetApp.newCellImage().setSourceUrl(iconDataUrl_(src, 4)).setAltTextTitle('Icon').build();
    cell.setValue(img);
    sh.setRowHeight(row, 30);
  } catch (err) { /* the row is saved; only the picture is missing */ }
}

// 13 x 13, or a 12 x 12 icon placed in the top-left. Empty if neither.
function iconHex_(hex) {
  const s = String(hex || '');
  if (!/^[0-9a-f]+$/.test(s)) return '';
  if (s.length === 169) return s;
  if (s.length !== 144) return '';
  let out = '';
  for (let y = 0; y < 12; y++) out += s.slice(y * 12, y * 12 + 12) + '0';
  return out + '0000000000000';
}
// A 13 x 13 icon as a small PNG, each pixel scale x scale, empty pixels
// see-through. Written by hand because Apps Script has no canvas: an
// indexed PNG with the palette above and uncompressed image data.
function iconDataUrl_(hex, scale) {
  const G = 13, S = G * scale;
  const raw = [];
  for (let y = 0; y < S; y++) {
    raw.push(0); // no filter on this line
    for (let x = 0; x < S; x++) raw.push(parseInt(hex[Math.floor(y / scale) * G + Math.floor(x / scale)], 16) || 0);
  }
  let a = 1, b = 0; // Adler-32, for the zlib wrapper
  raw.forEach((v) => { a = (a + v) % 65521; b = (b + a) % 65521; });
  const n = raw.length; // one stored block holds up to 65535 bytes; 52 x 53 is 2756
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
  const p1 = cfg.phases[0];
  const p2 = cfg.phases[1];
  // Phase 2 starts the day after Phase 1 is due. With no Phase 1 date,
  // there is no current phase, so every visit still counts.
  if (!p1 || !p1.due) return ['', '9999-12-31'];
  if (p1.due > t) return ['', p1.due];
  if (p2 && p2.due && p2.due > t) return [p1.due, p2.due];
  return [p1.due, '9999-12-31'];
}
// Hours checked in during the current phase, in half hours.
function doneHours_(cfg, id, visits) {
  const [from, to] = phaseWindow_(cfg);
  const min = (visits || allVisits_()).filter((v) => v.id === id && v.date > from && v.date <= to)
    .reduce((t, v) => t + v.minutes, 0);
  return Math.round((min / 60) * 2) / 2;
}

function readRows_() {
  const sh = school_().getSheetByName(STUDENTS);
  if (!sh || sh.getLastRow() < 2 || studentsOutdated_()) return []; // converted on the next load or save
  const v = (r, col) => r[col - 1];
  return sh.getRange(2, 1, sh.getLastRow() - 1, FIXED.length).getValues()
    .map((r, i) => ({ r: r, row: i + 2 }))
    .map((x) => Object.assign(x, { parts: splitPrompts_([COL.p1, COL.p2, COL.p3].map((c) => v(x.r, c))) }))
    // A row counts once it has a prompt and the code and id giveCodes_ adds.
    .filter((x) => x.parts.length && v(x.r, COL.id) && cleanCode_(v(x.r, COL.code)))
    .map((x) => ({
      row: x.row, // sheet row, for updating
      prompt: x.parts.join(' + '),
      parts: x.parts,
      code: cleanCode_(v(x.r, COL.code)),
      estimate: Number(v(x.r, COL.est)) > 0 ? { hours: Number(v(x.r, COL.est)), phase: Number(v(x.r, COL.phase)) === 2 ? 2 : 1 } : null,
      checkbox: String(v(x.r, COL.box)) === '✓',
      slots: String(v(x.r, COL.slots) || '').split(',').filter(Boolean),
      icon: String(v(x.r, COL.icon) || ''),
      id: String(v(x.r, COL.id)),
    }));
}

// What students see on their board: icon, prompts, times and the
// checkbox, for students who have drawn their icon. Never codes or ids.
function studentRows_(rows) {
  return rows.map((r, i) => ({ prompt: r.prompt, icon: r.icon, slots: r.slots, checkbox: r.checkbox, id: 'r' + i })).filter((r) => r.icon);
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

// Registering hours: who, and which of today's times. By code, or by token
// from student login's picker. Called only once the teacher key is checked.
// A time already registered today is not counted twice.
function checkIn_(d, cfg) {
  const rows = readRows_();
  let row = null;
  // A code: typed, scanned from a card or keytag, or from the student's own phone.
  if (d.code) row = rows.filter((r) => r.code === cleanCode_(d.code))[0];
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
    // The student's Done h follows each visit registered.
    school_().getSheetByName(STUDENTS).getRange(row.row, COL.done).setValue(doneHours_(cfg, row.id));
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
  const code = cleanCode_(d.code);
  if (!code) throw new Error('code missing');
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
  return { code: code, icon: icon, slots: slots, estimate: estimate, checkbox: !!d.checkbox && !!cfg.checkbox };
}

// The teacher key, checked: '' when it matches, otherwise the reason.
function keyRefused_(key, cfg) {
  if (!cfg.key) return 'no-key-set';
  return String(key || '').trim() === cfg.key ? '' : 'wrong-key';
}

// What a page is told when something fails. The script's own short
// reasons ("prompt missing", "icon missing") pass through, since the page
// can act on them. Anything else Google raises could name sheets or
// internals, so the page gets "server" and the detail goes to Apps
// Script's Executions log, where SOD+A can read it.
function publicError_(err) {
  const m = String((err && err.message) || err || '');
  if (/^[a-z][a-z -]{2,40}$/.test(m)) return m;
  console.error(err);
  return 'server';
}

// Codes. The sheet shows them with a dash, as the cards do: "K7P-2QX".
// Everything else compares the six characters, so a code is read with or
// without the dash or spaces, in any case.
const cleanCode_ = (v) => { const t = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-Z0-9]{6}$/.test(t) ? t : ''; };
const sheetCode_ = (c) => (c ? c.slice(0, 3) + '-' + c.slice(3) : '');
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
