# QC round 2: copy review

**Reviewer:** copy
**Pages read:**
- http://localhost:4317/landing, as a fresh headless Chrome profile renders it (`--dump-dom`, 6 s budget). Saved as `shots/copy/rendered-dom.html`.
- The page source, for the `<noscript>` lines. They don't survive in a JS-rendered DOM.
- http://localhost:4317/?demo=olio in a fresh profile. Saved as `shots/copy/demo-rendered-dom.html`, with a screenshot.

**Checked against:** the brief, `qc/round-1/debate.md` (my IDs, marked C), `qc/round-1/fixes.md`, and `research/brandai-teardown.md` with its captures.

## Verdict: FAIL (no blockers, no majors; 5 minors)

| Severity | Count |
|---|---|
| Blocker | 0 (round 1 had 3) |
| Major | 0 (round 1 had 5) |
| Minor | 5 (one of them is the product owner's, not the builder's) |
| Nit | 10 |

Every round-1 blocker and major is fixed and true on the live page:
- The demo button lands on Olio's home with no sign-in.
- The seven-folder note is accurate.
- The brand.ai phrase is gone.
- The hero shows the nine shelves.
- The demo content is labelled.
- The overclaims are cut.

What's left are minors the rework introduced. Most are about the new hero frame and the line between "nine shelves" and "the demo".

Mechanical checks:
- **No em or en dashes** in the landing DOM, source or noscript lines: PASS.
- **Hero length:** 8 words: PASS.
- **brand.ai:** no line matches brand.ai's copy; the new lines checked are the H1, the closing, "Search the shelves" and the note: PASS.

---

## 1. Re-check of my items from debate.md

| ID | What was agreed | Live now | Verdict |
|---|---|---|---|
| F01 | Demo entry, label "Look around Olio's demo", note under each button, "Sign in" in nav and footer, no "look around" promise for `/` | All three demo buttons go to `/?demo=olio`, and the note sits under each. Nav and footer say "Sign in" and link to `/`. In a fresh profile, `/?demo=olio` lands on Olio Pizza's home (URL becomes `/#/`) with no sign-in or setup. It shows **seven** folders: Brand kit, Media, Ads, Competitors, Moodboards, Customer reviews, Rules. So the note is true (`shots/copy/02-demo-olio-home-seven-folders-1440.png`). | **PASS.** New: N1, N5 |
| F02 | Nine-shelf hero in an app frame, no greeting, name or ChatGPT; names only; aria-label; lede without "nine"; 3×3 with one line each | The frame has no greeting, name or "Connect to Claude/ChatGPT". The aria-label matches. The lede is right. The 3×3 lines exactly match the agreed lines. | **PASS.** New: N2, N3 |
| F03 | H1, title, og:description | "One home for your brand, ready for Claude." appears in all three. | **PASS** |
| F05 | Learnings gets its own art | A light bulb on green. It no longer duplicates Voice. | **PASS** |
| F08 | Demo labels | Curefoods lede, library H2 "…demo Warehouse", alt "A pizza shop at night.", "Olio Pizza · demo", hidden video caption "…the demo Olio Pizza website.", and the "Live" badge replaced by "Design partner". | **PASS** (n6 on noscript) |
| F09 | Overclaims | Loop step 2, "Ads you've run", "Add Sloosh, our plugin, to Claude.", "Product and brand photos", "New rules, every night", loop step 3: all verbatim. | **PASS** |
| F10 | Closing per R19 | "See a Warehouse up close." / "Olio Pizza's shelves are open to look around." / demo button and note. No "get your own" wording anywhere. | **PASS** (n4) |
| F16 | Video captions | "Videos" with the `.th__dur` pill. | **PASS** |
| F20 | Naming, "Bring in the brand", Setup, DESIGN.md line, ₹699, workshops lede | All present. "Warehouse" (product) vs "your Warehouse" or "Olio's Warehouse" is applied consistently. | **PASS** (n3) |
| F22 | "Last night"; "always" dropped; tablist labels; footer logo alt="" | Done. "Every task" stays in the loop H2: F20 asked for it and F22 asked to drop it, and the builder followed F20. I accept it. | **PASS** (n2, n8) |

---

## 2. Every line, with verdict

T = true and can't be misread. S = no jargon, hype or filler, and naming is consistent. B = not brand.ai's.

| # | Where | Line | T | S | B | Verdict |
|---|---|---|---|---|---|---|
| 1 | title | Warehouse by ShopOS: one home for your brand, ready for Claude | ✓ | ✓ | ✓ | PASS |
| 2 | meta description | Warehouse keeps your brand's logos, photos, ads and rules on shelves Claude reads before it makes anything. | ✓ | ✓ | ✓ | PASS |
| 3 | og:title / og:description | Warehouse by ShopOS / One home for your brand, ready for Claude. | ✓ | ✓ | ✓ | PASS |
| 4 | og:image | `landing/img/og.png`: the hero wall, with the crumb "Warehouse / Olio Pizza" | ✗ | ✓ | ✓ | **minor N2** |
| 5 | canonical / og:url | `https://wearhouse-livid.vercel.app/landing` | ✓ | ~ | ✓ | nit n9 |
| 6 | skip link | Skip to content | ✓ | ✓ | ✓ | PASS |
| 7 | nav brand | aria-label "Warehouse by ShopOS, top of the page"; logo alt=""; "Warehouse" | ✓ | ✓ | ✓ | PASS |
| 8 | nav | Shelves / How it works / Setup (aria-label "Sections") | ✓ | ✓ | ✓ | PASS |
| 9 | nav button | Sign in → `/` | ✓ | ✓ | ✓ | PASS |
| 10 | hero eyebrow | Warehouse by ShopOS | ✓ | ✓ | ✓ | PASS |
| 11 | H1 | One home for your brand, ready for Claude. | ✓ | ✓ | ✓ | PASS |
| 12 | hero lede | Your logos, photos, ads and rules, on shelves Claude reads before it makes anything. | ✓ | ✓ | ✓ | PASS |
| 13 | hero button | Look around Olio's demo → `/?demo=olio` | ✓ | ✗ "Olio" is unknown at this point | ✓ | **minor N1** |
| 14 | hero button | See how it works → `#loop` | ✓ | ✓ | ✓ | PASS |
| 15 | hero note | The demo is today's app, which sorts Olio's files into seven folders. | ✓ (verified) | ~ | ✓ | PASS (N1) |
| 16 | hero frame | aria-label "Nine shelves in a Warehouse: Brand kit, Images, Videos, Voice, Ads, Category, Inspiration, Learnings and Playbook." | ✓ | ✓ | ✓ | PASS |
| 17 | hero frame bar (aria-hidden) | Warehouse / **Olio Pizza** / Search the shelves | ✗ Olio's Warehouse has seven folders | ✓ | ✓ | **minor N2** |
| 18 | hero sleeves | Names ×9. Cover meta "01 … shelf" restarts on each plank (Category reads "01") | ✗ | ✓ | ✓ | **minor N3** |
| 19 | hero plank labels | Brand kit … Playbook (names only) | ✓ | ✓ | ✓ | PASS |
| 20 | shelves eyebrow / H2 | Nine shelves / Every brand gets the same nine shelves. | ✓ | ✓ | ✓ | PASS |
| 21 | shelves lede | One home per brand. Each shelf holds one kind of thing, so Claude knows where to look. | ✓ | ✓ | ✓ | PASS |
| 22 | 3×3 | Brand kit: Logos, colours, type · Images: Product and brand photos · Videos: Reels and films · Voice: How the brand sounds · Ads: Ads you've run · Category: What others post · Inspiration: Looks to follow · Learnings: New rules, every night · Playbook: Rules Claude reads first | ✓ | ✓ | ✓ | PASS |
| 23 | thesis | AI forgets your brand every time you ask. Warehouse is the memory it reads first. | ✓ | ✓ | ✓ | PASS |
| 24 | loop | How it works / Every task starts and ends in your Warehouse. | ~ | ✓ | ✓ | PASS (n8) |
| 25 | loop tablist | aria-label "Steps of the loop" | ✓ | ✓ | ✓ | PASS |
| 26 | loop 1 | Start at Warehouse · Claude reads your brand kit, voice and rules before it starts. | ✓ | ✓ | ✓ | PASS |
| 27 | loop 2 | Make with Sloosh · Sloosh, our plugin for Claude, makes the images, videos and ads from what's on the shelves. | ✓ | ✓ | ✓ | PASS |
| 28 | loop 3 | Teach it back · Each night, Warehouse turns what it learned into new rules. Review each one, or let them save on their own. | ✓ | ✓ | ✓ | PASS |
| 29 | loop pane 1 alt | Olio Pizza's brand kit in the Warehouse: logos, menus and colours. | ✓ | ✓ | ✓ | PASS |
| 30 | loop pane 2 alts | Weekend offer ad: two pizzas for ₹699. / Burrata special ad. / Late night delivery ad. / Family box ad. | ✓ | ✓ | ✓ | PASS |
| 31 | learnings card | Last night's learnings · **Last night** · Rule ×3 · Review before saving · Off: new rules save on their own. | ✓ | ~ repeats itself | ✓ | nit n2 |
| 32 | setup | Setup / Connect once. It fills itself. / tablist "Steps of setup" | ✓ | ✓ | ✓ | PASS |
| 33 | setup 1 | Import your sources · Connect your website, Instagram, Meta ads and YouTube. Warehouse sorts what it finds onto the shelves. | ✓ | ✓ | ✓ | PASS |
| 34 | sources card | Sources · Olio Pizza · demo · Website oliopizza.com, Instagram @oliopizza, Meta ads "Olio - The Wood Fired Pizzeria", YouTube @oliopizza · Connected | ✓ | ✓ | ✓ | PASS |
| 35 | setup 2 | A DESIGN.md, written for you · One file with your colours, type and rules, written so AI tools can follow it. Made from your brand kit. | ✓ | ✓ | ✓ | PASS |
| 36 | DESIGN.md card | DESIGN.md · Made from the brand kit · excerpt from `name:` | ✓ | ✓ | ✓ | PASS |
| 37 | setup 3 | Your website, recorded · Screen recordings and screenshots of your site, ready for Claude to look at. | ✓ | ✓ | ✓ | PASS |
| 38 | video | caption (sr-only) "A screen recording scrolling through the demo Olio Pizza website."; button aria-label starts as "Pause the recording" | ~ | ✓ | ✓ | nit n7 |
| 39 | library | On the shelves / A look inside Olio Pizza's demo Warehouse. / tablist "Shelves in the demo": Images, Videos, Ads, Category | ✗ the demo has no Images, Videos or Category | ✓ | ✓ | **minor N4** |
| 40 | library cards | file names + "Images" / "Videos" (+ duration) / "Ads" / "Category"; Crust Club, Forno 21, Nonna's Table, Slice Bros | ✓ (labelled demo) | ✓ | ✓ | PASS |
| 41 | Curefoods | Design partner / Curefoods is our first design partner. | ✓ | ~ eyebrow repeats the H2 | ✓ | nit n1 |
| 42 | Curefoods lede | Olio Pizza, one of their brands, has the first Warehouse. The pictures here are demo assets we made for it. | ✓ | ~ "here" | ✓ | nit n5 |
| 43 | Curefoods button and note | Look around Olio's demo + note | ✓ | ✓ | ✓ | PASS |
| 44 | trio alts | A pizza shop at night. / A chef tossing pizza dough. / A slice of pizza in hand. | ✓ | ✓ | ✓ | PASS |
| 45 | workshops | Getting started / Live in three workshops. / Three short sessions. You leave with your first flyer. | ~ "short" unverified | ~ repeats Workshop 3 | ✓ | nit n3 |
| 46 | workshop 1 | Workshop 1 · Install the plugin · Add Sloosh, our plugin, to Claude. (marks aria-hidden) | ✓ | ✓ | ✓ | PASS |
| 47 | workshop 2 | Workshop 2 · Bring in the brand · Your site and socials land on the shelves, sorted. | ✓ | ✓ | ✓ | PASS |
| 48 | workshop 3 | Workshop 3 · Make the first flyer · You leave with a flyer, and a Warehouse that remembers how it was made. | ✓ | ✓ | ✓ | PASS |
| 49 | closing | See a Warehouse up close. / Olio Pizza's shelves are open to look around. / Look around Olio's demo + note | ✓ | ~ "shelves" | ✓ | PASS (nit n4) |
| 50 | footer | logo alt="" · Warehouse is made by ShopOS. · Sign in → `/` · ShopOS → shopos.ai · © 2026 ShopOS | ✓ | ✓ | ✓ | PASS |
| 51 | noscript | "Last night's new rules appear here." · "Website, Instagram, Meta ads and YouTube, connected." · "Olio Pizza's DESIGN.md." · "Four shelves of the demo: images, videos, ads and the category." | ~ | ~ | ✓ | nit n6 |
| 52 | demo at `/?demo=olio` | "Good morning, Vedant" · Ads: "Every ad and how it did" · no demo label | ✗ | ✓ | ✓ | **minor N5** (product owner) |

### Five-second test

All ten sections now pass, with N1 and N4 as small snags. The hero reads as "a home for my brand that Claude uses", and its buttons as "I can try a demo". The closing reads "I can look at one", which is what the button does.

---

## 3. Findings

### Minor

**N1. The hero button names "Olio" before the page has said who Olio is.**
Lines:
- hero button **"Look around Olio's demo"**;
- hero note **"…which sorts Olio's files into seven folders."**

Why: Olio Pizza is introduced six sections later, in the Curefoods section. In the five-second test, the main button on the first screen contains a word the reader can't place.
Rewrite (hero only; Curefoods and the closing can keep "Olio's"):
- button **"Look around Olio Pizza's demo"**;
- note **"The demo is today's app, which sorts Olio Pizza's files into seven folders."**

**N2. The hero frame labels the nine-shelf wall as Olio Pizza's Warehouse, but Olio's Warehouse has seven folders.**
Lines:
- the hero frame bar **"Warehouse / Olio Pizza"** (`shots/copy/01-hero-olio-crumb-and-shelf-numbers-1440.png`);
- the same crumb in **`og.png`**, which every link preview shows with no note.

Why: with the crumb, the picture is a claim that Olio's Warehouse looks like this. The button under the picture leads to Olio's Warehouse, and it shows seven different folders. On the page the note softens this, but in a shared link preview nothing does. This is the condition I set in the debate: the frame mustn't read as a screenshot of today's app.
Rewrite: crumb **"Your brand"** (it also echoes "One home per brand"), then re-render `og.png`.

**N3. The shelf numbers on the covers restart on every plank.**
Line: cover meta "01 … shelf". On the 5+4 wall, Category, Inspiration, Learnings and Playbook read 01–04. On the 3+3+3 wall, every plank restarts at 01.
Why: the page's main claim is "nine shelves", yet the covers show "Ads 05", then "Category 01". In round 1 the numbers ran 01–09.
Fix: number the sleeves 01–09 across the whole set, in both layouts (`scripts/build-landing.mjs`).

**N4. The library says it shows the inside of the demo, but its tabs use shelf names the demo doesn't have.**
Lines:
- H2 **"A look inside Olio Pizza's demo Warehouse."**;
- tablist **"Shelves in the demo"** with Images, Videos, Ads and Category;
- noscript **"Four shelves of the demo…"**.

Why: someone who clicks through finds Media and Competitors, not Images, Videos or Category. The note explains seven vs nine, but this section explicitly says it is what's inside the demo.
Rewrite:
- H2 **"Olio Pizza's demo files, on the shelves."**;
- tablist **"Shelves"**;
- noscript **"Olio Pizza's demo files: images, videos, ads and the category."**

**N5. The demo that every button now opens shows a real first name and the overclaim we removed from the landing.** Owner: product owner (the app's interface, per R4), not the builder.
Lines in the app at `/?demo=olio`: **"Good morning, Vedant"**, and the Ads folder line **"Every ad and how it did"** (`shots/copy/02-demo-olio-home-seven-folders-1440.png`).
Why: the landing now sends every visitor here. The greeting shows a team member's name to the public. "How it did" is the performance claim we cut from the landing in F09, because the Meta source is the ad library and has no results. There is also still no "demo" label inside the app (R4 recommended one).
Fix (in the app, demo session only): greet with **"Good morning"** or "Welcome to Olio Pizza's demo"; change the Ads line to **"Ads you've run"**; add a small **"Demo"** badge by the crumb.

### Nits

- **n1.** The eyebrow "Design partner" repeats the H2 "Curefoods is our first design partner." → eyebrow **"Live example"** (the brief's own words), or drop the eyebrow.
- **n2.** The learnings card header says "Last night's learnings · Last night", so it repeats itself. → meta **"3 new rules"**.
- **n3.** The workshops lede "Three short sessions. You leave with your first flyer.":
  - "short" is not in the brief. That was my own round-1 suggestion, which I withdraw.
  - It also repeats Workshop 3's "You leave with a flyer".
  - → **"Three sessions, from install to first flyer."**
- **n4.** Closing "Olio Pizza's shelves are open to look around.": the demo calls them folders. → **"Olio Pizza's Warehouse is open to look around."**
- **n5.** "The pictures **here** are demo assets": it's unclear whether that means this section or the whole page. → **"The Olio pictures on this page are demo assets we made for it."**
- **n6.** Noscript lines:
  - "Last night's new rules appear here." isn't true with JS off. → "Last night's new rules, such as "Keep the crust golden, never charred"."
  - "Website, Instagram, Meta ads and YouTube, connected." drops "demo". → "Olio Pizza's demo sources: website, Instagram, Meta ads and YouTube."
- **n7.** The video button's `aria-label` starts as "Pause the recording" while the video is paused. `sync()` only runs on play and pause events, so if autoplay is refused, the label stays wrong. Call `sync()` once at setup.
- **n8.** "Every task starts and ends in your Warehouse." keeps "every task". I accept the debate conflict (F20 over F22).
- **n9.** The canonical, og:url and og:image host is `wearhouse-livid.vercel.app`, and "wearhouse" will show in link previews. Confirm the production domain before launch.
- **n10.** The R3 note appears three times word for word. That's acceptable as deliberate consistency, but with N1 the hero version will differ slightly. Change all three, or only the hero.

---

## 4. Evidence

- `shots/copy/01-hero-olio-crumb-and-shelf-numbers-1440.png`: N2 (crumb), N3 (Category "01"), plus the hero copy, buttons and note
- `shots/copy/02-demo-olio-home-seven-folders-1440.png`: F01 verified (lands on home, seven folders, no sign-in), N5
- `landing/img/og.png`: N2 (crumb in the share image)
- `shots/copy/rendered-dom.html`, `shots/copy/demo-rendered-dom.html`: the DOM snapshots I read from
