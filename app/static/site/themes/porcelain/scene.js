// THEME: porcelain, the world. Every block is a piece of blue and white: a white body, cobalt painted by hand
// under a deep clear glaze, and here and there a piece that was once broken and is mended with gold. A wall of
// red lacquer sprinkled with gold stands behind them. The light is a drop of molten gold, and where it goes the
// gold in the mends runs bright. The contract is static/home/src/theme.js ("THE BODY", "THE PAINT").

// ---------------------------------------------------------------- the painting
// Sixteen squares, drawn once with a brush that knows how wet it is: 0-8 the walls, 9 a work's tread (its middle left
// empty for the glyph), 10 a corner's. Units: 100 across a square, y down.
const CELL = 384, ACROSS = 4, WALLS = 9, TREAD = 9, CORNER = 10;
const DEEP = '#10257c', MID = '#2a4db0', PALE = 'rgba(70, 112, 200, 0.34)', FAINT = 'rgba(92, 134, 210, 0.18)', GLAZE = '#f5f7f5';
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TAU = Math.PI * 2;

function brushes(g, roll) {
  /** A stroke through points, as wide as `w(t)` along it, its edge a little unsteady. */
  const stroke = (points, w, colour = DEEP) => {
    const line = [], n = points.length;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 10; k++) {
      const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n - 1, i + 2)]], t = k / 10;
      line.push([0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t)));
    }
    line.push(points[n - 1]);
    const left = [], right = [];
    line.forEach((p, i) => {
      const q = line[Math.min(i + 1, line.length - 1)], o = line[Math.max(i - 1, 0)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
      const half = 0.5 * w(i / (line.length - 1)) * (0.92 + 0.16 * roll()), nx = -(q[1] - o[1]) / l * half, ny = (q[0] - o[0]) / l * half;
      left.push([p[0] + nx, p[1] + ny]); right.unshift([p[0] - nx, p[1] - ny]);
    });
    shape([...left, ...right], colour);
  };
  const shape = (points, colour) => { g.fillStyle = colour; g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
  const taper = (w) => (t) => w * (0.25 + 1.5 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.8) * 0.6;
  const dot = (x, y, r, colour = DEEP) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const ring = (x, y, r, w = 0.8, colour = DEEP, a = 0, b = TAU) => { g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  /** A petal or a leaf from (x, y), `long` along `turn`: a wash, its outline, a vein. */
  const petal = (x, y, turn, long, wide, wash = PALE, vein = true) => {
    g.save(); g.translate(x, y); g.rotate(turn);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(long * 0.25, -wide, long * 0.8, -wide * 0.9, long, 0); g.bezierCurveTo(long * 0.8, wide * 0.9, long * 0.25, wide, 0, 0);
    g.fillStyle = GLAZE; g.fill(); g.fillStyle = wash; g.fill(); g.strokeStyle = DEEP; g.lineWidth = 0.75; g.stroke();
    if (vein) { g.beginPath(); g.moveTo(long * 0.12, 0); g.lineTo(long * 0.72, 0); g.lineWidth = 0.55; g.strokeStyle = MID; g.stroke(); }
    g.restore();
  };
  const blossom = (x, y, r, turn = roll() * TAU, petals = 5) => {
    for (let i = 0; i < petals; i++) { const a = turn + i / petals * TAU; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, 0, TAU); g.fillStyle = GLAZE; g.fill(); g.fillStyle = FAINT; g.fill(); g.strokeStyle = DEEP; g.lineWidth = 0.7; g.stroke(); }
    dot(x, y, r * 0.34, GLAZE);
    for (let i = 0; i < petals * 2; i++) { const a = turn + 0.3 + i / petals / 2 * TAU; stroke([[x, y], [x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5]], () => 0.35, MID); dot(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, 0.55); }
    dot(x, y, r * 0.13);
  };
  /** A many-petalled flower, seen from above. */
  const peony = (x, y, r, turn = 0) => {
    [[1, 11, 0.3], [0.74, 9, 0.28], [0.48, 7, 0.24]].forEach(([k, n, wide], ringNo) => { for (let i = 0; i < n; i++) petal(x, y, turn + ringNo * 0.3 + i / n * TAU, r * k, r * wide * k, ringNo === 1 ? PALE : FAINT, ringNo < 2); });
    dot(x, y, r * 0.16, MID); dot(x, y, r * 0.09);
  };
  const cloud = (x, y, s, flip = 1) => {
    stroke([[x - 14 * s * flip, y + 2 * s], [x - 7 * s * flip, y + 3 * s], [x, y + 2 * s], [x + 9 * s * flip, y + 3 * s], [x + 18 * s * flip, y + 1 * s]], taper(1.3), MID);
    for (const [cx, cy, r] of [[-6, 0, 3.6], [1, -2.6, 4.6], [8, -0.4, 3.4]]) { dot(x + cx * s * flip, y + cy * s, r * s, FAINT); ring(x + cx * s * flip, y + cy * s, r * s, 0.8, DEEP, Math.PI * 0.95, Math.PI * 2.05); ring(x + cx * s * flip, y + cy * s, r * s * 0.5, 0.6, MID, Math.PI * 0.6, Math.PI * 1.9); }
  };
  return { g, roll, stroke, shape, taper, dot, ring, petal, blossom, peony, cloud };
}
/** The lines that hold a wall's picture: a double line, a band of upright petals at the foot, a key fret at the head. */
function border({ g, dot }) {
  g.strokeStyle = DEEP; g.lineWidth = 1.3; g.strokeRect(6.5, 6.5, 87, 87); g.lineWidth = 0.55; g.strokeRect(8.6, 8.6, 82.8, 82.8);
  g.fillStyle = GLAZE; g.fillRect(9, 80, 82, 11); g.fillRect(9, 9, 82, 6.4);
  g.lineWidth = 0.7; for (const y of [15.4, 80]) { g.beginPath(); g.moveTo(8.6, y); g.lineTo(91.4, y); g.stroke(); }
  for (let i = 0; i < 10; i++) {
    const x = 9 + 8.2 * i;
    g.beginPath(); g.moveTo(x + 0.7, 91); g.lineTo(x + 0.7, 85); g.quadraticCurveTo(x + 1, 82.2, x + 4.1, 81.2); g.quadraticCurveTo(x + 7.2, 82.2, x + 7.5, 85); g.lineTo(x + 7.5, 91); g.fillStyle = PALE; g.fill(); g.strokeStyle = DEEP; g.lineWidth = 0.7; g.stroke();
    g.beginPath(); g.ellipse(x + 4.1, 88, 1.3, 3, 0, 0, TAU); g.fillStyle = DEEP; g.fill();
    g.lineWidth = 0.75; g.beginPath(); g.moveTo(x + 0.6, 13.9); g.lineTo(x + 0.6, 10.6); g.lineTo(x + 6.2, 10.6); g.lineTo(x + 6.2, 13.9); g.lineTo(x + 2.8, 13.9); g.lineTo(x + 2.8, 12.2); g.lineTo(x + 4.4, 12.2); g.stroke();
  }
}
const PICTURES = [
  // Plum on a bough.
  (b) => {
    const { stroke, taper, blossom, dot, roll } = b;
    stroke([[4, 74], [20, 66], [30, 54], [46, 50], [58, 38], [76, 34], [92, 22]], (t) => 6 * (1 - t) + 1.1);
    stroke([[4, 76], [21, 69], [31, 57], [46, 53]], taper(1.1), 'rgba(160,190,240,0.5)');
    for (const twig of [[[30, 54], [34, 40], [30, 26], [36, 18]], [[46, 50], [58, 58], [72, 60], [84, 70]], [[58, 38], [58, 28], [66, 20]], [[20, 66], [32, 72], [44, 74]], [[76, 34], [84, 42], [88, 50]]]) stroke(twig, (t) => 2 * (1 - t) + 0.6);
    for (const [x, y, r] of [[33, 32, 8], [60, 36, 9], [74, 60, 8.5], [46, 66, 7], [80, 27, 7], [48, 24, 6], [20, 56, 7], [86, 52, 5.5]]) blossom(x, y, r);
    for (let i = 0; i < 9; i++) dot(14 + 74 * roll(), 20 + 56 * roll(), 0.9 + roll(), MID);
  },
  // Bamboo.
  (b) => {
    const { stroke, petal, g } = b;
    for (const [x, lean, w, c] of [[26, 6, 3, PALE], [44, -5, 5.2, MID], [66, 5, 4.4, DEEP], [82, -3, 2.4, PALE]]) for (let k = 0; k < 5; k++) { const y = 82 - k * 15; stroke([[x + lean * k / 5, y], [x + lean * (k + 0.5) / 5, y - 7], [x + lean * (k + 1) / 5, y - 13.8]], (t) => w * (1 + 0.24 * (Math.abs(t - 0.5) * 2) ** 5), c); }
    const leaf = (x, y, turn, l, c) => { g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.35, -l * 0.17, l, 0); g.quadraticCurveTo(l * 0.35, l * 0.13, 0, 0); g.fillStyle = c; g.fill(); g.restore(); };
    for (const [x, y, s] of [[44, 38, 1], [66, 50, 1.1], [68, 24, 1], [30, 56, 0.9], [44, 66, 0.8], [82, 42, 0.8], [24, 28, 0.8]]) for (const [a, l] of [[0.35, 19], [0.85, 21], [1.35, 17], [2.0, 18], [2.6, 20], [3.0, 14]]) leaf(x, y, a + 0.2 * b.roll(), l * s, b.roll() < 0.3 ? MID : DEEP);
  },
  // Waves, and the moon over them.
  (b) => {
    const { ring, dot, g, cloud } = b;
    ring(68, 32, 10, 1.1); dot(68, 32, 10, FAINT); cloud(34, 28, 1); cloud(74, 40, 0.8, -1);
    for (let row = 0; row < 7; row++) for (let i = -1; i < 9; i++) {
      const x = i * 13 + (row % 2) * 6.5, y = 52 + row * 6 - 3 * Math.sin(i * 1.3 + row);
      g.beginPath(); g.arc(x, y, 7.4, Math.PI, TAU); g.fillStyle = GLAZE; g.fill(); g.fillStyle = row % 3 === 1 ? PALE : FAINT; g.fill();
      for (const r of [7.4, 5.4, 3.5, 1.7]) ring(x, y, r, r > 7 ? 1.1 : 0.7, r > 7 ? DEEP : MID, Math.PI, TAU);
    }
    for (const [x, y] of [[22, 50], [50, 48], [80, 52]]) for (let k = 0; k < 5; k++) ring(x + k * 2.6, y - 3 + Math.abs(k - 2) * 1.2, 1.8, 0.8, DEEP, Math.PI * 0.8, TAU * 1.05);
  },
  // Hills, a pavilion, a boat.
  (b) => {
    const { stroke, taper, dot, g, shape } = b;
    const hill = (pts, wash) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts.at(-1)); const w = g.createLinearGradient(0, 18, 0, 66); w.addColorStop(0, wash); w.addColorStop(1, 'rgba(90,130,210,0)'); g.fillStyle = w; g.fill(); g.strokeStyle = DEEP; g.lineWidth = 1; g.stroke(); };
    hill([[8, 52], [22, 30], [30, 34], [40, 18], [50, 30], [58, 26], [72, 50], [76, 54]], 'rgba(42,77,176,0.55)');
    hill([[46, 60], [62, 36], [70, 40], [80, 24], [90, 40], [94, 60]], 'rgba(42,77,176,0.75)');
    for (let i = 0; i < 26; i++) { const x = 20 + 66 * b.roll(), y = 34 + 20 * b.roll(); stroke([[x, y], [x + 1.4, y + 4]], () => 0.5, MID); }
    shape([[14, 58], [22, 53], [30, 58]], DEEP); shape([[16, 64], [22, 59.5], [28, 64]], MID); g.strokeStyle = DEEP; g.lineWidth = 0.8; for (const x of [17, 20.5, 24, 27]) { g.beginPath(); g.moveTo(x, 58); g.lineTo(x, 70); g.stroke(); }
    stroke([[8, 71], [20, 69.5], [36, 72]], taper(2), MID);
    for (const [x, y] of [[36, 66], [40, 63], [33, 62]]) { stroke([[36, 74], [x, y]], () => 0.9); for (let k = 0; k < 6; k++) dot(x + 3 * b.roll() - 1.5, y + 2 * b.roll() - 1, 1.7, k % 2 ? DEEP : PALE); }
    stroke([[58, 71], [64, 74], [74, 74], [80, 70]], taper(2.2)); stroke([[69, 73], [69, 62]], () => 0.7); shape([[69.5, 62], [69.5, 71], [77, 71]], PALE);
    for (let i = 0; i < 9; i++) { const x = 40 + 48 * b.roll(), y = 66 + 13 * b.roll(); stroke([[x, y], [x + 4, y - 0.4], [x + 9, y]], () => 0.45, MID); }
    for (const [x, y] of [[20, 24], [25, 21], [16, 20]]) stroke([[x - 2, y - 1], [x, y], [x + 2, y - 1.2]], () => 0.6);
  },
  // A peony among its scrolling leaves.
  (b) => {
    const { stroke, taper, petal, peony } = b;
    stroke([[8, 24], [24, 20], [30, 34], [18, 44], [14, 60], [28, 74], [50, 76], [72, 72], [86, 58], [80, 42], [90, 26]], taper(1.8));
    for (const [x, y, a, l] of [[24, 21, -0.7, 14], [29, 32, 0.1, 12], [16, 48, 3.4, 9], [16, 62, 0.4, 14], [30, 74, -1.1, 12], [66, 74, -0.9, 12], [84, 60, 0.5, 9], [81, 44, 3.8, 13], [87, 32, -2.4, 14], [78, 70, -0.1, 12], [48, 76, -2.4, 12]]) { petal(x, y, a, l, l * 0.3, 'rgba(24,52,150,0.72)'); petal(x, y, a + 0.9, l * 0.7, l * 0.22, PALE); }
    peony(51, 46, 23, 0.4); b.blossom(76, 24, 7); b.blossom(24, 62, 6);
  },
  // Two cranes among clouds.
  (b) => {
    const { stroke, taper, petal, cloud, dot, g } = b;
    cloud(26, 28, 0.9); cloud(76, 66, 1, -1); cloud(24, 72, 0.8); cloud(80, 24, 0.7, -1);
    const crane = (x, y, s, turn) => {
      g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s);
      for (const side of [-1, 1]) for (let k = 0; k < 8; k++) petal(-1 + k * 0.9, side * 1.5, side * (0.85 + k * 0.13), 21 - k * 1.7, 2.1, k < 2 ? 'rgba(16,37,124,0.85)' : FAINT, false);
      petal(-9, 0, 0, 20, 4.2, FAINT, false); petal(-8, 0, Math.PI, 9, 2.6, DEEP, false);
      stroke([[9, 0], [16, -2.4], [22, 0.6], [27, -0.6]], (t) => 2.2 - 1.2 * t); stroke([[27, -0.6], [33, -0.2]], (t) => 1 - 0.8 * t); dot(27, -0.8, 1.5); stroke([[-14, 1], [-26, 3]], () => 0.6); stroke([[-14, -1], [-26, -1]], () => 0.6);
      g.restore();
    };
    crane(44, 52, 1.06, -0.5); crane(70, 40, 0.6, -0.7);
    stroke([[12, 50], [16, 50]], taper(1));
  },
  // Blossoms fallen on cracked ice.
  (b) => {
    const { g, blossom, roll } = b;
    g.fillStyle = 'rgba(26,56,158,0.86)'; g.fillRect(8, 15, 84, 66);
    const seeds = Array.from({ length: 34 }, () => [8 + 84 * roll(), 15 + 66 * roll()]);
    // The cracks: the borders between the nearest seeds, scratched back to the white.
    g.fillStyle = 'rgba(214,226,250,0.92)';
    for (let y = 15; y < 81; y += 0.33) for (let x = 8; x < 92; x += 0.33) { let a = 1e9, c = 1e9; for (const s of seeds) { const d = Math.hypot(s[0] - x, s[1] - y); if (d < a) { c = a; a = d; } else if (d < c) c = d; } if (c - a < 0.55) g.fillRect(x, y, 0.4, 0.4); }
    for (const [x, y, r] of [[26, 32, 9], [60, 26, 7], [44, 54, 10.5], [76, 48, 9], [22, 66, 7], [66, 72, 7.5]]) blossom(x, y, r);
  },
  // A carp, and its weed.
  (b) => {
    const { g, stroke, taper, petal, dot, ring } = b;
    for (const x of [14, 20, 82, 87, 76]) stroke([[x, 80], [x + 4, 66], [x - 3, 52], [x + 3, 38 + x / 10]], taper(1.8), x % 2 ? PALE : MID);
    g.save(); g.translate(50, 48); g.rotate(-0.42);
    petal(-20, 0, 2.7, 20, 7, PALE); petal(-20, 0, 3.6, 20, 7, PALE); petal(2, -9, -2.2, 14, 5, PALE); petal(6, 8, 1.9, 12, 4, PALE); petal(-10, 7, 2.1, 9, 3, PALE);
    g.beginPath(); g.moveTo(-23, 0); g.bezierCurveTo(-8, -17, 18, -14, 29, 1); g.bezierCurveTo(18, 13, -8, 13, -23, 0); g.fillStyle = GLAZE; g.fill(); g.fillStyle = FAINT; g.fill();
    g.save(); g.clip(); for (let i = -6; i < 5; i++) for (let j = -4; j < 5; j++) { g.beginPath(); g.arc(i * 4 + (j & 1) * 2, j * 3, 2.7, -1.5, 1.5); g.strokeStyle = MID; g.lineWidth = 0.9; g.stroke(); } g.restore();
    g.strokeStyle = DEEP; g.lineWidth = 1.2; g.stroke(); ring(12, 0, 11, 1, DEEP, -0.95, 0.95); dot(21, -3, 1.8, GLAZE); ring(21, -3, 1.8, 0.8); dot(21, -3, 0.9);
    stroke([[28, 2], [32, 6], [31, 10]], () => 0.6); g.restore();
    for (const [x, y, r] of [[80, 26, 1.8], [84, 21, 1.2], [77, 20, 0.9]]) ring(x, y, r, 0.6);
    for (let i = 0; i < 7; i++) stroke([[12 + i * 11, 22 + (i % 3) * 3], [17 + i * 11, 21 + (i % 3) * 3], [22 + i * 11, 22 + (i % 3) * 3]], () => 0.5, MID);
  },
  // All scroll: lotus on a deep ground.
  (b) => {
    const { g, stroke, petal, peony, taper } = b;
    g.fillStyle = 'rgba(22,48,146,0.92)'; g.fillRect(8, 15, 84, 66);
    for (const s of [1, -1]) for (const y of [32, 64]) { stroke([[50, 48], [50 + s * 14, y], [50 + s * 30, y], [50 + s * 36, 48]], () => 1.5, GLAZE); for (const [x, yy, a] of [[14, y, -1.2], [24, y - 3, 1.2], [33, y + 2, -0.4]]) petal(50 + s * x, yy, s > 0 ? a : Math.PI - a, 9, 2.8, 'rgba(120,160,230,0.35)', false); }
    peony(50, 48, 17); peony(19, 48, 8.5); peony(81, 48, 8.5); taper(1);
  },
];
/** The treads: a ruyi-headed frame round a clear middle, and, on a corner, a great flower in it. */
const top = (full) => (b) => {
  const { g, ring, petal, peony, dot } = b;
  g.strokeStyle = DEEP; g.lineWidth = 1.4; g.strokeRect(6.5, 6.5, 87, 87); g.lineWidth = 0.6; g.strokeRect(9, 9, 82, 82);
  for (let q = 0; q < 4; q++) {
    g.save(); g.translate(50, 50); g.rotate(q * Math.PI / 2); g.translate(-50, -50);
    petal(11.5, 11.5, Math.PI / 4, 13, 4.6, 'rgba(24,52,150,0.75)'); petal(12, 12, 0.12, 14, 3.2, PALE); petal(12, 12, Math.PI / 2 - 0.12, 14, 3.2, PALE); dot(11.8, 11.8, 1.7);
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(31 + i * 6.4, 9, 2.7, 0, Math.PI); g.fillStyle = i % 2 ? PALE : 'rgba(24,52,150,0.8)'; g.fill(); }
    g.restore();
  }
  if (full) { ring(50, 50, 32, 1.2); ring(50, 50, 29.5, 0.6); for (let i = 0; i < 16; i++) petal(50 + 21 * Math.cos(i / 16 * TAU), 50 + 21 * Math.sin(i / 16 * TAU), i / 16 * TAU, 8, 3, i % 2 ? PALE : 'rgba(24,52,150,0.75)', false); peony(50, 50, 20); }
};
function paint() {
  const width = CELL * ACROSS, height = CELL * 3, canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.fillStyle = GLAZE; g.fillRect(0, 0, width, height); g.lineCap = g.lineJoin = 'round';
  [...PICTURES, top(false), top(true)].forEach((draw, i) => {
    g.save(); g.translate((i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 100, CELL / 100);
    const b = brushes(g, dice(77 + i * 131));
    g.save(); if (i < WALLS) { g.beginPath(); g.rect(8.6, 15.4, 82.8, 64.6); g.clip(); } draw(b); g.restore();
    if (i < WALLS) border(b);
    g.restore();
  });
  return { width, height, data: new Uint8Array(g.getImageData(0, 0, width, height).data.buffer) };
}

// ---------------------------------------------------------------- the pieces
function piece(kit, block) {
  const [h, up, across] = block.half;
  kit.box({ at: [0, 0, 0], half: [h - 0.004, up, across], r: 0.105, seg: 8, part: [block.step < 0 ? 1 : 0, 0, 0, 0] });
  // The pieces are set together as a broken bowl is: a bead of gold along every joint.
  kit.tenon({ deep: 0.044, long: 0.034, r: 0.02, seg: 3, part: [0, 1, block.step < 0 ? 1 : 0, 0] });
}

// ---------------------------------------------------------------- the glaze
const LOOK = /* glsl */ `
  uniform sampler2D uPaint;
  vec3 painted(float cell, vec2 uv) {
    vec2 x = clamp(dFdx(uv), -0.02, 0.02) * 0.25, y = clamp(dFdy(uv), -0.02, 0.02) * 0.25;
    vec2 at = vec2(mod(cell, ${ACROSS}.0), floor(cell / ${ACROSS}.0)), grid = vec2(${ACROSS}.0, 3.0);
    #define TAP(o) texture2D(uPaint, (at + clamp(uv + o, 0.004, 0.996)) / grid).rgb
    return 0.25 * (TAP(x + y) + TAP(x - y) + TAP(y - x) + TAP(-x - y));
  }
  float panel(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
    vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u);
    float z = dot(d, n);
    if (z <= 0.0) return 0.0;
    vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
    return smoothstep(edge, -edge, max(q.x, q.y));
  }
  // The room the glaze mirrors: a tall window with its bars, a paper screen, red lacquer all round.
  vec3 room(vec3 d) {
    vec3 c = mix(vec3(0.10, 0.012, 0.008), vec3(0.42, 0.16, 0.11), smoothstep(-0.6, 0.8, d.y));
    for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++)
      c += vec3(1.0, 0.97, 0.92) * 6.0 * panel(d, vec3(-0.52 + 0.19 * float(i), 0.62 + 0.21 * float(j), 0.55), vec3(1.0, 0.2, 0.0), vec2(0.085, 0.10), 0.025);
    c += vec3(1.0, 0.86, 0.70) * 0.9 * panel(d, vec3(0.9, 0.1, 0.2), vec3(0.0, 0.0, 1.0), vec2(0.4, 0.5), 0.2);
    return c;
  }
  // Where a piece broke: the walls between five shards, wandering a little. x: how far to the nearest break; y: how far
  // to where a second one leaves it.
  float mend(vec3 p, float id) {
    p += 0.05 * (valueNoise3(p * 5.0 + id) - 0.5) + 0.016 * (valueNoise(p * 19.0 + id) - 0.5);
    float a = 9.0, c = 9.0; vec3 pa = vec3(0.0), pc = vec3(0.0);
    for (int i = 0; i < 5; i++) {
      float k = id * 7.0 + float(i);
      vec3 s = (vec3(hash12(vec2(k, 1.3)), hash12(vec2(k, 5.7)), hash12(vec2(k, 9.1))) - 0.5) * 1.15, e = p - s;
      float d = dot(e, e);
      if (d < a) { c = a; pc = pa; a = d; pa = s; } else if (d < c) { c = d; pc = s; }
    }
    return (c - a) / (2.0 * length(pa - pc) + 1.0e-4);
  }
  // The way in: a round hole in the block's leading end, lit by the light once it is inside.
  void doorway(BodyIn b, vec3 stuff, float key, inout vec3 tone, inout vec3 glow) {
    if (b.door <= 0.0 || dot(b.nBox, b.travel) < 0.7) return;
    float hole = 0.14 * b.door, lip = hole + 0.03 * b.door;
    vec2 at = b.doorAt.zy, dir = -b.doorView.zy;
    float r = length(at), w = fwidth(r) + 1.0e-5;
    float a = dot(dir, dir), half_b = dot(at, dir), c = r * r - hole * hole;
    float t = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5);
    float deep = min(t * b.doorView.x, b.doorDepth);
    bool floor_ = t * b.doorView.x > b.doorDepth;
    vec3 q = vec3(-deep, (at + dir * deep / max(b.doorView.x, 1.0e-3)).yx);
    vec3 nq = floor_ ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz));
    vec3 to = b.doorLight.xyz - q;
    float e2 = dot(to, to) + 0.004;
    vec3 inTone = stuff * (0.05 + 0.30 * key * exp(-deep * 12.0));
    vec3 inGlow = (stuff + 0.06) * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, to / sqrt(e2)), 0.0)) * 1.1 / (0.12 + 9.0 * e2);
    float inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
    tone *= mix(1.0, 0.72 + 0.5 * smoothstep(-lip, lip, -at.y), onLip);
    tone = mix(tone, inTone, inside); glow = mix(glow, inGlow, inside);
  }
  // The gold in a joint: a bead drawn by hand, a little fuller here and there, bright where it sees the window.
  Lit seamed(BodyIn b) {
    float d2 = dot(b.toLight, b.toLight), swell = valueNoise(b.box * 21.0 + b.block * 3.0);
    // Round across the joint, whichever way it runs: it catches the window along its back and goes dark at the pieces.
    vec3 way = b.part.z > 0.5 ? b.up : b.travel;
    float off = clamp((dot(b.box, way) + dot(b.ext, way)) / 0.026, -1.0, 1.0);
    vec3 n = normalize(b.n + 1.3 * off * way + 0.40 * fromScreen(vec3(swell - 0.5, valueNoise(b.box * 21.0 + 40.0) - 0.5, 0.0))), metal = vec3(1.0, 0.56, 0.14);
    float key = keyTone(n), ao = 0.45 + 0.55 * (1.0 - neighbourShade(b.box, b.nBox));
    vec3 tone = metal * (0.16 + 0.95 * key + 0.55 * room(reflect(-toScreen(b.view), toScreen(n)))) * ao * (0.75 + 0.5 * swell) * (1.0 - 0.72 * off * off);
    float run = 0.5 + 0.5 * sin(dot(b.box, vec3(9.0, 7.0, -8.0)) - b.time * 2.2 + b.block);
    vec3 glow = metal * (0.03 + b.power * 1.5 * (0.5 + 0.7 * run) / (1.0 + 0.9 * d2) + 1.8 * b.heat + 0.9 * b.selected * run);
    // Its end, seen only when the pieces part: clay that was never glazed, the gold left in a rim round it.
    vec3 room_ = b.ext - 0.044 - abs(b.box), at = abs(b.nBox) * 9.0 + room_;
    float raw = smoothstep(0.75, 0.95, -dot(b.nBox, way)) * smoothstep(0.03, 0.05, min(at.x, min(at.y, at.z)));
    vec3 clay = vec3(0.66, 0.53, 0.41) * (0.86 + 0.28 * valueNoise(b.box * 60.0));
    tone = mix(tone, clay * (0.14 + key) * ao, raw); glow = mix(glow, clay * uAccent * (b.power * b.seen * 1.4 / (1.0 + 2.4 * d2) + 0.25 * b.heat + 0.8 * b.joint.x), raw);
    return Lit(tone * (1.0 + 0.16 * b.emphasis + 0.35 * b.crest), glow);
  }
  Lit lookAt(BodyIn b) {
    if (b.part.y > 0.5) return seamed(b);
    vec3 across = 1.0 - b.travel - b.up;
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
    vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
    float id = b.block, corner = b.part.x;
    vec2 uv; float cell;
    if (an.y > an.x && an.y > an.z) {
      uv = b.isStep > 0.5 ? glyphPlace(b.box, b.travel, b.up) / vec2(uGlyphTurn > 0.5 ? 1.0 : 2.0 * ext.x, uGlyphTurn > 0.5 ? 2.0 * ext.x : 1.0) + 0.5 : own.xz / (2.0 * ext.xz) + 0.5;
      cell = corner > 0.5 ? ${CORNER}.0 : ${TREAD}.0;
    } else {
      bool end = an.x > an.z;
      uv = vec2(end ? 0.5 + sign(no.x) * own.z / (2.0 * ext.z) : 0.5 - sign(no.z) * own.x / (2.0 * ext.x), 0.5 - own.y / (2.0 * ext.y));
      cell = mod(id * 2.0 + (end ? 5.0 : 0.0) + floor(id / 9.0), ${WALLS}.0);
    }
    vec3 paint_ = painted(cell, uv);
    if (b.isStep > 0.5 && no.y > 0.7) {
      // The glyph: a loaded brush, wetter in the middle of the stroke, darker where it dried at the edge.
      float px = 0.7 * length(fwidth(b.box)), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.006 * (valueNoise(own * 26.0 + id) - 0.5);
      vec3 cobalt = mix(vec3(0.010, 0.030, 0.30), vec3(0.004, 0.014, 0.17), smoothstep(-0.035, -0.004, d));
      paint_ = mix(paint_, cobalt, smoothstep(px, -px, d));
    }
    // Cobalt heaps and thins in the kiln: darker specks where it lay thick, and it bleeds a hair into the glaze.
    float ink = 1.0 - smoothstep(0.05, 0.75, dot(paint_, vec3(0.3, 0.55, 0.15)));
    float heap = valueNoise(own * 34.0 + id * 3.0) * 0.6 + valueNoise(own * 11.0 + id) * 0.4;
    vec3 albedo = paint_ * mix(vec3(1.0), vec3(0.72 + 0.62 * heap), ink);
    albedo *= mix(vec3(0.90, 0.915, 0.91), vec3(0.93, 0.92, 0.885), hash12(vec2(id, 3.0)));

    // The mends: a third of the pieces.
    float gold = 0.0, raise = 0.0; vec3 tilt = vec3(0.0);
    if (hash12(vec2(id, 21.0)) < 0.46) {
      vec3 q = vec3(own.x, own.y, own.z);
      float d = mend(q, id), wide = 0.013 + 0.012 * valueNoise(own * 7.0 + 3.0 * id), px = length(fwidth(own)) * 0.6;
      gold = smoothstep(wide + px, wide - px, d);
      raise = smoothstep(wide, 0.0, d);
      tilt = vec3(dFdx(d), dFdy(d), 0.0) / max(length(vec2(dFdx(d), dFdy(d))), 1.0e-6) * (1.0 - raise) * 0.8 * gold;
    }

    vec3 wave = 0.035 * (valueNoise3(own * 2.3 + id * 5.0) - 0.5);
    vec3 N = normalize(toScreen(b.n) + wave + tilt), V = toScreen(b.view);
    float key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
    float cosv = max(dot(N, V), 0.0), fres = 0.045 + 0.75 * pow(1.0 - cosv, 5.0);
    vec3 R = normalize(reflect(-V, N) + vec3(b.screen * 0.11, 0.0)), seen = room(R);
    // Where the glaze would mirror the room but another piece stands in the way, it mirrors that: white, in the shade.
    seen = mix(vec3(0.20, 0.22, 0.28) * (0.4 + key), seen, mirrorOpen(b, b.n));
    // Thin at the edges, a white body lets the red of the room through; in the shade it is a cool blue white.
    vec3 body = albedo * mix(vec3(0.50, 0.62, 0.98), vec3(1.0, 0.985, 0.95), smoothstep(0.08, 0.75, key));
    vec3 tone = body * (0.15 + 1.0 * key) * pow(vec3(ao), vec3(1.15, 1.0, 0.72)) + seen * fres * (0.3 + 0.7 * ao);
    vec3 metal = vec3(1.0, 0.54, 0.12);
    vec3 leaf = metal * (0.16 + 0.85 * key * ao + 0.8 * seen) * (0.8 + 0.4 * valueNoise(own * 60.0));
    tone = mix(tone, leaf, gold);
    tone *= 1.0 + 0.16 * b.emphasis + 0.35 * b.crest;

    float d2 = dot(b.toLight, b.toLight);
    vec3 L = b.toLight / sqrt(d2);
    float facing = clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0);
    vec3 glow = albedo * uAccent * b.power * 2.6 * facing * b.seen * ao / (1.0 + 2.4 * d2);
    glow += uAccent * b.power * b.seen * 2.0 * pow(max(dot(normalize(b.n + fromScreen(wave)), normalize(L + b.view)), 0.0), 220.0) / (1.0 + d2);
    // The gold carries the light: it runs along the mends, and is brightest nearest to it.
    float run = 0.5 + 0.5 * sin(own.x * 9.0 + own.y * 7.0 - own.z * 8.0 - b.time * 2.2 + id);
    glow += metal * gold * (0.05 + b.power * 1.6 * (0.5 + 0.7 * run) / (1.0 + 0.7 * d2) + 1.8 * b.heat + 0.9 * b.selected * run);
    glow += albedo * uAccent * (b.joint.y * smoothstep(0.7, 0.95, no.x) * 1.1 + b.heat * 0.28);
    doorway(b, vec3(0.86, 0.80, 0.72), key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.006, noiseScale: 1.5, drift: [0.008, 0.006] },
    SHADING: { ambient: 0.05, fill: 0.24, mistFloor: 0.95, dimSelected: 0.36, grainAmount: 0.004, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 2.8 },
    DUST: { ambientCount: 130, fall: [0.004, 0.008], wander: 0.03, size: [1.3, 2.4], alpha: [0.10, 0.30], twinkle: 0.8 },
  },
  glsl: {
    // Red lacquer, deep and wet, the window's light lying across it, and drifts of gold dust sown over it by hand.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
      vec3 c = mix(vec3(0.085, 0.0045, 0.0036), vec3(0.185, 0.0115, 0.0075), smoothstep(-0.1, 1.0, a.uv.y + (a.n - 0.5) * 0.12));
      c += vec3(0.13, 0.0125, 0.0065) * exp(-dot(a.toCentre, a.toCentre) / 1.1);
      vec2 w = p - vec2(-0.55, 0.42);
      c += vec3(0.15, 0.038, 0.021) * exp(-dot(w, w) / 0.35);
      // The gold: long level clouds of it, thick along their lower edge.
      float vh = a.frag.y / max(a.uv.y, 1.0e-4), fine = vh / 900.0;
      float bank = 0.0;
      for (int i = 0; i < 3; i++) {
        float k = float(i), y = -0.36 + 0.40 * k + 0.05 * vnoise(vec2(p.x * 1.3 + k * 7.0, k)) + 0.03 * vnoise(vec2(p.x * 5.0 + k * 3.0, 2.0));
        float over = p.y - y, there = smoothstep(0.42, 0.72, vnoise(vec2(p.x * 0.9 + k * 13.0 + a.time * 0.004, k * 3.0)));
        bank += there * smoothstep(-0.004, 0.004, over) * exp(-max(over, 0.0) * 13.0);
      }
      // Two sieves, a fine and a coarse: a grain or none in every cell, round, each facing its own way.
      float grains = 0.0, shine = 0.0;
      for (int i = 0; i < 2; i++) {
        float size = (i == 0 ? 3.2 : 6.5) * fine, k = float(i) * 31.0;
        vec2 g = a.frag / size, cell = floor(g);
        if (hash12(cell + k) < 1.0 - (i == 0 ? 0.62 : 0.16) * bank - 0.002) continue;      // most cells are empty
        vec2 at = 0.3 + 0.4 * vec2(hash12(cell + 3.0 + k), hash12(cell + 11.0 + k));
        float r = 0.17 + 0.16 * hash12(cell + 23.0 + k), here = smoothstep(0.5 / size, -0.5 / size, length(g - cell - at) - r);
        shine = mix(shine, 0.45 + 0.75 * pow(0.5 + 0.5 * sin(hash12(cell + 7.0 + k) * 60.0 + a.time * 0.5 + p.x * 4.0), 3.0), here);
        grains = max(grains, here);
      }
      c += vec3(0.10, 0.034, 0.004) * bank;
      c = mix(c, vec3(0.85, 0.42, 0.085) * shine, grains * 0.85);
      float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
      return c * (1.0 - 0.45 * smoothstep(0.35, 0.95, v));
    }`,
    // A drop of molten gold: a bright skin, a darker foot, the window in it.
    light: /* glsl */ `
    float lightCover(LightIn l) {
      return l.part < 0.5 ? 0.45 * exp(-l.r * l.r * 5.5) * min(l.power, 1.4) : max(smoothstep(0.090, 0.078, l.r), 0.7 * exp(-l.r * l.r * 60.0)) * min(l.power, 1.0);
    }
    vec3 lightAt(LightIn l) {
      vec2 q = l.uv * 1.4 / 0.085;
      vec3 c = mix(uAccent, vec3(1.0, 0.97, 0.80), smoothstep(1.3, 0.1, length(q - vec2(-0.18, 0.25))));
      c = mix(c, vec3(1.0), smoothstep(0.32, 0.12, length(q - vec2(-0.32, 0.42))));
      return (l.part < 0.5 ? uAccent : c) * lightCover(l);
    }`,
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) {
      float a = smoothstep(1.0, 0.3, length(m.pc)) * m.alpha;
      return vec4(vec3(1.0, 0.70, 0.28) * a * (0.7 + 2.5 * m.warm), 1.0);
    }`,
  },
  paint,
  body: { kind: 'mesh', mesh: piece, round: 0.105, look: LOOK, door: 'round', echo: false },
};
