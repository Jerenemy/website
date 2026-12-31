// THEME: lantern, the world. A string of paper lanterns let out over a river at nightfall: dark frames, mulberry
// paper, a candle in each, and ink pictures that the candle throws into shadow. Others have been let go: they rise
// over the hills and drift down the water. The light is a firefly. The contract is static/home/src/theme.js
// ("THE BODY", "THE PAINT").

// ---------------------------------------------------------------- the pictures on the paper
// Twelve squares, drawn once: ink in red (0 none, 255 black), lattice in green (wood, in front of the paper). Units: 100 across, y down.
const CELL = 320, ACROSS = 4, ROWS = 3, TAU = Math.PI * 2;
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function tools(g, roll) {
  const ink = (k = 1) => `rgba(255,0,0,${k})`;
  const line = (points, w, k = 1) => { g.strokeStyle = ink(k); g.lineWidth = w; g.beginPath(); points.forEach((p, i) => { if (!i) return g.moveTo(...p); const q = points[i + 1]; return q ? g.quadraticCurveTo(...p, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) : g.lineTo(...p); }); g.stroke(); };
  /** A stroke that starts at one width and ends at another. */
  const bough = (points, from, to, k = 1) => { for (let i = 0; i < points.length - 1; i++) { const n = 12; for (let j = 0; j < n; j++) { const t = (i + j / n) / (points.length - 1), a = points[i], b = points[i + 1], u = j / n; g.fillStyle = ink(k); g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (from + (to - from) * t) / 2, 0, TAU); g.fill(); } } };
  const dot = (x, y, r, k = 1) => { g.fillStyle = ink(k); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const leaf = (x, y, turn, l, w, k = 1) => { g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = ink(k); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.4, -w, l, 0); g.quadraticCurveTo(l * 0.4, w, 0, 0); g.fill(); g.restore(); };
  const wood = (points, w = 2.2) => { g.strokeStyle = 'rgb(0,255,0)'; g.lineWidth = w; g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  return { g, roll, ink, line, bough, dot, leaf, wood };
}
const PICTURES = [
  // A pine bough.
  ({ bough, line, roll }) => {
    bough([[102, 22], [78, 30], [60, 26], [42, 38], [24, 36]], 7, 2); bough([[78, 30], [70, 46], [54, 56]], 4, 1.6); bough([[60, 26], [50, 16], [36, 14]], 3, 1.2);
    for (const [x, y, r] of [[24, 34, 14], [42, 34, 13], [56, 54, 14], [37, 12, 12], [72, 22, 13], [70, 46, 10]]) for (let i = 0; i < 34; i++) { const a = -Math.PI + Math.PI * roll() * 1.0 - 0.0, l = r * (0.7 + 0.4 * roll()); line([[x, y], [x + l * Math.cos(a) * 1.15, y + l * Math.sin(a) * 0.8]], 0.7, 0.9); }
  },
  // Autumn grass, and the moon.
  ({ line, leaf, dot, g, roll }) => {
    g.fillStyle = 'rgba(255,0,0,0.20)'; g.beginPath(); g.arc(64, 34, 19, 0, TAU); g.fill();
    for (let i = 0; i < 24; i++) { const x = -4 + i * 4.6 + 3 * roll(), h = 34 + 46 * roll(), bend = (roll() - 0.25) * 34; line([[x, 102], [x + bend * 0.15, 102 - h * 0.6], [x + bend, 102 - h]], 1.1 + roll(), 0.95); if (i % 3 === 0) for (let k = 0; k < 9; k++) leaf(x + bend - k * bend * 0.04, 102 - h + k * 2.2, (k % 2 ? 0.4 : 2.7) + 0.2 * roll(), 5, 1.2, 0.9); }
    for (let i = 0; i < 5; i++) dot(14 + 70 * roll(), 30 + 30 * roll(), 0.8, 0.8);
  },
  // Goldfish.
  ({ g, leaf, dot, line }) => {
    const fish = (x, y, s, turn, k) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); leaf(15, 0, Math.PI, 32, 11, k); for (const a of [2.5, 2.95, 3.4, 3.85]) leaf(-10, 0, a, 21, 4.6, k * 0.62); leaf(3, -5, -2.3, 11, 3.6, k * 0.6); leaf(4, 5, 2.2, 10, 3.2, k * 0.6); g.globalCompositeOperation = 'destination-out'; dot(10.5, -1.8, 1); g.restore(); };
    fish(58, 36, 1.35, -0.35, 1); fish(34, 68, 0.95, 0.5, 0.9);
    for (const [x, y, r] of [[82, 20, 2.4], [87, 13, 1.5], [20, 48, 1.8], [80, 70, 9], [74, 78, 6], [88, 80, 5]]) { g.strokeStyle = 'rgba(255,0,0,0.7)'; g.lineWidth = 0.9; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
    for (const x of [8, 14, 90]) line([[x, 102], [x + 4, 84], [x - 3, 70], [x + 2, 56]], 1.8, 0.8);
  },
  // Bamboo.
  ({ bough, leaf, g, roll }) => {
    for (const [x, w, k, lean] of [[22, 4, 0.4, 5], [76, 7, 1, -4], [58, 4.5, 0.75, 3]]) for (let i = 0; i < 6; i++) bough([[x + lean * i / 6, 101 - i * 18], [x + lean * (i + 1) / 6, 85 - i * 18]], w, w * 0.94, k);
    for (const [x, y, s, k] of [[76, 36, 1.2, 1], [58, 22, 1, 0.95], [60, 60, 1, 0.9], [24, 44, 0.9, 0.5], [80, 72, 1, 1]]) for (const a of [0.4, 0.9, 1.45, 2.1, 2.7, 3.1]) leaf(x, y, a + 0.25 * roll(), 21 * s, 3 * s, k);
  },
  // Maple.
  ({ g, bough, leaf, roll }) => {
    bough([[-3, 14], [22, 22], [46, 18], [70, 30], [92, 28]], 3.6, 1); bough([[22, 22], [36, 44], [34, 62]], 2, 0.9); bough([[70, 30], [74, 50]], 1.6, 0.8);
    for (const [x, y, s, k] of [[30, 36, 1, 1], [56, 28, 1.1, 0.95], [82, 36, 1, 1], [38, 66, 1.15, 0.9], [74, 60, 1, 0.8], [58, 82, 0.8, 0.45], [16, 82, 0.7, 0.35], [88, 88, 0.7, 0.4]]) { const t = roll() * TAU; for (const [a, l] of [[0, 14], [0.75, 12], [-0.75, 12], [1.5, 8.5], [-1.5, 8.5], [2.15, 5], [-2.15, 5]]) leaf(x, y, t + a, l * s, 2.6 * s, k); leaf(x, y, t + Math.PI, 8 * s, 0.6, k); }
  },
  // Geese over the hills.
  ({ g, line, ink }) => {
    for (const [y, h, k, f] of [[60, 14, 0.28, 0.05], [74, 11, 0.55, 0.075], [88, 7, 0.95, 0.06]]) { g.fillStyle = ink(k); g.beginPath(); g.moveTo(0, 101); for (let x = 0; x <= 100; x += 2) g.lineTo(x, y - h * Math.abs(Math.sin(x * f + y)) - 2 * Math.sin(x * 0.31 + y)); g.lineTo(100, 101); g.fill(); }
    for (const [x, y, s] of [[26, 20, 1.2], [38, 26, 1.1], [50, 33, 1], [40, 14, 1], [53, 19, 0.9], [66, 25, 0.85], [79, 32, 0.8]]) { line([[x - 7 * s, y - 2 * s], [x - 3 * s, y - 3.5 * s], [x, y]], 1.6 * s); line([[x, y], [x + 3 * s, y - 4.5 * s], [x + 8 * s, y - 4 * s]], 1.6 * s); line([[x - 2 * s, y + 1.4 * s], [x + 5 * s, y]], 1.8 * s); }
  },
  // A lattice of hemp leaves.
  ({ wood }) => { const s = 25, h = s * Math.sqrt(3) / 2; for (let j = -1; j < 6; j++) for (let i = -1; i < 6; i++) { const x = i * s + (j & 1) * s / 2, y = j * h; for (const [a, b, c] of [[[x, y], [x + s, y], [x + s / 2, y + h]], [[x, y], [x + s / 2, y + h], [x - s / 2, y + h]]]) { const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; wood([a, b, c, a], 1.7); for (const p of [a, b, c]) wood([p, m], 1.1); } } },
  // Squares in squares.
  ({ wood }) => { for (const x of [20, 40, 60, 80]) { wood([[x, 0], [x, 100]], 1.7); wood([[0, x], [100, x]], 1.7); } for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) wood([[i * 20 + 10, j * 20], [i * 20 + 20, j * 20 + 10], [i * 20 + 10, j * 20 + 20], [i * 20, j * 20 + 10], [i * 20 + 10, j * 20]], 1.1); },
  // Seven treasures: circle over circle.
  ({ g }) => { g.strokeStyle = 'rgb(0,255,0)'; g.lineWidth = 1.7; for (let j = -1; j < 7; j++) for (let i = -1; i < 7; i++) { g.beginPath(); g.arc(i * 20 + (j & 1) * 10, j * 10, 10 * Math.SQRT2 * 0.72, 0, TAU); g.stroke(); } },
];
function paint() {
  const width = CELL * ACROSS, height = CELL * ROWS, canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.lineCap = g.lineJoin = 'round';
  PICTURES.forEach((draw, i) => { g.save(); g.translate((i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 100, CELL / 100); draw(tools(g, dice(31 + i * 211))); g.restore(); });
  const data = new Uint8Array(g.getImageData(0, 0, width, height).data.buffer);
  for (let i = 0; i < data.length; i += 4) { data[i] = Math.round(data[i] * data[i + 3] / 255); data[i + 1] = Math.round(data[i + 1] * data[i + 3] / 255); data[i + 3] = 255; }
  return { width, height, data };
}

// ---------------------------------------------------------------- the frames
/** Paper stretched inside twelve sticks, a little proud of it, with a finial at each upper corner. */
function lantern(kit, block) {
  const [h, up, across] = block.half, half = [h - 0.012, up - 0.004, across - 0.004], w = 0.026;
  kit.box({ at: [0, 0, 0], half: half.map((v) => v - 0.034), r: 0.014, seg: 2, part: [0, block.side, 0, 0] });
  for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const at = [0, 0, 0], size = [w, w, w], [j, k] = [(axis + 1) % 3, (axis + 2) % 3];
    at[j] = s * (half[j] - w); at[k] = t * (half[k] - w); size[axis] = half[axis] + (axis === 1 ? 0.018 : 0);
    kit.box({ at, half: size, r: 0.010, seg: 2, part: [1, block.side, 0, 0] });
  }
}

const LOOK = /* glsl */ `
  uniform sampler2D uPaint;
  vec2 pictureAt(float cell, vec2 uv, float soft) {
    vec2 at = vec2(mod(cell, ${ACROSS}.0), floor(cell / ${ACROSS}.0)), grid = vec2(${ACROSS}.0, ${ROWS}.0);
    #define TAP(o) texture2D(uPaint, (at + clamp(uv + (o) * soft, 0.004, 0.996)) / grid).rg
    return sqrt(max(0.25 * (TAP(vec2(1.0, 0.4)) + TAP(vec2(-0.4, 1.0)) + TAP(vec2(-1.0, -0.4)) + TAP(vec2(0.4, -1.0))), 0.0));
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
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    #define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox), an = abs(no);
    float id = b.block, side = b.part.y, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
    float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2);
    // The candle: it leans, gutters, stands up again, each in its own time.
    float beat = b.time * (1.0 + 0.3 * hash12(vec2(id, 4.0))) + id * 9.0;
    float burn = 0.90 + 0.10 * sin(beat * 2.3) * sin(beat * 1.1) + 0.09 * (valueNoise(vec3(beat * 2.6, id, 0.5)) - 0.5) + 0.05 * (valueNoise(vec3(beat * 11.0, id, 1.5)) - 0.5);
    burn *= 0.92 + 0.28 * b.emphasis + 0.45 * b.crest + 0.30 * b.selected + 0.9 * b.heat;
    vec3 flameAt = vec3(0.02 * sin(beat * 1.7), -0.20 + 0.01 * sin(beat * 2.9), 0.02 * cos(beat * 1.3));
    vec3 tone, glow = vec3(0.0);
    if (b.part.x > 0.5) {
      // Lacquered cypress, near black, its arrises rubbed; the paper beside it warms it.
      float grain_ = valueNoise(own * vec3(5.0, 60.0, 60.0) + id * 5.0);
      vec3 stuff = mix(vec3(0.030, 0.014, 0.012), vec3(0.075, 0.030, 0.020), grain_);
      tone = stuff * (0.35 + 1.6 * key) * ao + vec3(0.30, 0.34, 0.55) * 0.18 * pow(max(dot(b.n, normalize(uKeyDir + b.view)), 0.0), 18.0) + vec3(1.0, 0.36, 0.10) * 0.030 * burn * mix(0.4, 1.0, key);
      glow = (stuff + 0.03) * uAccent * b.power * b.seen * 5.0 * clamp(0.2 + 0.8 * dot(b.n, L), 0.0, 1.0) / (1.0 + 3.0 * d2) + stuff * vec3(1.0, 0.5, 0.2) * b.heat * 2.0;
      doorway(b, vec3(0.6, 0.35, 0.18), key, tone, glow);
      return Lit(tone, glow);
    }
    // The paper: which sheet, and what is drawn on it.
    vec2 uv; float cell; bool lid = an.y > an.x && an.y > an.z;
    if (lid) { uv = own.xz / (2.0 * ext.xz) + 0.5; cell = b.isStep > 0.5 ? -1.0 : 6.0 + side; }
    else {
      bool end = an.x > an.z;
      uv = vec2(end ? 0.5 + sign(no.x) * own.z / (2.0 * ext.z) : 0.5 - sign(no.z) * own.x / (2.0 * ext.x), 0.5 - own.y / (2.0 * ext.y));
      cell = mod(id * 4.0 + (end ? 1.0 : 0.0) + floor(id / 9.0) * 2.0, 9.0);
    }
    vec2 seen = cell < -0.5 ? vec2(0.0) : pictureAt(cell, uv, length(fwidth(uv)) * 0.25 + 0.001);
    // Mulberry paper: long fibres every way, thick and thin.
    vec3 q = own * 9.0 + id * 11.0;
    float thick = 0.55 * valueNoise(q) + 0.45 * valueNoise(q * 2.7);
    float fibre = smoothstep(0.045, 0.0, abs(valueNoise(q * vec3(1.1, 1.4, 1.3) + 4.0) - 0.5)) + smoothstep(0.035, 0.0, abs(valueNoise(q * vec3(1.9, 1.3, 1.7) + 24.0) - 0.5));
    // Undyed, persimmon, rose; no two quite alike.
    float h = hash12(vec2(id, 8.0));
    vec3 dye = side < 0.5 ? mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.58, 0.22), h) : side < 1.5 ? mix(vec3(1.0, 0.30, 0.085), vec3(1.0, 0.42, 0.12), h) : mix(vec3(1.0, 0.36, 0.30), vec3(1.0, 0.50, 0.40), h);
    if (lid && b.isStep > 0.5) dye = mix(dye, vec3(1.0, 0.64, 0.27), 0.62);
    // The candle through it: brightest where it stands nearest, deeper in colour the further the light has come.
    vec3 from = own - flameAt;
    float near = 1.0 / (0.16 + dot(from, from) * 2.1), square = clamp(abs(dot(normalize(from), no)), 0.0, 1.0);
    float through = near * (0.35 + 0.65 * square) * 0.62;
    float family = mix(0.50, 1.0, smoothstep(0.05, 0.85, key)) * (lid ? 1.75 : 1.0);
    float light = burn * through * family * (1.06 - 0.30 * thick) * (1.0 - 0.13 * min(fibre, 1.0));
    vec3 lit = pow(dye, vec3(1.0 + 0.8 * smoothstep(1.2, 0.2, through))) * light * 1.75 + vec3(1.0, 0.80, 0.48) * 0.40 * pow(light, 2.4);
    // The frame's own shadow, soft at the paper's edge.
    vec3 room = (ext - 0.05 - abs(own)) + an * 9.0;
    lit *= mix(0.40, 1.0, smoothstep(0.0, 0.10, min(room.x, min(room.y, room.z))));
    vec3 night = vec3(0.06, 0.07, 0.16) * (0.10 + 0.55 * key) * (0.75 + 0.3 * thick) * ao;         // the paper's face, under the sky
    float ink = seen.x, wood = seen.y;
    if (b.isStep > 0.5 && no.y > 0.7) {
      // The work's glyph, in one loaded brush: the hairs part toward the end of a stroke.
      float w = 0.7 * length(fwidth(b.box)), dry = valueNoise(own * vec3(70.0, 1.0, 24.0) + id);
      float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.008 * (valueNoise(own * 30.0 + id) - 0.5);
      ink = smoothstep(w, -w, d) * (0.95 - 0.16 * smoothstep(0.62, 0.8, dry) * smoothstep(-0.05, -0.01, d));
    }
    tone = (lit + night * dye) * (1.0 - 0.955 * ink) * (1.0 - 0.97 * wood);
    // The firefly outside: its own green, on the paper it passes.
    glow = (dye * 0.6 + 0.2) * uAccent * b.power * b.seen * 1.3 * clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0) / (1.0 + 3.2 * d2) * (1.0 - 0.9 * max(ink, wood));
    if (b.joint.x + b.joint.y > 0.0) glow += dye * lit * (b.joint.x + b.joint.y) * 0.6 * smoothstep(0.7, 0.95, an.x);
    glow += lit * b.doorLight.w * b.selected * 0.8;
    doorway(b, vec3(0.9, 0.6, 0.3), key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.010, noiseScale: 1.8, drift: [0.012, 0.004] },
    SHADING: { ambient: 0.05, fill: 0.2, mistFloor: 0.95, dimSelected: 0.42, grainAmount: 0.006, doorWidth: 0.28 },
    LANTERN: { haloSize: 3.0, haloGain: 0.5, trailGain: 0.34 },
    DUST: { ambientCount: 90, fall: [-0.006, -0.014], wander: 0.05, size: [1.2, 2.2], alpha: [0.08, 0.30], twinkle: 0.9 },
  },
  glsl: {
    // The river: last light behind the hills, a young moon, stars, lanterns going up; and all of it again in the water.
    air: /* glsl */ `
    float ridge(float x, float k) { return vnoise(vec2(x * 2.1 + k * 17.0, k)) * 0.62 + vnoise(vec2(x * 5.3 + k * 9.0, k + 3.0)) * 0.27 + vnoise(vec2(x * 14.0 + k * 5.0, k + 6.0)) * 0.11; }
    // One flight of sky lanterns: a lattice of places drifting up, a lantern in some of them, each on its own breath.
    vec3 flight(vec2 p, float time, float size, float k, float line) {
      p.x += 0.02 * time * (0.4 + 0.2 * k) * 0.25;
      vec2 g = p / size; g.y -= time * 0.045 / (1.0 + 0.5 * k); g.x += 0.5 * mod(floor(g.y), 2.0);
      vec2 cell = floor(g); vec3 c = vec3(0.0);
      if (hash12(cell + k * 41.0) > 0.40) return c;
      vec2 at = 0.32 + 0.36 * vec2(hash12(cell + 5.0 + k), hash12(cell + 9.0 + k));
      at.x += 0.05 * sin(time * 0.35 + hash12(cell) * 40.0);
      vec2 q = (g - cell - at) / 0.105;
      // A paper bag of hot air, wider at the shoulder, a bright mouth.
      float half_ = mix(0.50, 0.74, smoothstep(-1.0, 0.45, q.y)) * sqrt(max(1.0 - pow(max(q.y - 0.35, 0.0) / 0.65, 2.0), 0.0));
      float px = 1.4 * line / size / 0.105, body = smoothstep(px, -px, abs(q.x) - half_) * smoothstep(-1.0 - px, -1.0 + px, q.y) * smoothstep(1.0 + px, 1.0 - px, q.y);
      float burn = 0.8 + 0.2 * sin(time * 1.7 + hash12(cell + 3.0) * 50.0);
      vec3 hot = mix(vec3(1.0, 0.24, 0.045), vec3(1.0, 0.66, 0.24), smoothstep(0.6, -1.0, q.y));
      return burn * (hot * body * mix(0.40, 1.2, smoothstep(0.8, -0.95, q.y)) + vec3(1.0, 0.30, 0.07) * 0.10 * exp(-dot(q, q) * 0.20) * smoothstep(4.0, 1.5, length(q)));
    }
    vec3 heaven(vec2 p, float horizon, float time, float n, float px) {
      float up = p.y - horizon;
      vec3 c = mix(vec3(0.150, 0.046, 0.074), vec3(0.046, 0.026, 0.092), smoothstep(0.0, 0.17, up));
      c = mix(c, vec3(0.0115, 0.0150, 0.056), smoothstep(0.10, 0.44, up));
      c = mix(c, vec3(0.0035, 0.0060, 0.0260), smoothstep(0.36, 0.85, up));
      c += vec3(0.20, 0.060, 0.022) * exp(-up * 15.0) * exp(-pow(p.x + 0.34, 2.0) * 2.2);
      // Long thin cloud.
      float bar = smoothstep(0.50, 0.80, vnoise(vec2(p.x * 1.5 + time * 0.006, p.y * 13.0)) * 0.7 + 0.3 * n);
      c = mix(c, c * 0.7 + vec3(0.050, 0.018, 0.034), bar * 0.6 * smoothstep(0.02, 0.10, up) * smoothstep(0.42, 0.18, up));
      vec2 s = p * 62.0, sc = floor(s); float mag = hash12(sc + 2.0);
      float star = smoothstep(0.92, 1.0, mag) * exp(-pow(length(s - sc - 0.2 - 0.6 * vec2(hash12(sc + 7.0), hash12(sc + 13.0))) * 11.0, 2.0));
      c += vec3(0.85, 0.90, 1.0) * star * 0.8 * (0.6 + 0.4 * sin(time * 1.3 + mag * 900.0)) * smoothstep(0.16, 0.42, up) * (1.0 - bar);
      // The moon, two days old.
      vec2 m = p - vec2(0.50, 0.33); float r = length(m), disc = smoothstep(0.034 + px, 0.034 - px, r), bite = smoothstep(0.033 - px, 0.033 + px, length(m - vec2(-0.012, 0.010)));
      c = mix(c, c + vec3(0.012, 0.014, 0.024), disc); c += vec3(1.0, 0.90, 0.72) * 0.85 * disc * bite + vec3(0.050, 0.044, 0.060) * exp(-r * r / 0.012);
      // Hills, each nearer one darker, the mist of the river lying at their feet.
      for (int i = 0; i < 3; i++) {
        float k = float(i), top = 0.150 - 0.046 * k; top *= ridge(p.x + 3.0 * k, k + 1.0) * 1.5;
        float in_ = smoothstep(px, -px, up - top);
        vec3 hill = mix(vec3(0.036, 0.017, 0.050), vec3(0.0045, 0.0045, 0.0150), k * 0.5);
        c = mix(c, hill + vec3(0.050, 0.020, 0.036) * (1.0 - 0.3 * k) * exp(-up * 34.0), in_);
      }
      return c;
    }
    vec3 airAt(AirIn a) {
      float vh = a.frag.y / max(a.uv.y, 1.0e-4), px = 1.0 / vh, horizon = -0.215;
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
      float down = horizon - p.y;
      vec3 c;
      if (down <= 0.0) {
        c = heaven(p, horizon, a.time, a.n, px);
        float clear_ = smoothstep(0.0, 0.10, -down);
        c += flight(p, a.time, 0.30, 0.0, px) * clear_ * 0.95 + flight(p + 0.37, a.time, 0.175, 1.0, px) * clear_ * 0.62 + flight(p + 0.81, a.time, 0.10, 2.0, px) * clear_ * 0.36;
      } else {
        // The water: the same sky turned over, broken by a slow swell that lengthens toward the eye.
        float far = 0.050 / (down + 0.012);
        vec2 w = vec2(p.x * far * 9.0, far * 42.0);
        float swell = vnoise(w * vec2(1.0, 1.0) + vec2(a.time * 0.10, a.time * 0.55)) - 0.5, chop = vnoise(w * vec2(2.7, 2.3) + vec2(-a.time * 0.22, a.time * 0.9)) - 0.5;
        float bend = (swell + 0.5 * chop);
        vec2 q = vec2(p.x + bend * 0.045 * down * 4.0, horizon + down * (1.0 + 0.4 * bend) + 0.004);
        c = heaven(q, horizon, a.time, a.n, px * 3.0) * vec3(0.62, 0.66, 0.80);
        c += (flight(q, a.time, 0.30, 0.0, px) * 0.55 + flight(q + 0.37, a.time, 0.175, 1.0, px) * 0.36) * smoothstep(0.02, 0.12, down);
        c += vec3(0.030, 0.034, 0.075) * smoothstep(0.16, 0.42, bend) * smoothstep(0.0, 0.06, down);
        // What the monument itself lets fall on it: a warm road, in pieces.
        float road = exp(-pow(a.toCentre.x / 0.62, 2.0)) * smoothstep(-0.18, 0.40, bend + 0.10) * smoothstep(0.0, 0.05, down);
        c += vec3(1.0, 0.33, 0.085) * 0.17 * road * exp(-down * 2.4);
        // Lanterns set on the river, going down it: rows of them by distance.
        for (int i = 0; i < 3; i++) {
          float k = float(i), y = 0.018 + 0.026 * k + 0.021 * k * k, s = 0.006 + 0.0062 * k + 0.0018 * k * k, gap = s * 15.0;
          float x = p.x + a.time * 0.0022 * (1.0 + k) + k * 0.37, cell = floor(x / gap);
          if (hash12(vec2(cell, k + 60.0)) > 0.62) continue;
          vec2 at = vec2((cell + 0.25 + 0.5 * hash12(vec2(cell, k + 70.0))) * gap, y + s * 0.5 * hash12(vec2(cell, k + 80.0)) + 0.0012 * sin(a.time * 0.9 + cell * 3.0));
          vec2 e = vec2(x - at.x, at.y - down) / s;                                       // y up from its waterline
          float edge = 1.4 * px / s, box = smoothstep(0.62 + edge, 0.62 - edge, abs(e.x) * (1.0 + 0.10 * e.y)) * smoothstep(-edge, edge, e.y) * smoothstep(1.35 + edge, 1.35 - edge, e.y);
          float raft = smoothstep(0.95 + edge, 0.95 - edge, abs(e.x)) * smoothstep(-0.22 - edge, -0.22 + edge, e.y) * smoothstep(edge, -edge, e.y);
          vec3 hot = mix(vec3(1.0, 0.32, 0.07), vec3(1.0, 0.66, 0.26), smoothstep(1.3, 0.1, e.y));
          c = mix(c, hot * (1.05 - 0.35 * e.y), box); c = mix(c, vec3(0.01, 0.006, 0.010), raft);
          float under = max(-e.y - 0.2, 0.0);
          c += vec3(1.0, 0.34, 0.08) * (0.55 * exp(-pow((e.x + bend * 1.6 * under * 0.4) / 0.62, 2.0)) * exp(-under * 0.62) * step(0.2, -e.y) * (0.55 + 0.9 * smoothstep(-0.1, 0.3, bend)) + 0.07 * exp(-dot(e, e) * 0.10));
        }
        c += vec3(0.055, 0.020, 0.032) * exp(-down * 60.0);
      }
      float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
      return c * (1.0 - 0.40 * smoothstep(0.45, 0.95, v));
    }`,
    // A firefly: green gold, breathing, the two wings a blur above it.
    light: /* glsl */ `
    vec3 lightAt(LightIn l) {
      vec2 q = l.uv * 1.5;
      float pulse = 0.82 + 0.18 * sin(l.time * 2.1);
      float halo = 0.045 / (l.r * l.r + 0.045) * smoothstep(1.5, 0.6, l.r);
      if (l.part < 0.5) return uAccent * halo * 0.46 * l.power * pulse + grain(l.frag, l.time, 0.010) * step(0.004, halo);
      float body = smoothstep(0.060, 0.030, length(q * vec2(1.0, 0.86))), flap = 0.55 + 0.25 * sin(l.time * 31.0);
      vec2 w = vec2(abs(q.x), q.y) - vec2(0.062, 0.058);
      w = mat2(0.80, 0.60, -0.60, 0.80) * w;
      float wing = smoothstep(1.0, 0.72, length(w / vec2(0.072, 0.026 + 0.012 * flap)));
      return uAccent * exp(-l.r * l.r / 0.016) * 0.95 * l.power * pulse + vec3(0.97, 1.0, 0.80) * body * min(l.power, 1.0) + vec3(0.70, 0.86, 0.62) * wing * 0.40 * min(l.power, 1.0);
    }`,
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) {
      float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
      return vec4((mix(vec3(1.0, 0.46, 0.14), vec3(0.72, 1.0, 0.30), step(0.7, m.seed.z)) + uAccent * m.warm * 2.0) * a, 1.0);
    }`,
  },
  paint,
  body: { kind: 'mesh', mesh: lantern, round: 0.014, look: LOOK, door: 'round', echo: false },
};
