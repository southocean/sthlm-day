/* A day in Stockholm. Vanilla JS + Leaflet, no build step.
   Public data lives in data.js. The masked stop's real content arrives from
   admin.enc.js once the gate is opened. */
(() => {
  'use strict';
  const $  = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]);

  const KIND_COLOR = { meet:'#7fd8ee', eat:'#7fd49a', ice:'#bfe9f6', mystery:'#e9b85c', home:'#f08a5d' };
  const KIND_LABEL = { meet:'Meeting point', eat:'Food', ice:'On the ice', mystery:'Not telling', home:'Dinner' };

  /* ── transport ───────────────────────────────────────────────────────────
     A route is a list of legs. Each transit leg knows how often it runs, so the
     total is a range: best case you wait a minute, worst case you wait a whole
     headway. That range is what drives the "leave by" line. */
  const MODE = {
    walk:   { col:'#8fa2c4', ico:'🚶', dash:'4 5' },
    metro:  { col:'#2e9e4f', ico:'Ⓜ' },
    tram:   { col:'#e8862a', ico:'🚊' },
    pendel: { col:'#e0699e', ico:'🚆' }
  };
  const LINECOL = { green:'#2e9e4f', red:'#d9443a', blue:'#2a7fd4', tvar:'#e8862a', pendel:'#e0699e' };
  const legCol = lg => LINECOL[lg.colour] || (MODE[lg.mode] || MODE.walk).col;

  const hhmm = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const clock = m => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  // fast = catch everything, slow = miss everything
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
  const rebuildRoutes = extra => { routes = (typeof ROUTES !== 'undefined' ? ROUTES : []).concat(extra || []); };

  function routeCard(r) {
    const t = totals(r);
    const first = r.legs[0], last = r.legs[r.legs.length - 1];
    const g = 'https://www.google.com/maps/dir/?api=1&travelmode=transit' +
      '&origin=' + encodeURIComponent((first.from || '') + ', Stockholm') +
      '&destination=' + encodeURIComponent((last.to || '') + ', Stockholm');
    const leaveBy = r.beBy
      ? `<div class="leaveby">
           <span class="lb-k">Leave by</span>
           <b>${clock(hhmm(r.beBy) - t.slow)}</b>
           <span class="lb-n">to be at ${esc(r.beByLabel || r.to)} by ${esc(r.beBy)} even if you miss every connection.
             Catch them all and ${clock(hhmm(r.beBy) - t.fast)} is enough.</span>
         </div>` : '';
    return `
      <div class="route" data-route="${esc(r.id)}">
        <div class="route-head">
          <b>${esc(r.title)}</b>
          <span class="route-tot">${t.fast === t.slow ? t.fast : t.fast + ' to ' + t.slow} min</span>
        </div>
        <ol class="legs">
          ${r.legs.map(lg => {
            const m = MODE[lg.mode] || MODE.walk;
            const badge = lg.line
              ? `<span class="line" style="background:${legCol(lg)}">${esc(lg.line)}</span>`
              : `<span class="line line-walk">${m.ico}</span>`;
            const bits = [];
            if (lg.stops) bits.push(`${lg.stops} stops`);
            bits.push(`${lg.mins} min`);
            if (lg.every) bits.push(lg.every[0] === lg.every[1]
              ? `every ${lg.every[0]} min` : `every ${lg.every[0]} to ${lg.every[1]} min`);
            return `<li class="leg">
              ${badge}
              <div class="leg-b">
                <span class="leg-t">${esc(lg.from)} <i>to</i> ${esc(lg.to)}${
                  lg.dir ? ` <em>· ${esc(lg.dir)}</em>` : ''}</span>
                <span class="leg-m">${bits.join(' · ')}</span>
                ${lg.note ? `<span class="leg-n">${esc(lg.note)}</span>` : ''}
              </div></li>`;
          }).join('')}
        </ol>
        ${leaveBy}
        <div class="route-foot">
          <a class="act" href="${g}" target="_blank" rel="noopener">Live times in Maps</a>
          <span class="route-warn">Frequencies are typical, not a timetable. Check the SL app on the day.</span>
        </div>
      </div>`;
  }

  // Working copy of the plan. unlock() swaps the masked stop for the real one.
  const stops = STOPS.map(s => ({ ...s }));
  const byId  = Object.fromEntries(stops.map(s => [s.id, s]));
  let revealed = false;

  /* ── toast ───────────────────────────── */
  let toastT;
  const toast = msg => {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400);
  };

  /* ── header + hero ───────────────────── */
  $('#topDate').textContent = DAY.date;
  $('#heroLede').textContent = DAY.tagline;
  $('#heroNote').textContent = DAY.note;

  const gmaps = s => s.addr
    ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.addr)
    : null;

  function renderShape() {
    $('#shape').innerHTML = stops.map(s => `
      <span class="sh ${s.kind === 'mystery' && !revealed ? 'is-mystery' : ''}">
        <i class="dot" style="background:${KIND_COLOR[s.kind]}"></i>
        <b>${esc(s.time)}</b> ${esc(s.short || s.title)}
      </span>`).join('');
  }

  /* ── timeline ────────────────────────── */
  function renderTimeline() {
    const rows = [];
    stops.forEach(s => {
      routes.filter(r => r.before === s.id).forEach(r => rows.push(`<li class="rwrap">${routeCard(r)}</li>`));
      const masked = s.kind === 'mystery' && !revealed;
      const map = gmaps(s);
      rows.push(`
        <li class="stop k-${s.kind} ${revealed && s.kind === 'mystery' ? 'revealed' : ''}" data-id="${s.id}" tabindex="0">
          ${masked ? '<span class="qmark" aria-hidden="true">?</span>' : ''}
          ${revealed && s.kind === 'mystery' ? '<span class="reveal-tag">unlocked</span><br>' : ''}
          <div class="stop-head">
            <span class="num">${s.n}</span>
            <span class="when">${esc(s.time)} <span class="til">to ${esc(s.until)}</span></span>
          </div>
          <h3>${esc(s.title)}</h3>
          <p class="where">${esc(s.where)}</p>
          <p class="blurb">${esc(s.blurb)}</p>
          <div class="chips">${(s.chips || []).map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>
          <div class="acts">
            <button class="act" data-focus="${s.id}">Show on map</button>
            ${map ? `<a class="act" href="${map}" target="_blank" rel="noopener">Open in Maps</a>` : ''}
          </div>
        </li>`);
      (typeof BRANCH !== 'undefined' ? BRANCH : []).filter(b => b.after === s.id).forEach(b =>
        rows.push(`<li class="branch">
            <span class="branch-ico" aria-hidden="true">${esc(b.icon || '')}</span>
            <div><b>${esc(b.title)}</b><span>${esc(b.text)}</span></div>
          </li>`));
      const r = routes.find(x => x.after === s.id);
      if (r) rows.push(`<li class="rwrap">${routeCard(r)}</li>`);
      else {
        const hop = HOPS.find(h => h.after === s.id);
        if (hop && hop.mins > 0) rows.push(
          `<li class="hop"><b>${hop.mins} min</b> ${esc(hop.text)}</li>`);
      }
    });
    $('#tl').innerHTML = rows.join('');
    const ex = routes.filter(r => r.extra);
    $('#extras').innerHTML = ex.length
      ? `<h2 class="sec">Getting around</h2>${ex.map(routeCard).join('')}` : '';
    $$('#tl .stop').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target.closest('a')) return;
        focus(el.dataset.id);
      });
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focus(el.dataset.id); }
      });
    });
  }

  /* ── map ─────────────────────────────── */
  let map, markers = {}, vagueCircle = null, line = null, transit = [];
  // Plain OSM tiles, darkened with a CSS filter on the tile pane only, so no API key
  // is needed and the markers and lines keep their real colours.
  const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const TILE_ATTR = '&copy; OpenStreetMap contributors';

  function pinIcon(s) {
    const masked = s.kind === 'mystery' && !revealed;
    return L.divIcon({
      className: '',
      html: `<div class="pin p-${masked ? 'mystery' : s.kind}" style="background:${KIND_COLOR[s.kind]}">
               <span>${masked ? '?' : s.n}</span></div>`,
      iconSize: [26, 26], iconAnchor: [13, masked ? 13 : 24], popupAnchor: [0, masked ? -14 : -24]
    });
  }

  function drawMap() {
    map = L.map('map', { scrollWheelZoom: false, zoomControl: true, attributionControl: true })
      .setView([59.34, 18.02], 12); // a view must exist before anything projects points
    L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map);
    redrawLayers();
    fitAll(false);
    map.on('click', () => $$('#tl .stop').forEach(e => e.classList.remove('on')));
    map.on('zoomend', spread);
    addEventListener('resize', () => { map.invalidateSize(); spread(); });
  }

  // Markers sitting almost on top of each other get pushed apart, with a dashed spoke
  // and a small dot left behind at the true spot, so nobody reads the wrong place off
  // the map. Recomputed on every zoom, because what overlaps depends on the zoom.
  const SPREAD_PX = 30;
  let spokes = [], anchors = [];

  function drawTransit() {
    transit.forEach(l => map.removeLayer(l)); transit = [];
    routes.forEach(r => r.legs.forEach(lg => {
      if (!lg.via || lg.via.length < 2) return;
      const pts = lg.via.map(k => STN[k]).filter(Boolean);
      if (pts.length < 2) return;
      const walk = lg.mode === 'walk';
      transit.push(L.polyline(pts, {
        color: legCol(lg), weight: walk ? 2 : 4, opacity: walk ? .8 : .85,
        dashArray: walk ? '3 6' : null, lineCap: 'round', lineJoin: 'round', interactive: true
      }).addTo(map).bindPopup(
        `<b>${esc(lg.line ? 'Line ' + lg.line : 'Walk')}</b>${esc(lg.from)} to ${esc(lg.to)}<br>` +
        esc(`${lg.mins} min` + (lg.every ? ` · every ${lg.every[0]} to ${lg.every[1]} min` : ''))));
      if (!walk) pts.slice(1, -1).forEach(p => transit.push(L.circleMarker(p, {
        radius: 3, color: '#0b1020', weight: 1.5, fillColor: legCol(lg), fillOpacity: 1, interactive: false
      }).addTo(map)));
    }));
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
      items.forEach((b, j) => {
        if (used.has(j)) return;
        if (a.p.distanceTo(b.p) < SPREAD_PX * 1.6) { g.push(b); used.add(j); }
      });
      groups.push(g);
    });
    groups.forEach(g => {
      if (g.length === 1) { markers[g[0].s.id].setLatLng([g[0].s.lat, g[0].s.lng]); return; }
      const cx = g.reduce((t, x) => t + x.p.x, 0) / g.length;
      const cy = g.reduce((t, x) => t + x.p.y, 0) / g.length;
      g.forEach((x, k) => {
        const a = (k / g.length) * Math.PI * 2 - Math.PI / 2;
        const to = map.layerPointToLatLng(
          L.point(cx + Math.cos(a) * SPREAD_PX, cy + Math.sin(a) * SPREAD_PX));
        markers[x.s.id].setLatLng(to);
        spokes.push(L.polyline([[x.s.lat, x.s.lng], to], {
          color: '#6f82a6', weight: 1, opacity: .75, dashArray: '2 4', interactive: false
        }).addTo(map));
        anchors.push(L.circleMarker([x.s.lat, x.s.lng], {
          radius: 2.5, color: '#9fb0d0', weight: 1, fillColor: '#9fb0d0',
          fillOpacity: 1, interactive: false
        }).addTo(map));
      });
    });
  }

  function redrawLayers() {
    Object.values(markers).forEach(m => map.removeLayer(m));
    markers = {};
    clearSpread();
    if (vagueCircle) { map.removeLayer(vagueCircle); vagueCircle = null; }
    if (line) { map.removeLayer(line); line = null; }

    const pts = [];
    stops.forEach(s => {
      const masked = s.kind === 'mystery' && !revealed;
      if (masked) {
        vagueCircle = L.circle([s.lat, s.lng], {
          radius: s.vague || 2000, color: '#e9b85c', weight: 1.5, dashArray: '6 7',
          fillColor: '#e9b85c', fillOpacity: .07
        }).addTo(map).bindPopup('<b>Somewhere in here</b>Close enough. Bring nothing, wear sneakers.');
      }
      const m = L.marker([s.lat, s.lng], { icon: pinIcon(s), zIndexOffset: masked ? 400 : 0 }).addTo(map);
      const link = gmaps(s);
      m.bindPopup(
        `<b>${esc(masked ? '???' : s.title)}</b>${esc(s.time)} to ${esc(s.until)}<br>` +
        esc(masked ? 'West of the city. That is all you get.' : s.where) +
        (link ? `<br><a href="${link}" target="_blank" rel="noopener" style="color:#7fd8ee">Open in Maps</a>` : ''));
      markers[s.id] = m;
      pts.push([s.lat, s.lng]);
    });

    line = L.polyline(pts, { color: '#49b9d8', weight: 2, opacity: .22, dashArray: '2 8', interactive: false }).addTo(map);
    drawTransit();
    spread();
  }

  function fitAll(animate) {
    const b = L.latLngBounds(stops.map(s => [s.lat, s.lng]));
    routes.forEach(r => r.legs.forEach(lg =>
      (lg.via || []).forEach(k => STN[k] && b.extend(STN[k]))));
    map.fitBounds(b, { padding: [40, 40], animate: !!animate });
  }

  function focus(id) {
    const s = byId[id]; if (!s || !map) return;
    $$('#tl .stop').forEach(e => e.classList.toggle('on', e.dataset.id === id));
    const z = s.kind === 'mystery' && !revealed ? 12 : 15;
    map.flyTo([s.lat, s.lng], z, { duration: .7 });
    map.once('moveend', () => { spread(); markers[id] && markers[id].openPopup(); });
    if (window.matchMedia('(max-width:959px)').matches) {
      $('#map').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function renderLegend() {
    const pins = stops.map(s => {
      const masked = s.kind === 'mystery' && !revealed;
      return `<span class="lg"><i style="background:${KIND_COLOR[s.kind]}"></i>${
        esc(masked ? 'Not telling' : KIND_LABEL[s.kind])}</span>`;
    }).join('');
    // one key per distinct line actually drawn on the map
    const seen = new Map();
    routes.forEach(r => r.legs.forEach(lg => {
      if (!lg.via || lg.via.length < 2 || lg.mode === 'walk') return;
      if (!seen.has(lg.line)) seen.set(lg.line, lg);
    }));
    const lines = [...seen.values()].map(lg =>
      `<span class="lg"><i class="lgbar" style="background:${legCol(lg)}"></i>${esc(lg.line)}</span>`).join('');
    $('#legend').innerHTML = pins + (lines ? `<span class="lgsep"></span>${lines}` : '');
  }

  /* ── faq ─────────────────────────────── */
  $('#faq').innerHTML = FAQ.map(f =>
    `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');

  /* ── snow ────────────────────────────── */
  (function snow() {
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const c = $('#snow'), ctx = c.getContext('2d');
    let w, h, flakes;
    const size = () => {
      w = c.width = innerWidth; h = c.height = innerHeight;
      const n = Math.min(80, Math.round(w / 16));
      flakes = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.7 + .5, s: Math.random() * .35 + .12,
        d: Math.random() * .5 - .25, o: Math.random() * .5 + .25
      }));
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

  /* ── the admin gate ──────────────────────────────────────────────
     Same shape as the Callback CV and the Helsinki site: tap the logo 11 times
     (numbers start falling on the 4th), and the 11th opens a "security question".
     The question is a decoy. The door opens for one word it never asks for,
     konami, or for the Konami code on a keyboard. */
  const GATE_WORD = 'konami';
  const DECOYS = [
    { q: 'What time do we leave the rink?',            a: ['14:20', '1420', '14.20', '2:20', '20 past 2'] },
    { q: 'Which station do we meet at?',               a: ['t-centralen', 't centralen', 'tcentralen', 'central'] },
    { q: 'How many stops are on the public plan?',     a: ['5', 'five'] },
    { q: 'What is the one thing you must not bring?',  a: ['heels', 'high heels'] },
    { q: 'What is 7 x 8?',                             a: ['56', 'fifty six', 'fifty-six'] }
  ];
  const WRONG = [
    'No. And now everyone knows you tried.',
    'Wrong. The detour remains undetoured.',
    'Not it. Have you considered simply attending the party?',
    'Incorrect. Nice effort though, genuinely.',
    'No. Somewhere in Bromma, a wind tunnel spins on without you.'
  ];
  const RIGHT = [
    'Correct! Gold star. Also not the password. You thought a quiz was the lock?',
    'Right answer, wrong door. Trivia is not security, darling.',
    'Correct and completely useless. The question was never the question.'
  ];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ');

  let taps = 0, tapTimer;
  $('#logo').addEventListener('click', e => {
    if (isAdmin()) { $('#adminZone').scrollIntoView({ behavior: 'smooth' }); return; }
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
      document.body.appendChild(f);
      setTimeout(() => f.remove(), 1200);
    }
    if (taps >= 11) { taps = 0; openGate(); }
  });

  const gate = $('#gate');
  let decoy;
  function openGate() {
    decoy = pick(DECOYS);
    $('#gateQ').textContent = decoy.q;
    $('#gateA').value = '';
    $('#gateMsg').textContent = ''; $('#gateMsg').className = 'gate-msg';
    gate.showModal();
    setTimeout(() => $('#gateA').focus(), 50);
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
    else {
      msg.textContent = pick(WRONG); msg.className = 'gate-msg bad';
      gate.classList.remove('shake'); void gate.offsetWidth; gate.classList.add('shake');
    }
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

  function decode() {
    const bin = atob(window.ADMIN_BLOB || '');
    const key = new TextEncoder().encode(GATE_WORD);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) ^ key[i % key.length];
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function unlock(quiet) {
    if (revealed) return;
    let d; try { d = decode(); } catch { toast('Could not open that.'); return; }
    try { sessionStorage.setItem('sd_admin', '1'); } catch {}
    revealed = true;
    // the stations that only the hidden routes touch travel inside the blob too,
    // so they are not sitting in data.js for anyone who opens view-source
    if (d.stations) Object.assign(STN, d.stations);
    rebuildRoutes(d.routes);

    // fold the real stop into the plan
    const r = d.reveal, s = byId[r.id];
    if (s) Object.assign(s, { title:r.title, short:r.short, where:r.where, addr:r.addr, lat:r.lat, lng:r.lng, blurb:r.blurb, chips:r.chips });

    renderShape(); renderTimeline(); renderLegend();
    redrawLayers(); fitAll(true);
    renderAdmin(d);
    if (!quiet) { toast('Unlocked. Keep it shut.'); setTimeout(() => $('#adminZone').scrollIntoView({ behavior:'smooth' }), 500); }
  }

  function renderAdmin(d) {
    const z = $('#adminZone');
    z.hidden = false;
    z.innerHTML = `
      <h2 class="sec">Organisers only</h2>
      <div class="adm-bar">
        <span class="adm-badge">unlocked</span>
        <button class="ghost" id="lockBtn">Lock again</button>
      </div>
      <div class="adm">
        <h3>${esc(d.runup.title)}</h3>
        <p class="adm-sub">${esc(d.intro)}</p>
        <table><tbody>${d.runup.rows.map(([t, x]) =>
          `<tr><td>${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>
      </div>
      <div class="adm">
        <h3>Hard deadlines</h3>
        <p class="adm-sub">Everything else on the day can slip. These cannot.</p>
        <table><tbody>${d.deadlines.map(([t, x]) =>
          `<tr><td>${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>
      </div>
      <div class="adm">
        <h3>If it slips</h3>
        <p class="adm-sub">Pull one of these rather than shaving the detour.</p>
        <ul>${d.levers.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      ${d.shopping ? `<div class="adm">
        <h3>${esc(d.shopping.title)}</h3>
        <p class="adm-sub">Coop Västertorp is 151 m from the door. Nothing heavy travels further than that.</p>
        <table><tbody>${d.shopping.rows.map(([t, x]) =>
          `<tr><td>${esc(t)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>
        <p class="adm-sub" style="margin:12px 0 0">${esc(d.shopping.fallback)}</p>
      </div>` : ''}
      <div class="adm">
        <h3>Still to do</h3>
        <ul>${d.todo.map(x => `<li>${linkify(x)}</li>`).join('')}</ul>
      </div>
      <div class="adm">
        <h3>Cover story</h3>
        <p class="adm-sub" style="margin:0">${esc(d.cover)}</p>
      </div>`;
    $('#lockBtn').onclick = relock;
  }

  const linkify = s => esc(s).replace(/(https?:\/\/[^\s]+)/g,
    '<a href="$1" target="_blank" rel="noopener">$1</a>');

  function relock() {
    try { sessionStorage.removeItem('sd_admin'); } catch {}
    revealed = false;
    rebuildRoutes([]);
    const orig = STOPS.find(x => x.kind === 'mystery');
    if (orig) Object.assign(byId[orig.id], orig);
    $('#adminZone').hidden = true; $('#adminZone').innerHTML = '';
    renderShape(); renderTimeline(); renderLegend();
    redrawLayers(); fitAll(true);
    toast('Locked.');
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── boot ────────────────────────────── */
  rebuildRoutes([]);
  renderShape(); renderTimeline(); renderLegend(); drawMap();
  if (isAdmin()) unlock(true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-focus]');
    if (b) { e.stopPropagation(); focus(b.dataset.focus); }
  });
})();
