// THEME: elements. Every block is made of what a bender bends: water, earth, fire, air, and the rarer things in each (ice,
// metal, lightning...). One kind can be chosen, and goes round the loop block by block (app/design.py theme_forms has the
// names, home/src/bending.js the picker); left alone, the loop shows them all, one to a block. Behind it, ink and wash:
// pillars of rock standing in mist before a great low moon, in the light of whichever element is bent. The light is a
// spirit with a bead of each element going round it. The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- what is bent
const FORMS = ['water', 'ice', 'healing', 'plant', 'blood', 'earth', 'crystal', 'sand', 'metal', 'lava', 'fire', 'blue-fire', 'lightning', 'combustion', 'air', 'flight', 'spirit'];
const FAMILY = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
// What has no body: nothing of it is a block but the light and the wind that keep a block's shape (SHEER, below).
const BODILESS = new Set(['healing', 'fire', 'blue-fire', 'lightning', 'combustion', 'air', 'flight', 'spirit'].map((name) => FORMS.indexOf(name)));
// The sky over each: its own element's, but for these. The last number: how far a storm has darkened it.
const SKIES = { fire: [0, 0, 1, 0, 0.62], 'blue-fire': [0.70, 0, 0.12, 0, 0.72], lightning: [0.95, 0, 0, 0, 1], combustion: [0, 0, 1, 0, 0.80], air: [0.25, 0, 0, 0.75, 0.30], spirit: [0.35, 0, 0, 0.55, 0.80] };
const SPREAD = 0.055, TURNING = 0.95, DUSK = 1.6;      // s: from one block to the next; for a block to go over; for the sky to
const place = [0, 0, 0, 0], storm = { value: 0 };                            // how far the sky is water's, earth's, fire's, air's (none: the painting's own)
let count = 17, from = null, to = null, chosen = 'all', began = -1e3, start = 0, clock = 0, was = [0, 0, 0, 0, 0], changed = false;
const kindOf = (i, name) => (FORMS.includes(name) ? FORMS.indexOf(name) : Math.min(FORMS.length - 1, Math.floor((i * FORMS.length) / count)));
const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const over = (i, time) => { const d = Math.abs(i - start) % count; return Math.min(1, Math.max(0, (time - began - Math.min(d, count - d) * SPREAD) / TURNING)); };
const skyOf = (name) => SKIES[name] ?? [0, 1, 2, 3, 4].map((k) => (FORMS.includes(name) && FAMILY[FORMS.indexOf(name)] === k ? 1 : 0));
function setSky(t) { const next = skyOf(chosen); for (let k = 0; k < 4; k++) place[k] = was[k] + (next[k] - was[k]) * t; storm.value = was[4] + (next[4] - was[4]) * t; }
function begin() { if (from) return; chosen = document.documentElement.dataset.bending || 'all'; to = Array.from({ length: count }, (_, i) => kindOf(i, chosen)); from = to.slice(); setSky(1); was = [...place, storm.value]; }
/** Another kind of bending. @param block where the change starts  @param calm at once, for whoever asked for less motion */
function choose(name, { block = 0, calm = false } = {}) {
  begin();
  if (name === chosen) return;
  from = from.map((f, i) => (over(i, clock) > 0.5 ? to[i] : f)); was = [...place, storm.value];
  chosen = name; start = block; began = calm ? -1e3 : clock; changed = true;
  to = to.map((_, i) => kindOf(i, name));
}
function noted(i, k, time) {
  begin(); clock = time;
  if (i === 0) setSky(ease((time - began) / DUSK));
  return [from[i], to[i], over(i, time), 0];
}

/** How far a body has no body (src/theme.js sheer.of): between, it is going from one to the other. */
function bodiless(i, time) {
  begin();
  const a = BODILESS.has(from[i]), b = BODILESS.has(to[i]), t = over(i, time);
  return a === b ? +a : a ? 1 - t : t;
}

// What a block is built of: one body, whose skin moves, and loose pieces that become drops, flames, leaves, shards.
function block_(kit, block) {
  count = block.count;
  const [h, up, across] = block.half, r = 0.09, H = h - 0.006, U = up - 0.004, A = across - 0.004, few = block.count > 30;
  kit.carve({ half: [H, U, A], r, seg: 3, grid: few ? 8 : 10, part: [0, 0, 0, 0], field: (p) => { const d = [Math.abs(p[0]) - H + r, Math.abs(p[1]) - U + r, Math.abs(p[2]) - A + r]; return Math.hypot(...d.map((v) => Math.max(v, 0))) + Math.min(Math.max(...d), 0) - r; } });
  for (let k = 0, n = block.lite || few ? 14 : 26; k < n; k++) kit.ball({ seg: 7, round: 5, part: [1, k, 0, 0] });
}

const KINDS = /* glsl */ `
  #define IS_(a, k) (abs(a - float(k)) < 0.5)
  #define IS(k) IS_(kind, k)
  #define WATER 0
  #define ICE 1
  #define HEALING 2
  #define PLANT 3
  #define BLOOD 4
  #define EARTH 5
  #define CRYSTAL 6
  #define SAND 7
  #define METAL 8
  #define LAVA 9
  #define FIRE 10
  #define BLUE 11
  #define LIGHTNING 12
  #define COMBUSTION 13
  #define AIR 14
  #define FLIGHT 15
  #define SPIRIT 16
  bool bodiless(float k) { return IS_(k, HEALING) || k > 9.5; }
`;
const MOVE = /* glsl */ `${KINDS}
  /** How far a body's skin stands off its box here, along the way it faces. */
  float skinAt(float kind, vec3 p, float t, float id) {
    if (IS(WATER)) return -0.022 + 0.011 * (sin(p.x * 9.0 + t * 1.7 + id) + sin(p.z * 8.0 - t * 1.3) + sin(p.y * 10.0 + p.x * 4.0 + t));
    if (IS(BLOOD)) return -0.022 + 0.014 * (sin(p.x * 6.0 + t * 0.8 + id) + sin(p.z * 5.0 - t * 0.7 + p.y * 4.0));
    if (IS(ICE)) return -0.030 * floor(valueNoise(p * 3.4 + id) * 3.2) / 3.0;
    if (IS(EARTH)) return -0.046 * floor(valueNoise(p * 4.2 + id) * 4.0) / 3.0;
    if (IS(CRYSTAL)) return -0.055 * abs(fract(valueNoise(p * 2.6 + id) * 2.0) - 0.5);
    if (IS(SAND)) return -0.030 * valueNoise(p * 3.0 + vec3(t * 0.10, 0.0, id));
    if (IS(METAL)) return -0.004 - 0.016 * abs(sin(p.x * 5.0 + p.y * 4.0 + p.z * 6.0 + id));
    if (IS(PLANT)) return -0.030 * valueNoise(p * 7.0 + id);
    if (IS(LAVA)) return -0.034 * valueNoise(p * 4.0 + vec3(0.0, t * 0.08, id));
    return -0.012;
  }
  void moveAt(inout vec3 at, inout vec3 n, inout vec4 part, MoveIn m) {
    vec4 note = noteOf(m.block, 0);
    float kind = note.z < 0.5 ? note.x : note.y, there = 1.0, full = abs(2.0 * note.z - 1.0), t = m.time, id = m.block; full *= full * (3.0 - 2.0 * full);
    // To or from something with no body: it goes in to its middle, or comes out of it.
    if (bodiless(note.x) != bodiless(note.y)) { bool goes = bodiless(note.y); kind = goes ? note.x : note.y; there = goes ? 1.0 - smoothstep(0.0, 0.62, note.z) : smoothstep(0.38, 1.0, note.z); full = 1.0; }
    vec3 E = m.ext, rise = m.rise;
    if (part.x < 0.5) {
      const float e = 0.03;
      vec3 a = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))), b = cross(n, a);
      float d = skinAt(kind, at, t, id), da = skinAt(kind, at + a * e, t, id), db = skinAt(kind, at + b * e, t, id);
      vec3 to_ = normalize(n - (a * (da - d) + b * (db - d)) * full / e);
      at += n * (d * full + 0.045 * sin(3.14159 * note.z));
      n = to_; at *= there;
      return;
    }
    // A loose piece: k of them, each with numbers of its own.
    float k = part.y; vec3 r = hash33(vec3(k * 7.31 + 1.7, id * 3.17 + 2.0, 5.0)), q = hash33(vec3(id * 5.7 + 3.0, k * 3.71 + 9.0, 2.0));
    vec3 s = r * 2.0 - 1.0, w = abs(s); s /= max(w.x, max(w.y, w.z));                    // on the box's skin...
    float round_ = max(abs(s.x), abs(s.z)); vec3 rim = vec3(s.x / max(round_, 0.05), 1.0, s.z / max(round_, 0.05));   // ...on the edge of its tread...
    vec3 inside = (r * 2.0 - 1.0) * E * 0.84, way = (sign(rise) * E - inside) / (abs(rise) + 1.0e-3) * sign(rise);
    vec3 top = inside + rise * min(way.x, min(way.y, way.z)); if (top.y > E.y - 0.03 && max(abs(top.x), abs(top.z)) < 0.37) top = rim * E * vec3(0.86, 1.0, 0.86);   // ...where a thing let go would leave it, going up
    vec3 across = normalize(cross(rise, vec3(0.31, 0.52, 0.80))), away = cross(rise, across), c = vec3(0.0), o = at;
    float size = 0.0, life = 0.0;
    if (IS(LAVA) && k > 5.0) {
      life = fract(t * (0.50 + 0.45 * q.x) + q.y); size = (0.085 + 0.075 * q.z) * smoothstep(0.0, 0.22, life) * (1.0 - 0.92 * life) * 0.22;
      float h = dot(o, rise); vec3 thin = o - rise * h;
      c = top + rise * (life * 0.40 - 0.02) + (across * sin(t * 4.0 + k * 2.4) + away * cos(t * 3.1 + k)) * 0.035 * life;
      at = c + (thin * mix(1.0, 0.05, smoothstep(-0.45, 1.0, h)) + rise * (h * 2.0 + 0.55) + across * 0.55 * h * h * sin(t * 6.0 + k)) * size; n = normalize(thin + rise * 0.25 * h);
    } else if (IS(LAVA)) {
      life = fract(t * (0.22 + 0.2 * q.x) + q.y); size = 0.030 * (0.6 + q.z) * smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.85, life);
      c = top + rise * (0.34 * sin(3.14159 * life) - 0.02) + across * (life - 0.3) * (q.z - 0.5) * 0.6; at = c + o * size;
    } else if (IS(WATER) || IS(BLOOD)) {
      // Round the block, on rings of their own.
      float turn_ = r.x * 6.2832 + t * (IS(BLOOD) ? 0.16 : 0.22 + 0.25 * r.y), reach = 0.64 + 0.16 * q.y;
      c = across * cos(turn_) * reach + away * sin(turn_) * reach + rise * ((r.z - 0.5) * 1.05 + 0.04 * sin(t * 1.4 + k));
      size = k > 15.0 && !IS(WATER) ? 0.0 : 0.011 + 0.026 * q.x * q.x; at = c + o * size * (1.0 + 0.16 * sin(t * 5.0 + k + o * 3.0));
    } else if (IS(ICE) || IS(CRYSTAL)) {
      vec2 side_ = vec2(r.x < 0.5 ? -1.0 : 1.0, r.y < 0.5 ? -1.0 : 1.0); float large = IS(CRYSTAL) ? 1.0 : 0.62;
      vec3 d = normalize(vec3(side_.x * 0.42, 1.0, side_.y * 0.42) + (q - 0.5) * 0.8), g = normalize(cross(d, vec3(0.2, 0.1, 1.0))), l = cross(d, g);
      c = vec3(side_.x * (E.x - 0.085), E.y - 0.035, side_.y * (E.z - 0.085)) + vec3(q.y - 0.5, 0.0, q.z - 0.5) * 0.10;
      float h = o.y * 0.5 + 0.5, wide = 0.030 * large * (0.7 + 0.6 * q.z) * (1.0 - smoothstep(0.62, 1.0, h)) / max(length(o.xz), 0.05); size = large * (0.09 + 0.13 * q.x);
      at = c + d * h * size + (g * o.x + l * o.z) * wide; n = normalize(g * o.x + l * o.z + d * 0.3);
    } else if (IS(EARTH)) {
      // Rocks along the edge, and a few let go of the ground.
      bool aloft = k < 5.0; size = aloft ? 0.030 + 0.030 * q.x : 0.026 + 0.034 * q.x;
      c = rim * E * vec3(0.88, 1.0, 0.88) + vec3(0.0, size * 0.35, 0.0); if (aloft) c = top + rise * (0.09 + 0.10 * q.y + 0.018 * sin(t * 1.1 + k * 2.0));
      at = c + o * size * (0.72 + 0.5 * hash13(floor(o * 1.7 + 0.5) + k)) * vec3(1.0, 0.8, 1.0);
    } else if (IS(SAND)) {
      life = fract(t * (0.30 + 0.3 * q.x) + q.y); size = 0.0085 * (0.6 + q.z) * sin(3.14159 * life);
      c = top + across * life * 0.55 + rise * (0.03 + 0.10 * sin(life * 5.0 + k)) ; at = c + o * size;
    } else if (IS(METAL)) {
      if (k < 4.0) { size = 0.024; c = vec3((mod(k, 2.0) * 2.0 - 1.0) * (E.x - 0.075), E.y - 0.012, (floor(k * 0.5) * 2.0 - 1.0) * (E.z - 0.075)); at = c + o * size * vec3(1.0, 0.7, 1.0); }
    } else if (IS(PLANT)) {
      vec3 face = step(vec3(0.999), abs(s)) * sign(s); if (face.y > 0.5 || k < 12.0) { c = rim * E * vec3(0.90, 0.98, 0.90); face = vec3(rim.x * 0.5, 0.85, rim.z * 0.5); } else c = s * E * 0.97;
      face = normalize(face); vec3 l = normalize(cross(face, q - 0.5) + face * (0.30 + 0.3 * q.x)), g = normalize(cross(l, face)), f_ = cross(g, l);
      size = 0.070 + 0.055 * q.y; float h = o.y * 0.5 + 0.5, leaf_ = sin(3.14159 * pow(h, 0.75)) * 0.40;
      at = c + (l * h + g * o.x * leaf_ + f_ * (o.z * 0.03 + 0.22 * h * (1.0 - h) - 0.14 * h * h + 0.12 * abs(o.x) * leaf_ + 0.02 * sin(t * 1.3 + k) * h)) * size * 1.5; n = normalize(f_ * sign(o.z + 0.001) + g * o.x * 0.3); life = h;
    }
    if (size == 0.0) at = vec3(0.0); else at = (c + (at - c) * full) * there;
    part = vec4(1.0, life, r.x, q.x);
  }
`;

const LOOK = /* glsl */ `${KINDS}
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
  /** Broken ground: x how far the nearest crack is, y the piece's own number, zw which way it lies from here. */
  vec4 pieces(vec2 p, float s) {
    vec2 c = floor(p), f = p - c, near_ = vec2(0.0); float a = 9.0, b = 9.0, own_ = 0.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)); vec3 h = hash33(vec3(c + g, s)); vec2 r = g + 0.12 + 0.76 * h.xy - f; float d = dot(r, r);
      if (d < a) { b = a; a = d; near_ = r; own_ = h.z; } else b = min(b, d);
    }
    return vec4(sqrt(b) - sqrt(a), own_, near_);
  }
  /** The same, from the four cells nearest and not nine, and more evenly broken: for what is looked into besides. */
  vec4 facets(vec2 p, float s) {
    float y = 0.6 + 0.9 * fract(s * 0.618); p = mat2(cos(y), sin(y), -sin(y), cos(y)) * p - 0.5; vec2 c = floor(p), f = p - c, near_ = vec2(0.0); float a = 9.0, b = 9.0, own_ = 0.0;
    for (int k = 0; k < 4; k++) { vec2 g = vec2(float(k & 1), float(k >> 1)); vec3 h = hash33(vec3(c + g, s)); vec2 r = g + 0.72 * (h.xy - 0.5) - f; float d = dot(r, r); if (d < a) { b = a; a = d; near_ = r; own_ = h.z; } else b = min(b, d); }
    return vec4(sqrt(b) - sqrt(a), own_, near_ * mat2(cos(y), sin(y), -sin(y), cos(y)));
  }
  /** The net of light that the top of water throws down into it. */
  float caustic(vec2 at, float t) {
    vec2 p = mod(at * 5.2, 6.28318) - 250.0, i = p; float c = 1.0;
    #ifdef LITE
    const int ROUNDS = 3;
    #else
    const int ROUNDS = 4;
    #endif
    for (int n = 0; n < ROUNDS; n++) { float s = t * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + s) / 0.005), p.y / (cos(i.y + s) / 0.005))); }
    c = 1.17 - pow(c / float(ROUNDS), 1.4); c *= c; c *= c; return min(c * c, 1.2);
  }
  /** A thin line where a slow noise passes its middle: a strand of foam, a vein, a stroke of wind. */
  float strand(float v, float wide) { return smoothstep(wide, 0.0, abs(v - 0.5)); }
  vec3 heat(float v) {                      // a melt's tones, few and clean
    vec3 c = mix(vec3(0.20, 0.008, 0.002), vec3(0.80, 0.055, 0.006), smoothstep(0.30, 0.38, v));
    c = mix(c, vec3(1.35, 0.30, 0.018), smoothstep(0.45, 0.52, v)); c = mix(c, vec3(1.75, 0.80, 0.090), smoothstep(0.60, 0.67, v));
    return mix(c, vec3(1.9, 1.55, 0.72), smoothstep(0.74, 0.82, v));
  }
  /** One layer of vines over a wall: x how far it stands up (0: none here), y whose, z which side of it this is. */
  vec3 vines(vec2 p, float turn_, float s) {
    float c = cos(turn_), n = sin(turn_); p = vec2(c * p.x - n * p.y, n * p.x + c * p.y);
    float x = p.x * 5.2 + 0.42 * sin(p.y * 5.0 + s) + 0.20 * sin(p.y * 11.0 + s * 3.0), i = floor(x), f = (x - i - 0.5) / (0.27 + 0.17 * hash12(vec2(i, s)));
    return abs(f) < 1.0 ? vec3(sqrt(1.0 - f * f), hash12(vec2(i + 9.0, s)), f) : vec3(0.0);
  }
  /** What a clear block is dyed by a beam of it: water, ice, crystal. */
  vec3 dyeOf(float kind) { return IS(WATER) ? vec3(0.90, 0.10, 0.045) : IS(ICE) ? vec3(0.26, 0.06, 0.02) : vec3(3.0, 0.14, 1.05); }
  bool clear_(float kind) { return IS(WATER) || IS(ICE) || IS(CRYSTAL); }
  /** A neighbour as it is seen through one: the middle of its colours. */
  vec3 glimpse(float kind) {
    return IS(PLANT) ? vec3(0.10, 0.19, 0.035) : IS(BLOOD) ? vec3(0.17, 0.006, 0.012) : IS(EARTH) ? vec3(0.36, 0.25, 0.13) : IS(SAND) ? vec3(0.70, 0.50, 0.26) : IS(METAL) ? vec3(0.36, 0.39, 0.42) : vec3(0.16, 0.045, 0.018);
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    #define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    #define OUT(v) (b.travel * (v).x + b.up * (v).y + across * (v).z)
    vec4 q4 = texel(SLOT, 1), note = noteOf(b.block, 0);
    vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox), V = OWN(unturn(q4, b.view)), rise = OWN(unturn(q4, fromScreen(vec3(0.0, 1.0, 0.0)))), an = abs(own) - ext;
    // Which wall of its box this is, however its skin lies.
    vec3 wall = an.x > max(an.y, an.z) ? vec3(sign(own.x), 0.0, 0.0) : an.y > an.z ? vec3(0.0, sign(own.y), 0.0) : vec3(0.0, 0.0, sign(own.z));
    vec2 uv = abs(wall.x) > 0.5 ? own.zy : abs(wall.y) > 0.5 ? own.xz : own.xy;
    float id = floor(b.block + 0.5), t = b.time, d2 = dot(b.toLight, b.toLight), px = 0.7 * length(fwidth(b.box)), tall = dot(ext, abs(rise)), high = dot(own, rise) / tall;   // -1 at its foot on the screen .. 1 at its head
    bool loose = b.part.x > 0.5, lid = wall.y > 0.5 && !loose;
    float ao = 1.0 - 0.85 * neighbourShade(b.box, b.nBox);
    vec3 L = b.toLight / sqrt(d2), n = no, stuff = vec3(0.5), lit = vec3(0.0), tint = vec3(1.0), spot = vec3(0.9, 0.95, 1.0);
    float gloss = 0.0, tight = 30.0, clear = 0.0, metal = 0.0, frost = 0.0, ior = 0.0, rim_ = smoothstep(0.075, 0.0, min(min(max(-an.x, -an.y), max(-an.y, -an.z)), max(-an.x, -an.z)));    // rim_: along the edges of the block
    float cut_ = 1.0;                              // how bright this facet is among its fellows
    vec4 milk = vec4(0.0);                         // what hangs in a clear one: its colour, and how thick
    // It goes over from one thing to another along a ragged front, bright where it is turning.
    float kind = note.x, turning = 0.0;
    if (note.z > 0.0) { float w = 0.55 * valueNoise(own * 4.6 + id) + 0.45 * (0.5 - 0.5 * high), f = note.z * 1.3 - 0.15; if (w < f) kind = note.y; turning = exp(-abs(w - f) * 26.0) * step(0.001, note.z) * step(note.z, 0.999); }
    if (bodiless(note.x) != bodiless(note.y)) kind = bodiless(note.y) ? note.x : note.y;      // (of the two, the one with a body to be lit)
    kind = floor(kind + 0.5);
    vec3 power_ = kind < 2.5 ? vec3(0.20, 0.72, 1.0) : IS(PLANT) ? vec3(0.45, 1.0, 0.25) : IS(BLOOD) ? vec3(1.0, 0.06, 0.05) : IS(CRYSTAL) ? vec3(0.10, 1.0, 0.38) : kind < 7.5 ? vec3(1.0, 0.70, 0.28) : IS(METAL) ? vec3(0.75, 0.88, 1.0) : vec3(1.0, 0.32, 0.05);
    // The light wakes what it passes.
    float wake = clamp(b.power * 1.25 / (1.0 + 2.6 * d2), 0.0, 1.0) + 0.30 * b.emphasis + 0.55 * b.crest + b.heat + 0.25 * b.selected;
    // The work's mark, on the tread: how far off its edge is; then, what each kind writes it in.
    float g = 1.0; if (lid && b.isStep > 0.5) g = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel));
    float in_ = smoothstep(px, -px, g), by = exp(-max(g, 0.0) * 22.0) * (1.0 - in_);
    vec3 mark = vec3(0.9), markLit = vec3(0.0); float dull = 0.0;      // dull: how far the stuff round it is quietened

    if (loose) {
      if (IS(WATER)) { stuff = vec3(0.10, 0.50, 0.70); lit = vec3(0.05, 0.34, 0.46); gloss = 1.0; clear = 0.3; }
      else if (IS(BLOOD)) { stuff = vec3(0.16, 0.004, 0.008); gloss = 1.0; }
      else if (IS(ICE) || IS(CRYSTAL)) { vec3 facet = normalize(cross(dFdx(b.box), dFdy(b.box))); facet *= sign(dot(facet, b.view)); n = OWN(facet); stuff = IS(ICE) ? vec3(0.50, 0.78, 0.92) : vec3(0.03, 0.42, 0.17); lit = (IS(ICE) ? vec3(0.36, 0.60, 0.72) : vec3(0.02, 0.46, 0.17)) * (0.65 + 0.4 * wake) * (0.62 + 0.75 * max(dot(n, V), 0.0)); gloss = 1.0; tight = 22.0; }
      else if (IS(PLANT)) { float m = b.part.w; stuff = m > 0.80 ? vec3(0.78, 0.16, 0.30) : mix(vec3(0.045, 0.20, 0.030), vec3(0.23, 0.42, 0.055), m * 1.2); stuff *= 0.82 + 0.3 * valueNoise(own * 40.0); lit = stuff * 0.10; gloss = 0.25; }
      else if (IS(EARTH)) { vec3 facet = normalize(cross(dFdx(b.box), dFdy(b.box))); n = OWN(facet * sign(dot(facet, b.view))); stuff = mix(vec3(0.34, 0.21, 0.10), vec3(0.56, 0.39, 0.21), b.part.w) * (0.8 + 0.4 * valueNoise(own * 38.0)); }
      else if (IS(SAND)) stuff = vec3(0.78, 0.56, 0.29);
      else if (IS(METAL)) { stuff = vec3(0.62, 0.66, 0.70); metal = 1.0; gloss = 0.8; }
      else if (IS(LAVA)) { stuff = vec3(0.02); lit = heat(0.90 - 0.60 * b.part.y); }
    }
    if (!loose && kind < 4.5) {
      if (IS(ICE)) {
        // Ice: one looks into it. Its skin is cut in shallow facets, and frosted but for clear windows; what hangs inside is met on the way across (below).
        vec4 c = facets(uv * 2.6 + id, dot(wall, vec3(3.0, 5.0, 7.0)) + id); float worn = valueNoise(own * 5.0 + id), rime = valueNoise(own * 21.0 + id);
        n = normalize(n + vec3(c.zw, c.y - 0.5).xzy * 0.26); frost = clamp(0.20 * smoothstep(0.030, 0.0, c.x) + 0.62 * smoothstep(0.50, 0.78, worn + 0.24 * (rime - 0.5) + 0.42 * rim_), 0.0, 1.0);
        stuff = vec3(0.70, 0.90, 1.0); lit = vec3(0.006, 0.030, 0.048); gloss = 1.0; tight = 48.0; ior = 1.31; milk = vec4(0.34, 0.68, 0.96, 0.34);
        mark = vec3(0.004, 0.060, 0.19); markLit = power_ * (0.01 + 0.20 * wake); dull = -0.58;
      } else if (IS(PLANT)) {
        vec3 a = vines(uv + id * 0.37, 0.62, id), c = vines(uv * 1.08 - id * 0.21, -0.75, id + 4.0); bool over_ = sin(uv.x * 15.0 + uv.y * 6.0 + id) > 0.0; vec3 v = a.x > 0.0 && (over_ || c.x == 0.0) ? a : c; float lean = v == a ? 0.62 : -0.75;
        float leaf_ = valueNoise(own * 15.0 + id);
        if (v.x > 0.0) { stuff = mix(vec3(0.055, 0.155, 0.030), vec3(0.27, 0.36, 0.075), v.y) * (0.45 + 0.65 * v.x) * (0.84 + 0.30 * valueNoise(own * vec3(34.0, 50.0, 34.0))); vec2 s2 = vec2(cos(lean), -sin(lean)) * v.z; n = normalize(n + (abs(wall.x) > 0.5 ? vec3(0.0, s2.y, s2.x) : abs(wall.y) > 0.5 ? vec3(s2.x, 0.0, s2.y) : vec3(s2, 0.0)) * 0.9); }
        else { stuff = mix(vec3(0.008, 0.034, 0.012), vec3(0.030, 0.105, 0.026), leaf_); ao *= 0.6; }
        float bud = smoothstep(0.80, 0.90, valueNoise(own * 9.0 + id * 2.0)); stuff = mix(stuff, vec3(0.72, 0.14, 0.27), bud * step(v.x, 0.55)); gloss = 0.22; tight = 14.0;
        mark = vec3(0.98, 0.93, 0.70); markLit = vec3(0.16, 0.15, 0.07) + power_ * 0.20 * wake; dull = 0.55;
      } else if (IS(BLOOD)) {
        vec3 w = valueNoise3(own * 2.0 + vec3(0.0, t * 0.05, id)); float beat = pow(0.5 + 0.5 * sin(t * 3.4 - length(own) * 5.0 + id), 7.0);
        float vein = strand(valueNoise((own - V * 0.05) * 3.6 + w * 1.5 + id), 0.050), fine = strand(valueNoise((own - V * 0.09) * 8.0 + w * 2.0), 0.060);
        stuff = mix(vec3(0.045, 0.002, 0.005), vec3(0.23, 0.007, 0.012), 0.5 + 0.35 * high + 0.4 * (w.y - 0.5)); lit = vec3(0.62, 0.018, 0.022) * (vein * (0.30 + 0.9 * beat) + fine * (0.10 + 0.30 * beat));
        n = normalize(n + (valueNoise3(own * 5.0 + vec3(t * 0.12, id, 0.0)) - 0.5) * 0.55); gloss = 0.60; tight = 60.0; spot = vec3(1.0, 0.80, 0.78);
        mark = vec3(0.90, 0.72, 0.66); markLit = vec3(0.30, 0.10, 0.09) + power_ * 0.3 * wake; dull = 0.5;
      } else {
        // Water: clear, and dyed by how much of it there is; its skin is never still, and foam lies along its head.
        vec3 w = valueNoise3(own * 2.4 + vec3(0.0, t * 0.10, id)) - 0.5, r = valueNoise3(own * 5.2 + w * 1.5 + vec3(t * 0.28, id, -t * 0.2)) - 0.5; float crest_ = high + 0.50 * w.x + 0.24 * r.y;
        n = normalize(n + r * 0.36 + w * 0.22); frost = clamp(smoothstep(0.86, 0.90, crest_) * (0.55 + 0.9 * r.x + 0.2) + 0.75 * strand(crest_ - 0.27, 0.016), 0.0, 1.0);
        stuff = vec3(0.86, 0.96, 1.0); lit = vec3(0.001, 0.012, 0.020); gloss = 1.0; tight = 90.0; ior = 1.33; milk = vec4(0.045, 0.62, 0.84, 0.32);
        mark = vec3(0.93, 0.98, 1.0); markLit = vec3(0.34, 0.42, 0.44) + power_ * 0.16 * wake; dull = 0.75;
      }
    } else if (!loose) {
      if (IS(EARTH)) {
        vec4 c = pieces(uv * 2.9 + id * 1.7, dot(wall, vec3(3.0, 5.0, 7.0)) + id); float grit = valueNoise(own * 40.0 + id), bed = valueNoise(vec3(own.x * 2.5, own.y * 19.0, own.z * 2.5) + id);
        stuff = mix(vec3(0.30, 0.185, 0.090), vec3(0.62, 0.44, 0.235), 0.55 * c.y + 0.45 * bed) * (0.76 + 0.42 * grit); stuff *= mix(0.22, 1.0, smoothstep(0.0, 0.085, c.x + 0.03 * (grit - 0.5)));
        n = normalize(n + vec3(c.z, c.y - 0.5, c.w) * 0.42 + (valueNoise3(own * 24.0) - 0.5) * 0.45); float moss = smoothstep(0.50, 0.62, valueNoise(own * 5.0 + id * 2.0) + 0.16 * high) * (0.55 + 0.45 * grit); stuff = mix(stuff, vec3(0.135, 0.205, 0.045), 0.80 * moss);
        mark = vec3(0.035, 0.022, 0.012); markLit = vec3(0.12, 0.62, 0.20) * (0.55 + 0.85 * wake) * (0.55 + 0.45 * smoothstep(0.0, -0.035, g)); dull = 0.0; stuff *= 1.0 - 0.4 * by;
      } else if (IS(CRYSTAL)) {
        vec4 c = facets(uv * 2.5 + id * 1.3, dot(wall, vec3(3.0, 5.0, 7.0)) + id); float edge_ = smoothstep(0.032, 0.0, c.x);
        n = normalize(n + vec3(c.z, (c.y - 0.5) * 1.6, c.w) * 0.44); stuff = vec3(0.10, 0.80, 0.36); frost = 0.30 * edge_; lit = vec3(0.010, 0.26, 0.095) * (0.16 + 0.55 * edge_) * (0.75 + 0.7 * wake);
        gloss = 1.3; tight = 26.0; ior = 1.58; milk = vec4(0.012, 0.62, 0.24, 0.36); cut_ = 0.62 + 0.95 * c.y * c.y; mark = vec3(0.92, 1.0, 0.86); markLit = vec3(0.48, 0.62, 0.44) + power_ * 0.2 * wake; dull = 0.75;
      } else if (IS(SAND)) {
        // Blown sand: ripples that travel over it, and rivulets running down from its edge.
        float drift_ = valueNoise(own * 3.0 + vec3(t * 0.06, id, 0.0)), wave = own.x * 46.0 + own.z * 27.0 + own.y * 18.0 + drift_ * 15.0 - t * 0.9, s = sin(wave), grain_ = hash13(floor(own * 150.0));
        float run_ = lid ? 0.0 : smoothstep(0.55, 0.75, valueNoise(vec3((uv.x + 0.02 * sin(uv.y * 9.0)) * 24.0, uv.y * 2.0 + t * 1.5, id)));
        stuff = mix(vec3(0.60, 0.385, 0.170), vec3(0.88, 0.67, 0.385), 0.5 + 0.28 * s + 0.35 * (drift_ - 0.5) + 0.35 * run_) * (0.84 + 0.28 * grain_); n = normalize(n - vec3(46.0, 18.0, 27.0) / 56.0 * cos(wave) * 0.34 * (1.0 - run_)); lit = vec3(1.0, 0.85, 0.55) * step(0.992, grain_) * 0.5 * pow(max(dot(n, OWN(uKeyDir)), 0.0), 3.0);
        mark = vec3(0.23, 0.125, 0.050); markLit = power_ * 0.20 * wake; dull = -0.12; stuff *= 1.0 - 0.45 * by;
      } else if (IS(METAL)) {
        // Sheet metal, bent by hand: wide panels, creases where it was folded, brushed one way; it shows the sky.
        float tilt_ = 0.45 + 0.35 * sin(id * 2.1 + dot(wall, vec3(1.0, 2.0, 3.0))); vec2 p = vec2(uv.x * cos(tilt_) + uv.y * sin(tilt_), uv.y * cos(tilt_) - uv.x * sin(tilt_)); float x = p.x * 2.4 + 0.10 * sin(p.y * 6.0 + id), i = floor(x), f = x - i, seam_ = min(f, 1.0 - f) / 2.4;
        float brush = vnoise(vec2(p.x * 7.0 + i * 5.0, p.y * 210.0)); vec3 lean = (abs(wall.x) > 0.5 ? vec3(0.0, sin(tilt_), cos(tilt_)) : abs(wall.y) > 0.5 ? vec3(cos(tilt_), 0.0, sin(tilt_)) : vec3(cos(tilt_), sin(tilt_), 0.0));
        n = normalize(n + lean * ((f - 0.5) * 0.75 + 0.30 * sin(p.y * 5.0 + i * 3.0)) + (brush - 0.5) * 0.05); stuff = vec3(0.50, 0.535, 0.57) * (0.80 + 0.28 * brush) * (0.86 + 0.24 * hash12(vec2(i, id))); stuff *= mix(0.25, 1.0, smoothstep(0.002, 0.012, seam_)); metal = 1.0; gloss = 0.9; tight = 20.0;
        mark = vec3(0.012, 0.014, 0.018); markLit = vec3(0.55, 0.85, 1.0) * (0.42 + 0.75 * wake) * smoothstep(0.004, -0.02, g); dull = -0.25; stuff *= 1.0 - 0.5 * by; metal *= 1.0 - in_; gloss *= 1.0 - in_;
      } else {
        vec3 w = valueNoise3(own * 2.2 + vec3(t * 0.025, id, 0.0)); vec4 c = pieces(uv * 2.7 + w.xy * 0.9 + id, dot(wall, vec3(3.0, 5.0, 7.0)) + id); float grit = valueNoise(own * 34.0), pool = smoothstep(0.60, 0.68, w.z + 0.10 * (0.0 - high)), crack_ = smoothstep(0.17, 0.0, c.x + 0.06 * (grit - 0.5));
        float flow = valueNoise(own * 9.0 + w * 4.0 - rise * -t * 0.35 + id), hot = max(crack_ * (0.60 + 0.35 * flow), pool * (0.50 + 0.45 * flow)); hot *= 0.90 + 0.10 * sin(t * 1.3 + c.y * 20.0);
        stuff = vec3(0.036, 0.026, 0.026) * (0.5 + 1.0 * grit); n = normalize(n + vec3(c.z, c.y - 0.5, c.w) * 0.5 + (valueNoise3(own * 22.0) - 0.5) * 0.6); if (lid) hot *= mix(1.0, 0.45, smoothstep(0.16, 0.05, g)); lit = heat(hot) * smoothstep(0.18, 0.45, hot) * (0.85 + 0.3 * min(wake, 1.0));
        mark = vec3(0.0); markLit = heat(0.80 + 0.10 * (flow - 0.5)); dull = 0.35;
      }
    }
    // The mark, in what this kind writes with.
    if (g < 0.4) { float hush = ior > 0.0 ? 0.0 : clamp(dull, 0.0, 1.0) * smoothstep(0.16, 0.02, g) * (1.0 - in_); stuff *= 1.0 - 0.6 * hush; lit *= 1.0 - 0.6 * hush; stuff = mix(stuff, vec3(0.9), clamp(-dull, 0.0, 1.0) * 0.35 * smoothstep(0.12, 0.02, g) * (1.0 - in_)); stuff = mix(stuff, mark, in_); lit = mix(lit, markLit, in_); clear *= 1.0 - in_; lit += power_ * by * 0.10 * (0.4 + wake); n = normalize(mix(n, no, in_ * 0.8)); }

    // Dusk: cool out of the sky, a low gold from the moon's side of it.
    vec3 N = turn(q4, OUT(n)); float key = keyTone(N), shade = smoothstep(0.04, 0.82, key), face = 0.62 + 0.46 * shade;
    vec3 through = vec3(0.0), sky = mix(vec3(0.265, 0.250, 0.300), vec3(1.08, 0.94, 0.76), shade) * (0.44 + 0.76 * key), mirror = reflect(-b.view, N), up_ = toScreen(mirror);
    // Seen through: in, across and out (src/body.js, THROUGH A CLEAR BLOCK), to a neighbour or the air; dyed by all that was crossed.
    vec3 spill = vec3(0.0);
    if (ior > 0.0 && in_ < 1.0) {
      Crossing c = cross_(b.box * min(vec3(1.0), b.ext / max(abs(b.box), 1.0e-3)), normalize(unturn(q4, N) + max(0.12 - dot(N, b.view), 0.0) * unturn(q4, b.view)), -unturn(q4, b.view), b.ext, IS(CRYSTAL) ? 0.13 : 0.17, ior);
      vec3 way = turn(q4, c.way), on_ = toScreen(way), nn; int who; float off;
      vec3 seen = IS(CRYSTAL) ? airParted(on_, 0.10) : airThatWay(on_), dye = dyeOf(kind);
      // The key itself, where a way out leads to it: a soft sun in water; crystal splits it.
      float sun_ = max(dot(c.way, sunOwn.xyz), 0.0); sun_ *= sun_; sun_ *= sun_;
      seen += IS(CRYSTAL) ? (0.5 + 0.5 * cos(6.2832 * (4.0 * dot(on_, vec3(0.62, 0.47, 0.30)) + vec3(0.0, 0.33, 0.67)))) * sun_ * sun_ * 1.5 : vec3(0.85, 0.92, 0.90) * sun_ * sun_ * sun_ * 0.8;
      float home = besideThat(c.from, c.way, who, nn, off);
      if (home > 0.0) {
        vec4 other = noteOf(skinOf(who), 0); float k2 = floor((other.z < 0.5 ? other.x : other.y) + 0.5), key2 = 0.25 + 0.75 * max(dot(nn, sunOwn.xyz), 0.0);
        // (Another clear one: what is behind that, through it.)
        vec3 it = clear_(k2) ? seen * exp(-dyeOf(k2) * 0.85) * (0.75 + 0.35 * key2) : glimpse(k2) * (0.30 + 1.05 * key2);
        seen = mix(seen, it * mix(0.55, 1.0, smoothstep(0.0, 0.25, off)), home);
      }
      // Its own far side is seen too: more light comes in by the walls toward the key, less by one that threw the line back, and the far edges, being round, are a line of dark and light.
      vec3 aw = abs(c.wall); float bent_ = smoothstep(0.995, 0.72, max(aw.x, max(aw.y, aw.z)));
      vec3 left = exp(-dye * c.far); seen *= (1.0 + 0.20 * dot(c.wall, sunOwn.xyz)) * (1.0 - 0.12 * c.held) * (1.0 - 0.30 * bent_); float sunny = 0.5 + 0.5 * dot(c.wall, sunOwn.xyz); sunny *= sunny * sunny; seen += vec3(0.41, 0.44, 0.47) * bent_ * sunny * sunny; seen *= left;
      // The key, drawn together by the skin it came in at, lies on the walls away from it in a net.
      vec3 floor_ = OWN(c.at), fw = OWN(c.wall); float under = max(dot(c.wall, sunOwn.xyz) * -1.0, 0.0) * sunlit;
      if (under > 0.0 && IS(WATER)) seen += vec3(0.62, 0.95, 0.96) * left * under * 1.7 * caustic((abs(fw.y) > 0.6 ? floor_.xz : abs(fw.x) > 0.6 ? floor_.zy : floor_.xy) + id * 0.37, t * 0.45);
      float thick = 1.0 - exp(-milk.w * c.far); seen = mix(seen, milk.rgb * (0.55 + 0.75 * key), thick);
      if (IS(ICE)) {
        // On the way across: a fracture, one sheet of it through the block, silver where it takes the light, ragged where it stops; and
        // air that was caught, in threads of small bubbles, each with the light in its rim.
        vec3 to_ = OWN(c.at) - own; float most = length(to_); to_ /= max(most, 1.0e-3); vec3 h1 = hash33(vec3(id * 3.1 + 1.0, 2.0, 7.0)), sheet = normalize(vec3(h1.x - 0.5, 0.35, h1.y - 0.5) + 0.02);
        float lean = dot(sheet, to_), s1 = (0.16 * (h1.z - 0.5) - dot(sheet, own)) / (abs(lean) < 0.04 ? 0.04 : lean); vec3 hit = own + to_ * s1;
        if (s1 > 0.0 && s1 < most) { float torn = valueNoise(hit * 6.5 + id * 4.0), vein = strand(torn, 0.05); float on2 = smoothstep(0.44, 0.60, torn) * (0.35 + 0.65 * smoothstep(0.75, 0.15, abs(lean))); seen = mix(seen, vec3(0.86, 0.96, 1.04) * (0.62 + 0.55 * key), 0.62 * on2 + 0.40 * vein); }
        #ifdef LITE
        const int NETS = 1;
        #else
        const int NETS = 2;
        #endif
        for (int i = 0; i < NETS; i++) {
          vec3 at_ = own + to_ * most * (0.32 + 0.36 * float(i)); vec2 p2 = (abs(wall.y) > 0.5 ? at_.xz : abs(wall.x) > 0.5 ? at_.zy : at_.xy) * vec2(11.0, 8.0) + id * 3.7 + float(i) * 5.3, c2 = floor(p2); vec3 h2 = hash33(vec3(c2, id + float(i)));
          float size2 = 0.05 + 0.17 * h2.z * h2.z, r2 = length((p2 - c2 - 0.25 - 0.5 * h2.xy) * vec2(1.0, 0.8)) / size2; if (hash12(c2.xx + id) > 0.68 && r2 < 1.0) seen += vec3(0.75, 0.88, 0.95) * (0.10 + 0.75 * smoothstep(0.45, 0.95, r2) * smoothstep(1.0, 0.90, r2)) * (0.5 + 0.6 * key);
        }
      }
      // The lamp: where it stands, beyond or aside, a soft spot; and all it sends in is gathered on the wall across from it.
      vec3 lamp = lampOwn.xyz - c.from; float near_ = max(dot(lamp, c.way), 0.0); vec3 miss = lamp - c.way * near_; float d3 = dot(c.at - lampOwn.xyz, c.at - lampOwn.xyz), gather = max(dot(c.wall, c.at - lampOwn.xyz), 0.0) * inversesqrt(d3);
      spill = uAccent * b.power * (left * (0.55 * exp(-dot(miss, miss) * 16.0) * step(0.001, near_) + 0.65 * gather * gather * gather / (1.0 + 2.2 * d3)) + milk.rgb * thick * 1.1 / (1.0 + 2.6 * d2));
      // (A dark mark lies in rime.)
      frost = max(frost, clamp(-dull, 0.0, 1.0) * smoothstep(0.075, 0.015, g)) * (1.0 - in_); through = mix(seen * cut_ * (0.80 + 0.42 * shade), stuff * mix(vec3(0.44, 0.58, 0.76), vec3(1.06, 1.05, 1.02), shade), frost); spill *= 1.0 - frost;
      float c1 = max(dot(N, b.view), 0.0), f0 = (ior - 1.0) / (ior + 1.0); f0 *= f0; float g1 = (1.0 - c1) * (1.0 - c1), skin_ = f0 + (1.0 - f0) * g1 * g1 * (1.0 - c1);
      through = mix(through, airThatWay(up_) * (0.55 + 0.75 * shade) + 0.05, min(skin_ * 1.3, 0.85) * (1.0 - frost));
    }
    vec3 tone = stuff * sky * (ao * vec3(0.88 + 0.12 * ao, 1.0, 1.10 - 0.10 * ao)) * (1.0 - 0.55 * metal);
    if (clear > 0.0) { float skim = pow(1.0 - max(dot(N, b.view), 0.0), 3.0); vec2 bend = toScreen(N).xy * -0.035 * (1.0 + metal); tone = mix(tone, airBehind(bend) * tint * (0.66 + 0.46 * shade), clear * (1.0 - 0.7 * skim)); }
    if (ior > 0.0) tone = mix(through * mix(0.80, 1.0, ao) * (1.0 - 0.62 * max(dull, 0.0) * smoothstep(0.065, 0.0, g)) + vec3(0.62, 0.74, 0.80) * rim_ * (0.12 + 0.42 * shade) * (IS(CRYSTAL) ? 0.45 : 1.0), tone, in_);
    float room = smoothstep(-0.10, 0.22, up_.y), env = 0.10 + 0.85 * room - 0.35 * smoothstep(0.35, 1.0, up_.y);
    tone += mix(spot, stuff * 1.7, metal) * gloss * ao * (0.55 * pow(max(dot(N, normalize(uKeyDir + b.view)), 0.0), tight) + (0.07 * smoothstep(-0.2, 0.9, up_.y) + 0.62 * metal * env) * (0.30 + 0.70 * shade));
    // Crystal: here and there a facet stands just so, and burns.
    if (IS(CRYSTAL) && !loose) { float hot_ = max(dot(N, normalize(uKeyDir + b.view)), 0.0), low = max(dot(N, normalize(b.view + fromScreen(vec3(-0.55, 0.30, 0.55)))), 0.0); hot_ *= hot_; hot_ *= hot_; hot_ *= hot_; low *= low; low *= low; low *= low; low *= low; tone += (vec3(1.0, 1.0, 0.92) * hot_ * hot_ * hot_ * hot_ * 1.5 + vec3(0.60, 1.0, 0.72) * low * low * low * low * 0.55) * (1.0 - in_); }
    tone *= 1.0 + 0.14 * b.emphasis + 0.28 * b.crest;
    vec3 glow = stuff * uAccent * b.power * b.seen * 1.7 * clamp(0.18 + 0.82 * dot(N, L), 0.0, 1.0) * mix(1.0, ao, 0.6) / (1.0 + 2.0 * d2);
    glow += mix(uAccent, stuff * uAccent * 1.6, metal) * gloss * b.power * b.seen * pow(max(dot(N, normalize(L + b.view)), 0.0), tight) / (1.0 + 1.2 * d2);
    if (ior > 0.0) glow = glow * mix(0.25, 1.0, max(frost, in_)) + spill * (1.0 - in_);
    glow += lit * mix(face, 1.0, in_) + power_ * turning * 1.5 + (stuff * 0.6 + 0.10) * power_ * (b.heat * 0.6 + (b.joint.x + b.joint.y) * 0.5 * exp(-5.0 * (ext.x - abs(own.x)))) * (loose ? 0.0 : 1.0);
    if (!loose) doorway(b, stuff * 0.5 + 0.12, key, tone, glow);
    return Lit(tone, glow);
  }
`;

// ---------------------------------------------------------------- what has no body
const STRAND = /* glsl */ `${KINDS}
  vec3 knot(float x, float seed) { float i = floor(x), f_ = x - i; return mix(hash33(vec3(i * 1.7 + 0.3, seed, 3.1)), hash33(vec3(i * 1.7 + 2.0, seed, 3.1)), f_) - 0.5; }
  /** A discharge's way from a to b: it breaks at every knot, and again between, and again. */
  vec3 broken(vec3 a, vec3 b, float u, float seed, float wild, float fine) {
    float hold = min(1.0, 7.0 * min(u, 1.0 - u)), x = u * STEPS;
    return mix(a, b, u) + hold * wild * (knot(x / 7.0, seed) + 0.60 * knot(x / 2.5, seed + 40.0) + fine * 0.46 * knot(x, seed + 80.0));
  }
  // The twelve edges, the farthest from the eye first.
  void edge(float k, vec3 E, out vec3 a, out vec3 b) {
    float axis = mod(k, 3.0), n = floor(k / 3.0); vec2 s = n < 0.5 ? vec2(-1.0) : n < 1.5 ? vec2(1.0, -1.0) : n < 2.5 ? vec2(-1.0, 1.0) : vec2(1.0);
    a = axis < 0.5 ? vec3(-1.0, s) : axis < 1.5 ? vec3(s.x, -1.0, s.y) : vec3(s, -1.0); b = a + (axis < 0.5 ? vec3(2.0, 0.0, 0.0) : axis < 1.5 ? vec3(0.0, 2.0, 0.0) : vec3(0.0, 0.0, 2.0)); a *= E; b *= E;
  }
  /** A strip that lies across the eye's way: from before to after, core its half width in the middle, wide at its glow's edge. */
  /** How far a line lies across the eye's way, and not along it: one seen on end is nothing but a knot, and is let go. */
  float broad(vec3 a, vec3 b, vec3 eye) { float d = dot(normalize(b - a), eye); return smoothstep(0.32, 0.60, sqrt(max(1.0 - d * d, 0.0))); }
  vec3 across_(vec3 before, vec3 after, vec3 eye) { vec3 c = cross(after - before, eye); return c / max(length(c), 1.0e-4); }
  /** One bolt: the light in it hangs on the jagged way, the glow round it on the way it takes on the whole. */
  void bolt(StrandIn s, vec3 a, vec3 b, float seed, float wild, float core, float glow, inout vec3 at) {
    float u = s.along, e = 1.0 / STEPS;
    if (abs(s.side) > 0.5) {
      vec3 p = broken(a, b, u, seed, wild * 0.9, 0.0), q0 = broken(a, b, max(u - 3.0 * e, 0.0), seed, wild * 0.6, 0.0), q1 = broken(a, b, min(u + 3.0 * e, 1.0), seed, wild * 0.6, 0.0);
      at = p + across_(q0, q1, s.eye) * s.side * glow;
    } else {
      vec3 p = broken(a, b, u, seed, wild, 1.0), q0 = broken(a, b, max(u - e, 0.0), seed, wild, 1.0), q1 = broken(a, b, min(u + e, 1.0), seed, wild, 1.0);
      at = p + across_(q0, q1, s.eye) * sign(s.side) * core;
    }
  }
  /** The way of a current: round the block's own square, by an angle, and up it. w: where it starts, how far round it goes, how high, how far it climbs. */
  vec3 wind(float u, vec4 w, float reach, float axis, vec3 E, float t) {
    float a = w.x + w.y * u, c = cos(a), s = sin(a); vec2 q = vec2(c, s), o = q * q; o *= o * o; q *= reach / pow(o.x + o.y, 0.16667);
    float h = w.z + w.w * u + 0.035 * sin(a * 3.0 + t * 0.9); q *= 1.0 - 0.03 * sin(a * 2.0 - t * 0.7 + w.z * 3.0);
    return (axis < 0.5 ? vec3(q.x, h, q.y) : vec3(h, q)) * E;
  }
  void strandAt(StrandIn s, inout vec3 at, inout vec4 one, inout vec4 two) {
    vec4 note = noteOf(s.block, 0);
    float kind = note.x, full = 1.0, k = s.strand, id = s.block, t = s.time, u = s.along, v = s.side; vec3 E = s.ext;
    if (note.z > 0.0) { bool a = bodiless(note.x), b = bodiless(note.y); kind = !a ? note.y : !b ? note.x : note.z < 0.5 ? note.x : note.y; full = !a ? smoothstep(0.35, 1.0, note.z) : !b ? smoothstep(0.65, 0.0, note.z) : abs(2.0 * note.z - 1.0); }
    if (!bodiless(kind) || full <= 0.0) return;
    one.w = kind;
    // The last of them is the work's mark, over the tread.
    if (k > STRANDS - 1.5) { if (s.isStep > 0.5) { at = vec3((u - 0.5) * 0.98, E.y + 0.004, v * 0.49); one.x = full * smoothstep(0.05, 0.16, abs(s.eye.y)); one.z = 9.0; } return; }
    if (IS(LIGHTNING)) {
      const float ARCS = 24.0, CORNERS = STRANDS - 9.0;
      if (k < ARCS) {
        // Along each edge two at a time: one is struck as the other fades, so the block never goes out and never flashes.
        float e = mod(k, 12.0), gen = floor(k / 12.0); vec3 h = hash33(vec3(e * 3.1, id * 1.7 + 1.0, 4.0));
        float x = t / (1.10 + 0.90 * h.x) + h.y + 0.5 * gen, n = floor(x), f_ = x - n, on = smoothstep(0.0, 0.05, f_) * (1.0 - 0.35 * smoothstep(0.05, 0.40, f_)) * smoothstep(1.0, 0.52, f_), seed = n * 7.3 + e * 13.7 + id * 3.1 + gen * 91.0;
        vec3 a, b; edge(e, E * 0.99, a, b); float close_ = 0.5 + 0.5 * dot(0.5 * (a + b), s.eye) / dot(E, abs(s.eye)) * 1.5; close_ = clamp(close_, 0.0, 1.0);
        bolt(s, a, b, seed, 0.088, (0.0030 + 0.0085 * on * hash12(vec2(floor(u * STEPS + 0.5), seed))) * (0.75 + 0.45 * close_), 0.07 + 0.05 * close_, at);
        one.x = on * full * (0.50 + 0.55 * close_) * broad(a, b, s.eye); one.y = h.z * h.z;
      } else if (k < CORNERS) {
        // Through the room between them, from one edge to another; and what breaks off those, and dies away.
        float c = k - ARCS, few = floor((CORNERS - ARCS) * 0.45); bool branch = c > few - 0.5; float of_ = mod(c, few);
        vec3 h = hash33(vec3(of_ * 5.3 + 2.0, id * 2.3 + 1.0, 9.0)); float x = t / (0.80 + 0.90 * h.x) + h.y, n = floor(x), f_ = x - n, seed = n * 5.9 + of_ * 17.3 + id * 7.7;
        vec3 r = hash33(vec3(seed, 1.3, 2.7)), r2 = hash33(vec3(seed, 8.1, 5.5)), a, b, c_, d; float e1_ = floor(r.x * 11.99), axis = mod(e1_, 3.0);
        // (From an edge to the one straight across the block from it, or to one that crosses its way.)
        edge(e1_, E * 0.99, a, b); edge(r2.y < 0.5 ? mod(11.0 - e1_ + axis * 2.0 - 2.0, 12.0) : mod(e1_ + 4.0 + floor(r.y * 5.0), 12.0), E * 0.99, c_, d);
        a = mix(a, b, 0.10 + 0.80 * r.z); b = mix(c_, d, 0.10 + 0.80 * r2.x);
        float on = smoothstep(0.0, 0.05, f_) * smoothstep(0.95, 0.10, f_), wild = 0.20 * length(b - a), taper = 1.0;
        if (!branch) bolt(s, a, b, seed, wild, (0.002 + 0.009 * on * hash12(vec2(floor(u * STEPS + 0.5), seed))), 0.085, at);
        else {
          vec3 q = hash33(vec3(c * 3.7, seed, 6.1)); float from_ = 0.18 + 0.60 * q.x;
          vec3 root = broken(a, b, floor(from_ * STEPS) / STEPS, seed, wild, 1.0), tip = root + (normalize(b - a) * 0.8 + (hash33(vec3(seed, c, 7.7)) - 0.5) * 1.5) * (0.20 + 0.25 * q.y); tip = clamp(tip, -E, E);
          taper = 1.0 - u; bolt(s, root, tip, seed + c * 3.0, 0.17 * length(tip - root), (0.0015 + 0.0050 * on * taper), 0.045, at); taper = 0.2 + 0.8 * taper;
        }
        one.x = on * full * taper * (branch ? 0.60 : 0.85); one.y = r2.z * r2.z;
      } else {
        // Where edges meet it stands and burns.
        float c = k - CORNERS; vec3 p = vec3(mod(c, 2.0), mod(floor(c * 0.5), 2.0), floor(c * 0.25)) * 2.0 - 1.0; float close_ = 0.62 + 0.38 * dot(p * E, s.eye) / dot(E, abs(s.eye));
        at = p * E * 0.99 + (s.right * (u * 2.0 - 1.0) + s.rise * v) * 0.13 * close_; one = vec4((0.80 + 0.20 * sin(t * (2.0 + c * 0.37) + c * 2.0 + id)) * full * close_, 0.2, 1.0, kind);
      }
      one.x *= 0.86 + 0.40 * min(s.wake, 1.6);
    }
    else if (IS(FIRE) || IS(BLUE)) {
      // The twelve edges burn: from each a sheet of flame climbs the screen, whichever way the block
      // lies, tall from its foot and short from its head. An edge that climbs already has it on both its sides.
      vec3 h = hash33(vec3(k * 3.7 + 1.0, id * 5.1, 2.0)), a, b;
      if (k > 26.5) return;
      if (k < 11.5) {
        edge(k, E * 0.975, a, b);
        vec3 root = mix(a, b, u); vec3 way_ = b - a; way_ -= s.eye * dot(way_, s.eye); float climbs = smoothstep(0.88, 0.99, abs(dot(way_, s.rise)) / max(length(way_), 1.0e-3)), top = 0.5 + 0.5 * dot(0.5 * (a + b), s.rise) / dot(E, abs(s.rise));
        float col = v < -0.5 ? -0.10 : v < 0.0 ? 0.18 : v < 0.5 ? 0.52 : 1.0, tall = mix(0.72, 0.40, top) * (0.9 + 0.2 * h.x) * (0.80 + 0.20 * sin(3.14159 * u));
        float way = t * 3.1 + k * 2.0, lick = col * col * 0.055 * (sin(u * 9.0 + col * 3.0 - way) + 0.6 * sin(u * 17.0 - way * 1.6));
        at = mix(root + s.rise * col * tall + s.right * lick, root + across_(a, b, s.eye) * v * 0.115 * (0.45 + 0.75 * sin(3.14159 * pow(u, 0.7))) + s.rise * 0.05, climbs);
        one = vec4(full * broad(a, b, s.eye), k * 3.7 + id * 1.9, 0.0, kind); two = vec4(0.5 + 0.5 * dot(root, s.eye) / dot(E, abs(s.eye)), col, climbs, dot(at, s.right));
        return;
      }
      float life = fract(t * (0.30 + 0.35 * h.x) + h.y), spark = step(21.5, k); a = (h.zxy * 2.0 - 1.0) * E * 0.86;
      if (spark > 0.5) { at = a + s.rise * (life * 0.80) + s.right * 0.07 * sin(t * 3.0 + k * 2.0) + (s.right * (u * 2.0 - 1.0) + s.rise * v) * 0.030 * (1.0 - life); one = vec4(full * smoothstep(0.0, 0.1, life) * (1.0 - life), 0.0, 1.0, kind); return; }
      // And tongues let go of, on their way up through the middle.
      float tall = 0.26 + 0.26 * h.z, way = t * (3.6 + h.x) + k * 2.4;
      at = a + s.rise * (u * tall + life * 0.45 - 0.2) + s.right * (0.08 * u * (sin(u * 5.0 - way) + 0.5 * sin(u * 9.0 - way * 1.7)) + v * (0.055 + 0.04 * h.x) * sin(3.14159 * pow(u, 0.65)));
      one = vec4(full * smoothstep(0.0, 0.25, life) * smoothstep(1.0, 0.5, life), k * 0.731 + id * 1.9, 3.0, kind); two = vec4(0.5, u, tall, 0.0);
    } else if (IS(COMBUSTION)) {
      // A burst, held in the shape of a block: it goes out from the middle without end, and burns where it strikes the walls.
      float RAYS = STRANDS - 18.0; vec3 h = hash33(vec3(k * 4.3 + 1.0, id * 3.3, 7.0));
      if (k < 11.5) {
        vec3 a, b; edge(k, E * 0.985, a, b); float hot = 0.55 + 0.45 * sin(t * (0.9 + 0.5 * h.x) + h.y * 6.28 + 3.0 * u);
        bolt(s, a, b, k * 9.1 + id, 0.030, 0.0045 + 0.0055 * hash12(vec2(floor(u * STEPS), k)), 0.10, at); one = vec4(full * hot * broad(a, b, s.eye), h.z, 2.0, kind);
      } else if (k < RAYS + 11.5) {
        vec3 d = h * 2.0 - 1.0, w = abs(d); d /= max(w.x, max(w.y, w.z)); if (h.x + h.y > 1.1) { d = sign(d) * mix(abs(d), vec3(1.0), 0.75); } d *= E * 0.97;
        float life = fract(t * (0.20 + 0.14 * h.z) + h.y * 7.0), head = 1.0 - pow(1.0 - life, 2.8), tail = head * (0.12 + 0.70 * life * life), x = mix(tail, head, u);
        vec3 side_ = across_(vec3(0.0), d, s.eye), bend = side_ * 0.14 * (h.x - 0.5) * sin(x * 4.0 + k);
        at = d * x + bend + side_ * v * 0.034 * (0.35 + 0.65 * u); one = vec4(full * smoothstep(0.0, 0.10, life) * pow(1.0 - life, 0.6), h.z, 3.0, kind);
      } else if (k < STRANDS - 1.5) {
        // The burst itself, a small cloud of fire that turns over in the middle.
        float r = 0.17 + 0.09 * h.x, a = k * 2.4 + t * 0.12; vec3 c = (s.right * cos(a) + s.rise * sin(a)) * 0.13 * step(RAYS + 12.5, k) + s.rise * 0.02 * sin(t + k);
        at = c + (s.right * (u * 2.0 - 1.0) + s.rise * v) * r * (1.0 + 0.10 * sin(t * 0.9 + k)); one = vec4(full, k * 1.7 + id, 4.0, kind);
      }
    } else if (IS(FLIGHT)) {
      // Cloud, piled into a block: a heap of soft places, the farthest first whichever way it is turned.
      if (k > 35.5) return;
      float n = mod(k, 27.0); bool small_ = k > 26.5;
      vec3 c = small_ ? vec3(1.0) : vec3(mod(n, 3.0), mod(floor(n / 3.0), 3.0), floor(n / 9.0)) - 1.0;
      vec3 way = sign(s.eye + 1.0e-4), h; c *= way; h = hash33(c * 3.3 + vec3(id * 1.7 + 5.0, id, small_ ? k : 1.0));
      if (small_) { vec3 a, b; edge(mod(k * 5.0, 12.0), E, a, b); c = mix(a, b, 0.1 + 0.8 * h.x) / E; }
      float r = (small_ ? 0.13 : 0.225 + 0.06 * h.x) * (1.0 + 0.035 * sin(t * 0.7 + h.y * 9.0));
      at = c * (E - r * 0.62) + (h - 0.5) * 0.10 + 0.012 * sin(vec3(0.31, 0.27, 0.23) * t + h * 6.0);
      vec3 out_ = c * c * c; two = vec4(0.10 + 0.90 * dot(out_, s.key) / max(length(out_), 0.3) + (small_ ? 0.22 : 0.0), dot(at, s.eye) / dot(E, abs(s.eye)), h.xy); at += (s.right * (u * 2.0 - 1.0) + s.rise * v) * r; one = vec4(full, k + id * 40.0, 5.0, kind);
    } else {
      // Currents that go round a block's own shape: about its rims, up its corners, and wound through its middle.
      float M = STRANDS - 9.0, own_ = k - M; vec3 h = hash33(vec3(k * 2.9 + 3.0, id * 4.7, 6.0));
      if (IS(SPIRIT) && k < 11.5) {
        vec3 a, b; edge(k, E * 0.98, a, b); at = mix(a, b, u) + across_(a, b, s.eye) * v * 0.055; one = vec4(full * (0.55 + 0.45 * dot(0.5 * (a + b), s.eye) / dot(E, abs(s.eye))), h.x, 6.0, kind); two = vec4(fract(t * 0.13 + h.y) * 1.6 - 0.3, 0.0, 0.0, s.wake); return;
      }
      if (own_ > -0.5) {
        // What they carry: drops, a few leaves, stars.
        vec3 c = (h * 2.0 - 1.0) * E * 0.95; float a = t * (0.25 + 0.3 * h.x) + k; vec4 w = vec4(a, 0.0, h.y * 1.9 - 0.95, 0.0); if (!IS(SPIRIT)) c = wind(0.0, w, 1.02 + 0.10 * h.z, 0.0, E, t);
        float size = IS(SPIRIT) ? 0.030 + 0.045 * h.z * h.z : IS(AIR) ? 0.040 : 0.012 + 0.026 * h.z * h.z;
        if (IS(AIR)) { float b_ = t * 1.7 + k * 2.0; vec3 l = s.right * cos(b_) + s.rise * sin(b_) * 0.8 + s.eye * 0.4, g = normalize(cross(l, s.eye + s.rise * 0.6 * sin(b_ * 0.7))); at = c + (l * (u - 0.5) * 1.9 + g * v * 0.42 * sin(3.14159 * pow(u, 0.8))) * size; }
        else at = c + (s.right * (u * 2.0 - 1.0) + s.rise * v) * size;
        one = vec4(full * (IS(SPIRIT) ? 0.45 + 0.55 * sin(t * (0.8 + h.x) + k * 2.0) : 1.0), h.y, 7.0, kind); return;
      }
      float n = IS(SPIRIT) ? k - 12.0 : k; if (n > (IS(SPIRIT) ? 15.5 : IS(AIR) ? 15.5 : 14.5)) return;
      float axis = n < 6.0 ? 0.0 : n < 10.0 ? 1.0 : 0.0, dir = h.x < 0.5 && n > 9.5 ? -1.0 : 1.0, reach = n < 9.5 ? 0.97 + 0.05 * h.y : 0.55 + 0.42 * h.y; bool rim = n < 9.5;
      vec4 w = rim ? vec4(n * 2.09 + h.x + t * (0.34 + 0.12 * h.z), 2.0 + 0.9 * h.y, (mod(n, 2.0) * 2.0 - 1.0) * (0.98 - 0.05 * h.z), 0.0) : vec4(h.z * 6.28 + dir * t * (0.22 + 0.22 * h.x), dir * (2.4 + 1.6 * h.z), -0.88 + 0.35 * (n - 10.0) * 0.5, 0.45 + 0.35 * h.y);
      vec3 p = wind(u, w, reach, axis, E, t); float e = 1.0 / STEPS, taper = pow(max(sin(3.14159 * u), 0.0), 0.6);
      if (IS(SPIRIT)) {
        // A curtain of light, hung along the way it goes.
        float tall = (rim ? 0.20 : 0.34) * (0.8 + 0.4 * h.y); vec3 up_ = axis < 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0); up_ *= rim ? -sign(w.z) : 1.0;
        at = p * 0.97 + up_ * (v * 0.5 + 0.5) * tall * (0.6 + 0.4 * taper); one = vec4(full * taper * (rim ? 1.0 : 0.80), h.z, 8.0, kind); two = vec4(k, w.y * reach, 0.0, s.wake); return;
      }
      float wide = IS(AIR) ? (rim ? 0.052 : 0.080) * (0.7 + 0.8 * h.z) : (rim ? 0.040 : 0.060) * (0.8 + 0.5 * h.z);
      at = p + across_(wind(u - e, w, reach, axis, E, t), wind(u + e, w, reach, axis, E, t), s.eye) * v * wide * (0.12 + 0.88 * taper);
      one = vec4(full * smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u), k * 3.1 + id, 2.0, kind); two = vec4(0.5 + 0.5 * dot(p, s.eye) / dot(E, abs(s.eye)), abs(w.y) * reach, t * (rim ? 0.5 : 0.3), s.wake);
    }
  }
`;
const SHEER = /* glsl */ `${KINDS}
  vec4 sheerAt(SheerIn s) {
    float kind = floor(s.one.w + 0.5), what = s.one.z, on = s.one.x, x = s.side, v = abs(x), y = s.along, t = s.time;
    vec2 disc = vec2(y * 2.0 - 1.0, x);
    if (what > 8.5) {
      // The mark, in light that stands still; what is behind it is quietened, and the plate it is on never shows.
      vec3 hot, hue; float hush = 0.80;
      if (IS(FIRE) || IS(COMBUSTION)) { hot = vec3(1.9, 1.62, 0.95); hue = vec3(1.30, 0.17, 0.008); } else if (IS(LIGHTNING) || IS(BLUE)) { hot = vec3(1.15, 1.30, 1.75); hue = vec3(0.10, 0.28, 1.45); }
      else if (IS(SPIRIT)) { hot = vec3(1.25, 1.18, 1.75); hue = vec3(0.30, 0.13, 1.10); } else if (IS(HEALING)) { hot = vec3(1.0, 1.35, 1.40); hue = vec3(0.01, 0.42, 0.62); }
      else if (IS(FLIGHT)) { hot = vec3(0.030, 0.235, 0.52); hue = vec3(0.9); hush = 0.0; } else { hot = vec3(1.1); hue = vec3(0.045, 0.115, 0.170); hush = 0.6; }
      float d = markAt(s.own, s.block, s.isStep), w = 0.7 * fwidth(d) + 1.0e-4, in_ = smoothstep(w, -w, d), off = clamp(d / MARK_FAR * 1.03, 0.0, 1.0), near = (1.0 - off) * (1.0 - off);
      return vec4(hot * in_ + hue * (hush > 0.0 ? 0.75 : 0.0) * near * (1.0 - in_), max(in_, hush * near)) * on;
    }
    if (IS(LIGHTNING)) {
      vec3 hue = mix(vec3(0.10, 0.36, 1.70), vec3(0.62, 0.20, 1.60), s.one.y);
      if (what > 0.5) { float r = length(disc), fall = max(1.0 - r, 0.0); fall *= fall; return vec4((hue * 0.75 * fall * fall + vec3(1.0, 1.15, 1.6) * smoothstep(0.20, 0.04, r)) * on, 0.0); }
      float core = smoothstep(0.150, 0.050, v), fall = max(1.0 - v, 0.0), end = smoothstep(0.0, 0.04, y) * smoothstep(1.0, 0.96, y), f2 = fall * fall;
      return vec4(vec3(1.35, 1.55, 2.3) * core * sqrt(on) + hue * (0.10 * f2 * fall + 0.95 * f2 * f2 * f2) * on * mix(0.55, 1.0, end), core * on);
    }
    if (IS(FIRE) || IS(BLUE)) {
      if (what > 0.5) { float r = length(disc); return vec4((IS(FIRE) ? vec3(1.9, 0.75, 0.12) : vec3(0.25, 0.8, 1.9)) * smoothstep(1.0, 0.1, r) * on, 0.0); }
      // How hot it is here: full at the root, torn toward the tip by what streams up through it.
      bool free_ = what > 2.5; float h = free_ ? abs(y * 2.0 - 0.7) * 0.75 : mix(max(s.two.y, -s.two.y * 9.0), v * 1.1, s.two.z), across = free_ ? x * 0.12 + s.one.y : s.two.w + s.one.y, up_ = free_ ? y * s.two.z : 0.0;
      up_ += free_ ? 0.0 : mix(s.two.y * 0.55, y * 0.9, s.two.z);
      float bend = 0.10 * sin(up_ * 9.0 - t * 3.0 + s.one.y), n = vnoise(vec2((across + bend) * 6.5, up_ * 3.0 - t * 1.9 + s.one.y)), m = vnoise(vec2((across + bend * 1.4) * 15.0 + n * 1.5, up_ * 6.5 - t * 3.3));
      float hot = 0.94 - 1.10 * h + ((n - 0.5) * 1.35 + (m - 0.5) * 0.75) * (0.40 + 0.85 * h) - (free_ ? 0.30 * v + 0.10 : 0.0);
      hot *= smoothstep(1.02, 0.70, h) * (free_ ? smoothstep(1.0, 0.5, v) : smoothstep(0.0, 0.24, min(y, 1.0 - y) + 0.22 * (n - 0.40) - 0.05 * v * s.two.z) * smoothstep(0.0, 0.07, min(y, 1.0 - y)));
      float body = smoothstep(0.06, 0.52, hot), tone = 0.16 + 0.74 * hot + (free_ ? 0.0 : 0.30 * smoothstep(0.10, 0.0, h) * smoothstep(0.35, 0.7, m));
      vec3 c = IS(FIRE) ? mix(vec3(0.42, 0.022, 0.002), vec3(1.45, 0.19, 0.010), smoothstep(0.20, 0.46, tone)) : mix(vec3(0.004, 0.030, 0.42), vec3(0.015, 0.22, 1.40), smoothstep(0.20, 0.46, tone));
      c = mix(c, IS(FIRE) ? vec3(1.85, 0.66, 0.06) : vec3(0.12, 0.80, 1.85), smoothstep(0.44, 0.72, tone)); c = mix(c, IS(FIRE) ? vec3(2.0, 1.50, 0.55) : vec3(1.0, 1.55, 2.0), smoothstep(0.72, 1.05, tone));
      return vec4(c, 0.35) * body * on * (0.55 + 0.45 * s.two.x);
    }
    if (IS(COMBUSTION)) {
      if (what > 3.5) {
        float n = vnoise(disc * 2.2 + s.one.y * 3.0 - t * 0.35), m = vnoise(disc * 5.5 + s.one.y + n * 2.0 + t * 0.55), r = length(disc) + 0.5 * (n - 0.5) + 0.25 * (m - 0.5), hot = clamp(1.05 - r + 0.5 * (m - 0.35), 0.0, 1.3), a = smoothstep(0.92, 0.45, r);
        vec3 c = mix(vec3(0.16, 0.030, 0.012), vec3(1.40, 0.18, 0.008), smoothstep(0.18, 0.50, hot)); c = mix(c, vec3(1.9, 0.75, 0.08), smoothstep(0.50, 0.80, hot)); return vec4(mix(c, vec3(2.0, 1.6, 0.7), smoothstep(0.80, 1.10, hot)), 1.0) * a * on;
      }
      if (what > 2.5) { float a = max(1.0 - v, 0.0), hot = y * y * y; a *= a; return vec4((mix(vec3(1.3, 0.13, 0.004), vec3(1.9, 0.75, 0.10), hot) * a * (0.25 + 0.75 * hot) + vec3(1.9, 1.5, 0.7) * smoothstep(0.30, 0.05, v) * hot) * on * smoothstep(1.0, 0.94, y), 0.0); }
      float core = smoothstep(0.15, 0.04, v), fall = max(1.0 - v, 0.0), f2 = fall * fall; f2 *= f2 * smoothstep(0.0, 0.09, min(y, 1.0 - y) + 0.03 * (1.0 - v)); return vec4(vec3(1.9, 0.80, 0.16) * core * on + vec3(1.35, 0.13, 0.004) * f2 * 0.65 * (0.35 + 0.65 * on), core * on * 0.8);
    }
    if (IS(FLIGHT)) {
      float n = vnoise(disc * 2.1 + s.one.y * 3.7 + vec2(0.0, t * 0.03)), m = vnoise(disc * 5.3 + s.one.y * 1.9 - vec2(t * 0.04, 0.0)), r = length(disc) + 0.42 * (n - 0.5) + 0.26 * (m - 0.5);
      float a = smoothstep(0.92, 0.50, r), z = sqrt(max(1.0 - r * r, 0.0)), lit = clamp(0.50 + 0.42 * (disc.y * 0.75 - disc.x * 0.45) + 0.20 * z - 0.20 + 0.52 * s.two.x + 0.24 * (m - 0.5), 0.0, 1.0);
      vec3 c = mix(vec3(0.150, 0.215, 0.40), vec3(0.56, 0.64, 0.82), smoothstep(0.05, 0.55, lit)); c = mix(c, vec3(1.02, 0.985, 0.95), smoothstep(0.45, 0.95, lit)); return vec4(c * a, a) * on;
    }
    if (what > 7.5) {
      // A curtain: its foot is a bright line, and rays stand up from it and go out.
      float h = x * 0.5 + 0.5, at = y * s.two.y * 4.0 + s.two.x * 5.0, fold = vnoise(vec2(at + t * 0.10, s.two.x)), ray = vnoise(vec2(at * 6.0 - t * 0.35 + fold * 3.0, 3.0 + h * 0.5));
      float a = smoothstep(0.0, 0.05, h) * pow(max(1.0 - h, 0.0), 1.6) * (0.30 + 1.0 * ray * ray + 0.35 * fold), foot = smoothstep(0.07, 0.02, abs(h - 0.05));
      return vec4((mix(vec3(0.42, 0.15, 1.45), vec3(0.10, 0.40, 1.30), smoothstep(0.15, 1.0, h * 0.6 + s.one.y * 0.6)) * a * 0.62 + vec3(0.95, 0.75, 1.7) * foot * (0.25 + 0.6 * ray)) * on, 0.0);
    }
    if (what > 6.5) {
      if (IS(SPIRIT)) { float r = length(disc), star = max(0.0, 1.0 - 9.0 * abs(disc.x * disc.y) - r) + 0.5 * smoothstep(0.16, 0.0, r); return vec4(vec3(1.2, 1.1, 2.0) * star * star * max(on, 0.0), 0.0); }
      if (IS(AIR)) { vec3 c = mix(vec3(0.62, 0.36, 0.10), vec3(0.95, 0.66, 0.24), s.one.y) * (0.75 + 0.35 * sign(x) * smoothstep(0.0, 0.08, v)); return vec4(c, 1.0) * smoothstep(1.0, 0.85, v) * on; }
      float r = length(disc), z = sqrt(max(1.0 - r * r, 0.0)); return vec4(mix(vec3(0.02, 0.42, 0.55), vec3(0.45, 1.10, 1.15), smoothstep(0.35, 1.0, r)) * 0.75 + vec3(1.4) * smoothstep(0.30, 0.12, length(disc - vec2(-0.32, 0.36))), 0.45) * smoothstep(1.0, 0.86, r) * on;
    }
    if (IS(SPIRIT)) { float fall = max(1.0 - v, 0.0), f2 = fall * fall, pulse = exp(-pow((y - s.two.x) * 7.0, 2.0)); return vec4((vec3(0.34, 0.17, 1.20) * f2 * f2 * 0.62 + vec3(0.95, 0.85, 1.7) * smoothstep(0.16, 0.05, v) * (0.45 + 1.1 * pulse)) * on, 0.0); }
    if (IS(HEALING)) {
      // A stream of it: clear, and bright where its skin turns away; light runs along inside.
      float z = sqrt(max(1.0 - x * x, 0.0)), run = vnoise(vec2(y * s.two.y * 9.0 - s.two.z * 5.0 + s.one.y, x * 1.6 + s.one.y)), vein = smoothstep(0.10, 0.0, abs(run - 0.5) * (0.6 + 0.6 * z)), rim = smoothstep(0.45, 0.95, v), shine = smoothstep(0.12, 0.03, abs(x + 0.42 + 0.12 * (run - 0.5)));
      vec3 c = vec3(0.008, 0.21, 0.33) * (0.5 + 0.5 * z) + vec3(0.10, 0.85, 0.95) * (0.65 * rim + 0.75 * vein) + vec3(1.2, 1.5, 1.5) * shine * 0.75;
      return vec4(c, 0.50) * smoothstep(1.0, 0.93, v) * on * (0.55 + 0.45 * s.two.x) * (0.88 + 0.2 * min(s.two.w, 1.0));
    }
    // Wind: the marks of a dry brush, that part and thin out, white above and the sky's own shade beneath.
    float hair = vnoise(vec2(x * 4.2 + s.one.y * 5.0, y * s.two.y * 1.6 - s.two.z * 1.3 + s.one.y)), fine = vnoise(vec2(x * 11.0 + s.one.y * 2.0, y * s.two.y * 2.8 - s.two.z * 1.9)), a = (1.0 - v * v) * (0.50 * hair + 0.62 * fine) * 1.6 - 0.32;
    a = smoothstep(0.0, 0.50, a) * on * (0.35 + 0.60 * s.two.x);
    return vec4(mix(vec3(0.34, 0.52, 0.62), vec3(1.0), smoothstep(0.25, -0.55, x + 0.9 * (hair - 0.5))) * a, a);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.008, noiseScale: 1.8, drift: [0.014, 0.004] },
    SHADING: { ambient: 0.05, fill: 0.22, mistFloor: 0.96, dimSelected: 0.40, grainAmount: 0.005, doorWidth: 0.28 },
    LANTERN: { haloSize: 3.2, haloGain: 0.5, trailGain: 0.30 },
    DUST: { ambientCount: 80, fall: [-0.004, 0.012], wander: 0.07, size: [1.2, 2.4], alpha: [0.08, 0.30], twinkle: 0.8 },
  },
  glsl: {
    // Ink and wash: a great moon low down, pillars of rock standing out of the mist one behind another, a wind drawn in the sky.
    air: /* glsl */ `
    /** The tops of a row of rock pillars at x: one to a place, some places empty. y: how far through its pillar x is (-1..1); z: which. */
    vec3 pillars(float x, float k) {
      vec3 best = vec3(0.0, 0.0, -1.0);
      for (int j = -1; j <= 1; j++) {
        float cell = floor(x) + float(j), r = hash12(vec2(cell, k + 3.0)); if (r < 0.24) continue;
        float wide = 0.13 + 0.20 * hash12(vec2(cell, k + 7.0)), off = (x - cell - 0.25 - 0.5 * hash12(vec2(cell, k + 11.0))) / wide, a_ = abs(off + 0.16 * (r - 0.6));
        if (a_ > 2.6) continue;
        float tall = (0.35 + 0.85 * r) * (a_ < 0.55 ? 1.0 - 0.34 * a_ * a_ : a_ < 0.95 ? 0.897 - 1.05 * (a_ - 0.55) * (0.3 + (a_ - 0.55) * 1.8) : 0.469 * exp(-(a_ - 0.95) * 2.6) * smoothstep(2.6, 1.3, a_));
        if (tall > best.x) best = vec3(tall, off, r);
      }
      return best;
    }
    uniform float uStorm;
    uniform vec4 uPlace;       // whose sky it is: water's, earth's, fire's, air's (noted, above)
    vec3 airAt(AirIn a) {
      float vh = a.frag.y / max(a.uv.y, 1.0e-4), px = 1.0 / vh, t = a.time;
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
      float wash = vnoise(vec2(p.x * 1.6, p.y * 5.0) + 3.0) * 0.6 + vnoise(vec2(p.x * 5.0 + p.y * 3.0, p.y * 17.0)) * 0.4;      // the brush's own passes
      float y = p.y + 0.05 * (wash - 0.5);
      // The pillars, ink over ink; mist takes their feet. Laid from the nearest back: behind one that covers the pixel
      // nothing is worked out, neither the rows behind it nor the sky.
      vec3 near_ = vec3(0.0); float open_ = 1.0;
      for (int i = 4; i >= 0; i--) {
        float k = float(i), near = k * 0.25, scale_ = mix(9.0, 2.6, near), foot = -0.170 - 0.070 * k, size = mix(0.150, 0.46, near) * (i == 4 ? 0.62 : 1.0);
        if (p.y > foot + 1.66 * size + 0.056) continue;      // over its highest crown
        float x = p.x * scale_ + k * 5.37 + 1.3; vec3 at = pillars(x, k * 13.0);
        // On the left one stands behind the words, whatever the window.
        if (i == 3) { float off = (p.x + 0.5 * a.aspect - 0.20) / 0.27; float left = step(1.0, a.aspect) * (off < 0.62 ? 1.13 - 0.45 * (off - 0.22) * (off - 0.22) + 0.30 * smoothstep(0.10, -0.30, off) : 1.058 * exp(-(off - 0.62) * 3.0)); if (left > at.x) at = vec3(left, off, 0.30); }
        float rough = (vnoise(vec2(p.x * scale_ * 6.0, k + 2.0)) - 0.5) * 0.12 + (vnoise(vec2(p.x * scale_ * 21.0, k)) - 0.5) * 0.055;
        float top = foot + size * max(at.x + rough * smoothstep(0.0, 0.14, at.x) * (1.6 - 0.6 * near), 0.0);
        // Pines on the crowns, a hall on some.
        float crown = smoothstep(0.75, 0.55, abs(at.y)) * step(0.02, at.x); top += crown * size * (i == 4 ? 0.085 : 0.050) * vnoise(vec2(p.x * scale_ * 34.0, k + 5.0));
        if (at.z > 0.62 && i < 4 && i > 0) { vec2 q = vec2(at.y * 3.6, (p.y - foot - size * at.x * 0.985) / size * 6.6); float roof = 1.0e3; for (int j = 0; j < 3; j++) { float w = 0.62 - 0.15 * float(j), base = 0.20 + 0.34 * float(j); float rise = q.y - base - 0.10 * pow(abs(q.x) / w, 3.0); roof = min(roof, max(max(abs(q.x) - w * (1.0 - 0.75 * clamp(rise / 0.18, 0.0, 1.0)), -rise), rise - 0.18)); roof = min(roof, max(abs(q.x) - w * 0.52, max(q.y - base - 0.02, base - 0.36 - q.y))); } roof = min(roof, max(abs(q.x) - 0.02, abs(q.y - 1.22) - 0.18)); if (roof < 0.0) top = max(top, p.y + 2.0 * px); }
        float soft = mix(0.055, px * 1.2, smoothstep(0.02, 0.42, at.x)), in_ = smoothstep(-soft, soft, top - p.y), drift_ = 0.06 * (vnoise(vec2(p.x * 2.6 + t * 0.02 * (1.0 + near), k * 4.0)) - 0.5);
        vec3 mist_ = i < 2 ? mix(vec3(0.98, 0.56, 0.245), vec3(0.66, 0.43, 0.27), k) : mix(vec3(0.250, 0.260, 0.215), vec3(0.018, 0.070, 0.078), (k - 2.0) * 0.5);
        // The mist between this row and the next.
        float veil = 0.72 * smoothstep(foot + 0.09 + drift_, foot - 0.02 + drift_, p.y) * (1.0 - 0.4 * near); near_ += mist_ * veil * open_; open_ *= 1.0 - veil;
        if (in_ > 0.0) {
          // Ink laid down the rock in long strokes, wetter on the side away from the moon.
          float strokes = vnoise(vec2(p.x * scale_ * 15.0 + 0.5 * sin(p.y * 26.0 + k), p.y * 3.4 / size * 0.35 + k)), face = smoothstep(-0.9, 0.7, clamp(at.y, -1.0, 1.0) * clamp(p.x * 5.0, -1.0, 1.0) * smoothstep(0.08, 0.55, at.x) + 0.8 * (strokes - 0.5));
          vec3 ink = i == 0 ? vec3(0.62, 0.40, 0.245) : i == 1 ? vec3(0.285, 0.245, 0.200) : i == 2 ? vec3(0.066, 0.115, 0.118) : i == 3 ? vec3(0.0165, 0.0560, 0.0640) : vec3(0.0050, 0.0230, 0.0300);
          ink *= mix(1.32, 0.62, face) * (0.82 + 0.36 * strokes);
          near_ += mix(ink, mist_, mix(smoothstep(0.72, 0.05, (p.y + drift_ - foot) / size) * mix(0.95, 0.60, near), 1.0, smoothstep(foot + 0.09, foot - 0.02, p.y))) * in_ * open_; open_ *= 1.0 - in_;
          if (in_ >= 1.0) break;
        }
      }
      vec3 c = vec3(0.0);
      if (open_ > 0.0) {
      c = mix(vec3(0.86, 0.40, 0.135), vec3(0.36, 0.270, 0.190), smoothstep(-0.24, 0.02, y));
      c = mix(c, vec3(0.052, 0.165, 0.185), smoothstep(-0.04, 0.20, y)); c = mix(c, vec3(0.010, 0.056, 0.092), smoothstep(0.12, 0.50, y)); c *= 0.90 + 0.22 * wash;
      vec2 s = p * 58.0, sc = floor(s); float mag = hash12(sc + 2.0);
      c += vec3(0.8, 0.95, 1.0) * smoothstep(0.93, 1.0, mag) * exp(-pow(length(s - sc - 0.2 - 0.6 * vec2(hash12(sc + 7.0), hash12(sc + 13.0))) * 10.0, 2.0)) * (0.6 + 0.4 * sin(t * 1.2 + mag * 900.0)) * smoothstep(0.14, 0.42, p.y);
      // The moon, near rising, wide as a hill; the paint is thin on it.
      vec2 m = p - vec2(0.055 * step(1.0, a.aspect), 0.015); float r = length(m), disc = 0.0;
      if (r < 0.274 + px) {
      disc = smoothstep(0.272 + px, 0.272 - px, r + 0.0025 * (vnoise(p * 40.0) - 0.5));
      float seas = smoothstep(0.42, 0.72, vnoise(m * 9.0 + 5.0) * 0.65 + vnoise(m * 21.0) * 0.35);
      c = mix(c, mix(vec3(1.02, 0.66, 0.30), vec3(0.98, 0.80, 0.54), smoothstep(-0.25, 0.22, m.y)) * (0.92 + 0.10 * wash - 0.15 * seas), disc * 0.88);
      }
      c += vec3(0.30, 0.135, 0.040) * exp(-max(r - 0.272, 0.0) * 9.0) * (1.0 - disc);
      // The wind: long strokes that run, dry out and are laid again.
      for (int i = 0; i < 4; i++) {
        float k = float(i), u = p.x * (0.8 + 0.1 * k) + k * 2.3, line_ = p.y - (0.375 - 0.093 * k) - 0.040 * sin(u * 3.1 + t * 0.05 + k) - 0.018 * sin(u * 7.3 - t * 0.04);
        float run = smoothstep(0.42, 0.75, vnoise(vec2(u * 1.7 - t * 0.055, k * 9.0))), w = 0.0012 + 0.0042 * run, dry = 0.55 + 0.45 * vnoise(vec2(u * 26.0, line_ * 900.0 + k));
        c = mix(c, vec3(0.70, 0.86, 0.82), 0.40 * run * dry * smoothstep(w + px, w - px, abs(line_)));
      }
      // Kites, a long way up.
      for (int i = 0; i < 3; i++) { float k = float(i); vec2 q = (p - vec2(mod(0.2 + 0.62 * k + t * 0.007, 2.6) - 1.3, 0.235 + 0.065 * sin(k * 2.6) + 0.006 * sin(t * 0.5 + k))) / (0.013 - 0.0025 * k); float ed = px / 0.011; if (max(abs(q.x) - 1.5, abs(q.y + 0.6) - 1.4) > ed) continue; float wing = max(abs(q.x) - 1.5, abs(q.y - 0.16 * q.x * q.x) - 0.34 * (1.0 - 0.42 * abs(q.x)) ), tail_ = max(abs(q.x + 0.25 * sin(q.y * 2.0 + t)) - 0.07, abs(q.y + 1.1) - 0.8); c = mix(c, vec3(0.42, 0.10, 0.035), 0.85 * smoothstep(ed, -ed, min(wing, tail_))); }
      }
      c = near_ + c * open_;
      c = mix(c, vec3(0.006, 0.022, 0.030), smoothstep(-0.36, -0.52, p.y + 0.02 * wash) * 0.8);
      c *= 1.0 - 0.66 * step(a.aspect, 1.0) * smoothstep(-0.12, -0.22, p.y);     // a telephone's words are here
      // The same painting in another ink: how light it is, and whether it is the moon's side of it or the sky's, are kept.
      float whose = dot(uPlace, vec4(1.0));
      if (whose > 0.001) {
        float l = dot(c, vec3(0.30, 0.55, 0.15)), warm = smoothstep(-0.35, 0.62, (c.r - c.b) / (c.r + c.b + 1.0e-3));
        vec3 cool_ = vec3(0.16, 0.74, 1.75) * uPlace.x + vec3(0.92, 1.12, 0.62) * uPlace.y + vec3(1.12, 0.36, 0.42) * uPlace.z + vec3(0.50, 1.04, 1.60) * uPlace.w;
        vec3 warm_ = vec3(0.46, 0.92, 1.30) * uPlace.x + vec3(1.42, 1.02, 0.40) * uPlace.y + vec3(1.62, 0.26, 0.085) * uPlace.z + vec3(1.42, 0.95, 0.74) * uPlace.w;
        c = mix(c, l * mix(cool_, warm_, warm) / whose, min(whose, 1.0));
      }
      // A storm: the light goes out of all of it, the moon a stain behind the cloud.
      if (uStorm > 0.001) { float l = dot(c, vec3(0.30, 0.55, 0.15)); c = mix(c, mix(c, vec3(0.30, 0.34, 0.62) * l, 0.45) * (0.42 - 0.20 * smoothstep(0.25, 0.8, l)), uStorm); }
      float v = length((a.uv - 0.5) * vec2(1.0, 1.05));
      return c * (1.0 - 0.38 * smoothstep(0.45, 0.95, v)) * (0.97 + 0.05 * hash12(floor(a.frag * 0.5)));
    }`,
    // The spirit: white and still at its heart; round it, on one tilted ring, water, earth, fire and air.
    light: /* glsl */ `
    vec3 lightAt(LightIn l) {
      vec2 q = l.uv * ${(3.2 / 2).toFixed(2)};
      float breath = 0.92 + 0.08 * sin(l.time * 1.6), halo = 0.045 / (l.r * l.r + 0.045) * smoothstep(1.55, 0.6, l.r);
      if (l.part < 0.5) return uAccent * halo * 0.46 * l.power * breath + grain(l.frag, l.time, 0.010) * step(0.004, halo);
      vec3 c = uAccent * exp(-l.r * l.r / 0.012) * 0.80 * l.power * breath + vec3(0.95, 1.0, 1.0) * smoothstep(0.058, 0.026, l.r) * min(l.power, 1.0);
      float on = min(l.power, 1.0);
      if (l.r < 0.30) for (int i = 0; i < 4; i++) {
        float k = float(i), at = l.time * 1.5 + k * 1.5708; vec3 hue = i == 0 ? vec3(0.20, 0.62, 1.0) : i == 1 ? vec3(0.26, 0.95, 0.40) : i == 2 ? vec3(1.0, 0.36, 0.08) : vec3(1.0, 0.92, 0.72);
        for (int j = 0; j < 4; j++) { float w = at - 0.17 * float(j), fade = 1.0 - 0.26 * float(j); vec2 e = q - mat2(0.92, 0.39, -0.39, 0.92) * vec2(0.135 * cos(w), 0.052 * sin(w)); float size = (0.0145 + 0.0035 * -sin(w)) * (1.0 - 0.13 * float(j)); c += hue * on * fade * fade * (0.95 * smoothstep(size, size * 0.45, length(e)) + 0.10 * exp(-dot(e, e) / 0.0009)); }
      }
      return c;
    }`,
    // Snow, pollen, sparks, down: one of each four.
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) {
      float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha, k = m.seed.z * 4.0;
      vec3 hue = k < 1.0 ? vec3(0.45, 0.80, 1.0) : k < 2.0 ? vec3(0.45, 0.95, 0.50) : k < 3.0 ? vec3(1.0, 0.45, 0.12) : vec3(1.0, 0.92, 0.75);
      return vec4((hue + uAccent * m.warm * 1.6) * a, 1.0);
    }`,
  },
  uniforms: { uPlace: { value: place }, uStorm: storm },
  choose,
  body: { kind: 'mesh', mesh: block_, move: MOVE, clear: true, round: 0.09, look: LOOK, notes: { count: 1, at: noted, changed: () => { const c = changed; changed = false; return c; } }, door: 'round', echo: false,
    sheer: { of: bodiless, strands: 46, steps: 26, lite: { strands: 40, steps: 14 }, strand: STRAND, look: SHEER } },
};
