/* Warehouse v2 · the board's view of v1's demo data.
   v1's mock data (../js/data.js, window.WH) is loaded first and read here, never copied or changed.
   This file only reshapes it: the spec's nine shelves, the brands in the tree, what set-up reads,
   the nightly learnings, and the Sloosh variants. Nothing is fetched. */
window.WB = (function () {
  const WH = window.WH;
  const up = (p) => (p && !/^(https?:|\.\.\/|data:)/.test(p) ? '../' + p : p);   // v1 paths are from the site root
  const by = (fn) => WH.FILES.filter(fn);
  const nice = (n) => n.replace(/\.\w+$/, '').replace(/-/g, ' ');
  const P = WH.BRAND.palette;

  /* The brands in the tree. A ShopOS ID opens all of them; a Brand ID opens one. Olio Pizza is the one
     with everything filled in (scale 1); the others start as empty boards that set-up can read, and
     their counts are Olio's scaled down. */
  const BRANDS = [
    { id: WH.BRAND.id, name: WH.BRAND.name, org: 'Cure Foods', full: true, site: WH.BRAND.website, brandId: WH.BRAND.whId, mono: WH.BRAND.name[0], ink: P[0].hex, ground: P[1].hex, scale: 1 },
    { id: 'scapia', name: 'Scapia', site: 'scapia.cards', brandId: 'wh_scapia_21be90', mono: 'S', ink: '#3b2db3', ground: '#e9e6ff', scale: 0.8 },
    { id: 'wild-dog', name: 'Wild Dog', site: 'wilddog.in', brandId: 'wh_wilddog_8c11d4', mono: 'W', ink: '#2f5d3a', ground: '#e3eedf', scale: 0.55 },
    { id: 'shopos', name: 'ShopOS', site: 'shopos.ai', brandId: 'wh_shopos_000001', mono: 'S', ink: '#282a30', ground: '#eeedef', scale: 0.4 },
  ];
  const countFor = (n, brand) => Math.round(n * brand.scale);

  /* The spec's nine shelves, and where each one's things live in v1's seven folders.
     Media → Images / Videos / Voice, Competitors → Category, Moodboards → Inspiration,
     Rules → Playbook, Customer reviews + nightly learnings → Learnings.
     A shelf's id is also the type of the card that shows it on the board. */
  const SHELVES = [
    { id: 'brandkit', name: 'Brand kit', icon: 'brandkit', ask: 'Show me the brand kit', pick: (f) => f.folder === 'brand-kit' },
    { id: 'images', name: 'Images', icon: 'images', ask: 'Show me the images', pick: (f) => f.folder === 'images' && f.kind === 'image' },
    { id: 'videos', name: 'Videos', icon: 'videos', ask: 'Show me the videos', pick: (f) => f.kind === 'video' },
    { id: 'voice', name: 'Voice', icon: 'voice', ask: 'How does the brand sound?', pick: (f) => f.group === 'voice' },
    { id: 'ads', name: 'Ads', icon: 'ads', ask: 'Which ads did best?', pick: (f) => f.folder === 'ads' },
    { id: 'category', name: 'Category', icon: 'category', ask: 'Who else is in the category?', pick: (f) => f.folder === 'competitors', searchOnly: true },
    { id: 'inspiration', name: 'Inspiration', icon: 'inspiration', ask: 'Show me the moodboards', pick: (f) => f.folder === 'inspiration' },
    { id: 'learnings', name: 'Learnings', icon: 'learnings', ask: 'What changed last night?', pick: (f) => f.folder === 'reviews' },
    { id: 'playbook', name: 'Playbook', icon: 'playbook', ask: 'Show me the board rules', pick: (f) => f.folder === 'playbook' && f.group !== 'voice' },
  ];
  SHELVES.forEach((s) => { s.count = by(s.pick).length; });
  const shelf = (id) => SHELVES.find((s) => s.id === id);
  const shelfOf = (f) => (SHELVES.find((s) => s.pick(f)) || SHELVES[0]);
  const rules = () => by((f) => f.folder === 'playbook' && f.group === 'rule');
  const adsByRoas = () => by(shelf('ads').pick).sort((a, b) => parseFloat(b.roas) - parseFloat(a.roas));

  /* What set-up reads, once, in this order, and what each source files onto which shelf. */
  const SOURCES = [
    { id: 'website', name: 'Website', finds: [['Brand kit', 9], ['Images', 14], ['Playbook', 5]] },
    { id: 'instagram', name: 'Instagram', finds: [['Images', 10], ['Videos', 5], ['Voice', 1]] },
    { id: 'meta', name: 'Meta ads', finds: [['Ads', 12], ['Category', 4]] },
    { id: 'youtube', name: 'YouTube', finds: [['Videos', 3], ['Voice', 1]] },
    { id: 'tweets', name: 'Tweets', finds: [['Learnings', 38]] },
    { id: 'reddit', name: 'Reddit', finds: [['Category', 6], ['Learnings', 11]] },
    { id: 'pinterest', name: 'Pinterest', finds: [['Inspiration', 3]] },
  ];

  /* Last night's learnings: rules the Warehouse wrote from what people changed during the day.
     The first three are v1's QA proposals; the fourth comes from which Sloosh variants people kept. */
  const prop = (id) => WH.PROPOSALS.find((p) => p.id === id);
  const NIGHTLY = [
    { id: 'n1', title: prop('p1').title, text: prop('p1').text, from: '5 QA fixes on 3 pictures', conf: 0.82 },
    { id: 'n2', title: prop('p2').title, text: prop('p2').text, from: 'People moved the price on 4 ads', conf: 0.77 },
    { id: 'n3', title: prop('p3').title, text: prop('p3').text, from: '12 pictures, the best one steaming', conf: 0.71 },
    { id: 'n4', title: 'Weekend offers go one step bolder', text: 'For weekend offers, start from the 0.75 variant: people kept it over the control 4 times out of 5.', from: '5 picks in Make with Sloosh', conf: 0.68 },
  ];
  const NOTES_FROM_CLAUDE = [prop('p4'), prop('p5')];

  /* Make with Sloosh: a control, then bolder ones. */
  const VARIANTS = [
    { k: '1.0', name: 'Control', fx: 'control' },
    { k: '0.75', name: 'Creative', fx: 'creative' },
    { k: '0.5', name: 'Bolder', fx: 'bolder' },
    { k: '0.25', name: 'Wild', fx: 'wild' },
  ];
  const MAKE_PICS = ['assets/olio/ad-weekend-2-for-699.jpg', 'assets/olio/img-weekend-offer-post.jpg', 'assets/olio/img-pepperoni-slice-pull.jpg', 'assets/olio/img-storefront-night.jpg'].map(up);

  /* One SKU to point at: the large margherita, with the category's prices from price-comparison.md. */
  const SKU = { name: 'Large Margherita', price: 449, img: up('assets/olio/img-margherita-overhead.jpg'), week: 1240, delta: '+12%',
    rivals: [['Olio Pizza', 449], ['Forno 21', 399], ['Slice Bros', 479], ['Crust Club', 429]] };

  /* References: the brand's memory. Rules, learnings already kept, and approved assets. */
  const REFS = [
    ...rules().filter((f) => f.status === 'approved').map((f) => ({ id: 'r-' + f.id, kind: 'rule', title: nice(f.name), sub: `Rule · v${f.ver}`, fileId: f.id })),
    { id: 'l-what-works', kind: 'learning', title: 'One pizza, overhead, fills the frame', sub: 'Learning · kept Dec 7' },
    { id: 'l-late', kind: 'learning', title: 'Late delivery after 10 pm is the top complaint', sub: 'Learning · from 22 reviews' },
    ...by((f) => f.tags.includes('good example') || f.tags.includes('winner')).slice(0, 6).map((f) => ({ id: 'a-' + f.id, kind: 'asset', title: f.name, sub: f.tags.includes('winner') ? `Winning ad · ${f.roas}` : 'Good example', fileId: f.id, img: up(f.img) })),
  ];

  return { up, by, nice, BRANDS, countFor, SHELVES, shelf, shelfOf, rules, adsByRoas, SOURCES, NIGHTLY, NOTES_FROM_CLAUDE, VARIANTS, MAKE_PICS, SKU, REFS, MCP: `https://mcp.shopos.ai/warehouse/${WH.BRAND.whId}` };
})();
