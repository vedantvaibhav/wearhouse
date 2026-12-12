/* Warehouse · mock data.
   Everything here stands in for the Warehouse MCP and asset service. Swap for real API calls later. */

window.WH = window.WH || {};

/* The nine shelves, the same for every brand. icon = key in js/icons.js */
WH.SHELVES = [
  { id: 'brand-kit',   name: 'Brand kit',   icon: 'brandkit',    blurb: 'Logos, colours, type and the design.md every task reads first.' },
  { id: 'images',      name: 'Images',      icon: 'images',      blurb: 'Images the brand made or approved.' },
  { id: 'videos',      name: 'Videos',      icon: 'videos',      blurb: 'Reels, films and cuts.' },
  { id: 'voice',       name: 'Voice',       icon: 'voice',       blurb: 'How the brand talks: tone, words, copy that ran.' },
  { id: 'ads',         name: 'Ads',         icon: 'ads',         blurb: 'Past ads and how they did.' },
  { id: 'category',    name: 'Category',    icon: 'category',    blurb: 'What competitors make, and the gaps nobody fills.' },
  { id: 'inspiration', name: 'Inspiration', icon: 'inspiration', blurb: 'References the team saved.' },
  { id: 'learnings',   name: 'Learnings',   icon: 'learnings',   blurb: 'Rules the Warehouse writes each night from what people changed.' },
  { id: 'playbook',    name: 'Playbook',    icon: 'playbook',    blurb: 'How this brand does its tasks, step by step.' },
];

WH.SOURCES = {
  website:   'Website',
  instagram: 'Instagram',
  youtube:   'YouTube',
  'meta-ads':'Meta ad library',
  x:         'X',
  pinterest: 'Pinterest',
  sloosh:    'Made in Sloosh',
  claude:    'From Claude',
  chatgpt:   'From ChatGPT',
  uploaded:  'Uploaded',
  link:      'Saved link',
};
WH.SCRAPE_SOURCES = ['website', 'instagram', 'youtube', 'meta-ads', 'x', 'pinterest'];

WH.USER = { name: 'Sai Kumar', first: 'Sai', email: 'sai@shopos.ai', initials: 'SK' };
WH.TODAY = new Date('2026-12-12T10:00:00');

/* The brands ShopOS has given this person. Nobody signs up or asks for access.
   status: 'new' (needs onboarding) | 'thin' (onboarding, little found) | 'live' */
WH.BRANDS = [
  { id: 'olio-pizza', name: 'Olio Pizza', group: 'Cure Foods', whId: 'wh_olio_7f3a2c', status: 'live', role: 'Admin',
    palette: ['#c8402a', '#f1e4cf', '#2f5d3a', '#e7a94f', '#7a2d1c'],
    links: { website: 'oliopizza.com', instagram: '@oliopizza', youtube: '@oliopizza', 'meta-ads': 'Olio - The Wood Fired Pizzeria', x: '@oliopizza', pinterest: '' } },
  { id: 'shopos', name: 'ShopOS', group: null, whId: 'wh_shopos_19c4e0', status: 'new', role: 'Admin',
    palette: ['#141414', '#5b4cff', '#e04fe6', '#f0974c', '#e7e5e0'],
    links: { website: 'shopos.ai', instagram: '@shopos.ai', youtube: '@shopos', 'meta-ads': 'ShopOS', x: '@shopos_ai', pinterest: '' } },
];

(function () {
  const TODAY = WH.TODAY;
  const day = (d) => new Date(TODAY.getTime() - d * 86400000);
  const hrs = (h) => new Date(TODAY.getTime() - h * 3600000);
  let seq = 0;
  const id = (p) => `${p}_${(++seq).toString(36)}`;
  WH.makeId = id;

  // A small seeded random so every load looks the same.
  function rng(seed) {
    let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  function art(r, palette) {
    return { tint: [pick(r, palette), pick(r, palette), pick(r, palette)], x: 20 + Math.floor(r() * 60), y: 20 + Math.floor(r() * 60), s: 22 + Math.floor(r() * 26), bar: r() > 0.5 };
  }
  WH.art = (seed, palette) => art(rng(seed), palette);

  function media(brand, shelf, n, titles, sources, extra = {}) {
    const r = rng(brand.id + shelf);
    return Array.from({ length: n }, (_, i) => ({
      id: id(shelf), shelf, kind: extra.kind || 'image',
      title: titles[i % titles.length],
      source: pick(r, sources), date: day(Math.floor(r() * 40) + 1),
      tags: extra.tags ? [...new Set([pick(r, extra.tags), pick(r, extra.tags)])] : [],
      art: art(r, brand.palette), aspect: extra.aspect || '4 / 5',
      ...(extra.meta ? extra.meta(r, i) : {}),
    }));
  }

  const adMeta = (r) => ({ ctr: +(0.8 + r() * 3).toFixed(1), roas: +(1.1 + r() * 3.2).toFixed(1), spend: 12 + Math.floor(r() * 80), ran: day(5 + Math.floor(r() * 90)) });

  function kit(brand, names, fonts, md, roles = ['Primary', 'Background', 'Accent', 'Highlight', 'Deep']) {
    return {
      colors: brand.palette.map((hex, i) => ({ hex, name: names[i], role: roles[i] })),
      fonts,
      logos: [
        { id: id('logo'), title: 'Primary logo', on: brand.palette[1], ink: brand.palette[0], file: 'logo-primary.svg' },
        { id: id('logo'), title: 'Reversed', on: brand.palette[0], ink: brand.palette[1], file: 'logo-reversed.svg' },
        { id: id('logo'), title: 'Mark only', on: brand.palette[3], ink: brand.palette[0], file: 'mark.svg', mark: true },
      ],
      designMd: md,
    };
  }

  function olio(brand) {
    const items = [
      ...media(brand, 'images', 30,
        ['Margherita at 45°', 'Weekend offer flyer', 'Pepperoni cheese pull', 'Wood-fired oven', 'Garlic bread close-up', 'Diwali combo post', 'Chef at the counter', 'Truffle mushroom', 'Store front, Indiranagar', 'Sunday family meal', 'Paneer tikka pizza', 'Box and dip'],
        ['instagram', 'instagram', 'website', 'sloosh', 'uploaded', 'claude'], { tags: ['product', 'offer', 'store', 'festive', 'menu'] }),
      ...media(brand, 'videos', 9,
        ['Dough stretch reel', 'Oven to table', 'Menu launch film', 'Cheese pull loop', 'Chef’s pick, ep. 3', 'Unboxing'],
        ['instagram', 'youtube', 'sloosh'], { kind: 'video', aspect: '9 / 16', tags: ['reel', 'film', 'launch'],
          meta: (r) => ({ duration: `0:${String(8 + Math.floor(r() * 50)).padStart(2, '0')}` }) }),
      ...media(brand, 'ads', 14,
        ['BOGO weekend · static', 'Truffle launch · carousel', 'Lunch combo · story', 'IPL nights · reel', 'New store · static', 'Diwali box · carousel', 'Late-night slice · story'],
        ['meta-ads', 'meta-ads', 'sloosh'], { kind: 'ad', aspect: '1 / 1', tags: ['bogo', 'launch', 'combo', 'festive'], meta: adMeta }),
      ...media(brand, 'category', 10,
        ['Domino’s offer grid', 'Pizza Hut menu board', 'La Pino’z festive post', 'Delivery app banner', 'Neapolitan close-up', 'QSR combo push'],
        ['instagram', 'website', 'meta-ads'], { tags: ['competitor', 'offer', 'menu'] }),
      ...media(brand, 'inspiration', 12,
        ['Trattoria moodboard', 'Film grain food', 'Hand-drawn menu type', 'Night market lights', 'Flat-lay tables', 'Retro pizza boxes'],
        ['pinterest', 'uploaded', 'link'], { aspect: '3 / 4', tags: ['mood', 'type', 'light', 'set'] }),
    ];
    return {
      items,
      kit: kit(brand, ['Oven red', 'Dough cream', 'Basil', 'Crust gold', 'Char'], [
        { name: 'Recoleta', role: 'Display', weight: 600, sample: 'Hand-stretched. Wood-fired.' },
        { name: 'Manrope', role: 'Body', weight: 400, sample: 'Two large pizzas, one small price. This weekend only.' },
      ], `# Olio Pizza · design.md

## Colour
Oven red #c8402a leads. Dough cream #f1e4cf is the page.
Basil #2f5d3a for small accents only. Never red on gold.

## Type
Display: Recoleta, sentence case, tight.
Body: Manrope, 1.5 line height.

## Logo
Bottom-right, at most 8% of the frame.
Clear space is the height of the "O".

## Photography
Warm light only. Pizza from 45° above, never flat top-down.
Real tables, real hands. No stock backgrounds.

## Copy
Say "wood-fired", never "oven-baked". Offer and price (₹) in the first line.`),
      voice: {
        tone: 'Warm, cheeky, never smug. Talk like the person at the counter, not a brand. Short lines, one joke at most.',
        traits: [['Sounds like', 'The person at the counter'], ['Sentences', 'Short. 8 words or fewer'], ['Jokes', 'One at most'], ['Emoji', 'One, at the end, if any'], ['Prices', 'Always ₹, always in the first line']],
        use: ['wood-fired', 'hand-stretched', 'slice', 'share', 'Friday', 'gang'],
        avoid: ['oven-baked', 'delicious', 'yummy', 'mouth-watering', 'best in town'],
        samples: [
          { id: id('cp'), text: 'Two large, one small price. This weekend only. Bring the gang.', where: 'Instagram caption', result: '4.1% engagement', date: day(9) },
          { id: id('cp'), text: 'Truffle season is short. So is this pizza’s time on the menu.', where: 'Instagram caption', result: '3.2% engagement', date: day(14) },
          { id: id('cp'), text: 'Your Friday called. It wants a slice.', where: 'Swiggy push', result: '9.8% open rate', date: day(2) },
          { id: id('cp'), text: 'Hand-stretched at 11. Wood-fired by 11:04.', where: 'Website hero', result: 'Running', date: day(30) },
        ],
      },
      competitors: [
        { name: 'Domino’s', handle: '@dominos_india', perWeek: 14, colors: ['#006491', '#e31837', '#ffffff'], format: 'Offer statics', note: 'Price-led, loud, every day' },
        { name: 'Pizza Hut', handle: '@pizzahutindia', perWeek: 9, colors: ['#c8102e', '#000000', '#f6f1e7'], format: 'Reels', note: 'Cheese pulls, celebrity tie-ins' },
        { name: 'La Pino’z', handle: '@lapinozpizza', perWeek: 11, colors: ['#e2231a', '#ffd200', '#2b2b2b'], format: 'Combos', note: 'Festive and combo heavy' },
        { name: 'Ovenstory', handle: '@ovenstorypizza', perWeek: 6, colors: ['#1a1a1a', '#f2a900', '#fff7e6'], format: 'Product close-ups', note: 'Same group, cheese-first' },
      ],
      gaps: [
        { id: id('gap'), title: 'Nobody shows the oven at night', why: 'All four post the product in daylight. None show the fire, the room or the late crowd.', kind: 'Reel' },
        { id: id('gap'), title: 'No one talks about the dough', why: 'Every competitor leads with toppings. Olio’s 48-hour dough is unique and unused.', kind: 'Carousel' },
        { id: id('gap'), title: 'Offers all look the same', why: 'Red and yellow price bursts everywhere. A calm cream offer would stand out in the feed.', kind: 'Static ad' },
      ],
      playbook: [
        { id: id('pb'), title: 'Make a weekend offer flyer', steps: ['Pull the last 3 winning offer flyers from Ads.', 'Read design.md and Learnings.', 'Make 4 options with Sloosh: one safe, three bolder.', 'Logo bottom-right, price in ₹ in the first line.', 'Save the one that ran back to Images.'], last: day(2), runs: 18, output: 'Flyer' },
        { id: id('pb'), title: 'Write an Instagram caption', steps: ['Read Voice.', 'One line, one joke at most.', 'Say “wood-fired”, never “oven-baked”.', 'Save the caption that ran to Voice.'], last: day(1), runs: 41, output: 'Copy' },
        { id: id('pb'), title: 'Cut a menu launch reel', steps: ['Pull the last launch film from Videos.', '15 seconds, cheese pull in the first 2.', 'Warm light only.', 'Save the cut to Videos.'], last: day(12), runs: 6, output: 'Video' },
        { id: id('pb'), title: 'Resize for Swiggy and Zomato', steps: ['Sizes: 1080×1080, 1200×628, 720×1280.', 'Keep the offer inside the safe area.', 'Save all three to Ads.'], last: day(20), runs: 12, output: 'Ad' },
      ],
      rules: [
        { text: 'Show the pizza from 45° above, never flat top-down.', edits: 4, status: 'new', d: 0, shelves: ['Images', 'Ads'], evidence: ['Margherita: re-shot at 45°', 'Truffle mushroom: angle changed', 'BOGO weekend ad: crop changed', 'Paneer tikka pizza: angle changed'] },
        { text: 'Say “wood-fired”, never “oven-baked”.', edits: 3, status: 'new', d: 0, shelves: ['Voice', 'Ads'], evidence: ['Caption set: word swapped', 'Truffle launch ad: headline edited', 'Push set: word swapped'] },
        { text: 'Warm light only. No blue-hour or daylight shots.', edits: 5, status: 'new', d: 0, shelves: ['Images', 'Videos'], evidence: ['Store front: graded warmer', 'Oven to table: grade changed', 'Chef at the counter: white balance warmed', 'IPL nights ad: blue tint removed', 'Sunday family meal: graded warmer'] },
        { text: 'Keep the logo bottom-right, at most 8% of the frame.', edits: 6, status: 'on', d: 5, shelves: ['Images', 'Ads'], evidence: ['Weekend offer flyer: logo moved', 'Lunch combo ad: logo resized'] },
        { text: 'Put the offer in the first line, with the price in ₹.', edits: 7, status: 'on', d: 9, shelves: ['Ads', 'Voice'], evidence: ['BOGO weekend: offer moved up'] },
        { text: 'One joke per caption, at most.', edits: 3, status: 'on', d: 16, shelves: ['Voice'], evidence: ['Caption set: second joke cut'] },
        { text: 'No text over a cheese pull.', edits: 2, status: 'off', d: 11, shelves: ['Videos'], evidence: ['Cheese pull loop: text removed'] },
      ],
      activity: [
        { icon: 'learnings', who: 'Nightly', text: 'wrote <b>3 new rules</b> from 12 edits', date: hrs(7), go: 'learnings' },
        { icon: 'make', who: 'Claude', text: 'made <b>4 weekend flyers</b> and filed 1 to Images', date: hrs(20), detail: 'Read Brand kit, Voice, 4 learnings', go: 'images' },
        { icon: 'upload', who: 'Priya', text: 'uploaded <b>6 photos</b> to Images', date: hrs(30), go: 'images' },
        { icon: 'make', who: 'ChatGPT', text: 'wrote <b>3 captions</b> and filed 1 to Voice', date: hrs(52), detail: 'Read Voice, 2 learnings', go: 'voice' },
      ],
      people: [
        { id: id('p'), name: 'Sai Kumar', email: 'sai@shopos.ai', role: 'Admin', last: 'Now', you: true },
        { id: id('p'), name: 'Priya Nair', email: 'priya@curefoods.in', role: 'Editor', last: '2 hours ago' },
        { id: id('p'), name: 'Rahul Menon', email: 'rahul@curefoods.in', role: 'Admin', last: 'Yesterday' },
        { id: id('p'), name: 'Kabir Shah', email: 'kabir@shopos.ai', role: 'Viewer', last: '5 days ago' },
      ],
      invites: [{ id: id('iv'), email: 'arjun@curefoods.in', role: 'Editor', date: day(1) }],
      plugin: { claude: true, chatgpt: true },
    };
  }

  function fresh(brand) {
    const thin = brand.status === 'thin';
    const items = thin ? [
      ...media(brand, 'images', 4, ['Homepage hero', 'About page photo', 'Product shot', 'Team photo'], ['website'], { tags: ['site'] }),
    ] : [
      ...media(brand, 'images', 22, ['Launch visual', 'Studio portrait', 'Product UI shot', 'Event photo', 'Social card', 'Team at work'], ['instagram', 'website'], { tags: ['launch', 'social', 'team'] }),
      ...media(brand, 'videos', 5, ['Launch film', 'Founder talk', 'Product walk-through'], ['youtube', 'instagram'], { kind: 'video', aspect: '16 / 9', tags: ['film'], meta: (r) => ({ duration: `${1 + Math.floor(r() * 3)}:${String(Math.floor(r() * 59)).padStart(2, '0')}` }) }),
      ...media(brand, 'ads', 6, ['Studio launch · static', 'Agency hiring · carousel', 'Sloosh demo · reel'], ['meta-ads'], { kind: 'ad', aspect: '1 / 1', tags: ['launch'], meta: adMeta }),
      ...media(brand, 'category', 8, ['Agency sites', 'AI studio launches', 'Category type study'], ['website', 'x'], { tags: ['category'] }),
    ];
    const n = brand.name;
    return {
      items,
      kit: kit(brand, ['Ink', 'Indigo', 'Pink', 'Orange', 'Paper'], [
        { name: 'Manrope', role: 'Display', weight: 600, sample: `${n}, made with taste.` },
        { name: 'Manrope', role: 'Body', weight: 400, sample: 'Plain, confident, short sentences.' },
      ], `# ${n} · design.md

## Colour
${brand.palette[0]} leads. ${brand.palette[4]} is the page.
Accents are for small labels only.

## Type
One family. Sentence case. Tight headlines.

## Logo
Top-left on light, reversed on dark.

## Photography
${thin ? 'Not enough was found to say yet. Upload past work to fill this in.' : 'Real people, real rooms. Soft daylight.'}`, ['Primary', 'Accent', 'Accent', 'Accent', 'Background']),
      voice: {
        tone: thin ? 'Only the about page was found. Add copy samples so the Warehouse can learn the tone.' : 'Plain, confident, short sentences. Taste over hype.',
        traits: thin ? [] : [['Sounds like', 'A calm founder'], ['Sentences', 'Short'], ['Jokes', 'Rarely']],
        use: thin ? [] : ['taste', 'made', 'brand', 'studio'],
        avoid: thin ? [] : ['revolutionary', 'game-changing', 'synergy'],
        samples: thin ? [{ id: id('cp'), text: `${n} makes outdoor gear for dogs who go further.`, where: 'About page', result: 'Scraped', date: day(1) }] : [
          { id: id('cp'), text: 'Your brand, made with taste.', where: 'Website hero', result: 'Running', date: day(3) },
        ],
      },
      competitors: thin ? [] : [
        { name: 'Pencil', handle: '@trypencil', perWeek: 5, colors: ['#111111', '#ffd400', '#ffffff'], format: 'Demos', note: 'Product-led' },
        { name: 'Jasper', handle: '@heyjasper', perWeek: 8, colors: ['#5b2be0', '#ffffff', '#ff7a59'], format: 'Webinars', note: 'Enterprise' },
      ],
      gaps: thin ? [] : [{ id: id('gap'), title: 'Nobody shows the work itself', why: 'Competitors post product UI. Nobody shows finished brand work.', kind: 'Carousel' }],
      playbook: [],
      rules: [],
      activity: [],
      people: [{ id: id('p'), name: 'Sai Kumar', email: 'sai@shopos.ai', role: 'Admin', last: 'Now', you: true }],
      invites: [],
      plugin: { claude: false, chatgpt: false },
    };
  }

  WH.buildBrand = function (brand) {
    const b = brand.id === 'olio-pizza' ? olio(brand) : fresh(brand);
    b.rules = b.rules.map((r) => ({ id: id('rule'), date: day(r.d), applied: r.status === 'on' ? 3 + r.edits * 2 : 0, ...r }));
    b.sources = WH.SCRAPE_SOURCES.map((s) => ({ id: s, handle: brand.links[s] || '', items: b.items.filter((it) => it.source === s).length, last: brand.links[s] ? day(1) : null }));
    return b;
  };
})();
