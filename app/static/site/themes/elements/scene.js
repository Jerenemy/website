// THEME: elements. Every block is made of what a bender bends: water, earth, fire, air, and the rarer things in each (ice,
// metal, lightning...). One kind can be chosen, and goes round the loop block by block (app/design.py theme_forms has the
// names, home/src/bending.js the picker); left alone, the loop shows them all, one to a block. Behind it, ink and wash:
// pillars of rock standing in mist before a great low moon, in the light of whichever element is bent. The light is a
// spirit with a bead of each element going round it. The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- what is bent
const FORMS = ['water', 'ice', 'healing', 'plant', 'blood', 'earth', 'crystal', 'sand', 'metal', 'lava', 'fire', 'blue-fire', 'lightning', 'combustion', 'air', 'flight', 'spirit'];
const FAMILY = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
const SPREAD = 0.055, TURNING = 0.95, DUSK = 1.6;      // s: from one block to the next; for a block to go over; for the sky to
const place = [0, 0, 0, 0];                            // how far the sky is water's, earth's, fire's, air's (none: the painting's own)
let count = 17, from = null, to = null, chosen = 'all', began = -1e3, start = 0, clock = 0, was = place.slice(), changed = false;
const kindOf = (i, name) => (FORMS.includes(name) ? FORMS.indexOf(name) : Math.min(FORMS.length - 1, Math.floor((i * FORMS.length) / count)));
const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const over = (i, time) => { const d = Math.abs(i - start) % count; return Math.min(1, Math.max(0, (time - began - Math.min(d, count - d) * SPREAD) / TURNING)); };
function begin() { if (from) return; chosen = document.documentElement.dataset.bending || 'all'; to = Array.from({ length: count }, (_, i) => kindOf(i, chosen)); from = to.slice(); if (FORMS.includes(chosen)) place[FAMILY[FORMS.indexOf(chosen)]] = 1; was = place.slice(); }
/** Another kind of bending. @param block where the change starts  @param calm at once, for whoever asked for less motion */
function choose(name, { block = 0, calm = false } = {}) {
  begin();
  if (name === chosen) return;
  from = from.map((f, i) => (over(i, clock) > 0.5 ? to[i] : f)); was = place.slice();
  chosen = name; start = block; began = calm ? -1e3 : clock; changed = true;
  to = to.map((_, i) => kindOf(i, name));
}
function noted(i, k, time) {
  begin(); clock = time;
  if (i === 0) { const t = ease((time - began) / DUSK); for (let f = 0; f < 4; f++) place[f] = was[f] + ((FORMS.includes(chosen) && FAMILY[FORMS.indexOf(chosen)] === f ? 1 : 0) - was[f]) * t; }
  return [from[i], to[i], over(i, time), 0];
}

// What a block is built of: one body, whose skin moves, and loose pieces that become drops, flames, leaves, shards.
function block_(kit, block) {
  count = block.count;
  const [h, up, across] = block.half, r = 0.09, H = h - 0.006, U = up - 0.004, A = across - 0.004, few = block.count > 30;
  kit.carve({ half: [H, U, A], r, seg: 3, grid: few ? 8 : 12, part: [0, 0, 0, 0], field: (p) => { const d = [Math.abs(p[0]) - H + r, Math.abs(p[1]) - U + r, Math.abs(p[2]) - A + r]; return Math.hypot(...d.map((v) => Math.max(v, 0))) + Math.min(Math.max(...d), 0) - r; } });
  for (let k = 0, n = block.lite || few ? 14 : 26; k < n; k++) kit.ball({ seg: 8, round: 6, part: [1, k, 0, 0] });
}

const KINDS = /* glsl */ `
  #define IS(k) (abs(kind - float(k)) < 0.5)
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
`;
const MOVE = /* glsl */ `${KINDS}
  /** How far a body's skin stands off its box here, along the way it faces. */
  float skinAt(float kind, vec3 p, float t, float id) {
    if (IS(WATER) || IS(HEALING)) return -0.022 + 0.011 * (sin(p.x * 9.0 + t * 1.7 + id) + sin(p.z * 8.0 - t * 1.3) + sin(p.y * 10.0 + p.x * 4.0 + t));
    if (IS(BLOOD)) return -0.022 + 0.014 * (sin(p.x * 6.0 + t * 0.8 + id) + sin(p.z * 5.0 - t * 0.7 + p.y * 4.0));
    if (IS(ICE)) return -0.030 * floor(valueNoise(p * 3.4 + id) * 3.2) / 3.0;
    if (IS(EARTH)) return -0.046 * floor(valueNoise(p * 4.2 + id) * 4.0) / 3.0;
    if (IS(CRYSTAL)) return -0.055 * abs(fract(valueNoise(p * 2.6 + id) * 2.0) - 0.5);
    if (IS(SAND)) return -0.030 * valueNoise(p * 3.0 + vec3(t * 0.10, 0.0, id));
    if (IS(METAL)) return -0.004 - 0.016 * abs(sin(p.x * 5.0 + p.y * 4.0 + p.z * 6.0 + id));
    if (IS(PLANT)) return -0.030 * valueNoise(p * 7.0 + id);
    if (IS(LAVA)) return -0.034 * valueNoise(p * 4.0 + vec3(0.0, t * 0.08, id));
    if (IS(FLIGHT)) return -0.11 + 0.10 * valueNoise(p * 3.6 + vec3(t * 0.06, id, 0.0));
    if (IS(COMBUSTION)) return -0.055 + 0.055 * valueNoise(p * 5.0 + vec3(id, -t * 0.25, 0.0));
    if (IS(FIRE) || IS(BLUE)) return -0.075 * valueNoise(p * 5.0 - vec3(0.0, t * 1.6, id));
    return -0.012;
  }
  void moveAt(inout vec3 at, inout vec3 n, inout vec4 part, MoveIn m) {
    vec4 note = noteOf(m.block, 0);
    float kind = note.z < 0.5 ? note.x : note.y, full = abs(2.0 * note.z - 1.0), t = m.time, id = m.block; full *= full * (3.0 - 2.0 * full);
    vec3 E = m.ext, rise = m.rise;
    bool burns = IS(FIRE) || IS(BLUE);
    if (part.x < 0.5) {
      const float e = 0.03;
      vec3 a = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))), b = cross(n, a);
      float d = skinAt(kind, at, t, id), da = skinAt(kind, at + a * e, t, id), db = skinAt(kind, at + b * e, t, id);
      vec3 to_ = normalize(n - (a * (da - d) + b * (db - d)) * full / e);
      float up_ = max(dot(n, rise), 0.0);
      at += n * (d * full + 0.045 * sin(3.14159 * note.z));
      if (burns) { float lick = valueNoise(at * vec3(5.5) - rise * t * 2.6 + id); at += rise * up_ * full * 0.24 * lick * lick; }
      n = to_;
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
    if (burns || IS(LAVA) && k > 5.0) {
      life = fract(t * (0.50 + 0.45 * q.x) + q.y); size = (0.085 + 0.075 * q.z) * smoothstep(0.0, 0.22, life) * (1.0 - 0.92 * life) * (burns ? 1.0 : 0.22);
      float h = dot(o, rise); vec3 thin = o - rise * h;
      c = top + rise * (life * (burns ? 0.24 : 0.40) - 0.02) + (across * sin(t * 4.0 + k * 2.4) + away * cos(t * 3.1 + k)) * 0.035 * life;
      at = c + (thin * mix(1.0, 0.05, smoothstep(-0.45, 1.0, h)) + rise * (h * 2.0 + 0.55) + across * 0.55 * h * h * sin(t * 6.0 + k)) * size; n = normalize(thin + rise * 0.25 * h);
    } else if (IS(LAVA)) {
      life = fract(t * (0.22 + 0.2 * q.x) + q.y); size = 0.030 * (0.6 + q.z) * smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.85, life);
      c = top + rise * (0.34 * sin(3.14159 * life) - 0.02) + across * (life - 0.3) * (q.z - 0.5) * 0.6; at = c + o * size;
    } else if (IS(WATER) || IS(HEALING) || IS(BLOOD) || IS(SPIRIT) || IS(AIR)) {
      // Round the block, on rings of their own.
      float turn_ = r.x * 6.2832 + t * (IS(AIR) ? 0.9 + 0.7 * r.y : IS(BLOOD) ? 0.16 : 0.22 + 0.25 * r.y), reach = 0.64 + 0.16 * q.y;
      c = across * cos(turn_) * reach + away * sin(turn_) * reach + rise * ((r.z - 0.5) * 1.05 + 0.04 * sin(t * 1.4 + k));
      size = IS(AIR) ? 0.026 + 0.018 * q.x : IS(SPIRIT) ? 0.008 + 0.008 * q.x : 0.011 + 0.026 * q.x * q.x; if (k > 15.0 && !IS(WATER) && !IS(SPIRIT)) size = 0.0;
      if (IS(AIR)) { float a = t * 2.0 + k * 1.7; vec3 l = across * cos(a) + rise * sin(a) * 0.7 + away * 0.3, g = normalize(cross(l, rise + away)); at = c + (l * o.y * 1.6 + g * o.x * 0.7 * (1.0 - 0.6 * abs(o.y)) + cross(l, g) * o.z * 0.10) * size; n = normalize(cross(l, g)); }
      else at = c + o * size * (1.0 + 0.16 * sin(t * 5.0 + k + o * 3.0));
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
    } else if (IS(COMBUSTION)) {
      life = fract(t * 0.34 + id * 0.37); float out_ = 1.0 - pow(1.0 - life, 2.4); size = (0.012 + 0.022 * q.x) * (1.0 - life);
      c = normalize(s) * (0.45 + (0.30 + 0.30 * q.y) * out_); at = c + o * size;
    } else if (IS(LIGHTNING)) {
      vec3 j = hash33(vec3(floor(t * 9.0 + k * 0.37), k, id)) * 2.0 - 1.0, v = abs(j); c = j / max(v.x, max(v.y, v.z)) * E * 1.03; size = k < 9.0 ? 0.008 : 0.0; at = c + o * size;
    } else if (IS(FLIGHT)) {
      bool head = s.y > 0.98; c = head ? rim * E * vec3(0.90, 0.72, 0.90) : s * E * vec3(0.80, 0.72, 0.80);
      size = (head ? 0.12 : 0.17 + 0.09 * q.x) * (1.0 + 0.06 * sin(t * 0.7 + k * 1.9)); float puff = valueNoise(o * 2.3 + k * 3.0 + vec3(0.0, t * 0.12, 0.0)); at = c + o * size * (0.78 + 0.50 * puff);
    }
    if (size == 0.0) at = vec3(0.0); else at = c + (at - c) * full;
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
  vec3 heat(float v) {                      // a flame's tones, few and clean
    vec3 c = mix(vec3(0.20, 0.008, 0.002), vec3(0.80, 0.055, 0.006), smoothstep(0.30, 0.38, v));
    c = mix(c, vec3(1.35, 0.30, 0.018), smoothstep(0.45, 0.52, v)); c = mix(c, vec3(1.75, 0.80, 0.090), smoothstep(0.60, 0.67, v));
    return mix(c, vec3(1.9, 1.55, 0.72), smoothstep(0.74, 0.82, v));
  }
  vec3 blueHeat(float v) {
    vec3 c = mix(vec3(0.004, 0.018, 0.16), vec3(0.010, 0.100, 0.66), smoothstep(0.30, 0.38, v));
    c = mix(c, vec3(0.030, 0.38, 1.35), smoothstep(0.45, 0.52, v)); c = mix(c, vec3(0.26, 0.95, 1.7), smoothstep(0.60, 0.67, v));
    return mix(c, vec3(1.25, 1.65, 1.9), smoothstep(0.74, 0.82, v));
  }
  /** One layer of vines over a wall: x how far it stands up (0: none here), y whose, z which side of it this is. */
  vec3 vines(vec2 p, float turn_, float s) {
    float c = cos(turn_), n = sin(turn_); p = vec2(c * p.x - n * p.y, n * p.x + c * p.y);
    float x = p.x * 5.2 + 0.42 * sin(p.y * 5.0 + s) + 0.20 * sin(p.y * 11.0 + s * 3.0), i = floor(x), f = (x - i - 0.5) / (0.27 + 0.17 * hash12(vec2(i, s)));
    return abs(f) < 1.0 ? vec3(sqrt(1.0 - f * f), hash12(vec2(i + 9.0, s)), f) : vec3(0.0);
  }
  float bolt(vec3 own, vec3 along, vec3 beside, float seed) {
    float u = dot(own, along), v = dot(own, beside), jag = (vnoise(vec2(u * 3.0, seed)) - 0.5) * 0.62 + (vnoise(vec2(u * 9.0, seed + 5.0)) - 0.5) * 0.24 + (vnoise(vec2(u * 27.0, seed + 9.0)) - 0.5) * 0.09;
    return abs(v - jag);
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
    float gloss = 0.0, tight = 30.0, clear = 0.0, metal = 0.0;
    // It goes over from one thing to another along a ragged front, bright where it is turning.
    float kind = note.x, turning = 0.0;
    if (note.z > 0.0) { float w = 0.55 * valueNoise(own * 4.6 + id) + 0.45 * (0.5 - 0.5 * high), f = note.z * 1.3 - 0.15; if (w < f) kind = note.y; turning = exp(-abs(w - f) * 26.0) * step(0.001, note.z) * step(note.z, 0.999); }
    kind = floor(kind + 0.5);
    vec3 power_ = kind < 2.5 ? vec3(0.20, 0.72, 1.0) : IS(PLANT) ? vec3(0.45, 1.0, 0.25) : IS(BLOOD) ? vec3(1.0, 0.06, 0.05) : IS(CRYSTAL) ? vec3(0.10, 1.0, 0.38) : kind < 7.5 ? vec3(1.0, 0.70, 0.28) : IS(METAL) ? vec3(0.75, 0.88, 1.0)
      : IS(BLUE) ? vec3(0.15, 0.55, 1.0) : IS(LIGHTNING) ? vec3(0.45, 0.70, 1.0) : kind < 13.5 ? vec3(1.0, 0.32, 0.05) : IS(SPIRIT) ? vec3(0.50, 0.38, 1.0) : vec3(0.85, 0.95, 1.0);
    // The light wakes what it passes.
    float wake = clamp(b.power * 1.25 / (1.0 + 2.6 * d2), 0.0, 1.0) + 0.30 * b.emphasis + 0.55 * b.crest + b.heat + 0.25 * b.selected;
    // The work's mark, on the tread: how far off its edge is; then, what each kind writes it in.
    float g = 1.0; if (lid && b.isStep > 0.5) g = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel));
    float in_ = smoothstep(px, -px, g), by = exp(-max(g, 0.0) * 22.0) * (1.0 - in_);
    vec3 mark = vec3(0.9), markLit = vec3(0.0); float dull = 0.0;      // dull: how far the stuff round it is quietened

    if (loose) {
      if (kind < 0.5 || IS(HEALING)) { stuff = vec3(0.10, 0.50, 0.70); lit = vec3(0.04, 0.16, 0.24) * (IS(HEALING) ? 3.4 : 1.0); gloss = 1.0; clear = 0.3; }
      else if (IS(BLOOD)) { stuff = vec3(0.16, 0.004, 0.008); gloss = 1.0; }
      else if (IS(ICE) || IS(CRYSTAL)) { vec3 facet = normalize(cross(dFdx(b.box), dFdy(b.box))); facet *= sign(dot(facet, b.view)); n = OWN(facet); stuff = IS(ICE) ? vec3(0.50, 0.78, 0.92) : vec3(0.03, 0.42, 0.17); lit = (IS(ICE) ? vec3(0.05, 0.13, 0.18) : vec3(0.02, 0.30, 0.11)) * (0.5 + 0.6 * wake); gloss = 1.0; tight = 22.0; }
      else if (IS(PLANT)) { float m = b.part.w; stuff = m > 0.80 ? vec3(0.78, 0.16, 0.30) : mix(vec3(0.045, 0.20, 0.030), vec3(0.23, 0.42, 0.055), m * 1.2); stuff *= 0.82 + 0.3 * valueNoise(own * 40.0); lit = stuff * 0.10; gloss = 0.25; }
      else if (IS(EARTH)) { vec3 facet = normalize(cross(dFdx(b.box), dFdy(b.box))); n = OWN(facet * sign(dot(facet, b.view))); stuff = mix(vec3(0.34, 0.21, 0.10), vec3(0.56, 0.39, 0.21), b.part.w) * (0.8 + 0.4 * valueNoise(own * 38.0)); }
      else if (IS(SAND)) stuff = vec3(0.78, 0.56, 0.29);
      else if (IS(METAL)) { stuff = vec3(0.62, 0.66, 0.70); metal = 1.0; gloss = 0.8; }
      else if (IS(FIRE) || IS(BLUE)) { float v = 0.60 - 0.36 * b.part.y + 0.30 * (dot(n, V) - 0.45) - 0.22 * dot(n, rise); stuff = vec3(0.0); lit = IS(FIRE) ? heat(v) : blueHeat(v); }
      else if (IS(FLIGHT)) { float a = valueNoise(own * 7.0 + vec3(t * 0.05, id, 0.0)); stuff = mix(vec3(0.30, 0.47, 0.74), vec3(0.99, 0.985, 0.97), smoothstep(-0.75, 0.35, dot(n, rise) + 1.1 * (a - 0.5))); lit = stuff * 0.46; stuff *= 0.52; n = normalize(n + (valueNoise3(own * 9.0 + id) - 0.5) * 0.5); }
      else if (IS(LAVA) || IS(COMBUSTION)) { stuff = vec3(0.02); lit = heat(0.90 - 0.60 * b.part.y); }
      else if (IS(LIGHTNING)) { stuff = vec3(0.0); lit = vec3(0.9, 1.2, 1.8); }
      else if (IS(AIR)) { stuff = mix(vec3(0.72, 0.30, 0.05), vec3(0.88, 0.58, 0.14), b.part.w); lit = stuff * 0.18; }
      else if (IS(SPIRIT)) { stuff = vec3(0.0); lit = vec3(0.75, 0.70, 1.5); }
    }
    if (!loose && kind < 4.5) {
      if (IS(ICE)) {
        // Ice: pale where it is worn, deep where one looks into it; cracks hang inside, and shift as the block turns.
        vec4 c = pieces(uv * 2.6 + id, dot(wall, vec3(3.0, 5.0, 7.0)) + id); vec3 deep = own - V * 0.17;
        float crack_ = strand(valueNoise(deep * vec3(5.0, 3.5, 5.0) + id), 0.030), frost = valueNoise(own * 30.0 + id), worn = valueNoise(own * 6.0 + id);
        stuff = mix(vec3(0.030, 0.22, 0.44), vec3(0.34, 0.68, 0.86), 0.42 + 0.38 * high + 0.35 * (c.y - 0.5)); stuff = mix(stuff, vec3(0.80, 0.94, 1.0), 0.65 * crack_ + 0.55 * smoothstep(0.055, 0.0, c.x) + 0.50 * smoothstep(0.56, 0.74, worn) * (0.6 + 0.4 * frost));
        n = normalize(n + vec3(c.zw, c.y - 0.5).xzy * 0.32); lit = vec3(0.012, 0.060, 0.095); gloss = 1.0; tight = 48.0; clear = 0.24 * (1.0 - crack_); tint = vec3(0.62, 0.90, 1.05);
        mark = vec3(0.010, 0.120, 0.30); markLit = power_ * (0.05 + 0.22 * wake); dull = -0.6;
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
        // Water: a few flat blues, foam drawn over them in strands, a crest along its head; and through it, bent, the sky.
        vec3 w = valueNoise3(own * 2.4 + vec3(0.0, t * 0.10, id)); bool heals = IS(HEALING);
        float a = valueNoise((own - V * 0.10) * 4.6 + w * 1.7 + vec3(t * 0.16, id, -t * 0.12)), s1 = strand(a, 0.036); vec3 sunk = own - V * 0.07; float net = caustic((abs(wall.x) > 0.5 ? sunk.zy : abs(wall.y) > 0.5 ? sunk.xz : sunk.xy) + 0.10 * (w.xy - 0.5) + id * 0.37, t * 0.45), s2 = smoothstep(0.16, 0.42, net);
        float level = 0.52 + 0.40 * high + 0.70 * (a - 0.5), tone_ = floor(level * 4.0) / 4.0 + 0.25 * smoothstep(0.80, 1.0, fract(level * 4.0));
        stuff = mix(vec3(0.003, 0.060, 0.215), vec3(0.018, 0.375, 0.640), tone_); float crest_ = high + 0.30 * (w.x - 0.5) + 0.20 * (a - 0.5), foam = smoothstep(0.80, 0.84, crest_) + 0.6 * strand(crest_ - 0.20, 0.018);
        clear = 0.26; tint = vec3(0.30, 0.78, 1.05); gloss = 0.8; tight = 70.0; n = normalize(n + (valueNoise3(own * 6.0 + vec3(t * 0.3, id, -t * 0.2)) - 0.5) * 0.50);
        if (heals) { stuff *= 0.55; float ring_ = pow(0.5 + 0.5 * sin(length(own - vec3(0.0, ext.y, 0.0)) * 21.0 - t * 2.4), 10.0); lit = vec3(0.16, 0.78, 0.95) * (0.08 + 0.85 * net + 0.35 * s1 + 0.60 * ring_) * (0.85 + 0.15 * sin(t * 1.7 + id)); clear = 0.12; }
        else { float white_ = clamp(0.30 * s1 + 0.80 * s2 * smoothstep(-0.9, 0.5, high) + foam, 0.0, 1.0); stuff = mix(stuff, vec3(0.86, 0.96, 1.0), white_); clear *= 1.0 - white_; lit = vec3(0.004, 0.045, 0.060); }
        mark = vec3(0.93, 0.98, 1.0); markLit = (heals ? vec3(0.55, 0.85, 0.90) : vec3(0.10, 0.16, 0.18)) + power_ * 0.16 * wake; dull = 0.45;
      }
    } else if (!loose && kind < 9.5) {
      if (IS(EARTH)) {
        vec4 c = pieces(uv * 2.9 + id * 1.7, dot(wall, vec3(3.0, 5.0, 7.0)) + id); float grit = valueNoise(own * 40.0 + id), bed = valueNoise(vec3(own.x * 2.5, own.y * 19.0, own.z * 2.5) + id);
        stuff = mix(vec3(0.30, 0.185, 0.090), vec3(0.62, 0.44, 0.235), 0.55 * c.y + 0.45 * bed) * (0.76 + 0.42 * grit); stuff *= mix(0.22, 1.0, smoothstep(0.0, 0.085, c.x + 0.03 * (grit - 0.5)));
        n = normalize(n + vec3(c.z, c.y - 0.5, c.w) * 0.42 + (valueNoise3(own * 24.0) - 0.5) * 0.45); float moss = smoothstep(0.50, 0.62, valueNoise(own * 5.0 + id * 2.0) + 0.16 * high) * (0.55 + 0.45 * grit); stuff = mix(stuff, vec3(0.135, 0.205, 0.045), 0.80 * moss);
        mark = vec3(0.035, 0.022, 0.012); markLit = vec3(0.12, 0.62, 0.20) * (0.55 + 0.85 * wake) * (0.55 + 0.45 * smoothstep(0.0, -0.035, g)); dull = 0.0; stuff *= 1.0 - 0.4 * by;
      } else if (IS(CRYSTAL)) {
        vec4 c = pieces(uv * 2.5 + id * 1.3, dot(wall, vec3(3.0, 5.0, 7.0)) + id); vec3 deep = own - V * 0.20; float in2 = valueNoise(deep * 5.0 + id), edge_ = smoothstep(0.040, 0.0, c.x);
        n = normalize(n + vec3(c.z, (c.y - 0.5) * 1.6, c.w) * 0.85); stuff = mix(vec3(0.004, 0.090, 0.040), vec3(0.045, 0.52, 0.22), 0.6 * c.y + 0.4 * in2); lit = vec3(0.010, 0.26, 0.095) * (0.20 + 1.1 * smoothstep(0.45, 0.85, in2) + 0.9 * edge_) * (0.75 + 0.7 * wake);
        gloss = 1.3; tight = 26.0; clear = 0.16; tint = vec3(0.25, 1.0, 0.50); mark = vec3(0.92, 1.0, 0.86); markLit = vec3(0.38, 0.52, 0.34) + power_ * 0.2 * wake; dull = 0.5;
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
    } else if (!loose && kind < 13.5) {
      if (IS(LIGHTNING)) {
        // A storm in a box: cloud, dark, and what jumps about in it, drawn anew several times a second.
        float cloud_ = valueNoise((own - V * 0.12) * 4.0 + vec3(t * 0.15, id, 0.0)) * 0.65 + valueNoise(own * 9.0 - vec3(0.0, t * 0.2, id)) * 0.35; stuff = mix(vec3(0.010, 0.012, 0.030), vec3(0.060, 0.070, 0.145), smoothstep(0.30, 0.75, cloud_)); float flash = 0.0;
        for (int i = 0; i < 3; i++) { float k = float(i), beat = floor(t * (6.0 + k) + id * 0.7 + k * 3.3), on = step(0.30, hash12(vec2(beat, id + k * 7.0))), fade_ = 1.0 - 0.6 * fract(t * (6.0 + k) + id * 0.7 + k * 3.3);
          float d = bolt(own - V * 0.05 * k, normalize(i == 0 ? vec3(0.7, 0.9, 0.5) : i == 1 ? vec3(-0.8, 0.5, 0.6) : vec3(0.4, -0.7, 0.9)), normalize(i == 0 ? vec3(-0.7, 0.4, 0.5) : i == 1 ? vec3(0.4, 0.8, -0.3) : vec3(0.8, 0.5, 0.1)), beat + id * 3.0 + k * 17.0);
          lit += on * fade_ * (vec3(0.90, 1.15, 1.6) * smoothstep(0.013, 0.004, d) + vec3(0.14, 0.26, 0.85) * 0.010 / (d + 0.018)); flash += on * fade_; }
        lit += vec3(0.030, 0.045, 0.130) * flash * cloud_; if (lid) lit *= mix(1.0, 0.35, smoothstep(0.14, 0.04, g)); gloss = 0.3; mark = vec3(0.0); markLit = vec3(0.85, 1.05, 1.5) * (0.85 + 0.12 * flash); stuff += vec3(0.05, 0.10, 0.30) * by; dull = 0.3;
      } else if (IS(COMBUSTION)) {
        // Struck by a thought: it bursts from the middle, a shell of fire going out through smoke.
        float p = fract(t * 0.34 + id * 0.37), r = length(own), puff = valueNoise(own * 6.0 + vec3(id, -t * 0.25, 0.0)) * 0.6 + valueNoise(own * 14.0 - vec3(0.0, t * 0.3, id)) * 0.4, ray_ = valueNoise(normalize(own) * 8.0 + floor(t * 0.34 + id * 0.37));
        float front_ = 0.25 + 1.0 * (1.0 - pow(1.0 - p, 2.4)), shell = exp(-pow((r + 0.20 * (puff - 0.5) - front_) * 7.0, 2.0)), rest_ = smoothstep(front_ + 0.1, front_ - 0.3, r) * (1.0 - p);
        float hot = 0.18 + 0.62 * shell * (1.0 - 0.6 * p) + 0.42 * rest_ + 0.22 * strand(puff, 0.07) + 0.25 * smoothstep(0.62, 0.8, ray_) * (1.0 - p); stuff = mix(vec3(0.050, 0.038, 0.036), vec3(0.24, 0.185, 0.165), smoothstep(0.35, 0.72, puff)); n = normalize(n + (valueNoise3(own * 9.0 + id) - 0.5) * 0.9);
        if (lid) hot *= mix(1.0, 0.55, smoothstep(0.14, 0.04, g)); lit = heat(hot) * smoothstep(0.26, 0.48, hot); mark = vec3(0.0); markLit = vec3(1.75, 1.10, 0.36); dull = 0.4;
      } else {
        // Fire: tongues that climb the screen whichever way the block lies, layer behind layer into it.
        float v = 0.0;
        #ifdef LITE
        const int LAYERS = 2;
        #else
        const int LAYERS = 3;
        #endif
        for (int i = 0; i < LAYERS; i++) { float k = float(i); vec3 p = own - V * (0.02 + 0.12 * k), s = p * (5.4 - 0.6 * k) - rise * (dot(p, rise) * 3.4 + t * (2.5 - 0.4 * k)) + id + k * 5.0; s.xz += 0.35 * sin(dot(p, rise) * 9.0 + t * 2.0 + k); float a = valueNoise(s) * 0.68 + valueNoise(s * 2.3 - rise * t * 1.2) * 0.32; v = max(v, (a + 0.24 - 0.21 * dot(p, rise) / tall) * (1.0 - 0.10 * k)); }
        v = smoothstep(0.34, 1.16, v) * 1.10 + 0.10; if (lid) v *= mix(1.0, 0.50, smoothstep(0.15, 0.03, g));
        stuff = vec3(0.0); lit = IS(FIRE) ? heat(v) : blueHeat(v); clear = 0.75 * smoothstep(0.34, 0.20, v) * (1.0 - in_); tint = IS(FIRE) ? vec3(0.9, 0.42, 0.30) : vec3(0.35, 0.55, 1.0); lit *= 1.0 + 0.25 * min(wake, 1.0);
        mark = vec3(0.0); markLit = IS(FIRE) ? vec3(1.9, 1.62, 0.90) : vec3(1.5, 1.8, 1.95);
      }
    } else if (!loose) {
      if (IS(FLIGHT)) {
        float a = valueNoise(own * 5.0 + vec3(t * 0.05, id, 0.0)), c = valueNoise(own * 11.0 + a * 2.0); stuff = mix(vec3(0.34, 0.51, 0.76), vec3(0.98, 0.975, 0.96), smoothstep(-0.65, 0.50, 0.55 * high + 0.5 * dot(n, rise) + 1.7 * (a - 0.5) + 0.5 * (c - 0.5))); lit = stuff * 0.46; stuff *= 0.52;
        n = normalize(n + (valueNoise3(own * 6.0 + id) - 0.5) * 0.8); mark = vec3(0.045, 0.30, 0.62); markLit = vec3(0.02, 0.10, 0.20) + power_ * 0.12 * wake; dull = -0.7;
      } else {
        // Air, and what goes about in it: strokes of wind wound round the way up. One sees the sky through it.
        vec3 e1 = normalize(cross(rise, vec3(0.31, 0.52, 0.80))), e2 = cross(rise, e1); float s = 0.0, wide = IS(AIR) ? 0.095 : 0.060;
        for (int i = 0; i < 2; i++) { float k = float(i); vec3 p = own - V * (0.02 + 0.22 * k); float h = dot(p, rise), a = t * (0.55 - 0.2 * k) + h * 2.6 + id, c = cos(a), z = sin(a); vec2 r = vec2(dot(p, e1), dot(p, e2)); r = vec2(c * r.x - z * r.y, z * r.x + c * r.y); vec3 m = vec3(r * 1.9, h * 5.6 + 1.3 * vnoise(r * 2.0 + k * 9.0)) + k * 4.0 + id;
          float o = valueNoise(m), dry = 0.55 + 0.45 * valueNoise(m * vec3(4.0, 4.0, 9.0)); s += (strand(o, wide) + 0.35 * strand(o - 0.13, wide * 0.4)) * dry * (1.0 - 0.45 * k); }
        float rim_ = 1.0 - max(dot(n, V), 0.0), edge_ = smoothstep(0.085, 0.0, min(min(max(-an.x, -an.y), max(-an.y, -an.z)), max(-an.x, -an.z)));
        if (IS(AIR)) { stuff = vec3(0.90, 0.95, 0.97) * (0.30 + 0.70 * min(s, 1.0)); lit = vec3(0.30, 0.36, 0.37) * s + vec3(0.16, 0.20, 0.21) * edge_; clear = clamp(0.94 - 0.95 * s - 0.30 * edge_, 0.0, 1.0); tint = vec3(0.56, 0.78, 0.86); mark = vec3(1.0); markLit = vec3(0.32) + power_ * 0.10 * wake; dull = 0.25; }
        else { vec2 sp = (uv + V.xy * -0.12) * 17.0, sc = floor(sp); float star_ = smoothstep(0.90, 1.0, hash12(sc + id)) * exp(-pow(length(sp - sc - 0.3 - 0.4 * vec2(hash12(sc + 7.0), hash12(sc + 13.0))) * 7.0, 2.0)) * (0.6 + 0.4 * sin(t * 2.0 + sc.x * 3.0)); stuff = vec3(0.10, 0.07, 0.26); lit = vec3(0.34, 0.26, 1.0) * (0.95 * s + 0.35 * pow(rim_, 2.0) + 0.55 * edge_ + 0.02) + vec3(1.6, 1.6, 2.2) * star_; clear = clamp(0.80 - 0.7 * s, 0.0, 1.0); tint = vec3(0.42, 0.36, 1.05); mark = vec3(0.0); markLit = vec3(1.05, 1.05, 1.55); dull = 0.35; }
      }
    }
    // The mark, in what this kind writes with.
    if (g < 0.4) { float hush = clamp(dull, 0.0, 1.0) * smoothstep(0.16, 0.02, g) * (1.0 - in_); stuff *= 1.0 - 0.6 * hush; lit *= 1.0 - 0.6 * hush; stuff = mix(stuff, vec3(0.9), clamp(-dull, 0.0, 1.0) * 0.35 * smoothstep(0.12, 0.02, g) * (1.0 - in_)); stuff = mix(stuff, mark, in_); lit = mix(lit, markLit, in_); clear *= 1.0 - in_; lit += power_ * by * 0.10 * (0.4 + wake); n = normalize(mix(n, no, in_ * 0.8)); }

    // Dusk: cool out of the sky, a low gold from the moon's side of it.
    vec3 N = turn(q4, OUT(n)); float key = keyTone(N), shade = smoothstep(0.04, 0.82, key), face = 0.62 + 0.46 * shade;
    vec3 sky = mix(vec3(0.265, 0.250, 0.300), vec3(1.08, 0.94, 0.76), shade) * (0.44 + 0.76 * key), mirror = reflect(-b.view, N), up_ = toScreen(mirror);
    vec3 tone = stuff * sky * pow(vec3(ao), vec3(1.10, 1.0, 0.92)) * (1.0 - 0.55 * metal);
    if (clear > 0.0) { float skim = pow(1.0 - max(dot(N, b.view), 0.0), 3.0); vec2 bend = toScreen(N).xy * -0.035 * (1.0 + metal); tone = mix(tone, airBehind(bend) * tint * (0.66 + 0.46 * shade), clear * (1.0 - 0.7 * skim)); }
    float room = smoothstep(-0.10, 0.22, up_.y), env = 0.10 + 0.85 * room - 0.35 * smoothstep(0.35, 1.0, up_.y);
    tone += mix(spot, stuff * 1.7, metal) * gloss * ao * (0.55 * pow(max(dot(N, normalize(uKeyDir + b.view)), 0.0), tight) + (0.07 * smoothstep(-0.2, 0.9, up_.y) + 0.62 * metal * env) * (0.30 + 0.70 * shade));
    tone *= 1.0 + 0.14 * b.emphasis + 0.28 * b.crest;
    vec3 glow = stuff * uAccent * b.power * b.seen * 1.7 * clamp(0.18 + 0.82 * dot(N, L), 0.0, 1.0) * mix(1.0, ao, 0.6) / (1.0 + 2.0 * d2);
    glow += mix(uAccent, stuff * uAccent * 1.6, metal) * gloss * b.power * b.seen * pow(max(dot(N, normalize(L + b.view)), 0.0), tight) / (1.0 + 1.2 * d2);
    glow += lit * mix(face, 1.0, in_) + power_ * turning * 1.5 + (stuff * 0.6 + 0.10) * power_ * (b.heat * 0.6 + (b.joint.x + b.joint.y) * 0.5 * exp(-5.0 * (ext.x - abs(own.x)))) * (loose ? 0.0 : 1.0);
    if (!loose) doorway(b, stuff * 0.5 + 0.12, key, tone, glow);
    return Lit(tone, glow);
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
  uniforms: { uPlace: { value: place } },
  choose,
  body: { kind: 'mesh', mesh: block_, move: MOVE, clear: true, round: 0.09, look: LOOK, notes: { count: 1, at: noted, changed: () => { const c = changed; changed = false; return c; } }, door: 'round', echo: false },
};
