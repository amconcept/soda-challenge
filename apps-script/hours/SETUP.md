# Registering Hours, for SOD+A

Students log the hours they spend on the SOD+A Challenge in creative spaces: a lab,
a makerspace, a studio. One script, owned by SOD+A, runs it for every school. Each
school gets a Google Sheet by email. **The sheet is the parent:** the teacher adds
students and their prompts there, and the website follows. (Called Lab Time until
2026-11-29. Old `/lab-time/` links forward to `/hours/`.)

## Files
| File | What it is |
|---|---|
| `apps-script/hours/Code.gs` | The one script, pasted into the control sheet's Apps Script |
| `apps-script/hours/SETUP.md` | This note |
| `public/hours/index.html` | Student page, registering hours, team board, student board |
| `public/live/index.html` + `world.js` | The SOD+A map |
| `public/shared/icons.js` | The 15 colours and icon drawing, used by both pages |
| `public/shared/codes.js` | QR codes, barcodes and pixel letters, for the phone QR, code cards and keytags |
| `public/lab-time/index.html` | Forwards old links to `/hours/` |

The colour list is also in `Code.gs` (Apps Script can't load the shared file). Change
the two together, and never change the order once icons are saved.

## Links: three in all
| Who | Link | What it does |
|---|---|---|
| Facilitator | the sheet | Settings (times, phase dates, switches) and the Students tab |
| Facilitator | Team board, `/hours/?s=SHEET&team` | Asks for the teacher key once. Every student with codes. Student link, **Print code cards**, **Laser keytags · SVG**, QR code or barcode, and **Tablet mode**, where hours are registered |
| Students | Student link, `/hours/?s=SHEET` | Their icon, times, estimate and hours. On a device that knows them: their page. Anywhere else: their code first. No registering from here |

The map, `/live/`, is public. Both facilitator links come in the welcome email and sit
at the top of the sheet's Settings tab.

## How a school runs
1. **You:** Registering Hours → Add a school. The script makes the sheet, a teacher key,
   the Students tab and the links, shares the sheet and emails the facilitator.
2. **Facilitator, in the sheet:** times and phase dates in Settings. One row per student
   in Students, with up to 3 prompts, typed or pasted from a Rando Calrissian report.
3. **Facilitator, on the team board:** each student now has a code. Print code cards
   (QR code or barcode) and hand them out. Open **Tablet mode** on the lab tablet.
4. **Students:** open the student link, type or scan their code, draw their icon, pick
   their times, give their estimate.
5. **Each visit, in the creative space:** students register their hours on the lab tablet
   (tap their icon, type their code or scan their keytag). Or the teacher registers them,
   in Tablet mode on their own device. Phones and home computers can't register.
6. **Once icons are drawn:** Laser keytags from the team board: the icon, the code as a
   QR code or barcode, and the code in letters.

## Updating to this version
1. Paste `apps-script/hours/Code.gs` into Apps Script, replacing everything. Save.
2. **Deploy → Manage deployments → pencil → Version: New version → Deploy.** The URL stays.
3. Open each school's team board once (LCC first). Its Answers tab becomes **Students**:
   each prompt is split into Prompt 1 to 3, and codes, icons and times carry over. The
   Settings tab gets the two links at the top. The Techniques, Themes and Twists rows are
   no longer used; delete them when you like.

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
  reads works: at the code box (opens their page), and in Tablet mode (registers hours). Scan one test keytag first.
- Engrave keytags on material that goes dark where engraved (wood, two-tone acrylic with a
  dark core), so the code reads dark on light. Sizes are in `PAGE.TAG` in
  `public/hours/index.html`.

## Safety, in short
- Hours are registered only in person or by the teacher: the script refuses a visit
  unless it comes from a device unlocked with the teacher key (the lab tablet, or the
  teacher's own).
- Students type nothing but their code and an estimate. Prompts come from the teacher,
  in the sheet. No names go in the sheet.
- Codes show only on the student's own page and the teacher's board, never on the student
  board, the tablet or the map. The teacher key is kept on the teacher's device, never in
  a link.
- When something fails, pages get a one-word reason. The detail goes to Apps Script →
  **Executions**.
- The Schools tab has facilitators' emails. Keep the control sheet private.

## What to commit
`apps-script/hours/`, `public/hours/`, `public/lab-time/index.html`, `public/shared/`,
`public/live/` (including `world.js`) and `DESIGN_DECISIONS.md`.
