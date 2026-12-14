/* Warehouse · app (the simple one).
   Sign in → four steps of set-up (brand, read, import, connect) → a wall of eleven folders (seven of the brand's
   own, four ShopOS set up), the next step and a brief box → a folder → a file,
   and what you can do with it (download, copy its link, rename, move, delete).
   Plain JS: hash routes, string templates, one delegated listener per event type.
   Each layer (#app, #panel, #modal, #jumper) is repainted only when its HTML changes, so a menu
   opening never restarts an animation somewhere else. Entrances play once: see `anim`. */
(function () {
  'use strict';

  /* ================= helpers ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // The logos of the services Warehouse reads from or connects to, in their own colours. Keys start
  // with `m-` and work anywhere an icon does. Meta's and OpenAI's shapes are from Simple Icons 16.40.0
  // (CC0, simpleicons.org); the others are drawn to the brands' published marks.
  const MARK = {
    'm-google': '<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>',
    'm-instagram': '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="wh-ig" cx="28%" cy="108%" r="140%"><stop offset="0" stop-color="#fdf497"/><stop offset=".08" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".62" stop-color="#d6249f"/><stop offset=".92" stop-color="#285aeb"/></radialGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#wh-ig)"/><rect x="5.6" y="5.6" width="12.8" height="12.8" rx="3.9" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.05" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.15" cy="7.85" r="1" fill="#fff"/></svg>',
    'm-youtube': '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8z"/><path fill="#fff" d="M9.6 15.6 15.8 12 9.6 8.4z"/></svg>',
    'm-meta': '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0866FF" d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z"/></svg>',
    'm-claude': `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#D97757" stroke-width="2.3" stroke-linecap="round">${[10.4, 7.6, 9.4, 8, 10.8, 7.2, 9.8, 8.4, 10.2, 7.4, 9, 8.2].map((r, k) => { const a = (k * 30 - 90) * Math.PI / 180; return `<path d="M12 12L${(12 + Math.cos(a) * r).toFixed(2)} ${(12 + Math.sin(a) * r).toFixed(2)}"/>`; }).join('')}</g></svg>`,
    'm-chatgpt': '<svg class="mark mark--ink" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>',
    'm-figma': '<svg class="mark" viewBox="0 0 38 57" aria-hidden="true"><path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>',
    'm-notion': '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="2.5" width="18" height="19" rx="3.2" fill="#fff" stroke="#111" stroke-width="1.7"/><path d="M8.6 16.6V7.6l6.8 8.9V7.4" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  // icons this app needs that the icon set does not have, built the same way (so they animate the same way)
  const MORE = {
    folder: '<svg class="ds-icon" data-icon="folder" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="ds-icon__a"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" pathLength="1"/></g></svg>',
    slash: '<svg class="ds-icon" data-icon="slash-square" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m14.5 7.5-5 9"/></svg>',
    md: '<svg class="ds-icon" data-icon="markdown" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M6 15V9l2.5 3L11 9v6"/><path d="M17 9v6"/><path d="m14.5 12.5 2.5 2.5 2.5-2.5"/></svg>',
    filter: '<svg class="ds-icon" data-icon="list-filter" data-motion="draw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="ds-icon__a"><path d="M3 6h18" pathLength="1" style="--i:0"/><path d="M7 12h10" pathLength="1" style="--i:1"/><path d="M10 18h4" pathLength="1" style="--i:2"/></g></svg>',
    // the four folders ShopOS sets up, a link that leaves the Warehouse, and an attachment (Lucide shapes)
    spark: '<svg class="ds-icon" data-icon="sparkles" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/></svg>',
    cal: '<svg class="ds-icon" data-icon="calendar-clock" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/></svg>',
    chart: '<svg class="ds-icon" data-icon="chart-column" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
    flow: '<svg class="ds-icon" data-icon="workflow" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/></svg>',
    out: '<svg class="ds-icon" data-icon="external-link" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    clip: '<svg class="ds-icon" data-icon="paperclip" data-motion="pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 6-8.41 8.59a2 2 0 0 0 2.83 2.83l8.41-8.59a4 4 0 1 0-5.66-5.66l-8.38 8.55a6 6 0 1 0 8.49 8.49l8.38-8.55"/></svg>',
  };
  // The sleeves of the four folders ShopOS sets up: their objects drawn as cells here (the other folders' grids
  // come from photos, in js/covers.js), in white and grey only, like the ShopOS logo. Same 44 by 29 cells.
  (function madeArt() {
    const W = 44, H = 29;
    const grid = () => Array.from({ length: H }, () => Array(W).fill('.'));
    const box = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
    const ring = (g, x0, y0, x1, y1, ch) => { for (let x = x0; x <= x1; x++) { g[y0][x] = ch; g[y1][x] = ch; } for (let y = y0; y <= y1; y++) { g[y][x0] = ch; g[y][x1] = ch; } };
    const art = {};
    let g = grid();                                    // Skills: a page of instructions with a spark beside it
    box(g, 11, 2, 28, 27, 'W'); box(g, 25, 2, 28, 5, '.'); box(g, 25, 2, 25, 5, 'g'); box(g, 25, 5, 28, 5, 'g');
    [7, 10, 13, 16, 19, 22].forEach((y, i) => box(g, 14, y, 14 + [10, 8, 11, 6, 9, 7][i], y, 'G'));
    box(g, 35, 7, 35, 15, 'W'); box(g, 31, 11, 39, 11, 'W'); box(g, 34, 10, 36, 12, 'W');
    box(g, 33, 20, 33, 24, 'w'); box(g, 31, 22, 35, 22, 'w');
    art.skills = g;
    g = grid();                                        // Routines: a calendar with the days that run filled in
    box(g, 6, 4, 37, 8, 'W'); box(g, 12, 2, 13, 5, 'G'); box(g, 30, 2, 31, 5, 'G'); ring(g, 6, 4, 37, 27, 'W');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 8 + c * 5, y = 10 + r * 4; box(g, x, y, x + 3, y + 2, (c === 0 || c === 4) ? 'W' : (r * 6 + c) % 5 === 2 ? 'G' : 'g'); }
    art.routines = g;
    g = grid();                                        // Dashboards: a bar chart on its axes
    box(g, 5, 3, 5, 26, 'G'); box(g, 5, 26, 39, 26, 'G');
    [[8, 18], [14, 12], [20, 15], [26, 7], [32, 3]].forEach(([x, top], i) => box(g, x, top, x + 4, 24, i === 4 ? 'W' : i % 2 ? 'W' : 'w'));
    art.dashboards = g;
    g = grid();                                        // Workflows: three steps joined by lines
    box(g, 4, 3, 13, 9, 'W'); box(g, 17, 11, 26, 17, 'W'); box(g, 30, 19, 39, 25, 'W');
    box(g, 14, 6, 21, 6, 'G'); box(g, 21, 6, 21, 10, 'G'); box(g, 27, 14, 34, 14, 'G'); box(g, 34, 14, 34, 18, 'G');
    box(g, 7, 5, 10, 7, 'g'); box(g, 20, 13, 23, 15, 'g'); box(g, 33, 21, 36, 23, 'g');
    art.workflows = g;
    window.WH_COVERS = window.WH_COVERS || {};
    Object.keys(art).forEach((id) => { window.WH_COVERS[id] = art[id].map((row) => row.join('')); });
  })();
  const ic = (k) => MARK[k] || MORE[k] || I[k] || '';
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  function ago(d) {
    const m = Math.round((Date.now() - d) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    const hh = Math.round(m / 60);
    if (hh < 24) return `${hh} hour${hh > 1 ? 's' : ''} ago`;
    const dd = Math.round(hh / 24);
    return dd < 2 ? 'yesterday' : `${dd} days ago`;
  }
  function btn(label, o = {}) {
    const cls = ['ds-btn', `ds-btn--${o.kind || 'secondary'}`, o.size ? `ds-btn--${o.size}` : '', o.block ? 'ds-btn--block' : '', o.loading ? 'is-busy' : '', o.cls || ''].join(' ');
    return `<button type="button" class="${cls}" ${o.act ? `data-act="${o.act}"` : ''} ${o.id != null ? `data-id="${h(o.id)}"` : ''} ${o.attrs || ''} ${o.disabled ? 'disabled' : ''} ${o.loading ? 'aria-busy="true"' : ''}>${o.loading ? cells() : o.icon ? ic(o.icon) : ''}${label ? `<span>${label}</span>` : ''}${o.after ? ic(o.after) : ''}</button>`;
  }
  const iconbtn = (icon, label, act, extra = '') => `<button type="button" class="iconbtn" aria-label="${h(label)}" title="${h(label)}" data-act="${act}" ${extra}>${ic(icon)}</button>`;
  // One field. Stacked by default (label, control, error). `row` puts the label and what the field is for
  // on the left and the control on the right, for a list of fields that belong together.
  function field(label, key, o = {}) {
    const err = S.ui.errs[key];
    const note = err ? `<p class="ds-hint fld__err${A('err')}" id="note-${key}" role="alert">${h(err)}</p>` : '';
    return `<div class="ds-field fld ${o.row ? 'fld--row' : ''} ${err ? 'is-error' : ''}">
      <div class="fld__head"><label class="ds-label" for="in-${key}">${o.row && o.icon ? `<span class="fld__ic">${ic(o.icon)}</span>` : ''}${label}${o.optional ? '<span class="fld__opt">Optional</span>' : ''}</label></div>
      <div class="fld__ctl"><div class="ds-input ds-input--lg">${o.addon ? `<span class="ds-input__addon">${h(o.addon)}</span>` : !o.row && o.icon ? ic(o.icon) : ''}<input id="in-${key}" type="${o.type || 'text'}" ${o.mode ? `inputmode="${o.mode}"` : ''} value="${h(o.value)}" placeholder="${h(o.ph || '')}" data-bind="${o.bind}" data-err="${key}" ${o.enter ? `data-enter="${o.enter}"` : ''} ${o.focus ? 'data-autofocus' : ''} ${err ? 'aria-invalid="true"' : ''} ${note ? `aria-describedby="note-${key}"` : ''} autocomplete="${o.auto || 'off'}" autocapitalize="off" spellcheck="false"></div>${note}</div></div>`;
  }
  // The loader: a small square grid whose cells come and go at random (the wall's cells, not a spinner).
  const cells = (n = 9, cls = '') => `<span class="cells ${cls}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="animation-delay:-${((i * 37 + 11) % 100) * 14}ms"></i>`).join('')}</span>`;
  const logo = () => '<img class="logo light-only" src="assets/brand/logo-ink.svg?v=bw" alt="ShopOS"><img class="logo dark-only" src="assets/brand/logo-white.svg?v=bw" alt="ShopOS">';

  /* ================= state ================= */
  const Q = new URLSearchParams(location.search);
  const mq = matchMedia('(prefers-color-scheme: dark)');
  // Everything a person can change. A flow step starts again from this.
  const seed = () => ({
    files: WH.FILES.map((f) => ({ ...f })),
    team: WH.TEAM.map((p) => ({ ...p })),
    trash: WH.TRASH.map((t) => ({ ...t })),
    use: Object.fromEntries(WH.FOLDERS.filter((f) => f.use).map((f) => [f.id, f.use])),   // a folder the AI does not load
    proc: { on: true, text: 'Read each review. Tag how the customer feels, the main problem if there is one, and whether someone should reply. Skip reviews with no text.' },
    procLog: [['v4', 'Aisha Rao changed the instructions', 'Dec 11'], ['v3', 'Vedant added the reply tag', 'Dec 4'], ['v2', 'Vedant set the report for 18:00', 'Nov 28'], ['v1', 'Vedant turned processing on', 'Nov 20']],
    limit: 500,
    tickets: WH.TICKETS.map((t) => ({ ...t, at: Date.now() - t.days * 864e5 })),   // briefs already sent to a studio
  });
  const newBrief = () => ({ text: '', more: '', studio: '', files: [], state: 'idle' });   // the studio brief, empty
  const S = {
    user: store.get('wh-user') === '1',
    ready: store.get('wh-ready') === '1',        // set-up finished
    apps: (store.get('wh-conn') || '').split(',').filter(Boolean),   // which of 'claude', 'chatgpt' are connected
    theme: Q.get('theme') || localStorage.getItem('wh-theme') || 'light',   // light for anyone the link is shared with; their own toggle is remembered
    brand: { ...WH.BRAND },
    ...seed(),
    seen: new Set(),                              // folders already opened this session (they load once)
    read: null,                                   // the live read during set-up
    imp: {},                                      // what was imported, by source: 'run' or 'done'
    next: localStorage.getItem('wh-next') === 'seen' ? 'seen' : 'new',   // whether the ShopOS panel's Set up tab has been seen since set-up
    flow: null,
    ui: { key: null, menu: null, tr: 'all', scope: 'all', procText: '', grpNext: null, modal: null, fileId: null, rename: '', sort: 'new', kit: 'files', grp: 'all', search: '', sel: 0, kind: 'all', email: '', code: '', resent: false, inv: '', invRole: 'editor', wname: '', uname: '', sign: null, magic: false, errs: {}, boot: null, booted: false, loading: null, drag: false, copied: '', link: '', bname: '', bitems: [], btab: 'upload', blink: '', morph: null, vt: false, hold: false, keep: false, failAt: null, conn: { tab: 'claude', state: 'idle' }, impApp: 'chatgpt', impText: '', impFiles: 0, rdm: 'all', rdmOpen: null, brief: newBrief(), hub: null, sent: null, attq: '', se: null },
  };
  if (S.apps.length) S.ui.conn = { tab: S.apps[0], state: 'ok' };
  const T = {};
  const studioName = (id) => (WH.STUDIOS.find((x) => x.id === id) || {}).name || '';
  // the add and edit dialog's fields, from an item (or a blank one in a folder)
  const seFrom = (x) => ({ id: x.id || null, was: x.name || '', folder: x.folder, name: x.name || '', desc: x.desc || '', url: x.url || '', tool: x.tool || '', steps: (x.steps || []).join('\n'), day: x.sched ? (x.sched.days.length === 7 ? 'all' : String(x.sched.days[0])) : '1', h: x.sched ? String(x.sched.h) : '9' });                                   // timers
  const anim = new Set();                         // entrances to play on the next paint, then forgotten
  const A = (k, cls = 'is-in') => (anim.has(k) ? ' ' + cls : '');
  const save = () => { store.set('wh-user', S.user ? '1' : '0'); store.set('wh-ready', S.ready ? '1' : '0'); store.set('wh-conn', S.apps.join(',')); };

  const folder = (id) => WH.FOLDERS.find((f) => f.id === id);
  const filesIn = (id) => S.files.filter((f) => f.folder === id && f.kind !== 'readme');   // a folder's README sits above its files, not among them
  const readmeOf = (id) => S.files.find((f) => f.folder === id && f.kind === 'readme');
  const fileById = (id) => S.files.find((f) => f.id === id);
  const SET = [['people', 'People'], ['warehouse', 'Warehouse'], ['apps', 'Apps'], ['account', 'Account']];   // the tabs of Settings
  const KIND = { image: 'Image', video: 'Video', logo: 'Logo', palette: 'Colours', doc: 'Document', pdf: 'PDF', link: 'Link', board: 'Moodboard', audio: 'Voice-over', readme: 'README', review: 'Review', report: 'Report', skill: 'Skill', routine: 'Routine', dashboard: 'Dashboard', workflow: 'Workflow' };
  // The folders ShopOS sets up (Skills, Routines, Dashboards, Workflows): one kind of item each, added and edited one at a time
  const shopOf = (id) => { const f = folder(id); return f && f.by === 'shopos' ? f : null; };
  const BRAND_FOLDERS = WH.FOLDERS.filter((f) => !f.by), SHOP_FOLDERS = WH.FOLDERS.filter((f) => f.by);
  // Stacks: folders that share one sleeve on the wall and one page, with a tab for each
  const STACKS = [
    { id: 'outside', of: ['reviews', 'competitors'], ground: 'T', ink: 'W', art: 'voice', name: 'Reviews and competitors', inside: 'What people say and post' },
    { id: 'toolkit', of: SHOP_FOLDERS.map((x) => x.id), dark: true, ground: 'D', ink: 'W', art: 'skills', name: 'Toolkit', inside: 'Skills, routines and more' },
  ];
  const stackOf = (id) => STACKS.find((st) => st.of.includes(id));
  const filesOf = (f) => (f.of ? f.of.flatMap((id) => filesIn(id)) : filesIn(f.id));
  // The wall: the brand's folders in order, a stack where its first folder was, Toolkit last
  const WALL = [...BRAND_FOLDERS.map((f) => (stackOf(f.id) ? (stackOf(f.id).of[0] === f.id ? stackOf(f.id) : null) : f)).filter(Boolean), STACKS[1]];
  const count = (f, n) => (f.one ? plural(n, f.one) : plural(n, 'file'));
  // When a routine runs: its days (0 is Sunday) and hour. Last and next are worked out from now.
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hh = (n) => `${String(n).padStart(2, '0')}:00`;
  const schedText = (s) => (s.days.length === 7 ? `Every day at ${hh(s.h)}` : `Every ${s.days.map((d) => DAYS[d]).join(' and ')} at ${hh(s.h)}`);
  function runAt(s, dir) {
    const d = new Date(); d.setMinutes(0, 0, 0);
    for (let i = 0; i < 24 * 8; i++) {
      if (s.days.includes(d.getDay()) && d.getHours() === s.h && (dir > 0 ? d > Date.now() : d <= Date.now())) return d;
      d.setHours(d.getHours() + dir);
    }
    return null;
  }
  function when(d) {
    if (!d) return 'Not yet';
    const day = new Date(d); day.setHours(0, 0, 0, 0);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = Math.round((day - today) / 86400000);
    const name = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${d.toLocaleString('en', { month: 'short' })}`;
    return `${name}, ${hh(d.getHours())}`;
  }
  // The brand's main dashboard: the one the next step and "Check your dashboard" open
  const mainDash = () => S.files.find((x) => x.kind === 'dashboard' && x.main) || S.files.find((x) => x.kind === 'dashboard');

  function applyTheme() {
    const root = document.documentElement;
    root.classList.add('no-anim');               // a theme switch should not fire every colour transition
    root.dataset.theme = S.theme === 'system' ? (mq.matches ? 'dark' : 'light') : S.theme;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-anim')));
  }
  mq.addEventListener('change', () => { applyTheme(); render(); });

  /* ================= routes ================= */
  function route() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: p[0] || 'home', a: p[1] || '', b: p[2] || '' };
  }
  function guard(r) {
    if (!S.user) return r.name === 'signin' ? null : '/signin';
    if (!S.ready) return r.name === 'setup' && ['brand', 'read', 'import', 'connect'].includes(r.a) ? null : '/setup/brand';
    if (r.name === 'home') return null;
    if (r.name === 'settings') return SET.some(([id]) => id === r.a) ? null : '/settings/people';
    // LATER (2026-12-13): What the AI sees and Trash are switched off until the folders are signed off.
    // Needs attention is gone for good (2026-12-14): what needs a decision lives in the brand's own dashboard.
    // if (r.name === 'ai') return ['now', 'history'].includes(r.a) && (!r.b || (r.a === 'history' && WH.RUNS.some((x) => x.id === r.b))) ? null : '/ai/now';
    // if (r.name === 'trash') return null;
    if (r.name !== 'f' || !folder(r.a)) return '/';
    if (r.b && !(fileById(r.b) && fileById(r.b).folder === r.a)) return `/f/${r.a}`;
    return null;
  }
  function go(path, o = {}) {
    S.ui.vt = !!o.morph;
    if (location.hash === '#' + path) render(); else location.hash = path;
  }

  /* ================= paint ================= */
  const last = {};
  // What has focus, as a selector that finds the same control after a repaint: its id, or its action and item.
  const focusSel = (a) => !a || a === document.body || /^menuitem/.test(a.getAttribute('role') || '') ? null : /^H[12]$/.test(a.tagName) && a.tabIndex === -1 ? a.tagName.toLowerCase() : a.id ? '#' + CSS.escape(a.id) : a.dataset && a.dataset.act ? `[data-act="${CSS.escape(a.dataset.act)}"]${a.dataset.id != null ? `[data-id="${CSS.escape(a.dataset.id)}"]` : ':not([data-id])'}` : null;
  const lost = () => !document.activeElement || document.activeElement === document.body;
  const focusOn = (q) => { const n = q && $(q); if (n) n.focus({ preventScroll: !n.closest('#modal') && n.getBoundingClientRect().top > 0 && n.getBoundingClientRect().bottom < innerHeight }); return !!n; };
  const focusHead = (q) => { const n = $(q); if (!n) return false; n.tabIndex = -1; n.focus(); return true; };   // a page's or a panel's heading, so the next Tab starts there
  let back = null, backM = null;   // the last control focused outside dialogs and the panel (focus goes back to it when they close), and outside dialogs only
  document.addEventListener('focusin', (e) => { if (e.target.closest('#modal')) return; const q = focusSel(e.target); backM = q || backM; if (!e.target.closest('#panel')) back = q || back; });
  // One polite live region for counts that change as you type or tick (the search, the attach dialog).
  const live = document.createElement('div');
  live.className = 'ds-sr-only'; live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  const say = (t) => { clearTimeout(T.say); T.say = setTimeout(() => { if (live.textContent !== t) live.textContent = t; }, 450); };
  function paint(id, html) {
    if (last[id] === html) return;
    last[id] = html;
    const el = document.getElementById(id);
    const a = document.activeElement;
    const keep = a && el.contains(a) && focusSel(a) ? { q: focusSel(a), s: a.selectionStart, e: a.selectionEnd } : null;
    const sc = $('[data-scroll]', el); const top = sc ? sc.scrollTop : 0;
    el.innerHTML = html;
    if (html.includes('class="pix"')) pixStart();
    if (sc) { const n = $('[data-scroll]', el); if (n) n.scrollTop = top; }
    if (keep) { const n = $(keep.q, el); if (n) { if (/^h[12]$/.test(keep.q)) n.tabIndex = -1; n.focus(); try { n.setSelectionRange(keep.s, keep.e); } catch (e) { /* not a text field */ } } }
  }
  function render() {
    const r = route();
    const to = guard(r);
    if (to) { location.replace('#' + to); return; }
    const key = `${r.name}/${r.name === 'home' || r.name === 'settings' || r.name === 'ai' ? '' : stackOf(r.a) ? stackOf(r.a).id : r.a}`;   // a stack's tabs are one page too   // Settings is one place: its tabs do not re-enter it
    const fresh = key !== S.ui.key;
    if (fresh) { S.ui.key = key; enter(r); }
    const stage = r.name === 'signin' || r.name === 'setup' ? r.name : '';
    if (stage && stage !== S.ui.stage) anim.add('block');   // sign-in or set-up just opened: its block is drawn first, then what is in it
    S.ui.stage = stage;
    const f = r.name === 'f' ? folder(r.a) : null;
    const open = !!(f && r.b) || (r.name === 'home' && !!S.ui.hub);   // a file, or the ShopOS panel on the overview
    const errs = Object.keys(S.ui.errs);
    if (errs.some((k) => !(S.ui.errWas || []).includes(k))) { anim.add('err'); S.ui.focus = S.ui.focus || '#in-' + errs[0]; }   // likewise an error, when it first shows; its field takes focus
    S.ui.errWas = errs;
    const run = () => {
      const moving = open !== document.body.classList.contains('panel-open');
      const before = moving ? tileRects() : null;
      document.title = f ? `${f.name} · Warehouse` : (({ settings: 'Settings', ai: 'What the AI sees', trash: 'Trash' })[r.name] || '').replace(/.+/, '$& · ') + 'Warehouse';
      paint('app', view(r));
      paint('panel', panel(r));
      paint('modal', modal());
      if (S.ui.modal === 'search') {
        if (S.ui.wasModal !== 'search') delete last['pal-body'];
        const box = $('#pal-in'); if (box && box.value !== S.ui.search) box.value = S.ui.search;   // typing sets S.ui.search first, so this only fills in a search set from elsewhere
        paint('pal-body', palBody());
        const cnt = $('#pal-count'); if (cnt) say(cnt.textContent);
        const on = $('.pal__row.is-on'), inp = $('#pal-in');
        if (inp) { if (on) inp.setAttribute('aria-activedescendant', on.id); else inp.removeAttribute('aria-activedescendant'); inp.setAttribute('aria-expanded', String(!!$('#pal-list'))); }   // no list when nothing matches
        if (S.ui.palKey) { const ls = $('.pal__list'); if (ls && S.ui.sel === 0) ls.scrollTop = 0; else if (on) on.scrollIntoView({ block: 'nearest' }); }
        S.ui.palKey = false;
      }
      paint('jumper', jumper());
      if (moving && fresh && !open) document.body.classList.remove('panel-open');   // the panel left with its page: the new page is born full width
      else if (moving) {
        // The shell and the panel may have just been painted afresh; read their layout once so that the
        // panel sliding in and the page making room are changes they ease into, not states they are born with.
        void document.body.offsetWidth;
        document.body.classList.toggle('panel-open', open);
        glide(before, open);
      } else holdCols();
      backdrop(r);
      if (r.name === 'setup' && r.a === 'read') paintRead(true);
      const touch = matchMedia('(pointer: coarse)').matches;
      if (fresh && !touch) { const af = $('[data-autofocus]'); if (af) af.focus(); }
      // a menu that opens takes focus on its first item; one that closes gives it back to its button
      if (S.ui.menu !== S.ui.wasMenu) {
        const was = S.ui.wasMenu; S.ui.wasMenu = S.ui.menu;
        if (S.ui.menu) { const m = $('.has-pop [role="menu"] [role^="menuitem"]'); if (m) m.focus(); }
        else if (was && lost()) focusOn(`[data-act="menu"][data-id="${CSS.escape(was)}"]`);
      }
      // a file that opens in the panel: focus its name; the panel closing: back to what opened it; a new page: its heading
      const fileNow = open ? r.b : null;
      if (fileNow !== S.ui.wasFile) {
        const had = S.ui.wasFile; S.ui.wasFile = fileNow;
        if (fileNow && !S.ui.modal) focusHead('#panel .drawer h2');
        else if (had && !fileNow && lost()) focusOn(back);
      }
      const hubNow = r.name === 'home' && !!S.ui.hub;   // the ShopOS panel: focus its name; closing it: back to its button
      if (hubNow !== !!S.ui.wasHub) {
        const had = S.ui.wasHub; S.ui.wasHub = hubNow;
        if (hubNow && !S.ui.modal && !S.ui.focus) focusHead('#hub-h');
        else if (had && !hubNow && lost()) focusOn('[data-act="hub-open"]');
      }
      if (fresh && lost() && !S.ui.modal) focusHead('#app h1');
      if (S.ui.modal !== S.ui.wasModal) {
        if (!S.ui.modal && S.ui.wasModal && lost() && !focusOn(backM) && !focusOn(back)) focusHead('#app h1');   // a dialog closed: back to what opened it
        S.ui.wasModal = S.ui.modal;
        const ov = $('#modal > .ds-overlay');
        if (ov) ov.classList.add('is-in');     // a dialog eases in when it opens, not each time its contents change
        const af = $('#modal [data-autofocus]');
        if (af && (!touch || S.ui.modal === 'search')) { af.focus(); const dot = af.value.lastIndexOf('.'); try { af.setSelectionRange(0, S.ui.modal === 'rename' && dot > 0 ? dot : af.value.length); } catch (e) { /* not a text field */ } }
      }
      if (S.ui.focus) { focusOn(S.ui.focus); S.ui.focus = null; }   // where an action asked focus to go next
      anim.clear();
    };
    const morph = fresh && S.ui.vt && document.startViewTransition && !REDUCED.matches;
    S.ui.vt = false;
    if (morph) document.startViewTransition(run); else run();
  }
  // The background of sign-in and set-up (js/backdrop.js): a wall of dots with one or two of the folders'
  // objects on it as large, quiet mosaics. Each step shows different ones; in the read they fill in as
  // their folders do.
  // The wall's objects come from all eight grids in js/covers.js; two of them stand for folders that were merged.
  const OBJ_OF = { voice: 'playbook', videos: 'images' };
  const OBJS = Object.keys(window.WH_COVERS || {});

  /* The big loader: a folder's picture building itself cell by cell from the lower left, the way the wall's
     pictures arrive. It holds, fades, and the next folder's picture builds. Drawn while it is on the page. */
  const PIX = {}, PU = 6;                                   // a cell is 6px
  function pixOf(id) {
    if (PIX[id]) return PIX[id];
    const rows = WH_COVERS[id] || [], list = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === '.') return;
      list.push({ x, y, k: ch.toUpperCase(), full: ch !== ch.toLowerCase() });
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }));
    const w = x1 - x0 + 1, hh = y1 - y0 + 1;
    list.forEach((c, i) => { c.x -= x0; c.y -= y0; c.t = ((c.x / w + (hh - 1 - c.y) / hh) / 2) * 0.8 + (((i * 7919) % 97) / 97) * 0.2; });
    return (PIX[id] = { w, h: hh, list });
  }
  const pixel = (ids) => `<canvas class="pix" data-pix="${ids.filter((id) => WH_COVERS[id]).join(' ')}" aria-hidden="true"></canvas>`;
  const PT = { build: 1800, grow: 360, hold: 700, out: 420 };
  let pixOn = false;
  function pixStart() { if (!pixOn) { pixOn = true; requestAnimationFrame(pixTick); } }
  function pixTick(now) {
    const list = [...document.querySelectorAll('canvas.pix')];
    if (!list.length) { pixOn = false; return; }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, dark = document.documentElement.dataset.theme === 'dark';
    const ink = Object.assign({}, WH.INK, dark ? WH.INK_DARK : {});
    const ghost = getComputedStyle(document.documentElement).getPropertyValue('--wall-ghost').trim() || 'rgb(0 0 0 / .12)';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    list.forEach((cv) => {
      const ids = cv.dataset.pix.split(' ').filter(Boolean);
      if (!ids.length) return;
      const st = cv._p || (cv._p = { i: 0, t0: now });
      if (!still && now - st.t0 > PT.build + PT.grow + PT.hold + PT.out) { st.i = (st.i + 1) % ids.length; st.t0 = now; }
      const p = pixOf(ids[st.i]), t = still ? PT.build + PT.grow : now - st.t0;
      const Wd = p.w * PU, Ht = p.h * PU;
      if (cv.width !== Wd * dpr || cv.height !== Ht * dpr) { cv.width = Wd * dpr; cv.height = Ht * dpr; cv.style.width = Wd + 'px'; cv.style.height = Ht + 'px'; }
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, Wd, Ht);
      const out = Math.max(0, Math.min(1, (t - PT.build - PT.grow - PT.hold) / PT.out)), stay = 1 - out * out;
      p.list.forEach((cell) => {
        const a = Math.max(0, Math.min(1, (t - cell.t * PT.build) / PT.grow)), x = cell.x * PU, y = cell.y * PU;
        if (a < 1) {                                        // not there yet: the faint dot it grows from
          c.globalAlpha = (1 - a) * stay; c.fillStyle = ghost; c.fillRect(x + PU / 2 - 1, y + PU / 2 - 1, 2, 2);
          if (a <= 0) return;
        }
        const e = (1 - Math.pow(1 - a, 3)) * stay, s = (cell.full ? 0.84 : 0.62) * (0.5 + 0.5 * e), o = (PU - PU * s) / 2;
        c.globalAlpha = e;
        if (cell.full) {
          c.fillStyle = ink[cell.k]; c.fillRect(x + o, y + o, PU * s, PU * s);
          if (!dark && cell.k === 'W') { c.strokeStyle = 'rgb(0 0 0 / .14)'; c.lineWidth = 1; c.strokeRect(x + o + 0.5, y + o + 0.5, PU * s - 1, PU * s - 1); }
        } else { c.strokeStyle = ink[cell.k]; c.lineWidth = 1; c.strokeRect(x + o + 0.5, y + o + 0.5, PU * s - 1, PU * s - 1); }
      });
      c.globalAlpha = 1;
    });
    requestAnimationFrame(pixTick);
  }
  const FULL = Object.fromEntries(OBJS.map((id) => [id, 1]));
  function readFill() {
    if (!S.read) return {};
    const c = readCounts(), out = {};
    OBJS.forEach((id) => { const fid = OBJ_OF[id] || id; const max = WH.SOURCES.reduce((a, x) => a + (x.fills[fid] || 0), 0); out[id] = max ? Math.min(1, c[fid] / max) : 0; });
    return out;
  }
  const SRC_SHOW = { website: ['brand-kit', 'voice'], instagram: ['images', 'videos'], youtube: ['videos', 'images'], ads: ['ads', 'competitors'], playbook: ['playbook', 'brand-kit'] };
  // `keep`: the page was not painted again since the last call, so the wall need not measure it
  function backdrop(r, keep) {
    const BG = window.WH_BG;
    if (r.name === 'signin') return BG.set({ box: '.auth__wrap', frame: '.auth__card', width: 440, tall: 372, show: ['brand-kit', 'competitors'], fill: FULL, sweep: true });
    if (r.name !== 'setup') return BG.hide();
    const block = { box: '.setup__main', width: 620, tall: 710, keep };   // one height for all three steps
    if (r.a === 'brand') return BG.set({ ...block, show: ['images', 'voice'], fill: {} });           // nothing read yet: outlines
    if (r.a === 'connect') return BG.set({ ...block, show: ['voice', 'playbook'], fill: FULL, sweep: true });
    // the read: the two objects the source being read fills, as full as their folders are
    const rd = S.read, cur = rd && (rd.src.find((x) => x.state === 'run') || rd.src.find((x) => x.state === 'fail'));
    BG.set({ ...block, show: cur ? SRC_SHOW[cur.id] : ['playbook', 'brand-kit'], fill: rd && rd.done ? FULL : readFill() });
  }
  // a route was just entered: reset what belongs to the old one and start what the new one loads
  function enter(r) {
    if (!S.ui.keep) Object.assign(S.ui, { menu: null, search: '', drag: false });
    if (r.name !== 'home') S.ui.hub = null;   // the ShopOS panel belongs to the overview
    S.ui.keep = false;
    anim.add('view');
    if (r.name === 'f') { S.ui.grp = S.ui.grpNext || 'all'; S.ui.grpNext = null; }
    if (r.name === 'settings') Object.assign(S.ui, { inv: '', invRole: 'editor', wname: S.brand.name, uname: WH.USER.name, errs: {} });
    window.scrollTo(0, 0);
    clearTimeout(T.boot); clearTimeout(T.load);
    if (r.name === 'home' && !S.ui.booted) {
      S.ui.boot = 'loading';
      if (!S.ui.hold) T.boot = setTimeout(() => { S.ui.boot = null; S.ui.booted = true; anim.add('arrive'); render(); }, 1150);
    } else S.ui.boot = null;
    if (r.name === 'f' && !S.seen.has(r.a)) {
      S.ui.loading = r.a;
      if (!S.ui.hold) T.load = setTimeout(() => { (stackOf(r.a) ? stackOf(r.a).of : [r.a]).forEach((id) => S.seen.add(id)); S.ui.loading = null; anim.add('grid'); render(); }, 750);
    } else { S.ui.loading = null; anim.add('grid'); }
    if (r.name === 'setup' && r.a === 'read') startRead(); else stopRead();
    S.ui.hold = false;
  }
  function view(r) {
    if (r.name === 'signin') return viewSignin();
    if (r.name === 'setup') return r.a === 'brand' ? setupBrand() : r.a === 'read' ? setupRead() : r.a === 'import' ? setupImport() : setupConnect();
    const page = { f: viewFolder, settings: viewSettings /* LATER: ai: viewAI, trash: viewTrash */ }[r.name] || viewHome;
    return shell(page(r), r);
  }

  /* ================= pictures: sleeves and thumbnails ================= */
  // A folder's sleeve. All are built one way: the folder's object as a mosaic of memory cells, in
  // Airbnb's colours (WH.INK). A full cell is a square, some with a hole punched in them; a cell on the
  // object's edge is an outline; the empty ones are faint dots with a few stray marks among them.
  const ART = {};
  function coverArt(f) {
    if (ART[f.id]) return ART[f.id];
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
    return (ART[f.id] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
  }
  function cover(f, vt) {
    const no = String(WALL.indexOf(f) + 1 || WH.FOLDERS.indexOf(f) + 1).padStart(2, '0');
    return `<span class="cover${f.by || f.dark ? ' cover--shop' : ''}" style="background:${WH.INK[f.ground]};color:${WH.INK[f.ink]}${vt ? ';view-transition-name:cover' : ''}" aria-hidden="true"><img src="${coverArt(f)}" alt="" decoding="async"><b class="cover__t">${h(f.name)}</b><span class="cover__m">${f.by ? '<i class="cover__by">ShopOS</i>' : `<i>${no}</i>`}<i class="cover__lead"></i><i>${f.of ? plural(filesOf(f).length, f.dark ? 'item' : 'file') : count(f, filesIn(f.id).length)}</i></span></span>`;
  }
  // Grids and rows use the small copy of a picture (assets/olio/s); the drawer asks for the big one.
  const small = (src) => (src.startsWith('assets/olio/') ? src.replace('assets/olio/', 'assets/olio/s/') : src);
  function thumb(x, big) {
    const P = S.brand.palette.map((c) => c.hex);
    const word = S.brand.name.split(' ')[0].toLowerCase();
    if (x.kind === 'board') { const all = [...x.pics, ...(x.links || []).map((u) => ({ u }))].slice(0, 4); return `<span class="th th--board" data-n="${all.length}">${all.map((p) => (p.u ? `<span class="th__ln">${ic('globe')}</span>` : `<img src="${h(small(p))}" alt="" loading="lazy" decoding="async">`)).join('')}</span>`; }
    if (x.img) {
      const over = x.kind === 'video' ? `<span class="th__play">${ic('play')}</span><span class="th__dur">${h(x.duration || '0:10')}</span>` : x.kind === 'link' ? `<span class="th__url">${ic('globe')}<span>${h(x.url)}</span></span>` : '';
      return `<span class="th th--pic"><img src="${h(big ? x.img : small(x.img))}" alt="" loading="lazy" decoding="async">${over}</span>`;
    }
    if (shopOf(x.folder)) return `<span class="th th--blank th--shop">${ic(folder(x.folder).icon)}</span>`;
    switch (x.kind) {
      case 'image': case 'video':
        if (x.pattern) return `<span class="th th--pattern" style="--a:${P[0]};--b:${P[1]}"></span>`;
        return `<span class="th th--blank">${ic(x.kind === 'video' ? 'videos' : 'image')}${x.kind === 'video' ? `<span class="th__dur">${h(x.duration || '0:10')}</span>` : ''}</span>`;
      case 'logo': {
        const rev = x.variant === 'reversed';
        return `<span class="th th--logo" style="background:${rev ? P[0] : P[1]};color:${rev ? P[1] : P[0]}">${x.variant === 'mark' ? `<b class="th__mark" style="background:${P[0]};color:${P[1]}">${h(word[0])}</b>` : `<b>${h(word)}</b>`}</span>`;
      }
      case 'audio': return `<span class="th th--audio"><span class="th__wave">${Array.from({ length: 18 }, (_, i) => `<i style="--h:${[38, 62, 80, 54, 90, 46, 70, 100, 58, 84, 40, 66, 92, 50, 74, 44, 60, 34][i]}%"></i>`).join('')}</span><span class="th__dur">${h(x.duration || '0:10')}</span></span>`;
      case 'palette': return `<span class="th th--pal">${P.map((c) => `<i style="background:${c}"></i>`).join('')}</span>`;
      case 'link': return `<span class="th th--link">${ic('globe')}<b>${h(x.url)}</b></span>`;
      default: {
        if (x.cover === 'guide') return `<span class="th th--doc"><span class="th__paper th__paper--brand" style="background:${P[0]};color:${P[1]}"><b class="th__word">${h(word)}</b><span>Brand guidelines</span></span></span>`;
        if (x.cover === 'menu') return `<span class="th th--doc"><span class="th__paper th__paper--brand" style="background:${P[1]};color:${P[4]}"><b class="th__word">Menu</b><i></i><i></i><i></i><i></i></span></span>`;
        const lines = (x.text || '').split('\n').filter((l) => l.trim());
        const title = (lines[0] || x.name).replace(/^#+\s*/, '');
        return `<span class="th th--doc"><span class="th__paper"><b>${h(title)}</b>${x.kind === 'pdf' ? '<i></i><i></i><i></i><i></i><em>PDF</em>' : lines.slice(1, 5).map((l) => `<span>${h(l.replace(/^[#\-\d.\s]+/, ''))}</span>`).join('')}</span></span>`;
      }
    }
  }
  const metaOf = (x) => (shopOf(x.folder) ? shopMeta(x) : x.kind === 'link' ? x.url : x.kind === 'review' ? `${x.source} · ${x.size}` : x.ver ? `v${x.ver} · ${x.group === 'voice' ? 'Voice' : appliesName(x.applies)}` : `${KIND[x.kind]}${x.duration ? ' · ' + x.duration : ''}${x.roas ? ' · ROAS ' + x.roas : ''} · ${x.size}`);

  // One line about a ShopOS item: what a list row, a search result or a drawer says under its name
  function shopMeta(x) {
    if (x.kind === 'routine') return `${schedText(x.sched)} · next ${when(runAt(x.sched, 1))}`;
    if (x.kind === 'dashboard') return `${x.tool} · ${x.desc}`;
    if (x.kind === 'workflow') return plural(x.steps.length, 'step');
    return `Updated ${ago(x.added)}`;
  }

  /* ================= sign in: only people ShopOS has set up ================= */
  const otpCells = (v) => Array.from({ length: 6 }, (_, i) => `<span class="otp__c${i === Math.min(v.length, 5) ? ' is-next' : ''}">${h(v[i] || '')}</span>`).join('');
  function viewSignin() {
    const u = S.ui;
    const body = u.magic ? `
      <span class="ds-featured-icon ds-featured-icon--light ds-featured-icon--gray ds-featured-icon--lg">${ic('mail')}</span>
      <h1>Check your inbox</h1>
      <p class="auth__lead">We sent a code to <b>${h(u.email)}</b>.</p>
      <label class="otp${u.errs.code ? ' is-error' : ''}${u.sign === 'code' ? ' is-busy' : ''}" for="in-code">
        <input id="in-code" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" maxlength="6" value="${h(u.code)}" aria-label="Sign-in code" data-otp data-autofocus ${u.sign === 'code' ? 'disabled' : ''} ${u.errs.code ? 'aria-invalid="true" aria-describedby="note-code"' : ''}>
        ${otpCells(u.code)}
      </label>
      <p class="otp__note${u.errs.code ? ' is-error' + A('err') : ''}" ${u.errs.code ? 'id="note-code" role="alert"' : 'aria-live="polite"'}>${u.sign === 'code'
        ? `${cells()}<span class="shimmer">Signing in…</span>`
        : `<span>${u.errs.code ? h(u.errs.code) : 'Didn’t get it?'}</span>${u.resent ? `<span class="otp__sent">${ic('tick')}New code sent</span>` : '<button type="button" class="otp__link" data-act="code-resend">Send a new code</button>'}`}</p>
      <div class="auth__row">${btn('Use a different email', { act: 'magic-back', icon: 'left' })}</div>` : `
      <h1>Sign in to Warehouse</h1>
      ${field('Work email', 'email', { bind: 'ui.email', value: u.email, type: 'email', mode: 'email', auto: 'email', ph: 'you@brand.com', icon: 'mail', enter: 'magic', focus: true })}
      ${btn(u.sign === 'email' ? 'Sending the code' : 'Email me a code', { kind: 'primary', size: 'lg', block: true, act: 'magic', loading: u.sign === 'email', disabled: !!u.sign && u.sign !== 'email' })}
      <div class="auth__or"><span>or</span></div>
      ${btn('Continue with Google', { size: 'lg', block: true, icon: 'm-google', act: 'signin', id: 'google', loading: u.sign === 'google', disabled: !!u.sign && u.sign !== 'google' })}`;
    return `<div class="auth"><div class="corner">${appearance()}</div><div class="auth__wrap${anim.has('block') ? ' is-drawing' : A('view', 'enter')}" data-k="${u.magic ? 'sent' : 'form'}">
      <div class="auth__logo">${logo()}</div>
      <form class="auth__card${A('block', 'is-draw')}" novalidate>${body}</form></div></div>`;
  }

  /* ================= set-up: brand → read → import → connect ================= */
  function setupShell(step, body) {
    const steps = ['brand', 'read', 'import', 'connect'];
    const i = steps.indexOf(step);
    return `<div class="setup">
      <header class="setup__top">${logo()}<div class="setup__dots" role="img" aria-label="Step ${i + 1} of ${steps.length}">${steps.map((s, k) => `<i class="${k === i ? 'is-on' : k < i ? 'is-done' : ''}"></i>`).join('')}</div><div class="setup__right">${appearance()}</div></header>
      <main class="setup__main${anim.has('block') ? ' is-draw' : A('view', 'enter')}">${body}</main></div>`;
  }
  function setupBrand() {
    const b = S.brand;
    return setupShell('brand', `
      <h1>Tell us about the brand</h1>
      <p class="lead">We’ll read these and fill your Warehouse in about a minute.</p>
      <form class="form" novalidate>
        ${field('Brand name', 'name', { bind: 'brand.name', value: b.name, ph: 'Your brand', focus: true, auto: 'organization' })}
        <section class="fgroup" aria-labelledby="fg-read">
          <div class="fgroup__head"><h2 id="fg-read">What should we read?</h2></div>
          <div class="fgroup__rows">
            ${field('Website', 'website', { row: true, icon: 'globe', bind: 'brand.website', value: b.website, addon: 'https://', mode: 'url', ph: 'yourbrand.com', enter: 'setup-read' })}
            ${field('Instagram', 'instagram', { row: true, icon: 'm-instagram', bind: 'brand.instagram', value: b.instagram, ph: '@yourbrand', optional: true, enter: 'setup-read' })}
            ${field('YouTube', 'youtube', { row: true, icon: 'm-youtube', bind: 'brand.youtube', value: b.youtube, ph: '@yourbrand', optional: true, enter: 'setup-read' })}
            ${field('Meta ad library', 'ads', { row: true, icon: 'm-meta', bind: 'brand.ads', value: b.ads, ph: 'Page name', optional: true, enter: 'setup-read' })}
          </div>
        </section>
      </form>
      <div class="setup__foot"><span></span>${btn('Read these sources', { kind: 'primary', size: 'lg', act: 'setup-read', after: 'right' })}</div>`);
  }
  function setupRead() {
    const done = S.read && S.read.done;
    const c = readCounts();
    const full = Object.values(c).filter(Boolean).length;
    const total = Object.values(c).reduce((a, n) => a + n, 0);
    const emptyOnes = BRAND_FOLDERS.filter((f) => !c[f.id]).map((f) => f.name);
    return setupShell('read', `
      <div class="read__shelf${done ? ' is-done' : ''}" aria-hidden="true"><div class="read__row" style="--n:${SHELF.length}">${SHELF.map((f) => `<span class="mini" data-mini="${f.id}">${cover(f)}<b class="mini__n"></b></span>`).join('')}</div><span class="plank"></span></div>
      <h1 class="${A('done', 'popin')}">${done ? `${h(S.brand.name)} is in` : `Reading ${h(S.brand.name)}`}</h1>
      <p class="lead" aria-live="polite">${done ? `${plural(total, 'file')} in ${plural(full, 'folder')}.${emptyOnes.length ? ` ${h(emptyOnes.join(' and '))} ${emptyOnes.length > 1 ? 'are' : 'is'} yours to fill.` : ''}` : '<b id="read-total" class="num">0</b> files filed so far.'}</p>
      <ul class="srcs">${WH.SOURCES.map((s) => `<li class="src" data-src="${s.id}" data-state="wait">
        <span class="src__ic">${ic(s.icon)}</span>
        <span class="src__name strong">${s.name}</span>
        <span class="src__meta"></span>
        <span class="src__fix">${btn('Skip', { size: 'sm', kind: 'tertiary', act: 'read-skip', id: s.id })}${btn('Try again', { size: 'sm', act: 'read-retry', id: s.id })}</span>
        <span class="src__end">${cells()}<span class="src__tick">${ic('tick')}</span></span></li>`).join('')}</ul>
      <div class="setup__foot">${btn('Back', { kind: 'tertiary', size: 'lg', act: 'setup-back', id: 'brand', icon: 'left' })}${btn('Continue', { kind: 'primary', size: 'lg', act: 'nav', id: '/setup/import', disabled: !done, after: 'right', cls: A('done', 'popin') })}</div>`);
  }
  // Importing to the Warehouse: what the brand already keeps elsewhere, the way Wabi's onboarding asks for email,
  // calendar and ChatGPT or Claude memories.
  const IMPORTS = [
    { id: 'ai', name: 'Your AI assistants', mark: 'm-claude', sub: 'ChatGPT, Claude, Muse, Instinct and others', verb: 'Import', got: 'Filed into Rules and Brand kit' },
    { id: 'google', name: 'Google Drive and Gmail', sub: 'Brand decks, photo folders and agency briefs', mark: 'm-google', verb: 'Connect', got: '46 files' },
    { id: 'notion', name: 'Notion', sub: 'Brand book, tone of voice and playbooks', mark: 'm-notion', verb: 'Connect', got: '9 pages' },
    { id: 'figma', name: 'Figma', sub: 'Logos, type and brand components', mark: 'm-figma', verb: 'Connect', got: '14 components' },
    { id: 'files', name: 'Files on this computer', sub: 'Logos, fonts, photos and PDFs', icon: 'upload', verb: 'Upload' },
  ];
  // The assistants a brand may already have taught: the two with logos, then the rest by name
  const IMP_APPS = { chatgpt: 'ChatGPT', claude: 'Claude', muse: 'Muse', instinct: 'Instinct', other: 'Other' };
  const impName = () => (S.ui.impApp === 'other' ? 'your assistant' : IMP_APPS[S.ui.impApp]);
  const impMark = (id) => ic('m-' + id) || (id === 'other' ? `<span class="mark mark--ic">${ic('more')}</span>` : `<span class="mark mark--letter" aria-hidden="true">${IMP_APPS[id][0]}</span>`);
  function impList() {
    return `<ul class="imps">${IMPORTS.map((x) => {
      const st = S.imp[x.id];
      const mark = `<span class="imp__ic">${ic(x.mark || x.icon)}</span>`;
      const end = st === 'done' ? `<span class="imp__got">${h(x.id === 'files' ? plural(S.ui.impFiles, 'file') : x.got)}</span><span class="connstate__ic is-ok imp__tick${A('imp-' + x.id, ' popin')}">${ic('tick')}</span>`
        : st === 'run' ? `<span class="imp__got shimmer">${x.verb === 'Connect' ? 'Connecting' : 'Importing'}…</span>${cells()}`
        : btn(x.verb, { size: 'sm', act: 'imp-go', id: x.id, attrs: `aria-label="${x.verb} ${h(x.name)}"` });
      return `<li class="imp" data-state="${st || 'idle'}">${mark}<span class="imp__t"><span class="strong">${h(x.name)}</span><span class="xs muted">${h(x.sub)}</span></span><span class="imp__end">${end}</span></li>`;
    }).join('')}</ul><input type="file" id="imp-files" multiple hidden accept="image/*,.pdf,.svg,.ttf,.otf,.woff,.woff2">`;
  }
  function setupImport() {
    const any = IMPORTS.some((x) => S.imp[x.id] === 'done');
    return setupShell('import', `
      <h1>Import to your Warehouse</h1>
      <p class="lead">Bring in what ${h(S.brand.name)} already keeps elsewhere. You choose what Warehouse can see.</p>
      ${impList()}
      <div class="setup__foot">${btn('Back', { kind: 'tertiary', size: 'lg', act: 'setup-back', id: 'read', icon: 'left' })}<span class="row">${any ? '' : btn('Skip for now', { kind: 'tertiary', size: 'lg', act: 'nav', id: '/setup/connect' })}${btn('Continue', { kind: 'primary', size: 'lg', act: 'nav', id: '/setup/connect', after: 'right' })}</span></div>`);
  }
  // What to paste into ChatGPT or Claude so it writes down what it knows (like Wabi's "Copy the prompt")
  const impPrompt = () => `I’m setting up Warehouse, where my AI tools keep what they know about ${S.brand.name}. Write down everything you remember about ${S.brand.name}, in Markdown, under these headings: ## Voice and tone, ## Rules we follow, ## Products, ## People and partners, ## Work in progress. Use my own words where you have them. Leave out passwords, logins and anything private.`;
  function setupConnect() {
    return setupShell('connect', `
      <h1>Add it to Claude or ChatGPT</h1>
      <p class="lead">One link and one ID, and they work from ${h(S.brand.name)}’s folders.</p>
      ${connectBody()}
      <div class="setup__foot">${btn('Back', { kind: 'tertiary', size: 'lg', act: 'setup-back', id: 'import', icon: 'left' })}<span class="row">${S.apps.length ? '' : btn('I’ll do this later', { kind: 'tertiary', size: 'lg', act: 'setup-finish' })}${btn('Open my Warehouse', { kind: 'primary', size: 'lg', act: 'setup-finish', after: 'right' })}</span></div>`);
  }

  // The shelf in the read holds only the folders a source can fill (Moodboards is the brand's own).
  const SHELF = WH.FOLDERS.filter((f) => WH.SOURCES.some((x) => x.fills[f.id]));
  /* ----- the live read. The page is painted once; this patches numbers and bars in place. ----- */
  const SRC_FILE = { website: 'oliopizza.com', instagram: 'Instagram', youtube: 'YouTube', ads: 'Meta ad library', playbook: 'Written from what we read' };
  function newRead(allDone) {
    return { done: !!allDone, timer: null, src: WH.SOURCES.map((s) => ({ id: s.id, pct: allDone ? 1 : 0, state: s.field && !String(S.brand[s.field] || '').trim() ? 'none' : allDone ? 'done' : 'wait' })) };
  }
  function startRead() {
    if (S.read && (S.read.done || S.read.timer)) return;
    if (!S.read) S.read = newRead(false);
    S.read.timer = setInterval(tickRead, 70);
  }
  function stopRead() { if (S.read && S.read.timer) { clearInterval(S.read.timer); S.read.timer = null; } }
  function tickRead() {
    const rd = S.read;
    let cur = rd.src.find((s) => s.state === 'run');
    if (!cur) { cur = rd.src.find((s) => s.state === 'wait'); if (cur) cur.state = 'run'; }
    if (!cur) { stopRead(); rd.done = true; anim.add('done'); render(); return; }
    cur.pct = Math.min(1, cur.pct + 0.016 + Math.random() * 0.02);
    if (S.ui.failAt === cur.id && cur.pct > 0.45) { cur.state = 'fail'; cur.pct = 0; S.ui.failAt = null; }
    else if (cur.pct >= 1) cur.state = 'done';
    paintRead();
  }
  function readCounts() {
    const c = {};
    WH.FOLDERS.forEach((f) => { c[f.id] = 0; });
    if (S.read) S.read.src.forEach((s) => {
      if (s.state !== 'run' && s.state !== 'done') return;
      const fills = WH.SOURCES.find((x) => x.id === s.id).fills;
      Object.keys(fills).forEach((k) => { c[k] += Math.round(fills[k] * s.pct); });
    });
    return c;
  }
  // `again`: the page was just painted afresh, so what is already so is simply there (`is-still`: no entrance)
  function paintRead(again) {
    const rd = S.read, list = $('.srcs');
    if (!rd || !list) return;
    const c = readCounts();
    rd.src.forEach((s) => {
      const el = $(`[data-src="${s.id}"]`);
      const def = WH.SOURCES.find((x) => x.id === s.id);
      const got = Object.values(def.fills).reduce((a, n) => a + Math.round(n * s.pct), 0);
      if (el.dataset.state !== s.state) el.classList.toggle('is-still', !!again);
      el.dataset.state = s.state;
      $('.src__meta', el).textContent = { wait: def.field ? S.brand[def.field] : 'From everything above', run: `Reading… ${got}`, done: plural(got, 'file'), fail: 'Couldn’t read this.', skip: 'Skipped', none: 'Not added' }[s.state];
    });
    SHELF.forEach((f) => {
      const el = $(`[data-mini="${f.id}"]`);
      const has = c[f.id] > 0;                            // a sleeve drops onto the shelf when its folder gets its first file
      if (has !== el.classList.contains('is-on')) { el.classList.toggle('is-on', has); el.classList.toggle('is-still', has && !!again); }
      $('.mini__n', el).textContent = c[f.id] || '';
    });
    if (!again) backdrop(route(), true);
    const t = $('#read-total');
    if (t) t.textContent = Object.values(c).reduce((a, n) => a + n, 0);
  }

  /* ================= connect: shared by set-up and the Connect dialog ================= */
  function copyRow(text) {
    const done = S.ui.copied === text;
    return `<button type="button" class="copyrow ${done ? 'is-done' : ''}" data-act="copy" data-id="${h(text)}"><code>${h(text)}</code><span class="copyrow__do">${done ? `${ic('tick')}Copied` : `${ic('copy')}Copy`}</span></button>`;
  }
  function connectBody(inModal) {
    const c = S.ui.conn;
    const app = ALL[c.tab];
    const where = { chatgpt: 'Settings › Connectors › Create', cursor: 'Settings › MCP › Add new server', codex: 'Settings › MCP servers › Add' }[c.tab] || 'Settings › Connectors › Add custom connector';
    const state = {
      idle: `<p class="muted">Done all three?</p>${btn('Check the connection', { kind: inModal ? 'primary' : 'secondary', size: inModal ? 'lg' : '', act: 'conn-check' })}`,
      checking: `<p class="shimmer">Asking ${app} to list your folders…</p>${cells()}`,
      ok: `<span class="connstate__ic is-ok">${ic('tick')}</span><p><b>${app} is connected.</b></p>${inModal ? btn('Done', { kind: 'primary', size: 'lg', act: 'close-modal' }) : ''}`,
      fail: `<p><b>We can’t see ${app} yet.</b></p>${btn('Check again', { kind: inModal ? 'primary' : 'secondary', size: inModal ? 'lg' : '', act: 'conn-check' })}`,
    }[c.state];
    return `<div class="conn">
      <div class="ds-tabs ds-tabs--underline conn__tabs" role="tablist" aria-label="Which app">${Object.keys(ALL).map((id) => `<button type="button" class="ds-tab" role="tab" aria-selected="${id === c.tab}" data-act="conn-tab" data-id="${id}">${appMark(id)}<span>${ALL[id]}</span>${on(id) ? `<span class="tab__ok" role="img" aria-label="connected">${ic('tick')}</span>` : ''}</button>`).join('')}</div>
      <ol class="steps">
        <li><span class="steps__n">1</span><div><p class="strong">Copy the connector link</p>${copyRow('https://mcp.shopos.ai/warehouse')}</div></li>
        <li><span class="steps__n">2</span><div>${c.tab === 'claude-code' ? `<p class="strong">In your terminal, add it</p>${copyRow('claude mcp add --transport http warehouse https://mcp.shopos.ai/warehouse')}` : `<p class="strong">In ${app}, open ${where}</p><p class="muted">Paste the link and save.</p>`}</div></li>
        <li><span class="steps__n">3</span><div><p class="strong">When it asks, paste your Warehouse ID</p>${copyRow(S.brand.whId)}</div></li>
      </ol>
      <div class="connstate connstate--${c.state}${A('conn', 'popin')}" role="status">${state}</div>
    </div>`;
  }

  /* ================= the app's frame: top bar over a wall or a page ================= */
  function appearance() {
    const dark = document.documentElement.dataset.theme === 'dark';
    return iconbtn(dark ? 'sun' : 'moon', `Switch to ${dark ? 'light' : 'dark'} mode`, 'mode');
  }
  /* ----- search: one field for every folder and file. Results are grouped by folder; ⌘K or / opens it ----- */
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const KEY = MAC ? '⌘K' : 'Ctrl K';
  function searchBtn(cls, size) {
    return `<button type="button" class="${cls} searchbtn searchbtn--${size}" data-act="search-open" aria-haspopup="dialog" aria-keyshortcuts="${MAC ? 'Meta+K' : 'Control+K'}">${ic('search')}<span class="searchbtn__ph">Search every folder and file</span><span class="ds-kbd searchbtn__k" aria-hidden="true">${KEY}</span></button>`;
  }
  // What a file is found by: its name, its kind, its tags, its folder, and the line that says what it is
  const hay = (x) => [x.name, KIND[x.kind], folder(x.folder).name, x.desc, x.tool, ...(x.tags || [])].filter(Boolean).join(' ').toLowerCase();
  function found() {
    const q = S.ui.search.trim().toLowerCase();
    const to = (f) => ({ f, href: `/f/${f.of ? f.of[0] : f.id}` });
    if (!q) return { q, groups: [{ f: null, items: WALL.map(to) }] };   // nothing typed: the wall's cards, to jump to
    const words = q.split(/\s+/);
    const hit = (t) => words.every((w) => t.includes(w));
    const groups = [];
    const fo = [...WALL, ...STACKS.flatMap((st) => st.of.map(folder))].filter((f) => hit(`${f.name} ${f.blurb || f.inside}`.toLowerCase()));
    if (fo.length) groups.push({ f: null, items: fo.map(to) });
    WH.FOLDERS.forEach((f) => {
      const all = filesIn(f.id).filter((x) => hit(hay(x)));
      const items = all.sort((a, b) => b.added - a.added).slice(0, 8).map((x) => ({ x, href: `/f/${x.folder}/${x.id}` }));
      if (items.length) groups.push({ f, items, more: all.length - items.length });
    });
    return { q, groups };
  }
  const flat = (res) => res.groups.flatMap((g) => g.items);
  const hl = (text, q) => { const i = q ? text.toLowerCase().indexOf(q.split(/\s+/)[0]) : -1; const n = i < 0 ? 0 : q.split(/\s+/)[0].length; return i < 0 ? h(text) : `${h(text.slice(0, i))}<mark>${h(text.slice(i, i + n))}</mark>${h(text.slice(i + n))}`; };
  // the frame is painted once, so typing never restarts its entrance; palBody() fills #pal-body
  function palShell() {
    return `<div class="pal-overlay" data-act="overlay"><div class="pal" role="dialog" aria-modal="true" aria-labelledby="pal-t">
      <h2 class="ds-sr-only" id="pal-t">Search the Warehouse</h2>
      <div class="pal__top"><label for="pal-in" class="pal__lbl">${ic('search')}<span class="ds-sr-only">Search every folder and file</span></label><input id="pal-in" type="search" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" aria-describedby="pal-count" placeholder="Search files, folders, skills…" data-bind="ui.search" data-live data-enter="pal-go" data-autofocus autocomplete="off" spellcheck="false" enterkeyhint="go"><button type="button" class="pal__esc" data-act="close-modal">Close<kbd class="ds-kbd ds-kbd--sm" aria-hidden="true">esc</kbd></button></div>
      <div id="pal-body" class="pal__main"></div>
      <div class="pal__foot" aria-hidden="true"><span><kbd class="ds-kbd ds-kbd--sm">↑</kbd><kbd class="ds-kbd ds-kbd--sm">↓</kbd>to move</span><span><kbd class="ds-kbd ds-kbd--sm">↵</kbd>to open</span><span><kbd class="ds-kbd ds-kbd--sm">esc</kbd>to close</span></div></div></div>`;
  }
  function palBody() {
    const u = S.ui;
    const res = found(), list = flat(res), q = res.q;
    const say = q ? (list.length ? `${plural(list.length, 'result')} in ${plural(res.groups.length, 'group')}` : 'No results') : `${WALL.length} places. Type to search every folder and file.`;
    const live = `<p class="ds-sr-only" id="pal-count">${say}</p>`;
    if (!list.length) return `${live}<div class="pal__none" role="status">${ic('search')}<b>Nothing matches “${h(u.search.trim())}”</b><span>Check the spelling, or try a folder name, a kind of file like “logo”, or a word from it.</span>${btn('Clear the search', { size: 'sm', act: 'pal-clear' })}</div>`;
    const sel = Math.max(0, Math.min(u.sel, list.length - 1));
    const cur = list[sel];
    let i = 0;
    const row = (it) => {
      const k = i++, on = k === sel, id = `pal-o${k}`;
      if (it.f) return `<a class="pal__row ${on ? 'is-on' : ''}" id="${id}" href="#${it.href}" role="option" aria-selected="${on}" data-act="pal-go" data-i="${k}" tabindex="-1"><span class="pal__th">${cover(it.f)}</span><span class="pal__text"><span class="pal__n">${hl(it.f.name, q)}</span><span class="pal__m">${it.f.of ? h(it.f.of.map((id) => folder(id).name).join(', ')) : stackOf(it.f.id) ? `Folder in ${h(stackOf(it.f.id).name)}` : 'Folder'}</span></span><span class="pal__end">${it.f.of ? plural(filesOf(it.f).length, it.f.dark ? 'item' : 'file') : count(it.f, filesIn(it.f.id).length)}</span></a>`;
      return `<a class="pal__row ${on ? 'is-on' : ''}" id="${id}" href="#${it.href}" role="option" aria-selected="${on}" data-act="pal-go" data-i="${k}" tabindex="-1"><span class="pal__th">${thumb(it.x)}</span><span class="pal__text"><span class="pal__n">${hl(it.x.name, q)}</span><span class="pal__m">${KIND[it.x.kind]}${it.x.desc ? ' · ' + h(it.x.desc) : ''}</span></span></a>`;
    };
    const groups = res.groups.map((g, gi) => `<div class="pal__grp" role="group" aria-labelledby="pal-g${gi}"><div class="pal__h" id="pal-g${gi}">${g.f ? h(g.f.name) : q ? 'Folders' : 'Jump to a folder'}</div>${g.items.map(row).join('')}${g.more > 0 ? `<p class="pal__more">and ${plural(g.more, 'more')}</p>` : ''}</div>`).join('');
    const dl = (rows) => `<dl class="pal__dl">${rows.filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    let pv;
    if (cur.f) {
      const fs = filesOf(cur.f); const newest = fs.reduce((a, x) => (x.added > a ? x.added : a), 0);
      pv = `<span class="pal__pic pal__pic--cv">${cover(cur.f)}</span><b class="pal__pvn">${h(cur.f.name)}</b><p class="pal__pvs">${h(cur.f.blurb || cur.f.inside)}</p>${dl([[cur.f.one || cur.f.dark ? 'Items' : 'Files', fs.length], fs.length ? ['Last added', ago(newest)] : null])}`;
    } else {
      const x = cur.x;
      pv = `<span class="pal__pic">${thumb(x, true)}</span><b class="pal__pvn">${h(x.name)}</b>${x.desc ? `<p class="pal__pvs">${h(x.desc)}</p>` : ''}${dl([['Folder', h(folder(x.folder).name)], ['Kind', KIND[x.kind]], shopOf(x.folder) ? null : ['Size', h(x.size)], ['Added', ago(x.added)]])}`;
    }
    const intro = q ? '' : '<p class="pal__hint">Search names, kinds of file, tags and what a file is for, in all eleven folders.</p>';
    return `${live}<div class="pal__body"><div class="pal__list" id="pal-list" role="listbox" aria-label="Results" data-scroll>${intro}${groups}</div><aside class="pal__side" aria-hidden="true">${pv}</aside></div>`;
  }
  // One Connect pill. It opens the dialog, where Claude and ChatGPT each have a tab.
  const APPS = { claude: 'Claude', chatgpt: 'ChatGPT' };
  const ALL = { ...APPS, 'claude-code': 'Claude Code', cursor: 'Cursor', codex: 'Codex' };   // the pill names the two chat apps; the dialog and Settings list all five
  const appMark = (id) => ic('m-' + id) || `<span class="mark mark--ic">${ic(id === 'claude-code' ? 'terminal' : 'code')}</span>`;
  const on = (app) => S.apps.includes(app);
  function connectPill(cls) {
    const live = Object.keys(ALL).filter(on);
    const text = live.length > 2 ? `${live.length} apps connected` : live.length ? `${live.map((id) => ALL[id]).join(' and ')} connected` : 'Connect to Claude/ChatGPT';
    const tip = live.length ? text : 'Connect Warehouse to Claude or ChatGPT';
    return `<button type="button" class="${cls} connectpill" data-act="connect-open" title="${tip}" aria-label="${tip}"><span class="marks">${(live.length ? live : Object.keys(APPS)).slice(0, 3).map(appMark).join('')}</span><span class="${cls === 'chip' ? 'hide-sm' : ''}">${text}</span></button>`;
  }
  function shell(main, r) {
    const u = WH.USER;
    const m = S.ui.menu;
    return `<div class="shell ${r.name === 'home' ? 'shell--wall' : ''}">
      <header class="top">
        <a class="top__brand" href="#/" data-act="home" aria-label="Warehouse home">${logo()}<span class="top__word">Warehouse</span></a>
        <span class="top__gap"></span>
        <div class="top__right">
          <button type="button" class="topreadme" data-act="modal" data-id="readme" aria-haspopup="dialog" aria-label="README: how this Warehouse works">${ic('slash')}<span>README</span></button>
          <button type="button" class="topsearch" data-act="search-open" aria-haspopup="dialog" aria-keyshortcuts="${MAC ? 'Meta+K' : 'Control+K'}">${ic('search')}<span>Search</span><kbd class="ds-kbd ds-kbd--sm" aria-hidden="true">${KEY}</kbd></button>
          ${connectPill('chip')}
          <div class="has-pop"><button type="button" class="me" data-act="menu" data-id="me" aria-expanded="${m === 'me'}" aria-haspopup="menu" aria-label="Account"><span class="ds-avatar ds-avatar--sm ds-avatar--square">${h(u.name.split(' ').map((w) => w[0]).join(''))}</span></button>
            ${m === 'me' ? `<div class="ds-menu pop pop--right mymenu" role="menu"><div class="ds-menu__header"><div class="who"><span class="strong">${h(u.name)}</span><span class="xs muted">${h(u.email)}</span></div></div>
              <button type="button" class="ds-menu__item ${S.ui.copied === S.brand.whId ? 'is-done' : ''}" role="menuitem" data-act="copy" data-id="${h(S.brand.whId)}" title="Copy your Warehouse ID">${ic(S.ui.copied === S.brand.whId ? 'tick' : 'copy')}<span>${S.ui.copied === S.brand.whId ? 'Copied' : 'Warehouse ID'}</span><code class="menu__id">${h(S.brand.whId)}</code></button>
              <button type="button" class="ds-menu__item" role="menuitem" data-act="mode">${ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}<span>${document.documentElement.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode'}</span></button>
              ${mainDash() ? `<button type="button" class="ds-menu__item" role="menuitem" data-act="dash-open">${ic('chart')}<span>Your dashboard</span>${ic('out')}</button>` : ''}
              <button type="button" class="ds-menu__item" role="menuitem" data-act="settings-open">${ic('settings')}<span>Settings</span></button>
              <button type="button" class="ds-menu__item is-danger" role="menuitem" data-act="signout">${ic('logout')}<span>Sign out</span></button></div>` : ''}</div>
        </div>
      </header>
      ${main}
      ${r.name === 'home' && S.ui.boot !== 'loading' ? hubFab() : ''}
      ${S.ui.drag ? `<div class="drop" aria-hidden="true"><div class="drop__card"><span class="ds-featured-icon ds-featured-icon--light ds-featured-icon--gray ds-featured-icon--lg">${ic('upload')}</span><b>${r.name !== 'f' ? 'Drop to file them' : r.a === 'inspiration' ? 'Drop to start a moodboard' : shopOf(r.a) ? `Drop to ${h(shopOf(r.a).add.toLowerCase())}` : `Drop to add to ${h(folder(r.a).name)}`}</b><span class="muted">${r.name !== 'f' ? 'Pictures and clips go to Media, documents to Rules.' : r.a === 'inspiration' ? 'They’ll be its first pictures.' : 'They’ll show up at the top.'}</span></div></div>` : ''}
    </div>`;
  }

  /* ================= overview: the wall ================= */
  function sleeve(f, i) {
    const fs = filesOf(f), to = f.of ? f.of[0] : f.id;   // a stack opens on its first tab
    return `<a class="sleeve" href="#/f/${to}" data-act="open-folder" data-id="${to}" style="--i:${i}" aria-label="${h(f.name)}: ${f.of ? `${h(f.inside)}, ${plural(fs.length, f.dark ? 'item' : 'file')}` : count(f, fs.length)}">
      ${cover(f, S.ui.morph === to)}
      <span class="sleeve__pill">${fs.length ? 'Open' : f.add || 'Add the first file'}${ic('right')}</span></a>`;
  }
  function label(f, i) {
    const up = filesIn(f.id).filter((x) => x.state === 'up').length;
    return `<div class="label" style="--i:${i}" aria-hidden="true"><span class="label__n">${h(f.name)}</span><span class="label__s${A('bump:' + f.id, 'bump')}">${up ? `Filing ${up}…` : h(f.inside)}</span></div>`;   // what is in it; the count is on the sleeve (the sleeve's own label says all of this)
  }
  // What you can do from the overview: four labelled pills under the search.
  function actions() {
    const a = (icon, title, attrs) => `<button type="button" class="pill" ${attrs}>${icon}<span>${title}</span></button>`;
    return `<div class="pills" role="group" aria-label="What you can do here">
      ${a(ic('upload'), 'Add files', 'data-act="pick"')}
      ${a(ic('link'), 'Paste a link', 'data-act="modal" data-id="link"')}
      ${a(ic('sync'), 'Read the brand again', 'data-act="setup-again"').replace('class="pill"', 'class="pill pill--again"')}
      ${mainDash() ? a(ic('chart'), 'Check your dashboard', 'data-act="dash-open"').replace('class="pill"', 'class="pill pill--dash"') : ''}
    </div>`;
  }
  /* ----- the ShopOS panel: brief a studio, the briefs you sent, and what ShopOS set up for you ----- */
  // A button at the bottom right of the overview opens it at the side, the way a file opens. A tab for each.
  const HUB = [['brief', 'New brief'], ['tickets', 'Tickets'], ['setup', 'Set up for you']];
  const TICKET = { sent: ['Sent', 'ds-badge--indigo'], reply: ['Replied', 'ds-badge--success'] };
  const hubFab = () => `<button type="button" class="hubfab${A('arrive', ' is-in')}" data-act="hub-open" aria-label="Sloosh: brief a studio${S.next === 'new' ? ', and see what ShopOS set up for you' : ''}" aria-expanded="${!!S.ui.hub}" aria-controls="hub"><span class="hubfab__eyes" aria-hidden="true"><i></i><i></i></span><span class="hubfab__t" aria-hidden="true">Sloosh</span>${S.next === 'new' ? '<span class="hubfab__dot" aria-hidden="true"></span>' : ''}</button>`;
  function hubPanel() {
    const t = S.ui.hub, n = S.tickets.length;
    const body = t === 'tickets' ? ticketsTab() : t === 'setup' ? setupTab() : briefForm();
    return `<aside class="drawer hub" id="hub" aria-labelledby="hub-h">
      <div class="drawer__bar hub__bar"><h2 id="hub-h" class="grow">ShopOS studios</h2>${iconbtn('x', 'Close', 'hub-close')}</div>
      <div class="ds-tabs ds-tabs--underline hub__tabs" role="tablist" aria-label="ShopOS studios">${HUB.map(([id, name]) => `<button type="button" class="ds-tab" role="tab" id="hubtab-${id}" aria-selected="${t === id}" aria-controls="hub-body" data-act="hub-tab" data-id="${id}">${name}${id === 'tickets' && n ? `<span class="tab__n num">${n}</span>` : ''}${id === 'setup' && S.next === 'new' ? '<span class="hub__dot" role="img" aria-label="new"></span>' : ''}</button>`).join('')}</div>
      <div class="drawer__body hub__body${A('hubtab', ' is-step')}" id="hub-body" role="tabpanel" aria-labelledby="hubtab-${t}">${body}</div>
      ${t === 'brief' ? `<div class="drawer__foot hub__foot">${sendBtn()}</div>` : ''}
    </aside>`;
  }
  // A brief to one of the ShopOS studios: what you need, which studio, more if you like, and files from the Warehouse
  function briefForm() {
    const b = S.ui.brief, e = S.ui.errs, busy = b.state === 'sending';
    const err = (k) => (e[k] ? `<p class="ds-hint fld__err${A('err')}" id="note-${k}" role="alert">${h(e[k])}</p>` : '');
    const bad = (k) => (e[k] ? `aria-invalid="true" aria-describedby="note-${k}"` : '');
    b.files = b.files.filter((id) => fileById(id));   // a file deleted since it was attached drops out
    const chips = b.files.map((id) => { const x = fileById(id); return `<li class="attch"><span class="attch__n">${h(x.name)}</span><button type="button" class="attch__x" data-act="brief-unattach" data-id="${x.id}" aria-label="Remove ${h(x.name)}">${ic('x')}</button></li>`; }).join('');
    return `<p class="hub__lede">Tell a ShopOS studio what you need. They reply by email, usually within a working day.</p>
      <form class="brief" novalidate aria-label="New brief">
        <div class="ds-field fld ${e.bneed ? 'is-error' : ''}"><label class="ds-label" for="in-bneed">What do you need?</label><div class="ds-input ds-input--lg"><input id="in-bneed" type="text" value="${h(b.text)}" placeholder="A reel for the Friday offer" data-bind="brief.text" data-err="bneed" data-enter="brief-send" ${bad('bneed')} ${busy ? 'disabled' : ''} autocomplete="off" maxlength="140"></div>${err('bneed')}</div>
        <div class="ds-field fld ${e.bstudio ? 'is-error' : ''}"><label class="ds-label" for="in-bstudio">Studio</label><div class="ds-select"><select id="in-bstudio" data-bind="brief.studio" data-err="bstudio" ${bad('bstudio')} ${busy ? 'disabled' : ''}><option value="" ${b.studio ? '' : 'selected'}>Pick a studio</option>${WH.STUDIOS.map((st) => `<option value="${st.id}" ${b.studio === st.id ? 'selected' : ''}>${h(st.name)}: ${h(st.does)}</option>`).join('')}</select>${ic('down').replace('class="ds-icon"', 'class="ds-icon ds-select__chevron"')}</div>${err('bstudio')}</div>
        <div class="tfld"><label class="ds-label" for="in-bmore">Anything else they should know <span class="fld__opt">Optional</span></label><textarea id="in-bmore" class="ds-textarea brief__ta" rows="4" data-bind="brief.more" placeholder="When you need it, where it will run, what to avoid" ${busy ? 'disabled' : ''}>${h(b.more)}</textarea></div>
        <div class="brief__att">${chips ? `<ul class="attchs" aria-label="Attached from the Warehouse">${chips}</ul>` : ''}${btn(b.files.length ? 'Attach more' : 'Attach from the Warehouse', { kind: 'tertiary', icon: 'clip', act: 'brief-attach', disabled: busy, attrs: 'aria-haspopup="dialog"' })}<span class="brief__opt">Optional</span></div>
      </form>`;
  }
  const sendBtn = () => { const busy = S.ui.brief.state === 'sending'; return btn(busy ? 'Sending' : 'Send the brief', { kind: 'primary', size: 'lg', act: 'brief-send', disabled: busy, icon: busy ? '' : 'send', loading: busy }); };
  // Every brief sent, newest first, with where it is up to
  function ticketsTab() {
    const s = S.ui.sent;
    const note = s ? `<div class="hub__sent${A('brief', ' is-in')}" role="status"><span class="nextcard__ok" aria-hidden="true">${ic('tick')}</span><div><h3 id="sent-h" tabindex="-1">Brief sent to ${h(studioName(s))}</h3><p>They usually reply within a working day, by email to ${h(WH.USER.email)}.</p></div></div>` : '';
    const write = btn(S.tickets.length ? 'Write another brief' : 'Write a brief', { icon: 'plus', act: 'hub-write' });
    if (!S.tickets.length) return `${note}<div class="hub__empty"><h3>No briefs yet</h3><p>Briefs you send to a studio show up here, with their replies.</p>${write}</div>`;
    return `${note}<ul class="tickets" aria-label="Briefs you sent">${S.tickets.map((t, i) => `<li class="ticket${i === 0 && s ? A('brief', ' is-new') : ''}">
        <div class="ticket__top"><b class="ticket__t">${h(t.text)}</b><span class="ds-badge ${TICKET[t.status][1]}">${TICKET[t.status][0]}</span></div>
        <p class="ticket__m">${h(studioName(t.studio))} · ${ago(t.at)}${t.files ? ` · ${plural(t.files, 'file')}` : ''}</p>
        ${t.reply ? `<p class="ticket__r">${h(t.reply)}</p>` : ''}</li>`).join('')}</ul>${write}`;
  }
  // What ShopOS set up beside the Warehouse: skills, routines, workflows, and the dashboard
  function setupTab() {
    const d = mainDash(), n = (f) => filesIn(f.id).length;
    return `<div class="nextcard__head"><span class="nextcard__ok" aria-hidden="true">${ic('tick')}</span><div><h3>Your Warehouse is set up</h3><p>ShopOS has also set up your skills, routines and workflows. And here is your dashboard.</p></div></div>
      <ul class="nextcard__list">${['skills', 'routines', 'workflows'].map(folder).map((f) => `<li><a class="nextitem" href="#/f/${f.id}" data-act="nav" data-id="/f/${f.id}"><span class="nextitem__ic" aria-hidden="true">${ic(f.icon)}</span><span class="nextitem__t"><b>${h(f.name)}</b><span>${n(f) ? `${count(f, n(f))} ready` : 'None yet'}</span></span>${ic('right')}</a></li>`).join('')}</ul>
      ${d ? btn('Open your dashboard', { kind: 'primary', size: 'lg', act: 'dash-open', after: 'out', cls: 'hub__dash', attrs: `aria-label="Open your dashboard: ${h(d.name)}, in ${h(d.tool)}"` }) : btn('Add your dashboard', { kind: 'primary', size: 'lg', act: 'nav', id: '/f/dashboards', icon: 'plus', cls: 'hub__dash' })}`;
  }
  function viewHome() {
    if (S.ui.boot === 'loading') return `<main class="wall"><div class="boot" role="status">${pixel(WH.FOLDERS.map((x) => x.id))}<span class="boot__t shimmer">Opening ${h(S.brand.name)}’s Warehouse…</span></div></main>`;
    const per = innerWidth > 620 ? 4 : 2; // four to a shelf, two on a phone; a shorter last shelf is centred
    // the wall: the brand's folders, Reviews and competitors as one, and the Toolkit (what ShopOS set up) last
    const rows = [];
    for (let k = 0; k < WALL.length; k += per) rows.push(WALL.slice(k, k + per).map((f, j) => [f, k + j]));
    const hr = new Date().getHours();
    const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    return `<main class="wall${A('arrive', 'is-arriving')}">
      <section class="hero">
        <h1>${hello}, ${h(WH.USER.name.split(' ')[0])}</h1>
        ${searchBtn('hero__search', 'lg')}
        ${actions()}
      </section>
      <div class="shelves" style="--per:${per}">${rows.map((row, ri) => `<section class="shelf" style="--r:${ri};--n:${row.length}" aria-label="Your folders">
        <div class="shelf__row">${row.map(([f, i]) => sleeve(f, i)).join('')}</div>
        <span class="plank"></span>
        <div class="shelf__labels">${row.map(([f, i]) => label(f, i)).join('')}</div></section>`).join('')}</div>
    </main>`;
  }

  /* ================= a folder ================= */
  // A folder that holds more than one kind of thing has a tab for each (Media: images and videos; Rules: voice,
  // rules and notes; Moodboards: boards and the references beside them). Brand kit has its own tabs.
  const GROUPS = {
    images: [['image', 'Images'], ['video', 'Videos'], ['voice', 'Voice']],
    playbook: [['rule', 'Rules'], ['note', 'Notes']],
    inspiration: [['board', 'Moodboards'], ['ref', 'References']],
    reviews: [['review', 'Reviews'], ['report', 'Daily reports']],
  };
  const groupOf = (x) => (x.folder === 'reviews' ? x.kind : x.folder === 'images' ? (x.group === 'voice' ? 'voice' : x.kind === 'video' ? 'video' : 'image') : x.folder === 'playbook' ? x.group || 'rule' : x.kind === 'board' ? 'board' : 'ref');
  const stackTabs = (st, fid) => `<div class="ds-tabs ds-tabs--underline kit__tabs" role="tablist" aria-label="${h(st.name)}">${st.of.map(folder).map((x) => `<a class="ds-tab" role="tab" aria-selected="${x.id === fid}" href="#/f/${x.id}" data-act="stack-tab" data-id="${x.id}">${h(x.name)}<span class="tab__n num">${filesIn(x.id).length}</span></a>`).join('')}</div>`;
  const groupTabs = (fid, inner) => `<div class="ds-tabs ${inner ? 'ds-tabs--minimal grp__tabs' : 'ds-tabs--underline kit__tabs'}" role="tablist" aria-label="What is in ${h(folder(fid).name)}">${[['all', 'All'], ...GROUPS[fid]].map(([id, n]) => { const c = id === 'all' ? filesIn(fid).length : filesIn(fid).filter((x) => groupOf(x) === id).length; return `<button type="button" class="ds-tab" role="tab" aria-selected="${S.ui.grp === id}" data-act="grp" data-id="${id}">${n}<span class="tab__n num">${c}</span></button>`; }).join('')}${folder(fid).process ? `<button type="button" class="ds-tab" role="tab" aria-selected="${S.ui.grp === 'proc'}" data-act="grp" data-id="proc">Processing</button>` : ''}</div>`;
  function listOf(id) {
    return filesIn(id).filter((x) => !GROUPS[id] || S.ui.grp === 'all' || groupOf(x) === S.ui.grp).sort((a, b) => (S.ui.sort === 'name' ? a.name.localeCompare(b.name) : (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.added - a.added));   // a pinned file (read this first) stays at the top
  }
  /* ================= what the AI reads ================= */
  const useOf = (id) => S.use[id] || 'ai';
  const appliesName = (id) => (!id || id === 'all' ? 'Whole brand' : folder(id).name);
  // Whether Claude and ChatGPT read a file, and why not when they don't
  function aiOf(x) {
    if (x.kind === 'readme') return useOf(x.folder) === 'ai' ? ['ok', 'Reads it before the folder'] : ['skip', 'Skips it: the folder is search only'];
    if (x.rights === 'no-ai') return ['skip', 'Skips it: licensed, not for AI use'];
    if (useOf(x.folder) === 'search') return ['skip', 'Skips it: the folder is search only'];
    if (x.status === 'waiting' || x.status === 'pending') return ['wait', 'Skips it until it is approved in your dashboard'];
    if (x.proc && x.proc !== 'processed') return ['skip', x.proc === 'processing' ? 'Reading it now…' : 'Skips it: nothing to read'];
    if (x.draft) return ['ok', `Reads v${x.ver}. Draft v${x.draft.ver} waits`];
    return ['ok', x.ver ? `Reads v${x.ver}` : 'Reads it'];
  }
  const block = (title, n, body, sub) => `<section class="att__sec"><h2>${title}${n != null ? `<span class="tab__n">${n}</span>` : ''}</h2>${sub ? `<p class="att__sub">${sub}</p>` : ''}${body}</section>`;
  const segs = (act, cur, items, label) => `<div class="ds-tabs ds-tabs--underline att__tabs" role="tablist" aria-label="${label}">${items.map(([id, n, c]) => `<button type="button" class="ds-tab" role="tab" aria-selected="${cur === id}" data-act="${act}" data-id="${id}">${n}${c != null ? `<span class="tab__n">${c}</span>` : ''}</button>`).join('')}</div>`;
  const radioMenu = (items, cur, act, key, cls = '') => `<div class="ds-menu pop ${cls}" role="menu">${items.map(([id, n, s]) => `<button type="button" class="ds-menu__item ${id === cur ? 'is-selected' : ''}" role="menuitemradio" aria-checked="${id === cur}" data-act="${act}" data-id="${key ? key + '|' : ''}${id}">${s ? `<span class="who"><span>${n}</span><span class="xs muted">${s}</span></span>` : `<span>${n}</span>`}${id === cur ? ic('tick') : ''}</button>`).join('')}</div>`;
  // A rule applies to the whole brand or to one folder
  function appliesBtn(key, cur) {
    const open = S.ui.menu === 'ap:' + key;
    const opts = [['all', 'Whole brand'], ...BRAND_FOLDERS.filter((f) => f.id !== 'playbook').map((f) => [f.id, f.name])];
    return `<div class="has-pop">${btn(appliesName(cur), { kind: 'tertiary', size: 'sm', after: 'chev', act: 'menu', id: 'ap:' + key, attrs: `aria-expanded="${open}" aria-haspopup="menu" aria-label="Applies to: ${appliesName(cur)}"` })}${open ? radioMenu(opts, cur || 'all', 'applies', key) : ''}</div>`;
  }
  // A folder is read by the AI, or kept for people to search
  function useChip(f) {
    if (f.id === 'playbook' || f.id === 'brand-kit' || f.by) return '';   // always read first, or set up by ShopOS
    const u = useOf(f.id), open = S.ui.menu === 'use';
    return `<div class="has-pop fhead__use">${btn(u === 'search' ? 'Search only' : 'Claude and ChatGPT read this', { kind: 'tertiary', size: 'sm', icon: u === 'search' ? 'search' : 'eye', after: 'chev', act: 'menu', id: 'use', attrs: `aria-expanded="${open}" aria-haspopup="menu"` })}${open ? radioMenu([['ai', 'Claude and ChatGPT read it', 'They load it when they make something.'], ['search', 'Search only', 'People can search it. The AI doesn’t load it.']], u, 'use', '', 'usemenu') : ''}</div>`;
  }
  // Every folder opens with its README: what goes in it and how the AI uses it
  // The Warehouse's plugin link: paste it into Claude or ChatGPT and they get the whole Warehouse.
  const pluginLink = () => `https://mcp.shopos.ai/warehouse/${WH.BRAND.whId}`;

  // What sits on top of a file in the drawer. Nothing here is a queue to work through: anything that needs a decision
  // (a draft, a picture added through Claude) is decided in the brand's own dashboard, so the note points there.
  const dashLink = () => (mainDash() ? btn('Check your dashboard', { size: 'sm', act: 'dash-open', after: 'out' }) : '');
  function approval(x) {
    const note = (kind, text, acts) => `<div class="note note--${kind}"><p>${text}</p>${acts ? `<div class="note__acts">${acts}</div>` : ''}</div>`;
    let out = '';
    if (x.draft) out += note('info', `<b>Draft v${x.draft.ver} saved by ${h(x.draft.by)}.</b> Claude and ChatGPT read v${x.ver} until the draft is approved in your dashboard.`, dashLink());
    if (x.status === 'waiting' || x.status === 'pending') out += note('info', `<b>Not in use yet.</b> ${h(x.source || 'Added by the team')}. Claude and ChatGPT skip it until it is approved in your dashboard.`, dashLink());
    if (x.proc === 'failed') out += note('error', `<b>The AI couldn’t read this review.</b> There’s no text in it, only a ${x.text === 'Voice note' ? 'voice note' : 'photo'}.`, btn('Try again', { size: 'sm', icon: 'sync', act: 'proc-retry', id: x.id }));
    if (x.rights === 'no-ai') out += note('info', '<b>Licensed photo.</b> Kept here for people. Claude and ChatGPT never get it.');
    if (x.group === 'rule' && x.ver) out += `<div class="rulebar"><span class="muted">Applies to</span>${appliesBtn(x.id, x.applies)}</div>`;
    return out;
  }
  function trashFile(x, msg) {
    const i = S.files.indexOf(x);
    S.files.splice(i, 1);
    const t = { id: 't' + Date.now(), name: x.name, kind: x.folder === 'playbook' ? (x.group === 'note' ? 'Note' : 'Rule') : 'File', when: 'Today', by: 'You', to: x.folder, file: x };
    S.trash.unshift(t);
    S.ui.menu = null;
    toast(msg || `Deleted ${x.name}`, { label: 'Undo', fn: () => { S.files.splice(i, 0, x); S.trash = S.trash.filter((y) => y !== t); } });
  }

  /* ================= what the AI sees ================= */
  // In the order Claude and ChatGPT read them. A folder scope adds that folder and the rules set to it.
  function reads(scope) {
    const ok = (x) => aiOf(x)[0] === 'ok';
    const rules = S.files.filter((x) => x.folder === 'playbook' && x.kind !== 'readme' && ok(x));
    const g = [
      ['Read this first', rules.filter((x) => x.pin), 'Full text'],
      ['Rules', rules.filter((x) => x.group === 'rule' && !x.pin && (!x.applies || x.applies === 'all' || x.applies === scope)), 'Full text'],
      ['Voice', rules.filter((x) => x.group === 'voice'), 'Full text'],
      ['Notes', rules.filter((x) => x.group === 'note'), 'Full text'],
      ['Brand kit', filesIn('brand-kit').filter(ok), 'Full text'],
      ['Good and bad examples', S.files.filter((x) => ok(x) && (x.tags.includes('good example') || x.tags.includes('bad example'))), 'Listed'],
      ['Moodboards', filesIn('inspiration').filter((x) => x.kind === 'board'), 'Listed'],
      ['READMEs', S.files.filter((x) => x.kind === 'readme' && ok(x)), 'Listed'],
    ];
    if (scope !== 'all' && !['playbook', 'brand-kit'].includes(scope)) g.push([folder(scope).name, filesIn(scope).filter(ok), 'Listed']);
    return g.filter((x) => x[1].length);
  }
  function skips() {
    return [
      ['Search-only folders', S.files.filter((x) => x.kind !== 'readme' && useOf(x.folder) === 'search'), 'People can search them. The AI doesn’t load them.'],
      ['Not approved yet', S.files.filter((x) => x.status === 'waiting' || x.status === 'pending'), 'Added through Claude, or new and not approved.'],
      ['Drafts', S.files.filter((x) => x.draft).map((x) => ({ name: `${x.name} v${x.draft.ver}` })), 'It reads the approved version until the draft is approved.'],
      ['Licensed, not for AI use', S.files.filter((x) => x.rights === 'no-ai'), 'Kept for people only.'],
      ['Reviews with nothing to read', S.files.filter((x) => x.proc === 'failed' || x.proc === 'skipped'), 'No text in them.'],
      ['Trash', S.trash, 'Never.'],
    ].filter((x) => x[1].length);
  }
  const names = (list) => list.slice(0, 3).map((x) => x.name).join(', ') + (list.length > 3 ? `, and ${list.length - 3} more` : '');
  const kb = (list) => list.reduce((a, x) => a + (x.text || x.name).length, 0) / 1024;
  function viewAI(r) {
    const u = S.ui, tab = r.a;
    const tabs = `<div class="ds-tabs ds-tabs--underline kit__tabs" role="tablist" aria-label="What the AI sees">${[['now', 'Now'], ['history', 'History']].map(([id, n]) => `<a class="ds-tab" role="tab" aria-selected="${tab === id}" href="#/ai/${id}">${n}</a>`).join('')}</div>`;
    let body;
    if (tab === 'now') {
      const g = reads(u.scope), sk = skips();
      const full = g.filter((x) => x[2] === 'Full text').reduce((a, x) => a + kb(x[1]), 0);
      const open = u.menu === 'scope';
      const opts = [['all', 'Whole brand', 'What a tool gets when it asks for the brand.'], ...WH.FOLDERS.map((f) => [f.id, f.name, 'When a tool asks for this folder.'])];
      body = `<div class="aibar">
          <div class="has-pop">${btn(u.scope === 'all' ? 'Whole brand' : `When a tool asks for ${folder(u.scope).name}`, { after: 'chev', act: 'menu', id: 'scope', attrs: `aria-expanded="${open}" aria-haspopup="menu"` })}${open ? radioMenu(opts, u.scope, 'scope', '', 'scopemenu') : ''}</div>
          ${btn('Show the exact input', { icon: 'code', act: 'modal', id: 'ai-input' })}</div>
        <div class="meter"><div class="meter__top"><span>Text it reads in full</span><span class="num">${full.toFixed(1)} of 48 KB</span></div><span class="meter__bar"><i style="width:${Math.max(2, (full / 48) * 100)}%"></i></span><p class="xs muted">Past 48 KB the AI cuts the last rules short. Pictures are listed by name and opened only when needed.</p></div>
        ${block('It reads', g.reduce((a, x) => a + x[1].length, 0), `<ol class="alist rg">${g.map(([n, list, mode], i) => `<li class="arow"><span class="rg__n num">${i + 1}</span><span class="arow__t"><span class="strong">${h(n)} <span class="tab__n">${list.length}</span></span><span class="xs muted">${h(names(list))}</span></span><span class="ds-tag">${mode}</span></li>`).join('')}</ol>`, 'In this order, every time.')}
        ${block('It skips', sk.reduce((a, x) => a + x[1].length, 0), `<ul class="alist">${sk.map(([n, list, why]) => `<li class="arow"><span class="arow__t"><span class="strong">${h(n)} <span class="tab__n">${list.length}</span></span><span class="xs muted">${h(why)} ${h(names(list))}</span></span></li>`).join('')}</ul>`)}`;
    } else if (r.b) {
      const run = WH.RUNS.find((x) => x.id === r.b);
      const items = run.nothing ? [] : reads('all').flatMap(([n, list]) => list.map((x) => [x, n])).slice(0, run.items);
      body = `<a class="back" href="#/ai/history">${ic('left')}History</a>
        <h2 class="run__h">${h(run.task)}</h2>
        <dl class="meta run__meta"><div><dt>App</dt><dd>${h(run.app)}</dd></div><div><dt>When</dt><dd>${h(run.when)}</dd></div><div><dt>Used</dt><dd>${plural(run.uses, 'time')}</dd></div><div><dt>Read</dt><dd>${run.nothing ? 'Nothing' : plural(items.length, 'item')}</dd></div></dl>
        ${block('Snapshot', null, `<p class="att__sub">A copy of exactly what it read, kept so you can check an answer later.</p>${copyRow(run.snap)}`)}
        ${run.nothing ? '<div class="note note--info"><p><b>It read nothing.</b> The tool asked for Competitors, which is search only.</p></div>' : block('What it read', items.length, `<div class="tablewrap"><table class="ftable"><thead><tr><th>Item</th><th>Kind</th><th>Read</th><th>Now</th></tr></thead><tbody>${items.map(([x, n]) => `<tr><td>${h(x.name)}</td><td>${h(n)}</td><td>${x.ver ? 'v' + x.ver : 'Yes'}</td><td>${x.draft ? `v${x.draft.ver} waiting` : 'Same'}</td></tr>`).join('')}</tbody></table></div>`)}`;
    } else {
      body = `<ul class="alist">${WH.RUNS.map((x) => `<li><a class="prow" href="#/ai/history/${x.id}"><span class="member__mark">${appMark(x.app === 'ChatGPT' ? 'chatgpt' : x.app === 'Codex' ? 'codex' : x.app === 'Claude Code' ? 'claude-code' : 'claude')}</span><span class="prow__t"><span class="strong">${h(x.task)}</span><span class="xs muted">${h(x.app)} · ${h(x.when)} · used ${plural(x.uses, 'time')}</span></span>${x.nothing ? '<span class="ds-tag">Read nothing</span>' : `<span class="xs muted num hide-sm">${x.items} items</span>`}${ic('right')}</a></li>`).join('')}</ul>`;
    }
    return `<main class="page">
      <div class="fhead${A('view', 'enter')}"><div class="fhead__text"><h1>What the AI sees</h1><p>Exactly what Claude and ChatGPT read about ${h(S.brand.name)}, and what they leave out.</p></div></div>
      ${tabs}<div class="att${A('grid', ' ds-appear')}">${body}</div></main>`;
  }
  function aiInput() {
    return reads(S.ui.scope).map(([n, list, mode]) => `## ${n}\n` + list.map((x) => (mode === 'Full text' && x.text ? x.text.replace(/^# .*\n+/, '') : `- ${x.name}${x.tags.length ? ' (' + x.tags.join(', ') + ')' : ''}`)).join('\n')).join('\n\n');
  }

  /* ================= trash ================= */
  const goesTo = (t) => folder(t.to).name;
  function viewTrash() {
    const u = S.ui;
    const K = ['Rule', 'Note', 'File'].filter((k) => S.trash.some((t) => t.kind === k));
    const list = S.trash.filter((t) => u.tr === 'all' || t.kind === u.tr);
    return `<main class="page">
      <div class="fhead${A('view', 'enter')}"><div class="fhead__text"><h1>Trash</h1><p>Claude and ChatGPT never read what is here. It’s deleted for good after 30 days.</p></div></div>
      ${S.trash.length ? segs('tr', u.tr, [['all', 'All', S.trash.length], ...K.map((k) => [k, k + 's', S.trash.filter((t) => t.kind === k).length])], 'Kind') : ''}
      <div class="att${A('grid', ' ds-appear')}">${list.length ? `<ul class="alist">${list.map((t) => `<li class="arow"><span class="arow__t"><span class="strong arow__n">${h(t.name)}</span><span class="xs muted">${t.kind} · deleted ${h(t.when)} by ${h(t.by)} · goes back to ${h(goesTo(t))}</span></span><span class="arow__acts">${btn('Restore', { size: 'sm', icon: 'restore', act: 'restore', id: t.id })}</span></li>`).join('')}</ul>` : '<p class="none">The Trash is empty.</p>'}</div>
    </main>`;
  }

  /* ================= a folder the AI processes: Customer reviews ================= */
  function procPanel() {
    const rv = filesIn('reviews').filter((x) => x.kind === 'review');
    const n = (s) => rv.filter((x) => x.proc === s).length;
    const p = S.proc;
    const FIELDS = [['sentiment', 'One of', 'positive, neutral, negative'], ['issue', 'One of', 'late_delivery, wrong_order, cold_food, other, none'], ['reply', 'Yes or no', 'Should someone reply?']];
    return `<div class="att proc${A('grid', ' ds-appear')}">
      <div class="proc__state"><span class="dot${p.on ? ' is-on' : ''}"></span><b>${p.on ? 'On' : 'Paused'}</b><span class="muted">${p.on ? 'The AI reads each new review within a minute.' : 'New reviews wait here unread.'}</span></div>
      <div><div class="stats">${[['Read', n('processed')], ['Reading', n('processing')], ['Skipped', n('skipped')], ['Failed', n('failed')]].map(([l, v]) => `<div class="stat"><b class="num">${v}</b><span>${l}</span></div>`).join('')}</div><p class="xs muted stats__note">Last 24 hours</p></div>
      ${block('What the AI pulls from each review', null, `<div class="doc"><p>${h(p.text)}</p></div>
        <div class="tablewrap"><table class="ftable"><thead><tr><th>Tag</th><th>Kind</th><th>Values</th></tr></thead><tbody>${FIELDS.map(([a, b, c]) => `<tr><td><code>${a}</code></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>
        <div class="set__acts">${btn('Edit the instructions', { icon: 'edit', act: 'proc-edit' })}</div>`)}
      ${block('Daily report', null, '<p class="muted">Every day at 18:00, filed under Daily reports. It says what changed and which reviews need a reply.</p>')}
      ${block('Spend', null, '<dl class="meta"><div><dt>This month</dt><dd>412 credits</dd></div><div><dt>Each review</dt><dd>About 2 credits</dd></div></dl>')}
      ${block('Changes', null, `<ul class="alist">${S.procLog.map(([v, w, d]) => `<li class="crow"><span class="ds-tag">${v}</span><span class="grow">${h(w)}</span><span class="xs muted num">${d}</span></li>`).join('')}</ul>`)}
    </div>`;
  }

  /* ================= settings: people, the Warehouse, apps, your account ================= */
  function viewSettings(r) {
    const u = S.ui, t = r.a;
    const sec = (title, body, n) => `<section class="set__sec"><h2>${title}${n != null ? `<span class="tab__n">${n}</span>` : ''}</h2>${body}</section>`;
    const roleMenu = (id, cur, act, extra = '') => `<div class="ds-menu pop pop--right" role="menu">${['editor', 'viewer'].map((k) => `<button type="button" class="ds-menu__item ${cur === k ? 'is-selected' : ''}" role="menuitemradio" aria-checked="${cur === k}" data-act="${act}" data-id="${id ? id + ':' : ''}${k}"><span>${WH.ROLES[k]}</span>${cur === k ? ic('tick') : ''}</button>`).join('')}${extra}</div>`;
    const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');
    const person = (p) => {
      const open = u.menu === 'm:' + p.id;
      const more = p.invited
        ? `<hr class="ds-menu__divider"><button type="button" class="ds-menu__item" role="menuitem" data-act="m-resend" data-id="${p.id}">${ic('send')}<span>Send the invite again</span></button><button type="button" class="ds-menu__item is-danger" role="menuitem" data-act="m-remove" data-id="${p.id}">${ic('x')}<span>Cancel the invite</span></button>`
        : `<hr class="ds-menu__divider"><button type="button" class="ds-menu__item is-danger" role="menuitem" data-act="m-remove" data-id="${p.id}">${ic('trash')}<span>Remove from the Warehouse</span></button>`;
      return `<li class="member${p.isNew ? ' is-new' : ''}${open ? ' is-menu' : ''}">
        <span class="ds-avatar ds-avatar--sm ds-avatar--square" aria-hidden="true">${p.name ? h(initials(p.name)) : ic('mail')}</span>
        <span class="who"><span class="strong member__n">${h(p.name || p.email)}</span>${p.name ? `<span class="xs muted member__e">${h(p.email)}</span>` : ''}</span>
        ${p.you ? '<span class="ds-tag">You</span>' : p.invited ? '<span class="ds-tag">Invited</span>' : ''}
        ${p.role === 'owner' ? '<span class="member__role">Owner</span>' : `<div class="has-pop">${btn(WH.ROLES[p.role], { kind: 'tertiary', size: 'sm', after: 'chev', act: 'menu', id: 'm:' + p.id, attrs: `aria-expanded="${open}" aria-haspopup="menu" aria-label="${h(p.name || p.email)}: ${WH.ROLES[p.role]}"` })}${open ? roleMenu(p.id, p.role, 'm-role', more) : ''}</div>`}</li>`;
    };
    const body = {
      people: () => `${sec('Invite someone', `<form class="invite" novalidate>
          ${field('Email', 'inv', { bind: 'ui.inv', value: u.inv, type: 'email', mode: 'email', ph: 'name@brand.com', icon: 'mail', enter: 'invite-send' })}
          <div class="has-pop">${btn(WH.ROLES[u.invRole], { size: 'lg', after: 'chev', act: 'menu', id: 'inv-role', attrs: `aria-expanded="${u.menu === 'inv-role'}" aria-haspopup="menu" aria-label="They ${WH.ROLES[u.invRole].toLowerCase()}"` })}${u.menu === 'inv-role' ? roleMenu('', u.invRole, 'inv-role') : ''}</div>
          ${btn('Send invite', { kind: 'primary', size: 'lg', icon: 'invite', act: 'invite-send' })}</form>`)}
        ${sec('People', `<ul class="members">${S.team.map(person).join('')}</ul>`, S.team.length)}`,
      warehouse: () => `${sec('Brand name', `<form class="invite" novalidate>${field('Brand name', 'wname', { bind: 'ui.wname', value: u.wname, enter: 'wname-save', auto: 'organization' })}${btn('Save', { kind: 'primary', size: 'lg', act: 'wname-save' })}</form>`)}
        ${sec('Warehouse ID', copyRow(S.brand.whId))}
        ${sec('Import', `<p class="set__val">Bring in what ${h(S.brand.name)} keeps elsewhere. You choose what Warehouse can see.</p>${impList()}`)}
        ${sec('What we read', `<dl class="meta">${[['Website', S.brand.website], ['Instagram', S.brand.instagram], ['YouTube', S.brand.youtube], ['Meta ad library', S.brand.ads]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v ? h(v) : '<span class="muted">Not added</span>'}</dd></div>`).join('')}</dl>
          <div class="set__acts">${btn('Read the brand again', { icon: 'sync', act: 'setup-again' })}</div>`)}
        <div class="set__acts">${btn('Delete this Warehouse', { icon: 'trash', act: 'modal', id: 'wh-delete', cls: 'ds-btn--destructive' })}</div>`,
      apps: () => `${sec('Apps that read this Warehouse', `<ul class="members">${Object.keys(ALL).map((id) => `<li class="member">
          <span class="member__mark">${appMark(id)}</span>
          <span class="who"><span class="strong member__n">${ALL[id]}</span>${on(id) ? '<span class="xs muted">Last used today</span>' : ''}</span>
          ${on(id) ? `<span class="member__on"><span class="connstate__ic is-ok">${ic('tick')}</span>Connected</span>${btn('Disconnect', { size: 'sm', act: 'app-off', id })}` : btn('Connect', { size: 'sm', icon: 'plug', act: 'connect-open', id })}</li>`).join('')}</ul>`)}
        ${sec('What your AI can do', `<p class="set__val">You’re an owner, so an app you connect can do all of this. For people who can view, it can only read and search.</p><ul class="can">${[['tick', 'Read every folder, except search-only folders and the Trash'], ['tick', 'Search everything, search-only folders too'], ['tick', 'Suggest rules and notes. You approve them in your dashboard.'], ['tick', 'Add pictures and files.'], ['x', 'Delete anything, or change a rule without you']].map(([i, t]) => `<li class="can__${i}">${ic(i)}<span>${t}</span></li>`).join('')}</ul>`)}
        ${sec('Daily limit', `<p class="set__val">Processing and connected apps can spend ${S.limit ? `up to <b>${S.limit.toLocaleString('en')} credits</b> a day. Past that, they stop until tomorrow.` : '<b>any amount</b> each day.'}</p><div class="set__acts"><div class="has-pop">${btn('Change the limit', { after: 'chev', act: 'menu', id: 'limit', attrs: `aria-expanded="${u.menu === 'limit'}" aria-haspopup="menu"` })}${u.menu === 'limit' ? radioMenu([[100, '100 credits'], [500, '500 credits'], [1000, '1,000 credits'], [0, 'No limit']], S.limit, 'limit') : ''}</div></div>`)}`,
      account: () => `${sec('Your name', `<form class="invite" novalidate>${field('Name', 'uname', { bind: 'ui.uname', value: u.uname, enter: 'uname-save', auto: 'name' })}${btn('Save', { kind: 'primary', size: 'lg', act: 'uname-save' })}</form>`)}
        ${sec('Email', `<p class="set__val">${h(WH.USER.email)}</p>`)}
        ${sec('Appearance', `<div class="ds-tabs ds-tabs--border ds-tabs--md set__seg" role="radiogroup" aria-label="Appearance">${[['light', 'sun', 'Light'], ['dark', 'moon', 'Dark'], ['system', 'monitor', 'System']].map(([id, icon, n]) => `<button type="button" class="ds-tab" role="radio" aria-checked="${S.theme === id}" aria-selected="${S.theme === id}" data-act="theme-set" data-id="${id}">${ic(icon)}<span>${n}</span></button>`).join('')}</div>`)}
        <div class="set__acts">${btn('Sign out', { icon: 'logout', act: 'signout', cls: 'ds-btn--destructive' })}</div>`,
    }[t]();
    return `<main class="page"><div class="narrow">
      <a class="back" href="#/" data-act="home">${ic('left')}Warehouse</a>
      <div class="fhead${A('view', 'enter')}"><div class="fhead__text"><h1>Settings</h1></div></div>
      <div class="ds-tabs ds-tabs--underline kit__tabs" role="tablist" aria-label="Settings">${SET.map(([id, n]) => `<button type="button" class="ds-tab" role="tab" aria-selected="${t === id}" data-act="set-tab" data-id="${id}">${n}</button>`).join('')}</div>
      <div class="set${A('set', ' is-step')}">${body}</div>
    </div></main>`;
  }
  // Everything you can do with one file. The same list sits under a tile's "more" button and in the drawer.
  const skelTiles = (n) => Array.from({ length: n }, () => '<div class="tile" aria-hidden="true"><span class="tile__pic skel"></span><span class="skel skel--line skel--name"></span><span class="skel skel--line"></span></div>').join('');
  function fileMenu(x, cls = '') {
    const it = (icon, label, act, cls = '') => `<button type="button" class="ds-menu__item ${cls}" role="menuitem" data-act="${act}" data-id="${x.id}">${ic(icon)}<span>${label}</span></button>`;
    return `<div class="ds-menu pop filemenu ${cls}" role="menu" aria-label="Actions for ${h(x.name)}">
      ${it('info', 'Open details', 'open-file')}
      ${it(x.kind === 'link' ? 'globe' : 'download', x.kind === 'link' ? 'Open the site' : 'Download', 'download')}
      ${it('link', 'Copy link', 'copy-link')}
      ${it('edit', 'Rename', 'rename')}
      ${it('move', 'Move to a folder', 'move-open')}
      <hr class="ds-menu__divider">
      ${it('trash', 'Delete', 'delete-file', 'is-danger')}</div>`;
  }
  // Rules as a table. A row opens the rule in the drawer; its ••• holds the same actions as a tile's.
  function rulesTable(list, cur) {
    const title = (x) => ((x.text || '').split('\n')[0] || x.name).replace(/^#+\s*/, '');
    const state = (x) => (x.draft ? ['gray', `Draft v${x.draft.ver} saved`] : x.status === 'pending' ? ['gray', 'Not in use yet'] : x.group === 'note' ? ['gray', 'Note'] : ['success', 'Approved']);
    return `<div class="rtable${A('grid', ' ds-appear')}" role="table" aria-label="Rules">
      <div class="rt__row rt__head" role="row"><span role="columnheader">Rule</span><span role="columnheader" class="rt__sm">Applies to</span><span role="columnheader" class="rt__sm">Version</span><span role="columnheader">Status</span><span role="columnheader" class="rt__sm">Updated</span><span></span></div>
      ${list.map((x) => { const open = S.ui.menu === 'row:' + x.id; const [k, t] = state(x); return `<div class="rt__row${x.id === cur ? ' is-on' : ''}${x.isNew ? ' is-new' : ''}${open ? ' is-menu' : ''}" role="row">
        <button type="button" class="rt__open" data-act="open-file" data-id="${x.id}"><span class="rt__ic">${ic(x.pin ? 'md' : 'doc')}</span><span class="rt__t"><span class="strong rt__n">${h(title(x))}</span><span class="xs muted rt__f">${h(x.name)}</span></span></button>
        <span class="rt__sm muted" role="cell">${x.group === 'note' ? '—' : h(appliesName(x.applies))}</span>
        <span class="rt__sm muted num" role="cell">${x.ver ? 'v' + x.ver : '—'}</span>
        <span role="cell"><span class="ds-badge ds-badge--${k}">${t}</span></span>
        <span class="rt__sm muted" role="cell">${ago(x.added)}</span>
        <div class="has-pop">${iconbtn('more', `Actions for ${x.name}`, 'menu', `data-id="row:${x.id}" aria-expanded="${open}" aria-haspopup="menu"`)}${open ? fileMenu(x, 'pop--right' + (S.ui.menuUp ? ' pop--up' : '')) : ''}</div></div>`; }).join('')}
    </div>`;
  }
  // The four ShopOS folders as tables, the way Rules is: a row opens the item in the drawer, its ••• holds the rest.
  // Each kind shows what matters about it: a skill when it changed, a routine when it runs, a dashboard where it
  // lives, a workflow its steps.
  const SHOP_COLS = {
    skill: [['Skill'], ['Updated', 'sm']],
    routine: [['Routine'], ['Runs', 'sm'], ['Last run', 'sm'], ['Next run']],
    dashboard: [['Dashboard'], ['Where', 'sm'], ['Open']],
    workflow: [['Workflow'], ['Steps', 'sm']],
  };
  function shopMenu(x, cls = '') {
    const it = (icon, label, act, c = '') => `<button type="button" class="ds-menu__item ${c}" role="menuitem" data-act="${act}" data-id="${x.id}">${ic(icon)}<span>${label}</span></button>`;
    return `<div class="ds-menu pop filemenu ${cls}" role="menu" aria-label="Actions for ${h(x.name)}">
      ${it('info', 'Open details', 'open-file')}
      ${x.kind === 'dashboard' ? it('out', 'Open the dashboard', 'dash-open') : ''}
      ${it('edit', 'Edit', 'shop-edit')}
      ${it('link', 'Copy link', 'copy-link')}
      <hr class="ds-menu__divider">
      ${it('trash', 'Delete', 'delete-file', 'is-danger')}</div>`;
  }
  function shopTable(f, list, cur) {
    const cols = SHOP_COLS[f.kind];
    const cell = (x) => {
      if (x.kind === 'skill') return [`<span class="rt__sm muted" role="cell">${ago(x.added)}</span>`];
      if (x.kind === 'routine') return [`<span class="rt__sm" role="cell">${h(schedText(x.sched))}</span>`, `<span class="rt__sm muted" role="cell">${when(runAt(x.sched, -1))}</span>`, `<span role="cell" class="rt__next">${when(runAt(x.sched, 1))}</span>`];
      if (x.kind === 'dashboard') return [`<span class="rt__sm muted" role="cell">${h(x.tool)}</span>`, `<span role="cell">${btn('Open', { size: 'sm', act: 'dash-open', id: x.id, after: 'out', attrs: `aria-label="Open ${h(x.name)} in ${h(x.tool)}"` })}</span>`];
      return [`<span class="rt__sm rt__steps" role="cell"><b>${plural(x.steps.length, 'step')}:</b> ${h(x.steps.join(', '))}</span>`];
    };
    return `<div class="rtable rtable--shop rtable--${f.kind}${A('grid', ' ds-appear')}" role="table" aria-label="${h(f.name)}">
      <div class="rt__row rt__head" role="row">${cols.map(([n, c]) => `<span role="columnheader" class="${c === 'sm' ? 'rt__sm' : ''}">${n}</span>`).join('')}<span role="columnheader"><span class="ds-sr-only">Actions</span></span></div>
      ${list.map((x) => { const open = S.ui.menu === 'row:' + x.id; return `<div class="rt__row${x.id === cur ? ' is-on' : ''}${x.isNew ? ' is-new' : ''}${open ? ' is-menu' : ''}" role="row">
        <span role="cell" class="rt__main"><button type="button" class="rt__open" data-act="open-file" data-id="${x.id}"><span class="rt__ic">${ic(f.icon)}</span><span class="rt__t"><span class="strong rt__n">${h(x.name)}</span><span class="rt__f">${h(x.desc)}</span></span></button></span>
        ${cell(x).map((c, k) => c.replace('role="cell"', `role="cell" data-l="${cols[k + 1][0]}"`)).join('')}
        <span role="cell"><div class="has-pop">${iconbtn('more', `Actions for ${x.name}`, 'menu', `data-id="row:${x.id}" aria-expanded="${open}" aria-haspopup="menu"`)}${open ? shopMenu(x, 'pop--right' + (S.ui.menuUp ? ' pop--up' : '')) : ''}</div></span></div>`; }).join('')}
    </div>`;
  }
  // One mark on a picture, at most: an ad that won, or an example of what good (or bad) looks like.
  const PROC = { processing: ['brand', 'Reading…'], failed: ['error', 'Failed'], skipped: ['gray', 'Skipped'] };
  const SENT = { positive: ['success', 'Positive'], negative: ['error', 'Negative'], neutral: ['gray', 'Neutral'] };
  const badge = (x) => {
    const b = x.status === 'waiting' || x.status === 'pending' ? ['gray', 'Not in use yet'] : x.draft ? ['gray', `Draft v${x.draft.ver}`] : x.rights === 'no-ai' ? ['gray', 'No AI use'] : PROC[x.proc] || (x.fields && SENT[x.fields.sentiment]) || (x.tags.includes('winner') ? ['success', 'Winner'] : x.tags.includes('good example') ? ['success', 'Good example'] : x.tags.includes('bad example') ? ['error', 'Bad example'] : null);
    return b ? `<span class="ds-badge ds-badge--${b[0]} tile__badge">${b[1]}</span>` : '';
  };
  function tile(x, i, on) {
    const busy = x.state === 'up';
    const open = S.ui.menu === 'tile:' + x.id;
    return `<div class="tile${on ? ' is-on' : ''}${busy ? ' is-up' : ''}${x.isNew ? ' is-new' : ''}${open ? ' is-menu' : ''}" style="--i:${Math.min(i, 18)}">
      <button type="button" class="tile__open" data-act="open-file" data-id="${x.id}" ${busy ? 'aria-busy="true"' : ''}>
        <span class="tile__pic${busy ? ' skel' : ''}">${busy ? '' : thumb(x) + badge(x)}${x.isNew ? `<span class="tile__ok">${ic('tick')}</span>` : ''}</span>
        <span class="tile__name">${h(x.name)}</span>${busy ? '<span class="skel skel--line"></span>' : `<span class="tile__meta">${h(metaOf(x))}</span>`}</button>
      ${busy ? '' : `<div class="has-pop tile__more">${iconbtn('more', `Actions for ${x.name}`, 'menu', `data-id="tile:${x.id}" aria-expanded="${open}" aria-haspopup="menu"`)}${open ? fileMenu(x, (S.ui.menuFlip ? 'filemenu--' + S.ui.menuFlip : '') + (S.ui.menuUp ? ' pop--up' : '')) : ''}</div>`}</div>`;
  }
  // Brand kit has tabs: its files, then its colours, type and logo, and what pictures are made with
  // (characters, poses, backgrounds), each on its own.
  const KIT = [['files', 'Files'], ['identity', 'Identity'], ['website', 'Website'], ['colours', 'Colours'], ['type', 'Type'], ['logo', 'Logo'], ['characters', 'Characters'], ['poses', 'Poses'], ['backgrounds', 'Backgrounds']];
  const kitTabs = () => `<div class="ds-tabs ds-tabs--underline kit__tabs" role="tablist" aria-label="Brand kit">${KIT.map(([id, n]) => `<button type="button" class="ds-tab" role="tab" aria-selected="${S.ui.kit === id}" data-act="kit" data-id="${id}">${n}</button>`).join('')}</div>`;
  // Brand kit › Website: the recording and the page screenshots every read leaves behind
  function sitePanel() {
    const site = S.files.filter((x) => x.website), rec = site.find((x) => x.kind === 'video');
    const pages = site.filter((x) => x.kind === 'image'), phone = pages.find((x) => x.device === 'phone'), desk = pages.filter((x) => x !== phone);
    const url = h(S.brand.website);
    if (!rec) return '';
    const chip = (t) => `<span class="web__chip">${t}</span>`;   // labels sit on the pictures, not under them
    const shot = (x, cls, label = x.page) => `<button type="button" class="web__shot ${cls}" data-act="open-file" data-id="${x.id}" aria-label="Open the ${h(label)} screenshot"><img src="${h(small(x.img))}" alt="" loading="lazy" decoding="async">${chip(h(label))}</button>`;
    return `<div class="kit kit--web${A('grid', ' ds-appear')}">
      <div class="web">
        <button type="button" class="web__rec" data-act="open-file" data-id="${rec.id}" aria-label="Open the recording of ${url}">
          <video src="${h(rec.src)}" poster="${h(rec.img)}" muted loop playsinline ${REDUCED.matches ? '' : 'autoplay'} preload="metadata" aria-hidden="true" tabindex="-1"></video>
          ${chip('Web')}<span class="web__chip web__chip--end">${ic('play')}${h(rec.duration)}</span>
        </button>
        ${phone ? shot(phone, 'web__phone', 'Phone') : ''}
        <div class="web__pages">${desk.map((x) => shot(x, '')).join('')}</div>
      </div>
      <div class="web__info">
        <h2>The website</h2>
        <p>Recorded and screenshotted on every read, so Claude and ChatGPT watch the real site before they design anything.</p>
        <dl><div><dt>Site</dt><dd>${url}</dd></div><div><dt>Recorded</dt><dd>Dec 8</dd></div><div><dt>Length</dt><dd class="num">${h(rec.duration)}</dd></div><div><dt>Screenshots</dt><dd class="num">${pages.length}</dd></div></dl>
      </div>
    </div>`;
  }

  function kitPanel(list, cur) {
    const b = S.brand;
    if (S.ui.kit === 'website') return sitePanel();
    if (S.ui.kit === 'identity') return `<div class="kit kit--id${A('grid', ' ds-appear')}"><p class="idtext"><b>${h(b.name)}</b> is a wood-fired pizzeria in Bengaluru. Its line is <b>“Proper pizza, properly hot.”</b> It lives at <b>${h(b.website || 'its website')}</b>${b.instagram ? `, posts as <b>${h(b.instagram)}</b> on Instagram` : ''}${b.youtube ? ` and <b>${h(b.youtube)}</b> on YouTube` : ''}.</p><p class="xs muted">Last read from ${h(b.website || 'the website')} on Dec 8.</p><div class="set__acts">${btn('Read the brand again', { icon: 'sync', act: 'setup-again' })}</div></div>`;
    if (S.ui.kit === 'colours') return `<div class="kit kit--colours${A('grid', 'ds-appear-stagger')}">${b.palette.map((c) => `<button type="button" class="swatch ${S.ui.copied === c.hex ? 'is-done' : ''}" data-act="copy" data-id="${c.hex}" title="Copy ${c.hex}"><i style="background:${c.hex}">${S.ui.copied === c.hex ? ic('tick') : ''}</i><b>${h(c.name)}</b><span>${S.ui.copied === c.hex ? 'Copied' : c.hex}</span></button>`).join('')}</div>`;
    if (S.ui.kit === 'type') return `<div class="kit kit--type${A('grid', 'ds-appear-stagger')}">${b.fonts.map((f, i) => `<div class="face"><span class="face__aa ${i ? '' : 'face__aa--serif'}">Aa</span><div><b>${h(f.name)}</b><span>${h(f.use)}</span></div><span class="face__line ${i ? '' : 'face__aa--serif'}">${i ? 'Wood-fired, hand-stretched, delivered hot.' : 'Pizza worth the wait'}</span></div>`).join('')}</div>`;
    if (b[S.ui.kit]) return `<div class="grid${A('grid')}">${b[S.ui.kit].map((x, i) => `<figure class="tile" style="--i:${i}"><span class="tile__pic">${thumb({ img: x.img, kind: 'image' })}</span><figcaption class="tile__name">${h(x.name)}</figcaption><span class="tile__meta">${h(x.use)}</span></figure>`).join('')}</div>`;
    return `<div class="grid${A('grid')}">${list.filter((x) => x.kind === 'logo').map((x, i) => tile(x, i, x.id === cur)).join('')}</div>`;
  }
  // An empty folder: a patch of the wall where cells glitter in the brand colours, waiting for files.
  function glitter() {
    const ink = ['R', 'A', 'Y', 'T', 'P', 'E', 'K'];
    let x = 41; const rnd = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
    return `<span class="glitter" aria-hidden="true">${Array.from({ length: 22 * 7 }, () => { const on = rnd() < 0.42; return `<i${on ? ` class="is-on" style="${((k) => `--c:${WH.INK[k]};--cd:${WH.INK_DARK[k]}`)(ink[Math.floor(rnd() * ink.length)])};animation-delay:-${Math.round(rnd() * 4200)}ms;animation-duration:${2600 + Math.round(rnd() * 2600)}ms"` : ''}></i>`; }).join('')}</span>`;
  }
  function viewFolder(r) {
    const f = folder(r.a), st = stackOf(f.id);   // a folder in a stack: the stack's name and cover, a tab for each of its folders
    const all = filesIn(f.id);
    const list = listOf(f.id);
    const loading = S.ui.loading === f.id;
    const links = f.id === 'inspiration';
    const boards = f.id === 'inspiration';
    // Moodboards has one way in: a new moodboard, which takes uploads, links and pictures from Media itself
    const acts = boards ? btn('New moodboard', { kind: 'primary', icon: 'plus', act: 'board-new' })
      : f.id === 'competitors' ? btn('Add a competitor', { kind: 'primary', icon: 'plus', act: 'comp-new' })
      : f.id === 'playbook' ? btn('Add a rule', { kind: 'primary', icon: 'plus', act: 'rule-new' })
      : f.by ? btn(f.add, { kind: 'primary', icon: 'plus', act: 'shop-new' })
      : btn('Add files', { kind: 'primary', icon: 'upload', act: 'pick' });
    const more = `${f.process ? btn(S.proc.on ? 'Pause' : 'Resume', { icon: S.proc.on ? 'pause' : 'play', act: 'proc-toggle' }) : ''}${links ? btn('Paste a link', { icon: 'link', act: 'modal', id: 'link' }) : ''}`;   // beside the main button on a wide screen; under the title on a phone
    let body;
    if (loading) body = `<div class="grid" role="status" aria-label="Loading ${h(f.name)}">${skelTiles(14)}</div>`;
    else if (!all.length) body = `<div class="empty${A('grid', 'ds-appear')}">
        ${glitter()}
        <h2>Nothing in ${h(f.name)} yet</h2>
        <p>${f.by ? `${h(f.add)} to start.` : f.id === 'inspiration' ? 'Pictures and links for Claude and ChatGPT to follow.' : f.id === 'competitors' ? 'Add a competitor by name and website. We read what they post.' : `Drop files here and they’ll be ready for Claude and ChatGPT straight away.`}</p>
        <div class="row">${acts}</div></div>`;
    else if (S.ui.grp === 'proc') body = procPanel();
    else if (!list.length) body = `<p class="none${A('grid', ' ds-appear')}">Nothing here yet.</p>`;
    else if (f.id === 'playbook') body = rulesTable(list, r.b);
    else if (f.by) body = shopTable(f, list, r.b);
    else body = `<div class="grid${A('grid')}">${list.map((x, i) => tile(x, i, x.id === r.b)).join('')}</div>`;
    return `<main class="page">
      <a class="back" href="#/" data-act="home">${ic('left')}Warehouse</a>
      <div class="fhead${A('view', 'enter')}">
        ${cover(st || f, true)}
        <div class="fhead__text"><h1>${h(st ? st.name : f.name)}</h1><p>${h(f.blurb)}</p>${f.by ? '' : useChip(f)}</div>
        ${all.length || loading ? `<div class="fhead__tools"><div class="fhead__more">
          ${all.length > 10 ? `<div class="has-pop">${iconbtn('filter', 'Sort', 'menu', `data-id="sort" aria-expanded="${S.ui.menu === 'sort'}" aria-haspopup="menu"`)}${S.ui.menu === 'sort' ? `<div class="ds-menu pop pop--right" role="menu"><div class="ds-menu__header">Sort by</div>${[['new', 'Newest first'], ['name', 'Name, A to Z']].map(([id, n]) => `<button type="button" class="ds-menu__item ${S.ui.sort === id ? 'is-selected' : ''}" role="menuitemradio" aria-checked="${S.ui.sort === id}" data-act="sort" data-id="${id}"><span>${n}</span>${S.ui.sort === id ? ic('tick') : ''}</button>`).join('')}</div>` : ''}</div>` : ''}
          ${more}</div>${acts}</div>` : ''}
      </div>
      ${st ? stackTabs(st, f.id) : ''}${f.id === 'brand-kit' && all.length ? kitTabs() : GROUPS[f.id] && all.length && !loading ? groupTabs(f.id, !!st) : ''}
      ${f.id === 'brand-kit' && !loading && all.length && S.ui.kit !== 'files' ? kitPanel(list, r.b) : body}
    </main>`;
  }

  /* ================= a file: the docked drawer ================= */
  // Markdown, the little the Warehouse's documents use: headings, lists, **bold**, `code`, and a block of
  // YAML tokens (a DESIGN.md's front matter) or a fenced block, shown as code
  function md(text) {
    const inl = (t) => h(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const out = [];
    let code = null;
    text.replace(/^---\n([\s\S]*?)\n---\n/, '```\n$1\n```\n').split('\n').forEach((l) => {   // front matter shows as a code block
      if (/^```/.test(l)) { if (code) { out.push(`<pre class="doc__code">${h(code.join('\n'))}</pre>`); code = null; } else code = []; return; }
      if (code) { code.push(l); return; }
      if (/^# /.test(l)) out.push(`<h3>${inl(l.slice(2))}</h3>`);
      else if (/^## /.test(l)) out.push(`<h4>${inl(l.slice(3))}</h4>`);
      else if (/^(- |\d+\. )/.test(l)) out.push(`<p class="li">${inl(l.replace(/^- /, '• '))}</p>`);
      else if (l.trim()) out.push(`<p>${inl(l)}</p>`);
    });
    return out.join('');
  }
  function panel(r) {
    if (r.name === 'home') return S.ui.hub ? hubPanel() : '';
    const x = r.name === 'f' && r.b ? fileById(r.b) : null;
    if (!x) return '';
    const list = listOf(r.a);
    const i = list.findIndex((y) => y.id === x.id);
    const f = folder(x.folder);
    if (shopOf(x.folder)) return shopPanel(x, list, i);
    return `<aside class="drawer" aria-label="File details">
      <div class="drawer__bar">${iconbtn('left', 'Previous file', 'step-file', `data-id="-1" ${i <= 0 ? 'disabled' : ''}`)}${iconbtn('right', 'Next file', 'step-file', `data-id="1" ${i < 0 || i >= list.length - 1 ? 'disabled' : ''}`)}<span class="xs muted num grow">${i >= 0 ? `${i + 1} of ${list.length}` : ''}</span>${iconbtn('x', 'Close', 'close-file')}</div>
      <div class="drawer__body${A('step', 'is-step')}">
        ${x.text ? '' : x.kind === 'board' ? `<div class="board">${x.pics.map((p) => `<img src="${h(small(p))}" alt="" loading="lazy" decoding="async">`).join('')}</div>${(x.links || []).length ? `<div class="board__links">${x.links.map((u) => `<a class="board__ln" href="https://${h(u)}" target="_blank" rel="noopener">${ic('globe')}<span>${h(u)}</span></a>`).join('')}</div>` : ''}` : (x.src ? `<div class="drawer__pic drawer__pic--play"><video src="${h(x.src)}" poster="${h(x.img)}" controls playsinline preload="metadata"></video></div>` : `<div class="drawer__pic drawer__pic--${x.kind}">${thumb(x, true)}</div>`)}
        <div class="drawer__name"><h2>${h(x.name)}</h2>${iconbtn('edit', 'Rename', 'rename', `data-id="${x.id}"`)}</div>
        ${x.tags.length ? `<div class="tags">${x.tags.map((t) => `<span class="ds-tag">${h(t)}</span>`).join('')}</div>` : ''}
        ${approval(x)}
        ${x.kind === 'palette' ? `<div class="swatches swatches--list">${S.brand.palette.map((c) => `<button type="button" class="swatch ${S.ui.copied === c.hex ? 'is-done' : ''}" data-act="copy" data-id="${c.hex}"><i style="background:${c.hex}">${S.ui.copied === c.hex ? ic('tick') : ''}</i><b>${h(c.name)}</b><span>${S.ui.copied === c.hex ? 'Copied' : c.hex}</span></button>`).join('')}</div>` : ''}
        ${x.text ? `<div class="doc">${md(x.text)}</div>` : ''}
        <dl class="meta"><div><dt>Folder</dt><dd>${h(f.name)}</dd></div><div><dt>Kind</dt><dd>${KIND[x.kind]}${x.duration ? ` · ${h(x.duration)}` : ''}</dd></div>${x.roas ? `<div><dt>Return on ad spend</dt><dd>${h(x.roas)}</dd></div>` : ''}${x.mood ? `<div><dt>Mood</dt><dd>${h(x.mood)}</dd></div>` : ''}${x.fields ? [['Feeling', x.fields.sentiment], ['Issue', x.fields.issue.replace('_', ' ')], ['Needs a reply', x.fields.reply === 'yes' ? 'Yes' : 'No']].map(([k, v]) => `<div><dt>${k}</dt><dd>${h(v[0].toUpperCase() + v.slice(1))}</dd></div>`).join('') : ''}${x.kind === 'board' ? '<div><dt>The AI reads</dt><dd>Mood, pose type, palette</dd></div>' : ''}<div><dt>Claude and ChatGPT</dt><dd>${aiOf(x)[1]}</dd></div><div><dt>Size</dt><dd>${h(x.size)}</dd></div><div><dt>Added</dt><dd>${ago(x.added)}</dd></div><div><dt>From</dt><dd>${h(x.source === 'oliopizza.com' ? S.brand.website || x.source : x.source)}</dd></div></dl>
      </div>
      <div class="drawer__foot" role="group" aria-label="Actions for this file">
        ${x.kind === 'readme' ? '' : btn('Move', { icon: 'move', act: 'move-open', id: x.id })}
        ${btn('Copy link', { icon: 'link', act: 'copy-link', id: x.id })}
        ${x.kind === 'readme' ? '' : btn('Delete', { icon: 'trash', act: 'delete-file', id: x.id, cls: 'ds-btn--destructive' })}
        ${btn(x.kind === 'link' ? 'Open the site' : 'Download', { kind: 'primary', icon: x.kind === 'link' ? 'globe' : 'download', act: 'download', id: x.id })}
      </div>
    </aside>`;
  }

  // A ShopOS item in the drawer: what it does, then what matters about its kind, then the usual details
  function shopPanel(x, list, i) {
    const f = folder(x.folder);
    const steps = (x.steps || []).length ? `<section class="dsec"><h3>Steps</h3><ol class="wsteps">${x.steps.map((t, k) => `<li><span class="wsteps__n">${k + 1}</span><span>${h(t)}</span></li>`).join('')}</ol></section>` : '';
    const rows = [['Folder', h(f.name)], ['Kind', KIND[x.kind]]];
    if (x.kind === 'routine') rows.unshift(['Runs', h(schedText(x.sched))], ['Last run', when(runAt(x.sched, -1))], ['Next run', when(runAt(x.sched, 1))]);
    if (x.kind === 'dashboard') rows.unshift(['Where', h(x.tool)], ['Link', `<span class="dlink">${h(x.url)}</span>`]);
    rows.push(['Updated', ago(x.added)], ['From', h(x.source)]);
    return `<aside class="drawer" aria-label="${h(KIND[x.kind])} details">
      <div class="drawer__bar">${iconbtn('left', 'Previous', 'step-file', `data-id="-1" ${i <= 0 ? 'disabled' : ''}`)}${iconbtn('right', 'Next', 'step-file', `data-id="1" ${i < 0 || i >= list.length - 1 ? 'disabled' : ''}`)}<span class="xs muted num grow">${i >= 0 ? `${i + 1} of ${list.length}` : ''}</span>${iconbtn('x', 'Close', 'close-file')}</div>
      <div class="drawer__body${A('step', 'is-step')}">
        <div class="drawer__kind"><span class="rt__ic" aria-hidden="true">${ic(f.icon)}</span><span>${h(f.name)}</span></div>
        <div class="drawer__name"><h2>${h(x.name)}</h2></div>
        <p class="drawer__desc">${h(x.desc)}</p>
        ${steps}
        <dl class="meta">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      </div>
      <div class="drawer__foot" role="group" aria-label="Actions for this ${h(f.one)}">
        ${x.kind === 'dashboard' ? `${btn('Open', { kind: 'primary', after: 'out', act: 'dash-open', id: x.id, attrs: `aria-label="Open ${h(x.name)} in ${h(x.tool)}"` })}${btn('Edit', { icon: 'edit', act: 'shop-edit', id: x.id })}` : `${btn('Edit', { kind: 'primary', icon: 'edit', act: 'shop-edit', id: x.id })}${btn('Copy link', { icon: 'link', act: 'copy-link', id: x.id })}`}
        ${x.kind === 'dashboard' ? btn('Copy link', { icon: 'link', act: 'copy-link', id: x.id }) : ''}
        ${btn('Delete', { icon: 'trash', act: 'delete-file', id: x.id, cls: 'ds-btn--destructive' })}
      </div>
    </aside>`;
  }

  /* ================= dialogs ================= */
  // What a new moodboard holds so far: a picture or a link each, with a way to take it out.
  function bstrip() {
    const items = S.ui.bitems;
    if (!items.length) return '';
    return items.map((x) => `<span class="bstrip__i" title="${h(x.name)}">${x.img ? `<img src="${h(small(x.img))}" alt="">` : `<span class="bstrip__ln">${ic('globe')}<b>${h(x.url.split('/')[0])}</b></span>`}<button type="button" class="bstrip__x" aria-label="Take out ${h(x.name)}" data-act="board-drop" data-id="${h(x.k)}">${ic('x')}</button></span>`).join('');
  }
  function modal() {
    const m = S.ui.modal;
    if (!m) return '';
    if (m === 'search') return palShell();
    const shellOf = (o) => `<div class="ds-overlay" data-act="overlay"><div class="ds-modal ds-modal--${o.size || 'md'}" role="dialog" aria-modal="true" aria-labelledby="mt">
      <button type="button" class="ds-close ds-close--lg ds-modal__close" aria-label="Close" data-act="close-modal">${ic('x')}</button>
      <div class="ds-modal__header"><div class="ds-modal__text"><h3 class="ds-modal__title" id="mt">${o.title}</h3><p class="ds-modal__sub">${o.sub}</p></div></div>
      ${o.body ? `<div class="ds-modal__body">${o.body}</div>` : ''}${o.foot ? `<div class="ds-modal__footer ds-modal__footer--end">${o.foot}</div>` : ''}</div></div>`;
    // Adding or editing a skill, a routine, a dashboard or a workflow: the few things each one is
    if (m === 'shop') {
      const e = S.ui.se, f = folder(e.folder), err = S.ui.errs;
      const ta = (key, label, ph, hint) => `<div class="ds-field fld tfld ${err[key] ? 'is-error' : ''}"><label class="ds-label" for="in-${key}">${label}</label>${hint ? `<p class="ds-hint" id="hint-${key}">${hint}</p>` : ''}<textarea id="in-${key}" class="ds-textarea prop__ta" rows="5" data-bind="se.steps" data-err="${key}" placeholder="${h(ph)}" ${err[key] ? `aria-invalid="true" aria-describedby="note-${key}${hint ? ' hint-' + key : ''}"` : hint ? `aria-describedby="hint-${key}"` : ''}>${h(e.steps)}</textarea>${err[key] ? `<p class="ds-hint fld__err${A('err')}" id="note-${key}" role="alert">${h(err[key])}</p>` : ''}</div>`;
      const sel = (key, label, bind, opts, cur) => `<div class="ds-field fld tfld"><label class="ds-label" for="in-${key}">${label}</label><div class="ds-select"><select id="in-${key}" data-bind="${bind}">${opts.map(([v, t]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${h(t)}</option>`).join('')}</select>${ic('down').replace('class="ds-icon"', 'class="ds-icon ds-select__chevron"')}</div></div>`;
      const ph = { skill: ['olio-menu-copy', 'Writes menu descriptions in the brand’s voice.'], routine: ['Sunday stock check', 'Checks what is running low before the week starts.'], dashboard: ['Store sales', 'Daily sales for each store.'], workflow: ['Festive menu launch', 'From the first idea to the last post.'] }[f.kind];
      const body = {
        skill: () => ta('sesteps', 'Steps it follows', 'Read tone-of-voice.md\nWrite three options', 'One step per line.'),
        routine: () => `<div class="cform__row">${sel('seday', 'Runs', 'se.day', [['all', 'Every day'], ...[1, 2, 3, 4, 5, 6, 0].map((d) => [d, `Every ${DAYS[d]}`])], e.day)}${sel('seh', 'At', 'se.h', Array.from({ length: 17 }, (_, k) => [k + 6, hh(k + 6)]), e.h)}</div>`,
        dashboard: () => `${field('Link', 'seurl', { bind: 'se.url', value: e.url, mode: 'url', ph: 'lookerstudio.google.com/…', icon: 'link', enter: 'shop-save' })}${field('Where it lives', 'setool', { bind: 'se.tool', value: e.tool, ph: 'Looker Studio', enter: 'shop-save', optional: true })}`,
        workflow: () => ta('sesteps', 'Steps', 'Pick the offer\nMake the poster', 'One step per line, in order.'),
      }[f.kind]();
      return shellOf({ title: e.id ? `Edit ${h(e.was)}` : f.add, sub: e.id ? `Changes are saved to ${h(f.name)} for everyone.` : `It goes into ${h(f.name)}, next to what ShopOS set up.`, body: `<form novalidate class="cform">
        ${field('Name', 'sename', { bind: 'se.name', value: e.name, ph: ph[0], enter: 'shop-save', focus: true })}
        ${field(f.kind === 'dashboard' ? 'What it tracks' : 'What it does', 'sedesc', { bind: 'se.desc', value: e.desc, ph: ph[1], enter: 'shop-save' })}
        ${body}</form>`, foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn(e.id ? 'Save changes' : f.add, { kind: 'primary', size: 'lg', act: 'shop-save' })}` });
    }
    // Picking files from the Warehouse to go with a brief: a filter, then the files by folder, each a checkbox
    if (m === 'attach') {
      const q = S.ui.attq.trim().toLowerCase(), picked = S.ui.attSel;
      const groups = BRAND_FOLDERS.map((o) => [o, filesIn(o.id).filter((x) => !q || hay(x).includes(q))]).filter(([, l]) => l.length);
      const list = groups.length ? groups.map(([o, l]) => `<fieldset class="attgrp"><legend>${h(o.name)}</legend>${l.map((x) => `<label class="attrow" for="att-${x.id}"><input type="checkbox" id="att-${x.id}" data-act="att-tog" data-id="${x.id}" ${picked.includes(x.id) ? 'checked' : ''}><span class="attrow__th" aria-hidden="true">${thumb(x)}</span><span class="attrow__t"><span class="attrow__n">${h(x.name)}</span><span class="attrow__k">${KIND[x.kind]}</span></span></label>`).join('')}</fieldset>`).join('')
        : `<p class="none">Nothing matches “${h(S.ui.attq.trim())}”.</p>`;
      return shellOf({ size: 'lg', title: 'Attach from the Warehouse', sub: 'The studio gets a link to each file you pick.', body: `<div class="attdlg">${field('Find a file', 'attq', { bind: 'ui.attq', value: S.ui.attq, icon: 'search', ph: 'logo, menu, reel…', focus: true }).replace('data-bind="ui.attq"', 'data-bind="ui.attq" data-live')}<div class="attlist" data-scroll>${list}</div></div>`,
        foot: `<span class="attdlg__n">${picked.length ? plural(picked.length, 'file') + ' picked' : 'None picked'}</span>${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn(picked.length ? `Attach ${plural(picked.length, 'file')}` : 'Attach', { kind: 'primary', size: 'lg', act: 'att-save' })}` });
    }
    if (m === 'wh-delete') return shellOf({ title: `Delete ${h(S.brand.name)}’s Warehouse?`, sub: 'Every file goes with it, for everyone. This can’t be undone.', body: '', foot: `${btn('Keep it', { size: 'lg', act: 'close-modal' })}${btn('Delete the Warehouse', { kind: 'primary', size: 'lg', act: 'wh-delete-yes', cls: 'ds-btn--destructive' })}` });
    // The README: one page for the whole Warehouse. Its folders sit on the left as a tree (a folder with groups
    // opens to show them); the README of the one picked reads on the right, with what is in it.
    if (m === 'readme') {
      const sel = S.ui.rdm, [fid, grp] = sel.split(':'), stk = STACKS.find((st) => st.id === fid), f = sel === 'all' || stk ? null : folder(fid);
      const row = (id, cls, inner) => `<button type="button" class="rdm__item ${cls}" role="tab" aria-selected="${sel === id}" aria-controls="rdm-pane" data-act="rdm-pick" data-id="${id}">${inner}</button>`;
      const tag = (o) => (o.of ? '' : useOf(o.id) === 'search' ? '<span class="ds-badge ds-badge--gray rdm__tag">Search only</span>' : o.process ? '<span class="ds-badge ds-badge--success rdm__tag">Processed</span>' : '');
      const inGrp = (o, g) => filesIn(o.id).filter((x) => groupOf(x) === g);
      const tree = WALL.map((o) => {
        const kids = o.of ? o.of.map((id) => [id, folder(id).name, filesIn(id).length]) : GROUPS[o.id] && GROUPS[o.id].map(([g, n]) => [`${o.id}:${g}`, n, inGrp(o, g).length]);
        const open = S.ui.rdmOpen === o.id && kids;   // one open at a time; its chevron opens and closes it
        const chev = kids ? `<span class="rdm__chev${open ? ' is-open' : ''}" data-act="rdm-tog" data-id="${o.id}" title="${open ? 'Close' : 'Open'} ${h(o.name)}">${ic('chevl')}</span>` : '<span class="rdm__chev"></span>';
        return row(o.id, '', `${chev}${ic('folder')}<span>${h(o.name)}</span>${tag(o)}<b class="rdm__n num">${filesOf(o).length}</b>`)
          + (open ? `<div class="rdm__kids${A('rdm-tree', ' is-in')}">${kids.map(([id, n, c]) => row(id, 'rdm__item--sub', `${ic('folder')}<span>${h(n)}</span><b class="rdm__n num">${c}</b>`)).join('')}</div>` : '');
      }).join('');
      const nav = `<nav class="rdm__nav" role="tablist" aria-orientation="vertical" aria-label="README sections"><p class="rdm__lbl">Warehouse</p>${row('all', '', `${ic('slash')}<span>Read me first</span>`)}<p class="rdm__lbl">Folders</p>${tree}</nav>`;
      let pane;
      if (f) {
        const list = grp ? inGrp(f, grp) : filesIn(f.id);
        const gname = grp ? GROUPS[f.id].find(([g]) => g === grp)[1] : '';
        pane = `<div class="doc rdm__doc"><h3>${h(f.name)}${gname ? ` <span class="rdm__crumb">/ ${h(gname)}</span>` : ''}</h3>${md(WH.READMES[f.id].split('\n').slice(1).join('\n'))}</div>
          <div class="rdm__files"><p class="rdm__fh"><b>Files</b><span class="num">${list.length}</span></p>${list.length ? `<ul>${list.slice(0, 30).map((x) => `<li>${ic({ video: 'videos', image: 'image', link: 'link' }[KIND_OF[x.kind]] || 'doc')}<span class="rdm__fn">${h(x.name)}</span><span class="xs muted">${KIND[x.kind] || 'File'}</span></li>`).join('')}</ul>${list.length > 30 ? `<p class="xs muted">and ${list.length - 30} more</p>` : ''}` : '<p class="xs muted">Nothing here yet.</p>'}</div>`;
      } else if (stk) pane = `<div class="doc rdm__doc"><h3>${h(stk.name)}</h3><p>${h(stk.inside)}. One card on the wall, one page with a tab for each folder.</p></div>
          <div class="rdm__files"><p class="rdm__fh"><b>Folders</b><span class="num">${stk.of.length}</span></p><ul>${stk.of.map(folder).map((x) => `<li>${ic('folder')}<span class="rdm__fn">${h(x.name)}</span><span class="xs muted">${count(x, filesIn(x.id).length)}</span></li>`).join('')}</ul></div>`;
      else pane = `<div class="doc rdm__doc">${md(WH.README_INTRO)}</div><div class="rdm__share"><span class="strong">Plugin link</span><span class="xs muted">Share it so anyone’s Claude or ChatGPT can use the whole Warehouse.</span>${copyRow(pluginLink())}</div>`;
      return shellOf({ size: 'xl', title: 'README', sub: 'How this Warehouse works. Claude and ChatGPT read it before anything else.',
        body: `<div class="rdm">${nav}<div class="rdm__pane${A('rdm', ' is-step')}" id="rdm-pane" role="tabpanel">${pane}</div></div>`,
        foot: btn('Done', { kind: 'primary', size: 'lg', act: 'close-modal' }) });
    }
    if (m === 'import-ai') {
      const app = S.ui.impApp, other = app === 'other', nm = impName(), err = S.ui.errs.imp;
      return shellOf({ size: 'lg', title: 'Import from your AI assistants', sub: `Bring over what they already know about ${h(S.brand.name)}.`, body: `<div class="imp-dlg">
        <div class="ds-tabs ds-tabs--underline conn__tabs" role="tablist" aria-label="Import from">${Object.keys(IMP_APPS).map((id) => `<button type="button" class="ds-tab" role="tab" aria-selected="${app === id}" data-act="imp-app" data-id="${id}">${impMark(id)}<span>${IMP_APPS[id]}</span></button>`).join('')}</div>
        <ol class="steps">
          <li><span class="steps__n">1</span><div><p class="strong">Copy the prompt</p>${copyRow(impPrompt())}</div></li>
          <li><span class="steps__n">2</span><div><p class="strong">${other ? 'Paste it into a new chat with your assistant' : `Paste it into a new ${nm} chat`}</p><p class="muted">${other ? 'It' : nm} writes back what it remembers: the voice, the rules, the products and the people.</p></div></li>
          <li><span class="steps__n">3</span><div><label class="strong" for="in-imp">Paste its answer here</label><textarea id="in-imp" class="ds-textarea imp-dlg__ta" rows="4" placeholder="## Voice and tone" data-bind="ui.impText" data-err="imp" ${err ? 'aria-invalid="true" aria-describedby="note-imp"' : ''} spellcheck="false">${h(S.ui.impText)}</textarea>${err ? `<p class="ds-hint fld__err${A('err')}" id="note-imp" role="alert">${h(err)}</p>` : ''}</div></li>
        </ol></div>`, foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn('Import', { kind: 'primary', size: 'lg', act: 'imp-save' })}` });
    }
    if (m === 'ai-input') return shellOf({ title: 'The exact input', sub: `What Claude and ChatGPT get ${S.ui.scope === 'all' ? 'for the whole brand' : 'for ' + h(folder(S.ui.scope).name)}, word for word.`, body: `<pre class="aiin" tabindex="0">${h(aiInput())}</pre>`, foot: btn('Done', { kind: 'primary', size: 'lg', act: 'close-modal' }) });
    if (m === 'proc-edit') return shellOf({ title: 'What the AI pulls from each review', sub: 'New reviews use this from the moment you save. Reviews already read keep their tags.', body: `<form novalidate class="tfld"><label class="ds-label" for="in-proc">Instructions</label><textarea id="in-proc" class="ds-textarea prop__ta" rows="5" data-bind="ui.procText" data-autofocus>${h(S.ui.procText)}</textarea></form>`, foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn('Save', { kind: 'primary', size: 'lg', act: 'proc-save' })}` });
    if (m === 'connect') return shellOf({ size: 'lg', title: 'Use it in Claude or ChatGPT', sub: 'One link and one ID. That’s all they need.', body: connectBody(true) });
    if (m === 'rename' || m === 'move') {
      const x = fileById(S.ui.fileId);
      if (!x) return '';
      if (m === 'rename') return shellOf({ title: 'Rename this file', sub: 'Claude and ChatGPT will find it by its new name.', body: `<form novalidate>${field('Name', 'rename', { bind: 'ui.rename', value: S.ui.rename, enter: 'rename-save', focus: true })}</form>`, foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn('Save the name', { kind: 'primary', size: 'lg', act: 'rename-save' })}` });
      return shellOf({ title: `Move ${h(x.name)}`, sub: 'Pick the folder it belongs in.', body: `<div class="picks">${BRAND_FOLDERS.map((o) => `<button type="button" class="pick" data-act="move-file" data-id="${o.id}" ${o.id === x.folder || (o.id === 'competitors' && x.kind !== 'link') || (o.id === 'reviews' && x.kind !== 'review') ? 'disabled' : ''}><span class="pick__cv">${cover(o)}</span><span class="pick__n">${h(o.name)}</span><span class="xs muted">${o.id === x.folder ? 'It’s here now' : plural(filesIn(o.id).length, 'file')}</span></button>`).join('')}</div>`, foot: btn('Cancel', { size: 'lg', act: 'close-modal' }) });
    }
    if (m === 'board') {
      // Pictures come three ways: uploaded, pasted as links, or picked from Media. What is picked sits in one strip.
      const t = S.ui.btab, err = S.ui.errs.bitems;
      const TABS = [['upload', 'upload', 'Upload'], ['links', 'link', 'Paste links'], ['media', 'images', 'From Media']];
      const panelOf = {
        upload: `<button type="button" class="bdrop" data-act="board-file">${ic('upload')}<b>Drop pictures here, or choose them</b></button><input type="file" id="bfile" accept="image/*" multiple hidden>`,
        links: `<div class="blink">${field('Link', 'blink', { bind: 'ui.blink', value: S.ui.blink, mode: 'url', ph: 'pinterest.com/pin/…', icon: 'link', enter: 'board-link' })}${btn('Add', { size: 'lg', act: 'board-link' })}</div>`,
        media: `<div class="bpick" role="group" aria-label="Pictures in Media" data-scroll>${filesIn('images').filter((x) => x.kind === 'image' && x.img).map((x) => `<button type="button" class="bpick__i" aria-pressed="${S.ui.bitems.some((y) => y.k === x.id)}" aria-label="${h(x.name)}" title="${h(x.name)}" data-act="board-pick" data-id="${x.id}"><img src="${h(small(x.img))}" alt="" loading="lazy" decoding="async"><span class="bpick__ok">${ic('tick')}</span></button>`).join('')}</div>`,
      };
      return shellOf({ title: 'New moodboard', sub: 'A look Claude and ChatGPT can follow, from pictures and links you like.', body: `<form class="bform" novalidate>${field('Name', 'bname', { bind: 'ui.bname', value: S.ui.bname, ph: 'Summer menu', enter: 'board-save', focus: true })}
        <div class="bsrc"><div class="ds-tabs ds-tabs--underline btabs" role="tablist" aria-label="Where the pictures come from">${TABS.map(([id, icon, n]) => `<button type="button" class="ds-tab" role="tab" aria-selected="${id === t}" data-act="board-tab" data-id="${id}">${ic(icon)}<span>${n}</span></button>`).join('')}</div>
          <div class="bpanel${A('btab', ' is-step')}" role="tabpanel">${panelOf[t]}</div></div>
        <div class="bin${S.ui.bitems.length || err ? '' : ' is-empty'}" id="bin"><div class="ds-field fld ${err ? 'is-error' : ''}"><div class="fld__head fld__head--split"><span class="ds-label">In this moodboard</span><span class="xs muted num" id="bp-n">${S.ui.bitems.length || ''}</span></div>
          <div class="bstrip" id="bstrip">${bstrip()}</div>
          ${err ? `<p class="ds-hint fld__err${A('err')}" role="alert">${h(err)}</p>` : ''}</div></div></form>`,
        foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn('Make the moodboard', { kind: 'primary', size: 'lg', act: 'board-save' })}` });
    }
    if (m === 'rule') return shellOf({ title: 'Add a rule', sub: 'Write it the way you’d tell a new designer. Claude and ChatGPT follow it from the moment you save.', body: `<form novalidate class="cform">${field('Name', 'rname', { bind: 'ui.rname', value: S.ui.rname, ph: 'Never show a cold pizza', enter: 'rule-save', focus: true, auto: 'off' })}
        <div class="tfld"><label class="ds-label" for="in-rtext">The rule</label><textarea id="in-rtext" class="ds-textarea prop__ta" rows="4" data-bind="ui.rtext" placeholder="Every picture shows the pizza hot: steam, melted cheese, a pull." ${S.ui.errs.rtext ? 'aria-invalid="true" aria-describedby="note-rtext"' : ''}>${h(S.ui.rtext)}</textarea>${S.ui.errs.rtext ? `<p class="ds-hint fld__err${A('err')}" id="note-rtext" role="alert">${h(S.ui.errs.rtext)}</p>` : ''}</div>
        <div class="tfld"><label class="ds-label" for="in-rapp">Applies to</label><div class="ds-select"><select id="in-rapp">${[['all', 'The whole brand'], ...BRAND_FOLDERS.filter((o) => o.id !== 'playbook').map((o) => [o.id, o.name])].map(([v, t]) => `<option value="${v}" ${S.ui.rapp === v ? 'selected' : ''}>${h(t)}</option>`).join('')}</select>${ic('down').replace('class="ds-icon"', 'class="ds-icon ds-select__chevron"')}</div></div></form>`, foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn('Add the rule', { kind: 'primary', size: 'lg', act: 'rule-save' })}` });
    if (m === 'comp') return shellOf({ title: 'Add a competitor', sub: 'We read their site and what they post, and keep it here for people to search.', body: `<form novalidate class="cform">${field('Name', 'cname', { bind: 'ui.cname', value: S.ui.cname, ph: 'Slice Bros', enter: 'comp-save', focus: true, auto: 'off' })}${field('Website', 'curl', { bind: 'ui.curl', value: S.ui.curl, mode: 'url', ph: 'slicebros.co', icon: 'globe', enter: 'comp-save' })}${field('Instagram', 'cig', { bind: 'ui.cig', value: S.ui.cig, ph: '@slicebros', icon: 'at', enter: 'comp-save', optional: true })}</form>`, foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn('Add the competitor', { kind: 'primary', size: 'lg', act: 'comp-save' })}` });
    const f = folder(route().a) || folder('inspiration');
    return shellOf({ title: `Add a link to ${h(f.name)}`, sub: 'A page, a post or an ad. We’ll keep the link and a snapshot of it.', body: `<form novalidate>${field('Link', 'link', { bind: 'ui.link', value: S.ui.link, mode: 'url', ph: 'https://', icon: 'link', enter: 'add-link', focus: true })}</form>`, foot: `${btn('Cancel', { size: 'lg', act: 'close-modal' })}${btn('Add the link', { kind: 'primary', size: 'lg', act: 'add-link' })}` });
  }
  let toastTimer;
  function toast(msg, action, o = {}) {
    const el = $('#toasts');
    clearTimeout(toastTimer);
    el.innerHTML = `<div class="ds-toast" role="status">${o.busy ? cells() : ic('ok')}<span class="ds-toast__text">${h(msg)}</span>${action ? `<button type="button" class="ds-toast__action" data-act="toast-action">${h(action.label)}</button>` : ''}</div>`;
    toast.action = action;
    if (!o.busy) toastTimer = setTimeout(() => { const t = el.firstElementChild; if (t) { t.classList.add('is-leaving'); setTimeout(() => { if (el.firstElementChild === t) el.innerHTML = ''; }, 200); } }, 4200);
  }

  /* ================= adding files ================= */
  // into the moodboard being made: the strip is redrawn in place, so nothing else in the dialog moves
  function boardStrip() {
    const st = $('#bstrip'); if (!st) return;
    st.innerHTML = bstrip(); $('#bp-n').textContent = S.ui.bitems.length || '';
    $('#bin').classList.toggle('is-empty', !S.ui.bitems.length);   // the dialog grows to show it once something is in it
    last.modal = null;                              // the dialog's markup is now out of date: paint it afresh next time
  }
  function boardAdd(list) {
    S.ui.bitems.push(...list);
    if (S.ui.errs.bitems) delete S.ui.errs.bitems;
    render();
    const st = $('#bstrip'); if (st) st.scrollLeft = st.scrollWidth;
  }
  const boardFiles = (files) => boardAdd([...files].filter((f) => (f.type || '').startsWith('image/')).map((f) => ({ k: 'p' + (++uid), img: URL.createObjectURL(f), name: f.name })));
  let uid = 0;
  const sizeOf = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  function fileIn(list) {
    const r = route();
    const here = r.name === 'f' ? r.a : null;
    const made = [...list].map((file) => {
      const type = file.type || '';
      const kind = type.startsWith('image/') ? 'image' : type.startsWith('video/') ? 'video' : /\.pdf$/i.test(file.name) ? 'pdf' : 'doc';
      const to = here || (kind === 'image' ? (/\.svg$/i.test(file.name) ? 'brand-kit' : 'images') : kind === 'video' ? 'images' : 'playbook');
      const x = { id: 'u' + (++uid), folder: to, name: file.name, kind, source: 'Added by you', added: new Date(), size: sizeOf(file.size || 0), tags: [], state: 'up' };
      if (kind === 'video') x.duration = '0:12';
      if (kind === 'doc') x.text = `# ${file.name}\n\nJust added. Claude and ChatGPT can read it from now on.`;
      if (file.img) x.img = file.img;                                   // the demo files bring their own picture
      if (file instanceof File && kind === 'image') x.img = URL.createObjectURL(file);
      return x;
    });
    if (!made.length) return;
    S.files.unshift(...made);
    toast(`${here ? 'Adding' : 'Filing'} ${plural(made.length, 'file')}…`, null, { busy: true });
    render();
    setTimeout(() => {
      const by = {};
      made.forEach((x) => { x.state = null; x.isNew = true; by[x.folder] = (by[x.folder] || 0) + 1; });
      Object.keys(by).forEach((k) => anim.add('bump:' + k));
      const where = Object.keys(by).map((k) => `${by[k]} in ${folder(k).name}`).join(', ');
      toast(here ? `${plural(made.length, 'file')} added to ${folder(here).name}` : `${plural(made.length, 'file')} filed: ${where}`, { label: 'Undo', fn: () => { S.files = S.files.filter((x) => !made.includes(x)); toast('Removed'); } });
      render();
      setTimeout(() => { made.forEach((x) => { x.isNew = false; }); }, 1600);
    }, 1900);
  }
  const DEMO_FILES = [{ name: 'friday-poster.png', type: 'image/png', size: 2400000, img: 'assets/olio/img-reel-cover-friday.jpg' }, { name: 'oven-reel.mp4', type: 'video/mp4', size: 18400000, img: 'assets/olio/vid-wood-fired-explained.jpg' }, { name: 'december-menu.pdf', type: 'application/pdf', size: 940000 }];

  /* ================= flows: a reviewer's map of every state (not product UI) ================= */
  const out = () => { S.user = false; S.ready = false; };
  const mid = () => { S.user = true; S.ready = false; S.brand = { ...WH.BRAND }; S.read = null; };
  const inn = () => { S.user = true; S.ready = true; S.ui.booted = true; Object.assign(S, seed()); };   // every state starts from the same files and people
  const firstOf = (fid, k) => (k ? listOf(fid).find((x) => x.kind === k) : listOf(fid)[0]).id;   // the file at the top of the folder as it is sorted now
  function at(path, pre, post) {
    stopRead();
    Object.values(T).forEach(clearTimeout);
    Object.assign(S.ui, { key: null, menu: null, modal: null, fileId: null, rename: '', search: '', sign: null, magic: false, errs: {}, boot: null, loading: null, drag: false, copied: '', morph: null, hold: false, keep: true, failAt: null, email: '', kit: 'files', scope: 'all', tr: 'all', grpNext: null, attq: '', se: null, brief: newBrief(), hub: null, sent: null });
    S.ui.conn = { tab: S.apps[0] || 'claude', state: S.apps.length ? 'ok' : 'idle' };
    $('#toasts').innerHTML = '';
    if (pre) pre();
    save();
    go(path);
    if (post) setTimeout(() => { post(); render(); }, 80);
  }
  const BRIEF_DEMO = () => ({ text: 'A reel for the Friday offer', studio: 'herd-unherd', more: 'For Instagram and Swiggy, by next Thursday.', files: ['cheese-pull-reel.mp4', 'brand-guidelines.pdf'].map((n) => WH.FILES.find((x) => x.name === n).id) });
  const FLOWS = [
    { id: 'signin', name: 'Sign in', icon: 'lock', sub: 'Only people ShopOS has set up', steps: [
      ['Sign in', () => at('/signin', out)],
      ['Signing in', () => at('/signin', () => { out(); S.ui.sign = 'google'; })],
      ['Email not valid', () => at('/signin', () => { out(); S.ui.email = 'vedant@'; S.ui.errs.email = 'Enter your full work email.'; })],
      ['Code sent', () => at('/signin', () => { out(); S.ui.email = WH.USER.email; S.ui.magic = true; S.ui.code = ''; })],
      ['Wrong code', () => at('/signin', () => { out(); S.ui.email = WH.USER.email; S.ui.magic = true; S.ui.code = '000000'; S.ui.errs.code = 'That code didn’t work.'; })],
    ] },
    { id: 'setup', name: 'Onboarding', icon: 'brandkit', sub: 'From a website to a full Warehouse', steps: [
      ['Brand details', () => at('/setup/brand', mid)],
      ['Website missing', () => at('/setup/brand', () => { mid(); S.brand.website = ''; S.ui.errs.website = 'Add the brand’s website.'; })],
      ['Reading the sources', () => at('/setup/read', mid)],
      ['A source fails', () => at('/setup/read', () => { mid(); S.ui.failAt = 'instagram'; })],
      ['Everything read', () => at('/setup/read', () => { mid(); S.read = newRead(true); })],
      ['Import what you have', () => at('/setup/import', () => { mid(); S.read = newRead(true); S.imp = {}; })],
      ['Import from AI assistants', () => at('/setup/import', () => { mid(); S.read = newRead(true); S.imp = {}; S.ui.impText = ''; S.ui.modal = 'import-ai'; })],
      ['Imported', () => at('/setup/import', () => { mid(); S.read = newRead(true); S.imp = { ai: 'done', google: 'done', notion: 'done' }; })],
      ['Add to Claude or ChatGPT', () => at('/setup/connect', () => { mid(); S.read = newRead(true); S.apps = []; S.ui.conn = { tab: 'claude', state: 'idle' }; })],
      ['Connected', () => at('/setup/connect', () => { mid(); S.read = newRead(true); S.apps = ['claude']; S.ui.conn = { tab: 'claude', state: 'ok' }; })],
    ] },
    { id: 'home', name: 'Overview', icon: 'home', sub: 'The wall of folders', steps: [
      ['Loading', () => at('/', () => { inn(); S.ui.booted = false; S.ui.hold = true; })],
      ['Arriving', () => at('/', () => { inn(); S.ui.booted = false; })],
      ['Search, nothing typed', () => at('/', () => { inn(); Object.assign(S.ui, { modal: 'search', search: '', sel: 0 }); })],
      ['Search results by folder', () => at('/', () => { inn(); Object.assign(S.ui, { modal: 'search', search: 'friday', sel: 0 }); })],
      ['Search finds nothing', () => at('/', () => { inn(); Object.assign(S.ui, { modal: 'search', search: 'salad', sel: 0 }); })],
      ['Dropping files', () => at('/', () => { inn(); S.ui.drag = true; })],
      ['Filing them', () => at('/', inn, () => fileIn(DEMO_FILES))],
      ['Account menu', () => at('/', () => { inn(); S.ui.menu = 'me'; })],
    ] },
    { id: 'folder', name: 'A folder', icon: 'images', sub: 'Loading, files, a file and its actions, empty', steps: [
      ['Loading', () => at('/f/images', () => { inn(); S.seen.delete('images'); S.ui.hold = true; })],
      ['Files', () => at('/f/images', () => { inn(); S.seen.add('images'); })],
      ['A picture open', () => at(`/f/images/${firstOf('images', 'image')}`, () => { inn(); S.seen.add('images'); })],
      ['Brand kit', () => at('/f/brand-kit', () => { inn(); S.seen.add('brand-kit'); })],
      ['A document open', () => at(`/f/playbook/${firstOf('playbook')}`, () => { inn(); S.seen.add('playbook'); })],
      ['What you can do with a file', () => at('/f/images', () => { inn(); S.seen.add('images'); }, () => { const b = $('.tile__more .iconbtn'); if (b) b.click(); })],
      ['Rename a file', () => at('/f/images', () => { inn(); S.seen.add('images'); const x = fileById(firstOf('images', 'image')); S.ui.fileId = x.id; S.ui.rename = x.name; S.ui.modal = 'rename'; })],
      ['Move a file', () => at('/f/images', () => { inn(); S.seen.add('images'); S.ui.fileId = firstOf('images', 'image'); S.ui.modal = 'move'; })],
      ['Adding files', () => at('/f/images', () => { inn(); S.seen.add('images'); }, () => fileIn(DEMO_FILES.slice(0, 2)))],
      ['Sorting a big folder', () => at('/f/images', () => { inn(); S.seen.add('images'); S.ui.menu = 'sort'; })],
      ['Empty folder', () => at('/f/inspiration', () => { inn(); S.files = S.files.filter((x) => x.folder !== 'inspiration'); S.seen.add('inspiration'); })],
      ['Paste a link', () => at('/f/inspiration', () => { inn(); S.seen.add('inspiration'); S.ui.link = ''; S.ui.modal = 'link'; })],
      ['Moodboards', () => at('/f/inspiration', () => { inn(); S.seen.add('inspiration'); })],
      ['A moodboard open', () => at(`/f/inspiration/${WH.FILES.find((x) => x.kind === 'board').id}`, () => { inn(); S.seen.add('inspiration'); })],
      ['New moodboard', () => at('/f/inspiration', () => { inn(); S.seen.add('inspiration'); ACT['board-new'](); })],
    ] },
    { id: 'review', name: 'READMEs, rules and reviews', icon: 'playbook', sub: 'READMEs, search only, drafts, competitors, processing', steps: [
      ['A draft rule, decided in the dashboard', () => at(`/f/playbook/${WH.FILES.find((x) => x.draft).id}`, () => { inn(); S.seen.add('playbook'); })],
      ['A picture not in use yet', () => at(`/f/images/${WH.FILES.find((x) => x.status === 'waiting').id}`, () => { inn(); S.seen.add('images'); })],
      ['The README', () => at('/', () => { inn(); S.ui.modal = 'readme'; S.ui.rdm = 'all'; })],
      ['Rules as a table', () => at('/f/playbook', () => { inn(); S.seen.add('playbook'); })],
      ['Add a rule', () => at('/f/playbook', () => { inn(); S.seen.add('playbook'); ACT['rule-new'](); })],
      ['Voice in Media', () => at('/f/images', () => { inn(); S.seen.add('images'); S.ui.grpNext = 'voice'; })],
      ['Brand identity', () => at('/f/brand-kit', () => { inn(); S.seen.add('brand-kit'); S.ui.kit = 'identity'; })],
      ['Search-only folder', () => at('/f/competitors', () => { inn(); S.seen.add('competitors'); S.ui.menu = 'use'; })],
      ['Add a competitor', () => at('/f/competitors', () => { inn(); S.seen.add('competitors'); ACT['comp-new'](); })],
      ['A competitor without a website', () => at('/f/competitors', () => { inn(); S.seen.add('competitors'); ACT['comp-new'](); S.ui.cname = 'Pizza Bae'; S.ui.errs.curl = 'Add their website.'; })],
      ['Customer reviews', () => at('/f/reviews', () => { inn(); S.seen.add('reviews'); })],
      ['A review the AI couldn’t read', () => at(`/f/reviews/${WH.FILES.find((x) => x.proc === 'failed').id}`, () => { inn(); S.seen.add('reviews'); })],
      ['Processing', () => at('/f/reviews', () => { inn(); S.seen.add('reviews'); S.ui.grpNext = 'proc'; })],
      ['Editing processing', () => at('/f/reviews', () => { inn(); S.seen.add('reviews'); S.ui.grpNext = 'proc'; }, () => ACT['proc-edit']())],
      // LATER: ['What the AI sees', () => at('/ai/now', inn)],
      // LATER: ['The exact input', () => at('/ai/now', () => { inn(); S.ui.modal = 'ai-input'; })],
      // LATER: ['History', () => at('/ai/history', inn)],
      // LATER: ['One run', () => at('/ai/history/r1', inn)],
      // LATER: ['Trash', () => at('/trash', inn)],
    ] },
    { id: 'next', name: 'After set-up', icon: 'tick', sub: 'The ShopOS panel: brief a studio, tickets, what ShopOS set up', steps: [
      ['The button, not seen yet', () => at('/', () => { inn(); S.next = 'new'; })],
      ['A new brief', () => at('/', () => { inn(); S.ui.hub = 'brief'; })],
      ['Brief: missing a studio', () => at('/', () => { inn(); S.ui.hub = 'brief'; S.ui.brief.text = 'A reel for the Friday offer'; S.ui.errs.bstudio = 'Pick a studio.'; })],
      ['Attach from the Warehouse', () => at('/', () => { inn(); S.ui.hub = 'brief'; Object.assign(S.ui.brief, { text: 'A reel for the Friday offer', studio: 'herd-unherd' }); Object.assign(S.ui, { modal: 'attach', attq: '', attSel: [WH.FILES.find((x) => x.name === 'cheese-pull-reel.mp4').id] }); })],
      ['Brief ready', () => at('/', () => { inn(); S.ui.hub = 'brief'; Object.assign(S.ui.brief, BRIEF_DEMO()); })],
      ['Sending', () => at('/', () => { inn(); S.ui.hub = 'brief'; Object.assign(S.ui.brief, BRIEF_DEMO(), { state: 'sending' }); })],
      ['Sent: the tickets', () => at('/', () => { inn(); const b = BRIEF_DEMO(); S.tickets.unshift({ id: 'tk-demo', text: b.text, studio: b.studio, files: b.files.length, at: Date.now(), status: 'sent' }); Object.assign(S.ui, { hub: 'tickets', sent: b.studio }); })],
      ['No tickets yet', () => at('/', () => { inn(); S.tickets = []; S.ui.hub = 'tickets'; })],
      ['What ShopOS set up', () => at('/', () => { inn(); S.ui.hub = 'setup'; })],
    ] },
    { id: 'shopos', name: 'Toolkit', icon: 'spark', sub: 'Skills, routines, dashboards and workflows ShopOS set up', steps: [
      ['Skills', () => at('/f/skills', () => { inn(); S.seen.add('skills'); })],
      ['A skill open', () => at(`/f/skills/${WH.FILES.find((x) => x.kind === 'skill').id}`, () => { inn(); S.seen.add('skills'); })],
      ['Editing a skill', () => at('/f/skills', () => { inn(); S.seen.add('skills'); }, () => ACT['shop-edit']({ dataset: { id: WH.FILES.find((x) => x.kind === 'skill').id } }))],
      ['Adding a skill, nothing filled in', () => at('/f/skills', () => { inn(); S.seen.add('skills'); }, () => { ACT['shop-new'](); ACT['shop-save'](); })],
      ['Routines', () => at('/f/routines', () => { inn(); S.seen.add('routines'); })],
      ['Editing a routine', () => at('/f/routines', () => { inn(); S.seen.add('routines'); }, () => ACT['shop-edit']({ dataset: { id: WH.FILES.find((x) => x.kind === 'routine').id } }))],
      ['Dashboards', () => at('/f/dashboards', () => { inn(); S.seen.add('dashboards'); })],
      ['A dashboard open', () => at(`/f/dashboards/${WH.FILES.find((x) => x.kind === 'dashboard').id}`, () => { inn(); S.seen.add('dashboards'); })],
      ['Workflows', () => at('/f/workflows', () => { inn(); S.seen.add('workflows'); })],
      ['A workflow open', () => at(`/f/workflows/${WH.FILES.find((x) => x.kind === 'workflow').id}`, () => { inn(); S.seen.add('workflows'); })],
      ['No skills yet', () => at('/f/skills', () => { inn(); S.files = S.files.filter((x) => x.folder !== 'skills'); S.seen.add('skills'); })],
    ] },
    { id: 'settings', name: 'Settings', icon: 'settings', sub: 'People, the Warehouse, apps and your account', steps: [
      ['People', () => at('/settings/people', inn)],
      ['Inviting someone', () => at('/settings/people', inn, () => { S.ui.inv = 'sam@oliopizza.com'; ACT['invite-send'](); })],
      ['Email not valid', () => at('/settings/people', inn, () => { S.ui.inv = 'sam@'; S.ui.errs.inv = 'Enter their full email.'; })],
      ['Changing a role', () => at('/settings/people', inn, () => { S.ui.menu = 'm:u3'; })],
      ['Warehouse', () => at('/settings/warehouse', inn)],
      ['Deleting the Warehouse', () => at('/settings/warehouse', inn, () => { S.ui.modal = 'wh-delete'; })],
      ['Apps', () => at('/settings/apps', () => { inn(); S.apps = ['claude']; })],
      ['Account', () => at('/settings/account', inn)],
    ] },
    { id: 'connect', name: 'Connect', icon: 'plug', sub: 'Claude and ChatGPT read the same folders', steps: [
      ['The three steps', () => at('/', () => { inn(); S.apps = []; S.ui.conn = { tab: 'claude', state: 'idle' }; S.ui.modal = 'connect'; })],
      ['Checking', () => at('/', () => { inn(); S.apps = []; S.ui.conn = { tab: 'claude', state: 'checking' }; S.ui.modal = 'connect'; })],
      ['Not found yet', () => at('/', () => { inn(); S.apps = []; S.ui.conn = { tab: 'claude', state: 'fail' }; S.ui.modal = 'connect'; })],
      ['Connected', () => at('/', () => { inn(); S.apps = ['claude']; S.ui.conn = { tab: 'claude', state: 'ok' }; S.ui.modal = 'connect'; })],
    ] },
  ];
  const FLOW = Object.fromEntries(FLOWS.map((f) => [f.id, f]));
  function runFlow() { const f = FLOW[S.flow.f]; f.steps[S.flow.i][1](); }
  function flowList() {
    return `<div class="ds-menu pop pop--up flowlist" role="menu" aria-label="Flows"><div class="ds-menu__header">Flows</div>
      ${FLOWS.map((f) => `<div class="flowrow">
        <button type="button" class="ds-menu__item ${S.flow && S.flow.f === f.id ? 'is-selected' : ''}" role="menuitem" aria-haspopup="menu" data-act="flow" data-id="${f.id}:0">${ic(f.icon)}<span>${f.name}</span><span class="xs muted">${plural(f.steps.length, 'state')}</span>${ic('chevl')}</button>
        <div class="flowsub"><div class="ds-menu flowsub__menu" role="menu" aria-label="${h(f.name)}"><div class="flowsub__head"><span class="strong">${f.name}</span><span class="xs muted">${f.sub}</span></div>
          ${f.steps.map((s, si) => `<button type="button" class="ds-menu__item" role="menuitem" data-act="flow" data-id="${f.id}:${si}"><span class="flowsub__n">${si + 1}</span><span>${h(s[0])}</span></button>`).join('')}</div></div>
      </div>`).join('')}
      <hr class="ds-menu__divider"><button type="button" class="ds-menu__item" role="menuitem" data-act="flow-reset">${ic('undo')}<span>Start over from sign in</span></button></div>`;
  }
  function jumper() {
    const open = S.ui.menu === 'flows';
    if (!S.flow) return `${open ? flowList() : ''}${btn('Flows', { size: 'sm', icon: 'tree', act: 'menu', id: 'flows', attrs: `aria-expanded="${open}"` })}`;
    const f = FLOW[S.flow.f]; const i = S.flow.i; const n = f.steps.length;
    return `${open ? flowList() : ''}<section class="flowbar" aria-label="Flow: ${h(f.name)}">
      <div class="flowbar__head">${ic(f.icon)}<span class="strong grow">${f.name}</span>${iconbtn('tree', 'All flows', 'menu', `data-id="flows" aria-expanded="${open}"`)}${iconbtn('x', 'Close the flow', 'flow-end')}</div>
      <ol class="flowbar__steps">${f.steps.map((s, si) => `<li><button type="button" class="fstep ${si < i ? 'is-done' : ''} ${si === i ? 'is-on' : ''}" title="${h(s[0])}" aria-label="State ${si + 1}: ${h(s[0])}" data-act="flow" data-id="${f.id}:${si}">${si + 1}</button></li>`).join('')}</ol>
      <div class="flowbar__foot"><span class="flowbar__now"><span class="xs muted">${i + 1} of ${n}</span><span class="strong">${h(f.steps[i][0])}</span></span>
        ${btn('', { size: 'sm', kind: 'tertiary', icon: 'left', act: 'flow-step', id: -1, attrs: `aria-label="Previous" ${i === 0 ? 'disabled' : ''}` })}${btn(i === n - 1 ? 'Done' : 'Next', { size: 'sm', act: i === n - 1 ? 'flow-end' : 'flow-step', id: 1 })}</div></section>`;
  }

  /* ================= actions ================= */
  // `brand.name` is the brand's; anything else lives in S.ui (`ui.search`, `brief.text`, `se.name`)
  function setPath(path, value) {
    const keys = path.split('.');
    let o = keys[0] === 'brand' ? S.brand : S.ui;
    if (keys[0] === 'brand' || keys[0] === 'ui') keys.shift();
    while (keys.length > 1) o = o[keys.shift()];
    o[keys[0]] = value;
  }
  // A source being imported: a moment of work, then what it brought in and a fuller meter
  function impRun(id) {
    S.imp[id] = 'run';
    clearTimeout(T['imp-' + id]);
    T['imp-' + id] = setTimeout(() => { S.imp[id] = 'done'; anim.add('imp-' + id); render(); }, 1400);
  }
  function closeFile() {
    const r = route();
    const d = $('.drawer');
    if (!d || REDUCED.matches) return go(`/f/${r.a}`);
    const before = tileRects();
    document.body.classList.remove('panel-open');          // the panel slides away and the page widens (css/app.css)
    const ms = glide(before, false) || parseFloat(getComputedStyle(d).transitionDuration) * 1000;
    clearTimeout(T.close); T.close = setTimeout(() => go(`/f/${r.a}`), ms + 20);
  }
  // The ShopOS panel slides away the way a file does, then goes
  function closeHub() {
    const d = $('#hub');
    const done = () => { Object.assign(S.ui, { hub: null, sent: null }); render(); };
    if (!d || REDUCED.matches) return done();
    document.body.classList.remove('panel-open');
    clearTimeout(T.close); T.close = setTimeout(done, (glide(null, false) || parseFloat(getComputedStyle(d).transitionDuration) * 1000) + 20);
  }
  function hubTab(id) {
    if (S.ui.hub !== id) anim.add('hubtab');
    Object.assign(S.ui, { hub: id, sent: null });
    if (id === 'setup' && S.next === 'new') { S.next = 'seen'; localStorage.setItem('wh-next', 'seen'); }   // seen once: the dots go
  }
  // The page gets narrower when the side panel opens, so the tiles need fewer columns. Left alone they
  // snap to a new row partway through. Instead the grid takes its final column count at once and each
  // tile glides from where it was, at the pace and on the curve the page itself is moving with.
  let cols = null;   // { n, until }: the column count to hold while the page is still moving
  const tiles = () => $$('.page .grid .tile__open[data-id]');
  const tileRects = () => Object.fromEntries(tiles().map((b) => [b.dataset.id, b.parentNode.getBoundingClientRect()]));
  function holdCols() {
    const grid = $('.page .grid');
    if (!grid) return;
    if (cols && performance.now() < cols.until) grid.style.gridTemplateColumns = `repeat(${cols.n},minmax(0,1fr))`;
    else { cols = null; grid.style.gridTemplateColumns = ''; }
  }
  // Returns how long the page takes, in ms (nothing when it does not move).
  function glide(before, opening) {
    const grid = $('.page .grid'), root = getComputedStyle(document.documentElement);
    const push = parseFloat(root.getPropertyValue('--push'));   // how far the panel pushes the page: nothing where it is a sheet
    if (REDUCED.matches || !push) return 0;
    const page = getComputedStyle($('.shell')), ms = parseFloat(page.transitionDuration) * 1000;
    if (!grid) return ms;
    const cs = getComputedStyle(grid), gap = parseFloat(cs.columnGap) || 0;
    const width = grid.clientWidth + (opening ? -push : push);
    // the same sum the grid's own `auto-fill` does (css/app.css, .grid)
    cols = { n: Math.max(1, Math.floor((width + gap) / (parseFloat(cs.getPropertyValue('--tile-min')) + gap))), until: performance.now() + ms };
    holdCols();
    setTimeout(holdCols, ms + 30);
    tiles().forEach((b) => {
      const was = before[b.dataset.id], now = b.parentNode.getBoundingClientRect();
      if (!was || !now.width) return;
      const from = `translate(${was.left - now.left}px,${was.top - now.top}px) scale(${was.width / now.width})`;
      b.parentNode.animate([{ transform: from, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: ms, easing: page.transitionTimingFunction });
    });
    return ms;
  }
  // A dialog or the search pop-up eases out before it goes.
  function closeModal() {
    const o = $('#modal > .ds-overlay, #modal > .pal-overlay');
    const done = () => { if (!S.ui.modal) return; S.ui.modal = null; S.ui.fileId = null; S.ui.errs = {}; render(); };
    if (!o || REDUCED.matches) return done();
    o.classList.add('is-out');
    setTimeout(done, 150);
  }
  const ACT = {
    nav: (el) => { S.ui.menu = null; S.ui.modal = null; go(el.dataset.id); return false; },
    menu: (el) => {
      if (el.dataset.id.startsWith('row:')) { const b = el.getBoundingClientRect(); const room = innerHeight - (parseFloat(getComputedStyle(document.body).getPropertyValue('--jump')) || 0); S.ui.menuUp = b.bottom + 330 > room && b.top > 340; }
      if (el.dataset.id.startsWith('tile:')) { const b = el.getBoundingClientRect(); S.ui.menuFlip = innerWidth <= 640 ? (b.left < innerWidth / 2 ? 'in-l' : 'in-r') : b.right + 228 > innerWidth ? 'l' : ''; const room = innerHeight - (parseFloat(getComputedStyle(document.body).getPropertyValue('--jump')) || 0); S.ui.menuUp = b.bottom + 330 > room && b.top > 340; }   // beside the button; on a phone, under it and inside the tile's column
      S.ui.menu = S.ui.menu === el.dataset.id ? null : el.dataset.id;
    },
    mode: () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('wh-theme', S.theme); applyTheme(); },
    copy: (el) => {
      const text = el.dataset.id;
      try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* prototype */ }
      S.ui.copied = text;
      clearTimeout(T.copy); T.copy = setTimeout(() => { S.ui.copied = ''; render(); }, 1500);
    },
    // sign in
    signin: (el) => {
      S.ui.sign = el.dataset.id;
      T.sign = setTimeout(() => { S.user = true; S.ui.sign = null; S.ui.magic = false; S.ui.booted = false; save(); go(S.ready ? '/' : '/setup/brand'); }, 1100);
    },
    magic: () => {
      if (!/^\S+@\S+\.\S+$/.test(S.ui.email.trim())) { S.ui.errs.email = S.ui.email.trim() ? 'Enter your full work email.' : 'Enter your work email.'; return; }
      S.ui.sign = 'email';
      T.sign = setTimeout(() => { S.ui.sign = null; S.ui.magic = true; S.ui.code = ''; anim.add('view'); render(); }, 900);
    },
    // any six digits sign you in here, except 000000, which shows what a wrong code looks like
    'code-check': () => {
      if (S.ui.code === '000000') { S.ui.errs.code = 'That code didn’t work.'; return; }
      S.ui.sign = 'code';
      T.sign = setTimeout(() => { S.user = true; S.ui.sign = null; S.ui.magic = false; S.ui.code = ''; S.ui.booted = false; save(); go(S.ready ? '/' : '/setup/brand'); }, 1100);
    },
    'code-resend': () => { S.ui.code = ''; delete S.ui.errs.code; S.ui.resent = true; clearTimeout(T.resent); T.resent = setTimeout(() => { S.ui.resent = false; render(); }, 2400); setTimeout(() => { const n = $('#in-code'); if (n) n.focus(); }); },
    'magic-back': () => { S.ui.magic = false; S.ui.code = ''; delete S.ui.errs.code; anim.add('view'); },
    // settings
    'settings-open': () => { S.ui.menu = null; go('/settings/people'); return false; },
    'set-tab': (el) => { S.ui.menu = null; S.ui.errs = {}; anim.add('set'); go('/settings/' + el.dataset.id); return false; },
    'inv-role': (el) => { S.ui.invRole = el.dataset.id; S.ui.menu = null; },
    'invite-send': () => {
      const email = S.ui.inv.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) { S.ui.errs.inv = email ? 'Enter their full email.' : 'Enter an email.'; return; }
      if (S.team.some((p) => p.email === email)) { S.ui.errs.inv = 'They’re already here.'; return; }
      const p = { id: 'u' + Date.now(), email, role: S.ui.invRole, invited: true, isNew: true };
      S.team.push(p); S.ui.inv = ''; delete S.ui.errs.inv;
      setTimeout(() => { p.isNew = false; }, 600);
      toast(`Invite sent to ${email}`, { label: 'Undo', fn: () => { S.team = S.team.filter((x) => x !== p); } });
    },
    'm-role': (el) => { const [id, role] = el.dataset.id.split(':'); const p = S.team.find((x) => x.id === id); S.ui.menu = null; if (!p || p.role === role) return; p.role = role; toast(`${p.name || p.email} ${role === 'editor' ? 'can now edit' : 'can now only view'}`); },
    'm-resend': (el) => { const p = S.team.find((x) => x.id === el.dataset.id); S.ui.menu = null; toast(`Invite sent again to ${p.email}`); },
    'm-remove': (el) => {
      const i = S.team.findIndex((x) => x.id === el.dataset.id); const [p] = S.team.splice(i, 1);
      S.ui.menu = null;
      toast(p.invited ? `Invite to ${p.email} cancelled` : `${p.name} removed`, { label: 'Undo', fn: () => { S.team.splice(i, 0, p); } });
    },
    'wname-save': () => {
      const n = S.ui.wname.trim();
      if (!n) { S.ui.errs.wname = 'Enter a name.'; return; }
      if (n === S.brand.name) return;
      const was = S.brand.name; S.brand.name = n; S.ui.wname = n;
      toast('Name saved', { label: 'Undo', fn: () => { S.brand.name = was; S.ui.wname = was; } });
    },
    'uname-save': () => {
      const n = S.ui.uname.trim();
      if (!n) { S.ui.errs.uname = 'Enter your name.'; return; }
      if (n === WH.USER.name) return;
      const me = S.team.find((p) => p.you); const was = WH.USER.name;
      const set = (v) => { WH.USER.name = v; if (me) me.name = v; S.ui.uname = v; };
      set(n); toast('Name saved', { label: 'Undo', fn: () => set(was) });
    },
    'app-off': (el) => {
      const id = el.dataset.id, was = S.apps.slice();
      S.apps = S.apps.filter((a) => a !== id); S.ui.conn = { tab: S.apps[0] || 'claude', state: S.apps.length ? 'ok' : 'idle' }; save();
      toast(`${ALL[id]} disconnected`, { label: 'Undo', fn: () => { S.apps = was; S.ui.conn = { tab: was[0], state: 'ok' }; save(); } });
    },
    'theme-set': (el) => { S.theme = el.dataset.id; localStorage.setItem('wh-theme', S.theme); applyTheme(); },
    'wh-delete-yes': () => { S.user = false; S.ready = false; S.apps = []; S.ui.modal = null; S.files = WH.FILES.map((f) => ({ ...f })); S.team = WH.TEAM.map((p) => ({ ...p })); save(); toast('Warehouse deleted'); go('/signin'); return false; },
    signout: () => { S.user = false; S.ui.menu = null; save(); go('/signin'); return false; },
    // set-up
    'setup-read': () => {
      const b = S.brand;
      S.ui.errs = {};
      if (!b.name.trim()) S.ui.errs.name = 'Give the brand a name.';
      b.website = b.website.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!b.website) S.ui.errs.website = 'Add the brand’s website.';
      else if (!/^[^\s.]+\.[^\s]+$/.test(b.website)) S.ui.errs.website = 'Enter a website, like yourbrand.com.';
      if (Object.keys(S.ui.errs).length) return;
      S.read = null; go('/setup/read'); return false;
    },
    'setup-back': (el) => { if (el.dataset.id === 'brand') { stopRead(); S.read = null; } go(`/setup/${el.dataset.id}`); return false; },
    'read-retry': (el) => { const s = S.read.src.find((x) => x.id === el.dataset.id); s.state = 'wait'; s.pct = 0; S.read.done = false; startRead(); },
    'read-skip': (el) => { S.read.src.find((x) => x.id === el.dataset.id).state = 'skip'; paintRead(); return false; },
    'setup-finish': () => {
      const gone = S.read ? S.read.src.filter((s) => s.state !== 'done').map((s) => SRC_FILE[s.id]) : [];
      S.files = WH.FILES.map((f) => ({ ...f })).filter((f) => !gone.includes(f.source) && f.source !== 'Added by you');   // a new Warehouse has nothing of the user's yet
      S.ready = true; S.ui.booted = false; S.seen.clear(); S.next = 'new'; localStorage.setItem('wh-next', 'new'); save(); go('/'); return false;
    },
    // import
    'imp-go': (el) => {
      const id = el.dataset.id;
      if (id === 'ai') { Object.assign(S.ui, { modal: 'import-ai', impText: '', errs: {} }); return; }
      if (id === 'files') { $('#imp-files').click(); return false; }
      impRun(id);
    },
    'imp-app': (el) => { S.ui.impApp = el.dataset.id; },
    'imp-save': () => {
      if (!S.ui.impText.trim()) { S.ui.errs.imp = `Paste what ${impName()} wrote back.`; anim.add('err'); return; }
      S.ui.modal = null; S.ui.errs = {}; impRun('ai');
    },
    'setup-again': () => { S.imp = {}; S.ui.impFiles = 0; S.ready = false; S.read = null; S.ui.menu = null; save(); go('/setup/brand'); return false; },
    // connect
    'conn-tab': (el) => { S.ui.conn = { tab: el.dataset.id, state: on(el.dataset.id) ? 'ok' : 'idle' }; anim.add('conn'); },
    'connect-open': (el) => { const t = el.dataset.id || S.apps[0] || 'claude'; S.ui.conn = { tab: t, state: on(t) ? 'ok' : 'idle' }; S.ui.modal = 'connect'; S.ui.menu = null; S.ui.errs = {}; },
    'conn-check': () => {
      const c = S.ui.conn; c.state = 'checking'; anim.add('conn');
      T.conn = setTimeout(() => { c.state = 'ok'; if (!on(c.tab)) S.apps = [...S.apps, c.tab]; save(); anim.add('conn'); render(); }, 1500);
    },
    // the app
    home: (el, e) => { e.preventDefault(); const r = route(); S.ui.morph = r.name === 'f' ? r.a : null; go('/', { morph: r.name === 'f' }); return false; },
    'open-folder': (el, e) => {
      e.preventDefault();
      const old = $('.cover[style*="view-transition-name"]'); if (old) old.style.viewTransitionName = '';
      $('.cover', el).style.viewTransitionName = 'cover';
      S.ui.morph = el.dataset.id; go(`/f/${el.dataset.id}`, { morph: true }); return false;
    },
    'open-file': (el) => { const r = route(); clearTimeout(T.close); S.ui.menu = null; if (r.b && r.b !== el.dataset.id) anim.add('step'); go(`/f/${r.a}/${el.dataset.id}`); return false; },
    'close-file': () => { closeFile(); return false; },
    'step-file': (el, e) => { const r = route(); const list = listOf(r.a); const x = list[list.findIndex((y) => y.id === r.b) + Number(el.dataset.id)]; if (x) { if (e) anim.add('step'); go(`/f/${r.a}/${x.id}`); } return false; },
    kit: (el) => { S.ui.kit = el.dataset.id; anim.add('grid'); },
    grp: (el) => { S.ui.grp = el.dataset.id; anim.add('grid'); },
    'stack-tab': (el) => { Object.assign(S.ui, { grp: 'all', menu: null }); anim.add('grid'); go(`/f/${el.dataset.id}`); return false; },
    sort: (el) => { S.ui.sort = el.dataset.id; S.ui.menu = null; anim.add('grid'); },
    'search-open': () => { Object.assign(S.ui, { modal: 'search', menu: null, search: '', sel: 0 }); },
    'pal-clear': () => { S.ui.search = ''; S.ui.sel = 0; S.ui.palKey = true; const inp = $('#pal-in'); if (inp) { inp.value = ''; inp.focus(); } },
    'pal-go': (el, e) => {
      if (e && e.preventDefault) e.preventDefault();
      const list = flat(found()); const it = list[el.dataset.i != null ? Number(el.dataset.i) : Math.min(S.ui.sel, list.length - 1)];
      if (!it) return false;
      S.ui.modal = null; S.ui.search = ''; go(it.href); return false;
    },
    pick: () => { $('#file').click(); return false; },
    // one file: download, copy its link, rename, move, delete (the last three can be undone)
    download: (el) => { const x = fileById(el.dataset.id); S.ui.menu = null; toast(x.kind === 'link' ? `Opening ${x.url}` : `Downloading ${x.name}`); },
    'copy-link': (el) => {
      const x = fileById(el.dataset.id);
      const text = x.kind === 'link' ? `https://${x.url}` : `https://warehouse.shopos.ai/${S.brand.id}/${x.folder}/${encodeURIComponent(x.name)}`;
      try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* prototype */ }
      S.ui.menu = null; toast('Link copied');
    },
    rename: (el) => { const x = fileById(el.dataset.id); Object.assign(S.ui, { menu: null, modal: 'rename', fileId: x.id, rename: x.name, errs: {} }); },
    'rename-save': () => {
      const x = fileById(S.ui.fileId); const name = S.ui.rename.trim(); const was = x.name;
      if (!name) { S.ui.errs.rename = 'Give the file a name.'; return; }
      if (S.files.some((y) => y !== x && y.folder === x.folder && y.name.toLowerCase() === name.toLowerCase())) { S.ui.errs.rename = 'Another file here has that name.'; return; }
      S.ui.modal = null; S.ui.fileId = null;
      if (name === was) return;
      x.name = name; toast('Renamed', { label: 'Undo', fn: () => { x.name = was; } });
    },
    'move-open': (el) => { Object.assign(S.ui, { menu: null, modal: 'move', fileId: el.dataset.id }); },
    'move-file': (el) => {
      const r = route(); const x = fileById(S.ui.fileId || r.b); const from = x.folder; const to = folder(el.dataset.id);
      x.folder = to.id; Object.assign(S.ui, { menu: null, modal: null, fileId: null });
      toast(`Moved to ${to.name}`, { label: 'Undo', fn: () => { x.folder = from; } });
      go(`/f/${from}`); return false;
    },
    'delete-file': (el) => { const r = route(); trashFile(fileById(el.dataset.id)); go(`/f/${r.a}`); return false; },
    // the four ShopOS folders: add, edit and save one item
    'shop-new': () => { Object.assign(S.ui, { modal: 'shop', menu: null, errs: {}, se: seFrom({ folder: shopOf(route().a).id }) }); },
    'shop-edit': (el) => { Object.assign(S.ui, { modal: 'shop', menu: null, errs: {}, se: seFrom(fileById(el.dataset.id)) }); },
    'shop-save': () => {
      const e = S.ui.se, f = folder(e.folder), name = e.name.trim(), desc = e.desc.trim();
      const steps = e.steps.split('\n').map((t) => t.replace(/^\s*(\d+[.)]|[-•])\s*/, '').trim()).filter(Boolean);
      const url = e.url.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
      S.ui.errs = {};
      if (!name) S.ui.errs.sename = 'Give it a name.';
      else if (S.files.some((y) => y.folder === f.id && y.id !== e.id && y.name.toLowerCase() === name.toLowerCase())) S.ui.errs.sename = `There’s already a ${f.one} with that name.`;
      if (!desc) S.ui.errs.sedesc = f.kind === 'dashboard' ? 'Say what it tracks, in a few words.' : 'Say what it does, in a few words.';
      if ((f.kind === 'skill' || f.kind === 'workflow') && !steps.length) S.ui.errs.sesteps = 'Add at least one step.';
      if (f.kind === 'dashboard' && !/^[^\s.]+\.[^\s]+$/.test(url)) S.ui.errs.seurl = url ? 'That doesn’t look like a link.' : 'Paste the link to the dashboard.';
      if (Object.keys(S.ui.errs).length) return;
      const fields = { name, desc };
      if (f.kind === 'skill') Object.assign(fields, { steps, text: `# ${name}\n\n${desc}\n\n## Steps\n${steps.map((t, i) => `${i + 1}. ${t}`).join('\n')}` });
      if (f.kind === 'workflow') Object.assign(fields, { steps, size: plural(steps.length, 'step') });
      if (f.kind === 'routine') fields.sched = { days: e.day === 'all' ? [0, 1, 2, 3, 4, 5, 6] : [Number(e.day)], h: Number(e.h) };
      if (f.kind === 'dashboard') Object.assign(fields, { url, tool: e.tool.trim() || url.split('/')[0] });
      S.ui.modal = null; S.ui.se = null; anim.add('grid');
      if (e.id) {
        const x = fileById(e.id), was = { ...x };
        Object.assign(x, fields, { added: new Date() });
        toast(`${name} saved`, { label: 'Undo', fn: () => { Object.assign(x, was); } });
        return;
      }
      const x = { id: 'u' + (++uid), folder: f.id, kind: f.kind, source: 'Added by you', added: new Date(), size: f.kind === 'dashboard' ? 'Link' : '1 KB', tags: [], isNew: true, ...fields };
      S.files.unshift(x);
      toast(`${name} added to ${f.name}`);
      setTimeout(() => { x.isNew = false; }, 1600);
    },
    // a dashboard opens where it lives, in its own tab (mocked here: the prototype says where it would go)
    'dash-open': (el) => {
      const d = (el && el.dataset && el.dataset.id && fileById(el.dataset.id)) || mainDash();
      S.ui.menu = null;
      if (!d) { go('/f/dashboards'); return false; }
      toast(`Opening ${d.name} in ${d.tool}`);
    },
    // the ShopOS panel: open it, its tabs, close it
    'hub-open': () => { hubTab('brief'); },
    'hub-tab': (el) => { hubTab(el.dataset.id); },
    'hub-write': () => { hubTab('brief'); S.ui.focus = '#in-bneed'; },
    'hub-close': () => { closeHub(); return false; },
    // the brief: attach, send
    'brief-attach': () => { Object.assign(S.ui, { modal: 'attach', attq: '', attSel: S.ui.brief.files.slice(), errs: {} }); },
    'att-tog': (el) => { const id = el.dataset.id, l = S.ui.attSel, i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); say(l.length ? `${plural(l.length, 'file')} picked` : 'None picked'); },
    'att-save': () => { S.ui.brief.files = S.ui.attSel.slice(); say(S.ui.brief.files.length ? `${plural(S.ui.brief.files.length, 'file')} attached` : 'Nothing attached'); S.ui.modal = null; S.ui.focus = '[data-act="brief-attach"]'; },
    'brief-unattach': (el) => { say(`Removed ${(fileById(el.dataset.id) || {}).name || 'the file'}`); S.ui.brief.files = S.ui.brief.files.filter((id) => id !== el.dataset.id); S.ui.focus = '[data-act="brief-attach"]'; },
    'brief-send': () => {
      const b = S.ui.brief;
      ['bneed', 'bstudio'].forEach((k) => delete S.ui.errs[k]);
      if (!b.text.trim()) S.ui.errs.bneed = 'Say what you need, in a few words.';
      if (!b.studio) S.ui.errs.bstudio = 'Pick a studio.';
      if (S.ui.errs.bneed || S.ui.errs.bstudio) return;
      b.state = 'sending';
      clearTimeout(T.brief);
      // sent: it becomes a ticket, the form empties, and the panel shows the tickets (a toast if the panel was closed)
      T.brief = setTimeout(() => {
        S.tickets.unshift({ id: 'tk-' + Date.now(), text: b.text.trim(), more: b.more.trim(), studio: b.studio, files: b.files.length, at: Date.now(), status: 'sent' });
        S.ui.brief = newBrief();
        if (S.ui.hub && route().name === 'home') {
          const here = !S.ui.modal && (lost() || document.activeElement.closest('#hub'));   // not if someone moved on, say into search
          Object.assign(S.ui, { hub: 'tickets', sent: b.studio });
          anim.add('brief');
          if (here) S.ui.focus = '#sent-h';
        } else toast(`Brief sent to ${studioName(b.studio)}`);
        render();
      }, 1200);
    },
    'rule-new': () => { Object.assign(S.ui, { modal: 'rule', menu: null, errs: {}, rname: '', rtext: '', rapp: 'all' }); },
    'rule-save': () => {
      const name = S.ui.rname.trim(), text = S.ui.rtext.trim();
      S.ui.errs = {};
      if (!name) S.ui.errs.rname = 'Give the rule a name.';
      if (!text) S.ui.errs.rtext = 'Write the rule.';
      if (Object.keys(S.ui.errs).length) return;
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.md';
      S.files.unshift({ id: 'u' + (++uid), folder: 'playbook', name: slug, kind: 'doc', group: 'rule', status: 'approved', ver: 1, applies: S.ui.rapp, text: `# ${name}\n\n${text}`, source: 'Added by you', added: new Date(), size: '1 KB', tags: [], isNew: true });
      S.ui.modal = null; anim.add('grid'); toast(`${name} added. Claude and ChatGPT follow it from now on.`);
      setTimeout(() => { S.files.forEach((x) => { x.isNew = false; }); }, 1600);
    },
    'comp-new': () => { Object.assign(S.ui, { modal: 'comp', menu: null, errs: {}, cname: '', curl: '', cig: '' }); },
    'comp-save': () => {
      const name = S.ui.cname.trim(), url = S.ui.curl.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
      S.ui.errs = {};
      if (!name) S.ui.errs.cname = 'Add their name.';
      if (!/^[^\s.]+\.[^\s]+$/.test(url)) S.ui.errs.curl = url ? 'That doesn’t look like a website.' : 'Add their website.';
      if (Object.keys(S.ui.errs).length) return;
      S.files.unshift({ id: 'u' + (++uid), folder: 'competitors', name, kind: 'link', url, source: 'Added by you', added: new Date(), size: 'Link', tags: S.ui.cig.trim() ? [S.ui.cig.trim().replace(/^@?/, '@')] : [], isNew: true });
      S.ui.modal = null; anim.add('grid'); toast(`${name} added to Competitors`);
      setTimeout(() => { S.files.forEach((x) => { x.isNew = false; }); }, 1600);
    },
    'add-link': () => {
      const url = S.ui.link.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!/^[^\s.]+\.[^\s]+$/.test(url)) { S.ui.errs.link = url ? 'That doesn’t look like a link.' : 'Paste a link first.'; return; }
      const fid = (folder(route().a) || folder('inspiration')).id;
      S.files.unshift({ id: 'u' + (++uid), folder: fid, name: url.split('/')[0], kind: 'link', url, source: 'Added by you', added: new Date(), size: 'Link', tags: [], isNew: true });
      S.ui.modal = null; S.ui.link = ''; anim.add('grid'); toast(`Link added to ${folder(fid).name}`);
      setTimeout(() => { S.files.forEach((x) => { x.isNew = false; }); }, 1600);
    },
    // moodboards
    'board-new': () => { Object.assign(S.ui, { modal: 'board', menu: null, errs: {}, bname: '', bitems: [], btab: 'upload', blink: '' }); },
    'board-tab': (el) => { if (S.ui.btab !== el.dataset.id) { S.ui.btab = el.dataset.id; anim.add('btab'); } },
    'board-file': () => { $('#bfile').click(); return false; },
    'board-link': () => {
      const url = S.ui.blink.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!/^[^\s.]+\.[^\s]+$/.test(url)) { S.ui.errs.blink = url ? 'That doesn’t look like a link.' : 'Paste a link first.'; return; }
      boardAdd([{ k: 'l' + (++uid), url, name: url }]); S.ui.blink = '';
    },
    // picking from Media toggles in place, so the grid keeps its scroll and focus stays on the picture
    'board-pick': (el) => {
      const x = fileById(el.dataset.id), i = S.ui.bitems.findIndex((y) => y.k === x.id);
      if (i < 0) S.ui.bitems.push({ k: x.id, img: x.img, name: x.name }); else S.ui.bitems.splice(i, 1);
      if (S.ui.errs.bitems) { delete S.ui.errs.bitems; return; }     // repaint once, to take the error away
      el.setAttribute('aria-pressed', i < 0);
      boardStrip();
      return false;
    },
    'board-drop': (el) => {
      S.ui.bitems = S.ui.bitems.filter((y) => y.k !== el.dataset.id);
      const pick = $(`.bpick__i[data-id="${el.dataset.id}"]`); if (pick) pick.setAttribute('aria-pressed', 'false');
      boardStrip(); return false;
    },
    'board-save': () => {
      const name = S.ui.bname.trim(), items = S.ui.bitems;
      if (!name) S.ui.errs.bname = 'Give it a name.';
      if (items.length < 2) S.ui.errs.bitems = 'Add at least two pictures or links.';
      if (S.ui.errs.bname || S.ui.errs.bitems) return;
      const pics = items.filter((x) => x.img).map((x) => x.img), links = items.filter((x) => x.url).map((x) => x.url);
      S.files.unshift({ id: 'u' + (++uid), folder: 'inspiration', name, kind: 'board', pics, links, source: 'Added by you', added: new Date(), size: links.length ? plural(items.length, 'item') : plural(pics.length, 'picture'), tags: ['moodboard'], isNew: true });
      Object.assign(S.ui, { modal: null, bname: '', bitems: [], blink: '' }); anim.add('grid'); toast(`${name} added to ${folder('inspiration').name}`);
      setTimeout(() => { S.files.forEach((x) => { x.isNew = false; }); }, 1600);
    },
    tr: (el) => { S.ui.tr = el.dataset.id; anim.add('grid'); },
    scope: (el) => { S.ui.scope = el.dataset.id; S.ui.menu = null; },
    limit: (el) => { S.limit = +el.dataset.id; S.ui.menu = null; toast(S.limit ? `Daily limit set to ${S.limit.toLocaleString('en')} credits` : 'No daily limit'); },
    use: (el) => { const f = folder(route().a); S.use[f.id] = el.dataset.id; S.ui.menu = null; toast(el.dataset.id === 'search' ? `${f.name} is search only. The AI stops loading it.` : `Claude and ChatGPT read ${f.name} again.`); },
    applies: (el) => { const [k, id] = el.dataset.id.split('|'); const t = fileById(k); t.applies = id; S.ui.menu = null; toast(`Applies to ${id === 'all' ? 'the whole brand' : appliesName(id)} now`); },
    'proc-toggle': () => { S.proc.on = !S.proc.on; S.procLog.unshift([`v${S.procLog.length + 1}`, `Vedant ${S.proc.on ? 'turned processing back on' : 'paused processing'}`, 'Today']); toast(S.proc.on ? 'Processing is on again.' : 'Paused. New reviews wait unread.'); },
    'proc-edit': () => { S.ui.procText = S.proc.text; S.ui.modal = 'proc-edit'; S.ui.menu = null; },
    'proc-save': () => { const t = S.ui.procText.trim(); if (t && t !== S.proc.text) { S.proc.text = t; S.procLog.unshift([`v${S.procLog.length + 1}`, 'Vedant changed the instructions', 'Today']); toast('Saved. New reviews use it from now on.'); } closeModal(); return false; },
    'proc-retry': (el) => { fileById(el.dataset.id).proc = 'skipped'; toast('Skipped. There’s still no text in it to read.'); },
    restore: (el) => {
      const t = S.trash.find((y) => y.id === el.dataset.id);
      S.trash = S.trash.filter((y) => y !== t);
      S.files.push(t.file || { id: 'r' + Date.now(), folder: t.to, name: t.name, kind: /\.pdf$/.test(t.name) ? 'pdf' : /\.jpg$/.test(t.name) ? 'image' : 'doc', size: '1 KB', tags: [], added: Date.now(), source: 'Restored from the Trash', text: t.text, ...(t.kind === 'Rule' ? { group: 'rule', status: 'approved', ver: 1, applies: 'all' } : t.kind === 'Note' ? { group: 'note' } : {}) });
      toast(`Restored to ${goesTo(t)}`);
    },
    modal: (el) => { S.ui.modal = el.dataset.id; S.ui.menu = null; S.ui.errs = {}; S.ui.rdm = 'all'; S.ui.rdmOpen = null; },
    'rdm-pick': (el) => {
      const id = el.dataset.id, [fid, grp] = id.split(':');
      const top = WALL.find((o) => o.id === fid);
      if (!grp && top && (top.of || GROUPS[fid]) && S.ui.rdmOpen !== fid) { S.ui.rdmOpen = fid; anim.add('rdm-tree'); }   // picking a card opens it and closes the other
      if (S.ui.rdm === id) return;
      S.ui.rdm = id; anim.add('rdm');
    },
    'rdm-tog': (el) => {
      const fid = el.dataset.id;
      if (S.ui.rdmOpen === fid) S.ui.rdmOpen = null;
      else { S.ui.rdmOpen = fid; anim.add('rdm-tree'); }
    },
    'close-modal': () => { closeModal(); return false; },
    overlay: (el, e) => { if (e.target === el) closeModal(); return false; },
    'toast-action': () => {
      const a = toast.action, el = $('#toasts'), t = el.firstElementChild;
      clearTimeout(toastTimer);
      if (t) { t.classList.add('is-leaving'); setTimeout(() => { if (el.firstElementChild === t) el.innerHTML = ''; }, 200); }
      if (a) a.fn();
    },
    // flows
    flow: (el) => { const [f, i] = el.dataset.id.split(':'); S.flow = { f, i: Number(i) }; runFlow(); return false; },
    'flow-step': (el) => { S.flow.i = Math.max(0, Math.min(FLOW[S.flow.f].steps.length - 1, S.flow.i + Number(el.dataset.id))); runFlow(); return false; },
    'flow-end': () => { S.flow = null; S.ui.menu = null; },
    'flow-reset': () => { S.flow = null; S.apps = []; Object.assign(S, seed()); S.seen.clear(); at('/signin', out); return false; },
  };

  /* ================= events ================= */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    const scrim = e.target.matches('.has-pop');   // on a phone, the dim area around a menu sheet (the .has-pop's own ::before)
    if (S.ui.menu && (scrim || !e.target.closest('.has-pop, #jumper'))) { S.ui.menu = null; if (!el || scrim) return render(); }
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (fn && fn(el, e) !== false) render();
  });
  document.addEventListener('submit', (e) => e.preventDefault());
  // in the search pop-up, the row under the pointer is the chosen one (its details show on the right)
  document.addEventListener('mousemove', (e) => {
    if (S.ui.modal !== 'search') return;
    const row = e.target.closest && e.target.closest('.pal__row');
    if (row && Number(row.dataset.i) !== S.ui.sel) { S.ui.sel = Number(row.dataset.i); render(); }
  });
  // a picture that failed to arrive is asked for again, up to three times
  document.addEventListener('error', (e) => {
    const el = e.target;
    if (!el || el.tagName !== 'IMG' || !el.getAttribute('src').startsWith('assets/')) return;
    const n = Number(el.dataset.retry || 0);
    if (n >= 3) return;
    el.dataset.retry = n + 1;
    setTimeout(() => { el.src = `${el.getAttribute('src').split('?')[0]}?retry=${n + 1}`; }, 400 * (n + 1));
  }, true);
  document.addEventListener('input', (e) => {
    const el = e.target;
    if ('otp' in el.dataset) {   // the code: digits only; the boxes follow as you type, and the sixth digit signs you in
      const v = el.value.replace(/\D/g, '').slice(0, 6);
      if (el.value !== v) el.value = v;
      S.ui.code = v;
      if (S.ui.errs.code) { delete S.ui.errs.code; render(); }
      const box = el.closest('.otp'); if (box) box.querySelectorAll('.otp__c').forEach((c, i) => { c.textContent = v[i] || ''; c.classList.toggle('is-next', i === Math.min(v.length, 5)); });
      if (v.length === 6) { ACT['code-check'](); render(); }
      return;
    }
    if (!el.dataset || !el.dataset.bind) return;
    setPath(el.dataset.bind, el.value);
    const had = el.dataset.err && S.ui.errs[el.dataset.err];
    if (had) delete S.ui.errs[el.dataset.err];
    if (el.dataset.bind === 'ui.search') { S.ui.sel = 0; S.ui.palKey = true; }
    if (had || 'live' in el.dataset) render();
  });
  document.addEventListener('keydown', (e) => {
    const r = route();
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (S.ui.modal === 'search' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      const n = flat(found()).length;
      if (n) { S.ui.sel = (Math.min(S.ui.sel, n - 1) + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; S.ui.palKey = true; render(); }
      return;
    }
    const menu = e.target.closest && e.target.closest('[role="menu"]');
    if (menu && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const items = [...menu.querySelectorAll('[role^="menuitem"]:not([disabled])')], i = items.indexOf(e.target), n = items.length;
      items[e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n].focus();
      return;
    }
    if (menu && e.key === 'Tab') { e.preventDefault(); S.ui.menu = null; render(); return; }
    if (e.key === 'Tab' && S.ui.modal) {   // a dialog keeps focus inside it
      const box = $('#modal');
      const fs = [...box.querySelectorAll('button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((n) => n.getClientRects().length);
      const i = fs.indexOf(document.activeElement);
      if (fs.length && e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); }
      else if (fs.length && !e.shiftKey && (i === -1 || i === fs.length - 1)) { e.preventDefault(); fs[0].focus(); }
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && S.user && S.ready) { e.preventDefault(); if (!S.ui.modal) { ACT['search-open'](); render(); } return; }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.enter) { e.preventDefault(); if (ACT[e.target.dataset.enter](e.target, e) !== false) render(); return; }
    // tabs: the arrow keys, Home and End move along them
    const tab = e.target.closest && e.target.closest('[role="tab"]');
    if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      const ts = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')], i = ts.indexOf(tab);
      const to = ts[e.key === 'Home' ? 0 : e.key === 'End' ? ts.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + ts.length) % ts.length];
      e.preventDefault(); to.focus(); to.click(); return;
    }
    if (e.key === 'Escape') {
      if (S.ui.modal) return closeModal();
      if (S.ui.menu) { S.ui.menu = null; return render(); }
      if (r.name === 'f' && r.b) return closeFile();
      if (r.name === 'home' && S.ui.hub) return closeHub();
      return;
    }
    if (typing || S.ui.modal) return;
    if (e.key === '/' && S.user && S.ready) { e.preventDefault(); ACT['search-open'](); render(); return; }
    if (e.altKey && S.flow && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); ACT['flow-step']({ dataset: { id: e.key === 'ArrowRight' ? 1 : -1 } }); return; }
    if (r.name === 'f' && r.b && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); ACT['step-file']({ dataset: { id: e.key === 'ArrowRight' ? 1 : -1 } }); }
  });
  // Sloosh's eyes follow the pointer, the way its logo's do
  let eyes = 0;
  document.addEventListener('pointermove', (e) => {
    if (eyes || REDUCED.matches) return;
    eyes = requestAnimationFrame(() => {
      eyes = 0; const fab = $('.hubfab'); if (!fab) return;
      const b = fab.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
      fab.style.setProperty('--lx', (dx / d * k).toFixed(2)); fab.style.setProperty('--ly', (dy / d * k).toFixed(2));
    });
  }, { passive: true });
  // dropping files anywhere in the app
  const hasFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  const inApp = () => S.user && S.ready && !S.ui.modal;
  window.addEventListener('dragenter', (e) => { if (hasFiles(e) && inApp() && !S.ui.drag) { S.ui.drag = true; render(); } });
  window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener('dragleave', (e) => { if (!e.relatedTarget && S.ui.drag) { S.ui.drag = false; render(); } });
  window.addEventListener('drop', (e) => { if (!hasFiles(e)) return; e.preventDefault(); S.ui.drag = false; const r = route(); if (S.ui.modal !== 'board' && inApp() && r.name === 'f' && r.a === 'inspiration') ACT['board-new'](); else if (inApp() && r.name === 'f' && (r.a === 'competitors' || r.a === 'playbook' || shopOf(r.a))) { ACT[r.a === 'playbook' ? 'rule-new' : r.a === 'competitors' ? 'comp-new' : 'shop-new'](); render(); return; } if (S.ui.modal === 'board') boardFiles(e.dataTransfer.files); else if (inApp()) fileIn(e.dataTransfer.files); else render(); });
  document.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT' && e.target.dataset.bind) { setPath(e.target.dataset.bind, e.target.value); if (e.target.dataset.err && S.ui.errs[e.target.dataset.err]) { delete S.ui.errs[e.target.dataset.err]; render(); } } if (e.target.id === 'in-rapp') S.ui.rapp = e.target.value; if (e.target.id === 'bfile') { boardFiles(e.target.files); e.target.value = ''; } if (e.target.id === 'imp-files' && e.target.files.length) { S.ui.impFiles = e.target.files.length; e.target.value = ''; impRun('files'); render(); } });
  $('#file').addEventListener('change', (e) => { fileIn(e.target.files); e.target.value = ''; });

  let per = innerWidth > 620;
  window.addEventListener('resize', () => { const p = innerWidth > 620; if (p !== per) { per = p; render(); } });
  window.addEventListener('hashchange', render);

  applyTheme();
  render();
})();
