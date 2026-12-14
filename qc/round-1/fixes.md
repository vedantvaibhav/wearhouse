# Round 1: fixes applied (builder)

Every item of the ranked list in `debate.md`, with what was done. Round 2 re-checks each one.

| ID | Done | Notes |
|---|---|---|
| F01 | Yes | `js/app.js`: `/?demo=olio` signs in and finishes setup for the session, then `history.replaceState` to `/#/` (Olio's home). Every demo button reads "Look around Olio's demo" with the note "The demo is today's app, which sorts Olio's files into seven folders." Nav and footer: "Sign in" → `/`. The "look around" promises on `/` are gone. |
| F02 | Yes | The hero picture is the nine-shelf wall in an app-style window (logo, "Warehouse", "Olio Pizza", a search field; no greeting or name). Static HTML written by `scripts/build-landing.mjs`, which also writes `landing/img/sleeve-*.svg` from the app's art. 5+4 at 768 and up, 3+3+3 below (two static sets, one shown by CSS). Names only on the wall. Shelves section is a 3×3 list with the app's icons and the agreed lines. `ui-home` is gone. |
| F03 | Yes | H1 "One home for your brand, ready for Claude.", title and og:description to match. |
| F04 | Yes | Board `minmax(0,1fr)`; cards `width:100%; max-width:440px`; DESIGN.md excerpt from `name:`, 11 lines, clipped; ads grid 2×2 of `minmax(0,1fr)` with `object-fit:cover`; the box keeps one size (5:4, 4:3 at ≤900, auto with `min-height:400px` at ≤520); the second split mirrors its columns; splits stack at ≤900. |
| F05 | Yes | Learnings: a light bulb on green, drawn by the build script on the same grid. |
| F06 | Yes | `.lp-h1/.lp-h2/.lp-statement` at 500 and -0.02em. |
| F07 | Yes | Per-element observers: pictures at 35%, text at `rootMargin -15%`; blocks arriving together 60ms apart, at most 3 steps; blocks scrolled past are shown at once; each hero plank has its own 35% trigger. Motion values are `--lp-*` on `.lp`. |
| F08 | Yes | Curefoods lede, library H2 "…demo Warehouse", storefront alt "A pizza shop at night.", Sources meta "Olio Pizza · demo", video described by a hidden caption that says "demo". The "Live" badge is now the eyebrow "Design partner". |
| F09 | Yes | Loop step 2, "Ads you've run", Workshop 1 "Add Sloosh, our plugin, to Claude.", "Product and brand photos", "New rules, every night", loop step 3. |
| F10 | Yes | "See a Warehouse up close." / "Olio Pizza's shelves are open to look around." / demo button and note. |
| F11 | Yes | The hero picture never fades; only the words do. The footer is `visibility:hidden` under `lp-js` until the page end is within two screens. |
| F12 | Yes | Poster set as Setup comes near (`rootMargin 100%`); plays only when its tab is picked and on screen; pause/play button; `controls` under reduced motion. Re-encoded to 960w, 0.93 MB (`landing/img/site-recording.mp4`). |
| F13 | Yes | Numbers in Manrope with tabular figures; only the DESIGN.md sample uses `--font-mono`. |
| F14 | Yes | Nav bar width matches the column; at ≤420 the ShopOS wordmark drops and "Warehouse" stays. |
| F15 | Yes | `text-wrap:balance` on list titles; brand kit screenshot re-cropped to 5:4 on clean columns (`ui-kit-1000.webp`); mobile flyer crop keeps the storefront; Workshop 1 tile shows the Claude and ShopOS marks. |
| F16 | Yes | The app's `.th__dur` pill on video thumbnails; captions use the shelf name. |
| F17 | Yes | Tile `var(--cta-solid)`, code `--text-xs`, success colour from its token. |
| F18 | Yes | Switch `inert`; panels `tabindex=0` (except the video pane, which has a button); tabs `type=button`; `<noscript>` lines for the script-built cards and library. |
| F19 | Partly | `vercel.json` cache headers: CSS/JS and landing assets 1h + SWR 1 day (not `immutable`, so a missed `?v=` bump can't strand visitors for a year), brand assets 1 day + SWR 7 days. **Manrope not self-hosted**: downloading the font file into the repo was left for the product owner. |
| F20 | Yes | Naming rule applied; "Bring in the brand"; "Setup" (nav, eyebrow, id `#setup`, tablist "Steps of setup"); DESIGN.md line; "₹699"; workshops lede. |
| F21 | Yes | Indicator inset 4px; footer © `--text-secondary`. |
| F22 | Yes | "Last night"; "always" dropped; tablist labels renamed; footer logo `alt=""`. |
| F23 | Yes | Panes animate only after a pick (`.is-picked`). |
| F24 | Yes | Absolute `og:image` (`landing/img/og.png`, a render of the hero wall), `og:url`, `twitter:card`, canonical; Curefoods trio at 720px; video under 1 MB. |
| F25 | n/a | Shared CSS kept. |
