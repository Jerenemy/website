// What the field (field.js) can condense into: a form for a thing Jeremy has built, as a cloud of
// points. Pure arithmetic, no DOM: each builder returns n points as [x, y, z, tone], in units of half
// the shorter side of the box it is shown in; x right, y up, z toward the viewer.
//   tone   0..1 is how much ink a point carries; 2 is the site's one hue (the light), used once a form,
//          on the part that matters: the piece just played, the thing the sonar found.
// The points of every form are in one order, along a curve that fills the plane: the same number is much the same place
// in each, so that when one form becomes another, neighbours set off together and arrive together.

export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const TAU = Math.PI * 2;

/** Collects pieces, each with a weight (its share of the points), and samples them. */
function builder(rnd) {
  const parts = []; let total = 0;
  const add = (weight, at) => { total += weight; parts.push([total, at]); };
  const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] || 0) - (q[2] || 0));
  return {
    add,
    /** A stroke from p to q, `w` thick, its weight its length times `k`. */
    line(p, q, tone = 1, w = 0.004, k = 1) {
      add(len(p, q) * k, () => { const u = rnd(); return [p[0] + (q[0] - p[0]) * u + (rnd() - 0.5) * w, p[1] + (q[1] - p[1]) * u + (rnd() - 0.5) * w, (p[2] || 0) + ((q[2] || 0) - (p[2] || 0)) * u + (rnd() - 0.5) * w, tone]; });
    },
    loop(points, tone, w, k) { points.forEach((p, i) => this.line(p, points[(i + 1) % points.length], tone, w, k)); },
    ball(c, r, tone = 1, k = 1) {
      add(r * r * 12 * k, () => { const z = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - z * z); return [c[0] + r * s * Math.cos(a), c[1] + r * s * Math.sin(a), c[2] + r * z, tone]; });
    },
    quad(a, b, c, tone, k = 1) {   // the parallelogram a + u(b - a) + v(c - a)
      const area = len(a, b) * len(a, c);
      add(area * 9 * k, () => { const u = rnd(), v = rnd(); return [0, 1, 2].map((i) => (a[i] || 0) + ((b[i] || 0) - (a[i] || 0)) * u + ((c[i] || 0) - (a[i] || 0)) * v).concat(tone); });
    },
    sample(n) {
      const out = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        const t = rnd() * total; let lo = 0, hi = parts.length - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (parts[m][0] < t) lo = m + 1; else hi = m; }
        out.set(parts[lo][1](), i * 4);
      }
      return out;
    },
  };
}

// https://jeremyzay.com, as a QR code. It scans.
const QR = ["1111111001001100001111111", "1000001000101111101000001", "1011101011001001001011101", "1011101010010110101011101", "1011101011110000101011101", "1000001011010101101000001", "1111111010101010101111111", "0000000010100011000000000", "1011111001100111001111100", "0110100001101100100100010", "1001001100000111011011011", "1010100011010010011010001", "1000001010100110111010111", "1100100000001100110101010", "1010011100100011101111011", "1000110101101011000110001", "1001001111001000111110100", "0000000011000000100011000", "1111111001111000101010111", "1000001011010000100011011", "1011101010010001111110111", "1011101011101100011011111", "1011101011100110100001101", "1000001000101101111111001", "1111111011001010011111111"];

const FORMS = {
  sonar(b, rnd) {
    for (let k = 1; k <= 9; k++) {
      const r = k * 0.125;
      b.add(r * 3.2, () => {
        const a = rnd() * TAU, wave = Math.exp(-(((a % TAU) - 2.2) ** 2) * 3) * 0.16 * Math.sin(a * 34) * Math.sin(k * 1.7 + a * 5);
        const R = r + wave * 0.35 + (rnd() - 0.5) * 0.008;
        return [R * Math.cos(a), R * Math.sin(a), wave * 1.4, (0.95 - k * 0.07) * (0.45 + 0.55 * rnd())];
      });
    }
    b.add(1.5, () => { const u = rnd() ** 0.6, a = 0.66 - 0.75 * rnd() ** 2; return [u * 1.125 * Math.cos(a), u * 1.125 * Math.sin(a), 0, 0.42 * (1 - (0.66 - a) / 0.75)]; });   // the sweep
    b.line([0, 0, 0], [1.125 * Math.cos(0.66), 1.125 * Math.sin(0.66), 0], 1, 0.006, 1.6);
    b.ball([0.5 * Math.cos(0.5), 0.5 * Math.sin(0.5), 0], 0.045, 2, 14);                                                                                                            // what it found
    b.ball([0, 0, 0], 0.03, 1, 14);
  },
  board(b, rnd) {
    const q = 0.24, y0 = -0.42, at = (f, r) => [(f - 3.5) * q, y0, (3.5 - r) * q];
    for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { const [x, y, z] = at(f, r); b.quad([x - q / 2, y, z - q / 2], [x + q / 2, y, z - q / 2], [x - q / 2, y, z + q / 2], (f + r) % 2 ? 0.55 : 0.07, 0.42); }
    // Turned pieces: a profile (radius, height) swept round.
    const base = [[0.085, 0], [0.085, 0.025], [0.06, 0.045]];
    const P = {
      p: [...base, [0.032, 0.09], [0.028, 0.14], [0.05, 0.15], [0.02, 0.16], [0.044, 0.185], [0.044, 0.215], [0.0, 0.245]],
      r: [...base, [0.05, 0.1], [0.045, 0.2], [0.068, 0.215], [0.068, 0.28], [0.045, 0.28], [0.045, 0.25], [0, 0.25]],
      b: [...base, [0.035, 0.12], [0.028, 0.22], [0.055, 0.235], [0.025, 0.25], [0.045, 0.29], [0.036, 0.34], [0.008, 0.38], [0, 0.395]],
      q: [...base, [0.042, 0.14], [0.032, 0.28], [0.062, 0.3], [0.034, 0.315], [0.062, 0.4], [0.03, 0.41], [0.018, 0.435], [0, 0.445]],
      k: [...base, [0.045, 0.14], [0.036, 0.3], [0.064, 0.32], [0.038, 0.335], [0.06, 0.42], [0.0, 0.44]],
    };
    const put = (kind, f, r, tone) => {
      const c = at(f, r), prof = P[kind];
      for (let i = 1; i < prof.length; i++) {
        const [r0, h0] = prof[i - 1], [r1, h1] = prof[i], area = Math.hypot(r1 - r0, h1 - h0) * (r0 + r1 + 0.02);
        b.add(area * 46, () => { const u = rnd(), a = rnd() * TAU, R = r0 + (r1 - r0) * u; return [c[0] + R * Math.cos(a), c[1] + h0 + (h1 - h0) * u, c[2] + R * Math.sin(a), tone * (0.55 + 0.45 * Math.max(0, Math.cos(a - 0.9)))]; });
      }
      if (kind === 'k') { b.line([c[0], c[1] + 0.44, c[2]], [c[0], c[1] + 0.53, c[2]], tone, 0.012, 3); b.line([c[0] - 0.03, c[1] + 0.495, c[2]], [c[0] + 0.03, c[1] + 0.495, c[2]], tone, 0.012, 3); }
    };
    // Back-rank mate: the rook has just landed.
    for (const [k, f, r] of [['k', 6, 7], ['p', 5, 6], ['p', 6, 6], ['p', 7, 6], ['p', 0, 6], ['b', 2, 4], ['k', 6, 0], ['p', 5, 1], ['p', 6, 1], ['p', 7, 2], ['q', 3, 2], ['b', 3, 3]]) put(k, f, r, 0.95);
    put('r', 4, 7, 2);
  },
  asteroids(b, rnd) {
    const rock = (x, y, r, k) => { const m = 11; b.loop(Array.from({ length: m }, (_, i) => { const a = (i / m) * TAU + k, R = r * (0.72 + 0.4 * rnd()); return [x + R * Math.cos(a), y + R * Math.sin(a), (rnd() - 0.5) * 0.1]; }), 0.9, 0.007, 1); };
    for (const [x, y, r] of [[-0.95, 0.5, 0.34], [0.95, 0.52, 0.24], [1.05, -0.45, 0.36], [-0.75, -0.6, 0.2], [0.25, 0.75, 0.13], [-0.25, -0.82, 0.11], [0.45, -0.78, 0.09], [-1.3, -0.15, 0.1]]) rock(x, y, r, rnd() * 6);
    const a = 0.62, p = (r, t) => [r * Math.cos(a + t), r * Math.sin(a + t), 0];
    b.loop([p(0.17, 0), p(0.13, 2.5), p(0.06, Math.PI), p(0.13, -2.5)], 2, 0.007, 2.2);
    for (let k = 2; k < 7; k++) b.ball(p(0.15 * k, 0), 0.011, 1, 40);
  },
  qr(b, rnd) {
    const n = QR.length, s = 1.7 / n;
    QR.forEach((row, j) => [...row].forEach((c, i) => { if (c === '1') b.add(1, () => [(i + rnd() * 0.97 - n / 2) * s, (n / 2 - j - rnd() * 0.97) * s, 0, 1]); }));
  },
  /** A reel of tape, run off to the moment that was asked for. */
  reel(b, rnd) {
    const turns = 9, at = (u) => { const r = 0.27 + 0.55 * u, a = -Math.PI / 2 - (1 - u) * turns * TAU; return [r * Math.cos(a), r * Math.sin(a)]; };
    const tape = (from, to, tone, k) => b.add(k, () => { const u = Math.sqrt(from * from + (to * to - from * from) * rnd()), [x, y] = at(u); return [x, y, (rnd() - 0.5) * 0.2, tone * (0.35 + 0.65 * rnd())]; });
    tape(0, 1, 0.85, 20);
    b.add(3, () => [1.25 * rnd(), -0.82, (rnd() - 0.5) * 0.2, 0.85 * (0.35 + 0.65 * rnd())]);           // the end, run off
    b.add(1.5, () => [0.78 + 0.13 * rnd(), -0.82 + (rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.2, 2]);        // the moment
    for (const z of [-0.12, 0.12]) {
      b.add(2.2, () => { const a = rnd() * TAU, r = 0.9 + (rnd() - 0.5) * 0.012; return [r * Math.cos(a), r * Math.sin(a), z, 1]; });
      b.add(1, () => { const a = rnd() * TAU, r = 0.2 + (rnd() - 0.5) * 0.012; return [r * Math.cos(a), r * Math.sin(a), z, 1]; });
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.4; b.line([0.2 * Math.cos(a), 0.2 * Math.sin(a), z], [0.9 * Math.cos(a), 0.9 * Math.sin(a), z], 0.9, 0.02, 1.1); }
    }
  },
  /** An ear, a sound on its way in, and an eye where the drum would be. */
  ear(b, rnd) {
    const bow = (P, tone, w, k = 1) => {   // a cubic, as thick as `w` in the middle and thinner at its ends
      const at = (u) => [0, 1].map((i) => (1 - u) ** 3 * P[0][i] + 3 * u * (1 - u) ** 2 * P[1][i] + 3 * u * u * (1 - u) * P[2][i] + u ** 3 * P[3][i]);
      let L = 0; for (let i = 0; i < 12; i++) { const p = at(i / 12), q = at((i + 1) / 12); L += Math.hypot(p[0] - q[0], p[1] - q[1]); }
      b.add(L * k, () => { const u = rnd(), a = rnd() * TAU, r = w * Math.sqrt(rnd()), p = at(u); return [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a), 0.16 * Math.sin(u * 3) + r * Math.sin(a * 2), tone * (0.5 + 0.5 * rnd())]; });
    };
    const X = (x) => (x - 12.6) * 0.092 + 0.16, Y = (y) => (12 - y) * 0.092, C = (...v) => [0, 1, 2, 3].map((i) => [X(v[i * 2]), Y(v[i * 2 + 1])]);
    for (const c of [C(5.1, 10.2, 4.8, 5.6, 8.2, 2.9, 12.4, 3), C(12.4, 3, 17, 3.1, 19.8, 6.4, 19.4, 10.4), C(19.4, 10.4, 19, 14.4, 15.4, 14.8, 14.8, 17.8), C(14.8, 17.8, 14.1, 21.3, 9.4, 21.9, 7.7, 18.6)]) bow(c, 1, 0.05, 2.2);
    bow(C(8.4, 11.2, 9.4, 6.2, 14.6, 6.1, 16.2, 9.8), 0.85, 0.036, 2); bow(C(16.2, 9.8, 16.6, 12.6, 13.4, 13.4, 12.6, 15.6), 0.7, 0.03, 1.8);
    b.ball([X(12.1), Y(10.9), 0.1], 0.085, 2, 22);
    for (let k = 0; k < 4; k++) { const r = 0.24 + k * 0.17, h = 0.62; b.add(r * 1.5, () => { const a = Math.PI + (rnd() * 2 - 1) * h; return [X(5) + 0.18 + r * Math.cos(a), Y(11) + r * Math.sin(a), (rnd() - 0.5) * 0.05, (0.85 - k * 0.18) * (0.5 + 0.5 * rnd())]; }); }
  },
  /** Nothing yet: a cloud with no shape in it. */
  noise(b, rnd) { const g = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()); b.add(1, () => [g() * 1.1, g() * 0.75, g() * 0.9, 0.15 + 0.5 * rnd() ** 2]); },
};
/** How each form is held: `turn` its resting pose (pitch, yaw), `spin` whether it goes round or only sways, `grain` larger points (a scanner needs them). */
export const POSE = {
  sonar: { turn: [-0.75, 0.25], pulse: 1 }, board: { turn: [0.5, 0.5], spin: 0.07 }, qr: { flat: true, grain: 2.3 },
};
/** How far a form reaches to each side as it is held, in its own units (one that is not here: 1). */
export const REACH = { asteroids: 1.45, reel: 1.2, board: 1.25, sonar: 1.15 };
/** How far along a Hilbert curve over the square from -2 to 2 a place is. */
function along(x, y) {
  let i = Math.max(0, Math.min(1023, Math.floor((x + 2) * 256))), j = Math.max(0, Math.min(1023, Math.floor((y + 2) * 256))), d = 0;
  for (let s = 512; s > 0; s >>= 1) {
    const a = (i & s) > 0 ? 1 : 0, b = (j & s) > 0 ? 1 : 0; d += s * s * ((3 * a) ^ b);
    if (!b) { if (a) { i = 1023 - i; j = 1023 - j; } [i, j] = [j, i]; }
  }
  return d;
}
function ordered(points) {
  const n = points.length / 4, keys = new Float64Array(n), out = new Float32Array(points.length);
  for (let i = 0; i < n; i++) keys[i] = along(points[i * 4], points[i * 4 + 1]) * 131072 + i;
  keys.sort();
  for (let i = 0; i < n; i++) { const from = (keys[i] % 131072) * 4; for (let k = 0; k < 4; k++) out[i * 4 + k] = points[from + k]; }
  return out;
}
export function form(name, n) {
  const rnd = seeded([...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), b = builder(rnd);
  FORMS[name](b, rnd);
  return ordered(b.sample(n));
}
