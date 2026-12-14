/* Warehouse landing page. The shelves list is static HTML (scripts/build-landing.mjs); this fills the small app cards
   from Olio Pizza's data (js/data.js), plays the website recording while it's on screen, and plays the reveals.
   Everything that moves uses transform and opacity, and nothing moves under reduced motion. */
(function () {
  const root = document.documentElement;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (k) => WH_MARK[k] || I[k] || '';
  const head = (icon, title, meta) => `<div class="lp-card__head"><span class="lp-card__ic">${ic(icon)}</span><b>${title}</b><span class="lp-card__m">${meta}</span></div>`;
  const toggle = `<label class="ds-toggle lp-card__foot" inert><input class="ds-toggle__input" type="checkbox" role="switch" checked tabindex="-1"><span class="ds-toggle__track"></span><span class="ds-toggle__text"><span class="ds-toggle__label">Review before saving</span><span class="ds-toggle__hint">Off: new rules save on their own.</span></span></label>`;
  const rules = WH.PROPOSALS.filter((p) => p.kind === 'Rule').slice(0, 3);

  // Teach it back: last night's new rules. The switch is a picture of one.
  $('[data-learnings]').innerHTML = `${head('learnings', "Last night's learnings", `${rules.length} new rules`)}
    <ul class="lp-rows">${rules.map((p) => `<li><span class="ds-badge ds-badge--md">${p.kind}</span><span class="lp-rows__t">${h(p.title)}</span></li>`).join('')}</ul>${toggle}`;

  // Workshop 3: one new rule and the switch.
  $('[data-rule]').innerHTML = `${head('learnings', 'New rule', 'Last night')}
    <ul class="lp-rows"><li><span class="lp-rows__t">${h(rules[0].title)}</span></li></ul>${toggle}`;

  // Setup: the sources a brand connects once.
  const B = WH.BRAND;
  $('[data-sources]').innerHTML = `${head('plug', 'Sources', 'Olio Pizza')}
    <ul class="lp-rows">${[['globe', 'Website', B.website], ['m-instagram', 'Instagram', B.instagram], ['m-meta', 'Meta ads', B.ads], ['m-youtube', 'YouTube', B.youtube]]
      .map(([k, n, v]) => `<li><span class="lp-rows__ic">${ic(k)}</span><span class="lp-rows__t">${n}<small>${h(v)}</small></span><span class="lp-ok">${ic('tick')}Connected</span></li>`).join('')}</ul>`;

  // DESIGN.md: the opening lines of the one the Warehouse wrote for Olio Pizza, each colour with its swatch.
  const doc = WH.FILES.find((f) => f.name === 'DESIGN.md').text.split('\n');
  const from = doc.findIndex((l) => l.startsWith('name:'));
  $('[data-design]').innerHTML = `${head('doc', 'DESIGN.md', 'Made from the brand kit')}
    <pre class="lp-code">${doc.slice(from, from + 9).map((l) => '<span>' + h(l).replace(/&quot;(#[0-9A-F]{6})&quot;/i, '<i class="lp-sw" style="background:$1"></i>"$1"') + '</span>').join('')}</pre>`;

  // The website recording: its poster loads as it comes near, it plays only while on screen, and a button pauses it.
  // Under reduced motion it never plays by itself and shows its own controls.
  const video = $('[data-src]'), vbtn = $('[data-video-btn]');
  let held = false;   // the visitor paused it
  const vplay = (on) => {
    if (!on) return video.pause();
    if (!video.src) video.src = video.dataset.src;
    if (!REDUCED && !held) video.play().catch(() => {});
  };
  const sync = () => { vbtn.setAttribute('aria-label', video.paused ? 'Play the recording' : 'Pause the recording'); vbtn.classList.toggle('is-paused', video.paused); };
  if (REDUCED) video.controls = true; else vbtn.hidden = false;
  sync();
  video.addEventListener('play', sync); video.addEventListener('pause', sync);
  vbtn.addEventListener('click', () => { held = !video.paused; held ? video.pause() : vplay(true); });
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { video.poster = video.dataset.poster; near.disconnect(); } }, { rootMargin: '100% 0px' });
  near.observe(video);
  if (!REDUCED) new IntersectionObserver(([e]) => vplay(e.isIntersecting), { threshold: 0.25 }).observe(video);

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

  // Reveals: each block plays once, as it comes on screen. Boxes wait until a fifth of them shows; text plays as it
  // clears the bottom 15%. Blocks that arrive together go one step (--lp-step) apart, at most three steps.
  const batch = (es, io) => es.filter((e) => e.isIntersecting).forEach((e, i) => { show(e.target, Math.min(i, 3)); io.unobserve(e.target); });
  const boxes = new IntersectionObserver(batch, { threshold: 0.2 });
  const text = new IntersectionObserver(batch, { rootMargin: '0px 0px -15% 0px' });
  pending.forEach((el) => (el.matches('.lp-box,.lp-stage,.lp-endcard') ? boxes : text).observe(el));
})();
