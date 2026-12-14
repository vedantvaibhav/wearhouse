# QC round 2 · Debate, rulings and the round-3 fix list

Compiled by the design critic (tie-breaker) from the four round-2 reports in this folder.

| Reviewer | Verdict | Open findings |
|---|---|---|
| Design | FAIL | R2-M1 major, R2-m1 to R2-m6 minors, nits |
| Copy | FAIL | N1–N5 minors, n1–n10 nits |
| Motion | PASS | N1–N7, all nits |
| Engineer | FAIL | R2-1 minor, N1–N5 nits |

Every round-1 blocker and major is confirmed fixed by its owner. The constraints still stand:
- No edits to `css/tokens.css` or `css/components.css`.
- No Geist Mono.
- No invented "get your own" call to action.
- The app's seven folders and its seeded data belong to the product owner.

Re-check owners: **C** copy, **M** motion, **E** engineer, **D** design.

---

## 1. Overlaps merged

| Merged item | Sources | One fix |
|---|---|---|
| Sleeve numbers restart on each plank | D R2-m1 + C N3 | Number by shelf index, 01–09, in both wall layouts. Regenerate `og.png`. |
| Hero window labelled "Olio Pizza" over a nine-shelf wall | D R2-m2 + C N2 (including `og.png`) | Change the label to "Your brand". Regenerate `og.png`. |
| Panel before its tablist, and library panels not focusable | D R2-m4 + E N2 + E §3 note ("the panel sits before the tablist") | Tab list first in the DOM; library panels get `tabindex=0`. |
| Demo greets a real person, and the demo's Ads line overclaims | D R2-m5 + C N5 + E cross-lane note | Split by ownership: see ruling D4. |
| Note under the demo buttons | D R2-m6 (orphan at 390) + C N1 / n10 (wording, consistency) | One edit to all three notes: new wording and `text-wrap:balance`. |
| Video markup and labels | E N3 (button after the caption) + C n7 (label wrong when autoplay is refused) | One pass on the video figure. |
| Build-script hygiene | E N1 (duplicate `aria-hidden`) + M N7 (no-JS Workshop 1 is missing the Claude mark) | One re-run of `scripts/build-landing.mjs`. It also carries the numbering and label fixes. |

---

## 2. Rulings

| # | Dispute | Ruling | Reason |
|---|---|---|---|
| **D1** | **R2-1, the H1 intro fade.** E says it makes mobile LCP flaky. F11 allowed text to fade. | **The H1 stops fading.** It rises with `transform` only, at opacity 1 from the first frame, over **24px** (`--lp-rise`) rather than 40px. The eyebrow, lede and button row keep their fade. Fix now; it's a minor. | Two of five mobile runs at 2.6–2.7s is a real cost for one headline's fade, and E proved the fix: 5 out of 5 runs at about 1.5s. A fully opaque 72px headline sliding 40px reads as a jump; 24px reads as a settle and matches the reveal distance. |
| **D2** | **Copy N1:** hero button "Olio's demo" becomes "Olio Pizza's demo"? | **Yes, on all three buttons and all three notes.** The label is **"Look around Olio Pizza's demo"**; the note is **"The demo is today's app, which sorts Olio Pizza's files into seven folders."** | The first mention needs the full name. F01 set one label everywhere, so changing only the hero would break that. It fits: the label is about 40px wider at 1440, and it is a full-width button at 390. |
| **D3** | **Copy N4:** the library heading and tablist claim to show "inside the demo", using shelf names the demo doesn't have. | **Accept copy's rewrite.**<br>- H2: **"Olio Pizza's demo files, on the shelves."**<br>- Tablist `aria-label`: **"Shelves"**<br>- noscript: **"Olio Pizza's demo files: images, videos, ads and the category."** | It keeps "demo" for honesty, and stops promising that the demo app looks like these tabs. |
| **D4** | **The demo greeting and the Ads line** (C N5, D R2-m5). | **The greeting is in scope for the builder. The Ads line, the "V" avatar and an in-app demo badge are the product owner's.**<br>- In the `?demo=olio` branch of `js/app.js`, for sessions started by the demo entry only (a sessionStorage flag set by that branch), the home greets **"Good morning"** (and the matching afternoon or evening form) with no name.<br>- `js/data.js` (`WH.USER` and the folder blurbs) is not touched.<br>- The builder flags three things in the hand-back:<br>&nbsp;&nbsp;1. The Ads folder blurb "Every ad and how it did" in `js/data.js` (the claim cut from the landing in F09).<br>&nbsp;&nbsp;2. The "V" avatar, since `WH.USER` is the seeded owner used across the demo data.<br>&nbsp;&nbsp;3. The R4 recommendation of a "Demo" badge. | The builder already owns the demo-entry branch. A greeting change limited to that branch is part of the landing's funnel and leaves the product owner's data alone. Folder copy and the seeded user live in the app's shared data. |
| **D5** | Hero label wording (D said "drop it or make it generic"; C said "Your brand") | **"Your brand"** | It keeps the app-window look and echoes "One home per brand". |
| **D6** | Copy n1: the eyebrow "Design partner" repeats the H2. C proposed "Live example". | **Leave it.** | "Live" over demo pictures is the problem round 1 removed. A mild repetition is the lesser cost. |
| **D7** | Motion N1: at 1440×900 and 1536×864, plank 1 lands 11–47px below the fold. | **Nit, but fix now.** | 1440×900 is the main desktop viewport, and the plank landing is the signature moment. The fix is one spacing rule. |
| **D8** | The footer depends on `lp-js` (E N5). | **Leave.** | Setting the class from the deferred `landing.js` would put the footer back in the first paint and undo the F11 LCP fix. The risk, `landing.js` failing to load, is low. |
| **D9** | Self-hosting Manrope (F19, E N4, M N6) and the "wearhouse" domain (C n9, E N5) | **Leave both; the product owner decides.** | Both need a file or a decision the builder doesn't have. The builder repeats them in the hand-back. |

---

## 3. Fix list for round 3

**Round 3 passes when nothing above nit is open.** The "fix now" nits are expected but don't block on their own.

### Major

**R2-F01 · Ads keep their full square in "Make with Sloosh"** (D R2-M1) · re-check: **D**, M (no layout shift)
- **Fix:** the four ads render as uncropped squares. Each `img` gets `aspect-ratio:1` and no `object-fit` crop. The 2×2 grid is sized by the board's height and centred (`grid-template-columns:repeat(2,auto); justify-content:center; align-content:center`), leaving grey at the sides on wide boxes.
- **Accept when:**
  - At 1440, 1024, 768, 390 and 320 every ad's rendered box is 1:1 (±1px).
  - Every headline ("2 for ₹699", "The burrata one", "Open till 2am", "The family box") and every "olio" mark is fully visible.
  - Nothing overflows the board (0px).
  - The media box height is unchanged across the three tabs (CLS 0).

### Minor

**R2-F02 · The H1 rises without fading** (E R2-1, ruling D1) · re-check: **E**, M
- **Fix:** `.lp-intro .lp-h1.lp-in` uses its own keyframes: `transform: translate3d(0,var(--lp-rise),0)` to `none`, with no opacity, keeping its 1.1s duration and `--d:1` delay.
- **Accept when:**
  - Mobile Lighthouse on the brotli stand-in has LCP ≤ 1.8s in 5 of 5 runs.
  - The H1's computed opacity is 1 on every intro frame.
  - Motion confirms it reads as a settle, not a jump.
  - Under reduced motion it doesn't move.

**R2-F03 · The hero label becomes "Your brand", and `og.png` follows** (D R2-m2 + C N2, ruling D5) · re-check: **C**, D
- **Fix:** change the label to "Your brand" in the build script. Re-render `og.png`.
- **Accept when:**
  - The hero window bar reads "Warehouse / Your brand" at widths of 768 and up.
  - No "Olio" appears anywhere in the hero window.
  - `og.png` (1200×630) shows the same.

**R2-F04 · Sleeve numbers run 01–09** (D R2-m1 + C N3) · re-check: **D**, C
- **Fix:** number by shelf index in `scripts/build-landing.mjs`, for both the 5+4 and 3+3+3 sets. Re-run the script and re-render `og.png`.
- **Accept when:**
  - Cover meta reads 01 … 09 in shelf order (Brand kit 01 … Playbook 09) at 1440 and at 390.
  - `og.png` matches.

**R2-F05 · One demo label: "Look around Olio Pizza's demo"** (C N1 + n10 + D R2-m6, ruling D2) · re-check: **C**, D
- **Fix:**
  - All three buttons read "Look around Olio Pizza's demo".
  - All three notes read "The demo is today's app, which sorts Olio Pizza's files into seven folders."
  - `.lp-note{text-wrap:balance}`.
- **Accept when:**
  - The DOM has exactly three of each, word for word.
  - The note leaves no single-word last line at 390 or 320.
  - The hero buttons stay on one row at 768 and up.

**R2-F06 · The library tells the truth about the demo** (C N4, ruling D3) · re-check: **C**
- **Fix:** H2, tablist `aria-label` and noscript line exactly as in D3.
- **Accept when** all three strings match the ruling.

**R2-F07 · The demo greets without a name** (D R2-m5 + C N5, ruling D4) · re-check: **E** (function), C (text)
- **Fix:** in the `?demo=olio` branch of `js/app.js`, set a demo-session flag. When it is set, the home greeting drops the name. No edits to `js/data.js`. Bump `app.js?v=`.
- **Accept when:**
  - `/?demo=olio` lands on home reading "Good morning" (or the afternoon or evening form) with no name, in Chromium and WebKit.
  - A normal sign-in in a fresh context still greets by name.
  - Flows still works.
  - The hand-back lists the Ads blurb, the avatar initial and the demo badge as the product owner's calls.

**R2-F08 · Tab lists before their panels; library panels focusable** (D R2-m4 + E N2) · re-check: **E**, D
- **Fix:**
  - In both split sections, put `.lp-list` before `.lp-split__media` in the DOM, and keep today's visual placement with CSS `order`: media left in "How it works" and right in "Setup" above 900px, and media above the list when stacked.
  - Add `tabindex="0"` to `lib-p0..3` in the `landing.js` template.
- **Accept when:**
  - Tab order in each section is: selected tab, then its panel, then the next section.
  - Screenshots at 1440, 768 and 390 are unchanged against round 2.
  - All four library panels take focus with the ink ring.
  - axe shows 0 violations.

**R2-F09 · Phone crops** (D R2-m3, F15 still open) · re-check: **D**
- **Fix:**
  - At 767px and below, the Workshop 3 flyer tile gets an `object-position` (about `50% 70%`) or a square crop, so the storefront and its arch show.
  - At 520px and below, the brand kit picture in "How it works" either uses a 2-column crop (a `<picture>` source) or an `object-position` whose right edge falls on a gap between tiles.
- **Accept when:**
  - At 390 and 320 the flyer shows "Now open in Koramangala", the full arch and the "olio" mark.
  - The brand kit picture cuts no tile or tab label part-way at its right edge.

### Nits: fix now

**R2-F10 · Plank 1 lands on screen at short desktop heights** (M N1, ruling D7) · re-check: **M**, D
- **Fix:** at `max-height:920px` and width 768 and up, reduce the hero's top padding or the media's top margin by about 56px.
- **Accept when** plank 1's top edge is above the fold at 1440×900 and 1536×864, and nothing else in the hero shifts.

**R2-F11 · Build-script hygiene** (E N1 + M N7) · re-check: **E**, M
- **Fix:**
  - `icon()` adds `aria-hidden` only when it is missing.
  - Inline the Claude mark into the Workshop 1 tile.
  - Re-run the script.
- **Accept when:**
  - html-validate shows 0 `no-dup-attr`.
  - With JS off, the Workshop 1 tile shows both marks.
  - A second run of the script makes no diff.

**R2-F12 · Video figure** (E N3 + C n7) · re-check: **E**
- **Fix:**
  - Move the button before the `<figcaption>`.
  - Call `sync()` once at setup.
- **Accept when:**
  - html-validate shows no `element-permitted-order`.
  - The button label matches the video's state at load, including when autoplay is refused.

**R2-F13 · Small copy truths** (C n2–n6) · re-check: **C**
- **Fix:**
  - Learnings card meta: **"3 new rules"**.
  - Workshops lede: **"Three sessions, from install to first flyer."**
  - Closing lede: **"Olio Pizza's Warehouse is open to look around."**
  - Curefoods lede: **"…The Olio pictures on this page are demo assets we made for it."**
  - noscript lines as in copy n6.
- **Accept when** the strings match.

**R2-F14 · Wrap and clip polish** (D R2-n3, R2-n4) · re-check: **D**
- **Fix:**
  - `text-wrap:balance` on the 3×3 list lines.
  - `.lp-code` lines end in an ellipsis rather than a hard cut.
- **Accept when:**
  - "Rules Claude reads first" leaves no orphan at 768.
  - The DESIGN.md description line ends in "…" at every width.

### Nits: leave (record only)

| Item | Why it stays |
|---|---|
| D R2-n1: 320 sleeve overhang and the 4-line H1 | 320 is outside the required widths. Optional. |
| D R2-n2: the 3×3 list is long at 390 | Readable as is. Optional. |
| D R2-n5: Workshop 1 tile is sparse | Accepted. R2-F11 fills its no-JS state. |
| D R2-n6, round-1 n1: sleeve title contrast | App art, inside `role=img`, named again in text. |
| C n1: the eyebrow repeats the H2 | Ruling D6. |
| C n8: "Every task" | Accepted in round 1 (F20 over F22). |
| C n9 and E N5: the "wearhouse" domain; canonical 404 until merge | Product owner (D9). Check with a link-preview debugger after merge. |
| E N3: an 800w `ui-kit` srcset | 28 KiB on desktop at DPR 1 only. Optional. |
| E N4 and M N6: self-host Manrope | Product owner (D9). |
| E N5: footer depends on `lp-js` | Ruling D8. |
| M N2: one batch counter across observers | Optional polish. |
| M N3: the mobile library reveals as one tall block | Optional. Split it if touching `landing.js` anyway. |
| M N4: the intermittent 200ms stall | Not reproducible, no script involved. Watch on a device. |
| M N5: hover colour transitions | Accepted in round 1. |

**For the product owner, in the builder's hand-back:**
1. The demo's Ads folder blurb "Every ad and how it did" (`js/data.js`).
2. The "V" avatar and seeded name (`WH.USER`).
3. A "Demo" badge in the app.
4. Self-hosting Manrope.
5. The production domain for canonical and `og:url`.
