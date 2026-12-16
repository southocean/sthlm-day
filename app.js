/* Zayn in Stockholm. Vanilla JS + Leaflet, no build step.
   data.js    the public plan, the people, the transport
   detail.js  what a tap on ⓘ gets you
   admin.enc.js   organisers' gate, opened by a word
   reveal.enc.js  the detour's real content, opened by the clock at DAY.revealAt */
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
  let timeRevealed = false;      // the clock has passed DAY.revealAt
  let revealData = null;
  let me = null;

  const hhmm  = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const clock = m => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2,'0')}:${String(m % 60).padStart(2,'0')}`;

  let toastT;
  const toast = msg => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400);
  };

  const gmaps = s => s.addr
    ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.addr) : null;

  /* ── the title lockup ───────────────────────────────────────── */
  const lk = $('#lockup');
  const toggleLockup = () => lk.classList.toggle('done');
  setTimeout(() => lk.classList.add('done'), 1300);

  /* ── who are you ────────────────────────────────────────────── */
  const ME_KEY = 'sd_me';
  const loadMe = () => { try { return PEOPLE.find(p => p.id === localStorage.getItem(ME_KEY)) || null; } catch { return null; } };
  const saveMe = id => { try { localStorage.setItem(ME_KEY, id); } catch {} };

  function openWho() {
    $('#whoGrid').innerHTML = PEOPLE.map(p => `
      <button class="whocard" data-who="${esc(p.id)}">
        <span class="who-emo">${esc(p.emoji)}</span>
        <b>${esc(p.name)}</b>
        <span class="who-home">${esc(p.home)}</span>
      </button>`).join('');
    $$('#whoGrid .whocard').forEach(b => b.onclick = () => {
      me = PEOPLE.find(p => p.id === b.dataset.who);
      saveMe(me.id); $('#who').close(); renderAll(); toast(`Hej ${me.name}.`);
    });
    if (!$('#who').open) $('#who').showModal();
  }
  $('#whoami').onclick = openWho;

  function renderWhoami() {
    const el = $('#whoami');
    el.hidden = !me;
    if (me) el.innerHTML = `<span class="wa-emo">${esc(me.emoji)}</span>${esc(me.name)}<span class="wa-sw">change</span>`;
  }

  function renderMine() {
    const el = $('#mine');
    if (!me) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = `
      <h2 class="sec">Getting there, ${esc(me.name)}</h2>
      <table class="mine-t"><tbody>${me.getting.map(([t, x]) =>
        `<tr><td>${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>`;
  }

  /* ── weather, one line of it ────────────────────────────────── */
  const WMO = c =>
    c === 0 ? ['Clear', '☀️'] : c <= 3 ? ['Cloudy', '⛅'] : c <= 48 ? ['Fog', '🌫️'] :
    c <= 57 ? ['Drizzle', '🌦️'] : c <= 67 ? ['Rain', '🌧️'] : c <= 77 ? ['Snow', '🌨️'] :
    c <= 82 ? ['Showers', '🌧️'] : c <= 86 ? ['Snow showers', '🌨️'] : ['Thunder', '⛈️'];

  // One sentence, derived from the numbers so it moves with the forecast.
  function dressFor(w) {
    const wet = w.precip > 0.2 || (w.code >= 51 && w.code <= 67) || (w.code >= 80 && w.code <= 82);
    if (w.max < -5) return 'Thermals and ear cover.';
    if (w.max < 0)  return w.snow > 0.5 ? 'Boots with grip.' : 'Hat and gloves weather.';
    if (w.max < 6 && wet) return 'Wet cold. Waterproof on top, gloves.';
    if (w.max < 6)  return 'Dry cold. Gloves.';
    return wet ? 'Mild and wet. Waterproof on top.' : 'Mild for December.';
  }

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
      <span class="wx-mid">${esc(label.toLowerCase())} · ${Math.round(w.wind)} km/h</span>
      <span class="wx-tip">${esc(dressFor(w))}</span>`;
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
      // A half-hourly service is something you plan around, not something you wait
      // out, so only turn-up-and-go frequencies add worst-case waiting to the total.
      if (lg.mode !== 'walk' && lg.every && lg.every[1] < 20) { fast += 1; slow += lg.every[1]; }
    });
    return { fast, slow };
  }

  let routes = [];
  const rebuildRoutes = () => { routes = (typeof ROUTES !== 'undefined' ? ROUTES : []).map(r => ({ ...r })); };

  // The venue stays "there" until something opens it.
  const place = s => (revealed || timeRevealed) && /^there$/i.test(s) ? (byId.mystery.short || s) : s;

  const routeStrip = r => r.legs.filter(l => l.mode !== 'walk').map(lg =>
    `<span class="line sm" style="background:${legCol(lg)}">${esc(lg.line)}</span>`).join('');

  function routeBody(r) {
    const t = totals(r);
    return `<ol class="legs">${r.legs.map(lg => {
      const m = MODE[lg.mode] || MODE.walk;
      const badge = lg.line ? `<span class="line" style="background:${legCol(lg)}">${esc(lg.line)}</span>`
                            : `<span class="line line-walk">${m.ico}</span>`;
      const bits = [];
      if (lg.stops) bits.push(`${lg.stops} stops`);
      bits.push(`${lg.mins} min`);
      if (lg.every) bits.push(lg.every[0] === lg.every[1] ? `every ${lg.every[0]} min`
                                                          : `every ${lg.every[0]} to ${lg.every[1]} min`);
      return `<li class="leg">${badge}<div class="leg-b">
        <span class="leg-t">${esc(place(lg.from))} <i>to</i> ${esc(place(lg.to))}${lg.dir ? ` <em>· ${esc(lg.dir)}</em>` : ''}</span>
        <span class="leg-m">${bits.join(' · ')}</span></div></li>`;
    }).join('')}</ol>
    <p class="route-sum">${t.fast === t.slow ? t.fast : t.fast + ' to ' + t.slow} min door to door${
      r.leave ? `. Leave ${esc(r.leave)}, there by ${esc(r.arrive)}` : ''}.
      Frequencies are typical, not a timetable.</p>`;
  }

  function openRoute(id) {
    const r = routes.find(x => x.id === id); if (!r) return;
    $('#sheetBody').innerHTML = `<h2 class="sheet-h">${esc(r.title)}</h2>${routeBody(r)}`;
    $('#sheet').showModal(); $('#sheet').scrollTop = 0;
  }

  /* ── the shape strip + timeline ─────────────────────────────── */
  const masked = s => s.kind === 'mystery' && !revealed && !timeRevealed;

  function renderShape() {
    $('#shape').innerHTML = stops.map(s => `
      <span class="sh ${masked(s) ? 'is-mystery' : ''} ${me && !me.attends.includes(s.id) ? 'is-off' : ''}">
        <i class="dot" style="background:${KIND_COLOR[s.kind]}"></i>
        <b>${esc(s.time)}</b> ${esc(s.short || s.title)}</span>`).join('');
  }

  function renderTimeline() {
    const rows = [];
    stops.forEach(s => {
      const off = me && !me.attends.includes(s.id);
      rows.push(`
        <li class="stop k-${s.kind} ${off ? 'off' : ''}" data-focus="${esc(s.id)}" tabindex="0">
          ${masked(s) ? '<span class="qmark" aria-hidden="true">?</span>' : ''}
          ${s.detail ? `<button class="info" data-sheet="${esc(s.id)}" aria-label="More about ${esc(s.title)}">i</button>` : ''}
          <div class="stop-head">
            <span class="num">${s.n}</span>
            <span class="when">${esc(s.time)} <span class="til">to ${esc(s.until)}</span></span>
          </div>
          <h3>${esc(s.title)}</h3>
          <p class="where">${esc(s.where)}</p>
          <p class="blurb">${esc(s.blurb)}</p>
        </li>`);
      const r = routes.find(x => x.after === s.id);
      if (r) {
        const t = totals(r);
        rows.push(`<li class="travel" data-route="${esc(r.id)}" tabindex="0">
          <span class="tv-ico" aria-hidden="true">↓</span>
          <span class="tv-b"><b>${esc(r.leave)} → ${esc(r.arrive)}</b>
            <span>${t.fast === t.slow ? t.fast : t.fast + ' to ' + t.slow} min</span></span>
          <span class="tv-lines">${routeStrip(r)}</span>
          <span class="tv-more">i</span></li>`);
      }
    });
    $('#tl').innerHTML = rows.join('');
    const ex = routes.filter(r => r.extra);
    $('#extras').innerHTML = ex.length ? ex.map(r => `
      <button class="travel alone" data-route="${esc(r.id)}">
        <span class="tv-ico" aria-hidden="true">↓</span>
        <span class="tv-b"><b>${esc(r.title)}</b><span>${totals(r).slow} min</span></span>
        <span class="tv-lines">${routeStrip(r)}</span>
        <span class="tv-more">i</span></button>`).join('') : '';
  }

  /* ── the detail sheet ───────────────────────────────────────── */
  function detailFor(id) {
    if (id === 'mystery') {
      if (revealed || timeRevealed) {
        if (!revealData) revealData = decodeBlob(window.REVEAL_BLOB, 'tunnel');
        if (revealData) return revealData;
      }
      return DETAIL.mystery;
    }
    return DETAIL[id];
  }

  // Sound bursts and dialogue are drawn over the art rather than baked into it,
  // the way the Ma Sói comic pages do it: no image generator ever spells a word right.
  const overlay = ov => !ov ? '' : `<div class="ovl" aria-hidden="true">${ov.map(o =>
    `<span class="ov ov-${o.k === 'sfx' ? 'sfx' : 'say'}${o.big ? ' big' : ''}"
      style="left:${o.x}%;top:${o.y}%;--r:${o.r || 0}deg">${esc(o.t)}</span>`).join('')}</div>`;

  function openSheet(id) {
    const d = detailFor(id); if (!d) return;
    $('#sheetBody').innerHTML = `
      ${d.comic ? `<figure class="comic">
          <img src="${esc(d.comic)}" alt="${esc(d.comicAlt || '')}" loading="lazy"
               onerror="this.closest('figure').classList.add('missing')">
          ${overlay(d.ov)}
        </figure>` : ''}
      <h2 class="sheet-h">${esc(d.title)}</h2>
      <p class="sheet-lede">${esc(d.lede)}</p>
      ${(d.sections || []).map(sec => `
        <h3 class="sheet-s">${esc(sec.h)}</h3>
        <ul class="sheet-l">${sec.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}`;
    $('#sheet').showModal();
    $('#sheet').scrollTop = 0;
  }
  $('#sheetX').onclick = () => $('#sheet').close();
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') $('#sheet').close(); });

  /* ── the clock reveal ───────────────────────────────────────── */
  function checkReveal(quiet) {
    if (timeRevealed || !DAY.revealAt) return;
    const when = new Date(`${DAY.dateISO}T${DAY.revealAt}:00`);
    if (isNaN(when) || Date.now() < when.getTime()) return;
    timeRevealed = true;
    revealData = decodeBlob(window.REVEAL_BLOB, 'tunnel');
    const s = byId.mystery;
    if (revealData && s) {
      s.title = revealData.title; s.short = revealData.short || revealData.title;
      if (revealData.stop) Object.assign(s, revealData.stop);
    }
    renderShape(); renderTimeline(); renderLegend();
    if (map) { redrawLayers(); fitAll(true); }
    if (!quiet) toast('The detour just gave itself up.');
  }

  /* ── map ────────────────────────────────────────────────────── */
  let map, markers = {}, stnMarks = [], line = null, transit = [], spokes = [], anchors = [];
  // Esri's canvas basemaps: grey, almost no clutter, no key needed. Labels ride on top
  // as a separate layer so the base stays quiet.
  const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
  const SPREAD_PX = 30;

  function pinIcon(s) {
    const m = masked(s);
    return L.divIcon({ className:'',
      html:`<div class="pin p-${m ? 'mystery' : s.kind}" style="background:${KIND_COLOR[s.kind]}"><span>${m ? '?' : s.n}</span></div>`,
      iconSize:[26,26], iconAnchor:[13, m ? 13 : 24], popupAnchor:[0, m ? -14 : -24] });
  }

  function drawTransit() {
    transit.forEach(l => map.removeLayer(l)); transit = [];
    stnMarks.forEach(l => map.removeLayer(l)); stnMarks = [];
    routes.forEach(r => r.legs.forEach(lg => {
      if (!lg.via || lg.via.length < 2) return;
      const pts = lg.via.map(k => STN[k]).filter(Boolean);
      if (pts.length < 2) return;
      const walk = lg.mode === 'walk';
      transit.push(L.polyline(pts, { color: legCol(lg), weight: walk ? 2 : 4, opacity: walk ? .8 : .85,
        dashArray: walk ? '3 6' : null, lineCap:'round', lineJoin:'round' })
        .addTo(map).bindPopup(`<b>${esc(lg.line ? 'Line ' + lg.line : 'Walk')}</b>${esc(place(lg.from))} to ${esc(place(lg.to))}<br>` +
          esc(`${lg.mins} min` + (lg.every ? ` · every ${lg.every[0]} to ${lg.every[1]} min` : ''))));
      if (!walk) pts.slice(1, -1).forEach(p => transit.push(L.circleMarker(p,
        { radius:3, color:'#0b1020', weight:1.5, fillColor:legCol(lg), fillOpacity:1, interactive:false }).addTo(map)));
    }));
    // The stations people actually have to find.
    (typeof STOPMARK !== 'undefined' ? STOPMARK : []).forEach(({ k, name }) => {
      const p = STN[k]; if (!p) return;
      stnMarks.push(L.marker(p, { icon: L.divIcon({ className:'',
        html:`<span class="stn">${esc(name)}</span>`, iconSize:[0,0], iconAnchor:[0,0] }),
        interactive:false, zIndexOffset:-200 }).addTo(map));
    });
  }

  function clearSpread() {
    spokes.forEach(l => map.removeLayer(l)); spokes = [];
    anchors.forEach(c => map.removeLayer(c)); anchors = [];
  }

  function spread() {
    if (!map || !map._loaded) return;
    clearSpread();
    const items = stops.map(s => ({ s, p: map.latLngToLayerPoint([s.lat, s.lng]) }));
    const used = new Set(), groups = [];
    items.forEach((a, i) => {
      if (used.has(i)) return;
      const g = [a]; used.add(i);
      items.forEach((b, j) => { if (!used.has(j) && a.p.distanceTo(b.p) < SPREAD_PX * 1.6) { g.push(b); used.add(j); } });
      groups.push(g);
    });
    groups.forEach(g => {
      if (g.length === 1) { markers[g[0].s.id].setLatLng([g[0].s.lat, g[0].s.lng]); return; }
      const cx = g.reduce((t, x) => t + x.p.x, 0) / g.length, cy = g.reduce((t, x) => t + x.p.y, 0) / g.length;
      g.forEach((x, k) => {
        const a = (k / g.length) * Math.PI * 2 - Math.PI / 2;
        const to = map.layerPointToLatLng(L.point(cx + Math.cos(a) * SPREAD_PX, cy + Math.sin(a) * SPREAD_PX));
        markers[x.s.id].setLatLng(to);
        spokes.push(L.polyline([[x.s.lat, x.s.lng], to],
          { color:'#6f82a6', weight:1, opacity:.75, dashArray:'2 4', interactive:false }).addTo(map));
        anchors.push(L.circleMarker([x.s.lat, x.s.lng],
          { radius:2.5, color:'#9fb0d0', weight:1, fillColor:'#9fb0d0', fillOpacity:1, interactive:false }).addTo(map));
      });
    });
  }

  function redrawLayers() {
    Object.values(markers).forEach(m => map.removeLayer(m)); markers = {};
    clearSpread();
    if (line) { map.removeLayer(line); line = null; }
    const pts = [];
    stops.forEach(s => {
      const mk = L.marker([s.lat, s.lng], { icon: pinIcon(s), zIndexOffset: masked(s) ? 400 : 0 }).addTo(map);
      const link = gmaps(s);
      mk.bindPopup(`<b>${esc(masked(s) ? '???' : s.title)}</b>${esc(s.time)} to ${esc(s.until)}<br>` +
        esc(masked(s) ? 'Get to Norra Ulvsunda. We walk the rest together.' : s.where) +
        (link ? `<br><a href="${link}" target="_blank" rel="noopener" style="color:#7fd8ee">Open in Maps</a>` : ''));
      markers[s.id] = mk; pts.push([s.lat, s.lng]);
    });
    line = L.polyline(pts, { color:'#49b9d8', weight:2, opacity:.22, dashArray:'2 8', interactive:false }).addTo(map);
    drawTransit(); spread();
  }

  function fitAll(animate) {
    const b = L.latLngBounds(stops.map(s => [s.lat, s.lng]));
    routes.forEach(r => r.legs.forEach(lg => (lg.via || []).forEach(k => STN[k] && b.extend(STN[k]))));
    map.fitBounds(b, { padding:[36,36], animate: !!animate });
  }

  function drawMap() {
    map = L.map('map', { scrollWheelZoom:false, zoomControl:true, attributionControl:true })
      .setView([59.32, 18.02], 12);
    L.tileLayer(ESRI + 'World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { attribution:'Esri', maxZoom:16 }).addTo(map);
    L.tileLayer(ESRI + 'World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      { maxZoom:16, opacity:.75 }).addTo(map);
    redrawLayers(); fitAll(false);
    map.on('zoomend', spread);
    addEventListener('resize', () => { map.invalidateSize(); spread(); });
  }

  function focus(id) {
    const s = byId[id]; if (!s || !map) return;
    map.flyTo([s.lat, s.lng], masked(s) ? 13 : 15, { duration:.7 });
    map.once('moveend', () => { spread(); markers[id] && markers[id].openPopup(); });
    $('#map').scrollIntoView({ behavior:'smooth', block:'center' });
  }

  function renderLegend() {
    const seen = new Map();
    routes.forEach(r => r.legs.forEach(lg => {
      if (lg.via && lg.via.length > 1 && lg.mode !== 'walk' && !seen.has(lg.line)) seen.set(lg.line, lg);
    }));
    $('#legend').innerHTML = [...seen.values()].map(lg =>
      `<span class="lg"><i class="lgbar" style="background:${legCol(lg)}"></i>${esc(lg.line)}</span>`).join('');
  }

  $('#heroLede').textContent = DAY.tagline;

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
    { q:'How many of us are coming?',      a:['5','five'] },
    { q:'What is 7 x 8?',                  a:['56','fifty six','fifty-six'] }
  ];
  const WRONG = ['No. And now everyone knows you tried.',
    'Wrong. The detour remains undetoured.',
    'Not it. Have you considered simply attending the party?'];
  const RIGHT = ['Correct! Gold star. Also not the password.',
    'Right answer, wrong door. Trivia is not security, darling.',
    'Correct and completely useless. The question was never the question.'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ');

  let taps = 0, tapTimer;
  $('#logo').addEventListener('click', e => {
    toggleLockup();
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
    if (d.truth) Object.assign(byId.mystery, d.truth, { title:d.truth.short });
    renderShape(); renderTimeline(); renderLegend(); redrawLayers(); fitAll(true);
    renderAdmin(d);
    if (!quiet) { toast('Unlocked. Keep it shut.');
      setTimeout(() => $('#adminZone').scrollIntoView({ behavior:'smooth' }), 500); }
  }

  const linkify = s => esc(s).replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');

  function renderAdmin(d) {
    const z = $('#adminZone'); z.hidden = false;
    z.innerHTML = `
      <h2 class="sec">Organisers only</h2>
      <div class="adm-bar"><span class="adm-badge">unlocked</span>
        <button class="ghost" id="lockBtn">Lock again</button></div>
      <div class="adm"><h3>${esc(d.runup.title)}</h3><p class="adm-sub">${esc(d.intro)}</p>
        <table><tbody>${d.runup.rows.map(([t, x]) => `<tr><td>${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table></div>
      <div class="adm"><h3>Hard deadlines</h3>
        <table><tbody>${d.deadlines.map(([t, x]) => `<tr><td>${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table></div>
      <div class="adm"><h3>If it slips</h3><ul>${d.levers.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${d.shopping ? `<div class="adm"><h3>${esc(d.shopping.title)}</h3>
        <table><tbody>${d.shopping.rows.map(([t, x]) => `<tr><td>${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>
        <p class="adm-sub" style="margin:12px 0 0">${esc(d.shopping.fallback)}</p></div>` : ''}
      <div class="adm"><h3>Still to do</h3><ul>${d.todo.map(x => `<li>${linkify(x)}</li>`).join('')}</ul></div>
      <div class="adm"><h3>Cover story</h3><p class="adm-sub" style="margin:0">${esc(d.cover)}</p>
        <p class="adm-sub">${esc(d.decoy || '')}</p></div>`;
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
    $('#adminZone').hidden = true; $('#adminZone').innerHTML = '';
    renderShape(); renderTimeline(); renderLegend(); redrawLayers(); fitAll(true);
    toast('Locked.'); scrollTo({ top:0, behavior:'smooth' });
  }

  /* ── boot ───────────────────────────────────────────────────── */
  function renderAll() { renderWhoami(); renderMine(); renderShape(); renderTimeline(); renderLegend(); }

  rebuildRoutes();
  me = loadMe();
  renderAll(); drawMap(); loadWeather(); checkReveal(true);
  if (!me) setTimeout(openWho, 500);
  if (isAdmin()) unlock(true);
  setInterval(() => checkReveal(false), 30000);

  document.addEventListener('click', e => {
    const sh = e.target.closest('[data-sheet]');
    if (sh) { e.stopPropagation(); openSheet(sh.dataset.sheet); return; }
    const rt = e.target.closest('[data-route]');
    if (rt) { e.stopPropagation(); openRoute(rt.dataset.route); return; }
    const f = e.target.closest('[data-focus]');
    if (f && !e.target.closest('a')) focus(f.dataset.focus);
  });
})();
