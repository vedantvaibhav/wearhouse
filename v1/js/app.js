/* Warehouse · app.
   Plain JS: hash routes, string templates, one delegated listener per event type.
   Components come from css/components.css (ds-*); layout from css/app.css. */
(function () {
  'use strict';

  /* ================= helpers ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (k) => I[k] || '';
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmt = (d) => `${d.getDate()} ${MON[d.getMonth()]}`;
  function ago(d) {
    const m = Math.round((S.now() - d) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    const hh = Math.round(m / 60);
    if (hh < 24) return `${hh} hour${hh > 1 ? 's' : ''} ago`;
    const dd = Math.round(hh / 24);
    return dd === 1 ? 'yesterday' : dd < 14 ? `${dd} days ago` : fmt(d);
  }
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;

  function btn(label, o = {}) {
    const cls = ['ds-btn', `ds-btn--${o.kind || 'secondary'}`, o.size ? `ds-btn--${o.size}` : '', o.block ? 'ds-btn--block' : '', o.cls || ''].join(' ');
    return `<button type="button" class="${cls}" ${o.act ? `data-act="${o.act}"` : ''} ${o.id != null ? `data-id="${h(o.id)}"` : ''} ${o.attrs || ''} ${o.disabled ? 'disabled' : ''}>${o.icon ? ic(o.icon) : ''}${label ? `<span>${label}</span>` : ''}</button>`;
  }
  const iconbtn = (icon, label, act, extra = '') => `<button type="button" class="iconbtn" aria-label="${h(label)}" title="${h(label)}" data-act="${act}" ${extra}>${ic(icon)}</button>`;
  function tabs(list, cur, act, cls = '') {
    return `<div class="ds-tabs ${cls}" role="tablist">${list.map((t) => `<button type="button" class="ds-tab" role="tab" aria-selected="${t.id === cur}" data-act="${act}" data-id="${t.id}" ${t.label ? '' : `aria-label="${h(t.aria || t.id)}"`}>${t.icon ? ic(t.icon) : ''}${t.label ? h(t.label) : ''}${t.n != null ? `<span class="ds-tab__badge">${t.n}</span>` : ''}</button>`).join('')}</div>`;
  }
  const badge = (text, kind = '', dot = false) => `<span class="ds-badge ${kind ? 'ds-badge--' + kind : ''} ${dot ? 'ds-badge--lead' : ''}">${dot ? '<span class="ds-badge__dot"></span>' : ''}${h(text)}</span>`;
  const toggle = (on, chg, id, label) => `<label class="ds-toggle ds-toggle--sm"><input class="ds-toggle__input" type="checkbox" role="switch" ${on ? 'checked' : ''} data-chg="${chg}" data-id="${h(id)}" aria-label="${h(label)}"><span class="ds-toggle__track"></span></label>`;
  const check = (on, chg, id, label) => `<label class="ds-check"><input class="ds-check__input" type="checkbox" ${on ? 'checked' : ''} data-chg="${chg}" data-id="${h(id)}" aria-label="${h(label)}"><span class="ds-check__box"></span></label>`;
  function select(options, value, attrs, cls = '') {
    return `<div class="ds-select ${cls}"><select ${attrs}>${options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${h(v)}" ${v === value ? 'selected' : ''}>${h(l)}</option>`; }).join('')}</select>${ic('down').replace('class="ds-icon"', 'class="ds-icon ds-select__chevron"')}</div>`;
  }
  function field(label, inner, hint = '') {
    return `<div class="ds-field"><label class="ds-label">${label}</label>${inner}${hint ? `<p class="ds-hint">${hint}</p>` : ''}</div>`;
  }
  const input = (bind, value, o = {}) => `<div class="ds-input ${o.size ? 'ds-input--' + o.size : ''}">${o.icon ? ic(o.icon) : ''}${o.addon ? `<span class="ds-input__addon">${h(o.addon)}</span>` : ''}<input ${o.id ? `id="${o.id}"` : ''} type="${o.type || 'text'}" value="${h(value)}" placeholder="${h(o.ph || '')}" data-bind="${bind}" ${o.live ? 'data-live' : ''} ${o.enter ? `data-enter="${o.enter}"` : ''} ${o.attrs || ''}></div>`;
  const textarea = (bind, value, ph = '', rows = 4, id = '') => `<textarea class="ds-textarea" ${id ? `id="${id}"` : ''} rows="${rows}" style="min-height:0" placeholder="${h(ph)}" data-bind="${bind}">${h(value)}</textarea>`;
  function empty(icon, title, sub, actions = '') {
    return `<div class="ds-empty ds-empty--md ${S.ui.fresh ? 'ds-appear' : ''}"><div class="ds-empty__head"><span class="ds-featured-icon ds-featured-icon--light ds-featured-icon--gray ds-featured-icon--lg">${ic(icon)}</span><div class="ds-empty__text"><h3 class="ds-empty__title">${title}</h3><p class="ds-empty__sub">${sub}</p></div></div>${actions ? `<div class="ds-empty__actions">${actions}</div>` : ''}</div>`;
  }
  const notice = (kind, icon, title, text, actions = '') => `<div class="notice ${kind ? 'notice--' + kind : ''}">${ic(icon)}<div class="notice__text"><b>${title}</b>${text ? `<span>${text}</span>` : ''}</div>${actions}</div>`;
  const mark = (b, lg = false) => `<span class="mark ${lg ? 'mark--lg' : ''}" style="background:${b.palette[0]}" aria-hidden="true">${h(b.name[0])}</span>`;
  function artHTML(a, aspect, extra = '', url = '') {
    if (!a) a = { tint: ['#ddd', '#eee', '#ccc'], x: 50, y: 50, s: 30 };
    const [c1, c2, c3] = a.tint;
    return `<div class="art" style="aspect-ratio:${aspect};background:linear-gradient(150deg,${c1},${c2})">${url ? `<img src="${h(url)}" alt="">` : `<i class="art__dot" style="left:${a.x}%;top:${a.y}%;width:${a.s}%;aspect-ratio:1;background:${c3};transform:translate(-50%,-50%)"></i>${a.bar ? `<i class="art__bar" style="bottom:12%;background:${c3}"></i>` : ''}`}${extra}</div>`;
  }
  function itemArt(it, aspect) {
    const extra = it.kind === 'video' ? `<span class="art__play"><span>${ic('play')}</span></span>${it.duration ? `<span class="art__dur">${h(it.duration)}</span>` : ''}` : '';
    return artHTML(it.art, aspect || it.aspect, extra, it.url);
  }
  function copy(text, msg) {
    try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* demo */ }
    toast(msg || 'Copied');
  }

  /* ================= appearance: light, dark, system ================= */
  const Q = new URLSearchParams(location.search);
  const mq = window.matchMedia('(prefers-color-scheme: dark)');

  /* ================= state ================= */
  const S = {
    user: false,
    brands: WH.BRANDS.map((b) => ({ ...b, links: { ...b.links } })),
    db: {},
    ob: {},        // onboarding state per brand
    loop: {},      // loop step per brand: 1 start, 2 make, 3 teach back
    syncedAt: {},
    offset: 0,     // demo clock offset
    now() { return new Date(WH.TODAY.getTime() + this.offset); },
    flow: null,    // the reviewer's flow navigator: { f, v, i }
    ui: { menu: null, modal: null, panel: null, picked: new Set(), tab: {}, q: '', sort: {}, view: {}, magicSent: false, email: 'sai@shopos.ai', syncing: false, emptyDemo: false, editMd: null, newBrand: null, lastKey: '' },
    theme: Q.get('theme') || localStorage.getItem('wh-theme') || 'system',
  };
  const brand = (id) => S.brands.find((b) => b.id === id);
  function db(id) {
    if (!S.db[id]) { const b = brand(id); S.db[id] = WH.buildBrand(b); S.syncedAt[id] = new Date(S.now().getTime() - 2 * 60000); }
    return S.db[id];
  }
  const shelf = (id) => WH.SHELVES.find((s) => s.id === id);
  function count(bid, sid) {
    const d = db(bid);
    if (S.ui.emptyDemo) return 0;
    switch (sid) {
      case 'brand-kit': return d.kit.colors.length + d.kit.fonts.length + d.kit.logos.length + 1;
      case 'voice': return d.voice.samples.length + d.voice.use.length + d.voice.avoid.length;
      case 'learnings': return d.rules.length;
      case 'playbook': return d.playbook.length;
      case 'category': return d.items.filter((i) => i.shelf === 'category').length + d.competitors.length + d.gaps.length;
      default: return d.items.filter((i) => i.shelf === sid).length;
    }
  }
  const total = (bid) => WH.SHELVES.reduce((n, s) => n + count(bid, s.id), 0);
  const newRules = (bid) => db(bid).rules.filter((r) => r.status === 'new');
  const tabOf = (key, def) => S.ui.tab[key] || def;
  function applyTheme() {
    const r = document.documentElement;
    r.dataset.theme = S.theme === 'system' ? (mq.matches ? 'dark' : 'light') : S.theme;
  }
  mq.addEventListener('change', () => { if (S.theme === 'system') applyTheme(); });
  function appearance(id = 'look') {
    const open = S.ui.menu === id;
    return `<div class="look"><button type="button" class="iconbtn" aria-label="Appearance" title="Light or dark" data-act="menu" data-id="${id}" aria-expanded="${open}" aria-haspopup="menu">${ic('appearance')}</button>
      ${open ? `<div class="ds-menu pop pop--right look__menu" role="menu">
        <div class="ds-menu__header">Appearance</div>
        <div class="look__mode">${tabs([{ id: 'light', label: 'Light', icon: 'sun' }, { id: 'dark', label: 'Dark', icon: 'moon' }, { id: 'system', label: 'System', icon: 'monitor' }], S.theme, 'mode', 'ds-tabs--border ds-tabs--full')}</div>
      </div>` : ''}</div>`;
  }


  /* ================= routing ================= */
  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: parts[0] || '', a: parts[1], b: parts[2], c: parts[3], parts };
  }
  const go = (path) => { if (location.hash !== '#' + path) location.hash = path; else render(); };

  // where you land: the first brand still being set up, otherwise your first Warehouse
  function home() {
    const b = S.brands.find((x) => x.status !== 'live') || S.brands[0];
    return b.status === 'live' ? `/w/${b.id}` : `/onboard/${b.id}/${ob(b.id).step || 'brand'}`;
  }
  function guard(r) {
    if (!S.user && r.name !== 'signin') return '/signin';
    if (!S.user) return null;
    if (!['w', 'onboard'].includes(r.name)) return home();
    const b = brand(r.a);
    if (!b) return home();
    if (r.name === 'w' && b.status !== 'live') return `/onboard/${b.id}/${ob(b.id).step || 'brand'}`;
    return null;
  }

  /* ================= render ================= */
  function render() {
    const r = route();
    const redirect = guard(r);
    if (redirect) { location.replace('#' + redirect); return; }
    const key = r.parts.join('/');
    const fresh = key !== S.ui.lastKey;
    if (fresh) { S.ui.panel = null; S.ui.picked = new Set(); S.ui.menu = null; S.ui.editMd = null; S.ui.q = ''; }
    const scroller = $('.card-page') || document.scrollingElement;
    const top = scroller ? scroller.scrollTop : 0;
    const active = document.activeElement && document.activeElement.id;
    const caret = active && document.activeElement.selectionStart;
    S.ui.fresh = fresh;
    let html;
    switch (r.name) {
      case 'signin': html = viewSignIn(); break;
      case 'onboard': html = viewOnboard(brand(r.a), r.b || 'brand'); break;
      case 'w': html = viewWarehouse(brand(r.a), r); break;
      default: html = '';
    }
    S.ui.lastKey = key;
    if (r.name === 'signin') html += `<div class="corner">${appearance('look')}</div>`;
    $('#app').innerHTML = html;
    if (!fresh) { const sc = $('.card-page') || document.scrollingElement; if (sc) sc.scrollTop = top; }
    else { const sc = $('.card-page'); if (sc) sc.scrollTop = 0; window.scrollTo(0, 0); }
    document.body.classList.toggle('panel-open', !!S.ui.panel && r.name === 'w');
    renderModal();
    $('#jumper').innerHTML = jumper();
    if (active) { const el = document.getElementById(active); if (el) { el.focus(); try { if (caret != null) el.setSelectionRange(caret, caret); } catch (e) { /* not a text field */ } } }
    document.title = `${r.name === 'w' && brand(r.a) ? brand(r.a).name + ' · ' : ''}Warehouse`;
  }

  /* ================= sign in: only people ShopOS has given access ================= */
  const logo = () => `<img class="auth__logo light-only" src="assets/brand/logo-ink.svg?v=bw" alt="ShopOS"><img class="auth__logo dark-only" src="assets/brand/logo-white.svg?v=bw" alt="ShopOS">`;

  function viewSignIn() {
    return `<div class="auth"><div class="auth__card ${S.ui.fresh ? 'ds-appear-stagger' : ''}">
      ${logo()}
      <h1>Sign in to Warehouse</h1>
      <p class="auth__lead">Your brand’s memory, for Claude, ChatGPT and Sloosh.</p>
      ${btn('Continue with Google', { kind: 'primary', size: 'lg', block: true, act: 'signin', icon: 'globe' })}
      <div class="or">or</div>
      <div class="stack stack--sm">
        ${field('Work email', input('ui.email', S.ui.email, { id: 'email', type: 'email', ph: 'you@brand.com', icon: 'mail', enter: 'magic' }))}
        ${btn('Email me a sign-in link', { block: true, act: 'magic', size: 'lg' })}
      </div>
      ${S.ui.magicSent ? `<div style="margin-top:16px">${notice('ok', 'ok', `Check ${h(S.ui.email)}`, 'The link works for 15 minutes.', btn('Open link', { size: 'sm', act: 'signin' }))}</div>` : ''}
      <p class="auth__foot">Use the email ShopOS set you up with.</p>
    </div></div>`;
  }

  /* ================= onboarding ================= */
  const STEPS = [
    { id: 'brand', title: 'Tell us about the brand', sub: 'Name and where it lives online' },
    { id: 'scrape', title: 'Read what’s out there', sub: 'Website, socials and ads' },
    { id: 'check', title: 'Check what we filed', sub: 'Brand kit and design.md' },
    { id: 'plugin', title: 'Add it to Claude or ChatGPT', sub: 'One connector, one ID' },
    { id: 'task', title: 'Try a first task', sub: 'Make something in Claude' },
    { id: 'back', title: 'Teach it back', sub: 'File the one you picked' },
  ];
  const SCRAPE_YIELD = { website: 18, instagram: 64, youtube: 9, 'meta-ads': 22, x: 31, pinterest: 40 };
  const SRC_ICON = { website: 'globe', instagram: 'images', youtube: 'videos', 'meta-ads': 'ads', x: 'at', pinterest: 'inspiration' };
  function ob(bid) { return S.ob[bid] || (S.ob[bid] = { step: 'brand', scrape: null, tested: false, plugin: 'claude', task: null, back: { note: '', shelf: 'images', auto: true }, tab: 'kit', reached: 0 }); }

  function viewOnboard(b, step) {
    const idx = STEPS.findIndex((s) => s.id === step);
    const o = b ? ob(b.id) : { reached: 0 };
    if (b) { o.step = step; o.reached = Math.max(o.reached, idx); }
    const name = b ? b.name : (S.ui.newBrand && S.ui.newBrand.name) || 'a new brand';
    const exitTo = S.brands.find((x) => x.status === 'live' && (!b || x.id !== b.id));   // close set-up only if there's a live Warehouse to go back to
    const steps = STEPS.map((s, i) => {
      const cls = step === 'live' || i < idx ? 'is-complete' : i === idx ? 'is-current' : '';
      const link = b && i <= o.reached && i !== idx && step !== 'live' && s.id !== 'scrape';
      return `<li class="ds-steps-v__step ${cls} ${link ? 'is-link' : ''}" ${i === idx ? 'aria-current="step"' : ''} ${link ? `data-act="nav" data-id="/onboard/${b.id}/${s.id}"` : ''}><span class="ds-steps-v__rail"><span class="ds-step-icon">${ic('tick')}</span></span><span class="ds-steps-v__body"><span class="ds-steps-v__title">${s.title}</span><span class="ds-steps-v__sub">${s.sub}</span></span></li>`;
    }).join('');
    let main;
    switch (step) {
      case 'brand': main = obBrand(b); break;
      case 'scrape': main = obScrape(b); break;
      case 'check': main = obCheck(b); break;
      case 'plugin': main = obPlugin(b); break;
      case 'task': main = obTask(b); break;
      case 'back': main = obBack(b); break;
      case 'live': main = obLive(b); break;
      default: main = obBrand(b);
    }
    return `<div class="focus">
      <aside class="focus__side">
        <div class="rail__logo"><img class="light-only" src="assets/brand/logo-ink.svg?v=bw" alt="ShopOS"><img class="dark-only" src="assets/brand/logo-white.svg?v=bw" alt="ShopOS"><span>Warehouse</span></div>
        <div class="row">${b ? mark(b) : `<span class="mark" style="background:var(--fg-quinary)">+</span>`}<span class="strong">${h(name)}</span></div>
        <ol class="ds-steps-v">${steps}</ol>
      </aside>
      <div class="focus__main">
        <div class="focus__bar"><span class="topbar__title">Set up ${h(name)}</span><span class="muted xs hide-sm">${step === 'live' ? 'Done' : `Step ${idx + 1} of ${STEPS.length}`}</span>${appearance('look')}${exitTo ? iconbtn('x', 'Close set-up', 'nav', `data-id="/w/${exitTo.id}"`) : ''}</div>
        <div class="focus__inner ${S.ui.fresh ? 'ds-appear-stagger' : ''}">${step !== 'live' ? `<p class="focus__step-sm xs">Step ${idx + 1} of ${STEPS.length}</p>` : ''}${main}</div>
      </div>
    </div>`;
  }
  const foot = (back, next) => `<div class="focus__foot"><div class="row">${back}</div><div class="row">${next}</div></div>`;

  function obBrand(b) {
    const forId = b ? b.id : '_new';
    let f = S.ui.newBrand;
    if (!f || f._for !== forId) f = S.ui.newBrand = { _for: forId, name: b ? b.name : '', group: b ? b.group || '' : '', website: '', instagram: '', youtube: '', 'meta-ads': '', x: '', pinterest: '', ...(b ? b.links : {}) };
    return `<h1>Tell us about the brand</h1>
      <p class="focus__lead">The Warehouse reads these and files what it finds on nine shelves. The more you give, the less you type later.</p>
      <div class="form-grid">
        <div class="full">${field('Brand name', input('ui.newBrand.name', f.name, { id: 'f-name', ph: 'e.g. Olio Pizza' }))}</div>
        <div class="full">${field('Website', input('ui.newBrand.website', f.website, { id: 'f-web', addon: 'https://', ph: 'brand.com' }), 'Logos, colours, fonts and copy come from here.')}</div>
        ${field('Instagram', input('ui.newBrand.instagram', f.instagram, { id: 'f-ig', icon: 'at', ph: '@brand' }))}
        ${field('YouTube', input('ui.newBrand.youtube', f.youtube, { id: 'f-yt', icon: 'at', ph: '@brand' }))}
        ${field('Meta ad library page', input('ui.newBrand.meta-ads', f['meta-ads'], { id: 'f-meta', ph: 'Page name' }))}
        ${field('X', input('ui.newBrand.x', f.x, { id: 'f-x', icon: 'at', ph: '@brand' }))}
        ${field('Pinterest <span class="muted">(optional)</span>', input('ui.newBrand.pinterest', f.pinterest, { id: 'f-pin', icon: 'at', ph: '@brand' }))}
        ${field('Parent company <span class="muted">(optional)</span>', input('ui.newBrand.group', f.group, { id: 'f-group', ph: 'e.g. Cure Foods' }))}
      </div>
      ${foot('', btn('Read these sources', { kind: 'primary', act: 'ob-start', id: b ? b.id : '' }))}`;
  }

  function startScrape(b) {
    const o = ob(b.id);
    const thin = b.status === 'thin';
    o.scrape = { done: false, rows: WH.SCRAPE_SOURCES.map((s) => ({ id: s, handle: b.links[s], p: 0, found: !b.links[s] ? null : thin ? (s === 'website' ? 5 : 0) : SCRAPE_YIELD[s], speed: 6 + Math.random() * 10 })) };
    clearInterval(o.timer);
    o.timer = setInterval(() => {
      let all = true;
      o.scrape.rows.forEach((r) => { if (r.found == null) return; r.p = Math.min(100, r.p + r.speed); if (r.p < 100) all = false; });
      if (all) { clearInterval(o.timer); o.scrape.done = true; delete S.db[b.id]; db(b.id); }
      if (route().name === 'onboard' && route().a === b.id) render();
      else if (all) { /* finished in the background */ }
    }, 160);
  }
  function obScrape(b) {
    const o = ob(b.id);
    if (!o.scrape) startScrape(b);
    const sc = o.scrape;
    const rows = sc.rows.map((r) => {
      const off = r.found == null;
      const done = !off && r.p >= 100;
      const st = off ? 'Not given' : done ? (r.found ? `${r.found} found` : 'Nothing found') : 'Reading…';
      return `<div class="scrape-row ${off ? 'is-off' : ''} ${done ? 'is-done' : ''}">${ic(done ? 'ok' : SRC_ICON[r.id])}<span class="strong">${h(WH.SOURCES[r.id])}</span>${off ? '<span></span>' : `<div class="ds-progress"><div class="ds-progress__track"><div class="ds-progress__fill" style="width:${Math.round(r.p)}%"></div></div></div>`}<span class="st">${st}</span></div>`;
    }).join('');
    let summary = '';
    if (sc.done) {
      const found = sc.rows.reduce((n, r) => n + (r.found || 0), 0);
      const kept = total(b.id);
      const shelves = WH.SHELVES.filter((s) => count(b.id, s.id) > 0).length;
      summary = b.status === 'thin'
        ? `${notice('warn', 'warn', `Only ${found} things found, all from the website`, 'The Warehouse works best with 30 or more. Add a social handle or upload past work, or carry on and add more later.', '')}
           <div class="row row--wrap" style="margin-top:12px">${btn('Add a source', { act: 'nav', id: `/onboard/${b.id}/brand`, icon: 'plus' })}${btn('Upload past work', { act: 'upload', id: 'images', icon: 'upload' })}</div>`
        : notice('ok', 'ok', `Found ${found}. Kept ${kept} and filed them on ${shelves} shelves.`, 'Duplicates, low-res images and posts older than two years were left out.');
    }
    return `<h1>Reading what’s out there</h1>
      <p class="focus__lead">This takes about a minute. You can leave; we’ll keep going.</p>
      <div class="scrape">${rows}</div>
      <div style="margin-top:20px">${summary}</div>
      ${foot(btn('Back', { kind: 'tertiary', act: 'nav', id: `/onboard/${b.id}/brand`, icon: 'left' }), btn(b.status === 'thin' && sc.done ? 'Carry on anyway' : 'Check what we filed', { kind: 'primary', act: 'nav', id: `/onboard/${b.id}/check`, disabled: !sc.done }))}`;
  }

  function obCheck(b) {
    const o = ob(b.id);
    const d = db(b.id);
    const t = o.tab || 'kit';
    let body;
    if (t === 'kit') body = `<div class="stack stack--lg">${swatches(d)}${specimens(d)}</div>`;
    else if (t === 'md') body = designMd(b, d);
    else body = `<div class="tblwrap"><table class="tbl"><thead><tr><th>Shelf</th><th class="r">Items</th><th>From</th></tr></thead><tbody>${WH.SHELVES.map((s) => {
      const from = [...new Set(d.items.filter((i) => i.shelf === s.id).map((i) => WH.SOURCES[i.source]))].join(', ');
      const n = count(b.id, s.id);
      return `<tr><td><span class="row">${ic(s.icon)}<span class="t1">${s.name}</span></span></td><td class="r num">${n || '<span class="muted">0</span>'}</td><td class="t2">${n ? h(from || (s.id === 'brand-kit' ? 'Website' : s.id === 'voice' ? 'Website, Instagram' : 'Fills up as you work')) : s.id === 'learnings' ? 'Written each night once you start' : 'Fills up as you work'}</td></tr>`;
    }).join('')}</tbody></table></div>`;
    return `<h1>Check what we filed</h1>
      <p class="focus__lead">Every task reads the brand kit and design.md first, so fix anything that looks wrong now.</p>
      ${tabs([{ id: 'kit', label: 'Brand kit' }, { id: 'md', label: 'design.md' }, { id: 'shelves', label: 'All shelves', n: total(b.id) }], t, 'ob-tab')}
      <div style="margin-top:20px">${body}</div>
      ${foot(btn('Back', { kind: 'tertiary', act: 'nav', id: `/onboard/${b.id}/scrape`, icon: 'left' }), btn('Looks right', { kind: 'primary', act: 'nav', id: `/onboard/${b.id}/plugin` }))}`;
  }

  const CONNECTOR = 'https://mcp.shopos.ai/warehouse';
  function pluginSteps(b, which, tested, act = 'ob-test') {
    const app = which === 'claude' ? 'Claude' : 'ChatGPT';
    const where = which === 'claude' ? 'Settings › Connectors › Add custom connector' : 'Settings › Apps & Connectors › Create';
    return `<ol class="numlist">
      <li><b>1</b><div><span>In ${app}, open <span class="strong">${where}</span>.</span></div></li>
      <li><b>2</b><div><span>Paste the connector URL.</span><div class="code"><span>${CONNECTOR}</span>${btn('Copy', { size: 'sm', kind: 'tertiary', icon: 'copy', act: 'copy', id: CONNECTOR })}</div></div></li>
      <li><b>3</b><div><span>Sign in with ShopOS, then give it ${h(b.name)}’s Warehouse ID.</span><div class="code"><span>${h(b.whId)}</span>${btn('Copy', { size: 'sm', kind: 'tertiary', icon: 'copy', act: 'copy', id: b.whId })}</div></div></li>
      <li><b>4</b><div><span>Run a test call to check ${app} can reach it.</span>
        ${tested ? `<ul class="trace"><li>${ic('ok')}<span>Reached <code>mcp.shopos.ai</code></span></li><li>${ic('ok')}<span>Found <code>${h(b.name)}</code> · ${h(b.whId)}</span></li><li>${ic('ok')}<span>${app} can read 9 shelves and file back to 7</span></li></ul>` : `<div>${btn('Run test call', { act, icon: 'plug' })}</div>`}
      </div></li>
    </ol>`;
  }
  function obPlugin(b) {
    const o = ob(b.id);
    return `<h1>Add it to Claude or ChatGPT</h1>
      <p class="focus__lead">The Warehouse plugs in as a connector. After this, any chat that names ${h(b.name)} starts from what the Warehouse knows.</p>
      ${tabs([{ id: 'claude', label: 'Claude' }, { id: 'chatgpt', label: 'ChatGPT' }], o.plugin, 'ob-plugin', 'ds-tabs--border')}
      <div style="margin-top:24px">${pluginSteps(b, o.plugin, o.tested)}</div>
      ${o.tested ? `<div style="margin-top:20px">${notice('ok', 'ok', `${o.plugin === 'claude' ? 'Claude' : 'ChatGPT'} is connected to ${h(b.name)}`, 'Teammates connect the same way with the same Warehouse ID.')}</div>` : ''}
      ${foot(btn('Back', { kind: 'tertiary', act: 'nav', id: `/onboard/${b.id}/check`, icon: 'left' }), `${o.tested ? '' : btn('Skip for now', { kind: 'tertiary', act: 'nav', id: `/onboard/${b.id}/task` })}${btn('Try a first task', { kind: 'primary', act: 'nav', id: `/onboard/${b.id}/task`, disabled: !o.tested })}`)}`;
  }

  const taskPrompt = (b) => b.id === 'olio-pizza' ? 'Make a flyer for our weekend offer: two large pizzas for ₹699.' : b.status === 'thin' ? `Make an Instagram post for ${b.name}’s new winter harness.` : `Make a launch post for ${b.name}’s new Studio plan.`;
  function obTask(b) {
    const o = ob(b.id);
    const t = o.task;
    const app = o.plugin === 'claude' ? 'Claude' : 'ChatGPT';
    const d = db(b.id);
    let ai = '';
    if (t) {
      const lines = [
        [`<code>warehouse.read("brand-kit")</code> · design.md, ${d.kit.colors.length} colours, ${d.kit.fonts.length} fonts`],
        [`<code>warehouse.read("voice")</code> · tone and ${plural(d.voice.samples.length, 'copy sample')}`],
        [`<code>warehouse.read("images")</code> · ${plural(count(b.id, 'images'), 'past image')}`],
        [`<code>warehouse.read("learnings")</code> · ${d.rules.length ? plural(d.rules.length, 'rule') : 'none yet, they start tonight'}`],
        ['<code>sloosh.make("flyer", 4)</code> · 4 options'],
      ].slice(0, t.shown);
      ai = `<div class="chat__ai"><div class="chat__who">${ic('make')}<span>${app}</span>${t.shown < 6 ? '<span class="ds-loading ds-loading--sm" aria-label="Working"></span>' : ''}</div>
        <ul class="trace">${lines.map((l) => `<li>${ic('ok')}<span>${l[0]}</span></li>`).join('')}</ul>
        ${t.shown >= 6 ? `<p>Here are four. I kept the logo and colours from the brand kit${d.rules.length ? ' and followed your learnings' : ''}. Pick one and I’ll file it back to the Warehouse.</p>
        <div class="chat__results">${t.results.map((r, i) => `<button type="button" class="pickable" aria-pressed="${t.picked === i}" aria-label="Option ${i + 1}" data-act="ob-pick" data-id="${i}">${artHTML(r, '4 / 5')}</button>`).join('')}</div>` : ''}
      </div>`;
    }
    return `<h1>Try a first task</h1>
      <p class="focus__lead">Ask ${app} for something real. It reads the Warehouse first, then Sloosh makes it.</p>
      <div class="chat">
        <div class="chat__me">${h(taskPrompt(b))}</div>
        ${t ? ai : `<div>${btn(`Send in ${app}`, { act: 'ob-send', id: b.id, icon: 'send' })} <span class="muted xs" style="margin-left:8px">Demo: plays what ${app} does</span></div>`}
      </div>
      ${foot(btn('Back', { kind: 'tertiary', act: 'nav', id: `/onboard/${b.id}/plugin`, icon: 'left' }), btn('Teach it back', { kind: 'primary', act: 'nav', id: `/onboard/${b.id}/back`, disabled: !(t && t.picked != null) }))}`;
  }

  function obBack(b) {
    const o = ob(b.id);
    const t = o.task;
    if (!t || t.picked == null) return `<h1>Teach it back</h1><p class="focus__lead">Pick an option in the first task first.</p>${foot(btn('Back', { kind: 'tertiary', act: 'nav', id: `/onboard/${b.id}/task`, icon: 'left' }), '')}`;
    const r = t.results[t.picked];
    return `<h1>Teach it back</h1>
      <p class="focus__lead">File the one you’d use. Tonight the Warehouse reads what you picked and what you changed, and writes its first rules.</p>
      <div class="row" style="align-items:flex-start;gap:20px">
        <div style="width:160px;flex:none;border-radius:var(--radius-card);overflow:hidden">${artHTML(r, '4 / 5')}</div>
        <div class="stack grow">
          ${field('File it to', select(WH.SHELVES.filter((s) => ['images', 'ads', 'inspiration'].includes(s.id)).map((s) => [s.id, s.name]), o.back.shelf, 'data-chg="ob-shelf"'))}
          ${field('What did you change? <span class="muted">(optional)</span>', textarea('ob.' + b.id + '.back.note', o.back.note, 'e.g. Made the price bigger and moved the logo bottom-right', 3, 'obnote'), 'Edits like these become rules.')}
          <label class="ds-toggle ds-toggle--sm"><input class="ds-toggle__input" type="checkbox" role="switch" ${o.back.auto ? 'checked' : ''} data-chg="ob-auto"><span class="ds-toggle__track"></span><span class="ds-toggle__text"><span class="ds-toggle__label">Let ${o.plugin === 'claude' ? 'Claude' : 'ChatGPT'} file picks back on its own</span><span class="ds-toggle__hint">You can change this in Connections.</span></span></label>
        </div>
      </div>
      ${foot(btn('Back', { kind: 'tertiary', act: 'nav', id: `/onboard/${b.id}/task`, icon: 'left' }), btn(`File to ${shelf(o.back.shelf).name}`, { kind: 'primary', act: 'ob-file', id: b.id }))}`;
  }

  function obLive(b) {
    const d = db(b.id);
    const o = ob(b.id);
    return `<span class="big-ok">${ic('ok')}</span>
      <h1>${h(b.name)}’s Warehouse is live</h1>
      <p class="focus__lead">${o.tested ? (o.plugin === 'claude' ? 'Claude' : 'ChatGPT') + ' can read it now.' : 'Connect Claude or ChatGPT any time from Connections.'} Every pick you file back makes the next task better.</p>
      <div class="bento">
        <div class="tile tile--half"><div class="tile__top">${ic('plug')}<span class="tile__title">Plugin</span>${o.tested ? badge('Connected', 'success', true) : badge('Not connected')}</div><p>Use the Warehouse ID in Claude or ChatGPT.</p><div class="code"><span>${h(b.whId)}</span>${btn('', { size: 'sm', kind: 'tertiary', icon: 'copy', act: 'copy', id: b.whId, attrs: 'aria-label="Copy Warehouse ID"' })}</div></div>
        <div class="tile tile--half"><div class="tile__top">${ic('tree')}<span class="tile__title">Folders</span><span class="muted num">${plural(total(b.id), 'item')}</span></div>
          <ul class="tree" style="padding:0;background:none;line-height:24px">${WH.SHELVES.slice(0, 5).map((s) => `<li>${ic('tree')}<span>${s.id}/</span><span class="muted">${count(b.id, s.id)}</span></li>`).join('')}<li class="muted">+ 4 more</li></ul></div>
      </div>
      <div class="sec-h"><h2>Next</h2></div>
      <ol class="numlist">
        <li><b>1</b><div><span class="strong">Invite your team</span><span class="muted">They use the same Warehouse ID, so everyone starts from the same brand.</span><div>${btn('Invite people', { size: 'sm', icon: 'invite', act: 'modal', id: 'invite' })}</div></div></li>
        <li><b>2</b><div><span class="strong">Check tomorrow morning</span><span class="muted">The first learnings are written tonight from what you filed.</span></div></li>
        <li><b>3</b><div><span class="strong">Keep filing back</span><span class="muted">${d.items.length < 30 ? 'Upload past work to fill the thin shelves.' : 'Every task in Claude, ChatGPT or Sloosh can end with Teach it back.'}</span></div></li>
      </ol>
      ${foot('', btn('Open the Warehouse', { kind: 'primary', act: 'nav', id: `/w/${b.id}` }))}`;
  }

  /* ================= warehouse shell ================= */
  function viewWarehouse(b, r) {
    db(b.id);
    const page = r.b === 's' ? r.c : r.b || 'overview';
    const sh = shelf(page);
    const title = sh ? sh.name : page === 'people' ? 'People' : page === 'connections' ? 'Connections' : 'Overview';
    let main;
    if (sh) main = viewShelf(b, sh);
    else if (page === 'people') main = viewPeople(b);
    else if (page === 'connections') main = viewConnections(b);
    else main = viewOverview(b);
    const fresh = S.ui.fresh;
    return `<div class="app">
      ${rail(b, page)}
      <div class="card-page">
        ${topbar(b, title)}
        <main class="${fresh ? 'ds-appear-stagger' : ''}">${main}</main>
      </div>
    </div>
    ${S.ui.panel ? panel(b) : ''}
    ${pickbar(b, page)}
    ${tabbar(b, page)}`;
  }

  function rail(b, page) {
    const d = db(b.id);
    const nr = newRules(b.id).length;
    const item = (href, icon, label, cur, right = '') => `<a class="nav__item" href="#${href}" ${cur ? 'aria-current="page"' : ''}>${ic(icon)}<span class="nav__label">${label}</span>${right}</a>`;
    const others = S.brands;
    return `<nav class="rail" aria-label="Warehouse">
      <div class="rail__top">
        <div class="rail__logo"><img class="light-only" src="assets/brand/logo-ink.svg?v=bw" alt="ShopOS"><img class="dark-only" src="assets/brand/logo-white.svg?v=bw" alt="ShopOS"><span>Warehouse</span></div>
        <div class="ws-wrap">
          <button type="button" class="ws" data-act="menu" data-id="ws" aria-expanded="${S.ui.menu === 'ws'}" aria-haspopup="menu">${mark(b)}<span class="ws__text"><span class="ws__name">${h(b.name)}</span><span class="ws__sub">${h(b.group || 'Brand')}</span></span>${ic('chev')}</button>
          ${S.ui.menu === 'ws' ? `<div class="ds-menu pop" role="menu"><div class="shell-ws-menu__label ds-menu__header xs muted">Switch brand</div>
            ${others.map((o) => `<button type="button" class="ds-menu__item" role="menuitem" data-act="open-brand" data-id="${o.id}">${mark(o)}<span>${h(o.name)}</span>${o.id === b.id ? `<span class="ds-menu__check">${ic('tick')}</span>` : ''}</button>`).join('')}
          </div>` : ''}
        </div>
        <div class="nav" style="margin-top:8px">${item(`/w/${b.id}`, 'home', 'Overview', page === 'overview')}</div>
        <div class="nav__heading">Shelves</div>
        <div class="nav">${WH.SHELVES.map((s) => item(`/w/${b.id}/s/${s.id}`, s.icon, s.name, page === s.id, s.id === 'learnings' && nr ? `<span class="nav__count">${nr}</span>` : `<span class="nav__n">${count(b.id, s.id) || ''}</span>`)).join('')}</div>
        <div class="nav__heading">Brand</div>
        <div class="nav">
          ${item(`/w/${b.id}/people`, 'team', 'People', page === 'people')}
          ${item(`/w/${b.id}/connections`, 'plug', 'Connections', page === 'connections')}
        </div>
      </div>
      <div class="rail__bottom ws-wrap">
        <button type="button" class="ws" data-act="menu" data-id="acct" aria-expanded="${S.ui.menu === 'acct'}"><span class="ds-avatar ds-avatar--sm">${h(WH.USER.initials)}</span><span class="ws__text"><span class="ws__name">${h(WH.USER.name)}</span><span class="ws__sub">${h(WH.USER.email)}</span></span></button>
        ${S.ui.menu === 'acct' ? `<div class="ds-menu pop pop--up" role="menu">
          <button type="button" class="ds-menu__item" role="menuitem" data-act="menu" data-id="look">${ic('appearance')}<span>Appearance</span></button>
          <hr class="ds-menu__divider">
          <button type="button" class="ds-menu__item" role="menuitem" data-act="signout">${ic('logout')}<span>Sign out</span></button>
        </div>` : ''}
      </div>
    </nav>`;
  }

  function topbar(b, title) {
    const d = db(b.id);
    const nr = newRules(b.id);
    const notes = [];
    if (nr.length) notes.push({ icon: 'learnings', text: `${plural(nr.length, 'new rule')} from last night`, sub: 'Keep or drop them', href: `/w/${b.id}/s/learnings`, tab: ['learnings', 'new'] });
    d.activity.filter((a) => a.who === 'Claude' || a.who === 'ChatGPT').slice(0, 2).forEach((a) => notes.push({ icon: 'make', text: `${a.who} ${a.text.replace(/<[^>]+>/g, '')}`, sub: ago(a.date), href: `/w/${b.id}/s/${a.go}` }));
    const synced = S.ui.syncing ? 'Syncing…' : `Synced ${ago(S.syncedAt[b.id] || S.now())}`;
    return `<header class="topbar">
      <div class="topbar__title"><span class="hide-sm muted">${h(b.name)}</span><span class="hide-sm muted">/</span><span>${h(title)}</span></div>
      <div class="topbar__right">
        <button type="button" class="idbtn hide-sm" data-act="copy" data-id="${h(b.whId)}" title="Copy Warehouse ID">${h(b.whId)}${ic('copy')}</button>
        <button type="button" class="syncbtn hide-sm" data-act="sync" title="Assets made in Claude, ChatGPT and Sloosh land here">${`<span class="sync-dot ${S.ui.syncing ? 'is-busy' : ''}"></span>`}${synced}</button>
        ${appearance('look')}
        <button type="button" class="iconbtn" aria-label="Notifications" data-act="menu" data-id="bell" aria-expanded="${S.ui.menu === 'bell'}">${ic('bell')}${nr.length ? '<span class="iconbtn__dot"></span>' : ''}</button>
        ${S.ui.menu === 'bell' ? `<div class="ds-menu pop pop--right" role="menu" style="top:calc(100% + 8px);width:320px">
          <div class="ds-menu__header">Notifications</div>
          ${notes.length ? notes.map((n) => `<button type="button" class="ds-menu__item" role="menuitem" data-act="note" data-id="${n.href}" ${n.tab ? `data-tab="${n.tab.join(':')}"` : ''}>${ic(n.icon)}<span class="grow" style="display:flex;flex-direction:column"><span>${h(n.text)}</span><span class="xs muted">${h(n.sub)}</span></span></button>`).join('') : '<div class="ds-menu__header muted">Nothing new</div>'}
        </div>` : ''}
        <button type="button" class="ds-btn ds-btn--primary" data-act="make">${ic('make')}<span>Make with Sloosh</span></button>
      </div>
    </header>`;
  }

  function tabbar(b, page) {
    const a = (href, icon, label, cur) => `<a href="#${href}" ${cur ? 'aria-current="page"' : ''}>${ic(icon)}<span>${label}</span></a>`;
    return `<nav class="tabbar" aria-label="Warehouse">
      ${a(`/w/${b.id}`, 'home', 'Home', page === 'overview')}
      <div style="flex:1;display:flex"><button type="button" data-act="menu" data-id="tab-shelves" ${shelf(page) ? 'aria-current="page"' : ''} style="flex:1">${ic('grid')}<span>Shelves</span></button>
        ${S.ui.menu === 'tab-shelves' ? `<div class="ds-menu pop" role="menu">${WH.SHELVES.map((s) => `<button type="button" class="ds-menu__item" role="menuitem" data-act="nav" data-id="/w/${b.id}/s/${s.id}">${ic(s.icon)}<span>${s.name}</span><span class="ds-menu__check xs muted num">${count(b.id, s.id)}</span></button>`).join('')}</div>` : ''}</div>
      <button type="button" data-act="make">${ic('make')}<span>Make</span></button>
      ${a(`/w/${b.id}/people`, 'team', 'People', page === 'people')}
      ${a(`/w/${b.id}/connections`, 'plug', 'Connect', page === 'connections')}
    </nav>`;
  }

  /* ================= overview: a bento of fill tiles (rule 30) ================= */
  function loopHTML(b) {
    const cur = S.loop[b.id] || 1;
    const steps = ['Start at the Warehouse', 'Make with Sloosh', 'Teach it back'];
    return `<div class="loop">${steps.map((s, i) => `${i ? ic('right') : ''}<span class="loop__step ${i + 1 < cur ? 'is-done' : ''} ${i + 1 === cur ? 'is-on' : ''}"><b>${i + 1}</b>${s}</span>`).join('')}</div>`;
  }
  function viewOverview(b) {
    const d = db(b.id);
    const nr = newRules(b.id);
    const on = d.rules.filter((r) => r.status === 'on').length;
    const media = (sid) => d.items.filter((i) => i.shelf === sid).slice(0, 6);
    const strip = (sid) => `<div class="tile__strip">${media(sid).map((it) => artHTML(it.art, '1 / 1', '', it.url)).join('')}</div>`;
    const shelfTile = (s) => {
      let foot = '';
      if (['images', 'videos', 'ads', 'inspiration'].includes(s.id)) foot = media(s.id).length ? strip(s.id) : '<div class="tile__foot">Empty</div>';
      else if (s.id === 'brand-kit') foot = `<div class="tile__foot"><span class="dots">${d.kit.colors.map((c) => `<i style="background:${c.hex}"></i>`).join('')}</span><span>design.md</span></div>`;
      else if (s.id === 'voice') foot = `<div class="tile__foot"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">“${h(d.voice.samples[0] ? d.voice.samples[0].text : d.voice.tone)}”</span></div>`;
      else if (s.id === 'learnings') foot = `<div class="tile__foot">${nr.length ? badge(`${nr.length} new`, 'warning', true) : ''}<span>${plural(on, 'active rule')}</span></div>`;
      else if (s.id === 'playbook') foot = `<div class="tile__foot">${d.playbook.length ? d.playbook.slice(0, 2).map((p) => h(p.title)).join(' · ') : 'No tasks saved yet'}</div>`;
      else if (s.id === 'category') foot = `<div class="tile__foot">${plural(d.competitors.length, 'competitor')} · ${plural(d.gaps.length, 'gap')}</div>`;
      return `<a class="tile tile--third" href="#/w/${b.id}/s/${s.id}"><div class="tile__top">${ic(s.icon)}<span class="tile__title">${s.name}</span><span class="tile__n" style="font-size:var(--text-lg);line-height:var(--text-lg--lh)">${count(b.id, s.id)}</span></div>${foot}</a>`;
    };
    return `<div class="page-h"><div><h1>${h(b.name)}</h1><p>Everything Claude, ChatGPT and Sloosh know about this brand, on nine shelves.</p></div></div>
      <div class="bento">
        <div class="tile tile--full"><div class="tile__top"><span class="tile__title">The loop</span></div>${loopHTML(b)}<p class="xs muted">Every task starts here, gets made with Sloosh, and the pick comes back to teach the Warehouse.</p></div>
        ${nr.length ? `<a class="tile tile--wide" href="#/w/${b.id}/s/learnings" data-act="tabnav" data-tab="learnings:new"><div class="tile__top">${ic('learnings')}<span class="tile__title">Last night’s learnings</span>${badge(`${nr.length} new`, 'warning', true)}</div>
          <ul class="trace">${nr.slice(0, 3).map((r) => `<li style="animation:none">${ic('right')}<span>${h(r.text)}</span></li>`).join('')}</ul><div class="tile__foot">Keep or drop them</div></a>`
        : `<div class="tile tile--wide"><div class="tile__top">${ic('learnings')}<span class="tile__title">Learnings</span></div><p>${on ? `${plural(on, 'rule')} shape every task. New ones are written each night from what people change.` : 'The first rules are written tonight from what you file back.'}</p></div>`}
        <a class="tile tile--third" href="#/w/${b.id}/connections"><div class="tile__top">${ic('plug')}<span class="tile__title">Claude and ChatGPT</span></div>
          <div class="row row--wrap">${badge('Claude', d.plugin.claude ? 'success' : '', true)}${badge('ChatGPT', d.plugin.chatgpt ? 'success' : '', true)}</div>
          <div class="tile__foot num">${h(b.whId)}</div></a>
        ${WH.SHELVES.map(shelfTile).join('')}
        <div class="tile tile--wide"><div class="tile__top">${ic('clock')}<span class="tile__title">Recent</span></div>
          ${d.activity.length ? `<ul class="feed">${d.activity.slice(0, 4).map(feedItem).join('')}</ul>` : '<p>Nothing yet. Things made in Claude, ChatGPT and Sloosh show up here as they’re filed.</p>'}</div>
        <a class="tile tile--third" href="#/w/${b.id}/people"><div class="tile__top">${ic('team')}<span class="tile__title">People</span></div>
          <div class="ds-avatar-group ds-avatar-group--xs"><div class="ds-avatar-group__stack">${d.people.slice(0, 5).map((p) => `<span class="ds-avatar ds-avatar--xs">${h(initials(p.name))}</span>`).join('')}</div></div>
          <div class="tile__foot">${plural(d.people.length, 'person', 'people')}</div></a>
      </div>`;
  }
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const feedItem = (a) => `<li><span class="feed__icon">${ic(a.icon)}</span><div class="feed__text"><span><b>${h(a.who)}</b> ${a.text}</span><div class="feed__meta">${ago(a.date)}${a.detail ? ` · ${h(a.detail)}` : ''}</div></div></li>`;

  /* ================= shelves ================= */
  function pageHead(sh, actions = '') {
    return `<div class="page-h"><div><h1>${sh.name}</h1><p>${sh.blurb}</p></div>${actions ? `<div class="page-h__actions">${actions}</div>` : ''}</div>`;
  }
  function viewShelf(b, sh) {
    const d = db(b.id);
    if (S.ui.emptyDemo) return pageHead(sh) + shelfEmpty(sh);
    switch (sh.id) {
      case 'brand-kit': return shelfKit(b, sh, d);
      case 'voice': return shelfVoice(b, sh, d);
      case 'ads': return shelfAds(b, sh, d);
      case 'category': return shelfCategory(b, sh, d);
      case 'learnings': return shelfLearnings(b, sh, d);
      case 'playbook': return shelfPlaybook(b, sh, d);
      case 'inspiration': return pageHead(sh, btn('Save a link', { icon: 'link', act: 'modal', id: 'link' })) + library(b, sh, d.items.filter((i) => i.shelf === 'inspiration'));
      default: return pageHead(sh) + library(b, sh, d.items.filter((i) => i.shelf === sh.id));
    }
  }
  const EMPTY = {
    'brand-kit': ['No brand kit yet', 'Add a website in Connections › Sources, or upload logos and a style guide.'],
    images: ['No images yet', 'Upload past work, or file back what you make in Claude, ChatGPT or Sloosh.'],
    videos: ['No videos yet', 'Add YouTube or Instagram in Connections, or upload reels and films.'],
    voice: ['No voice yet', 'Add copy that ran. The Warehouse learns the tone from it.'],
    ads: ['No ads yet', 'Add the Meta ad library page in Connections to pull past ads and results.'],
    category: ['No competitors yet', 'Add a few competitors and the Warehouse finds what nobody else is making.'],
    inspiration: ['Nothing saved yet', 'Save links and screenshots the team likes. Sloosh can use any of them as a style reference.'],
    learnings: ['No learnings yet', 'Each night the Warehouse writes rules from what people picked and changed. File something back to start.'],
    playbook: ['No tasks yet', 'Save how this brand does a task, step by step, so every run starts the same way.'],
  };
  function shelfEmpty(sh) {
    const [t, s] = EMPTY[sh.id];
    const act = sh.id === 'playbook' ? btn('New task', { icon: 'plus', act: 'modal', id: 'playbook' }) : sh.id === 'voice' ? btn('Add a sample', { icon: 'plus', act: 'modal', id: 'sample' }) : sh.id === 'learnings' ? btn('Make with Sloosh', { icon: 'make', act: 'make' }) : sh.id === 'category' ? btn('Add a competitor', { icon: 'plus', act: 'modal', id: 'competitor' }) : btn('Upload', { icon: 'upload', act: 'upload', id: sh.id });
    return empty(sh.icon, t, s, act);
  }

  /* library pattern (rule 28): kind tabs left, filters right, upload tile first, floating bar when ticked */
  function library(b, sh, all, opts = {}) {
    const key = opts.key || `${b.id}:${sh.id}`;
    const kinds = [
      { id: 'all', label: 'All', test: () => true },
      { id: 'scraped', label: 'Scraped', test: (i) => WH.SCRAPE_SOURCES.includes(i.source) },
      { id: 'made', label: 'Made', test: (i) => ['sloosh', 'claude', 'chatgpt'].includes(i.source) },
      { id: 'uploaded', label: 'Uploaded', test: (i) => ['uploaded', 'link'].includes(i.source) },
    ];
    const k = tabOf(key, 'all');
    const sort = S.ui.sort[key] || 'new';
    const view = S.ui.view[key] || 'grid';
    const q = S.ui.q.trim().toLowerCase();
    let list = all.filter(kinds.find((x) => x.id === k).test).filter((i) => !q || i.title.toLowerCase().includes(q) || i.tags.some((t) => t.includes(q)));
    list = list.slice().sort((x, y) => sort === 'new' ? y.date - x.date : sort === 'old' ? x.date - y.date : x.title.localeCompare(y.title));
    const picking = S.ui.picked.size > 0;
    const tools = `<div class="tools" data-key="${key}">
      ${opts.kinds === false ? '' : tabs(kinds.map((x) => ({ id: x.id, label: x.label, n: all.filter(x.test).length })), k, 'kind')}
      <span class="spacer"></span>
      ${input('ui.q', S.ui.q, { id: 'q', size: 'sm', icon: 'search', ph: 'Search', live: true })}
      ${select([['new', 'Newest'], ['old', 'Oldest'], ['az', 'A to Z']], sort, `data-chg="sort" data-id="${key}" aria-label="Sort"`, 'ds-select--sm')}
      ${tabs([{ id: 'grid', icon: 'grid', aria: 'Grid' }, { id: 'list', icon: 'list', aria: 'List' }], view, 'view', 'ds-tabs--border')}
    </div>`;
    if (!all.length) return shelfEmpty(sh);
    if (!list.length) return tools + empty('search', 'Nothing matches', q ? `Nothing on ${sh.name} matches “${h(S.ui.q)}”.` : 'Nothing of this kind yet.', btn('Clear', { kind: 'tertiary', act: 'clear-filter', id: key }));
    const aspect = sh.id === 'videos' && all[0] && all[0].aspect === '16 / 9' ? '16 / 9' : sh.id === 'videos' ? '9 / 16' : sh.id === 'inspiration' ? '3 / 4' : '4 / 5';
    if (view === 'list') {
      return tools + `<div class="tblwrap"><table class="tbl"><thead><tr><th class="w-check"></th><th>Name</th><th>Source</th><th>Tags</th><th class="r">Added</th></tr></thead><tbody>
        ${list.map((it) => `<tr class="is-click" data-act="open" data-type="item" data-id="${it.id}" ${S.ui.panel && S.ui.panel.id === it.id ? 'aria-current="true"' : ''}><td class="w-check">${check(S.ui.picked.has(it.id), 'pick', it.id, 'Select ' + it.title)}</td><td><div class="lead">${itemArt(it, '1 / 1')}<div><div class="t1">${h(it.title)}</div>${it.isNew ? badge('New', 'success') : ''}</div></div></td><td class="t2 nowrap">${h(WH.SOURCES[it.source])}</td><td><div class="tags">${it.tags.map((t) => `<span class="ds-tag">${h(t)}</span>`).join('')}</div></td><td class="r t2 nowrap">${fmt(it.date)}</td></tr>`).join('')}
      </tbody></table></div>`;
    }
    return tools + `<div class="pics ${sh.id === 'videos' && aspect === '16 / 9' ? 'pics--wide' : ''} ${picking ? 'is-picking' : ''}">
      <div class="pic"><button type="button" class="upload-tile" style="aspect-ratio:${aspect}" data-act="upload" data-id="${sh.id}" data-drop="${sh.id}">${ic('upload')}<span class="strong">Upload</span><span class="xs">or drop files here</span></button></div>
      ${list.map((it) => `<div class="pic" ${S.ui.panel && S.ui.panel.id === it.id ? 'aria-current="true"' : ''}>
        <span class="pic__check">${check(S.ui.picked.has(it.id), 'pick', it.id, 'Select ' + it.title)}</span>
        <button type="button" class="pic__hit" data-act="open" data-type="item" data-id="${it.id}" aria-label="${h(it.title)}"><div class="pic__art">${itemArt(it, aspect)}${it.isNew ? `<span class="pic__badge">${badge('New', 'success')}</span>` : ''}</div></button>
        <div class="pic__text"><span class="pic__title">${h(it.title)}</span><span class="pic__sub">${h(WH.SOURCES[it.source])} · ${fmt(it.date)}</span></div>
      </div>`).join('')}
    </div>`;
  }

  function pickbar(b, page) {
    if (!S.ui.picked.size) return '';
    const n = S.ui.picked.size;
    const isAds = page === 'ads';
    return `<div class="pickbar" role="toolbar" aria-label="Selected">
      <span class="pickbar__n">${n} selected</span>
      ${isAds ? btn('Make more like these', { size: 'sm', icon: 'make', act: 'make-like' }) : ''}
      ${btn('Tag', { size: 'sm', kind: 'tertiary', act: 'modal', id: 'tag' })}
      ${btn('Move', { size: 'sm', kind: 'tertiary', act: 'modal', id: 'move' })}
      ${btn('Download', { size: 'sm', kind: 'tertiary', act: 'download' })}
      ${btn('Delete', { size: 'sm', kind: 'tertiary', act: 'modal', id: 'delete' })}
      ${iconbtn('x', 'Clear selection', 'unpick')}
    </div>`;
  }

  /* Brand kit */
  function swatches(d) {
    return `<div><div class="sec-h"><h2>Colours</h2><span class="muted xs">Click a colour to copy it</span></div><div class="swatches">${d.kit.colors.map((c) => `<button type="button" class="swatch" data-act="copy" data-id="${c.hex}"><span class="swatch__chip" style="background:${c.hex}"></span><span class="strong">${h(c.name)}</span><span class="swatch__hex">${h(c.hex)} · ${h(c.role)}${ic('copy')}</span></button>`).join('')}</div></div>`;
  }
  function specimens(d) {
    return `<div><div class="sec-h"><h2>Type</h2></div><div class="specimens">${d.kit.fonts.map((f) => `<div class="specimen"><div class="row row--between"><span class="strong">${h(f.name)}</span><span class="muted">${h(f.role)} · ${f.weight}</span></div><div class="specimen__aa" style="font-family:'${h(f.name)}',var(--font-display);font-weight:${f.weight}">Aa</div><div class="sec">${h(f.sample)}</div></div>`).join('')}</div></div>`;
  }
  function designMd(b, d) {
    if (S.ui.editMd != null) {
      return `<div class="stack">${notice('', 'info', 'Every task reads this first', 'Claude, ChatGPT and Sloosh read design.md before they make anything for ' + h(b.name) + '.')}
        <textarea class="doc-edit" id="md" data-bind="ui.editMd">${h(S.ui.editMd)}</textarea>
        <div class="row row--end">${btn('Cancel', { kind: 'tertiary', act: 'md-cancel' })}${btn('Save design.md', { kind: 'primary', act: 'md-save' })}</div></div>`;
    }
    return `<div class="stack"><div class="row row--between"><span class="muted">${d.kit.mdEdited ? `Edited by ${h(WH.USER.first)} ${ago(d.kit.mdEdited)}` : 'Written from the website and socials at set-up'}</span><div class="row">${btn('Copy', { size: 'sm', kind: 'tertiary', icon: 'copy', act: 'copy', id: d.kit.designMd })}${btn('Edit', { size: 'sm', icon: 'edit', act: 'md-edit' })}</div></div><pre class="doc">${h(d.kit.designMd)}</pre></div>`;
  }
  function shelfKit(b, sh, d) {
    const key = `${b.id}:brand-kit`;
    const t = tabOf(key, 'colours');
    let body;
    if (t === 'colours') body = swatches(d).replace('<div class="sec-h"><h2>Colours</h2>', '<div class="sec-h" style="margin-top:0"><span></span>');
    else if (t === 'type') body = specimens(d).replace('<div class="sec-h"><h2>Type</h2></div>', '');
    else if (t === 'logos') body = `<div class="pics pics--wide">${d.kit.logos.map((l) => `<div class="pic"><button type="button" class="pic__hit" data-act="open" data-type="logo" data-id="${l.id}" aria-label="${h(l.title)}"><div class="pic__art"><div class="logo-art" style="background:${l.on};color:${l.ink}">${l.mark ? h(b.name[0]) : h(b.name.toLowerCase())}</div></div></button><div class="pic__text"><span class="pic__title">${h(l.title)}</span><span class="pic__sub">${h(l.file)}</span></div></div>`).join('')}
      <div class="pic"><button type="button" class="upload-tile" style="aspect-ratio:4 / 3" data-act="upload" data-id="brand-kit">${ic('upload')}<span class="strong">Upload a logo</span><span class="xs">SVG or PNG</span></button></div></div>`;
    else body = designMd(b, d);
    return pageHead(sh) + tabs([{ id: 'colours', label: 'Colours', n: d.kit.colors.length }, { id: 'type', label: 'Type', n: d.kit.fonts.length }, { id: 'logos', label: 'Logos', n: d.kit.logos.length }, { id: 'md', label: 'design.md' }], t, 'tab') + `<div style="margin-top:20px">${body}</div>`;
  }

  /* Voice */
  function shelfVoice(b, sh, d) {
    const key = `${b.id}:voice`;
    const t = tabOf(key, 'tone');
    const v = d.voice;
    let body;
    if (t === 'tone') {
      body = `<div class="stack"><div class="quote">${h(v.tone)}</div>
        ${v.traits.length ? `<dl class="facts">${v.traits.map(([k, val]) => `<dt>${h(k)}</dt><dd>${h(val)}</dd>`).join('')}</dl>` : ''}
        <div>${btn('Edit tone', { size: 'sm', icon: 'edit', act: 'modal', id: 'tone' })}</div></div>`;
    } else if (t === 'words') {
      const group = (kind, title, hint) => `<div class="tile tile--half" style="min-height:0"><div class="tile__top"><span class="tile__title">${title}</span><span class="muted num">${v[kind].length}</span></div><p class="xs muted">${hint}</p>
        <div class="tags">${v[kind].map((w, i) => `<span class="ds-tag ds-tag--md">${h(w)}<button type="button" class="ds-tag__close" aria-label="Remove ${h(w)}" data-act="word-del" data-id="${kind}:${i}">${ic('x')}</button></span>`).join('')}
        <input class="tag-add" placeholder="Add a word" data-enter="word-add" data-id="${kind}" aria-label="Add a word to ${title}"></div></div>`;
      body = `<div class="bento">${group('use', 'Use', 'Claude and Sloosh reach for these.')}${group('avoid', 'Avoid', 'Never in copy for this brand. Press Enter to add.')}</div>`;
    } else {
      body = v.samples.length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th>Copy</th><th>Where it ran</th><th>How it did</th><th class="r">Added</th></tr></thead><tbody>
        ${v.samples.map((s) => `<tr class="is-click" data-act="open" data-type="sample" data-id="${s.id}" ${S.ui.panel && S.ui.panel.id === s.id ? 'aria-current="true"' : ''}><td class="wrap"><span class="t1">“${h(s.text)}”</span>${s.isNew ? ' ' + badge('New', 'success') : ''}</td><td class="nowrap">${h(s.where)}</td><td class="t2 nowrap">${h(s.result)}</td><td class="r t2 nowrap">${fmt(s.date)}</td></tr>`).join('')}
      </tbody></table></div>` : empty('voice', 'No copy samples yet', 'Add copy that ran and how it did.', btn('Add a sample', { icon: 'plus', act: 'modal', id: 'sample' }));
    }
    return pageHead(sh, btn('Add a sample', { icon: 'plus', act: 'modal', id: 'sample' })) + tabs([{ id: 'tone', label: 'Tone' }, { id: 'words', label: 'Words', n: v.use.length + v.avoid.length }, { id: 'samples', label: 'Copy samples', n: v.samples.length }], t, 'tab') + `<div style="margin-top:20px">${body}</div>`;
  }

  /* Ads: a table with results, sortable; tick winners and make more like them */
  function shelfAds(b, sh, d) {
    const key = `${b.id}:ads`;
    const all = d.items.filter((i) => i.shelf === 'ads');
    if (!all.length) return pageHead(sh) + shelfEmpty(sh);
    const t = tabOf(key, 'all');
    const s = S.ui.sort[key] || { k: 'roas', dir: -1 };
    const kinds = { all: () => true, winners: (i) => i.roas >= 3, made: (i) => i.source === 'sloosh' };
    const list = all.filter(kinds[t]).slice().sort((x, y) => s.k === 'ran' ? (x.ran - y.ran) * s.dir : (x[s.k] - y[s.k]) * s.dir);
    const th = (k, label) => `<th class="r"><button type="button" class="sortbtn" data-act="sort-col" data-id="${k}" aria-pressed="${s.k === k}">${label}${s.k === k ? ic('sort') : ''}</button></th>`;
    return pageHead(sh, '') + `<div class="tools">${tabs([{ id: 'all', label: 'All', n: all.length }, { id: 'winners', label: 'Winners', n: all.filter(kinds.winners).length }, { id: 'made', label: 'Made in Sloosh', n: all.filter(kinds.made).length }], t, 'tab')}<span class="spacer"></span><span class="muted xs">Tick the ones that worked, then make more like them</span></div>
      <div class="tblwrap"><table class="tbl"><thead><tr><th class="w-check"></th><th>Ad</th>${th('ran', 'Ran')}${th('spend', 'Spend')}${th('ctr', 'CTR')}${th('roas', 'ROAS')}</tr></thead><tbody>
      ${list.map((it) => `<tr class="is-click" data-act="open" data-type="item" data-id="${it.id}" ${S.ui.panel && S.ui.panel.id === it.id ? 'aria-current="true"' : ''}><td class="w-check">${check(S.ui.picked.has(it.id), 'pick', it.id, 'Select ' + it.title)}</td><td><div class="lead">${itemArt(it, '1 / 1')}<div><div class="t1">${h(it.title)}</div><div class="t2">${h(WH.SOURCES[it.source])}</div></div></div></td><td class="r t2 nowrap">${fmt(it.ran || it.date)}</td><td class="r num">₹${it.spend}k</td><td class="r num">${it.ctr}%</td><td class="r num">${it.roas >= 3 ? `<span class="strong">${it.roas}×</span>` : it.roas + '×'}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  /* Category */
  function shelfCategory(b, sh, d) {
    const key = `${b.id}:category`;
    const t = tabOf(key, 'gaps');
    const refs = d.items.filter((i) => i.shelf === 'category');
    let body;
    if (t === 'gaps') {
      body = d.gaps.length ? `<div class="bento">${d.gaps.map((g) => `<div class="tile tile--third"><div class="tile__top"><span class="tile__title">${h(g.title)}</span></div><p>${h(g.why)}</p><div class="tile__foot">${badge(g.kind)}<span class="grow"></span>${btn('Brief Sloosh', { size: 'sm', icon: 'make', act: 'brief-gap', id: g.id })}</div></div>`).join('')}</div>`
        : empty('category', 'No gaps found yet', 'Add competitors and the Warehouse looks for what nobody is making.', btn('Add a competitor', { icon: 'plus', act: 'modal', id: 'competitor' }));
    } else if (t === 'competitors') {
      body = d.competitors.length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th>Competitor</th><th class="r">Posts a week</th><th>Colours</th><th>Most posted</th><th>What stands out</th></tr></thead><tbody>
        ${d.competitors.map((c, i) => `<tr><td><div class="t1">${h(c.name)}</div><div class="t2">${h(c.handle)}</div></td><td class="r num">${c.perWeek}</td><td><span class="dots">${c.colors.map((x) => `<i style="background:${x}"></i>`).join('')}</span></td><td class="nowrap">${h(c.format)}</td><td class="t2 wrap">${h(c.note)}</td></tr>`).join('')}
      </tbody></table></div>` : empty('category', 'No competitors yet', 'Add a few and the Warehouse reads what they post.', btn('Add a competitor', { icon: 'plus', act: 'modal', id: 'competitor' }));
    } else body = library(b, sh, refs, { key: `${b.id}:category-visual`, kinds: false });
    return pageHead(sh, btn('Add a competitor', { icon: 'plus', act: 'modal', id: 'competitor' })) + `<div class="tools">${tabs([{ id: 'gaps', label: 'Gaps', n: d.gaps.length }, { id: 'competitors', label: 'Competitors', n: d.competitors.length }, { id: 'visual', label: 'What they post', n: refs.length }], t, 'tab')}</div>${body}`;
  }

  /* Learnings: rules as a table (rule 30) */
  function shelfLearnings(b, sh, d) {
    const key = `${b.id}:learnings`;
    const groups = { new: d.rules.filter((r) => r.status === 'new'), on: d.rules.filter((r) => r.status === 'on'), off: d.rules.filter((r) => r.status === 'off') };
    const t = tabOf(key, groups.new.length ? 'new' : 'on');
    const list = groups[t];
    const rows = list.map((r) => `<tr class="is-click" data-act="open" data-type="rule" data-id="${r.id}" ${S.ui.panel && S.ui.panel.id === r.id ? 'aria-current="true"' : ''}>
      <td class="wrap"><span class="t1">${h(r.text)}</span></td>
      <td class="t2 nowrap">${plural(r.edits, 'edit')}</td>
      <td><div class="tags">${r.shelves.map((x) => `<span class="ds-tag">${h(x)}</span>`).join('')}</div></td>
      <td class="t2 nowrap">${t === 'new' ? 'Last night' : fmt(r.date)}</td>
      <td class="r nowrap">${t === 'new' ? `<span class="row row--end">${btn('Drop', { size: 'sm', kind: 'tertiary', act: 'rule-drop', id: r.id })}${btn('Keep', { size: 'sm', act: 'rule-keep', id: r.id })}</span>` : toggle(r.status === 'on', 'rule-toggle', r.id, 'Rule on')}</td>
    </tr>`).join('');
    const msg = { new: ['Nothing new', 'New rules show up here each morning.'], on: ['No active rules', 'Keep a new rule to turn it on.'], off: ['Nothing turned off', 'Rules you turn off stay here.'] }[t];
    return pageHead(sh, groups.new.length > 1 && t === 'new' ? btn(`Keep all ${groups.new.length}`, { act: 'rule-keep-all' }) : '') +
      `<div class="tools">${tabs([{ id: 'new', label: 'New', n: groups.new.length }, { id: 'on', label: 'Active', n: groups.on.length }, { id: 'off', label: 'Off', n: groups.off.length }], t, 'tab')}<span class="spacer"></span><span class="muted xs">${t === 'new' ? 'Written last night from what people changed' : 'Every task in Claude, ChatGPT and Sloosh follows the active rules'}</span></div>` +
      (d.rules.length === 0 ? shelfEmpty(sh) : list.length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th>Rule</th><th>From</th><th>Applies to</th><th>Written</th><th class="r">${t === 'new' ? '' : 'On'}</th></tr></thead><tbody>${rows}</tbody></table></div>` : empty('learnings', msg[0], msg[1]));
  }

  /* Playbook */
  function shelfPlaybook(b, sh, d) {
    if (!d.playbook.length) return pageHead(sh) + shelfEmpty(sh);
    return pageHead(sh, btn('New task', { icon: 'plus', act: 'modal', id: 'playbook' })) + `<div class="tblwrap"><table class="tbl"><thead><tr><th>Task</th><th>Makes</th><th class="r">Steps</th><th class="r">Runs</th><th class="r">Last run</th><th></th></tr></thead><tbody>
      ${d.playbook.map((p) => `<tr class="is-click" data-act="open" data-type="pb" data-id="${p.id}" ${S.ui.panel && S.ui.panel.id === p.id ? 'aria-current="true"' : ''}><td class="t1">${h(p.title)}</td><td>${badge(p.output)}</td><td class="r num">${p.steps.length}</td><td class="r num">${p.runs}</td><td class="r t2 nowrap">${p.last ? ago(p.last) : 'Never'}</td><td class="r">${btn('Run in Claude', { size: 'sm', act: 'run-claude', id: p.id })}</td></tr>`).join('')}
    </tbody></table></div>`;
  }

  /* ================= side panel (the drawer) ================= */
  function panel(b) {
    const d = db(b.id);
    const p = S.ui.panel;
    let title = '', body = '';
    if (p.type === 'item') {
      const it = d.items.find((i) => i.id === p.id);
      if (!it) { S.ui.panel = null; return ''; }
      title = it.title;
      const isAd = it.shelf === 'ads';
      const actions = [
        btn('Make more like this', { icon: 'make', act: 'make-from', id: it.id, cls: 'full' }),
        it.kind === 'video' ? btn('Re-cut', { icon: 'videos', act: 'modal', id: 'recut' }) : '',
        it.shelf === 'inspiration' ? btn('Use as style', { icon: 'inspiration', act: 'make-ref', id: it.id }) : '',
        btn('Move', { icon: 'move', act: 'modal', id: 'move' }),
        btn('Download', { icon: 'download', act: 'download' }),
        btn('Delete', { icon: 'trash', act: 'modal', id: 'delete' }),
      ].filter(Boolean).join('');
      body = `<div class="panel__art">${itemArt(it)}</div>
        <div class="panel__actions">${actions}</div>
        <dl class="facts"><dt>Shelf</dt><dd>${shelf(it.shelf).name}</dd><dt>Source</dt><dd>${h(WH.SOURCES[it.source])}</dd><dt>Added</dt><dd>${fmt(it.date)}</dd>${it.duration ? `<dt>Length</dt><dd class="num">${h(it.duration)}</dd>` : ''}${isAd ? `<dt>Spend</dt><dd class="num">₹${it.spend}k</dd><dt>CTR</dt><dd class="num">${it.ctr}%</dd><dt>ROAS</dt><dd class="num">${it.roas}×</dd>` : ''}</dl>
        <div><div class="label">Tags</div><div class="tags">${it.tags.map((t, i) => `<span class="ds-tag">${h(t)}<button type="button" class="ds-tag__close" aria-label="Remove tag ${h(t)}" data-act="tag-del" data-id="${i}">${ic('x')}</button></span>`).join('')}<input class="tag-add" placeholder="Add tag" data-enter="tag-add" aria-label="Add a tag"></div></div>
        <div><div class="label">Notes for Claude</div>${textarea('panelNote', it.notes || '', 'e.g. Best shot of the oven. Use for night campaigns.', 3, 'pnote')}<p class="ds-hint" style="margin-top:6px">Claude and Sloosh read this whenever they use this item.</p></div>`;
    } else if (p.type === 'logo') {
      const l = d.kit.logos.find((x) => x.id === p.id);
      title = l.title;
      body = `<div class="panel__art"><div class="logo-art" style="background:${l.on};color:${l.ink}">${l.mark ? h(b.name[0]) : h(b.name.toLowerCase())}</div></div>
        <div class="panel__actions">${btn('Download SVG', { icon: 'download', act: 'download' })}${btn('Download PNG', { icon: 'download', act: 'download' })}</div>
        <dl class="facts"><dt>File</dt><dd>${h(l.file)}</dd><dt>Use on</dt><dd><span class="dots"><i style="background:${l.on}"></i></span> ${h(l.on)}</dd><dt>Rule</dt><dd>${h(b.id === 'olio-pizza' ? 'Bottom-right, at most 8% of the frame' : 'Top-left on light')}</dd></dl>`;
    } else if (p.type === 'rule') {
      const r = d.rules.find((x) => x.id === p.id);
      title = 'Rule';
      body = `<div class="quote strong">${h(r.text)}</div>
        <div class="panel__actions">${r.status === 'new' ? btn('Keep', { act: 'rule-keep', id: r.id }) + btn('Drop', { act: 'rule-drop', id: r.id }) : `<label class="ds-toggle ds-toggle--sm full"><input class="ds-toggle__input" type="checkbox" role="switch" ${r.status === 'on' ? 'checked' : ''} data-chg="rule-toggle" data-id="${r.id}"><span class="ds-toggle__track"></span><span class="ds-toggle__text"><span class="ds-toggle__label">${r.status === 'on' ? 'On for every task' : 'Off'}</span></span></label>`}${btn('Edit', { icon: 'edit', act: 'modal', id: 'rule' })}${btn('Delete', { icon: 'trash', act: 'rule-delete', id: r.id })}</div>
        <dl class="facts"><dt>Written</dt><dd>${r.status === 'new' ? 'Last night' : fmt(r.date)}</dd><dt>From</dt><dd>${plural(r.edits, 'edit')} people made</dd><dt>Applies to</dt><dd>${r.shelves.join(', ')}</dd><dt>Used in</dt><dd>${r.applied ? plural(r.applied, 'task') : 'Not yet'}</dd></dl>
        <div><div class="label">Why: the edits it learned from</div><ul class="trace">${r.evidence.map((e) => `<li style="animation:none">${ic('edit')}<span>${h(e)}</span></li>`).join('')}</ul></div>
        ${r.applied ? `<div><div class="label">Where it applied</div><ul class="feed">${[['Claude', 'Weekend offer flyer', 20], ['Sloosh', 'Lunch combo story', 46], ['ChatGPT', 'Caption set', 70]].slice(0, Math.min(3, r.applied)).map(([w, t, hh]) => `<li><span class="feed__icon">${ic('make')}</span><div class="feed__text"><span><b>${w}</b> · ${t}</span><div class="feed__meta">${ago(new Date(S.now() - hh * 3600000))}</div></div></li>`).join('')}</ul></div>` : ''}`;
    } else if (p.type === 'sample') {
      const s = d.voice.samples.find((x) => x.id === p.id);
      title = 'Copy sample';
      body = `<div class="quote">“${h(s.text)}”</div>
        <div class="panel__actions">${btn('Copy', { icon: 'copy', act: 'copy', id: s.text })}${btn('Write more like this', { icon: 'make', act: 'make-copy', id: s.id })}${btn('Delete', { icon: 'trash', act: 'sample-del', id: s.id, cls: 'full' })}</div>
        <dl class="facts"><dt>Where it ran</dt><dd>${h(s.where)}</dd><dt>How it did</dt><dd>${h(s.result)}</dd><dt>Added</dt><dd>${fmt(s.date)}</dd></dl>`;
    } else if (p.type === 'pb') {
      const pb = d.playbook.find((x) => x.id === p.id);
      title = pb.title;
      body = `<div class="panel__actions">${btn('Run in Claude', { act: 'run-claude', id: pb.id })}${btn('Run here', { icon: 'make', act: 'run-here', id: pb.id })}</div>
        <div><div class="label">Steps</div><ol class="numlist">${pb.steps.map((s, i) => `<li><b>${i + 1}</b><div><span>${h(s)}</span></div></li>`).join('')}</ol></div>
        <dl class="facts"><dt>Makes</dt><dd>${h(pb.output)}</dd><dt>Runs</dt><dd class="num">${pb.runs}</dd><dt>Last run</dt><dd>${pb.last ? ago(pb.last) : 'Never'}</dd></dl>`;
    }
    return `<aside class="panel" aria-label="${h(title)}"><div class="panel__head"><span class="panel__title">${h(title)}</span>${iconbtn('x', 'Close', 'close-panel')}</div><div class="panel__body">${body}</div></aside>`;
  }

  /* ================= people ================= */
  function viewPeople(b) {
    const d = db(b.id);
    const key = `${b.id}:people`;
    const t = tabOf(key, 'members');
    const brandsOf = (p) => p.you ? S.brands.map((x) => x.name) : [b.name];
    let body;
    if (t === 'members') {
      body = `<div class="tblwrap"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Brands</th><th>Last active</th><th></th></tr></thead><tbody>
        ${d.people.map((p) => `<tr><td><div class="lead"><span class="ds-avatar ds-avatar--sm">${h(initials(p.name))}</span><div><div class="t1">${h(p.name)}${p.you ? ' <span class="muted">(you)</span>' : ''}</div><div class="t2">${h(p.email)}</div></div></div></td>
          <td style="width:150px">${p.you ? h(p.role) : select(['Admin', 'Editor', 'Viewer'], p.role, `data-chg="role" data-id="${p.id}" aria-label="Role for ${h(p.name)}"`, 'ds-select--sm')}</td>
          <td><div class="tags">${brandsOf(p).map((x) => `<span class="ds-tag">${h(x)}</span>`).join('')}</div></td>
          <td class="t2 nowrap">${h(p.last)}</td>
          <td class="r">${p.you ? '' : btn('Remove', { size: 'sm', kind: 'tertiary', act: 'member-remove', id: p.id })}</td></tr>`).join('')}
      </tbody></table></div>`;
    } else {
      body = d.invites.length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th>Email</th><th>Role</th><th>Sent</th><th></th></tr></thead><tbody>
        ${d.invites.map((v) => `<tr><td class="t1">${h(v.email)}</td><td>${h(v.role)}</td><td class="t2 nowrap">${ago(v.date)}</td><td class="r nowrap"><span class="row row--end">${btn('Revoke', { size: 'sm', kind: 'tertiary', act: 'inv-revoke', id: v.id })}${btn('Resend', { size: 'sm', act: 'inv-resend', id: v.id })}</span></td></tr>`).join('')}
      </tbody></table></div>` : empty('invite', 'No open invites', 'Invite teammates and they’ll use the same Warehouse ID in Claude and ChatGPT.', btn('Invite people', { icon: 'invite', act: 'modal', id: 'invite' }));
    }
    return `<div class="page-h"><div><h1>People</h1><p>Who can use ${h(b.name)}’s Warehouse. Everyone uses the same Warehouse ID in Claude and ChatGPT.</p></div><div class="page-h__actions">${btn('Invite people', { icon: 'invite', act: 'modal', id: 'invite' })}</div></div>
      <div class="tools">${tabs([{ id: 'members', label: 'Members', n: d.people.length }, { id: 'invites', label: 'Invites', n: d.invites.length }], t, 'tab')}</div>${body}`;
  }

  /* ================= connections ================= */
  function viewConnections(b) {
    const d = db(b.id);
    const key = `${b.id}:connections`;
    const t = tabOf(key, 'plugin');
    let body;
    if (t === 'plugin') {
      const card = (k, name) => `<div class="tile tile--half" style="min-height:0"><div class="tile__top"><span class="tile__title">${name}</span>${d.plugin[k] ? badge('Connected', 'success', true) : badge('Not connected')}</div>
        <p>${d.plugin[k] ? `${name} can read every shelf and file picks back. Last call ${k === 'claude' ? '20 hours' : '2 days'} ago.` : `Add the Warehouse as a connector in ${name}.`}</p>
        <div class="tile__foot">${d.plugin[k] ? btn('Disconnect', { size: 'sm', kind: 'tertiary', act: 'plugin-off', id: k }) + btn('Send a test task', { size: 'sm', act: 'sim-claude', id: k }) : btn('Set up', { size: 'sm', icon: 'plug', act: 'modal', id: 'connect:' + k })}</div></div>`;
      body = `<div class="bento">${card('claude', 'Claude')}${card('chatgpt', 'ChatGPT')}</div>
        <div class="sec-h"><h2>Connector</h2></div>
        <div class="stack stack--sm" style="max-width:560px"><div class="label" style="margin:0">Connector URL</div><div class="code"><span>${CONNECTOR}</span>${btn('Copy', { size: 'sm', kind: 'tertiary', icon: 'copy', act: 'copy', id: CONNECTOR })}</div>
          <div class="label" style="margin:8px 0 0">Warehouse ID for ${h(b.name)}</div><div class="code"><span>${h(b.whId)}</span>${btn('Copy', { size: 'sm', kind: 'tertiary', icon: 'copy', act: 'copy', id: b.whId })}</div></div>
        <div class="sec-h"><h2>Filing back</h2></div>
        <div class="stack" style="max-width:560px">
          <label class="ds-toggle ds-toggle--sm"><input class="ds-toggle__input" type="checkbox" role="switch" ${d.autoBack !== false ? 'checked' : ''} data-chg="auto-back"><span class="ds-toggle__track"></span><span class="ds-toggle__text"><span class="ds-toggle__label">File picks back on their own</span><span class="ds-toggle__hint">When someone picks an option in Claude or ChatGPT, it lands on the right shelf without asking.</span></span></label>
          <label class="ds-toggle ds-toggle--sm"><input class="ds-toggle__input" type="checkbox" role="switch" ${d.askKit !== false ? 'checked' : ''} data-chg="ask-kit"><span class="ds-toggle__track"></span><span class="ds-toggle__text"><span class="ds-toggle__label">Ask before changing the brand kit</span><span class="ds-toggle__hint">Changes to logos, colours and design.md wait for an admin.</span></span></label>
        </div>`;
    } else if (t === 'sources') {
      body = `<div class="tblwrap"><table class="tbl"><thead><tr><th>Source</th><th>Handle</th><th class="r">Items</th><th>Last read</th><th></th></tr></thead><tbody>
        ${d.sources.map((s) => `<tr><td><span class="row">${ic(SRC_ICON[s.id])}<span class="t1">${h(WH.SOURCES[s.id])}</span></span></td><td>${s.handle ? h(s.handle) : '<span class="muted">Not added</span>'}</td><td class="r num">${s.handle ? s.items : '–'}</td><td class="t2 nowrap">${s.reading ? 'Reading…' : s.last ? ago(s.last) : '–'}</td><td class="r">${s.handle ? btn('Read again', { size: 'sm', kind: 'tertiary', icon: 'sync', act: 'reread', id: s.id, disabled: s.reading }) : btn('Add', { size: 'sm', icon: 'plus', act: 'modal', id: 'source:' + s.id })}</td></tr>`).join('')}
      </tbody></table></div><p class="muted xs" style="margin-top:12px">Sources are read again every night. New posts and ads are filed on their own.</p>`;
    } else {
      const tree = WH.SHELVES.map((s) => `<li>${ic('tree')}<span>${s.id}/</span><span class="muted">${plural(count(b.id, s.id), 'item')}</span></li>${s.id === 'brand-kit' ? `<li style="padding-left:24px">${ic('doc')}<span>design.md</span></li><li style="padding-left:24px">${ic('doc')}<span>colours.json</span></li>` : ''}`).join('');
      body = `<p class="sec" style="margin-bottom:16px;max-width:620px">The same Warehouse as plain folders. Claude Projects, ChatGPT and your team’s drive can read it too.</p>
        <ul class="tree" style="max-width:560px"><li>${ic('tree')}<span class="strong">warehouse/${h(b.id)}/</span></li>${tree.replace(/<li>/g, '<li style="padding-left:24px">').replace(/padding-left:24px">(<svg[^>]*data-icon="file-text)/g, 'padding-left:48px">$1')}</ul>
        <div class="row row--wrap" style="margin-top:16px">${btn('Download as .zip', { icon: 'download', act: 'download' })}${btn('Mirror to Google Drive', { icon: 'sync', act: 'toast', id: 'Mirroring to Google Drive. Changes sync both ways.' })}</div>`;
    }
    return `<div class="page-h"><div><h1>Connections</h1><p>How Claude, ChatGPT and your sources reach ${h(b.name)}’s Warehouse.</p></div>${t === 'sources' ? `<div class="page-h__actions">${btn('Add a source', { icon: 'plus', act: 'modal', id: 'source:' })}</div>` : ''}</div>
      <div class="tools">${tabs([{ id: 'plugin', label: 'Claude and ChatGPT' }, { id: 'sources', label: 'Sources', n: d.sources.filter((s) => s.handle).length }, { id: 'folder', label: 'Folders' }], t, 'tab')}</div>${body}`;
  }

  /* ================= modals ================= */
  function modalShell(o) {
    return `<div class="ds-overlay" data-act="overlay"><div class="ds-modal ${o.size ? 'ds-modal--' + o.size : 'ds-modal--md'}" role="dialog" aria-modal="true" aria-labelledby="mt">
      <button type="button" class="ds-close ds-close--lg ds-modal__close" aria-label="Close" data-act="close-modal">${ic('x')}</button>
      <div class="ds-modal__header">${o.icon ? `<span class="ds-featured-icon ds-featured-icon--light ds-featured-icon--lg ${o.danger ? 'ds-featured-icon--error' : o.ok ? 'ds-featured-icon--success' : 'ds-featured-icon--gray'}">${ic(o.icon)}</span>` : ''}<div class="ds-modal__text"><h3 class="ds-modal__title" id="mt">${o.title}</h3>${o.sub ? `<p class="ds-modal__sub">${o.sub}</p>` : ''}</div></div>
      ${o.body ? `<div class="ds-modal__body">${o.body}</div>` : ''}
      <div class="ds-modal__footer">${o.foot}</div>
    </div></div>`;
  }
  const cancel = (label = 'Cancel') => btn(label, { size: 'lg', act: 'close-modal' });

  function renderModal() {
    const m = S.ui.modal;
    const el = $('#modal');
    if (!m) { el.innerHTML = ''; return; }
    const r = route();
    const b = brand(r.a) || brand('olio-pizza');
    const d = b ? db(b.id) : null;
    let html = '';
    const it = S.ui.panel && S.ui.panel.type === 'item' ? d.items.find((i) => i.id === S.ui.panel.id) : null;
    const targets = S.ui.picked.size ? [...S.ui.picked] : it ? [it.id] : [];
    switch (m.type) {
      case 'make': html = makeModal(b, d, m); break;
      case 'invite': {
        const sib = S.brands.filter((x) => x.role === 'Admin' && x.status === 'live' && x.id !== b.id);
        m.brands = m.brands || [b.id];
        html = modalShell({ icon: 'invite', title: `Invite people to ${h(b.name)}`, sub: 'They’ll get an email with a link. They use the same Warehouse ID in Claude and ChatGPT.', body: `
          ${field('Emails', input('ui.modal.emails', m.emails || '', { id: 'm-emails', ph: 'priya@brand.com, rahul@brand.com', icon: 'mail' }), 'Separate with commas.')}
          ${field('Role', select([['Editor', 'Editor · add, change and file back'], ['Viewer', 'Viewer · see and use'], ['Admin', 'Admin · also manage people']], m.role || 'Editor', 'data-chg="m-role"'))}
          ${sib.length ? `<div><div class="ds-label" style="margin-bottom:8px">Brands</div><div class="stack stack--sm">${[b, ...sib].map((x) => `<label class="ds-check">${''}<input class="ds-check__input" type="checkbox" ${m.brands.includes(x.id) ? 'checked' : ''} data-chg="m-brand" data-id="${x.id}"><span class="ds-check__box"></span><span class="ds-check__text"><span class="ds-check__label">${h(x.name)}</span><span class="ds-check__hint">${h(x.whId)}</span></span></label>`).join('')}</div></div>` : ''}`,
          foot: cancel() + btn('Send invites', { kind: 'primary', size: 'lg', act: 'invite-send' }) });
        break;
      }
      case 'tag': html = modalShell({ icon: 'edit', title: `Tag ${plural(targets.length, 'item')}`, body: field('Tag', input('ui.modal.tag', m.tag || '', { id: 'm-tag', ph: 'e.g. festive', enter: 'tag-go' })), foot: cancel() + btn('Add tag', { kind: 'primary', size: 'lg', act: 'tag-go' }) }); break;
      case 'move': html = modalShell({ icon: 'move', title: `Move ${plural(targets.length, 'item')}`, sub: 'Pick the shelf they belong on.', body: field('Shelf', select(WH.SHELVES.filter((s) => ['images', 'videos', 'ads', 'category', 'inspiration'].includes(s.id)).map((s) => [s.id, s.name]), m.to || 'inspiration', 'data-chg="m-to"')), foot: cancel() + btn('Move', { kind: 'primary', size: 'lg', act: 'move-go' }) }); break;
      case 'delete': html = modalShell({ icon: 'trash', danger: true, title: `Delete ${plural(targets.length, 'item')}?`, sub: 'They come off the shelf and Claude stops using them. You can undo for a few seconds.', foot: cancel() + btn('Delete', { kind: 'destructive', size: 'lg', act: 'delete-go' }) }); break;
      case 'recut': html = modalShell({ icon: 'videos', title: 'Re-cut this video', sub: `Sloosh cuts a new version of “${h(it ? it.title : '')}” and files it next to the original.`, body: `
          <div class="seg-field"><span class="ds-label">Length</span>${tabs([{ id: '6', label: '6s' }, { id: '15', label: '15s' }, { id: '30', label: '30s' }], m.len || '15', 'm-len', 'ds-tabs--border')}</div>
          <div class="seg-field"><span class="ds-label">Format</span>${tabs([{ id: '9:16', label: '9:16' }, { id: '1:1', label: '1:1' }, { id: '16:9', label: '16:9' }], m.fmt || '9:16', 'm-fmt', 'ds-tabs--border')}</div>
          ${field('Anything else? <span class="muted">(optional)</span>', textarea('ui.modal.note', m.note || '', 'e.g. Open on the cheese pull', 2, 'm-note'))}
          ${m.busy ? `<div class="ds-progress"><div class="ds-progress__track"><div class="ds-progress__fill" style="width:${m.busy}%"></div></div></div>` : ''}`,
        foot: cancel() + btn(m.busy ? 'Cutting…' : 'Re-cut', { kind: 'primary', size: 'lg', act: 'recut-go', disabled: !!m.busy }) }); break;
      case 'link': html = modalShell({ icon: 'link', title: 'Save a link', sub: 'Pinterest, Instagram, Behance or any page. Sloosh can use it as a style reference.', body: `${field('Link', input('ui.modal.url', m.url || '', { id: 'm-url', ph: 'https://', icon: 'link' }))}${field('Why you saved it <span class="muted">(optional)</span>', input('ui.modal.why', m.why || '', { id: 'm-why', ph: 'e.g. The warm light' }))}`, foot: cancel() + btn('Save to Inspiration', { kind: 'primary', size: 'lg', act: 'link-go' }) }); break;
      case 'sample': html = modalShell({ icon: 'voice', title: 'Add a copy sample', sub: 'Copy that ran, and how it did. The Warehouse learns the tone from it.', body: `${field('Copy', textarea('ui.modal.text', m.text || '', 'Paste the copy', 3, 'm-text'))}<div class="form-grid">${field('Where it ran', input('ui.modal.where', m.where || '', { id: 'm-where', ph: 'Instagram caption' }))}${field('How it did <span class="muted">(optional)</span>', input('ui.modal.result', m.result || '', { id: 'm-result', ph: '4% engagement' }))}</div>`, foot: cancel() + btn('Add sample', { kind: 'primary', size: 'lg', act: 'sample-go' }) }); break;
      case 'tone': html = modalShell({ icon: 'voice', title: 'Edit tone', sub: 'One short paragraph. Claude reads it before it writes anything.', body: textarea('ui.modal.text', m.text != null ? m.text : d.voice.tone, '', 5, 'm-tone'), foot: cancel() + btn('Save tone', { kind: 'primary', size: 'lg', act: 'tone-go' }) }); break;
      case 'rule': {
        const rr = d.rules.find((x) => x.id === S.ui.panel.id);
        html = modalShell({ icon: 'learnings', title: 'Edit rule', sub: 'Keep it to one plain sentence.', body: textarea('ui.modal.text', m.text != null ? m.text : rr.text, '', 3, 'm-rule'), foot: cancel() + btn('Save rule', { kind: 'primary', size: 'lg', act: 'rule-go' }) });
        break;
      }
      case 'playbook': html = modalShell({ icon: 'playbook', title: 'New task', sub: 'How this brand does it, one step per line.', body: `${field('Task', input('ui.modal.title', m.title || '', { id: 'm-title', ph: 'e.g. Make a Diwali offer post' }))}${field('Steps', textarea('ui.modal.steps', m.steps || '', 'Pull last year’s Diwali posts from Images\nRead design.md\n…', 5, 'm-steps'))}`, foot: cancel() + btn('Save task', { kind: 'primary', size: 'lg', act: 'pb-go' }) }); break;
      case 'run-claude': {
        const pb = d.playbook.find((x) => x.id === m.id);
        const prompt = `Use the ShopOS Warehouse ${b.whId}. Run the playbook “${pb.title}”.`;
        html = modalShell({ icon: 'playbook', title: 'Run in Claude', sub: 'Paste this into Claude. It reads the playbook and the brand, then makes it with Sloosh.', body: `<div class="code"><span>${h(prompt)}</span>${btn('Copy', { size: 'sm', kind: 'tertiary', icon: 'copy', act: 'copy', id: prompt })}</div>${d.plugin.claude ? '' : notice('warn', 'warn', 'Claude isn’t connected yet', 'Set it up in Connections first.')}`, foot: cancel('Close') + btn('Open Claude', { kind: 'primary', size: 'lg', act: 'open-claude', id: pb.id }) });
        break;
      }
      case 'competitor': html = modalShell({ icon: 'category', title: 'Add a competitor', sub: 'The Warehouse reads what they post each night.', body: `${field('Name', input('ui.modal.name', m.name || '', { id: 'm-name', ph: 'e.g. Ovenstory' }))}${field('Instagram', input('ui.modal.handle', m.handle || '', { id: 'm-handle', icon: 'at', ph: '@handle' }))}`, foot: cancel() + btn('Add competitor', { kind: 'primary', size: 'lg', act: 'comp-go' }) }); break;
      case 'source': {
        const free = d.sources.filter((s) => !s.handle);
        const pickId = m.src || (m.id || (free[0] && free[0].id));
        html = modalShell({ icon: 'globe', title: 'Add a source', sub: 'The Warehouse reads it now and again each night.', body: free.length ? `${field('Source', select(free.map((s) => [s.id, WH.SOURCES[s.id]]), pickId, 'data-chg="m-src"'))}${field('Handle or page', input('ui.modal.handle', m.handle || '', { id: 'm-handle', ph: '@brand' }))}` : '<p class="sec">Every source is already added.</p>', foot: cancel() + btn('Add and read', { kind: 'primary', size: 'lg', act: 'source-go', disabled: !free.length }) });
        m.src = pickId;
        break;
      }
      case 'connect': {
        const name = m.which === 'claude' ? 'Claude' : 'ChatGPT';
        html = modalShell({ icon: 'plug', title: `Connect ${name}`, sub: `Four steps. Teammates do the same with the same Warehouse ID.`, body: pluginSteps(b, m.which, m.tested, 'm-test'), foot: cancel() + btn('Done', { kind: 'primary', size: 'lg', act: 'connect-go', disabled: !m.tested }) });
        break;
      }
      case 'confirm': html = modalShell({ icon: m.icon || 'warn', danger: m.danger, title: m.title, sub: m.sub, foot: cancel() + btn(m.label, { kind: m.danger ? 'destructive' : 'primary', size: 'lg', act: 'confirm-go' }) }); break;
    }
    el.innerHTML = html;
    if (m._drawn && el.firstElementChild) el.firstElementChild.classList.add('is-still');
    m._drawn = true;
    if (m.fresh) { m.fresh = false; const f = el.querySelector('input:not([type=checkbox]),textarea'); if (f) f.focus(); }
  }

  /* Make with Sloosh: open → running → teach it back */
  const KINDS = [{ id: 'image', label: 'Image', shelf: 'images' }, { id: 'video', label: 'Video', shelf: 'videos' }, { id: 'ad', label: 'Ad', shelf: 'ads' }, { id: 'copy', label: 'Copy', shelf: 'voice' }];
  function makeModal(b, d, m) {
    const on = d.rules.filter((r) => r.status === 'on');
    if (m.step === 'open') {
      const ctx = [{ label: 'Brand kit' }, { label: 'design.md' }, { label: 'Voice' }, ...(on.length ? [{ label: plural(on.length, 'learning') }] : []), ...m.ctx];
      return modalShell({ icon: 'make', size: 'lg', title: 'Make with Sloosh', sub: `Sloosh starts at ${h(b.name)}’s Warehouse: it reads the brand before it makes anything.`, body: `
        ${loopHTML(b)}
        ${field('What should Sloosh make?', textarea('ui.modal.prompt', m.prompt, 'e.g. A flyer for our weekend offer, two large pizzas for ₹699', 3, 'm-prompt'))}
        <div class="seg-field"><span class="ds-label">Make</span>${tabs(KINDS.map((k) => ({ id: k.id, label: k.label })), m.kind, 'm-kind', 'ds-tabs--border')}</div>
        <div><div class="ds-label" style="margin-bottom:8px">Sloosh will read</div><div class="ctx">${ctx.map((c, i) => `<span class="ds-tag ds-tag--md">${h(c.label)}${i >= ctx.length - m.ctx.length ? `<button type="button" class="ds-tag__close" aria-label="Remove ${h(c.label)}" data-act="ctx-del" data-id="${i - (ctx.length - m.ctx.length)}">${ic('x')}</button>` : ''}</span>`).join('')}</div></div>`,
        foot: cancel() + btn('Make 4 options', { kind: 'primary', size: 'lg', act: 'make-go' }) });
    }
    if (m.step === 'running') {
      const lines = [
        `Read <code>design.md</code> and ${d.kit.colors.length} brand colours`,
        `Read Voice: ${plural(d.voice.samples.length, 'copy sample')}`,
        on.length ? `Followed ${plural(on.length, 'learning')}` : 'No learnings yet',
        ...m.ctx.map((c) => `Looked at <code>${h(c.label)}</code>`),
        `Making 4 ${KINDS.find((k) => k.id === m.kind).label.toLowerCase()} options`,
      ];
      return modalShell({ icon: 'make', size: 'lg', title: 'Making…', sub: h(m.prompt || 'Four options from the brand'), body: `${loopHTML(b)}<ul class="trace">${lines.slice(0, m.shown).map((l, i) => `<li class="${i === m.shown - 1 && m.shown < lines.length + 1 ? 'is-wait' : ''}">${ic(i === m.shown - 1 && m.shown <= lines.length ? 'clock' : 'ok')}<span>${l}</span></li>`).join('')}</ul>`, foot: cancel('Stop') + btn('Making…', { kind: 'primary', size: 'lg', disabled: true }) });
    }
    // teach it back
    const keep = m.results.filter((x) => x.keep).length;
    const shelfOpts = WH.SHELVES.filter((s) => ['images', 'videos', 'ads', 'inspiration', 'voice'].includes(s.id)).map((s) => [s.id, s.name]);
    return modalShell({ icon: 'ok', ok: true, size: 'lg', title: 'Teach it back', sub: 'Tick the ones you’d use. The Warehouse files them, and tonight it learns from what you picked and changed.', body: `
      ${loopHTML(b)}
      <div class="results">${m.results.map((x, i) => `<div class="result">${check(x.keep, 'm-keep', i, 'Keep option ' + (i + 1))}${m.kind === 'copy' ? `<span class="mark mark--lg" style="background:var(--bg-tertiary);color:var(--text-secondary)">${i + 1}</span>` : artHTML(x.art, '1 / 1')}<div><div class="strong">${m.kind === 'copy' ? `“${h(x.text)}”` : `Option ${i + 1}`}</div><div class="xs muted">${h(x.note)}</div></div>${select(shelfOpts, x.shelf, `data-chg="m-shelf" data-id="${i}" aria-label="Shelf for option ${i + 1}"`, 'ds-select--sm')}</div>`).join('')}</div>
      ${field('What did you change? <span class="muted">(optional)</span>', textarea('ui.modal.changed', m.changed || '', 'e.g. Bigger price, logo bottom-right', 2, 'm-changed'), 'Edits like these become tomorrow’s rules.')}`,
      foot: btn('Discard all', { size: 'lg', act: 'close-modal' }) + btn(keep ? `File ${keep} to the Warehouse` : 'Pick at least one', { kind: 'primary', size: 'lg', act: 'file-back', disabled: !keep }) });
  }
  function openMake(o = {}) {
    const r = route();
    if (r.name !== 'w') return;
    S.ui.menu = null;
    S.loop[r.a] = 2;
    S.ui.modal = { type: 'make', step: 'open', prompt: o.prompt || '', kind: o.kind || 'image', ctx: o.ctx || [], fresh: true };
  }
  const COPY_IDEAS = ['Two large, one small price. Bring the gang.', 'Friday’s sorted. Wood-fired by 8.', 'Hand-stretched for you. Shared by the gang.', 'This weekend, the oven works overtime.'];
  const NOTES = ['Closest to the brand kit', 'Bolder type', 'Warmer, closer crop', 'Calm cream layout'];
  function runMake() {
    const m = S.ui.modal;
    const r = route();
    const b = brand(r.a);
    m.step = 'running'; m.shown = 1;
    const totalLines = 4 + m.ctx.length;
    const tick = () => {
      if (!S.ui.modal || S.ui.modal !== m) return;
      m.shown++;
      if (m.shown > totalLines + 1) {
        const k = KINDS.find((x) => x.id === m.kind);
        m.step = 'back';
        S.loop[b.id] = 3;
        m.results = [0, 1, 2, 3].map((i) => ({ art: WH.art(b.id + m.prompt + i + Date.now(), b.palette), keep: i < 2, shelf: k.shelf, note: NOTES[i], text: COPY_IDEAS[i] }));
        render();
        return;
      }
      renderModal();
      setTimeout(tick, 480);
    };
    setTimeout(tick, 480);
  }
  function fileBack() {
    const m = S.ui.modal;
    const r = route();
    const b = brand(r.a);
    const d = db(b.id);
    const kept = m.results.filter((x) => x.keep);
    const k = KINDS.find((x) => x.id === m.kind);
    const title = (m.prompt || `New ${k.label.toLowerCase()}`).replace(/^make (a|an)\s+/i, '').replace(/[:.].*$/, '').slice(0, 40);
    const dests = new Set();
    kept.forEach((x, i) => {
      dests.add(x.shelf);
      if (x.shelf === 'voice') { d.voice.samples.unshift({ id: WH.makeId('cp'), text: x.text, where: 'Made in Sloosh', result: 'Not run yet', date: S.now(), isNew: true }); return; }
      d.items.unshift({ id: WH.makeId('it'), shelf: x.shelf, kind: x.shelf === 'videos' ? 'video' : x.shelf === 'ads' ? 'ad' : 'image', title: `${title[0].toUpperCase() + title.slice(1)} ${kept.length > 1 ? i + 1 : ''}`.trim(), source: 'sloosh', date: S.now(), tags: ['sloosh'], art: x.art, aspect: x.shelf === 'videos' ? '9 / 16' : x.shelf === 'ads' ? '1 / 1' : '4 / 5', isNew: true, ctr: 0, roas: 0, spend: 0, ran: S.now(), notes: m.changed || '', duration: x.shelf === 'videos' ? '0:15' : undefined });
    });
    const names = [...dests].map((s) => shelf(s).name).join(' and ');
    d.activity.unshift({ icon: 'make', who: 'Sloosh', text: `made <b>4 options</b> and filed ${kept.length} to ${names}`, date: S.now(), detail: m.changed ? `You changed: ${m.changed}` : 'Read Brand kit, Voice', go: [...dests][0] });
    S.ui.modal = null;
    S.loop[b.id] = 1;
    S.syncedAt[b.id] = S.now();
    toast(`Filed ${kept.length} to ${names}. Tonight the Warehouse learns from them.`, { label: 'View', href: `/w/${b.id}/s/${[...dests][0]}` });
  }

  /* ================= simulations: Claude task with auto write-back, nightly learnings ================= */
  function simulateClaude(bid, who = 'claude') {
    const b = brand(bid);
    const d = db(bid);
    const name = who === 'claude' ? 'Claude' : 'ChatGPT';
    S.ui.syncing = true;
    render();
    setTimeout(() => {
      S.ui.syncing = false;
      const it = { id: WH.makeId('it'), shelf: 'images', kind: 'image', title: 'Weekend offer flyer, from ' + name, source: who, date: S.now(), tags: ['offer'], art: WH.art(bid + Date.now(), b.palette), aspect: '4 / 5', isNew: true };
      if (d.autoBack !== false) d.items.unshift(it);
      d.activity.unshift({ icon: 'make', who: name, text: d.autoBack !== false ? 'made <b>4 flyers</b> and filed 1 to Images' : 'made <b>4 flyers</b>. Nothing filed: filing back is off', date: S.now(), detail: 'Read Brand kit, Voice, ' + plural(d.rules.filter((r) => r.status === 'on').length, 'learning'), go: 'images' });
      S.syncedAt[bid] = S.now();
      render();
      toast(d.autoBack !== false ? `${name} filed 1 flyer to Images` : `${name} made 4 flyers. Filing back is off.`, d.autoBack !== false ? { label: 'View', href: `/w/${bid}/s/images` } : null);
    }, 1400);
  }
  const NIGHTLY = ['Put the box in every delivery shot.', 'Price in the top third of the frame.', 'No more than three toppings in one shot.'];
  function nightly(bid) {
    const d = db(bid);
    const text = NIGHTLY[d.rules.length % NIGHTLY.length];
    d.rules.unshift({ id: WH.makeId('rule'), text, edits: 3, status: 'new', date: S.now(), shelves: ['Images'], evidence: ['Today’s picks: changed the same way 3 times'], applied: 0 });
    d.activity.unshift({ icon: 'learnings', who: 'Nightly', text: 'wrote <b>1 new rule</b> from today’s picks', date: S.now(), go: 'learnings' });
    S.offset += 8 * 3600000;
    toast('Morning. The Warehouse wrote 1 new rule last night.', { label: 'Review', href: `/w/${bid}/s/learnings`, tab: 'learnings:new' });
  }

  /* ================= toast ================= */
  let toastTimer;
  function toast(msg, action) {
    const el = $('#toasts');
    clearTimeout(toastTimer);
    el.innerHTML = `<div class="ds-toast" role="status">${ic('ok')}<span class="ds-toast__text">${h(msg)}</span>${action ? `<button type="button" class="ds-toast__action" data-act="toast-action">${h(action.label)}</button>` : ''}</div>`;
    toast.action = action;
    toastTimer = setTimeout(() => { const t = el.firstElementChild; if (t) { t.classList.add('is-leaving'); setTimeout(() => { if (el.firstElementChild === t) el.innerHTML = ''; }, 200); } }, 4200);
  }

  /* ================= reviewer's screen jumper (not product UI) ================= */
  /* ================= flows: a reviewer's map of every flow (not product UI) =================
     Each flow has one or more variants (the pills); each variant is a list of steps.
     A step puts the demo into that state: it signs in, resets what it needs, opens the page,
     then opens a modal, panel or menu after the page has drawn. */
  const OLIO = 'olio-pizza';
  const MAKE_PROMPT = 'A flyer for our weekend offer, two large pizzas for ₹699';
  const firstOf = (shelfId, n = 1) => db(OLIO).items.filter((i) => i.shelf === shelfId).slice(0, n);
  function at(path, o = {}) {
    return () => {
      S.user = o.user !== false;
      S.ui.modal = null; S.ui.panel = null; S.ui.menu = null; S.ui.editMd = null; S.ui.magicSent = false;
      S.ui.emptyDemo = !!o.empty;
      if (o.tab) S.ui.tab[o.tab[0]] = o.tab[1];
      if (o.pre) o.pre();
      S.ui.lastKey = null;   // every step opens as a fresh page
      go(path);
      if (o.post) setTimeout(() => { o.post(); render(); }, 60);
    };
  }
  const olio = (page, o = {}) => at(`/w/${OLIO}${page ? '/' + page : ''}`, o);
  const shelfAt = (sid, tab, o = {}) => olio(`s/${sid}`, { ...o, tab: tab ? [`${OLIO}:${sid}`, tab] : null });
  const pickIds = (ids) => () => { S.ui.picked = new Set(ids()); };
  const openPanel = (type, id) => () => { S.ui.panel = { type, id: id() }; };
  const openModal = (id) => () => ACT.modal({ dataset: { id } });
  function makeAt(stage) {
    return olio('', { post: () => {
      openMake({ prompt: MAKE_PROMPT });
      const m = S.ui.modal;
      if (stage === 'running') runMake();
      if (stage === 'back') {
        const b = brand(OLIO);
        m.step = 'back'; S.loop[OLIO] = 3;
        m.results = [0, 1, 2, 3].map((i) => ({ art: WH.art(OLIO + m.prompt + i, b.palette), keep: i < 2, shelf: 'images', note: NOTES[i], text: COPY_IDEAS[i] }));
      }
    } });
  }
  // onboarding: ShopOS is the brand being set up
  const firstTask = (b) => ({ shown: 6, picked: null, results: [0, 1, 2, 3].map((i) => WH.art(b.id + 'first' + i, b.palette)) });
  function resetBrand(id) {
    const b = brand(id); const src = WH.BRANDS.find((x) => x.id === id);
    b.status = src.status; b.links = { ...src.links }; delete S.ob[id]; delete S.db[id];
  }
  function setup(id, step, fn) {
    return at(`/onboard/${id}/${step}`, { pre: () => { const b = brand(id); if (b.status === 'live') b.status = WH.BRANDS.find((x) => x.id === id).status; fn && fn(ob(id), b); } });
  }
  // five main flows. A flow with one path lists its steps on hover; Shelves lists its shelves.
  const FLOWS = [
    { id: 'onboarding', name: 'Onboarding', icon: 'brandkit', sub: 'From the access we give you to a live Warehouse', v: [
      { name: 'First time', steps: [
        ['Sign in', at('/signin', { user: false, pre: () => resetBrand('shopos') })],
        ['Brand details', setup('shopos', 'brand')],
        ['Read sources', setup('shopos', 'scrape', (o) => { o.scrape = null; })],
        ['Check what we filed', setup('shopos', 'check', (o) => { o.tab = 'kit'; })],
        ['Add to Claude', setup('shopos', 'plugin', (o) => { o.plugin = 'claude'; o.tested = false; })],
        ['First task', setup('shopos', 'task', (o) => { o.plugin = 'claude'; o.task = null; })],
        ['Pick an option', setup('shopos', 'task', (o, b) => { o.plugin = 'claude'; o.task = firstTask(b); })],
        ['Teach it back', setup('shopos', 'back', (o, b) => { o.task = { ...firstTask(b), picked: 0 }; })],
        ['Live', setup('shopos', 'live', (o) => { o.tested = true; })],
        ['Inside the Warehouse', at('/w/shopos', { pre: () => { brand('shopos').status = 'live'; } })],
      ] },
    ] },
    { id: 'shelves', name: 'Shelves', icon: 'grid', sub: 'What the Warehouse holds, shelf by shelf', v: [
      { name: 'Overview', steps: [['Overview', olio('')]] },
      { name: 'Brand kit', steps: [
        ['Colours', shelfAt('brand-kit', 'colours')], ['Type', shelfAt('brand-kit', 'type')], ['Logos', shelfAt('brand-kit', 'logos')],
        ['design.md', shelfAt('brand-kit', 'md')], ['Edit design.md', shelfAt('brand-kit', 'md', { post: () => { S.ui.editMd = db(OLIO).kit.designMd; } })],
      ] },
      { name: 'Images', steps: [['Library', shelfAt('images')], ['Item details', shelfAt('images', null, { post: openPanel('item', () => firstOf('images')[0].id) })], ['Pick several', shelfAt('images', null, { post: pickIds(() => firstOf('images', 3).map((i) => i.id)) })]] },
      { name: 'Videos', steps: [['Library', shelfAt('videos')], ['Video details', shelfAt('videos', null, { post: openPanel('item', () => firstOf('videos')[0].id) })], ['Re-cut', shelfAt('videos', null, { post: () => { openPanel('item', () => firstOf('videos')[0].id)(); openModal('recut')(); } })]] },
      { name: 'Voice', steps: [['Tone', shelfAt('voice', 'tone')], ['Words', shelfAt('voice', 'words')], ['Copy samples', shelfAt('voice', 'samples')]] },
      { name: 'Ads', steps: [['Results', shelfAt('ads', 'all')], ['Pick winners', shelfAt('ads', 'all', { post: pickIds(() => firstOf('ads', 2).map((i) => i.id)) })], ['Make more like these', shelfAt('ads', 'all', { post: () => { pickIds(() => firstOf('ads', 2).map((i) => i.id))(); ACT['make-like'](); } })]] },
      { name: 'Category', steps: [['Gaps', shelfAt('category', 'gaps')], ['Competitors', shelfAt('category', 'competitors')], ['What they post', shelfAt('category', 'visual')]] },
      { name: 'Inspiration', steps: [['Library', shelfAt('inspiration')], ['Save a link', shelfAt('inspiration', null, { post: openModal('link') })]] },
      { name: 'Playbook', steps: [['Tasks', shelfAt('playbook')], ['Run in Claude', shelfAt('playbook', null, { post: () => { S.ui.modal = { type: 'run-claude', id: db(OLIO).playbook[0].id }; } })]] },
    ] },
    { id: 'make', name: 'Make with Sloosh', icon: 'make', sub: 'Make something, then teach the pick back', v: [
      { name: 'Make', steps: [['Describe it', makeAt('open')], ['Making', makeAt('running')], ['Teach it back', makeAt('back')], ['On the shelf', shelfAt('images')]] },
    ] },
    { id: 'chat', name: 'Make in Claude or ChatGPT', icon: 'send', sub: 'The chat reads the Warehouse and files the pick back', v: [
      { name: 'Make', steps: [['Connected', olio('connections', { tab: [`${OLIO}:connections`, 'plugin'], pre: () => { db(OLIO).autoBack = true; } })], ['The pick lands on Images', shelfAt('images', null, { pre: () => { db(OLIO).autoBack = true; }, post: () => simulateClaude(OLIO, 'claude') })]] },
    ] },
    { id: 'learn', name: 'Learnings', icon: 'learnings', sub: 'Each night, your picks become rules', v: [
      { name: 'Review', steps: [
        ['Morning note', olio('', { pre: () => { if (!newRules(OLIO).length) nightly(OLIO); } })],
        ['New rules', shelfAt('learnings', 'new', { pre: () => { if (!newRules(OLIO).length) nightly(OLIO); } })],
        ['Why this rule', shelfAt('learnings', 'new', { pre: () => { if (!newRules(OLIO).length) nightly(OLIO); }, post: openPanel('rule', () => newRules(OLIO)[0].id) })],
        ['Active rules', shelfAt('learnings', 'on')],
      ] },
    ] },
  ];
  const FLOW = {};
  FLOWS.forEach((f) => { FLOW[f.id] = f; });
  function runStep() {
    const f = FLOW[S.flow.f]; const v = f.v[S.flow.v];
    S.flow.i = Math.max(0, Math.min(S.flow.i, v.steps.length - 1));
    v.steps[S.flow.i][1]();
  }

  // the list: one row per flow; hovering a row shows its steps (or shelves) to the left
  function flowList() {
    return `<div class="ds-menu pop pop--up flowlist" role="menu" aria-label="Flows">
      <div class="ds-menu__header">Flows</div>
      ${FLOWS.map((f) => {
        const one = f.v.length === 1;
        const items = one ? f.v[0].steps.map((s, si) => [`${f.id}:0:${si}`, s[0], si + 1]) : f.v.map((v, vi) => [`${f.id}:${vi}:0`, v.name, plural(v.steps.length, 'step')]);
        const on = S.flow && S.flow.f === f.id;
        return `<div class="flowrow">
          <button type="button" class="ds-menu__item ${on ? 'is-selected' : ''}" role="menuitem" aria-haspopup="menu" data-act="flow" data-id="${f.id}:0:0">${ic(f.icon)}<span>${f.name}</span><span class="flowrow__n xs muted">${one ? plural(items.length, 'step') : plural(items.length, 'shelf', 'shelves')}</span>${ic('chevl')}</button>
          <div class="flowsub"><div class="ds-menu flowsub__menu" role="menu" aria-label="${h(f.name)}">
            <div class="flowsub__head"><span class="strong">${f.name}</span><span class="xs muted">${f.sub}</span></div>
            ${items.map(([id, label, meta]) => `<button type="button" class="ds-menu__item" role="menuitem" data-act="flow" data-id="${id}">${one ? `<span class="flowsub__n">${meta}</span>` : ''}<span>${h(label)}</span>${one ? '' : `<span class="xs muted">${meta}</span>`}</button>`).join('')}
          </div></div>
        </div>`;
      }).join('')}
      <hr class="ds-menu__divider">
      <button type="button" class="ds-menu__item" role="menuitem" data-act="j-reset">${ic('undo')}<span>Reset the demo</span></button>
    </div>`;
  }
  function jumper() {
    const open = S.ui.menu === 'flows';
    if (!S.flow) return `${open ? flowList() : ''}${btn('Flows', { size: 'sm', icon: 'tree', act: 'menu', id: 'flows', attrs: `aria-expanded="${open}"` })}`;
    const f = FLOW[S.flow.f]; const v = f.v[S.flow.v]; const i = S.flow.i; const n = v.steps.length;
    const paths = f.v.length > 1 ? `<div class="flowbar__path">${select(f.v.map((x, vi) => [String(vi), x.name]), String(S.flow.v), 'data-chg="flow-path" aria-label="Shelf"')}</div>` : '';
    return `${open ? flowList() : ''}<section class="flowbar" aria-label="Flow: ${h(f.name)}">
      <div class="flowbar__head">${ic(f.icon)}<span class="flowbar__title strong">${f.name}</span>
        ${iconbtn('tree', 'All flows', 'menu', `data-id="flows" aria-expanded="${open}"`)}${iconbtn('x', 'Close the flow', 'flow-end')}</div>
      ${paths}
      <ol class="flowbar__steps">${v.steps.map((s, si) => `<li><button type="button" class="fstep ${si < i ? 'is-done' : ''} ${si === i ? 'is-on' : ''}" ${si === i ? 'aria-current="step"' : ''} title="${h(s[0])}" aria-label="Step ${si + 1}: ${h(s[0])}" data-act="flow-step" data-id="${si}">${si + 1}</button></li>`).join('')}</ol>
      <div class="flowbar__foot"><span class="flowbar__now"><span class="xs muted">Step ${i + 1} of ${n}</span><span class="strong">${h(v.steps[i][0])}</span></span>
        ${btn('', { size: 'sm', kind: 'tertiary', icon: 'left', act: 'flow-prev', attrs: `aria-label="Previous step" ${i === 0 ? 'disabled' : ''}` })}${btn(i === n - 1 ? 'Done' : 'Next', { size: 'sm', act: i === n - 1 ? 'flow-end' : 'flow-next' })}</div>
    </section>`;
  }

  /* ================= actions ================= */
  const cur = () => { const r = route(); return { r, b: brand(r.a), d: r.a && brand(r.a) ? db(r.a) : null }; };
  const pageKey = () => { const r = route(); const page = r.b === 's' ? r.c : r.b || 'overview'; return `${r.a}:${page}`; };
  function setPath(path, value) {
    const keys = path.split('.');
    let o = keys[0] === 'ui' ? S.ui : keys[0] === 'ob' ? S.ob : S;
    keys.slice(1, -1).forEach((k) => { o = o[k] = o[k] || {}; });
    o[keys[keys.length - 1]] = value;
  }
  function targetsOf(d) {
    if (S.ui.picked.size) return [...S.ui.picked];
    if (S.ui.panel && S.ui.panel.type === 'item') return [S.ui.panel.id];
    return [];
  }
  function confirmThen(o, fn) { S.ui.modal = { type: 'confirm', ...o, fn }; }

  const ACT = {
    nav: (el) => { S.ui.modal = null; S.ui.menu = null; go(el.dataset.id); return false; },
    menu: (el) => { S.ui.menu = S.ui.menu === el.dataset.id ? null : el.dataset.id; },
    signin: () => { S.user = true; S.ui.magicSent = false; go(home()); return false; },
    magic: () => { if (!/\S+@\S+/.test(S.ui.email)) { toast('Enter your work email'); return false; } S.ui.magicSent = true; },
    signout: () => { S.user = false; S.ui.menu = null; go('/signin'); return false; },
    mode: (el) => { S.theme = el.dataset.id; localStorage.setItem('wh-theme', S.theme); applyTheme(); },
    'open-brand': (el) => {
      const b = brand(el.dataset.id); S.ui.menu = null;
      if (b.status !== 'live') go(`/onboard/${b.id}/${ob(b.id).step || 'brand'}`);
      else go(`/w/${b.id}`);
      return false;
    },
    modal: (el) => {
      const [type, arg] = el.dataset.id.split(':');
      S.ui.menu = null;
      if (type === 'connect') S.ui.modal = { type, which: arg, fresh: true };
      else if (type === 'source') S.ui.modal = { type, id: arg || null, fresh: true };
      else S.ui.modal = { type, fresh: true };
    },
    'close-modal': () => { if (S.ui.modal && S.ui.modal.type === 'make') { const r = route(); S.loop[r.a] = 1; } S.ui.modal = null; },
    overlay: (el, e) => { if (e.target !== el) return false; return ACT['close-modal'](); },
    'close-panel': () => { S.ui.panel = null; },
    copy: (el) => { const v = el.dataset.id; copy(v, v.length > 40 ? 'Copied' : `Copied ${v}`); return false; },
    toast: (el) => { toast(el.dataset.id); return false; },
    'toast-action': () => { const a = toast.action; $('#toasts').innerHTML = ''; if (a && a.tab) { const [p, t] = a.tab.split(':'); S.ui.tab[`${route().a}:${p}`] = t; } if (a && a.href) go(a.href); return false; },
    note: (el) => { S.ui.menu = null; if (el.dataset.tab) { const [p, t] = el.dataset.tab.split(':'); S.ui.tab[`${route().a}:${p}`] = t; } go(el.dataset.id); return false; },
    tabnav: (el) => { const [p, t] = el.dataset.tab.split(':'); S.ui.tab[`${route().a}:${p}`] = t; go(el.getAttribute('href').slice(1)); return false; },
    tab: (el) => { S.ui.tab[pageKey()] = el.dataset.id; S.ui.panel = null; S.ui.picked = new Set(); S.ui.q = ''; },
    kind: (el) => { S.ui.tab[el.closest('[data-key]').dataset.key] = el.dataset.id; },
    view: (el) => { S.ui.view[el.closest('[data-key]').dataset.key] = el.dataset.id; },
    'clear-filter': (el) => { S.ui.q = ''; S.ui.tab[el.dataset.id] = 'all'; },
    open: (el) => { S.ui.panel = S.ui.panel && S.ui.panel.id === el.dataset.id ? null : { type: el.dataset.type, id: el.dataset.id }; },
    unpick: () => { S.ui.picked = new Set(); },
    'sort-col': (el) => { const k = pageKey(); const s = S.ui.sort[k] || { k: 'roas', dir: -1 }; S.ui.sort[k] = s.k === el.dataset.id ? { k: s.k, dir: -s.dir } : { k: el.dataset.id, dir: -1 }; },
    sync: () => { const { b } = cur(); S.ui.syncing = true; render(); setTimeout(() => { S.ui.syncing = false; S.syncedAt[b.id] = S.now(); render(); toast('Up to date. Nothing new from Claude, ChatGPT or Sloosh.'); }, 900); return false; },
    make: () => { openMake(); },
    'make-from': (el) => { const { d } = cur(); const it = d.items.find((i) => i.id === el.dataset.id); openMake({ prompt: `More like “${it.title}”`, kind: it.shelf === 'ads' ? 'ad' : it.kind === 'video' ? 'video' : 'image', ctx: [{ label: it.title }] }); },
    'make-ref': (el) => { const { d } = cur(); const it = d.items.find((i) => i.id === el.dataset.id); openMake({ prompt: '', ctx: [{ label: `Style: ${it.title}` }] }); },
    'make-like': () => { const { d } = cur(); const list = [...S.ui.picked].map((id) => d.items.find((i) => i.id === id)).filter(Boolean); openMake({ prompt: 'More ads like these winners', kind: 'ad', ctx: list.map((i) => ({ label: i.title })) }); },
    'make-copy': (el) => { const { d } = cur(); const s = d.voice.samples.find((x) => x.id === el.dataset.id); openMake({ prompt: 'Captions like this one', kind: 'copy', ctx: [{ label: `“${s.text.slice(0, 28)}…”` }] }); },
    'brief-gap': (el) => { const { d } = cur(); const g = d.gaps.find((x) => x.id === el.dataset.id); openMake({ prompt: `${g.title}: make the post nobody else is making.`, kind: g.kind === 'Reel' ? 'video' : g.kind === 'Static ad' ? 'ad' : 'image', ctx: [{ label: `Gap: ${g.title}` }, { label: 'Competitors' }] }); },
    'run-here': (el) => { const { d } = cur(); const pb = d.playbook.find((x) => x.id === el.dataset.id); openMake({ prompt: pb.title, kind: pb.output === 'Video' ? 'video' : pb.output === 'Ad' ? 'ad' : pb.output === 'Copy' ? 'copy' : 'image', ctx: [{ label: `Playbook: ${pb.title}` }] }); },
    'run-claude': (el) => { S.ui.modal = { type: 'run-claude', id: el.dataset.id }; },
    'open-claude': (el) => { const { b, d } = cur(); const pb = d.playbook.find((x) => x.id === el.dataset.id); pb.runs++; pb.last = S.now(); S.ui.modal = null; simulateClaude(b.id); return false; },
    'ctx-del': (el) => { S.ui.modal.ctx.splice(+el.dataset.id, 1); },
    'm-kind': (el) => { S.ui.modal.kind = el.dataset.id; },
    'm-len': (el) => { S.ui.modal.len = el.dataset.id; },
    'm-fmt': (el) => { S.ui.modal.fmt = el.dataset.id; },
    'make-go': () => { runMake(); },
    'file-back': () => { fileBack(); },
    upload: (el) => { const f = $('#file'); f.dataset.shelf = el.dataset.id; f.click(); return false; },
    download: () => { const { d } = cur(); const n = targetsOf(d).length || 1; toast(`Downloading ${plural(n, 'file')}`); return false; },
    'tag-go': () => { const { d } = cur(); const tag = (S.ui.modal.tag || '').trim().toLowerCase(); if (!tag) return false; const ids = targetsOf(d); ids.forEach((id) => { const it = d.items.find((i) => i.id === id); if (it && !it.tags.includes(tag)) it.tags.push(tag); }); S.ui.modal = null; S.ui.picked = new Set(); toast(`Tagged ${plural(ids.length, 'item')} “${tag}”`); },
    'move-go': () => { const { b, d } = cur(); const to = S.ui.modal.to || 'inspiration'; const ids = targetsOf(d); ids.forEach((id) => { const it = d.items.find((i) => i.id === id); if (it) it.shelf = to; }); S.ui.modal = null; S.ui.picked = new Set(); S.ui.panel = null; toast(`Moved ${plural(ids.length, 'item')} to ${shelf(to).name}`, { label: 'View', href: `/w/${b.id}/s/${to}` }); },
    'delete-go': () => {
      const { d } = cur(); const ids = targetsOf(d);
      const gone = d.items.filter((i) => ids.includes(i.id));
      d.items = d.items.filter((i) => !ids.includes(i.id));
      S.ui.modal = null; S.ui.picked = new Set(); S.ui.panel = null;
      toast(`Deleted ${plural(ids.length, 'item')}`, { label: 'Undo', fn: () => { d.items.unshift(...gone); render(); } });
    },
    'recut-go': () => {
      const m = S.ui.modal; const { b, d } = cur(); const it = d.items.find((i) => i.id === S.ui.panel.id);
      m.busy = 5; renderModal();
      const iv = setInterval(() => {
        if (S.ui.modal !== m) { clearInterval(iv); return; }
        m.busy += 19;
        if (m.busy >= 100) {
          clearInterval(iv);
          const len = m.len || '15';
          const n = { ...it, id: WH.makeId('it'), title: `${it.title} · ${len}s cut`, source: 'sloosh', date: S.now(), duration: `0:${len.padStart(2, '0')}`, aspect: (m.fmt || '9:16').replace(':', ' / '), art: WH.art(it.id + len + Date.now(), b.palette), isNew: true, tags: [...it.tags, 'recut'] };
          d.items.unshift(n); S.ui.modal = null; S.ui.panel = { type: 'item', id: n.id };
          render(); toast(`Re-cut filed next to the original`);
          return;
        }
        renderModal();
      }, 260);
      return false;
    },
    'link-go': () => { const m = S.ui.modal; const { b, d } = cur(); if (!m.url) { toast('Paste a link first'); return false; } let host = m.url; try { host = new URL(m.url.startsWith('http') ? m.url : 'https://' + m.url).hostname.replace('www.', ''); } catch (e) { /* keep as typed */ } d.items.unshift({ id: WH.makeId('it'), shelf: 'inspiration', kind: 'image', title: m.why || `From ${host}`, source: 'link', date: S.now(), tags: ['link'], art: WH.art(m.url, b.palette), aspect: '3 / 4', isNew: true, notes: m.why || '' }); S.ui.modal = null; toast('Saved to Inspiration'); },
    'sample-go': () => { const m = S.ui.modal; const { d } = cur(); if (!m.text) { toast('Paste the copy first'); return false; } d.voice.samples.unshift({ id: WH.makeId('cp'), text: m.text, where: m.where || 'Not given', result: m.result || 'Not given', date: S.now(), isNew: true }); S.ui.modal = null; S.ui.tab[pageKey()] = 'samples'; toast('Added to Voice. Claude uses it from the next task.'); },
    'tone-go': () => { const { d } = cur(); if (S.ui.modal.text != null) d.voice.tone = S.ui.modal.text; S.ui.modal = null; toast('Tone saved'); },
    'word-del': (el) => { const { d } = cur(); const [k, i] = el.dataset.id.split(':'); d.voice[k].splice(+i, 1); },
    'tag-del': (el) => { const { d } = cur(); const it = d.items.find((i) => i.id === S.ui.panel.id); it.tags.splice(+el.dataset.id, 1); },
    'sample-del': (el) => { const { d } = cur(); d.voice.samples = d.voice.samples.filter((s) => s.id !== el.dataset.id); S.ui.panel = null; toast('Sample deleted'); },
    'md-edit': () => { const { d } = cur(); S.ui.editMd = d.kit.designMd; },
    'md-cancel': () => { S.ui.editMd = null; },
    'md-save': () => { const { d } = cur(); d.kit.designMd = S.ui.editMd; d.kit.mdEdited = S.now(); S.ui.editMd = null; toast('design.md saved. Every task reads the new version.'); },
    'rule-keep': (el) => { const { d } = cur(); const r = d.rules.find((x) => x.id === el.dataset.id); r.status = 'on'; r.date = S.now(); toast('Kept. Every task follows it from now on.'); },
    'rule-keep-all': () => { const { d } = cur(); d.rules.forEach((r) => { if (r.status === 'new') { r.status = 'on'; r.date = S.now(); } }); S.ui.tab[pageKey()] = 'on'; toast('Kept all new rules'); },
    'rule-drop': (el) => { const { d } = cur(); const r = d.rules.find((x) => x.id === el.dataset.id); r.status = 'off'; r.date = S.now(); toast('Dropped. It stays under Off if you change your mind.'); },
    'rule-delete': (el) => { const { d } = cur(); const id = el.dataset.id; confirmThen({ icon: 'trash', danger: true, title: 'Delete this rule?', sub: 'Tasks stop following it. The edits it learned from stay on their shelves.', label: 'Delete rule' }, () => { d.rules = d.rules.filter((r) => r.id !== id); S.ui.panel = null; toast('Rule deleted'); }); },
    'rule-go': () => { const { d } = cur(); const r = d.rules.find((x) => x.id === S.ui.panel.id); if (S.ui.modal.text) r.text = S.ui.modal.text; S.ui.modal = null; toast('Rule saved'); },
    'pb-go': () => { const m = S.ui.modal; const { d } = cur(); if (!m.title) { toast('Name the task first'); return false; } d.playbook.unshift({ id: WH.makeId('pb'), title: m.title, steps: (m.steps || '').split('\n').map((s) => s.trim()).filter(Boolean), last: null, runs: 0, output: 'Image' }); S.ui.modal = null; toast('Task saved to the playbook'); },
    'comp-go': () => { const m = S.ui.modal; const { d } = cur(); if (!m.name) { toast('Name the competitor first'); return false; } d.competitors.push({ name: m.name, handle: m.handle || '', perWeek: 0, colors: [], format: 'Reading…', note: 'First read tonight' }); S.ui.modal = null; S.ui.tab[pageKey()] = 'competitors'; toast(`Added ${m.name}. The Warehouse reads their posts tonight.`); },
    'source-go': () => { const m = S.ui.modal; const { b, d } = cur(); const s = d.sources.find((x) => x.id === m.src); if (!m.handle) { toast('Add the handle first'); return false; } s.handle = m.handle; b.links[s.id] = m.handle; S.ui.modal = null; ACT.reread({ dataset: { id: s.id } }); return false; },
    reread: (el) => { const { b, d } = cur(); const s = d.sources.find((x) => x.id === el.dataset.id); s.reading = true; render(); setTimeout(() => { s.reading = false; s.last = S.now(); const n = 2 + Math.floor(Math.random() * 6); s.items += n; render(); toast(`Read ${WH.SOURCES[s.id]} again: ${n} new, filed`); }, 1300); return false; },
    'plugin-off': (el) => { const { d } = cur(); const k = el.dataset.id; confirmThen({ icon: 'plug', danger: true, title: `Disconnect ${k === 'claude' ? 'Claude' : 'ChatGPT'}?`, sub: 'Chats stop reading the Warehouse. Nothing on the shelves is deleted.', label: 'Disconnect' }, () => { d.plugin[k] = false; toast('Disconnected'); }); },
    'm-test': () => { S.ui.modal.tested = true; },
    'connect-go': () => { const { d } = cur(); d.plugin[S.ui.modal.which] = true; S.ui.modal = null; toast('Connected'); },
    'sim-claude': (el) => { const { b } = cur(); simulateClaude(b.id, el.dataset.id); return false; },
    'confirm-go': () => { const fn = S.ui.modal.fn; S.ui.modal = null; fn(); },
    'invite-send': () => {
      const m = S.ui.modal; const { b, d } = cur();
      const emails = (m.emails || '').split(/[,\s]+/).filter((x) => /\S+@\S+\.\S+/.test(x));
      if (!emails.length) { toast('Add at least one email'); return false; }
      emails.forEach((e) => d.invites.unshift({ id: WH.makeId('iv'), email: e, role: m.role || 'Editor', date: S.now() }));
      S.ui.modal = null;
      if (route().name === 'w') S.ui.tab[`${b.id}:people`] = 'invites';
      toast(`Invited ${plural(emails.length, 'person', 'people')} to ${(m.brands || [b.id]).length > 1 ? plural(m.brands.length, 'brand') : b.name}`, route().name === 'w' ? { label: 'View', href: `/w/${b.id}/people`, tab: 'people:invites' } : null);
    },
    'inv-revoke': (el) => { const { d } = cur(); d.invites = d.invites.filter((v) => v.id !== el.dataset.id); toast('Invite revoked'); },
    'inv-resend': (el) => { const { d } = cur(); const v = d.invites.find((x) => x.id === el.dataset.id); v.date = S.now(); toast(`Sent again to ${v.email}`); },
    'member-remove': (el) => { const { b, d } = cur(); const p = d.people.find((x) => x.id === el.dataset.id); confirmThen({ icon: 'team', danger: true, title: `Remove ${p.name}?`, sub: `They lose access to ${b.name}’s Warehouse in Claude and ChatGPT right away.`, label: 'Remove' }, () => { d.people = d.people.filter((x) => x !== p); toast(`${p.name} removed`); }); },
    // onboarding
    'ob-start': (el) => {
      const f = S.ui.newBrand;
      if (!f.name || !f.website) { toast('Add the brand name and website'); return false; }
      const b = brand(el.dataset.id);
      const links = {}; WH.SCRAPE_SOURCES.forEach((s) => { links[s] = (f[s] || '').trim(); });
      b.name = f.name; b.group = f.group || null; b.links = links;
      const only = Object.entries(links).filter(([, v]) => v).map(([k]) => k);
      if (b.status !== 'live') b.status = only.length <= 1 ? 'thin' : 'new';
      ob(b.id).scrape = null; delete S.db[b.id];
      S.ui.newBrand = null;
      go(`/onboard/${b.id}/scrape`);
      return false;
    },
    'ob-tab': (el) => { ob(route().a).tab = el.dataset.id; },
    'ob-plugin': (el) => { const o = ob(route().a); o.plugin = el.dataset.id; },
    'ob-test': () => { const o = ob(route().a); o.tested = true; const d = db(route().a); d.plugin[o.plugin] = true; },
    'ob-send': (el) => {
      const b = brand(el.dataset.id); const o = ob(b.id);
      o.task = { shown: 0, picked: null, results: [0, 1, 2, 3].map((i) => WH.art(b.id + 'first' + i, b.palette)) };
      const tick = () => { if (!o.task) return; o.task.shown++; if (route().name === 'onboard') render(); if (o.task.shown < 6) setTimeout(tick, 520); };
      setTimeout(tick, 300);
    },
    'ob-pick': (el) => { const o = ob(route().a); o.task.picked = +el.dataset.id; },
    'ob-file': (el) => {
      const b = brand(el.dataset.id); const o = ob(b.id); const d = db(b.id);
      const r = o.task.results[o.task.picked];
      d.items.unshift({ id: WH.makeId('it'), shelf: o.back.shelf, kind: 'image', title: 'First flyer, from ' + (o.plugin === 'claude' ? 'Claude' : 'ChatGPT'), source: o.plugin, date: S.now(), tags: ['first task'], art: r, aspect: '4 / 5', isNew: true, notes: o.back.note });
      d.activity.unshift({ icon: 'make', who: o.plugin === 'claude' ? 'Claude' : 'ChatGPT', text: `made <b>4 options</b> and you filed 1 to ${shelf(o.back.shelf).name}`, date: S.now(), detail: o.back.note ? `You changed: ${o.back.note}` : 'First task', go: o.back.shelf });
      d.autoBack = o.back.auto;
      b.status = 'live';
      go(`/onboard/${b.id}/live`);
      return false;
    },
    // jumper
    flow: (el) => { const [f, v, i] = el.dataset.id.split(':'); S.flow = { f, v: +v, i: +(i || 0) }; S.ui.menu = null; runStep(); return false; },
    'flow-step': (el) => { S.flow.i = +el.dataset.id; runStep(); return false; },
    'flow-next': () => { S.flow.i++; runStep(); return false; },
    'flow-prev': () => { S.flow.i--; runStep(); return false; },
    'flow-end': () => { S.flow = null; S.ui.menu = null; },
    'j-reset': () => { localStorage.removeItem('wh-theme'); location.hash = '#/signin'; location.reload(); return false; },
  };

  const CHG = {
    'flow-path': (el) => { S.flow.v = +el.value; S.flow.i = 0; runStep(); return false; },
    pick: (el) => { const id = el.dataset.id; if (el.checked) S.ui.picked.add(id); else S.ui.picked.delete(id); },
    sort: (el) => { S.ui.sort[el.dataset.id] = el.value; },
    'rule-toggle': (el) => { const { d } = cur(); const r = d.rules.find((x) => x.id === el.dataset.id); r.status = el.checked ? 'on' : 'off'; toast(el.checked ? 'Rule on' : 'Rule off. Tasks stop following it.'); },
    role: (el) => { const { d } = cur(); const p = d.people.find((x) => x.id === el.dataset.id); p.role = el.value; toast(`${p.name} is now ${p.role}`); },
    'm-role': (el) => { S.ui.modal.role = el.value; },
    'm-brand': (el) => { const m = S.ui.modal; m.brands = el.checked ? [...new Set([...m.brands, el.dataset.id])] : m.brands.filter((x) => x !== el.dataset.id); },
    'm-to': (el) => { S.ui.modal.to = el.value; },
    'm-src': (el) => { S.ui.modal.src = el.value; },
    'm-keep': (el) => { S.ui.modal.results[+el.dataset.id].keep = el.checked; },
    'm-shelf': (el) => { S.ui.modal.results[+el.dataset.id].shelf = el.value; },
    'ob-shelf': (el) => { ob(route().a).back.shelf = el.value; },
    'ob-auto': (el) => { ob(route().a).back.auto = el.checked; },
    'auto-back': (el) => { const { d } = cur(); d.autoBack = el.checked; toast(el.checked ? 'Picks file back on their own' : 'Picks wait for someone to file them'); },
    'ask-kit': (el) => { const { d } = cur(); d.askKit = el.checked; },
  };

  const ENTER = {
    magic: () => ACT.magic(),
    'tag-go': () => ACT['tag-go'](),
    'word-add': (el) => { const { d } = cur(); const v = el.value.trim(); if (!v) return false; d.voice[el.dataset.id].push(v); toast(`Added “${v}”. Claude uses it from the next task.`); setTimeout(() => { const n = document.querySelector(`[data-enter="word-add"][data-id="${el.dataset.id}"]`); if (n) n.focus(); }, 0); },
    'tag-add': (el) => { const { d } = cur(); const it = d.items.find((i) => i.id === S.ui.panel.id); const v = el.value.trim().toLowerCase(); if (v && !it.tags.includes(v)) it.tags.push(v); setTimeout(() => { const n = document.querySelector('[data-enter="tag-add"]'); if (n) n.focus(); }, 0); },
  };

  /* ================= events ================= */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    // close menus on outside click
    if (S.ui.menu && !e.target.closest('.pop') && !(el && el.dataset.act === 'menu')) { S.ui.menu = null; if (!el) { render(); return; } }
    if (!el) return;
    const inner = e.target.closest('input,select,textarea,label');
    if (inner && el.contains(inner) && inner !== el) return;
    const fn = ACT[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A') e.preventDefault();
    const res = fn(el, e);
    if (res !== false) render();
  });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-chg]');
    if (!el || !CHG[el.dataset.chg]) return;
    if (CHG[el.dataset.chg](el, e) !== false) render();
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.bind) { setPath(el.dataset.bind, el.value); if (el.dataset.live !== undefined) render(); }
    if (el.id === 'pnote') { const { d } = cur(); const it = d.items.find((i) => i.id === S.ui.panel.id); if (it) it.notes = el.value; }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (S.ui.modal && S.ui.modal.step !== 'running') { ACT['close-modal'](); render(); }
      else if (S.ui.menu) { S.ui.menu = null; render(); }
      else if (S.ui.panel) { S.ui.panel = null; render(); }
      else if (S.ui.picked.size) { S.ui.picked = new Set(); render(); }
      return;
    }
    if (S.flow && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.altKey && !S.ui.modal) {
      const n = FLOW[S.flow.f].v[S.flow.v].steps.length;
      const to = S.flow.i + (e.key === 'ArrowRight' ? 1 : -1);
      if (to >= 0 && to < n) { e.preventDefault(); S.flow.i = to; runStep(); }
      return;
    }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.enter) {
      e.preventDefault();
      const fn = ENTER[e.target.dataset.enter];
      if (fn && fn(e.target) !== false) render();
    }
  });
  // drag and drop onto upload tiles
  document.addEventListener('dragover', (e) => { const t = e.target.closest('[data-drop]'); if (t) { e.preventDefault(); t.classList.add('is-over'); } });
  document.addEventListener('dragleave', (e) => { const t = e.target.closest('[data-drop]'); if (t) t.classList.remove('is-over'); });
  document.addEventListener('drop', (e) => { const t = e.target.closest('[data-drop]'); if (!t) return; e.preventDefault(); handleFiles(e.dataTransfer.files, t.dataset.drop); });
  function handleFiles(files, sid) {
    const r = route();
    const bid = r.a;
    if (!bid || !files || !files.length) return;
    const d = db(bid);
    const b = brand(bid);
    const target = sid === 'brand-kit' ? 'images' : sid;
    [...files].forEach((f) => {
      const isImg = f.type.startsWith('image/');
      d.items.unshift({ id: WH.makeId('it'), shelf: sid === 'brand-kit' ? 'images' : target, kind: f.type.startsWith('video/') ? 'video' : 'image', title: f.name.replace(/\.[^.]+$/, ''), source: 'uploaded', date: S.now(), tags: [], art: WH.art(f.name, b.palette), url: isImg ? URL.createObjectURL(f) : '', aspect: target === 'videos' ? '9 / 16' : '4 / 5', isNew: true });
    });
    if (r.name === 'onboard') { const o = ob(bid); toast(`Uploaded ${plural(files.length, 'file')} to Images`); render(); return; }
    toast(`Uploaded ${plural(files.length, 'file')} to ${shelf(target === 'brand-kit' ? 'images' : target).name}`);
    render();
  }
  document.addEventListener('DOMContentLoaded', () => {});
  $('#file').addEventListener('change', (e) => { handleFiles(e.target.files, e.target.dataset.shelf || 'images'); e.target.value = ''; });

  // toast "Undo" uses a function
  const _toastAct = ACT['toast-action'];
  ACT['toast-action'] = (el) => { const a = toast.action; if (a && a.fn) { $('#toasts').innerHTML = ''; a.fn(); return false; } return _toastAct(el); };

  window.addEventListener('hashchange', render);
  applyTheme();
  if (!location.hash) location.replace('#/signin');
  render();
})();
