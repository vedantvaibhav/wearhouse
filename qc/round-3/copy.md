# QC round 3: copy review

**Reviewer:** copy
**What I read:**
- **The landing page:** http://localhost:4317/landing, rendered in a fresh headless Chrome profile (`shots/copy/rendered-dom.html`). I diffed it against the round-2 DOM line by line.
- **The page source:** for the `<noscript>` lines.
- **The share image:** `landing/img/og.png`.
- **The demo, `/?demo=olio`:** in a fresh profile, using a headless dump plus the desktop browser pane.
- **A normal session:** a separate browser-pane tab with fresh sessionStorage, signed in through the app's own Flows menu (Overview).

## Verdict: PASS (0 blockers, 0 majors, 0 minors, 3 nits)

Every item I own from round 2 is fixed and matches the ruling's exact strings. The rework added no new problem above nit.

---

## 1. Re-check of my round-2 items

| ID | Accept when | Live now | Verdict |
|---|---|---|---|
| **R2-F03** | The hero bar reads "Warehouse / Your brand", no "Olio" in the hero window, and `og.png` (1200×630) matches | Bar: "Warehouse / Your brand / Search the shelves". The window has no "Olio". `og.png` is 1200×630 and shows the same bar and wall (`shots/copy/01-hero-your-brand-numbers-01-09-1440.png`) | **PASS** |
| **R2-F04** (C share) | Covers read 01 to 09 in shelf order, in both walls, and `og.png` matches | DOM: Brand kit 01, Images 02, Videos 03, Voice 04, Ads 05, Category 06, Inspiration 07, Learnings 08, Playbook 09, in both the 5+4 set and the 3+3+3 set. `og.png` shows 01 to 09 | **PASS** |
| **R2-F05** | Exactly three of each string, word for word | "Look around Olio Pizza's demo" ×3. "The demo is today's app, which sorts Olio Pizza's files into seven folders." ×3. "Olio's" ×0 | **PASS** (wrap checks are D's) |
| **R2-F06** | H2, tablist and noscript match D3 | H2 "Olio Pizza's demo files, on the shelves." Tablist `aria-label` "Shelves". noscript "Olio Pizza's demo files: images, videos, ads and the category." | **PASS** |
| **R2-F07** (C: text) | Demo greets with no name; a normal session still names the user | `/?demo=olio` in a fresh profile shows h1 **"Good morning"**, with sessionStorage `wh-demo=1` and the URL at `/#/` (`shots/copy/02-demo-greeting-no-name-1440.png`). A fresh tab signed in through Flows, without the demo entry, shows h1 **"Good morning, Vedant"** and `wh-demo` null. The flag is per tab, as intended | **PASS** (the function check is E's) |
| **R2-F13** | Strings match | Learnings card meta "3 new rules". Workshops lede "Three sessions, from install to first flyer." Closing lede "Olio Pizza's Warehouse is open to look around." Curefoods "…The Olio pictures on this page are demo assets we made for it." noscript: "Last night's new rules, such as "Keep the crust golden, never charred"." and "Olio Pizza's demo sources: website, Instagram, Meta ads and YouTube." | **PASS** |

**Handed to the product owner (ruling D4, not the builder's; not counted).** These are visible in the demo:
- the Ads folder blurb "Every ad and how it did";
- the "V" avatar;
- no "Demo" badge.

---

## 2. Fresh pass: what changed since round 2

I diffed the round-2 and round-3 DOMs and read every changed line against the rules:
- **true**
- **no hype, jargon or filler**
- **no em dashes**
- **one idea per section**
- **clear CTAs**
- **accurate alt text and aria labels**
- **nothing from brand.ai**

| Changed line | Verdict |
|---|---|
| Hero, Curefoods and closing buttons, plus the three notes (above) | PASS |
| Hero crumb "Your brand" | PASS. It echoes "One home per brand" and makes no claim about Olio |
| Cover numbers 01 to 09 | PASS |
| Learnings card: "Last night's learnings · 3 new rules", followed by three Rule rows | PASS. The count matches the three rows shown |
| Library H2, tablist "Shelves", and library panels now focusable (`tabindex=0`) | PASS |
| Curefoods lede, workshops lede, closing lede | PASS |
| Video button: label at load is "Play the recording" (state `is-paused`), and it now sits before the caption | PASS. The label matches the state, which resolves round-2 n7 |
| Tab lists moved before their panels in the DOM (R2-F08) | No text change. Labels "Steps of the loop" and "Steps of setup" are unchanged. PASS |
| `<picture>` phone sources: brand-kit `ui-kit-phone.webp` and flyer `ad-new-store-launch-wide.webp` | The flyer keeps `alt=""`, PASS. For the brand kit, see n1 |
| DESIGN.md excerpt split into one `<span>` per line | Same text, PASS |
| Workshop 1 marks inlined, inside an `aria-hidden` tile | PASS |

Unchanged lines were re-read against round 2's table (52 lines), and all still pass:
- `<title>`, meta description, og:title and og:description;
- nav, H1 and hero lede;
- the 3×3 shelf lines;
- thesis, loop, setup, library cards, trio alt text, workshops and footer.

Mechanical checks:
- **Dashes:** no em or en dash in the rendered DOM or the source.
- **Hero:** 8 words.
- **Alt text:** every `<img>` has an `alt` attribute. The decorative ones are empty, and the 8 descriptive ones are accurate (one nit below).
- **aria-labels:** 9 on the page, all accurate.
- **brand.ai:** none of the new or changed lines matches brand.ai's copy.

---

## 3. Findings

No blockers, majors or minors.

### Nits

- **n1. The brand-kit alt says "menus", but the phone crop doesn't show a menu.**
  - Line: "Olio Pizza's brand kit in the Warehouse: logos, menus and colours."
  - Under 520px, the new `ui-kit-phone.webp` shows two logos, a checker pattern and the colour strip; the menu template is cropped out.
  - Rewrite: **"Olio Pizza's brand kit in the Warehouse: logos, colours and patterns."** This is true for both crops.
- **n2. Carried over from round 2 (n9): the canonical, og:url and og:image host is `wearhouse-livid.vercel.app`.**
  - "wearhouse" will show in link previews.
  - Confirm the production domain before launch.
- **n3. Carried over and accepted (round 2, n8): "Every task starts and ends in your Warehouse."**
  - It keeps "every task", per the F20 over F22 ruling.

---

## 4. Evidence

- `shots/copy/01-hero-your-brand-numbers-01-09-1440.png`: R2-F03, R2-F04, R2-F05 (hero)
- `shots/copy/02-demo-greeting-no-name-1440.png`: R2-F07 (demo shows "Good morning", no name)
- `landing/img/og.png`: R2-F03 and R2-F04 in the share image
- `shots/copy/rendered-dom.html`: the DOM this review was read from
- Normal-session check: done in the browser pane, not saved as a file. A Flows sign-in without `?demo` shows h1 "Good morning, Vedant" with `wh-demo` null.
