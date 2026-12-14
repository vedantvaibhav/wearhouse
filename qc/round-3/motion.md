# QC round 3: motion

Page reviewed: http://localhost:4317/landing, live, on 2026-12-14, after `qc/round-2/fixes.md`.
- Every run used a fresh browser profile.
- Browser: Playwright driving Chromium 136 (Apple M5 GPU). Video was checked in the desktop app's browser pane, which can decode H.264.
- Scripts are in `/private/tmp/claude-502/s/999086148671/scratchpad/qc-motion/` (round-3 output in `out3/`).

## Verdict: PASS (nits only)

The four items I was asked to re-check pass, and the regression pass is clean. There is one new nit. Giving the H1 a solid first frame means the Manrope font swap now counts as a small layout shift (0.002). Self-hosting the font (F19) removes it.

## Re-checks

| ID | Result | Evidence |
|---|---|---|
| **R2-F01** No layout shift across tabs with the new ad cells | **PASS** | See the details under the table. |
| **R2-F02** H1 transform only, 24px, visible on every frame | **PASS** | See the details under the table. |
| **R2-F10** Plank 1 lands on screen at 1440x900 and 1536x864; nothing else in the hero shifts | **PASS** (N1) | See the details under the table. |
| **R2-F11** Workshop 1 tile complete with JS off | **PASS** | The `[data-mark]` Claude SVG is now in the HTML (551 characters with no JS; in round 2 it was 0). The tile shows the Claude mark, "+" and the ShopOS mark (`nojs-workshops.jpg`). |

**R2-F01: ad cells and tab switching**
- **Box height is fixed.** The media box stays one height through tabs 1→2→3→1 in both splits: 419px at 1440, 386 at 1024, 529 at 768, 400 at 390 and 400 at 360. The list below holds the same y every time.
- **Tab clicks cause 0 layout shifts** at all 5 widths. The only shift recorded is the font swap at load (N1).
- **Ad cells:** all 4 ads are whole and square, with nothing cropped (`ads-1440.jpg`, `ads-390.jpg`).
- **Pane entrance:** the 360ms `lp-pane` entrance is opacity plus `scale(.985)`, and cell sizes are fixed by the container, so a lazy image loading late can't move anything.

**R2-F02: the H1**
- **One animation, transform only.** The H1 runs `lp-rise-h1`: 1100ms with a 120ms delay, `transform` only (the property audit lists `h1 [transform]` only).
- **Visible on every frame.** Slow-motion samples at 0.1×, 24 frames about 75ms apart, read **opacity 1 on every frame**. The translate runs 24 → 19.9 → 13.9 → 9.0 → 5.6 → 3.5 → … → 0 (`hero-intro-1440-slowmo-75ms-sheet.jpg`).
- **The other hero text still fades:** eyebrow, lead and buttons rise 40px with a fade, as specified. The eyebrow above the H1 never overlaps it: their offsets differ by 16px or less, with a 20px gap.
- **The hero picture's opacity is 1 on every frame.**
- **LCP is now the H1, at 204ms.**

**R2-F10: where plank 1 lands**

| Viewport | Plank 1 top | On screen? |
|---|---|---|
| 1440x900 | 823 (was 911) | yes; sleeves 100% shown, drops on load |
| 1536x864 | 823 | yes; sleeves 100% shown, drops on load |
| 1680x1050, 1920x1080 | 911 | yes (unchanged) |
| 390x844, 414x896 | 782, 790 | yes (unchanged) |

Screenshots: `first-1440x900.jpg`, `first-1536x864.jpg`.

- **The drop itself:** 240ms + i×60ms, 720ms hop, peaking at +2.3px, `translate` only.
- **Waiting sleeves:** they clear the labels above them by 15px at 1440, 9px at 1024x768, 36px at 768, and 13px and 10px at 390.
- **Nothing else in the hero moves:** the media query only changes padding and margin at first layout, so there is no shift after load from the change.

## Regression pass

| Check | Result | Values |
|---|---|---|
| Frame times while scrolling | **PASS** | At 120Hz. **Desktop**, 2 runs: p50 8.3ms, p99 10.2ms, max 10.4–25ms, 0–1 dropped frames over about 1050 frames. **Mobile:** max 17.3ms, 0 dropped. **Mobile with the CPU throttled 4×:** max 10.4ms, 0 dropped. No long tasks. The only long-animation-frame is the first load render (t≈3ms), with no script blocking. |
| CLS, full scroll and tab clicks | **PASS** (N1) | Desktop **0.002** and mobile **0.0014**, all from one entry at about 360–440ms: the H1 text node moves 7px when Manrope swaps in. With the Google Fonts requests blocked the entry disappears (0.00002), so it is the font swap, not motion. Scrolling and tab clicks add 0. |
| Animated properties | **PASS** | Transform, opacity and translate only. The rest are the accepted hover and state colour fills (round-2 N5). |
| Reveals on screen (round-2 F07) | **PASS** | Mean share on screen while moving, at 250 / 500 / 1000 px/s: desktop 93 / 96 / 97%, mobile 93 / 96 / 96%. Only the mobile library block is below 50% at 250px/s (45%, round-2 N3, unchanged). |
| Reduced motion | **PASS** | `<html>` is just `lp-js`, and 0 animations play. The only entries are the footer's discrete 0.01ms `visibility` flip from app.css's global reduce rule, which is invisible. All content shows without scrolling. 0 translated sleeves. The video has `controls` and the button is hidden (`reduced-390-full.jpg`). |
| No JS | **PASS** | The hero wall is complete (9 sleeves, images loaded, none translated), the 3×3 list has 9 items, there are 4 `<noscript>` lines, the Workshop 1 marks are present and the footer is visible (`nojs-1440-full.jpg`). |
| Intro once per session | **PASS** | First load: `lp-intro` with 3 fading text animations plus the H1 rise and the plank drop. Reload, or going away and back: none. |
| Video (browser pane, H.264) | **PASS** | At load the button label correctly reads "Play the recording" (R2-F12) and 0 mp4 requests have been made. Tab 3 on screen: plays. Scrolled away: paused. Back: plays. The button pauses and plays it. Tab 1: paused. |
| Tabs, keyboard, footer, nav | **PASS** | The arrow keys, Home and End behave correctly, and rapid clicks end in the right state. The footer is hidden at load, visible well before it is reached, and its reveal underneath is unchanged. The nav gets `.is-up` after 8px. |

## Nits

| # | Nit | Measured | Fix |
|---|---|---|---|
| N1 | **(new) A font-swap shift now shows in CLS.** Before, the H1 was invisible during the swap. Now it is visible, so its 7px jump counts. It happens while the H1 is still rising, so the eye barely catches it. | CLS 0.002 at 1440 and 0.0014 at 390. Without Google Fonts it is 0.00002. | Self-host Manrope with `<link rel=preload>` (F19, with the product owner), or add a size-adjusted fallback `@font-face`. |
| N2 | **Plank 1 still lands under the fold on two laptop sizes.** At 1366x768 and 1280x800, plank 1 now drops on load (35% of the shelf showing) but the plank is below the fold. | Plank top 823/822px on 768/800px-tall screens. Sleeves show 64% and 92%. 1280x720 waits for a scroll, as intended. | Optional: extend the `max-height:920px` rule to a smaller step at `max-height:820px`, or watch `.plank` with `threshold:1`. |
| N3–N7 | Carried from round 2. | Split media and list starting together (60ms step not shared); mobile library block 45% at 250px/s; colour-fill hovers; an intermittent 200ms stall (not seen this round, 0 in 4 runs). | No action required. |

## Files (`shots/motion/`)

- `hero-intro-1440-slowmo-75ms-sheet.jpg`: the intro at 0.1×, H1 solid on every frame, plank 1 drop
- `first-1440x900.jpg`, `first-1536x864.jpg`, `first-1366x768.jpg`: first screens (R2-F10, N2)
- `ads-1440.jpg`, `ads-390.jpg`: the ad cells after picking "Make with Sloosh" (R2-F01)
- `nojs-workshops.jpg`, `nojs-1440-full.jpg`: JavaScript disabled (R2-F11)
- `reduced-390-full.jpg`: reduced motion
- `scroll-desktop-1440.mp4` (456KB): full scroll at 1440x900

## Follow-up (landing.css?v=4): PASS

Fresh profile per run, against `landing.css?v=4` as served (confirmed in the page source).

| Check | Result | Measured |
|---|---|---|
| CLS through every `#loop` tab click (2 → 3 → 1) and every `#setup` tab, at 1440 and 390 | **PASS** | No layout shifts from tab clicks: no shift entries at all, input-driven ones included. The media box stays 419px at 1440 and 400px at 390, and the list below stays at the same y on every tab. Now that the panes are size containers, nothing reflows when the ads grid resizes from container units. The only entry in each run is the Manrope swap at load: 0.002 at 1440 and 0.0014 at 390 (N1, unchanged). |
| Hero intro and drop at **1280x800** | **PASS** | At first paint, plank 1 is at 762–776, inside the 800px screen. The sleeves wait at −24px, then drop on load (`is-in` on the first frame) and settle at none. The plank's position is the same at first paint and 2.2s later (no shift after first paint). The H1 moves 152 → 140px by `transform` only. The load-time entry (0.0029) is the font swap. (`followup-first-1280x800.jpg`) |
| Hero intro and drop at **1366x768** | **PASS** (nit) | Plank 1 is at 763–777 on a 768px screen, so the sleeves land on the plank's top edge 5px above the fold. The landing is visible, but the plank's 14px depth is cut. Its position is identical at first paint and after 2.2s. The H1 moves by transform only, and the 0.0027 entry is the font swap. (`followup-first-1366x768.jpg`) |
| Reduced motion | **PASS**, unchanged | `<html>` is just `lp-js`. Across a full scroll, three `#loop` tab clicks and a library tab click, there are 0 animations; the only entry is the footer's discrete 0.01ms `visibility` flip. 0 elements below opacity 1 or transformed, 0 translated sleeves. |

New nit (in place of N2): at 1366x768 plank 1 now lands just 5px above the fold. Optional: about 12px more off the `max-height:820px` step would show the whole plank.
