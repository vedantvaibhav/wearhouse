/* Warehouse landing page. The shelves are static HTML (scripts/build-landing.mjs); this fills the small app cards
   from the demo brand's data (js/data.js), wires the tabs and the video, and plays the reveals.
   Everything that moves uses transform and opacity, and nothing moves under reduced motion. */
(function () {
  const root = document.documentElement;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (k) => WH_MARK[k] || I[k] || '';
  const head = (icon, title, meta) => `<div class="lp-card__head"><span class="lp-card__ic">${ic(icon)}</span><b>${title}</b><span class="lp-card__m">${meta}</span></div>`;

  // Teach it back: last night's new rules, from the demo brand's proposals. The switch is a picture of one.
  $('[data-learnings]').innerHTML = `${head('learnings', "Last night's learnings", '3 new rules')}
    <ul class="lp-rows">${WH.PROPOSALS.filter((p) => p.kind === 'Rule').slice(0, 3).map((p) => `<li><span class="ds-badge ds-badge--md">${p.kind}</span><span class="lp-rows__t">${h(p.title)}</span></li>`).join('')}</ul>
    <label class="ds-toggle lp-card__foot" inert><input class="ds-toggle__input" type="checkbox" role="switch" checked tabindex="-1"><span class="ds-toggle__track"></span><span class="ds-toggle__text"><span class="ds-toggle__label">Review before saving</span><span class="ds-toggle__hint">Off: new rules save on their own.</span></span></label>`;

  // Setup: the sources a brand connects once.
  const B = WH.BRAND;
  $('[data-sources]').innerHTML = `${head('plug', 'Sources', 'Olio Pizza · demo')}
    <ul class="lp-rows">${[['globe', 'Website', B.website], ['m-instagram', 'Instagram', B.instagram], ['m-meta', 'Meta ads', B.ads], ['m-youtube', 'YouTube', B.youtube]]
      .map(([k, n, v]) => `<li><span class="lp-rows__ic">${ic(k)}</span><span class="lp-rows__t">${n}<small>${h(v)}</small></span><span class="lp-ok">${ic('tick')}Connected</span></li>`).join('')}</ul>`;

  // DESIGN.md: the opening lines of the one the Warehouse wrote for the demo brand, each colour with its swatch.
  const doc = WH.FILES.find((f) => f.name === 'DESIGN.md').text.split('\n');
  const from = doc.findIndex((l) => l.startsWith('name:'));
  $('[data-design]').innerHTML = `${head('doc', 'DESIGN.md', 'Made from the brand kit')}
    <pre class="lp-code">${doc.slice(from, from + 11).map((l) => '<span>' + h(l).replace(/&quot;(#[0-9A-F]{6})&quot;/i, '<i class="lp-sw" style="background:$1"></i>"$1"') + '</span>').join('')}</pre>`;

  // On the shelves: four shelves of the demo brand, four files each, named as they are in the app.
  const LIB = [
    ['Images', ['img-margherita-overhead', 'img-cheese-pull-still', 'img-oven-flame', 'img-team-at-oven']],
    ['Videos', ['vid-oven-timelapse', 'vid-how-we-make-dough', 'vid-cheese-pull-reel', 'vid-brand-film-2026']],
    ['Ads', ['ad-weekend-2-for-699', 'ad-burrata-special', 'ad-late-night-delivery', 'ad-family-box']],
    ['Category', ['comp-crust-club', 'comp-forno-21', 'comp-nonnas-table', 'comp-slice-bros']],
  ];
  const file = (n) => WH.FILES.find((f) => (f.img || '').includes(`/${n}.`)) || {};
  $('[data-lib]').innerHTML = `<div class="ds-tabs ds-tabs--underline lp-lib__tabs" role="tablist" aria-label="Shelves">${LIB.map(([n], i) => `<button type="button" class="ds-tab" role="tab" id="lib-t${i}" aria-controls="lib-p${i}" aria-selected="${!i}" ${i ? 'tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
    ${LIB.map(([n, xs], i) => `<div class="lp-pane lp-cards" id="lib-p${i}" role="tabpanel" aria-labelledby="lib-t${i}" tabindex="0" ${i ? 'hidden' : ''}>${xs.map((x, j) => { const f = file(x); return `<figure class="lp-file" style="--j:${j}"><span class="lp-file__th"><img src="/landing/img/${x}.webp" width="480" height="480" alt="" loading="lazy">${f.duration ? `<span class="th__dur">${f.duration}</span>` : ''}</span><figcaption><b>${h(f.name || x)}</b><span>${n}</span></figcaption></figure>`; }).join('')}</div>`).join('')}`;

  // The website recording: its poster loads as Setup comes near; it plays only while its tab is picked and on
  // screen; a button pauses it. Under reduced motion it never plays by itself and shows its own controls.
  const video = $('[data-src]'), vbtn = $('[data-video-btn]');
  let held = false;   // the visitor paused it
  const vplay = (on) => {
    if (!on) return video.pause();
    if (!video.src) video.src = video.dataset.src;   // the recording loads only once its tab is picked
    if (!REDUCED && !held) video.play().catch(() => {});
  };
  const sync = () => { vbtn.setAttribute('aria-label', video.paused ? 'Play the recording' : 'Pause the recording'); vbtn.classList.toggle('is-paused', video.paused); };
  if (REDUCED) video.controls = true; else vbtn.hidden = false;
  sync();
  video.addEventListener('play', sync); video.addEventListener('pause', sync);
  vbtn.addEventListener('click', () => { held = !video.paused; held ? video.pause() : vplay(true); });
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { video.poster = video.dataset.poster; near.disconnect(); } }, { rootMargin: '100% 0px' });
  near.observe($('#setup'));
  new IntersectionObserver(([e]) => { if (!video.closest('[role=tabpanel]').hidden) vplay(e.isIntersecting); }).observe(video);

  // Tabs: a click or the arrow keys pick one. Nothing advances on its own.
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list);
    const pick = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t, pane = document.getElementById(x.getAttribute('aria-controls'));
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        pane.hidden = !on;
        pane.classList.toggle('is-picked', on);   // only a pane the visitor picked animates in
        if (pane.contains(video)) vplay(on);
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

  // On scroll (once a frame): the nav's shadow; the footer, which stays out of the first paint until the page's end
  // is near; and any reveal the visitor jumped past (a nav link), which is simply shown.
  const nav = $('[data-nav]'), foot = $('[data-foot]'), main = $('#main');
  const MOTION = root.classList.contains('lp-motion');
  const show = (el, d) => { el.style.setProperty('--d', d); el.classList.add('is-in'); pending.delete(el); };
  const pending = new Set(MOTION ? $$('[data-stagger]') : []);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    nav.classList.toggle('is-up', scrollY > 8);
    if (!foot.classList.contains('is-near') && main.getBoundingClientRect().bottom < innerHeight * 2) foot.classList.add('is-near');
    if (pending.size) [...pending].filter((el) => el.getBoundingClientRect().bottom < 0).forEach((el) => show(el, 0));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!MOTION) return;
  try { sessionStorage.setItem('lp-intro', '1'); } catch (e) { /* private mode */ }

  // Reveals: each block plays once, as it comes on screen. Pictures wait until a third of them shows; text plays
  // as it clears the bottom 15%. Blocks that arrive together go one step (--lp-step) apart, at most three steps.
  const batch = (es, io) => es.filter((e) => e.isIntersecting).forEach((e, i) => { show(e.target, Math.min(i, 3)); io.unobserve(e.target); });
  const pics = new IntersectionObserver(batch, { threshold: 0.35 });
  const text = new IntersectionObserver(batch, { rootMargin: '0px 0px -15% 0px' });
  pending.forEach((el) => (el.matches('.lp-split__media,.lp-trio,.lp-step,.lp-tile') ? pics : text).observe(el));

  // The hero's shelves (first visit in a session): each plank's sleeves drop onto it as it comes on screen.
  if (!root.classList.contains('lp-intro')) return;
  const drop = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); drop.unobserve(e.target); } }), { threshold: 0.35 });
  $$('[data-drop]').forEach((el) => drop.observe(el));
})();
