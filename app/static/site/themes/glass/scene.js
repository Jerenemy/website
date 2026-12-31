// THEME: glass, the world. Every block is a lantern of stained glass: painted, leaded, thick, with the day behind
// it. A pane is seen through to the pane on the far side, so the colours cross as the loop turns. A dark nave
// stands round them, its rose window far off and out of focus. The light is a flame, and the glass it passes
// blazes. The contract is static/home/src/theme.js ("THE BODY", "THE PAINT").

// ---------------------------------------------------------------- the windows
// Cartoons for twelve panels, drawn once: the glass in colour, and the lead that holds it as black. 0-8 the walls,
// three to a side of the loop; 9-11 the treads, a side each, clear in the middle for the glyph. 100 units across, y down.
const CELL = 384, ACROSS = 4, ROWS = 3, SOFT = 64, TALL = CELL * ROWS + SOFT, TAU = Math.PI * 2, LEAD = '#000';
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const RUBY = ['#d3122a', '#a80a24', '#ef3a2c', '#7f0a2c'], GOLD = ['#ffb21e', '#ff8a12', '#ffd563', '#f26a10'], BLUE = ['#1546d6', '#0c2a9e', '#2b7bf0', '#071a6c'],
  TEAL = ['#0b9c9a', '#12c0b0', '#067078', '#6fe0d0'], GREEN = ['#1c9a4a', '#0d6b38', '#5fc046', '#a6d84a'], VIOLET = ['#7a22c8', '#5214a0', '#a94be8', '#c986f5'], PEARL = ['#fdf6e6', '#e8f0ee', '#fbe0c0', '#dfe6f4'];
const SIDES = [{ field: BLUE, bloom: RUBY, spark: GOLD, leaf: TEAL }, { field: VIOLET, bloom: GOLD, spark: RUBY, leaf: GREEN }, { field: RUBY, bloom: PEARL, spark: GOLD, leaf: BLUE }];

function tools(g, roll) {
  const any = (set) => set[Math.floor(roll() * set.length)];
  /** A pane: its glass, and the lead round it. */
  const pane = (colour, path, lead = 2.1) => { g.beginPath(); path(); g.fillStyle = colour; g.fill(); g.strokeStyle = LEAD; g.lineWidth = lead; g.stroke(); };
  const poly = (colour, points, lead) => pane(colour, () => { points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); }, lead);
  const disc = (colour, x, y, r, lead) => pane(colour, () => g.arc(x, y, r, 0, TAU), lead);
  const petal = (colour, x, y, turn, from, to, wide, lead) => { g.save(); g.translate(x, y); g.rotate(turn); pane(colour, () => { const mid = from + (to - from) * 0.6; g.moveTo(from, 0); g.quadraticCurveTo(mid, -wide * 1.5, to, 0); g.quadraticCurveTo(mid, wide * 1.5, from, 0); }, lead); g.restore(); };
  const line = (points, w = 2.1) => { g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.strokeStyle = LEAD; g.lineWidth = w; g.stroke(); };
  /** The field behind a figure: quarries, no two of quite one colour. */
  const field = (set, n = 6, slant = 0.5) => { const s = 100 / n; for (let j = -1; j <= n * 2; j++) for (let i = -1; i <= n; i++) { const x = i * s + (j & 1) * s / 2, y = j * s * slant; poly(any(set), [[x, y - s * slant], [x + s / 2, y], [x, y + s * slant], [x - s / 2, y]], 1.5); } };
  /** Light that breaks from a point, ring on ring. */
  const rays = (x, y, set, n, turn = 0) => { for (let i = 0; i < n; i++) { const a = turn + i / n * TAU, b = turn + (i + 1) / n * TAU; poly(set[i % set.length], [[x, y], [x + 160 * Math.cos(a), y + 160 * Math.sin(a)], [x + 160 * Math.cos(b), y + 160 * Math.sin(b)]], 1.7); } };
  return { g, roll, any, pane, poly, disc, petal, line, field, rays };
}
const WINDOWS = [
  // A rose, wheel in wheel.
  ({ disc, petal, field }, c) => {
    field(c.field); disc(c.field[3], 50, 50, 41); for (let i = 0; i < 12; i++) petal(i % 2 ? c.bloom[0] : c.spark[0], 50, 50, i / 12 * TAU, 15, 40, 7);
    for (let i = 0; i < 12; i++) disc(i % 2 ? c.spark[2] : c.leaf[1], 50 + 36 * Math.cos((i + 0.5) / 12 * TAU), 50 + 36 * Math.sin((i + 0.5) / 12 * TAU), 3.6, 1.5);
    disc(c.bloom[2], 50, 50, 15.5); for (let i = 0; i < 6; i++) petal(c.spark[2], 50, 50, i / 6 * TAU, 4, 14, 3.4, 1.5); disc(c.spark[1], 50, 50, 4.4);
  },
  // Lilies, on long stems, under breaking light.
  ({ rays, petal, line, poly, disc, any }, c) => {
    rays(50, 6, [c.field[0], c.field[2], c.field[1], c.field[0], c.field[3]], 26, 0.1); disc(c.spark[2], 50, 6, 11); 
    for (const [x, y, s] of [[26, 46, 1], [52, 33, 1.12], [77, 50, 0.95]]) {
      line([[x, y], [x + (50 - x) * 0.14, 74], [x + (50 - x) * 0.2, 101]], 4); petal(any(c.leaf), x + (50 - x) * 0.18, 98, -1.0, 0, 34 * s, 5); petal(any(c.leaf), x + (50 - x) * 0.18, 98, -2.14, 0, 34 * s, 5);
      for (const [a, k, l] of [[-2.5, 0, 21], [-0.64, 0, 21], [-2.05, 2, 25], [-1.09, 2, 25], [-1.57, 1, 27]]) petal(c.bloom[k], x, y + 8, a, 0, l * s, 6 * s);
      poly(c.spark[0], [[x - 5, y + 5], [x + 5, y + 5], [x, y + 14]], 1.6);
    }
  },
  // A river down from the hills, the sun behind.
  ({ rays, poly, disc, pane, g }, c) => {
    rays(62, 36, [c.spark[2], c.spark[0], c.spark[3], c.spark[1]], 22); disc(c.bloom[2], 62, 36, 13);
    const hills = [[c.field[2], 48, 9, 0.4], [c.field[0], 58, 10, 2.0], [c.leaf[0], 70, 8, 3.6], [c.leaf[2], 82, 6, 5.0]];
    for (const [colour, y, h, k] of hills) pane(colour, () => { g.moveTo(-5, 110); g.lineTo(-5, y); for (let x = -5; x <= 105; x += 5) g.lineTo(x, y + h * Math.sin(x * 0.062 + k)); g.lineTo(105, 110); g.closePath(); });
    for (let k = 0; k < 4; k++) pane([PEARL[1], c.field[2], PEARL[3], TEAL[3]][k], () => { const w = 15 - k * 3.6; g.moveTo(60 - w * 0.3, 56); g.bezierCurveTo(30 - w, 66, 74 - w, 78, 40 - w * 1.4, 104); g.lineTo(40 + w * 1.4, 104); g.bezierCurveTo(74 + w, 78, 30 + w, 66, 60 + w * 0.3, 56); }, 1.6);
  },
  // Wings.
  ({ field, petal, disc, line, any }, c) => {
    field(c.field, 5, 0.6);
    for (const s of [0, 1]) { const m = (a) => (s ? Math.PI - a : a); for (const [a, l, w, k] of [[-0.85, 44, 14, 0], [0.6, 36, 13, 1]]) { petal(c.bloom[k], 50, 48, m(a), 2, l, w, 2.4); petal(c.spark[0], 50, 48, m(a), 10, l * 0.78, w * 0.55, 1.6); const x = 50 + Math.cos(m(a)) * l * 0.72, y = 48 + Math.sin(a) * l * 0.72; disc(any(c.leaf), x, y, 3.4, 1.5); } petal(c.spark[2], 50, 48, m(-0.12), 3, 26, 5, 1.6); line([[50, 36], [s ? 40 : 60, 18]], 1.6); }
    petal(c.leaf[2], 50, 48, 1.571, -14, 22, 4, 2);
  },
  // Scales, light at the head and deep at the foot.
  ({ disc }, c) => { const run = [c.spark[2], c.spark[0], c.spark[1], c.bloom[0], c.bloom[1], c.field[2], c.field[0], c.field[1], c.field[3], c.field[3], c.field[3]]; for (let j = 10; j >= 0; j--) for (let i = -1; i < 7; i++) disc(run[(j + (i * 7 + j * 3) % 2 + 11) % 11], i * 17 + (j & 1) * 8.5, j * 10 - 3, 10, 1.9); },
  // A star in a star.
  ({ poly, field, disc }, c) => {
    field(c.field, 7, 0.7); const star = (n, r, q, turn) => Array.from({ length: n * 2 }, (_, i) => { const a = turn + i / n * Math.PI, d = i % 2 ? q : r; return [50 + d * Math.cos(a), 50 + d * Math.sin(a)]; });
    const big = star(8, 46, 26, 0), small = star(8, 26, 14, Math.PI / 8);
    for (let i = 0; i < 16; i++) poly(i % 2 ? c.bloom[0] : c.bloom[1], [[50, 50], big[i], big[(i + 1) % 16]], 1.8);
    for (let i = 0; i < 16; i++) poly(i % 2 ? c.spark[0] : c.spark[2], [[50, 50], small[i], small[(i + 1) % 16]], 1.5); disc(c.leaf[1], 50, 50, 7);
  },
  // A tree in fruit.
  ({ rays, petal, disc, line, any, pane, g }, c) => {
    rays(50, 40, [c.field[0], c.field[1], c.field[2]], 21, 0.2); pane(c.leaf[2], () => g.ellipse(50, 106, 70, 18, 0, 0, TAU));
    for (const [x, y] of [[20, 40], [32, 22], [50, 14], [68, 22], [80, 40], [36, 46], [64, 46]]) { line([[50, 92], [50, 66], [(50 + x) / 2, (66 + y) / 2 + 4], [x, y]], 4.2); }
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 4.9 * Math.sqrt(i); petal(any(c.leaf), 50 + r * Math.cos(a) * 1.15, 37 + r * Math.sin(a) * 0.92, a + 0.5, -6, 7, 3.6, 1.4); }
    for (const [x, y] of [[24, 34], [40, 22], [60, 28], [76, 38], [48, 44], [34, 50], [66, 52]]) disc(any(c.spark), x, y, 4.6, 1.8);
  },
  // Tall lights with a circle over them.
  ({ field, pane, g, disc, petal, any, poly }, c) => {
    field(c.field, 8, 0.6);
    for (let i = 0; i < 3; i++) { const x = 18 + i * 32; pane(c.bloom[1], () => { g.moveTo(x - 13, 101); g.lineTo(x - 13, 46); g.quadraticCurveTo(x - 12, 32, x, 24); g.quadraticCurveTo(x + 12, 32, x + 13, 46); g.lineTo(x + 13, 101); }, 2.6); for (let k = 0; k < 5; k++) poly(any(k % 2 ? c.spark : c.bloom), [[x, 38 + k * 13], [x + 9, 46 + k * 13], [x, 54 + k * 13], [x - 9, 46 + k * 13]], 1.6); }
    for (const x of [34, 66]) { disc(c.spark[1], x, 13, 10); for (let i = 0; i < 4; i++) petal(c.spark[2], x, 13, i / 4 * TAU + 0.785, 1, 9, 3, 1.3); }
  },
  // A moon on water.
  ({ rays, disc, pane, g }, c) => {
    rays(40, 34, [c.field[3], c.field[1], c.field[0], c.field[1]], 25, 0.3); for (const [r, k] of [[27, c.field[2]], [20, c.leaf[3]]]) disc(k, 40, 34, r); disc(PEARL[0], 40, 34, 13);
    for (let j = 0; j < 6; j++) pane([c.leaf[0], c.field[2], c.leaf[2], c.field[0], c.leaf[1], c.field[1]][j], () => { const y = 60 + j * 7.4; g.moveTo(-5, 110); for (let x = -5; x <= 105; x += 3) g.lineTo(x, y + 3.2 * Math.sin(x * 0.13 + j * 1.9)); g.lineTo(105, 110); g.closePath(); }, 1.9);
    for (let j = 0; j < 5; j++) pane(PEARL[j % 4], () => g.ellipse(40 + 3 * Math.sin(j * 2.1), 65 + j * 7.4, 9 - j, 1.9, 0, 0, TAU), 1.3);
  },
];
/** A tread: a border of small lights round one clear quarry, for the glyph. */
const tread = ({ poly, disc, any, g }, c) => {
  g.fillStyle = PEARL[0]; g.fillRect(0, 0, 100, 100);
  for (let i = 0; i < 8; i++) for (let q = 0; q < 4; q++) { g.save(); g.translate(50, 50); g.rotate(q * Math.PI / 2); g.translate(-50, -50); poly((i + q) % 2 ? any(c.field) : any(c.bloom), [[i * 12.5, 0], [(i + 1) * 12.5, 0], [Math.min(86.5, (i + 1) * 12.5), 13.5], [Math.max(13.5, i * 12.5), 13.5]], 1.7); g.restore(); }
  for (const x of [8, 92]) for (const y of [8, 92]) disc(c.spark[0], x, y, 7.4);
};
function paint() {
  const width = CELL * ACROSS, height = TALL, canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.lineCap = g.lineJoin = 'round'; g.fillStyle = LEAD; g.fillRect(0, 0, width, height);
  for (let i = 0; i < 12; i++) {
    const t = tools(g, dice(913 + i * 57));
    g.save(); g.translate((i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 100, CELL / 100);
    if (i < 9) WINDOWS[i](t, SIDES[i % 3]); else tread(t, SIDES[i - 9]);
    g.restore();
  }
  // Under them the same twelve again, small and out of focus: the colour a pane's light has once the glass has scattered it. One look at
  // these is one look, where blurring the large ones would be many.
  const small = Object.assign(document.createElement('canvas'), { width: 18, height: 18 }), s = small.getContext('2d'); s.imageSmoothingQuality = g.imageSmoothingQuality = 'high';
  for (let i = 0; i < 12; i++) {
    const half = Object.assign(document.createElement('canvas'), { width: 72, height: 72 }), h = half.getContext('2d'); h.imageSmoothingQuality = 'high';
    h.drawImage(canvas, (i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL, CELL, CELL, 0, 0, 72, 72); s.drawImage(half, 0, 0, 18, 18);
    g.drawImage(small, 0, 0, 18, 18, i * SOFT, CELL * ROWS, SOFT, SOFT);
  }
  return { width, height, data: new Uint8Array(g.getImageData(0, 0, width, height).data.buffer) };
}

// ---------------------------------------------------------------- the frames
/** The glass, and a bar of lead along each of the twelve edges, a bead of solder at the corners. */
function box(kit, block) {
  const [h, up, across] = block.half, w = 0.034, half = [h - 0.004, up, across], side = block.side;
  kit.box({ at: [0, 0, 0], half: half.map((v) => v - 0.022), r: 0.006, seg: 1, part: [0, side, 0, 0] });
  for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const at = [0, 0, 0], size = [w, w, w], [j, k] = [(axis + 1) % 3, (axis + 2) % 3];
    at[j] = s * (half[j] - w); at[k] = t * (half[k] - w); size[axis] = half[axis];
    kit.box({ at, half: size, r: 0.022, seg: 2, part: [1, side, 0, 0] });
  }
}

// ---------------------------------------------------------------- the glass, and what comes through it
const LOOK = /* glsl */ `
  uniform sampler2D uPaint;
  vec3 windowAt(float cell, vec2 uv, vec2 soft) {
    vec2 at = vec2(mod(cell, ${ACROSS}.0), floor(cell / ${ACROSS}.0)), grid = vec2(${ACROSS}.0, ${ROWS}.0);
    #define TAP(o) texture2D(uPaint, (at + clamp(uv + (o) * soft, 0.004, 0.996)) / grid * vec2(1.0, ${(CELL * ROWS / TALL).toFixed(6)})).rgb
    return 0.25 * (TAP(vec2(1.0, 0.4)) + TAP(vec2(-0.4, 1.0)) + TAP(vec2(-1.0, -0.4)) + TAP(vec2(0.4, -1.0)));
  }
  /** The same window as the light has it that the glass scattered: colour, and hardly a shape. */
  vec3 softWindow(float cell, vec2 uv) { return texture2D(uPaint, vec2((cell * ${SOFT}.0 + 2.0 + clamp(uv.x, 0.0, 1.0) * ${SOFT - 4}.0) / ${CELL * ACROSS}.0, (${CELL * ROWS + 2}.0 + clamp(uv.y, 0.0, 1.0) * ${SOFT - 4}.0) / ${TALL}.0)).rgb; }
  /** The panel a face carries (z), and where on it a point is: the block's own axes. */
  vec3 panelOf(vec3 p, vec3 n, vec3 ext, float id, float side, float isStep) {
    vec3 a = abs(n);
    if (a.y > a.x && a.y > a.z) return vec3(p.xz / (2.0 * ext.xz) + 0.5, isStep > 0.5 || n.y < 0.0 ? 9.0 + side : side);
    bool end = a.x > a.z;
    return vec3(end ? 0.5 + sign(n.x) * p.z / (2.0 * ext.z) : 0.5 - sign(n.z) * p.x / (2.0 * ext.x), 0.5 - p.y / (2.0 * ext.y), side + 3.0 * mod(id + (end ? 1.0 : 0.0) + (n.x + n.z < 0.0 ? 1.0 : 0.0), 3.0));
  }
  vec3 panelAt(vec3 p, vec3 n, vec3 ext, float id, float side, float isStep, vec2 soft) { vec3 w = panelOf(p, n, ext, id, side, isStep); return windowAt(w.z, w.xy, soft); }
  vec3 softPanel(vec3 p, vec3 n, vec3 ext, float id, float side, float isStep) { vec3 w = panelOf(p, n, ext, id, side, isStep); return softWindow(w.z, w.xy); }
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
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    #define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox);
    float id = b.block, side = b.part.y;
    float key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
    float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2), H = normalize(uKeyDir + b.view);
    // How the day stands behind this block: the nave's light moves, slowly, as clouds do.
    float day = 0.86 + 0.20 * sin(b.time * 0.23 + id * 1.7) + 0.10 * sin(b.time * 0.61 + id * 4.1);
    float flame = b.power * (2.3 / (1.0 + 1.5 * d2) + 0.5 * b.selected) + 1.5 * b.heat + 0.8 * (b.joint.x + b.joint.y) * exp(-2.5 * (ext.x - abs(own.x)));
    vec3 tone, glow;
    if (b.part.x > 0.5) {
      // Lead: dull, soft, handled bright along its back; it takes a little colour from the glass beside it.
      float worn = valueNoise(own * 22.0 + id * 3.0);
      vec3 near = softPanel(own * 0.86, no, ext, id, side, b.isStep);
      tone = vec3(0.075, 0.078, 0.086) * (0.25 + 1.25 * key) * (0.6 + 0.7 * worn) * ao + vec3(0.55, 0.52, 0.46) * pow(max(dot(b.n, H), 0.0), 26.0) * (0.35 + 0.5 * worn) + near * (0.050 + 0.10 * key);
      glow = (vec3(0.07) + near * 0.22) * uAccent * flame * clamp(0.3 + 0.7 * dot(b.n, L), 0.0, 1.0) * 1.6;
      doorway(b, vec3(0.3), key, tone, glow);
      return Lit(tone, glow);
    }
    // Blown and rolled by hand: every pane bends what is seen through it.
    vec3 p = own * 6.0 + id * 7.0, wave = valueNoise3(p) - 0.5;
    vec3 fine = valueNoise3(p * 4.3) - 0.5;
    vec2 px = vec2(length(fwidth(own)) * 0.3);
    vec3 front = panelAt(own + wave * 0.012 * (1.0 - abs(no)), no, ext, id, side, b.isStep, px);
    float glass = smoothstep(0.004, 0.05, dot(front, vec3(0.4, 0.4, 0.2)));
    // Through to the far side: in, across the hollow, and out by the pane it meets there.
    vec3 V = OWN(b.view), r = normalize(-V + (wave * 0.16 + fine * 0.05)), wall = (sign(r) * ext - own) / (abs(r) + 1.0e-4) * sign(r);
    float t = min(wall.x, min(wall.y, wall.z));
    vec3 q = own + r * t, nq = -sign(r) * step(wall, vec3(t + 1.0e-4));
    // What the far pane lets in, scattered on its way over: soft lights of its colours, no line of its drawing.
    vec3 far = softPanel(q, nq, ext, id, side, b.isStep), halo = softPanel(own, no, ext, id, side, b.isStep);
    // Behind that pane, the day: bright where the clerestory is, and coloured by whatever of the nave lies that way; or, at an end that
    // meets the next block, that one's glass.
    float sky = 0.66 + 0.40 * smoothstep(-0.7, 0.5, dot(OWN(uKeyDir), r)) + 0.35 * exp(-3.0 * dot(q.xz / ext.xz, q.xz / ext.xz));
    vec3 out_ = b.travel * r.x + b.up * r.y + across * r.z, day_ = vec3(sky * day) + airThatWay(toScreen(turn(texel(SLOT, 1), out_))) * 1.5;
    float home = abs(nq.x) > 0.5 ? (nq.x < 0.0 ? near0.w : near1.w) : 0.0;
    if (home > 0.0) day_ = mix(day_, softWindow(side + 3.0 * mod(id + 2.0, 3.0), vec2(0.5 + q.z / (2.0 * ext.z), 0.5 - q.y / (2.0 * ext.y))) * 1.35 + 0.16, 0.8 * home);
    // (A clear quarry lets less of the far side's colour through: the glyph on it must be read.)
    float clear_ = b.isStep > 0.5 && no.y > 0.7 ? smoothstep(0.5, 0.9, min(front.r, min(front.g, front.b))) : 0.0;
    vec3 seen = mix(vec3(0.36), pow(far, vec3(0.8)) * 1.45 + 0.10, 0.76 - 0.42 * clear_) * day_;
    // A pale quarry shows the far side's colours best, as washes; they are held to one brightness there, which the glyph needs.
    vec3 wash = far * sqrt(far) + 0.035; wash /= dot(wash, vec3(0.32, 0.44, 0.24)); seen = mix(seen, dot(seen, vec3(0.32, 0.44, 0.24)) * mix(vec3(1.0), min(wash, vec3(2.4)), 0.80), clear_);
    // The far frame is lead as well: a soft dark bar where two far panes meet, which slides behind the near ones as the block turns.
    vec3 bar = ext - abs(q) + abs(nq) * 9.0; seen *= mix(0.42, 1.0, smoothstep(0.02, 0.17, min(bar.x, min(bar.y, bar.z))));
    // Seeds and reams in the glass, and the paint a glazier shaded it with toward the lead.
    float seed = smoothstep(0.80, 0.86, valueNoise(own * 46.0 + id * 9.0)) * 0.30, ream = 0.84 + 0.36 * valueNoise(vec3(own.x * 3.0, own.y * 17.0, own.z * 3.0) + id);
    float face = mix(0.42, 1.0, smoothstep(0.02, 0.85, key));                    // the three families, kept apart
    vec3 dyed = front * (0.45 + 0.9 * front);
    // How much light comes is told apart from its colour: a red shape behind blue glass is dark blue there, a pale one a hot, paler blue.
    float comes = dot(seen, vec3(0.32, 0.44, 0.24)), hot = smoothstep(0.42, 1.15, comes * ream * (0.82 + 0.5 * wave.z + 0.5 * fine.x)) * (1.0 - clear_);
    vec3 own_light = dyed * mix(vec3(comes), seen, 0.45 + 0.50 * clear_);
    tone = (own_light * mix(1.30 + 1.75 * hot, 1.62, clear_) + sqrt(front) * front * hot * 0.62) * ream * face * mix(0.55, 1.0, ao) + front * seed * 0.3;
    // Some of it never comes straight out: it goes about in the thickness of the pane, and shows where the glass is thin or ends, along its frame.
    vec3 rim = ext - 0.05 - abs(own) + abs(no); float thin = exp(-9.0 * max(min(rim.x, min(rim.y, rim.z)), 0.0));
    vec3 held = (halo * 0.72 + front * 0.28) * (0.16 + 0.55 * thin + 0.16 * day) * face; tone += held * (0.35 + 0.65 * glass) * (1.0 - 0.55 * clear_);
    // Every quarry is a cushion of its own: lit along the edge toward the key, deep along the other.
    vec2 fall = vec2(dFdx(glass), dFdy(glass)); float edge_ = clamp(dot(fall, vec2(0.55, -0.83)), -1.0, 1.0); tone *= 1.0 + 0.55 * edge_ * glass;
    glow = dyed * (vec3(1.0, 0.86, 0.66) * 0.55 + uAccent * 0.7) * flame * (0.75 + 0.5 * ream) * (0.55 + 0.6 * exp(-dot(own, own) * 1.6)) + front * uAccent * seed * flame;
    // The flame itself, behind or beside: a blot of its light, wide as the glass makes it.
    vec3 lamp = lampOwn.xyz - b.box; float ahead = max(dot(lamp, out_), 0.0); vec3 miss = lamp - out_ * ahead; glow += dyed * uAccent * b.power * exp(-5.0 * dot(miss, miss)) * smoothstep(0.0, 0.4, ahead) * 1.4 + held * uAccent * flame * (0.30 + 0.9 * thin);
    // The work's glyph: grisaille, black paint fired onto the clear quarry, with a thread of gold stain round it.
    if (b.isStep > 0.5 && no.y > 0.7) {
      float w = 0.7 * length(fwidth(b.box)), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel));
      float mark = smoothstep(w, -w, d), halo = smoothstep(0.030 + w, 0.030 - w, d);
      vec3 stain = mix(vec3(1.0), vec3(1.0, 0.62, 0.10), halo);
      tone *= stain * (1.0 - 0.975 * mark); glow *= stain * (1.0 - 0.96 * mark);
    }
    // Lead between the panes: round, dull.
    vec3 bled = halo * (0.055 + 0.16 * hot) * day * face;                         // (light that spills over a thin line of it)
    tone = mix(bled + vec3(0.020, 0.021, 0.024) * (0.4 + key) + vec3(0.10) * pow(max(dot(b.n, H), 0.0), 20.0), tone, glass);
    glow = mix((vec3(0.02) + halo * 0.16) * uAccent * flame, glow, glass);
    // The skin: a long pale window lying in it, broken by its waves.
    vec3 N = normalize(toScreen(b.n + fromScreen(vec3(wave.xy * 0.16 + fine.xy * 0.10, 0.0)) * glass)), W = toScreen(b.view), R = reflect(-W, N);
    vec2 at = R.xy / max(R.z + 0.35, 0.1) - vec2(-0.50, 0.62) + b.screen * 0.06;
    float lancet = smoothstep(0.16, 0.10, abs(at.x)) * smoothstep(0.55, 0.42, abs(at.y));
    tone += vec3(0.72, 0.80, 1.0) * (0.34 * lancet + 0.03) * (0.35 + 0.65 * glass) * ao;
    tone *= 1.0 + 0.30 * b.emphasis + 0.6 * b.crest;
    glow += uAccent * b.power * b.seen * 1.4 * pow(max(dot(normalize(b.n + fine * 0.12), normalize(L + b.view)), 0.0), 160.0) / (1.0 + d2);
    doorway(b, front * 0.6 + 0.1, key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.012, noiseScale: 1.4, drift: [0.010, 0.006] },
    SHADING: { ambient: 0.05, fill: 0.2, mistFloor: 0.95, dimSelected: 0.45, grainAmount: 0.006, doorWidth: 0.28 },
    LANTERN: { haloSize: 3.8, haloGain: 0.5 },
    DUST: { ambientCount: 260, fall: [0.003, 0.007], wander: 0.04, size: [1.0, 2.0], alpha: [0.03, 0.16], twinkle: 0.6 },
  },
  glsl: {
    // The nave: dark stone, a rose window far down it and out of focus, and its colours falling through the dust.
    air: /* glsl */ `
    // Ruby, sapphire, amber, violet, sea green, sapphire again: a cathedral's six, never a muddy one between.
    vec3 jewel(float k) {
      k = floor(fract(k) * 6.0);
      return k < 0.5 ? vec3(1.0, 0.05, 0.10) : k < 1.5 ? vec3(0.06, 0.20, 1.25) : k < 2.5 ? vec3(1.05, 0.46, 0.05) : k < 3.5 ? vec3(0.46, 0.10, 1.10) : k < 4.5 ? vec3(0.03, 0.62, 0.58) : vec3(0.10, 0.34, 1.35);
    }
    // The rose by its rings: r from its centre in its own radii, soft: how far out of focus.
    vec3 rose(vec2 q, float soft) {
      float r = length(q), a = atan(q.y, q.x) / 6.28318;
      vec3 c = vec3(0.0);
      if (r > 1.35) return c;
      for (int i = 0; i < 4; i++) {
        float k = float(i), n = i == 0 ? 6.0 : 12.0 * (i == 3 ? 2.0 : 1.0), at = i == 0 ? 0.13 : 0.20 + 0.235 * k, tall = i == 0 ? 0.09 : i == 3 ? 0.075 : 0.10;
        float turn = a * n + (mod(k, 2.0) < 0.5 ? 0.0 : 0.5), cell = floor(turn + 0.5), arc = (turn - cell) * 6.28318 * at / n;
        vec2 e = vec2(arc / (2.5 * at / n + 0.001), (r - at) / tall);
        float light = smoothstep(1.0 + soft / tall * 0.9, 1.0 - soft / tall * 0.9, length(e));
        c += light * jewel((mod(cell, 2.0) + 2.0 * mod(k, 2.0) + 0.5) / 6.0 + (i == 3 ? 0.67 : 0.0)) * (1.15 - 0.14 * k);
      }
      float hub = smoothstep(0.05 + soft, 0.05 - soft, r);
      return c + vec3(1.0, 0.75, 0.35) * hub;
    }
    vec3 airAt(AirIn a) {
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
      vec3 c = mix(vec3(0.0085, 0.0075, 0.0130), vec3(0.0030, 0.0030, 0.0075), smoothstep(0.0, 0.9, a.uv.y));
      // Clustered shafts and the ribs that spring from them, barely there.
      float bay = abs(fract(a.toCentre.x * 0.62 + 0.5) - 0.5), pier = smoothstep(0.10, 0.02, bay);
      c += vec3(0.0060, 0.0052, 0.0068) * pier * smoothstep(0.35, 0.9, abs(a.toCentre.x)) * (0.5 + 0.5 * a.n) * (0.7 + 0.3 * sin(bay * 190.0));
      // The rose itself, behind the monument.
      vec2 q = a.toCentre / 1.28;
      vec3 wheel = rose(q, 0.030);
      c += wheel * vec3(0.040, 0.038, 0.047) * (0.75 + 0.5 * a.n);
      c += vec3(0.020, 0.013, 0.036) * exp(-dot(a.toCentre, a.toCentre) / 1.5);
      // The beams: the wheel's own colours carried down and to the right, wide and faint.
      vec2 dir = normalize(vec2(0.62, -0.78));
      float along = dot(a.toCentre, dir), off = dot(a.toCentre, vec2(-dir.y, dir.x));
      float spread = off / (1.0 + 0.32 * max(along, 0.0)), dust = 0.45 + 0.9 * a.n;
      vec3 beam = vec3(0.0);
      for (int i = 0; i < 6; i++) { float k = float(i), at = -0.95 + 0.38 * k; beam += jewel(k * 0.23 + 0.08) * exp(-pow((spread - at) / 0.13, 2.0)) * (0.7 + 0.3 * sin(a.time * 0.17 + k * 2.0)); }
      c += beam * 0.021 * dust * smoothstep(-0.3, 0.9, along) * exp(-max(along - 0.8, 0.0) * 0.55);
      float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
      return c * (1.0 - 0.55 * smoothstep(0.4, 0.95, v));
    }`,
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) {
      float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
      vec3 c = 0.55 + 0.45 * cos(6.28318 * (m.seed.x + vec3(0.0, 0.33, 0.67)));
      return vec4((mix(c, vec3(1.0), 0.35) + uAccent * m.warm * 3.0) * a, 1.0);
    }`,
  },
  paint,
  body: { kind: 'mesh', mesh: box, round: 0.022, clear: true, look: LOOK, door: 'round', echo: false },
};
