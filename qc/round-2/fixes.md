# Round 2: fixes applied (builder)

| ID | Done | What changed |
|---|---|---|
| R2-F01 | Yes | Each ad sits in its own cell (`.lp-ad`, a size container); the image is `100cqmin` square, centred. No crop at any width. |
| R2-F02 | Yes | `.lp-h1` uses its own keyframes: 24px rise, transform only, opacity 1 throughout. Eyebrow, lede and buttons keep their fade. |
| R2-F03 | Yes | Hero window crumb "Your brand"; `landing/img/og.png` re-rendered from the new hero. |
| R2-F04 | Yes | `scripts/build-landing.mjs` numbers sleeves 01–09 in both walls (`--i` stays the place on the plank, for the drop). |
| R2-F05 | Yes | "Look around Olio Pizza's demo" and "…Olio Pizza's files into seven folders." on all three; `.lp-note` `text-wrap:balance`. |
| R2-F06 | Yes | H2 "Olio Pizza's demo files, on the shelves.", tab list "Shelves", noscript line as ruled. |
| R2-F07 | Yes | `js/app.js`: `/?demo=olio` sets `wh-demo` in sessionStorage; the home greets "Good morning" with no name for that session only. A normal sign-in still greets by name. `js/data.js` untouched. Owner items listed for the hand-back. |
| R2-F08 | Yes | In both splits the tab list comes first in the source; `.lp-split__media{order:-1}` (flip: `order:2` above 900) keeps the picture where it was. Library panels get `tabindex="0"`. |
| R2-F09 | Yes | Phones: brand kit `<picture>` source `ui-kit-phone.webp` (first two tile columns, cut on the gap; tabs past "Logo" cleared). Flyer `<picture>` source `ad-new-store-launch-wide.webp` (whole flyer on its own cream at 16:10). |
| R2-F10 | Yes | `@media (min-width:768px) and (max-height:920px)`: smaller hero top padding and media margin. Plank 1 top at 823px on 1440×900. |
| R2-F11 | Yes | Build script skips `aria-hidden` when the icon has it; writes each `data-mark` SVG into the HTML (JS insertion removed); re-run is byte-identical. |
| R2-F12 | Yes | Pause button before the `figcaption`; `sync()` at setup so the label matches the video's state at load. |
| R2-F13 | Yes | "3 new rules"; "Three sessions, from install to first flyer."; "Olio Pizza's Warehouse is open to look around."; "The Olio pictures on this page are demo assets we made for it."; noscript lines per copy n6. |
| R2-F14 | Yes | `text-wrap:balance` on the 3×3 lines; each DESIGN.md line is its own block with `text-overflow:ellipsis`. |
