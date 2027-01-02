// Missed My Stop: one gesture. Pick an option, see it on the map, press go.
{
const $ = id => document.getElementById(id), body = $('body'), fx = $('fx'), cab = $('cab'), cx = fx.getContext('2d');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const min = s => Math.max(0, Math.round(s / 60)), usd = v => '$' + (v % 1 ? v.toFixed(2) : v);
const I = (k, x = '') => `<span class="i ${x}">${ICON[k]}</span>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const LOOK = {
  map: { land: '#f6f0e3', water: '#8fd3ee', park: '#bfe3a4', road: ['#ffd98a', '#ffffff', '#ffffff'], halo: '#fff', text: '#3a4248', stop: '#fff', ring: '#2a3136', bus: '#1f6fd0',
    bld: ['interpolate', ['linear'], ['get', 'h'], 6, '#efe6d6', 40, '#e8dccb', 120, '#dccfc0', 300, '#cdc3bd'], op: .9, light: { anchor: 'map', position: [1.5, 210, 35], color: '#fff8ea', intensity: .42 },
    sky: { 'sky-color': '#9ad8f2', 'horizon-color': '#fdf3df', 'fog-color': '#f6f0e3', 'sky-horizon-blend': .7, 'horizon-fog-blend': .7, 'fog-ground-blend': .75 } }
};
let city = 'nyc', W = null, map, g, clock = 8.5 * 3600, last = 0, active = [], activeAt = -1, follow = true, loading = 0;
let picking = null, ff = false; // picking: dropping your own two pins. ff: held down to make time run faster
const worlds = {}, wide = () => innerWidth >= 760, files = document.querySelector('main').dataset;
const buzz = p => { try { navigator.vibrate?.(p); } catch { } };
// Wallet, pass and best runs live in this browser only.
let me = {}; try { me = JSON.parse(localStorage.getItem('missedmystop.v1')) || {}; } catch { }
const P0 = () => me[city] ||= { w: 40, pass: 0, runs: {} };
const save = () => { try { localStorage.setItem('missedmystop.v1', JSON.stringify(me)); } catch { } };

// Help fades with level: 1 draws the ride ahead, 2 the whole line and a direction arrow, 3 only the sign on the train.
// Doors stay open for this many real seconds.
const DOORS = [0, 3.6, 2.6, 2];
// You ride sitting down. Seconds to get up and squeeze over to the door, by level: on hard, longer than the doors stay open.
const GETUP = [0, 1.6, 2, 2.2];
// At the door you can leave at once, but one more person crowds in front of you per stop you wait there, up to this many.
const CROWD = [0, 1, 2, 3], NO_SEAT = [0, 0, .15, .35];

const BART = new Set(['Yellow', 'Orange', 'Green', 'Red', 'Blue', 'Grey']), CABLE = new Set(['CA', 'PH', 'PM']);
const lab = r => BART.has(r.name) ? r.name[0] : r.name.replace('-SBS', '');
const inkOn = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) * .299 + (v >> 8 & 255) * .587 + (v & 255) * .114) > 172 ? '#17191a' : '#fff'; };
const bul = (r, sm) => `<span class="b${r.kind ? ' bus' : ''}${sm ? ' sm' : ''}" style="background:${r.color};color:${inkOn(r.color)}" title="${esc(r.long)}">${esc(lab(r))}</span>`;
const order = (a, b) => a.kind - b.kind || a.name.localeCompare(b.name, 'en', { numeric: true });
const lines = n => [...new Map([...n.routes].map(i => W.routes[i]).sort(order).map(r => [r.name, r])).values()];
const nm = n => n.name.split(' / ')[0];

// ---------- map
const fc = f => ({ type: 'FeatureCollection', features: f });
const ft = (type, c, p = {}) => ({ type: 'Feature', properties: p, geometry: { type, coordinates: c } });
function style() {
  const L = LOOK.map, w = (a, b, c) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, a, 14, b, 17, c];
  const font = ['Inter Semi Bold', 'sans-serif'];
  return { version: 8, light: L.light, sky: L.sky, sources: Object.fromEntries(['land', 'roads', 'bld', 'lines', 'nodes', 'route', 'foot'].map(k => [k, { type: 'geojson', data: src[k], ...(k === 'bld' ? { tolerance: .2, maxzoom: 15 } : {}) }])),
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': L.land } },
      { id: 'park', type: 'fill', source: 'land', filter: ['==', ['get', 'k'], 1], paint: { 'fill-color': L.park } },
      { id: 'water', type: 'fill', source: 'land', filter: ['==', ['get', 'k'], 0], paint: { 'fill-color': L.water } },
      ...[2, 1, 0].map(k => ({ id: 'road' + k, type: 'line', source: 'roads', minzoom: k === 2 ? 12.5 : 10, filter: ['==', ['get', 'k'], k], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': L.road[k], 'line-width': k === 2 ? w(.3, 2, 14) : w(.8, 4, 22), 'line-opacity': 1 } })),
      { id: 'bld', type: 'fill-extrusion', source: 'bld', minzoom: 12.5, paint: { 'fill-extrusion-color': L.bld, 'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 12.5, 0, 13.5, ['get', 'h']], 'fill-extrusion-opacity': L.op, 'fill-extrusion-vertical-gradient': true } },
      { id: 'lineC', type: 'line', source: 'lines', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': L.halo, 'line-opacity': .75, 'line-width': w(2.4, 6, 10), 'line-offset': ['interpolate', ['linear'], ['zoom'], 11, ['*', ['get', 'o'], 1.8], 15, ['*', ['get', 'o'], 5]] } },
      { id: 'line', type: 'line', source: 'lines', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': w(1.6, 4, 7), 'line-offset': ['interpolate', ['linear'], ['zoom'], 11, ['*', ['get', 'o'], 1.8], 15, ['*', ['get', 'o'], 5]] } },
      { id: 'routeC', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': L.halo, 'line-width': 11 } },
      { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 7 } },
      { id: 'busstop', type: 'circle', source: 'nodes', minzoom: 14.3, filter: ['==', ['get', 'k'], 1], paint: { 'circle-radius': 4.5, 'circle-color': L.bus, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } },
      { id: 'station', type: 'circle', source: 'nodes', minzoom: 11, filter: ['==', ['get', 'k'], 0], paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 1.8, 14, 5, 17, 8], 'circle-color': L.stop, 'circle-stroke-color': L.ring, 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 14, 2.2] } },
      { id: 'stlabel', type: 'symbol', source: 'nodes', minzoom: 11.3, filter: ['==', ['get', 'k'], 0], layout: { 'text-field': ['get', 'n'], 'text-font': font, 'text-size': ['interpolate', ['linear'], ['zoom'], 11.3, 10, 13, 11.5, 16, 15], 'text-anchor': 'left', 'text-offset': [.8, 0], 'text-max-width': 8, 'text-optional': true, 'symbol-sort-key': ['-', 0, ['get', 'w']] }, paint: { 'text-color': L.text, 'text-halo-color': L.halo, 'text-halo-width': 1.8 } },
      { id: 'footC', type: 'line', source: 'foot', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 9 } },
      { id: 'foot', type: 'line', source: 'foot', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 5, 'line-dasharray': [.1, 1.8] } }
    ] };
}
const src = Object.fromEntries(['land', 'roads', 'bld', 'lines', 'nodes', 'route', 'foot'].map(k => [k, fc([])]));
const put = (k, d) => { src[k] = d; map?.getSource(k)?.setData(d); };

async function load(c) {
  const my = ++loading; city = c;
  if (!worlds[c]) {
    body.innerHTML = `<h1>${SCENARIOS[c].name}</h1><div class="bar"><i id="prog"></i></div>`;
    const r = await fetch(files[c] || `data/${c}.bin`); if (!r.ok) throw Error(c);
    const rd = r.body.getReader(), total = +r.headers.get('content-length') || 1e6; let got = 0;
    const counted = new ReadableStream({ async pull(k) { const { done, value } = await rd.read(); if (done) return k.close(); got += value.length; if (my === loading && $('prog')) $('prog').style.width = Math.min(96, got / total * 100) + '%'; k.enqueue(value); } });
    const { land, roads, buildings: bld, net } = await new Response(counted.pipeThrough(new DecompressionStream('gzip'))).json();
    const d = Sim.decoder(Sim.ORIGIN[c]), ring = e => { const r = d(e); r.push(r[0]); return r; };
    const w = Sim.build(net, c);
    w.geo = {
      land: fc([...land.water.map(p => ft('Polygon', p.map(ring), { k: 0 })), ...land.parks.map(p => ft('Polygon', p.map(ring), { k: 1 }))]),
      roads: fc(roads.map(([k, , e]) => ft('LineString', d(e), { k }))),
      bld: fc(bld.map(([h, ...r]) => ft('Polygon', r.map(ring), { h }))),
      lines: fc(w.lines.map(l => ft('LineString', l.c, { c: l.color, o: l.off }))),
      nodes: fc(w.nodes.filter(n => n.deps.length).map(n => ft('Point', n.pos, { id: n.id, k: n.kind || ![...n.routes].some(r => !w.routes[r].kind) ? 1 : 0, n: n.name.split(' / ')[0], w: n.routes.size })))
    };
    for (const n of w.nodes) if (n.kind && [...n.routes].some(r => !w.routes[r].kind)) n.railish = true;
    for (const f of w.geo.nodes.features) if (w.nodes[f.properties.id].railish) f.properties.k = 0;
    worlds[c] = w;
  }
  if (my !== loading) return;
  W = worlds[c]; activeAt = -1; me.city = c; save();
  for (const k in W.geo) put(k, W.geo[k]);
  if (!map) start(); else map.setMaxBounds(SCENARIOS[c].bounds);
  home();
}
function start() {
  map = new maplibregl.Map({ container: 'map', style: style(), center: SCENARIOS[city].home, zoom: 12.9, pitch: 52, bearing: city === 'nyc' ? 20 : 0, maxPitch: 82, minZoom: 9.5, maxZoom: 17.8, maxBounds: SCENARIOS[city].bounds, attributionControl: false, fadeDuration: 150 });
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap contributors, Overture Maps. Weekday schedules and fares: MTA, SFMTA, BART. Car prices are estimates. Not affiliated with any transit agency.' }), 'top-left');
  map.on('load', () => document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
  for (const e of ['dragstart', 'rotatestart', 'zoomstart']) map.on(e, x => { if (x.originalEvent) follow = false; });
  map.on('click', tap); const ro = new ResizeObserver(size); ro.observe($('phone')); ro.observe($('hand')); size(); requestAnimationFrame(tick); self.__map = map;
}
let CK = 1; // the scene is drawn 874 units tall at any window size
function size() {
  const r = $('phone'), h = $('hand'), d = Math.min(2, devicePixelRatio || 1), set = (e, w, v) => { w = Math.round(w * d); v = Math.round(v * d); if (e.width === w && e.height === v) return false; e.width = w; e.height = v; return true; };
  if (set(fx, h.clientWidth, h.clientHeight)) map?.resize(); cx.setTransform(d, 0, 0, d, 0, 0); // resizing stops a camera move, so only when the size changed
  set(cab, r.clientWidth, r.clientHeight); CK = r.clientHeight / 874; cab.getContext('2d').setTransform(d * CK, 0, 0, d * CK, 0, 0);
}
const up = () => !!g && (g.mode === 'ride' || g.mode === 'wait');
const pad = () => { const h = $('hand').clientHeight; return up() ? { top: 14, bottom: Math.max(0, h - (wide() ? innerHeight * .37 : h * .351)), left: 10, right: 10 } : wide() ? { top: 60, bottom: 40, left: 450, right: 60 } : { top: 80, bottom: $('sheet').offsetHeight + 14, left: 10, right: 10 }; };
function fly(o) { map.easeTo({ padding: pad(), duration: calm ? 0 : 900, ...o }); }
function fit(pts, pitch = 25) {
  const bb = new maplibregl.LngLatBounds(pts[0], pts[0]); pts.forEach(p => bb.extend(p)); map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
  map.fitBounds(bb, { padding: wide() ? { top: 130, bottom: 90, left: 510, right: 120 } : { top: 165, bottom: $('sheet').offsetHeight + 45, left: 45, right: 92 }, pitch, bearing: 0, duration: calm ? 0 : 900, maxZoom: 15.5 });
}
const cam = () => g.mode === 'ride' ? { zoom: 13.9, pitch: 0 } : { zoom: 15, pitch: 50 };
function toMe() { follow = true; const p = mypos(); if (p) fly({ center: p, ...cam(), ...(g.mode === 'at' ? { bearing: 0 } : {}) }); }
const toast = h => { if (up()) return; const d = document.createElement('div'); d.innerHTML = h; $('toast').append(d); setTimeout(() => d.remove(), 1900); };

// ---------- feedback you feel rather than read
const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function burst([x, y], kinds, n = 26, spread = 1) { // icons and paper flying out of a point
  if (calm) return; for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = Math.random() * 6.283, v = (90 + Math.random() * 210) * spread, k = kinds[i % kinds.length]; e.className = 'bit'; if (k[0] === '#') { e.style.background = k; } else { e.innerHTML = ICON[k]; e.style.color = ['#e8486a', '#f5b301', '#2b7de0', '#1b9a50'][i % 4]; }
    $('juice').append(e); const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 120 * spread, s = .6 + Math.random() * .9; e.animate([{ transform: `translate(${x}px,${y}px) scale(0)`, opacity: 1 }, { transform: `translate(${x + dx * .8}px,${y + dy}px) rotate(${Math.random() * 300}deg) scale(${s})`, opacity: 1, offset: .35, easing: 'cubic-bezier(.4,0,1,.6)' }, { transform: `translate(${x + dx * 1.2}px,${y + dy + 380}px) rotate(${Math.random() * 900}deg) scale(${s * .7})`, opacity: 0 }], { duration: 1100 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => e.remove(); }
}
const PAPER = ['#e8486a', '#f5b301', '#2b7de0', '#1b9a50', '#ffffff'];
function shake() { if (!calm) $('phone').animate([0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 320 }); buzz(60); }
function bub(k, bad) { const b = $('bub'); b.innerHTML = ICON[k]; b.className = bad ? 'bad' : ''; b.getAnimations().forEach(a => a.cancel()); b.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 1, offset: .14 }, { transform: 'scale(1)', opacity: 1, offset: .22 }, { transform: 'scale(1)', opacity: 1, offset: .85 }, { transform: 'scale(.4)', opacity: 0 }], { duration: 1900, fill: 'both' }); }
function cash(v) { const e = document.createElement('div'); e.className = v < 0 ? 'out' : 'in'; e.textContent = (v < 0 ? '-' : '+') + usd(Math.abs(Math.round(v * 100) / 100)); $('cash').append(e); setTimeout(() => e.remove(), 1500); }
// Did that move keep the trip on its best course? The person waiting lets you know.
function judge(rode) {
  const r = W.plan({ node: g.node.id, via: g.via, ready: ready() }, clock + 2, g.s.to), slip = r ? r.arr - g.eta : 1e5; if (r) g.eta = r.arr;
  if (slip < 90) { if (!rode) return; g.streak++; Cab.snd.clean(g.streak - 1); bub('heart'); buzz(20); const p = P0(); p.w = Math.round((p.w + 1) * 100) / 100; save(); cash(1); burst([$('phone').clientWidth / 2, $('phone').clientHeight * .32], PAPER, 12 + 6 * g.streak, .7); }
  else if (slip > 240) { g.streak = 0; bub('bang', 1); Cab.snd.oops(); shake(); }
}

// A finger shows where to tap, the first time only.
function finger() {
  let e = null, p = null; const q = x => body.querySelector(x), first = !Object.values(me).some(c => Object.keys(c?.runs || {}).length);
  if (!g) { if (first && !picking && map && !map.isEasing()) e = q('.trip'); }
  else if (g.coach && $('phone').dataset.eyes !== 'peek') {
    const H = g.hintLeg, door = [$('phone').clientWidth / 2, $('phone').clientHeight * .45];
    if (g.mode === 'at') e = q('.go.glow') || q('.tile.glow'); else if (g.mode === 'wait') { if (g.doors > 0 && H && g.cur.T.P.route.name === H.T.P.route.name) p = door; }
    else if (g.mode === 'ride') { if (!$('move').hidden && $('move').classList.contains('glow')) e = $('move'); else if (g.u === 1 && g.doors > 0 && H && (g.lost || stopNode(g.T.P, g.k).id === H.toNode)) p = door; }
  }
  if (e) p = mid(e); const f = $('finger'); f.hidden = !p; if (p) f.style.transform = `translate(${p[0]}px,${p[1]}px)`;
}

// ---------- home: pick a person
const secs = () => g.s.due - clock;
function home() {
  g = null; unpick(); ff = false; eyes('down'); for (const k of ['hud', 'dest', 'exit']) $(k).hidden = true; $('toast').innerHTML = ''; put('route', fc([])); put('foot', fc([])); clock = 8.5 * 3600; activeAt = -1;
  const S = SCENARIOS[city], p = P0(), won = S.list.reduce((a, s) => { const r = p.runs[s.id]?.[0]; return a + (r ? (r.st & 1) + (r.st >> 1 & 1) + (r.st >> 2 & 1) : 0); }, 0);
  const star = s => { const r = p.runs[s.id]?.[0]; return r ? ['clock', 'bolt', 'coin'].map((k, i) => I(k, r.st >> i & 1 ? 'y' : 'o')).join('') : [1, 2, 3].map(i => `<i class="${i > s.level ? 'o' : ''}"></i>`).join(''); };
  body.innerHTML = `<div class="top"><div class="seg" role="group" aria-label="City">${Object.entries(SCENARIOS).map(([k, v]) => `<button data-city="${k}" aria-pressed="${k === city}">${v.name}</button>`).join('')}</div></div><div class="cards">` +
    S.list.map((s, i) => `<button class="trip" data-s="${i}" style="--i:${i};background:${s.c}"><b>${s.title}</b><span class="lv">${star(s)}</span><span class="f">${FACE(s.face)}</span><span class="m">${I('clock')}${min(s.due - s.start)}</span></button>`).join('') +
    `<button class="trip" data-s="x" style="--i:${S.list.length};background:#3c9a52"><b>Surprise</b><span class="big">${ICON.dice}</span></button><button class="trip" data-s="pick" style="--i:${S.list.length + 1};background:#16181a"><b>Anywhere</b><span class="big">${ICON.pins}</span></button></div>
    <div class="wal"><span aria-label="Medals ${won} of ${S.list.length * 3}">${I('crown')}${won}<small>/${S.list.length * 3}</small></span><span aria-label="Wallet ${usd(p.w)}">${I('coin')}${usd(p.w)}</span><button id="pass" class="${p.pass ? 'own' : ''}" aria-label="${p.pass ? `Transit pass, ${p.pass} trips left` : `Buy a 7 trip transit pass for ${usd(S.pass)}`}">${I('card')}${p.pass ? `<span class="pips">${[0, 1, 2, 3, 4, 5, 6].map(i => `<i class="${i >= p.pass ? 'o' : ''}"></i>`).join('')}</span>` : usd(S.pass)}</button></div>`;
  body.scrollTop = 0; const cards = body.querySelector('.cards'); cards.scrollLeft = home.at || 0; cards.onscroll = () => home.at = cards.scrollLeft;
  body.querySelectorAll('[data-city]').forEach(b => b.onclick = () => { if (b.dataset.city === city) return; Cab.snd.pop(); home.at = 0; load(b.dataset.city).then(() => map.jumpTo({ center: SCENARIOS[city].home })).catch(fail); });
  body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { Cab.snd.start(); Cab.snd.pop(); b.dataset.s === 'pick' ? pick() : begin(b.dataset.s === 'x' ? surprise() : S.list[b.dataset.s]); });
  let sure = false; $('pass').onclick = () => {
    if (p.pass) return toast(`${I('card')}${p.pass}`); if (p.w < S.pass) return toast(`${I('coin')}-${usd(Math.ceil(S.pass - p.w))}`);
    if (!sure) { sure = true; $('pass').innerHTML = `${I('check')}${usd(S.pass)}`; $('pass').classList.add('sure'); return; }
    p.w -= S.pass; p.pass = 7; save(); Cab.snd.win(); burst(mid($('pass')), ['card', 'coin'], 14, .6); home(); };
  fly({ center: S.home, zoom: 12.9, pitch: 52, bearing: city === 'nyc' ? 20 : 0 });
}

// Anywhere: drop a pin where you start and another where you are going.
function unpick() { picking?.pins.forEach(m => m?.remove()); picking = null; }
function pick() {
  unpick(); picking = { pins: [null, null] }; $('exit').hidden = false; paintPick(); fly({ center: SCENARIOS[city].home, zoom: city === 'nyc' ? 11.9 : 12.2, pitch: 0, bearing: 0 });
}
function paintPick() {
  const [a, b] = picking.pins, t = picking.trip;
  body.innerHTML = `<div class="pick"><span class="slot ${a ? 'on' : 'next'}" role="img" aria-label="Start ${a ? 'chosen' : 'not chosen yet'}"><i class="dot"></i></span><span class="way">${[0, 1, 2, 3].map(() => '<i></i>').join('')}</span><span class="slot ${b ? 'on' : a ? 'next' : ''}" role="img" aria-label="Destination ${b ? 'chosen' : 'not chosen yet'}">${FACE(picking.face ||= someone(), 0)}</span></div>
    <div class="gos"><button class="sq" id="loc" aria-label="Start from where I am">${I('aim')}</button><button class="go" id="pgo" ${t ? '' : 'disabled'} aria-label="Start this trip">${t ? I('clock') + min(t.due - t.start) : ''}${I('go')}</button></div>`;
  $('pgo').onclick = () => { const q = picking.trip; unpick(); begin(q); };
  $('loc').onclick = () => { $('loc').classList.add('busy'); const no = () => { $('loc')?.classList.remove('busy'); shake(); }; if (!navigator.geolocation) return no();
    navigator.geolocation.getCurrentPosition(async r => { const p = [r.coords.longitude, r.coords.latitude], c = Object.keys(SCENARIOS).find(k => { const [[x, y], [X, Y]] = SCENARIOS[k].bounds; return p[0] > x && p[0] < X && p[1] > y && p[1] < Y; }); if (!picking) return; if (!c) return no(); if (c !== city) { await load(c); pick(); } drop(0, p); map.easeTo({ center: p, zoom: 12.3 }); }, no, { enableHighAccuracy: true, timeout: 12000 }); };
}
function drop(i, pos) {
  const P = picking; if (!W.near(pos, 1400).length) return shake(); const e = document.createElement('div'); e.className = i ? 'pin face' : 'pin'; e.innerHTML = i ? FACE(P.face, 0) : '<i></i>';
  P.pins[i]?.remove(); const m = P.pins[i] = new maplibregl.Marker({ element: e, draggable: true, anchor: i ? 'bottom' : 'center' }).setLngLat(pos).addTo(map); m.on('dragend', settle); Cab.snd.start(); Cab.snd.pop(); buzz(12); settle();
}
function settle() { // both pins down: work out how long a good trip takes, and give a little more than that
  const P = picking, [a, b] = P.pins.map(m => m && m.getLngLat().toArray()); P.trip = null;
  if (a && b) { const d = new Date(), now = d.getHours() * 3600 + d.getMinutes() * 60, start = now > 6.5 * 3600 && now < 21.5 * 3600 ? now : 9 * 3600, r = W.metres(a, b) > 500 && W.plan({ pos: a }, start, b); if (!r) shake(); else P.trip = { id: 'x', own: 1, icon: 'heart', c: '#16181a', title: 'Anywhere', level: 2, start, due: Math.ceil((r.arr + Math.max(360, (r.arr - start) * .22)) / 60) * 60, from: a, to: b, face: P.face }; }
  paintPick();
}
const any = a => a[Math.floor(Math.random() * a.length)], someone = () => ({ skin: any(['#f0c5a0', '#c98a62', '#8a5636', '#a86b45']), hair: any(['#2b1a16', '#a8501f', '#d9a441', '#17110f']), style: any(['bob', 'bun', 'short', 'cap']) });
function surprise() {
  const box = city === 'nyc' ? [-74.015, 40.705, -73.94, 40.82] : [-122.50, 37.735, -122.39, 37.806], ok = W.nodes.filter(n => n.deps.length > 60 && n.pos[0] > box[0] && n.pos[0] < box[2] && n.pos[1] > box[1] && n.pos[1] < box[3]);
  const start = (9 + Math.floor(Math.random() * 40) / 4) * 3600;
  for (let k = 0; k < 60; k++) {
    const a = any(ok), b = any(ok); if (W.metres(a.pos, b.pos) < 4500) continue; const r = W.plan({ pos: a.pos }, start, b.pos); if (!r || r.arr - start < 1200) continue;
    return { id: 'x', icon: 'dice', c: '#3c9a52', title: 'Surprise', level: any([2, 2, 3]), start, due: Math.ceil((r.arr + Math.max(420, (r.arr - start) * .25)) / 60) * 60, from: a.pos, to: b.pos, face: someone() };
  }
  return SCENARIOS[city].list[0];
}
function begin(s) {
  const p = P0(); p.w = Math.max(p.w, 12); save(); unpick(); ff = false; const best = W.plan({ pos: s.from }, s.start, s.to);
  g = { s, eta: best.arr, streak: 0, lean: 0, lv: 0, pv: 0, mode: 'at', pos: s.from, node: null, via: null, log: [], spent: 0, peek: 2, t0: s.start, since: s.start, best, coach: s.level === 1 && !(p.runs[s.id] || []).length, moved: false };
  clock = s.start; activeAt = -1; for (const k of ['hud', 'dest', 'exit']) $(k).hidden = false; $('dest').dataset.m = ''; paintAt();
}
const here = () => g.node ? g.node.pos : g.pos;
const arc = (a, b, u) => { const k = Math.cos(a[1] * Math.PI / 180), dx = (b[0] - a[0]) * k, dy = b[1] - a[1], h = Math.sin(u * Math.PI) * .13; return [a[0] + (b[0] - a[0]) * u - dy * h / k, a[1] + dy * u + dx * h]; };
function mypos() {
  if (!g) return null; if (g.mode === 'ride') return W.where(g.T, Math.min(clock, g.T.t0 + g.T.off.at(-1)))?.pos;
  if (g.mode === 'walk' || g.mode === 'car') { const u = Math.max(0, Math.min(1, (clock - g.a) / (g.b - g.a))); return g.mode === 'car' ? arc(g.p0, g.p1, u) : [0, 1].map(i => g.p0[i] + (g.p1[i] - g.p0[i]) * u); } return here();
}

// ---------- money
function car(to) { // estimate: 4 minute pickup, street distance, slower at rush hour
  const d = W.metres(here(), to) * 1.35, h = clock / 3600, rush = (h > 7.5 && h < 9.75) || (h > 16 && h < 19), t = 240 + d / (d > 9000 ? 8.5 : city === 'nyc' ? (rush ? 4 : 5) : (rush ? 5 : 6.2));
  return { t, cost: Math.round(7 + d / 1000 * 1.7 + (t - 240) / 60 * .75) };
}
function fare(r, pay) {
  const p = P0(); let f = 0;
  if (city === 'nyc') {
    if (p.pass || (!r.kind && g.via && !g.via.route.kind)) f = 0;            // same station
    else if (g.xfer && clock < g.xfer.t && (g.xfer.kind || r.kind)) { f = 0; if (pay) g.xfer = null; } // one free transfer, bus involved
    else { f = 3; if (pay) g.xfer = { t: clock + 7200, kind: r.kind }; }
  } else if (BART.has(r.name)) { f = g.via && BART.has(g.via.route.name) ? 0 : 2.55; if (pay && !(g.via && BART.has(g.via.route.name))) g.bart = { o: g.node.id, paid: f }; }
  else if (p.pass) f = 0; else if (CABLE.has(r.name)) f = 9;
  else if (g.muni && clock < g.muni) f = 0; else { f = 3; if (pay) g.muni = clock + 5400; }
  if (pay) spend(f); return f;
}
function spend(f) { if (f <= 0) return; const p = P0(); f = Math.min(f, p.w); p.w = Math.round((p.w - f) * 100) / 100; g.spent += f; save(); cash(-f); Cab.snd.coin(-5); }

// ---------- choose
function options() {
  const n = g.node, o = [], lv = g.s.level;
  if (n) for (const r of W.board(n, clock + 1, 2700).sort((a, b) => order(a.route, b.route) || a.dir - b.dir)) {
    const pick = r.next.find(x => x.t >= g.since + W.need(n, x, g.via)); if (!pick) continue;
    if (stopNode(pick.T.P, pick.T.P.stops.length - 1) === n) continue;
    o.push({ k: 'r' + r.id, ride: pick, route: r.route, dir: r.dir, fare: fare(r.route) });
  }
  // Offer each line once, at its nearest stop. Any other stop can still be tapped on the map.
  const near = W.near(here(), 1000).filter(x => x.n !== n), seen = new Set(n ? lines(n).map(r => r.name) : []), set = [];
  for (const rail of [1, 0]) for (const x of near) { if (set.length >= (rail ? 5 : 10) || rail != (!x.n.kind || !!x.n.railish)) continue; const ls = lines(x.n); if (ls.every(r => seen.has(r.name))) continue; ls.forEach(r => seen.add(r.name)); set.push(x); }
  for (const x of [g.tapped, g.hint?.legs[0]?.toNode !== undefined && !g.hint.legs[0].T ? W.nodes[g.hint.legs[0].toNode] : null]) if (x && x !== n && !set.some(y => y.n === x)) set.unshift({ n: x, s: W.metres(here(), x.pos) * Sim.WALK });
  for (const x of set) o.push({ k: 'w' + x.n.id, node: x.n, pos: x.n.pos, s: x.s });
  o.push({ k: 'dest', dest: 1, pos: g.s.to, s: W.metres(here(), g.s.to) * Sim.WALK }); return o;
}
const stopNode = (P, k) => W.nodes[W.stops[P.stops[k]].node];
function hintKey() { const l = g.hint?.legs[0]; if (!l) return null; return l.T ? `r${l.T.P.route.name}|${l.T.P.dir}` : l.toDest ? 'dest' : 'w' + l.toNode; }
const ready = () => g.since + (g.via ? [120, 30] : [60, 15])[g.node.kind]; // as Sim counts it
function think() { g.hint = W.plan(g.node ? { node: g.node.id, via: g.via, ready: ready() } : { pos: g.pos }, clock + 2, g.s.to); }
function tile(o, hk) {
  const on = g.sel === o.k, c = `tile${hk === o.k ? ' glow' : ''}`, a = `data-k="${esc(o.k)}" aria-pressed="${on}"`;
  if (o.ride) {
    const T = o.ride.T, P = T.P, q = W.path(P, o.ride.i, Math.min(P.stops.length - 1, o.ride.i + 7)).at(-1), b = Math.atan2((q[0] - g.node.pos[0]) * .77, q[1] - g.node.pos[1]) * 180 / Math.PI;
    const sign = esc(P.head.split(/ via /)[0].split(' / ').at(-1));
    return `<button class="${c}" ${a} aria-label="${esc(o.route.name)} toward ${esc(P.head)}">${bul(o.route)}${g.s.level < 3 ? `<span class="arr" style="transform:rotate(${Math.round(b)}deg)">${ICON.arrow}</span>` : `<small style="font-size:13px;line-height:1.05;max-height:28px;overflow:hidden">${sign}</small>`}<span class="n" data-t="${o.ride.t}">${eta(o.ride.t)}</span></button>`;
  }
  if (o.dest) return `<button class="${c}" ${a} aria-label="Go straight there"><span class="fc">${FACE(g.s.face, mood())}</span><span class="n">${I('walk')}${min(o.s)}</span></button>`;
  return `<button class="${c}" ${a} aria-label="Walk to ${esc(nm(o.node))}"><span class="bs">${lines(o.node).slice(0, 4).map(r => bul(r, 1)).join('')}</span><span class="n">${I('walk')}${min(o.s)}</span></button>`;
}
const eta = t => { const m = Math.floor((t - clock) / 60); return m < 1 ? 'now' : m + '<small>min</small>'; };
function paintAt(keep) {
  if (g.coach || g.hint) think(); g.opts = options(); const hk = hintKey();
  if (!g.opts.some(o => o.k === g.sel)) g.sel = null;
  const r1 = g.opts.filter(o => o.ride), r2 = g.opts.filter(o => !o.ride), old = [...body.querySelectorAll('.rail')].map(r => r.scrollLeft);
  body.innerHTML = `${g.node ? `<div class="ridehead" style="margin-bottom:8px"><h2 style="font-size:19px">${esc(nm(g.node))}</h2></div>` : ''}${r1.length ? `<div class="rail">${r1.map(o => tile(o, hk)).join('')}</div>` : ''}<div class="rail">${(g.node ? [...r2.slice(-1), ...r2.slice(0, -1)] : r2).map(o => tile(o, hk)).join('')}</div><div class="gos" id="gos"></div>`;
  g.painted = clock; gos();
  body.querySelectorAll('[data-k]').forEach(b => b.onclick = () => choose(b.dataset.k));
  const rails = body.querySelectorAll('.rail'); if (keep) rails.forEach((r, i) => r.scrollLeft = old[i] || 0); else { body.scrollTop = 0; body.querySelector('.glow')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  if (!keep) body.classList.remove('in'), void body.offsetWidth, body.classList.add('in'); if (!keep) { if (g.sel) preview(); else { put('route', fc([])); put('foot', fc([])); g.node ? toMe() : fit([here(), g.s.to]); } }
}
function gos() {
  const o = g.opts.find(x => x.k === g.sel), e = $('gos'), w = P0().w; let h = '';
  if (!o) h = `<button class="go" disabled aria-label="Pick something first">${I('go')}</button>`;
  else if (o.ride) h = `<button class="go" id="go" ${o.fare > w ? 'disabled' : ''} aria-label="Take the ${esc(o.route.name)}">${bul(o.route)}${o.fare ? `<s>${usd(o.fare)}${BART.has(o.route.name) ? '+' : ''}</s>` : ''}${I('go')}</button>`;
  else { const c = car(o.pos); h = `<button class="go" id="go" aria-label="Walk, ${min(o.s)} minutes">${I('walk')}${min(o.s)}</button><button class="go car" id="ride" ${c.cost > w ? 'disabled' : ''} aria-label="Car, ${min(c.t)} minutes, ${usd(c.cost)}">${I('car')}${min(c.t)}<s>${usd(c.cost)}</s></button>`; }
  e.innerHTML = h + (g.coach ? '' : `<button class="sq" id="peek" aria-label="Look it up on your phone, ${g.peek} left" ${g.peek ? '' : 'disabled style="opacity:.35"'}><span>${ICON.bulb}<span class="pips" style="justify-content:center;margin-top:3px"><i class="${g.peek > 0 ? '' : 'o'}"></i><i class="${g.peek > 1 ? '' : 'o'}"></i></span></span></button>`);
  if (o && $('go')) { $('go').onclick = () => o.ride ? wait(o) : travel('walk', o); if (hintKey() === o.k) $('go').classList.add('glow'); }
  if ($('ride')) $('ride').onclick = () => travel('car', o);
  if ($('peek')) $('peek').onclick = () => { if (!g.peek) return; g.peek--; Cab.snd.clean(1); think(); paintAt(true); body.querySelector('.glow')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
}
function choose(k) { Cab.snd.start(); Cab.snd.pop(); g.sel = k; body.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); gos(); preview(); }
function preview() {
  const o = g.opts.find(x => x.k === g.sel); if (!o) return; follow = false;
  if (o.ride) {
    const P = o.ride.T.P, i = o.ride.i, c = P.route.color, all = W.path(P, 0, P.stops.length - 1), ahead = W.path(P, i, P.stops.length - 1);
    put('foot', fc([])); put('route', fc([ft('LineString', g.s.level === 1 ? ahead : all, { c })])); const m = here();
    fit([m, g.s.to, ...ahead.filter(q => W.metres(q, m) < (g.s.level === 1 ? 6000 : 2500))]);
  } else { put('route', fc([])); put('foot', fc([ft('LineString', [here(), o.pos], { c: '#0a6cff' })])); fit([here(), o.pos, ...(o.dest ? [] : [[here()[0] + .002, here()[1] + .002], [here()[0] - .002, here()[1] - .002]])], 40); }
}
function tap(e) {
  if (picking) { const p = e.lngLat.toArray(); return drop(!picking.pins[0] ? 0 : 1, p); }
  if (g?.mode !== 'at') return; const f = map.queryRenderedFeatures([[e.point.x - 16, e.point.y - 16], [e.point.x + 16, e.point.y + 16]], { layers: ['station', 'busstop'] }); if (!f.length) return;
  f.sort((a, b) => a.properties.k - b.properties.k); const n = W.nodes[f[0].properties.id]; if (n === g.node) return;
  g.tapped = n; g.sel = 'w' + n.id; paintAt(true); preview(); body.querySelector('.tile[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); toast(esc(nm(n)));
}

// ---------- move
function travel(mode, o) {
  const c = mode === 'car' ? car(o.pos) : { t: o.s }; if (c.cost) spend(c.cost);
  Object.assign(g, { mode, p0: here(), p1: o.pos, a: clock, b: clock + c.t, to: o.dest ? null : o.node, moved: true, sel: null, tapped: null, hint: null }); g.log.push({ [mode]: 1, t: clock }); g.foot = 0;
  const line = mode === 'car' ? Array.from({ length: 30 }, (_, i) => arc(g.p0, g.p1, i / 29)) : [g.p0, g.p1]; put('route', fc(mode === 'car' ? [ft('LineString', line, { c: '#16181a' })] : [])); put('foot', fc(mode === 'walk' ? [ft('LineString', line, { c: '#0a6cff' })] : []));
  body.innerHTML = `<div class="gos"><span class="ring" id="ring"><span>${I(mode)}</span></span><span class="ridehead"><h2>${o.dest ? '' : esc(nm(o.node))}</h2>${o.dest ? `<span style="width:64px;height:64px">${FACE(g.s.face, mood())}</span>` : ''}</span></div>`; toMe();
}
function at(n, via) {
  if (g.bart && !(via && BART.has(via.route.name))) g.bart = null;
  if (via && BART.has(via.route.name) && g.bart) { const f = W.bart[g.bart.o]?.[n.id] || g.bart.paid; spend(Math.round((f - g.bart.paid) * 100) / 100); g.bart.paid = Math.max(f, g.bart.paid); }
  Object.assign(g, { mode: 'at', node: n, via, since: clock, sel: null, tapped: null, hint: null }); follow = true; paintAt(); judge(!!via);
}
// Eyes: 'down' is the phone filling your view, 'up' is the world with the phone low in your hand, 'peek' is a glance at it.
function eyes(m) { const p = $('phone'); if (p.dataset.eyes === m) return; p.dataset.eyes = m; size(); $('ff').hidden = m !== 'up'; if (m !== 'up') fast(false); $('grip').setAttribute('aria-label', m === 'up' ? 'Look at your phone' : 'Look up'); paintMove(); }
function fast(v) { ff = v && up(); $('phone').classList.toggle('fast', ff); }
const doorTime = bus => DOORS[g.s.level] * (bus ? .75 : 1);

// On the platform. Every line that shares this track turns up, and you can board any of them.
function wait(o) {
  const d = o.ride, P = d.T.P, n = g.node, w0 = clock, k = g.hint?.legs[0]; Object.assign(g, { mode: 'wait', want: P.route.name, w0, moved: true, ap: 0, doors: 0, gone: 9, x: null, hintLeg: k?.T ? k : null, arr: null });
  g.line = n.deps.filter(x => x.t >= clock + 2 && x.t < clock + 5400 && x.T.P.dir === P.dir && (P.route.kind ? x.T.P.stops[x.i] === P.stops[d.i] : !x.T.P.route.kind && x.T.P.route.color === P.route.color) && x.t >= Math.min(d.t, g.since + W.need(n, x, g.via)));
  g.seed = Math.floor(Math.random() * 90); body.innerHTML = ''; put('foot', fc([])); eyes('up'); follow = true; toMe();
}
function board(d) {
  const { T, i } = d, P = T.P; fare(P.route, true); if (clock - g.w0 > 20) g.log.push({ wait: 1, t: g.w0 }); g.log.push({ T, from: i, to: i, t: clock });
  Object.assign(g, { mode: 'ride', T, k: i, doors: 0, left: 0, scroll: 0, v: 0, seed: Math.floor(Math.random() * 90), sel: null, u: Math.random() < NO_SEAT[g.s.level] ? 1 : 0, mv: null, want: false, block: [], seat: 0 }); if (!g.u) g.seat = 4 - g.s.level; leg();
  put('route', fc(g.s.level === 1 ? [ft('LineString', W.path(P, i, P.stops.length - 1), { c: P.route.color })] : [])); map.jumpTo({ center: g.node.pos, zoom: 13.9, pitch: 0, bearing: 0, padding: pad() }); paintMove(); Cab.snd.step(0); Cab.snd.step(1); buzz(15);
}
const bare = x => x.replace(/^(Metro|BART) /, '').replace(/ Station.*$/, '');
function leg() { // work out the next hop, and any stations an express runs straight through
  const T = g.T, P = T.P, k = g.k, t0 = T.t0 + T.off[k], t1 = T.t0 + T.off[k + 1], real = Math.max(P.route.kind ? 2.2 : 2.9, Math.min(5.5, (t1 - t0) / 40)); g.rate = Math.max(1, t1 - clock) / real; g.skip = []; g.left = 0;
  if (g.u === 1 && k !== g.log.at(-1).from) { g.seat--; if (g.block.length < CROWD[g.s.level]) g.block.push({ in: 0, out: 0, who: Math.floor(Math.random() * 60) }); }
  const H = g.hintLeg; g.lost = H && (P.route.name !== H.T.P.route.name || P.dir !== H.T.P.dir || P.stops.slice(0, k + 1).some((x, i) => i > g.log.at(-1).from && W.stops[x].node === H.toNode));
  g.name = bare(nm(W.stops[P.stops[k]])); g.next = bare(nm(W.stops[P.stops[k + 1]])); g.jit0 = g.jit || 0; g.jit = Math.random() * 2 - 1; g.braked = false; g.oppo = Math.random() < .4 && !P.route.kind ? .3 + Math.random() * .8 : 1e9;
  if (!P.route.kind && t1 - t0 > 100) { const pts = Array.from({ length: 41 }, (_, i) => t0 + (t1 - t0) * i / 40).map(t => [t, W.where(T, t)?.pos]).filter(x => x[1]), a = P.stops[k], b = P.stops[k + 1];
    W.stops.forEach((st, i) => { const n = W.nodes[st.node]; if (i === a || i === b || n.kind || st.node === W.stops[a].node || st.node === W.stops[b].node || ![...n.routes].some(r => W.routes[r].color === P.route.color)) return; let m = [1e9]; for (const [t, p] of pts) { const d = W.metres(p, st.pos); if (d < m[0]) m = [d, t]; } if (m[0] < 130) g.skip.push({ t: m[1], name: bare(nm(st)) }); }); g.skip = g.skip.filter((x, i) => x.t - t0 > 25 && t1 - x.t > 25 && g.skip.findIndex(y => y.name === x.name) === i); }
}
function out() { g.mv = null; g.doors = 0; g.want = false; g.block = []; const P = g.T.P; Cab.snd.speed(0); eyes('down'); at(stopNode(P, g.k), { route: P.route, dir: P.dir }); }
function press(low) { // one tap: through the doors if they are open, otherwise down to the phone and back
  const m = $('phone').dataset.eyes; if (!up()) return; Cab.snd.start();
  if (m === 'peek') return eyes('up');
  if (low) { Cab.snd.pop(); if (g.mode === 'wait') { g.mode = 'at'; g.doors = 0; g.since = Math.min(g.since, clock - 1); eyes('down'); paintAt(); } else eyes('peek'); return; }
  if (g.mode === 'wait') { if (g.doors > 0) board(g.cur); return; }
  if (g.u < 1) return stand();
  if (g.doors > 0) { const p = g.block.find(p => !p.go); if (p) { p.go = true; Cab.snd.thud(); buzz(25); } else out(); }
}
function stand() { if (g.mv === null) { Cab.snd.step(0); setTimeout(() => Cab.snd.step(1), 260); } g.mv = 1; if (g.doors > 0) g.want = true; paintMove(); }           // get up; if the doors are open you are making a run for it
function sit() { if (g.seat > 0 && g.u === 1 && g.mv === null) { g.mv = 0; g.want = false; g.block = []; paintMove(); } }
function paintMove() { // the one button while riding: to the door, or back to your seat
  const b = $('move'), ride = g?.mode === 'ride' && $('phone').dataset.eyes === 'up', show = ride && g.mv === null && (g.u === 0 || g.seat > 0); b.hidden = !show; if (!show) return;
  const H = g.hintLeg, k = g.doors > 0 ? g.k : Math.min(g.k + 1, g.T.P.stops.length - 1), due = g.coach && H && (g.lost || stopNode(g.T.P, k).id === H.toNode);
  b.className = (g.u ? 'seat' : 'door') + (due && !g.u ? ' glow' : ''); b.innerHTML = g.u ? ICON.seat : ICON.walk + ICON.arrow; b.setAttribute('aria-label', g.u ? 'Sit back down' : 'Get up and go to the door');
}

function sway(a, dt) { dt = Math.min(dt, .04); g.lv += ((a * .13 - g.lean) * 95 - g.lv * 8) * dt; g.lean += g.lv * dt; } // a springy lean: people rock back when the train stops

// Draw what you see when you look up.
function view(now, W0, H, dt) {
  const c = cab.getContext('2d'), P = (g.mode === 'ride' ? g.T : (g.cur || g.line?.[0])?.T)?.P; if (!P) return; const R = P.route, bus = !!R.kind, hops = g.mode === 'ride' ? [W.stops[P.stops[g.k]].name, W.stops[P.stops[Math.min(P.stops.length - 1, g.k + 1)]].name] : [nm(g.node)], street = bus || (city === 'sf' && !BART.has(R.name) && hops.every(x => / & /.test(x)));
  const q = g.doors > 0 ? 1 - g.doors / g.dw : 0, open = g.doors > 0 ? Math.min(1, q * 7, g.doors / g.dw * 3.4) : 0, base = { now, bus, street, color: R.color, label: lab(R), head: P.head.split(/ via /)[0].split(' / ').at(-1), level: g.s.level, left: q ? g.doors / g.dw : 0, open, warn: g.doors > 0 && g.doors / g.dw < .42, seed: g.seed, calm };
  c.clearRect(0, 0, W0, H);
  if (g.mode === 'wait') {
    const right = !g.hintLeg || R.name === g.hintLeg.T.P.route.name, x = g.doors > 0 ? 0 : g.cur ? -((Math.max(0, 1.3 - g.ap) / 1.3) ** 2) : g.gone < 1.1 ? (g.gone / 1.1) ** 2 : null, mv = x !== null && !g.doors;
    sway(mv ? (g.cur ? -.5 : .4) * (1 - Math.abs(x)) : 0, dt); if (g.cur && !g.doors && !g.braked) { g.braked = true; Cab.snd.brake(); } if (!g.cur) g.braked = false;
    Cab.platform(c, W0, H, { ...base, ...(g.cur || !g.was ? {} : g.was), x, lean: g.lean, home: R.color, name: nm(g.node), beckon: g.s.level === 1 && g.coach && right }); Cab.snd.speed(mv ? 800 : 0); return;
  }
  const rem = (g.T.t0 + g.T.off[g.k + 1] - clock) / g.rate, L = W0 + 460, acc = 1.05; let v, x, name = g.next, jit = g.jit;
  if (g.doors > 0) { v = 0; x = 0; name = g.name; jit = g.jit0; }
  else if (g.left < acc) { x = -((g.left / acc) ** 2) * L; v = 2 * g.left / acc / acc * L; name = g.name; jit = g.jit0; } else if (rem < acc) { x = ((Math.max(0, rem) / acc) ** 2) * L; v = 2 * rem / acc / acc * L; } else { x = null; v = 1700; }
  let pass = null; for (const k of g.skip) { const r = (k.t - clock) / g.rate; if (Math.abs(r) < .75) pass = { name: k.name, x: r * 1500 }; }
  const before = Math.floor(g.scroll / 1000); g.scroll += v * dt; if (Math.floor(g.scroll / 1000) !== before && v > 700 && !bus) Cab.snd.clack(); if (!g.braked && !g.doors && rem < acc) { g.braked = true; if (!bus) Cab.snd.brake(); }
  sway(g.doors > 0 ? 0 : g.left < acc ? -.55 : rem < acc ? .6 : 0, dt); const n = P.stops.length, a = Math.max(0, Math.min(n - 3, g.doors > 0 ? g.k - 1 : g.k)), strip = g.s.level < 3 ? P.stops.slice(a, a + 3).map((i, j) => ({ name: bare(nm(W.stops[i])), here: g.s.level === 1 && a + j === (g.doors > 0 ? g.k : g.k + 1) })) : null;
  Cab.car(c, W0, H, { ...base, zoom: wide() && CK < .62 ? .74 / CK : 1, lean: g.lean, oppo: g.doors > 0 ? -1 : (g.left - g.oppo) / .7, u: g.u, block: g.block, x: street && x === null ? 1e5 : x, v, scroll: g.scroll, pass, name, jit, strip, beckon: g.coach && g.hintLeg && (g.lost || stopNode(P, g.k).id === g.hintLeg.toNode) }); Cab.snd.speed(g.doors > 0 ? 0 : v);
}

// ---------- the end
const mood = () => { const l = secs(), t = g.s.due - g.s.start; return l < -1200 ? 3 : l < 0 ? 2 : l < t * .22 ? 1 : 0; };
function segs(list, end) { return list.map((l, i) => ({ ...l, d: Math.max(0, (list[i + 1]?.t ?? end) - l.t) })); }
function planSegs(r, t0) { const o = []; let t = t0; for (const l of r.legs) { if (l.T) { if (l.dep - t > 20) o.push({ wait: 1, t }); o.push({ T: l.T, from: l.from, to: l.to, t: l.dep }); t = l.arr; } else { o.push({ walk: 1, t }); t += l.walk; } } return segs(o, r.arr); }
function finish(gone) {
  const s = g.s, p = P0(), took = clock - g.t0, m = gone ? 3 : mood(), best = g.best, bt = best.arr - g.t0, ontime = !gone && clock <= s.due;
  const fast = ontime && took <= bt * 1.15 + 60, cheap = ontime && g.spent <= 6, st = ontime | fast << 1 | cheap << 2, pay = gone || m === 3 ? 0 : ontime ? 15 + 5 * fast : 5;
  p.w = Math.round((p.w + pay) * 100) / 100; if (p.pass) p.pass--;
  $('ff').hidden = true; const mine = segs(g.log.map(l => ({ ...l })), clock), rows = []; g.mode = 'done'; eyes('down'); ontime ? Cab.snd.win() : m === 3 ? Cab.snd.gone() : Cab.snd.lose(); buzz(ontime ? [30, 60, 30, 60, 60] : 200); $('hud').hidden = true; $('toast').innerHTML = '';
  rows.push({ i: 'crown', t: bt, s: planSegs(best, g.t0) }); for (const [i, f] of [['train', r => !r.kind], ['bus', r => r.kind]]) { const r = W.plan({ pos: s.from }, g.t0, s.to, f); if (r && r.arr !== best.arr) rows.push({ i, t: r.arr - g.t0, s: planSegs(r, g.t0) }); }
  if (!gone) rows.push({ i: 'me', t: took, s: mine, now: 1 }); if (s.id !== 'x') { for (const r of (p.runs[s.id] || []).slice(0, 2)) rows.push({ i: 'me', t: r.t, s: [], old: 1 }); if (!gone) { (p.runs[s.id] ||= []).push({ t: took, st }); p.runs[s.id].sort((a, b) => b.st - a.st || a.t - b.t); p.runs[s.id].length = Math.min(5, p.runs[s.id].length); } } save();
  rows.sort((a, b) => a.t - b.t); const mx = Math.max(...rows.map(r => r.t));
  const u = l => l.T ? `<u style="flex:${l.d};background:${l.T.P.route.color};color:${inkOn(l.T.P.route.color)}">${l.d / mx > .07 ? esc(lab(l.T.P.route)) : ''}</u>` : `<u class="${l.wait ? 'w' : ''}" style="flex:${l.d}${l.car ? ';background:#16181a' : ''}">${l.d / mx > .09 && !l.wait ? I(l.car ? 'car' : 'walk') : ''}</u>`;
  const L = SCENARIOS[city].list, nx = L[(L.findIndex(x => x.id === s.id) + 1) % L.length];
  body.innerHTML = `<div class="res ${ontime ? 'won' : m === 3 ? 'gone' : 'sad'}"><span class="f">${FACE(s.face, ontime ? 0 : m, undefined, s.icon)}</span><div><div class="medals">${['clock', 'bolt', 'coin'].map((k, i) => `<span data-m="${st >> i & 1}" role="img" aria-label="${['On time', 'Fast', 'Cheap'][i]} ${st >> i & 1 ? 'earned' : 'missed'}">${I(k)}</span>`).join('')}</div><div class="sum"><span class="${ontime ? 'ok' : 'no'}">${I('clock')}${gone ? '' : ontime ? min(s.due - clock) + ' early' : min(clock - s.due) + ' late'}</span><span>${I('coin')}<span id="pay">+$0</span></span></div></div></div>
    ${rows.map((r, i) => `<button class="lb" data-l="${i}" aria-pressed="${!!r.now}">${I(r.i, r.old ? 'o' : '')}<span>${r.s.length ? `<span style="display:flex;gap:2px;width:${r.t / mx * 100}%">${r.s.map(u).join('')}</span>` : `<u style="width:${r.t / mx * 100}%;opacity:.45"></u>`}</span><em>${min(r.t)}</em></button>`).join('')}
    <div class="gos" style="margin-top:12px"><button class="sq" id="hm" aria-label="All trips">${I('home')}</button><button class="go" style="background:var(--card);color:var(--ink)" id="ag" aria-label="Try again">${I('again')}</button><button class="go" id="nx" aria-label="Next trip">${I('go')}</button></div>`;
  body.scrollTop = 0; $('hm').onclick = home; $('ag').onclick = () => begin(s); $('nx').onclick = () => s.own ? pick() : begin(s.id === 'x' ? surprise() : nx);
  party(ontime, pay, s);
  const show = i => { body.querySelectorAll('.lb').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); put('route', fc(rows[i].s.filter(l => l.T).map(l => ft('LineString', W.path(l.T.P, l.from, l.to ?? l.from), { c: l.T.P.route.color })).filter(f => f.geometry.coordinates.length > 1))); };
  put('foot', fc([])); body.querySelectorAll('.lb').forEach(b => b.onclick = () => show(+b.dataset.l)); show(rows.findIndex(r => r.now) >= 0 ? rows.findIndex(r => r.now) : 0); fit([s.from, s.to], 0);
}

function party(ontime, pay, s) { // medals land one by one, then the money counts up
  const me = g, ok = () => g === me; $('dest').innerHTML = `<div class="f">${FACE(s.face, ontime ? 0 : 2)}</div>`; if (ontime) setTimeout(() => ok() && burst(mid(body.querySelector('.res .f')), [s.icon, ...PAPER], 44, 1.25), 150);
  const M = [...body.querySelectorAll('.medals span[data-m="1"]')]; M.forEach((e, i) => setTimeout(() => { if (!ok()) return; e.classList.add('y'); Cab.snd.stamp(); buzz(25); burst(mid(e), ['#f5b301', '#ffe08a'], 9, .35); }, 650 + i * 330));
  const t0 = performance.now() + 700 + M.length * 330, tickUp = t => { if (!ok() || !$('pay')) return; const u = Math.max(0, Math.min(1, (t - t0) / 500)), v = Math.round(pay * u); if ($('pay').textContent !== '+$' + v) { $('pay').textContent = '+$' + v; Cab.snd.coin(v / 3); } if (u < 1) requestAnimationFrame(tickUp); }; requestAnimationFrame(tickUp);
}

// ---------- loop
function step(dt) {
  if (!g) { clock += dt * 30; if (clock > 23 * 3600) clock = 8 * 3600; return; }
  if (g.mode === 'done' || (g.mode === 'at' && !g.moved)) return;             // time starts with the first step
  if (g.mode === 'ride') {
    for (const p of g.block) { p.in = Math.min(1, p.in + dt * 2.5); if (p.go) p.out = Math.min(1, p.out + dt * 3.5); } g.block = g.block.filter(p => p.out < 1);
    if (g.mv !== null) { g.u += (g.mv ? 1 : -1) * dt / (GETUP[g.s.level] * (g.T.P.route.kind ? .75 : 1)); if (g.u >= 1 || g.u <= 0) { g.u = g.u >= 1 ? 1 : 0; g.mv = null; if (g.u && g.want && g.doors > 0) return out(); paintMove(); } }
  }
  if (g.doors > 0) { // doors open: the clock holds, but not for long
    const o = g.doors; g.doors -= dt; if (o / g.dw >= .42 && g.doors / g.dw < .42) Cab.snd.close(); if (g.doors > 0) return; g.doors = 0; Cab.snd.shut(); if (g.want === true) { g.want = false; Cab.snd.thud(); shake(); bub('bang', 1); }
    if (g.mode === 'wait') { const R = g.cur.T.P.route; g.was = { bus: !!R.kind, color: R.color, label: lab(R), head: g.cur.T.P.head.split(/ via /)[0].split(' / ').at(-1) }; g.line.shift(); g.cur = null; g.gone = 0; g.ap = 0; return; }
    if (g.k === g.T.P.stops.length - 1) return out(); leg(); paintMove(); return;
  }
  if (g.mode === 'wait') { // time flies until the next train pulls in
    g.gone += dt; const n = g.line[0]; if (!n) { g.mode = 'at'; eyes('down'); return paintAt(); } if (g.gone < .9) return;
    const gap = n.t - clock, r = Math.max(40, (n.t - g.w0) / 2.6); if (gap / r <= 1.3) { g.cur = n; g.ap += dt; if (gap > 0) clock = Math.min(n.t, clock + dt * Math.max(r, gap / Math.max(.05, 1.3 - g.ap))); if (g.ap >= 1.3) { clock = Math.max(clock, n.t); g.dw = g.doors = doorTime(n.T.P.route.kind); g.k = n.i; Cab.snd.chime(); } } else clock += dt * r; return;
  }
  const e = $('ring');
  if (g.mode === 'ride') { g.left += dt; const t1 = g.T.t0 + g.T.off[g.k + 1]; clock += dt * g.rate; if (clock >= t1) { clock = t1; g.k++; g.name = g.next; g.jit0 = g.jit; g.log.at(-1).to = g.k; g.dw = g.doors = doorTime(g.T.P.route.kind); Cab.snd.chime(); paintMove(); } return; }
  const r = g.mode === 'at' ? 2 : Math.max(60, (g.b - g.a) / 3.2); clock += dt * r; if (g.mode === 'walk') { g.foot += dt; if (g.foot > .24) { g.foot = 0; g.lr = !g.lr; Cab.snd.step(g.lr); } }
  if (g.mode === 'walk' || g.mode === 'car') { if (e) e.style.setProperty('--p', (clock - g.a) / (g.b - g.a) * 100); if (clock >= g.b) { clock = g.b; if (g.to) at(g.to, null); else return finish(); } }
  else if (g.mode === 'at' && clock - g.painted > 20) paintAt(true);
  if (clock > g.s.due + 2400) finish(true);
}
let hudAt = 0, fingerAt = 0, tickAt = 0;
function hud() {
  const s = g.s, l = secs(), m = mood(), e = $('hud'); e.className = 'm' + m;
  e.innerHTML = `<div class="f">${FACE(s.face, m)}</div><div class="t"><b>${l >= 0 ? Math.ceil(l / 60) : '-' + Math.ceil(-l / 60)}<small>min</small></b><span><i style="width:${Math.max(0, Math.min(100, l / (s.due - s.start) * 100))}%"></i></span></div><div class="w">${I(P0().pass ? 'card' : 'coin')}${usd(P0().w)}</div>`;
  const d = $('dest'); if (d.dataset.m !== String(m)) { d.dataset.m = m; d.innerHTML = `<div class="f">${FACE(s.face, m)}</div>${m ? `<em>${['', '?', '!', '...'][m]}</em>` : ''}`; }
}
function pin(w, h) { // the person waiting stays on screen: at their door, or at the edge pointing the way
  const e = $('dest'), a = map.project(g.s.to), bot = wide() ? h - 30 : h - $('sheet').offsetHeight - 40, x = Math.max(wide() ? 470 : 38, Math.min(w - 38, a.x)), y = Math.max(150, Math.min(bot, a.y)), edge = Math.abs(x - a.x) > 2 || Math.abs(y - a.y) > 2;
  e.hidden = up(); e.classList.toggle('edge', edge); e.style.transform = `translate(${x}px,${y}px)`;
}
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!W) return;
  for (let i = self.__x || (ff ? 3 : 1); i--;) step(dt); if (now - fingerAt > 120) { fingerAt = now; finger(); }
  if (g && !['at', 'done'].includes(g.mode) && secs() < 240 && secs() > -600 && now - tickAt > (secs() < 90 ? 330 : 660)) { tickAt = now; Cab.snd.tick(); } if (g && g.mode !== 'done' && now - hudAt > 200) { hudAt = now; hud(); }
  if (Math.abs(clock - activeAt) > 25) { activeAt = clock; active = []; for (const p of W.pats) if (!p.route.kind) for (const T of p.trips) if (T.t0 <= clock + 30 && T.t0 + T.off.at(-1) >= clock) active.push(T); }
  const w = fx.clientWidth, h = fx.clientHeight, z = map.getZoom(), b0 = map.getBearing(); cx.clearRect(0, 0, w, h); if (g) pin(w, h); if (up()) view(now, $('phone').clientWidth / CK, 874, dt * (ff ? 3 : 1)); else if (g === null || g.mode !== 'ride') Cab.snd.speed(0);
  const s = Math.max(.3, Math.min(1.5, (z - 10.4) / 3.3)), bb = map.getBounds();
  const veh = (T, big) => {
    const q = W.where(T, clock); if (!q || (!big && !bb.contains(q.pos))) return; const a = map.project(q.pos); if (!big && (a.x < -20 || a.x > w + 20 || a.y < -20 || a.y > h + 20)) return;
    const b = map.project([q.pos[0] + Math.sin(q.brg * Math.PI / 180) * 4e-4, q.pos[1] + Math.cos(q.brg * Math.PI / 180) * 3e-4]), m = big ? 2 : s, L = 15 * m, H = 8.5 * m;
    cx.save(); cx.translate(a.x, a.y); cx.rotate(Math.atan2(b.y - a.y, b.x - a.x)); cx.beginPath(); cx.roundRect(-L / 2, -H / 2, L, H, H * .4); cx.fillStyle = T.P.route.color; cx.strokeStyle = '#fff'; cx.lineWidth = 2 * m; cx.stroke(); cx.fill();
    if (m > .8) { cx.fillStyle = '#ffffffd0'; cx.fillRect(L * .2, -H * .28, L * .13, H * .56); } cx.restore();
  };
  for (const T of active) if (!g || g.T !== T || g.mode !== 'ride') veh(T);
  const p = g && g.mode !== 'done' && mypos();
  if (p) {
    const a = map.project(p), pulse = calm ? .5 : (now / 1600) % 1; cx.beginPath(); cx.arc(a.x, a.y, 14 + pulse * 24, 0, 7); cx.fillStyle = `rgba(10,108,255,${.3 * (1 - pulse)})`; cx.fill();
    if (g.mode === 'ride') veh(g.T, true); else { cx.beginPath(); cx.arc(a.x, a.y, 10, 0, 7); cx.fillStyle = g.mode === 'car' ? '#16181a' : '#0a6cff'; cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.shadowColor = '#0006'; cx.shadowBlur = 6; cx.stroke(); cx.shadowBlur = 0; cx.fill(); }
    if (follow && ['ride', 'walk', 'car'].includes(g.mode) && !map.isEasing()) { const c = map.getCenter(), v = Math.min(1, dt * 5); map.jumpTo({ center: [c.lng + (p[0] - c.lng) * v, c.lat + (p[1] - c.lat) * v], padding: pad() }); }
  }
  if (!g && !picking && !calm && !map.isMoving()) map.jumpTo({ bearing: b0 + dt * 1.2 });
}
function paintCtl() { $('mute').innerHTML = ICON[Cab.snd.on ? 'sound' : 'mute']; $('mute').setAttribute('aria-pressed', !Cab.snd.on); $('exit').innerHTML = ICON.x; }
$('mute').onclick = () => { Cab.snd.on = !Cab.snd.on; paintCtl(); };
$('move').onclick = () => { Cab.snd.start(); g.u ? sit() : stand(); }; $('grip').onclick = () => press(true); cab.onclick = () => press(false); addEventListener('pointerdown', () => Cab.snd.start(), { passive: true });
$('exit').onclick = () => { Cab.snd.pop(); home(); };
for (const [n, v] of [['pointerdown', 1], ['pointerup', 0], ['pointercancel', 0], ['pointerleave', 0], ['lostpointercapture', 0]]) $('ff').addEventListener(n, () => fast(!!v)); addEventListener('blur', () => fast(false)); addEventListener('contextmenu', e => up() && e.preventDefault());
document.addEventListener('visibilitychange', () => Cab.snd.rest(document.hidden));
addEventListener('keydown', e => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (k === 'm') return $('mute').click(); if (k === 'Escape' && !$('exit').hidden) return $('exit').click(); if (!up()) return;
  const f = { ' ': () => press(false), Enter: () => press(false), ArrowUp: () => press(false), ArrowDown: () => press(true), ArrowRight: () => g.mode === 'ride' && g.u < 1 && stand(), ArrowLeft: () => g.mode === 'ride' && sit(), f: () => fast(true), Shift: () => fast(true) }[k]; if (f) { e.preventDefault(); f(); } });
addEventListener('keyup', e => (e.key === 'f' || e.key === 'Shift') && fast(false));
const fail = e => { console.error(e); body.innerHTML = '<h1>No signal</h1><button class="go" id="re" style="width:100%">Try again</button>'; $('re').onclick = () => load(city).catch(fail); };
$('ff').innerHTML = ICON.ff; $('finger').innerHTML = ICON.finger; paintCtl(); load(me.city in SCENARIOS ? me.city : 'nyc').catch(fail);
self.__g = () => ({ g, clock }); self.__set = t => clock = t; self.__node = i => (g.tapped = W.nodes[i], paintAt(true), g.tapped);
}
