# Design decisions

Choices that were not spelled out in the copy, logged instead of decided in silence.

## 2026-10-05

### Become a Partner circle

The cream circle is back in the hero, in the same row as the Fab Lab Barcelona, OCAD, and LCC logos. It reads “Become a Partner,” set in small capitals so the words fit the circle, the same treatment as before.

The circle is not a link. Partners are invited by email, so clicking it goes nowhere.

### Photo pile: the small disc is now the largest

Each photo pile had one large circle, two medium ones, and one small one. The small one is now larger than the large one, and it sits behind the others so the smaller photos stay visible. The photo band is taller so the bigger circle has room.

The large circles were then covering most of each other. They are spread apart so each smaller photo only crosses the edge of the largest one. The pile is wider to make room for that. On a phone, one of the medium circles is still hidden so three circles fit.

People who ask the browser to skip animation see the circle and the logos already in place. The fade-in is only for the animated visit.

### Challenge section sits after Schools of Discovery + Action

Participating schools & labs stays directly under What is SOD+A, with no photo pile between them. “What is the challenge?” comes after that pair. A photo pile sits between each section after that: before the challenge, before How to Participate, before Who, before Why, before the criteria, before the schedule, and before the bigger picture.

The down-arrow under the schools lockup goes to the challenge, the next section. It used to go to Who.

The challenge section now ends with “Scroll to the criteria to see what to aim for...” The word “criteria” is a link to the criteria section. The square brackets in the request were the instruction to make that link, so they are not shown on the page. The three dots at the end are kept as written.

The link lands a little below the top of the screen so the heading is not hidden under the language switch and menu.

### Intro down-arrow no longer jumps to the challenge

Superseded. The arrow now sits under the schools lockup and goes to the challenge, which is the next section again.

### Photo band between the old challenge section and Who

Removing the old challenge section would have left two photo piles in a row. That in-between photo band is no longer shown. The photos themselves are still in the shared pool. Ask before deleting any image files.

### Four steps, no existing step style

Superseded. The numbered list was replaced by three unnumbered beats: Imagine, Experiment, and Act. See the later note.

### Tagline size

Superseded. “Join a local group. Share a global process.” was removed when the challenge body was rewritten.

### Challenge body is three unnumbered beats

The section stays where it was, directly above the criteria cards. The small heading is still “What is the challenge?” which the page shows in capitals. The large line is now “See how far you can push an idea.” The tagline and the four numbered steps are gone.

The opening paragraph has no lead-in. It sits directly under “See how far you can push an idea,” in the same type as the other body paragraphs. It now starts “It can be exciting to think of something you'd love to make.” Discover and Act keep their lead-ins, and those two words are bold. The paragraphs under them are unchanged. Discover still uses the word “experiment.”

The opening paragraph also says “That is what SOD+A stands for, moving from discovery to action.” The What is SOD+A section still says SOD+A stands for Schools of Discovery + Action. Both sentences are left in place.

French and Spanish for the new opening sentence are machine drafts and need a human review. The rest of those two translations was already a draft.

“un twist” and “consignes tirées au hasard” in French, and “un giro inesperado” and “consignas al azar” in Spanish, are starting points for a native speaker. They are marked in the code.

The Imagine lead-in is gone. That text is now the opening paragraph, with the new first sentence, and it has no bold label.

“Schools of Disocovery and Action” was written with Disocovery. That spelling does not appear anywhere else. The name on the page is “Schools of Discovery and Action.” The word “and” is kept, rather than the plus sign used in the logo. Say if Disocovery was intentional.

### Redundancy left in place on purpose

Asked, not deleted:

- “share what you learn” in Discover, and the “Learn across borders” band, both talk about sharing work with other people.
- “Document it for the world to see” in Act, “showcase your efforts” under Participating Schools & Labs, and the “document their creations and attempts on our global board” sentence in How to Participate all ask students to show their work.
- “A willingness to share your process” under Participating Schools & Labs, and “share what you learn” in Discover, both ask students to share how they worked.
- “Who can join” and “Who is it for?” both name ages 14 to 18 and schools or makerspaces.
- “Who can join” says no Fab Lab is needed. Participating schools & labs, and Who is it for?, still name Fab Labs as a place students take part.

### SOD+A provides, opening sentence

“The materials facilitators need to get started, including prompts, criteria, best practices, and four key dates” is now “The structure facilitators need to get started, including prompts, criteria, best practices, and four key dates for deliverables and feedback.” The global-board sentence and “No cost to join this pilot year” are unchanged. French and Spanish for the new opening are machine drafts.

“Four key dates” also appears in the Timeline row. Both lines are left in place.

### Last year's boards, under Connecting Students to the Challenge

Four boards from last year sit after the two paragraphs and before the colored blocks. They stay in one sideways row: Bennett, Sofia, Theo, and Abby. Choosing a name opens that board under the row. Choosing it again, or pressing Escape, closes it.

The heading “From last year” was not supplied. French and Spanish for that heading are machine drafts. Theo’s board is labeled “THEO PRE-U” on the image. The row uses “Theo”, the same first-name style as the others.

### Map: hide city names, add Monterey, join every dot

The city names are still in the page. The row of name buttons under the map, and the name that used to appear when a dot was selected, are hidden. The dots stay.

Monterey, Mexico is a new dot. It is written “Monterey”, as given. The usual spelling of that city is Monterrey. Say if that should change.

The dotted lines are curves, bowed north like flight routes. They run Mexico to Calgary, Mexico to Barcelona, Calgary to Montreal, Calgary to Barcelona, Toronto to Mexico, and Toronto to Barcelona.

### Participating Schools & Labs replaces You bring

The butter column heading is now “Participating Schools & Labs”. The paragraph starts “Include a facilitator who runs the group” instead of “A facilitator who runs the group.” The rest of that paragraph is unchanged. French and Spanish for the new heading and the new first words are machine drafts.

The logo band higher on the page is still labeled “Participating schools & labs”. The same name now appears twice. Both labels are left in place.

How to Participate still says participating schools and labs have a facilitator. That sentence and this new opening are left in place.

### You bring, last two sentences

“A documented process” is now “A willingness to share your process.” “Time to iterate, respond to feedback, and finish” is now “Investment of enough time to iterate, respond to feedback, and showcase your efforts.” The first three sentences are unchanged. French and Spanish for the changed sentences are machine drafts.

### Bigger Picture, second paragraph only

The first Bigger Picture paragraph is unchanged. The second now says the idea was tested with two schools and two partners, and that students got excited to experiment, iterate, share, and act. French and Spanish are machine drafts. The Spanish draft still uses the English word “partners”, which the previous draft already used.

The earlier note under the challenge rewrite is the current list. The old overlap between “Learn across borders” and step 3 is gone because that step was replaced.

### French and Spanish are machine drafts

Every new or rewritten French and Spanish string in `lib/copy.ts` is marked with the comment “Machine draft, needs human review.” That includes the merged challenge section, the How to Participate pilot line and closing paragraph, and both Bigger Picture paragraphs. Do not treat them as final.

### Oxford comma is English only

The English How to Participate sentence now reads “iterate, experiment, share, and document”. French and Spanish drafts keep their usual list style (“partager et documenter”, “compartir y documentar”) rather than forcing an English comma before the last item.

### Criteria title has no end punctuation

“Show us what you can do” no longer ends with a question mark. Spanish drops the opening ¿ as well. French drops the question mark and the space that French typography puts before it. The criteria cards are unchanged.

### Why: “dive deeper”

In the Why paragraph, “you’ll dive deep into” is now “you’ll dive deeper into”. Nothing else in that sentence changed. French draft: “vous irez plus au fond”. Spanish draft: “profundizarás más”. Both still need human review.

### Why skills sentence, and a shorter challenge close

The Why paragraph now ends with “the many skills the world needs, including creativity, curiosity, resilience, judgment, and collaboration.” The sentences before that ending are unchanged. The challenge section’s last line is only “The criteria below show what to aim for.” The portfolio sentence that used to share that line was removed because the new copy replaces it. Why still has its own portfolio paragraph. That overlap was already flagged and is left in place.

### At a glance replaces the cost paragraph

The long “Right now there is no cost to joining…” paragraph is gone. Its only remaining cost line is the last sentence of “SOD+A provides”: “No cost to join this pilot year.” The same is true in French and Spanish. No other cost sentence is on the page.

The block has three parts: a mint lead band, three rows on lavender with a peach divider, and two columns (butter for “Participating Schools & Labs”, sky for “SOD+A provides”). On a narrow screen the columns stack, with Participating Schools & Labs first.

Baloo 2 and Nunito are not loaded anywhere on the site. The page type is the existing monospace. Loading two new fonts for one block would make it look pasted in, so this block uses the same type as the rest of the page. Headings are the same face, a little heavier, with no colon added.

Lavender, mint, peach, sky, and butter were not existing color names in the stylesheet. They are used only inside this block, as pale tints, so they can sit on the scrolling page wash. The peach line between the three rows is a little stronger than the other tints so it stays visible on the lavender.

### Redundancy left in place on purpose

The earlier note under the challenge rewrite is the current list. The old overlap between “Learn across borders” and step 3 is gone because that step was replaced.

## 2026-10-06

### Hero line follows the language

The three words that draw across the hero, Creativity, Curiosity, and Collaboration, now switch with the language. Spanish is Creatividad, Curiosidad, Colaboración. French is Créativité, Curiosité, Collaboration. The dots between the words stay as they are. The English spacing is unchanged. A longer word gets a wider slot so it does not collide with the dots.

### Translations lined up with the English

French and Spanish lines that said something different from the English were brought back in line. “Facilitator” is named again under Participating Schools & Labs. French “SOD+A provides” says structure and facilitators, and uses consignes for prompts. The criteria heading is a request again: show us what you can do. “Learn across borders” uses “across,” and the Spanish sentence addresses “you” all the way through. “Co-curricular” stays co-curricular rather than becoming an after-school activity. “What you’re curious about” stays about curiosity. Spanish “talents” is plural. The French thank-you says we will be back in touch. Spanish “a twist” no longer adds “unexpected.” On the French criteria cards, “Design for circularity” and “Experiment to get ideas” are requests, matching the English. The read-aloud text on the cards now includes the lines already printed on the cards.

Still waiting on a word choice: the Spanish word for partner, the French word for twist, and “scalable” plus “informing your work” on the criteria cards.

The choices are now in. Spanish “partner” is “aliado”: the circle reads “Hazte aliado,” and the bigger picture says “dos aliados” and “nuestros aliados.” French “a twist” is “un détour.” The French Fab Lab card says “évolutif” for scalable. The LCC cards use the supplied sentences about constraints nourishing the work in French and giving shape to the work in Spanish.

### How it fits, the timeline, and who it is for

How it fits keeps the co-curricular, class, or collaboration sentence. A last sentence was added: projects can build on work students are already doing for other school initiatives. The “not another club” line was left off, because the row already offers a co-curricular activity.

The Timeline row now names what the four dates include: deadlines, showcases, and group meetups. The sentence about smaller shared moments stays.

Who is it for keeps its one list of fields. “Engineering” is now “creative engineering,” and “media” sits after “digital and product design.” A second sentence listing design, media, and creative engineering was not added, because design and engineering were already in the list.

French and Spanish for these three edits are machine drafts. French “présentations” and Spanish “muestras” stand in for showcases.

### Timeline cells can carry bullets and bold

A detail cell keeps its line breaks. When every line starts with a bullet character, including a cell with only one line, the timeline shows a list. Words wrapped in asterisks, in a title or a detail, as in `*Discovery Experiments*`, are bold. The timeline typeface draws a medium weight as regular, so those marked words use a true bold. The bold button in the spreadsheet does not come through the public sheet feed, so the asterisks are the mark that does.

### A celebrate sticker on showcase dates

When a timeline row says “showcase” in the title, the detail, or the kind, the date keeps its diamond and gains the balloon sticker. That sticker stands in for a school sticker on the same date, so the two do not stack. Its dotted stem is longer than the school stems, so the balloons sit above the neighbouring wordmarks. The word is matched in English, including the English title column while another language is showing.

### A longer read under At a Glance

Tried, then removed. Who and Why were put behind buttons under At a Glance. That made the page feel shorter, but pressing a button did not feel clear, and opening one section while the other stayed open made it seem like nothing had happened. Who and Why are sections again, with a photo pile between them and a photo pile before the criteria.

## 2026-10-08

The Timeline row now follows the school email and the schedule sheet. It names October, November, February, and the end of April, and it stays at the month so the sentence cannot drift from a date in the sheet. French and Spanish are machine drafts.

SOD+A provides now says a shared schedule, and names the global Miro board. The four key dates are no longer in that sentence. French and Spanish are machine drafts.

How it fits now says a group can use the frameworks it already knows, such as IB. French and Spanish are machine drafts.

The Act beat now asks students to co-design a tool, a space, an event, or a service, with each person bringing what they do best. French and Spanish are machine drafts.

Challenge criteria now explains the certificates. One partner certificate earns Bronze, more than one earns Silver, and every partner's certificate earns Gold. The SOD+A Basics card is unchanged, pending a decision. French and Spanish are machine drafts. Spanish uses aliado.

The schedule heading is now October to April. French and Spanish are machine drafts.

## 2026-10-17

The participating schools band under What is SOD+A is removed. It showed one school crest, Lower Canada College, beside a join circle, and a single school did not make the challenge look active. The partner logos in the hero stay, under “In collaboration with.” The How to Participate column still named Participating Schools & Labs stays, because that column says what a school brings, not who has already joined. The down-arrow remains and still goes to the challenge. The crest image file is kept.

## 2026-10-24

Under Discover, a short loop shows a Rando Calrissian draw. The words are the Design challenge deck. Includes and Explores shuffle, then land together from one grouping, either physical or digital. Uses is labeled Has been. It is a separate list that finishes the line "make something that...." Those words are cut, printed, scanned, coded, modeled, projected, layered, embroidered, soldered, folded, cooked, and animated. They name what happened, not a machine, so the same word can be a hand tool or a digital tool. Visitors who skip animation see one still draw, cardboard, printed, and support. The loop runs only while that block is on screen. French and Spanish include the objective, the column names, and the prompt words. Those lines are machine drafts. Switching language keeps the same draw and changes the words. On a wide screen the text is centered. On a narrow screen it is left aligned, and the three prompts stack so a long word stays on one line. The three words sit on the page wash in black, in the same pixel face as the Rando Calrissian title. There is no card behind them. The draw is under the first photo pile, the one between What is SOD+A and the challenge, the same width as that pile, with space between the three columns. The words sit close under the discs. The photo box is taller than the circles, so the words are pulled up into that empty band.

## 2026-10-24 story film

The hero plays the story film on a transparent canvas. On load, the hook line still draws, then four balloons pop the site's own logo into place: S.o., then d+a., then CHALLENGE, then the partner row. The logo keeps floating. It does not fade and replay. The construction lines stay hidden. The film's ink is the hero's own black. A Watch the story button beside Discover plays the full film, about 74 seconds, and it ends in the same balloons. The closing line "From discovery to action" stays off, because it would sit on the hook and on the partner row. The fourth balloon reveals the partner logos that are on the site today. The press-fit blocks sit at the right end of CHALLENGE and come in with that word. French and Spanish for Watch the story, Skip, Pause, and Play are machine drafts.

## 2026-10-24 sections open on request

What is SOD+A and What is the challenge stay open. How to Participate, Who is it for, Why, and Challenge criteria show their headings, and the rest opens when someone asks. Opening one closes the others. Each of those four keeps the photo pile that used to sit under it, so the pictures open with the words. The pile under the challenge stays visible, because that section stays open. The schedule stays open, and so does the bigger picture under it. The criteria link in the challenge opens the criteria section.

The button beside Discover now says Watch the animation. Its edge is a green hand-drawn line, the same green as the button in the film, so it reads as something to press. Discover keeps the thin black outline. French and Spanish for the new label are machine drafts.

The four closed sections now show the section title, such as How to Participate, with the plus beside those words. The longer heading, such as Connecting Students to the Challenge, appears when the section opens. The animation button is a white pill with a black hand-drawn outline. The film plays the supplied soundtrack, the one made against the silent export. That track's balloon pops land on the film's balloons, just after 71 seconds, so the sound starts with the picture. The opening logo balloons stay quiet. Skip jumps the soundtrack to those same balloons. People who skip animation hear neither.

Schedule and The bigger picture fold the same way. Opening one section closes the others. The schedule's photo pile opens with it. The menu lists every section, in page order, and choosing a closed one opens it. Join the challenge stays at the bottom of the menu.

Challenge criteria no longer keeps the extra space that used to sit under it for the photo pile. That pile opens inside the section, so the closed heading sits as close to Schedule as the other headings sit to each other.

## 2026-10-25 balloon pops on load

The soundtrack on the film was replaced with the updated recording. Its pops still land just after 71 seconds, so the film sound still starts with the picture. The balloons that rise into the logo when the page loads now play the short clip, the one with the pops and no music after them. That clip's first pop is a little after 3 seconds, and the page's first pop is at 2.2 seconds, so the clip begins about a second in. The film plays at about two fifths of full volume, nudged ahead so its pops land on the ending balloons. The opening pops play louder than that, so they can be heard on their own. Skip still uses the film's own ending, not the short clip. People who skip animation hear neither.

On a phone the soundtrack was waiting on the whole file before the first sound, because the index sat at the end, and every small timing correction started that wait again. Both recordings are now smaller, the index is at the front, and a phone only jumps the playhead when that moment is already downloaded.

The balloons that rise when the page loads are quiet again. A phone will not play sound that starts by itself, and the short pop clip was not worth that fight. The soundtrack stays on Watch the animation, because that tap is what lets the sound play.

The black outline on Watch the animation slowly trades between two hand-drawn lines, so the edge looks alive. People who skip animation see one still line.

The film and its on-screen lines now come from the later 27 Oct handoff. During the story the drawings sit a little smaller than the frame, and the lines move with them while the letters stay the same size. The picture timing is that film, so the lines sit on the narration. Each line is gone by its end. Lines on the planet follow the ground. Words marked to sit behind the drawings do. The soundtrack is the new recording timed to the button. The film text follows the page language. Discovery + Action, and Discovery and Action on their own, stay in English. The page sections stay as written.

## 2026-11-10 Lab time page
A student page at /lab-time/ asks when each student usually comes in. It is a single file, `public/lab-time/index.html`, outside the Next.js app, so it does not touch the main page. It is not linked from the menu and asks search engines not to list it.
Students give a first name, draw a 12 by 12 pixel icon, and tap their times in Week 1 and Week 2, Monday to Friday. The rows are Period 1, MS Lunch, SS Lunch, After School 3 to 4pm, and After School 4 to 5pm. After School was given as "3-4pm or 4-5pm", so it is two rows and a student can pick either or both. Spare was dropped. Times are written with "to" instead of a dash.
The Saturday line is the supplied wording, "I would love to come in on some Saturdays". The saved card shortens it to "Up for some Saturdays".
Each picked time shows the student's own icon. Week 2 has a "Same as Week 1" button.
The icon palette is the site's ink and white, the eight school sticker colours from the schedule and map, and the five pastels one step stronger than the At a Glance tints, because the pale tints barely show on a white grid. "Surprise me" draws a random mirrored creature for students who freeze at a blank grid.
Answers go to a Google Sheet through Apps Script, one row per student. Setup is in `apps-script/lab-time/SETUP.md`. The page stays a preview until the script URL is pasted into SHEET_URL.
The team board, "Who's in when", opens only with ?key= and the teacher key kept in the script's settings, not in this public repo. Students' names and regular times are not public.
Lab computers are shared, so a returning browser shows "Welcome back" with "Not you? Start fresh". Starting fresh gives a new row, so one student never overwrites another.

## 2026-11-23 Lab time is per facilitator
Supersedes the sheet, link and key parts of the 2026-11-10 note. The student form, icon maker and saved card are unchanged.
The page on the site is a blank tool that stores nothing. Each facilitator connects their own Google Sheet, running their own copy of `public/lab-time/Code.gs`. Answers go from the student's browser straight to that sheet. SOD+A never holds them.
Each sheet has a Settings tab: group name, teacher key, weeks (1 to 4), days, time slots with times, and one checkbox question. The student form is drawn from it, so each school sees its own timetable. LCC's times (Period 1, MS Lunch, SS Lunch, After School 3 to 4pm and 4 to 5pm) now live in LCC's own sheet, not in the page.
The Saturday line is now the sheet's checkbox question. It defaults to "I would love to come in on some Saturdays" and can be changed or left empty to hide it. The saved card and the team board show that question as written. "Up for some Saturdays" is gone.
`/lab-time/` with no link code is the facilitator setup page. It has four steps and ends with a student link and a team board link. `?s=CODE` is the student form, `?s=CODE&key=WORD` is the team board, `?demo` is a preview with sample times.
The teacher key is typed in the facilitator's own Settings tab and is never sent to students. One week shows as "Each week" with no "Same as Week 1" button.
A time slot's id comes from its label and time, not its row, so moving rows keeps answers. Renaming a slot starts it empty.
Until `TEMPLATE_URL` is filled in, step 1 asks facilitators to paste the script into a blank sheet. `apps-script/lab-time/SETUP.md` explains the one-time template.

## 2026-11-25 Lab time uses initials, a student board and icon downloads
Supersedes the first name step of the 2026-11-10 note.
Students give initials, two or three letters, not a first name. Full names stay off the board, off Miro and away from other schools. The page cleans as students type (letters only, capitals, three at most, accents kept). The sheet script cuts anything else down the same way, so a full name is never stored as typed ("Maya Lopez" becomes ML, a lone "Maya" becomes M). Initials repeat in a group, so initials and icon together are the ID. The Answers column is now Initials.
Drafts saved on a lab computer before this held a first name. They keep the icon, times and row id, but the name is dropped so the student types initials.
Students see the board only if the facilitator types Yes next to "Students see the board" in their Settings tab. It is off by default. Seeing other icons stack up on a time slot is the nudge to come in, but it is the facilitator's call for their group. The student board link is `?s=CODE&board`. It returns initials, icons, times and the checkbox, never row ids, because a save finds its row by id. Old rows that still hold a first name show only its first letter. Both boards refresh every five minutes so one can sit on a screen in the lab. The form and the saved card link to it when it is on, and the setup page shows its link.
Sheets made before this get the "Students see the board" row on their next load, in the blank row above Time slot. They need the new `Code.gs` deployed as a new version first.
The saved card has "Take your icon with you". Miro badge is a PNG sticker, the icon with the initials under it, 512 by 624. Laser tag is an SVG in millimetres, 44 by 63.5 with a 5 mm peg hole, coloured squares as engraving and red hairlines as cut lines. Both come from one layout, so the Miro sticker and the lab tag match. Initials are drawn in a small pixel alphabet, not a font, so the laser file needs no fonts and matches the icon. Accents are dropped on the tag (É becomes E). Sizes are in `PAGE.TAG`.
Flagged choices. Engraving keeps the palette colours, one group per colour, rather than turning everything black, so each colour can be set or skipped in the laser software. White pixels stay white, which means bare material in a raster engrave. The hole assumes a pegboard check in. Set `holeMm` to 0 for a plain tile.

## 2026-11-25 Lab time shows hours toward each phase
Under the time picker, students see Alec's sentence with live numbers: "This schedule gives you # hours of lab time to work on your project before Phase 1 and # hours for Phase 2 of the SOD+A Challenge." It changes on every tap and is repeated on the saved card. The point is coaching. The project takes time, and the time is visible.
The Settings tab has four new rows: Phase 1 due, Weeks off before Phase 1, Phase 2 due, Weeks off in Phase 2. Dates are typed like 2027-02-12 (12/02/2027 is refused, it could be December or February). The time slot table has a Minutes column. An empty Minutes cell is worked out from the time when it is a range, so "3 to 4pm" is 60. A slot with no length adds no hours, and the setup page lists it.
Hours are the minutes picked per week (averaged over the rotation) times the school weeks from today to the due date, less the weeks off, rounded. Phase 2 counts from the Phase 1 due date. Counting from today means the number shrinks as the term goes on, so starting late costs hours. Once Phase 1 is due, only Phase 2 shows.
Flagged choices. Weeks off are subtracted in full until the due date, even after a break has passed, so lower the number after each break or the count runs low. The sentence gives Phase 2 its own number, the one change to Alec's wording. Sheets made earlier get the new rows and the Minutes heading on their next load, inside a lock so they are added once.

## 2026-11-25 Lab time check-in
Students check in when they arrive, so the hours they planned sit next to the hours they did. Chosen over streaks or rankings: it is about a student keeping their own plan, not comparing students.
Two ways in, one link (`?s=CODE&in`). The facilitator prints its QR code for the lab door or opens it on a lab tablet. A phone that has the student's own link shows their badge straight away. Anywhere else, students tap their icon first. The tablet picker shows the group's initials and icons, so it works only while Students see the board is Yes, the same switch as the student board. It goes back to the icons 8 seconds after each check-in.
The student's own link (`?s=CODE&me=ID`) is a QR code on the saved card, with Copy my link. Opened on a phone, it loads their saved times from the sheet and the phone knows them from then on. The id is taken out of the address bar straight away. The id is what a save uses to find a row, so this link is private to the student. The tablet picker never sees ids: it uses a one-way token made from the id.
Check-in asks which times they are here for, as big buttons. The time on now (from 15 minutes before it starts) is already picked, so most check-ins are one tap. Each time counts its minutes once a day; a second check-in for the same time says "Already checked in". Visits go to a new Visits tab, one row each (initials, when, times, minutes).
After checking in: "You're in, AM. So far you've done 3 hours in the lab for Phase 1. Your schedule gives you 13 more hours before Phase 1 is due." The same done line shows under the hours on the form and saved card. Both boards have "In the lab today".
QR codes are drawn by a small encoder in the page (byte mode, error correction M, sizes 1 to 20), not an outside service, because the phone link holds a private id. It was checked by decoding test codes with OpenCV. The setup page has the door code and Download to print, an A4 PNG.
Flagged choices. Check-in is self-reported, and on the tablet anyone can tap anyone's icon. Fine for coaching, not for attendance records. A time a student did not plan still counts when they check in for it.

## 2026-11-26 Lab time admin: visit length, phase dates, days lost
Supersedes the weeks off and Minutes parts of the 2026-11-25 hours note.
The facilitator sets what one visit counts for in the Settings tab: the time slot column is now "Minutes per visit", a dropdown of 15, 30, 45, 60, 75, 90 and 120. Coarse on purpose (Alec: variable, but not too granular). Every length lands on a 15-minute step, typed or worked out from the time, so "12:00 to 12:40" counts as 45.
Phase 1 due and Phase 2 due stay typed dates that can change any time.
Time lost is entered as school days, not hours: "School days lost before Phase 1" and "School days lost in Phase 2". Alec asked for hours. Days were chosen because each student's hours lost then follow their own schedule (a PD day costs a student who comes daily more than one who comes weekly), a flat number of hours would take the same from everyone and could go below zero, and a single PD day can be entered, not just whole weeks. Days become weeks through the number of days in the school's week, so day-cycle timetables work too. The hint says to count only days still ahead and lower it as they pass.
Sheets from 2026-11-25 are upgraded in place on their next load: Weeks off rows become School days lost (weeks times days in the week), and the Minutes heading becomes Minutes per visit with the dropdown.

## 2026-11-26 Lab time uses prompts, not initials
Supersedes the initials parts of the 2026-11-25 notes.
Students are known by their icon and their prompt. Alec: students get prompts from school, so the prompt is entered when the icon is made, and initials are not needed. The prompt follows the 2026-27 working doc's formula, technique + theme + an optional twist, and is picked from three lists in the facilitator's Settings tab (Techniques, Themes, Twists), never typed. The lists start with the working doc's examples. The sheet keeps only words on those lists, so nothing personal a student types can reach a board, Miro or the SOD+A map. Twists hide when the list is empty.
The icon is now required (Surprise me is there for anyone stuck), since with no initials it is how a student is recognized. The same prompt can go to two students; the icons tell them apart.
The Answers tab starts with Prompt, then "Who (only you see this)", the facilitator's own column for noting who is who. The script never sends it anywhere and keeps it when a student saves again. An Answers tab from before prompts is renamed "Answers before prompts" and kept, and a new one starts. Visits now log the prompt.
Miro badge: the icon with the prompt under it in VT323, one part per line. Laser tag: the icon alone (44 x 53 mm), since text on a laser needs outlines. The tiny pixel alphabet for initials is gone.
Drafts from before prompts keep their icon, times and row id; the student picks their prompt.

## 2026-11-26 SOD+A Live map
A new page at /live/ (public/live/index.html), outside the Next.js app like Lab Time. It shows a map with an icon for each student who checked in at a SOD+A lab today. Alec: only an icon, no link to more information, a drawn map with nothing from OpenStreetMap, and prompts as the detail.
The map is the site's own coastline (lib/worldOutline.ts, copied to public/live/world.js with a one-line node script; the coastline does not change). Schools are placed from latitude and longitude with Natural Earth I, scaled 185.02 and centred at (500, 297.54). Those numbers were worked out from the five cities on the reach map, which they reproduce to within 0.04 units.
The view starts as Canada's populated band and widens to take in every school, so the map grows as schools join. On a phone it keeps a readable width and scrolls sideways, starting centred on the labs.
Each lab is a dot with its city beneath the icons. Icons gather around the dot on a golden-angle spiral, at a fixed screen size, and new ones pop in. Hover, focus or tap an icon to see its prompt in a bubble; nothing links out. Each lab's sheet is asked every 2 minutes. Settings at the top of the page: refresh, icon size, city names on or off, the home view.
SOD+A still stores nothing. public/live/schools.json lists the schools (city, latitude, longitude, Lab Time link code), edited by Alec as schools join. Each school's own sheet answers ?pulse with today's icons and prompts only when its facilitator types Yes next to "Show on the SOD+A map" (off by default). No ids, times, group names or the Who column.
Flagged choices. Today, not live presence: the map never says who is in right now beyond the day. City names are shown (SHOW_CITY_NAMES turns them off). Calgary is listed with no code until STEMIA has its sheet, so it shows as a dot. The page is noindex while SOD+A is a pilot. ?demo shows four sample labs from the reach map.

## 2026-11-26 Lab time estimate, check-in card, map title
Step 04 "Your estimate" asks each student for a personal guess at the hours what they have planned will take. Alec: the goal is to help them measure the time it takes to experiment. It shows while a phase is on and is needed to save. Under it, Alec's sentences: "Your current schedule gives you # more hours before Phase 1 - Discovery is due. According to your estimate, you need # hours to complete what you had planned." The same sentences are on the saved card and after each check-in, after "So far you've done # hours in the lab for Phase 1 - Discovery", so a student sees planned, estimated and done together.
Flagged: when the estimate is more than the schedule gives, one more plain line says by how much ("That is 5 hours more than your schedule gives you."), with no advice. Remove it if it reads as pressure.
Estimates are in half hours and belong to the phase they were made for. When Phase 2 starts, the student is asked again. They are kept in the facilitator's Answers tab (Estimate (hours), Estimate for) and on the student's own pages, never on a board, the tablet picker or the map. The Answers columns changed again, so an older Answers tab is renamed "Answers before update" and kept.
Students read the phases as "Phase 1 - Discovery" and "Phase 2 - Action" in the new sentences, the due line and the done line. The first hours sentence keeps Alec's earlier wording.
Check-in card: a PNG the size of a bank card at 300 dpi (85.6 x 54 mm), from the saved card. The icon and a QR code holding "soda" plus 16 letters and numbers, a one-way code made from the student's row id. No prompt, name or times. The code can only check a student in. A phone that scans it sees text and nothing happens. A barcode scanner plugged into the lab tablet types it into the check-in page, which checks the student in for the time on now, or asks for their times first if none is on. Keys arriving under 80 ms apart count as a scan, so typing by hand never triggers one. Lowercase letters and numbers only, so keyboard language settings matter less. It needs a 2D scanner (QR); a 1D laser scanner cannot read QR codes.
A token check-in (tablet picker or card) no longer needs the student board on, since the token can only check in. The picker itself still needs the board, since it shows the group's icons.
SOD+A Live: the heading is "Working on projects today".

## 2026-11-26 Lab time sheet: less text, fewer columns
Alec: less text, easier to read cells, no overly large sheets.
Answers is now a short summary, one row per student, 7 visible columns: Prompt, Who, Plan h/wk, Estimate h, Done h, ✓, Updated. Numbers instead of sentences, dates as "Nov 26", cells clipped rather than wrapped, numbers centred. Each header has a note (hover) for what the column means; the ✓ note is the facilitator's checkbox question. Phase, Slots, Icon and ID are for the page and hidden. No columns beyond these, so the tab stays narrow.
The ten day columns (W1 Mon to W2 Fri, with slot names in each cell) are gone. The schedule is on the team board, where it reads as a picture. Plan h/wk replaces them in the sheet: the hours a week from the picked times, averaged over the rotation.
Done h is the hours checked in during the current phase, updated on every check-in and save. With Estimate h beside it, a row reads planned, guessed and done at a glance.
Visits has short headers (Prompt, Date, Time, Min), dates as "Nov 26", same columns as before.
Settings hints are a few words each ("On the student page", "Like 2027-02-12"), and the slot heading is "Min per visit". Columns are narrower.
Older tabs are converted in place on the next load, by column name, so the facilitator's Who notes, estimates and ticks carry over and no "before update" copies pile up. Only an Answers tab from the initials version, which has no prompts, is renamed and kept.

## 2026-11-26 Lab time icons: Start me off, Riso inks
Alec: the icons looked very much like Claude, generated rather than made. Two changes.
"Surprise me" is now "Start me off". It no longer makes a whole creature (a mirrored blob with eyes and an outline, the identicon recipe AI tools reach for). Each tap gives a beginning in black only: a ring, square, diamond, triangle, frame, line or a few mirrored dots, never the same twice in a row. Colour, detail and meaning are left to the student, so every icon is still their own. The preview board and the SOD+A map preview use a start filled with one colour and a few marks instead of creatures.
The palette is now Risograph print inks, chosen by Alec from four options (the old palette, Fab Lab materials, Riso inks, PICO-8): Black, White, Red, Orange, Yellow, Green, Teal, Blue, Purple, Pink, Gold, Sunflower, Mint, Aqua, Violet. The hex values approximate published Riso ink colours. The order of the 15 slots is unchanged, so icons already drawn keep their shapes and take the new colours. Lab Time and the SOD+A map hold the same list and must stay in step. The laser tag's groups are named after the colours (engrave-black, engrave-red...).

## 2026-11-27 Lab time: one script, sheets by email, codes
Alec: too complex for a new person. He would rather email participants a Google Sheet; the website asks them to connect it and gives a privacy statement; no names or info; dead simple for students.
One Apps Script now serves every school, owned by SOD+A, in a control sheet with a Schools tab (apps-script/lab-time/Code.gs, moved out of public/). Lab Time → Add a school makes the school's sheet, shares it with the facilitator, finds the city for the map and emails three steps. Lab Time → Add a school that already has a sheet registers LCC's first sheet. The script opens only sheets in the Schools tab, so a link to any other sheet gets nothing. Facilitators never see Apps Script or deploy anything.
Setup page: a privacy statement first, then one step, paste the sheet link. It returns the student link, the check-in poster, the team board link and the student board status, then a check of the Settings tab.
Students: one page. Prompt, icon, times with the hours tiles, and the estimate inside step 03 under the hours it is set against. The first save makes a six-character code from letters and numbers that are hard to misread (K7P-2QX). "Load my settings" (Alec's words) brings back prompt, icon, times and estimate on any computer. The saved card shows the code, a phone QR (?s=SHEET&code=CODE, taken out of the address bar once opened) and one download, "Download my icon", for Miro.
Check-in by code on any device: a phone that knows the student checks in at once; anywhere else, tap your icon (board on), type your code, or scan your card. A typed code on a phone offers "Remember me on this phone". Card QRs hold "SODA" plus the code, letters and numbers only, so a scanner types it the same on any keyboard layout.
The teacher's board shows each student's code (for one who lost theirs) and makes the group's check-in cards (print, two across, bank-card size) and laser tags (one SVG, 5 across, colours grouped for the laser) at once. Students no longer download cards or tags.
Answers: Code replaces Who. Older tabs are converted in place on the next load and every student gets a code. Alec asked for code, icon and prompt in the sheet: the first column is now the icon as a picture in the cell, then Prompt and Code. The script draws the picture itself from the stored pixels (a small PNG it writes by hand, since Apps Script has no canvas), so it always matches the page; the pixels column is now called Pixels and stays hidden. A picture that fails never stops a save. Due dates: Alec, dates should be read however they are written, so the sheet settles the format rather than the script guessing. Phase 1 due and Phase 2 due are calendar cells: double-click for a date picker; whatever is typed, Sheets makes it a date and shows it as "Feb 10, 2027", so a facilitator sees at once how it was read; anything that isn't a date is refused. The rest of the value column stays plain text so times stay as typed. Dates already typed as text (02/10/2027) are converted on the next load: a date that can only be one way (04/30/2027) sets the order for both, otherwise US English sheets read month first and others day first. One that can't be read stays as typed and is marked, and the setup page asks for a date from the calendar. The ?me and ?pulse endpoints are gone.
The SOD+A map asks the script once (?map=1) for every lab, kept a minute by the script. public/live/schools.json is retired. A school whose Settings say No shows as a dot with no icons.
Flagged choices. A code is the only key to a student's row: anyone with it can load and change their times, as with any shared password. Codes are not shown on the student board, the tablet picker or the map. Students who saved before this change have codes but were never shown them; the teacher prints their cards. Removed the older .hours-done rule that overrode the butter pill's size.

## 2026-11-29 Registering Hours: renamed, write-ins out, tidied for deploy
Alec: the aim is to log hours of time spent on SOD+A Challenge in creative spaces. Lab Time is now **Registering Hours**, at /hours/. Old /lab-time/ links forward there with everything after the ? kept, so student links, printed posters and phone QR codes keep working. Code moved to match: public/hours/, apps-script/hours/. The words follow: "Register your hours" and "Register" on the check-in screen, "Registered." when done, "So far you've registered # hours for Phase 1 - Discovery", "Saved. See you in your creative space.", a poster titled "Registering hours", "code cards" on the teacher's board, and the script's menu, sheet names, Settings title and welcome email. Alec's own sentences are kept as written; "lab" became "creative space" in one of them ("Curious about who else is in their creative space?"). Saved-on-device keys keep their old names, so phones and computers that know a student still do.
Safety. The Other write-in that Cursor added (uncommitted) is removed, Alec's choice: typed text would have reached the public map, the student board and the tablet, and a student could type a name. Prompts come only from the school's lists again, checked by the script on save. As a second guard, boards, the tablet and the map show a prompt only if every part is still on the lists, otherwise the icon alone; the teacher and the school's sheet still see it. The prompt hint is now "The ones you got from your teacher or facilitator." When something fails, a page now gets a one-word reason; Google's own error text, which can name sheets, goes only to the Apps Script Executions log.
Organization. The 15 colours, the 13 x 13 grid and icon drawing were copied in three files. They now live in public/shared/icons.js, loaded by both pages; Code.gs keeps the one copy it can't avoid. Removed an unused helper (xmlSafe). apps-script/hours/SETUP.md lists every file and what to commit.

## 2026-11-29 Registering Hours: teachers set prompts, three links, keytags
Alec: remove student prompt picking; the teacher loads prompts, typed or from a Rando Calrissian report; some facilitators will want to put in or change student prompts themselves, so the sheet is the parent. Fewer links and steps. Keytags with the icon and a scannable QR code or barcode, for students' bags or keys, and self check-in with a barcode or camera scanner. Student record: icon, code, QR code or barcode, up to 3 prompts.
The Answers tab is now **Students**, the facilitator's roster: Icon, Prompt 1, Prompt 2, Prompt 3, Code, then the hours columns. The facilitator adds a row per student with up to three prompts; the script gives each row a code (when the team board opens) and the student adds their icon, times and estimate from the website, found by their code. Students no longer pick prompts or create rows. An Answers tab is converted on the next load: its prompt is split into Prompt 1 to 3, codes and everything else carry over. The Techniques, Themes and Twists lists are no longer used. With prompts set by teachers, the list check on shared screens went too; boards, the tablet and the map show only students who have drawn an icon.
Onboarding (Alec's choice): he runs Add a school, and the email carries the links, so the setup page where facilitators pasted their sheet link is gone. The script makes a teacher key and writes the student link and team board link at the top of Settings. Links: the sheet and the team board for the facilitator, one student link for students (also the poster's QR code), and the public map. The no-link page now explains Registering Hours and shows the privacy statement. The team board asks for the teacher key once and keeps it on that device, never in a link; an old ?key= link still works and the key leaves the address bar.
The student link: a device that knows the student opens their page with Register your hours; any other asks for their code first ("Load my settings", Alec's words), typed or scanned. First time, the code opens the form (Design an icon, Design your schedule, with their prompts shown, not picked); after that, their page. "Not you?" makes the device forget them. Tablet mode (from the team board) is the shared screen: tap your icon, type or scan your code.
Printing, from the team board, QR code or barcode chosen first (Alec's choice), nothing stored: code cards for everyone (the code, the prompts, the icon once drawn), handed out before icons exist; laser keytags for students with icons: hole, icon, the code as a QR code or barcode, and the code in 5 x 7 pixel letters so it engraves like the icon; and the poster. Both codes hold "SODA" + the code, so scanners read either. The barcode is Code 128, written here; its table was checked (every pattern 11 modules, unique, even bars) but should be test-scanned. Keytag QR codes decode in testing.
Organization: QR codes, barcodes and pixel letters moved to public/shared/codes.js. The page went from 2,930 lines to about 2,490.

## 2026-11-29 Registering hours only in person or by the teacher
Alec: register your hours should only be a physical check-in in the lab or a teacher trigger. A phone can't prove where it is, so the rule is enforced by the teacher key: the script refuses a visit unless it comes with the key, and only Tablet mode sends it. Tablet mode asks for the key once per device (the lab tablet, or the teacher's own) and remembers it; opened from the team board on the same device it goes straight in. The teacher registers a student by opening Tablet mode on their own device and tapping the icon or typing the code.
Removed: Register your hours on the student's page, registering from a student's phone, "Remember me on this phone", and the poster, whose only job was phone check-in. The student link is for the icon, times, estimate and hours. Scanning a keytag at the student link's code box opens that student's page; in Tablet mode it registers their hours.

## 2026-11-29 Add students from a Rando Calrissian report; prompts in any form
Alec shared a Rando Calrissian class report (student names with INCLUDES / USES / EXPLORES prompts, and the activity's prompt lists as CSV) and the setup export (lists only). Concerns: the report has names; and, as with the dates, a sheet that fails unless prompts are typed one particular way (comma-separated cells) isn't simple enough: it should feel like an app.
Add students, on the team board: choose a report; it is read in the browser, never uploaded. The page lists each student's prompts with the name faded beside it, so the teacher can untick test runs (names like "tester" or "Run 1" start unticked) and anyone already in the sheet (same prompts, unticked with the reason). Only the prompts are sent; the script adds the rows and returns the codes in order. The teacher's computer pairs them with the names for "Who has which code · CSV", a private hand-out list saved there and nowhere else. Names are never stored, not even in the browser. The report's prompt lists go to a Prompts tab (one per cell, headed "Prompt 1 · INCLUDES" and so on) and become dropdowns in the Students tab's prompt columns; other words are still allowed, since a report's prompts don't always match the current lists (the sample has "scraps" and "a printer", the lists "fabric scraps" and "a printing machine").
Prompts in any form: one per cell, or all in one cell separated by commas, semicolons, "+" or new lines. The script reads them either way and tidies them into the three columns when the team board opens.
Settings with fixed answers are dropdowns: Yes or No for Students see the board and Show on the SOD+A map, 1 to 4 for Weeks.
Flagged for Rando Calrissian: the sample report says "Total Students: 3" above 26 students, and two students are both "LUCAS".

## 2026-11-29 One teacher page
Alec: directing a teacher to a Google Sheet and then a team board is extra work. Chosen: one teacher page on the website for everything; the sheet stays underneath as the record, optional to open. Sign-in by the link in the email (Alec's choice).
The team board is now the **teacher page**, in four tabs. **Students**: the roster with icon and code, prompts edited in place and saved as they change (a moment of green), Remove in two taps, Add a student, and Add students from Rando Calrissian. **Codes & tablet**: the student link, print code cards and laser keytags (QR code or barcode), Tablet mode, Open the sheet. **Who's in when**: the grid. **Settings**: group name, school days as checkboxes, timetable as a dropdown (same every week, 2- to 4-week rotation), time slots as rows (name, time, minutes per visit from a list), phase dates as calendars, days lost as numbers, the optional question, and the two switches as checkboxes. Saving writes the Settings tab by label, so the sheet always matches; changes made in the sheet show on the page.
Sign-in: the email's teacher page link carries the teacher key (?key=); the page keeps it on that device and takes it out of the address bar. The Settings tab's "Team board" row is now "Teacher page", with the same link, and follows the key if a teacher changes it. A device without the key asks for it once. The email now has two links, the teacher page and the student link, with three steps all on the teacher page.
Flagged: the teacher page link is a password in a link. Anyone who has the email can sign in; changing the Teacher key in the sheet shuts that out.

## 2026-12-01 Codes keep their dash in the sheet; Tablet mode is Student login
Alec: the sheet dropped the dash in student codes. The Code column now shows them as the cards do, K7P-2QX, and is plain text so Sheets never reads a code as a date or a number. Codes given before this get the dash the next time the teacher page opens. The script still compares the six characters, so a code is found with or without the dash.
Alec: "Tablet mode" is now **Student login**: the link on the teacher page, its tab (Codes & login), the key prompt, the welcome email and SETUP.md. "Lab tablet" still names the device. Flagged: "login" can suggest student accounts; nothing about a student changed, and no student signs in to anything.

## 2026-12-02 Miro badges for the whole group
Alec needs every student's card for the Miro board without downloading each one. The teacher page's Codes & login tab has **Miro badges · ZIP**: the same picture a student gets from Download my icon (icon, prompts, white sticker), for every student who has drawn an icon, in one zip. Numbered in the roster's order so matching prompts don't overwrite each other. No code and no name on a badge, since Miro boards are shared beyond the class. The zip is written on the page (files stored, not compressed: PNGs are compressed already); Miro takes pictures, not zips, so unzip and drag them in.
Next, discussed and not built: when a student misses a slot, tell the teacher, not the student. The teacher decides whether and how to reach out, through the school's own channels.
