# QC round 1 · Design critic · Warehouse landing (`/landing`)

**Overall: FAIL.** One blocker, four majors, and a set of minors. The page reads as Warehouse: the sleeves, white planks, Linear greys, ink buttons, white page on the grey frame, and real app screenshots all come from the app. What lets it down is the split sections' media box, which breaks at every width, plus a few things that look unfinished or contradict each other.

How I looked: Playwright 1.52 (Chromium 136) at true viewports of 1440×900, 1024×900, 768×900 and 390×844, with `reducedMotion: 'reduce'` for the static shots. I clicked through every tab in every tab list at every width, and also ran a pass with motion on and an anchor jump. Geometry, fonts, contrast and focus were read from the rendered DOM with small scripts. The scripts are in `/private/tmp/claude-502/s/999086148671/scratchpad/qc-design/`. I compared against the brand.ai captures in `research/brandai/` and the app at `http://localhost:4317/` ([sign-in](shots/design/11-app-signin-1440.png)).

Full pages: [1440](shots/design/00-full-1440.png) · [1024](shots/design/00-full-1024.png) · [768](shots/design/00-full-768.png) · [390](shots/design/00-full-390.png) (each downscaled. The footer shows as empty grey in a full-page capture because it is sticky under the page; see [end and footer](shots/design/10-end-footer-1440.png) for its real scrolled state).

---

## Verdicts per check

| # | Check | Verdict | Driving findings |
|---|---|---|---|
| 1 | Feels like Warehouse, not a brand.ai reskin | **PASS** (with notes) | M4, m1 |
| 2 | Sits on Warehouse's column, tokens and components | **FAIL** | M4, m2, m9 |
| 3 | Hierarchy, whitespace, alignment, type scale (4 widths) | **PASS** (minor notes) | m3, m4, m5 |
| 4 | Every section works at all four widths | **FAIL** | B1, M1 |
| 5 | WCAG AA text contrast | **PASS** | n1, n3 |
| 6 | Focus visible, tab order sane | **PASS** (minor notes) | m11 |
| 7 | Nothing unfinished, off-grid or inconsistent | **FAIL** | M2, M3, m6, m7, m8, m10 |

---

## Findings, ranked

### BLOCKER

**B1 · The DESIGN.md card falls out of its board at every width and goes off-screen on mobile**
- *Where:* Day one, tab 2 ("A DESIGN.md, written for you"), at 1440, 1024, 768 and 390.
- *What:* Measured card box against its media box. At 1440 the card is x 915–1355 inside a box of 803–1239, so it is 116px past the right edge and 47px past the bottom. At 768 it is x 510–950 in a box of 407–736. At 390 it is x 88–528 in a 390px viewport, and `.lp{overflow:clip}` cuts it off. Lines are cut mid-word ("A wood-fired pizzeria in Beng…", "Made…"). Screenshots: [1440](shots/design/03-pane-1440-day-t2.png) · [768](shots/design/03-pane-768-day-t2.png) · [390](shots/design/03-pane-390-day-t2.png).
- *Why:* This is one of the six product proofs, and at phone width it is unreadable.
- *Fix:* `.lp-code` uses `white-space:pre`, so its min-content width pushes the 440px card out of a `place-items:center` grid. Give `.lp-board` `grid-template-columns:minmax(0,1fr)`. Make `.lp-card` `width:100%; max-width:440px; justify-self:center`. Set `.lp-code{overflow:hidden; text-overflow:ellipsis}`, or show fewer, shorter lines (cut the `description:` line). Check again at all four widths.

### MAJOR

**M1 · Split media panes are taller than their fixed 5:4 box (same root cause as B1)**
- *Where:* "How it works" tab 2 (ads grid) at 1440, 1024 and 768. "How it works" tab 3 (learnings card) at 768. Day one tab 1 (sources card) at 768, and tight at 1440.
- *What:* `.lp-split__media` is locked to `aspect-ratio:5/4` and the panes are absolutely positioned. Measured overflow:
  - Ads grid, last image bottom against box bottom: 801 vs 780 (1440), 761 vs 748 (1024), 750 vs 740 (768). The top row also touches the board edge and the "olio" marks are cut off. [1440](shots/design/03-pane-1440-loop-t2.png) · [1024](shots/design/03-pane-1024-loop-t2.png)
  - Learnings card at 768: card 500–834 against box 477–740, so it hangs **94px** below the board. [768](shots/design/03-pane-768-loop-t3.png)
  - Sources card at 768: card 502–808 against box 479–743, and x 430–750 against a column edge of 737. It pokes out of the board at top and bottom and goes past the content column. [768](shots/design/03-pane-768-day-t1.png) · [in context](shots/design/06-dayone-768.png)
  - Sources card at 1440: 30px of board above it and 10px below. Visibly off-centre ([context](shots/design/00-full-1440.png)).
- *Why:* This is the core "how it works" story, and the boards look broken at a width the brief requires.
- *Fix:* Drop the fixed aspect ratio for the card panes, or size the box to its tallest pane. One way is to stack all panes in one grid cell (`display:grid` on `.lp-split__media`, `grid-area:1/1` on each pane, `visibility:hidden` instead of `display:none` on inactive panes), so the box takes the height of the tallest pane. For the ads grid, set `.lp-board--grid` to `grid-template-columns:repeat(2,minmax(0,1fr))` with `max-height:100%` and `align-content:center`, or let the images shrink with `aspect-ratio` inside a height-bound grid. At 768, also consider dropping the split to one column (the `max-width:767px` rule moved to about 900px), because each column is only 330px there.

**M2 · The hero screenshot contradicts "nine shelves", and its crop cuts through the labels**
- *Where:* Hero media, all widths. [1440 hero](shots/design/01-hero-shelves-1440.png) vs [the wall right below it](shots/design/02-wall-nine-shelves-1440.png).
- *What:* The hero shows **seven** shelves named Brand kit, Media, Ads, Competitors, Moodboards, Customer reviews and Rules. One scroll later the page says "Every brand gets the same nine shelves" and shows Brand kit, Images, Videos, Voice, Ads, Category, Inspiration, Learnings and Playbook. The frame's bottom edge also slices through the second row's sub-labels ("Moodboards" with a half-line of text under it).
- *Why:* It's the first proof on the page, and it disagrees with the headline promise. It reads as an old screenshot.
- *Fix:* Re-shoot `ui-home-1600/800.webp` from the current nine-shelf build. Crop it on a clean line under a plank, or extend the crop to include the labels. Re-shoot `ui-kit` the same way so the two match (see m6).

**M3 · The Learnings sleeve reuses Voice's art, so the signature wall shows a duplicate**
- *Where:* "Nine shelves" wall, all widths ([1440](shots/design/02-wall-nine-shelves-1440.png), [768](shots/design/05-wall-truncation-768.png)).
- *What:* Learnings (`art:'voice'`) shows the same teal microphone as Voice, on a near-identical teal ground. In the 5+4 layout they sit almost on top of each other.
- *Why:* This wall is the page's one big moment (it replaces brand.ai's spectacle), and a repeated picture looks like a placeholder. The code comment says it is one.
- *Fix:* Give Learnings its own art from `js/art.js` (a lightbulb, matching the `learnings` icon the card already uses, or a moon or ledger for "each night"), and a ground colour that isn't teal next to Voice. Until real art exists, use another existing piece whose colour doesn't clash.

**M4 · Display type is set to brand.ai's voice, not Warehouse's**
- *Where:* `.lp-h1`, `.lp-h2`, `.lp-statement`, every section, all widths.
- *What:* The landing uses weight 600 with `letter-spacing:-0.04em` (h1) and `-0.03em` (h2 and statement). Warehouse's rule is in `tokens.css` §7 ("display md and up: letter-spacing -0.02em"), and every heading in the app (`.auth h1`, `.setup h1`, `.hero h1`, `.fhead h1` in `app.css`) is **500 weight, -0.02em**. Rendered, the 72px hero is a tight, heavy grotesk that reads like brand.ai's "Your brand, as source code" ([brand.ai hero](../../research/brandai/desktop-01-hero.png)), not like the app's softer "Sign in to Warehouse" ([app](shots/design/11-app-signin-1440.png)).
- *Why:* The brief says type comes from Warehouse. Headings are the most visible typographic signal on the page, and this is the biggest thing that reads as a brand.ai reskin.
- *Fix:* Use `font-weight:var(--font-medium)` and `letter-spacing:-0.02em` on h1, h2 and the statement. If 500 looks too light at 72px, go to -0.025em at most and say so in `mapping.md` as a deliberate exception. Keep 600 only for `.lp-h3` and `.lp-item__t`, which match the app's semibold labels.

### MINOR

**m1 · The monospace labels use a system fallback, not Manrope**
- *Where:* "Workshop 1/2/3" (`.lp-step__n`), list numerals 1/2/3 (`.lp-item__n`), and the DESIGN.md code. All widths ([workshops 1440](shots/design/04-workshops-mono-1440.png)).
- *What:* These use `--font-mono` ("Roboto Mono"), but only Manrope 400/500/600 is loaded (checked with `document.fonts`). They render in SF Mono or Menlo on a Mac and would be Consolas on Windows. "Workshop 1" reads like code next to Manrope headings. The brief says "Manrope only". `mapping.md` allows mono only "as on the sleeves".
- *Fix:* Set the eyebrow-style labels and numerals in Manrope with `font-variant-numeric:tabular-nums` (the app's `.steps__n` and `.mini__n` do this). Keep mono only inside the DESIGN.md code block.

**m2 · The nav bar is off the content column at 1024 and 768**
- *Where:* Floating nav. Nav bar x 12–1012 vs column 39–985 at 1024. Nav 12–756 vs column 31–737 at 768 ([1024](shots/design/00-full-1024.png)).
- *Fix:* `.lp-nav__bar{width:min(var(--wall-w),100% - 2 * var(--pad))}`, using the same `--pad` as `.lp-col`, and drop the `.lp-nav` side padding. At 1440 the two already line up at 200–1240.

**m3 · Shelf sub-labels are cut short with an ellipsis at 768**
- *Where:* Wall, second plank. "What worked, each ni…" and "Rules Claude reads fi…" ([768](shots/design/05-wall-truncation-768.png)).
- *Fix:* Let `.lp-wall .label__s` wrap to two lines between 421px and 1023px, or hide it below about 900px as you already do below 420px. Shorter copy also works ("Each night's wins", "Read first").

**m4 · Awkward wraps in the narrow split column at 768**
- *Where:* Day one list at 768. "A DESIGN.md, written for / **you**" leaves an orphan. List descriptions run 4–5 lines in a 330px column ([768](shots/design/06-dayone-768.png)).
- *Fix:* Add `text-wrap:balance` on `.lp-item__t`. Better, stack the split sections at ≤900px (as at 390), which also fixes most of M1.

**m5 · The hero picture is a thumbnail on phones**
- *Where:* Hero media at 390, rendered 358×204. App UI text is about 3px ([390](shots/design/07-hero-390.png)).
- *Fix:* Art-direct the image with `<picture>` and a mobile crop (the first plank and its sleeves, about 4:3), or use the 800w asset cropped to the shelves. The first proof should be readable at 390.

**m6 · The "Start at Warehouse" screenshot is tiny and crops through a tile**
- *Where:* "How it works" tab 1, all widths ([focus shot showing it at 1440](shots/design/09-focus-1440-08.png)).
- *What:* File names render at about 6px. The right edge cuts the sixth column of tiles, and a half tile sticks up at the bottom-left.
- *Fix:* Export a 5:4 crop of the brand kit page with fewer, larger tiles (3×2), cut on clean edges.

**m7 · Video files in the library look like still images**
- *Where:* "On the shelves", Videos tab ([1440](shots/design/00-full-1440.png); click Videos).
- *Fix:* Put the app's own duration pill (`.th__dur`) on the video thumbnails, as the app does, so they read as videos and not photos.

**m8 · The workshop tiles don't match each other**
- *Where:* "Live in three workshops". Tile 1 is a Claude mark on an empty grey gradient next to two rich pictures. At 390 the 16:10 crops cut the flyer at the awning ([1440](shots/design/04-workshops-mono-1440.png) · [390](shots/design/08-workshops-390.png)).
- *Fix:* Give tile 1 real content, such as the app's `.copyrow` install command on a white card, or Claude and Warehouse marks with a "connected" state. Art-direct the mobile crops (`object-position` per tile) so the flyer keeps its storefront.

**m9 · Some colours are hard-coded where tokens exist**
- *Where:* `.lp-tile img{background:#0a0a0a}` is a different black from `--cta-solid` (#282a30), which the CTA right below it uses, so the closing tile and button are two blacks. `.lp-nav__bar` uses `rgb(255 255 255 / .82)` when `--wall-control-hover` exists. `.lp-code` uses `font-size:12px`. `.lp-ok svg` falls back to `#17b26a`.
- *Fix:* Point these at tokens: `var(--cta-solid)` for the tile, `--text-xs` for the code, and the success token with no literal fallback.

**m10 · A real person's name is in the marketing screenshot**
- *Where:* Hero screenshot reads "Good morning, Vedant" with a "V" avatar ([1440](shots/design/01-hero-shelves-1440.png)).
- *Fix:* When re-shooting for M2, use a neutral greeting or demo user.

**m11 · A live control inside a decorative card, and tab panels that can't take focus**
- *Where:* "How it works" tab 3. The "Review before saving" switch is a real, focusable, toggleable `<input role=switch>` that does nothing. None of the `role=tabpanel` elements have `tabindex="0"`.
- *Fix:* Render the switch inert (`inert` on the card, or a static checked visual with `aria-hidden`). Add `tabindex="0"` to panels whose content has nothing focusable (APG tabs pattern).

**m12 · The product name drops out of the nav at 390**
- *Where:* Nav at ≤420px. Only the ShopOS wordmark and the CTA remain ([390](shots/design/07-hero-390.png)).
- *Fix:* Hide the ShopOS wordmark instead and keep "Warehouse", or use the ShopOS mark-only favicon plus "Warehouse".

**m13 · The site recording loops with no pause control**
- *Where:* Day one, tab 3. Once picked, the video loops forever with no controls (WCAG 2.2.2 for motion over 5s). Reduced motion is handled.
- *Fix:* Add a small pause/play button over the frame (`ds-btn-utility`), or stop after one loop.

### NIT

- **n1** · The sleeve titles inside the wall art are below AA: "Brand kit" #ff5a5f on #fff6ea is **2.85:1** (20px/600), and "Images" white on #ff5a5f is 3.05:1. This is the app's own cover art, inside `role="img"`, and the labels under each plank repeat the names at 14:1. It's acceptable, but worth knowing.
- **n2** · The active indicator bar on `.lp-item` (`left:0`) sits on the rounded corner of a hovered or focused item ([focus 1440](shots/design/09-focus-1440-08.png)). Inset it by about 4px, or set `top`/`bottom` to clear `--radius-card`.
- **n3** · The footer "© 2026 ShopOS" is **4.52:1** (11px tertiary on the #f4f2f4 frame), which passes by 0.02. Use `--text-secondary` to give it some margin.

---

## Evidence for the passing checks

**1 · Warehouse, not a reskin (PASS with notes).** Every colour comes from `linear.css`: white page, #f4f2f4 frame, the `--wall-bg` gradient, and the Linear greys for text. Buttons are `ds-btn` ink and secondary. The wall uses the app's own `.shelves/.sleeve/.plank/.cover` and `js/art.js` art, and the cards use `ds-badge` and `ds-toggle`. The page sits as a white panel with `--radius-banner` corners on the grey frame, like the app's `.page`. Iridescence appears only as the pearl sheen behind the hero frame and the end tile, which the brief allows. The brand.ai tells that remain are the display tracking (M4) and two patterns lifted directly: the two-tone thesis line and the left-bar feature list ([brand.ai](../../research/brandai/desktop-06-features-os.png)). Both are structure, which the brief allows. The app's most distinctive surface, the dotted and cross-marked backdrop with pixel art on sign-in, doesn't appear on the landing at all. A faint version behind the hero or the end call to action would make it unmistakably Warehouse, but that's optional.

**2 · Column and tokens (FAIL on M4).** The content column measures exactly `--wall-w` 1040px at 1440 (x 200–1240), with `--pad` `clamp(16px,3vw,40px)` below that (39px at 1024, 31px at 768, 16px at 390). There is no horizontal page overflow at any width (`scrollWidth` equals the viewport). Radii resolve to the `linear.css` values (banner 26, card 18, tile 12, control 10). Tab lists use `ds-tabs--underline`.

**3 · Hierarchy and scale (PASS).** Measured type sizes:

| | 1440 | 1024 | 768 | 390 |
|---|---|---|---|---|
| h1 | 72 | 63.5 | 47.6 | 40 |
| h2 | 48 | 45 | 33.8 | 30 |
| statement | 48 | 39.9 | 30 | 28 |
| lead | 20 | 17 | 17 | 17 |

Each section has one clear hierarchy (eyebrow, heading, lead, proof), and the section rhythm is even at 96–160px. Notes are m3, m4 and m5.

**4 · All widths (FAIL on B1 and M1).** The hero, wall, thesis, library, Curefoods, workshops, end and footer all hold at every width. The wall goes from 5+4 to 3+3+3 at 390 and hides sub-labels there. The library goes to 2×2. The workshops stack. Buttons go full width below 420px. Only the split sections' media box breaks.

**5 · Contrast (PASS).** Computed for every visible text style, with the background composited:

| Text | Ratio |
|---|---|
| Primary #282a30 on white | 14.34 |
| Secondary #3c4149 (body, leads, eyebrows, "Connected") | 10.27 |
| Tertiary #6f6e77 on white (list numerals, inactive tab titles, inactive tabs, 11px meta, second half of the thesis) | 5.03 |
| Footer © on frame | 4.52 |
| "Live" badge | 5.40 |
| Button text | 14.34 |

All page text passes AA, including 11px meta. The only exception is the sleeve art (n1).

**6 · Focus and order (PASS).** The tab order is: skip link (visible, above the nav) → brand → Shelves → How it works → Day one → nav CTA → hero CTAs → loop tab list (one stop, arrow keys move) → Day one tab list → library tab list → Curefoods CTA → end CTA → footer links. Every stop shows the token ring (a 2px white gap plus a 1.5px ink ring, `--ring`). Focused items never land under the fixed nav, and anchor jumps leave the heading clear of it ([focus on secondary button](shots/design/09-focus-1440-07.png) · [focus on tab item](shots/design/09-focus-1440-08.png)). Notes are in m11.

**Motion note:** with motion on, an anchor jump or a jump to the end leaves the skipped sections hidden until they scroll into view. That is by design and they reveal as expected. With reduced motion, everything is visible.
