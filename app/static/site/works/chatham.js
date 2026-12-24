// The summer at Chatham (templates/works/chatham.html): the walk down the hall, and the curve.
// Every work hangs square to the visitor, some to the left of the way and some to the right. The visitor glides
// from one to the next, almost stops, and goes on: the work slides past the shoulder as the next comes up out of
// the mist. Only transforms and opacity change, nothing follows the scroll, and out of sight it all stops.

const root = document.getElementById('summer'), hall = document.getElementById('hall'), walk = document.getElementById('hall-walk');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const works = [...document.querySelectorAll('.work')].map((el, i) => {
  const img = el.querySelector('img'), words = (el.textContent.trim().match(/\S+/g) ?? []).length;
  // Where it hangs off the way (shares of the hall's width and height), and how long one stands before it.
  return { el, img, x: (i % 2 ? 1 : -1) * (0.5 + 0.14 * ((i * 7) % 3)), y: img ? 0 : 0.09 * ((i % 3) - 1), stay: (img ? 2 : 1) + words * 0.17, turn: (i % 2 ? -1 : 1) * 9 };
});
const n = works.length, APART = 1500, GO = 1.9, AHEAD = 3, CREEP = 0.045;   // units between works; s from one to the next; how many are seen beyond it
let at = 0, t = 0, dir = 1, crept = 0, halted = false, seen = false, raf = 0, last = 0, W = 0, H = 0;
const look = { x: 0, y: 0, tx: 0, ty: 0 };   // the pointer moves the visitor's head a little

const ease = (u) => u * u * u * (10 + u * (6 * u - 15)), clamp = (v) => Math.min(1, Math.max(0, v));
const mod = (i) => ((i % n) + n) % n;
function measure() {
  const wide = innerWidth > 760, head = root.querySelector('.head').getBoundingClientRect();
  hall.style.setProperty('--hall-w', `${document.documentElement.clientWidth}px`);
  W = hall.clientWidth; H = hall.clientHeight;
  const box = hall.getBoundingClientRect(), low = Math.min(H, Math.max(560, innerHeight - box.top - scrollY));   // what the first screen shows of it
  const top = wide ? 84 : head.bottom - box.top + 28, room = (low - top - (wide ? 70 : 64)) / 1.06, eye = top + (low - top - (wide ? 70 : 64)) / 2;
  hall.style.setProperty('--clear', wide ? '0px' : `${top - 24}px`);
  hall.style.setProperty('--eye-x', wide ? '67%' : '50%'); hall.style.setProperty('--eye-y', `${eye}px`);
  for (const w of works) {
    let width = wide ? Math.min(W * 0.4, 560) : W * 0.82;
    if (w.img) {
      const ratio = w.img.getAttribute('width') / w.img.getAttribute('height'), high = room - (!wide && w.el.classList.contains('work--both') ? 150 : 0);
      width = Math.min(wide ? W * 0.5 : W * 0.86, high * ratio);
      w.lift = !wide && w.el.classList.contains('work--both') ? 70 : 0;
      w.el.style.setProperty('--floor', `${room / 2 + 60 + width / ratio / 2}px`);
    }
    w.el.style.setProperty('--w', `${width}px`);
  }
}
/** Works are met in order; `pos` is how far along, in works. It creeps while one stands and then glides on. */
function draw() {
  const { stay } = works[mod(at)], pos = at + crept + (dir - crept) * ease(clamp((t - stay) / GO));
  const here = Math.floor(pos), k = pos - here, a = works[mod(here)], b = works[mod(here + 1)], m = ease(k), hush = innerWidth > 760 ? 0.8 : 1, plain = 1 - (a.img ? 0 : hush * (1 - m)) - (b.img ? 0 : hush * m);   // behind bare words the rest is fainter
  const eyeX = a.x + (b.x - a.x) * m, eyeY = a.y + (b.y - a.y) * m;
  for (const w of works) w.on = false;
  for (let i = here + AHEAD; i >= here; i--) {
    const w = works[mod(i)], far = i - pos, z = -far * APART;       // 0: before you; above 0: passing
    const shown = far >= 0 ? clamp((AHEAD - far) / 1.4) ** 1.6 * (far > 0.12 ? Math.max(0.24 * plain, clamp(1.2 - far)) : 1) : clamp(1 - (z / 380) ** 1.5);
    if (shown <= 0.004) continue;
    w.on = true;
    if (w.img && w.img.loading === 'lazy') w.img.loading = 'eager';
    const x = (w.x - eyeX) * W * 0.62 - look.x * (1 + far) * 16, y = (w.y - eyeY) * H - look.y * (1 + far) * 9 - (w.lift ?? 0);
    w.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) translate(-50%, -50%) rotateY(${(w.turn * clamp(Math.abs(far))).toFixed(3)}deg)`;
    w.el.style.opacity = shown.toFixed(3); w.el.style.zIndex = 100 - i + here;
    const near = far > -0.12 && far < 0.03;   // standing: drawn afresh at its own size, so its words are sharp
    if (near !== w.near) { w.el.style.willChange = near ? 'auto' : ''; w.near = near; }
  }
  for (const w of works) if (w.on !== w.was) { w.el.style.visibility = w.on ? 'visible' : ''; w.was = w.on; }
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0), w = works[mod(at)]; last = now;
  if (!halted || t > w.stay) t += dt;          // stopped: it finishes the way it is on, and stands
  if (t <= w.stay) crept = CREEP * (t / w.stay);
  if (t >= w.stay + GO) { at += dir; t = 0; dir = 1; crept = 0; }
  look.x += (look.tx - look.x) * (1 - Math.exp(-dt * 3)); look.y += (look.ty - look.y) * (1 - Math.exp(-dt * 3));
  draw();
}
function settle() {
  const live = !still.matches, run = live && seen && !document.hidden;
  if (live !== root.classList.contains('is-live')) {
    root.classList.toggle('is-live', live); walk.hidden = !live;
    if (live) { measure(); draw(); } else for (const w of works) { w.el.removeAttribute('style'); w.was = w.near = undefined; }
  }
  if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); } else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
}
/** One work on, or back. */
function step(way) {
  const { stay } = works[mod(at)];
  if (t > stay) return;                         // already on the way
  dir = way; t = stay + 0.001;
}
if (root) {
  settle();
  walk.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.step) step(+b.dataset.step); else { halted = !halted; b.textContent = halted ? 'Walk' : 'Stop'; }
  });
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { look.tx = (e.clientX / innerWidth) * 2 - 1; look.ty = (e.clientY / innerHeight) * 2 - 1; } });
  let width = innerWidth;
  addEventListener('resize', () => { if (!root.classList.contains('is-live') || (innerWidth === width && width <= 760)) return; width = innerWidth; measure(); draw(); });
  still.addEventListener('change', settle);
  document.addEventListener('visibilitychange', settle);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; settle(); }).observe(root);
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
