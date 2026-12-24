// The summer at Chatham (templates/works/chatham.html): the thoughts crossing the sky, and the curve.
// Only transforms and opacity move, nothing follows the scroll, and it all stops when out of sight.

// ---- thoughts ---------------------------------------------------------------------------------
const sky = document.getElementById('sky'), hold = document.getElementById('sky-hold');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const thoughts = [...document.querySelectorAll('.thought')];
let next = 0, timer = 0, seen = false, all = false;
const out = new Map();   // thought -> { flight, box }

/** The window's width without its scrollbar, which 100vw counts. */
const gutter = () => sky.style.setProperty('--gutter', `${innerWidth - document.documentElement.clientWidth}px`);

/** A free place for a w x h thought: of many tries, the one farthest from those already out. */
function place(w, h) {
  const W = sky.clientWidth, H = sky.clientHeight, m = Math.min(40, W * 0.05), low = H * 0.58;   // above the pale of the sky
  let best = null, room = -Infinity;
  for (let i = 0; i < 60; i++) {
    const x = m + Math.random() * Math.max(0, W - w - 2 * m), y = 36 + Math.random() * Math.max(0, low - h - 36);
    let gap = 1e4;
    for (const { box: b } of out.values()) gap = Math.min(gap, Math.max(b.x - (x + w), x - (b.x + b.w), b.y - (y + h), y - (b.y + b.h)));
    if (gap > room) { room = gap; best = { x, y, w, h }; }
  }
  return room > 34 ? best : null;   // no room: it waits for one to leave
}
function send() {
  timer = 0;
  if (!running()) return;
  const el = thoughts[next % thoughts.length], most = sky.clientWidth < 760 ? 2 : 4;
  if (out.size < most && !out.has(el)) {
    const box = place(el.offsetWidth, el.offsetHeight);
    if (box) { next++; cross(el, box); }
  }
  timer = setTimeout(send, out.size < 2 ? 900 : 2300);
}
/** One thought comes up out of the distance, drifts by while it can be read, and passes the viewer. */
function cross(el, box) {
  const words = el.textContent.trim().split(/\s+/).length, stay = 5200 + words * 260 + (el.querySelector('img') ? 2500 : 0);
  const a = Math.random() * 2 * Math.PI, dx = Math.cos(a) * 26, dy = Math.sin(a) * 14, tilt = (Math.random() - 0.5) * 5;
  const at = (k, s, r) => `translate3d(${box.x + dx * k}px, ${box.y + dy * k}px, 0) scale(${s}) rotate(${r}deg)`;
  const flight = el.animate([
    { transform: at(-1.6, 0.72, tilt), opacity: 0, easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)' },
    { transform: at(-0.5, 0.98, tilt * 0.35), opacity: 1, offset: 0.2, easing: 'linear' },
    { transform: at(0.5, 1.03, -tilt * 0.35), opacity: 1, offset: 0.82, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
    { transform: at(1.8, 1.28, -tilt), opacity: 0 },
  ], { duration: stay });
  el.classList.add('is-out');
  out.set(el, { flight, box });
  flight.onfinish = () => land(el);
}
function land(el) { el.classList.remove('is-out'); out.delete(el); }
function clear() { for (const [el, { flight }] of [...out]) { land(el); flight.cancel(); } }
const running = () => seen && !all && !still.matches && !document.hidden;
function settle() {
  const live = !all && !still.matches;
  if (!live) clear();
  sky.classList.toggle('is-live', live);
  hold.hidden = still.matches; hold.textContent = all ? 'Let them drift' : 'Show all';
  for (const { flight } of out.values()) running() ? flight.play() : flight.pause();
  if (running() && !timer) send();
}
if (sky && Element.prototype.animate) {
  gutter(); settle();
  let wide = sky.clientWidth;
  addEventListener('resize', () => { gutter(); if (sky.clientWidth !== wide) { wide = sky.clientWidth; clear(); } });   // a phone's bars coming and going change only the height
  // A thought under the pointer waits to be read.
  for (const el of thoughts) {
    el.addEventListener('pointerenter', () => out.get(el)?.flight.pause());
    el.addEventListener('pointerleave', () => { if (running()) out.get(el)?.flight.play(); });
  }
  hold.addEventListener('click', () => { all = !all; settle(); });
  still.addEventListener('change', settle);
  document.addEventListener('visibilitychange', settle);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; settle(); }).observe(sky);
}

// ---- the curve ----------------------------------------------------------------------------------
const NS = 'http://www.w3.org/2000/svg', svg = document.querySelector('#curves svg');
const TERMS = ['1Y', '2Y', '5Y', '10Y', '30Y'], WAS = [4.3, 3.7, 3.5, 3.9, 4.4], LOW = 2.5, HIGH = 5.5;
const X = (i) => 70 + i * 128, Y = (v) => 310 - ((v - LOW) / (HIGH - LOW)) * 280;
const make = (tag, attrs, parent = svg) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.append(el); return el; };
/** Through every point, no overshoot between them (monotone cubic). */
function path(v, back = false) {
  const n = v.length, x = v.map((_, i) => X(i)), y = v.map(Y), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  const at = (i) => `${x[i]} ${y[i].toFixed(2)}`, arm = (i, s) => `${x[i] + (s * 128) / 3} ${(y[i] + (s * m[i] * 128) / 3).toFixed(2)}`;
  let p = (back ? 'L' : 'M') + at(back ? n - 1 : 0);
  if (back) for (let i = n - 1; i > 0; i--) p += `C${arm(i, -1)} ${arm(i - 1, 1)} ${at(i - 1)}`;
  else for (let i = 0; i < n - 1; i++) p += `C${arm(i, 1)} ${arm(i + 1, -1)} ${at(i + 1)}`;
  return p;
}
if (svg) {
  const now = [4.0, 3.8, 3.9, 4.35, 4.7];
  for (const v of [3, 4, 5]) { make('line', { class: 'grid', x1: 40, x2: 620, y1: Y(v), y2: Y(v) }); make('text', { x: 0, y: Y(v) + 4 }).textContent = `${v}%`; }
  TERMS.forEach((t, i) => { make('text', { x: X(i), y: 345, 'text-anchor': 'middle' }).textContent = t; });
  const between = make('path', { class: 'between' });
  make('path', { class: 'was', d: path(WAS) });
  const line = make('path', { class: 'now' });
  const knots = now.map((_, i) => {
    const g = make('g', { class: 'knot', tabindex: 0, role: 'slider', 'aria-label': `${TERMS[i]} rate`, 'aria-orientation': 'vertical', 'aria-valuemin': LOW, 'aria-valuemax': HIGH });
    make('circle', { class: 'hit', r: 26 }, g); make('circle', { class: 'dot', r: 6 }, g); make('text', { y: -18 }, g);
    const set = (v) => { now[i] = Math.min(HIGH, Math.max(LOW, v)); draw(); };
    const drag = (e) => { const r = svg.getBoundingClientRect(); set(LOW + ((310 - ((e.clientY - r.top) / r.height) * 360) / 280) * (HIGH - LOW)); };
    g.addEventListener('pointerdown', (e) => { g.setPointerCapture(e.pointerId); g.classList.add('is-held'); drag(e); });
    g.addEventListener('pointermove', (e) => { if (g.classList.contains('is-held')) drag(e); });
    for (const end of ['pointerup', 'pointercancel']) g.addEventListener(end, () => g.classList.remove('is-held'));
    g.addEventListener('keydown', (e) => {
      const by = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
      if (by) { e.preventDefault(); set(now[i] + by); }
    });
    return g;
  });
  function draw() {
    line.setAttribute('d', path(now)); between.setAttribute('d', `${path(now)}${path(WAS, true)}Z`);
    knots.forEach((g, i) => {
      g.setAttribute('transform', `translate(${X(i)} ${Y(now[i])})`);
      g.setAttribute('aria-valuenow', now[i].toFixed(2)); g.setAttribute('aria-valuetext', `${now[i].toFixed(2)} percent`);
      g.lastChild.textContent = `${now[i].toFixed(2)}%`;
    });
  }
  draw();
}
