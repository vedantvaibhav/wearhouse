# QC round 2: Accessibility

Reviewer: Accessibility. Build: 462bcb8 at http://localhost:4317/, Chromium (playwright-core), keyboard only, 1440×900 unless noted.
Evidence (scripts `t1`–`t17.mjs`, screenshots): `/private/tmp/claude-502/s/463271098365/scratchpad/qc/accessibility/r2/` (called `r2/` below).

## Verdict

Ready for Sai from an accessibility view. All of round 1's blockers and should-fixes are fixed and re-verified by keyboard: focus now lands somewhere sensible after every action, the menus and dialogs work, search and the brief work end to end, placeholders pass, and all asked-for columns show at 200% zoom. Two nice-to-haves remain. No new problems from the focus changes. No page errors in any run.

## Findings

### 1. Nice to have: Escape or Tab from a "⋯" menu in the four ShopOS tables returns focus to the row, not to the "⋯" button
- **Where:** `/f/skills` (same on the other three tables).
- **Evidence:** Enter on "Actions for olio-voice" focuses "Open details". Escape then lands on the row button "olio-voice…", and Tab does too. In the file grids (`/f/ads`) and the account menu, Escape returns to the "⋯" or Account button as intended. Closing the edit dialog and Save also return to the "⋯" button.
- **Impact:** Small. Focus stays in the same row, one stop earlier than expected. Nothing is lost.
- **Fix:** Where the menu closes, restore focus to `[data-act="menu"]` in that row, not to the first match in the row.

### 2. Nice to have: attaching or removing a file in the brief isn't announced
- **Where:** Brief, after "Attach 1 file" and after "Remove <file>".
- **Evidence:** In the attach dialog the live region says "1 file picked", "2 files picked", "2 files picked" after an un-pick (`r2/t7.mjs`). After the dialog closes the region is empty (`SR:`) and stays empty after Remove. Focus goes to "Attach more", and the new chip is not read.
- **Fix:** Call `say('cheese-pull-reel.mp4 attached')` and `say('… removed')` in those two actions.

## Re-checked, all pass

- **Focus after actions** (Tab/Enter/Escape only):
  - Next-step card "Skills" → `/f/skills`, focus on the `h1` "Skills", no ring on it (outline none).
  - Enter on a skill row → panel `h2` "olio-voice"; the first Tab reaches "Edit" (was 20 Tabs).
  - Escape on the panel → back on that row. Same for an old Ads file (`h2` in panel, Escape back on the tile).
- **"⋯" menus:**
  - Enter focuses the first item ("Open details").
  - Down and Up move, End goes to "Delete", Home to "Open details".
  - Escape closes. Tab closes.
  - Choosing Edit opens the dialog on "Name".
  - Same on the account menu (Down, End, Escape) and the file-grid menu.
- **Edit dialog:**
  - Tab wraps: `… Cancel | Save changes | Close | Name | …`. Shift+Tab wraps backwards too. It never leaves `#modal`.
  - Save returns focus to the "⋯" button. Escape returns focus to the same button.
  - Typing in Name and "What it does" keeps focus, with no jumps.
- **Empty "Add a skill" save:** focus on "Name" (`aria-invalid`), 3 `role=alert` messages ("Give it a name." and two more). Escape returns to the "Add a skill" button.
- **Search:**
  - Ctrl+K opens it with focus in the combobox.
  - Typing keeps focus. Arrows move the selection and focus stays in the input.
  - Enter opens "olio-ad-maker" with focus on the panel `h2`.
  - Escape returns to the control that had focus before.
  - The "no results" state has `aria-expanded=false`.
  - Tab wraps inside the dialog (Close, Clear the search, input).
- **Live region** (the `.ds-sr-only[aria-live]` is one persistent node, updated after a short pause):
  - Search: "11 folders. Type to search them all." then "6 results in 2 groups" then "No results".
  - Attach dialog: "2 files picked", "3 files picked", "2 files picked".
- **Brief by keyboard:** type, pick a studio by letter ("content-factory"), "Attach from the Warehouse" opens on "Find a file", Space picks, Attach returns focus to "Attach more" with chip "Remove cheese-pull-reel.mp4", Remove returns to Attach, Escape on the dialog returns to the Attach button. Send shows "Sending" then focus moves to "Brief sent to Content Factory". The attach dialog also wraps Tab.
- **Contrast:**
  - Placeholders are now `rgb(111,110,119)` on white, **5.03:1** (was 3.68:1). Checked in the brief, attach dialog, and the add and edit dialogs (skill and routine).
  - The ShopOS tag is `ds-badge`, 12px, white on `#282a30`, **14.3:1**.
  - "Attach from the Warehouse" and "Hide this" are 14px at the same `#6f6e77`.
- **200% zoom (720×450)** on all four folders (`r2/z200-*.png`). No horizontal scroll. Every asked-for column shows as a labelled line under the name:
  - Skills: "Updated: 5 hours ago".
  - Routines: "Runs / Last run / Next run".
  - Dashboards: "Where: Looker Studio" and an "Open" button.
  - Workflows: "6 steps: Set up the Warehouse, …", wrapping onto two lines.
  - The folder header reads the ShopOS tag plus "Set up for you", with no clipping.
- **Focus ring and old areas:** the ring still shows on tiles (`r2/f-ads-focus.png`). Inputs show a 1.5px ring on their wrapper. No ring on focused headings. The account menu and file menus work.
- **Sai 10-second check:** the home page reads in about 10 seconds (`r2/g-home.png`).
  - The 20px heading "Your Warehouse is set up".
  - Three 64px items with plain names and counts.
  - A single filled button, "Open your dashboard".
  - The brief has an 18px heading and labels "What do you need?", "Studio" and "Optional".
  - Send is clearly a button, though quiet (outlined).
  - The weakest text is the 14px grey "Hide this" and "Attach from the Warehouse" (about 5:1). That is acceptable, not a finding.
