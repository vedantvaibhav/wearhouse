/* Writes the landing page's static shelves (landing/index.html) from the app's own art, so the page shows them
   without JavaScript and without a layout shift. Run by hand when the art or the shelves change:
     node scripts/build-landing.mjs
   It writes landing/img/sleeve-<id>.svg (each sleeve's picture, from js/art.js and js/covers.js) and fills
   the blocks between <!-- build:NAME --> and <!-- /build:NAME --> in landing/index.html. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {}, console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/data.js', 'js/covers.js', 'js/art.js', 'js/icons.js', 'js/marks.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const { WH, WH_ART, WH_COVERS, WH_MARK } = ctx;
const ICON = vm.runInContext('I', ctx);

// Learnings has no photo to make a mosaic from: a light bulb, drawn here on the same 44 by 29 grid.
WH_COVERS.learnings = (() => {
  const W = 44, H = 29, g = Array.from({ length: H }, () => Array(W).fill('.'));
  const cx = 21.5, cy = 9.5, r = 8.6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d <= r) g[y][x] = d < 3.2 && x < cx && y < cy ? 'W' : 'Y';                       // the glass, a highlight up left
    if (y >= 17 && y <= 20 && x >= 17 && x <= 26 && Math.abs(x - cx) <= 4.5 - (y - 17) * 0.4) g[y][x] = 'Y'; // its neck
    if (y >= 21 && y <= 26 && x >= 18 && x <= 25) g[y][x] = y % 2 ? 'D' : 'G';           // the screw base
    if (y === 27 && x >= 20 && x <= 23) g[y][x] = 'D';
  }
  for (const [a, len] of [[-150, 4], [-120, 4], [-90, 4], [-60, 4], [-30, 4], [180, 3], [0, 3]]) {   // its light
    const t = (a * Math.PI) / 180;
    for (let s = 0; s < len; s++) {
      const x = Math.round(cx + Math.cos(t) * (r + 2.6 + s)), y = Math.round(cy + Math.sin(t) * (r + 2.6 + s));
      if (y >= 0 && y < H && x >= 0 && x < W) g[y][x] = 'W';
    }
  }
  const full = (x, y) => y >= 0 && y < H && x >= 0 && x < W && g[y][x] !== '.';
  return g.map((row, y) => row.map((c, x) => (c === '.' || c === 'W' ? c : [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => full(x + dx, y + dy)) ? c : c.toLowerCase())).join(''));
})();

// The nine shelves: name, the app's art and colours, the icon, and one line (agreed with the copy review).
const SHELVES = [
  { id: 'brand-kit', name: 'Brand kit', ground: 'C', ink: 'R', icon: 'brandkit', line: 'Logos, colours, type' },
  { id: 'images', name: 'Images', ground: 'R', ink: 'W', icon: 'images', line: 'Product and brand photos' },
  { id: 'videos', name: 'Videos', ground: 'D', ink: 'W', icon: 'videos', line: 'Reels and films' },
  { id: 'voice', name: 'Voice', ground: 'T', ink: 'W', icon: 'voice', line: 'How the brand sounds' },
  { id: 'ads', name: 'Ads', ground: 'Y', ink: 'P', icon: 'ads', line: "Ads you've run" },
  { id: 'category', art: 'competitors', name: 'Category', ground: 'P', ink: 'Y', icon: 'category', line: 'What others post' },
  { id: 'inspiration', name: 'Inspiration', ground: 'C', ink: 'K', icon: 'inspiration', line: 'Looks to follow' },
  { id: 'learnings', name: 'Learnings', ground: 'L', ink: 'W', icon: 'learnings', line: 'New rules, every night' },
  { id: 'playbook', name: 'Playbook', ground: 'A', ink: 'W', icon: 'playbook', line: 'Rules Claude reads first' },
];

for (const f of SHELVES) fs.writeFileSync(path.join(ROOT, `landing/img/sleeve-${f.id}.svg`), WH_ART.svg({ ...f, id: f.art || f.id }).replace(/\n\s*/g, '') + '\n');

// n: the shelf's number, 01 to 09 across the wall; i: its place on its plank, for the drop's stagger
const sleeve = (f, n, i) => `<span class="sleeve" style="--i:${i}"><span class="cover" style="background:${WH.INK[f.ground]};color:${WH.INK[f.ink]}"><img src="/landing/img/sleeve-${f.id}.svg" alt="" width="44" height="44" decoding="async"><b class="cover__t">${f.name}</b><span class="cover__m"><i>${String(n + 1).padStart(2, '0')}</i><i class="cover__lead"></i><i>shelf</i></span></span></span>`;
const wall = (per) => {
  const rows = [];
  SHELVES.forEach((f, i) => (rows[Math.floor(i / per)] ||= []).push([f, i]));
  return `<div class="shelves lp-shelf-set lp-shelf-set--${per}" style="--per:${per}">\n${rows.map((row) => `      <div class="shelf" style="--n:${row.length}" data-drop>
        <div class="shelf__row">${row.map(([f, i]) => sleeve(f, i, i % per)).join('')}</div>
        <span class="plank"></span>
        <div class="shelf__labels">${row.map(([f]) => `<p class="label"><span class="label__n">${f.name}</span></p>`).join('')}</div>
      </div>`).join('\n')}\n    </div>`;
};
const icon = (k) => (/aria-hidden/.test(ICON[k]) ? ICON[k] : ICON[k].replace('<svg ', '<svg aria-hidden="true" '));
const BLOCKS = {
  walls: `${wall(5)}\n    ${wall(3)}`,
  shelves: `<ul class="lp-nine">\n${SHELVES.map((f) => `      <li class="lp-nine__i" data-stagger><span class="lp-nine__ic" style="--g:${WH.INK[f.ground]}">${icon(f.icon)}</span><span><b>${f.name}</b><span>${f.line}</span></span></li>`).join('\n')}\n    </ul>`,
};
const file = path.join(ROOT, 'landing/index.html');
let html = fs.readFileSync(file, 'utf8');
for (const [k, v] of Object.entries(BLOCKS)) {
  const re = new RegExp(`(<!-- build:${k} -->)[\\s\\S]*?(<!-- /build:${k} -->)`);
  if (!re.test(html)) throw new Error(`no build:${k} block in landing/index.html`);
  html = html.replace(re, `$1\n    ${v}\n    $2`);
}
// marks (Claude's, Instagram's…) written into each <span data-mark="…"> so they show without JavaScript
html = html.replace(/(<span data-mark="([\w-]+)">)[\s\S]*?(<\/span>)/g, (_, a, k, b) => a + WH_MARK[k] + b);
fs.writeFileSync(file, html);
console.log('wrote 9 sleeves and', Object.keys(BLOCKS).join(', '));
