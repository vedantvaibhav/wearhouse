# QC round 1 · Debate, rulings and the agreed fix list

Compiled by the design critic, who is the tie-breaker. Sources: `copy.md`, `motion.md`, `engineer.md`, `design-critic.md`, and the challenge notes in `debate/`.
The builder's constraints are taken as fixed:
- never edit `css/tokens.css` or `css/components.css`;
- no Geist Mono;
- no booking link exists, so the page must not invent a "get your own" call to action;
- the app's seven folders are the product owner's and will not change in this task.

Reviewer codes used in the "Re-check" column: **C** copy, **M** motion, **E** engineer, **D** design.

---

## 1. Challenges and outcomes

**Copy (challenged by E, M and D)**
- **B1 (the calls to action end at a sign-in wall).** E agreed it is a blocker and raised his own MAJ1 to match. M called it major. **Outcome: blocker.**
- **B1 option (a), "make `/` open the demo".** E rejected it because it would break the app's sign-in and its Flows menu. **Outcome: use a separate `/?demo=olio` entry instead.**
- **"Request access" as a label.** Copy rejected it because no such route exists. **Outcome: not used.**
- **B2 (hero says nine shelves, picture shows seven folders).** E added that it is also an engineering bug: `landing.js` keeps its own list of nine shelves while the app's data has seven. **Outcome: fixed by proposal (b). Ruling R3 covers the demo side.**
- **B3 (the H1, title and og:description reuse brand.ai's "everything your brand knows").** D had missed this. Nobody disputed it. **Outcome: blocker, rewrite.**

**Motion (challenged by E, C and D)**
- **#4 (move landing motion values into `tokens.css`).** E pointed out this breaks the no-edit constraint. **Outcome: overruled. Use custom properties scoped to `.lp` in `landing.css`.**
- **#2 (the page is empty without JavaScript).** E argued minor, M argued major, and C added that screen readers hear the wall's label over an empty box. **Outcome: split. The hero wall is static HTML (major, inside F02). The other demo cards get a `<noscript>` line (minor).**
- **#9 (preload the Google woff2).** E called this fragile because Google's URL changes. **Outcome: self-host Manrope instead.**
- **Missed by motion, raised by E:** the hero starts at opacity 0, so the measured LCP is hidden footer text. **Outcome: accepted.**
- **E's correction** that Playwright's Chromium does play the mp4: noted. It changes no finding.

**Engineer (challenged by M and C)**
- **M4 (set the video poster on the first tab pick).** M objected that the tab would fade in over a blank frame. **Outcome: set the poster when Day one comes within one viewport.**
- **M3 (the footer as LCP).** M asked that the `visibility` fix be gated on JS and revealed at least one viewport early. **Outcome: accepted.**
- **Missed by E, raised by M:** the video keeps looping after you scroll away. **Outcome: accepted.**
- **M2 (load a CSS subset instead of the app's shared CSS).** E downgraded it to a nit himself after proposal (c). **Outcome: nit.**

**Design (challenged by E, M and C)**
- **B1 (the DESIGN.md card falls out of its box).** E and M both argued major: it is one pane of six and the fix is CSS. **Outcome: I accept major, merged with M1 into F04.**
- **M1's fix (stack panes in one cell with `visibility:hidden`).** E showed it costs about 200 KB of lazy images loading at once, plus empty space under the screenshot pane. **Outcome: E's fix wins** (keep `hidden`, add a minimum height, stack at 900px or below). The true cross-fade stays an optional nit.
- **M2's fix ("re-shoot from the nine-shelf build").** C pointed out that no such build exists. **Outcome: replaced by proposal (b).**
- **m3's suggested shelf lines.** C showed "wins" is hype. **Outcome: copy's lines are used.**
- **m8 (an install command on workshop tile 1).** C said this risks inventing a command. **Outcome: use marks unless the real command is supplied.**
- **Missed by D:** B3 (brand.ai phrase) and the demo content shown as live. Also the risk that an anchor jump leaves skipped sections hidden. **Outcome: all accepted.**

---

## 2. Rulings

| # | Dispute | Ruling | Reason |
|---|---|---|---|
| R1 | Severity of the calls to action ending at sign-in (C and E blocker, M major) | **Blocker** | A visitor waits for an email code that never arrives, and the page's main action breaks a promise printed right next to it. |
| R2 | Severity of the DESIGN.md overflow (D blocker, E and M major) | **Major**, merged into F04 | It is one pane of six, and the fix is shared with the rest of the media box. It still has to be fixed before ship. |
| R3 | **Open dispute (a):** the demo shows seven folders while the page sells nine shelves. E wants the demo links held back until the app shows nine. C wants that, or an honest line. | **Ship the demo link now, with honest framing.** The page keeps "nine shelves", because nine is the product the brief defines. The button says it is a demo: **"Look around Olio's demo"**. Directly under each demo button sits one line in `--text-sm`, `--text-tertiary`: **"The demo is today's app, which sorts Olio's files into seven folders."** Nav and footer use **"Sign in"**, linking to `/`. | Holding the link back leaves the sign-in dead end (R1), which is worse. A plain note makes the contradiction honest. It does not invent a roadmap, so the page must not say "nine shelves are coming". |
| R4 | Demo label inside the app (copy's condition) | Recommended to the product owner, **not required** this round | The app's interface is the product owner's. The landing already discloses the demo through the button label, the note and copy F07. |
| R5 | Severity of the brand.ai phrase in the H1 (C blocker, nobody against) | **Blocker** | It breaks one of the brief's explicit rules in the page's most visible line, and it is cheap to fix. |
| R6 | Severity of "nine vs seven" in the hero (C blocker, D and E major) | **Blocker**, fixed by proposal (b) | It is the first truth claim on the first screen. |
| R7 | Fix for the split media box: visibility stack (D, M) vs `hidden` plus minimum height plus stacking (E) | **E's approach** | It has no lazy-load cost and no layout shift, and is simpler. The cross-fade stays an optional nit. |
| R8 | When to set the video poster: on first pick (E) vs as the section approaches (M) | **As the section approaches** (IntersectionObserver with `rootMargin:100%` on `#day-one`) | It saves the first-load bytes without fading in over a blank frame. |
| R9 | No-JS severity (M major, E minor) | **Major for the hero wall** (static markup in F02). **Minor for the other cards** (`<noscript>` line) | Once proposal (b) lands, an empty hero without JS is unacceptable. The cards are secondary. |
| R10 | How to make the sleeves static with no build step (pre-render vs hand snapshot) | Add a one-off generator script in `scripts/` that writes the nine sleeve SVGs to `landing/img/`. Hand-write the wall markup in `index.html` and run the script by hand when the art changes. | The sleeves are deterministic. It needs no build pipeline and has one source for the art. |
| R11 | Motion tokens in `tokens.css` (M) | **No.** Use `.lp{--lp-reveal:720ms; --lp-stagger:60ms; …}` in `landing.css`, built from `--motion-*` where a token exists | Constraint. It also keeps the app's cached shared file untouched. |
| R12 | Reveal thresholds | **Motion's numbers:** 35% for media and boards; `threshold:0` with `rootMargin:'0px 0px -15% 0px'` for text; stagger counted within each batch and capped at 3 steps; anything already scrolled past is revealed instantly; reveal once | These fix "plays off screen" without late or never-firing triggers. |
| R13 | Hero wall on phones (M: rows drop below the fold) | **Show all three planks.** Plank 1 drops on load. Planks 2 and 3 each get their own 35% trigger | Hiding six shelves to save an animation would weaken the claim the hero is making. |
| R14 | Proposal (b), the two sections repeating each other | **The hero wall shows shelf names only** (no sub-lines). The 3×3 list carries one line per shelf, using copy's lines. The list gets a plain 24px reveal per row, **not a second drop** | One idea per section, and the signature motion happens once. It also removes the sub-label truncation at 768 (design m3). |
| R15 | Proposal (c), shared CSS vs a subset | **Keep the shared CSS.** Self-host Manrope. Add cache headers in `vercel.json`. Revisit a subset only if field FCP on mobile goes past 1.8s | Mobile scores 100 with brotli, the bytes are reused when the visitor goes on to the app, and a subset would drift. |
| R16 | Mono labels (Roboto Mono is never loaded) | **Manrope with `tabular-nums`** for the "Workshop N" labels and the list numerals. Only the DESIGN.md sample keeps the `--font-mono` fallback stack, and Roboto Mono is not loaded | The brief says Manrope only. A code sample may look like code, and it needs no extra request. |
| R17 | Display type weight (D major, uncontested) | **Major:** 500 weight, `-0.02em` tracking. Allow up to `-0.025em` on the 72px H1 only if `mapping.md` records it as an exception | This is the main thing that reads as a brand.ai reskin. It costs nothing, since weight 500 is already loaded. |
| R18 | Workshop 1 tile, and copy M4 ("It brings the Warehouse with it") | Use the marks (Claude plus Sloosh or Warehouse) and the safe line **"Add Sloosh, our plugin, to Claude."** until the product owner confirms | Nothing goes on the page that nobody has verified. |
| R19 | Closing section with no booking route | H2 **"See a Warehouse up close."** · lede **"Olio Pizza's shelves are open to look around."** · one demo button plus the R3 note | The page cannot ask "Give your brand a home" without a way to get one. |

---

## 3. Agreed fix list, ranked

### Blockers

| ID | Fix | Re-check |
|---|---|---|
| **F01** | **Demo entry (proposal a).**<br>- In `app.js`, if `?demo=olio` is present: seed `S.user` and `S.ready` the same way the Flows menu's `inn()` does, call `history.replaceState(null,'','/#/')`, and render Olio's home.<br>- No sign-in, setup or email step. Sign-in and Flows stay unchanged. Bump `app.js?v=`.<br>- Point every demo button (hero, Curefoods, closing) at `/?demo=olio`, labelled **"Look around Olio's demo"**, with the R3 note line under each.<br>- Nav and footer: **"Sign in"**, linking to `/`.<br>- Remove "Open it and look around" and "Open the Warehouse and look around". | E (route lands on home in Chromium and WebKit, sessionStorage per tab), C (labels and note) |
| **F02** | **Hero becomes the static nine-shelf wall (proposal b).**<br>- An app-style window frame: no greeting, no user name, no "Connect to Claude/ChatGPT".<br>- The nine sleeves are pre-generated SVGs (R10), with the markup in `index.html`.<br>- The 5+4 split (3+3+3 at 767px and below) is done in CSS grid, not by the JS rebuild.<br>- Every cover has `aspect-ratio`, its ground colour, and reserved height, so CLS stays 0.<br>- Frame and planks are solid from the first paint.<br>- The sleeves drop with `translate` only (no opacity): starting about 360ms in, 60ms apart, 720ms, `--motion-ease-hop`, once per session, nothing under reduced motion. Phones follow R13.<br>- Names only on the hero wall (R14).<br>- `aria-label`: "Nine shelves in a Warehouse: Brand kit, Images, Videos, Voice, Ads, Category, Inspiration, Learnings and Playbook."<br>- Remove the `ui-home` image and its preload.<br>- Hero lede: "Your logos, photos, ads and rules, on shelves Claude reads before it makes anything."<br>- The shelves section becomes a 3×3 list with the app's shelf icons and copy's line for each shelf. | D, M (`shelfvis` on screen at 250px/s on desktop and mobile), E (CLS, LCP, no-JS), C |
| **F03** | **Remove the brand.ai phrase.**<br>- H1: **"One home for your brand, ready for Claude."** Keep it to two lines at 1440.<br>- Title: "Warehouse by ShopOS: one home for your brand, ready for Claude".<br>- og:description to match. | C, M (intro rhythm) |

### Major

| ID | Fix | Re-check |
|---|---|---|
| **F04** | **Split media box overflow** (design B1 and M1, engineer M5).<br>- `.lp-board{grid-template-columns:minmax(0,1fr)}`.<br>- `.lp-card{width:100%; max-width:440px; justify-self:center}`.<br>- `.lp-code{overflow:hidden; text-overflow:ellipsis}`, with the excerpt starting at `name:` and about 11 lines.<br>- Ads grid: `grid-template-rows:repeat(2,minmax(0,1fr))`, images fill their cell with `object-fit:cover`, and nothing passes the board.<br>- Keep `hidden`. Give `.lp-split__media` a `min-height` per breakpoint equal to its tallest card pane; frame panes fill it.<br>- Stack the split sections at 900px and below.<br>- Check every tab at 1440, 1024, 768, 390 and 320. | D, E |
| **F05** | **Learnings gets its own art.** Not teal, not the microphone: a lightbulb or a night or ledger motif. Ship it as a landing-only SVG next to the others from F02. | D, C |
| **F06** | **Display type in Warehouse's voice** (R17). `.lp-h1`, `.lp-h2` and `.lp-statement` at weight 500 with `-0.02em` tracking. | D |
| **F07** | **Reveals play on screen** (R12).<br>- Observe per element or row; reveal anything already scrolled past instantly; keep "once".<br>- Landing motion values become `.lp` custom properties (R11), with one 60ms stagger for reveals, rows and the library, and 120ms for the intro. | M |
| **F08** | **Label the demo content.**<br>- Curefoods lede: "…has the first Warehouse. The pictures here are demo assets we made for it."<br>- Library H2: "A look inside Olio Pizza's demo Warehouse."<br>- Storefront alt: "A pizza shop at night."<br>- Sources card meta: "Olio Pizza · demo".<br>- Move the video label to a visually hidden caption that includes "demo". | C |
| **F09** | **Lines that overclaim.**<br>- Loop step 2: "Sloosh, our plugin for Claude, makes the images, videos and ads from what's on the shelves."<br>- Ads shelf: "Ads you've run".<br>- Workshop 1: "Add Sloosh, our plugin, to Claude." (R18).<br>- Images shelf: "Product and brand photos".<br>- Learnings shelf: "New rules, every night". Loop step 3: "Each night, Warehouse turns what it learned into new rules. Review each one, or let them save on their own." | C |
| **F10** | **Closing section** per R19. No "get your own" wording anywhere. | C, D |

### Minor

| ID | Fix | Re-check |
|---|---|---|
| **F11** | **LCP.**<br>- Nothing in the hero starts at opacity 0 except the text.<br>- The footer gets `visibility:hidden` under an `lp-js` class (not `lp-motion`, so reduced-motion users with JS are covered too). The existing scroll handler shows it once the page end is within one viewport, with no fade. | E, M |
| **F12** | **Video** (merges engineer M4 and M6, motion #3 and #10, design m13).<br>- Pause when off screen with an IntersectionObserver.<br>- A pause/play `ds-btn-utility` positioned absolutely over the frame.<br>- `controls` under reduced motion.<br>- Poster set per R8. | M, E |
| **F13** | **Manrope everywhere** per R16. | D |
| **F14** | **Nav on the column:** `.lp-nav__bar{width:min(var(--wall-w),100% - 2 * var(--pad))}`. At 420px and below, keep "Warehouse" and drop the ShopOS wordmark. | D |
| **F15** | **Wraps and crops.**<br>- `text-wrap:balance` on `.lp-item__t`.<br>- Re-crop the "Start at Warehouse" screenshot to 5:4 with 3×2 tiles on clean edges.<br>- Art-direct the mobile workshop crops so the flyer keeps its storefront.<br>- Workshop tile 1 uses the marks (R18). | D |
| **F16** | **Video thumbnails:** add the app's `.th__dur` pill to the Videos tab. Caption the files "Videos · 0:21" (copy n14). | D, C |
| **F17** | **Token hygiene:**<br>- `.lp-tile` background `var(--cta-solid)` instead of `#0a0a0a`.<br>- `.lp-code` uses `--text-xs`.<br>- The success colour uses its token with no literal fallback. | D |
| **F18** | **Accessibility and markup:**<br>- The decorative switch becomes `inert`; keep the hint "Off: new rules save on their own."<br>- `tabindex="0"` on tab panels with no focusable content.<br>- `type="button"` on every tab button.<br>- A `<noscript>` line for the JS-built cards and the library (R9). | E |
| **F19** | **Performance (R15):**<br>- Self-host the Manrope latin variable woff2 (weights 400–600), preload it, and add a size-adjusted fallback `@font-face`.<br>- `vercel.json`: `public, max-age=31536000, immutable` for `/css/*`, `/js/*`, `/landing/*.css`, `/landing/*.js` (all `?v=` versioned) and the font files. `max-age=86400, stale-while-revalidate=604800` for images and video. HTML stays `max-age=0, must-revalidate`. | E |
| **F20** | **Copy cleanup:**<br>- "Warehouse" is the product; "your Warehouse" or "Olio's Warehouse" is one brand's home. Loop H2: "Every task starts and ends in your Warehouse."<br>- "Scrape the brand" becomes "Bring in the brand".<br>- "Day one" becomes "Setup" in the nav, the eyebrow and the tablist label.<br>- DESIGN.md line: "One file with your colours, type and rules, written so AI tools can follow it. Made from your brand kit."<br>- Ad alt keeps the currency: "₹699".<br>- Workshops lede: "Three short sessions. You leave with your first flyer." | C |

### Nits

| ID | Fix | Re-check |
|---|---|---|
| **F21** | The active-indicator bar on `.lp-item` is inset about 4px from the rounded corner. The footer © uses `--text-secondary`. The sleeve cover titles stay below contrast as app art, inside `role=img` and named again in the 3×3 list. | D |
| **F22** | "Dec 11" becomes "Last night". Plus copy nits n1–n5, n8, n13–n16: drop "always" and "every task", rename the tablist labels, give the footer logo `alt=""`. | C |
| **F23** | Animations on panes that start selected run only after a user picks a tab. The optional true cross-fade (motion #6) is allowed but not required. Hover colour transitions stay as they are. | M |
| **F24** | Open Graph fields:<br>- `og:image` becomes an absolute URL. Point it at a wall render, since the `ui-home` image goes away in F02.<br>- Add `og:url`, `twitter:card` and `<link rel=canonical>`.<br><br>Media sizes:<br>- Curefoods trio exported at 720px.<br>- Video re-encoded at 960w, CRF about 28, under 1 MB. | E |
| **F25** | The shared CSS is kept for now. Revisit only if field mobile FCP goes past 1.8s (R15). | E |

Round 2 passes when no item above nit is open, and each owner has re-checked their IDs at 1440, 1024, 768 and 390 (and 320 for F04).
