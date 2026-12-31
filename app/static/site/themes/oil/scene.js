// THEME: oil. Every face of every block is a small canvas, painted thick and wet: a night with its stars, wheat under a
// high blue, cypresses, irises, almond on turquoise, the sea. The paint stands up in ridges where the bristles went, and
// shines there. The night they hang in is painted too, and its skies still turn. The light is a star out of it. The
// contract is static/home/src/theme.js ("THE BODY", "THE PAINT").

// ---------------------------------------------------------------- the paintings
// Twelve squares: 0-8 the walls, 9 and 10 a work's treads (quiet, for the mark), 11 a corner's. Units: 100 across, y down.
const CELL = 384, ACROSS = 4, DOWN = 3, WALLS = 9;
const TAU = Math.PI * 2;
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rgb = (s) => s.split(' ').map((c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)));

const NIGHT = rgb('101d4e 16296b 1f3f92 2f62b4 5f95cf 1a2f7a'), GLOW = rgb('f6d65a fbe99a eab32f f3f0c8 e0a02a'), PALE = rgb('8fb7da b9d6ea 6d9fd0 dfe9ea 9cc4cf');
const WHEAT = rgb('e2a92f f0c650 c98a1e f7dd86 a86f1c d99a28'), LEAF = rgb('2b6a44 4c8a4c 7fab55 1c4a38 a8bf62 37784a'), DARK = rgb('123a33 1c4d3a 0f2a2e 2f6644 24503f'), NOON = rgb('2f77bd 5b9fd6 8fc0e2 3d88c9 b8dbe8');
const TURQ = rgb('2f9d9c 57b8ae 8fd0c2 2a8590 46aaa6 a8dccb'), WHITE = rgb('fbf4e6 f6e3d8 ffffff f1cfc8 fdf0c9'), VIOLET = rgb('5a3f9e 7b5cc0 3f2f86 9f86d6 4a55b0'), RUST = rgb('b5502e d47a45 8e3524 e6a06a 6f2a26'), SEA = rgb('14507e 1f6f96 3a97ad 7cc4c4 0f3c66 d3ebe2'), DUSK = rgb('f0a870 f5c795 e58a62 f7dfb4 cf6f5c');

const whirl = (...eyes) => (x, y) => { let u = 1, v = 0.12 * Math.sin(x * 0.07); for (const [a, b, s, r] of eyes) { const dx = x - a, dy = y - b, k = s * Math.exp(-(dx * dx + dy * dy) / (r * r)) * 9 / (Math.hypot(dx, dy) + 1); u += -dy * k; v += dx * k; } return [u, v]; };
const waves = (long, high, lean = 0) => (x, y) => [1, high * Math.cos(x / long + y * 0.09) + lean];
const up = (wave) => (x, y) => [wave * Math.sin(y * 0.11 + x * 0.05), -1];
/** Round (x, y), like the petals of a flower or the light of a star. */
const round = (a, b) => (x, y) => [-(y - b), x - a];
const out = (a, b) => (x, y) => [x - a, y - b];

// Each picture is laid in from the back to the front: { of: its colours, way: how its strokes run, at: where one starts
// (null: not here), n: how many, wide, long }.
const anywhere = (roll) => [roll() * 108 - 4, roll() * 108 - 4];
const under = (line) => (roll) => { const x = roll() * 108 - 4, top = line(x); return [x, top + (104 - top) * roll()]; };
const over = (line) => (roll) => { const x = roll() * 108 - 4; return [x, line(x) * roll() * 1.05 - 3]; };
const disc = (a, b, r) => (roll) => { const t = roll() * TAU, k = Math.sqrt(roll()) * r; return [a + k * Math.cos(t), b + k * Math.sin(t)]; };
const star = (x, y, r) => [
  { of: PALE, way: round(x, y), at: disc(x, y, r * 2.1), n: r * 5, wide: 3, long: 9 }, { of: GLOW, way: round(x, y), at: disc(x, y, r * 1.3), n: r * 5, wide: 2.8, long: 7 }, { of: WHITE, way: round(x, y), at: disc(x, y, r * 0.4), n: 7, wide: 2.8, long: 3 }];
const flower = (x, y, r, of, heart, petals = 7) => [
  ...Array.from({ length: petals }, (_, i) => { const a = i / petals * TAU + x; return { of, way: out(x, y), at: disc(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, r * 0.16), n: 4, wide: r * 0.34, long: r * 0.55 }; }),
  { of: heart, way: round(x, y), at: disc(x, y, r * 0.26), n: 7, wide: r * 0.2, long: r * 0.3 }];
const hills = (x) => 66 + 7 * Math.sin(x * 0.07 + 1) + 3 * Math.sin(x * 0.19);
const PICTURES = [
  // Night, its stars, and the hills asleep under it.
  [{ of: NIGHT, way: whirl([34, 34, 1, 24], [72, 44, -1, 20]), at: over(hills), n: 330, wide: 4.4, long: 17 }, { of: PALE, way: whirl([34, 34, 1, 24], [72, 44, -1, 20]), at: disc(50, 40, 34), n: 40, wide: 3.4, long: 20 },
    ...star(20, 18, 7), ...star(80, 17, 9), ...star(52, 26, 5), ...star(90, 48, 4), { of: DARK, way: waves(14, 0.35), at: under(hills), n: 120, wide: 5, long: 14 }, { of: rgb('1f4f8f 2f6fa8 173d74'), way: waves(14, 0.4), at: (roll) => { const x = roll() * 108 - 4; return [x, hills(x) + 2 + 6 * roll()]; }, n: 40, wide: 4, long: 14 }],
  // Wheat, and the wind in it.
  [{ of: NOON, way: whirl([28, 18, 1, 18], [70, 26, -1, 16]), at: over(() => 46), n: 190, wide: 5, long: 16 }, { of: WHITE, way: whirl([28, 18, 1, 18], [70, 26, -1, 16]), at: disc(60, 22, 24), n: 34, wide: 5, long: 13 }, { of: LEAF, way: waves(18, 0.2), at: (roll) => [roll() * 108 - 4, 44 + 6 * roll()], n: 46, wide: 4.4, long: 12 },
    { of: WHEAT, way: up(0.8), at: under(() => 52), n: 330, wide: 3.4, long: 15 }, { of: RUST, way: up(0.8), at: under(() => 62), n: 36, wide: 2.4, long: 11 }],
  // Cypresses at evening.
  [{ of: DUSK, way: waves(16, 0.3), at: over(() => 78), n: 260, wide: 5, long: 17 }, { of: GLOW, way: round(74, 28), at: disc(74, 28, 12), n: 46, wide: 4, long: 9 }, { of: LEAF, way: waves(12, 0.3), at: under((x) => 76 + 3 * Math.sin(x * 0.1)), n: 110, wide: 4.4, long: 13 },
    { of: DARK, way: up(0.9), at: (roll) => { const y = 8 + 88 * roll(); return [30 + (roll() - 0.5) * 24 * Math.min(1, (y - 2) / 40), y]; }, n: 170, wide: 3.8, long: 15 }, { of: DARK, way: up(0.9), at: (roll) => { const y = 36 + 60 * roll(); return [54 + (roll() - 0.5) * 15 * Math.min(1, (y - 30) / 26), y]; }, n: 80, wide: 3.4, long: 12 }],
  // Almond in blossom.
  [{ of: TURQ, way: waves(20, 0.5, 0.3), at: anywhere, n: 330, wide: 5, long: 15 }, ...[[[4, 88], [1, -0.55]], [[40, 66], [0.8, -1]], [[30, 72], [1, 0.05]], [[58, 40], [1, -0.2]], [[62, 72], [0.9, -0.7]]].map(([[a, b], [u, v]]) => ({ of: rgb('4a3a34 6a5444 2f2a33'), way: (x, y) => [u, v + 0.25 * Math.sin(x * 0.2 + y * 0.1)], at: (roll) => { const t = roll() * 34; return [a + u * t, b + v * t + roll() * 2]; }, n: 14, wide: 3.4, long: 14 })),
    ...[[22, 62, 12], [44, 40, 14], [70, 28, 13], [82, 52, 11], [60, 62, 12], [30, 26, 10], [84, 82, 10], [16, 86, 9]].flatMap(([x, y, r]) => flower(x, y, r, WHITE, GLOW, 5))],
  // Irises.
  [{ of: WHEAT, way: waves(20, 0.4), at: anywhere, n: 180, wide: 5.6, long: 15 }, { of: LEAF, way: up(1), at: under(() => 26), n: 190, wide: 4, long: 21 }, ...[[24, 30, 15], [56, 22, 15], [82, 38, 14], [40, 52, 14], [70, 64, 14], [16, 66, 12]].flatMap(([x, y, r]) => flower(x, y, r, VIOLET, GLOW, 6))],
  // The sea, coming in.
  [{ of: DUSK, way: waves(20, 0.2), at: over(() => 34), n: 110, wide: 5, long: 17 }, { of: GLOW, way: round(66, 22), at: disc(66, 22, 9), n: 30, wide: 3.6, long: 8 }, { of: SEA, way: waves(11, 0.42), at: under(() => 32), n: 330, wide: 4.6, long: 18 }, { of: WHITE, way: waves(11, 0.42), at: under(() => 40), n: 52, wide: 2.6, long: 13 }, { of: GLOW, way: waves(11, 0.42), at: (roll) => [60 + 14 * roll(), 36 + 34 * roll()], n: 18, wide: 2.4, long: 7 }],
  // Sunflowers.
  [{ of: TURQ, way: waves(16, 0.4), at: anywhere, n: 250, wide: 5.6, long: 15 }, { of: LEAF, way: up(1), at: under(() => 46), n: 90, wide: 4.4, long: 16 }, ...[[32, 32, 24], [72, 42, 24], [40, 74, 22], [84, 82, 17], [82, 10, 14]].flatMap(([x, y, r]) => flower(x, y, r, WHEAT, RUST, 13))],
  // Poppies in a green field.
  [{ of: NOON, way: waves(18, 0.3), at: over(() => 30), n: 110, wide: 5, long: 15 }, { of: LEAF, way: up(0.7), at: under(() => 28), n: 330, wide: 4, long: 14 }, { of: rgb('d23a22 e8542f f07a4a b3261c'), way: waves(9, 0.5), at: under(() => 40), n: 26, wide: 4, long: 5 }, ...[[18, 52, 9], [42, 44, 7], [66, 50, 9], [88, 46, 6], [30, 76, 12], [58, 74, 11], [84, 72, 11], [10, 92, 11], [48, 96, 11], [76, 94, 10]].flatMap(([x, y, r]) => flower(x, y, r, rgb('d23a22 e8542f f07a4a b3261c'), rgb('2a1420 3a1a20 1c1018'), 5))],
  // An orchard road at noon, all heat.
  [{ of: DUSK, way: whirl([60, 26, 1, 26]), at: over(() => 58), n: 210, wide: 5, long: 17 }, { of: GLOW, way: round(60, 24), at: disc(60, 24, 14), n: 60, wide: 4, long: 10 }, { of: VIOLET, way: waves(14, 0.4), at: (roll) => [roll() * 108 - 4, 50 + 9 * roll()], n: 70, wide: 4.4, long: 14 }, { of: WHEAT, way: (x, y) => [x - 52, 26], at: under(() => 60), n: 170, wide: 4.4, long: 14 }, { of: LEAF, way: (x, y) => [x - 52, 26], at: under(() => 66), n: 46, wide: 3.4, long: 13 }],
  // The treads: one colour, moved about.
  [{ of: rgb('1b3a8a 214a9f 16307a 2a5cb2 1a4296'), way: whirl([50, 50, 0.7, 40]), at: anywhere, n: 400, wide: 5.6, long: 19 }],
  [{ of: rgb('1f6f78 25808a 185c69 2f9298 1c6a7a'), way: whirl([30, 30, 0.8, 34], [72, 70, -0.8, 30]), at: anywhere, n: 400, wide: 5.6, long: 19 }],
  // A corner's: one great star.
  [{ of: NIGHT, way: round(50, 50), at: anywhere, n: 330, wide: 5, long: 19 }, ...star(50, 50, 22), ...star(12, 14, 5), ...star(88, 84, 6), ...star(86, 14, 4), ...star(13, 86, 4)],
];
/** The brush: put straight into the picture, a hair at a time (a 2D canvas takes four times as long over it). The colours, and in
 *  alpha how thick the paint lies. */
function paint() {
  const width = CELL * ACROSS, height = CELL * DOWN, picture = new Uint32Array(width * height), U = CELL / 100, KNOT = 2.2, STEP = 0.8;
  const colour = new Uint32Array(64), from = new Float32Array(64), to = new Float32Array(64);
  const mix = (c, tint, high) => (Math.min(255, c[0] * tint) | Math.min(255, c[1] * tint) << 8 | Math.min(255, c[2] * tint) << 16 | high << 24) >>> 0;
  PICTURES.forEach((layers, cell) => {
    const roll = dice(31 + cell * 97), left = (cell % ACROSS) * CELL, top = Math.floor(cell / ACROSS) * CELL, ground = mix(layers[0].of[0], 1, 90);
    for (let y = 0; y < CELL; y++) picture.fill(ground, (top + y) * width + left, (top + y) * width + left + CELL);
    for (const { of, way, at, n, wide, long } of layers) for (let i = 0; i < n; i++) {
      let [x, y] = at(roll);
      const c = of[Math.floor(roll() ** 1.25 * of.length)], w = wide * (0.75 + 0.5 * roll()) * U, hairs = Math.min(64, Math.ceil(w / STEP)), knots = Math.max(2, Math.round(long * (0.7 + 0.6 * roll()) / KNOT)), length = knots * KNOT * U;
      // A loaded brush: every hair carries its own share of the paint, those at the edges the most, and they neither come down nor leave together.
      let load = roll();
      for (let h = 0; h < hairs; h++) {
        const e = Math.abs(h / (hairs - 1) * 2 - 1), edge = Math.max(0, e * 5 - 4);
        load = 0.45 * load + 0.55 * roll();
        colour[h] = mix(c, 0.80 + 0.34 * load + 0.16 * edge, 60 + 130 * load + 60 * edge);
        from[h] = (0.02 + 0.07 * e * e + 0.05 * roll()) * length; to[h] = (1 - 0.10 * e * e - 0.20 * roll() * roll()) * length;
      }
      let [u, v] = way(x, y), l = Math.hypot(u, v) || 1, gone = 0; u /= l; v /= l; x *= U; y *= U;
      for (let k = 0; k < knots; k++) {
        const x2 = x + u * KNOT * U, y2 = y + v * KNOT * U; let [u2, v2] = way(x2 / U, y2 / U); l = Math.hypot(u2, v2) || 1; u2 /= l; v2 /= l;
        const steps = Math.ceil(KNOT * U / STEP);
        for (let s = 0; s < steps; s++, gone += KNOT * U / steps) {
          const t = s / steps, a = x + (x2 - x) * t, b = y + (y2 - y) * t, nx = -(v + (v2 - v) * t), ny = u + (u2 - u) * t;
          for (let h = 0; h < hairs; h++) {
            if (gone < from[h] || gone > to[h]) continue;
            const off = h * STEP - w * 0.5, px = (a + nx * off) | 0, py = (b + ny * off) | 0;
            if (px >= 0 && py >= 0 && px < CELL && py < CELL) picture[(top + py) * width + left + px] = colour[h];
          }
        }
        x = x2; y = y2; u = u2; v = v2;
      }
    }
  });
  return { width, height, data: new Uint8Array(picture.buffer) };
}

// ---------------------------------------------------------------- the canvases
function canvas(kit, block) {
  const [h, up, across] = block.half;
  kit.box({ at: [0, 0, 0], half: [h - 0.005, up, across], r: 0.045, seg: 5, part: [0, block.step < 0 ? 1 : 0, 0, 0] });
  // Bare linen where one leans on the next.
  kit.tenon({ deep: 0.03, long: 0.03, part: [1, 0, 0, 0] });
}

const LOOK = /* glsl */ `
  uniform sampler2D uPaint;
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    #define MINE(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec3 own = MINE(b.box), no = MINE(b.nBox), ext = MINE(b.ext), an = abs(no);
    float id = b.block, ao = 1.0 - neighbourShade(b.box, b.nBox), d2 = dot(b.toLight, b.toLight);
    vec3 L = b.toLight / sqrt(d2);
    if (b.part.x > 0.5) {
      vec3 linen = vec3(0.50, 0.40, 0.27) * (0.8 + 0.2 * sin(own.y * 240.0) * sin(own.z * 240.0));
      return Lit(linen * (0.10 + keyTone(b.n)) * ao, linen * uAccent * (b.power * b.seen * 1.4 / (1.0 + 2.4 * d2) + 0.9 * b.joint.x + 0.3 * b.heat));
    }
    float face = an.y > an.x && an.y > an.z ? 1.0 : an.x > an.z ? 0.0 : 2.0, flip = face == 0.0 ? -sign(no.x) : sign(no.z), cell;
    vec2 p = face == 1.0 ? vec2(own.x, -own.z) : face == 0.0 ? vec2(flip * own.z, own.y) : vec2(flip * own.x, own.y), size = face == 1.0 ? ext.xz : face == 0.0 ? ext.zy : ext.xy;
    // A picture keeps its shape: on a face longer or shorter than it is tall, its middle.
    vec2 uv = vec2(0.5 + 0.5 * p.x / max(size.x, size.y), 0.5 - 0.5 * p.y / max(size.x, size.y));
    cell = face != 1.0 ? mod(id * 2.0 + (face == 0.0 ? 4.0 : 0.0) + floor(id / 9.0), ${WALLS}.0) : b.part.y > 0.5 ? 11.0 : 9.0 + mod(id, 2.0);
    vec2 at = vec2(mod(cell, ${ACROSS}.0), floor(cell / ${ACROSS}.0));
    #define TAP(o) textureLod(uPaint, (at + clamp(uv + o, 0.004, 0.996)) / vec2(${ACROSS}.0, ${DOWN}.0), 0.0)
    vec2 wide = vec2(fwidth(uv.x), fwidth(uv.y));
    vec2 e = max(vec2(0.0034), 0.8 * wide);
    vec4 here = TAP(vec2(-e.x, -e.y) * 0.5), right = TAP(vec2(e.x, -e.y) * 0.5), low = TAP(vec2(-e.x, e.y) * 0.5);
    vec3 paint_ = (here.rgb + right.rgb + low.rgb) * 0.3333;
    // (from far enough off the ridges run together, and it lies flat)
    vec2 slope = vec2(right.a - here.a, low.a - here.a) * vec2(1.0, -1.0) * 0.95 * 0.0034 / e;     // along p: right, and up
    float ridge = (here.a + right.a + low.a) * 0.3333;
    float px = 0.7 * length(fwidth(b.box));
    if (b.isStep > 0.5 && no.y > 0.6) {
      // The mark: white straight from the tube, laid on with a knife over what was still wet.
      float fit = glyphFit(b.ext, b.travel), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), fit) + 0.05 * (ridge - 0.45);
      vec2 g = glyphSlope(id, glyphPlace(b.box, b.travel, b.up), fit);
      float in_ = smoothstep(px, -px, d), drag = valueNoise(vec3(own.x * 60.0 + own.z * 34.0, own.z * 9.0 - own.x * 16.0, id));
      paint_ = mix(paint_ * (1.0 - 0.5 * smoothstep(0.035, 0.0, d)), vec3(0.93, 0.89, 0.76) * (0.84 + 0.22 * drag), in_);
      slope = mix(slope, vec2(g.x, -g.y) * 0.95 * smoothstep(-0.045, 0.0, d) + (drag - 0.5) * vec2(0.5, 0.35), in_);
    }
    vec3 lean = face == 1.0 ? vec3(slope.x, 0.0, -slope.y) : face == 0.0 ? vec3(0.0, slope.y, flip * slope.x) : vec3(flip * slope.x, slope.y, 0.0);
    vec3 bent = normalize(no - lean), n = turn(texel(SLOT, 1), b.travel * bent.x + b.up * bent.y + across * bent.z);
    float key = keyTone(n);
    vec3 tone = paint_ * (0.13 + 1.02 * key) * mix(vec3(0.80, 0.86, 1.08), vec3(1.0), smoothstep(0.05, 0.6, key)) * ao;
    // Linseed oil: the ridges are wet, and a studio's tall window runs along them.
    vec3 N = toScreen(n), V = toScreen(b.view), R = reflect(-V, N);
    float gleam = smoothstep(0.55, 0.98, dot(R, vec3(-0.46, 0.76, 0.46)));
    tone += (vec3(1.0, 0.97, 0.90) * 0.42 * gleam * gleam + 0.035 * smoothstep(0.0, 0.9, R.y)) * ao * (0.35 + 0.65 * sunlit);
    tone *= 1.0 + 0.16 * b.emphasis + 0.35 * b.crest;
    float to = clamp(0.12 + 0.88 * dot(n, L), 0.0, 1.0);
    vec3 glow = (paint_ + 0.02) * uAccent * b.power * 2.6 * to * b.seen * ao / (1.0 + 2.2 * d2);
    glow += uAccent * b.power * b.seen * 1.3 * pow(max(dot(n, normalize(L + b.view)), 0.0), 60.0) / (1.0 + 1.5 * d2);
    glow += paint_ * uAccent * (b.heat * 0.5 + 1.1 * b.joint.y * smoothstep(0.7, 0.95, no.x));

    // The way in: a round hole cut in the leading canvas, bare linen inside.
    if (b.door > 0.0 && no.x > 0.7) {
      float hole = 0.14 * b.door, lip = hole + 0.022 * b.door;
      vec2 q0 = b.doorAt.zy, dir = -b.doorView.zy;
      float r = length(q0), w = fwidth(r) + 1.0e-5, a = dot(dir, dir), half_b = dot(q0, dir), c = r * r - hole * hole;
      float far = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5), down = min(far * b.doorView.x, b.doorDepth);
      vec3 q = vec3(-down, (q0 + dir * down / max(b.doorView.x, 1.0e-3)).yx), nq = far * b.doorView.x > b.doorDepth ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz)), in3 = b.doorLight.xyz - q;
      float e2 = dot(in3, in3) + 0.004, inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
      vec3 linen = vec3(0.50, 0.40, 0.27) * (0.85 + 0.15 * sin(q.x * 220.0));
      tone = mix(mix(tone, linen * (0.13 + key) * ao, onLip), linen * 0.10 * exp(-down * 9.0), inside);
      glow = mix(glow, linen * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, in3 / sqrt(e2)), 0.0)) * 1.2 / (0.12 + 9.0 * e2), inside);
    }
    return Lit(tone, glow);
  }
`;

// The stars of the air: where (in half heights of the frame from its middle), how large, how far the sky is wound round each.
const STARS = [[-1.08, 0.46, 0.27, 2.7], [0.24, 0.72, 0.15, -2.3], [1.08, 0.58, 0.20, -2.5], [1.08, -0.56, 0.26, 2.6], [-0.70, -0.62, 0.19, -2.4]];

export default {
  config: {
    PLACE: { grain: 0.006, noiseScale: 1.4, drift: [0.01, 0.0] },
    SHADING: { ambient: 0.05, fill: 0.24, mistFloor: 0.95, dimSelected: 0.36, grainAmount: 0.004, doorWidth: 0.28 },
    LANTERN: { haloSize: 3.2, trailGain: 0.22 },
    DUST: { ambientCount: 0, burstCount: 60 },
  },
  glsl: {
    // The night: the same brush. Long strokes run round slow whirls, and over the middle of each a star is put down, ring by ring.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5) * 2.0, w = p, near = vec2(9.0);
      float narrow = smoothstep(0.5, 1.4, a.aspect), small = mix(0.62, 1.0, narrow), best = 9.0, who_ = 0.0;   // an upright screen: smaller, at its sides, and clear of the caption
      ${STARS.map(([x, y, r, s], i) => `{ vec2 c = vec2(clamp(${x.toFixed(2)}, -a.aspect, a.aspect), ${y.toFixed(2)}${y < 0 ? ' + 0.36 * (1.0 - narrow)' : ''}), e = w - c; float r2 = dot(e, e) / (${(r * r).toFixed(4)} * small * small), t = (${s.toFixed(1)} + 0.12 * sin(a.time * 0.05 + ${i}.0)) * exp(-r2 * 0.42), k = cos(t), s = sin(t); w = c + vec2(k * e.x - s * e.y, s * e.x + k * e.y); e = (p - c) / (${r.toFixed(2)} * small); r2 = dot(e, e); if (r2 < best) { best = r2; near = e; who_ = ${(i * 5.3).toFixed(1)}; } }`).join('\n      ')}
      w.x += a.time * 0.004;
      // One stroke to a cell, long and thin, its colour its own but wet where it meets the next; and in it the bristles.
      float lane = w.y * 30.0 + 2.2 * vnoise(vec2(w.x * 1.6, w.y * 2.4)), row = floor(lane), in_ = lane - row, at = w.x * 4.6 + hash12(vec2(row, 3.0)) * 9.0, run = fract(at);
      vec2 who = vec2(floor(at), row);
      float h0 = mix(hash12(who), hash12(who + vec2(1.0, 0.0)), run * run * (3.0 - 2.0 * run)), big = vnoise(w * vec2(1.1, 3.0) + 3.0), hairs = vnoise(vec2(at * 2.0 + row * 7.0, lane * 5.0)), t = big * 0.80 + h0 * 0.36;
      vec3 c = mix(vec3(0.0052, 0.0095, 0.046), vec3(0.0115, 0.030, 0.118), smoothstep(0.25, 0.75, t));
      c = mix(c, vec3(0.034, 0.092, 0.235), smoothstep(0.70, 0.98, t)); c = mix(c, vec3(0.13, 0.24, 0.34), smoothstep(0.98, 1.12, t) * 0.8);
      c = mix(c, vec3(0.055, 0.125, 0.26) * (0.6 + 0.8 * h0), 0.6 * exp(-best * 0.55) * smoothstep(0.2, 0.7, h0));
      float ridge = (0.76 + 0.44 * hairs) * (0.84 + 0.32 * smoothstep(0.0, 0.35, in_) * smoothstep(1.0, 0.72, in_));
      // The star: the same wet strokes wound in a spiral, thick gold at the heart, paling outwards until they are the sky's again.
      float r = sqrt(best);
      if (r < 1.5) {
        float turn_ = atan(near.y, near.x) / 6.2831853 + 0.5, coil = r * 11.0 - turn_ + 0.5 * vnoise(near * 2.2 + who_) + a.time * 0.02, no = floor(coil), f2 = coil - no, go = (no + turn_) * 4.0, f1 = fract(go);
        vec2 dab = vec2(floor(go), who_);             // counted along the coil, so that it closes where the angle comes round
        float h = mix(hash12(dab), hash12(dab + vec2(1.0, 0.0)), f1 * f1 * (3.0 - 2.0 * f1)), hair = vnoise(vec2(go * 2.5, f2 * 6.0)), out_ = r + 0.34 * (h - 0.5);
        vec3 gold = mix(vec3(0.95, 0.80, 0.42), vec3(0.66, 0.36, 0.045), smoothstep(0.06, 0.36, out_));
        gold = mix(gold, vec3(0.20, 0.27, 0.22), smoothstep(0.36, 0.60, out_)); gold = mix(gold, vec3(0.055, 0.125, 0.25), smoothstep(0.60, 0.95, out_));
        float there = smoothstep(1.25, 0.62, r + 0.25 * (h - 0.5));
        c = mix(c, gold * (0.82 + 0.36 * h), there); ridge = mix(ridge, (0.72 + 0.48 * hair) * (0.84 + 0.32 * smoothstep(0.0, 0.35, f2) * smoothstep(1.0, 0.72, f2)), there);
      }
      c *= ridge * (1.0 - 0.40 * exp(-dot(a.toCentre, a.toCentre) / 0.6));          // quieter behind the blocks
      return c * (1.0 - 0.35 * smoothstep(0.45, 1.0, length((a.uv - 0.5) * vec2(1.0, 1.15))));
    }`,
    // A star, put down in rings of short strokes.
    light: /* glsl */ `
    vec3 lightAt(LightIn l) {
      vec2 q = l.uv * 1.6; float r = l.r, turn_ = atan(q.y, q.x) / 6.2831853;
      if (l.part < 0.5) return uAccent * 0.05 / (r * r + 0.06) * smoothstep(1.6, 0.5, r) * 0.45 * l.power;
      float ring = floor(r * 34.0), dabs = floor(5.0 + ring * 3.0), at = turn_ * dabs + 0.37 * ring + l.time * 0.12 * (mod(ring, 2.0) * 2.0 - 1.0), h = hash12(vec2(mod(floor(at), dabs), ring));
      float ridge = 0.65 + 0.35 * sin(fract(at) * 3.1416) * sin(fract(r * 34.0) * 3.1416);
      vec3 c = mix(vec3(1.0, 0.98, 0.86), uAccent * vec3(1.0, 0.92, 0.8), smoothstep(0.02, 0.10, r + 0.03 * (h - 0.5)));
      float body = smoothstep(0.125, 0.105, r) + 0.75 * smoothstep(0.24, 0.10, r) * step(0.45 + 1.6 * max(r - 0.12, 0.0), h);
      return (c * min(body, 1.0) * ridge + uAccent * 0.35 * exp(-r * r / 0.03)) * min(l.power, 1.3);
    }`,
  },
  paint,
  body: { kind: 'mesh', mesh: canvas, round: 0.045, look: LOOK, door: 'round', echo: false },
};
