# QC round 1: Design

Commit d283a68, served at http://localhost:4317/. Chromium, 1440×900 and 390×844 (DPR 2). Screenshots are in
`/private/tmp/claude-502/s/463271098365/scratchpad/qc/design/r1/` (`d-` is desktop, `m-` is mobile). Below, `r1/` stands for that folder.

## Verdict

Close, with no blockers. The four ShopOS folders sit well on their own charcoal shelf and are clearly "made by ShopOS" without shouting. Search, the next-step card and the sent confirmation are good.
What still needs fixing: the brief box is as heavy as the card it should follow, the Dashboards table has a misaligned column, the ShopOS tables use a bigger type size than the existing Rules table, and the ShopOS tag is a one-off badge built from raw values.

## Findings

### Should fix

1. **The brief is not "small and light". It competes with the next-step card, and after the fold it is the heaviest thing on the page.**
   Where: `#/`, flow `next` 0, 1 and 4. `css/app.css` `.brief`, `.brief__send`.
   Evidence: in the open state the brief is the same white 18px-radius card as the next-step card (579 vs 445 px wide, 430 vs 362 px tall). It has the same 20px/600 heading and its own black primary button, so two dark primaries sit side by side (`r1/d-01-home-next.png`). On a phone, "Open your dashboard" and "Send" are two full-width black buttons one after the other (`r1/m-01-home-next-full.png`). Once folded, the strip is one line and the brief becomes a full-width 1040 px card under it (`r1/d-02-strip.png`, `r1/m-02-strip.png`).
   Smallest fix: make the brief read as secondary. Use a `bg-secondary` surface, or no card, with a `--text-md` heading and a secondary or outline Send button. In the strip state, cap it at the strip's visual weight: one row of fields, no big heading.

2. **Dashboards table: the "Where" header is not over its column.**
   Where: `#/f/dashboards` (flow `shopos` 6). `css/app.css` `.rtable--dashboard .rt__row{grid-template-columns:minmax(0,1fr) 170px auto 36px}` and `js/app.js:1072`.
   Evidence: the header "Where" starts at x=1154, but the values ("Looker Studio") start at x=1073, 81 px apart. The cause is the `auto` column: in the header it is empty, so it has 0 width, while in the rows it holds the Open button (`r1/d-16-dashboards.png`; DOM measurement).
   Smallest fix: give the Open column a fixed width (for example `96px`) instead of `auto`.

3. **The ShopOS tables use a second type scale for rows.**
   Where: Skills, Routines, Dashboards and Workflows lists compared with Rules (`#/f/playbook`). `css/app.css:1227-1230` (`.rtable--shop .rt__n{font-size:var(--text-md)}`, `.rt__row{min-height:68px}`).
   Evidence: ShopOS row names are 16px in 68px rows. The Rules table uses the same `rtable` with 14px names in 60px rows (`r1/d-10-skills.png` and `r1/d-48-ref-playbook.png`). The ShopOS side panel's description and steps are also larger than the existing document panel (`r1/d-11-skill-open.png` and `r1/d-43-ref-doc-open.png`).
   Smallest fix: use one size for all tables. Given Sai's eyesight, raising Rules to match is better than shrinking these.

4. **`.shoptag` is a new badge made from raw values, and it is 11px on the shelf.**
   Where: the home shelf labels, folder headers, search group headers and panels. `css/app.css:1220` and `:1223`.
   Evidence: `font-size:12px` (11px under `.label--shop`), `border-radius:6px` and `height:20px/18px` are hard-coded. The computed size on the shelf is 11px/600 (DOM measurement). The design system already has `.ds-badge`, which the panels use for "rule".
   Smallest fix: build it as a `.ds-badge` variant (black fill) with `--text-xs` and a radius token, and drop the 11px override.

5. **Routines on mobile: names are cut off, and the schedule disappears.**
   Where: `#/f/routines` at 390 px. `css/app.css` `.rtable--routine` at `max-width:820px` (`128px` column) together with `.rt__n` `nowrap`.
   Evidence: "Daily reviews di…" and "Weekend offer …" (`r1/m-14-routines.png`). Only "Next run" is left, so "Runs" (the schedule, which the brief asks for) is hidden.
   Smallest fix: let the names in the ShopOS tables wrap to two lines on a phone, and show the schedule as the second line in place of the description, for example "Every Monday at 09:00".

6. **Workflows: the step chips wrap badly.**
   Where: `#/f/workflows`. `.wsteps--inline`.
   Evidence: on desktop at 1440, "and 2 more" drops alone onto a second line in the "Launch a new store" row (`r1/d-18-workflows.png`). With the panel open, every row wraps to two lines and the descriptions are truncated (`r1/d-19-wf-open.png`). On a phone the steps are hidden entirely, so the list shows the name only (`r1/m-18-workflows.png`).
   Smallest fix: show the first two steps plus "and N more" on one line with `nowrap` (or the count alone, "6 steps"). On a phone, put that count as the second line.

### Nice to have

7. **Three phrasings for one idea, and ShopOS named twice.** The folder header reads "[ShopOS] Set up for you by ShopOS". The shelf says "[ShopOS] Set up for you" and search says "Folder · Set up by ShopOS" (`r1/d-10-skills.png`, `r1/d-31-search-results.png`). Use "[ShopOS] Set up for you" everywhere. Also, the shelf label replaces the folder's description, which the other folders keep ("Logos, colours, type, characters"). Consider keeping the description as well.
8. **The ShopOS panel header is a new layout.** It shows an icon and the ShopOS tag above the title, and drops the kind badge and the rename pencil. The existing panel puts the title first, then a `ds-badge` (`r1/d-11-skill-open.png` and `r1/d-43-ref-doc-open.png`). Also, Skills and Workflows show three actions in a 2×2 grid, which leaves Delete alone in a half-width slot. Match the existing header and give the grid four items or a full-width last row.
9. **The dashboard is linked twice at first view.** The "Check your dashboard" pill sits about 50 px above "Open your dashboard" in the card (`r1/d-01-home-next.png`). Hide the pill while the full card is open.
10. **Two identical green ticks are stacked after sending** (the strip, then "Brief sent…"; `r1/d-07-sent.png`). Use a smaller or neutral tick for the sent note.
11. **The attach dialog hides what is already picked.** It says "1 file picked", but cheese-pull-reel.mp4 is in Media, below the visible Brand kit list (`r1/d-04-attach.png`). List picked files first, or show them as chips under the search field.
12. **An empty Skills folder contradicts its own description.** The header still says "Skill files ShopOS set up for you" above "Nothing in Skills yet" (`r1/d-20-skills-empty.png`).
13. **The dark icon tiles in the next-step card** (`.nextitem__ic`, a black fill) are a new treatment. Icon tiles elsewhere are light (`bg-tertiary`), for example in the table rows. This is acceptable as part of the ShopOS black-and-white look, but it adds to the amount of black on that screen.

## Checks that passed

- **Folders:** the ShopOS covers are charcoal with white pixel art, and the cover footer reads "ShopOS" where the number would be. The shape, cover size, shelf and label grid are the same as the existing folders. The difference is clear but not loud, and the logo rule (black and white only) is kept (`r1/d-60-home-bottom.png`, `r1/m-01-home-next-full.png`). The folder headers, "Add a …" buttons, edit and add dialogs, error states and empty states match the existing patterns (`r1/d-12-skill-edit.png` and `r1/d-49-ref-addrule.png`; `r1/d-13-skill-add-err.png`; `r1/d-20-skills-empty.png`).
- **Next-step card:** prominent. It has a green tick, a 20px heading, three clear rows with counts, and a primary "Open your dashboard" button. "Hide this" folds it into a one-line strip at the top of home that keeps the links, "Show more" and "Open your dashboard", so it stays findable (`r1/d-02-strip.png`).
- **Sent confirmation:** calm. "Brief sent to Herd Unherd", then when they reply and where, then a secondary "Write another brief". The sending state disables the fields and shows the pixel loader (`r1/d-06-sending.png`, `r1/d-07-sent.png`).
- **Search:** Cmd+K opens it. Results are grouped under folder headings, with ShopOS groups tagged, and each result shows the file name in bold with its type underneath. The arrow keys move the selection and Enter opened the selected skill (the URL became `#/f/skills/f103`). With nothing typed it shows "Jump to a folder" and a one-line hint. The no-results state names the query and suggests what to try, with "Clear the search" (`r1/d-30…32`, `r1/d-70-search-olio-arrows.png`, `r1/m-70-search-olio-arrows.png`).
- **Needs attention:** no "needs attention" or "to review" copy is left in `js/` or `index.html`, apart from a code comment. "Check your dashboard" appears in the home pills and on draft-rule and not-in-use notes in the file panel, which are sensible places (`r1/d-50-draft-rule.png`).
- **Copy:** no em dashes in any added line. "MCP" appears only in the Claude/ChatGPT connect flow (`js/app.js:628`), which is out of scope. No Geist Mono. New copy is short and plain.
- **Type tokens:** `css/linear.css` now sets `--text-xs`/`--text-sm` back to 12/14px app-wide. The existing screens still look right with it, and it helps legibility.
- **Errors:** no console errors in any state I captured.
