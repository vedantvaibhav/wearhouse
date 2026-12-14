# brand.ai homepage teardown (structure, rhythm, motion)

Captured 2026-12-14 from https://brand.ai/ (Nuxt 3 + Vue, Sanity CMS, GSAP 3 + ScrollTrigger + Flip + TextPlugin, three.js).
Sources: SSR HTML, `_nuxt/*.css`, `_nuxt/*.js`, `_payload.json` (read only, never executed), plus headless Chrome
captures at 1440x900 and 390x844 (driven via DevTools, scrolling step by step so the scroll-linked states render).
All values below are from the CSS/JS unless marked *(observed)*. `1rem = 10px` (`html{font-size:62.5%}`).
Screenshots: `research/brandai/` (reference only; the copy, images and logos belong to brand.ai). Caveats: a plain
`--screenshot` at 1440x12000 left everything below the logos blank (the pinned stage and the IO reveals never fire without scrolling),
so the `*-00-fullpage-stitched.png` files are stitched from scrolled viewports, and pinned or fixed elements repeat across strips.
The cookie toast was left unaccepted and shows in the frames.

**No smooth-scroll library.** There is no Lenis or Locomotive: native scroll, with GSAP ScrollTrigger doing scrub/pin
(`ScrollTrigger.config({ignoreMobileResize:true})`). Programmatic scrolls (anchors, logo click) use
`gsap.to(window,{scrollTo, duration:1 to 1.25, ease:"expo.inOut"})`.

---

## 0. Global system

| Token | ≥1920 (default) | ≤1919 (so 1440) | ≤1279 | ≤1179 | ≤767 (mobile) |
|---|---|---|---|---|---|
| `--pwx` page gutter | 100px | 100px | 80px | 40px | 20px |
| content max-width | 1600px (`max-width:160rem`, centred) | | | | |
| `--margin-xl3` section bottom margin | **250px** | 250px | | 150px | 150px |
| `--margin-main-top` (first section top pad) | 200px | 200px | | | 150px |
| `--margin-lg` / `--margin-md` | 90 / 40px | | | | 70 / 40px |
| `--gutter` / `--gutter-bento` / `--gutter-half` | 40 / 30 / 20px | | | | |
| `--radius` / `--radius-large` | 8px / 80px | | 8 / 40px | 8 / 40px | 8 / 24px |

Colour: page `#f7f5f2` (warm paper), text `#1b1b1b`, secondary text `#8c877d` (warm taupe), hairlines `#d2d2d2`,
light fills `#ebe9e6`, logo grey `#bbbab3`, footer `#141414`. Essentially monochrome; colour comes only from media.

Every section is a full-width `section.module` with `padding:0 var(--pwx)`, an inner `max-width:1600px; margin:auto`,
and `margin-bottom:var(--margin-xl3)`. There is no 12-column grid: layouts are flex, either centred single column
or 50/50 split.

---

## 1. Sections in order

### 0. Fixed nav (global)
- `header.header-main` fixed, `padding:20px var(--pwx)`, centred. A floating **dark pill** (`#1b1b1b`, radius 14px,
  height 60px), about 940px wide *(observed)*: animated logo mark on the left, 6 mono links, then "Log in" and a white
  "Book a demo" button. On mobile it becomes a full-width pill with the logo and a hamburger.
- Over the dark footer it flips to a light pill (ScrollTrigger on `#main` bottom calls `setForceDarkNav`; colour/bg transition 0.35s).
- Mega-menu opens after a **100ms hover-intent** delay. Panels slide in `xPercent 100→0, 0.5s expo.out`.

### 1. Hero: "cover stacked" (`module-coverStacked`), 1220px tall at 1440
- Centred stack: 80px headline, about 9 words across 2 lines of grey sub-copy, one dark CTA. Below that, 90px down, a huge
  media card (full content width 1240px, **80px corner radius**, white) playing a muted autoplay loop: a typewriter of
  brand concepts ("Brand Architecture... Cultural Growth"), integration names, and product UI.
- Message: *your brand, turned into code*: infrastructure your people and your AI agents both obey.
- Spacing: top padding 200px, paragraph `margin-top:1.2em` and max-width 30em, CTA `margin-top:40px`, media `margin-top:90px`.
- Hand-off: the media card runs below the fold, so the hero has no visible bottom edge. Scrolling past it leads straight into the logo marquee.

### 2. Social proof marquee (`module-logos`)
- Mono 14px grey label ("Built with brand leaders from") left-aligned, then 90px down a single-row **infinite marquee**
  of grey logos (30px tall, 120px gaps), masked by 15vw paper-coloured gradient fades on both edges.
- Message: serious enterprise brands already use it.
- Hand-off: the next module has `margin-top:-12.5vh`, so the statement starts arriving while the marquee is still on screen.

### 3. Scroll stage: "hero inline" (`module-hero-inline`), **350vh** tall (3150px at 1440; 375 to 400vh at other breakpoints)
- Section 1 (pinned 100vh): a small black **metaball logo** (WebGL, 30% scale) sits above a centred 44px statement
  paragraph (3 lines, `max-width:1200px`, `text-wrap:balance`). Message: *what it is and who it's for* in a single sentence.
- Ghost images (4 product/brand thumbnails) rise from the bottom of the viewport as the module arrives.
- On scroll: the statement fades away, the logo **grows from 0.3 to 1.0 while spinning in 3D** (rotation 180/-180 to 0), and a cloud of
  about 15 product screenshots and editorial photos, laid out in 3D (`xpos/ypos/zpos`), fades in around it. The whole cloud then
  drifts up and off the screen. A fixed bottom CTA pill floats over the stage and hides when the next section enters.
- Mobile/tablet: the WebGL canvas is hidden and swapped for a **sprite-sheet animation** of the logo (`.hero-sprite-wrapper`, 230px).
- Hand-off: the cloud exits upward and leaves empty paper behind it, where the centred headline is waiting.

### 4. Thesis headline (`module-centeredHeadline`)
- Centred, 44px (`--size-large`), `max-width:17em`, `letter-spacing:-.02em`, `line-height:1.1`, about 5 lines. No CTA, no media.
- Message: AI agents multiply; they all need brand context; the two products (OS + Studio) supply it. This sets up the next two sections.
- Hand-off: a plain 250px gap, then product #1.

### 5. Product 1: timed feature carousel (`module-featuresTimedVertical`, media **left**)
- Text block on top (left-aligned, max-width `calc(800px - pwx)`): a two-tone headline at 44px. The product name is in ink,
  the descriptor in grey (`.headline--has-emphasis`: `<strong>` is `#1b1b1b`, the rest `#8c877d`). Then a small dark "Learn more" CTA.
  Text block `margin-bottom:90px`.
- Below: a 50/50 flex row. **Media (rounded 8px, grey UI video) on the left; on the right a list of 5 features** (22px titles, 30px gaps).
  The active item shows a vertical progress bar and expands its grey 18px description plus an underlined "Learn more".
- Mobile: `flex-direction:column-reverse`, so the media sits on top and the list below at full width; the description drops to 14px.
- Message: the OS layer has 5 capabilities (ingest the brand, map it, monitor signals, connect tools, natural-language search).
- Hand-off: 250px gap, then the same module mirrored.

### 6. Product 2: timed feature carousel (media **right**)
- Identical module, mirrored: list on the left, media on the right. 4 features (assistant, canvas, projects, pre-launch check).
- The two-tone headline repeats the pattern (product name / benefit line). The mirroring is what gives the page its zig-zag rhythm.

### 7. Use-case library (`module-mediaFilterGrid`)
- Centred 44px one-line headline ("one source of truth for every team"), then 90px down **pill filter chips** (6 teams; mono 14px,
  1px `#d2d2d2` border, active chip filled black), then a row of **4 bento cards** per team (quarter width:
  `(100vw - 2·pwx)/4 - 22.5px`, min 280px, 30px gaps). Each card has a grey UI image (8px radius), then a mono 14px title and grey 16px text below it.
- Mobile: the chips and the cards both become horizontal **scroll-snap** rows (`scroll-snap-type:x mandatory`, `scroll-padding: pwx`).
- Message: whatever your team does, here is a concrete job it can do.

### 8. Testimonials (`module-quotesCarousel`)
- One centred quote at a time: **72px** (`--size-xlarge2`, `-.03em`, `line-height:1`, `max-width:15em`, balanced), in curly
  quotes. The author sits 40px below it (50px round avatar, name, grey title, 14px). The quote has 120px of padding above and 135px below.
  Below that is a **pill-dot nav**: 8px dots, and the active one stretches to an 88px pill with a filling progress bar.
- 5 quotes from CMOs/CSOs, rotating every **7s**. Swipe on touch, arrow keys when in view.
- Message: senior brand leaders vouch for it.

### 9. News (`module-news`, grid)
- Left-aligned 44px headline ("Updates and insights"), then a **3-column grid** (40px column gap, 60px row gap) of 3 posts:
  **square** images (8px radius), 22px title (`--size-body2`, line-height 1.25), mono grey meta (category, date).
- Message: the company is alive and shipping.

### 10. Closing CTA (`module-download--book-a-demo`)
- Centred column, 40px flex gap: a **110px black rounded-square app icon** (the logo mark, `border-radius:.6em`), a 54px headline
  (`--size-xlarge`, max 680px, balanced, 2 lines), grey 18px line, dark button.
- Message: get a personalised demo. This is the last ask before the footer.
- Hand-off: `#main` scrolls up and away to **reveal the footer underneath** it.

### 11. Footer (sticky reveal)
- `position:sticky; bottom:0; height:100vh; background:#141414`. A centred **white metaball logo** (same WebGL effect, follows the mouse),
  a 28px **typewriter line** cycling short brand aphorisms ("Your brand is a garden...") with a blinking cursor, and an outlined CTA.
  Below: 6 columns of mono links, copyright, and an "Operational" status pill.
- Message: one last brand moment, then the utility links.

---

## 2. Motion inventory

Easing vocabulary (exact): `cubic-bezier(.77,0,.175,1)` (easeInOutQuart, used for reveals and widths), `cubic-bezier(.3,0,0,1)`
(strong ease-out), `cubic-bezier(0,.01,.38,.95)` (fade-up transitions), `cubic-bezier(.27,.12,.4,1)`, `cubic-bezier(.52,0,0,1)`
(slide-up), `cubic-bezier(.16,1,.3,1)` (expo-out), `cubic-bezier(.73,-.32,.41,1.34)` (anticipate+overshoot nav dot). GSAP:
`expo.out`, `expo.inOut`, `power2.in/out`, `power4.out/inOut`, `power1.out/inOut`, `sine.inOut`, `none`.
Duration tokens: `--duration-default .25s`, `--duration-long .35s`, `--duration-longer .666s`.

| # | Element | Trigger | What moves | Values | Duration / easing / stagger |
|---|---|---|---|---|---|
| M1 | Page loader | load | full-screen paper-coloured curtain `#loader` | held 1000ms, then opacity→0 | 0.33s |
| M2 | Nav pill | after loader | FLIP-expands from a logo-only pill to its full width; links fade in | Flip `nested, absolute`; links autoAlpha 0→1 | 1s `expo.inOut`, delay 0.75s; link fade 0.5s at delay 1.25s |
| M3 | Nav logo | load (+0.5s), route change | 60-frame sprite sheet of the morphing mark | `background-position 0→100%` | 1.5s `steps(59)` |
| M4 | Nav link hover | hover | 4px dot left of the label | `scale 0→1` | 0.666s `cubic-bezier(.73,-.32,.41,1.34)` |
| M5 | `v-animate-in` (hero text, logos label, centred headline, quotes, news, CTA) | IntersectionObserver, `threshold:0`, fires once | element | `y:32px→0` (16px on mobile), autoAlpha 0→1 | **1s `expo.out`**, delay 0.1s |
| M6 | `v-animate-in-soft` (filter-grid heading) | same IO | element | `y:20→0` (15 mobile), autoAlpha | 0.8s `power2.out`, delay 0.05s |
| M7 | `v-animate-in-stagger` (lists) | same IO | `[data-ai-child]` children | `y:32→0`, autoAlpha | 1s `expo.out`, **stagger 0.1s** |
| M8 | Hero-inline text on load | `loader:removed` | headline, text, CTA | `y:80→0` (40 mobile), autoAlpha | **1.33s `expo.out`, stagger 0.2s**; image grid fades in (`opacity .5s`) at 0.66s |
| M9 | Logo marquee | always | logo row, cloned | linear loop | **35s per loop** (vue3-marquee), gap 120px (70 mobile) |
| M10 | Ghost images | scroll-linked | 4 thumbnails fixed to the viewport bottom | `y:320→0`, alpha .8→1, stagger .02 | scrub, `top 55%` → `top -10%` |
| M11 | Ghost images exit | scroll-linked (pinned) | same | autoAlpha→0, drifting diagonally (`x=w/2·(1-cos45°)`, `y=h/2·sin45°`) | scrub, first 25% of 100vh |
| M12 | Statement pin | scroll-linked | section 1 pinned 1×vh | text `scale 1→1.025, y 0→80, autoAlpha→0` | `scrub:true`, ease none |
| M13 | Logo grow + spin | scroll-linked | WebGL metaball + image grid | logo scale **0.3→1** (0.45 on mobile), 3D rotation X 180→0 and Y -180→0, grid `y` shift, images fade in at 2.5% progress | scrub, `top-=30 top+=1` for 2×vh, `power1.out` |
| M14 | Image cloud exit | scroll-linked | canvas + grid + sprite | `y: 0 → -2×vh` | scrub, starts 0.33vh before M13 ends, lasts 2.5×vh, `power1.inOut` |
| M15 | Stage pin | scroll | section 2 pinned | 4×vh | `pinSpacer:false` (the 350vh height is authored in CSS) |
| M16 | Metaball idle | rAF | 9 blobs (marching cubes, resolution 75), 9-tap blur with sigma 5, then threshold 0.9 | follows the mouse (sensitivity 4, ease 2); colours `#000` on `#F7F5F2` | continuous; disabled on touch devices <1120px |
| M17 | Timed features | IO enter starts it, exit pauses it | active item's progress fill | `yPercent -100→0` | **10s linear** per item (CMS `duration:10`), auto-advances, loops |
| M17b | | on item change | progress track height 8px→100px | | 0.75s `cubic-bezier(.77,0,.175,1)` |
| M17c | | on item change | description `max-height 0→auto`; inner text `translateY(50px)→0`, opacity 0→1 | | 0.666s `(.77,0,.175,1)`, text delayed 0.1s |
| M17d | | on item change | media cross-fade (stacked absolutely), video restarts at t=0 | opacity | 0.666s |
| M18 | Filter chips | click | old card row `opacity→.85, y→-4`; new row `y:12→0, opacity .85→1` | | 0.35s `power2.in`, then 0.35s `power2.out` |
| M19 | Quotes | IO starts/pauses; 7s timer | quote out: opacity 0.35s linear; quote in `translateY(10px)→0`, opacity, **delayed 0.35s** | | transform 0.8s `cubic-bezier(.3,0,0,1)` |
| M19b | | timer | nav dot width 8→88px; progress fill `xPercent -100→0` | | 0.666s `(.77,0,.175,1)`; fill 7s linear |
| M20 | News card hover | hover | image `scale 1.05`, opacity .8 | | **1.5s ease** (slow, luxurious) |
| M21 | Buttons | hover / press | fill swaps to outline (bg transparent, border ink) | `:active scale(.985)` | 0.25s |
| M22 | Inline "Learn more" | hover | opacity .65; a "→" fades/slides in from `translate(-50%)` | | 0.25s ease |
| M23 | Footer reveal | scroll-linked | footer translated from `y = footerH - vh` → 0 while sticky underneath | | scrub, starts at `#main` `bottom top` |
| M24 | Footer metaball | scroll-linked | blob params morph, scale 0.66 → 0.8 | | `scrub:1.8` (lagged), `#main` bottom → top+2% |
| M25 | Footer typewriter | IO `threshold:.1`, once | types each line at 0.06s/char, holds 2s, deletes at 0.05s/char, 0.5s gap, loops; cursor blinks | | cursor `.7s steps(2,start) infinite` |
| M26 | Cookie toast | load + 3s | toast `yPercent 50→0`, autoAlpha | | 0.5s `power4.out`; exit 0.55s `power4.inOut` |
| M27 | Page transitions | route change | `.fade-up` (opacity + transform .35s `(0,.01,.38,.95)`); `.slide-up` .666s `(.52,0,0,1)` | | |

**Reduced motion: effectively none on the homepage.** `prefers-reduced-motion` appears only in the blog carousel CSS
(`transition:none`) and inside the bundled AutoAnimate library. The GSAP reveals, pins, WebGL, marquee and carousels all ignore it.
Our remix should do better: swap the reveals for a plain fade (or nothing), drop the pins and scrubs and show the end state statically,
pause the marquee and auto-advance, and keep the carousels manual.

---

## 3. Type, spacing, whitespace

Families: **ABC Monument Grotesk** (Regular 400 and **Medium, served as `font-weight:bold`**, so the "700" hero is really a Medium cut)
and **ABC Monument Grotesk Semi-Mono** for every label, nav item, button, chip and meta line. Two families, two weights.
Body: `line-height:1.4`, `letter-spacing:0`, antialiased.

| Level | Token | 1440 | ≥1920 | mobile | Weight / tracking / line-height |
|---|---|---|---|---|---|
| Hero H1 | `--size-hero` | **80px** | 104 | 40 (cover uses `--size-xlarge`) | 700 (Medium), **-0.04em**, 1.0, `text-wrap:balance` |
| Quote / XL2 | `--size-xlarge2` | 72 | 84 | 32 | 400, -0.03em, 1.0 |
| CTA headline / XL | `--size-xlarge` | 54 | 64 | 40 | 400, -0.02em, 1.0 |
| Section headline / L | `--size-large` | **44** | 54 | 32 | 400, -0.02em, 1.1, `text-wrap:pretty`, max 16.5 to 17em |
| Medium | `--size-medium` | 28 | 34 | 22 | 400, 1.4 (footer typewriter) |
| Feature title / body2 | `--size-body2` | 22 | 24 | 18 | 400, 1.25 |
| Body / lede | `--size-body` | 18 | 20 | 16 | 400, 1.4, grey `#8c877d`, max 28 to 30em |
| Card text | `--size-body-small` | 16 | 16 | 16 | 1.5 |
| Labels, nav, buttons | `--size-nav` / `--size-button` | 14 | 14 | 14 (chips 12) | Semi-Mono, **-0.28px** (labels) / -0.04em (buttons), 1.3 to 1.43 |

Button: Semi-Mono 14px, padding `.7143em 1em` (10px by 14px), ink fill with paper text, 1px border.

Spacing rhythm (1440): **250px between every section**, 200px above the hero, 90px between a section's heading and its content,
40px between headline and CTA, 30 to 40px gutters inside grids. The vertical rhythm is a strict ladder: 20 / 40 / 90 / 250.
Whitespace: most sections hold one idea in a centred column ≤17em wide (about 680 to 750px), floating in 1240px of empty paper. The
two split sections are the only dense blocks. The page breathes in a pattern of *statement, product, statement, product*.

---

## 4. What makes it feel premium (the specific moves)

1. **One giant rounded media card in the hero** (80px radius, full content width) with a live, typed product loop inside it. It reads as a polished object rather than a screenshot.
2. **A signature mark that is alive.** The logo is a WebGL metaball (blur + threshold gives the gooey merge) that follows the cursor, appears 3 times (hero stage, CTA icon, footer), and has a 60-frame sprite version in the nav.
3. **One scroll-theatre moment only.** The 350vh pinned stage (logo grows and spins, 3D image cloud assembles, then lifts away) is the single big spectacle; everything else is quiet. Restraint makes it land.
4. **Uniform, slow reveal grammar.** Every block rises 32px over **1s expo.out**, fired once. The long tail of expo-out feels expensive, and nothing bounces.
5. **Two-tone headlines** (ink product name plus taupe descriptor) carry the hierarchy without needing a second size or weight.
6. **Monospace as the "system voice."** Labels, chips, nav and buttons in Semi-Mono against the grotesk headlines signal "infrastructure" without any illustration.
7. **Tight negative tracking** (-0.04em at 80px, -0.02 to -0.03em elsewhere) plus `text-wrap:balance/pretty`, so there are no widows or ragged two-word lines.
8. **Warm monochrome.** A paper `#f7f5f2` and taupe `#8c877d` palette; all colour is delegated to media, so the photography pops.
9. **Self-running, pausable carousels with visible time.** Progress bars fill linearly (10s / 7s), pause when off-screen, and respond to arrow keys and swipe. Information arrives at its own pace and the progress shows that it is deliberate.
10. **Mirrored split modules** (media left, then media right) give a zig-zag cadence through the product half.
11. **Slow hover physics.** News images scale 1.05 over 1.5s; the nav dot overshoots on `(.73,-.32,.41,1.34)`; buttons press to 0.985.
12. **A curtain-reveal footer.** The page scrolls off a sticky 100vh black footer with a typewriter aphorism, so the ending feels like a closing title card.
13. **Floating dark pill nav** that inverts over the dark footer and assembles itself with a FLIP animation on load.
14. **A 1s blank paper loader**, so fonts and video are ready before the first reveal and the first frame always looks composed.

---

## 5. Section outline (for mapping)

1. **Hero**: centred H1 (80px), 2-line lede, one CTA, then a huge 80px-radius media card with a live product loop
2. **Logo marquee**: mono label plus an infinite 35s grey-logo strip with edge fades
3. **Scroll stage (350vh)**: one-sentence positioning statement; the living mark grows and spins; a 3D cloud of product/brand imagery assembles and lifts away
4. **Thesis headline**: centred 44px paragraph-headline framing the problem and naming the two products
5. **Product 1**: two-tone headline plus CTA; 50/50 split, media left and 5-item timed list right (10s each)
6. **Product 2**: same module mirrored, list left and media right (4 items)
7. **Use-case library**: centred headline, team filter chips, 4-up bento card row per team
8. **Testimonials**: one 72px quote at a time, author line, pill-dot progress nav (7s)
9. **News**: 44px headline plus a 3-up square-image card grid
10. **Closing CTA**: app-icon tile, 54px headline, lede, button
11. **Footer reveal**: sticky 100vh black panel, live mark, typewriter aphorisms, CTA, link columns, status pill
