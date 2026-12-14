# QC round 3: design critic

**Verdict: FAIL.** One minor finding remains (R3-D1, the ad grid's gutters). Everything else I re-check passes, and I found no regressions.

**How I tested:**
- Live page: http://localhost:4317/landing, assets at `?v=3`.
- Fresh Playwright (Chromium 136) context with `reducedMotion: 'reduce'`.
- Widths: 1440, 1024 and 768 at a height of 900; 390 and 320 at a height of 844.
- I clicked every tab in `loop`, `setup` and `lib` at every width.
- Fold checks: 1440×900, 1536×864, 1280×800 and 1440×1000.
- Shots are in `qc/round-3/shots/design/`, each under 300KB. The nav is hidden in the element shots, so it doesn't cover the media.

## Re-checks

| ID | Result | Evidence |
|---|---|---|
| **R2-F01** Ads uncropped 1:1 | **PASS** (but see R3-D1) | All four ads are square at every width: 171.4 / 156.4 / 235.7 / 157 / 122px. Each sits inside its cell (`fitsCell` true) and is centred to 0px. The four headlines and every "olio" mark are fully visible. Pane overflow is 0px. The media box height is the same on all six loop/setup tabs: 418.9 / 386.2 / 529.4 / 400 / 400. Shots: `01-ads-*`. |
| **R2-F03** Hero crumb | **PASS** | The bar reads "Warehouse / Your brand / Search the shelves" at 1440, 1024 and 768. Below 768 the crumb is hidden as designed. The hero window contains no "Olio". `landing/img/og.png` is 1200×630 and shows the same "Warehouse / Your brand" bar and the 5+4 wall. |
| **R2-F04** Cover numbering | **PASS** | Covers read 01 to 09 in shelf order (Brand kit 01 … Playbook 09) at all five widths, in both the 5+4 and 3+3+3 walls. |
| **R2-F05** Buttons and notes | **PASS** | All three buttons read "Look around Olio Pizza's demo". All three notes match the ruled sentence and use `text-wrap: balance`. Notes are one line at ≥768. At 390 and 320 they balance as "The demo is today's app, which sorts / Olio Pizza's files into seven folders." with no one-word last line. Hero buttons share one row at 1440, 1024 and 768. Note contrast is 5.03:1. |
| **R2-F08** Source order and Tab order | **PASS** | In both splits `.lp-list` comes before `.lp-split__media` in the DOM. On screen: loop media is left and setup media right at ≥1024; at 768, 390 and 320 the media sits above the list. Tab order runs: hero buttons → `loop-t1` → `loop-p1` → `setup-t1` → `setup-p1` → `lib-t0` → `lib-p0` → closing CTAs → footer, with a ring on every stop. `lib-p0..3` have `tabindex=0`. Full-page shots match round 2. Shots: `08-panes-*`, `09-full-*`. |
| **R2-F09** Phone crops | **PASS** | The flyer at 390 and 320 uses `ad-new-store-launch-wide.webp`: "Now open in Koramangala", the full arch and "olio" are all in frame (`04-flyer-390-320.png`). The brand kit at ≤520 uses `ui-kit-phone.webp`: two whole tile columns, and the tabs end cleanly on "Logo" (`03-brandkit-390-320.png`). |
| **R2-F10** Plank 1 above the fold | **PASS** | Plank 1's top is at y=823 at both 1440×900 and 1536×864 (folds 900 and 864). At 1440×1000 the taller layout is unchanged (H1 224, plank 911). Shots: `02-fold-*`. |
| **R2-F14** 3×3 and DESIGN.md | **PASS** | At 768, "Rules Claude / reads first" and "Product and / brand photos" break two words per line, with no orphan (`06-nine-768.png`). At every width the DESIGN.md `description:` line ends in a visible "…", and no other line is clipped (`05-designmd-all.png`). |

## Round-1 items I passed (regression check)

**No regressions** in F02, F05, F06, F10, F13, F14, F16, F17 or F21, or in the F04 pane fit:
- **Column and nav alignment:**
  - Nav and column align at every width: 200–1240, 39–985, 31–737, 16–374 and 16–304.
  - The 7px grey page frame at ≥1024 is unchanged from round 2.
- **Type:**
  - Headings are weight 500 at -0.02em (H1 72 / 63.5 / 47.6 / 40 / 40).
  - All text is Manrope, except the DESIGN.md sample and the sleeve meta, as ruled in R16.
- **Overflow:**
  - No horizontal scroll at any width.
  - All 30 pane states have 0px overflow. `setup-p3` measures 1px, but that is the 1×1 screen-reader-only figcaption, not a visible element.
- **Contrast:** the lowest page text is 4.75:1 (the hero search placeholder). The 2.85:1 sleeve art is unchanged and still accepted as a nit; the wall is `aria-hidden` and has text labels.
- **Demo entry:**
  - `/?demo=olio` lands on `/#/` at 1440 and at 390.
  - The page greets with "Good morning" and no name, and shows seven folders.
  - Back returns to `/landing/`.

## New findings

### R3-D1: the ad grid's gutters change with width (minor)
- **Where:** `#loop`, tab 2 ("Make with Sloosh"), the 2×2 ad board, at every width (`01-ads-*`).
- **Why:**
  - The R2-F01 fix centres each square ad in its own cell, but the cells take the board's aspect ratio, not the ads'. Only one axis keeps the 12px gap:

    | Width | Between columns | Between rows |
    |---|---|---|
    | 1440 | 64px | 12px |
    | 1024 | 60px | 12px |
    | 768 | 100px | 12px |
    | 390 | 12px | 33px |
    | 320 | 12px | 68px |

  - On desktop the four ads read as two separate columns, and on phones as two separate rows, rather than one set of four.
  - Every other board on the page (the sources rows, DESIGN.md and the brand kit) is a single tight object centred in its frame. This one is the odd one out.
- **Fix:** size the 2×2 as one square block and centre it, so the gap is 12px on both axes.
  - Make the pane or board a size container.
  - Then set `.lp-board--grid{place-content:center; gap:12px; --ad:calc((min(100cqw,100cqh) - 12px) / 2); grid-template:repeat(2,var(--ad)) / repeat(2,var(--ad))}` and `.lp-ad img{width:100%; height:100%}`.
  - Keep the board's own padding outside the `cq` maths, for example by putting the container on an inner wrapper.
- **Acceptance:** the space between columns equals the space between rows (12px ±1) at all five widths. The ads stay 1:1 and uncropped. The media box height is unchanged.

### R3-n1: the phone brand-kit picture is cut mid-word (nit)
- **Where:** 390 and 320 (`03-brandkit-390-320.png`).
- **What:**
  - The picture's subtitle stops at "…what pictures are n".
  - At 320 the right tile column sits about 6px from the frame edge, against about 30px on the left.
  - It passes R2-F09: no tile or tab is cut.
- **Fix, optional:** re-cut `ui-kit-phone.webp` so its right edge stops just past the tile gap, with the subtitle line ending on a word, or trimmed in the source.

### R3-n2: plank 1 sits just under the fold at 1280×800 (nit)
- **Where:** 1280×800.
- **What:** plank 1's top is at 822 with the fold at 800. The R2-F10 media query only matches up to a height of 920px, and the hero's content is taller than 800px.
- **Fix, optional:** a second step at `(max-height:820px)` that trims the hero's top padding by about 24px more. Not required, since R2-F10's acceptance was 1440×900 and 1536×864.

### R3-n3: the library panel's focus ring sits tight to its content (nit)
- **Where:** `lib-p0` at 1440 (`07-lib-panel-focus-1440.png`).
- **What:**
  - The ink ring wraps the image row about 3px from the images.
  - The "Images" captions nearly touch its bottom edge.
  - It works, but looks cramped next to the rings on the split panels.
- **Fix, optional:** `.lp-lib [role=tabpanel]:focus-visible{outline-offset:6px}`, or give the panel 8px of padding with a matching negative margin.

## Summary
- **Above nit:** R3-D1 (minor) only. Fix it and the page passes on design.
- **Nits, fix if convenient:** R3-n1, R3-n2 and R3-n3.

## Follow-up

**Final verdict: PASS.** Nothing remains above nit.

**How I tested:**
- Live page with `landing.css?v=4`.
- Fresh Playwright context with `reducedMotion: 'reduce'`.
- Widths 1440, 1024 and 768 at a height of 900; 390 and 320 at a height of 844.
- I clicked all six loop and setup tabs and all four library tabs at every width.

| Item | Result | Evidence |
|---|---|---|
| **R3-D1** Ad grid gutters | **PASS** | See the table below. Shot: `10-followup-ads-1440-768-390-320.png`. |
| **R3-n2** Plank 1 at short heights | **Fixed** | Plank 1 spans y=762–776 at 1280×800 and 763–777 at 1366×768. At 1366×768 the sleeves are fully on screen and the plank's lower edge is 9px under the fold, which is fine. Shots: `11-followup-hero-*.png`. |
| **R3-n3** Library panel ring | **Fixed** | The ring now clears the cards by 10px at the sides and 8px at the top and bottom. The captions no longer touch it. Shot: `12-followup-lib-panel-focus-1440.png`. |
| **R3-n1** Phone brand-kit picture | Open, nit | Unchanged and optional. |

**R3-D1 measurements:**

| Width | Ad size | Between columns | Between rows | Side inset (L/R) | Top/bottom inset |
|---|---|---|---|---|---|
| 1440 | 171.4px | 12px | 12px | 84 / 84 | 32 / 32 |
| 1024 | 156.4px | 12px | 12px | 79 / 79 | 31 / 31 |
| 768 | 235.7px | 12px | 12px | 111 / 111 | 23 / 23 |
| 390 | 157px | 12px | 12px | 16 / 16 | 37 / 37 |
| 320 | 122px | 12px | 12px | 16 / 16 | 72 / 72 |

- The ads are 1:1 at every width, fully inside the board, and uncropped; every headline and "olio" mark is visible.
- The 2×2 now reads as one set of four, centred in its frame.
- The media box height is unchanged on every tab: 418.9 / 386.2 / 529.4 / 400 / 400.
- Pane overflow is 0px in all 30 states, and there is no horizontal scroll at any width.

**Hero regression check:**
- At 1440×900 and 1536×864 the hero is identical to the main check: eyebrow 136, H1 176, buttons 447, note 499, app 567, plank 1 at 823.
- At 1440×1000 it is unchanged: H1 224, plank 1 at 911.
- At 1024, 768, 390 and 320 the app window tops are unchanged from the main check: 519, 474, 606 and 675.
- The new `max-height:820px` step only affects 1280×800 and 1366×768. There it tightens the hero evenly (H1 140, buttons 400–403, app 504–507), and the hero buttons stay on one row.
