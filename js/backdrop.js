/* Warehouse · the background of sign-in and set-up.
   A wall of memory cells: one dot per cell over the whole page, with a plus mark every twelfth cell. One
   or two of the folders' objects stand on it, large and quiet, as mosaics drawn from the same grids as
   the sleeves (js/covers.js), in Airbnb's colours (WH.INK; a paler set, WH.INK_DARK, on the dark wall).
   Each step shows different ones: the old ones dissolve, the new ones fill in from the bottom up. An
   object with nothing in it yet is only a darker outline of dots. Dots and cells move away from the
   pointer and settle back.

   The page's block is part of the wall. Its width and height are set here to a whole number of plus
   marks, and the wall is moved so that a plus sits exactly on each of the block's four corners. The
   block's own outline (css/app.css) then runs from plus to plus, through every plus on its way.

   WH_BG.set({ box, frame, width, tall, show, fill, sweep, keep })
     box    selector for what the objects keep clear of. With room beside it, one stands each side; with
            room only above or below, one stands there, smaller; with no room there are only the dots.
     frame  selector for the outlined block inside it (default: the box itself)
     width  the width the block would like, in px; `tall` the least height it would like
     show   which folders' objects to stand (two at most); `fill` how full each is (0 to 1); `sweep`
            fills in a slow wave
     keep   the page has not changed since the last call: do not measure it again
   WH_BG.hide() takes it all away. Colours come from css/linear.css: --wall-dot, --wall-cross, --wall-ghost. */
(function () {
  'use strict';
  const cv = document.getElementById('bg');
  if (!cv || !window.WH_COVERS || !cv.getContext) { window.WH_BG = { set() {}, hide() {} }; return; }
  const ctx = cv.getContext('2d');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // the same picture every time

  // each folder's object, cut down to its own box
  const OBJ = {};
  Object.keys(window.WH_COVERS).forEach((id) => {
    const rows = window.WH_COVERS[id];
    let c0 = 1e9, c1 = -1, r0 = 1e9, r1 = -1;
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') { c0 = Math.min(c0, c); c1 = Math.max(c1, c); r0 = Math.min(r0, r); r1 = Math.max(r1, r); } }));
    const hh = r1 - r0 + 1, cells = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === '.') return;
      // rank: when this cell fills in. Mostly bottom to top, like things being stacked, with some scatter.
      cells.push({ c: c - c0, r: r - r0, k: ch.toUpperCase(), full: ch === ch.toUpperCase(), rank: Math.min(0.999, 0.72 * (1 - (r - r0 + 0.5) / hh) + 0.28 * rnd()), lit: false, at: 0 });
    }));
    OBJ[id] = { id, w: c1 - c0 + 1, h: hh, cells };
  });
  const all = Object.keys(OBJ).map((id) => OBJ[id]);
  const OW = Math.max(...all.map((o) => o.w)), OH = Math.max(...all.map((o) => o.h));   // the largest object, in cells

  const R = 120, PUSH = 26;                                  // how far the pointer reaches, and how far a dot moves
  const PER = 12, ARM = 5;                                   // cells between plus marks; the length of a plus's arm
  // g: the wall's grid. u: an object's cell, the same or half of it, so its cells sit on the wall's dots.
  // ox, oy: where the grid starts, so that a plus lands on the block's top-left corner.
  let W = 0, H = 0, g = 12, u = 12, ox = 0, oy = 0, wide = true, room = 2, box = null, last = null, shown = false, raf = 0, dark = false;
  let pat = null, patKey = '', frameEl = null, col = {}, ink = {}, tPrev = 0;
  let placed = [];                                           // { o, slot, x, y, out }: `out` is when it began to leave
  let px = -999, py = -999, sx = -999, sy = -999, pow = 0, inside = false;
  let pdx = 0, pdy = 0, pf = 0;                              // what push() last worked out
  const mod = (a, n) => ((a % n) + n) % n;

  function theme() {
    dark = document.documentElement.dataset.theme === 'dark';
    const cs = getComputedStyle(document.documentElement), v = (n) => cs.getPropertyValue(n).trim();
    col = { dot: v('--wall-dot'), cross: v('--wall-cross'), ghost: v('--wall-ghost') };
    ink = Object.assign({}, window.WH.INK, dark ? window.WH.INK_DARK : {});
  }

  // The page as it stands: pick the grid, size the block to it, and put the grid's start on its corner.
  function measure() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), o = last || {};
    W = window.innerWidth; H = window.innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const el = o.box ? document.querySelector(o.box) : null;
    frameEl = (o.frame && document.querySelector(o.frame)) || el;
    const snap = !!el && W >= 560, want = o.width || 600;   // a phone keeps the block as wide as it can be
    const across = (G) => Math.max(1, Math.min(Math.round(want / G), Math.floor((W - 32) / G))) * G;
    // the largest grid that still leaves room for an object each side of the block
    wide = false;
    // and, for a block with a set height, one it fills: the block is a whole number of grid squares, so a grid
    // that leaves more than 40px under its last line is passed over for a smaller one that does not
    let spare = Infinity;
    for (let q = 16; q >= 8 && snap; q--) {
      if (!((W - across(q * PER)) / 2 - 40 >= OW * q && H * 0.5 >= OH * q)) continue;
      const left = o.tall ? Math.ceil(o.tall / (q * PER)) * q * PER - o.tall : 0;
      if (left < spare) { spare = left; wide = true; g = u = q; }
      if (left <= 40) break;
    }
    if (!wide) g = W >= 560 ? 12 : 10;
    const G = g * PER;
    if (snap) {
      el.style.width = across(G) + 'px';
      frameEl.style.minHeight = '0px';
      const least = Math.max(frameEl.offsetHeight, o.tall || 0);
      frameEl.style.minHeight = Math.ceil(least / G) * G + 'px';
      frameEl.dataset.grid = ''; frameEl.style.setProperty('--G', G + 'px');   // the outline draws its half of each plus it passes
    } else if (el) { el.style.width = ''; frameEl.style.minHeight = ''; delete frameEl.dataset.grid; }
    const b = el ? el.getBoundingClientRect() : { left: W / 2, right: W / 2, top: H / 2, bottom: H / 2 };
    anchor();
    if (wide) { room = 2; box = { strip: Math.min(b.left, W - b.right) }; }
    else {
      // no room beside the block: one object above it (or below, if there is more room there), or none
      const above = b.top, below = H - b.bottom, gap = Math.max(above, below), fits = (q) => gap >= OH * q + 32 && W >= OW * q + 2 * g;
      u = fits(g) ? g : g / 2; room = fits(u) ? 1 : 0;
      box = { top: above >= below - 1 ? 0 : b.bottom, gap };
    }
    placed.forEach(place);
    const key = [g, dpr, dark, col.dot, col.cross].join();
    if (key !== patKey) { patKey = key; wall(dpr); }
  }
  // the grid starts where the block's corner is; the page can scroll under the wall, so this is its own step
  function anchor() {
    ox = oy = 0;
    if (!frameEl || !frameEl.isConnected || frameEl.dataset.grid == null) return;
    // Where the block lies once it has settled: its box now, less whatever an entrance is still moving
    // it (or something it sits in) by. To the device pixel, so a block centred on a half pixel still meets
    // its marks.
    const r = frameEl.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    let x = r.left, y = r.top;
    for (let e = frameEl; e && e !== document.body; e = e.parentElement) {
      const t = getComputedStyle(e).transform;
      if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); x -= m.m41; y -= m.m42; }
    }
    ox = mod(Math.round(x * dpr) / dpr, g * PER); oy = mod(Math.round(y * dpr) / dpr, g * PER);
  }
  // where an object stands: beside the block, low on the left and higher on the right; or in the gap
  // above or below it. Always on the grid.
  function place(p) {
    const ow = p.o.w * u, oh = p.o.h * u;
    let x, y;
    if (wide) { x = p.slot === 0 ? (box.strip - ow) / 2 : W - box.strip + (box.strip - ow) / 2; y = (p.slot === 0 ? H * 0.6 : H * 0.42) - oh / 2; }
    else { x = (W - ow) / 2; y = box.top + (box.gap - oh) / 2; }
    p.x = ox + Math.round((x - ox) / u) * u; p.y = oy + Math.round((y - oy) / u) * u;
  }

  // what never moves: the wall's dots and its plus marks, as one square that repeats
  function plus(t, x, y) { t.fillRect(x - ARM, y, ARM * 2 + 1, 1); t.fillRect(x, y - ARM, 1, ARM); t.fillRect(x, y + 1, 1, ARM); }
  function wall(dpr) {
    const G = g * PER, t = document.createElement('canvas');
    t.width = t.height = Math.round(G * dpr);
    const c = t.getContext('2d');
    c.scale(dpr, dpr);
    c.fillStyle = col.dot;
    for (let y = g / 2; y < G; y += g) for (let x = g / 2; x < G; x += g) c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
    c.fillStyle = col.cross;
    [0, G].forEach((x) => [0, G].forEach((y) => plus(c, x, y)));   // one plus, a quarter in each corner
    pat = ctx.createPattern(t, 'repeat');
    pat.setTransform(new DOMMatrix().scale(1 / dpr));
  }

  // how far a point is pushed by the pointer: into pdx, pdy and pf (its strength)
  function push(x, y) {
    pdx = pdy = pf = 0;
    if (pow < 0.01) return;
    const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy);
    if (d >= R || d < 0.01) return;
    pf = Math.pow(1 - d / R, 2) * pow; pdx = (dx / d) * pf * PUSH; pdy = (dy / d) * pf * PUSH;
  }

  function draw(now) {
    const G = g * PER;
    ctx.clearRect(0, 0, W, H);
    if (pat) { ctx.save(); ctx.translate(ox, oy); ctx.fillStyle = pat; ctx.fillRect(-ox, -oy, W, H); ctx.restore(); }
    if (pow >= 0.01) {                                       // around the pointer the dots are drawn again, moved away
      const c0 = Math.floor((sx - R - ox) / g), c1 = Math.ceil((sx + R - ox) / g), r0 = Math.floor((sy - R - oy) / g), r1 = Math.ceil((sy + R - oy) / g);
      const x0 = ox + c0 * g, y0 = oy + r0 * g, w = (c1 - c0) * g, h = (r1 - r0) * g;
      ctx.save();
      ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
      ctx.clearRect(x0, y0, w, h);
      ctx.fillStyle = col.cross;
      for (let x = ox + Math.floor((x0 - ox) / G) * G; x <= x0 + w + G; x += G) for (let y = oy + Math.floor((y0 - oy) / G) * G; y <= y0 + h + G; y += G) plus(ctx, x, y);
      ctx.fillStyle = col.dot;
      for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
        const x = ox + c * g + g / 2, y = oy + r * g + g / 2;
        push(x, y);
        const q = 1.4 + pf * 1.6;
        ctx.fillRect(x + pdx - q / 2, y + pdy - q / 2, q, q);
      }
      ctx.restore();
    }
    const quiet = dark ? 0.46 : 0.5;
    let moving = false, left = false;
    for (const p of placed) {
      if (p.out && now - p.out > 560) { left = true; continue; }
      if (p.slot >= room) continue;
      for (const cell of p.o.cells) {
        const bx = p.x + cell.c * u, by = p.y + cell.r * u;
        if (bx < -u || bx > W || by < -u || by > H) continue;
        const a = cell.lit ? Math.max(0, Math.min(1, (now - cell.at) / 300)) : 0;
        if (cell.lit && a < 1) moving = true;
        let gone = 0;
        if (p.out) { gone = Math.max(0, Math.min(1, (now - p.out - cell.rank * 260) / 240)); if (gone < 1) moving = true; }
        if (gone >= 1) continue;
        const stay = Math.pow(1 - gone, 2);                  // leaving eases out rather than fading at one speed
        push(bx + u / 2, by + u / 2);
        const x = bx + pdx, y = by + pdy;
        if (a < 1) {                                         // not full yet: the darker dot it grows from, fading as it does
          const q = Math.max(1.6, u * 0.24);
          ctx.globalAlpha = stay * (1 - a); ctx.fillStyle = col.ghost; ctx.fillRect(x + (u - q) / 2, y + (u - q) / 2, q, q);
          if (a <= 0) continue;
        }
        const e = (1 - Math.pow(1 - a, 3)) * stay, s = (cell.full ? 0.84 : 0.62) * (0.5 + 0.5 * e), o = (u - u * s) / 2;
        ctx.globalAlpha = e * quiet;
        if (cell.full) {
          ctx.fillStyle = ink[cell.k]; ctx.fillRect(x + o, y + o, u * s, u * s);
          if (!dark && cell.k === 'W') { ctx.globalAlpha = e; ctx.strokeStyle = 'rgb(0 0 0 / .14)'; ctx.lineWidth = 1; ctx.strokeRect(x + o + 0.5, y + o + 0.5, u * s - 1, u * s - 1); }
        } else { ctx.strokeStyle = ink[cell.k]; ctx.lineWidth = Math.max(1, u * 0.12); ctx.strokeRect(x + o, y + o, u * s, u * s); }
      }
    }
    ctx.globalAlpha = 1;
    if (left) placed = placed.filter((p) => { const done = p.out && now - p.out > 560; if (done) p.o.cells.forEach((cell) => { cell.lit = false; }); return !done; });
    return moving;
  }

  function tick(now) {
    raf = 0;
    if (!shown) return;
    if (REDUCED.matches) { pow = 0; draw(1e12); return; }
    // the pointer's effect follows it a little late and fades when it leaves, at the same pace on any screen
    const want = inside ? 1 : 0, dt = tPrev ? Math.min(3, (now - tPrev) / 16.67) : 1;
    tPrev = now;
    if (pow < 0.01 && inside) { sx = px; sy = py; }
    const kf = 1 - Math.pow(0.78, dt), kp = 1 - Math.pow(0.86, dt);
    sx += (px - sx) * kf; sy += (py - sy) * kf; pow += (want - pow) * kp;
    const settling = Math.abs(px - sx) > 0.4 || Math.abs(py - sy) > 0.4 || Math.abs(want - pow) > 0.01;
    const moving = draw(now);
    if ((moving || settling) && !document.hidden) raf = requestAnimationFrame(tick); else tPrev = 0;
  }
  const run = () => { if (shown && !raf) raf = requestAnimationFrame(tick); };

  window.WH_BG = {
    set(o) {
      last = o;
      const fresh = !shown;
      if (fresh) { shown = true; cv.hidden = false; theme(); }
      const now = performance.now(), want = (o.show || []).filter((id) => OBJ[id]).slice(0, 2);
      // objects no longer wanted start to leave; one asked for again while leaving stays
      placed.forEach((p) => { const keep = want.includes(p.o.id); if (!keep && !p.out) p.out = now; else if (keep && p.out) p.out = 0; });
      const added = [];
      want.forEach((id) => {
        if (placed.some((p) => p.o.id === id)) return;
        const used = placed.filter((p) => !p.out).map((p) => p.slot), p = { o: OBJ[id], slot: used.includes(0) ? 1 : 0, x: 0, y: 0, out: 0 };
        placed.push(p); added.push(p);
        OBJ[id].cells.forEach((cell) => { cell.lit = false; });
      });
      if (o.keep && !fresh && box) added.forEach(place); else measure();
      placed.forEach((p, pi) => {
        if (p.out) return;
        const f = (o.fill || {})[p.o.id] || 0;
        p.o.cells.forEach((cell) => {
          const on = cell.rank < f;
          if (on && !cell.lit) { cell.lit = true; cell.at = REDUCED.matches ? 0 : now + (o.sweep ? 200 + cell.rank * 1200 + pi * 120 : Math.random() * 200); }
          else if (!on && cell.lit) cell.lit = false;
        });
      });
      run();
    },
    hide() {
      if (!shown) return;
      shown = false; cv.hidden = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0; tPrev = 0;
      placed = []; last = null; frameEl = null; box = null;
      pat = null; patKey = ''; cv.width = cv.height = 0;      // the drawing is let go while no page shows it
      all.forEach((o) => o.cells.forEach((cell) => { cell.lit = false; }));
    },
  };
  window.addEventListener('resize', () => { if (shown) { measure(); run(); } });
  window.addEventListener('scroll', () => { if (shown && frameEl) { anchor(); placed.forEach(place); run(); } }, { passive: true });
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || REDUCED.matches || !shown) return; px = e.clientX; py = e.clientY; inside = true; run(); });
  document.documentElement.addEventListener('pointerleave', () => { if (inside) { inside = false; run(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  new MutationObserver(() => { if (shown) { theme(); measure(); run(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
