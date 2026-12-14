# QC round 2: motion

Page reviewed: http://localhost:4317/landing, live, on 2026-12-14, after the round-1 fixes (`qc/round-1/fixes.md`).

**How it was tested**
- Every run used a fresh browser profile, so the session flag `lp-intro` was unset.
- Browser: Playwright driving Chromium 136 (GPU: ANGLE Metal, Apple M5), at 1440x900 and at 390x844 (mobile, DPR 2, touch). Extra checks ran at 1280x720 to 1920x1080 and 360 to 414 wide.
- Video playback was checked in the desktop app's browser pane, because Playwright's Chromium can't decode H.264.
- Scripts are in `/private/tmp/claude-502/s/999086148671/scratchpad/qc-motion/` (round 2 adds `shelfvis2.js`, `heroslow.js`, `collide.js`, `fold.js`, `tabh.js`, `checks2.js`). Raw JSON is in `out2/`.

## Verdict: PASS (nits only)

Every round-1 motion finding I own is fixed.
- The biggest change: at a slow reader's pace (250px/s), the share of each reveal that is on screen while it moves went from **0%** to a mean of **92% on desktop and 93% on mobile**.
- The hero wall drops plank by plank, using `translate` only. The hero picture never fades.
- Frame rate, layout shift, reduced motion and the no-JS page all pass.

Below are 7 nits; none is above nit.

## Re-check of the items I own (debate.md, column M)

| ID | Result | Evidence |
|---|---|---|
| **F07** Reveals play on screen | **PASS** | See the table under it. 48 moving elements were measured, each sampled every frame while it moved, counting how much of it was inside the viewport (`shelfvis2.js`). |
| **F02** Hero wall drops plank by plank | **PASS** (nit N1) | See the details under it. |
| **F11** Hero picture never fades; footer out of the first paint | **PASS** | Hero media opacity is 1 on every frame of the intro (`figop=1`). Only the four text blocks fade: 1.1s, delays 0/120/240/360ms. **LCP is now `sleeve-brand-kit.svg` at 212ms**; in round 1 it was footer text. The footer is `visibility:hidden` at load and `visible` by the time the page's bottom edge is 1179px from the top of a 900px viewport, which is before it shows. The reveal underneath is unchanged: the footer top stays at 578 while the page's bottom edge moves 1179 → 579 (`footer-reveal-1440.jpg`). |
| **F12** Video | **PASS** | See the details under it. |
| **F23** Panes animate only after a pick | **PASS** | At load, 0 pane animations and 0 `lp-rise` animations (round 1 had 7 that ran off screen). After a pick: `lp-pane` 360ms on the picked pane, and library files `lp-rise` 480ms at +0/60/120/180ms. That is the single 60ms step (round-1 nit #7, fixed). |
| Motion values as `--lp-*` (F07 / R11) | **PASS** | `.lp{--lp-rise:24px;--lp-reveal:720ms;--lp-step:60ms;--lp-intro:1.1s;--lp-intro-step:120ms;--lp-drop:24px;--lp-drop-dur:720ms}`. Easing comes from `--motion-ease-out` and `--motion-ease-hop`. The one leftover literal is the sleeve hover `cubic-bezier(.22,1,.36,1)` 520ms, inherited from app.css. |

**F07: share of each element on screen while it moves**

| Run | Elements | Mean | Lowest | Under 50% |
|---|---|---|---|---|
| Desktop, 250px/s | 48 | **92%** | 59% | 0 |
| Desktop, 500px/s | 48 | 96% | 78% | 0 |
| Desktop, 1000px/s | 48 | 97% | 82% | 0 |
| Mobile, 250px/s | 48 | **93%** | 45% | 1 (`lp-lib__body`, N3) |
| Mobile, 500px/s | 48 | 96% | 61% | 0 |
| Mobile, 1000px/s | 48 | 96% | 79% | 0 |

For comparison, round 1 at 250px/s had a sleeve mean of 0% on both viewports and lists of 0–1%.
- The 3×3 shelf list rows are 100% on screen.
- Split media panels are 60–64%, the expected result of a 35% trigger.
- Blocks that arrive together within one observer go 0/60ms apart.

**F02: the hero wall's drop**
- **Translate only.** It is a `translate` transition from 0 −24px to none: 720ms, `--motion-ease-hop`, delay 240ms + i×60ms. `--i` restarts on each plank, so a plank triggered later doesn't inherit a long delay.
- **The overshoot reads as a landing.** Slow-motion samples at 0.1× show it peaking at **+2.3px** before it settles (`hero-drop-1440-slowmo-75ms-sheet.jpg`, `hero-drop-390-slowmo-75ms-sheet.jpg`).
- **No fade on the picture.** No opacity change on sleeves, planks or frame.
- **Per plank.**
  - At 1440x900, plank 1 drops on load and plank 2 when it reaches 35% (at scrollY 240).
  - At 390, plank 1 drops on load and planks 2 and 3 on scroll.
  - At 1280x720, 1280x800, 1366x768 and 375x667, plank 1 starts below the fold and waits, then drops on screen.
- **Sleeve visibility while dropping:** 95–96% at 1440 and 99–100% at 390.
- **No collisions while waiting.** Raised sleeves clear the labels of the plank above by **15px** at 1440, **9px** at 1024x768, **18px** at 768, and **13px and 10px** at 390 (`collide.js`).
- **Once a session.** On reload `lp-intro` is gone and the sleeves sit at rest. Under reduced motion there are 0 translated sleeves. With no JS the wall is complete: 9 sleeves with their images loaded, untranslated (`nojs-1440-full.jpg`, `nojs-390-full.jpg`).

**F12: the video** (desktop browser pane, real H.264)

| Step | Result |
|---|---|
| Load | Paused, no `src`, no poster, 0 mp4 requests. |
| Poster | Set when Setup is 1769px below the top of a 900px viewport (`rootMargin:100%`), so it's already loaded before the pane can be picked. |
| Tab 2 picked | 0 mp4 requests. |
| Tab 3 picked, on screen | Plays (`readyState 4`, t=1.98s after 2s). |
| Scrolled away | **Paused, and time doesn't advance.** |
| Back on screen | Resumes. |
| Pause button | Paused, and stays paused after going away and coming back (`held`). |
| Play button | Plays. |
| Tab 1 picked | Paused. |
| Reduced motion | `controls` on, button hidden, never plays on its own. |
| File | 0.93MB, 960 wide. |

## Re-measured

| Check | Result | Values |
|---|---|---|
| Frame times while scrolling | **PASS** (N4) | At 120Hz. **Desktop:** p50 8.3ms, p99 9.2–9.3ms, max 16.8–25ms, 0–1 dropped frames per run over about 1050 frames. **Mobile:** max 16.6ms, 0 dropped. **Mobile with the CPU throttled 4×:** max 9.4ms, 0 dropped. No long tasks. One long-animation-frame per run at t≈0, the initial load render with no script blocking. **Exception:** one desktop run of 8 had a single 200ms render stall just after scrolling began, with no script involved. It did not reproduce in 3 more runs or in 4 trace runs. |
| CLS, full scroll | **PASS** | Desktop 0.0000; the only entry is the nav-link font swap at 0.000015–0.00002 (N6). Mobile 0. |
| CLS, tab clicks | **PASS** | 0. The media box keeps one height across every tab at 1440 (419px), 1024 (386px), 768 (529px), 390 (400px) and 360 (400px), and the list below stays at the same y (`tabh.js`). Six rapid clicks end in the right state. |
| Animated properties | **PASS** (N5) | Everything that animates is transform, opacity or translate: the intro, reveals, hero drop, panes, library files, nav shadow (`::after` opacity), tile hover and sleeve hover. Everything else is the already-accepted colour fills on hover and state (background-color, color, box-shadow at 120–200ms). |
| Reduced motion | **PASS** | `<html>` is just `lp-js`. Across a full scroll, a tile hover and tab clicks, the only "transitions" seen are the footer's `visibility` flip at 0.01ms, a by-product of app.css's global reduce rule, which is discrete and invisible. All content is at opacity 1 without scrolling. Tile hover transform is none, nav shadow transition 0s, and the video has `controls` (`reduced-1440-full.jpg`, `reduced-390-full.jpg`). |
| No JS | **PASS** (N7) | The hero wall is complete, and the 3×3 list has 9 items. Four `<noscript>` lines stand in for the cards and the library. The footer is visible, nothing sits below opacity 1, and nothing is translated. |
| Intro once per session | **PASS** | First load: `lp-intro`, 4 text animations and the plank drop. Reload, or going away and back: none. A tab opened from the page: none. A new tab opened by hand: plays again, because sessionStorage is per tab. |
| Tabs and keyboard | **PASS** | ↓↓↓ wraps, ↑ wraps, End, Home, →, ← all work. Roving tabindex is correct. |
| Nav shadow, tile hover | **PASS** | `.is-up` after 8px. 1.05 scale over 1.5s, hover-capable pointers only. |

## Nits (none blocks)

| # | Nit | Measured | Fix |
|---|---|---|---|
| N1 | **At 1440x900 and 1536x864, plank 1 drops on load but lands just under the fold.** The sleeves fall to the bottom edge of the screen, and the contact with the plank isn't seen. | Plank top at 911px: 11px under the fold at 900 tall, 47px under at 864. Sleeves show 99% and 75%. At 1680x1050 and above, and at 390x844 and 414x896, the plank is on screen. (`hero-1440x900-first-screen.jpg`) | Option 1: lift the wall about 40–60px when `max-height:920px` (hero top padding or the media's top margin). Option 2: watch the `.plank` element itself with `threshold:1`, so plank 1 waits for a short scroll on those screens. |
| N2 | **Two observers, two stagger counts.** A split section's media (35% observer) and its list (text observer) arrive in the same frame, and both start at 0ms. | `#loop` media and list both `is-in` at t=4481 with delay 0; `#setup` the same at t=5531. | Optional: keep one batch counter per animation frame across both observers, so the list follows the media by 60ms. |
| N3 | **The mobile library block is taller than the screen**, so at 250px/s its bottom half is still below the fold while it fades in. | `lp-lib__body` 45% on screen at 250px/s; 61% at 500px/s. | Reveal the tab row and the panel as two blocks, or use the 35% observer for it. |
| N4 | **One intermittent render stall** at the start of a scroll. | 200ms frame, 1 of 8 desktop runs, no script (LoAF blocking 0). Not in 4 traces. The same signature appeared once in round 1. | No action. Watch for it on a real device. |
| N5 | **Colour-fill hover transitions** (nav links, `.lp-item`, `.lp-item__t`, ds-btn, ds-tab). | 120–200ms. Accepted in the debate (F23). | None. |
| N6 | **Font-swap shift in the nav.** | 0.000015–0.00002 | Self-host Manrope (F19, still open with the product owner). |
| N7 | **With no JS, the Workshop 1 tile is missing the Claude mark** (`[data-mark]` is filled by JS), so it reads "+ ShopOS". | `markIcons: [0]` with no JS | Inline the Claude SVG in the HTML, as the build already does for the sleeves. |

## Rhythm

- **Intro:** words at 0/120/240/360ms over 1.1s. Plank 1's sleeves start at about 430ms and land between 960ms and 1.2s. Everything is settled by about 1.46s.
- **The hand-off:** the wall is solid from the first frame. The drop lands while the lead and the call to action are still rising, so the eye goes from the headline to the wall.
- **Reveals:** 24px and 720ms with a 60ms step, the same timing for the list, library and rows. It is still the round-1 0.72× scale of brand.ai's 1s / 100ms.
- **Verdict:** the drop now happens once, above the fold, where it is seen, and the 3×3 list below gets a plain reveal rather than a second drop. The page's motion rhythm is coherent.

## Files (`shots/motion/`)

- `scroll-desktop-1440.mp4` (439KB), `scroll-mobile-390.mp4` (694KB): full scroll recordings
- `scroll-desktop-sheet-500ms.jpg`, `scroll-mobile-sheet-500ms.jpg`: one frame every 500ms
- `hero-drop-1440-slowmo-75ms-sheet.jpg`, `hero-drop-390-slowmo-75ms-sheet.jpg`: plank 1 drop at 0.1×, about 75ms of animation per frame (bottom strip of the viewport)
- `hero-1440x900-first-screen.jpg`: the first screen at 1440x900 (N1)
- `footer-reveal-1440.jpg`
- `reduced-1440-full.jpg`, `reduced-390-full.jpg`, `nojs-1440-full.jpg`, `nojs-390-full.jpg`
