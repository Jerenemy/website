// Polydiff, running here: the denoiser trained in github.com/Jerenemy/polydiff (run_0024, a small MLP that
// predicts the clean shape, 50 steps), its weights rounded to 8 bits in polydiff.bin. Six points of noise go
// in; `run` is the repository's own reverse diffusion (polydiff/models/diffusion.py, p_sample), with the
// noise added at each step held still, so that moving a corner changes only what that corner changes.
// No imports, because /me also runs this file as a worker (site/silk.js).
export const STEPS = 50;
const HALF = 32, WIDTHS = [[64, 64], [256, 76], [256, 256], [256, 256], [12, 256]];   // each layer: outputs, inputs

export function network(buffer) {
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

// As a worker: the weights' address first, then a start and its noise for each run, answered with its 51 states in a row.
if (typeof document === 'undefined') {
  let net;
  self.onmessage = async ({ data }) => {
    if (data.weights) {
      const response = await fetch(data.weights);
      if (!response.ok) return;
      net = network(await response.arrayBuffer());
      self.postMessage({ ready: true });
      return;
    }
    const path = new Float32Array((STEPS + 1) * 12);
    run(net, data.start, data.noise).forEach((x, s) => path.set(x, s * 12));
    self.postMessage({ path }, [path.buffer]);
  };
}
