// /me's years, and the run beside them: Polydiff turning six random points into a hexagon, all of its steps so far laid
// over each other like cloth. How far it has got is how far down the years the page is: noise at the first, the finished
// hexagon at the last. The noise drifts, the pointer pulls on it, and each new start is a whole new run of the model.
// Without a script or with reduced motion it is the still drawing in the page, which is also where this starts from.
import { STEPS, gausses, model, walk, between, colours, player, whenNear } from './field/polydiff.js';
import { linePen } from './field/lines.js';

const root = document.querySelector('[data-silk]'), still = root.querySelector('svg'), field = root.querySelector('.run__field'), button = root.querySelector('button');
const years = [...document.querySelectorAll('.years__one')];
const UNIT = 105, WIDTH = 450, LEFT = 225, TOP = 195;   // the still drawing's: its viewBox, and one unit of the model in it
const REACH = 1.5, EVERY = matchMedia('(pointer: coarse)').matches ? 100 : 45;   // the pull's reach, in units; ms between runs, which a phone needs fewer of

// What is drawn: 51 states of 12 numbers, each on its way to the newest run's.
const shown = Float32Array.from([...still.querySelectorAll('polygon')].flatMap((p) => p.getAttribute('points').split(/[ ,]/).map((v, i) => (i % 2 ? -v : +v) / UNIT)));
let target = shown.slice();
const at = walk(shown.slice(0, 12)), noise = gausses(STEPS * 12), one = new Float32Array(12);
let canvas, pen, scale = 1, dpr = 1, ink = {}, clock = 0, since = 0, waiting = false, due = 0, got = -1;
let lines = 5, pace = 16;   // lines drawn per step, fewer where they cannot be drawn in time; the usual ms between frames
const pull = { x: 0, y: 0, on: 0, want: 0 };

// Where the middle of each year is on the page, measured when the page changes shape and not at each scroll.
let mids = [], eyeline = 0;
function measure() {
  eyeline = steadyHeight() * (matchMedia('(max-width: 760px)').matches ? 0.72 : 0.5);
  mids = years.map((y) => { const r = y.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
}
/** Which year is at the middle of the window, and how far down them that is: 0 at the first, 1 at the last. */
function reading() {
  const eye = eyeline + scrollY, i = mids.filter((m) => m <= eye).length - 1;
  return i < 0 ? 0 : i >= mids.length - 1 ? mids.length - 1 : i + (eye - mids[i]) / (mids[i + 1] - mids[i]);
}
let now = -1;
function mark() {
  const next = Math.round(reading());
  if (next !== now) { years[now]?.classList.remove('is-now'); years[now = next].classList.add('is-now'); }
}
const goal = () => 0.07 + 0.93 * Math.min(1, reading() / (years.length - 1) * 1.02);

function start() {
  const z = at(clock * 0.23);
  for (let i = 0; i < 12 && pull.on > 0.01; i += 2) {
    const dx = pull.x - z[i], dy = pull.y - z[i + 1], w = pull.on * 0.9 * Math.exp(-(dx * dx + dy * dy) / (2 * REACH * REACH));
    z[i] += dx * w; z[i + 1] += dy * w;
  }
  return z;
}
function size() {
  const box = canvas.getBoundingClientRect(), art = still.getBoundingClientRect();
  dpr = Math.min(devicePixelRatio || 1, lines < 5 ? 1.5 : 2);
  pen.size(box.width, box.height, dpr);
  scale = art.width / WIDTH * UNIT;
  size.x = art.left - box.left + LEFT * art.width / WIDTH; size.y = art.top - box.top + TOP * art.width / WIDTH;
  draw();
}
function line(u, colour, alpha, width) {
  between(shown, u, one);
  pen.outline(one, size.x, size.y, scale, colour, alpha, width);
}
function draw() {
  const end = got * STEPS;
  for (let n = 0; n <= end * lines; n++) line(n / lines, 0, (0.1 + 0.22 * n / (STEPS * lines) + 0.25 * (1 - got) ** 2) * (lines < 5 ? 1.6 : 1), 0.7);
  for (let k = 9; k > 0; k--) if (end - k * 0.4 > 0) line(end - k * 0.4, 1, 0.4 * (1 - k / 10) ** 2 * Math.min(1, (1 - got) * 8), 1.4);
  line(end, 1, 1, 2.4);
  pen.show(ink);
}
function tick(dt, ms) {
  clock += dt; since += ms; due -= dt; pace += (Math.min(100, ms) - pace) * 0.04;
  if (pace > 30 && lines === 5) { lines = 2; size(); }
  got += (goal() - got) * (1 - Math.exp(-dt * 6));
  pull.on += (pull.want - pull.on) * (1 - Math.exp(-dt * 5));
  if (!waiting && since > EVERY) { waiting = true; since = 0; run(start(), noise).then((path) => { waiting = false; target = path; }); }
  for (let s = 0; s <= STEPS; s++) {   // a pull goes through the drawing as a wave: the later the step, the later it moves
    const k = 1 - Math.exp(-dt * (11 - 7.5 * s / STEPS));
    for (let i = s * 12; i < s * 12 + 12; i++) shown[i] += (target[i] - shown[i]) * k;
  }
  if (due < 0) { due = 0.25; ink = colours(root); }
  draw();
}

root.closest('.years').classList.add('is-read');
const again = () => { measure(); mark(); };
new ResizeObserver(again).observe(document.body); addEventListener('resize', again);   // the first call comes by itself
addEventListener('scroll', mark, { passive: true });
let run;
whenNear(field, () => model(root.dataset).then(async (ready) => {
  run = ready; got = goal();
  canvas = document.createElement('canvas'); pen = await linePen(canvas, () => { canvas.remove(); root.classList.remove('is-live'); });
  if (!pen) return;   // the still drawing stays
  field.append(canvas); ink = colours(root);
  new ResizeObserver(size).observe(field);
  player(root, field, button, tick);
}, () => {}));

const point = (e) => { const r = still.getBoundingClientRect(), k = r.width / WIDTH; pull.x = ((e.clientX - r.left) / k - LEFT) / UNIT; pull.y = -((e.clientY - r.top) / k - TOP) / UNIT; pull.want = 1; };
field.addEventListener('pointerdown', point); field.addEventListener('pointermove', point);
for (const end of ['pointerleave', 'pointercancel']) field.addEventListener(end, () => { pull.want = 0; });
field.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pull.want = 0; });
