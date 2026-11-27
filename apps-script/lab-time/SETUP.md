# Lab Time, for SOD+A

One script, owned by SOD+A, runs Lab Time for every school. Schools never see
Apps Script. They get a Google Sheet by email and paste its link on
**sodachallenge.org/lab-time/**.

## How it fits together
- **Control sheet** (yours): holds `apps-script/lab-time/Code.gs` and a **Schools** tab,
  one row per school: name, city, latitude, longitude, sheet link, facilitator, date.
  The script opens only the sheets listed there.
- **A school's sheet**: Settings (times, phase dates, prompt lists, teacher key, board
  and map switches), Answers (one row per student), Visits (one row per check-in).
- **The website** (`public/lab-time/index.html`, `public/live/index.html`) stores nothing.
  It talks to your script's Web app URL, and names the school's sheet with `?s=`.
- **Students** give no names. Prompt plus a drawn icon. Their first save makes a
  six-character code (like `K7P-2QX`) for **Load my settings** and checking in.
  Codes show on the student's saved card and the teacher's board, nowhere else.

## One time
1. Create a Google Sheet named **SOD+A Lab Time** in the account that will own every
   school's sheet. If that account is a school account and **Anyone** is missing in
   step 5, use a personal Google account.
2. **Extensions → Apps Script.** Replace the starter code with `apps-script/lab-time/Code.gs`. Save.
3. Reload the sheet. A **Lab Time** menu appears, and a Schools tab.
4. **Lab Time → Add a school that already has a sheet.** Paste your LCC Lab Time sheet
   link, then the name and city. Google asks for permission the first time: allow it.
   The LCC sheet must be one this account can edit. Its Answers tab is converted on the
   next load: the Who column goes, and every student gets a code.
5. **Deploy → New deployment → Web app.** Execute as **Me**, access **Anyone**. Deploy and
   copy the **Web app URL**.
6. Paste the URL into `SCRIPT_URL` near the top of the script in both
   `public/lab-time/index.html` and `public/live/index.html`. Push.

Your LCC sheet's own old script is no longer used. You can leave it or delete it.

## Adding a school
**Lab Time → Add a school.** Name, city, facilitator's email. The script makes their
sheet, shares it with them, puts their city on the map and emails them three steps:
fill in Settings, paste the link on the site, print the poster. If the city is not
found, type its latitude and longitude in the Schools tab.

To remove a school, delete its row in the Schools tab. The site stops answering for
that sheet at once.

## Changing the script later
Paste the new `Code.gs`, save, then **Deploy → Manage deployments → pencil →
Version: New version → Deploy**. The URL stays the same, and every school has the fix.
If Google asks for permission again, run **Lab Time → Add a school** and cancel.

## What each person sees
| Who | Link | Sees |
|---|---|---|
| Facilitator | `/lab-time/` | Paste the sheet link, get links and the door poster |
| Student | `/lab-time/?s=SHEET` | One page: prompt, icon, times, estimate, save. Load my settings |
| Student's phone | `/lab-time/?s=SHEET&code=CODE` | From the QR on their saved card. The code leaves the address bar |
| Door poster, tablet | `/lab-time/?s=SHEET&in` | A known phone checks in at once. Elsewhere: tap your icon, type your code, or scan your card |
| Teacher | `/lab-time/?s=SHEET&key=WORD` | Every student with codes. **Print check-in cards** and **Laser tags · SVG** for the group |
| Student board | `/lab-time/?s=SHEET&board` | Icons, prompts, times. No codes. Only if Settings say Yes |
| SOD+A map | `/live/` | A dot per school, today's icons and prompts where Settings say Yes |

## Settings in the page
Near the top of the script in `public/lab-time/index.html`:
- `SCRIPT_URL`: your Web app URL.
- `GRID`: icon size, 12 x 12.
- `TAG`: the laser tags in millimetres (pixel, margin, peg hole, corners, cut line, tags
  per row) and the scale of Download my icon.
- The palette order must not change once icons are saved, here and in `public/live/index.html`.
