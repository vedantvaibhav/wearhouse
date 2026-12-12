/* Warehouse v2 · the board.
   One calm canvas per brand. Point at cards, then speak or write in the one pill; the answer lands as
   a card beside what you pointed at. References (the brand's memory) sit in a stack bottom-right, and
   a small scribble agent bottom-left talks back in one line at a time.
   Plain JS, no build step. Reads v1's mock data (window.WH) through v2/data.js (window.WB). */
(function () {
  'use strict';

  /* ===== Illustrations: every path in one place. Each <img> falls back to an inline SVG placeholder
     (see PH below) if its file is missing. ===== */
  const ILLUS = {
    emptyBoard: '../public/illustrations/empty-board.png',
    scribbleIdle: '../public/illustrations/scribble-idle.png',
    scribbleThinking: '../public/illustrations/scribble-thinking.png',
    scribbleTalking: '../public/illustrations/scribble-talking.png',
    references: '../public/illustrations/references.png',
    loading: '../public/illustrations/loading.png',
    nothingHere: '../public/illustrations/nothing-here.png',
  };
  ['scribbleIdle', 'scribbleThinking', 'scribbleTalking'].forEach((k) => { new Image().src = ILLUS[k]; });   // so the agent never blinks between states

  const WH = window.WH, WB = window.WB;
  const ICONS = typeof I !== 'undefined' ? I : {};   // v1's Lucide set (../js/icons.js)
  /* The services set-up reads, in their own colours, keyed by source id. Instagram, YouTube and Meta are v1's marks (js/app.js MARK). */
  const MARK = {
    instagram: '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="wh2-ig" cx="28%" cy="108%" r="140%"><stop offset="0" stop-color="#fdf497"/><stop offset=".08" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".62" stop-color="#d6249f"/><stop offset=".92" stop-color="#285aeb"/></radialGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#wh2-ig)"/><rect x="5.6" y="5.6" width="12.8" height="12.8" rx="3.9" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.05" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.15" cy="7.85" r="1" fill="#fff"/></svg>',
    youtube: '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8z"/><path fill="#fff" d="M9.6 15.6 15.8 12 9.6 8.4z"/></svg>',
    meta: '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0866FF" d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z"/></svg>',
    tweets: '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#111"/><path d="M6.5 6h3.2l8 12h-3.2z" fill="#fff"/><path d="M17.3 6 6.9 18" stroke="#fff" stroke-width="1.6"/></svg>',
    reddit: '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#FF4500"/><ellipse cx="12" cy="14" rx="6.4" ry="4.2" fill="#fff"/><circle cx="9.6" cy="13.6" r="1" fill="#FF4500"/><circle cx="14.4" cy="13.6" r="1" fill="#FF4500"/><circle cx="16.8" cy="6.6" r="1.3" fill="#fff"/><path d="M12 9.8 13 5.6l3.8.9" stroke="#fff" stroke-width="1" fill="none"/></svg>',
    pinterest: '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#E60023"/><path d="M12.4 5.2c-3.9 0-5.9 2.8-5.9 5.1 0 1.4.5 2.6 1.6 3.1.2.1.4 0 .4-.2l.2-.6c.1-.2 0-.3-.1-.5-.3-.4-.5-.9-.5-1.6 0-2.1 1.6-3.9 4.1-3.9 2.2 0 3.4 1.4 3.4 3.2 0 2.4-1.1 4.4-2.6 4.4-.9 0-1.5-.7-1.3-1.6.2-1 .7-2.2.7-2.9 0-.7-.4-1.2-1.1-1.2-.9 0-1.6.9-1.6 2.2 0 .8.3 1.3.3 1.3l-1.1 4.6c-.3 1.3 0 3 0 3.2 0 .1.2.1.2 0 .1-.1 1.2-1.5 1.5-2.9l.6-2.3c.3.6 1.2 1.1 2.1 1.1 2.8 0 4.7-2.5 4.7-6 0-2.6-2.2-5.1-5.6-5.1z" fill="#fff"/></svg>',
  };
  MARK.website = `<span class="mark mark--ic">${ICONS.globe || ''}</span>`;
  const X_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>';

  /* ===== tiny helpers ===== */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (k) => ICONS[k] || '';
  const { up, nice } = WB;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  const fileById = (id) => WH.FILES.find((f) => f.id === id);
  const fileByName = (n) => WH.FILES.find((f) => f.name === n);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  // every picture in v1's assets is 800 × 800, so the box is right before the file arrives
  const IMG = (src, alt = '', cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${src}" alt="${h(alt)}" width="800" height="800" loading="lazy" decoding="async" draggable="false">`;
  const LS = 'wh2:';
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(LS + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(LS + k); } catch (e) { /* ignore */ } },
  };

  /* ===== placeholder art: soft hand-drawn critter blobs, used when a PNG is missing ===== */
  const FAILED = new Set();
  const blob = (extra = '', face = '<path d="M52 60q8 6 16 0"/>') => `<svg viewBox="0 0 120 110" class="ph" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path class="ph__body" d="M24 74c-6-22 6-46 34-48s42 16 38 40-16 30-36 30-30-6-36-22z" fill="var(--critter)"/>
      <path d="M44 95l-3 8M76 95l3 8"/><circle cx="48" cy="52" r="2.6" fill="currentColor" stroke="none"/><circle cx="72" cy="52" r="2.6" fill="currentColor" stroke="none"/>${face}
      <path d="M56 26c0-6 4-10 9-8" />${extra}</svg>`;
  const PH = {
    emptyBoard: () => blob('<path d="M6 106h108" stroke-dasharray="1 7"/><path d="M98 62l14-22v30" /><path d="M112 40l-10 4"/>'),
    nothingHere: () => blob('<circle cx="100" cy="34" r="9"/><path d="M107 41l7 7"/>', '<path d="M54 63h12"/>'),
    loading: () => blob('<path d="M96 30q6-4 12 0M100 20q6-4 12 0" stroke-dasharray="2 4"/>', '<circle cx="60" cy="62" r="3"/>'),
    references: () => `<svg viewBox="0 0 120 110" class="ph" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="30" width="58" height="66" rx="8" transform="rotate(-8 47 63)" fill="var(--card)"/><rect x="40" y="24" width="58" height="66" rx="8" transform="rotate(6 69 57)" fill="var(--card)"/><path d="M52 52c2-10 18-10 20 0 1 8-4 14-10 14s-11-6-10-14z" fill="var(--critter)"/><circle cx="58" cy="54" r="1.6" fill="currentColor" stroke="none"/><circle cx="66" cy="54" r="1.6" fill="currentColor" stroke="none"/></svg>`,
  };
  const phHTML = (key, cls, alt) => `<span class="${cls} illus--ph"${alt ? ` role="img" aria-label="${h(alt)}"` : ''}>${(PH[key] || PH.nothingHere)()}</span>`;
  window.__whIllusFail = (img) => {
    FAILED.add(img.dataset.illus);
    img.outerHTML = phHTML(img.dataset.illus, img.className, img.alt);
  };
  function illus(key, cls = '', alt = '') {
    if (FAILED.has(key)) return phHTML(key, `illus ${cls}`, alt);
    return `<img class="illus ${cls}" src="${ILLUS[key]}" alt="${h(alt)}" data-illus="${key}" draggable="false" onerror="__whIllusFail(this)">`;
  }

  /* The scribble agent drawn by hand, for when its PNGs aren't there: two outlines that swap to make
     the line "boil", eyes, a mouth, and thinking dots. */
  const SCRIB_SVG = `<svg viewBox="0 0 72 72" class="scrib__svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <g class="boil boil--a"><path d="M15 44c-4-14 4-29 20-30s24 11 22 25-10 19-21 19-17-4-21-14z" fill="var(--critter)"/><path d="M33 14c0-5 3-8 7-6"/></g>
    <g class="boil boil--b"><path d="M16 43c-3-15 5-28 19-29s25 10 22 26-11 18-22 18-16-5-19-15z" fill="var(--critter)"/><path d="M34 14c-1-5 3-8 7-5"/></g>
    <path class="scrib__feet" d="M28 58l-2 7M44 58l2 7"/>
    <g class="scrib__eyes"><circle cx="29" cy="36" r="2.3" fill="currentColor" stroke="none"/><circle cx="42" cy="36" r="2.3" fill="currentColor" stroke="none"/></g>
    <path class="scrib__mouth" d="M31 44q4.5 3.5 9 0"/>
    <g class="scrib__dots" fill="currentColor" stroke="none"><circle cx="58" cy="16" r="1.8"/><circle cx="63" cy="10" r="2.3"/><circle cx="69" cy="3" r="2.8"/></g>
  </svg>`;

  /* ===== state ===== */
  const brands = WB.BRANDS;
  let brandId = store.get('brand') || brands[0].id;
  if (!brands.some((b) => b.id === brandId)) brandId = brands[0].id;
  const brand = () => brands.find((b) => b.id === brandId);
  const isFull = () => brand().full;
  let B = null;                 // the current brand's board, persisted
  const sel = new Set();        // ids of cards being pointed at, in the order they were picked
  let V = { x: 0, y: 0, z: 1 }; // the view: screen = world * z + (x, y)
  let busy = false;

  const FILE_COUNT = WH.FILES.length;
  const DRAFT = WB.rules().find((f) => f.draft);   // the rule with a draft waiting (checks-before-posting, v8)
  const DRAFT_NAME = DRAFT.name.replace(/\.md$/, '');
  const olioCards = () => {
    const f = (n) => fileByName(n).id;
    return [
      { id: 'c1', type: 'overview', x: -170, y: -170 },
      { id: 'c2', type: 'adsChart', x: 250, y: -210 },
      { id: 'c3', type: 'sku', x: -520, y: -150 },
      { id: 'c4', type: 'asset', x: -480, y: 250, args: { fileId: f('oven-flame.jpg') } },
      { id: 'c5', type: 'asset', x: -230, y: 300, args: { fileId: f('pepperoni-slice-pull.jpg') } },
      { id: 'c6', type: 'asset', x: 290, y: 200, args: { fileId: f('storefront-night.jpg') } },
    ];
  };
  function freshBoard(b) {
    return {
      v: 2, cards: b.full ? olioCards() : [], setup: !!b.full, seq: 10,
      learn: { mode: 'review', decided: {} },
      flags: { procOn: true, draft: 'waiting', launch: 'pending', approved: {}, newRules: [], invites: [], diff: false },
      refsAdded: [], changes: [],
    };
  }
  function load() {
    const saved = store.get('b:' + brandId);
    B = saved && saved.v === 2 ? saved : freshBoard(brand());
    delete B.view;   // older saves kept the view; it isn't restored any more
    sel.clear();
  }
  let saveT = 0;
  function save(now) {
    clearTimeout(saveT);
    const run = () => { store.set('b:' + brandId, B); store.set('brand', brandId); };
    if (now) run(); else saveT = setTimeout(run, 250);
  }
  const getCard = (id) => B.cards.find((c) => c.id === id);
  const selCards = () => [...sel].map(getCard).filter(Boolean);
  const nextId = () => 'c' + (++B.seq);
  const logChange = (what) => B.changes.unshift([WH.USER.name[0], `${WH.USER.name} ${what}`, 'now']);

  /* ===== DOM ===== */
  const viewport = $('#viewport'), gridEl = $('#grid'), world = $('#world'), cardsEl = $('#cards'), linksEl = $('#links');
  const lassoEl = $('#lasso'), emptyEl = $('#empty'), fitBtn = $('#fitBtn');
  const input = $('#ask'), pill = $('#pill'), pointingEl = $('#pointing'), micBtn = $('#mic'), sendBtn = $('#send'), waveEl = $('#wave'), suggestEl = $('#suggest');
  const scribEl = $('#scrib'), refsEl = $('#refs'), liveEl = $('#live');
  micBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`;
  sendBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`;
  $('#lassoBtn').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2.5 3"><path d="M5 9c0-3.5 3.5-5.5 8-5.5S20 6 20 9s-3 5-8 5c-2 0-3.5-.4-4.5-1"/></svg><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="lasso__tail"><path d="M7.5 13c-2 1-2 4 0 5s1.5 3-.5 3.5"/></svg>`;

  /* ================= cards ================= */
  const fileImg = (c) => { const f = c.args && c.args.fileId && fileById(c.args.fileId); return f && f.img ? up(f.img) : null; };
  const thumb = (f, cls = '') => `<button type="button" class="th ${cls}" data-act="pull" data-arg="${f.id}" aria-label="Put ${h(nice(f.name))} on the board">${IMG(up(f.img))}${f.duration ? `<span class="th__dur">${f.duration}</span>` : ''}${f.roas ? `<span class="th__dur">${f.roas}</span>` : ''}</button>`;
  const tag = (t, kind = '') => `<span class="tag${kind ? ' tag--' + kind : ''}">${h(t)}</span>`;
  const md = (s) => s.split('\n').map((l) => {
    if (/^# /.test(l)) return '';
    if (/^## /.test(l)) return `<h4>${h(l.slice(3))}</h4>`;
    if (/^- /.test(l)) return `<li>${h(l.slice(2))}</li>`;
    if (/^\d+\. /.test(l)) return `<li>${h(l.replace(/^\d+\. /, ''))}</li>`;
    return l.trim() ? `<p>${h(l)}</p>` : '';
  }).join('').replace(/(<li>.*?<\/li>)+/g, (m) => `<ul>${m}</ul>`);
  const brandVars = (b) => `--g:${b.ground};--i:${b.ink}`;
  const logoBlock = (cls = '') => { const b = brand(); return `<span class="logo ${cls}" style="${brandVars(b)}"><b>${h(b.mono)}</b></span>`; };
  const copyRow = (text, label = 'Copy') => `<div class="copyrow"><span class="copyrow__t">${h(text)}</span><button type="button" class="btn" data-act="copy" data-arg="${h(text)}">${label}</button></div>`;
  const loop = (step) => `<ol class="loop" aria-label="The loop">${['Start at Warehouse', 'Make with Sloosh', 'Teach it back'].map((t, i) => `<li class="${i < step ? 'is-done' : i === step ? 'is-on' : ''}">${t}</li>`).join('')}</ol>`;
  const POINT_SUGGEST = ['What is this?', 'Make a flyer from this', 'Teach it back'];

  /* Each card type, in one place: width, icon (shelf types read theirs from WB.SHELVES), the picture its
     chip shows, what to answer when it's pointed at with no keyword (follow), its suggestions and
     what the fake voice says about it, and whether it shows shared state (live) and so refreshes when
     that changes. */
  const CARD = {
    overview: {
      w: 340, icon: 'home', follow: 'learnings',
      eyebrow: () => 'Warehouse', title: () => brand().name,
      body: () => {
        const b = brand();
        const shelves = WB.SHELVES.map((s) => ({ ...s, n: WB.countFor(s.count, b) }));
        return `<div class="ov"><div class="ov__id">${logoBlock('logo--lg')}<div><p class="strong">${b.full ? `${FILE_COUNT} things on 9 shelves` : `Read once · ${shelves.reduce((a, s) => a + s.n, 0)} things`}</p><p class="muted xs">${b.org ? h(b.org) + ' · ' : ''}${h(b.site)} · Brand ID ${h(b.brandId)}</p></div></div>
          <div class="shelves">${shelves.map((s) => `<button type="button" class="shelf" data-act="open" data-arg="${s.id}" data-q="${h(s.ask)}"><span class="shelf__ic">${ic(s.icon)}</span><span class="shelf__n">${s.name}</span><span class="shelf__c">${s.n}</span></button>`).join('')}</div>
          ${loop(0)}</div>`;
      },
    },
    adsChart: {
      w: 320, icon: 'ads', follow: 'ads',
      suggest: ['Which did best?', 'Make a flyer like the winners', 'Teach it back'], said: 'which of these did best last month',
      eyebrow: () => 'Ads · last 30 days', title: () => 'Return on ad spend',
      body: () => {
        const ads = WB.adsByRoas(), max = parseFloat(ads[0].roas);
        return `<div class="bars" role="img" aria-label="Return on ad spend for ${ads.length} ads, best ${ads[0].roas}">${ads.map((f) => `<div class="bar${f.tags.includes('winner') ? ' is-win' : ''}"><span class="bar__l">${h(nice(f.name))}</span><span class="bar__t"><i style="width:${(parseFloat(f.roas) / max * 100).toFixed(0)}%"></i></span><span class="bar__v">${f.roas}</span></div>`).join('')}</div>
          <p class="xs muted">Dark bars are winners. The AI learns from these first.</p>`;
      },
    },
    sku: {
      w: 260, img: () => WB.SKU.img, follow: { type: 'category', say: 'We’re mid-pack on price.' },
      suggest: ['How do we compare on price?', 'Make a flyer for the weekend', 'Teach it back'], said: 'make a flyer for the weekend with this',
      eyebrow: () => 'SKU', title: () => WB.SKU.name,
      body: () => { const s = WB.SKU; return `<div class="sku">${IMG(s.img)}<div class="sku__row"><b class="sku__p">₹${s.price}</b><span class="tag tag--up">${s.delta} this week</span></div><p class="xs muted">${s.week.toLocaleString('en-IN')} sold this week · hero shot is a Good example</p></div>`; },
    },
    asset: {
      w: 220, img: fileImg, live: true,
      eyebrow: (c) => { const f = fileById(c.args.fileId); return f ? WB.shelfOf(f).name : 'Asset'; },
      title: (c) => nice((fileById(c.args.fileId) || { name: 'Missing' }).name),
      body: (c) => {
        const f = fileById(c.args.fileId); if (!f) return '<p class="muted">This file is gone.</p>';
        const tags = [...f.tags.filter((t) => t !== 'social' && t !== 'product'), f.status === 'waiting' && !B.flags.approved[f.id] ? 'waiting' : '', f.rights === 'no-ai' ? 'No AI use' : ''].filter(Boolean);
        if (!f.img) return `<div class="doc">${md((f.text || '').split('\n').slice(0, 8).join('\n'))}</div><p class="xs muted">${h(f.source)}</p>`;
        return `<div class="asset">${IMG(up(f.img), nice(f.name))}${f.duration ? `<span class="th__dur">${f.duration}</span>` : ''}</div>
          <p class="xs muted">${h(f.source)}${f.roas ? ` · ROAS ${f.roas}` : ''}</p>${tags.length ? `<div class="tags">${tags.map((t) => tag(t, /bad/.test(t) ? 'bad' : /good|winner/.test(t) ? 'good' : /waiting/.test(t) ? 'wait' : '')).join('')}</div>` : ''}`;
      },
    },
    doc: {
      w: 320, icon: 'doc',
      eyebrow: (c) => { const f = fileById(c.args.fileId); return f && f.ver ? `Rule · v${f.ver}` : 'Document'; },
      title: (c) => nice(fileById(c.args.fileId).name),
      body: (c) => { const f = fileById(c.args.fileId); return `<div class="doc card__scroll">${md(f.text || '')}</div><p class="xs muted">${h(f.source)}</p>`; },
    },
    brandkit: {
      w: 360, follow: 'voice',
      eyebrow: () => 'Brand kit', title: () => 'Logo, colours and type',
      body: () => {
        const b = WH.BRAND, word = b.name.split(' ')[0];
        return `<div class="kit"><div class="kit__logos" style="${brandVars(brand())}">${['', 'logo--rev', 'logo--mark'].map((v) => `<span class="kitlogo ${v}"><b>${v === 'logo--mark' ? word[0] : word}</b></span>`).join('')}</div>
          <div class="swatches">${b.palette.map((p) => `<div class="sw"><i style="background:${p.hex}"></i><span class="xs">${p.name}</span><span class="xs muted">${p.hex}</span></div>`).join('')}</div>
          <div class="type">${b.fonts.map((f) => `<div><b class="type__a">Aa</b><span class="xs"><b>${f.name}</b> · ${f.use}</span></div>`).join('')}</div>
          <p class="sm">Warm, loud, a little cheeky. One pizza, shot from above, on dough-coloured paper.</p>
          <p class="xs muted eyeline">Characters</p><div class="row3">${b.characters.map((x) => `<figure>${IMG(up(x.img))}<figcaption class="xs">${x.name}</figcaption></figure>`).join('')}</div></div>`;
      },
    },
    ads: {
      w: 360, follow: 'make',
      eyebrow: () => 'Ads · 12', title: () => 'What did best',
      body: () => {
        const ads = WB.adsByRoas(), last = ads[ads.length - 1];
        const win = ads.filter((f) => f.tags.includes('winner'));
        return `<div class="grid2">${win.map((f) => thumb(f, 'th--win')).join('')}</div>
          <p class="sm"><b>${win.length} winners</b>, all ≥ 2.9×. Each has one pizza, one price, one line. The weakest (${nice(last.name)}, ${last.roas}) had three offers.</p>`;
      },
    },
    images: {
      w: 380, live: true,
      eyebrow: () => 'Images', title: (c) => c.args && c.args.filter ? `Images: “${c.args.filter}”` : 'Images',
      body: (c) => {
        let list = WB.by(WB.shelf('images').pick);
        const q = c.args && c.args.filter;
        const hit = q ? list.filter((f) => q.split(' ').some((w) => f.name.includes(w) || f.tags.join(' ').includes(w))) : [];
        if (hit.length) list = hit;
        const waiting = WB.by((f) => f.status === 'waiting' && !B.flags.approved[f.id]);
        const good = list.filter((f) => f.tags.includes('good example')).length;
        return `<p class="xs muted">${plural(list.length, 'picture')}${good ? ` · ${good} good examples` : ''}</p><div class="grid3">${list.slice(0, 9).map((f) => thumb(f, f.tags.includes('good example') ? 'th--good' : f.tags.includes('bad example') ? 'th--bad' : '')).join('')}</div>
          ${waiting.length ? `<div class="wait"><p class="sm"><b>${plural(waiting.length, 'picture')} added through Claude</b> wait for an owner.</p>${waiting.map((f) => `<div class="wait__row">${IMG(up(f.img))}<span class="xs grow">${h(nice(f.name))}</span><button type="button" class="btn" data-act="approveFile" data-arg="${f.id}">Approve</button></div>`).join('')}</div>` : ''}`;
      },
    },
    videos: {
      w: 380,
      eyebrow: () => 'Videos · 8', title: () => 'Reels and films',
      body: () => `<div class="grid3">${WB.by(WB.shelf('videos').pick).map((f) => thumb(f, 'th--vid')).join('')}</div><p class="xs muted">The cheese pull is in the first second of every winner.</p>`,
    },
    voice: {
      w: 340,
      eyebrow: () => 'Voice', title: () => 'How Olio sounds',
      body: (c) => {
        const use = fileByName('words-we-use.md').text.split('\n').pop().split(' · ');
        const avoid = fileByName('words-we-avoid.md').text.split('\n').pop().split(' · ');
        const vo = WB.by((f) => f.kind === 'audio');
        const playing = c.args && c.args.playing;
        return `<p class="sm">Like the friend who always knows where to eat: warm, quick, a bit cheeky, never snobbish.</p>
          <p class="xs muted eyeline">Words we use</p><div class="tags">${use.slice(0, 7).map((w) => tag(w, 'good')).join('')}</div>
          <p class="xs muted eyeline">Words we avoid</p><div class="tags">${avoid.slice(0, 6).map((w) => tag(w, 'bad')).join('')}</div>
          <p class="quote">“Friday called. It wants two large pizzas.”</p>
          <div class="vo">${vo.map((f) => `<div class="vo__row${playing === f.id ? ' is-playing' : ''}"><button type="button" class="vo__play" data-act="play" data-arg="${f.id}" aria-label="${playing === f.id ? 'Stop' : 'Play'} ${h(nice(f.name))}">${ic(playing === f.id ? 'pause' : 'play')}</button><span class="xs grow">${h(nice(f.name))}</span><span class="vo__track"><i></i></span><span class="xs muted">${f.duration}</span></div>`).join('')}</div>`;
      },
    },
    category: {
      w: 360,
      eyebrow: () => 'Category', title: (c) => (c.args && c.args.focus === 'price' ? 'How the price compares' : 'Who else is in the category'),
      body: (c) => {
        const comp = WB.by((f) => WB.shelf('category').pick(f) && f.kind === 'link');
        const max = Math.max(...WB.SKU.rivals.map((r) => r[1]));
        const price = `<p class="xs muted eyeline">Large margherita</p><div class="bars bars--sm">${WB.SKU.rivals.map(([n, p]) => `<div class="bar${n === WH.BRAND.name ? ' is-win' : ''}"><span class="bar__l">${n}</span><span class="bar__t"><i style="width:${(p / max * 100).toFixed(0)}%"></i></span><span class="bar__v">₹${p}</span></div>`).join('')}</div>`;
        const who = `<div class="comp">${comp.map((f) => `<div class="comp__row">${IMG(up(f.img))}<span class="sm grow"><b>${h(f.name)}</b><br><span class="xs muted">${h(f.url)}</span></span></div>`).join('')}</div>`;
        return `<div class="note-inline">${tag('Search only')}<span class="xs muted">People can search this shelf. Claude and ChatGPT don’t load it.</span></div>
          ${c.args && c.args.focus === 'price' ? price + who : who + price}
          <p class="sm"><b>The gap:</b> nobody in the category shows the oven or the fire.</p>`;
      },
    },
    inspiration: {
      w: 380,
      eyebrow: () => 'Inspiration', title: () => 'Moodboards',
      body: () => `<div class="boards">${WB.by((f) => f.kind === 'board').map((f) => `<div class="mb"><div class="mb__pics">${f.pics.slice(0, 4).map((p) => IMG(up(p))).join('')}</div><p class="sm"><b>${h(f.name)}</b></p><p class="xs muted">${h(f.mood)}</p></div>`).join('')}</div>`,
    },
    learnings: {
      w: 380, live: true, follow: 'reviews',
      eyebrow: () => 'Learnings · last night, 02:00', title: () => 'What I learned from your changes',
      body: () => learnBlock() + `<div class="learn__foot"><span class="xs muted">Customer reviews: 22 new yesterday, 4 need a reply.</span><button type="button" class="btn" data-act="open" data-arg="reviews" data-q="Show me the customer reviews">Reviews</button></div>`,
    },
    reviews: {
      w: 360, icon: 'learnings', live: true, follow: 'learnings',
      eyebrow: () => 'Learnings · customer reviews', title: () => 'What customers say',
      body: () => {
        const rv = WB.by((f) => f.kind === 'review');
        const n = (s) => rv.filter((x) => x.proc === s).length;
        const on = B.flags.procOn;
        const shown = rv.filter((x) => x.fields).slice(0, 4);
        return `<div class="proc"><span class="sm"><b>${on ? 'Reading new reviews' : 'Paused'}</b> <span class="muted">${on ? '· each within a minute' : '· new ones wait unread'}</span></span><button type="button" class="btn" data-act="procToggle">${on ? 'Pause' : 'Resume'}</button></div>
          <div class="stats">${[['Read', n('processed')], ['Reading', on ? n('processing') : 0], ['Skipped', n('skipped')], ['Failed', n('failed')]].map(([l, v]) => `<div><b>${v}</b><span class="xs muted">${l}</span></div>`).join('')}</div>
          <ul class="rev">${shown.map((x) => `<li>${tag(x.fields.sentiment, x.fields.sentiment === 'positive' ? 'good' : x.fields.sentiment === 'negative' ? 'bad' : '')}<span class="sm">${h(x.text)}</span></li>`).join('')}</ul>
          <p class="xs muted">A report lands every day at 18:00. Top issue: late delivery after 10 pm.</p>`;
      },
    },
    playbook: {
      w: 390, live: true, follow: 'versions',
      eyebrow: () => 'Playbook · board rules', title: () => 'What the AI reads first',
      body: () => {
        const fl = B.flags;
        const rows = WB.rules().map((f) => {
          let st = tag(`v${f.ver}`), extra = '';
          if (f.draft) {
            if (fl.draft === 'approved') st = tag(`v${f.draft.ver} · just approved`, 'good');
            else if (fl.draft === 'waiting') {
              st = tag(`Draft v${f.draft.ver} waits`, 'wait');
              extra = `<div class="draft"><p class="xs">${h(f.draft.by)} saved v${f.draft.ver}. The AI still reads v${f.ver}.</p>${fl.diff ? `<p class="diff">+ ${h(f.draft.text.split('\n').pop().replace(/^- /, ''))}</p>` : ''}<div class="acts"><button type="button" class="btn btn--ghost" data-act="diff">${fl.diff ? 'Hide changes' : 'See changes'}</button><button type="button" class="btn btn--ghost" data-act="draft" data-arg="discarded">Discard</button><button type="button" class="btn btn--ink" data-act="draft" data-arg="approved">Approve v${f.draft.ver}</button></div></div>`;
            }
          }
          if (f.status === 'pending') {
            if (fl.launch === 'pending') { st = tag('Not approved', 'wait'); extra = `<div class="draft"><p class="xs">${h(f.source)}. Skipped until an owner approves.</p><div class="acts"><button type="button" class="btn btn--ghost" data-act="launch" data-arg="rejected">Reject</button><button type="button" class="btn btn--ink" data-act="launch" data-arg="approved">Approve</button></div></div>`; } else st = tag(fl.launch === 'approved' ? 'Approved' : 'Rejected', fl.launch === 'approved' ? 'good' : 'bad');
          }
          return `<li><div class="rule"><button type="button" class="rule__n" data-act="pullDoc" data-arg="${f.id}">${f.pin ? '★ ' : ''}${h(nice(f.name))}</button>${st}<span class="xs muted">${f.applies === 'all' ? 'whole brand' : h(f.applies || '')}</span></div>${extra}</li>`;
        });
        const added = fl.newRules.map((r) => `<li><div class="rule"><span class="rule__n">${h(r)}</span>${tag('Not approved', 'wait')}<span class="xs muted">added just now</span></div></li>`);
        return `<ul class="rules">${rows.join('')}${added.join('')}</ul><p class="xs muted">To add one, say “add a rule: …”. Notes need no approval.</p>`;
      },
    },
    versions: {
      w: 340, icon: 'history', live: true,
      eyebrow: () => 'History', title: () => 'Versions and changes',
      body: () => {
        const d = B.flags.draft, v = DRAFT.ver;
        const vers = [`v${DRAFT.draft.ver} ${d === 'approved' ? 'live' : d === 'waiting' ? 'draft' : 'discarded'}`, `v${v}`, `v${v - 1}`, `v${v - 2}`, '…', 'v1'];
        return `<ul class="hist">${[...B.changes, ...WH.CHANGES].slice(0, 8).map(([who, what, when]) => `<li><span class="av">${h(who)}</span><span class="sm grow">${h(what)}</span><span class="xs muted">${h(when)}</span></li>`).join('')}</ul>
          <p class="xs muted eyeline">${h(DRAFT_NAME)}</p><div class="tags">${vers.map((x, i) => tag(x, i === 0 && d === 'waiting' ? 'wait' : '')).join('')}</div>`;
      },
    },
    make: {
      w: 460, img: (c) => c.args.pics[0],
      eyebrow: () => 'Make with Sloosh', title: (c) => c.args.brief,
      body: (c) => {
        const a = c.args, b = brand();
        return `<p class="xs muted">Built from the Brand kit, ${WB.rules().length} rules and the 4 winning ads.</p>
          <div class="vars" style="${brandVars(b)}">${WB.VARIANTS.map((v, i) => `<figure class="var var--${v.fx}${a.kept === v.k ? ' is-kept' : ''}"><div class="var__pic">${IMG(a.pics[i % a.pics.length])}<span class="var__head">${h(a.head)}</span><span class="var__sub">${h(a.sub)}</span><span class="var__logo">${h(b.name.split(' ')[0])}</span></div>
            <figcaption><span class="xs"><b>${v.k}</b> ${v.name}</span>${a.kept === v.k ? tag('Kept', 'good') : `<button type="button" class="btn${a.kept ? ' btn--ghost' : ''}" data-act="keep" data-arg="${v.k}">Keep</button>`}</figcaption></figure>`).join('')}</div>
          ${loop(a.kept ? 3 : 1)}${a.kept ? `<p class="xs muted">Taught back: it’s in References now, and tonight’s learnings will use it.</p>` : '<p class="xs muted">Keep one to teach it back.</p>'}`;
      },
    },
    connect: {
      w: 360, icon: 'plug', follow: 'readme',
      eyebrow: () => 'Use it anywhere', title: () => 'Connect Claude or ChatGPT',
      body: (c) => {
        const t = (c.args && c.args.tab) || 'claude', st = (c.args && c.args.state) || 'idle';
        const app = t === 'claude' ? 'Claude' : 'ChatGPT';
        return `<div class="tabs" role="tablist">${[['claude', 'Claude'], ['chatgpt', 'ChatGPT']].map(([id, n]) => `<button type="button" role="tab" class="tab" aria-selected="${id === t}" data-act="connTab" data-arg="${id}">${n}</button>`).join('')}</div>
          <ol class="steps"><li><p class="sm"><b>Copy the MCP link</b></p>${copyRow(WB.MCP)}</li><li><p class="sm"><b>In ${app}, open ${t === 'claude' ? 'Settings › Connectors › Add custom connector' : 'Settings › Connectors › Create'}</b></p><p class="xs muted">Paste the link and save.</p></li>
          <li>${st === 'ok' ? `<p class="sm ok">${app} is connected. It reads the whole Warehouse.</p>` : `<button type="button" class="btn btn--ink" data-act="connCheck"${st === 'checking' ? ' disabled' : ''}>${st === 'checking' ? 'Checking…' : 'Check the connection'}</button>`}</li></ol>
          <div class="learn__foot"><span class="xs muted">Claude and ChatGPT read the README first.</span><button type="button" class="btn" data-act="readme">README</button></div>`;
      },
    },
    readme: {
      w: 400, icon: 'doc',
      eyebrow: () => 'README · read first', title: () => `${brand().name}’s Warehouse`,
      body: () => `${copyRow(WB.MCP, 'Copy MCP link')}<div class="doc card__scroll">${md(WH.README.replace(/seven folders/g, 'nine shelves'))}</div>`,
    },
    people: {
      w: 360, icon: 'team',
      eyebrow: () => 'Settings · people', title: () => 'Who can open this board',
      body: () => `<ul class="ppl">${[...WH.TEAM, ...B.flags.invites.map((e) => ({ email: e, role: 'editor', invited: true }))].map((m) => `<li><span class="av">${h((m.name || m.email)[0].toUpperCase())}</span><span class="sm grow"><b>${h(m.name || m.email)}</b>${m.you ? ' (you)' : ''}<br><span class="xs muted">${m.invited ? 'Invited' : h(m.email)}</span></span><span class="xs muted">${WH.ROLES[m.role]}</span></li>`).join('')}</ul>
        <div class="invite"><label class="sr" for="inv-${B.seq}">Email to invite</label><input id="inv-${B.seq}" class="field" type="email" placeholder="name@oliopizza.com" data-nodrag><button type="button" class="btn btn--ink" data-act="invite">Invite</button></div>
        <p class="xs muted"><b>ShopOS ID</b> opens all ${brands.length} brands. <b>Brand ID</b> ${h(brand().brandId)} opens ${h(brand().name)} only.</p>`,
    },
    search: {
      w: 340, icon: 'search',
      eyebrow: () => 'Here’s what I found', title: (c) => `“${c.args.q}”`,
      body: (c) => `<ul class="hits">${c.args.ids.map((id) => { const f = fileById(id); const sh = WB.shelfOf(f); return `<li><button type="button" class="hit" data-act="${f.img ? 'pull' : 'pullDoc'}" data-arg="${f.id}">${f.img ? IMG(up(f.img)) : `<span class="hit__ic">${ic(sh.icon)}</span>`}<span class="grow"><span class="sm"><b>${h(nice(f.name))}</b></span><br><span class="xs muted">${sh.name}${sh.searchOnly ? ' · search only' : ''} · ${h(f.source)}</span></span></button></li>`; }).join('')}</ul>`,
    },
    nothing: {
      w: 300,
      eyebrow: () => 'Nothing yet', title: (c) => c.args.title || 'Nothing here',
      body: (c) => `<div class="nothing">${illus('nothingHere', 'illus--md', '')}<p class="sm">${h(c.args.text)}</p>${c.args.setup ? '<button type="button" class="btn btn--lg btn--ink" data-act="setup">Read the brand</button>' : ''}</div>`,
    },
    note: {
      w: 300,
      eyebrow: (c) => c.args.eyebrow || 'Answer', title: (c) => c.args.title,
      body: (c) => `<p class="sm">${h(c.args.text)}</p>${c.args.teach ? '<button type="button" class="btn" data-act="teach">Teach it back</button>' : ''}`,
    },
    about: {
      w: 320, img: fileImg, live: true,
      eyebrow: () => 'About this', title: (c) => nice(fileById(c.args.fileId).name),
      body: (c) => {
        const f = fileById(c.args.fileId);
        const boards = WB.by((x) => x.kind === 'board' && x.pics.some((p) => p === f.img)).map((x) => x.name);
        const lines = [
          `On the ${WB.shelfOf(f).name} shelf, from ${f.source}.`,
          f.tags.includes('good example') ? 'Marked Good example: the AI looks at it before making a new picture.' : '',
          f.tags.includes('bad example') ? 'Marked Bad example: the AI avoids this look.' : '',
          f.rights === 'no-ai' ? 'Licensed: kept here, never given to the AI.' : '',
          f.status === 'waiting' && !B.flags.approved[f.id] ? 'Added through Claude. Waits for an owner.' : '',
          boards.length ? `In ${boards.length > 1 ? 'the moodboards' : 'the moodboard'} ${boards.join(' and ')}.` : '',
          f.roas ? `Returned ${f.roas} on spend.` : '',
        ].filter(Boolean);
        return `<ul class="bul">${lines.map((l) => `<li class="sm">${h(l)}</li>`).join('')}</ul><button type="button" class="btn" data-act="teach">Teach it back</button>`;
      },
    },
    source: {
      w: 230, icon: 'globe',
      eyebrow: () => 'Set-up', title: (c) => WB.SOURCES.find((s) => s.id === c.args.src).name,
      body: (c) => {
        const s = WB.SOURCES.find((x) => x.id === c.args.src);
        return `<div class="src"><span class="src__mark">${MARK[s.id] || ''}</span>${c.args.state === 'done' ? `<ul class="src__finds">${s.finds.map(([sh, n]) => `<li class="xs"><b>${Math.max(1, WB.countFor(n, brand()))}</b> to ${sh}</li>`).join('')}</ul>` : '<p class="xs shimmer">Reading…</p>'}</div>`;
      },
    },
    ref: {
      w: 260, img: (c) => c.args.img || fileImg(c),
      eyebrow: (c) => `From memory · ${c.args.kind}`, title: (c) => c.args.title,
      body: (c) => {
        const f = c.args.fileId && fileById(c.args.fileId);
        if (c.args.img) return `<div class="asset">${IMG(c.args.img)}</div><p class="xs muted">${h(c.args.sub)}</p>`;
        if (f && f.text) return `<div class="doc card__scroll">${md(f.text)}</div>`;
        return `<p class="sm">${h(c.args.text || c.args.sub)}</p>`;
      },
    },
    shelfLite: {
      w: 300,
      eyebrow: (c) => c.args.shelf, title: (c) => `${brand().name} · ${c.args.shelf}`,
      body: (c) => `<div class="nothing">${illus('nothingHere', 'illus--sm', '')}<p class="sm">${c.args.n} things were filed here by set-up. This demo fills Olio Pizza in full; switch brands top-left to see it.</p></div>`,
    },
  };
  const cardIcon = (t) => CARD[t].icon || (WB.shelf(t) || {}).icon || 'doc';

  /* The learning loop block, shared by the Learnings card and the References panel. */
  function learnItems() {
    return [...WB.NIGHTLY, ...WB.NOTES_FROM_CLAUDE.map((p) => ({ id: 'n-' + p.id, title: p.title.replace(/[“”]/g, ''), text: p.text, from: `Claude, ${p.by}`, conf: null }))];
  }
  function learnBlock() {
    const L = B.learn, auto = L.mode === 'auto';
    return `<div class="sw2" role="radiogroup" aria-label="New learnings"><button type="button" role="radio" aria-checked="${auto}" data-act="learnMode" data-arg="auto">Auto-apply</button><button type="button" role="radio" aria-checked="${!auto}" data-act="learnMode" data-arg="review">Review each</button></div>
      <ul class="learn">${learnItems().map((n) => {
        const d = auto ? 'applied' : L.decided[n.id];
        return `<li class="${d ? 'is-' + d : ''}"><div class="grow"><p class="sm"><b>${h(n.title)}</b></p><p class="xs muted">${h(n.from)}${n.conf ? ` · ${Math.round(n.conf * 100)}% sure` : ''}</p></div>${d ? tag(d === 'applied' ? (auto ? 'Applied at 02:00' : 'Applied') : 'Skipped', d === 'applied' ? 'good' : '') : `<span class="acts"><button type="button" class="btn btn--ghost" data-act="learn" data-arg="${n.id}|skipped">Skip</button><button type="button" class="btn btn--ink" data-act="learn" data-arg="${n.id}|applied">Apply</button></span>`}</li>`;
      }).join('')}</ul>`;
  }

  /* ----- a card's element, and the sizes of all of them (kept by one ResizeObserver) ----- */
  const els = new Map();     // card id → element
  const sizes = new Map();   // card id → { w, h }, layout size (unaffected by zoom)
  const ro = new ResizeObserver((entries) => {
    entries.forEach((e) => { const b = e.borderBoxSize && e.borderBoxSize[0]; if (b) sizes.set(e.target.dataset.id, { w: b.inlineSize, h: b.blockSize }); });
    drawLinksSoon();
  });
  const elOf = (id) => els.get(id);
  const rectOf = (c) => ({ x: c.x, y: c.y, ...(sizes.get(c.id) || { w: CARD[c.type].w, h: 240 }) });
  const cardTitle = (c) => CARD[c.type].title(c);
  function cardInner(c) {
    const def = CARD[c.type];
    return `<header class="card__h"><span class="card__eb">${h(def.eyebrow(c))}</span><h3 class="card__t">${h(def.title(c))}</h3>
      <button type="button" class="card__x" data-act="remove" aria-label="Take ${h(def.title(c))} off the board">${X_SVG}</button></header>
      ${c.q ? `<p class="card__q">${h(c.q)}</p>` : ''}<div class="card__b">${def.body(c)}</div>`;
  }
  // write new HTML into an element only if it changed, keeping focus on the same control
  function patch(el, html) {
    if (el._html === html) return false;
    const f = document.activeElement && el.contains(document.activeElement) ? document.activeElement : null;
    const key = f && f.dataset && f.dataset.act ? `[data-act="${f.dataset.act}"]${f.dataset.arg ? `[data-arg="${CSS.escape(f.dataset.arg)}"]` : ''}` : null;
    el.innerHTML = html; el._html = html;
    if (key) (el.querySelector(key) || el.closest('[tabindex]') || el).focus({ preventScroll: true });
    return true;
  }
  // mount a card; hidden ones are measured before they're placed and shown
  function mountCard(c, { hidden = false } = {}) {
    const el = document.createElement('article');
    el.className = `card card--${c.type}${hidden ? ' is-measuring' : ''}`;
    el.dataset.id = c.id;
    el.tabIndex = 0;
    el.setAttribute('aria-label', cardTitle(c));
    el.style.left = c.x + 'px'; el.style.top = c.y + 'px'; el.style.width = CARD[c.type].w + 'px';
    patch(el, cardInner(c));
    cardsEl.appendChild(el);
    els.set(c.id, el);
    sizes.set(c.id, { w: el.offsetWidth, h: el.offsetHeight });   // one read at mount; the observer keeps it fresh after
    ro.observe(el);
    return el;
  }
  function showCard(c, landing = true) {
    const el = elOf(c.id);
    el.style.left = c.x + 'px'; el.style.top = c.y + 'px';
    el.classList.remove('is-measuring');
    if (landing && !REDUCED.matches) { el.classList.add('is-landing'); el.addEventListener('animationend', () => el.classList.remove('is-landing'), { once: true }); }
  }
  function unmountCard(id) {
    const el = elOf(id); if (!el) return;
    ro.unobserve(el); el.remove(); els.delete(id); sizes.delete(id); marked.delete(id);
  }
  function refreshCard(c) {
    const el = elOf(c.id); if (!el) return;
    if (!patch(el, cardInner(c))) return;
    el.setAttribute('aria-label', cardTitle(c));
    if (marked.has(c.id)) markCard(el, marked.get(c.id), false);
  }
  // what an action touched: its own card, the cards that show shared state, the references
  function changed({ card, live, refs } = {}) {
    if (card) refreshCard(card);
    if (live) B.cards.forEach((c) => { if (c !== card && CARD[c.type].live) refreshCard(c); });
    if (refs) renderRefs();
    save();
  }
  function renderCards() {
    [...els.keys()].forEach(unmountCard);
    B.cards.forEach((c) => mountCard(c));
    drawLinks();
    renderEmpty();
  }

  /* ----- the thin lines from an answer back to what was pointed at ----- */
  function linkPath(a, b) {
    let x1, y1, x2, y2, horiz = true;
    if (b.x >= a.x + a.w) { x1 = a.x + a.w; y1 = a.y + Math.min(40, a.h / 2); x2 = b.x; y2 = b.y + Math.min(40, b.h / 2); }
    else if (b.x + b.w <= a.x) { x1 = a.x; y1 = a.y + Math.min(40, a.h / 2); x2 = b.x + b.w; y2 = b.y + Math.min(40, b.h / 2); }
    else { horiz = false; if (b.y >= a.y + a.h) { x1 = a.x + a.w / 2; y1 = a.y + a.h; x2 = b.x + b.w / 2; y2 = b.y; } else { x1 = a.x + a.w / 2; y1 = a.y; x2 = b.x + b.w / 2; y2 = b.y + b.h; } }
    const k = horiz ? Math.max(30, Math.abs(x2 - x1) / 2) : Math.max(30, Math.abs(y2 - y1) / 2);
    const c1 = horiz ? `${x1 + Math.sign(x2 - x1) * k} ${y1}` : `${x1} ${y1 + Math.sign(y2 - y1) * k}`;
    const c2 = horiz ? `${x2 - Math.sign(x2 - x1) * k} ${y2}` : `${x2} ${y2 - Math.sign(y2 - y1) * k}`;
    return { d: `M${x1} ${y1} C${c1} ${c2} ${x2} ${y2}`, x1, y1, x2, y2 };
  }
  let freshLinks = new Set();
  function drawLinks() {
    let out = '';
    B.cards.forEach((c) => (c.from || []).forEach((sid) => {
      const s = getCard(sid); if (!s) return;
      const p = linkPath(rectOf(s), rectOf(c));
      out += `<path class="link${freshLinks.has(c.id) ? ' link--new' : ''}" d="${p.d}" pathLength="1"/><circle class="link__dot" cx="${p.x1}" cy="${p.y1}" r="2.5"/><circle class="link__dot" cx="${p.x2}" cy="${p.y2}" r="2.5"/>`;
    }));
    linksEl.innerHTML = out;
  }
  let linkRaf = 0;
  const drawLinksSoon = () => { if (!linkRaf) linkRaf = requestAnimationFrame(() => { linkRaf = 0; drawLinks(); }); };
  function flashLinks(ids) { freshLinks = new Set(ids); drawLinks(); setTimeout(() => freshLinks.clear(), 900); }

  /* ================= the view ================= */
  let viewRaf = 0, lastG = 0, lastPct = -1;
  const mod = (a, n) => ((a % n) + n) % n;
  function writeView() {
    world.style.transform = `translate(${V.x}px, ${V.y}px) scale(${V.z})`;
    // the dots live on their own oversized layer (inset -64px), nudged by less than one cell
    const g = 24 * V.z * (V.z < 0.5 ? 2 : 1);
    if (g !== lastG) { gridEl.style.backgroundSize = `${g}px ${g}px`; lastG = g; }
    gridEl.style.transform = `translate3d(${mod(V.x + 64, g)}px, ${mod(V.y + 64, g)}px, 0)`;
    const pct = Math.round(V.z * 100);
    if (pct !== lastPct) { fitBtn.textContent = pct + '%'; lastPct = pct; }
  }
  const applyView = () => { if (!viewRaf) viewRaf = requestAnimationFrame(() => { viewRaf = 0; writeView(); }); };
  function zoomAt(sx, sy, f) {
    const z2 = clamp(V.z * f, 0.25, 2);
    const wx = (sx - V.x) / V.z, wy = (sy - V.y) / V.z;
    V = { x: sx - wx * z2, y: sy - wy * z2, z: z2 };
    applyView();
  }
  const toWorld = (sx, sy) => ({ x: (sx - V.x) / V.z, y: (sy - V.y) / V.z });
  // the part of the screen the chrome leaves free; the insets are CSS vars that the media queries set
  const rootStyle = getComputedStyle(document.documentElement);
  const cssPx = (n) => parseFloat(rootStyle.getPropertyValue(n)) || 0;
  const safe = () => { const x = cssPx('--safe-x'); return { l: x, r: innerWidth - x, t: cssPx('--safe-t'), b: innerHeight - cssPx('--safe-b') }; };
  function viewCenter() { const s = safe(); return toWorld((s.l + s.r) / 2, (s.t + s.b) / 2); }
  let anim = 0;
  function animateView(to, ms = 420) {
    cancelAnimationFrame(anim);
    if (REDUCED.matches) { V = to; applyView(); return; }
    const from = { ...V }, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      V = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z: from.z + (to.z - from.z) * e };
      writeView();
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function bbox(rects) {
    const x = Math.min(...rects.map((r) => r.x)), y = Math.min(...rects.map((r) => r.y));
    return { x, y, w: Math.max(...rects.map((r) => r.x + r.w)) - x, h: Math.max(...rects.map((r) => r.y + r.h)) - y };
  }
  const zoomToFit = (r, s = safe()) => Math.min((s.r - s.l - 48) / r.w, (s.b - s.t - 32) / r.h);
  function viewFor(r, maxZ = 1, minZ = 0.2) {
    const s = safe();
    const z = clamp(Math.min(maxZ, zoomToFit(r, s)), minZ, maxZ);
    return { z, x: (s.l + s.r) / 2 - (r.x + r.w / 2) * z, y: (s.t + s.b) / 2 - (r.y + r.h / 2) * z };
  }
  // Fit shows the whole board. On opening, if that would be too small to read, open on the overview
  // card (or the newest card) instead.
  function fit(animated = true) {
    const go = (to) => (animated ? animateView(to) : (V = to, writeView()));
    if (!B.cards.length) return go({ x: innerWidth / 2, y: innerHeight / 2, z: 1 });
    let r = bbox(B.cards.map(rectOf));
    if (!animated && zoomToFit(r) < 0.6) r = rectOf(B.cards.find((c) => c.type === 'overview') || B.cards[B.cards.length - 1]);
    go(viewFor(r));
  }
  function ensureVisible(rects) {
    const r = bbox(rects), s = safe();
    const sx = r.x * V.z + V.x, sy = r.y * V.z + V.y;
    if (sx >= s.l && sy >= s.t && sx + r.w * V.z <= s.r && sy + r.h * V.z <= s.b) return;
    animateView(viewFor(r, V.z, 0.35), 520);
  }

  /* ================= where a card lands ================= */
  // beside the source, to its right and top-aligned (the way studia lands answers), then below, left,
  // further right; with nothing pointed at, in rings around the middle of the view
  function spotFor(targets, w, hgt, prefer) {
    const rects = B.cards.map(rectOf);
    const free = (p, pad = 24) => !rects.some((o) => p.x < o.x + o.w + pad && p.x + w + pad > o.x && p.y < o.y + o.h + pad && p.y + hgt + pad > o.y);
    const tries = [];
    if (targets.length) {
      const b = bbox(targets.map(rectOf));
      if (prefer === 'below') for (let i = 0; i < 12; i++) tries.push({ x: b.x + b.w / 2 - w / 2, y: b.y + b.h + 80 + i * 140 });
      for (let i = 0; i < 14; i++) tries.push({ x: b.x + b.w + 64, y: b.y + i * 60 });
      for (let i = 0; i < 6; i++) tries.push({ x: b.x + i * 80, y: b.y + b.h + 64 });
      for (let i = 0; i < 8; i++) tries.push({ x: b.x - 64 - w, y: b.y + i * 60 });
      for (let i = 0; i < 6; i++) tries.push({ x: b.x + b.w + 64 + (i + 1) * (w / 2 + 40), y: b.y });
    } else {
      const c = viewCenter();
      for (let ring = 0; ring < 8; ring++) for (let a = 0; a < 8; a++) {
        const ang = a / 8 * Math.PI * 2, d = ring * 120;
        tries.push({ x: c.x - w / 2 + Math.cos(ang) * d * 1.4, y: c.y - hgt / 2 + Math.sin(ang) * d });
      }
    }
    return tries.find((p) => free(p)) || tries[0];
  }
  // a new card, mounted hidden and measured, so where it lands (and its glow) uses its real size
  function prepare(spec, from = [], q = '') {
    const c = { id: nextId(), type: spec.type, args: spec.args || {}, x: 0, y: 0, from, q };
    mountCard(c, { hidden: true });
    return { c, size: sizes.get(c.id) };
  }
  function land(c, at, landing = true) {
    c.x = Math.round(at.x); c.y = Math.round(at.y);
    B.cards.push(c);
    showCard(c, landing);
    renderEmpty();
    return c;
  }
  function place(spec, { targets = [], from = targets.map((t) => t.id), q = '', at, prefer } = {}) {
    const { c, size } = prepare(spec, from, q);
    return land(c, at || spotFor(targets, size.w, size.h, prefer));
  }

  /* ================= selection: point at cards ================= */
  // a soft accent loop drawn like a pen around the card, sized from the cached card size (no layout reads);
  // CSS places the SVG 9px outside the card, and the viewBox stretches if the card resizes later
  function seeded(id) { let s = [...id].reduce((a, ch) => a + ch.charCodeAt(0), 7); return () => { s = (s * 9301 + 49297) % 233280; return s / 233280 - 0.5; }; }
  function loopD(w, hgt, id) {
    const j = seeded(id), p = 9, r = 22;
    const x0 = -p, y0 = -p, x1 = w + p, y1 = hgt + p;
    return `M${x0 + r + 14} ${y0 + 2 + j() * 3} C${x0 + w * 0.4} ${y0 - 3 + j() * 4} ${x1 - w * 0.3} ${y0 + 1 + j() * 4} ${x1 - r} ${y0 + j() * 3} Q${x1 + 2} ${y0 - 1} ${x1 + j() * 3} ${y0 + r}
      C${x1 + 3 + j() * 4} ${y0 + hgt * 0.4} ${x1 - 2 + j() * 4} ${y1 - hgt * 0.3} ${x1 + j() * 3} ${y1 - r} Q${x1 + 1} ${y1 + 2} ${x1 - r} ${y1 + j() * 3}
      C${x1 - w * 0.4} ${y1 + 3 + j() * 4} ${x0 + w * 0.3} ${y1 - 1 + j() * 4} ${x0 + r} ${y1 + j() * 3} Q${x0 - 2} ${y1 + 1} ${x0 + j() * 3} ${y1 - r}
      C${x0 - 3 + j() * 4} ${y1 - hgt * 0.4} ${x0 + 2 + j() * 4} ${y0 + hgt * 0.3} ${x0 + 1 + j() * 3} ${y0 + r - 4} Q${x0 + 1} ${y0 - 4} ${x0 + r + 6} ${y0 - 5} L${x0 + r + 46} ${y0 - 9}`;
  }
  const marked = new Map();   // card id → the number its mark shows
  function markCard(el, n, animate) {
    el.querySelectorAll('.mark-loop,.mark-n').forEach((x) => x.remove());
    const { w, h: hgt } = sizes.get(el.dataset.id);
    el.insertAdjacentHTML('beforeend', `<svg class="mark-loop${animate ? ' is-drawing' : ''}" viewBox="-9 -9 ${w + 18} ${hgt + 18}" preserveAspectRatio="none" aria-hidden="true"><path d="${loopD(w, hgt, el.dataset.id)}" pathLength="1"/></svg><span class="mark-n" aria-hidden="true">${n}</span>`);
  }
  function renderSel(changedSel) {
    const order = [...sel];
    marked.forEach((n, id) => {
      if (sel.has(id)) return;
      const el = elOf(id);
      if (el) { el.classList.remove('is-sel'); el.setAttribute('aria-pressed', 'false'); el.querySelectorAll('.mark-loop,.mark-n').forEach((x) => x.remove()); }
      marked.delete(id);
    });
    order.forEach((id, i) => {
      const n = i + 1, el = elOf(id);
      if (!el || marked.get(id) === n) return;
      if (!marked.has(id)) { el.classList.add('is-sel'); el.setAttribute('aria-pressed', 'true'); }
      markCard(el, n, !marked.has(id));
      marked.set(id, n);
    });
    renderPointing();
    if (changedSel && !busy) {
      if (sel.size === 1) say('idle', `Pointing at ${cardTitle(getCard(order[0]))}. Ask away.`);
      else if (sel.size > 1) say('idle', `Pointing at ${sel.size} cards. Ask away.`);
    }
  }
  function pick(id, add) {
    if (add) { sel.has(id) ? sel.delete(id) : sel.add(id); }
    else if (sel.size === 1 && sel.has(id)) sel.clear();
    else { sel.clear(); sel.add(id); }
    renderSel(true);
  }
  function clearSel() { if (!sel.size) return; sel.clear(); renderSel(false); }

  // the chips in the pill: a tiny thumbnail and the number, like the marks on the board
  function chipThumb(c) {
    const img = CARD[c.type].img && CARD[c.type].img(c);
    return img ? `<img src="${img}" alt="">` : `<span class="chip__ic">${ic(cardIcon(c.type))}</span>`;
  }
  function renderPointing() {
    const order = selCards();
    pointingEl.hidden = !order.length;
    pointingEl.innerHTML = order.map((c, i) => `<button type="button" class="chip" data-id="${c.id}" aria-label="Stop pointing at ${h(cardTitle(c))}" title="${h(cardTitle(c))}">${chipThumb(c)}<b>${i + 1}</b></button>`).join('');
    input.placeholder = order.length ? (order.length === 1 ? 'Ask about this…' : `Ask about these ${order.length}…`) : 'Ask, or point at something first';
    updatePill();
  }
  pointingEl.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; sel.delete(b.dataset.id); renderSel(false); input.focus(); });

  /* ================= the scribble agent ================= */
  const SCRIB_KEY = { idle: 'scribbleIdle', thinking: 'scribbleThinking', talking: 'scribbleTalking' };
  scribEl.innerHTML = `<button type="button" class="scrib__body" aria-label="The Warehouse agent. Poke it for a tip."><span class="scrib__art"></span></button><p class="scrib__bubble" role="status" hidden></p>`;
  const scribArt = $('.scrib__art', scribEl), bubbleEl = $('.scrib__bubble', scribEl);
  window.__whScribFail = (img) => { FAILED.add(img.dataset.illus); renderScribArt(); };
  function renderScribArt() {
    const st = scribEl.dataset.state || 'idle';
    let key = SCRIB_KEY[st];
    if (FAILED.has(key)) key = 'scribbleIdle';
    scribEl.classList.toggle('is-svg', FAILED.has(key));
    if (FAILED.has(key)) { if (!scribArt.querySelector('svg')) scribArt.innerHTML = SCRIB_SVG; return; }
    const img = scribArt.querySelector('img');
    if (img && img.dataset.illus === key) return;
    scribArt.innerHTML = `<img src="${ILLUS[key]}" alt="" data-illus="${key}" draggable="false" onerror="__whScribFail(this)">`;
  }
  let bubbleT = 0, talkT = 0;
  function say(state, text, opt = {}) {
    scribEl.dataset.state = state;
    renderScribArt();
    clearTimeout(talkT);
    if (state === 'talking') talkT = setTimeout(() => { scribEl.dataset.state = 'idle'; renderScribArt(); }, 1600);
    if (!text) return;
    clearTimeout(bubbleT);
    bubbleEl.hidden = false;
    bubbleEl.innerHTML = `<span>${h(text)}</span>${opt.act ? ` <button type="button" class="bubble__act">${h(opt.act)}</button>` : ''}`;
    bubbleEl.classList.remove('is-in'); void bubbleEl.offsetWidth; bubbleEl.classList.add('is-in');
    if (opt.fn) $('.bubble__act', bubbleEl).onclick = () => { opt.fn(); bubbleEl.hidden = true; };
    liveEl.textContent = text;
    if (state !== 'thinking') bubbleT = setTimeout(() => { bubbleEl.hidden = true; }, opt.ms || 4800);
  }
  const TIPS = [
    'Click a card to point at it. Shift-click for more.',
    'Hold Shift and drag on empty space to lasso a few.',
    'Press / to type. Esc lets go of everything.',
    'Try “make a flyer for the weekend”.',
    'Your references live bottom-right. Drag one out.',
    'Ask “what changed last night?” to see what I learned.',
    'Ctrl or ⌘ and scroll to zoom. Drag empty space to pan.',
    'Click the mic and just say it.',
  ];
  let tipN = 0;
  $('.scrib__body', scribEl).addEventListener('click', () => {
    scribEl.classList.remove('is-poked'); void scribEl.offsetWidth; scribEl.classList.add('is-poked');
    say('talking', `${['Hey!', 'Boop.', 'Hi!', 'Oh, hello.'][tipN % 4]} ${TIPS[tipN++ % TIPS.length]}`);
  });

  /* ================= the brain: keywords to v1 data to cards ================= */
  const STOP = new Set('the a an of to for me show what whats is are was were in on and or with my our this these that those it its do does did can you please about how which who why from at by be i we us your give tell find get any some all much many there here have has more like just'.split(' '));
  function search(q) {
    const words = q.toLowerCase().replace(/[^\w\s₹-]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
    if (!words.length) return [];
    return WH.FILES.map((f) => {
      const hay = `${f.name} ${(f.tags || []).join(' ')} ${f.source} ${f.text || ''} ${WB.shelfOf(f).name}`.toLowerCase();
      const s = words.reduce((a, w) => a + (f.name.toLowerCase().includes(w) ? 3 : 0) + (hay.includes(w) ? 1 : 0), 0);
      return { f, s };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map((x) => x.f.id);
  }
  function makeArgs(raw, targets) {
    const t = raw.toLowerCase();
    const [head, sub] = /late|night/.test(t) ? ['Hot till 1 am', 'Koramangala, tonight'] : /lunch/.test(t) ? ['Lunch, ₹199', 'Weekdays, 12 to 3'] : /match|cricket/.test(t) ? ['Match night bundle', '2 large + garlic bread'] : /weekend|friday|saturday/.test(t) ? ['2 large for ₹699', 'This weekend only'] : ['Proper pizza, properly hot', 'Wood, fire, 90 seconds'];
    const what = (t.match(/\b(flyer|poster|story|post|banner|ad|reel cover)\b/) || [])[1] || 'flyer';
    const when = (t.match(/\b(weekend|friday|lunch|late night|match night|tonight)\b/) || [])[1];
    const pics = targets.map((c) => CARD[c.type].img && CARD[c.type].img(c)).filter(Boolean);
    const brief = `${what[0].toUpperCase() + what.slice(1)}${when ? ' for ' + (when === 'weekend' ? 'the weekend' : when) : ''}`;
    return { brief, head, sub, pics: pics.length ? pics : WB.MAKE_PICS, kept: null };
  }
  const imagesFilter = (raw) => raw.toLowerCase().replace(/\b(show|me|the|images?|photos?|pictures?|pics?|shots?|of|with|our|all|any)\b/g, ' ').trim().split(/\s+/).filter((w) => w.length > 2).join(' ') || null;
  const hasPrice = (raw, targets) => /price|cheaper|compare/i.test(raw) || targets.some((c) => c.type === 'sku');

  /* One table, walked in order. `all` routes work on every brand; the rest swap to the thin shelf card
     on a brand that isn't filled in. `plan` builds a whole answer where a route needs more than a card. */
  const ROUTES = [
    { re: /\b(set ?up|scrape|onboard|read (the |my )?brand|read .* again|start over|first run)\b/i, all: true, run: () => runSetup() },
    { re: /\b(readme|read me)\b/i, type: 'readme', all: true, say: 'Claude and ChatGPT read this first.' },
    { re: /\b(mcp|connect|claude|chatgpt|gpt|link)\b/i, type: 'connect', all: true, args: (raw) => ({ tab: /chatgpt|gpt/i.test(raw) ? 'chatgpt' : 'claude' }), say: 'One link and they’re in.' },
    { re: /\b(who (has|can)|access|people|team|invite|settings|brand id|shopos id|members?)\b/i, type: 'people', all: true, say: 'Here’s who can open it.' },
    { re: /^\s*add (a )?rule:?\s*(.+)$/i, type: 'playbook', all: true, say: 'Added. It waits for an owner.', act: (m) => { B.flags.newRules.push(m[2]); logChange(`added the rule “${m[2]}”`); } },
    { re: /\b(teach|remember|keep (this|these|it)|save (this|these|it)|add (it |this |these )?to (memory|references)|learn (this|from))\b/i, all: true,
      plan: (targets) => (!targets.length
        ? { card: { type: 'note', args: { title: 'Point at something first', text: 'Click a card (or a picture on one), then say “teach it back”. It goes into References, and tonight’s learnings use it.' } }, say: 'Point at it first, then ask.' }
        : { act: () => targets.forEach(teachCard), card: { type: 'note', args: { eyebrow: 'Teach it back', title: `Added ${plural(targets.length, 'thing')} to References`, text: 'It’s in the brand’s memory now. Tonight’s learnings will use it, and Claude and ChatGPT will see it next time.' } }, say: 'Taught. I’ll remember that.' }) },
    { re: /\b(make|flyer|poster|create|design|draft|generate|variants?|banner|story)\b/i, not: /what makes/i, type: 'make', args: makeArgs, think: 'Making four takes with Sloosh…', say: 'Four takes, control to wild.', wait: 2600 },
    { re: /\b(versions?|history|changelog|who changed)\b/i, type: 'versions' },
    { re: /\b(last night|nightly|learn(ed|ings?)?|what changed|sharper|overnight)\b/i, type: 'learnings', say: 'Here’s what I picked up overnight.' },
    { re: /\b(reviews?|customers?|complain\w*|zomato|google|processing|pause)\b/i, type: 'reviews' },
    { re: /\b(rules?|playbook|checks?|approv\w*|guidelines?|never|board rules)\b/i, type: 'playbook', say: 'The rules the AI reads first.' },
    { re: /\b(brand ?kit|logos?|colou?rs?|palette|fonts?|type ?face|typography|identity)\b/i, type: 'brandkit' },
    { re: /\b(compare|competitors?|category|rivals?|forno|slice bros|crust club|nonna|cheaper|price)\b/i, type: 'category', args: (raw, t) => ({ focus: hasPrice(raw, t) ? 'price' : null }) },
    { re: /\b(how|vs|against)\b/i, when: (t) => t.some((c) => c.type === 'sku'), type: 'category', args: () => ({ focus: 'price' }) },
    { re: /\b(ads?|winners?|roas|perform\w*|best|campaigns?|did well)\b/i, type: 'ads', say: 'Four winners. Same recipe.' },
    { re: /\b(mood\w*|inspiration|looks?|vibes?|pinterest)\b/i, type: 'inspiration' },
    { re: /\b(voice|tone|sound\w*|words|captions?|taglines?|copy)\b/i, type: 'voice' },
    { re: /\b(videos?|reels?|clips?|films?)\b/i, type: 'videos' },
    { re: /\b(images?|photos?|pictures?|pics?|shots?)\b/i, type: 'images', args: (raw) => ({ filter: imagesFilter(raw) }) },
    { re: /\b(everything|overview|shelves|warehouse|home)\b/i, type: 'overview' },
  ];
  // a brand that isn't filled in: read it first, then a thin card for the shelf asked about
  function thinPlan(raw, type) {
    if (!B.setup) return { card: { type: 'nothing', args: { title: `${brand().name} isn’t read yet`, text: `Let me read ${brand().name} once, from 7 places. Then ask me anything.`, setup: true } }, say: 'Let’s read the brand first.' };
    const sh = WB.shelf(type) || WB.SHELVES.find((s) => raw.toLowerCase().includes(s.name.toLowerCase().split(' ')[0])) || WB.SHELVES[0];
    return { card: { type: 'shelfLite', args: { shelf: sh.name, n: WB.countFor(sh.count, brand()) } }, say: 'This one’s still thin.' };
  }
  function planFrom(r, raw, targets, m) {
    if (!r.all && !isFull()) return thinPlan(raw, r.type);
    if (r.run) return { run: r.run };
    if (r.plan) return r.plan(targets, raw, m);
    return { card: { type: r.type, args: r.args ? r.args(raw, targets) : {} }, say: r.say, think: r.think, wait: r.wait, act: r.act && (() => r.act(m)) };
  }
  // the answer for a card type asked for directly (a shelf chip), or followed from what's pointed at
  function planFor(type, raw = '', targets = []) {
    const r = ROUTES.find((x) => x.type === type);
    return r ? planFrom(r, raw, targets, null) : { card: { type } };
  }
  function brain(raw, targets) {
    for (const r of ROUTES) {
      const m = raw.match(r.re);
      if (m && !(r.not && r.not.test(raw)) && !(r.when && !r.when(targets))) return planFrom(r, raw, targets, m);
    }
    if (!isFull()) return thinPlan(raw, null);
    // about what's pointed at
    if (targets.length) {
      const c = targets[0];
      if (targets.length === 1 && fileImg(c)) return { card: { type: 'about', args: { fileId: c.args.fileId } } };
      if (targets.length > 1 && targets.every((t) => t.args && t.args.fileId)) return { card: { type: 'note', args: { title: `What these ${targets.length} share`, text: 'Warm light, one subject filling the frame, and steam or a cheese pull. That’s the Olio look. Keep them together?', teach: true } } };
      const f = CARD[c.type].follow;
      if (f) return typeof f === 'string' ? planFor(f, raw, targets) : { ...planFor(f.type, raw, targets), say: f.say };
    }
    const ids = search(raw);
    if (ids.length) return { card: { type: 'search', args: { q: raw.trim(), ids } }, say: `Found ${plural(ids.length, 'thing')}.` };
    return { card: { type: 'nothing', args: { title: 'Nothing on the shelves for that', text: `I looked through all ${FILE_COUNT} things and found nothing for “${raw.trim()}”. Try a shelf, like ads or the brand kit.` } }, say: 'Hmm, nothing for that one.' };
  }

  /* ================= asking ================= */
  function glowAt(p, w, hgt) {
    const g = document.createElement('div'), pad = 44;   // larger than the card; the gradient fades out across the margin
    g.className = 'glow';
    g.style.cssText = `left:${p.x - pad}px;top:${p.y - pad}px;width:${w + pad * 2}px;height:${hgt + pad * 2}px`;
    world.appendChild(g);
    return g;
  }
  function ask(raw, targetsOverride) {
    const q = raw.trim();
    if (!q || busy) return;
    const targets = (targetsOverride || selCards()).filter(Boolean);
    input.value = ''; updatePill(); hideSuggest(); stopListening(true);
    const plan = brain(q, targets);
    if (plan.run) { plan.run(); return; }
    answer(plan, targets, q);
  }
  async function answer(plan, targets, q) {
    if (busy) return;
    busy = true; pill.classList.add('is-busy');
    if (plan.act) { plan.act(); changed({ live: true, refs: true }); }
    say('thinking', plan.think || `Looking through ${FILE_COUNT} things…`);
    const { c, size } = prepare(plan.card, targets.map((t) => t.id), q);
    await wait(900);   // the gap from the end of the sentence to the glow
    const at = spotFor(targets, size.w, size.h);
    const glow = glowAt(at, size.w, size.h);
    ensureVisible([{ ...at, w: size.w, h: size.h }, ...targets.map(rectOf)]);
    await wait(plan.wait || 1900);
    if (!elOf(c.id)) { glow.remove(); busy = false; pill.classList.remove('is-busy'); return; }   // the board changed under us (brand switch, reset)
    land(c, at);
    flashLinks([c.id]);
    glow.classList.add('is-out'); setTimeout(() => glow.remove(), 600);
    say('talking', plan.say || 'Here it is.');
    // the marks fade out once the answer has landed
    setTimeout(() => { $$('.mark-loop,.mark-n', cardsEl).forEach((m) => m.classList.add('is-out')); setTimeout(() => clearSel(), 400); }, 500);
    ensureVisible([rectOf(c), ...targets.map(rectOf)]);
    busy = false; pill.classList.remove('is-busy');
    save(true);
    if (!document.activeElement.closest('.pill')) elOf(c.id).focus({ preventScroll: true });
  }

  /* ================= teach it back: into References ================= */
  function teachCard(c) {
    const f = c.args && c.args.fileId && fileById(c.args.fileId);
    const ref = f ? { id: 'a-' + f.id + '-' + Date.now(), kind: f.img ? 'asset' : 'rule', title: nice(f.name), sub: 'Taught back just now', fileId: f.id, img: f.img ? up(f.img) : null }
      : { id: 't-' + c.id + '-' + Date.now(), kind: 'learning', title: cardTitle(c), sub: 'Taught back just now', text: `From the ${cardTitle(c)} card.` };
    B.refsAdded.unshift(ref);
    logChange(`taught back “${ref.title}”`);
    bumpRefs();
  }

  /* ================= set-up: read the brand once, from seven places ================= */
  async function runSetup() {
    if (busy) return;
    busy = true; closeMenus(); closeRefs(); clearSel();
    const b = brand();
    emptyEl.hidden = true;
    say('thinking', `Reading ${b.name} from 7 places…`);
    const s = safe(), w = CARD.source.w, gap = 24;
    const cols = clamp(Math.floor((s.r - s.l + gap) / (w + gap)), 2, 4);
    const rowW = cols * w + (cols - 1) * gap, rows = Math.ceil(WB.SOURCES.length / cols);
    const ov = B.cards.find((x) => x.type === 'overview');
    const free = spotFor(ov ? [ov] : [], rowW, rows * 170, 'below');
    // one critter reading away beside the row while the sources land
    const reader = document.createElement('div');
    reader.className = 'reader';
    reader.style.cssText = cols > 2 ? `left:${free.x - 190}px;top:${free.y + 20}px` : `left:${free.x + rowW / 2 - 80}px;top:${free.y - 200}px`;
    reader.innerHTML = `${illus('loading', 'illus--load', '')}<p class="xs shimmer">Reading ${h(b.name)}…</p>`;
    world.appendChild(reader);
    const made = [];
    for (let i = 0; i < WB.SOURCES.length; i++) {
      const src = WB.SOURCES[i];
      const col = i % cols, row = Math.floor(i / cols);
      const inRow = Math.min(cols, WB.SOURCES.length - row * cols);
      const off = (cols - inRow) * (w + gap) / 2;
      const card = place({ type: 'source', args: { src: src.id, state: 'reading' } }, { at: { x: free.x + off + col * (w + gap), y: free.y + row * 170 } });
      made.push(card);
      if (i === 0) ensureVisible([{ x: free.x - (cols > 2 ? 200 : 0), y: free.y, w: rowW + (cols > 2 ? 200 : 0), h: 340 }]);
      setTimeout(() => { card.args.state = 'done'; refreshCard(card); }, 900);
      say('thinking', `Reading ${src.name}…`);
      await wait(620);
    }
    await wait(900);
    reader.classList.add('is-out'); setTimeout(() => reader.remove(), 500);
    const overview = ov || place({ type: 'overview' }, { at: { x: free.x + rowW / 2 - CARD.overview.w / 2, y: free.y - 360 } });
    made.forEach((m) => { m.from = [overview.id]; });
    flashLinks(made.map((m) => m.id));
    B.setup = true;
    refreshCard(overview);
    renderRefs();
    ensureVisible([overview, ...made].map(rectOf));
    say('talking', 'Done. Nine shelves, filled once. Sharper every night.');
    busy = false;
    save(true);
  }

  /* ================= card actions ================= */
  const snap = () => ({ B: JSON.parse(JSON.stringify(B)), V: { ...V } });
  function undoable(text, before) {
    say('idle', text, { act: 'Undo', fn: () => { B = before.B; V = before.V; renderAll(false); save(true); say('talking', 'Back as it was.'); } });
  }
  function removeCards(ids) {
    const before = snap();
    B.cards = B.cards.filter((c) => !ids.includes(c.id));
    B.cards.forEach((c) => { c.from = (c.from || []).filter((f) => !ids.includes(f)); });
    ids.forEach((id) => { sel.delete(id); unmountCard(id); });
    drawLinks(); renderSel(false); renderEmpty(); save(true);
    undoable(ids.length > 1 ? `Took ${ids.length} cards off.` : 'Took it off the board.', before);
  }
  function pullOut(parent, spec) {
    const c = place(spec, { targets: [parent] });
    flashLinks([c.id]);
    sel.clear(); sel.add(c.id); renderSel(false);
    ensureVisible([rectOf(c)]);
    say('talking', 'On the board. Pointing at it now.');
    save(true);
  }
  async function copyText(t) { try { await navigator.clipboard.writeText(t); } catch (e) { /* the demo still says copied */ } }
  // c is the card the control sits on (null for the References panel)
  const ACT = {
    remove: (c) => removeCards([c.id]),
    open: (c, type, b) => answer(planFor(type, '', [c]), [c], b.dataset.q || ''),
    pull: (c, id) => pullOut(c, { type: 'asset', args: { fileId: id } }),
    pullDoc: (c, id) => pullOut(c, { type: 'doc', args: { fileId: id } }),
    readme: (c) => pullOut(c, { type: 'readme' }),
    copy: (c, t, b) => { copyText(t); const old = b.textContent; b.textContent = 'Copied'; setTimeout(() => { b.textContent = old; }, 1400); },
    connTab: (c, t) => { c.args.tab = t; c.args.state = 'idle'; changed({ card: c }); },
    connCheck: (c) => { c.args.state = 'checking'; changed({ card: c }); say('thinking', 'Knocking on the door…'); setTimeout(() => { c.args.state = 'ok'; changed({ card: c }); say('talking', `${c.args.tab === 'chatgpt' ? 'ChatGPT' : 'Claude'} is in.`); }, 1400); },
    diff: (c) => { B.flags.diff = !B.flags.diff; changed({ card: c, live: true }); },
    draft: (c, v) => {
      B.flags.draft = v;
      logChange(v === 'approved' ? `approved v${DRAFT.draft.ver} of “${DRAFT_NAME}”` : `discarded draft v${DRAFT.draft.ver} of “${DRAFT_NAME}”`);
      say('talking', v === 'approved' ? `v${DRAFT.draft.ver} is live. The AI reads it now.` : `Discarded. v${DRAFT.ver} stays.`);
      changed({ card: c, live: true });
    },
    launch: (c, v) => { B.flags.launch = v; say('talking', v === 'approved' ? 'Approved. Ads follow it now.' : 'Rejected. It’s gone.'); changed({ card: c, live: true }); },
    approveFile: (c, id) => { B.flags.approved[id] = true; say('talking', 'Approved. The AI can use it now.'); changed({ card: c, live: true }); },
    procToggle: (c) => { B.flags.procOn = !B.flags.procOn; logChange(`${B.flags.procOn ? 'resumed' : 'paused'} processing on reviews`); say('talking', B.flags.procOn ? 'Reading reviews again.' : 'Paused. New reviews will wait.'); changed({ card: c, live: true }); },
    learnMode: (c, m) => { B.learn.mode = m; say('talking', m === 'auto' ? 'I’ll apply new learnings each night.' : 'I’ll wait for you on each one.'); changed({ card: c, live: true, refs: true }); },
    learn: (c, arg) => {
      const [id, d] = arg.split('|'); B.learn.decided[id] = d;
      const n = learnItems().find((x) => x.id === id);
      if (d === 'applied') { B.refsAdded.unshift({ id: 'l-' + id, kind: 'learning', title: n.title, sub: 'Learning · applied just now', text: n.text }); bumpRefs(); }
      say('talking', d === 'applied' ? 'Applied. It’s in References.' : 'Skipped. I won’t push it.');
      changed({ card: c, live: true, refs: true });
    },
    keep: (c, k) => {
      c.args.kept = k;
      const i = WB.VARIANTS.findIndex((x) => x.k === k), v = WB.VARIANTS[i];
      B.refsAdded.unshift({ id: 'm-' + c.id + k, kind: 'asset', title: `${c.args.brief} · ${k} ${v.name}`, sub: 'Kept from Make with Sloosh', img: c.args.pics[i % c.args.pics.length] });
      logChange(`kept the ${k} take of “${c.args.brief}”`);
      bumpRefs();
      say('talking', k === '1.0' ? 'Safe pick. Taught back.' : `Bold. Taught back: next time I start nearer ${k}.`);
      changed({ card: c, live: true, refs: true });
    },
    teach: (c) => { teachCard(c); say('talking', 'Taught. I’ll remember that.'); changed({ live: true, refs: true }); },
    play: (c, id) => { c.args.playing = c.args.playing === id ? null : id; changed({ card: c }); },
    invite: (c, a, b) => {
      const f = b.parentElement.querySelector('input');
      const v = f.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { f.classList.add('is-err'); f.focus(); say('idle', 'That email looks off.'); return; }
      B.flags.invites.push(v); say('talking', `Invited ${v}. They can edit.`);
      changed({ card: c });
    },
    setup: () => runSetup(),
  };
  cardsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const el = b.closest('.card'); const c = el && getCard(el.dataset.id); if (!c) return;
    const fn = ACT[b.dataset.act]; if (fn) fn(c, b.dataset.arg, b, e);
  });
  cardsEl.addEventListener('keydown', (e) => {
    const el = e.target.classList && e.target.classList.contains('card') ? e.target : null;
    if (!el) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el.dataset.id, e.shiftKey || e.metaKey || e.ctrlKey); }
  });
  // the canvas never scrolls natively (focus would scroll it); tabbing to a card pans the view to it instead
  viewport.addEventListener('scroll', () => { viewport.scrollTop = 0; viewport.scrollLeft = 0; });
  let lastPtr = 0;
  addEventListener('pointerdown', () => { lastPtr = Date.now(); }, true);
  cardsEl.addEventListener('focusin', (e) => {
    const el = e.target.closest('.card');
    if (el && Date.now() - lastPtr > 400) { const c = getCard(el.dataset.id); if (c) ensureVisible([rectOf(c)]); }
  });
  cardsEl.addEventListener('input', (e) => { if (e.target.classList.contains('field')) e.target.classList.remove('is-err'); });

  /* ================= pointer: pan, drag cards, point, lasso, pinch ================= */
  const pts = new Map();
  let g = null, pinch = null, lassoMode = false;
  const INTERACTIVE = 'button, a, input, textarea, select, label, [data-nodrag]';
  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { g = null; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: V.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, vx: V.x, vy: V.y }; lassoEl.hidden = true; return; }
    if (e.target.closest(INTERACTIVE)) return;
    closeMenus(); hideSuggest();
    const cardEl = e.target.closest('.card');
    g = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, add: e.shiftKey || e.metaKey || e.ctrlKey };
    if (cardEl && e.button === 0) { g.kind = 'card'; g.cardId = cardEl.dataset.id; }
    else if (e.button === 0 && (lassoMode || e.shiftKey)) g.kind = 'lasso';
    else { g.kind = 'pan'; g.vx = V.x; g.vy = V.y; viewport.classList.add('is-panning'); }
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', (e) => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const z = clamp(pinch.z * d / pinch.d, 0.25, 2);
      const wx = (pinch.mx - pinch.vx) / pinch.z, wy = (pinch.my - pinch.vy) / pinch.z;
      V = { z, x: mx - wx * z, y: my - wy * z }; applyView();
      return;
    }
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
    if (!g.moved && Math.hypot(dx, dy) < 4) return;
    if (!g.moved) {
      g.moved = true;
      if (g.kind === 'card') {
        const ids = sel.has(g.cardId) ? [...sel] : [g.cardId];
        g.drag = ids.map((id) => { const c = getCard(id); return { c, x: c.x, y: c.y, el: elOf(id) }; });
        g.drag.forEach((d) => d.el.classList.add('is-dragging'));
      }
      if (g.kind === 'lasso') lassoEl.hidden = false;
    }
    if (g.kind === 'pan') { V.x = g.vx + dx; V.y = g.vy + dy; applyView(); }
    else if (g.kind === 'card') {
      // move with a transform while dragging; left/top are written once, on release
      const wx = dx / V.z, wy = dy / V.z;
      g.drag.forEach((d) => { d.c.x = Math.round(d.x + wx); d.c.y = Math.round(d.y + wy); d.el.style.transform = `translate(${wx}px, ${wy}px)`; });
      drawLinksSoon();
    } else if (g.kind === 'lasso') {
      Object.assign(lassoEl.style, { left: Math.min(g.sx, e.clientX) + 'px', top: Math.min(g.sy, e.clientY) + 'px', width: Math.abs(dx) + 'px', height: Math.abs(dy) + 'px' });
    }
  });
  function endPointer(e, cancelled) {
    pts.delete(e.pointerId);
    if (pinch) { if (pts.size < 2) pinch = null; return; }
    if (!g || g.id !== e.pointerId) return;
    viewport.classList.remove('is-panning');
    if (g.drag) g.drag.forEach((d) => { d.el.classList.remove('is-dragging'); d.el.style.transform = ''; d.el.style.left = d.c.x + 'px'; d.el.style.top = d.c.y + 'px'; });
    if (!cancelled) {
      if (g.kind === 'card' && !g.moved) pick(g.cardId, g.add);
      else if (g.kind === 'card') save();
      else if (g.kind === 'pan' && !g.moved) { clearSel(); closeRefs(); if (document.activeElement === input) input.blur(); }
      else if (g.kind === 'lasso') {
        const a = toWorld(Math.min(g.sx, e.clientX), Math.min(g.sy, e.clientY)), b = toWorld(Math.max(g.sx, e.clientX), Math.max(g.sy, e.clientY));
        if (!g.add) sel.clear();
        B.cards.forEach((c) => { const r = rectOf(c); if (r.x < b.x && r.x + r.w > a.x && r.y < b.y && r.y + r.h > a.y) sel.add(c.id); });
        renderSel(true);
        if (lassoMode) setLasso(false);
      }
    }
    lassoEl.hidden = true;
    g = null;
  }
  viewport.addEventListener('pointerup', (e) => endPointer(e, false));
  viewport.addEventListener('pointercancel', (e) => endPointer(e, true));
  viewport.addEventListener('wheel', (e) => {
    const sc = e.target.closest('.card__scroll');
    if (sc && !e.ctrlKey && !e.metaKey && sc.scrollHeight > sc.clientHeight + 2) {
      const down = e.deltaY > 0;
      if ((down && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 1) || (!down && sc.scrollTop > 0)) return;   // let the card scroll
    }
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.01)));
    else { V.x -= e.deltaX; V.y -= e.deltaY; applyView(); }
  }, { passive: false });
  // Safari's trackpad pinch
  let gz = 1;
  viewport.addEventListener('gesturestart', (e) => { e.preventDefault(); gz = 1; });
  viewport.addEventListener('gesturechange', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.scale / gz); gz = e.scale; });
  function setLasso(on) { lassoMode = on; $('#lassoBtn').setAttribute('aria-pressed', on); viewport.classList.toggle('is-lasso', on); if (on) say('idle', 'Drag around the cards you mean.'); }
  $('#lassoBtn').addEventListener('click', () => setLasso(!lassoMode));
  fitBtn.addEventListener('click', () => fit(true));

  /* ================= the pill: speak or write ================= */
  function updatePill() {
    const has = !!input.value.trim();
    sendBtn.hidden = !has;
    micBtn.hidden = has;
    pill.classList.toggle('is-open', has || sel.size > 0 || listening || busy || document.activeElement === input);
  }
  input.addEventListener('input', () => { updatePill(); input.value ? hideSuggest() : showSuggest(); });
  input.addEventListener('focus', () => { updatePill(); if (!input.value) showSuggest(); });
  input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) { hideSuggest(); updatePill(); } }, 120));
  pill.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  pill.addEventListener('click', (e) => { if (e.target === pill || e.target.closest('.wave')) input.focus(); });

  function suggestions() {
    if (!isFull()) return [B.setup ? 'Show me the images' : 'Read the brand', 'Connect Claude', 'Who has access?'];
    const pointed = selCards();
    if (pointed.length) { const c = pointed.find((x) => CARD[x.type].suggest); return c ? CARD[c.type].suggest : POINT_SUGGEST; }
    return ['Show me the brand kit', 'Which ads did best?', 'What changed last night?', 'Make a flyer for the weekend'];
  }
  function showSuggest() {
    if (listening || busy) return;
    suggestEl.innerHTML = suggestions().map((s) => `<button type="button" class="sug">${h(s)}</button>`).join('');
    suggestEl.hidden = false;
  }
  function hideSuggest() { suggestEl.hidden = true; }
  suggestEl.addEventListener('pointerdown', (e) => e.preventDefault());   // keep the field focused
  suggestEl.addEventListener('click', (e) => { const b = e.target.closest('.sug'); if (b) ask(b.textContent); });

  // the fake voice: listen, show a waveform, then fill in a transcript and ask
  let listening = false, listenT = [];
  const SAID = ['what changed last night', 'make a flyer for the weekend', 'show me the brand kit', 'which ads did best'];
  let saidN = 0;
  function transcript() {
    const pointed = selCards(), c = pointed.find((x) => CARD[x.type].said);
    if (c) return CARD[c.type].said;
    if (pointed.length > 1) return 'what do these have in common';
    if (pointed.length) return 'teach it back';
    if (!isFull() && !B.setup) return 'read the brand';
    return SAID[saidN++ % SAID.length];
  }
  function startListening() {
    listening = true; hideSuggest();
    pill.classList.add('is-listening'); waveEl.hidden = false;
    micBtn.setAttribute('aria-pressed', 'true'); micBtn.setAttribute('aria-label', 'Stop listening');
    input.value = ''; input.placeholder = 'Listening…'; updatePill();
    say('idle', 'I’m listening.');
    const words = transcript();
    listenT.push(setTimeout(() => {
      let i = 0;
      const type = () => { if (!listening) return; input.value = words.slice(0, ++i); updatePill(); micBtn.hidden = false; sendBtn.hidden = true; if (i < words.length) listenT.push(setTimeout(type, 34)); else listenT.push(setTimeout(() => { const v = input.value; stopListening(); ask(v); }, 650)); };
      type();
    }, 1500));
  }
  function stopListening(quiet) {
    if (!listening) return;
    listening = false; listenT.forEach(clearTimeout); listenT = [];
    pill.classList.remove('is-listening'); waveEl.hidden = true;
    micBtn.setAttribute('aria-pressed', 'false'); micBtn.setAttribute('aria-label', 'Speak');
    renderPointing();
    if (!quiet && !busy) say('idle', '');
  }
  micBtn.addEventListener('click', () => (listening ? stopListening() : startListening()));

  /* ================= references: the brand's memory, bottom-right ================= */
  let refsOpen = false;
  refsEl.innerHTML = `<button type="button" class="refs__stack" aria-expanded="false" aria-controls="refsPanel"></button><div id="refsPanel" class="refs__panel" role="dialog" aria-label="References" hidden></div>`;
  const stackBtn = $('.refs__stack', refsEl), panelEl = $('#refsPanel');
  function refsList() {
    const base = isFull() ? WB.REFS : B.setup ? [
      { id: 'g1', kind: 'rule', title: 'Read this first', sub: 'Rule · v1, written at set-up', text: `Use ${brand().name}’s Brand kit for logos, colours and type. Write in its voice.` },
      { id: 'g2', kind: 'rule', title: 'Checks before posting', sub: 'Rule · v1', text: 'The logo is whole. One offer per post.' },
      { id: 'g3', kind: 'learning', title: 'What the site leads with', sub: 'Learning · from set-up', text: 'The site leads with the product, not people.' },
    ] : [];
    return [...B.refsAdded, ...base];
  }
  function renderRefs() {
    const list = refsList();
    const pics = list.filter((r) => r.img).slice(0, 3);
    const n = learnItems().filter((x) => B.learn.mode === 'review' && !B.learn.decided[x.id]).length;
    stackBtn.setAttribute('aria-expanded', refsOpen);
    stackBtn.setAttribute('aria-label', `References: ${list.length} things in memory`);
    patch(stackBtn, `${[2, 1, 0].map((k) => `<span class="refs__card refs__card--${k}">${pics[k] ? `<img src="${pics[k].img}" alt="" draggable="false">` : ''}</span>`).join('')}${illus('references', 'refs__face', '')}
      ${list.length ? `<span class="refs__count">${list.length}</span>` : ''}${isFull() && n ? `<span class="refs__new">${n} new</span>` : ''}`);
    if (!refsOpen) return;
    const group = (kind, label) => { const xs = list.filter((r) => r.kind === kind); return xs.length ? `<h4 class="refs__h">${label} <span class="muted">${xs.length}</span></h4><ul class="refs__list${kind === 'asset' ? ' refs__list--pics' : ''}">${xs.map((r, i) => `<li style="--n:${i}"><button type="button" class="ref ref--${kind}" data-ref="${h(r.id)}" title="Drag onto the board, or click to place it">${r.img ? `<img src="${r.img}" alt="" draggable="false">` : ''}<span class="ref__t">${h(r.title)}</span><span class="ref__s xs muted">${h(r.sub)}</span></button></li>`).join('')}</ul>` : ''; };
    patch(panelEl, `<div class="refs__top"><div><p class="strong">References</p><p class="xs muted">What the Warehouse remembers about ${h(brand().name)}. Drag one onto the board.</p></div><button type="button" class="card__x refs__close" aria-label="Close references">${X_SVG}</button></div>
        ${isFull() ? `<div class="refs__loop"><h4 class="refs__h">Last night’s learnings</h4>${learnBlock()}</div>` : ''}
        ${list.length ? group('rule', 'Brand rules') + group('learning', 'Learnings') + group('asset', 'Approved assets') : `<div class="nothing">${illus('nothingHere', 'illus--sm', '')}<p class="sm">Nothing remembered yet. Read the brand first.</p></div>`}`);
  }
  let bumpT = 0;
  function bumpRefs() {
    renderRefs();
    if (REDUCED.matches) return;
    stackBtn.classList.remove('is-bump'); void stackBtn.offsetWidth; stackBtn.classList.add('is-bump');
    clearTimeout(bumpT); bumpT = setTimeout(() => stackBtn.classList.remove('is-bump'), 520);
  }
  // the panel fans in when it opens; later updates are patched in place without replaying that
  let settleT = 0;
  function openRefs() {
    refsOpen = true; panelEl._html = null;
    panelEl.classList.remove('is-settled'); panelEl.hidden = false;
    renderRefs();
    clearTimeout(settleT); settleT = setTimeout(() => panelEl.classList.add('is-settled'), 700);
    $('.refs__close', panelEl).focus();
  }
  function closeRefs() { if (!refsOpen) return; refsOpen = false; panelEl.hidden = true; renderRefs(); }
  refsEl.addEventListener('click', (e) => {
    if (e.target.closest('.refs__stack')) return refsOpen ? closeRefs() : openRefs();
    if (e.target.closest('.refs__close')) { closeRefs(); stackBtn.focus(); return; }
    const a = e.target.closest('[data-act]');
    if (a && ACT[a.dataset.act]) return ACT[a.dataset.act](null, a.dataset.arg, a);
    const b = e.target.closest('.ref');
    if (b && !b.dataset.dragged) { const r = refsList().find((x) => x.id === b.dataset.ref); if (r) placeRef(r); }
  });
  // drag a reference out onto the board (or click to place it in the middle)
  let rd = null;
  refsEl.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.ref'); if (!b) return;
    rd = { id: b.dataset.ref, sx: e.clientX, sy: e.clientY, moved: false, b };
    b.setPointerCapture(e.pointerId);
  });
  refsEl.addEventListener('pointermove', (e) => {
    if (!rd) return;
    if (!rd.moved && Math.hypot(e.clientX - rd.sx, e.clientY - rd.sy) < 6) return;
    if (!rd.moved) {
      rd.moved = true;
      rd.ghost = document.createElement('div'); rd.ghost.className = 'refghost'; rd.ghost.innerHTML = rd.b.innerHTML;
      document.body.appendChild(rd.ghost); refsEl.classList.add('is-dragging');
    }
    rd.ghost.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px) rotate(-3deg)`;
  });
  refsEl.addEventListener('pointerup', (e) => {
    if (!rd) return;
    if (rd.moved) {
      const btn = rd.b; btn.dataset.dragged = '1'; setTimeout(() => { delete btn.dataset.dragged; }, 50);
      rd.ghost.remove(); refsEl.classList.remove('is-dragging');
      const pr = !panelEl.hidden ? panelEl.getBoundingClientRect() : null;
      const inside = pr && e.clientX > pr.left && e.clientX < pr.right && e.clientY > pr.top && e.clientY < pr.bottom;
      const r = refsList().find((x) => x.id === rd.id);
      if (!inside && r) placeRef(r, toWorld(e.clientX - 20, e.clientY - 20));
    }
    rd = null;
  });
  refsEl.addEventListener('pointercancel', () => { if (rd && rd.ghost) { rd.ghost.remove(); refsEl.classList.remove('is-dragging'); } rd = null; });
  function placeRef(r, at) {
    const c = place({ type: 'ref', args: { kind: r.kind, title: r.title, sub: r.sub, fileId: r.fileId || null, img: r.img || null, text: r.text || null } }, { at });
    ensureVisible([rectOf(c)]);
    say('talking', 'Out of memory, onto the board.');
    save(true);
  }

  /* ================= corners: brand switcher and account ================= */
  const brandBtn = $('#brandBtn'), brandMenu = $('#brandMenu'), avBtn = $('#avatarBtn'), avMenu = $('#avatarMenu');
  function renderBrand() {
    const b = brand();
    brandBtn.innerHTML = `${logoBlock('logo--sm')}<span class="brandbtn__n">${h(b.name)}</span><svg class="brandbtn__chev" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m7 10 5 5 5-5"/></svg>`;
    brandBtn.setAttribute('aria-label', `Board: ${b.name}. Switch brand`);
    const item = (x, indent) => `<button type="button" role="menuitemradio" aria-checked="${x.id === brandId}" class="menu__i${indent ? ' menu__i--in' : ''}" data-brand="${x.id}"><span class="logo logo--xs" style="${brandVars(x)}"><b>${x.mono}</b></span><span class="grow">${h(x.name)}</span>${x.id === brandId ? '<span class="menu__tick" aria-hidden="true">✓</span>' : ''}</button>`;
    const by = (id) => brands.find((x) => x.id === id);
    brandMenu.innerHTML = `<p class="menu__note xs muted">Your ShopOS ID opens all brands. A Brand ID opens one.</p>
      ${item(by('shopos'))}<p class="menu__grp xs muted">${h(brands[0].org)}</p>${item(brands[0], true)}${item(by('scapia'))}${item(by('wild-dog'))}`;
  }
  function renderAvatar() {
    const dark = document.documentElement.dataset.theme === 'dark';
    avMenu.innerHTML = `<div class="menu__who"><p class="strong">${h(WH.USER.name)}</p><p class="xs muted">${h(WH.USER.email)} · ShopOS ID</p></div>
      ${[['connect', 'Connect Claude or ChatGPT'], ['readme', 'README and MCP link'], ['people', 'People and access'], ['setup', 'Read the brand again'], ['theme', dark ? 'Light mode' : 'Dark mode'], ['reset', resetArmed ? 'Click again to reset' : 'Reset this board']].map(([k, t]) => `<button type="button" role="menuitem" class="menu__i${k === 'reset' ? ' menu__i--danger' : ''}" data-av="${k}">${h(t)}</button>`).join('')}`;
  }
  let resetArmed = false;
  function toggleMenu(btn, menu, render) {
    const open = menu.hidden;
    closeMenus();
    if (!open) return;
    render(); menu.hidden = false; btn.setAttribute('aria-expanded', 'true');
    const first = menu.querySelector('[role^="menuitem"]'); if (first) first.focus();
  }
  function closeMenus() {
    [[brandBtn, brandMenu], [avBtn, avMenu]].forEach(([b, m]) => { m.hidden = true; b.setAttribute('aria-expanded', 'false'); });
    resetArmed = false;
  }
  brandBtn.addEventListener('click', () => toggleMenu(brandBtn, brandMenu, renderBrand));
  avBtn.addEventListener('click', () => toggleMenu(avBtn, avMenu, renderAvatar));
  brandMenu.addEventListener('click', (e) => { const b = e.target.closest('[data-brand]'); if (!b) return; closeMenus(); switchBrand(b.dataset.brand); brandBtn.focus(); });
  avMenu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-av]'); if (!b) return;
    const k = b.dataset.av;
    if (k === 'reset') {
      if (!resetArmed) { resetArmed = true; renderAvatar(); avMenu.querySelector('[data-av="reset"]').focus(); return; }
      closeMenus(); store.del('b:' + brandId); load(); renderAll(true); say('talking', 'Fresh board. Like new.'); return;
    }
    closeMenus();
    if (k === 'theme') { const d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = d; store.set('theme', d); return; }
    if (k === 'setup') return runSetup();
    ask({ connect: 'Connect Claude', readme: 'Open the README', people: 'Who has access?' }[k], []);
  });
  [brandMenu, avMenu].forEach((m) => m.addEventListener('keydown', (e) => {
    const items = $$('[role^="menuitem"]', m), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  }));
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.corner')) closeMenus(); if (refsOpen && !e.target.closest('.refs') && !e.target.closest('#viewport')) closeRefs(); });

  function switchBrand(id) {
    if (id === brandId) return;
    save(true);
    brandId = id; store.set('brand', id);
    load(); renderAll(true);
    const b = brand();
    say('talking', b.full ? `Back on ${b.name}.` : B.setup ? `${b.name}’s board.` : `New board! Want me to read ${b.name}?`);
  }

  /* ================= the empty board ================= */
  function renderEmpty() {
    const empty = !B.cards.length;
    emptyEl.hidden = !empty;
    if (!empty) return;
    const b = brand();
    emptyEl.innerHTML = `${illus('emptyBoard', 'illus--lg', '')}<p class="empty__t">${B.setup ? 'Nothing on the board. Ask for something below.' : `${h(b.name)}’s board is empty. Let me read the brand once.`}</p>${B.setup ? '' : `<button type="button" class="btn btn--lg btn--ink" id="setupBtn">Read ${h(b.name)}</button>`}`;
    const sb = $('#setupBtn'); if (sb) sb.onclick = () => runSetup();
  }

  /* ================= keyboard ================= */
  document.addEventListener('keydown', (e) => {
    const typing = e.target.closest && e.target.closest('input, textarea, [contenteditable]');
    if (e.key === '/' && !typing) { e.preventDefault(); input.focus(); return; }
    if (e.key === 'Escape') {
      if (!brandMenu.hidden || !avMenu.hidden) { const b = !brandMenu.hidden ? brandBtn : avBtn; closeMenus(); b.focus(); return; }
      if (listening) { stopListening(); return; }
      if (refsOpen) { closeRefs(); return; }
      if (!suggestEl.hidden) hideSuggest();
      if (lassoMode) setLasso(false);
      clearSel();
      if (typing === input) { input.value = ''; input.blur(); updatePill(); }
      return;
    }
    if (typing) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel.size) { e.preventDefault(); removeCards([...sel]); return; }
    if (e.key === '!' && e.shiftKey) { fit(true); }
  });

  /* ================= boot ================= */
  function renderAll(refit) {
    sel.clear();
    renderBrand(); renderCards(); renderSel(false); renderRefs();
    if (refit) requestAnimationFrame(() => fit(false)); else writeView();
  }
  const theme = store.get('theme');
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
  load();
  renderScribArt();
  renderAll(true);   // the board is kept per brand; the view always opens fitted to it
  updatePill();
  addEventListener('resize', () => drawLinksSoon());
  setTimeout(() => {
    const b = brand();
    if (!B.cards.length && !B.setup) say('talking', `New board! Want me to read ${b.name}?`);
    else say('talking', `Hi ${WH.USER.name}. Point at a card, then ask.`);
  }, 500);
})();
