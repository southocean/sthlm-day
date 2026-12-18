/* Zayn in Stockholm. Vanilla JS + Leaflet, no build step.
   data.js    the plan and the transport
   detail.js  comic pages and the few facts worth having
   vendor-comic-layout.js  the panel layout engine
   admin.enc.js   organisers' gate, opened by a word
   reveal.enc.js  the detour's real content, opened by the countdown */
(() => {
  'use strict';
  const $  = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]);

  const KIND_COLOR = { ice:'#bfe9f6', mystery:'#e9b85c', home:'#f08a5d' };

  const stops = STOPS.map(s => ({ ...s }));
  const byId  = Object.fromEntries(stops.map(s => [s.id, s]));
  let revealed = false;          // organisers' gate is open
  let timeRevealed = false;      // the countdown ran out and someone pulled the lever
  let revealData = null;
  let from = null;

  const hhmm  = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const clock = m => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2,'0')}:${String(((m % 60) + 60) % 60).padStart(2,'0')}`;
  const revealAtMs = () => new Date(`${DAY.dateISO}T${DAY.revealAt}:00`).getTime();

  let toastT;
  const toast = msg => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400);
  };

  const gmaps = s => s.addr
    ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.addr) : null;

  const open = () => revealed || timeRevealed;

  /* ── the title lockup ───────────────────────────────────────── */
  const lk = $('#lockup');
  setTimeout(() => lk.classList.add('done'), 1300);

  /* ── where are you coming from ──────────────────────────────── */
  const FROM_KEY = 'sd_from';
  const loadFrom = () => { try { return FROM.find(p => p.id === localStorage.getItem(FROM_KEY)) || null; } catch { return null; } };

  function openWho() {
    $('#whoGrid').innerHTML = FROM.map(p => `
      <button class="whocard" data-who="${esc(p.id)}">
        <span class="who-emo">${esc(p.emoji)}</span><b>${esc(p.name)}</b></button>`).join('');
    $$('#whoGrid .whocard').forEach(b => b.onclick = () => {
      from = FROM.find(p => p.id === b.dataset.who);
      try { localStorage.setItem(FROM_KEY, from.id); } catch {}
      $('#who').close(); renderAll(); if (map) { redrawLayers(); fitAll(true); }
    });
    if (!$('#who').open) $('#who').showModal();
  }
  $('#whoami').onclick = openWho;

  function renderWhoami() {
    const el = $('#whoami');
    el.hidden = false;                       // always a way back into the picker
    el.innerHTML = from
      ? `<span class="wa-emo">${esc(from.emoji)}</span>${esc(from.name)}<span class="wa-sw">change</span>`
      : `<span class="wa-emo">📍</span>Coming from?`;
  }

  /* ── weather, one line of it ────────────────────────────────── */
  const WMO = c =>
    c === 0 ? ['Clear', '☀️'] : c <= 3 ? ['Cloudy', '⛅'] : c <= 48 ? ['Fog', '🌫️'] :
    c <= 57 ? ['Drizzle', '🌦️'] : c <= 67 ? ['Rain', '🌧️'] : c <= 77 ? ['Snow', '🌨️'] :
    c <= 82 ? ['Showers', '🌧️'] : c <= 86 ? ['Snow showers', '🌨️'] : ['Thunder', '⛈️'];

  async function loadWeather() {
    const el = $('#wx');
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${DAY.lat}&longitude=${DAY.lng}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_speed_10m_max` +
      `&timezone=Europe%2FStockholm&start_date=${DAY.dateISO}&end_date=${DAY.dateISO}`;
    let w = null;
    try {
      const d = (await (await fetch(u)).json()).daily;
      if (d && d.time && d.time.length) w = {
        code: d.weather_code[0], max: d.temperature_2m_max[0], min: d.temperature_2m_min[0],
        precip: d.precipitation_sum[0], snow: d.snowfall_sum[0], wind: d.wind_speed_10m_max[0]
      };
    } catch {}
    if (!w) return;
    const [label, ico] = WMO(w.code);
    el.hidden = false;
    el.innerHTML = `<span class="wx-ico">${ico}</span>
      <b>${Math.round(w.min)}&deg; to ${Math.round(w.max)}&deg;</b>
      <span class="wx-mid">${esc(label.toLowerCase())} · ${Math.round(w.wind)} km/h${
        w.precip > 0 ? ' · ' + (Math.round(w.precip * 10) / 10) + ' mm' : ''}</span>`;
  }

  /* ── transport ──────────────────────────────────────────────── */
  const MODE = { walk:{col:'#8fa2c4',ico:'🚶'}, metro:{col:'#2e9e4f',ico:'Ⓜ'},
                 tram:{col:'#e8862a',ico:'🚊'}, pendel:{col:'#e0699e',ico:'🚆'} };
  const LINECOL = { green:'#2e9e4f', red:'#d9443a', blue:'#2a7fd4', tvar:'#e8862a', pendel:'#e0699e' };
  const legCol = lg => LINECOL[lg.colour] || (MODE[lg.mode] || MODE.walk).col;

  function totals(r) {
    let fast = 0, slow = 0;
    r.legs.forEach(lg => {
      fast += lg.mins; slow += lg.mins;
      // A half-hourly service is planned around, not waited out, so only
      // turn-up-and-go frequencies add worst-case waiting to the total.
      if (lg.mode !== 'walk' && lg.every && lg.every[1] < 20) { fast += 1; slow += lg.every[1]; }
    });
    return { fast, slow };
  }

  let routes = [];
  const rebuildRoutes = () => { routes = ROUTES.map(r => ({ ...r, legs: r.legs.map(l => ({ ...l })) })); };

  // Masked legs keep their endpoints as ? until the reveal, then take the real names.
  function applyNames() {
    routes.forEach(r => {
      if (!r.mask) return;
      const d = open() ? revealData : null;
      const names = d && d.legs && d.legs[r.id];
      if (!names) return;
      if (d.hidden) {
        Object.assign(STN, d.hidden.stn);
        const via = d.hidden.via[r.id];
        if (via) r.legs.forEach((lg, k) => { if (via[k] && via[k].length) lg.via = via[k]; });
      }
      const src = ROUTES.find(x => x.id === r.id);
      let i = 0;
      r.legs.forEach((lg, k) => {
        const o = src.legs[k];
        lg.from = o.from === '?' ? names[i] : o.from;
        lg.to   = o.to   === '?' ? names[i + 1] : o.to;
        i++;
      });
    });
  }

  const routeStrip = r => r.legs.filter(l => l.mode !== 'walk').map(lg =>
    `<span class="line sm" style="background:${legCol(lg)}">${esc(lg.line)}</span>`).join('');

  // A departure board built from the headway, anchored on a known minute.
  // It is a pattern, not SL's timetable, and says so.
  function board(r) {
    const b = r.board; if (!b) return '';
    const start = hhmm(r.leave) + b.walk;
    const rows = [];
    for (let k = 0; k < 3; k++) {
      let dep = Math.ceil((start - b.anchor) / b.every) * b.every + b.anchor + k * b.every;
      rows.push(`<tr><td>${clock(dep)}</td><td>${clock(dep + b.ride)}</td><td>${clock(dep + b.ride + b.tail)}</td></tr>`);
    }
    return `<div class="board">
      <h3>Line ${esc(b.line)} from ${esc(b.stn)}</h3>
      <table><thead><tr><th>Departs</th><th>Change</th><th>There</th></tr></thead>
        <tbody>${rows.join('')}</tbody></table>
      <p class="board-n">Every ${b.every} min on a Saturday. Pattern, not SL's timetable: check the app on the day.</p></div>`;
  }

  function routeBody(r) {
    const t = totals(r);
    return `${board(r)}<ol class="legs">${r.legs.map(lg => {
      const m = MODE[lg.mode] || MODE.walk;
      const badge = lg.line ? `<span class="line" style="background:${legCol(lg)}">${esc(lg.line)}</span>`
                            : `<span class="line line-walk">${m.ico}</span>`;
      const bits = [];
      if (lg.stops) bits.push(`${lg.stops} stops`);
      bits.push(`${lg.mins} min`);
      if (lg.every) bits.push(lg.every[0] === lg.every[1] ? `every ${lg.every[0]} min`
                                                          : `every ${lg.every[0]} to ${lg.every[1]} min`);
      return `<li class="leg">${badge}<div class="leg-b">
        <span class="leg-t">${esc(lg.from)} <i>to</i> ${esc(lg.to)}${lg.dir ? ` <em>· ${esc(lg.dir)}</em>` : ''}</span>
        <span class="leg-m">${bits.join(' · ')}</span></div></li>`;
    }).join('')}</ol>
    <p class="route-sum">${t.fast === t.slow ? t.fast : t.fast + ' to ' + t.slow} min${
      r.leave ? ` · leave ${esc(r.leave)}, there by ${esc(r.arrive)}` : ''}${r.note ? '. ' + esc(r.note) : ''}</p>`;
  }

  function openRoute(id) {
    const r = routes.find(x => x.id === id); if (!r) return;
    $('#sheetBody').innerHTML = `<h2 class="sheet-h">${esc(r.title)}</h2>${routeBody(r)}`;
    $('#sheet').showModal(); $('#sheet').scrollTop = 0;
  }

  const travelRow = (r, label) => {
    const t = totals(r);
    return `<li class="travel" data-route="${esc(r.id)}" tabindex="0">
      <span class="tv-ico" aria-hidden="true">↓</span>
      <span class="tv-b"><b>${label || esc(r.leave) + ' → ' + esc(r.arrive)}</b>
        <span>${t.fast} min</span></span>
      <span class="tv-lines">${routeStrip(r)}</span>
      </li>`;
  };

  /* ── the shape strip + timeline ─────────────────────────────── */
  const masked = s => s.kind === 'mystery' && !open();

  function renderShape() {
    $('#shape').innerHTML = stops.map(s => `
      <span class="sh ${masked(s) ? 'is-mystery' : ''}">
        <i class="dot" style="background:${KIND_COLOR[s.kind]}"></i>
        <b>${esc(s.time)}</b> ${esc(s.short || s.title)}</span>`).join('');
  }

  function renderTimeline() {
    const rows = [];
    const up = routes.find(r => r.id === 'uppsala');
    if (from && from.id === 'uppsala' && up) rows.push(travelRow(up, 'Uppsala → the rink'));
    stops.forEach(s => {
      rows.push(`
        <li class="stop k-${s.kind}" data-sheet="${esc(s.id)}" tabindex="0">
          <span class="info" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5zM12 6.5v13"/></svg></span>
          ${masked(s) ? '<span class="qmark" aria-hidden="true">?</span>' : ''}
          <div class="stop-head">
            <span class="num">${s.n}</span>
            <span class="when">${esc(s.time)} <span class="til">to ${esc(s.until)}</span></span>
          </div>
          <h3>${esc(s.title)}</h3>
          <p class="where">${esc(s.where)}</p>
        </li>`);
      const r = routes.find(x => x.after === s.id);
      if (r) rows.push(travelRow(r));
    });
    $('#tl').innerHTML = rows.join('');
    const ex = routes.filter(r => r.extra);
    $('#extras').innerHTML = ex.length
      ? `<h2 class="sec">If you are joining late</h2>${ex.map(r => `<ul class="tl">${travelRow(r, esc(r.title))}</ul>`).join('')}`
      : '';
  }

  /* ── comic pages ────────────────────────────────────────────── */
  // The layout engine returns slanted panel quads. Pick a seed that gives a
  // row-rooted page so it still reads left to right, top to bottom.
  // How far a page is from a plain grid: the biggest panel over the smallest.
  function spread(pg, n) {
    let lo = Infinity, hi = 0;
    for (let i = 0; i < n; i++) {
      const q = pg[i].q, xs = q.map(c => c[0]), ys = q.map(c => c[1]);
      const a = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
      if (a < lo) lo = a; if (a > hi) hi = a;
    }
    return lo > 0 ? hi / lo : 1;
  }
  function pageFor(panels, w, h) {
    const spec = panels.map(p => ({ aspect: p.aspect || 1, weight: p.weight || 1,
      box: p.box || [.2, .1, .8, .88] }));
    const opts = { gutter: Math.round(w * .022),
      slantRows: Math.round(h * .018), slantCols: Math.round(w * .016) };
    // Aim for a page with one clear hero panel, not the most lopsided one the
    // engine can build: past about three to one the small panels stop reading.
    const WANT = 2.4;
    let best = null, bestMiss = Infinity;
    for (let seed = 1; seed < 60; seed++) {
      const pg = ComicLayout.layout(spec, w, h, { seed, ...opts });
      if (!pg || String(pg.id)[0] !== 'R') continue;          // row-rooted so it reads left to right
      const miss = Math.abs(spread(pg, panels.length) - WANT);
      if (miss < bestMiss) { best = pg; bestMiss = miss; }
      if (miss < 0.35) return pg;
    }
    return best || ComicLayout.layout(spec, w, h, { seed: 1, gutter: opts.gutter });
  }

  // Story pages are set like a justified photo wall: the page grows to fit its
  // pictures, so no panel is ever forced into a shape that cuts someone out.
  // A row is a list of cells and a cell is one panel or a stack of them:
  //   rows:[1, [1,2], 2]  =  one wide, then one tall beside two stacked, then two.
  // `ar` is the shape a panel is shown at. Cuts lean a little, and both
  // neighbours share the same line so the gutter stays even.
  function rowsPage(panels, rows, W) {
    const g = W * .022, leanR = W * .026, leanC = W * .03;
    const ar = p => p.ar || 1.5, out = [];
    const lay = []; let k = 0, y = 0;
    rows.forEach(row => {
      const counts = Array.isArray(row) ? row : Array(row).fill(1);
      const cells = counts.map(n => { const ps = panels.slice(k, k + n), c = { k, n, ps };
        c.S = ps.reduce((a, p) => a + 1 / ar(p), 0); k += n; return c; });
      const h = (W - g * (cells.length - 1) + cells.reduce((a, c) => a + g * (c.n - 1) / c.S, 0))
              / cells.reduce((a, c) => a + 1 / c.S, 0);
      cells.forEach(c => { c.w = (h - g * (c.n - 1)) / c.S; });
      lay.push({ cells, y, h }); y += h + g;
    });
    const H = y - g;
    lay.forEach((b, bi) => {
      const across = (n, x) => (n % 2 ? -1 : 1) * leanR * (x / W - .5);     // the cut under row n
      const top = x => b.y + (bi ? across(bi - 1, x) : 0);
      const bot = x => b.y + b.h + (bi < lay.length - 1 ? across(bi, x) : 0);
      let x = 0;
      b.cells.forEach((c, ci) => {
        const last = ci === b.cells.length - 1, x1 = last ? W : x + c.w;
        const down = (n, yy) => ((bi + n) % 2 ? -1 : 1) * leanC * (.5 - (yy - b.y) / b.h);
        const L = yy => x + (ci ? down(ci - 1, yy) : 0), R = yy => x1 + (last ? 0 : down(ci, yy));
        let py = b.y;
        c.ps.forEach((p, i) => {
          const ph = c.w / ar(p), end = i === c.n - 1, s = (ci % 2 ? -1 : 1) * leanR * .45;
          const t = xx => i ? py + s * ((xx - x) / c.w - .5) : top(xx);
          const d = xx => end ? bot(xx) : py + ph + s * ((xx - x) / c.w - .5);
          out[c.k + i] = { q: [[L(py), t(x)], [R(py), t(x1)], [R(py + ph), d(x1)], [L(py + ph), d(x)]]
            .map(v => [v[0] / W * 100, v[1] / H * 100]) };
          py += ph + g;
        });
        x += c.w + g;
      });
    });
    out.H = H;
    return out;
  }

  // Loud pages are broken by hand instead of set in rows. `shards` gives each
  // panel its corners, clockwise, x and y both in % of the page WIDTH, with
  // neighbours sharing corners: diagonals, spikes, lightning cuts. Every edge
  // that is not the page's own is pulled in half a gutter, so gaps stay even.
  function shardsPage(shards, W) {
    const tall = Math.max(...shards.flat().map(v => v[1])), g = 1.1, out = [];
    shards.forEach(s => {
      const edges = s.map((a, i) => {
        const b = s[(i + 1) % s.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        const rim = k => a[k] === b[k] && (a[k] === 0 || a[k] === (k ? tall : 100));
        const off = rim(0) || rim(1) ? 0 : g;
        return { x: a[0] - dy / len * off, y: a[1] + dx / len * off, dx, dy };
      });
      out.push({ q: s.map((v, i) => {                      // where this edge meets the one before
        const A = edges[(i + s.length - 1) % s.length], B = edges[i], det = A.dx * B.dy - A.dy * B.dx;
        const t = Math.abs(det) < 1e-6 ? 0 : ((B.x - A.x) * B.dy - (B.y - A.y) * B.dx) / det;
        return det && Math.abs(det) >= 1e-6 ? [A.x + t * A.dx, (A.y + t * A.dy) / tall * 100] : [B.x, B.y / tall * 100];
      }) });
    });
    out.H = W * tall / 100;
    return out;
  }

  // New art is drawn with empty scenery on every side. `box` is the part that
  // must be seen, [x0, y0, x1, y1] as fractions of the picture: show the
  // tightest crop of the panel's shape that still holds all of it.
  function cropStyle(p, shape) {
    const A = p.art || 1.5, b = p.box, k = shape / A;       // crop width = k * crop height, in fractions
    let h = Math.max(b[3] - b[1], (b[2] - b[0]) / k), w = h * k;
    const over = Math.max(h, w); if (over > 1) { h /= over; w /= over; }
    const at = (lo, hi, size) => Math.max(0, Math.min(1 - size, (lo + hi) / 2 - size / 2));
    const x = at(b[0], b[2], w), y = at(b[1], b[3], h);
    return `position:absolute;max-width:none;width:${(100 / w).toFixed(2)}%;height:${(100 / h).toFixed(2)}%;`
         + `left:${(-x / w * 100).toFixed(2)}%;top:${(-y / h * 100).toFixed(2)}%`;
  }

  // Where a sound effect sits inside its panel, as a fraction of the panel box.
  // The top anchors sit below the caption band: a shout crossing a gutter
  // would otherwise land on the neighbouring panel's caption and bury it.
  const FX_AT = { bl:[.22,.86], br:[.78,.86], ml:[.17,.55], mr:[.83,.55],
                  tl:[.26,.34], tr:[.74,.34], c:[.5,.52] };

  function comicHTML(d, cls) {
    if (!d.panels || !window.ComicLayout) return '';
    const W = 1000;
    const pg = d.shards ? shardsPage(d.shards, W) : d.rows ? rowsPage(d.panels, d.rows, W) : pageFor(d.panels, W, 1240);
    const H = Math.round(pg.H || 1240);
    const frames = [], texts = [], shouts = [];
    const cells = d.panels.map((p, i) => {
      const q = pg[i].q;                                   // corners in % of the page
      const xs = q.map(c => c[0]), ys = q.map(c => c[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const w = x1 - x0, h = y1 - y0;
      const poly = q.map(c => `${((c[0]-x0)/w*100).toFixed(2)}% ${((c[1]-y0)/h*100).toFixed(2)}%`).join(',');
      frames.push(`<polygon points="${q.map(c => c[0].toFixed(2) + ',' + c[1].toFixed(2)).join(' ')}"/>`);
      // A sound effect belongs on top of the page, gutters included, never cut
      // by its own panel: it lives in an overlay, placed from the panel's box.
      if (p.sfx) {
        const [fx, fy] = Array.isArray(p.fx) ? p.fx : FX_AT[p.fx] || FX_AT.br;
        let px = x0 + fx * w, py = y0 + fy * h;
        // Near a page edge it grows inward, so it can cross a gutter without
        // ever running off the page and losing a letter.
        const side = px < 32 ? ' fx-l' : px > 68 ? ' fx-r' : '';
        // Big, but never longer than its own panel.
        const size = Math.min(Math.max(4.2, Math.min(9.5, w * 0.155)), w * .9 / (p.sfx.length * .76)) * (p.size || 1);
        // Keep the whole word, lean included, clear of the page edge.
        const tw = p.sfx.length * .8 * size, hh = (tw * .16 + size * 1.1) / 2 * W / H, m = 3;
        const l = side === ' fx-l' ? .06 : side ? .94 : .5;
        px = Math.max(m + tw * l, Math.min(100 - m - tw * (1 - l), px));
        py = Math.max(m * W / H + hh, Math.min(100 - m * W / H - hh, py));
        shouts.push(`<span class="cp-sfx${side}${p.song ? ' song' : ''}" style="left:${px.toFixed(2)}%;
          top:${py.toFixed(2)}%; font-size:${size.toFixed(2)}cqw;
          --d:${i * 460 + 240}ms">${esc(p.sfx)}</span>`);
      }
      if (p.tbc) shouts.push(`<span class="cp-tbc" style="right:${(100 - x1 + 4).toFixed(2)}%;
        bottom:${(100 - y1 + 3.2 * W / H).toFixed(2)}%; --d:${i * 460 + 700}ms">To be continued…</span>`);
      const bottomLeftY = Math.max(q[0][1], q[1][1]);       // caption clears a slanted top edge
      const at = `left:${x0}%;top:${y0}%;width:${w}%;height:${h}%;--d:${i * 460}ms`;
      // Captions and speech get a twin of the panel's box above the separators:
      // same place and size, but nothing there can slice a word.
      if (p.cap || p.say) texts.push(`<div class="cp-txt" style="${at}">
        ${p.cap ? `<span class="cp-cap${p.box ? ' fit' : ''}" style="${p.capAt
            ? `left:${p.capAt[0]}%;${p.capAt[1] > 50 ? `bottom:${100 - p.capAt[1]}%;top:auto` : `top:${p.capAt[1]}%`};max-width:${p.capAt[2] || 62}%`
            : `top:${((bottomLeftY-y0)/h*100 + 3).toFixed(1)}%`}">${esc(p.cap)}</span>` : ''}
        ${p.say ? `<span class="cp-say"${p.sayAt ? ` style="${p.sayAt[0] > 50 ? 'left:auto;right:7%' : `left:${p.sayAt[0]}%`};${p.sayAt[1] > 50 ? 'top:auto;bottom:7%' : `top:${p.sayAt[1]}%`}"` : ''}>${esc(p.say)}</span>` : ''}
      </div>`);
      return `<div class="cp" style="${at};clip-path:polygon(${poly})">
        <img src="${esc(p.img)}" alt="" decoding="async" style="${p.box ? cropStyle(p, w / 100 * W / (h / 100 * H)) : `object-position:${p.pos || pg[i].pos || '50% 60%'}`}">
      </div>`;
    }).join('');
    return `<figure class="page${cls ? ' ' + cls : ''}" style="aspect-ratio:${W}/${H};--tall:${(H / W).toFixed(4)}" aria-label="${esc(d.alt || '')}">
      ${cells}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${frames.join('')}</svg>
      ${texts.join('')}
      <div class="fx-layer">${shouts.join('')}</div>
    </figure>`;
  }

  /* ── the detail sheet ───────────────────────────────────────── */
  function detailFor(id) {
    if (id === 'mystery' && open()) {
      if (!revealData) revealData = decodeBlob(window.REVEAL_BLOB, 'lever');
      if (revealData) return revealData;
    }
    return DETAIL[id];
  }

  const checkKey = t => 'sd_ck_' + t.toLowerCase().replace(/[^a-z0-9]+/g, '');
  function checklist(groups) {
    let done = {};
    try { done = JSON.parse(localStorage.getItem('sd_check') || '{}'); } catch {}
    return groups.map(g => `<div class="ck">${g.h ? `<h3 class="sheet-s">${esc(g.h)}</h3>` : ''}
      ${g.items.map(it => { const k = checkKey(it); return `<label class="ck-i${done[k] ? ' on' : ''}">
        <input type="checkbox" data-ck="${esc(k)}"${done[k] ? ' checked' : ''}><span>${esc(it)}</span></label>`; }).join('')}
      </div>`).join('');
  }

  /* ── the story: pages that unlock as the day happens ────────── */
  const atMs = hhmm => new Date(`${DAY.dateISO}T${hhmm}:00`).getTime();
  // Stop 2's teaser is in story.js. The pages after the door opens live in the
  // reveal blob: their captions alone would give the surprise away to anyone who
  // opened view-source. Before the ride there, stop 2 shows a single panel.
  const riding = ch => open() || Date.now() >= atMs(ch.ride);
  function chapter(id) {
    const ch = STORY[id]; if (!ch) return null;
    if (id !== 'mystery') return ch;
    if (!riding(ch)) return Object.assign({}, ch, { pages: ch.tease, unlock: ch.ride });
    if (!revealData && open()) revealData = decodeBlob(window.REVEAL_BLOB, 'lever');
    const d = open() ? revealData : null;
    return d && d.story ? Object.assign({}, ch, { pages: ch.pages.concat(d.story.pages) }) : ch;
  }
  function chapterOpen(id, ch) {
    if (id === 'mystery') return open();
    if (!ch.unlock) return true;
    return open() || Date.now() >= atMs(ch.unlock);
  }
  function readable(id, ch) {
    return chapterOpen(id, ch) ? ch.pages.length : Math.min(ch.teaser || 99, ch.pages.length);
  }
  function lockHTML(id, ch) {
    return `<div class="lk">
      <b class="lk-soon">${esc(ch.soon || '')}</b>
      <span class="lk-when">${esc(DAY.date)}</span>
      <span class="lk-at">${esc(ch.unlock || DAY.revealAt)}</span>
    </div>`;
  }
  function storyHTML(id) {
    const ch = chapter(id); if (!ch) return '';
    const n = readable(id, ch);
    const locked = !chapterOpen(id, ch);
    const slots = n + (locked ? 1 : 0);
    const first = n ? ch.pages[0] : null;
    return `<section class="tut story" data-story="${esc(id)}" data-at="0">
      <div class="tut-top">
        <h3 class="sheet-s" aria-live="polite">${esc(first ? first.h : ch.h)}</h3>
        <span class="tut-of">1 / ${slots}</span>
      </div>
      <div class="tut-stage">
        <div class="leaf">${first ? comicHTML(first, 'teach') : lockHTML(id, ch)}</div>
        <button class="turn turn-l" aria-label="Previous page" hidden></button>
        <button class="turn turn-r" aria-label="Next page"${slots < 2 ? ' hidden' : ''}></button>
      </div>
      <div class="tut-nav">
        <span class="tut-dots">${Array.from({ length: slots }, (_, i) =>
          `<i class="tut-dot${i ? '' : ' on'}${locked && i === slots - 1 ? ' lk-dot' : ''}"></i>`).join('')}</span>
      </div>
    </section>`;
  }
  // Fetch the next pages' art while this one is read, so a page never turns onto an empty one.
  const preload = pg => pg && pg.panels.forEach(p => { new Image().src = p.img; });

  /* Turning pages, the way comic readers do it: swipe, or tap the right side to
     go on and the left side to go back; arrow keys on a computer. The page is
     hinged on its left edge and follows the finger. */
  let turnPage = null;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  function wireStory(id) {
    const ch = chapter(id), sec = $('.story'); if (!ch || !sec) return;
    const n = readable(id, ch);
    const locked = !chapterOpen(id, ch), slots = n + (locked ? 1 : 0);
    const stage = sec.querySelector('.tut-stage'), L = sec.querySelector('.turn-l'), R = sec.querySelector('.turn-r');
    const isLock = i => locked && i === slots - 1;
    const seen = new Set([0]);
    let at = 0, leaf = stage.querySelector('.leaf');
    let flip = null;                  // {dir, to, el, top, p, raf}: the turn in progress

    // The stage is as tall as the tallest page, so nothing below moves on a turn.
    const talls = ch.pages.slice(0, n).map(p => +(/--tall:([\d.]+)/.exec(comicHTML(p)) || [0, 1])[1]);
    sec.style.setProperty('--tmax', Math.max(.6, ...talls));

    const make = i => {
      const el = document.createElement('div');
      el.className = 'leaf lf-laid' + (seen.has(i) ? ' lf-seen' : ' lf-wait');
      el.innerHTML = isLock(i) ? lockHTML(id, ch) : comicHTML(ch.pages[i], 'teach');
      return el;
    };
    const ahead = () => [1, 2].forEach(k => at + k < n && preload(ch.pages[at + k]));
    const label = () => {
      sec.dataset.at = at;
      sec.querySelector('.sheet-s').textContent = isLock(at) ? 'Not yet' : ch.pages[at].h;
      sec.querySelector('.tut-of').textContent = `${at + 1} / ${slots}`;
      sec.querySelectorAll('.tut-dot').forEach((d, k) => d.classList.toggle('on', k === at));
      L.hidden = at === 0; R.hidden = at === slots - 1;
    };
    // p: how far the turn has come, 0..1. The free edge sits at 1-p of the width.
    const paint = p => {
      flip.p = p = Math.max(0, Math.min(1, p));
      const open = flip.dir > 0 ? p : 1 - p;              // 1 = the top sheet is edge on
      flip.top.style.setProperty('--turn', (-Math.acos(1 - open) * 180 / Math.PI).toFixed(2) + 'deg');
      stage.style.setProperty('--shade', (open * .5).toFixed(3));
      stage.style.setProperty('--under', ((1 - open) * .5).toFixed(3));
    };
    const start = dir => {
      const to = at + dir; if (to < 0 || to >= slots) return false;
      const el = make(to);
      stage.insertBefore(el, L);
      const top = dir > 0 ? leaf : el, under = dir > 0 ? el : leaf;
      top.classList.add('lf-up'); under.classList.add('lf-low');
      flip = { dir, to, el, top, p: 0 };
      paint(0);
      return true;
    };
    const finish = done => {
      const f = flip; if (!f) return;
      cancelAnimationFrame(f.raf); flip = null;
      const gone = done ? leaf : f.el, stay = done ? f.el : leaf;
      gone.remove();
      stay.classList.remove('lf-up', 'lf-low'); stay.style.removeProperty('--turn');
      if (!done) return;
      leaf = stay; at = f.to; seen.add(at);
      leaf.classList.remove('lf-wait');                      // now the sound effects land
      label(); ahead();
    };
    const run = (done, speed = 1) => {
      const f = flip, from = f.p, to = done ? 1 : 0;
      if (calm.matches) return finish(done);
      const ms = Math.max(120, 460 * Math.abs(to - from) / speed), t0 = performance.now();
      const step = now => {
        const t = Math.min(1, (now - t0) / ms), e = from ? 1 - (1 - t) ** 3 : t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        paint(from + (to - from) * e);
        if (t < 1) f.raf = requestAnimationFrame(step); else finish(done);
      };
      f.raf = requestAnimationFrame(step);
    };
    const turn = dir => {
      if (flip) finish(flip.settling !== false);          // a quick second tap never waits
      if (start(dir)) { flip.settling = true; run(true); }
    };
    turnPage = turn;

    let drag = null, dragged = false;
    stage.addEventListener('pointerdown', e => {
      dragged = false;
      if (!e.isPrimary) { if (drag && drag.on && flip) run(false); drag = null; return; }
      if (e.button || (window.visualViewport && visualViewport.scale > 1.05)) return;   // zoomed in: let them pan
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
    });
    stage.addEventListener('pointermove', e => {
      const d = drag; if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) <= Math.abs(dy)) { drag = null; return; }
        if (flip) finish(flip.settling !== false);
        d.on = dragged = true; d.x = e.clientX; d.dir = dx < 0 ? 1 : -1;
        stage.setPointerCapture(d.id);
        d.end = !start(d.dir);
        if (flip) flip.settling = false;
        return;
      }
      d.v = .6 * d.v + .4 * (e.clientX - d.lx) / Math.max(1, e.timeStamp - d.lt);
      d.lx = e.clientX; d.lt = e.timeStamp;
      if (d.end) leaf.style.setProperty('--tug', (dx * .16).toFixed(1) + 'px');   // first or last page: it only gives a little
      else if (flip) paint(-dx * d.dir / (stage.clientWidth * .85));
    });
    const drop = e => {
      const d = drag; if (!d || e.pointerId !== d.id) return;
      drag = null; if (!d.on) return;
      if (d.end) { leaf.classList.add('lf-ease'); leaf.style.removeProperty('--tug'); setTimeout(() => leaf.classList.remove('lf-ease'), 260); return; }
      if (!flip) return;
      const v = e.timeStamp - d.lt > 90 ? 0 : -d.v * d.dir;
      const done = e.type === 'pointerup' && (v > .35 || (flip.p > .35 && v > -.35));
      flip.settling = done; run(done, 1.3);
    };
    stage.addEventListener('pointerup', drop);
    stage.addEventListener('pointercancel', drop);
    stage.addEventListener('dragstart', e => e.preventDefault());
    // The end of a swipe is not a tap.
    stage.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
    L.onclick = () => turn(-1);
    R.onclick = () => turn(1);
    ahead();
  }
  document.addEventListener('keydown', e => {
    if (!turnPage || !$('#sheet').open || e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,textarea,select')) return;
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!dir) return;
    e.preventDefault(); turnPage(dir);
  });

  function openSheet(id) {
    const d = detailFor(id); if (!d) return;
    const hasChapter = typeof STORY !== 'undefined' && STORY[id];
    $('#sheetBody').innerHTML = `
      ${hasChapter ? storyHTML(id) : comicHTML(d)}
      <h2 class="sheet-h">${esc(d.title)}</h2>
      <p class="sheet-lede">${esc(d.lede)}</p>
      ${d.check ? checklist(d.check) : ''}
      ${(d.sections || []).map(sec => `
        <h3 class="sheet-s">${esc(sec.h)}</h3>
        <ul class="sheet-l">${sec.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
      ${d.videos ? `<h3 class="sheet-s">If you want to watch someone do it</h3>
        <ul class="vids">${d.videos.map(v => `<li><a href="${esc(v.url)}" target="_blank" rel="noopener">
          <span class="v-play" aria-hidden="true">▶</span>
          <span class="v-t">${esc(v.t)}</span>
          <span class="v-m">${esc(v.by)} · ${esc(v.len)}</span></a></li>`).join('')}</ul>` : ''}`;
    turnPage = null;
    if (hasChapter) wireStory(id);
    $('#sheet').showModal();
    $('#sheet').scrollTop = 0;
  }
  // While a pop-up is open the page behind is pinned, so only the pop-up scrolls (iOS ignores overflow:hidden).
  let pinY = null;
  const pin = () => {
    const open = !!document.querySelector('dialog[open]'), b = document.body.style, h = document.documentElement;
    if (open && pinY === null) {
      pinY = scrollY;
      if (matchMedia('(pointer:coarse)').matches) Object.assign(b, { position:'fixed', top:-pinY + 'px', left:'0', right:'0' });
      else { h.style.paddingRight = innerWidth - h.clientWidth + 'px'; h.style.overflow = 'hidden'; }
    } else if (!open && pinY !== null) {
      const y = pinY; pinY = null;
      h.style.overflow = h.style.paddingRight = ''; Object.assign(b, { position:'', top:'', left:'', right:'' });
      scrollTo({ top:y, behavior:'instant' });
    }
  };
  document.querySelectorAll('dialog').forEach(d => new MutationObserver(pin).observe(d, { attributes:true, attributeFilter:['open'] }));
  pin();
  $('#sheetX').onclick = () => $('#sheet').close();
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') $('#sheet').close(); });
  document.addEventListener('change', e => {
    const cb = e.target.closest('[data-ck]'); if (!cb) return;
    let done = {}; try { done = JSON.parse(localStorage.getItem('sd_check') || '{}'); } catch {}
    done[cb.dataset.ck] = cb.checked;
    try { localStorage.setItem('sd_check', JSON.stringify(done)); } catch {}
    cb.closest('.ck-i').classList.toggle('on', cb.checked);
  });

  /* ── the countdown, and the lever ───────────────────────────── */
  function renderCount() {
    const el = $('#count');
    if (open()) {
      el.className = 'count done';
      el.innerHTML = `<b>Stop 2 is ${esc(byId.mystery.short || byId.mystery.title)}</b>
        <button class="pull" data-sheet="mystery">See it</button>`;
      return;
    }
    const left = revealAtMs() - Date.now();
    if (isNaN(left)) { el.hidden = true; return; }
    el.hidden = false;
    if (left <= 0) {
      el.className = 'count ready';
      el.innerHTML = `<b>It is time.</b><button class="pull" id="pull">Pull the lever</button>`;
      $('#pull').onclick = doReveal;
      return;
    }
    const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24,
          m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
    el.className = 'count';
    el.innerHTML = `<span class="ct-k">Stop 2 unlocks in</span>
      <span class="ct-n">${d ? d + '<i>d</i> ' : ''}${String(h).padStart(2,'0')}<i>h</i>
        ${String(m).padStart(2,'0')}<i>m</i> ${String(s).padStart(2,'0')}<i>s</i></span>
      <span class="ct-s">${esc(DAY.date)}, ${esc(DAY.revealAt)}</span>`;
  }

  function doReveal() {
    if (timeRevealed) return;
    revealData = decodeBlob(window.REVEAL_BLOB, 'lever');
    if (!revealData) { toast('Could not open that.'); return; }
    timeRevealed = true;
    const s = byId.mystery;
    s.title = revealData.title; s.short = revealData.short || revealData.title;
    if (revealData.stop) Object.assign(s, revealData.stop);
    applyNames();
    document.body.classList.add('flash');
    setTimeout(() => document.body.classList.remove('flash'), 900);
    renderAll(); redrawLayers(); fitAll(true);
    setTimeout(() => openSheet('mystery'), 700);
  }

  /* ── map ────────────────────────────────────────────────────── */
  let map, markers = {}, stnMarks = [], transit = [];
  const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';

  // Where the ? sits. Close enough to point a direction, nowhere near enough
  // to name anything. The real one is in the blobs.
  const DECOY = [59.3400, 17.9300];
  const pinAt = s => s.lat != null ? [s.lat, s.lng] : DECOY;

  function pinIcon(s) {
    const m = masked(s);
    return L.divIcon({ className:'',
      html:`<div class="pin p-${m ? 'mystery' : s.kind}" style="background:${KIND_COLOR[s.kind]}"><span>${m ? '?' : s.n}</span></div>`,
      iconSize:[26,26], iconAnchor:[13, m ? 13 : 24], popupAnchor:[0, m ? -14 : -24] });
  }

  function drawTransit() {
    transit.forEach(l => map.removeLayer(l)); transit = [];
    stnMarks.forEach(l => map.removeLayer(l)); stnMarks = [];
    routes.forEach(r => {
      if (r.mask && !open()) return;           // a masked route is not on the map at all
      if (r.from || r.extra) return;            // intercity and optional: rows cover them
      r.legs.forEach(lg => {
        if (!lg.via || lg.via.length < 2) return;
        const pts = lg.via.map(k => STN[k]).filter(Boolean);
        if (pts.length < 2) return;
        const walk = lg.mode === 'walk';
        transit.push(L.polyline(pts, { color: legCol(lg), weight: walk ? 2 : 4, opacity: walk ? .8 : .85,
          dashArray: walk ? '3 6' : null, lineCap:'round', lineJoin:'round' }).addTo(map));
        if (!walk) pts.slice(1, -1).forEach(p => transit.push(L.circleMarker(p,
          { radius:3, color:'#0b1020', weight:1.5, fillColor:legCol(lg), fillOpacity:1, interactive:false }).addTo(map)));
      });
    });
    // Station names annotate the drawn lines. With no lines they are just
    // labels sitting on top of the pins that already say the same thing.
    if (!transit.length) return;
    STOPMARK.forEach(({ k, name }) => {
      const p = STN[k]; if (!p) return;
      stnMarks.push(L.marker(p, { icon: L.divIcon({ className:'',
        html:`<span class="stn">${esc(name)}</span>`, iconSize:[0,0], iconAnchor:[0,0] }),
        interactive:false, zIndexOffset:-200 }).addTo(map));
    });
  }

  function redrawLayers() {
    Object.values(markers).forEach(m => map.removeLayer(m)); markers = {};
    stops.forEach(s => {
      const mk = L.marker(pinAt(s), { icon: pinIcon(s), zIndexOffset: masked(s) ? 400 : 0 }).addTo(map);
      const link = gmaps(s);
      mk.bindPopup(`<b>${esc(masked(s) ? '???' : s.title)}</b>` +
        esc(masked(s) ? 'Not here. Not anywhere near here.' : `${s.time} to ${s.until} · ${s.where}`) +
        (link ? `<br><a href="${link}" target="_blank" rel="noopener" style="color:#7fd8ee">Open in Maps</a>` : ''));
      markers[s.id] = mk;
    });
    drawTransit();
  }

  function fitAll(animate) {
    const b = L.latLngBounds(stops.map(pinAt));
    routes.forEach(r => {
      if ((r.mask && !open()) || r.from || r.extra) return;
      r.legs.forEach(lg => (lg.via || []).forEach(k => STN[k] && b.extend(STN[k])));
    });
    map.fitBounds(b, { padding:[28,28], animate: !!animate });
  }

  function drawMap() {
    // On a phone one finger scrolls the page; two fingers move and zoom the map.
    map = L.map('map', { dragging: !matchMedia('(pointer:coarse)').matches, scrollWheelZoom:false, zoomControl:true, attributionControl:true })
      .setView([59.32, 18.02], 11);
    L.tileLayer(ESRI + 'World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { attribution:'Esri', maxZoom:16 }).addTo(map);
    L.tileLayer(ESRI + 'World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      { maxZoom:16, opacity:.75 }).addTo(map);
    redrawLayers(); fitAll(false);
    addEventListener('resize', () => map.invalidateSize());
  }

  function renderLegend() {
    const seen = new Map();
    routes.forEach(r => {
      if ((r.mask && !open()) || r.from || r.extra) return;
      r.legs.forEach(lg => { if (lg.via && lg.mode !== 'walk' && !seen.has(lg.line)) seen.set(lg.line, lg); });
    });
    const lines = [...seen.values()];
    $('#legend').hidden = lines.length < 2;   // one badge is not a legend
    $('#legend').innerHTML = lines.map(lg =>
      `<span class="lg"><i class="lgbar" style="background:${legCol(lg)}"></i>${esc(lg.line)}</span>`).join('');
  }

  /* ── snow ───────────────────────────────────────────────────── */
  (function snow() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const c = $('#snow'), ctx = c.getContext('2d');
    let w, h, flakes;
    const size = () => {
      w = c.width = innerWidth; h = c.height = innerHeight;
      flakes = Array.from({ length: Math.min(80, Math.round(w / 16)) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.7 + .5,
        s: Math.random() * .35 + .12, d: Math.random() * .5 - .25, o: Math.random() * .5 + .25 }));
    };
    size(); addEventListener('resize', size);
    (function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7);
        ctx.fillStyle = `rgba(200,228,245,${f.o})`; ctx.fill();
        f.y += f.s; f.x += f.d;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        if (f.x < -4) f.x = w + 4; if (f.x > w + 4) f.x = -4;
      }
      requestAnimationFrame(tick);
    })();
  })();

  /* ── the admin gate ─────────────────────────────────────────── */
  const GATE_WORD = 'konami';
  const DECOYS = [
    { q:'What time do we leave the rink?', a:['14:30','1430','14.30','2:30','half two'] },
    { q:'What is 7 x 8?',                  a:['56','fifty six','fifty-six'] }
  ];
  const WRONG = ['No. And now everyone knows you tried.',
    'Wrong. The detour remains undetoured.',
    'Not it. Have you considered simply attending the party?'];
  const RIGHT = ['Correct! Gold star. Also not the password.',
    'Right answer, wrong door. Trivia is not security, darling.'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ');

  let taps = 0, tapTimer;
  $('#logo').addEventListener('click', e => {
    lk.classList.toggle('done');
    if (isAdmin()) { $('#adminZone').scrollIntoView({ behavior:'smooth' }); return; }
    taps++;
    clearTimeout(tapTimer); tapTimer = setTimeout(() => { taps = 0; }, 2500);
    if (taps >= 4) {
      const f = document.createElement('span');
      f.className = 'fall'; f.textContent = taps;
      const r = e.currentTarget.getBoundingClientRect();
      f.style.left = (e.clientX || r.left + r.width / 2) - 6 + 'px';
      f.style.top  = (e.clientY || r.top + r.height / 2) - 8 + 'px';
      f.style.setProperty('--dx', (Math.random() * 56 - 28) + 'px');
      f.style.setProperty('--r', (Math.random() * 90 - 45) + 'deg');
      document.body.appendChild(f); setTimeout(() => f.remove(), 1200);
    }
    if (taps >= 11) { taps = 0; openGate(); }
  });

  const gate = $('#gate');
  let decoy;
  function openGate() {
    decoy = pick(DECOYS);
    $('#gateQ').textContent = decoy.q; $('#gateA').value = '';
    $('#gateMsg').textContent = ''; $('#gateMsg').className = 'gate-msg';
    gate.showModal(); setTimeout(() => $('#gateA').focus(), 50);
  }
  $('#gateLeave').onclick = () => gate.close();
  $('#gateA').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#gateForm').requestSubmit($('#gateGo')); }
  });
  $('#gateForm').addEventListener('submit', e => {
    e.preventDefault();
    const a = norm($('#gateA').value), msg = $('#gateMsg');
    if (!a) return;
    if (a === GATE_WORD) { gate.close(); unlock(); return; }
    if (decoy.a.includes(a)) { msg.textContent = pick(RIGHT); msg.className = 'gate-msg'; }
    else { msg.textContent = pick(WRONG); msg.className = 'gate-msg bad';
      gate.classList.remove('shake'); void gate.offsetWidth; gate.classList.add('shake'); }
    $('#gateA').select();
  });

  const KONAMI = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
  let ki = 0;
  addEventListener('keydown', e => {
    if (e.target.matches && e.target.matches('input, textarea')) return;
    const k = (e.key || '').toLowerCase();
    if (k === KONAMI[ki]) { if (++ki === KONAMI.length) { ki = 0; unlock(); } }
    else ki = k === KONAMI[0] ? 1 : 0;
  });

  const isAdmin = () => { try { return sessionStorage.getItem('sd_admin') === '1'; } catch { return false; } };

  function decodeBlob(b64, keyStr) {
    try {
      const bin = atob(b64 || ''), key = new TextEncoder().encode(keyStr);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) ^ key[i % key.length];
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch { return null; }
  }

  function unlock(quiet) {
    if (revealed) return;
    const d = decodeBlob(window.ADMIN_BLOB, GATE_WORD);
    if (!d) { toast('Could not open that.'); return; }
    try { sessionStorage.setItem('sd_admin', '1'); } catch {}
    revealed = true;
    if (!revealData) revealData = decodeBlob(window.REVEAL_BLOB, 'lever');
    if (d.truth) Object.assign(byId.mystery, d.truth, { title:d.truth.short, short:d.truth.short });
    applyNames();
    renderAll(); redrawLayers(); fitAll(true);
    renderAdmin(d);
    if (!quiet) { toast('Unlocked. Keep it shut.');
      setTimeout(() => $('#adminZone').scrollIntoView({ behavior:'smooth' }), 500); }
  }

  const linkify = s => esc(s).replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');

  function renderAdmin(d) {
    const rows = r => `<table><tbody>${r.map(([a, b]) =>
      `<tr><td>${esc(a)}</td><td>${linkify(b)}</td></tr>`).join('')}</tbody></table>`;
    const z = $('#adminZone'); z.hidden = false;
    z.innerHTML = `
      <h2 class="sec">Run sheet</h2>
      <div class="adm-bar"><span class="adm-badge">unlocked</span>
        <button class="ghost" id="lockBtn">Lock again</button></div>
      <div class="adm">${rows(d.run)}</div>
      <div class="adm"><h3>Fixed</h3>${rows(d.fixed)}</div>
      <div class="adm"><h3>Venue</h3>${rows(d.venue)}</div>
      <div class="adm"><h3>To do</h3>${checklist([{ h:'', items:d.todo }])}</div>
      <div class="adm"><h3>Notes</h3><ul>${d.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    $('#lockBtn').onclick = relock;
  }

  function relock() {
    try { sessionStorage.removeItem('sd_admin'); } catch {}
    revealed = false;
    const orig = STOPS.find(x => x.kind === 'mystery');
    if (orig) Object.assign(byId[orig.id], orig);
    if (timeRevealed && revealData) {
      byId.mystery.title = revealData.title;
      byId.mystery.short = revealData.short || revealData.title;
      if (revealData.stop) Object.assign(byId.mystery, revealData.stop);
    }
    rebuildRoutes(); applyNames();
    $('#adminZone').hidden = true; $('#adminZone').innerHTML = '';
    renderAll(); redrawLayers(); fitAll(true);
    toast('Locked.'); scrollTo({ top:0, behavior:'smooth' });
  }

  /* ── boot ───────────────────────────────────────────────────── */
  function renderAll() { renderWhoami(); renderShape(); renderCount(); renderTimeline(); renderLegend(); }

  rebuildRoutes();
  from = loadFrom();
  renderAll(); drawMap(); loadWeather();
  if (!from) openWho();
  if (isAdmin()) unlock(true);
  setInterval(renderCount, 1000);

  document.addEventListener('click', e => {
    const sh = e.target.closest('[data-sheet]');
    if (sh) { openSheet(sh.dataset.sheet); return; }
    const rt = e.target.closest('[data-route]');
    if (rt) openRoute(rt.dataset.route);
  });
})();
