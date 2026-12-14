# Debate, round 1: copy reviewer

## 1. Challenges to the other reports

**Design critic**
- **M2 (hero screenshot): I agree on severity, but the fix is wrong.** You say to "re-shoot from the current nine-shelf build", but no such build exists: the app at `/` shows seven folders. A re-shoot would still contradict "nine shelves". The builder's proposal (b) fixes this properly.
- **M3 (Learnings reuses Voice art): I accept major.** I had it as a nit, but it sits in the page's signature moment, and a picture of a microphone under "Learnings" says the wrong thing.
- **m3 (truncated sub-labels): the suggested copy breaks the rules.** "Each night's wins" is hype ("wins"), and "Read first" drops who reads. Use **"New rules, every night"** and **"Rules Claude reads first"** (wrap it to two lines; don't shorten it).
- **m8 (workshop tile 1 as an install command): this would be a truth risk.** Only show a `.copyrow` command if it is the real Sloosh install command. Otherwise use the marks.
- **m10 (a real name in the screenshot): I agree minor.** The fix (b) removes it.
- **m11 (switch made inert): I agree.** Keep the visible hint "Off: new rules save on their own.", because it is what explains the review switch.
- **m12 (name drops at 390): I agree.** "Warehouse" is the product. Drop the ShopOS wordmark, not the name.
- **What you missed:** the H1, title and og:description reuse brand.ai's "everything your brand knows" (copy B3). Demo assets are shown as live with no label.

**Motion**
- **#2 (no-JS empty wall): I agree major, and it is also a copy and truth problem.** With JS off, the wall's `aria-label` still announces "Nine folders on shelves: Brand kit, …" over an empty box, so screen-reader users hear a picture that isn't there. Pre-rendering fixes both.
- **#10 (no video controls under reduced motion): I agree.** The tab promises "Screen recordings … ready for Claude to look at", but under reduced motion only the poster shows.
- I have nothing else to challenge. The motion findings don't touch copy.

**Engineer**
- **MAJ1 (CTAs end at the sign-in wall): this should be a blocker, not a major.** It breaks the main action, and two lines on the page ("Open it and look around", "Open the Warehouse and look around") make a promise the next screen breaks.
- **MAJ1, second fix ("Request access"): I'm against it.** There is no request-access route in the brief, so the label would promise something nothing delivers.
- **MAJ1 also notes that the app shows seven folders.** That matters for proposal (a) below.
- **N7 (video `aria-label` moved to a caption): agreed.** Keep the text, and add "demo" (see copy M1).
- **N8 (Open Graph fields): agreed.** og:description must also change (copy B3), so do both in one pass.
- **What you missed:** the same brand.ai lift. And the "Live" badge sits above demo pictures.

## 2. Top 8 fixes for the agreed list (ranked)

1. **Blocker:** every `/` CTA goes to the sign-in wall. Fix it with proposal (a): one label everywhere, "Look around Olio's Warehouse".
2. **Blocker:** H1, title and og:description reuse brand.ai's phrase. New H1: **"One home for your brand, ready for Claude."** (8 words). Title: "Warehouse by ShopOS: one home for your brand, ready for Claude".
3. **Blocker:** the hero says nine shelves but shows seven folders. Fix it with proposal (b), and give Learnings its own art.
4. **Major:** label the demo content. Curefoods lede: "…has the first Warehouse. The pictures here are demo assets we made for it." Library H2: "…Olio Pizza's demo Warehouse." Storefront alt: "A pizza shop at night." Sources meta: "Olio Pizza · demo".
5. **Major:** loop step 2. New copy: "Sloosh, our plugin for Claude, makes the images, videos and ads from what's on the shelves." This drops "on brand from the first draft".
6. **Major:** Ads shelf "Every ad and how it did" becomes **"Ads you've run"**. We have no performance data to back "how it did".
7. **Major:** Workshop 1 "It brings the Warehouse with it" needs product-owner confirmation. Until then: "Add Sloosh, our plugin, to Claude."
8. **Major:** the closing can't ask "Give your brand a home." without a route to get one. Use H2 **"See a Warehouse up close."**, lede **"Olio Pizza's shelves are open to look around."**, CTA **"Look around Olio's Warehouse"**.

## 3. The builder's proposals

**(a) Demo entry `/?demo=olio`, one primary CTA, a quiet "Sign in": ACCEPT, with three conditions.**
- **The demo must land on the shelves.** It must open Olio's home directly, with no sign-in, no setup and no email step. Otherwise the new label breaks its promise in the same way.
- **What the demo shows must match the page.** After (b), the landing shows nine shelves, but the demo home still shows seven folders with other names (Media, Competitors, Moodboards…). Either the demo opens on the nine shelves, or the page needs an honest line by the CTA: "The demo shows an earlier layout." I prefer the first. Without one of the two, (a) plus (b) only moves the contradiction one click later.
- **The demo must be labelled inside the app**, for example a "Demo" badge, so the landing's demo disclosure carries through.
- Also agreed: "Sign in" stays as the label for `/`, since it is true for ShopOS-set-up users. Nothing says "get your own" until a booking link exists. The closing copy is in fix 8.

**(b) The nine-shelf wall as the hero, a 3×3 shelves section, and its own Learnings art: ACCEPT, with copy conditions.**
- **The alt text must stop saying "home screen".** The new image is composed, not a screenshot. Use: "Nine shelves in a Warehouse: Brand kit, Images, Videos, Voice, Ads, Category, Inspiration, Learnings and Playbook."
- **The app-style frame must not read as a screenshot of today's app.** Use no greeting, no user name and no "Connect to Claude/ChatGPT" chrome.
- **The two sections must not repeat each other (one idea per section).** The hero shows the wall. The 3×3 explains each shelf, one line each, using these lines:
  - Brand kit: "Logos, colours, type"
  - Images: "Product and brand photos"
  - Videos: "Reels and films"
  - Voice: "How the brand sounds"
  - Ads: "Ads you've run"
  - Category: "What others post"
  - Inspiration: "Looks to follow"
  - Learnings: "New rules, every night"
  - Playbook: "Rules Claude reads first"
- **Drop "nine" from the hero lede once the picture carries it:** "Your logos, photos, ads and rules, on shelves Claude reads before it makes anything."

**H1 candidates.** None of these reuse "everything your brand knows":
- "One home for your brand, ready for Claude." (my pick)
- "One home per brand. Claude reads it first."
- "Your brand's files and rules, in one home."
