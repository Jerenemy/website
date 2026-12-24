// Polydiff, running here: the denoiser trained in github.com/Jerenemy/polydiff (run_0024, a small MLP that
// predicts the clean shape, 50 steps), its weights rounded to 8 bits in polydiff.bin. Six points of noise go
// in; `run` is the repository's own reverse diffusion (polydiff/models/diffusion.py, p_sample), with the
// noise added at each step held still, so that moving a corner changes only what that corner changes.
const STEPS = 50, HALF = 32, WIDTHS = [[64, 64], [256, 76], [256, 256], [256, 256], [12, 256]];   // each layer: outputs, inputs
const SIZE = 100, UNIT = 42;   // the drawing's half width, and how much of it one unit of the model takes
const NS = 'http://www.w3.org/2000/svg';

function network(buffer) {
  let at = 0;
  const layers = WIDTHS.map(([out, inn]) => {
    const scale = new Float32Array(buffer, at, out); at += out * 4;
    const q = new Int8Array(buffer, at, out * inn); at += out * inn; at += -at & 3;
    const bias = new Float32Array(buffer, at, out); at += out * 4;
    const w = new Float32Array(out * inn);
    for (let i = 0; i < w.length; i++) w[i] = q[i] * scale[(i / inn) | 0];
    return { out, inn, w, bias };
  });
  const apply = ({ out, inn, w, bias }, x, last) => {
    const y = new Float32Array(out);
    for (let i = 0, k = 0; i < out; i++) { let s = bias[i]; for (let j = 0; j < inn; j++) s += w[k++] * x[j]; y[i] = last ? s : s / (1 + Math.exp(-s)); }
    return y;
  };
  const times = Array.from({ length: STEPS }, (_, t) => {   // the step's embedding never changes: worked out once
    const e = new Float32Array(2 * HALF);
    for (let i = 0; i < HALF; i++) { const a = t * Math.exp(-Math.log(10000) * i / (HALF - 1)); e[i] = Math.sin(a); e[i + HALF] = Math.cos(a); }
    return apply(layers[0], e);
  });
  return (x, t) => {
    let h = new Float32Array(76); h.set(x); h.set(times[t], 12);
    for (let i = 1; i < 4; i++) h = apply(layers[i], h);
    return apply(layers[4], h, true);
  };
}

const schedule = []; {
  let kept = 1;
  for (let t = 0; t < STEPS; t++) {
    const b = 1e-4 + (2e-2 - 1e-4) * t / (STEPS - 1), before = kept; kept *= 1 - b;
    schedule.push([b * Math.sqrt(before) / (1 - kept), Math.sqrt(1 - b) * (1 - before) / (1 - kept), Math.sqrt(b * (1 - before) / (1 - kept))]);
  }
}
/** Every state from the noise (0) to the finished shape (50). */
export function run(net, start, noise) {
  const path = [Float32Array.from(start)];
  for (let t = STEPS - 1; t >= 0; t--) {
    const x = path.at(-1), clean = net(x, t), [a, b, c] = schedule[t];
    path.push(x.map((v, i) => a * clean[i] + b * v + c * noise[t * 12 + i]));
  }
  return path;
}
export { network };

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const calm = matchMedia('(prefers-reduced-motion: reduce)');

async function start(root) {
  const response = await fetch(root.dataset.model);
  if (!response.ok) return;
  const net = network(await response.arrayBuffer());
  const live = root.querySelector('.tile__live'), svg = live.querySelector('svg'), range = live.querySelector('input'), again = live.querySelector('[data-again]'), said = live.querySelector('output');
  const [tile, thread] = ['polygon', 'polygon'].map((name) => svg.appendChild(document.createElementNS(NS, name)));
  tile.setAttribute('class', 'clay'); thread.setAttribute('class', 'thread');
  let from, noise, path, playing = 0, busy = 0;

  const knobs = Array.from({ length: 6 }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'knob'; b.setAttribute('aria-label', `Starting point ${i + 1}. Arrow keys move it.`);
    let held = null;
    b.addEventListener('pointerdown', (e) => { stop(); held = [e.clientX, e.clientY, from[i * 2], from[i * 2 + 1]]; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', (e) => { if (held) { const k = 2 * SIZE / UNIT / svg.clientWidth; move(i, held[2] + (e.clientX - held[0]) * k, held[3] - (e.clientY - held[1]) * k); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => b.addEventListener(n, () => { held = null; }));
    b.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); stop(); move(i, from[i * 2] + d[0] * 0.12, from[i * 2 + 1] + d[1] * 0.12); } });
    svg.parentElement.append(b);
    return b;
  });

  const points = (x) => Array.from({ length: 6 }, (_, i) => `${(x[i * 2] * UNIT).toFixed(2)},${(-x[i * 2 + 1] * UNIT).toFixed(2)}`).join(' ');
  function draw() {
    const step = +range.value;
    tile.setAttribute('points', points(path[step])); thread.setAttribute('points', points(from));
    said.textContent = step === 0 ? 'Noise' : step === STEPS ? 'Finished' : `Step ${step} of ${STEPS}`;
    range.setAttribute('aria-valuetext', said.textContent);
    knobs.forEach((b, i) => { b.style.left = `${50 + from[i * 2] * UNIT / SIZE * 50}%`; b.style.top = `${50 - from[i * 2 + 1] * UNIT / SIZE * 50}%`; });
  }
  const later = () => { busy ||= requestAnimationFrame(() => { busy = 0; path = run(net, from, noise); draw(); }); };
  const edge = (SIZE - 6) / UNIT, inside = (v) => Math.max(-edge, Math.min(edge, v));
  function move(i, x, y) { from[i * 2] = inside(x); from[i * 2 + 1] = inside(y); later(); }
  function stop() { cancelAnimationFrame(playing); playing = 0; }
  function play() {
    stop();
    if (calm.matches) { range.value = STEPS; draw(); return; }
    const begun = performance.now();
    const tick = (now) => { const t = Math.max(0, Math.min(1, (now - begun - 500) / 2200)); range.value = Math.round(t * STEPS); draw(); playing = t < 1 ? requestAnimationFrame(tick) : 0; };
    range.value = 0; draw(); playing = requestAnimationFrame(tick);
  }
  function deal() { from = Float32Array.from({ length: 12 }, () => inside(gauss())); noise = Float32Array.from({ length: STEPS * 12 }, gauss); path = run(net, from, noise); play(); }

  range.addEventListener('input', () => { stop(); draw(); });
  again.addEventListener('click', deal);
  root.classList.add('is-live'); live.hidden = false; deal();
}

const root = typeof document === 'undefined' ? null : document.querySelector('[data-model]');
if (root) {
  const go = () => start(root).catch((e) => console.warn('Polydiff kept its film strip:', e));
  new IntersectionObserver((entries, io) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '-120px 0px' }).observe(root);
}
