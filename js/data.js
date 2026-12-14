/* Warehouse · demo data.
   One brand, seven folders, and the files the first read of the brand's site and socials finds.
   Nothing here is fetched: the prototype plays it back. */
window.WH = {};

WH.USER = { name: 'Vedant', email: 'vedant@oliopizza.com' };
/* Who can open this Warehouse. The owner manages people; the role names say what the others can do. */
WH.TEAM = [
  { id: 'u1', name: 'Vedant', email: 'vedant@oliopizza.com', role: 'owner', you: true },
  { id: 'u2', name: 'Aisha Rao', email: 'aisha@oliopizza.com', role: 'editor' },
  { id: 'u3', name: 'Marco Bellini', email: 'marco@oliopizza.com', role: 'viewer' },
  { id: 'u4', email: 'priya@studiofold.co', role: 'editor', invited: true },
];
WH.ROLES = { owner: 'Owner', editor: 'Can edit', viewer: 'Can view' };

WH.BRAND = {
  id: 'olio-pizza', name: 'Olio Pizza', whId: 'wh_olio_7f3a2c',
  website: 'oliopizza.com', instagram: '@oliopizza', youtube: '@oliopizza', ads: 'Olio - The Wood Fired Pizzeria',
  // the brand's own colours: they appear inside pictures (logos, swatches, sleeves), never in the interface
  palette: [
    { hex: '#c8402a', name: 'Oven red' }, { hex: '#f1e4cf', name: 'Dough' }, { hex: '#2f5d3a', name: 'Basil' },
    { hex: '#e7a94f', name: 'Crust' }, { hex: '#7a2d1c', name: 'Char' },
  ],
  fonts: [{ name: 'Recoleta', use: 'Headlines' }, { name: 'Manrope', use: 'Everything else' }],
  // what pictures of the brand are made with: who is in them, how the food is shot, and where
  characters: [
    { name: 'The chef', use: 'At the oven and in the kitchen', img: 'assets/olio/img-chef-portrait.jpg' },
    { name: 'The crew', use: 'Team and store shots', img: 'assets/olio/img-team-at-oven.jpg' },
    { name: 'The regular', use: 'Customers, hands and tables', img: 'assets/olio/img-customer-repost-01.jpg' },
  ],
  poses: [
    { name: 'Overhead', use: 'One pizza fills the frame', img: 'assets/olio/img-margherita-overhead.jpg' },
    { name: 'Slice pull', use: 'The cheese stretch', img: 'assets/olio/img-pepperoni-slice-pull.jpg' },
    { name: 'In hand', use: 'A slice, held up', img: 'assets/olio/img-slice-in-hand.jpg' },
    { name: 'Close-up', use: 'Crust and toppings', img: 'assets/olio/img-four-cheese-close.jpg' },
  ],
  backgrounds: [
    { name: 'The counter', use: 'In store', img: 'assets/olio/img-counter-wide.jpg' },
    { name: 'The oven', use: 'In store', img: 'assets/olio/img-oven-flame.jpg' },
    { name: 'Storefront at night', use: 'Outdoor', img: 'assets/olio/img-storefront-night.jpg' },
  ],
};

/* Airbnb's brand colours, by the names Airbnb gave them. Sleeves and the set-up background are drawn
   only in these. C (cream) is only ever a sleeve's ground. */
WH.INK = { R: '#FF5A5F', A: '#FC642D', Y: '#FFB400', T: '#00A699', K: '#007A87', P: '#7B0051', L: '#3FB34F', E: '#FFAA91', D: '#484848', G: '#767676', W: '#FFFFFF', C: '#FFF6EA' };
/* The same inks on a dark page, where the deep ones would sink into it: each is lifted and softened. Used by
   the background of sign-in and set-up and by the empty folder's glitter, never by the sleeves themselves. */
WH.INK_DARK = { R: '#FF9A9E', A: '#FFB48A', Y: '#FFE29A', T: '#6FD8CB', K: '#6BB8D6', P: '#C99BE0', L: '#9BDCA0', E: '#FFD2C2', D: '#8B9099', G: '#A4A9B2', W: '#ECEEF1', C: '#F4EADC' };
/* The six folders (the grids in js/covers.js still hold eight objects; the wall behind set-up uses them all).
   `inside` is the line under a sleeve that says what is in it. Every sleeve is built the same way: the folder's object as a mosaic of memory
   cells, from the grid in js/covers.js. `ground` is the sleeve's colour and `ink` its lettering, both
   letters in WH.INK. The grounds here must match CFG in scripts/build-covers.py. */
WH.FOLDERS = [
  { id: 'brand-kit', ground: 'C', ink: 'R', name: 'Brand kit', icon: 'brandkit', blurb: 'Logos, colours and type, and what pictures are made with.', inside: 'Logos, colours, type, characters' },
  { id: 'images', ground: 'R', ink: 'W', name: 'Media', icon: 'images', blurb: 'Every image and video, and how the brand sounds: product shots, reels, voice-overs.', inside: 'Images, videos and voice' },
  { id: 'ads', ground: 'Y', ink: 'P', name: 'Ads', icon: 'ads', blurb: 'Every ad that has run, and how it did.', inside: 'Every ad and how it did' },
  { id: 'competitors', ground: 'P', ink: 'Y', name: 'Competitors', icon: 'category', blurb: 'Who else is in the category and what they post.', inside: 'What others in the category post', use: 'search' },
  { id: 'inspiration', ground: 'C', ink: 'K', name: 'Moodboards', icon: 'inspiration', blurb: 'Looks to follow: moodboards and references you like, from anywhere.', inside: 'Looks and references to follow' },
  { id: 'reviews', ground: 'T', ink: 'W', name: 'Customer reviews', art: 'voice', icon: 'voice', blurb: 'Reviews from Google and Zomato. The AI reads each new one and tags it.', inside: 'Read and tagged by the AI', process: true },
  { id: 'playbook', ground: 'A', ink: 'W', name: 'Rules', icon: 'playbook', blurb: 'What Claude and ChatGPT read first: the rules, and notes worth remembering.', inside: 'Rules and notes' },
];

/* What onboarding reads, in order, and which folders each source fills. */
WH.SOURCES = [
  { id: 'website', name: 'Website', icon: 'globe', field: 'website', fills: { 'brand-kit': 15, images: 14, playbook: 5 } },
  { id: 'instagram', name: 'Instagram', icon: 'm-instagram', field: 'instagram', fills: { images: 15 } },
  { id: 'youtube', name: 'YouTube', icon: 'm-youtube', field: 'youtube', fills: { images: 3 } },
  { id: 'ads', name: 'Meta ad library', icon: 'm-meta', field: 'ads', fills: { ads: 12, competitors: 7 } },
  { id: 'playbook', name: 'Writing your rules', icon: 'playbook', field: null, fills: { playbook: 7 } },
];

(function () {
  const now = Date.now();
  const mins = (m) => new Date(now - m * 60000);
  // a small seeded random, so sizes and times are the same on every load
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

  let n = 0;
  const files = [];
  const PIC = (folder, kind) => (folder === 'ads' ? 'ad' : folder === 'images' ? (kind === 'video' ? 'vid' : 'img') : null);   // Media holds both
  function add(folder, name, kind, o = {}) {
    n += 1;
    const f = { id: 'f' + n, folder, name, kind, source: 'oliopizza.com', size: `${(0.2 + rnd() * 3.6).toFixed(1)} MB`, tags: [], ...o };
    // the pictures were made for this brand (assets/olio); a file's picture is named after the file
    if (PIC(folder, kind) && (kind === 'image' || kind === 'video')) f.img = `assets/olio/${PIC(folder, kind)}-${name.replace(/\.\w+$/, '')}.jpg`;
    files.push(f);
    return f;
  }

  // Brand kit
  // The website, as Claude sees it best: a recording of the whole page and a screenshot of each part. Every read makes them again.
  const SITE = { source: 'oliopizza.com', website: true, tags: ['website'] };
  add('brand-kit', 'website-recording.mp4', 'video', { ...SITE, img: 'assets/olio/site-recording.jpg?v=2', src: 'assets/olio/site-recording.mp4?v=2', duration: '0:13', size: '2.8 MB' });
  add('brand-kit', 'website-home.png', 'image', { ...SITE, img: 'assets/olio/site-home.jpg', size: '1.2 MB', page: 'Home' });
  add('brand-kit', 'website-menu.png', 'image', { ...SITE, img: 'assets/olio/site-menu.jpg', size: '1.4 MB', page: 'Menu' });
  add('brand-kit', 'website-oven.png', 'image', { ...SITE, img: 'assets/olio/site-oven.jpg', size: '1.3 MB', page: 'Our oven' });
  add('brand-kit', 'website-stores.png', 'image', { ...SITE, img: 'assets/olio/site-stores.jpg', size: '1.1 MB', page: 'Stores' });
  add('brand-kit', 'website-phone.png', 'image', { ...SITE, img: 'assets/olio/site-mobile.jpg?v=2', size: '0.9 MB', page: 'On a phone', device: 'phone' });
  add('brand-kit', 'logo-primary.svg', 'logo', { size: '14 KB', variant: 'ink', tags: ['logo'] });
  add('brand-kit', 'logo-reversed.svg', 'logo', { size: '14 KB', variant: 'reversed', tags: ['logo'] });
  add('brand-kit', 'logo-mark.svg', 'logo', { size: '6 KB', variant: 'mark', tags: ['logo'] });
  add('brand-kit', 'colours.json', 'palette', { size: '1 KB', tags: ['colour'] });
  add('brand-kit', 'type.md', 'doc', { size: '2 KB', tags: ['type'], text: '# Type\n\nHeadlines are set in Recoleta, tight, sentence case.\nEverything else is Manrope at 400 and 500.\n\n- Never set body copy in Recoleta.\n- Prices are always Manrope, tabular figures.\n- One exclamation mark per poster, at most.' });
  add('brand-kit', 'DESIGN.md', 'doc', { size: '5 KB', tags: ['guide'], spec: true, text: `---
version: alpha
name: Olio Pizza
description: A wood-fired pizzeria in Bengaluru. Warm, loud, a little cheeky.
colors:
  primary: "#C8402A"
  on-primary: "#FFFFFF"
  neutral: "#F1E4CF"
  surface: "#FBF4E8"
  ink: "#2A1712"
  ink-muted: "#6B4A3D"
  secondary: "#2F5D3A"
  tertiary: "#E7A94F"
  on-tertiary: "#7A2D1C"
  char: "#7A2D1C"
typography:
  display:
    fontFamily: Recoleta
    fontSize: 5.75rem
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: -0.035em
  headline:
    fontFamily: Recoleta
    fontSize: 3.75rem
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.03em
  title:
    fontFamily: Recoleta
    fontSize: 1.375rem
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: Manrope
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.55
  label-caps:
    fontFamily: Manrope
    fontSize: 0.8125rem
    fontWeight: 700
    letterSpacing: 0.14em
  price:
    fontFamily: Manrope
    fontSize: 1rem
    fontWeight: 700
    fontFeature: "tnum"
rounded:
  sm: 12px
  md: 22px
  lg: 28px
  full: 999px
spacing:
  xs: 8px
  sm: 12px
  md: 24px
  lg: 56px
  xl: 96px
motion:
  hover:
    duration: 150ms
    timingFunction: ease-out
  reveal:
    duration: 400ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.price}"
    rounded: "{rounded.full}"
    height: 50px
    padding: 0 26px
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 50px
    padding: 0 26px
  card-menu:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 20px
  badge-offer:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    rounded: "{rounded.full}"
    size: 132px
  section-dark:
    backgroundColor: "{colors.char}"
    textColor: "{colors.neutral}"
---

## Overview

Olio feels like the oven: warm, loud and a little cheeky. Pages sit on Dough, the colour of the paper the pizzas are served on. One big serif headline does the shouting; the photographs do the rest. Every screen should make someone hungry within a second.

## Colors

- **Oven red (#C8402A):** the brand. Headlines, prices, and every button that orders food. White text on it passes AA (4.97:1).
- **Dough (#F1E4CF):** the page. Body text on it is Ink (13.6:1). Oven red text on Dough is for 24px and up only (3.96:1).
- **Basil (#2F5D3A):** small labels and eyebrows. Never a background.
- **Crust (#E7A94F):** offers and badges, with Char text on top (4.59:1).
- **Char (#7A2D1C):** the one dark section per page, with Dough text (7.54:1).

## Typography

Headlines are Recoleta, bold, tight and in sentence case. Everything else is Manrope at 400 and 700. Prices are always Manrope with tabular figures. Eyebrows are Manrope caps, tracked out, in Basil.

## Layout

A 1240px column with 32px gutters. Sections breathe: 96px top and bottom. The hero is text on the left and one round pizza on the right. Menus are four across on desktop and one on phones.

## Shapes

Soft and round, like dough. Cards 22px, photos 28px, buttons fully round. No sharp corners anywhere.

## Motion & Micro-interaction

Quick and warm. Hovers take 150ms. Sections fade up once as they arrive, in 400ms. Nothing loops except the oven video.

## Voice & Content Strategy

Short, proud and a bit playful. Say the number: 485°C, 90 seconds, 30 minutes. One exclamation mark per page, at most. Talk about the oven and the dough, never about "quality ingredients".

## Components

- **Buttons:** button-primary for ordering ("Order now", "Grab the deal"), button-secondary for everything else.
- **Menu cards:** card-menu, a square photo on top, the name in Recoleta and the price in Oven red.
- **Offer badge:** badge-offer, round and tilted -12°, with one number in it.

## Do's and Don'ts

- Do shoot one pizza from above, on Dough-coloured paper.
- Do put the price bottom right.
- Don't use stock photos of people laughing at salad.
- Don't put a drop shadow on the logo, or set body copy in Recoleta.
- Don't use Basil or Crust as the background for body text.` });
  add('brand-kit', 'brand-guidelines.pdf', 'pdf', { size: '4.2 MB', tags: ['guide'], cover: 'guide' });
  add('brand-kit', 'pattern-checker.svg', 'image', { size: '9 KB', tags: ['pattern'], pattern: true });
  add('brand-kit', 'menu-template.pdf', 'pdf', { size: '1.1 MB', tags: ['template'], cover: 'menu' });

  // Images: 14 from the site, 10 from Instagram. A few are marked as examples of what good looks like, and one of what to avoid.
  const EXAMPLE = { 'margherita-overhead': 'good example', 'pepperoni-slice-pull': 'good example', 'cheese-pull-still': 'good example', 'table-spread': 'bad example' };
  ['margherita-overhead', 'pepperoni-slice-pull', 'oven-flame', 'dough-toss', 'four-cheese-close', 'box-stack', 'garlic-bread', 'counter-wide', 'basil-macro', 'delivery-bag', 'burrata-pizza', 'tiramisu-cup', 'team-at-oven', 'storefront-night']
    .forEach((s, i) => add('images', `${s}.jpg`, 'image', { tags: [i % 3 === 0 ? 'hero' : 'product'].concat(EXAMPLE[s] || []) }));
  ['reel-cover-friday', 'weekend-offer-post', 'cheese-pull-still', 'new-store-koramangala', 'chef-portrait', 'slice-in-hand', 'table-spread', 'late-night-menu', 'customer-repost-01', 'customer-repost-02']
    .forEach((s) => add('images', `${s}.jpg`, 'image', { source: 'Instagram', tags: ['social'].concat(EXAMPLE[s] || []) }));

  // Videos: 5 from Instagram, 3 from YouTube
  [['cheese-pull-reel', '0:14'], ['oven-timelapse', '0:21'], ['friday-offer-reel', '0:09'], ['how-we-make-dough', '0:42'], ['customer-reactions', '0:18']]
    .forEach(([s, d]) => add('images', `${s}.mp4`, 'video', { source: 'Instagram', duration: d, size: `${(6 + rnd() * 30).toFixed(0)} MB` }));
  [['brand-film-2026', '1:32'], ['store-opening-indiranagar', '2:05'], ['wood-fired-explained', '3:10']]
    .forEach(([s, d]) => add('images', `${s}.mp4`, 'video', { source: 'YouTube', duration: d, size: `${(40 + rnd() * 160).toFixed(0)} MB` }));

  // Rules: the voice first (from the site)
  add('playbook', 'tone-of-voice.md', 'doc', { size: '3 KB', text: '# Tone of voice\n\nOlio talks like the friend who always knows where to eat: warm, quick, a bit cheeky, never snobbish.\n\n- Short sentences. One idea each.\n- Food words over marketing words: "blistered", "stretchy", "charred", not "premium" or "artisanal".\n- Jokes are about pizza, never about the customer.' });
  add('playbook', 'words-we-use.md', 'doc', { size: '1 KB', text: '# Words we use\n\nwood-fired · blistered · stretchy · proper · hot out the oven · the good stuff · slice · crust · tonight' });
  add('playbook', 'words-we-avoid.md', 'doc', { size: '1 KB', text: '# Words we avoid\n\npremium · artisanal · gourmet · indulge · foodie · delish · mouth-watering · elevate · experience' });
  add('playbook', 'sample-captions.md', 'doc', { size: '2 KB', text: '# Sample captions\n\n"Friday called. It wants two large pizzas."\n\n"90 seconds in a 450° oven. That is the whole secret."\n\n"Yes, the crust is supposed to have those spots. That is the good part."' });
  add('playbook', 'taglines.md', 'doc', { size: '1 KB', text: '# Taglines\n\nProper pizza, properly hot.\n\nWood, fire, 90 seconds.\n\nThe good stuff, by the slice.' });

  // Ads
  [['weekend-2-for-699', 1, '3.4×'], ['cheese-pull-carousel', 1, '2.9×'], ['new-store-launch', 0, '1.8×'], ['lunch-combo-199', 0, '1.6×'], ['late-night-delivery', 1, '3.1×'], ['burrata-special', 0, '1.2×'],
    ['family-box', 0, '2.0×'], ['free-garlic-bread', 0, '2.2×'], ['oven-story-video', 0, '1.4×'], ['student-offer', 0, '0.9×'], ['match-night-bundle', 1, '3.8×'], ['monsoon-comfort', 0, '1.1×']]
    .forEach(([s, w, roas]) => add('ads', `${s}.jpg`, 'image', { source: 'Meta ad library', roas, tags: w ? ['winner'] : [] }));

  // Competitors
  [['Forno 21', 'forno21.in', 'forno-21'], ['Slice Bros', 'slicebros.co', 'slice-bros'], ['Crust Club', 'crustclub.in', 'crust-club'], ['Nonna’s Table', 'nonnastable.in', 'nonnas-table']]
    .forEach(([name, url, pic]) => add('competitors', name, 'link', { source: 'Meta ad library', url, size: 'Link', img: `assets/olio/comp-${pic}.jpg` }));
  add('competitors', 'what-they-post.md', 'doc', { source: 'Meta ad library', size: '3 KB', text: '# What competitors post\n\nForno 21 leans on price: every ad leads with a rupee figure.\nSlice Bros is all reels of the cheese pull, no offers.\nCrust Club posts menu cards; almost no video.\n\nNobody in the category shows the oven. That is the gap.' });
  add('competitors', 'price-comparison.md', 'doc', { source: 'Meta ad library', size: '2 KB', text: '# Price comparison\n\nLarge margherita\n- Olio Pizza ₹449\n- Forno 21 ₹399\n- Slice Bros ₹479\n- Crust Club ₹429' });
  add('competitors', 'category-gaps.md', 'doc', { source: 'Meta ad library', size: '2 KB', text: '# Gaps in the category\n\n1. Nobody shows the oven or the fire.\n2. Nobody talks about the dough.\n3. Late-night delivery is advertised by one brand only.' });

  // Rules: then the rules themselves (one to read first, kept at the top), and notes
  add('playbook', 'read-this-first.md', 'doc', { source: 'Written from what we read', size: '1 KB', tags: ['rule'], pin: true, text: '# Read this first\n\nClaude and ChatGPT read this before they make anything for Olio Pizza.\n\n1. Use the Brand kit for logos, colours and type. Do not invent new ones.\n2. Write in the voice in tone-of-voice.md. Short, warm, a bit cheeky.\n3. Follow the rules in Rules. Where two disagree, the newer one wins.\n4. Look at the pictures marked Good example before making a new one.' });
  add('playbook', 'checks-before-posting.md', 'doc', { source: 'Written from what we read', size: '1 KB', tags: ['rule'], text: '# Checks before posting\n\n- The logo is whole, not stretched, not recoloured.\n- One offer, one price, bottom-right.\n- The pizza is hot: steam or a cheese pull is in the shot.\n- No cutlery, no stock people.\n- The store name and area are in the caption.' });
  add('playbook', 'notes.md', 'doc', { source: 'Added by the team', size: '1 KB', tags: ['note'], text: '# Notes\n\nShort things worth remembering. No approval needed.\n\n- Friday offers go out by 4 pm.\n- The Koramangala store closes at 1 am, the others at 11 pm.\n- Burrata is back on the menu from next week.' });
  add('playbook', 'what-works.md', 'doc', { source: 'Written from what we read', size: '2 KB', text: '# What works\n\n1. One pizza, shot from above, fills the frame.\n2. The price is in the picture, bottom-right.\n3. Offers that name a day ("Friday", "tonight") beat open-ended ones.\n4. The cheese pull in the first second of every video.' });
  add('playbook', 'never-do-this.md', 'doc', { source: 'Written from what we read', size: '1 KB', text: '# Never do this\n\n- Never stretch or recolour the logo.\n- Never use stock photos of people.\n- Never say "premium" or "gourmet".\n- Never more than one offer on a poster.' });
  add('playbook', 'photo-rules.md', 'doc', { source: 'Written from what we read', size: '2 KB', text: '# Photo rules\n\nOverhead or 45°. Natural light or one warm key light.\nDough-coloured paper or the wooden counter as the surface.\nSteam is welcome. Hands are welcome. Cutlery is not.' });
  add('playbook', 'launch-checklist.md', 'doc', { source: 'Written from what we read', size: '1 KB', text: '# Launch checklist\n\n- Hero image, overhead\n- 9-second reel with the cheese pull first\n- One line of copy, one price\n- Store name and area in the caption' });

  // Moodboards: three boards, each a set of the brand's own pictures to follow for a look.
  // (Last, so the files above keep their sizes and times.) Everything else in the folder is the user's to add.
  const board = (name, mood, pics) => add('inspiration', name, 'board', { source: 'Added by you', size: `${pics.length} pictures`, tags: ['moodboard'], mood, pics: pics.map((s) => `assets/olio/img-${s}.jpg`) });
  board('Wood-fired warmth', 'Warm, close, glowing', ['oven-flame', 'dough-toss', 'team-at-oven', 'chef-portrait', 'four-cheese-close', 'counter-wide']);
  board('Cheese pulls', 'Hungry, messy, up close', ['pepperoni-slice-pull', 'cheese-pull-still', 'slice-in-hand', 'burrata-pizza', 'margherita-overhead']);
  board('Late night', 'Dark, neon, on the move', ['storefront-night', 'late-night-menu', 'delivery-bag', 'box-stack']);

  // Rules holds three kinds of thing, each a tab of its own in the folder
  const VOICE = ['tone-of-voice.md', 'words-we-use.md', 'words-we-avoid.md', 'sample-captions.md', 'taglines.md'];
  files.filter((f) => f.folder === 'playbook').forEach((f) => { f.group = VOICE.includes(f.name) ? 'voice' : f.name === 'notes.md' ? 'note' : 'rule'; });

  // Rules have an approval state and a version. The AI reads the approved version; a draft waits for an owner.
  const RULE = {
    'read-this-first.md': ['approved', 4, 'all'], 'checks-before-posting.md': ['approved', 7, 'all'], 'what-works.md': ['approved', 2, 'all'],
    'never-do-this.md': ['approved', 3, 'all'], 'photo-rules.md': ['approved', 3, 'images'], 'launch-checklist.md': ['pending', 1, 'ads'],
  };
  files.filter((f) => f.folder === 'playbook').forEach((f) => {
    const v = RULE[f.name];
    if (v) [f.status, f.ver, f.applies] = v;
  });
  // Voice is media: how the brand sounds sits in Media, beside the pictures, with two voice-overs
  files.filter((f) => f.group === 'voice').forEach((f) => { f.folder = 'images'; });
  add('images', 'voiceover-friday-reel.mp3', 'audio', { size: '0.4 MB', duration: '0:24', group: 'voice', tags: ['voice-over'], source: 'Instagram' });
  add('images', 'founder-intro.m4a', 'audio', { size: '0.9 MB', duration: '0:48', group: 'voice', tags: ['voice-over'], source: 'YouTube' });
  const checks = files.find((f) => f.name === 'checks-before-posting.md');
  checks.draft = { ver: 8, by: 'ShopOS QA', text: checks.text + '\n- Steam shows in every hero shot of a hot pizza.' };
  const launch = files.find((f) => f.name === 'launch-checklist.md');
  launch.source = 'Added via Claude by Aisha Rao';
  add('playbook', 'replies-never-promise-a-refund.md', 'doc', { source: 'Added by the team', size: '1 KB', tags: ['rule'], group: 'rule', status: 'approved', ver: 1, applies: 'reviews', text: '# Replies: never promise a refund\n\nWhen you draft a reply to a review, say sorry and say what happens next.\nNever promise a refund or a free pizza. The store manager decides that.' });

  // Pictures someone added through Claude wait for an owner before the AI uses them as references.
  files.filter((f) => /^customer-repost-0[12]\.jpg$/.test(f.name)).forEach((f) => { f.status = 'waiting'; f.source = 'Instagram, added via Claude by Aisha Rao'; });
  const chef = files.find((f) => f.name === 'chef-portrait.jpg');
  chef.rights = 'no-ai'; chef.tags.push('licensed');

  // Customer reviews: the AI reads each new one, tags it, and writes a report every evening.
  const REV = [
    ['Google', 'processing', 'Ordered at 9, came at 10:20. Pizza was still great though.', null],
    ['Zomato', 'processed', 'Cold by the time it arrived and the box was crushed. Not ordering again.', { sentiment: 'negative', issue: 'late_delivery', reply: 'yes' }],
    ['Google', 'processed', 'Best margherita in Indiranagar. The crust! Staff were lovely.', { sentiment: 'positive', issue: 'none', reply: 'no' }],
    ['Zomato', 'skipped', '', null],
    ['Google', 'failed', 'Photo only', null],
    ['Zomato', 'processed', 'Got a pepperoni instead of the veg supreme we paid for.', { sentiment: 'negative', issue: 'wrong_order', reply: 'yes' }],
    ['Google', 'processed', 'Good pizza, a bit pricey for the size.', { sentiment: 'neutral', issue: 'other', reply: 'no' }],
    ['Zomato', 'processed', 'Late-night delivery saved our match night. 10/10.', { sentiment: 'positive', issue: 'none', reply: 'no' }],
    ['Google', 'failed', 'Voice note', null],
    ['Google', 'processed', 'The burrata special is unreal. Bring it back for good please.', { sentiment: 'positive', issue: 'none', reply: 'yes' }],
  ];
  REV.forEach(([src, state, text, tags], i) => add('reviews', `Review ${String(1281 - i)}`, 'review', { source: src, size: text && state !== 'failed' ? `${text.split(' ').length} words` : 'No text', text, proc: state, fields: tags }));
  ['Dec 11', 'Dec 10', 'Dec 9', 'Dec 8', 'Dec 7'].forEach((d, i) => add('reviews', `Daily report · ${d}`, 'report', { source: 'Written by the AI at 18:00', size: '1 KB', report: true, text: `# Reviews · ${d}\n\n${[22, 17, 0, 19, 25][i]} new reviews. ${[4, 3, 0, 2, 5][i]} need a reply.\n\n- Most common issue: late delivery after 10 pm.\n- Two people asked for the burrata special to come back.\n- Mood: mostly positive.` }));

  // Every folder has a README: what goes in it, and how Claude and ChatGPT use it. It stays at the top.
  const README = {
    'brand-kit': 'Brand kit\n\nThe logo, the colours, the type, and what pictures are made with: characters, poses and backgrounds.\n\n- The website is always here: a recording of the whole site and a screenshot of each page, made again on every read.\n- DESIGN.md holds the colours, type and components as tokens, in Google’s DESIGN.md format.\n- Claude and ChatGPT read the kit before every picture or line of copy.\n- Change a colour here and it changes everywhere.\n- Only owners can change the logo.',
    images: 'Media\n\nEvery picture and clip of Olio Pizza, and how it sounds: product shots, the oven, the team, reels, voice-overs.\n\n- Voice holds the tone of voice, the words we use and avoid, and the voice-overs.\n- Pictures marked Good example show what good looks like. Bad example shows what to avoid.\n- A picture added through Claude waits for an owner before the AI uses it.\n- Licensed photos are kept here but never given to the AI.',
    ads: 'Ads\n\nEvery ad that has run on Meta, with how it did.\n\n- Winners are the ads to learn from: one pizza, one price, one line.\n- The AI reads these when it writes or designs a new ad.',
    competitors: 'Competitors\n\nWho else sells pizza in Bengaluru and what they post.\n\n- Add a competitor with its name and website. We read what they post.\n- This folder is Search only: you can search it, but Claude and ChatGPT do not load it when they make something.\n- Use it to find gaps, not to copy.',
    reviews: 'Customer reviews\n\nReviews from Google and Zomato, read by the AI as they arrive.\n\n- Each review gets three tags: sentiment, issue, and whether we should reply.\n- A report is written here every day at 18:00.\n- Processing uses credits. Pause it from the Processing tab.',
    inspiration: 'Moodboards\n\nLooks to follow, made from our own pictures and links we like.\n\n- The AI reads three things from a board: the mood, the pose type and the palette.\n- Start a board with New moodboard, or drop pictures here.',
    playbook: 'Rules\n\nWhat Claude and ChatGPT read first, before they make anything. How the brand sounds lives in Media › Voice.\n\n- Read this first stays at the top. Keep it short.\n- A rule applies to the whole brand or to one folder.\n- The AI reads the approved version. A draft or a rule added via Claude waits for an owner.\n- Notes need no approval.',
  };
  WH.READMES = README;   // one section per folder: the README page lists them on the left
  WH.README_INTRO = '# Olio Pizza’s Warehouse\n\nEverything Claude and ChatGPT know about Olio Pizza, in seven folders. They read this page first, then the folders it points to.\n\n- Anyone you invite can add files. What Claude adds waits for an owner.\n- Share the MCP link to give someone’s Claude or ChatGPT the whole Warehouse.';

  // when each was filed: spread over the last day, in a fixed shuffled order
  files.forEach((f) => { f.added = mins(4 + Math.round(rnd() * 1380)); });
  WH.FILES = files;
})();

/* Changes suggested to the rules by ShopOS QA, ShopOS and Claude. The AI ignores a proposal until an owner accepts it. */
WH.PROPOSALS = [
  { id: 'p1', kind: 'Rule', title: 'Keep the crust golden, never charred', from: 'ShopOS QA', when: 'Dec 11', stats: [['5', 'QA comments'], ['3', 'pictures'], ['0.82', 'Confidence']],
    evidence: [['margherita-overhead.jpg', 'Edges look burnt after the colour fix'], ['four-cheese-close.jpg', 'Crust too dark against the paper'], ['burrata-pizza.jpg', 'Charring reads as burnt']],
    text: 'Crust: keep it golden brown with a few dark spots. Never push it toward black when fixing colour.', similar: [['photo-rules.md', 'Natural light or one warm key light.', 'Says the same thing in looser words'], ['never-do-this.md', 'Never use stock photos of people.', 'Low overlap']] },
  { id: 'p2', kind: 'Rule', title: 'Price sits bottom-right, never over the pizza', from: 'ShopOS QA', when: 'Dec 10', stats: [['3', 'QA comments'], ['4', 'ads'], ['0.77', 'Confidence']],
    evidence: [['weekend-2-for-699.jpg', 'Price covers the cheese'], ['lunch-combo-199.jpg', 'Price top-left, hard to read']], text: 'Ads: the price goes bottom-right, on the paper, never over the pizza.', similar: [['what-works.md', 'The price is in the picture, bottom-right.', 'Says the same thing in looser words']] },
  { id: 'p3', kind: 'Rule', title: 'Steam in every hero shot of a hot pizza', from: 'ShopOS', when: 'Dec 9', stats: [['12', 'pictures'], ['0.71', 'Confidence']],
    evidence: [['oven-flame.jpg', 'Best performer has visible steam']], text: 'Hero shots of a hot pizza show steam. Add it in the shot, not after.', similar: [] },
  { id: 'p4', kind: 'Rule', title: 'No more than two toppings in a close-up', from: 'Claude', by: 'asked by Aisha Rao', when: 'Dec 9', stats: [['1', 'conversation']],
    evidence: [], text: 'Close-ups show one or two toppings. More than that looks messy.', similar: [] },
  { id: 'p5', kind: 'Note', title: '“Mention the Indiranagar store in launch captions.”', from: 'Claude', by: 'asked by Aisha Rao', when: 'Dec 8', stats: [['1', 'conversation']],
    evidence: [], text: 'Mention the Indiranagar store in launch captions until the end of December.', similar: [] },
];

/* Each time an AI tool reads the Warehouse, a copy of what it read is kept. */
WH.RUNS = [
  { id: 'r1', task: 'Friday offer reel captions', app: 'Claude', when: 'Dec 11 · 18:40', uses: 3, items: 14, snap: 'snap_7Q2K9X' },
  { id: 'r2', task: 'Weekend ad set', app: 'ChatGPT', when: 'Dec 10 · 14:22', uses: 1, items: 13, snap: 'snap_4HD81M' },
  { id: 'r3', task: 'Menu card copy', app: 'Claude Code', when: 'Dec 9 · 10:05', uses: 6, items: 12, snap: 'snap_9PX0AA' },
  { id: 'r4', task: 'Reply drafts for reviews', app: 'Codex', when: 'Dec 6 · 09:30', uses: 12, items: 0, snap: 'snap_1ZB7QW', nothing: true },
];

/* What changed lately, newest first. The app adds to this as you act. */
WH.CHANGES = [
  ['AR', 'Aisha Rao changed processing on Customer reviews', 'Dec 11'],
  ['QA', 'ShopOS QA saved draft v8 of “checks-before-posting”', 'Dec 11'],
  ['C', 'Claude proposed “No more than two toppings in a close-up”', 'Dec 9'],
  ['V', 'Vedant updated the brand kit', 'Dec 8'],
  ['AR', 'Aisha Rao approved photo-rules v3', 'Dec 7'],
];

/* Deleted things wait here. An owner can restore them. The AI never reads the Trash. */
WH.TRASH = [
  { id: 't1', name: 'Old crop rule (4% margin)', kind: 'Rule', when: 'Dec 10', by: 'Your team', to: 'playbook', text: '# Old crop rule\n\nLeave a 4% margin around the pizza.' },
  { id: 't2', name: '“Use the November promo code in captions.”', kind: 'Note', when: 'Dec 9', by: 'Claude', to: 'playbook', text: '# Note\n\nUse the November promo code in captions.' },
  { id: 't3', name: 'Brighten all pizza photos by 10%', kind: 'Proposal', when: 'Dec 8', by: 'Your team', to: 'proposals' },
  { id: 't4', name: 'blurry-slice.jpg', kind: 'File', when: 'Dec 6', by: 'Your team', to: 'images' },
  { id: 't5', name: 'menu-draft-v1.pdf', kind: 'File', when: 'Dec 4', by: 'Your team', to: 'brand-kit' },
];
