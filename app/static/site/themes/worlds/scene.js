// THEME: worlds, the world of worlds. Every block is a piece of land cut out of a planet and set in the sky: a reef, a dune
// sea, a pine wood, a city, a volcano, each with its own ground showing down its sides, and its work's glyph written in
// it in whatever that land writes with (sandbars, a river, lava, lit streets). They float at first light over a sea of
// cloud. The light is a small sun: where it stands it is day. The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- the lands
const LAND = { reef: 0, desert: 1, pines: 2, snow: 3, city: 4, volcano: 5, meadow: 6, lavender: 7, canyon: 8, autumn: 9, cherry: 10 };
/** The works' lands in the loop's order: no two beside each other alike. */
const ORDER = ['reef', 'desert', 'pines', 'city', 'cherry', 'snow', 'volcano', 'meadow', 'canyon', 'lavender', 'autumn', 'reef', 'city', 'pines', 'desert', 'cherry'];
const CORNERS = ['snow', 'reef', 'meadow'];
// What a piece is made of (BodyIn.part.x); y: the land; z: a number of its own; w: spare.
const GROUND = 0, LEAF = 1, WALL = 2, ROOF = 3, STONE = 4, LAMP = 5, WOOD = 6, TOWER = 7;
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function land(kit, block) {
  const [h, up, across] = block.half, corner = block.step < 0, name = corner ? CORNERS[block.side % 3] : ORDER[(block.index - block.side - 1) % ORDER.length], id = LAND[name];
  const roll = dice(501 + block.index * 97), few = block.count > 30, grid = few ? 10 : 20, s = Math.min(1, 2 * h);
  const w1 = 6.28 * roll(), w2 = 6.28 * roll(), top = up - 0.05;
  // The lie of the land, in beams over the tread: quiet in the middle, where the glyph is, and rolling at the edges.
  const rise = (x, z) => {
    const rim = Math.min(1, Math.max(0, (Math.max(Math.abs(x) / h, Math.abs(z) / across) - 0.62) / 0.38));
    const roll_ = Math.sin(x * 7 + w1) * Math.cos(z * 6 + w2) + 0.5 * Math.sin(x * 15 + z * 11 + w2);
    if (name === 'reef') return 0.006 * Math.sin(x * 24 + w1) * Math.sin(z * 21 + w2);
    if (name === 'desert') return (0.012 + 0.055 * rim) * (1 - Math.abs(Math.sin(x * 5 + z * 3.4 + w1 + 0.5 * Math.sin(z * 7)))) + 0.006 * roll_;
    if (name === 'city') return 0;
    return (0.006 + 0.032 * rim) * roll_ + (name === 'snow' || name === 'canyon' ? 0.03 * rim : 0.014 * rim);
  };
  const half = [h - 0.012, up, across - 0.004], r = 0.022;
  const box = (p) => { const d = [Math.abs(p[0]) - half[0] + r, Math.abs(p[1] + (up - top) / 2) - (up + top) / 2 + r, Math.abs(p[2]) - half[2] + r]; return Math.hypot(...d.map((v) => Math.max(v, 0))) + Math.min(Math.max(...d), 0) - r; };
  kit.carve({ half: [half[0], up, half[2]], r, seg: 2, grid, part: [GROUND, id, roll(), 0], field: (p) => box([p[0], p[1] - rise(p[0], p[2]) * Math.min(1, Math.max(0, (p[1] + 0.1) / 0.4)), p[2]]) });

  const at = (x, z, lift = 0) => [x, top + rise(x, z) + lift - 0.006, z];
  const part = (kind, z = roll(), w = 0) => [kind, id, z, w];
  /** Places round the rim, outside the glyph; more room at the corners. */
  const rimAt = (inset = 0.075) => { const a = roll() * 4, k = Math.floor(a), t = (a - k) * 2 - 1, m = inset + 0.05 * roll(); const u = t * (1 - inset * 2), e = 1 - 2 * m; const [x, z] = k === 0 ? [u, e] : k === 1 ? [u, -e] : k === 2 ? [e, u] : [-e, u]; return [x * h, z * across]; };
  const pine = (x, z, k, kind = LEAF) => { const p = at(x, z), q = roll(); kit.stud({ at: p, radius: 0.008 * k, height: 0.03 * k, r: 0.002, seg: 6, round: 1, part: part(WOOD) }); for (let i = 0; i < 3; i++) kit.stud({ at: [p[0], p[1] + (0.022 + i * 0.030) * k, p[2]], radius: (0.045 - i * 0.010) * k, tip: (0.013 - i * 0.004) * k, height: 0.046 * k, r: 0.003 * k, seg: 7, round: 1, part: part(kind, q, i / 2) }); };
  const round_ = (x, z, k) => { const p = at(x, z), q = roll(); kit.stud({ at: p, radius: 0.008 * k, height: 0.05 * k, r: 0.002, seg: 6, round: 1, part: part(WOOD) }); for (const [dx, dy, dz, m] of [[0, 0.034, 0, 1], [0.022, 0.026, 0.012, 0.72], [-0.018, 0.028, -0.016, 0.78]]) kit.stud({ at: [p[0] + dx * k, p[1] + dy * k, p[2] + dz * k], radius: 0.030 * m * k, tip: 0.036 * m * k, height: 0.056 * m * k, r: 0.034 * m * k, seg: 9, round: 4, part: part(LEAF, q, m) }); };
  const house = (x, z, k, long = 1.4) => { const p = at(x, z), w = 0.032 * k; kit.box({ at: [p[0], p[1] + 0.022 * k, p[2]], half: [w * long, 0.026 * k, w], r: 0.002, seg: 1, part: part(WALL) }); for (let i = 0; i < 5; i++) kit.box({ at: [p[0], p[1] + (0.050 + i * 0.0068) * k, p[2]], half: [w * long * 1.12, 0.0036 * k, w * (1.2 - i * 0.25)], r: 0.001, seg: 1, part: part(ROOF, 0.5) }); };
  const peak = (x, z, wide, tall, kind = STONE) => { const p = at(x, z, -0.02); kit.stud({ at: p, radius: wide, tip: wide * 0.05, height: tall, r: wide * 0.03, seg: 6, round: 1, part: part(kind, roll(), tall) }); };
  const palm = (x, z, k) => { const p = at(x, z); kit.stud({ at: p, radius: 0.007 * k, tip: 0.005 * k, height: 0.082 * k, r: 0.002, seg: 6, round: 1, part: part(WOOD) }); for (const [dx, dz] of [[0.024, 0], [-0.024, 0], [0, 0.024], [0, -0.024]]) kit.box({ at: [p[0] + dx * k, p[1] + 0.082 * k, p[2] + dz * k], half: [dx ? 0.026 * k : 0.007 * k, 0.003 * k, dz ? 0.026 * k : 0.007 * k], r: 0.002, seg: 1, part: part(LEAF, 0.6, 1) }); };
  const many = (n, make) => { for (let i = 0; i < (few ? Math.ceil(n / 3) : n); i++) make(...rimAt(), i); };
  const cx = h - 0.12 * s, cz = across - 0.12;   // a corner of the tread

  if (name === 'reef') {
    const [x, z, k] = corner ? [0, 0, 1.75] : [-cx, -cz, 1];
    for (let i = 0; i < (corner ? 8 : 5); i++) { const a = i * 2.4; peak(x + 0.045 * k * Math.cos(a) * (i ? 1 : 0), z + 0.045 * k * Math.sin(a) * (i ? 1 : 0), (0.06 - 0.004 * i) * k, (0.06 - 0.006 * i) * k); }
    const p = at(x, z, 0.022 * k);
    for (let i = 0; i < 4; i++) kit.stud({ at: [p[0], p[1] + i * 0.036 * k, p[2]], radius: (0.023 - i * 0.0022) * k, tip: (0.0208 - i * 0.0022) * k, height: 0.036 * k, r: 0.001, seg: 14, round: 1, part: part(TOWER, i % 2) });
    kit.stud({ at: [p[0], p[1] + 0.144 * k, p[2]], radius: 0.021 * k, height: 0.005 * k, r: 0.001, seg: 14, round: 1, part: part(WOOD) }); kit.stud({ at: [p[0], p[1] + 0.149 * k, p[2]], radius: 0.011 * k, height: 0.018 * k, r: 0.003, seg: 12, round: 2, part: part(LAMP) }); kit.stud({ at: [p[0], p[1] + 0.167 * k, p[2]], radius: 0.017 * k, tip: 0.002 * k, height: 0.018 * k, r: 0.001, seg: 12, round: 1, part: part(ROOF, 0.1) });
    if (!corner) { const b = at(cx - 0.02, cz, 0.004); kit.box({ at: [b[0], b[1], b[2]], half: [0.030, 0.008, 0.011], r: 0.005, seg: 2, part: part(WOOD) }); kit.stud({ at: [b[0], b[1], b[2]], radius: 0.022, tip: 0.001, height: 0.075, r: 0.0005, seg: 3, round: 1, part: part(WALL, 2) }); }
    else { palm(0.13, 0.11, 1.3); palm(-0.15, 0.10, 1.1); house(0.10, -0.12, 1.1); }
  } else if (name === 'desert') {
    const p = at(-cx + 0.02, -cz + 0.02, -0.01); for (let i = 0; i < 9; i++) kit.box({ at: [p[0], p[1] + 0.008 + i * 0.013, p[2]], half: [0.092 - i * 0.0102, 0.0068, 0.092 - i * 0.0102], r: 0.001, seg: 1, part: part(STONE, 0.5, 0.2) });
    const q = at(-cx + 0.20, -cz - 0.01, -0.006); for (let i = 0; i < 6; i++) kit.box({ at: [q[0], q[1] + 0.006 + i * 0.010, q[2]], half: [0.050 - i * 0.0085, 0.0052, 0.050 - i * 0.0085], r: 0.001, seg: 1, part: part(STONE, 0.7, 0.2) });
    palm(cx, cz, 1.25); palm(cx - 0.07, cz + 0.02, 0.95); palm(cx + 0.02, cz - 0.09, 1.05);
  } else if (name === 'pines') { many(34, (x, z) => pine(x, z, 0.8 + 0.9 * roll())); house(cx - 0.02, -cz, 1.0); }
  else if (name === 'snow') {
    if (corner) { peak(0, -0.02, 0.34, 0.44); peak(-0.20, 0.16, 0.20, 0.25); peak(0.20, 0.15, 0.19, 0.21); peak(0.22, -0.22, 0.17, 0.17); many(12, (x, z) => pine(x, z, 0.8 + 0.5 * roll())); }
    else { peak(-cx - 0.01, -cz, 0.135, 0.24); peak(-cx + 0.13, -cz - 0.03, 0.095, 0.15); peak(-cx - 0.03, -cz + 0.14, 0.09, 0.13); many(13, (x, z) => { if (x > -0.1 || z > 0.1) pine(x, z, 0.75 + 0.6 * roll()); }); house(cx, cz, 1.05); }
  } else if (name === 'city') {
    for (const e of [-1, 1]) for (let i = 0; i < 7; i++) for (const lie of [0, 1]) { const t = (i / 6) * 2 - 1, near = Math.abs(t) > 0.72; if (roll() < 0.12) continue; const x = lie ? e * (h - 0.050) : t * (h - 0.050), z = lie ? t * (across - 0.050) : e * (across - 0.050); if (lie && Math.abs(t) > 0.9) continue; const tall = (near ? 0.12 : 0.045) + (near ? 0.17 : 0.07) * roll() ** 1.4; kit.box({ at: [x, top + tall / 2 - 0.004, z], half: [0.030 + 0.012 * roll(), tall / 2, 0.030 + 0.012 * roll()], r: 0.002, seg: 1, part: part(WALL, 10 + roll()) }); if (near && roll() < 0.5) kit.stud({ at: [x, top + tall - 0.006, z], radius: 0.0035, tip: 0.001, height: 0.05, r: 0.0005, seg: 5, round: 1, part: part(WOOD) }); }
  } else if (name === 'volcano') { const p = at(-cx + 0.03, -cz + 0.03, -0.02); kit.stud({ at: p, radius: 0.165, tip: 0.040, height: 0.20, r: 0.008, seg: 11, round: 2, part: part(STONE, 0.3, 0.20) }); kit.stud({ at: [p[0], p[1] + 0.196, p[2]], radius: 0.030, height: 0.007, r: 0.004, seg: 11, round: 2, part: part(LAMP) }); many(12, (x, z) => { if (x > 0 || z > 0) peak(x, z, 0.022 + 0.022 * roll(), 0.03 + 0.05 * roll()); }); }
  else if (name === 'meadow') {
    const [x, z, k] = corner ? [-0.04, -0.06, 1.9] : [-cx + 0.01, -cz + 0.01, 1], p = at(x, z);
    kit.stud({ at: p, radius: 0.036 * k, tip: 0.025 * k, height: 0.10 * k, r: 0.002, seg: 10, round: 1, part: part(WALL, 2) }); kit.stud({ at: [p[0], p[1] + 0.098 * k, p[2]], radius: 0.032 * k, tip: 0.003 * k, height: 0.034 * k, r: 0.001, seg: 10, round: 1, part: part(ROOF, 0.2) });
    const f = [p[0], p[1] + 0.092 * k, p[2] + 0.036 * k]; for (const [a, b] of [[0.075, 0.0065], [0.0065, 0.075]]) kit.box({ at: f, half: [a * k, b * k, 0.0022 * k], r: 0.001, seg: 1, part: part(WALL, 2) });
    if (corner) { house(0.22, 0.14, 1.5); house(0.05, 0.25, 1.3, 1.2); house(-0.24, 0.20, 1.3); } else house(cx - 0.01, -cz + 0.02, 1.1);
    many(corner ? 16 : 11, (a, b) => { if (Math.hypot(a - x, b - z) > 0.13) round_(a, b, 0.8 + 0.5 * roll()); });
  } else if (name === 'lavender') { house(-cx + 0.02, -cz + 0.01, 1.35, 1.6); for (let i = 0; i < 4; i++) { const p = at(-cx + 0.13 + i * 0.045, -cz); kit.stud({ at: p, radius: 0.012, tip: 0.004, height: 0.10 + 0.03 * roll(), r: 0.003, seg: 7, round: 2, part: part(LEAF, 0.9, 1) }); } many(5, (x, z) => { if (z > 0) round_(x, z, 0.8 + 0.3 * roll()); }); }
  else if (name === 'canyon') { for (const [x, z, a, t] of [[-cx, -cz, 0.105, 0.17], [-cx + 0.17, -cz - 0.02, 0.066, 0.11], [cx + 0.01, -cz, 0.072, 0.13], [-cx - 0.02, cz, 0.062, 0.085], [cx + 0.02, cz + 0.01, 0.055, 0.055], [cx + 0.03, 0.02, 0.040, 0.05]]) { const p = at(x, z, -0.02); kit.stud({ at: p, radius: a, tip: a * 0.80, height: t * 0.6, r: 0.004, seg: 9, round: 1, part: part(STONE, 0.2, t) }); kit.stud({ at: [p[0], p[1] + t * 0.58, p[2]], radius: a * 0.72, tip: a * 0.62, height: t * 0.42, r: 0.004, seg: 9, round: 1, part: part(STONE, 0.6, t) }); } }
  else if (name === 'autumn') { many(24, (x, z) => round_(x, z, 0.85 + 0.6 * roll())); house(cx - 0.01, -cz, 1.05); }
  else if (name === 'cherry') {
    many(17, (x, z) => round_(x, z, 0.95 + 0.6 * roll()));
    const p = at(cx - 0.05, cz + 0.02), bar = (x, y, hw, hh, hd) => kit.box({ at: [p[0] + x, p[1] + y, p[2]], half: [hw, hh, hd], r: 0.0015, seg: 1, part: part(ROOF, 0.1) });
    bar(-0.040, 0.048, 0.0055, 0.050, 0.0055); bar(0.040, 0.048, 0.0055, 0.050, 0.0055); bar(0, 0.079, 0.052, 0.0045, 0.0045); bar(0, 0.101, 0.066, 0.0062, 0.0075);
    const q = at(-cx + 0.01, -cz + 0.01); for (let i = 0; i < 3; i++) { kit.box({ at: [q[0], q[1] + 0.018 + i * 0.046, q[2]], half: [0.030 - i * 0.006, 0.020, 0.030 - i * 0.006], r: 0.001, seg: 1, part: part(WALL, 2) }); kit.stud({ at: [q[0], q[1] + 0.036 + i * 0.046, q[2]], radius: 0.056 - i * 0.010, tip: 0.026 - i * 0.006, height: 0.014, r: 0.001, seg: 12, round: 1, part: part(ROOF, 0.1) }); } kit.stud({ at: [q[0], q[1] + 0.140, q[2]], radius: 0.004, tip: 0.001, height: 0.035, r: 0.0005, seg: 5, round: 1, part: part(WOOD) });
  }
}

const LOOK = /* glsl */ `
  float fbm_(vec3 p) { return valueNoise(p) * 0.55 + valueNoise(p * 2.3 + 7.0) * 0.29 + valueNoise(p * 5.1 + 19.0) * 0.16; }
  /** What lies under a land, seen in its side. w: along the side, and down from the turf. */
  // A land's top and its cut sides are two pictures: each is worked out only where it is seen (atTop: 1 all top, 0 all side).
  float atTop = 0.0;
  vec3 strata(vec2 w, float id, vec3 soil, vec3 clay, vec3 rock) {
    if (atTop >= 1.0) return soil;
    float bend = 0.10 * (vnoise(vec2(w.x * 2.4 + id * 5.0, 1.0)) - 0.5) + 0.035 * (vnoise(vec2(w.x * 9.0 + id, 4.0)) - 0.5), y = w.y + bend;
    vec3 c = mix(soil, clay, smoothstep(0.13, 0.15, y));
    c = mix(c, mix(clay, rock, 0.5) * 1.12, smoothstep(0.33, 0.345, y + 0.4 * bend));
    c = mix(c, rock, smoothstep(0.50, 0.52, y - 0.6 * bend)); c = mix(c, rock * 0.72, smoothstep(0.76, 0.79, y + 0.8 * bend));
    c *= 0.86 + 0.28 * vnoise(vec2(w.x * 6.0, y * 60.0)) ;
    // Stones, in the courses that have them.
    vec2 g = vec2(w.x * 6.5, y * 9.0) + vec2(id * 0.37, 0.0); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 cell = floor(g), at = 0.35 + 0.3 * vec2(hash12(cell + 3.0), hash12(cell + 8.0));
    vec2 e = (g - cell - at) * vec2(0.85, 1.25); float r = 0.13 + 0.17 * hash12(cell + 13.0) + 0.05 * vnoise(g * 5.0), in_ = smoothstep(r, r - 0.05, length(e)) * step(hash12(cell + 21.0), 0.34) * smoothstep(0.15, 0.2, y);
    return mix(c, mix(rock, clay, 0.35) * (1.0 + 0.9 * clamp(-e.y + 0.05, -0.25, 0.4)), in_ * 0.8);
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
    #define OUT(v) (b.travel * (v).x + b.up * (v).y + across * (v).z)
    vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox);
    float id = b.block, kind = floor(b.part.x + 0.5), lie = floor(b.part.y + 0.5), mine = b.part.z, t = b.time;
    float px = 0.7 * length(fwidth(b.box)), d2 = dot(b.toLight, b.toLight), corner = 1.0 - b.isStep;
    vec3 L = b.toLight / sqrt(d2), n = b.n, stuff = vec3(0.5), lit = vec3(0.0);     // lit: what shines of itself
    float wet = 0.0, soft = 0.0, ao = 1.0 - 0.75 * neighbourShade(b.box, b.nBox);
    // How far into the day this place is: the little sun's doing.
    float day = clamp(b.power * 1.7 / (1.0 + 1.1 * d2), 0.0, 1.0), lamps = 1.0 - 0.75 * smoothstep(0.25, 0.9, day);
    #define IS(k) (abs(lie - (k)) < 0.5)

    if (kind < 0.5) {
      float topward = smoothstep(0.45, 0.70, no.y), deep = ext.y - 0.05 - own.y; atTop = topward;
      bool above = topward > 0.0 || deep < 0.06, beside = topward < 1.0;       // (the turf hangs a little way over the edge)
      vec2 side_ = vec2(abs(no.x) > abs(no.z) ? own.z : own.x + 3.0, deep);
      float d = b.isStep > 0.5 ? glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) : 0.12;
      float rag = above ? 0.010 * (fbm_(own * 22.0 + id) - 0.5) : 0.0;
      float g = d + rag, big = above ? fbm_(own * 4.2 + id * 3.0) : 0.5, fine = above || IS(0.0) ? valueNoise(own * 48.0 + id) : 0.5, grain_ = hash13(floor(own * 150.0) + id);
      vec3 top_ = vec3(0.3), wall = vec3(0.3);
      float water = 0.0; vec3 shoal = vec3(0.10, 0.62, 0.62), pool = vec3(0.010, 0.13, 0.27);
      if (IS(0.0)) {
        // The reef: the glyph is sandbars; the sea shoals round them from turquoise to blue.
        if (above) {
        float bed = smoothstep(0.0, 0.115, g + 0.05 * (big - 0.5)); if (corner > 0.5) bed = smoothstep(0.17, 0.42, length(own.xz) + 0.10 * (big - 0.5));
        top_ = mix(vec3(0.16, 0.74, 0.66), vec3(0.012, 0.19, 0.36), bed); top_ = mix(top_, vec3(0.004, 0.09, 0.24), smoothstep(0.45, 0.75, big) * bed * 0.7);
        top_ = mix(top_, vec3(0.05, 0.30, 0.24), 0.55 * smoothstep(0.62, 0.72, valueNoise(own * 17.0 + id)) * bed);
        float net = abs(valueNoise(own * 15.0 + vec3(t * 0.25, 0.0, -t * 0.2)) - valueNoise(own * 15.0 + vec3(-t * 0.2, 5.0, t * 0.25)));
        top_ += vec3(0.20, 0.32, 0.28) * smoothstep(0.10, 0.0, net) * (1.0 - 0.75 * bed);
        float lap = 0.008 + 0.006 * sin(t * 0.8 + own.x * 20.0 + own.z * 14.0), sand = smoothstep(px, -px, g + 0.002), shore = corner > 0.5 ? length(own.xz) - 0.21 + 0.05 * (big - 0.5) : g;
        sand = corner > 0.5 ? smoothstep(px, -px, shore) : sand;
        top_ = mix(top_, vec3(0.92, 0.98, 0.96), smoothstep(0.0055 + px, 0.0, abs(shore - lap)) * 0.85); top_ = mix(top_, vec3(0.88, 0.95, 0.94), smoothstep(0.003 + px, 0.0, abs(shore - lap - 0.022)) * 0.4);
        top_ = mix(top_, vec3(0.93, 0.79, 0.54) * (0.90 + 0.16 * fine), sand); wet = 1.0 - sand;
        }
        // Through its side: light falling into deep water, the sea floor, whatever swims there.
        soft = 0.30;
        if (beside) {
        float bottom = 0.80 + 0.07 * sin(side_.x * 6.0 + id) + 0.03 * sin(side_.x * 17.0), low = smoothstep(bottom - px, bottom + px, deep);
        wall = mix(vec3(0.05, 0.56, 0.60), vec3(0.004, 0.085, 0.24), smoothstep(0.0, 0.70, deep));
        wall += vec3(0.10, 0.26, 0.24) * smoothstep(0.55, 0.95, vnoise(vec2((side_.x + deep * 0.35) * 9.0 + 0.3 * sin(t * 0.3), t * 0.12))) * exp(-deep * 3.2);
        for (int i = 0; i < 6; i++) { float k = float(i); vec2 f = side_ - vec2(mod(0.12 * k + 0.035 * t * (1.0 + 0.2 * k) + id, 1.4) - 0.7 + (abs(no.x) > abs(no.z) ? 0.0 : 3.0), 0.24 + 0.075 * k + 0.02 * sin(t * 0.8 + k * 2.0)); f /= 0.026; float fish = max(length(f * vec2(0.62, 1.7)) - 1.0, -9.0); fish = min(fish, max(abs(f.y) - (-f.x - 1.2) * 0.8, max(-f.x - 2.4, f.x + 1.1))); wall = mix(wall, k < 2.0 ? vec3(1.0, 0.36, 0.08) : vec3(0.70, 0.90, 0.92), 0.85 * smoothstep(0.12, -0.05, fish)); }
        float reef_ = bottom - 0.10 * pow(vnoise(vec2(side_.x * 16.0, id)), 2.0) - 0.03 * vnoise(vec2(side_.x * 50.0, id));
        wall = mix(wall, mix(vec3(0.70, 0.13, 0.20), vec3(0.80, 0.42, 0.16), vnoise(vec2(side_.x * 9.0, 2.0))) * (0.5 + 0.5 * vnoise(side_ * 60.0)), smoothstep(reef_ - px, reef_ + px, deep));
        wall = mix(wall, vec3(0.66, 0.55, 0.37) * (0.62 + 0.4 * fine) * (1.0 - 0.8 * (deep - bottom)), low);
        wall = mix(wall, vec3(0.86, 0.97, 0.96), smoothstep(0.010 + px, 0.004, deep + 0.004) * 0.8); soft = 0.30 * (1.0 - low);
        }
      } else if (IS(1.0)) {
        // Dunes: wind lines; the glyph is an oasis, green along its banks.
        if (above) {
        float wind = sin((own.x * 0.8 + own.z * 0.5 + 0.07 * big) * 150.0 + 5.0 * big);
        top_ = mix(vec3(0.84, 0.47, 0.19), vec3(0.93, 0.62, 0.31), big) * (0.95 + 0.05 * wind * smoothstep(0.012, 0.004, px)) * (0.94 + 0.10 * grain_);
        top_ = mix(top_, mix(vec3(0.20, 0.36, 0.08), vec3(0.36, 0.48, 0.13), fine), smoothstep(0.036, 0.014, g + 0.016 * (fine - 0.5)));
        }
        water = 1.0; shoal = vec3(0.09, 0.60, 0.56);
        wall = strata(side_, id, vec3(0.86, 0.55, 0.27), vec3(0.72, 0.36, 0.17), vec3(0.50, 0.24, 0.14));
      } else if (IS(2.0)) { top_ = mix(vec3(0.060, 0.150, 0.045), vec3(0.17, 0.27, 0.070), big) * (0.72 + 0.5 * fine); water = 1.0; shoal = vec3(0.12, 0.45, 0.45); wall = strata(side_, id, vec3(0.13, 0.075, 0.042), vec3(0.32, 0.20, 0.115), vec3(0.27, 0.25, 0.245)); }
      else if (IS(3.0)) {
        // Snow, blue in its hollows; the glyph is a frozen lake, cracked.
        if (above) {
        top_ = mix(vec3(0.70, 0.80, 0.95), vec3(0.96, 0.97, 1.0), smoothstep(0.25, 0.65, big)) * (0.97 + 0.05 * grain_);
        float in_ = smoothstep(px, -px, g), crack_ = smoothstep(0.035, 0.0, abs(valueNoise(own * 13.0 + id) - 0.5)) * 0.6 + smoothstep(0.03, 0.0, abs(valueNoise(own * 21.0 + 9.0) - 0.5)) * 0.4;
        vec3 ice_ = mix(vec3(0.22, 0.60, 0.80), vec3(0.030, 0.22, 0.46), smoothstep(0.0, -0.045, g)); ice_ = mix(ice_, vec3(0.72, 0.90, 0.98), crack_ * 0.6);
        top_ = mix(top_ * (1.0 - 0.22 * smoothstep(0.018, 0.0, g)), ice_, in_); wet = in_ * 0.8;
        }
        if (beside) wall = mix(strata(side_, id, vec3(0.42, 0.50, 0.62), vec3(0.30, 0.36, 0.47), vec3(0.20, 0.235, 0.32)), vec3(0.90, 0.94, 1.0), smoothstep(0.002, -0.002, deep - 0.085 - 0.05 * vnoise(vec2(side_.x * 8.0, id)) - 0.05 * pow(vnoise(vec2(side_.x * 26.0, id)), 3.0)));
      } else if (IS(4.0)) {
        // The city: dark blocks and a grid of streets; the glyph is the avenues, lit.
        vec2 q = own.xz * 11.0, c_ = abs(fract(q) - 0.5); float street = smoothstep(0.43, 0.46, max(c_.x, c_.y));
        top_ = mix(vec3(0.040, 0.050, 0.085) * (0.7 + 0.8 * hash12(floor(q))), vec3(0.10, 0.10, 0.13), street);
        float in_ = smoothstep(px, -px, d), flow = 0.72 + 0.28 * sin(own.x * 70.0 + own.z * 62.0 - t * 3.0);
        top_ = mix(top_, vec3(0.16, 0.13, 0.11), in_); lit += topward * vec3(1.0, 0.56, 0.17) * (in_ * (0.70 + 0.45 * flow) + 0.26 * exp(-max(d, 0.0) * 34.0) * (1.0 - in_)) * (0.65 + 0.35 * lamps);
        lit += topward * vec3(1.0, 0.62, 0.26) * street * 0.10 * step(0.72, hash12(floor(own.xz * 60.0))) * lamps;
        wall = strata(side_, id, vec3(0.16, 0.165, 0.20), vec3(0.20, 0.19, 0.22), vec3(0.13, 0.13, 0.17));
        // Under it, the trains.
        if (beside) {
        float tube = abs(deep - 0.27) - 0.052, run = fract(side_.x * 0.8 - t * 0.10 + id * 0.3);
        wall = mix(wall, vec3(0.030, 0.032, 0.045), smoothstep(px, -px, tube)); float car = smoothstep(px, -px, abs(deep - 0.275) - 0.032) * step(run, 0.52); wall = mix(wall, vec3(0.45, 0.50, 0.56), car); lit += vec3(1.0, 0.80, 0.45) * car * smoothstep(px, -px, abs(deep - 0.265) - 0.012) * step(0.28, fract(run * 26.0)) * 0.95;
        }
      } else if (IS(5.0)) {
        // Black rock, and the glyph running with fire.
        if (above) {
        float plate = smoothstep(0.05, 0.0, abs(valueNoise(own * 9.0 + id) - 0.5)); top_ = mix(vec3(0.050, 0.040, 0.046), vec3(0.115, 0.085, 0.085), big) * (0.65 + 0.7 * fine);
        float in_ = smoothstep(px, -px, d), crust = smoothstep(0.42, 0.66, valueNoise(own * 26.0 + vec3(t * 0.12, 0.0, t * 0.09))), core = smoothstep(0.0, -0.035, d);
        vec3 fire = mix(vec3(0.95, 0.085, 0.008), vec3(1.5, 0.62, 0.10), core) * (1.0 - 0.72 * crust * (1.0 - 0.4 * core));
        lit += topward * fire * in_ + topward * vec3(0.75, 0.085, 0.012) * (0.55 * exp(-max(d, 0.0) * 30.0) * (1.0 - in_) + 0.28 * plate * smoothstep(0.35, 0.7, sin(t * 0.5 + big * 9.0)));
        top_ *= 1.0 - in_;
        }
        if (beside) {
        wall = strata(side_, id, vec3(0.065, 0.052, 0.058), vec3(0.105, 0.070, 0.070), vec3(0.075, 0.050, 0.055));
        float vein = abs(vnoise(vec2(side_.x * 4.0 + id, side_.y * 3.2)) - 0.5) * 0.24, heat_ = smoothstep(0.012, 0.0, vein - 0.020 * deep), chamber = length((side_ - vec2(abs(no.x) > abs(no.z) ? 0.0 : 3.0, 0.92)) * vec2(0.85, 1.6)) - 0.30 - 0.05 * sin(side_.x * 14.0);
        heat_ = max(heat_ * smoothstep(0.08, 0.25, deep), smoothstep(0.02, -0.02, chamber)); lit += mix(vec3(0.85, 0.07, 0.008), vec3(1.4, 0.50, 0.07), heat_ * vnoise(side_ * 14.0 + t * 0.2)) * heat_ * (1.0 - topward) + vec3(0.6, 0.05, 0.01) * 0.30 * exp(-max(chamber, 0.0) * 9.0) * (1.0 - topward);
        }
      } else if (IS(6.0)) {
        // Meadow: mown one way and the other, sown with flowers; the glyph is a pale path.
        top_ = mix(vec3(0.20, 0.42, 0.075), vec3(0.40, 0.58, 0.13), big) * (0.80 + 0.32 * fine);
        vec2 f = own.xz * 44.0, fc = floor(f); float bloom_ = step(0.70, hash12(fc + id)) * smoothstep(0.34, 0.16, length(f - fc - 0.3 - 0.4 * vec2(hash12(fc + 4.0), hash12(fc + 9.0)))) * smoothstep(0.35, 0.55, big); float hue = hash12(fc + 17.0);
        top_ = mix(top_, hue < 0.4 ? vec3(0.98, 0.95, 0.88) : hue < 0.7 ? vec3(0.98, 0.74, 0.10) : vec3(0.86, 0.13, 0.12), bloom_);
        if (corner < 0.5) { top_ *= 1.0 - 0.35 * smoothstep(0.016, 0.0, g); top_ = mix(top_, vec3(1.0, 0.89, 0.66) * (0.90 + 0.14 * fine), smoothstep(px, -px, d)); soft = 1.7 * smoothstep(px, -px, d); }
        wall = strata(side_, id, vec3(0.20, 0.115, 0.060), vec3(0.50, 0.32, 0.17), vec3(0.44, 0.39, 0.33));
      } else if (IS(7.0)) {
        // Lavender, in rows that bend with the ground; the glyph is where nothing was planted.
        float row = sin((own.z + 0.02 * sin(own.x * 7.0)) * 105.0), crop = smoothstep(-0.35, 0.45, row);
        top_ = mix(vec3(0.30, 0.33, 0.13), mix(vec3(0.30, 0.12, 0.62), vec3(0.58, 0.32, 0.86), fine), crop * smoothstep(0.004, 0.016, g));
        top_ = mix(top_, vec3(1.0, 0.90, 0.68) * (0.90 + 0.14 * fine), smoothstep(px, -px, d)); soft = 1.7 * smoothstep(px, -px, d); wall = strata(side_, id, vec3(0.27, 0.15, 0.085), vec3(0.68, 0.50, 0.32), vec3(0.60, 0.54, 0.45));
      } else if (IS(8.0)) {
        top_ = mix(vec3(0.72, 0.26, 0.105), vec3(0.88, 0.44, 0.20), big) * (0.82 + 0.26 * fine); top_ = mix(top_, vec3(0.30, 0.36, 0.13), 0.7 * smoothstep(0.030, 0.012, g + 0.02 * (fine - 0.5))); water = 1.0; shoal = vec3(0.10, 0.66, 0.60); pool = vec3(0.010, 0.25, 0.32);
        if (beside) { float band = side_.y * 17.0 + 1.6 * vnoise(vec2(side_.x * 2.6 + id, 1.0)), bi = floor(band); wall = mix(mix(vec3(0.62, 0.17, 0.075), vec3(0.92, 0.56, 0.32), hash12(vec2(bi, 3.0))), mix(vec3(0.62, 0.17, 0.075), vec3(0.92, 0.56, 0.32), hash12(vec2(bi + 1.0, 3.0))), smoothstep(0.86, 1.0, fract(band))) * (0.80 + 0.3 * vnoise(vec2(side_.x * 34.0, side_.y * 7.0))); }
      } else if (IS(9.0)) { top_ = mix(vec3(0.33, 0.25, 0.060), vec3(0.62, 0.32, 0.070), big) * (0.74 + 0.45 * fine); top_ = mix(top_, vec3(0.80, 0.17, 0.035), 0.65 * step(0.80, hash12(floor(own.xz * 70.0) + id))); water = 1.0; shoal = vec3(0.16, 0.42, 0.50); pool = vec3(0.012, 0.085, 0.20); wall = strata(side_, id, vec3(0.16, 0.085, 0.050), vec3(0.42, 0.23, 0.115), vec3(0.30, 0.25, 0.24)); }
      else { top_ = mix(vec3(0.27, 0.42, 0.13), vec3(0.46, 0.56, 0.22), big) * (0.82 + 0.28 * fine); top_ = mix(top_, vec3(0.98, 0.66, 0.74), 0.85 * step(0.70, hash12(floor(own.xz * 62.0) + id)) * smoothstep(0.30, 0.55, big)); water = 1.0; shoal = vec3(0.20, 0.55, 0.58); pool = vec3(0.020, 0.17, 0.30); wall = strata(side_, id, vec3(0.20, 0.11, 0.075), vec3(0.47, 0.31, 0.22), vec3(0.38, 0.35, 0.36)); }
      if (water > 0.5 && above) {
        // The glyph is water: shallow at the bank, deep in the middle, a bright line where it laps.
        float in_ = smoothstep(px, -px, g); vec3 w = mix(shoal, pool, smoothstep(-0.004, -0.042, g)); w += 0.10 * shoal * sin(own.x * 60.0 + own.z * 50.0 + t * 1.2 + 9.0 * fine);
        top_ *= 1.0 - 0.38 * smoothstep(0.014, 0.0, g) * (1.0 - in_); top_ = mix(top_, w, in_); top_ = mix(top_, vec3(0.86, 0.95, 0.93), 0.75 * smoothstep(0.0035 + px, 0.0, abs(g + 0.005))); wet = in_;
      }
      // The turf hangs over the edge a little.
      float hem = 0.018 + 0.030 * vnoise(vec2(side_.x * 30.0, id)) * (IS(0.0) || IS(4.0) ? 0.0 : 1.0);
      if (IS(0.0) || IS(4.0)) hem = 0.0;
      stuff = mix(wall, top_, max(topward, smoothstep(hem + px, hem - px, deep) * step(0.001, hem)));
      wet *= topward;
      if (wet > 0.0) { vec3 q = own * 30.0; n = normalize(n + OUT(vec3(valueNoise(q + vec3(t * 0.9, 0.0, 0.0)) - 0.5, 0.0, valueNoise(q + vec3(9.0, 0.0, t * 0.8)) - 0.5)) * 0.20 * wet); }
      ao *= mix(1.0, 0.80 + 0.20 * smoothstep(0.0, 0.10, deep), 1.0 - topward);
    } else if (kind < 1.5) {
      float h = 0.7 + 0.6 * mine; soft = 0.35;
      stuff = IS(2.0) ? mix(vec3(0.030, 0.135, 0.075), vec3(0.090, 0.25, 0.095), mine) * (0.85 + 0.35 * b.part.w) : IS(3.0) ? mix(vec3(0.045, 0.13, 0.11), vec3(0.93, 0.96, 1.0), smoothstep(0.25, 0.62, no.y + 0.35 * valueNoise(own * 60.0))) : IS(6.0) ? mix(vec3(0.13, 0.35, 0.060), vec3(0.36, 0.52, 0.10), mine)
        : IS(7.0) ? vec3(0.085, 0.20, 0.075) * h : IS(9.0) ? (mine < 0.33 ? vec3(0.86, 0.20, 0.035) : mine < 0.66 ? vec3(0.95, 0.47, 0.055) : vec3(0.70, 0.085, 0.045)) : IS(10.0) ? mix(vec3(0.96, 0.50, 0.62), vec3(1.0, 0.76, 0.82), mine) : vec3(0.13, 0.33, 0.085);
      stuff *= 0.80 + 0.36 * valueNoise(own * 70.0 + mine * 9.0); ao *= 0.72 + 0.28 * smoothstep(-0.4, 0.6, no.y);
    } else if (kind < 2.5) {
      if (mine > 9.0) {
        // A tower: glass and stone, its windows coming on where the sun is not.
        float own_ = fract(mine) + 0.01; stuff = mix(vec3(0.10, 0.125, 0.19), vec3(0.30, 0.28, 0.32), own_);
        if (abs(no.y) < 0.5) { vec2 w = vec2((abs(no.x) > 0.5 ? own.z : own.x) * 58.0, own.y * 50.0), c_ = floor(w); vec2 f = abs(fract(w) - 0.5); float pane = smoothstep(0.36, 0.28, f.x) * smoothstep(0.34, 0.26, f.y); float on = step(0.52, hash12(c_ + floor(mine * 97.0) + 3.0 * floor(t * 0.03 + hash12(c_) * 5.0))); stuff = mix(stuff, vec3(0.10, 0.17, 0.27), pane); lit += mix(vec3(1.0, 0.66, 0.28), vec3(0.72, 0.86, 1.0), step(0.86, hash12(c_ + 41.0))) * pane * on * (0.25 + 0.75 * lamps); wet = pane * 0.35; }
      } else if (mine > 1.5) stuff = vec3(0.93, 0.90, 0.83);
      else { stuff = IS(3.0) || IS(2.0) ? vec3(0.36, 0.19, 0.10) : vec3(0.92, 0.85, 0.72); if (abs(no.y) < 0.5) { vec2 f = abs(fract(vec2((abs(no.x) > 0.5 ? own.z : own.x) * 31.0, 0.5)) - 0.5); lit += vec3(1.0, 0.62, 0.22) * smoothstep(0.26, 0.20, f.x) * smoothstep(0.012, 0.008, abs(own.y - ext.y + 0.018)) * lamps; } }
    } else if (kind < 3.5) stuff = IS(3.0) ? vec3(0.95, 0.97, 1.0) : mine < 0.15 ? (IS(10.0) ? vec3(0.78, 0.105, 0.045) : vec3(0.72, 0.08, 0.05)) : mine < 0.3 ? vec3(0.42, 0.21, 0.12) : IS(7.0) ? vec3(0.82, 0.36, 0.18) : vec3(0.66, 0.20, 0.10);
    else if (kind < 4.5) {
      vec3 facet = normalize(cross(dFdx(b.box), dFdy(b.box))); facet *= sign(dot(facet, b.nBox)); if (!IS(8.0) && !IS(5.0) && !IS(1.0)) n = normalize(mix(b.n, normalize(b.n + facet - b.nBox), 0.85));
      float up_ = own.y - ext.y + 0.07; stuff = vec3(0.34, 0.32, 0.33) * (0.75 + 0.5 * valueNoise(own * 24.0));
      if (IS(3.0)) stuff = mix(mix(vec3(0.24, 0.27, 0.36), vec3(0.38, 0.41, 0.50), valueNoise(own * 19.0)), vec3(0.97, 0.98, 1.0), smoothstep(-0.02, 0.02, up_ - 0.36 * b.part.w - 0.075 * (valueNoise(own * vec3(26.0, 5.0, 26.0)) - 0.5)));
      else if (IS(1.0)) stuff = vec3(0.90, 0.64, 0.34) * (0.88 + 0.2 * valueNoise(own * 40.0));
      else if (IS(8.0)) { float band = own.y * 34.0 + valueNoise(own * 6.0); stuff = mix(vec3(0.60, 0.16, 0.070), vec3(0.94, 0.56, 0.31), hash12(vec2(floor(band), 3.0))) * (0.82 + 0.3 * valueNoise(own * vec3(40.0, 4.0, 40.0))); if (no.y > 0.7) stuff = vec3(0.86, 0.46, 0.22); }
      else if (IS(5.0)) { stuff = vec3(0.085, 0.062, 0.068) * (0.6 + 0.8 * valueNoise(own * 26.0)); float an_ = valueNoise(own * vec3(20.0, 3.0, 20.0) + id), stream = smoothstep(0.045, 0.0, abs(an_ - 0.5)) * smoothstep(0.02, 0.16, up_); lit += mix(vec3(0.85, 0.07, 0.008), vec3(1.4, 0.5, 0.07), stream * up_ * 5.0) * stream * (0.75 + 0.25 * sin(t * 1.7 - own.y * 40.0)); }
    } else if (kind < 5.5) { stuff = vec3(0.8); lit = IS(5.0) ? vec3(1.7, 0.55, 0.08) * (0.85 + 0.15 * sin(t * 2.3)) : vec3(1.6, 1.15, 0.50) * (0.55 + 0.45 * pow(0.5 + 0.5 * sin(t * 1.3 + id), 4.0)); }
    else if (kind < 6.5) stuff = vec3(0.17, 0.095, 0.055);
    else stuff = mine > 0.5 ? vec3(0.78, 0.075, 0.050) : vec3(0.95, 0.94, 0.90);

    // First light: rose from the low sun behind the clouds, and a blue sky over everything the rose misses.
    float key = keyTone(n), shade = smoothstep(0.03, 0.80, key);
    vec3 sky = mix(vec3(0.23, 0.265, 0.47), vec3(1.06, 0.90, 0.80), shade) * (0.52 + 0.66 * key);
    vec3 tone = stuff * sky * pow(vec3(ao), vec3(1.12, 1.0, 0.82)) + stuff * soft * vec3(0.10, 0.12, 0.10);
    tone += vec3(0.92, 0.80, 0.86) * wet * (0.030 + 0.55 * pow(1.0 - max(dot(n, b.view), 0.0), 4.0)) * (0.3 + 0.7 * shade);
    tone *= 1.0 + 0.12 * b.emphasis + 0.32 * b.crest;
    // The little sun.
    float faces = clamp((0.24 + 0.76 * dot(n, L)) * (1.0 + soft), 0.0, 1.0);
    vec3 sunlight = mix(vec3(1.0, 0.55, 0.22), vec3(1.0, 0.90, 0.68), smoothstep(0.1, 0.8, day));
    vec3 glow = stuff * sunlight * b.power * 1.45 * faces * b.seen * mix(1.0, ao, 0.6) / (1.0 + 1.25 * d2);
    glow += vec3(1.0, 0.86, 0.56) * wet * b.power * b.seen * (1.6 * pow(max(dot(n, normalize(L + b.view)), 0.0), 60.0) + 0.16 * pow(max(dot(n, normalize(L + b.view)), 0.0), 8.0)) / (1.0 + 0.6 * d2);
    glow += lit + stuff * uAccent * (b.heat * 0.35 + (b.joint.x + b.joint.y) * 0.5 * exp(-5.0 * (ext.x - abs(own.x))));
    if (kind < 0.5) doorway(b, vec3(0.34, 0.24, 0.18), key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.005, noiseScale: 1.6, drift: [0.010, 0.003] },
    SHADING: { ambient: 0.05, fill: 0.24, mistFloor: 1.0, dimSelected: 0.30, grainAmount: 0.004, doorWidth: 0.30 },
    LANTERN: { blend: 'over', haloSize: 4.2, trailGain: 0.10 },
    DUST: { ambientCount: 60, fall: [-0.002, -0.006], wander: 0.05, size: [1.2, 2.0], alpha: [0.10, 0.25], twinkle: 0.8 },
  },
  glsl: {
    // First light over a sea of cloud: the sun still under it, the high cirrus already lit, balloons up early.
    air: /* glsl */ `
    float puff(float x, float k) {      // the top of a bank of cumulus: round heads on round heads
      float h = vnoise(vec2(x * 0.9 + k * 7.0, k)) * 0.55, s = 2.1, w = 0.30;
      for (int i = 0; i < 4; i++) { float v = vnoise(vec2(x * s + k * 11.0, k + float(i) * 3.0)); h += w * sqrt(max(1.0 - pow(abs(v * 2.0 - 1.0), 1.5), 0.0)); s *= 2.35; w *= 0.42; }
      return h;
    }
    void balloon(inout vec3 c, vec2 q, vec3 one, vec3 two, float haze, float px) {      // q: from its middle, its radius one
      if (max(abs(q.x), abs(q.y + 0.45)) > 1.47 + px) return;
      float neck = smoothstep(0.1, -1.25, q.y), wide = mix(1.0, 0.24, neck * neck * (3.0 - 2.0 * neck));
      float bag = q.y > 0.0 ? length(q) - 1.0 : max(abs(q.x) - wide, -1.25 - q.y);
      float u = q.x / max(q.y > 0.0 ? sqrt(max(1.0 - q.y * q.y, 0.001)) : wide, 0.05), gore = sin(asin(clamp(u, -1.0, 1.0)) * 7.0);
      vec3 cloth = mix(one, two, smoothstep(-0.2, 0.2, gore)) * (0.58 + 0.62 * smoothstep(1.1, -0.9, u - 0.35 * q.y));
      cloth = mix(cloth, vec3(1.0, 0.92, 0.78), 0.8 * smoothstep(0.10, 0.06, abs(q.y - 0.05)));
      c = mix(c, mix(cloth, c, haze), smoothstep(px, -px, bag));
      vec2 e = abs(q - vec2(0.0, -1.78)) - vec2(0.15, 0.12); c = mix(c, mix(vec3(0.24, 0.12, 0.07), c, haze), smoothstep(px, -px, max(e.x, e.y)));
      c = mix(c, mix(vec3(0.24, 0.12, 0.07), c, haze), 0.7 * smoothstep(px, -px, abs(abs(q.x) - 0.18) - 0.012) * step(-1.68, q.y) * step(q.y, -1.22));
    }
    vec3 airAt(AirIn a) {
      float vh = a.frag.y / max(a.uv.y, 1.0e-4), px = 1.0 / vh, t = a.time;
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
      vec2 s = p - vec2(-0.36, -0.20); float sun = dot(s, s);
      // The cloud sea: bank before bank, gold where it faces the sun, blue violet in its folds. Laid from the nearest back:
      // under a bank that covers the pixel nothing is worked out, neither the banks behind it nor the sky.
      vec3 sea = vec3(0.0); float open_ = 1.0;
      for (int i = 5; i >= 0; i--) {
        float k = float(i), z = 1.0 + 0.0 * k, near = k / 5.0, wide = mix(5.5, 1.35, near), x = p.x * wide + t * mix(0.006, 0.020, near) + k * 3.7;
        if (p.y > -0.222 - 0.056 * k + 0.432 * mix(0.050, 0.185, near)) continue;      // over its highest head
        float h = -0.235 - 0.056 * k + mix(0.050, 0.185, near) * (puff(x, k) - 0.62), d = h - p.y; if (d < -0.012) continue;
        float body = vnoise(vec2(x * 3.2, p.y * wide * 4.4) + k) * 0.58 + vnoise(vec2(x * 8.0, p.y * wide * 10.0) + k) * 0.42, head = d / mix(0.05, 0.17, near);
        float slope = (puff(x + 0.05, k) - puff(x - 0.05, k)) * 1.7;       // which way the head of it faces
        float light = clamp(1.04 - 0.80 * head - 0.85 * (body - 0.5) + slope * (s.x > 0.0 ? 0.42 : -0.42), 0.0, 1.0);
        vec3 cloud = mix(vec3(0.41, 0.33, 0.62), vec3(0.93, 0.56, 0.55), smoothstep(0.0, 0.50, light)); cloud = mix(cloud, vec3(1.08, 0.86, 0.70), smoothstep(0.42, 0.95, light));
        cloud += vec3(0.20, 0.10, 0.01) * exp(-sun / 0.16); cloud = mix(cloud, vec3(0.98, 0.66, 0.56), 0.50 * (1.0 - near));
        float in_ = smoothstep(-0.0035 - 0.004 * near, 0.0035 + 0.004 * near, d); sea += cloud * in_ * open_; open_ *= 1.0 - in_;
        if (in_ >= 1.0) break;
      }
      vec3 c = vec3(0.0);
      if (open_ > 0.0) {
      // The sky, from deep morning blue down through lilac and rose to gold.
      c = mix(vec3(1.02, 0.66, 0.40), vec3(0.98, 0.52, 0.46), smoothstep(-0.30, -0.10, p.y));
      c = mix(c, vec3(0.66, 0.47, 0.66), smoothstep(-0.14, 0.12, p.y)); c = mix(c, vec3(0.33, 0.43, 0.74), smoothstep(0.04, 0.34, p.y)); c = mix(c, vec3(0.20, 0.34, 0.68), smoothstep(0.28, 0.56, p.y));
      c += vec3(0.42, 0.24, 0.08) * exp(-sun / 0.085) + vec3(0.30, 0.13, 0.03) * exp(-sun / 0.5);
      // Rays, wide and slow, standing up out of the cloud.
      float turn = atan(s.x, s.y + 0.10); c += vec3(0.15, 0.085, 0.045) * smoothstep(0.45, 0.9, vnoise(vec2(turn * 5.0 + 3.0, t * 0.03))) * exp(-sun / 0.45) * smoothstep(-0.02, 0.12, s.y);
      // Cirrus: combed out by a wind far up.
      if (p.y > -0.05) {
      vec2 w = vec2(p.x * 1.1 + p.y * 0.8 + t * 0.003, p.y * 4.6 - p.x * 0.75);
      float hair = vnoise(w * vec2(1.6, 2.2) + 0.9 * vnoise(w * 2.0)) * 0.6 + vnoise(w * vec2(3.0, 13.0) + 4.0) * 0.4;
      c = mix(c, vec3(1.02, 0.80, 0.74), 0.62 * smoothstep(0.50, 0.86, hair) * smoothstep(-0.05, 0.16, p.y)); }
      // Lands far off, hanging as these do, each with its thread of falling water.
      for (int i = 0; i < 3; i++) {
        float k = float(i), size = i == 0 ? 0.085 : i == 1 ? 0.050 : 0.034; vec2 at = i == 0 ? vec2(0.40 * a.aspect, -0.055) : i == 1 ? vec2(-0.335 * a.aspect, 0.185) : vec2(0.27 * a.aspect, 0.30);
        vec2 q = (p - at - vec2(0.0, 0.004 * sin(t * 0.25 + k * 2.0))) / size; if (abs(q.x) > 1.3 || abs(q.y) > 2.4) continue;
        float cut = 1.0 - q.x * q.x, crown = 0.16 * vnoise(vec2(q.x * 3.0 + k, k)) * step(0.0, cut) + 0.13 * vnoise(vec2(q.x * 13.0, k + 2.0)) * smoothstep(0.0, 0.3, cut), root = -max(cut, 0.0) * (0.55 + 0.50 * vnoise(vec2(q.x * 4.5 + k * 3.0, 5.0)) + 0.18 * vnoise(vec2(q.x * 17.0, 8.0)));
        float in_ = smoothstep(px / size, -px / size, max(q.y - crown * smoothstep(0.0, 0.2, cut), root - q.y)) * step(0.0, cut);
        vec3 far = mix(vec3(0.27, 0.23, 0.42), vec3(0.24, 0.33, 0.33), smoothstep(-0.05, 0.03, q.y)) * (0.92 + 0.30 * smoothstep(0.4, -0.8, q.x));
        c = mix(c, mix(far, c, 0.42 + 0.10 * k), in_);
        float fall = smoothstep(0.045, 0.015, abs(q.x - 0.42)) * smoothstep(0.03, -0.02, q.y) * smoothstep(-2.3, -0.3, q.y); c = mix(c, vec3(1.0, 0.90, 0.86), 0.55 * fall * (0.7 + 0.3 * vnoise(vec2(q.x * 30.0, q.y * 9.0 + t * 2.2))));
      }
      balloon(c, (p - vec2(0.345 * a.aspect + 0.010 * sin(t * 0.05), 0.115 + 0.008 * sin(t * 0.16))) / 0.034, vec3(0.82, 0.12, 0.10), vec3(0.98, 0.70, 0.30), 0.10, px / 0.034);
      balloon(c, (p - vec2(-0.29 * a.aspect + 0.008 * sin(t * 0.04 + 2.0), 0.335 + 0.006 * sin(t * 0.13 + 1.0))) / 0.021, vec3(0.10, 0.32, 0.52), vec3(0.96, 0.90, 0.80), 0.22, px / 0.021);
      balloon(c, (p - vec2(-0.42 * a.aspect + 0.006 * sin(t * 0.05 + 4.0), 0.265 + 0.007 * sin(t * 0.15 + 3.0))) / 0.026, vec3(0.90, 0.42, 0.10), vec3(0.52, 0.12, 0.30), 0.18, px / 0.026);
      // Birds.
      for (int i = 0; i < 6; i++) { float k = float(i); vec2 q = (p - vec2(mod(0.55 + t * 0.010, 2.8) - 1.4 - 0.030 * k + 0.012 * sin(k * 3.0), 0.045 + 0.013 * sin(k * 2.4) + 0.012 * k)) / 0.0085; if (max(abs(q.x) - 1.1, abs(q.y - 0.2) - 0.75) > px / 0.0085) continue; float beat = sin(t * 5.0 + k * 1.7), e = abs(q.y - (0.25 + 0.5 * beat) * (abs(q.x) - 0.25 * q.x * q.x)) - 0.13; c = mix(c, vec3(0.13, 0.10, 0.22), 0.8 * smoothstep(px / 0.0085, -px / 0.0085, max(e, abs(q.x) - 1.1))); }
      }
      c = sea + c * open_;
      c += vec3(0.05, 0.03, 0.035) * exp(-dot(a.toCentre, a.toCentre) / 1.2);
      return c;
    }`,
    // The little sun: white at the heart, a corona that turns, daylight in the air round it.
    light: /* glsl */ `
    float lightCover(LightIn l) {
      float on = min(l.power, 1.0);
      if (l.part < 0.5) return clamp(0.80 * exp(-l.r * l.r * 3.4) * min(l.power, 1.4), 0.0, 1.0) * smoothstep(2.05, 1.2, l.r);
      float a = atan(l.uv.y, l.uv.x), flare = 0.5 + 0.5 * vnoise(vec2(cos(a) * 3.0 + l.time * 0.12, sin(a) * 3.0 - l.time * 0.10));
      return max(smoothstep(0.100, 0.086, l.r), 0.85 * exp(-max(l.r - 0.085, 0.0) * mix(30.0, 11.0, flare * flare))) * on;
    }
    vec3 lightAt(LightIn l) {
      vec3 c = l.part < 0.5 ? mix(uAccent, vec3(1.0, 0.93, 0.70), 0.62) : mix(uAccent, vec3(1.0, 0.99, 0.90), smoothstep(0.20, 0.07, l.r));
      return c * lightCover(l);
    }`,
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) { return vec4(vec3(1.0, 0.86, 0.62) * smoothstep(1.0, 0.2, length(m.pc)) * m.alpha * (0.6 + 2.0 * m.warm), 1.0); }`,
  },
  body: { kind: 'mesh', mesh: land, round: 0.03, look: LOOK, door: 'round', echo: false },
};
