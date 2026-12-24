// What the field (field.js) can condense into: one form for each thing Jeremy has built, as a cloud of
// points. Pure arithmetic, no DOM: each builder returns n points as [x, y, z, tone], in units of half
// the shorter side of the box it is shown in; x right, y up, z toward the viewer.
//   tone   0..1 is how much ink a point carries; 2 is the site's one hue (the light), used once a form,
//          on the part that matters: the binding atom, the line being searched, the passage cited.
// The points of a form are shuffled, so any prefix of it is the whole form, thinner.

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

// PhiKan083, a small molecule known to bind the p53 Y220C pocket (PDB 2VUK): the pocket Jeremy's
// research designs molecules for. Atoms in angstroms, hydrogens left out.
const ATOMS = [["C", -2.43, 3.23, 0.62], ["C", -1.96, 2.48, -0.62], ["N", -1.37, 1.19, -0.29], ["C", -2.07, 0.0, -0.21], ["C", -3.44, -0.28, -0.37], ["C", -3.86, -1.6, -0.22], ["C", -2.96, -2.61, 0.08], ["C", -1.6, -2.32, 0.24], ["C", -1.15, -1.0, 0.1], ["C", 0.14, -0.38, 0.21], ["C", 1.43, -0.86, 0.49], ["C", 2.53, 0.01, 0.54], ["C", 3.91, -0.52, 0.83], ["N", 4.52, -1.24, -0.29], ["C", 4.94, -0.35, -1.36], ["C", 2.33, 1.37, 0.29], ["C", 1.06, 1.88, 0.0], ["C", -0.03, 0.99, -0.04]];
const BONDS = [[0, 1, 1], [1, 2, 1], [2, 3, 2], [3, 4, 2], [4, 5, 2], [5, 6, 2], [6, 7, 2], [7, 8, 2], [8, 9, 2], [9, 10, 2], [10, 11, 2], [11, 12, 1], [12, 13, 1], [13, 14, 1], [11, 15, 2], [15, 16, 2], [16, 17, 2], [17, 2, 2], [8, 3, 2], [17, 9, 2]];
// https://jeremyzay.com, as a QR code. It scans.
const QR = ["1111111001001100001111111", "1000001000101111101000001", "1011101011001001001011101", "1011101010010110101011101", "1011101011110000101011101", "1000001011010101101000001", "1111111010101010101111111", "0000000010100011000000000", "1011111001100111001111100", "0110100001101100100100010", "1001001100000111011011011", "1010100011010010011010001", "1000001010100110111010111", "1100100000001100110101010", "1010011100100011101111011", "1000110101101011000110001", "1001001111001000111110100", "0000000011000000100011000", "1111111001111000101010111", "1000001011010000100011011", "1011101010010001111110111", "1011101011101100011011111", "1011101011100110100001101", "1000001000101101111111001", "1111111011001010011111111"];

const FORMS = {
  molecule(b, rnd) {
    const S = 0.205, at = ATOMS.map(([, x, y, z]) => [x * S, y * S + 0.1, z * S]);
    ATOMS.forEach(([el], i) => b.ball(at[i], el === 'N' ? 0.105 : 0.078, el === 'N' ? 2 : 1, 1.5));
    for (const [i, j, order] of BONDS) for (let k = 0; k < order; k++) {
      const d = order === 2 ? (k - 0.5) * 0.05 : 0;
      b.line([at[i][0] + d, at[i][1] + d, at[i][2]], [at[j][0] + d, at[j][1] + d, at[j][2]], 0.75, 0.018, 1.3);
    }
    // The pocket: a crevice in the protein's surface that the molecule sits in.
    b.add(4.6, () => {
      const r = Math.sqrt(rnd()) * 1.55, a = rnd() * TAU, x = r * Math.cos(a) * 1.15, z = r * Math.sin(a);
      const bumps = 0.07 * Math.sin(x * 6.1 + z * 2.3) + 0.06 * Math.sin(z * 7.3 - x * 3.1) + 0.04 * Math.sin((x + z) * 11);
      return [x, -0.95 + 0.62 * (1 - Math.exp(-((x * x) / 0.7 + (z * z) / 0.28))) + bumps, z, 0.1 + 0.32 * rnd() ** 2];
    });
  },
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
  // Monte Carlo tree search: every playout descends from the root, the most visited line is played.
  tree(b, rnd) {
    const grow = (p, a, spread, depth, visits, best) => {
      if (depth === 7 || visits < 0.006) return;
      const kids = depth === 0 ? 7 : 2 + Math.floor(rnd() * 3), lead = Math.floor(rnd() * kids);
      const share = Array.from({ length: kids }, (_, i) => (i === lead ? 2.2 : 0.35 + rnd() * 0.6)), sum = share.reduce((x, y) => x + y, 0);
      for (let i = 0; i < kids; i++) {
        const v = visits * (share[i] / sum), to = a + spread * ((i + 0.5) / kids - 0.5), r = 0.235 * (0.8 + 0.3 * rnd()) * (1 - depth * 0.055), onLine = best && i === lead;
        const q = [p[0] + r * Math.cos(to), p[1] + r * Math.sin(to), p[2] + (rnd() - 0.5) * 0.2];
        b.line(p, q, onLine ? 2 : 0.28 + Math.min(0.6, v * 5), 0.003 + 0.02 * Math.sqrt(v), 0.35 + 2.6 * Math.sqrt(v));
        b.ball(q, 0.008 + 0.055 * Math.sqrt(v), onLine ? 2 : 0.85, 5);
        grow(q, to, spread * (depth === 0 ? 0.25 : 0.72), depth + 1, v, onLine);
      }
    };
    b.ball([0, 0, 0], 0.06, 1, 6);
    grow([0, 0, 0], 0.35, TAU, 0, 1, true);
  },
  // A yield curve, day after day: the last one is today's.
  curves(b, rnd) {
    const days = 34;
    for (let d = 0; d < days; d++) {
      const t = d / (days - 1), level = 0.24 * Math.sin(t * 5.2) + 0.1 * Math.sin(t * 13), slope = 0.75 * Math.sin(t * 3.1 + 0.4), hump = 0.6 * Math.cos(t * 4.4);
      const f = (u) => { const m = u * 5 + 0.05, e = (1 - Math.exp(-m)) / m; return level - slope * e + hump * (e - Math.exp(-m)) + 0.25; };
      const last = d === days - 1;
      b.add(last ? 2.6 : 1, () => { const u = rnd(); return [(u - 0.5) * 2.5, f(u) * 0.85 - 0.12 + (rnd() - 0.5) * 0.006, (t - 0.5) * 1.9, last ? 2 : 0.2 + 0.55 * t * (0.4 + 0.6 * rnd())]; });
    }
    for (let k = 0; k <= 8; k++) { const u = k / 8; b.line([(u - 0.5) * 2.5, -0.95, -0.95], [(u - 0.5) * 2.5, -0.95, 0.95], 0.2, 0.004, 0.25); }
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
  // 64 hexagons, as many as the model was scored on, from the least regular to the most.
  polygons(b, rnd) {
    for (let k = 0; k < 64; k++) {
      const x = ((k % 8) - 3.5) * 0.25, y = (3.5 - Math.floor(k / 8)) * 0.25, wild = 0.55 * (1 - k / 63) ** 1.2, turn = rnd() * TAU;
      b.loop(Array.from({ length: 6 }, (_, i) => { const a = turn + (i / 6) * TAU + (rnd() - 0.5) * wild, r = 0.096 * (1 + (rnd() - 0.5) * wild * 1.5); return [x + r * Math.cos(a), y + r * Math.sin(a), 0]; }), k === 63 ? 2 : 0.45 + 0.5 * (k / 63), 0.006, 1);
    }
  },
  // Transcripts: lines of words, and the three passages an answer cites.
  archive(b, rnd) {
    const rows = 40, cited = new Set([9, 22, 31]);
    for (let r = 0; r < rows; r++) {
      const y = 0.95 - (r / (rows - 1)) * 1.9; let x = -1.45, w = 0; const hit = 5 + Math.floor(rnd() * 5);
      while (x < 1.45) { const l = 0.03 + rnd() * 0.12, on = cited.has(r) && w >= hit && w < hit + 5; b.line([x, y, on ? 0.12 : 0], [Math.min(1.45, x + l), y, on ? 0.12 : 0], on ? 2 : 0.24 + 0.4 * rnd(), 0.017, on ? 3 : 1); x += l + 0.028; w++; }
    }
  },
  blink(b, rnd) {   // Blink's mark: an eye, closed
    b.add(3, () => { const a = Math.PI * (1.2 + 0.6 * rnd()), r = 0.95 + (rnd() - 0.5) * 0.13; return [r * Math.cos(a), r * Math.sin(a) + 0.55, 0, 1]; });
    b.add(0.9, () => { const a = rnd() * TAU, r = 0.13 * Math.sqrt(rnd()); return [r * Math.cos(a), r * Math.sin(a) + 0.4, 0, 2]; });
  },
  thaw(b, rnd) {    // a drop of ink, thawed
    b.add(1, () => { const u = rnd(), t = u * Math.PI, r = 0.62 * Math.sin(t) * Math.sin(t / 2) ** 1.4, a = rnd() * TAU; return [r * Math.cos(a), 0.9 * Math.cos(t), r * Math.sin(a), 0.3 + 0.7 * Math.max(0, Math.cos(a - 0.8)) ** 2]; });
    b.add(0.02, () => { const a = rnd() * TAU, r = 0.05 * Math.sqrt(rnd()); return [-0.15 + r * Math.cos(a), -0.3 + r * Math.sin(a), 0.4, 2]; });
  },
  cue(b, rnd) {     // a phone, recording
    const w = 0.44, h = 0.92, r = 0.13, pts = [];
    for (const [cx, cy, a0] of [[w - r, h - r, 0], [r - w, h - r, 1], [r - w, r - h, 2], [w - r, r - h, 3]]) for (let i = 0; i <= 8; i++) { const a = (a0 + i / 8) * (Math.PI / 2); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), 0]); }
    b.loop(pts, 1, 0.012, 1.4);
    b.add(1.3, () => { const u = rnd(), v = rnd() * (1 - u); return [-0.13 + 0.32 * u, -0.18 + 0.36 * (v + u / 2), 0, 0.85]; });
    b.add(0.35, () => { const a = rnd() * TAU, q = 0.055 * Math.sqrt(rnd()); return [0.24 + q * Math.cos(a), 0.68 + q * Math.sin(a), 0, 2]; });
  },
  // The homepage's impossible triangle: three L-shaped faces, each one the last turned a third of the way round.
  tribar(b, rnd) {
    const u = 0.255, hole = 2.2, d = [0, 1, 2].map((k) => [Math.cos((k * TAU) / 3), Math.sin((k * TAU) / 3)]);   // along each side
    const step = (p, k, n) => [p[0] + d[k % 3][0] * n * u, p[1] + d[k % 3][1] * n * u];
    // Three triangles about one centre, each a bar's width outside the last.
    const tri = (side) => { const p = [(-side / 2) * u, (-side / (2 * Math.sqrt(3))) * u]; return [p, step(p, 0, side), step(step(p, 0, side), 1, side)]; };
    const I = tri(hole), O = tri(hole + 6);
    for (let k = 0; k < 3; k++) {
      const n = (k + 1) % 3, m = (k + 2) % 3;
      const face = [I[k], step(I[n], k, 1), step(O[m], m, 1), step(O[m], n, -1), step(O[n], n, 1), step(I[k], m, 1)].map(([x, y]) => [x, y - 0.12]);
      const xs = face.map((p) => p[0]), ys = face.map((p) => p[1]), lo = [Math.min(...xs), Math.min(...ys)], hi = [Math.max(...xs), Math.max(...ys)];
      const inside = (x, y) => { let c = false; for (let i = 0, j = 5; i < 6; j = i++) if ((face[i][1] > y) !== (face[j][1] > y) && x < ((face[j][0] - face[i][0]) * (y - face[i][1])) / (face[j][1] - face[i][1]) + face[i][0]) c = !c; return c; };
      b.add(4.4, () => { for (;;) { const x = lo[0] + rnd() * (hi[0] - lo[0]), y = lo[1] + rnd() * (hi[1] - lo[1]); if (inside(x, y)) return [x, y, 0, [0.95, 0.5, 0.2][k]]; } });
      b.loop(face.map((p) => [...p, 0]), 1, 0.008, 0.8);
    }
  },
  /** Everything there is, gathered into one point of light. */
  light(b, rnd) { b.add(1, () => { const z = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - z * z), r = Math.cbrt(rnd()); return [r * s * Math.cos(a), r * s * Math.sin(a), 0, 2]; }); },
  /** Nothing yet: a cloud with no shape in it. */
  noise(b, rnd) { const g = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()); b.add(1, () => [g() * 1.1, g() * 0.75, g() * 0.9, 0.15 + 0.5 * rnd() ** 2]); },
};
/** How each form is held: `turn` its resting pose (pitch, yaw), `spin` whether it goes round or only sways, `grain` larger points (a scanner needs them). */
export const POSE = {
  molecule: { turn: [0.3, 0.2], spin: 0.16 }, sonar: { turn: [-0.75, 0.25], pulse: 1 }, tree: { turn: [-0.35, 0.2], pulse: 0.5 }, curves: { turn: [0.42, -0.55] },
  board: { turn: [0.5, 0.5], spin: 0.07 }, thaw: { turn: [0, 0], spin: 0.3 }, archive: { turn: [0, -0.35] }, polygons: { turn: [0, 0.15] },
  qr: { flat: true, grain: 2.3 }, tribar: { flat: true }, light: { flat: true },
};
/** How far a form reaches to each side as it is held, in its own units (one that is not here: 1). */
export const REACH = { molecule: 1.45, curves: 1.4, archive: 1.55, asteroids: 1.45, board: 1.25, tree: 1.2, sonar: 1.15 };
/** Where the room's word stands in a form (/me): how far below its middle, in its own units. Half the form passes behind the letters and half before them. */
export const STANDS = { molecule: 0.72, board: 0.5, tree: 0.55, sonar: 0.5, archive: 0.7, curves: 0.55, qr: 1.15, asteroids: 0.6, blink: 0.75, thaw: 0.62, tribar: 0.85 };
export const names = Object.keys(FORMS);
export function form(name, n) {
  const rnd = seeded([...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), b = builder(rnd);
  FORMS[name](b, rnd);
  return b.sample(n);
}
