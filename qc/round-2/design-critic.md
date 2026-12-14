# QC round 2 · Design critic · Warehouse landing (`/landing`)

**Overall: FAIL. One major is left, and the rework introduced it:** the "Make with Sloosh" ads now crop through their own headlines at 1440, 1024 and 768. The rest is minors and nits.

The rework is a big step up:
- The hero is now the nine-shelf wall, and it reads unmistakably as Warehouse.
- Every split pane fits its box at every width.
- The headings are in Warehouse's type.
- The demo entry lands on Olio's home.

**How I tested.** Playwright (Chromium 136) with a fresh context on every run, at 1440×900, 1024×900, 768×900, 390×844 and 320×844, with `reducedMotion: 'reduce'` for the static captures.
- I clicked every tab in all three tab lists at every width (6 split panes and 4 library tabs × 5 widths).
- I measured each pane's furthest descendant against its media box, and each card against its board.
- I re-ran the contrast and focus-order scripts from round 1.
- I clicked "Look around Olio's demo" at 1440 and 390.

Scripts are in `/private/tmp/claude-502/s/999086148671/scratchpad/qc-design/r2/`.

Full pages (downscaled): [1440](shots/design/00-full-1440.png) · [1024](shots/design/00-full-1024.png) · [768](shots/design/00-full-768.png) · [390](shots/design/00-full-390.png) · [320](shots/design/00-full-320.png)

---

## A. My round-1 items (owner D)

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| **F02** | Hero becomes the nine-shelf wall; 3×3 list | **PASS** (one new minor, R2-m1) | 5 + 4 sleeves at 1440, 1024 and 768; 3 + 3 + 3 at 390 and 320. The window frame shows no greeting, no name and no ChatGPT, and only the shelf names sit on the wall. The 3×3 list uses the app's shelf icons and the agreed lines ([hero 1440](shots/design/01-hero-wall-1440.png), [3×3](shots/design/03-shelves-3x3-1440.png), [hero 390](shots/design/04-hero-notes-390.png)). The sleeve numbers restart on each plank: see R2-m1. |
| **F04** | Split media box overflow | **FAIL** (major, R2-M1) | **Fitting is fixed.** Across all 30 pane states I measured 0px overflow on every side (1px at the bottom of the video pane is the native control bar). Every card sits inside its board: DESIGN.md at 1440 is x 758–1198 inside 716–1240, and at 320 it is x 32–288 inside 16–304. Splits stack at ≤900. ([1440](shots/design/07-all-panes-1440.png) · [1024](shots/design/07-all-panes-1024.png) · [768](shots/design/07-all-panes-768.png) · [390](shots/design/07-all-panes-390.png) · [320](shots/design/07-all-panes-320.png)). **But** the new ads grid crops the ad creatives through their headlines (R2-M1). |
| **F05** | Learnings gets its own art | **PASS** | A light bulb on green, drawn on the same pixel grid as the others, and clearly different from Voice's teal microphone at every width. |
| **F06** | Display type in Warehouse's voice | **PASS** | Measured `.lp-h1` 72/63.5/47.6/40px, `.lp-h2` 48/45/33.8/30px and `.lp-statement`, all at weight **500** with **-0.02em** tracking at every width. |
| **F10** | Closing section | **PASS** | "See a Warehouse up close." with the demo button and the note. The tile now uses `--cta-solid`, the same ink as the button. |
| **F13** | Manrope everywhere | **PASS** | "Workshop N" and the list numbers are Manrope with tabular figures. The only remaining mono text is the DESIGN.md sample (`lp-code`) and the app's own `cover__m` sleeve meta, both allowed. |
| **F14** | Nav on the column; product name kept on phones | **PASS** | The nav bar equals the column at every width: 200–1240, 39–985, 31–737, 16–374 and 16–304. At ≤420 "Warehouse" stays and the ShopOS wordmark drops. |
| **F15** | Wraps and crops | **FAIL** (minor, R2-m3) | `text-wrap:balance` is on the list titles, and the 768 "…for / you" orphan is gone. The brand kit screenshot is clean at ≥768. **Still open:** at 390 the workshop 3 flyer still cuts the storefront at the awning, and at 390 and 320 the brand kit crop slices the third tile column ([workshops 390](shots/design/08-workshops-390.png), [loop 390](shots/design/09-loop-uikit-390.png)). |
| **F16** | Duration pill on video thumbnails | **PASS** | `.th__dur` pills read 0:21, 0:42, 0:14 and 1:32. Captions say "Videos" ([1440](shots/design/10-videos-duration-1440.png)). |
| **F17** | Token hygiene | **PASS** | Tile uses `--cta-solid`, code uses `--text-xs`, and the success tick uses its token. |
| **F21** | Indicator inset; footer © contrast | **PASS** | The bar clears the item's corner. The footer © no longer appears in the low-contrast list. |

**Demo entry (`/?demo=olio`), checked as the coordinator asked: PASS.**
- The hero button leads to `http://localhost:4317/#/` and Olio's home, with no sign-in and no setup, and no console errors at 1440 or 390.
- It shows 7 folders (Brand kit, Media, Ads, Competitors, Moodboards, Customer reviews, Rules), exactly as the note under the button says.
- Back returns to `/landing/`.

Screenshots: [1440](shots/design/12-demo-olio-1440.png) · [390](shots/design/13-demo-olio-390.png). The demo greets the visitor as a real person; see R2-m5.

---

## B. Fresh pass of the round-1 checklist

| # | Check | Verdict | Notes |
|---|---|---|---|
| 1 | Feels like Warehouse, not a brand.ai reskin | **PASS** | The hero is now the app's own wall in an app window, and the 500-weight type matches the app. The page reads as Warehouse from the first screen. |
| 2 | Sits on Warehouse's column, tokens and components | **PASS** | Column = `--wall-w` and the nav aligns to it. Uses the `ds-btn`, `ds-tabs--underline`, `.th__dur`, shelves, sleeves and planks components. There's no horizontal overflow at any width (320–1440). |
| 3 | Hierarchy, whitespace, alignment, type scale | **PASS** (nits) | The hero now builds clearly: eyebrow, heading, lede, buttons, note, wall. See nits for the 320 H1 and the 390 list length. |
| 4 | Every section works at all widths | **FAIL** | R2-M1 (ads crop). Everything else fits. |
| 5 | WCAG AA contrast | **PASS** | The new text passes: the note line is 5.03:1 at 13px, the window crumb 5.03:1, the window search 4.75:1, and "Olio Pizza · demo" 5.03:1. The sleeve art exception from round 1 is unchanged (nit). |
| 6 | Focus visible, tab order sane | **PASS** (minor R2-m4) | Every stop has the ink ring, including the newly focusable tab panels ([Setup panel](shots/design/11-focus-setup-panel-1440.png)). The order of panel and tabs is the minor. |
| 7 | Nothing unfinished, off-grid or inconsistent | **PASS** (minors) | R2-m1 and R2-m2 are small inconsistencies. Nothing above minor. |

---

## C. Findings, ranked

### MAJOR

**R2-M1 · The ad creatives crop through their headlines in the "Make with Sloosh" pane**
- **Where:** "How it works", tab 2, at 1440, 1024 and 768. At 390 the cells are close to square, so it's fine there.
- **What:** the ads grid is now 2×2 `minmax(0,1fr)` rows with `object-fit:cover` centred. The cells are wider than they are tall, so the square ads lose their top and bottom: "2 for ₹699" is clipped at the top, "Open till 2am" is cut through the letters, the "olio" marks are gone, and "The burrata one" is trimmed.
- **Screenshots:** [1440](shots/design/06-ads-crop-1440-loop-t2.png) · [768](shots/design/06-ads-crop-768-loop-t2.png) · [390 for comparison](shots/design/06-ads-crop-390-loop-t2.png).
- **Why it matters:** this pane is the proof that Sloosh makes good ads, and sliced type makes the work look broken. The R1 fix moved the problem from overflow to cropping.
- **Fix:** keep the ads square. Give each image `aspect-ratio:1` with `height:100%; width:auto`, and centre a grid sized by the box height (e.g. `grid-template-columns:repeat(2,auto); justify-content:center; align-content:center` on the board), so the four squares fit the height and leave grey at the sides. At minimum, use `object-position:50% 0` so the headlines survive. Check 1440, 1024 and 768 again.

### MINOR

**R2-m1 · The sleeve numbers restart on every plank**
- **Where:** the hero wall, all widths.
- **What:** the second plank reads 01–04 instead of 06–09. On phones each plank reads 01–03. The markup has `cover__m` `<i>01<` … `<i>05<`, then `<i>01<` again. The app numbers its folders in one run (01–07 on the demo home).
- **Screenshot:** [zoom](shots/design/02-sleeve-numbers-restart-1440.png).
- **Fix:** in `scripts/build-landing.mjs`, number covers by shelf index (01–09) rather than position on the plank, then regenerate.

**R2-m2 · The hero window says "Olio Pizza" while the note above says Olio's demo has seven folders**
- **Where:** hero, ≥768. The crumb is hidden at ≤767.
- **What:** the note right above the window says "The demo is today's app, which sorts Olio's files into seven folders." The window labels a nine-shelf wall "Olio Pizza". Read together, the picture claims to be Olio's Warehouse while the note says Olio's isn't like this.
- **Fix:** drop the crumb or make it generic ("Your brand"). Keep the search field. Copy reviewer to confirm the wording.

**R2-m3 · F15 is still open at phone widths**
- **Where:** 390 and 320.
- **What:** the workshop 3 flyer's 16:10 crop still ends at the awning (unchanged from round 1). The brand kit screenshot in "How it works" (min-height 400 box at ≤520) slices the third column of tiles and the "Backgrounds" tab.
- **Screenshots:** [workshops 390](shots/design/08-workshops-390.png) · [loop 390](shots/design/09-loop-uikit-390.png).
- **Fix:** give the flyer tile `object-position:50% 70%` at ≤767 (or a square crop on phones). For the brand kit at ≤520, use a narrow crop showing 2 columns cut on a column gap (a `<picture>` source), or `object-position` that lands on a gap.

**R2-m4 · Focus reaches a tab panel before its tabs, and the library panel is skipped**
- **Where:** "How it works" and "Setup", all widths.
- **What:** the media comes before the tab list in the DOM, so Tab goes from a panel to its tabs. In "Setup" the focus jumps to the right-hand panel and then back to the tabs on the left. The library's panels get no `tabindex`, unlike the others.
- **Fix:** put the tab list before the media in the DOM and order them visually with CSS (`order`), or drop `tabindex` from the panels in the split sections. Add `tabindex="0"` to the library panels for consistency. Engineer owns F18 and should confirm.

**R2-m5 · The demo greets the visitor as "Good morning, Vedant"**
- **Where:** `/?demo=olio`, the app home.
- **What:** the demo signs in as the seeded user, so every visitor sees a real person's name and a "V" avatar. Round 1 removed the name from the landing hero for this reason.
- **Fix:** in the demo branch of `app.js`, seed a neutral demo user (e.g. "Olio team") so the home reads "Good morning". This is app-side, so the builder or product owner decides.

**R2-m6 · The disclosure note leaves an orphan on phones**
- **Where:** all three `.lp-note` lines at 390 end with "seven / folders." ([390](shots/design/04-hero-notes-390.png)).
- **Fix:** add `text-wrap:balance` on `.lp-note`.

### NIT

- **R2-n1** · At 320 the hero wall's sleeves overhang the plank: sleeves span x 22–298 and the plank 27–292 ([320](shots/design/05-hero-wall-320.png)). The H1 also wraps to 4 lines at its 40px floor. Lower the H1 floor to about 34px below 360, and inset the sleeve row by the plank overhang. (320 is outside the four required widths.)
- **R2-n2** · At 390 the 3×3 list becomes 9 stacked cards, about 750px. Consider 2 columns, or tighter 56px rows.
- **R2-n3** · At 768 "Rules Claude reads first" wraps to leave "first" alone in the Playbook card. Add `text-wrap:balance` on the list line.
- **R2-n4** · DESIGN.md lines are clipped hard ("Warm, loud, a") with no ellipsis. Add `text-overflow:ellipsis` per line, or end the description earlier.
- **R2-n5** · Workshop tile 1 is still mostly an empty grey gradient around two small marks. Acceptable, but the weakest tile of the three.
- **R2-n6** · Unchanged from round 1: the sleeve cover titles are below AA contrast as app art (2.85:1), inside `role=img`, and named again in the 3×3 list.

---

## D. Summary for the round-3 builder

1. **R2-M1 (major):** keep the ads square inside the board.
2. **R2-m1:** number the sleeves 01–09.
3. **R2-m2:** drop or genericise the "Olio Pizza" crumb.
4. **R2-m3:** fix the phone crops (flyer, brand kit).
5. **R2-m4:** tab list before media in the DOM.
6. **R2-m5:** neutral demo user (app-side).
7. **R2-m6:** balance the note line.
8. Nits as time allows.
