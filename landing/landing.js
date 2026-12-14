/* Warehouse landing page: brand.ai's structure with the app's own parts.
   - the marquee of sources (marks from js/marks.js), doubled so it loops
   - the scroll stage: the app's seven folder sleeves (js/art.js) come together on a shelf, scrubbed 1:1 with scroll
   - the two product lists: each item plays its clip of the real app; the bar fills with the clip, then the next one plays
   - the library chips, the footer typewriter, and the reveals
   Everything that moves uses transform and opacity. Under reduced motion nothing moves or plays by itself. */
(function () {
  const root = document.documentElement;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOTION = root.classList.contains('lp-motion');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (k) => WH_MARK[k] || I[k] || '';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const onScreen = (el, cb, o) => { const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), o); io.observe(el); };

  /* ---------- 2 · marquee ---------- */
  $$('[data-mark]').forEach((el) => { el.innerHTML = ic(el.dataset.mark); });
  const row = $('[data-row]');
  row.append(...[...row.children].map((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); return c; }));

  /* ---------- 3 · the seven sleeves, as the app draws them ---------- */
  const count = (id) => WH.FILES.filter((f) => f.folder === id && f.kind !== 'readme').length;
  $('[data-sleeves]').innerHTML = WH.FOLDERS.map((f, i) => `<span class="lp-sl"><span class="cover" style="background:${WH.INK[f.ground]};color:${WH.INK[f.ink]}"><img src="${WH_ART(f)}" alt="" decoding="async"><b class="cover__t">${h(f.name)}</b><span class="cover__m"><i>${String(i + 1).padStart(2, '0')}</i><i class="cover__lead"></i><i>${count(f.id)} files</i></span></span><span class="lp-sl__n">${h(f.name)}</span></span>`).join('');

  const stage = $('[data-stage]'), statement = $('[data-statement]'), plank = $('.lp-stage__plank');
  const sleeves = $$('.lp-sl');
  // Where each sleeve floats before it lands: a loose cloud around the statement, in viewport fractions,
  // with a turn and a size. The shelf is where they end, in their own grid cells.
  const CLOUD = [[.12, .2, -14, .78], [.86, .16, 10, .7], [.06, .62, 8, .9], [.93, .58, -9, .84], [.24, .9, 12, .72], [.74, .88, -7, .8], [.5, .08, 5, .66]];
  let home = [];   // each sleeve's resting centre, measured with no transform
  const measure = () => {
    sleeves.forEach((s) => { s.style.transform = ''; });
    home = sleeves.map((s) => { const b = s.getBoundingClientRect(), p = stage.firstElementChild.getBoundingClientRect(); return [b.left + b.width / 2 - p.left, b.top + b.height / 2 - p.top]; });
  };
  const paintStage = () => {
    const b = stage.getBoundingClientRect();
    const p = clamp(-b.top / (b.height - innerHeight));
    const out = clamp((p - .12) / .26);   // the statement leaves
    statement.style.opacity = 1 - out;
    statement.style.transform = `translate3d(0,${-48 * out}px,0) scale(${1 + .025 * out})`;
    const vw = innerWidth, vh = innerHeight;
    sleeves.forEach((s, i) => {
      const [cx, cy, r, sc] = CLOUD[i];
      const appear = clamp((p - .02 - i * .015) / .2);           // fade in where they float
      const land = ease(clamp((p - .3 - i * .035) / .38));        // then fly to the shelf
      const dx = (cx * vw - home[i][0]) * (1 - land), dy = (cy * vh - home[i][1]) * (1 - land) + 40 * (1 - appear);
      s.style.opacity = appear;
      s.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${r * (1 - land)}deg) scale(${sc + (1 - sc) * land}) rotateX(${8 * land}deg)`;
    });
    if (plank) { const k = ease(clamp((p - .62) / .2)); plank.style.opacity = k; plank.style.transform = `scaleX(${.6 + .4 * k})`; }
  };
  if (MOTION) {
    measure();
    addEventListener('resize', () => { measure(); paintStage(); });
  }

  /* ---------- 1, 5, 6 · clips: they load as they come near and play only while on screen ---------- */
  const load = (v) => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
  const hero = $('[data-loop]');
  if (!REDUCED) onScreen(hero, (on) => (on ? hero.play().catch(() => {}) : hero.pause()), { threshold: 0.2 });
  else { hero.removeAttribute('autoplay'); hero.controls = true; }

  // A product list: the active item's clip plays from the start; its bar fills with the clip's time; when it ends
  // the next item plays. Clicking an item plays it. Off screen it pauses. Under reduced motion the list is manual
  // and each clip shows its poster with its own controls.
  $$('[data-feat]').forEach((feat) => {
    const items = $$('.lp-feat__list li', feat), clips = $$('.lp-clip', feat);
    let on = -1, visible = false, raf = 0;
    const tick = () => {
      const v = clips[on];
      if (v.duration) items[on].style.setProperty('--t', clamp(v.currentTime / v.duration));
      raf = requestAnimationFrame(tick);
    };
    const pick = (i, play = true) => {
      if (i === on) return;
      if (on >= 0) { clips[on].pause(); items[on].style.setProperty('--t', 0); }
      on = i;
      items.forEach((li, k) => { li.classList.toggle('is-on', k === i); $('.lp-fi', li).setAttribute('aria-pressed', k === i); });
      clips.forEach((v, k) => { v.classList.toggle('is-on', k === i); v.setAttribute('aria-hidden', k !== i); });
      const v = clips[i];
      load(v);
      if (REDUCED) { v.controls = true; return; }
      v.currentTime = 0;
      if (play && visible) v.play().catch(() => {});
    };
    clips.forEach((v, k) => v.addEventListener('ended', () => { if (k === on) pick((on + 1) % items.length); }));
    items.forEach((li, k) => $('.lp-fi', li).addEventListener('click', () => { pick(k); if (!REDUCED && clips[k].paused && visible) clips[k].play().catch(() => {}); }));
    pick(0, false);
    onScreen(feat, (near) => { if (near) clips.forEach(load); }, { rootMargin: '60% 0px' });
    if (!REDUCED) onScreen(feat, (v) => {
      visible = v;
      cancelAnimationFrame(raf);
      if (v) { clips[on].play().catch(() => {}); raf = requestAnimationFrame(tick); } else clips[on].pause();
    }, { threshold: 0.35 });
  });

  /* ---------- 7 · library chips ---------- */
  const rules = WH.PROPOSALS.filter((p) => p.kind === 'Rule').slice(0, 3);
  const TEACH = [
    ['From QA comments', 'Every comment on a picture is read overnight and turned into a rule.', rules[0]],
    ['From what worked', 'Ads that did well leave notes on why.', rules[1]],
    ['From the pictures', 'What every good photo has in common becomes a rule.', rules[2]],
  ];
  $('[data-teach]').innerHTML = TEACH.map(([t, d, r]) => `<article class="lp-uc"><div class="lp-uc__img lp-uc__img--rule"><div class="lp-rule"><span class="ds-badge ds-badge--md">${r.kind}</span><p class="lp-rule__t">${h(r.title)}</p><ul class="lp-rule__s">${r.stats.map(([n, l]) => `<li><b>${h(n)}</b>${h(l)}</li>`).join('')}</ul></div></div><h3 class="lp-uc__t">${t}</h3><p>${d}</p></article>`).join('')
    + `<article class="lp-uc"><div class="lp-uc__img"><img src="/landing/img/work-rules.webp" alt="" loading="lazy" width="1200" height="900"></div><h3 class="lp-uc__t">You choose what saves</h3><p>Review each new rule, or let them save on their own.</p></article>`;
  const tabs = $$('.lp-chip');
  const show = (t, focus) => {
    tabs.forEach((x) => { const sel = x === t; x.setAttribute('aria-selected', sel); x.tabIndex = sel ? 0 : -1; const p = $('#' + x.getAttribute('aria-controls')); p.hidden = !sel; });
    const p = $('#' + t.getAttribute('aria-controls'));
    $$('.lp-uc', p).forEach((c, i) => c.style.setProperty('--i', i));
    p.classList.remove('is-in'); void p.offsetWidth; if (!REDUCED) p.classList.add('is-in');
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  /* ---------- 11 · footer typewriter: types a line, holds it, takes it back, then the next ---------- */
  const typed = $('[data-type]');
  const LINES = ['Everything in its place.', 'Your brand, on shelves.', 'Start at Warehouse.', 'Make with Sloosh.', 'Teach it back.'];
  if (!REDUCED) onScreen($('[data-foot]'), function go(on) {
    if (!on || go.started) return;
    go.started = true;
    let li = 0, ch = LINES[0].length, dir = -1;
    const step = () => {
      const line = LINES[li];
      ch += dir;
      typed.textContent = line.slice(0, ch);
      let wait = dir > 0 ? 60 : 40;
      if (dir > 0 && ch >= line.length) { dir = -1; wait = 2200; }
      else if (dir < 0 && ch <= 0) { dir = 1; li = (li + 1) % LINES.length; wait = 500; }
      setTimeout(step, wait);
    };
    setTimeout(step, 2200);
  }, { threshold: 0.1 });

  /* ---------- on scroll, once a frame: the stage, the footer, and any reveal the visitor jumped past ---------- */
  const foot = $('[data-foot]'), main = $('#main');
  const reveal = (el, d) => { el.style.setProperty('--d', d); el.classList.add('is-in'); pending.delete(el); };
  const pending = new Set(MOTION ? $$('[data-stagger]') : []);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    if (MOTION) paintStage();
    if (!foot.classList.contains('is-near') && main.getBoundingClientRect().bottom < innerHeight * 2) foot.classList.add('is-near');
    if (pending.size) [...pending].filter((el) => el.getBoundingClientRect().bottom < 0).forEach((el) => reveal(el, 0));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!MOTION) return;
  try { sessionStorage.setItem('lp-intro', '1'); } catch (e) { /* private mode */ }
  // Reveals: each block rises once as it clears the bottom tenth of the screen; blocks arriving together go 100ms apart.
  const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => { reveal(e.target, Math.min(i, 3)); io.unobserve(e.target); }), { rootMargin: '0px 0px -10% 0px' });
  pending.forEach((el) => io.observe(el));
})();
