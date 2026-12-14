# brand.ai → Warehouse landing: section mapping

Structure (order and flow) comes from brand.ai (`research/brandai-teardown.md`). Everything visual comes from Warehouse:
`css/tokens.css`, `css/components.css`, `css/linear.css`, the app's shelf/sleeve/cover styles in `css/app.css`, the sleeve
art (`js/covers.js` + `js/art.js`), logos (`js/marks.js`), icons (`js/icons.js`), and the Olio Pizza demo brand in `assets/olio/`.
Where the two disagree, Warehouse wins.

## Global decisions

| brand.ai | Warehouse landing | Why |
|---|---|---|
| 1600px max, 100px gutters, no column grid | The app's wall column `--wall-w` (1040px) with the app's page padding `clamp(16px,3vw,40px)` | Ours wins: same column as the home screen |
| Warm paper `#f7f5f2`, taupe text | `--bg-primary` white page on the app's light grey `--wall-bg`, `--text-primary/secondary/tertiary` | Ours wins. Light mode is the default |
| ABC Monument Grotesk + Semi-Mono | Manrope only (`--font-display`, `--font-body`); Roboto Mono (`--font-mono`) only for small meta, as on the sleeves. Never Geist Mono | Ours wins |
| Type ladder 80 / 72 / 54 / 44 / 22 / 18 / 14 | `--display-2xl` 72 (hero) / `--display-lg` 48 (sections) / `--display-md` 36 (mobile) / `--text-xl` 20 / `--text-md` 16 / `--text-sm` 14 | Ours wins. Same rhythm, one step smaller |
| Radius 8 / 80px | `--radius-tile` 14, `--radius-card` 16, `--radius-banner` 20 | Ours wins. No 80px corners |
| Section gap 250px, heading→content 90px | `clamp(96px,12vw,160px)` (`--spacing-96..160`), heading→content `--spacing-56/64` | Same breathing, on our spacing scale |
| Dark pill nav | White floating bar with the ShopOS ink logo, "Warehouse", anchors and one primary `ds-btn` | The app's top bar, lifted into a pill |
| Reveal: y 32→0, 1s expo.out, once | y 24→0 + opacity, 720ms `--motion-ease-out`, 70ms stagger (≈ `--motion-stagger` × 1.5), once | Same rhythm, Warehouse easing |
| Colour comes only from media | Colour comes only from the sleeves (WH.INK) and the Olio pictures | Same idea, our art |
| No reduced-motion handling | Every reveal and the hero intro are off under `prefers-reduced-motion`; content is visible without JS | Better than the reference |
| Iridescence | Not in Warehouse. Used only as a faint pearl sheen behind the hero frame and the closing app tile (dopedrop.app ref) | Fills a gap, never replaces a Warehouse rule |

## Sections

| # | brand.ai section | What it does | Warehouse equivalent and content | Components and assets | Motion |
|---|---|---|---|---|---|
| 0 | Fixed dark pill nav | Brand, anchors, one CTA, always reachable | White pill on the page column: ShopOS logo + "Warehouse", anchors (Shelves, How it works, Setup), "Sign in" | `assets/brand/logo-ink.svg`, `ds-btn--primary ds-btn--sm`, `--shadow-md` | Fades its shadow in after 8px of scroll (opacity of a pseudo-element) |
| 1 | Hero: 80px H1, lede, CTA, giant media card | Says what it is, then shows it | H1 "One home for your brand, ready for Claude." (8 words). Two buttons: "Look around Olio's demo" (`/?demo=olio`, the app signed in and set up for the session) and "See how it works", with a note that the demo is today's seven-folder app. Media: the nine shelves themselves, the app's sleeves on white planks in an app-style window (static HTML from `scripts/build-landing.mjs`) | `ds-btn`, `.shelves/.sleeve/.plank/.cover` from `css/app.css`, `landing/img/sleeve-*.svg` | Intro once per session: words rise 40px, 1.1s, 120ms apart; each plank's sleeves drop 24px onto it (hop ease, 60ms apart) as it comes on screen. The window is there from the first paint |
| 2 | Logo marquee "built with brand leaders" | Social proof | **Cut.** One design partner is not a marquee, and auto-scrolling logos would imply customers we do not have. Curefoods gets its own honest section (#8) | — | — |
| 3 | 350vh pinned scroll stage: statement, living mark, image cloud | The one spectacle; positioning statement | The spectacle moved into the hero (the shelf drop). Here: "Every brand gets the same nine shelves." and a 3×3 list, each shelf with the app's icon and one line. No pin, no scrub | app icons (`js/icons.js`), static HTML | Plain reveal |
| 4 | Centred 44px thesis headline | Frames the problem, sets up the products | Two-tone headline: "AI forgets your brand every time." in ink, "Warehouse is the memory it reads first." in tertiary | `--text-primary` / `--text-tertiary` | Standard reveal |
| 5 | Product 1: 50/50, media left, timed feature list | One product, several capabilities | **The loop.** Start at Warehouse → Make with Sloosh → Teach it back. Media left changes with the item | Real screenshots (`ui-kit`), real Olio ads, a learnings card built from `WH.PROPOSALS` with a `ds-toggle` review switch | List is **manual** (click / arrow keys), no auto-advance. Media cross-fades 360ms |
| 6 | Product 2: mirrored | Second product, zig-zag rhythm | **Setup.** Connect once and it fills itself; a DESIGN.md written for you; recordings and screenshots of your website. Media right | Source marks from `js/marks.js`, `ui-design` screenshot (real DESIGN.md), `assets/olio/site-recording.mp4` | Same as #5, mirrored |
| 7 | Use-case library: chips + 4-up cards | Concrete examples per team | **What's on the shelves.** Underline tabs per shelf (Images, Videos, Ads, Category, Brand kit), four real Olio files per tab | `ds-tabs--underline`-style line tabs (the app's), Olio pictures as optimised WebP | Cards cross-fade + 8px rise on tab change, 45ms stagger |
| 8 | Testimonials: 72px quote, 7s auto-advance | Senior people vouch | **Live with Curefoods.** No invented quotes. A statement: "Curefoods is our first design partner. Olio Pizza's Warehouse is live today." plus three real Olio pictures and a link to the live Warehouse | `ds-badge`, Olio photos | Standard reveal. No carousel |
| 9 | News: 3-up square grid | Alive and shipping | **Live in three workshops** (from Warehouse 1.0): Install the plugin, Scrape the brand, Make the first flyer | Square tiles: Claude mark tile, Olio site screenshot, a real Olio ad | Standard reveal with stagger; slow 1.05 image scale on hover (hover devices only) |
| 10 | Closing CTA: app icon, 54px headline, button | Last ask | ShopOS favicon tile (pearl sheen), "See a Warehouse up close.", "Look around Olio's demo" + the demo note (no booking link exists, so no "get your own" ask) | `assets/brand/favicon-light.svg`, `ds-btn--primary --lg` | Standard reveal |
| 11 | Sticky dark footer reveal, typewriter | Closing title card, links | Light footer revealed under the page (sticky curtain), ShopOS logo, three links. **No typewriter** (motion the visitor didn't ask for) | `--bg-secondary`, `logo-ink.svg` | Native: the page scrolls off it. Off under reduced motion |

## Placeholders

- **Learnings sleeve art.** No photo exists; `scripts/build-landing.mjs` draws a light bulb on the same grid (green ground `L`).
- **Learnings card copy** is the Olio demo data (`WH.PROPOSALS`), not a real brand's learnings.
- **Olio Pizza** is the demo brand built for the app; Curefoods is real, but the pictures are demo assets.

## Exceptions and open items

- **Display type** follows the app: weight 500, -0.02em (QC round 1, F06). brand.ai's heavier, tighter setting was dropped.
- **Manrope is still loaded from Google Fonts**, not self-hosted (QC F19 asked to self-host). Fetching the font file into the repo was left for the product owner to approve; Lighthouse is 100 with it as is.
- **The demo shows seven folders.** The app's folders (Brand kit, Media, Ads, Competitors, Moodboards, Customer reviews, Rules) are the product owner's; the page says so under every demo button.
