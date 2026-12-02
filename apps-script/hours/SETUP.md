# Registering Hours, for SOD+A

Students log the hours they spend on the SOD+A Challenge in creative spaces: a lab,
a makerspace, a studio. One script, owned by SOD+A, runs it for every school. Each
teacher has **one place: their teacher page.** A Google Sheet sits underneath as the
record; they never need to open it, but they can, and changes there show on the page.
(Called Lab Time until 2026-11-29. Old `/lab-time/` links forward to `/hours/`.)

## Files
| File | What it is |
|---|---|
| `apps-script/hours/Code.gs` | The one script, pasted into the control sheet's Apps Script |
| `apps-script/hours/SETUP.md` | This note |
| `public/hours/index.html` | Teacher page, student page, student login, student board |
| `public/live/index.html` + `world.js` | The SOD+A map |
| `public/shared/icons.js` | The 15 colours and icon drawing, used by both pages |
| `public/shared/codes.js` | QR codes, barcodes and pixel letters, for the phone QR, code cards and keytags |
| `public/lab-time/index.html` | Forwards old links to `/hours/` |

The colour list is also in `Code.gs` (Apps Script can't load the shared file). Change
the two together, and never change the order once icons are saved.

## Two links
| Who | Link | What it is |
|---|---|---|
| Teacher | **Teacher page**, `/hours/?s=SHEET&key=KEY` (in the email) | Signs them in on that device, then the key leaves the address bar. Four tabs: **Students** (add, from a Rando Calrissian report or one at a time, edit prompts in place, remove), **Codes & login** (student link, print code cards and laser keytags, Miro badges for the whole group in one zip, Student login, open the sheet), **Who's in when**, **Settings** (days, timetable, time slots, phase dates, switches) |
| Students | **Student link**, `/hours/?s=SHEET` | Their icon, times, estimate and hours. On a device that knows them: their page. Anywhere else: their code first |

The map, `/live/`, is public. Both links are also at the top of the sheet's Settings tab.
The teacher page link carries the teacher key: it is a password in a link, so teachers
keep it to themselves. If it leaks, change the Teacher key in the sheet; the Settings
tab's link updates, and devices that had the old key ask again.

## How a school runs
1. **You:** Registering Hours → Add a school. The script makes the sheet, a teacher key,
   the Students tab and the links, shares the sheet and emails the teacher their two links.
2. **Teacher, Settings tab:** days, timetable, time slots, phase dates, switches. Fields,
   dropdowns, calendars and checkboxes; nothing to type a special way.
3. **Teacher, Students tab:** **Add students from Rando Calrissian** → choose a class report.
   It is read on their computer; names stay there and only prompts are added. Test runs
   and anyone already added start unticked. **Who has which code · CSV** saves a private
   list (name, code, prompts) to their computer for handing out cards. The report's
   prompt lists become suggestions when typing prompts. Or add students one at a time.
4. **Teacher, Codes & login:** print code cards (QR code or barcode) and hand them out.
   Open **Student login** on the lab tablet.
5. **Students:** open the student link, type or scan their code, draw their icon, pick
   their times, give their estimate.
6. **Each visit, in the creative space:** students register on the lab tablet (tap their
   icon, type their code or scan their keytag), or the teacher registers them in Student
   login on their own device. Phones and home computers can't register.
7. **Once icons are drawn:** laser keytags from Codes & login: the icon, the code as a
   QR code or barcode, and the code in letters.

For teachers who prefer the sheet: Students tab, one row per student, prompts in any form
(one per cell, or all three in one cell separated by commas, "+" or new lines; the script
tidies them). Settings tab, with dropdowns and calendars.

## Updating to this version
1. Paste `apps-script/hours/Code.gs` into Apps Script, replacing everything. Save.
2. **Deploy → Manage deployments → pencil → Version: New version → Deploy.** The URL stays.
3. Open each school's teacher page once (LCC first): the sheet is brought up to date
   (Answers becomes Students, prompts split into three columns, the links at the top of
   Settings). The old Techniques, Themes and Twists rows are unused; delete them any time.
4. For an existing school, send the teacher their teacher page link from the top of their
   Settings tab.

## One time (a new control sheet)
1. Create a Google Sheet named **SOD+A Registering Hours** in the account that will own
   every school's sheet. If **Anyone** is missing in step 5, use a personal Google account.
2. **Extensions → Apps Script.** Paste `apps-script/hours/Code.gs`. Save.
3. Reload the sheet. A **Registering Hours** menu appears, and a Schools tab.
4. **Registering Hours → Add a school that already has a sheet** for any existing sheet.
   Allow access when Google asks. The sheet must be one this account can edit.
5. **Deploy → New deployment → Web app.** Execute as **Me**, access **Anyone**. Copy the URL.
6. Paste it into `SCRIPT_URL` near the top of `public/hours/index.html` and
   `public/live/index.html`. Push.

To remove a school, delete its row in the Schools tab. The site stops answering for it.

## Scanners and keytags
- Cards and keytags hold `SODA` + the code. A **2D scanner** reads QR codes, barcodes and
  phone screens; a **1D scanner** reads barcodes only. Any scanner that "types" what it
  reads works: at the code box (opens their page), and in Student login (registers hours).
  Scan one test keytag first.
- Engrave keytags on material that goes dark where engraved (wood, two-tone acrylic with a
  dark core), so the code reads dark on light. Sizes are in `PAGE.TAG` in
  `public/hours/index.html`.

## Safety, in short
- Hours are registered only in person or by the teacher: the script refuses a visit
  unless it comes from a device signed in with the teacher key.
- Students type nothing but their code and an estimate. Prompts come from the teacher.
  No names are kept: names in a Rando Calrissian report stay on the teacher's computer.
- Codes show only on the student's own page and the teacher page, never on the student
  board, the tablet or the map.
- When something fails, pages get a one-word reason. The detail goes to Apps Script →
  **Executions**.
- The Schools tab has teachers' emails. Keep the control sheet private.

## What to commit
`apps-script/hours/`, `public/hours/`, `public/lab-time/index.html`, `public/shared/`,
`public/live/` (including `world.js`) and `DESIGN_DECISIONS.md`.
