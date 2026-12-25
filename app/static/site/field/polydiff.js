// What /me's two live drawings share: Polydiff in a worker (research/denoiser.js), the slow walk through its noise, and
// smooth curves through the 51 states of a run (12 numbers each: x0, y0, ... x5, y5, in one row).
export const STEPS = 50;
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
export const gausses = (n) => Float32Array.from({ length: n }, gauss);

let opened;
/** The model, opened once for both drawings: run(start, noise) resolves to a run's states. Rejects where it cannot be had. */
export function model({ modelCode, weights }) {
  return opened ||= new Promise((resolve, reject) => {
    const worker = new Worker(new URL(modelCode, location.href), { type: 'module' }), waiting = [];
    worker.onerror = () => { worker.terminate(); reject(new Error('no model')); };
    worker.onmessage = ({ data }) => {
      if (data.path) waiting.shift()(smooth(data.path));
      else resolve((start, noise) => new Promise((done) => { waiting.push(done); worker.postMessage({ start, noise }); }));
    };
    worker.postMessage({ weights: new URL(weights, location.href).href });
  });
}

/** A walk through the noise: at(t) is always as random as a fresh draw, and close to at(t + a little). */
export function walk(first = gausses(12)) {
  const waves = [first, gausses(12), gausses(12), gausses(12)];
  return (t) => Float32Array.from({ length: 12 }, (_, i) => {
    const a = t, b = t * 1.6, c = t * 0.97;
    const v = (waves[0][i] * Math.cos(a) + waves[1][i] * Math.sin(a)) * Math.cos(c) + (waves[2][i] * Math.cos(b) + waves[3][i] * Math.sin(b)) * Math.sin(c);
    return 2.3 * Math.tanh(v / 2.3);
  });
}

// Each step's average with its neighbours, which takes out the jitter the sampler adds at each step: a bell 3 steps
// wide, narrowing to nothing at the noise and at the hexagon.
const bells = Array.from({ length: STEPS + 1 }, (_, s) => {
  const wide = Math.min(3, s / 2, (STEPS - s) / 2), bell = [];
  for (let q = Math.max(0, s - 8); q <= Math.min(STEPS, s + 8); q++) if (q === s || wide) bell.push([q, q === s ? 1 : Math.exp(-((q - s) ** 2) / (2 * wide * wide))]);
  const sum = bell.reduce((t, [, w]) => t + w, 0);
  return bell.map(([q, w]) => [q * 12, w / sum]);
});
function smooth(path) {
  const out = new Float32Array(path.length);
  bells.forEach((bell, s) => { for (let i = 0; i < 12; i++) { let v = 0; for (const [q, w] of bell) v += path[q + i] * w; out[s * 12 + i] = v; } });
  return out;
}

const row = (n) => Math.max(0, Math.min(STEPS, n)) * 12;
/** Into `out`: the shape u steps along a run, on a smooth curve through the steps on either side. */
export function between(path, u, out) {
  const s = Math.max(0, Math.min(STEPS - 1, Math.floor(u))), t = u - s, p = row(s - 1), q = row(s), r = row(s + 1), w = row(s + 2);
  for (let i = 0; i < 12; i++) {
    const a = path[p + i], b = path[q + i], c = path[r + i], d = path[w + i];
    out[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  }
  return out;
}

/** The page's ink and accent, as they are now: the theme can change under a drawing. */
export function colours(root) { const css = getComputedStyle(root); return { ink: css.getPropertyValue('--ink').trim(), accent: css.getPropertyValue('--accent').trim() }; }

/** Runs `tick(dt)` each frame while `root` is in view, not paused by its button, and motion is wanted. */
export function player(root, field, button, tick) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, visible = false, paused = false;
  const loop = (now) => { frame = requestAnimationFrame(loop); const ms = now - last; last = now; tick(Math.min(0.05, ms / 1000), ms); };
  const play = () => {
    const go = visible && !paused && !calm.matches;
    if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
    if (!go && frame) { cancelAnimationFrame(frame); frame = 0; }
    root.classList.toggle('is-live', !calm.matches); button.hidden = calm.matches;
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); }).observe(field);
  calm.addEventListener('change', play);
  button.addEventListener('click', () => { paused = !paused; button.firstElementChild.textContent = paused ? 'Play' : 'Pause'; play(); });
  play();
}
/** Calls `open` once `field` is near the window and motion is wanted. */
export function whenNear(field, open) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm.matches) { near.disconnect(); calm.removeEventListener('change', again); open(); } }, { rootMargin: '800px' });
  const again = () => { near.disconnect(); near.observe(field); };
  calm.addEventListener('change', again); near.observe(field);
}
