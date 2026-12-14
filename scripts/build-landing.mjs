/* Writes the landing page's static shelves list (landing/index.html) from the app's own folders, so the page shows
   it without JavaScript and without a layout shift. Run by hand when the folders or their icons change:
     node scripts/build-landing.mjs
   It fills the block between <!-- build:shelves --> and <!-- /build:shelves --> in landing/index.html. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/data.js', 'js/icons.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const { WH } = ctx;
const ICON = vm.runInContext('I', ctx);

// The app's seven shelves (WH.FOLDERS: name, icon, colour), each with one line for this page.
const LINE = {
  'brand-kit': 'Logos, colours, type and characters.',
  images: 'Every image and video, and how the brand sounds.',
  ads: 'Every ad that has run, and how it did.',
  competitors: 'Who else is in the category, and what they post.',
  inspiration: 'Looks and references to follow.',
  reviews: 'Reviews from Google and Zomato, read and tagged.',
  playbook: 'The rules every brief starts from, and notes worth keeping.',
};
const missing = WH.FOLDERS.filter((f) => !LINE[f.id]).map((f) => f.id);
if (missing.length) throw new Error(`no line for shelf ${missing.join(', ')}`);

const shelves = `<ul class="lp-seven">\n${WH.FOLDERS.map((f) => `      <li class="lp-seven__i" data-stagger><span class="lp-seven__ic" style="--g:${WH.INK[f.ground]}">${ICON[f.icon]}</span><span class="lp-seven__t"><b>${f.name}</b><span>${LINE[f.id]}</span></span></li>`).join('\n')}\n    </ul>`;

const file = path.join(ROOT, 'landing/index.html');
const re = /(<!-- build:shelves -->)[\s\S]*?(<!-- \/build:shelves -->)/;
const html = fs.readFileSync(file, 'utf8');
if (!re.test(html)) throw new Error('no build:shelves block in landing/index.html');
fs.writeFileSync(file, html.replace(re, `$1\n    ${shelves}\n    $2`));
console.log(`wrote ${WH.FOLDERS.length} shelves`);
