# brand.ai → Warehouse landing: section mapping

The landing page follows brand.ai's home page section for section (`research/brandai-teardown.md`): same order, same
layouts, same motion grammar. Everything seen comes from Warehouse: the app's tokens and components, its folder sleeves
(`js/art.js`), Manrope with Roboto Mono for labels, and clips recorded from the real app. Nothing of brand.ai's copy,
images, logos or code is used.

## Global rules

| brand.ai | Warehouse landing |
|---|---|
| 1600px max, 100px gutters | 1240px max, gutters `clamp(20px,5.5vw,100px)` |
| Warm paper, taupe text | The app's white page and text tokens. **No gradients anywhere** |
| Monument Grotesk + Semi-Mono | Manrope (600 headings, 500 text) + Roboto Mono (`--font-mono`) for labels |
| Radius 8 / 80px | The app's ladder only: controls 10, pills 12, cards 18, big panels 26. A frame's inner corner = outer − padding |
| Product loops in the media cards | Clips of the real app (`landing/clips/*.mp4`), recorded with headless Chrome |
| Reveal y 32→0, 1s expo-out, once | The same (`cubic-bezier(.16,1,.3,1)`) |
| Reduced motion ignored | Off: no reveals, no stage scrub, no autoplay; clips show posters with controls |

## Sections

| # | brand.ai | Warehouse |
|---|---|---|
| 0 | Floating dark pill nav | Black bar: ShopOS logo + Warehouse, four anchors, Sign in, white Get started |
| 1 | Centred H1, lede, CTA, giant rounded media card | "A warehouse for your brand", one CTA, the app's home playing in a 26px frame (`hero.mp4`) |
| 2 | Logo marquee | Marquee of sources a Warehouse fills from (Website, Instagram, YouTube, Meta, Google Drive, Notion, Figma) |
| 3 | 350vh pinned stage: statement, living mark, image cloud | 300vh pinned stage: "Every brand gets seven shelves…", then the app's seven sleeves float in and land on a shelf, scrubbed with scroll |
| 4 | Centred thesis | "AI tools forget your brand…" naming Warehouse and Sloosh |
| 5 | Two-tone headline, media left, timed list right | **Warehouse**: Brand kit, Media, Ads, Competitors, Rules; each plays its clip, the bar fills with the clip, then the next |
| 6 | Mirrored | **Setup**: Read your sources, Your website recorded, A DESIGN.md written for you |
| 7 | Centred headline, team chips, 4 cards | Chips: Start at Warehouse / Make with Sloosh / Teach it back; 4 cards each |
| 8 | One big quote, rotating | One statement: Curefoods is the first design partner (no invented quotes) |
| 9 | News, 3-up square cards | Live in three workshops, the three Sloosh pictures |
| 10 | App-icon tile, headline, CTA | Black 26px tile with the ShopOS mark, "Give your brand a Warehouse" |
| 11 | Sticky black footer, typewriter | Same: logo, typewriter lines, outlined CTA, link columns from shopos.ai |

## Recording the clips

The clips are real screen recordings of the app's demo (`/?demo=olio`) at 1280×800 ×1.5, made through Chrome's DevTools
screencast and encoded with ffmpeg (H.264, 1440×900). The Flows control and the Claude/ChatGPT pill are hidden while
recording; a small cursor is drawn so hovers read. To redo them after the app changes, re-record the same moves.
