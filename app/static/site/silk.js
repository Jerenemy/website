// /me's overlaid run, live: Polydiff turning six random points into a hexagon, all 50 steps drawn at once, with the
// jitter the sampler adds at each step smoothed out along the run, so that its lines fan out like cloth. The starting noise drifts slowly and the pointer pulls on it; each new start is a whole new run of the model, in
// a worker (research/denoiser.js), and the drawing follows it, the noise first and the hexagon last. Without a script or
// with reduced motion it is the still drawing in the page, which is also where this one starts from.
const root = document.querySelector('[data-silk]'), still = root.querySelector('svg'), field = root.querySelector('.run__field'), button = root.querySelector('button');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const UNIT = 105, WIDTH = 450, LEFT = 225, TOP = 195;   // the still drawing's: its viewBox, and one unit of the model in it
const STEPS = 50, REACH = 1.5, EVERY = 45;   // the pull's reach, in units; ms between runs
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const gausses = (n) => Float32Array.from({ length: n }, gauss);

// What is drawn: 51 states of 12 numbers, each on its way to the newest run's.
const shown = Float32Array.from([...still.querySelectorAll('polygon')].flatMap((p) => p.getAttribute('points').split(/[ ,]/).map((v, i) => (i % 2 ? -v : +v) / UNIT)));
const target = shown.slice(), first = shown.slice(0, 12), waves = [gausses(12), gausses(12), gausses(12)], noise = gausses(STEPS * 12);
let worker, canvas, pen, scale = 1, dpr = 1, ink, accent;
let lines = 5, pace = 16;   // lines drawn per step, fewer where they cannot be drawn in time; the usual ms between frames
let frame = 0, last = 0, clock = 0, asked = 0, waiting = false, seen = false, visible = false, paused = false, shownTo = 1;
const pull = { x: 0, y: 0, on: 0, want: 0 };

/** The noise at a moment of the walk: always as random as a fresh draw, and never a jump. It leaves from the still drawing's. */
function start() {
  const a = clock * 0.23, b = clock * 0.37, z = new Float32Array(12);
  for (let i = 0; i < 12; i++) {
    const v = (first[i] * Math.cos(a) + waves[0][i] * Math.sin(a)) * Math.cos(b * 0.6) + (waves[1][i] * Math.cos(a) + waves[2][i] * Math.sin(b)) * Math.sin(b * 0.6);
    z[i] = 2.3 * Math.tanh(v / 2.3);
  }
  for (let i = 0; i < 12 && pull.on > 0.01; i += 2) {
    const dx = pull.x - z[i], dy = pull.y - z[i + 1], w = pull.on * 0.9 * Math.exp(-(dx * dx + dy * dy) / (2 * REACH * REACH));
    z[i] += dx * w; z[i + 1] += dy * w;
  }
  return z;
}
// Each step's average with its neighbours: a bell 3 steps wide, narrowing to nothing at the noise and at the hexagon.
const bells = Array.from({ length: STEPS + 1 }, (_, s) => {
  const wide = Math.min(3, s / 2, (STEPS - s) / 2), bell = [];
  for (let q = Math.max(0, s - 8); q <= Math.min(STEPS, s + 8); q++) if (q === s || wide) bell.push([q, q === s ? 1 : Math.exp(-((q - s) ** 2) / (2 * wide * wide))]);
  const sum = bell.reduce((t, [, w]) => t + w, 0);
  return bell.map(([q, w]) => [q * 12, w / sum]);
});
function smooth(path) {
  bells.forEach((bell, s) => { for (let i = 0; i < 12; i++) { let v = 0; for (const [q, w] of bell) v += path[q + i] * w; target[s * 12 + i] = v; } });
}
function size() {
  const box = canvas.getBoundingClientRect(), art = field.getBoundingClientRect();
  dpr = Math.min(devicePixelRatio || 1, lines < 5 ? 1.5 : 2);
  canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
  scale = art.width / WIDTH * UNIT;
  size.x = art.left - box.left + LEFT * art.width / WIDTH; size.y = art.top - box.top + TOP * art.width / WIDTH;
  draw();
}
function colours() { const css = getComputedStyle(root); ink = css.getPropertyValue('--ink').trim(); accent = css.getPropertyValue('--accent').trim(); }

const at = new Float32Array(12);
/** The shape u steps along, on a smooth curve through the steps on either side. */
function between(u) {
  const s = Math.min(STEPS - 1, Math.floor(u)), t = u - s, row = (n) => Math.max(0, Math.min(STEPS, n)) * 12, p = row(s - 1), q = row(s), r = row(s + 1), w = row(s + 2);
  for (let i = 0; i < 12; i++) {
    const a = shown[p + i], b = shown[q + i], c = shown[r + i], d = shown[w + i];
    at[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  }
}
function line(u, colour, alpha, width) {
  between(u);
  pen.globalAlpha = alpha; pen.strokeStyle = colour; pen.lineWidth = width; pen.beginPath();
  for (let i = 0; i < 12; i += 2) pen.lineTo(size.x + at[i] * scale, size.y - at[i + 1] * scale);
  pen.closePath(); pen.stroke();
}
function draw() {
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.lineJoin = 'round';
  const end = shownTo * STEPS;
  for (let n = 0; n <= end * lines; n++) line(n / lines, ink, (0.1 + 0.22 * n / (STEPS * lines)) * (lines < 5 ? 1.6 : 1), 0.7);
  // One step at a time, in the accent, from the noise to the hexagon: the run itself, passing through the drawing.
  const run = shownTo < 1 ? shownTo : (clock % 7) / 3.2;
  if (run < 1) for (let k = 0; k < 10; k++) { const u = run * STEPS - k * 0.45; if (u > 0) line(u, accent, 0.9 * (1 - k / 10) ** 2 * Math.min(1, (1 - run) * 6), 1.6); }
  if (shownTo === 1) line(STEPS, accent, 1, 2.4);
}
function tick(now) {
  frame = requestAnimationFrame(tick);
  pace += (Math.min(100, now - last) - pace) * 0.04;
  if (pace > 30 && lines === 5) { lines = 2; size(); }
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
  if (shownTo < 1) shownTo = Math.min(1, shownTo + dt / 1.9);
  pull.on += (pull.want - pull.on) * (1 - Math.exp(-dt * 5));
  if (!waiting && now - asked > EVERY) { waiting = true; asked = now; worker.postMessage({ start: start(), noise }); }
  for (let s = 0; s <= STEPS; s++) {   // a pull goes through the drawing as a wave: the later the step, the later it moves
    const k = 1 - Math.exp(-dt * (11 - 7.5 * s / STEPS));
    for (let i = s * 12; i < s * 12 + 12; i++) shown[i] += (target[i] - shown[i]) * k;
  }
  if ((clock * 4 | 0) !== ((clock - dt) * 4 | 0)) colours();   // the theme can change under it
  draw();
}
function play() {
  const go = worker && canvas && visible && !paused && !calm.matches;
  if (go && !frame) { last = performance.now(); colours(); frame = requestAnimationFrame(tick); }
  if (!go && frame) { cancelAnimationFrame(frame); frame = 0; }
  root.classList.toggle('is-live', !!canvas && !calm.matches);
  button.hidden = !canvas || calm.matches;
}

function open() {
  const w = new Worker(new URL(root.dataset.modelCode, location.href), { type: 'module' });
  w.onerror = () => { w.terminate(); };   // a browser without module workers keeps the still drawing
  w.onmessage = ({ data }) => {
    waiting = false;
    if (data.path) smooth(data.path);
    if (canvas) return;
    worker = w; canvas = field.appendChild(document.createElement('canvas')); pen = canvas.getContext('2d');
    if (!seen) shownTo = 0;   // not looked at yet: it draws itself in when it is
    colours(); new ResizeObserver(size).observe(field); play();
  };
  w.postMessage({ weights: new URL(root.dataset.weights, location.href).href });
}
const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm.matches) { near.disconnect(); open(); } }, { rootMargin: '800px' });
near.observe(field);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; seen ||= visible; play(); }, { threshold: 0.15 }).observe(field);
calm.addEventListener('change', () => { if (!canvas && !calm.matches) { near.disconnect(); near.observe(field); } play(); });
button.addEventListener('click', () => { paused = !paused; button.firstElementChild.textContent = paused ? 'Play' : 'Pause'; play(); });

const point = (e) => { const r = field.getBoundingClientRect(), k = r.width / WIDTH; pull.x = ((e.clientX - r.left) / k - LEFT) / UNIT; pull.y = -((e.clientY - r.top) / k - TOP) / UNIT; pull.want = 1; };
field.addEventListener('pointerdown', point); field.addEventListener('pointermove', point);
for (const end of ['pointerleave', 'pointercancel']) field.addEventListener(end, () => { pull.want = 0; });
field.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pull.want = 0; });
