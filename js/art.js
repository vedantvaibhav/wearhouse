/* Sleeve pictures: a folder's object (js/covers.js) drawn as a mosaic of memory cells in WH.INK (js/data.js).
   Shared by the app (js/app.js) and the landing page (landing/). WH_ART(f) returns an object URL for the SVG; WH_ART.svg(f) the SVG itself (scripts/build-landing.mjs). */
(function () {
  // Airbnb's colours (WH.INK). A full cell is a square, some with a hole punched in them; a cell on the
  // object's edge is an outline; the empty ones are faint dots with a few stray marks among them.
  const ART = {};
  function svgOf(f) {
    const rows = (window.WH_COVERS || {})[f.art || f.id] || [];   // a newer folder can borrow an older folder's picture (f.art)
    const N = rows[0] ? rows[0].length : 44, FOOT = 5, top = N - FOOT - rows.length;   // the last rows stay clear for the caption
    const bg = WH.INK[f.ground], ink = WH.INK[f.ink], faint = f.ground === 'C' ? WH.INK.D : '#fff';
    const sq = {}, ring = {}, hole = [], stray = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      const x = c, y = top + r, k = ch.toUpperCase(), n = (c * 31 + r * 17 + c * r) % 23;
      if (ch === '.') { if (n === 0 && r > 2 && (c * 7 + r * 3) % 4 === 0) stray.push(`M${x + .28} ${y + .28}l.44 .44M${x + .72} ${y + .28}l-.44 .44`); return; }
      if (ch === k) { (sq[k] = sq[k] || []).push(`M${x + .07} ${y + .07}h.86v.86h-.86z`); if (n % 5 < 2) hole.push(`M${x + .5} ${y + .5}h.01`); }
      else (ring[k] = ring[k] || []).push(`M${x + .17} ${y + .17}h.66v.66h-.66z`);
    }));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}"><defs><pattern id="c" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".07" fill="${faint}" opacity=".4"/></pattern></defs>
      <rect width="${N}" height="${N}" fill="${bg}"/><rect width="${N}" height="${N - FOOT}" fill="url(#c)"/>
      <path d="${stray.join('')}" stroke="${ink}" stroke-width=".11" stroke-linecap="round" fill="none" opacity=".8"/>
      ${Object.keys(sq).map((k) => `<path d="${sq[k].join('')}" fill="${WH.INK[k]}"/>`).join('')}
      ${Object.keys(ring).map((k) => `<path d="${ring[k].join('')}" fill="${bg}" stroke="${WH.INK[k]}" stroke-width=".14"/>`).join('')}
      <path d="${hole.join('')}" stroke="${bg}" stroke-width=".3" stroke-linecap="round" fill="none"/></svg>`;
    return svg;
  }
  window.WH_ART = (f) => ART[f.id] || (ART[f.id] = URL.createObjectURL(new Blob([svgOf(f)], { type: 'image/svg+xml' })));
  window.WH_ART.svg = svgOf;
})();
