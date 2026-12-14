# QC round 2 · Engineer

Commit tested: `8057f10 Landing: QC round 1 fixes`. The working tree is clean, so the live page on 4317 matches HEAD. Date: 2026-12-14.

**Overall: FAIL, on one minor.** The minor is R2-1: the H1's intro fade makes mobile LCP flaky. Everything I own is fixed or within limits, and every functional check passes. R2-1 also has a one-line fix, already proven on a QC copy. If the panel decides to keep the text fade as a deliberate trade-off, R2-1 drops to a nit and this report becomes a **PASS**.

## Setup

| | Server | Role |
|---|---|---|
| 4317 | python `http.server` (given) | the live page; no compression |
| **4400** | `npx serve` on a fresh copy of the deployable files (excluding `.git research qc scripts .claude`, as `.vercelignore` does), **brotli** | **production stand-in** |
| 4401 | the 4400 copy plus one CSS override in my temp dir (H1 rises without fading) | experiment only, for R2-1 |

The production stand-in is now confirmed against the real site. `https://wearhouse-livid.vercel.app/`, which serves the current main branch, returns brotli over HTTP/2 with `cache-control: public, max-age=0, must-revalidate`. 4400 matches that except for HTTP/2, so production should score the same or better. All three servers are stopped.

Tools:
- Lighthouse 13.8.0 with headless Chrome.
- Playwright Chromium and WebKit: 1440, 390 (mobile, DPR 3, touch) and iPhone 13.
- axe-core and html-validate.
- path-to-regexp 6.2.1, the matcher Vercel uses.
- Ajv, against Vercel's published `vercel.json` schema at `openapi.vercel.sh`.
- ffprobe.

The scripts are in `/private/tmp/claude-502/s/999086148671/scratchpad/qc-eng/r2/`.

---

## 1. My debate items (E)

| ID | Result | Evidence |
|---|---|---|
| **F01** demo entry | **PASS** | See the F01 details below the table. |
| **F02** hero wall: CLS, LCP, no-JS | **PASS** (LCP caveat in R2-1) | **CLS:** 0 on iPhone 13, WebKit 1440 and Chromium 390. 0.00002 on Chromium 1440, from one font swap on `.lp-nav__links`. Lighthouse CLS is 0 in all 10 runs on 4400. **Hero at first paint:** 9 sleeves, 9/9 SVGs decoded, sleeve opacity 1 from the first frame. **JS off** (Chromium 1440 and iPhone 13): the wall is still there (9 sleeves, 9/9 images, opacity 1). The 3×3 list is visible, the footer is visible, nothing is left hidden, there are 4 `<noscript>` lines, and no request fails (`nojs-*-hero.jpg`, `nojs-chromium-1440-full.jpg`). **LCP element:** a hero sleeve `img` (332 ms desktop, 200 ms at 390) and then the **H1** (560 to 716 ms desktop, 396 ms at 390). The footer is no longer a candidate in any engine. |
| **F04** split media at 320 to 1440 | **PASS** | I measured all 6 split panes against their `.lp-split__media` box and against the viewport at 320, 360, 390, 768, 900, 1024 and 1440, in Chromium and WebKit. **0 elements outside the box or the screen in all 84 combinations.** No horizontal page overflow at any width. The DESIGN.md `pre` clips inside its card. The Sources rows show "Olio · The Woo…" with "Connected" fully visible at 320 (`f04-sheet.jpg`, `f04-webkit-320-*.jpg`, `f04-chromium-768-setup-t2.jpg`). |
| **F11** LCP and footer | **PASS** on what F11 specified. See R2-1 for its effect. | The footer is `visibility:hidden` at load in all 4 configs. It becomes visible and hit-testable at the page end, including under reduced motion and on an End-key jump (WebKit). The hero picture never fades. Only the text fades, as F11 allows, and that is the cause of R2-1. |
| **F12** video | **PASS** | See the F12 details below the table. |
| **F18** a11y and markup | **PASS** (one nit, N2) | The switch is `inert` with `tabindex=-1`. All 10 tabs have `type="button"`. Loop and setup panels have `tabindex=0`; the video pane does not, because it has a button. There are 4 `<noscript>` lines. **The 4 library panels (`lib-p0..3`) have no `tabindex`** (N2). |
| **F19** cache headers and font | **PASS** (the font was deferred by the product owner; nit N4) | See the F19 details below the table. |
| **F24** Open Graph and media | **PASS** (nit N5) | `og:image` is absolute, and `og.png` is 1200×630. `og:url`, `twitter:card` and `canonical` are present. The Curefoods trio is 720×720. The video is under 1 MB (see F12). The `ui-kit` screenshot is 1000×800, a 5:4 crop. |

**F01 details**
- **The hero CTA** goes from `/landing/` to `/?demo=olio`, then to **`/#/`**. The query string is gone, there is no sign-in or setup step, and sessionStorage holds `wh-user=1` and `wh-ready=1`.
- **Olio's home renders** with 7/7 covers (Brand kit, Media, Ads, Competitors, Moodboards, Customer reviews, Rules). This holds in Chromium 1440, WebKit 1440 and iPhone 13, on both 4317 and 4400.
- **Back** returns to `/landing/`. **Reload** stays in the demo with 7 covers, and `#/f/ads` opens.
- **A fresh context at `/`** still goes to `#/signin` ("Sign in to Warehouse"). `/?demo=other` also gets the sign-in screen.
- **Flows → Connect → Esc** reaches home with 7 covers.
- **Sign-in** with a test email and any 6-digit code still reaches `#/setup/brand`.
- 0 console errors, 0 page errors and 0 responses ≥ 400 in all runs (`demo-*-home.jpg`).

**F12 details**
- **Poster:** the poster is **not** requested at load (no `site-recording.webp` request, `poster` attribute null). It is set as Setup comes near.
- **Plays only when picked:** after picking tab 3, `paused:false`, `readyState 4`, no error.
- **Pauses off screen:** after scrolling to the top, `paused:true`. Back on screen it plays again.
- **Pause/play button:** the button pauses and its label changes from "Pause the recording" to "Play the recording". A paused video stays paused through an off-screen and back-on-screen cycle. The button plays it again.
- **Reduced motion:** `controls:true`, the button is hidden, and the video never plays by itself.
- **File:** `landing/img/site-recording.mp4` is H.264 High, 960×686, 12.7 s, **0.93 MB**, 582 kbit/s, with the index before the data so it can start before it finishes downloading.
- Results are the same in all 4 configs.

**F19 details**
- **Syntax:** `vercel.json` is **valid** against Vercel's published schema. A non-string key and an unknown top-level property were both rejected, so the check works.
- **Rule matching** (path-to-regexp 6.2.1):
  - `/css/*` and `/js/*` get 1 h plus SWR 1 day.
  - `/landing/*.{css,js,webp,svg,png,mp4}` get 1 h plus SWR 1 day.
  - `/assets/*` gets 1 day plus SWR 7 days.
  - **No rule can match HTML:** `/`, `/index.html`, `/landing`, `/landing/`, `/landing/index.html`, `/v1/` and `/v1/index.html` all fall through to Vercel's default `max-age=0, must-revalidate`. The repo has no `.html` under `/css`, `/js`, `/assets` or with a matched extension.
- **Trade-off:** 1 h instead of `immutable` is reasonable; the builder's reason holds.
- **Manrope:** not self-hosted (N4).

## 2. Lighthouse

Five mobile runs and three desktop runs on 4400; one of each on 4317. The trimmed summary is in `shots/engineer/lighthouse-summary.txt`. Scores are Performance / Accessibility / Best Practices / SEO.

| Server | Form | Perf (runs) | A11y | BP | SEO | FCP | LCP (runs) | TBT | CLS | Weight |
|---|---|---|---|---|---|---|---|---|---|---|
| **4400 br** | mobile | **99** median (96, 99, 96, 100, 100) | 100 | 100 | 100 | 1.5 s | 2.6 / 1.5 / 2.7 / 1.5 / 1.5 s | 0 | 0 | **185 KiB**, 26 requests (round 1: 225 KiB) |
| **4400 br** | desktop | **99** median (99, 98, 100) | 100 | 100 | 100 | 0.5 s | 0.9 / 1.0 / 0.6 s | 0 | 0 | 185 KiB |
| 4317 raw | mobile | 81 | 100 | 100 | 100 | 2.9 s | 4.2 s | 0 | 0 | not production |
| 4317 raw | desktop | 96 | 100 | 100 | 100 | 0.7 s | 1.3 s | 0 | 0 | not production |
| 4401 (experiment, H1 not faded) | mobile | **100** median (100, 100, 100, 99, 100) | n/a | n/a | n/a | 1.5 s | **1.5 / 1.5 / 1.5 / 1.6 / 1.5 s** | 0 | 0 | n/a |

**Remaining opportunities on 4400.** Every one was accepted in the debate or is local-only:
- `render-blocking-insight`, 890 ms on mobile. Google Fonts CSS is the largest single item (F19 font deferred).
- `unused-css-rules`, 46 KiB (F25: shared CSS kept on purpose).
- `cache-insight`, 153 KiB. `serve` sends no cache headers; on Vercel, `vercel.json` covers it.
- On desktop only, `image-delivery`: 28 KiB on `ui-kit-1000.webp` (N3).

## 3. Console, network, accessibility, links and keyboard (Chromium 1440 and 390, WebKit 1440 and iPhone 13)

The test sequence: load, a 300 px step scroll, all 10 tabs, the video sequence, keyboard, skip link, anchors and three axe states. I repeated it on 4400 for Chromium 1440 and iPhone 13.

- **0 console errors or warnings, 0 page errors, 0 failed requests and 0 responses ≥ 400** in every run (141 to 146 requests each).
- **axe-core:** 0 violations in each of 3 tab states × 4 configs (and × 2 servers). Lighthouse a11y is 100.
- **Structure:**
  - Headings: H1, H2 ×6, H3 ×3, H2.
  - No duplicate ids in the rendered DOM. All images have an `alt`.
  - `lang` and `meta viewport` are present.
- **Tabs:**
  - All 10 switch with their panels and images (1/1 and 4/4).
  - Keyboard (all 4 configs): ↓ wraps 3 → 1; End, Home and ↑ wrap; the library handles → End Home ←; roving tabindex is correct.
  - Shift+Tab from a tab reaches its panel. The panel sits before the tablist in the DOM.
- **Skip link:** visible on focus (Option+Tab in WebKit). Enter, then Tab, lands on "Look around Olio's demo".
- **Anchors:** `#shelves`, `#loop` and `#setup` put the h2 at y=196 against a nav bottom at 68, and the h2 is at opacity 1 on arrival. Below 768 px the nav links are hidden by design.
- **Links:**
  - `/?demo=olio` ×3 and `/` ×2 ("Sign in") resolve.
  - `/landing` resolves (301 to `/landing/` on 4317, 200 on 4400).
  - `https://shopos.ai` returns 200.
  - The canonical and og URLs point at `https://wearhouse-livid.vercel.app/landing`. That URL is **404 today because the branch is not merged**; the domain is the public production app (N5).

## 4. Anything new

**`scripts/build-landing.mjs`.** I ran it in a temp checkout of HEAD (`git archive`), not in place:
- **Run 1 on HEAD: no diff.** The committed `landing/index.html` and the 9 `sleeve-*.svg` files match what the script produces.
- **Run 2 is byte-identical to run 1**, so it is idempotent.
- **It works from any cwd** (it resolves paths from `import.meta.url`), and it throws if a `<!-- build:… -->` block is missing.
- It is excluded from deploys (`scripts/` is in `.vercelignore`).
- One bug: the `icon()` helper adds `aria-hidden="true"` to icons that already have it, so 9 `<svg>` tags have the attribute twice (N1).

**`js/art.js` change** (shared with the app). `WH_ART(f)` behaves the same. `WH_ART.svg` was added. `art.js?v=2` and `app.js?v=152` are bumped in `/index.html`. App covers render 7/7 in both engines, with no errors.

**Headless WebKit video oddity (unverified).** After a pause and resume caused by scrolling, `currentTime` reads lower than before, with no `seeking` or `emptied` events. Page code never touches `currentTime`, and Chromium does not show it, so I'm treating it as a headless-engine quirk. Worth a look on a real iPhone.

---

## Findings

### Minor

**R2-1: The H1's intro fade makes mobile LCP flaky (2 of 5 runs over 2.5 s)**
- **Where:**
  - `landing.css:202-203` (`.lp-intro .lp-in`, `@keyframes lp-in{from{opacity:0;…}}`).
  - The H1 has `--d:1`, so it starts at 120 ms and finishes at about 1.2 s.
- **Evidence:**
  - With the static wall, the LCP is either a sleeve `img` (LCP equals FCP, 1.5 s) or the larger **H1, once it fades in**: 2.6 s and 2.7 s on mobile in 2 of 5 runs, with `elementRenderDelay` of 488 to 835 ms. Perf drops to 96 in those runs.
  - Unthrottled Chromium shows the same order: the sleeve at 332 ms, then the H1 at 560 to 716 ms.
  - Real-user p75 tends to land on the slow mode.
  - **Experiment** (4401, my temp copy, the H1 rises 40px without fading): **LCP 1.5 / 1.5 / 1.5 / 1.6 / 1.5 s, Perf 100 / 100 / 100 / 99 / 100**.
- **Fix:** add one rule to `landing.css`: `.lp-intro .lp-h1.lp-in{animation-name:lp-in-h1}` plus `@keyframes lp-in-h1{from{transform:translate3d(0,40px,0)}to{transform:none}}`. The eyebrow, lead and CTA keep their fade.
- **Severity:** this is the trade-off I raised in the debate under proposal (b), condition 2. F11 allowed text fades, so it is a panel call. If motion and design want the H1 to fade, record it as accepted and treat it as a nit.

### Nits
- **N1:** `build-landing.mjs` `icon()` duplicates `aria-hidden` on 9 icons in the 3×3 list (html-validate `no-dup-attr` ×9). Browsers keep the first, so nothing breaks. Fix: `ICON[k].includes('aria-hidden') ? ICON[k] : ICON[k].replace('<svg ', '<svg aria-hidden="true" ')`, then re-run the script.
- **N2:** library tab panels `lib-p0..3` have no `tabindex="0"`, which F18 asked for on panels with nothing focusable inside. Add it in the `landing.js` template.
- **N3:**
  - `ui-kit-1000.webp` has a single size, so desktop at DPR 1 wastes 28 KiB (Lighthouse). An 800w `srcset` entry would fix it.
  - In the video figure, `<button>` comes after `<figcaption>` (html-validate `element-permitted-order`). Move the button before the caption.
- **N4:** Manrope is still loaded from Google Fonts (F19, deferred). It is the largest render-blocking item (about 890 ms estimated on mobile) and the source of the only layout shift (0.00002 on the nav links). Self-host it once the product owner has supplied the file.
- **N5:**
  - `canonical`, `og:url` and `og:image` point at `wearhouse-livid.vercel.app/landing`, which returns 404 until this branch is merged. After merging, check with a link-preview debugger.
  - The footer depends on `landing.js`: `lp-js` is set in `<head>`, so if `landing.js` failed to load, the footer would stay hidden. Low risk; it could be guarded by setting `lp-js` from `landing.js` itself.
- **Cross-lane, for copy and design:** the demo home greets "Good morning, Vedant" with a "V" avatar, a real first name on the page the CTAs now lead to.

## Evidence (`shots/engineer/`)
- `lighthouse-summary.txt`: all 16 runs (4400, 4317, 4401) with LCP elements and audits
- Hero: `webkit-1440-01-hero.jpg`, `webkit-iphone13-01-hero.jpg`, `chromium-390-01-hero.jpg`, `chromium-1440-01-hero.jpg`
- Shelves list, footer and tabs: `webkit-1440-02-shelves.jpg`, `chromium-390-02-shelves.jpg`, `webkit-1440-09-footer.jpg`, `webkit-iphone13-09-footer.jpg`, `webkit-1440-tab-loop-t2.jpg`, `webkit-*-tab-setup-t3.jpg` (video), `webkit-iphone13-tab-setup-t2.jpg`
- F04: `f04-sheet.jpg` (WebKit 320 Sources, WebKit 320 DESIGN.md, WebKit 390 ads, Chromium 768 DESIGN.md), `f04-webkit-320-setup-t1.jpg`, `f04-webkit-320-setup-t2.jpg`, `f04-chromium-768-setup-t2.jpg`
- No JS: `nojs-chromium-1440-hero.jpg`, `nojs-webkit-iphone13-hero.jpg`, `nojs-chromium-1440-full.jpg`
- Demo: `demo-chromium-1440-home.jpg`, `demo-webkit-iphone13-home.jpg`
- Full pages: `webkit-1440-full.jpg`, `webkit-iphone13-full.jpg`
