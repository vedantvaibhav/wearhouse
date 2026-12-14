# Debate · Engineer, round 1

## 1. Challenges

**Design critic**
- **B1, DESIGN.md card: I'd call it major, not blocker.**
  - Their measurements are right. I only flagged it on mobile (my M5), and it also overflows on desktop.
  - Nothing breaks functionally, though. On desktop the card is clipped, not unreadable.
  - Their fix is right and cheap: `.lp-board{grid-template-columns:minmax(0,1fr)}` and `.lp-card{width:100%;max-width:440px}`.
- **M1 fix: "visibility:hidden instead of display:none" carries costs they didn't list.**
  - The panes are toggled with the `hidden` attribute, so this needs a CSS override and a change in `pick()`.
  - Lazy images ignore visibility, so laid-out hidden panes would start loading at once: the ads grid, the library and the video poster, about 200 KB more.
  - Sizing the box to its tallest pane also leaves empty space under the screenshot pane.
  - Cheaper alternative: keep `hidden` and give each split box a `min-height` per breakpoint, sized to its tallest card pane. Or stack below 900px, as they also suggest.
- **m1, mono labels to Manrope: agree.** It also clears up my N5 (Roboto Mono is never loaded).
- **M4, type weight 500 / -0.02em:** fine, and free, since 500 is already in the font file. Not my call.
- **Missed:** nothing in their lane. M2 (the hero shows 7 folders) is the visible half of an engineering problem; see the Copy B2 bullet below.

**Motion**
- **#4, landing tokens in `css/tokens.css`: no.** `css/tokens.css` and `css/components.css` must not be edited. Editing tokens.css would also change the app's shared, cache-busted file (`?v=132`) for a landing-only need. Fix: declare them as custom properties on `.lp` in `landing.css`, e.g. `--lp-reveal:720ms`, `--lp-stagger:70ms`.
- **#1, reveal trigger per element or row: agree it is the top motion fix.**
  - One IntersectionObserver watching about 40 elements costs nothing measurable.
  - Keep `--d` computed per batch so the stagger doesn't build up down the page.
- **#2, no-JS empty: minor, not major.**
  - Google and other crawlers run JS. The audience without JS is tiny.
  - "Pre-render with a build step" goes against the repo's no-build rule.
  - A hand snapshot would drift from `data.js`.
  - Cheaper fix: generate the 9 sleeve SVGs once into `landing/img/` (they are deterministic) and write the wall's markup into the HTML. That also helps proposal (b). Add a `<noscript>` note for the cards.
- **#9, preload the Google woff2: fragile.** The URL is versioned (`v23/...`) and Google changes it. Self-host Manrope instead. That also removes the render-blocking Google CSS, which is the single largest render-blocking item in Lighthouse (888 ms on mobile), plus two connection set-ups.
- **Missed:** "Hero intro PASS" hides a cost. The hero image fades in from `opacity:0`, so it is never an LCP candidate, and the measured LCP is the footer text sitting under `main` (my M3). The intro also delays a fully visible hero to about 1.7 s.
- **Correction:** "Playwright's Chromium can't decode H.264" is not what I saw. My Playwright Chromium run played the mp4 (readyState 4, 1120×800, currentTime 2.48).

**Copy**
- **B1, sign-in wall: agree it is a blocker.** I'm raising my MAJ1 to blocker: a real visitor waits for a code email that never arrives.
- **B1 option (a), "make `/` open the demo": no.** It would break the app's own sign-in prototype and its Flows. Use a separate entry instead; see proposal (a).
- **B2, nine vs seven, is an engineering bug as well as copy.** `landing.js` hard-codes its own `SHELVES` array (nine names that are not in `WH.FOLDERS`), while the app has seven folders in `data.js`. Two sources of truth will keep drifting. The demo CTA would put the mismatch one click from the page.
  - Fix: one list. Either the app adopts the nine shelves in `data.js`, or the landing reads `WH.FOLDERS`.
- **n6, "Dec 11" hard-coded:** it lives in `landing.js`. Render "Last night" instead.
- **n13 / n15:** fine as written. Decorative `alt=""` is correct.
- **Missed:** none in the engineering lane.

## 2. Top 8 fixes, ranked

1. **Blocker.** The CTAs dead-end at sign-in. Ship `/?demo=olio` (proposal a), point every CTA at it, and use one label.
2. **Major.** Nine shelves vs seven folders. Use one source of truth (WH data), and make the hero (or the live wall from proposal b) match the app.
3. **Major.** The split media box overflows: DESIGN.md, ads grid, learnings and sources cards. Use `minmax(0,1fr)` grid columns, a 100% card width capped at 440px, and per-breakpoint `min-height` or stacking at 900px or below.
4. **Major.** Reveals and the shelf drop play off screen. Observe per element or row, and keep the work in `landing.js` and `landing.css` (no `tokens.css` edits).
5. **Minor.** LCP is measured on hidden footer text. Don't start the hero at `opacity:0` (animate transform only), and keep the footer out of first paint (`visibility:hidden` until near the end).
6. **Minor.** The video: add a pause/play control, pause when off screen, show `controls` under reduced motion, and set `poster` only on the first open (saves 48 KB on load).
7. **Minor.** Static sleeves: pre-generate the 9 cover SVGs, write the wall into the HTML and reserve its height. This fixes no-JS and makes proposal (b) safe.
8. **Minor.** Performance hygiene:
   - Self-host the Manrope woff2 and preload it.
   - Add `vercel.json` cache headers (`immutable` for the `?v=` CSS and JS).
   - Add `fetchpriority="high"` on the preload, if any hero image remains.

## 3. Builder's proposals

**(a) `/?demo=olio`: yes.**
- **How:** on boot, `app.js` checks `new URLSearchParams(location.search).get('demo')==='olio'`. It runs the same seeding the Flows jumper already uses (`inn()`: `S.user` and `S.ready` in sessionStorage), calls `history.replaceState(null,'','/#/')`, then renders home.
- **Scope:** only this branch changes. Sign-in and Flows stay as they are.
- **Session:** the seed lives in sessionStorage, so it is per tab, and "Start over from sign in" still works.
- **Hosting:** Vercel serves `index.html` for `/?demo=olio` with no rewrite.
- **Other edits:** bump `app.js?v=`.
- **Before linking:** it must land on nine shelves, or the page contradicts itself one click later (fix 2).

**(b) Hero becomes the live nine-shelf wall: yes, with conditions.**
- **Gains:**
  - Removes the 22 KB (mobile) / 66 KB (desktop) hero image and its preload.
  - Fixes the 7-vs-9 hero and the "Good morning, Vedant" greeting.
  - Lets the shelf drop happen above the fold, where people see it (motion #1).
- **Conditions:**
  1. Today the sleeves are blob SVGs built by JS from about 80 KB of deferred scripts. The hero would be empty until JS runs, and would shift when rows are injected. So ship pre-generated static SVGs with the markup in the HTML, and reserve the wall's height per breakpoint (CLS has to stay 0).
  2. LCP becomes the H1 only if the H1 isn't `opacity:0` at first paint and the footer is out of first paint. Otherwise the footer stays the LCP candidate.
  3. The sleeves should drop with `translate` only, not from `opacity:0`.
- **The shelves section as a 3×3 list:** fine. It is plain text and costs nothing.

**(c) App CSS vs a generated subset: keep the shared CSS. I'm downgrading my M2 to a nit.**
- **The numbers:** with brotli, mobile scores 100 (FCP 1.5 s, TBT 0). The penalty is about 55 KB of brotli on first visit only.
- **The case for keeping it:**
  - Landing → app is the funnel, and the bytes are reused there.
  - A subset with no build step is one more generated file to keep in step. The landing depends on the app's live `.shelves/.sleeve/.cover/.ds-*` rules, so drift would show up as visual bugs.
- **Conditions:**
  - Self-host Manrope, since the Google CSS is the worst render-blocker.
  - Add the cache headers. With Vercel's default `max-age=0`, cross-page reuse costs a revalidation round-trip per file.
  - Revisit a subset only if field FCP on mobile goes past 1.8 s.
