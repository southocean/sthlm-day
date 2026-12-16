/* comic-layout.js: crop-aware comic page layouts with slanted gutters.
   No dependencies. Works in the browser (window.ComicLayout) and in Node (require).

   THE IDEA
   1. Every picture has a SUBJECT BOX: the smallest part of it that still shows everything that matters
      (the character(s) and what they are doing), as fractions [x0, y0, x1, y1] of the picture.
      From that box follows the range of panel shapes the picture survives:
        - a WIDE panel crops top and bottom, so it may be at most   aspect / boxHeight   wide,
        - a TALL panel crops the sides, so it must be at least       aspect * boxWidth    wide.
   2. A page is a GUILLOTINE TREE: the sheet is cut into rows or columns, each of those again the other way, down to
      the panels. Every tree with 2-3 pieces per cut is a candidate, so pages come in many shapes.
   3. Each tree is FITTED to the pictures: its cut positions move until every panel is inside its picture's range,
      the important panels are big and none is too small. When the cuts cannot get a panel into range, the panel is
      narrowed (or shortened) on its inner side, so the gutter next to it grows thicker: a DYNAMIC GUTTER.
   4. Among the trees that fit well, a SEED picks one, so two pages with the same pictures still look different.
   5. Every cut line gets a SLANT (a different amount and direction per page). Both panels beside a cut share the
      same slanted line, so the gutter stays an even band.

   API
     ComicLayout.layout(panels, W, H, opts) -> [{ q, rect, pos, aspect, lo, hi }] (+ .id, .options)
       panels: [{ aspect, box?, weight? }] in reading order
               aspect = picture width / height; box = subject box (default [.1,.1,.9,.9]);
               weight = how much the panel matters (1 normal, 1.3 important, >= 1.5 payoff: never a small panel)
       W, H:   the page in px
       opts:   { gutter, slantRows, slantCols, minSide, seed, force, margin }
               gutter    gap between panels (px)                     default 1.2 % of W
               slantRows how far a horizontal cut's ends lean (px)   default 2 % of H   (0 = straight)
               slantCols how far a vertical cut's ends lean (px)     default 1.8 % of W
               minSide   no panel's short side below this (px)       default 27 % of min(W, H)
               seed      integer; same seed + same pictures = same page
               force     a tree id (from .candidates) to use instead of the seeded pick
               margin    how far below the best score a shape may be and still be picked (default 3)
       returns per panel:
         q     the panel's 4 corners [[x%, y%] x4] (top-left, top-right, bottom-right, bottom-left), % of the page
         rect  the unslanted panel {x, y, w, h} in px (inside the slot; smaller than it where the gutter grew)
         pos   'x% y%' : the object-position that keeps the subject box centred in what the panel shows
     ComicLayout.candidates(panels, W, H, opts) -> every tree id that fits, best first
     ComicLayout.range(panel) -> { lo, hi } the panel aspects this picture survives
     ComicLayout.autoBox(imageData, w, h) -> subject box from transparency, or from difference to the corner colour
*/
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ComicLayout = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DEFAULT_BOX = [0.1, 0.1, 0.9, 0.9];

  function range(p) {
    const b = p.box || DEFAULT_BOX, A = p.aspect || 1.5;
    let lo = Math.max(0.42, A * (b[2] - b[0])), hi = Math.min(3.4, A / (b[3] - b[1]));
    if (lo > hi) { const m = Math.max(0.42, Math.min(3.4, A)); lo = hi = m; } // the box is bigger than any crop allows: show it whole
    return { A, b, lo, hi };
  }

  /* ---- the trees: 'R(...)' stacks pieces top to bottom, 'C(...)' puts them side by side, 'x' is a panel ---- */
  const TREES = {};
  function trees(n, dir) {
    const k = dir + n; if (TREES[k]) return TREES[k];
    if (n === 1) return (TREES[k] = ['x']);
    const out = [], other = dir === 'R' ? 'C' : 'R';
    (function parts(left, acc) {
      if (!left) {
        if (acc.length < 2) return;
        let combos = [[]];
        acc.forEach(p => { const sub = p === 1 ? ['x'] : trees(p, other), nx = []; combos.forEach(c => sub.forEach(s => nx.push(c.concat([s])))); combos = nx; });
        combos.forEach(c => out.push(dir + '(' + c.join(',') + ')'));
        return;
      }
      if (acc.length >= 3) return;
      for (let p = 1; p <= left; p++) if (!(acc.length === 0 && p === n)) parts(left - p, acc.concat([p]));
    })(n, []);
    return (TREES[k] = out);
  }
  function parse(s) {
    let i = 0;
    function node() {
      if (s[i] === 'x') { i++; return null; }
      const d = s[i]; i += 2; const kids = [];
      for (;;) { kids.push(node()); if (s[i] === ',') { i++; continue; } i++; break; }
      return { d, kids, w: kids.map(() => 1) };
    }
    return node();
  }
  function nodes(t, out) { out = out || []; if (t) { out.push(t); t.kids.forEach(k => nodes(k, out)); } return out; }

  /* ---- placing a tree on the sheet: every panel learns which cut line borders each of its edges ---- */
  function place(t, W, H, g) {
    const out = [];
    (function go(t, x, y, w, h, E) {
      if (!t) { out.push({ x, y, w, h, E }); return; }
      const n = t.kids.length, sum = t.w.reduce((a, b) => a + b, 0), span = (t.d === 'C' ? w : h) - g * (n - 1), ln = t.lines || [];
      let at = t.d === 'C' ? x : y;
      t.kids.forEach((k, j) => {
        const len = span * t.w[j] / sum, E2 = Object.assign({}, E);
        if (j > 0) E2[t.d === 'C' ? 'l' : 't'] = ln[j - 1];
        if (j < n - 1) E2[t.d === 'C' ? 'r' : 'b'] = ln[j];
        if (t.d === 'C') go(k, at, y, len, h, E2); else go(k, x, at, w, len, E2);
        at += len + g;
      });
    })(t, 0, 0, W, H, {});
    return out;
  }
  // each cut line gets its slant once per page: s = how far its ends lean (px), c / half = its middle and half length
  function setLines(t, W, H, rnd, amp) {
    (function go(t, x, y, w, h) {
      if (!t) return;
      const sum = t.w.reduce((a, b) => a + b, 0), span = t.d === 'C' ? w : h;
      t.lines = []; let at = t.d === 'C' ? x : y;
      t.kids.forEach((k, j) => {
        const len = span * t.w[j] / sum;
        if (j < t.kids.length - 1) {
          const s = (rnd() < 0.5 ? -1 : 1) * (t.d === 'C' ? amp.c : amp.r) * (0.5 + rnd() * 0.7);
          t.lines.push(t.d === 'C' ? { s, c: y + h / 2, half: h / 2 } : { s, c: x + w / 2, half: w / 2 });
        }
        if (t.d === 'C') go(k, at, y, len, h); else go(k, x, at, w, len);
        at += len;
      });
    })(t, 0, 0, W, H);
  }
  const off = (L, p) => L ? L.s * Math.max(-1, Math.min(1, (p - L.c) / L.half)) : 0;

  /* ---- fitting ---- */
  // a slot the picture cannot fill is narrowed on its INNER side (never pulled off the page edge): the gutter grows
  function shrink(r, rg, W, H) {
    let { x, y, w, h } = r; const a = w / h, eps = 1;
    if (a > rg.hi) { const w2 = h * rg.hi, cut = w - w2, L = x < eps, R = x + w > W - eps; x += L && !R ? 0 : R && !L ? cut : cut / 2; w = w2; }
    else if (a < rg.lo) { const h2 = w / rg.lo, cut = h - h2, T = y < eps, B = y + h > H - eps; y += T && !B ? 0 : B && !T ? cut : cut / 2; h = h2; }
    return { x, y, w, h };
  }
  function score(t, P, W, H, g, minSide) {
    const rs = place(t, W, H, g); let s = 0, worst = 1e9;
    rs.forEach((r, i) => {
      const p = P[i], q = shrink(r, p.rg, W, H), a = q.w / q.h, vis = Math.min(a / p.rg.A, p.rg.A / a), m = Math.min(q.w, q.h);
      const waste = 1 - q.w * q.h / (r.w * r.h), ar = q.w * q.h, minA = minSide * minSide * 1.25;
      s += p.imp * (Math.log(ar / (W * H)) + 0.7 * Math.log(vis)) - 1.5 * waste - 25 * Math.max(0, waste - 0.15); // a thick gutter is fine, a hole in the page is not
      if (m < minSide) s -= 12 * Math.pow((minSide - m) / minSide, 1.2) + 1;
      if (ar < minA) s -= 8 * (minA - ar) / minA + 1;
      const bigA = p.imp >= 1.5 ? 0.2 * W * H : 0; // the payoff panel: never small
      if (ar < bigA) s -= 8 * (bigA - ar) / bigA + 1;
      worst = Math.min(worst, m / minSide, ar / minA, bigA ? ar / bigA : 9, waste > 0.3 ? 0.5 : 9); // no slot left more than 30 % empty
    });
    return { s, worst };
  }
  function fit(id, P, W, H, g, minSide) {
    const t = parse(id), ns = nodes(t);
    let best = score(t, P, W, H, g, minSide);
    [1.6, 1.35, 1.18, 1.08, 1.04].forEach(step => {
      for (let pass = 0; pass < 2; pass++) ns.forEach(nd => nd.w.forEach((w0, j) => {
        for (const f of [step, 1 / step]) {
          nd.w[j] = w0 * f; const sc = score(t, P, W, H, g, minSide);
          if (sc.s > best.s + 1e-9) { best = sc; w0 = nd.w[j]; } else nd.w[j] = w0;
        }
      }));
    });
    return { id, t, s: best.s, worst: best.worst };
  }
  function defaults(W, H, o) {
    o = Object.assign({}, o || {});
    if (o.gutter == null) o.gutter = W * 0.012;
    if (o.slantRows == null) o.slantRows = H * 0.02;
    if (o.slantCols == null) o.slantCols = W * 0.018;
    if (o.minSide == null) o.minSide = Math.min(W, H) * 0.27;
    return o;
  }
  const CACHE = {};
  function all(panels, W, H, o) {
    const key = JSON.stringify(panels.map(p => [p.aspect, p.box, p.weight])) + '|' + Math.round(W) + 'x' + Math.round(H) + '|' + o.minSide + '|' + o.gutter;
    if (CACHE[key]) return CACHE[key];
    if (panels.length > 7) throw new Error('comic-layout: at most 7 panels per page (split the scene over pages)');
    const P = panels.map(p => ({ rg: range(p), imp: p.weight || 1 })), n = panels.length;
    const list = (n === 1 ? ['x'] : trees(n, 'R').concat(trees(n, 'C'))).map(id => fit(id, P, W, H, o.gutter, o.minSide)).sort((a, b) => b.s - a.s);
    return (CACHE[key] = { P, list });
  }
  function candidates(panels, W, H, opts) {
    const o = defaults(W, H, opts);
    return all(panels, W, H, o).list.filter(c => c.worst >= 0.98).map(c => c.id);
  }
  function lcg(x) { // seeds 1, 2, 3 must give unrelated pages: scramble the seed first
    let h = Math.imul((x >>> 0) ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h = ((h ^ (h >>> 16)) >>> 0) || 1;
    return () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }; }

  function layout(panels, W, H, opts) {
    const o = defaults(W, H, opts), { P, list } = all(panels, W, H, o), rnd = lcg(o.seed || 1);
    let pool = list.filter(c => c.worst >= 0.98);
    if (!pool.length) pool = list.slice(0, 1);
    const top = pool.filter(c => c.s >= pool[0].s - (o.margin == null ? 3 : o.margin) * panels.length / 4);
    let pick = top[Math.floor(rnd() * top.length)];
    if (o.force) pick = list.find(c => c.id === o.force) || pick;
    const t = pick.t;
    if (t) setLines(t, W, H, rnd, { r: o.slantRows, c: o.slantCols });
    const rs = t ? place(t, W, H, o.gutter) : [{ x: 0, y: 0, w: W, h: H, E: {} }];
    const out = rs.map((r, i) => {
      const rg = P[i].rg, q = shrink(r, rg, W, H), E = r.E;
      // an edge follows its cut line's slant only where the panel still touches the cut (not where the gutter grew)
      const lx = yy => q.x + (E.l && q.x - r.x < 1 ? off(E.l, yy) : 0), rx = yy => q.x + q.w + (E.r && r.x + r.w - (q.x + q.w) < 1 ? off(E.r, yy) : 0);
      const ty = xx => q.y + (E.t && q.y - r.y < 1 ? off(E.t, xx) : 0), by = xx => q.y + q.h + (E.b && r.y + r.h - (q.y + q.h) < 1 ? off(E.b, xx) : 0);
      const x0 = q.x, x1 = q.x + q.w, y0 = q.y, y1 = q.y + q.h;
      const pts = [[lx(y0), ty(x0)], [rx(y0), ty(x1)], [rx(y1), by(x1)], [lx(y1), by(x0)]].map(c => [+(c[0] / W * 100).toFixed(2), +(c[1] / H * 100).toFixed(2)]);
      // keep the subject box centred in what the panel shows
      const a = q.w / q.h, b = rg.b; let px = 50, py = 50;
      if (a > rg.A) { const f = rg.A / a; if (f < 1) { const o0 = Math.max(0, Math.min(1 - f, (b[1] + b[3]) / 2 - f / 2)); py = o0 / (1 - f) * 100; } }
      else if (a < rg.A) { const f = a / rg.A; if (f < 1) { const o0 = Math.max(0, Math.min(1 - f, (b[0] + b[2]) / 2 - f / 2)); px = o0 / (1 - f) * 100; } }
      return { q: pts, rect: { x: q.x, y: q.y, w: q.w, h: q.h }, pos: px.toFixed(1) + '% ' + py.toFixed(1) + '%', aspect: +a.toFixed(2), lo: +rg.lo.toFixed(2), hi: +rg.hi.toFixed(2) };
    });
    out.id = pick.id; out.options = top.length;
    return out;
  }

  /* subject box from pixels: transparent PNGs use alpha; opaque pictures use the difference to the corner colour
     (works for characters on a flat or near-flat background). Adds a small margin. Returns [x0, y0, x1, y1]. */
  function autoBox(data, w, h, margin) {
    margin = margin == null ? 0.03 : margin;
    let hasAlpha = false;
    for (let i = 3; i < data.length; i += 4 * 97) if (data[i] < 250) { hasAlpha = true; break; }
    const cs = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4], bg = [0, 1, 2].map(c => cs.reduce((a, i) => a + data[i + c], 0) / 4);
    let x0 = w, y0 = h, x1 = -1, y1 = -1; const step = Math.max(1, Math.round(Math.min(w, h) / 400));
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      const on = hasAlpha ? data[i + 3] > 24 : Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > 60;
      if (on) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return DEFAULT_BOX.slice();
    const cl = v => Math.max(0, Math.min(1, v));
    return [cl(x0 / w - margin), cl(y0 / h - margin), cl(x1 / w + margin), cl(y1 / h + margin)].map(v => +v.toFixed(3));
  }

  // the starburst ("BAM!") outline, as % points of its box
  const STARBURST = [[50, 4.1], [57.8, 16], [70.8, 6.8], [71.5, 23.1], [86.9, 20.6], [82.6, 34.3], [93.2, 40.1], [87, 50], [93.1, 59.8], [83, 65.9], [84.7, 77.7], [71.5, 77], [70.2, 91.9], [58.7, 88], [50, 94.7], [42.1, 84.5], [29.3, 93], [25.3, 81], [12.9, 79.6], [17.2, 65.8], [1.4, 61.1], [15.7, 50], [2.1, 39.1], [17.8, 34.5], [14.9, 22], [28.4, 22.9], [30.1, 8.7], [41.3, 12.1]];

  return { layout, candidates, range, trees, autoBox, STARBURST, DEFAULT_BOX };
});
