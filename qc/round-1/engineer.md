# QC round 1 · Engineer

Page under test: `/landing` (landing/index.html, landing.css, landing.js + shared /css/*.css, /js/{icons,data,covers,marks,art}.js). Date: 2026-12-14.

**Overall: FAIL.** 1 major, 6 minor, 9 nits. Every mechanical check passes: no errors, no 404s, every tab works, keyboard support works, axe finds nothing, the app at / still works. It fails on one problem that crosses into product and copy (the main call to action ends at a sign-in wall) and a handful of minor performance and layout issues.

## Setup

| | Server | What it is |
|---|---|---|
| **4317** | `python -m http.server` (given) | no compression, HTTP/1.0, no cache headers |
| **4400** | `npx serve` on a copy of the deployable files (`.git research qc scripts .claude` excluded, matching `.vercelignore`) | **brotli**, HTTP/1.1, no cache headers |

**4400 is the one that stands in for production.** Vercel serves brotli like 4400, and over HTTP/2 or HTTP/3 from a CDN, so production should match or beat 4400. Lighthouse's `modern-http` audit estimates 10 to 150 ms saved. 4317 sends 310 KiB of CSS uncompressed (67 KiB brotli), so it understates mobile performance. The Vercel preview is behind SSO and was not reachable, so I could not check its response headers directly.

Tools: Lighthouse 13.8.0 with headless Chrome (`/Applications/Google Chrome.app`), Playwright (Chromium plus WebKit 26), axe-core, html-validate, ffprobe. The working files are in the scratch dir and are not committed. A trimmed Lighthouse summary is in `shots/engineer/lighthouse-summary.txt`.

---

## Checks

### 1. Lighthouse: **PASS** (on the production-like server)

Median of 3 runs. Scores are Performance / Accessibility / Best Practices / SEO.

| Server | Form factor | Perf | A11y | BP | SEO | FCP | LCP | SI | TBT | CLS |
|---|---|---|---|---|---|---|---|---|---|---|
| **4400 (br)** | mobile | **100** (100,100,100) | **100** | 100 | 100 | 1.5 s | 1.5 s | 2.0 s | 0 ms | 0.005 |
| **4400 (br)** | desktop | **100** (100,98,100) | **100** | 100 | 100 | 0.5 s | 0.5 s | 0.8 s | 0 ms | 0 |
| 4317 (raw) | mobile | **89** (89,89,89) | 100 | 100 | 100 | 3.0 s | 3.0 s | 3.0 s | 0 ms | 0.005 |
| 4317 (raw) | desktop | 99 (99,99,99) | 100 | 100 | 100 | 0.6 s | 0.6 s | 0.8 s | 0 ms | 0 |

Page weight: 28 requests. On 4400 that is **225 KiB mobile / 269 KiB desktop** (CSS 67, images 103/147, JS 27, font 24, HTML 4). On 4317 it is 551 / 596 KiB.

Top opportunities and failing insights on 4400 mobile:
- `render-blocking-insight`, est. **870 ms**: Google Fonts CSS (888 ms of it), app.css, components.css, tokens.css, landing.css, linear.css. On 4317 the estimate is 2,240 ms, which is what pulls mobile down to 89.
- `unused-css-rules`, **46 KiB** brotli (252 KiB raw on 4317). See finding M2.
- `cache-insight`, 196 KiB with TTL 0. See nit N2.
- `network-dependency-tree`: the longest chain is HTML → fonts.googleapis.com CSS → Manrope woff2 (276 ms).
- `unminified-css` 12 KiB and `unminified-javascript` 2 KiB (brotli). Small.
- On desktop only, `image-delivery-insight` 38 KiB: ui-home-1600.webp is shown at 1040 px. See N3.
- **LCP element on all 8 runs is `footer .lp-p` ("Warehouse is made by ShopOS."), not the hero.** See M3.

No accessibility, Best Practices or SEO audit failed in any run.

### 2. Console errors and failed requests: **PASS**

I loaded the page, scrolled it from top to bottom in 300 px steps, clicked all 10 tabs (loop ×3, day ×3, lib ×4), ran the keyboard sequences, scrolled to the footer, used the skip link and anchors, then ran axe in three tab states. This ran in Chromium 1440, Chromium 390 (mobile, DPR 3, touch) and WebKit at 1440 and as an iPhone 13. The page also loads cleanly with no errors on 4400.

| Config | Console errors/warnings | Page errors | Failed requests | HTTP ≥ 400 | Requests |
|---|---|---|---|---|---|
| chromium-1440 | 0 | 0 | 0 | 0 | 149 |
| chromium-390 | 0 | 0 | 0 | 0 | 149 |
| webkit-1440 | 0 | 0 | 0 | 0 | 145 |
| webkit-iphone13 | 0 | 0 | 0 | 0 | 145 |

The page also loads with no errors under reduced motion. Nothing is left hidden (0 elements with opacity below 1).

### 3. Images, fonts and CSS weight: **PASS, with minor findings**

- **Formats:** every raster image on the page is WebP (26 files, 12 to 76 KB). Sleeve art is generated SVG (blob URLs from `WH_ART`), and logos are SVG.
- **Dimensions:** every `<img>` has `width` and `height`, so CLS is 0 to 0.005.
- **Lazy loading:** everything below the hero is `loading="lazy"`. The hero is eager with `fetchpriority="high"`. One leak: the video's `poster` (site-recording.webp, 48 KB) is fetched on first load even though its tab is hidden (M4).
- **LCP image preload:** present, and its `imagesrcset`/`imagesizes` match the `<img>`, so only one variant downloads (mobile gets ui-home-800 at 22 KB, desktop gets ui-home-1600 at 66 KB). However, Lighthouse shows the request at **priority Low**: the preload `<link>` has no `fetchpriority="high"` (N1). The hero is also never the LCP element (M3).
- **Size versus displayed size** (Chromium, 1440 at DPR 1):
  - Hero: 1600w for 1040 CSS px. Fine at DPR 2, too large at DPR 1 (N3).
  - Library thumbnails: 480 px for 239 px. Good up to DPR 2.
  - Curefoods trio: 480 px for 331 px, slightly soft at DPR 2 (N3).
  - Workshop images: 480 or 960 px for 320 px. Fine.
- **Video:** H.264 High, 1120×800, 30 fps, 12.7 s, **2.76 MB** (1.7 Mbit/s). `moov` comes before `mdat`, so it can start playing before it has fully downloaded. `preload="none"` means it downloads only when its tab opens. It plays in both engines (`readyState` 4, `currentTime` about 2.4 s after 2.5 s). It is larger than it needs to be for a slot about 520 px wide (N4).
- **Fonts:** Manrope comes from Google Fonts with `display=swap` and preconnects to both origins. One 24 KB latin variable woff2 covers weights 400, 500 and 600, and those are the only weights the page uses. Lighthouse `font-display-insight` passes. `--font-mono` asks for "Roboto Mono", which is never loaded, so the DESIGN.md card falls back to ui-monospace or Menlo (N5, same as the app).
- **Render-blocking CSS:** 5 first-party stylesheets add up to **315 KB raw / 66 KB brotli** (tokens 57/10, components 126/24, linear 7/2, app 108/25, landing 16/5 KB). Chromium coverage after scrolling and clicking every tab shows **only 50 KB of 322 KB used (15.6 %)**: components.css 4.5 %, app.css 4.3 %, tokens 42.8 %, linear 37.4 %, landing 75.4 %. Does it hurt? **Not enough to fail on production**: mobile scores 100 with brotli. Without compression it costs about 1.5 s of FCP (89 vs 100). It is still about 55 KB brotli of dead weight on the critical path (M2).

### 4. Safari and mobile: **PASS, with minor findings** (backdrop blur not visually verifiable in headless WebKit)

Screenshots for each config are in `shots/engineer/` (hero, shelves, footer, tabs, full page).

| Feature | WebKit `CSS.supports` | Computed in WebKit | Result |
|---|---|---|---|
| `translate` (sleeve drop-in) | true | sleeves end at `translate: none` with opacity 1 | OK |
| `text-wrap: balance / pretty` | true / true | h1 `balance` | OK |
| `overflow: clip` (`.lp`) | true | `clip` | OK. The sticky footer still works because `clip` creates no scroll container. |
| `cqw` (`.cover__t` 12.5cqw) | true | 20.0996 px in WebKit vs 20.0996 px in Chromium at 1440; 10.916 px in both at 390 | identical |
| `:has()` (components/app CSS) | true | n/a | OK |
| `backdrop-filter` (+ `-webkit-`) | true / true | `blur(16px) saturate(1.4)` | **cannot verify visually:** headless WebKit draws no backdrop blur even for a 1-line minimal repro (`backdrop-minimal-repro-headless-webkit.jpg`), so the sharp text under the nav in `backdrop-nav-chromium-vs-headless-webkit.jpg` is a tooling limit, not a page bug. The CSS is correct and prefixed. Check it once by eye in real Safari. |

- **Shelves:** 9 sleeves. At 1440 they sit 5 and 4 on two planks, and at 390 they sit 3 per plank on three planks. Geometry is identical across engines (sleeve 0 at 262,220, 166×154; plank 0 at 238,374, 965×14). All 9 cover images decode, and nothing overflows horizontally.
- **Tabs:** all 10 switch correctly in all 4 configs. Each tab's panel images load (1/1 and 4/4), and its `hidden` state and `aria-selected` toggle together.
- **Video tab:** plays muted and inline in WebKit at 1440 and as an iPhone 13 (`paused: false`, no `error`, 1120×800). It pauses when you leave the tab.
- **Sticky footer:** at the top of the page `main` fully covers it (`elementFromPoint` hits `main`). At the bottom it is revealed and its text can be hit-tested, at 1440, at 390 and on the iPhone 13 (`*-09-footer.jpg`).
- **No horizontal page scroll** at any width from 320 to 1440 in either engine (`scrollWidth == innerWidth`). Below 355 px the Sources card is clipped, and at 390 the DESIGN.md card runs 146 px past the screen edge (M5).
- **Intro:** plays once per session (`sessionStorage`). It is skipped under reduced motion, and so are the scroll reveals.

### 5. Links and CTAs: **PASS mechanically.** The CTA destination is the major finding (MAJ1).

| href | Used by | Result |
|---|---|---|
| `/` | 5 CTAs (nav, hero, Curefoods, closing, footer) | 200 on both servers. Lands on the app's sign-in screen (MAJ1). |
| `/landing` | nav brand | 301 → `/landing/` on 4317, 200 on 4400. Every asset path is absolute, so both work. |
| `#main` `#shelves` `#loop` `#day-one` | skip link, nav ×3, hero "See how it works" | All targets exist. After the jump the section's h2 sits at y=196 and the nav bottom at y=68, so nothing hides under the fixed nav. |
| `https://shopos.ai` | footer | 200, no redirect (`rel="noopener"`) |
| favicons, og:image | head | 200 |

- **Interactive controls:** 10 `role=tab` buttons, all working, plus 1 checkbox (the decorative "Review before saving" switch, N6). There are no dead buttons.
- **Skip link:** in Chromium, the first Tab shows it at top-left (`chromium-1440-skiplink.jpg`). Enter moves to `#main`, and the next Tab lands on the hero CTA, past the nav. In WebKit it is reached with Option+Tab, which is Safari's default for links; it then behaves the same (`webkit-1440-skiplink-alttab.jpg`).
- **Tab keyboard support** gave the same result in all 4 configs:
  - Loop tabs, starting on t1: ↓ goes to t2, ↓ to t3, ↓ wraps to t1. End goes to t3, Home to t1, ↑ wraps to t3, ← goes to t2, → to t3.
  - Library tabs: → goes to t1, End to t3, Home to t0, ← wraps to t3.
  - Only the selected tab is in the Tab order (roving tabindex).
- **Mobile nav:** below 768 px the nav's section links are hidden and there is no menu. That is acceptable on a one-page site; noted only.

### 6. HTML validity and accessibility: **PASS (nits)**

- `<html lang="en">`, `meta viewport` is `width=device-width, initial-scale=1`, and the `<title>` and meta description are present.
- **Landmarks:** `header`, `nav[Sections]`, `main`, 9 `section`s each named by `aria-labelledby` (or `aria-label="Why it exists"`), `footer`, `nav[Footer]`.
- **Headings:** one h1, then h2 ×7, with h3 ×3 nested under "Live in three workshops". No levels are skipped.
- **Tabs:** 3 tablists, each with `aria-label`. All 10 tabs have `aria-controls` pointing at an existing `role=tabpanel` whose `aria-labelledby` points back at the tab (10/10 OK). The vertical lists set `aria-orientation="vertical"`.
- **Alt text:** every `<img>` has an `alt`. The decorative ones use `alt=""` (sleeve art, library thumbnails, which have a figcaption, and workshop images).
- **Duplicate IDs:** none in the rendered DOM, including the inline SVG `wh-ig`, which appears once.
- **axe-core 4.x:** 0 violations in each of 3 tab states × 4 configs. The only "incomplete" results are color-contrast checks over layered backgrounds (51 at desktop, 26 at mobile). Lighthouse a11y is 100 everywhere.
- **html-validate** (recommended rules) on the source file:
  - 6 × `no-implicit-button-type` (tab buttons). Harmless, since there is no form.
  - 1 × `aria-label-misuse` on `<video>`.
  - On the rendered DOM nothing else shows up beyond serialisation style.

### 7. The app at `/`: **PASS**

- **Load:** Chromium and WebKit, both servers, 1440. 0 console errors or warnings, 0 failed or ≥ 400 requests. `window.WH_ART` is a function and `window.WH_MARK` has 8 marks.
- **Sign-in screen:** the mosaic art renders (`app-*-home.jpg` shows home; the sign-in screen was checked too).
- **Home**, reached through the in-app Flows menu (Connect → "The three steps", then Esc): **7/7 cover images render as blob: SVG**:
  - Brand kit, Media, Ads, Competitors, Moodboards, Customer reviews, Rules.
  - 4 `svg.mark` logos.
  - Identical in Chromium and WebKit (`app-chromium-home.jpg`, `app-webkit-home.jpg`).

---

## Findings

### Major

**MAJ1: The main CTA promises "Open it and look around" but ends at a sign-in wall that leads into setup**
- **Where:** all 5 `href="/"` CTAs. The worst case is the Curefoods block: "Olio Pizza … has the first Warehouse. Open it and look around." followed by "Open Olio's Warehouse".
- **Evidence:**
  - `/` routes to `#/signin` ("Sign in to Warehouse", work email field). After an email, it shows "Check your inbox. We sent a code to …".
  - The prototype accepts any 6-digit code, but a visitor can't know that and no email ever arrives, so a real visitor hits a dead end.
  - After a code it lands on `#/setup/brand` ("Tell us about the brand"), not on Olio's shelves.
  - The app also shows 7 differently named folders while the page sells "nine shelves" (Images, Videos, Voice, Category, Learnings, Playbook…). The hero screenshot itself shows the app's names (Media, Competitors). That part is for copy and design; flagged here because it is what the CTA delivers.
- **Fix (needs a product call):**
  - Either point the CTAs at a demo entry that signs in and marks the Warehouse ready, e.g. `/#/?demo=olio`, handled in `guard()` by setting `S.user` and `S.ready`, so the visitor lands on Olio's home.
  - Or change the CTA and copy to what actually happens ("Sign in", "Request access").

### Minor

**M1: Mobile Performance is 89 on an uncompressed server**
- **Where:** item 1.
- **Evidence:** 89/89/89 on 4317 versus 100/100/100 on 4400.
- **Fix:** nothing to do if Vercel compresses, which it does by default. Recorded so nobody quotes the 4317 number. The root cause is M2.

**M2: The landing page loads the whole app stylesheet, about 84 % of it unused, on the critical path**
- **Where:** `<head>` links to `/css/tokens.css`, `components.css`, `linear.css`, `app.css`.
- **Evidence:**
  - 315 KB raw / 66 KB br render-blocking.
  - Coverage is 50 KB used of 322 KB (components 4.5 %, app 4.3 %).
  - Lighthouse `unused-css-rules` is 46 KiB br, and render-blocking is estimated at 870 ms on mobile (2,240 ms uncompressed).
- **Fix:** produce a `landing/app-subset.css` holding only the rules the page uses (`.shelves/.shelf/.sleeve/.plank/.label/.cover*`, `.ds-btn*`, `.ds-badge*`, `.ds-tab*`, `.ds-toggle*`, the tokens actually referenced). That would be about 15 to 20 KB raw. Keep it generated by a small script so it can't drift from the app. Otherwise, at minimum, inline the hero-critical rules and load the rest with `media="print" onload`.

**M3: The measured LCP is the hidden footer, and the hero is never an LCP candidate**
- **Where:**
  - `.lp-foot` (`position: sticky; bottom: 0; z-index: 0`) is painted under `main` at first paint.
  - `.lp-intro .lp-in` starts the hero at `opacity: 0`; the figure has a 600 ms delay and a 1.1 s animation.
- **Evidence:**
  - All 8 Lighthouse runs report the LCP element as `body > footer.lp-foot > div.lp-col > p.lp-p`.
  - A Chromium `PerformanceObserver` sees the footer p at 228 ms, then the h1 at 548 ms. The hero image is never reported.
  - So the lab and field LCP figures (0.5 to 1.5 s) describe hidden text. The hero picture is not fully shown until about 1.7 s, and its preload and `fetchpriority` do not change the metric.
- **Fix:**
  - Don't start the hero `figure` at opacity 0 (animate `transform` only, or start at 0.01). Then the image becomes the LCP and its preload counts.
  - Stop the footer being a first-paint candidate: e.g. `.lp-foot{visibility:hidden}`, set to visible with an IntersectionObserver near the end, or `content-visibility:auto`.

**M4: The video poster (48 KB) downloads on first load for a hidden tab**
- **Where:** `#day-p3 video[poster="/landing/img/site-recording.webp"]`.
- **Evidence:**
  - The Lighthouse network list on 4400 mobile shows site-recording.webp at 48 KiB, priority Medium.
  - That is the largest image of the initial mobile load, twice the hero (22 KiB).
  - Posters ignore `loading=lazy` and hidden panels.
- **Fix:** use `data-poster` and set `poster` in `pick()` the first time that pane opens, or preload it after `load`.

**M5: Demo cards clip at narrow widths**
- **Where:** the `.lp-board .lp-card` offset.
- **Evidence:**
  - The Sources card overflows below 355 px. At 320 the "Connected" labels and the "Olio Pizza" meta are cut (`webkit-320-day-sources.jpg`).
  - At 390 the DESIGN.md card spans x = 96 to 536 on a 390 px screen. That is 146 px off-screen: the description is cut at "in Be" and the header meta is hidden (`webkit-iphone13-day-design-md.jpg`).
  - `.lp`'s `overflow: clip` stops page scroll, so this is clipped content, not a scrollbar.
- **Fix:** below about 480 px, remove the card's horizontal offset and set `width:100%`, or let the `pre` wrap. Design should confirm whether the bleed is intentional at desktop sizes.

**M6: The video tab loops forever with no pause control, and under reduced motion it can't be played**
- **Where:** `#day-p3 video` (`muted loop playsinline`, no `controls`). `landing.js` `pick()` calls `play()` on select, but never when `REDUCED` is set.
- **Evidence:**
  - It starts when the tab is chosen and loops a 12.7 s clip with no pause mechanism (WCAG 2.2.2 Pause, Stop, Hide).
  - Reduced-motion users get a static poster and no way to play it.
- **Fix:** add a small play/pause button over the frame, or `controls` when `REDUCED`.

### Nits

- **N1: preload priority.** Add `fetchpriority="high"` to the hero `<link rel="preload" as="image">`. Lighthouse shows the request at priority Low.
- **N2: caching.** There is no `vercel.json`, so Vercel's default for static files applies (`public, max-age=0, must-revalidate`), and every repeat view revalidates all 28 requests. `cache-insight` flags 196 to 556 KiB. The CSS and JS are already `?v=` versioned, so they could be `max-age=31536000, immutable`. Images, which are not versioned, could use e.g. `max-age=86400, stale-while-revalidate`. I could not confirm against the real preview (SSO).
- **N3: image sizes.**
  - Desktop DPR 1 downloads ui-home-1600 for 1040 px (38 KiB wasted). Add a 1200w variant, and a 2080w one for DPR 2 laptops where 1600 is slightly soft.
  - The Curefoods trio is 480 px for 331 px, so it is soft at DPR 2. A 720 px export would fix it.
- **N4: video weight.** 2.76 MB at 1.7 Mbit/s for a slot about 520 px wide. A 960w CRF ~28 encode (or an AV1/WebM `<source>` first) would likely come in under 1 MB.
- **N5: mono font.** `--font-mono: "Roboto Mono"` is never loaded, so the DESIGN.md card renders in ui-monospace or Menlo. The app does the same; either load it (one extra request) or accept the fallback.
- **N6: decorative switch.** The "Review before saving" switch in the Teach-it-back card is a real, focusable `role=switch` checkbox that does nothing. Make the card `inert` (or the input `disabled tabindex=-1`) so it reads as a picture of the UI.
- **N7: validator.**
  - Tab `<button>`s have no `type="button"` (6 in the HTML, 4 generated).
  - `aria-label` on `<video>` is discouraged; a visually hidden caption or `aria-describedby` is better.
- **N8: social metadata.** `og:image` is relative (`/landing/img/ui-home-1600.webp`), and Open Graph scrapers need an absolute URL. `og:url`, `twitter:card` and `<link rel=canonical>` are also missing.
- **N9: tab panels.** Tab panels have no `tabindex="0"`, and in the DOM they come before their tablist. So Tab from the selected tab leaves the section, and panel content is reachable only in screen-reader browse mode. The APG pattern puts `tabindex="0"` on panels that have no focusable content. Separately, on mobile, tapping a tab updates media that sits above it, partly off-screen. That one is for design.

### Not verified
- **Backdrop blur in real Safari.** Headless Playwright WebKit renders no `backdrop-filter`, even in a minimal page. The CSS is correct, prefixed and supported (`CSS.supports` true, computed `blur(16px) saturate(1.4)`). Someone should look at it once on a Mac or iPhone in Safari.
- **Vercel response headers and HTTP/2.** The preview is behind SSO.

## Evidence index (`shots/engineer/`)
- `lighthouse-summary.txt`: all 12 runs (scores, metrics, failing and opportunity audits)
- WebKit 1440: `webkit-1440-01-hero.jpg`, `-02-shelves.jpg`, `-09-footer.jpg`, `-tab-day-t3.jpg` (video), `-full.jpg`, `-skiplink-alttab.jpg`, `tabs-sheet-webkit-1440.jpg`
- WebKit iPhone 13: `webkit-iphone13-01-hero.jpg`, `-02-shelves.jpg`, `-tab-day-t3.jpg` (video), `-09-footer.jpg`, `-day-design-md.jpg` (M5), `-full.jpg`
- Chromium 390 / 1440: `chromium-390-01-hero.jpg`, `-02-shelves.jpg`, `-09-footer.jpg`, `-full.jpg`, `tabs-sheet-chromium-390.jpg`, `chromium-1440-01-hero.jpg`, `-skiplink.jpg`, `-full.jpg`
- `webkit-320-day-sources.jpg` (M5)
- `backdrop-nav-chromium-vs-headless-webkit.jpg`, `backdrop-minimal-repro-headless-webkit.jpg` (tooling limit)
- `app-chromium-home.jpg`, `app-webkit-home.jpg` (item 7)
