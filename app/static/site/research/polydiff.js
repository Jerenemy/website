// Polydiff's figure on /research: six points of noise to drag, and the 50 steps that turn them into a hexagon.
// The model itself is denoiser.js.
import { STEPS, network, run } from './denoiser.js';
import { grab, slide } from './touch.js';
const SIZE = 100, UNIT = 42;   // the drawing's half width, and how much of it one unit of the model takes
const NS = 'http://www.w3.org/2000/svg';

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
    grab(b, {
      hold: true,
      start: (e) => { stop(); held = [e.clientX, e.clientY, from[i * 2], from[i * 2 + 1]]; b.classList.add('is-held'); },
      move: (e) => { const k = 2 * SIZE / UNIT / svg.clientWidth; move(i, held[2] + (e.clientX - held[0]) * k, held[3] - (e.clientY - held[1]) * k); },
      end: () => { b.classList.remove('is-held'); },
    });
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

  slide(range);
  range.addEventListener('input', () => { stop(); draw(); });
  again.addEventListener('click', deal);
  root.classList.add('is-live'); live.hidden = false; deal();
}

const root = typeof document === 'undefined' ? null : document.querySelector('[data-model]');
if (root) {
  const go = () => start(root).catch((e) => console.warn('Polydiff kept its film strip:', e));
  new IntersectionObserver((entries, io) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '-120px 0px' }).observe(root);
}
