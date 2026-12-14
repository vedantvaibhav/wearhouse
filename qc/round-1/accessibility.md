# QC round 1: Accessibility

Reviewer: Accessibility. Build: d283a68 at http://localhost:4317/, Chromium (playwright-core), 1440×900 unless noted.
Evidence folder (scripts, screenshots, JSON): `/private/tmp/claude-502/s/463271098365/scratchpad/qc/accessibility/r1/` (called `r1/` below).

## Verdict

Not ready for Sai yet. Text contrast, labels, roles, 200% reflow and reduced motion mostly hold up. Keyboard use does not. After almost every action (open a folder, open an item, save, submit with errors, close a dialog, pick a search result, open a "⋯" menu) focus falls back to `<body>`. Dialogs don't trap focus. The "⋯" menus in the new tables can't be used from the keyboard at all. Most of this comes from one root cause in `paint()`, so one small fix clears most of it.

## Findings

### 1. Blocker: focus is lost after most actions, because `paint()` only restores focus to elements that have an `id`
- **Where:** `js/app.js:206-212` (`paint`), which affects every new part.
- **What:** `paint()` swaps `innerHTML` and puts focus back only when the focused element has an `id`. Buttons and links don't have one, so focus drops to `<body>`, and the next Tab starts again from the Warehouse logo.
- **Evidence** (`r1/s6-kbtasks.mjs`, `r1/s7-brief-search.mjs`, `r1/s9-search.mjs`, `r1/s15-count.mjs`). Focus landed on `BODY` after each of these:
  - Enter on "Skills, 5 skills ready" in the next-step card (lands on `#/f/skills`)
  - Enter on a skill row (the side panel opens). It then takes **20 Tabs** to reach the panel's Edit.
  - "Save changes" in the edit dialog, and Escape on the edit dialog
  - Submitting "Add a skill" empty. Three `role=alert` errors show, but focus is on `BODY` and the dialog is still open.
  - Escape on the attach dialog
  - Enter on a search result, and Escape on search opened from the top "Search" button
  - Escape on the side panel
  - Enter on "Send" in the brief. Focus is on `BODY` for the 1.2 s of "Sending", then moves to the "Brief sent" heading, which is good.
- **Smallest fix:**
  1. In `paint()`, when there's no `id`, also restore focus by `[data-act][data-id]` (or give controls stable ids).
  2. In `closeModal()` (`js/app.js:1639`), remember the opener on open and focus it on close.
  3. After a route change, focus the page `h1` or the panel heading (`tabindex="-1"`, as the brief's sent heading already does).
  4. In `shop-save` (`js/app.js:1825`), focus the first invalid field, as `brief-send` does at `:1863`.

### 2. Blocker: the "⋯" Actions menus on the Skills, Routines, Dashboards and Workflows tables don't work by keyboard
- **Where:** `shopTable` and `shopMenu`, `js/app.js:1075-1098`.
- **What:** Enter on "Actions for olio-voice" opens the menu, but focus goes to `BODY`. ArrowDown does nothing, and Tab goes to "Warehouse home". Copy link and Delete can't be reached in place. Edit is still reachable through the panel.
- **Evidence:** `r1/s15-count.mjs` output: `after Enter on Actions: focus BODY | menu open: true`, `ArrowDown -> BODY`, `Tab -> A Warehouse home`.
- **Smallest fix:** When a menu opens, focus its first `menuitem`. Move with Up and Down, and on Escape return focus to the "⋯" button. Finding 1's fix covers the return.

### 3. Should fix: dialogs don't trap focus
- **Where:** `shellOf` at `js/app.js:1281` (edit, add and attach dialogs) and `palShell` at `:677` (search). All have `aria-modal="true"`.
- **What:** Tab past the last button leaves the dialog for the page behind it.
- **Evidence:**
  - Edit dialog cycle: `in-sedesc | in-sesteps | Cancel | Save changes | OUT:Flows | OUT:Warehouse | OUT:README …` (`r1/s6-kbtasks.mjs`)
  - Search "no results" state: `Close → Clear the search → Flows` (`r1/s9-search.mjs`)
- **Smallest fix:** On Tab or Shift+Tab inside `#modal`, wrap focus between the first and last focusable element, or set `inert` on `#app` and `#panel` while a modal is open.

### 4. Should fix: the search result count isn't reliably announced
- **Where:** `palBody`, `js/app.js:687`.
- **What:** `#pal-count` (`aria-live="polite"`) is rebuilt on every keystroke, because `paint('pal-body')` replaces it. Screen readers often ignore a live region that is replaced rather than updated. The attach dialog's "1 file picked" (`:1309`) has the same problem: the whole modal repaints.
- **Evidence:** After typing "friday", `same node? false` (`r1/s9-search.mjs`). Same check for `.attdlg__n`: `false` (`r1/s8-brief2.mjs`).
- **Smallest fix:** Put `<p id="pal-count" aria-live="polite" class="ds-sr-only">` in `palShell()` (it's painted once) and set its `textContent` from `render()`. Do the same for the attach count.

### 5. Should fix: placeholder text is 3.68:1
- **Where:**
  - "A reel for the Friday offer" (brief)
  - "logo, menu, reel…" (attach dialog)
  - Every Name, "What it does" and Steps placeholder in the add and edit dialogs
- **What:** `--text-placeholder` resolves to `rgb(134,132,141)` on white, which is **3.68:1**. It's 3.53:1 on the disabled grey while sending. Sai reads these as hints.
- **Evidence:** `r1/contrast-all.json`, `r1/s2-contrast.mjs`.
- **Smallest fix:** In `css/linear.css` (light), set `--text-placeholder: var(--text-tertiary)`. That's `#6f6e77`, 5.03:1. `tokens.css` stays untouched.

### 6. Should fix: the ShopOS tag and the "Set up for you" line are the smallest text on the overview, and get cut off at 200%
- **Where:**
  - Shelf labels, `css/app.css:1223` (`.label--shop .shoptag`): **11px**, 18px tall
  - `.label__s`, `css/app.css:326`: **12px**
  - `.shoptag` elsewhere, `:1220`: 12px
- **What:** This is the only visible thing that says "set up for you by ShopOS" on the overview. At 720×450 (200% zoom) the line clips to "ShopOS Set up fo", with no ellipsis visible.
- **Evidence:**
  - Sizes in `r1/contrast-all.json`
  - `r1/z200-home-next.png`, bottom shelf
  - The `ellipsis` list in `r1/s11-zoom.mjs` output: `label__s "ShopOSSet up for you"`
- **Contrast is fine:** tag 14.3:1, line 12.9:1.
- **Smallest fix:**
  - Tag at 12px minimum everywhere, 13px on shelf labels.
  - Shorten the shelf line to just the tag, or let `.label--shop .label__s` wrap.

### 7. Should fix: at 200% zoom the ShopOS tables drop the columns that were asked for
- **Where:** `css/app.css:1075` (`.rt__sm{display:none}` at ≤820px) and `:1241-1245`.
- **What:** At 720 px wide (1440 at 200%), these columns are hidden:
  - Skills: "Updated"
  - Routines: "Runs" and "Last run"
  - Dashboards: "Where"
  - Workflows: "Steps"

  The details are still in the side panel, but at 200% zoom, which is likely how Sai will use it, the Workflows list shows no steps.
- **Evidence:** `r1/s13-cols.mjs` output (`Steps(HIDDEN)`, `Updated(HIDDEN)` …) and `r1/z200b-sheet2.png` (workflows, bottom left).
- **Smallest fix:** Below 820px, stack the secondary cell under the name inside `.rt__main` (one extra line) instead of `display:none`.

### 8. Nice to have
- **"No results" combobox points at nothing.** In the "no results" state, `#pal-in` keeps `aria-expanded="true"` and `aria-controls="pal-list"`, but `#pal-list` isn't rendered (`r1/s9-search.mjs`: `aria-controls target exists: false`). Set `aria-expanded="false"` when the list is empty (`js/app.js:679`, `:688`).
- **Empty column header on Dashboards.** The Dashboards table's third column header is empty (`columnheader` with no name, `r1/ax-snapshots.txt`). Name it "Open" with `ds-sr-only`, or `aria-hidden` the column header.
- **Folder header reads "ShopOS Set up for you by ShopOS".** Give the tag `aria-hidden="true"` there (`r1/ax-snapshots.txt`, skills table).
- **Panel Delete is 4.44:1.** The "Delete" button in the side panel is `rgb(217,45,32)` on `rgb(254,243,242)`. It's the shared file panel, so this isn't new to this round, but it shows on every ShopOS item.
- **Edit dialog at 200%.** The title and subtitle stay pinned while the body scrolls. Fields slide up under "Changes are saved to Skills for everyone." with no divider, so they look overlapped (`r1/z200b-sheet1.png`, top left). Add a hairline under the header when the body is scrolled.
- **Small meaningful text under 14px:**
  - Table column headers: 12px
  - Search row counts ("4 routines"): 12px
  - Mono captions on the ink covers ("ShopOS ···· 5 skills"): 8px, `aria-hidden`, and repeated in the sleeve's name and the label

## Passed

- **Text contrast (AA).** I measured every text node in the next card, strip, brief (all states), attach dialog, the four tables, panels, add and edit dialogs, the empty state and search. Results: `r1/contrast-all.json`.
  - Only placeholders and Delete fail (findings 5 and 8).
  - Grey secondary text `#6f6e77` is 5.03:1 on white and 4.52:1 on the selected search row.
  - ShopOS tag: 14.3:1.
  - Cover title on the ink covers: white on `#484848`, 9.15:1.
  - Errors: 4.83:1.
- **Focus ring.** The ring (`2px #fff + 3.5px #282a30`) is 14.3:1 and shows on every stop I tabbed in the new parts: next-card items, Hide this, Open your dashboard, the brief fields and Send, attach checkboxes, chip remove, table rows, Open, ⋯, search Close and Clear. See `r1/ring-home-sheet.png` and `r1/ring-sheet2.png`. Tab order follows the visual order.
- **Brief by keyboard, end to end.**
  1. Type the need, pick a studio (typing a letter), Attach.
  2. In the dialog, filter, Space to pick, then "Attach 1 file". Focus returns to "Attach more".
  3. The chip's "Remove logo-primary.svg" returns focus to Attach.
  4. Send moves focus to "Brief sent to Content Factory" (`role=status`). "Write another brief" focuses the first field.
  5. Sending empty focuses the first invalid field, with `aria-invalid`, `aria-describedby` and a `role=alert` message.
- **Hide this and Show more** pass focus to each other correctly.
- **Search.**
  - Ctrl+K and Cmd+K both open it.
  - The input is a `combobox` with `aria-controls` and `aria-activedescendant`, and focus stays in it.
  - The arrows move `aria-selected` and Enter opens the result.
  - Groups are `role=group` with a folder name. Options are named "file name + type".
  - The empty state and the "no results" state have clear copy and a "Clear the search" button.
- **Names.** No unnamed buttons, links or fields in any new state (`r1/ax-snapshots.txt`).
  - Icon buttons have names ("Actions for …", "Remove …", "Close").
  - "Open your dashboard" and "Open" start with their visible text (label in name).
  - Selects are labelled ("Studio", "Runs", "At").
- **200% zoom (720×450).** No horizontal scrolling in any of the 20 states (`r1/s11-zoom.mjs`, `r1/z200-*.png`, `r1/z200b-*.png`). Apart from findings 6 and 7, nothing overlaps or gets cut off. The dialog bodies scroll.
- **Reduced motion.** With `reducedMotion: 'reduce'`, no animation runs longer than 0.01 ms on load, in the tables, panel, dialogs or search (`r1/s14-motion.mjs`). With no preference, they run 240 to 420 ms.
- **The Sai check.** The next-step card and the brief each read in about 10 seconds:
  - The headings are 20px.
  - The items are 64px tall, with the name and "5 skills ready".
  - The labels are plain ("What do you need?", "Studio", "Optional").
  - The "sent" message says who and when.
  - The four tables are calm, with 16px names and 14px descriptions.
  - The weak spots are the small ShopOS markers (finding 6) and the columns that drop out at zoom (finding 7).
