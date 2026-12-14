# QC round 3 · Engineer

Commit tested: `c88a472 Landing: QC round 2 fixes`. The working tree is clean apart from `qc/`, so the live page on 4317 matches HEAD. Date: 2026-12-14.

**Overall: PASS.** All five items I re-check (R2-F02, F07, F08, F11, F12) meet their accept criteria, and every regression check is clean. Nothing is above nit. There is one new nit (R3-n1, cosmetic) plus two carried-over nits that need no action before merge.

## Setup

| | Server | Role |
|---|---|---|
| 4317 | python `http.server` (given, left running) | the live page; no compression |
| **4400** | `npx serve` on a fresh copy of the deployable files (excluding `.git research qc scripts .claude`, as `.vercelignore` does), **brotli** | **production stand-in** (stopped) |

Tools:
- Lighthouse 13.8.0 with headless Chrome.
- Playwright Chromium and WebKit, in four configs: 1440×900, 390 (mobile, DPR 3, touch), and iPhone 13. The 1440 config runs in both engines.
- axe-core and html-validate.

Scripts are in `/private/tmp/claude-502/s/999086148671/scratchpad/qc-eng/r3/`. Evidence is in `shots/engineer/`: 17 JPEGs plus `lighthouse-summary.txt`.

---

## 1. Re-checks

### R2-F02 · The H1 rises without fading: PASS

**Mobile LCP on 4400 is 1.5, 1.5, 1.5, 1.5 and 1.6 s.** All 5 of 5 runs are ≤ 1.8 s. In round 2 two of five runs hit 2.6 and 2.7 s. Mobile performance scores were 100, 100, 100, 100 and 99. The LCP element is the H1 in every run, with element render delay at 274 ms.

I sampled the H1 every frame from load to 2.6 s (about 140 frames per run) with a requestAnimationFrame probe:

| Config | Min opacity | Max rise | Animation | Final |
|---|---|---|---|---|
| Chromium 390 | **1** | 24.0 px | `lp-rise-h1` | identity |
| WebKit iPhone 13 | **1** | 24.0 px | `lp-rise-h1` | identity |
| Chromium 1440 | **1** | 24.0 px | `lp-rise-h1` | identity |
| All three, reduced motion | 1 | **0 px** | `none` | `none` |

- The eyebrow, lede and buttons still use `lp-in` (the fade), as ruled.
- Whether the rise reads as a settle is Motion's call.

### R2-F07 · The demo greets without a name: PASS

`r3/demo.js` ran in Chromium 1440, WebKit 1440 and WebKit iPhone 13, on both 4317 and 4400 (6 runs). Every run gave the same result:

| Path | Result |
|---|---|
| Hero CTA → `/?demo=olio` | lands on `/#/`, 7 covers, `wh-demo=1`, H1 **"Good morning"** |
| Reload in that tab | "Good morning" (no name) |
| Flows → connect → Esc, inside the demo session | home, "Good morning" |
| Fresh context, plain `/` | sign-in wall, `wh-demo` unset |
| Fresh context, Flows → connect → Esc | home, 7 covers, **"Good morning, Vedant"** |
| Fresh context, normal sign-in (test email, test code on localhost) | `#/setup/brand`, then home: **"Good morning, Vedant"**, `wh-demo` unset |

- There were zero console errors, zero page errors and zero responses ≥ 400 across all runs.
- `app.js?v=153` is bumped.
- `js/data.js` is untouched.
- Shots 05–08 show the demo and signed-in homes.

Behaviour note, not a finding: Sign out doesn't clear `wh-demo`, and `DEMO` is read once at load. So a demo visitor who signs out and back in within the same tab still sees no name. The seeded name only ever belongs to the owner, so this reads correctly, and the flag dies with the tab.

The hand-back items for the product owner (the Ads blurb, the avatar initial "V" and the demo badge) are copy's lane to confirm. The "V" avatar is still visible in shot 06.

### R2-F08 · Tab lists before their panels; library panels focusable: PASS

Method: click each tab, focus it, then press Tab twice. WebKit uses Alt+Tab, as Safari does. I ran this for all 10 tabs in all 4 configs.

| Start | → 1st Tab | → 2nd Tab |
|---|---|---|
| `loop-t1/t2/t3` | `loop-p1/p2/p3` | `setup-t1` (next section) |
| `setup-t1/t2` | `setup-p1/p2` | `lib-t0` (next section) |
| `setup-t3` | the video's pause button (inside `setup-p3`, which correctly has no tabindex) | `lib-t0` |
| `lib-t0…t3` | `lib-p0…p3` | "Look around Olio Pizza's demo" in the Live section |

The order was identical in Chromium 1440, Chromium 390, WebKit 1440 and WebKit iPhone 13.

- All panels match `:focus-visible` and draw the ink ring: `box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px ink`.
- `lib-p0..3` now have `tabindex="0"`. That closes my N2.
- Shift+Tab from `loop-t1` behaves the same as in round 2. In Chromium it goes back to the hero's "See how it works" link. WebKit, which skips links without Alt, goes back to the document.

DOM order and visual placement were checked in both engines at 1440, 1024, 900, 768 and 390:
- The list comes first in the DOM everywhere.
- Media is on the left in How it works and on the right in Setup at 1024 and up.
- Media sits above the list at 900 and below.
- That matches the ruling. Pixel comparison against round 2 is Design's call.

axe: 0 violations in all 3 tab states in all 4 configs, on both servers.

### R2-F11 · Build-script hygiene: PASS

I ran the script in a `git archive HEAD` copy with its own `git init`:

1. First run: `git status` is clean, so the committed output equals what the script writes.
2. Second run: `diff -r landing/` against a copy taken after run 1 shows no difference, so the output is **byte-identical**.
3. A third run from cwd `/` is also clean.

- html-validate on the source `landing/index.html` reports **0 `no-dup-attr`** (round 2 had 9). That closes my N1.
- The Workshop 1 tile has the Claude mark inlined as `<span data-mark="m-claude"><svg …>`, followed by `+` and the Warehouse favicon `<img>`.
- `landing.js` no longer references `data-mark`.
- With JS off, both marks render: 72×72 at 1440 and 48×48 on the iPhone, both visible (shots 16–17).

### R2-F12 · Video figure: PASS

- The figure order is `video > button.lp-video__btn > figcaption.lp-sr` in both engines.
- html-validate reports no `element-permitted-order`.

Label state:

| State | Label |
|---|---|
| At load, before the video is near (paused) | "Play the recording" in all 4 configs |
| `setup-t3` opened, playing | "Pause the recording" |
| Reduced motion, `setup-t3` opened | paused, native `controls` on, button hidden, label "Play the recording" |

The pause, scroll-away, scroll-back and play sequence still works:
- Scrolling away pauses the video.
- Scrolling back resumes it, unless the user paused it.
- A user pause holds through scrolling.

---

## 2. Regression

| Check | Result |
|---|---|
| Lighthouse 4400 mobile ×5 | Perf 100/100/100/100/99; A11y, Best practices, SEO, Agentic 100 |
| Lighthouse 4400 desktop ×3 | Perf 99/100/100; LCP 0.7/0.5/0.5 s; others 100 |
| Lighthouse 4317 (uncompressed, not production) | mobile 89 (LCP 3.0 s), desktop 100 |
| Console / page errors / failed requests / ≥ 400 | none, in 4 configs × 2 servers, the demo, sign-in and no-JS |
| axe | 0 violations in 3 tab states × 4 configs × 2 servers |
| CLS (in-page observer) | 0 to 0.002; TBT 0 |
| Anchors `#shelves #loop #setup` | H2 at 196 px, below the 68 px nav, opacity 1 (1440, both engines) |
| Skip link, roving tabindex (arrows, Home, End wrap), tab `type`, duplicate ids, alt, heading order | unchanged, all pass |
| Footer | hidden at load, visible at the end of the page; visible with JS off |
| Poster | not requested at load |
| html-validate, source `landing/index.html` | 18 × `no-inline-style` only (the `--d`/`--i` custom properties; accepted in round 1) |
| html-validate, rendered DOM after full scroll | the same, plus serializer artifacts (`hidden=""`, lowercase doctype); nothing real |
| html-validate, app `index.html` | 0 problems |

Lighthouse opportunities are unchanged from round 2 and cost no score: render-blocking CSS, about 46 KiB of unused CSS (in `tokens.css`/`components.css`, which must not be edited), and unminified CSS/JS.

---

## 3. Findings

| ID | Sev | What | Where | Evidence | Fix |
|---|---|---|---|---|---|
| R3-n1 | nit | On a focused library panel, the ring's bottom-left corner curve crosses the first card's meta line, cutting into the "V" of "Videos". The cards sit flush to the panel edge, so the rounded ring runs over them. | `#lib-p0..3:focus-visible`, 1440 | shots 10, 11 | Pull the meta in by a few px, or match the ring's radius to the card radius. Design's call. |
| N4 (carried) | nit | Manrope still loads from Google Fonts (`display=swap`). The swap now shows as CLS 0.001–0.002, attributed to the H1 and nav text, because the H1 is visible from frame one. It was 0 in round 2, when the faded H1 hid the swap. That is far under 0.1. | `<head>` | `lighthouse-summary.txt` | Self-host with a `size-adjust`ed fallback, after launch. |
| N5 (carried) | nit | The canonical and og URLs point to `wearhouse-livid.vercel.app/landing`, which still returns 404 until this branch merges. | `<head>` | curl 404 | None. It resolves on merge, so re-check after deploy. |

Closed this round:
- N1: duplicate aria-hidden.
- N2: library panels not focusable.
- N3: button order. The phone `<picture>` source `ui-kit-phone.webp` at ≤520px also covers the single-size part of N3.

## Shots (`shots/engineer/`)

| # | What |
|---|---|
| 01–04 | Hero: Chromium 1440, WebKit 1440, Chromium 390, iPhone 13 |
| 05–06 | Demo home "Good morning": Chromium 1440, iPhone 13 |
| 07–08 | Normal sign-in home "Good morning, Vedant": Chromium 1440, iPhone 13 |
| 09–11 | Focused panel ring: Setup, Library, and the R3-n1 zoom |
| 12–13 | How it works, tab 1: 1440 (media left), iPhone (media above) |
| 14–15 | Setup tab 3: the video with its button |
| 16–17 | No JS: the Workshop 1 tile with both marks |
