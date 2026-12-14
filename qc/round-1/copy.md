# QC round 1: copy review

**Reviewer:** copy
**Page:** http://localhost:4317/landing, the live render. Text comes from a headless Chrome `--dump-dom` with a 5 s virtual-time budget, so the script-filled shelves, cards and tabs are included. The snapshot is saved as `shots/copy/rendered-dom.html`. Screenshots were taken with `--force-prefers-reduced-motion` at 1440 px.
**Checked against:** the product owner's brief, as given to the panel; `research/brandai-teardown.md`; and the brand.ai captures in `research/brandai/`.

## Verdict: FAIL

| Severity | Count |
|---|---|
| Blocker | 3 |
| Major | 5 |
| Minor | 9 |
| Nit | 16 |

Checks: no em dashes or en dashes anywhere in the DOM (PASS). The hero is 7 words (PASS on length). Nothing is above nit in nav labels, skip link or footer legal.

---

## 1. Every line, with verdict

Columns: **T** = true and can't be misread (rule 1). **S** = no jargon, hype or filler, and naming is consistent (rule 2). **B** = not brand.ai's (rule 7). The finding IDs are in section 3.

### Head (meta)
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 1 | `<title>` Warehouse by ShopOS: a home for everything your brand knows | ✓ | ✓ | ✗ | **FAIL** | B3 |
| 2 | meta description: Warehouse keeps your brand kit, pictures, ads and rules on nine shelves. Claude reads them before it makes anything. | ~ | ✓ | ✓ | **FAIL** | B2, m4 |
| 3 | og:title: Warehouse by ShopOS | ✓ | ✓ | ✓ | PASS | |
| 4 | og:description: A home for everything your brand knows. | ✓ | ✓ | ✗ | **FAIL** | B3 |

### Nav
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 5 | Skip to content | ✓ | ✓ | ✓ | PASS | |
| 6 | Logo alt "ShopOS" + "Warehouse" (link aria-label "Warehouse by ShopOS, top of the page") | ✓ | ✓ | ✓ | PASS | |
| 7 | Nav aria-label "Sections"; links Shelves / How it works / Day one | ✓ | ~ | ✓ | PASS (minor) | m3 |
| 8 | Button: Open the Warehouse → `/` | ✗ | ✓ | ✓ | **FAIL** | B1, M5 |

### Hero
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 9 | Eyebrow: Warehouse by ShopOS | ✓ | ✓ | ✓ | PASS | |
| 10 | H1: A home for everything your brand knows. (7 words) | ✓ | ✓ | ✗ | **FAIL** | B3 |
| 11 | Lede: Your logos, pictures, ads and rules sit on nine shelves. Claude reads them before it makes anything. | ✗ (beside a 7-folder screenshot) | ~ | ✓ | **FAIL** | B2, m4, n11 |
| 12 | CTA: Open the Warehouse → `/` | ✗ | ✓ | ✓ | **FAIL** | B1, M5 |
| 13 | CTA: See how it works → `#loop` | ✓ | ✓ | ✓ | PASS | |
| 14 | Img alt: The Warehouse home screen for Olio Pizza: folders stand on white shelves under a search bar. | ✓ (accurate to image) | ✓ | ✓ | PASS (but the image itself contradicts #11) | B2, n10 |

### Nine shelves
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 15 | Eyebrow: Nine shelves | ✓ | ✓ | ✓ | PASS | |
| 16 | H2: Every brand gets the same nine shelves. | ✓ (spec) | ✓ | ✓ | PASS | |
| 17 | Lede: One home per brand. Each shelf holds one kind of thing, so Claude always knows where to look. | ✓ | ~ "always" | ✓ | PASS (nit) | n1 |
| 18 | Wall aria-label: Nine folders on shelves: Brand kit, Images, Videos, Voice, Ads, Category, Inspiration, Learnings and Playbook. | ✓ | ✓ | ✓ | PASS | |
| 19 | Brand kit: Logos, colours, type | ✓ | ✓ | ✓ | PASS | |
| 20 | Images: Every product shot | ✗ overclaims, and the shelf holds non-product shots too | ✓ | ✓ | **FAIL** | m5 |
| 21 | Videos: Reels and films | ✓ | ✓ | ✓ | PASS | |
| 22 | Voice: How the brand sounds | ✓ | ✓ | ✓ | PASS | |
| 23 | Ads: Every ad and how it did | ✗ performance claim we can't back | ✓ | ✓ | **FAIL** | M3 |
| 24 | Category: What others post | ✓ | ✓ | ✓ | PASS | |
| 25 | Inspiration: Looks to follow | ✓ | ✓ | ✓ | PASS | |
| 26 | Learnings: What worked, each night | ~ | ✗ clashes with #37 | ✓ | **FAIL** (minor) | m6 |
| 27 | Playbook: Rules Claude reads first | ✓ | ✓ | ✓ | PASS | |
| 28 | Sleeve meta "01 … shelf" to "09 … shelf" | ✓ | ✓ | ✓ | PASS | n12 (art) |

### Thesis
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 29 | section aria-label "Why it exists" | ✓ | ✓ | ✓ | PASS | |
| 30 | AI forgets your brand every time you ask. Warehouse is the memory it reads first. | ✓ | ~ "AI" vs "Claude" | ✓ | PASS (nit) | n2 |

### How it works (the loop)
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 31 | Eyebrow: How it works | ✓ | ✓ | ✓ | PASS | |
| 32 | H2: Every task starts and ends at the Warehouse. | ~ "every task" | ✗ "the Warehouse" vs "Warehouse" in #34 | ✓ | **FAIL** (minor) | m1, n3 |
| 33 | tablist aria-label "The loop" | ✓ | ~ | ✓ | PASS (nit) | n4 |
| 34 | 1 · Start at Warehouse: Claude reads your brand kit, voice and rules before it writes a word. | ✓ | ✗ naming (see #32); "writes a word" for a loop that makes images | ✓ | **FAIL** (minor) | m1, n5 |
| 35 | 2 · Make with Sloosh: Sloosh makes the images, videos and ads, on brand from the first draft. | ✗ overclaim | ✗ Sloosh never introduced | ~ "on brand" | **FAIL** | M2 |
| 36 | Img alt: Olio Pizza's brand kit in the Warehouse: logos, menus and colours. | ✓ | ✓ | ✓ | PASS | |
| 37 | 3 · Teach it back: Each night, what your team changed becomes a new rule. Review each one first, or let them save. | ~ mechanism not in brief | ✗ "them" is ambiguous | ✓ | **FAIL** (minor) | m6 |
| 38 | Alt: Weekend offer ad: two pizzas for 699. | ✗ drops the ₹ | ✓ | ✓ | **FAIL** (minor) | m8 |
| 39 | Alt: Burrata special ad. / Late night delivery ad. / Family box ad. | ✓ | ✓ | ✓ | PASS | |
| 40 | Card: Last night's learnings · Dec 11 | ✓ | ✓ | ✓ | PASS (nit) | n6 |
| 41 | Rules: Keep the crust golden, never charred / Price sits bottom-right, never over the pizza / Steam in every hero shot of a hot pizza | ✓ (demo) | ✓ | ✓ | PASS (nit) | n7 |
| 42 | Toggle: Review before saving · Off: new rules save on their own. | ✓ | ✓ | ✓ | PASS | |

### Day one
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 43 | Eyebrow: Day one | ~ | ✗ vague | ✓ | **FAIL** (minor) | m3 |
| 44 | H2: Connect once. It fills itself. | ✓ | ✓ | ✓ | PASS | |
| 45 | 1 · Import your sources: Connect your website, Instagram, Meta ads and YouTube. The Warehouse sorts what it finds onto the shelves. | ✓ | ~ naming | ✓ | PASS (minor) | m1 |
| 46 | Card: Sources · Olio Pizza · Website oliopizza.com / Instagram @oliopizza / Meta ads "Olio - The Wood Fired Pizzeria" / YouTube @oliopizza · Connected ×4 | ~ demo shown as live connections | ✓ | ✓ | **FAIL** (with M1) | M1, n8 |
| 47 | 2 · A DESIGN.md, written for you: Your colours, type and rules in one file that any AI can read. Made from your brand kit. | ✓ | ~ "DESIGN.md" is jargon to an owner; "any AI" | ~ | PASS (minor) | m7 |
| 48 | Card: DESIGN.md · Made from the brand kit + YAML (version: alpha, name, description "A wood-fired pizzeria in Bengaluru. Warm, loud, a little cheeky.", 9 colours) | ✓ | ✓ | ✓ | PASS (nit) | n9 |
| 49 | 3 · Your website, recorded: Screen recordings and screenshots of your site, ready for Claude to look at. | ✓ | ✓ | ✓ | PASS | |
| 50 | Video aria-label: A screen recording scrolling through Olio Pizza's website. | ~ demo site | ✓ | ✓ | PASS (with M1) | M1 |
| 51 | tablist aria-label "Day one" | ✓ | ~ | ✓ | PASS (nit) | n4 |

### On the shelves (library)
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 52 | Eyebrow: On the shelves | ✓ | ✓ | ✓ | PASS | |
| 53 | H2: A look inside Olio Pizza's Warehouse. | ~ demo, not labelled | ✓ | ✓ | **FAIL** (with M1) | M1 |
| 54 | Tabs (aria-label "Shelves"): Images / Videos / Ads / Category | ✓ | ✓ | ✓ | PASS | |
| 55 | Images: margherita-overhead.jpg, cheese-pull-still.jpg, oven-flame.jpg, team-at-oven.jpg · "Images" | ✓ | ✓ | ✓ | PASS (nit, alt="") | n13 |
| 56 | Videos: oven-timelapse.mp4 0:21, how-we-make-dough.mp4 0:42, cheese-pull-reel.mp4 0:14, brand-film-2026.mp4 1:32 · "Video · m:ss" | ✓ | ~ "Video" singular vs "Images"/"Ads" | ✓ | PASS (nit) | n14 |
| 57 | Ads: weekend-2-for-699.jpg, burrata-special.jpg, late-night-delivery.jpg, family-box.jpg · "Ads" | ✓ | ✓ | ✓ | PASS | |
| 58 | Category: Crust Club, Forno 21, Nonna's Table, Slice Bros · "Category" | ~ invented competitors, unlabelled | ✓ | ✓ | PASS (with M1) | M1 |

### Curefoods
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 59 | Badge: Live | ~ | ✓ | ✓ | **FAIL** (with M1) | M1 |
| 60 | H2: Curefoods is our first design partner. | ✓ | ✓ | ✓ | PASS | |
| 61 | Lede: Olio Pizza, one of their brands, has the first Warehouse. Open it and look around. | ✗ can't look around (sign-in); demo content | ✓ | ✓ | **FAIL** | B1, M1 |
| 62 | CTA: Open Olio's Warehouse → `/` | ✗ | ✗ second label for same URL | ✓ | **FAIL** | B1, M5 |
| 63 | Alt: An Olio Pizza store at night. | ✗ demo image, no Olio signage | ✓ | ✓ | **FAIL** | M1 |
| 64 | Alt: A chef tossing pizza dough. / A slice of pizza in hand. | ✓ | ✓ | ✓ | PASS | |

### Getting started (workshops)
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 65 | Eyebrow: Getting started | ✓ | ✓ | ✓ | PASS (but nothing to start: M5) | M5 |
| 66 | H2: Live in three workshops. | ✓ | ~ "workshop" undefined | ✓ | **FAIL** (minor) | m9 |
| 67 | Workshop 1 · Install the plugin: Add Sloosh to Claude. It brings the Warehouse with it. | ? not in brief | ✓ | ✓ | **FAIL** | M4 |
| 68 | Workshop 2 · Scrape the brand: Your site and socials land on the shelves, sorted. | ✓ | ✗ "scrape" is jargon | ✓ | **FAIL** (minor) | m2 |
| 69 | Workshop 3 · Make the first flyer: You leave with a flyer, and a Warehouse that remembers how it was made. | ✓ (echoes brief) | ✓ | ✓ | PASS | |
| 70 | Step images: Claude mark (aria-hidden), site screenshot alt="", flyer alt="" | ✓ | ✓ | ✓ | PASS | |

### Closing CTA and footer
| # | Line | T | S | B | Verdict | Finding |
|---|---|---|---|---|---|---|
| 71 | H2: Give your brand a home. | ✗ no way to do this from the page | ✓ | ✓ | **FAIL** | M5 |
| 72 | Lede: Open the Warehouse and look around. | ✗ sign-in wall | ✗ repeats the button | ✓ | **FAIL** | B1, M5 |
| 73 | CTA: Open the Warehouse → `/` | ✗ | ✓ | ✓ | **FAIL** | B1, M5 |
| 74 | Footer: logo alt "ShopOS" · Warehouse is made by ShopOS. | ✓ | ✓ | ✓ | PASS (nit) | n15 |
| 75 | Footer nav (aria-label "Footer"): Open the Warehouse → `/`, ShopOS → shopos.ai | ✗ (first link, see B1) | ✓ | ✓ | **FAIL** (with B1) | B1 |
| 76 | © 2026 ShopOS | ✓ | ✓ | ✓ | PASS | |

---

## 2. Rule-by-rule

| Rule | Verdict | Notes |
|---|---|---|
| 1. Every line true | **FAIL** | B1, B2, M1, M3, M4, M2 (overclaim), m5 |
| 2. No jargon, hype or filler; no em dashes; consistent naming | **FAIL** | No em dashes (PASS). Jargon: "Scrape", "DESIGN.md" undefined, "Sloosh" undefined. Naming: "Warehouse" and "the Warehouse" mixed (m1). "Claude", "Sloosh", "ShopOS" and "DESIGN.md" are each spelled one way throughout (PASS) |
| 3. Hero under ten words and says what it is | **FAIL** | 7 words (PASS), but the line is lifted from brand.ai (B3). "A home" is a metaphor; the lede does the explaining. The rewrite below keeps it under ten |
| 4. One idea per section; five-second test | **FAIL** (2 of 10) | See the table below |
| 5. CTAs clear, consistent, and say where they go | **FAIL** | B1, M5 |
| 6. Alt text and aria labels accurate and useful | **FAIL** (minor) | M1 (#63), m8 (#38). Everything else passes |
| 7. Nothing copied from brand.ai | **FAIL** | B3. Near-misses are nits (n16) |

### Five-second test: what a brand owner takes away

| Section | Takeaway | One idea? | Verdict |
|---|---|---|---|
| Hero | "A place for my brand's stuff that Claude reads." The screenshot underneath shows 4 coloured folders, not nine | Yes | PASS on idea; FAIL on truth (B2) |
| Nine shelves | "Every brand gets the same nine labelled folders." | Yes | PASS |
| Thesis | "AI doesn't remember my brand. This does." | Yes | PASS |
| How it works | "Claude reads it, then something called Sloosh makes things, then it learns rules overnight." The reader stalls on "Sloosh" | Yes (the loop) | **FAIL**: Sloosh is unexplained (M2) |
| Day one | "Connect my accounts and it fills itself, plus a file and some recordings." | Mostly; three tabs under one promise | PASS (minor: m3, m7) |
| On the shelves | "Here's what a pizza brand's Warehouse looks like." | Yes | PASS (M1 disclosure) |
| Curefoods | "A real company uses it, and I can go look." Clicking leads to a sign-in form | Yes | PASS on idea; FAIL on truth (B1, M1) |
| Workshops | "Three sessions to go live." Who runs them, how long, how do I book? | Yes | PASS (minor m9; no CTA, M5) |
| Closing | "Get a home for my brand." The button opens a sign-in page for someone else's Warehouse | Yes | **FAIL** (M5) |
| Footer | "Made by ShopOS." | Yes | PASS |

---

## 3. Findings

### Blockers

**B1. Every "Open" CTA promises a look around but lands on a sign-in wall.**
Lines: nav, hero, closing and footer **"Open the Warehouse"**; Curefoods **"Open Olio's Warehouse"**; and the promises **"Open it and look around."** and **"Open the Warehouse and look around."**
Why: all five links go to `/`. A visitor without a session gets "Sign in to Warehouse" with a work-email field (`shots/copy/02-cta-destination-sign-in-wall.png`). The app's own flow note says sign-in is for "Only people ShopOS has set up" (`js/app.js:1263`). A cold visitor cannot look around, so the page makes a promise the next screen breaks. This is the page's main action.
Fix, in one of two ways (the product owner decides):
- (a) Make `/` open the Olio demo without sign-in (an engineering change, outside copy). The copy then becomes **"Look around Olio's Warehouse"** everywhere.
- (b) Keep the wall and say so. Nav and footer: **"Sign in"**. Hero primary: **"See how it works"** (anchor). Curefoods: **"Olio Pizza, one of their brands, has the first Warehouse."** (cut "Open it and look around."). Closing: see M5.

**B2. The hero says nine shelves; the screenshot right under it shows a different set of folders.**
Line: **"Your logos, pictures, ads and rules sit on nine shelves."** (also the meta description)
Why: the hero image is the live app. It shows Brand kit, Media, Ads and Competitors (seven folders in the app: Brand kit, Media, Ads, Competitors, Moodboards, Customer reviews, Rules). "Media" and "Competitors" aren't among the nine (`shots/copy/01-hero-nine-shelves-vs-seven-folders.png`). The nine shelves are the product spec, but the copy states them in the present tense, so the first screen contradicts itself, and the CTA leads into the seven-folder app. The shelves wall further down is labelled "folders on shelves" with the nine names, which a reader will compare against the hero.
Fix: swap the hero image for one showing the nine shelves (a design and engineering task). If the screenshot has to stay, make the copy match what's shown: **"Your logos, photos, ads and rules, on shelves Claude reads before it makes anything."** and drop "nine" from the hero and meta. Keep the "nine shelves" claim to the Shelves section, which shows all nine.

**B3. The hero line, title and og:description reuse brand.ai's phrase "everything your brand knows".**
Lines: **H1 "A home for everything your brand knows."**; **title "Warehouse by ShopOS: a home for everything your brand knows"**; **og:description "A home for everything your brand knows."**
Why: brand.ai's positioning statement reads "It turns everything your brand knows into judgment…" (`research/brandai/desktop-04a-statement.png`). It is the same four-word phrase about the same idea, in our most visible line. The brief says never ship brand.ai's copy.
Rewrite (all under ten words; pick one and use it in H1, title and og:description):
- **"One home for your brand, ready for Claude."** (8 words; my pick, because it says what it is and who reads it)
- "Your brand's files and rules, in one home." (8)
- "One home per brand. Claude reads it first." (8)
Title: **"Warehouse by ShopOS: one home for your brand, ready for Claude"**.

### Major

**M1. Demo content is presented as Olio's real, live Warehouse.**
Lines: badge **"Live"** + **"Olio Pizza, one of their brands, has the first Warehouse."**; **"A look inside Olio Pizza's Warehouse."**; alt **"An Olio Pizza store at night."**; Sources card **"oliopizza.com / @oliopizza … Connected"** ×4; video label **"…Olio Pizza's website."**; Category cards **Crust Club, Forno 21, Nonna's Table, Slice Bros**.
Why: per the brief, Olio's pictures and files are demo assets made for the app. Curefoods being the first design partner is true, and so is the "Live" badge on that claim. But next to "Live", the photos read as Olio's real store and food, the four "Connected" rows read as Olio's real accounts, and the competitor names read as real businesses. The storefront photo has no Olio signage (`shots/copy/05-library-and-curefoods-live.png`), so the alt text claims something the image doesn't show.
Rewrite:
- Curefoods lede: **"Olio Pizza, one of their brands, has the first Warehouse. The pictures here are demo assets we made for it."**
- Library H2: **"A look inside Olio Pizza's demo Warehouse."**
- Alt #63: **"A pizza shop at night (demo picture)."** (or just "A pizza shop at night.")
- Sources card meta: **"Olio Pizza · demo"** instead of "Olio Pizza".
- Optionally add a one-line caption under the trio: "Demo pictures, made for the app."

**M2. "Make with Sloosh" names a product the reader has never heard of, then overclaims.**
Line: **"Make with Sloosh · Sloosh makes the images, videos and ads, on brand from the first draft."**
Why: (1) Sloosh is first explained 4 sections later ("Add Sloosh to Claude"), so in the five-second test the loop stalls on an unknown name. (2) "On brand from the first draft" is a quality guarantee we can't back, and "on brand" is the category's stock phrase (brand.ai: "on-brand assets", "on-brand work at scale").
Rewrite: **"Make with Sloosh · Sloosh, our plugin for Claude, makes the images, videos and ads from what's on the shelves."**

**M3. "Every ad and how it did" claims ad performance data.**
Line: Ads shelf label **"Every ad and how it did"**.
Why: nothing in the brief says Warehouse pulls ad results. The app's Meta source is the public "Meta ad library" (`js/data.js:69`), which has no performance figures. "Every" also overclaims.
Rewrite: **"Your ads, old and new"**, or **"Ads you've run"**.

**M4. "It brings the Warehouse with it" is a packaging claim the brief doesn't make.**
Line: Workshop 1 **"Add Sloosh to Claude. It brings the Warehouse with it."**
Why: the brief describes Sloosh as one plugin with skills, spaces, coded assets and routines. It doesn't say installing Sloosh gives you a Warehouse. A reader will take this as "install a plugin and you have a Warehouse". This needs product owner confirmation before it ships.
Rewrite if it can't be confirmed: **"Add Sloosh, our plugin, to Claude."** If it is confirmed: **"Add Sloosh to Claude. Your Warehouse comes with it."**

**M5. The CTAs don't say where they go, use two labels for one URL, and the page never offers a way to start.**
Lines: **"Open the Warehouse"** (×4) vs **"Open Olio's Warehouse"**; closing **"Give your brand a home. / Open the Warehouse and look around."**; eyebrow **"Getting started"** with no action.
Why: "Open the Warehouse" reads as *my* Warehouse, but it's Olio's (and, per B1, a sign-in). The same destination has two labels. The closing headline asks the owner to give their brand a home, but the only button opens someone else's. The workshops section explains how to go live but offers no next step. The lede also just repeats the button.
Rewrite:
- One label for `/`, everywhere: **"Look around Olio's Warehouse"** if B1(a), or **"Sign in"** for nav and footer only if B1(b).
- Closing: H2 **"Give your brand a home."** · lede **"It starts with three workshops."** · primary **"Book the first workshop"** (needs a real destination, such as a mailto or form, from the product owner) · secondary **"Look around Olio's Warehouse"**.
- If there is no booking route yet, the closing should not ask for one. Use H2 **"See a Warehouse up close."** with the single demo CTA.

### Minor

**m1. "Warehouse" vs "the Warehouse" is inconsistent, sometimes side by side.**
Lines: H2 **"Every task starts and ends at the Warehouse."** with tab 1 directly below it, **"Start at Warehouse"**. Also "Warehouse keeps…", "Warehouse is the memory…", "Warehouse is made by ShopOS" vs "The Warehouse sorts…", "brings the Warehouse with it", "Open the Warehouse".
Proposed rule: **"Warehouse"** (no article) is the product; **"your Warehouse"** or **"Olio's Warehouse"** is one brand's home. Rewrites: H2 **"Every task starts and ends in your Warehouse."**; tab **"Start at Warehouse"** (keep, it's the brief's loop name); #45 **"Warehouse sorts what it finds onto the shelves."**

**m2. "Scrape the brand" is jargon.**
Rewrite: **"Bring in the brand"** · "Your site and socials land on the shelves, sorted."

**m3. "Day one" (nav and eyebrow) is vague.** A brand owner won't know it means setup.
Rewrite: nav **"Setup"**, eyebrow **"Setup"** (H2 "Connect once. It fills itself." stays).

**m4. "Claude reads them before it makes anything" is absolute.** Claude only reads the shelves with the plugin installed.
Rewrite: **"Claude reads them first, every time it makes something for you."** Or keep it as is and let the M2 rewrite carry the plugin context. Low risk, but it's in the hero and meta.

**m5. "Images: Every product shot" overclaims, and the shelf isn't only product shots** (team-at-oven, oven-flame).
Rewrite: **"Product and brand photos"**.

**m6. Two different definitions of Learnings, plus an ambiguous "them".**
Lines: shelf **"What worked, each night"** vs loop **"Each night, what your team changed becomes a new rule. Review each one first, or let them save."**
Why: "what worked" and "what your team changed" are different mechanisms. The brief only says learnings come in every night with a review switch. "Let them save" can read as letting the team save.
Rewrite: shelf **"New rules, every night"**; loop **"Each night, Warehouse turns what it learned into new rules. Review each one, or let them save on their own."** (Confirm the "what your team changed" mechanism with the product owner before using it.)

**m7. "DESIGN.md" is jargon to a brand owner, and "any AI" is broad.**
Line: **"A DESIGN.md, written for you · Your colours, type and rules in one file that any AI can read."**
Rewrite: **"A DESIGN.md, written for you · One file with your colours, type and rules, written so AI tools can follow it. Made from your brand kit."**

**m8. The ad alt drops the currency.**
Line: **"Weekend offer ad: two pizzas for 699."** The image says "2 for ₹699 · This weekend only".
Rewrite: **"Weekend offer ad: two pizzas for ₹699."**

**m9. "Live in three workshops." doesn't say what a workshop is.**
Rewrite: **"Live in three workshops with our team."** (if true), or add a lede: **"Three short sessions. You leave with your first flyer."**

### Nits

- **n1.** "so Claude **always** knows where to look": drop "always". → "so Claude knows where to look."
- **n2.** The thesis says "AI" and every other line says "Claude". It's fine as a general claim, but "Claude forgets your brand every time you ask" would be more consistent. (Or keep "AI" on purpose; it's the problem statement.)
- **n3.** "**Every task** starts and ends…" is absolute. → "Work starts and ends in your Warehouse."
- **n4.** tablist aria-labels "The loop" and "Day one" are internal names. → "How it works, three steps" and "Setup, three steps".
- **n5.** "before it **writes a word**": the loop makes images and videos too. → "before it makes anything" (but avoid repeating the hero exactly), or "before it starts".
- **n6.** "Last night's learnings · **Dec 11**" is a hard-coded date that will look stale. Drop the date or use "Last night".
- **n7.** The learnings card says "Keep the crust golden, never charred" while the ads in the next tab show charred crusts. Not a copy error, but a sharp-eyed owner will notice.
- **n8.** "Olio **-** The Wood Fired Pizzeria": the spaced hyphen reads as a dash. It's the real page name, so it's acceptable; could use "Olio, The Wood Fired Pizzeria".
- **n9.** DESIGN.md preview opens with "version: alpha", which may read as product maturity. Start the excerpt at `name:`.
- **n10.** The hero screenshot shows "Good morning, Vedant" and "Connect to Claude/ChatGPT". The page talks only about Claude, and the greeting uses a real first name. Consider a neutral greeting in the marketing screenshot.
- **n11.** Hero says "pictures"; the shelf is "Images". Use one word: "photos" in prose is fine, but match the shelf where you name it.
- **n12.** (Visual, for the visual reviewer.) The Learnings sleeve reuses the Voice microphone art, so the label says Learnings and the picture says voice.
- **n13.** Library cards have alt="" plus a filename caption, so a screen reader hears "margherita-overhead.jpg, Images". That's acceptable as decorative, but the filenames are the only description.
- **n14.** Video cards say "Video · 0:21" (singular) while the other tabs say "Images" and "Ads" (shelf names). → "Videos · 0:21" or just "0:21".
- **n15.** Footer logo alt "ShopOS" sits next to "Warehouse is made by ShopOS.", so a screen reader hears ShopOS twice. Could be alt="".
- **n16.** brand.ai near-misses, not copies: "on brand" (brand.ai "on-brand assets"); "one file that any AI can read" (brand.ai "machine-readable intelligence that every AI system can understand"). Both are fixed by M2 and m7.

---

## 4. Screenshots cited

- `shots/copy/01-hero-nine-shelves-vs-seven-folders.png`: B2, n10
- `shots/copy/02-cta-destination-sign-in-wall.png`: B1 (what `/` shows a new visitor)
- `shots/copy/03-shelves-labels-and-thesis.png`: M3, m5, m6, n12
- `shots/copy/04-loop-and-day-one.png`: M2, m1, m3, m6, m7
- `shots/copy/05-library-and-curefoods-live.png`: M1, B1
- `shots/copy/06-workshops-and-closing-cta.png`: M4, M5, m2, m9
- `shots/copy/rendered-dom.html`: the DOM snapshot this review was read from
- brand.ai reference: `research/brandai/desktop-04a-statement.png` (B3)
