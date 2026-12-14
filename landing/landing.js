/* Warehouse landing page. Reuses the app's data (WH, js/data.js), sleeve art (js/art.js), logos (js/marks.js)
   and icons (js/icons.js). Everything that moves uses transform and opacity, and nothing moves under reduced motion. */
(function () {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (k) => (window.WH_MARK || {})[k] || (typeof I !== 'undefined' && I[k]) || '';

  // The nine shelves. Eight use the app's sleeve pictures; Learnings has none yet and borrows Voice's (a placeholder).
  const SHELVES = [
    { id: 'brand-kit', name: 'Brand kit', ground: 'C', ink: 'R', s: 'Logos, colours, type' },
    { id: 'images', name: 'Images', ground: 'R', ink: 'W', s: 'Every product shot' },
    { id: 'videos', name: 'Videos', ground: 'K', ink: 'W', s: 'Reels and films' },
    { id: 'voice', name: 'Voice', ground: 'T', ink: 'W', s: 'How the brand sounds' },
    { id: 'ads', name: 'Ads', ground: 'Y', ink: 'P', s: 'Every ad and how it did' },
    { id: 'category', art: 'competitors', name: 'Category', ground: 'P', ink: 'Y', s: 'What others post' },
    { id: 'inspiration', name: 'Inspiration', ground: 'C', ink: 'K', s: 'Looks to follow' },
    { id: 'learnings', art: 'voice', name: 'Learnings', ground: 'L', ink: 'W', s: 'What worked, each night' },
    { id: 'playbook', name: 'Playbook', ground: 'A', ink: 'W', s: 'Rules Claude reads first' },
  ];
  const cover = (f, i) => `<span class="cover" style="background:${WH.INK[f.ground]};color:${WH.INK[f.ink]}"><img src="${WH_ART({ ...f, id: f.art || f.id })}" alt="" decoding="async"><b class="cover__t">${f.name}</b><span class="cover__m"><i>${String(i + 1).padStart(2, '0')}</i><i class="cover__lead"></i><i>shelf</i></span></span>`;

  // The wall: the app's shelves, five sleeves to a plank on a wide screen, three on a narrow one.
  const wall = document.querySelector('[data-shelves]');
  const wide = matchMedia('(min-width: 768px)');
  function shelves() {
    const per = wide.matches ? 5 : 3, rows = [];
    SHELVES.forEach((f, i) => (rows[Math.floor(i / per)] = rows[Math.floor(i / per)] || []).push([f, i]));
    wall.style.setProperty('--per', per);
    wall.innerHTML = rows.map((row, r) => `<div class="shelf" style="--r:${r};--n:${row.length}">
      <div class="shelf__row">${row.map(([f, i]) => `<span class="sleeve" style="--i:${i}">${cover(f, i)}</span>`).join('')}</div>
      <span class="plank"></span>
      <div class="shelf__labels">${row.map(([f]) => `<p class="label"><span class="label__n">${f.name}</span><span class="label__s">${f.s}</span></p>`).join('')}</div></div>`).join('');
  }
  shelves();
  wide.addEventListener('change', shelves);

  // Teach it back: last night's learnings, from the demo brand's proposals.
  document.querySelector('[data-learnings]').innerHTML = `<div class="lp-card__head"><span class="lp-card__ic">${ic('learnings')}</span><b>Last night's learnings</b><span class="lp-card__m">Dec 11</span></div>
    <ul class="lp-rows">${WH.PROPOSALS.filter((p) => p.kind === 'Rule').slice(0, 3).map((p) => `<li><span class="ds-badge ds-badge--md">${p.kind}</span><span class="lp-rows__t">${h(p.title)}</span></li>`).join('')}</ul>
    <label class="ds-toggle lp-card__foot"><input class="ds-toggle__input" type="checkbox" role="switch" checked><span class="ds-toggle__track"></span><span class="ds-toggle__text"><span class="ds-toggle__label">Review before saving</span><span class="ds-toggle__hint">Off: new rules save on their own.</span></span></label>`;

  // Import: the sources a brand connects once.
  const B = WH.BRAND;
  const SRC = [['globe', 'Website', B.website], ['m-instagram', 'Instagram', B.instagram], ['m-meta', 'Meta ads', B.ads], ['m-youtube', 'YouTube', B.youtube]];
  document.querySelector('[data-sources]').innerHTML = `<div class="lp-card__head"><span class="lp-card__ic">${ic('plug')}</span><b>Sources</b><span class="lp-card__m">Olio Pizza</span></div>
    <ul class="lp-rows">${SRC.map(([k, n, v]) => `<li><span class="lp-rows__ic">${ic(k)}</span><span class="lp-rows__t">${n}<small>${h(v)}</small></span><span class="lp-ok">${ic('tick')}Connected</span></li>`).join('')}</ul>`;

  // DESIGN.md: the first lines of the one the Warehouse wrote for Olio Pizza, each colour with its swatch.
  const doc = WH.FILES.find((f) => f.name === 'DESIGN.md');
  document.querySelector('[data-design]').innerHTML = `<div class="lp-card__head"><span class="lp-card__ic">${ic('doc')}</span><b>DESIGN.md</b><span class="lp-card__m">Made from the brand kit</span></div>
    <pre class="lp-code">${doc.text.split('\n').slice(1, 14).map((l) => h(l).replace(/&quot;(#[0-9A-F]{6})&quot;/i, '<i class="lp-sw" style="background:$1"></i>"$1"')).join('\n')}</pre>`;

  // On the shelves: four shelves of the demo brand, four files each, named as they are in the app.
  const LIB = [
    ['Images', ['img-margherita-overhead', 'img-cheese-pull-still', 'img-oven-flame', 'img-team-at-oven']],
    ['Videos', ['vid-oven-timelapse', 'vid-how-we-make-dough', 'vid-cheese-pull-reel', 'vid-brand-film-2026']],
    ['Ads', ['ad-weekend-2-for-699', 'ad-burrata-special', 'ad-late-night-delivery', 'ad-family-box']],
    ['Category', ['comp-crust-club', 'comp-forno-21', 'comp-nonnas-table', 'comp-slice-bros']],
  ];
  const file = (n) => WH.FILES.find((f) => (f.img || '').includes(`/${n}.`)) || {};
  document.querySelector('[data-lib]').innerHTML = `<div class="ds-tabs ds-tabs--underline lp-lib__tabs" role="tablist" aria-label="Shelves">${LIB.map(([n], i) => `<button class="ds-tab" role="tab" id="lib-t${i}" aria-controls="lib-p${i}" aria-selected="${!i}" ${i ? 'tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
    ${LIB.map(([n, xs], i) => `<div class="lp-pane lp-cards${i ? '' : ' is-on'}" id="lib-p${i}" role="tabpanel" aria-labelledby="lib-t${i}" ${i ? 'hidden' : ''}>${xs.map((x, j) => { const f = file(x); return `<figure class="lp-file" style="--j:${j}"><img src="/landing/img/${x}.webp" width="480" height="480" alt="" loading="lazy"><figcaption><b>${h(f.name || x)}</b><span>${h(f.duration ? `Video · ${f.duration}` : n)}</span></figcaption></figure>`; }).join('')}</div>`).join('')}`;

  $$('[data-mark]').forEach((el) => el.insertAdjacentHTML('afterbegin', ic(el.dataset.mark)));

  // Tabs: a click or the arrow keys pick one, and its pane cross-fades in. Nothing advances on its own.
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list);
    const pick = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t, pane = document.getElementById(x.getAttribute('aria-controls'));
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        pane.hidden = !on;
        pane.classList.toggle('is-on', on);
        const v = pane.querySelector('video');
        if (v) on && !REDUCED ? v.play().catch(() => {}) : v.pause();
      });
      if (focus) t.focus();
    };
    list.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) pick(t); });
    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (i < 0) return;
      if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(tabs[e.key === 'Home' ? 0 : tabs.length - 1], true); }
    });
  });

  // The nav gets its shadow once the page moves under it.
  const nav = document.querySelector('[data-nav]');
  const onScroll = () => nav.classList.toggle('is-up', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // The hero's intro plays once a session (the class is set in <head> so the first frame is already right).
  try { sessionStorage.setItem('lp-intro', '1'); } catch (e) { /* private mode */ }

  // Reveal on scroll: each [data-reveal] block plays once as it comes into view, its [data-stagger] children
  // in order. Without JS or under reduced motion everything is simply there.
  if (!document.documentElement.classList.contains('lp-motion')) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach((el) => {
    $$('[data-stagger]', el).forEach((c, i) => c.style.setProperty('--d', i));
    io.observe(el);
  });
})();
