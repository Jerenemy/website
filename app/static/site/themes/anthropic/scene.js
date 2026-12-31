// THEME: anthropic, the world. Warm paper, clay and ink. Every block was pressed by hand from terracotta, so none is quite
// true: a thumb went in here, a corner came out blunter there. Most are dipped in a pale slip that has worn off the edges,
// and somebody has cut shapes out of coloured paper, laid them on, and drawn over them with a pen, not minding much whether
// the line meets the colour: a head with a thought going round in it, points joined up, an open hand, a sprig, arches.
// The light is a bead of the same clay, warm. The contract is static/home/src/theme.js ("THE BODY", "THE PAINT").

// ---------------------------------------------------------------- the drawings
// Eight squares, 100 units across each, y down. They are kept as how much there is of three things (red the ink, green and
// blue two cut shapes), so that the clay they lie on chooses the colours.
const CELL = 256, ACROSS = 4, ROWS = 2, TAU = Math.PI * 2;
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** What a hand does with a pen and with a pair of scissors: `ink` lines, `one` and `two` cut shapes. */
function hands(ink, one, two, roll) {
  const smooth = (points, closed) => { const out = [], n = points.length, at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]); for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 14; k++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = k / 14; out.push([0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t))); } out.push(at(closed ? 0 : n - 1)); return out; };
  /** A line: it presses and lifts, and never runs quite true. */
  const line = (points, w = 2.4, closed = false) => {
    const p = smooth(points, closed), f1 = roll() * 6, f2 = roll() * 6; ink.fillStyle = '#fff'; ink.beginPath();
    for (let i = 0; i < p.length - 1; i++) { const [x, y] = p[i], [u, v] = p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / 0.55)); for (let k = 0; k < n; k++) { const t = (i + k / n) / p.length, press = 0.80 + 0.22 * Math.sin(t * 9 + f1) + 0.10 * Math.sin(t * 31 + f2) + 0.08 * roll(); const X = x + (u - x) * k / n + 0.25 * Math.sin(t * 40 + f1), Y = y + (v - y) * k / n + 0.25 * Math.sin(t * 33 + f2), R = w / 2 * press; ink.moveTo(X + R, Y); ink.arc(X, Y, R, 0, TAU); } }
    ink.fill();     // (the whole line in one go; a fill for every dab is slow to open)
  };
  const cut = (g, points) => { g.fillStyle = '#fff'; g.beginPath(); smooth(points, true).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.fill(); };
  const dot = (x, y, r) => { ink.fillStyle = '#fff'; ink.beginPath(); for (let k = 0; k <= 16; k++) { const a = k / 16 * TAU, q = r * (0.9 + 0.2 * roll()); ink.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ink.fill(); };
  const round = (x, y, r, n = 7, rough = 0.16) => Array.from({ length: n }, (_, k) => { const a = k / n * TAU, q = r * (1 - rough + 2 * rough * roll()); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  return { line, cut, dot, round, ink, one, two, roll };
}
const HEAD = [[30, 88], [34, 72], [26, 62], [20, 58], [25, 50], [24, 36], [34, 20], [54, 13], [74, 22], [81, 42], [74, 60], [70, 72], [73, 88]];
const DRAWINGS = [
  // A head, and what goes round in it.
  ({ line, cut, one, two, round }) => { cut(one, [...HEAD.map(([x, y]) => [x + 3, y - 1]), [73, 104], [30, 104]]); line(HEAD, 2.6); cut(two, round(55, 38, 13)); line([[42, 40], [50, 28], [64, 30], [66, 44], [54, 50], [46, 42], [54, 32], [68, 36], [62, 50], [48, 48], [50, 36], [60, 38], [57, 45]], 1.9); },
  // Points, joined.
  ({ line, cut, dot, one, two, round }) => { const p = [[18, 66], [34, 30], [50, 56], [66, 20], [82, 48], [62, 80], [32, 84]]; cut(one, round(58, 48, 30, 8)); cut(two, round(28, 62, 15)); for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2], [5, 6], [6, 0], [2, 0], [1, 3]]) { const [x, y] = p[a], [u, v] = p[b]; line([[x, y], [(x + u) / 2 + (v - y) * 0.06, (y + v) / 2 - (u - x) * 0.06], [u, v]], 1.9); } p.forEach(([x, y], i) => dot(x, y, i === 2 ? 6 : 4.2)); },
  // An open hand.
  ({ ink, one, cut, two, line, round }) => { const parts = [[[42, 74], [22, 54]], [[40, 60], [34, 24]], [[50, 58], [50, 16]], [[60, 60], [66, 24]], [[66, 68], [81, 42]]]; const draw = (g, grow, c, dx = 0) => { g.strokeStyle = g.fillStyle = c; g.lineCap = 'round'; for (const [[x, y], [u, v]] of parts) { g.lineWidth = 11 + grow; g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo((x + u) / 2 + dx, (y + v) / 2 + 1, u + dx, v); g.stroke(); } g.beginPath(); g.ellipse(53 + dx, 74, 18 + grow / 2, 19 + grow / 2, 0, 0, TAU); g.fill(); g.fillRect(41 - grow / 2 + dx, 80, 24 + grow, 30); }; cut(two, round(56, 46, 34, 9)); draw(one, 1, '#fff', 2.5); draw(ink, 5, '#fff'); ink.globalCompositeOperation = 'destination-out'; draw(ink, 0, '#000'); ink.globalCompositeOperation = 'source-over'; line([[40, 78], [48, 72], [60, 74]], 1.5); line([[44, 88], [47, 78], [56, 68]], 1.5); },
  // A sprig.
  ({ line, cut, one, two }) => { line([[46, 94], [49, 70], [47, 46], [53, 14]], 2.5); [[48, 78, -1, 24], [49, 70, 1, 26], [48, 56, -1, 22], [48, 46, 1, 23], [49, 34, -1, 16], [51, 26, 1, 15]].forEach(([x, y, s, l], i) => { const leaf = [[x, y], [x + s * l * 0.45, y - l * 0.52], [x + s * l, y - l * 0.62], [x + s * l * 0.72, y - l * 0.12]]; cut(i % 2 ? one : two, leaf.map(([a, b]) => [a + 2, b + 1])); line(leaf, 1.7, true); }); },
  // One line that finds its way.
  ({ line, cut, one, two, round, dot }) => { cut(one, round(40, 42, 25, 8)); cut(two, round(68, 68, 17)); line([[10, 72], [24, 40], [48, 18], [62, 36], [44, 60], [26, 50], [36, 28], [60, 24], [78, 42], [66, 64], [46, 74], [52, 88], [74, 84], [90, 62]], 2.6); dot(10, 72, 4); dot(90, 62, 4); },
  // Hills, and a sun.
  ({ line, cut, one, two, round }) => { cut(two, round(64, 32, 15, 9, 0.05)); cut(one, [[-4, 70], [22, 48], [44, 62], [70, 50], [104, 74], [104, 106], [-4, 106]]); line(round(62, 30, 14, 9, 0.05), 2.1, true); line([[4, 68], [22, 47], [46, 63], [70, 49], [96, 70]], 2.6); line([[10, 82], [36, 72], [62, 84], [92, 80]], 2); line([[22, 92], [50, 90], [78, 94]], 1.7); },
  // Leaves of paper.
  ({ line, cut, one, two }) => { cut(one, [[24, 22], [68, 14], [80, 74], [36, 84]]); cut(two, [[36, 34], [58, 30], [62, 48], [40, 52]]); line([[24, 26], [66, 15], [79, 72], [35, 85]].flatMap((p, i, a) => [p, [(p[0] * 3 + a[(i + 1) % 4][0]) / 4, (p[1] * 3 + a[(i + 1) % 4][1]) / 4], [(p[0] + a[(i + 1) % 4][0] * 3) / 4, (p[1] + a[(i + 1) % 4][1] * 3) / 4]]), 2.4, true); for (const y of [38, 47, 56, 65]) line([[36 + (y - 38) * 0.2, y], [50, y - 3 + (y % 2)], [68 + (y - 38) * 0.16, y - 7]], 1.7); line([[84, 26], [90, 60], [84, 82], [48, 92]], 1.8); },
  // Arches, one on another.
  ({ line, cut, one, two }) => { cut(one, [[14, 88], [16, 56], [32, 42], [50, 56], [52, 88]]); cut(two, [[50, 88], [52, 60], [68, 48], [84, 60], [86, 88]]); cut(two, [[32, 46], [36, 22], [52, 12], [68, 24], [68, 46]]); for (const [x, y, w, h] of [[32, 88, 18, 44], [68, 88, 17, 40], [50, 44, 17, 32]]) { line([[x - w, y], [x - w, y - h * 0.55], [x, y - h], [x + w, y - h * 0.55], [x + w, y]], 2.4); line([[x - w * 0.5, y], [x - w * 0.5, y - h * 0.42], [x, y - h * 0.64], [x + w * 0.5, y - h * 0.42], [x + w * 0.5, y]], 1.8); } line([[8, 89], [50, 90], [94, 88]], 2.2); },
];
function paint() {
  const width = CELL * ACROSS, height = CELL * ROWS, [ink, one, two] = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = width; c.height = height; return c.getContext('2d', { willReadFrequently: true }); });
  DRAWINGS.forEach((draw, i) => { for (const g of [ink, one, two]) { g.save(); g.translate((i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 100, CELL / 100); } draw(hands(ink, one, two, dice(31 + i * 17))); for (const g of [ink, one, two]) g.restore(); });
  const from = [ink, one, two].map((g) => g.getImageData(0, 0, width, height).data), data = new Uint8Array(width * height * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = from[0][i + 3]; data[i + 1] = from[1][i + 3]; data[i + 2] = from[2][i + 3]; data[i + 3] = 255; }
  return { width, height, data };
}

// ---------------------------------------------------------------- the pressing
const rand = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233 + 1.3) * 43758.5453; return x - Math.floor(x); };
function pressed(kit, block) {
  const i = block.index, H = block.half.map((h, k) => h - (k ? 0.026 : 0.012)), any = (k) => rand(i, k) * 2 - 1;
  const r = Math.min(0.15, H[0] * 0.5), corner = Array.from({ length: 8 }, (_, k) => r * (0.75 + 0.5 * rand(i, 30 + k))), wave = [0, 1, 2, 3].map((k) => [any(k * 5) * 5, any(k * 5 + 1) * 5, any(k * 5 + 2) * 5, rand(i, k * 5 + 3) * TAU]);
  const thumbs = [0, 1, 2].map((k) => { const p = [any(60 + k) * H[0] * 0.7, any(63 + k) * 0.34, any(66 + k) * 0.34], x = k === 0 ? 0 : k; p[x] = Math.sign(any(70 + k)) * H[x]; return p; });
  // (Asked thousands of times while the page opens, so it makes nothing: no arrays, no closures.)
  const [hx, hy, hz] = H, lerp = (a, b, t) => a + (b - a) * t, clamp1 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), over = (v) => (v > 0 ? v : 0);
  const field = (p) => {
    const x = p[0], y = p[1], z = p[2], u = clamp1(0.5 + x / hx / 2), v = clamp1(0.5 + y / hy / 2), w = clamp1(0.5 + z / hz / 2);
    const c = Math.min(hx * 0.6, lerp(lerp(lerp(corner[0], corner[1], u), lerp(corner[2], corner[3], u), v), lerp(lerp(corner[4], corner[5], u), lerp(corner[6], corner[7], u), v), w));
    const dx = Math.abs(x) - hx + c, dy = Math.abs(y) - hy + c, dz = Math.abs(z) - hz + c; let out = 0;
    for (let k = 0; k < 4; k++) { const q = wave[k]; out += 0.0042 * (1 + Math.sin(q[0] * x + q[1] * y + q[2] * z + q[3])); }
    for (let k = 0; k < 3; k++) { const t = thumbs[k], far = (x - t[0]) ** 2 + (y - t[1]) ** 2 + (z - t[2]) ** 2; if (far < 0.25) out += 0.018 * Math.exp(-far / 0.03); }
    return Math.sqrt(over(dx) ** 2 + over(dy) ** 2 + over(dz) ** 2) + Math.min(Math.max(dx, dy, dz), 0) - c + out;
  };
  kit.carve({ half: H, field, r, seg: 4, grid: 9 });
  kit.tenon({ deep: 0.115, long: 0.04, part: [1, 0, 0, 0] });
}

// ---------------------------------------------------------------- the clay
const LOOK = /* glsl */ `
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
  uniform sampler2D uPaint;
  // How much ink, and of each shape, there is here (the texture hands colours back as light, so that is undone).
  vec3 drawn(float cell, vec2 uv) {
    vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), size = vec2(4.0, 2.0);
    #define TAP(o) texture2D(uPaint, (at + clamp(uv + o, 0.01, 0.99)) / size).rgb
    #ifdef LITE
    vec3 c = TAP(vec2(0.0));
    #else
    vec2 x = clamp(dFdx(uv), -0.02, 0.02) * 0.25, y = clamp(dFdy(uv), -0.02, 0.02) * 0.25;
    vec3 c = 0.25 * (TAP(x + y) + TAP(x - y) + TAP(y - x) + TAP(-x - y));
    #endif
    return pow(c, vec3(0.4545));
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
    vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
    float id = b.block, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox), px = 0.7 * length(fwidth(b.box)), d2 = dot(b.toLight, b.toLight);
    const vec3 CLAY = vec3(0.60, 0.185, 0.092), KRAFT = vec3(0.66, 0.37, 0.205), IVORY = vec3(0.86, 0.80, 0.70), INK = vec3(0.022, 0.019, 0.017);
    if (b.part.x > 0.5) return Lit(CLAY * 0.35 * (0.2 + key) * ao, CLAY * uAccent * (b.joint.x * 1.2 + b.heat * 0.4 + b.power * b.seen / (1.0 + 2.4 * d2)));
    float h = hash12(vec2(id, 3.0)), kind = mod(id, 3.0);
    // the clay under it all
    vec3 grit = valueNoise3(own * vec3(15.0) + id * 7.0);
    float speck = hash13(floor(own * 105.0 + id)), cloud = valueNoise(own * 3.1 + id * 5.0);
    vec3 clay = CLAY * (0.82 + 0.26 * cloud + 0.14 * grit.x);
    vec3 slip = kind < 1.5 ? IVORY : KRAFT; 
    bool top = an.y > an.x && an.y > an.z, end = !top && an.x > an.z;
    vec2 uv = top ? own.xz : vec2(end ? sign(no.x) * own.z : -sign(no.z) * own.x, -own.y), size = top ? ext.xz : vec2(end ? ext.z : ext.x, ext.y);
    vec3 e = ext - abs(own) + an * 9.0; float edge = min(min(e.x, e.y), e.z);
    float worn = smoothstep(0.035, 0.085, edge + 0.045 * (cloud - 0.5) + 0.030 * (grit.y - 0.5));
    bool bare = kind > 0.5 && kind < 1.5 && !top;
    vec3 ground = bare ? clay : mix(clay, slip * (0.93 + 0.12 * cloud), worn * (0.93 + 0.07 * grit.z));
    vec3 one = bare ? IVORY : h < 0.45 ? CLAY : h < 0.65 ? vec3(0.20, 0.28, 0.115) : h < 0.85 ? vec3(0.15, 0.32, 0.56) : vec3(0.62, 0.37, 0.05), two = bare ? KRAFT : h < 0.65 ? KRAFT * 1.05 : vec3(0.60, 0.20, 0.10);
    if (!(top && b.isStep > 0.5)) {
      vec2 q = uv / (2.0 * size) + 0.5; q = (q - 0.5) * 1.10 + 0.5;
      vec3 p = drawn(mod(id * 3.0 + (end ? 4.0 : 0.0) + (top ? 6.0 : 0.0), 8.0), q);
      ground = mix(ground, one, p.g * (0.88 + 0.12 * grit.x)); ground = mix(ground, two, p.b * (0.88 + 0.12 * grit.y)); ground = mix(ground, INK, p.r * (0.80 + 0.2 * smoothstep(0.2, 0.6, grit.x)));
    } else {
      float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.010 * (grit.x - 0.5);
      ground = mix(ground, INK, smoothstep(px, -px, d) * 0.96);
    }
    ground *= 1.0 - 0.30 * step(0.972, speck);
    vec3 n = normalize(b.n + 0.10 * (grit - 0.5) * (1.0 - an));
    key = keyTone(n);
    vec3 warm = mix(pow(ground + 0.02, vec3(0.25)) * vec3(1.05, 0.98, 0.90), vec3(1.0), smoothstep(0.1, 0.7, key));
    vec3 tone = ground * warm * (0.20 + 0.95 * key) * pow(vec3(ao), vec3(0.85, 1.0, 1.1));
    vec3 L = b.toLight / sqrt(d2);
    vec3 glow = ground * (uAccent * 0.8 + vec3(0.30, 0.20, 0.07)) * b.power * 1.25 * clamp(0.15 + 0.85 * dot(n, L), 0.0, 1.0) * b.seen * ao / (1.0 + 2.4 * d2) + ground * uAccent * b.heat * 0.4;
    doorway(b, clay, key, tone, glow);
    return Lit(tone * (1.0 + 0.12 * b.emphasis + 0.25 * b.crest), glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.006, noiseScale: 1.4, drift: [0.004, 0.003] },
    SHADING: { ambient: 0.06, fill: 0.26, mistFloor: 0.96, dimSelected: 0.28, grainAmount: 0.004, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 2.4 },
    DUST: { ambientCount: 50, alpha: [0.02, 0.05] },
  },
  glsl: {
    // Paper: its fibres, a little more light at the top left, and three great shapes cut from paper a shade darker, lying
    // on it, hardly there.
    air: /* glsl */ `
    float shape_(vec2 p, vec2 at, float r, float k) { p -= at; float a = atan(p.y, p.x); return length(p) - r * (1.0 + 0.16 * sin(a * 2.0 + k) + 0.10 * sin(a * 3.0 + k * 2.3) + 0.05 * sin(a * 5.0 + k * 0.7)); }
    vec3 airAt(AirIn a) {
      vec3 c = mix(vec3(0.735, 0.680, 0.585), vec3(0.855, 0.815, 0.735), smoothstep(-0.1, 1.0, a.uv.y + 0.12 * (a.n - 0.5) - 0.10 * a.uv.x));
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
      float px = 1.2 * a.uv.y / max(a.frag.y, 1.0), slow = a.time * 0.012;
      float one = shape_(p, vec2(0.50, 0.30), 0.34, 1.0 + slow), two = shape_(p, vec2(-0.56, -0.40), 0.36, 4.2 - slow), three = shape_(p, vec2(0.62, -0.46), 0.20, 2.6 + slow);
      c = mix(c, vec3(0.780, 0.700, 0.585), 0.62 * smoothstep(px, -px, one));
      c = mix(c, vec3(0.770, 0.610, 0.480), 0.42 * smoothstep(px, -px, two));
      c = mix(c, vec3(0.640, 0.660, 0.520), 0.40 * smoothstep(px, -px, three));
      float fibre = vnoise(a.frag * vec2(0.20, 0.55)) + vnoise(a.frag * vec2(0.6, 0.17) + 9.0);
      return c * (0.982 + 0.020 * fibre);
    }`,
    // A bead of clay, warm from within, set down on the paper.
    light: /* glsl */ `
    float lightCover(LightIn l) {
      float a = atan(l.uv.y, l.uv.x), r = l.r * (1.0 + 0.03 * sin(a * 2.0 + 1.0) + 0.02 * sin(a * 3.0));
      return l.part < 0.5 ? 0.42 * exp(-l.r * l.r * 7.0) * min(l.power, 1.4) : smoothstep(0.086, 0.079, r) * min(l.power, 1.0);
    }
    vec3 lightAt(LightIn l) {
      vec2 q = l.uv * 1.2 / 0.082;
      vec3 c = uAccent * mix(0.80, 1.0, smoothstep(1.0, -0.5, length(q - vec2(-0.3, 0.35))));
      c = mix(c, vec3(1.0, 0.80, 0.62), 0.75 * smoothstep(0.95, 0.0, length(q - vec2(-0.18, 0.22))));
      return (l.part < 0.5 ? uAccent : c) * lightCover(l);
    }`,
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) { return vec4(vec3(1.0, 0.9, 0.75) * smoothstep(1.0, 0.2, length(m.pc)) * m.alpha, 1.0); }`,
  },
  paint,
  body: { kind: 'mesh', mesh: pressed, round: 0.11, seat: 0.012, look: LOOK, door: 'round', echo: false },
};
