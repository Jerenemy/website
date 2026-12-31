// THEME: spirit, the world. A city of the nineteen twenties at dusk, on a bay, some while after the vines came up
// through it: towers in stepped stone with bronze fins, lit glass and jade, each block one of them; roots of violet
// spirit light climb their corners. Behind them the bay, a long bridge with its lamps, the skyline, a beam of light
// standing in the harbour and airships going over. The light is a small round spirit, with ears. The contract is
// static/home/src/theme.js ("THE BODY").

const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// What a piece is (BodyIn.part.x); y: which of the three claddings the tower has; z, w: numbers of its own.
const WALL = 0, ROOF = 1, BRONZE = 2, VINE = 3, POD = 4, LAMP = 5;
/** A tower: a wall set back behind corner piers, bronze fins between its windows, a cornice in steps, and a vine. */
function tower(kit, block) {
  const [h, up, across] = block.half, H = h - 0.008, A = across - 0.004, roll = dice(19 + block.index * 97), clad = (block.index * 2 + block.side) % 3;
  const part = (kind, z = roll(), w = 0) => [kind, clad, z, w], corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  kit.box({ at: [0, -0.01, 0], half: [H - 0.044, up - 0.03, A - 0.044], r: 0.008, seg: 1, part: part(WALL) });
  // The cornice, three steps and the roof; the plinth, two.
  kit.box({ at: [0, up - 0.026, 0], half: [H, 0.026, A], r: 0.009, seg: 2, part: part(ROOF) });
  kit.box({ at: [0, up - 0.064, 0], half: [H - 0.012, 0.013, A - 0.012], r: 0.004, seg: 1, part: part(BRONZE) });
  kit.box({ at: [0, up - 0.094, 0], half: [H - 0.026, 0.018, A - 0.026], r: 0.005, seg: 1, part: part(ROOF) });
  kit.box({ at: [0, 0.036 - up, 0], half: [H, 0.036, A], r: 0.009, seg: 1, part: part(ROOF) });
  kit.box({ at: [0, 0.084 - up, 0], half: [H - 0.014, 0.012, A - 0.014], r: 0.004, seg: 1, part: part(BRONZE) });
  const low = 0.09 - up, high = up - 0.10, mid = (low + high) / 2, tall = (high - low) / 2;
  for (const [sx, sz] of corners) {
    kit.box({ at: [sx * (H - 0.048), mid, sz * (A - 0.048)], half: [0.044, tall, 0.044], r: 0.008, seg: 1, part: part(ROOF) });
    kit.box({ at: [sx * (H - 0.030), mid, sz * (A - 0.030)], half: [0.028, tall - 0.012, 0.028], r: 0.006, seg: 1, part: part(BRONZE) });
  }
  // Fins, on the four walls: two to a wall, between three bays of glass.
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    if (H > 0.3) kit.box({ at: [t * (H - 0.09) / 3, mid, s * (A - 0.030)], half: [0.011, tall, 0.020], r: 0.004, seg: 1, part: part(BRONZE) });
    kit.box({ at: [s * (H - 0.030), mid, t * (A - 0.09) / 3], half: [0.020, tall, 0.011], r: 0.004, seg: 1, part: part(BRONZE) });
  }
  // A lamp on each corner of the roof, or a vine come up over it.
  const taken = Math.floor(roll() * 4);
  corners.forEach(([sx, sz], i) => {
    const x = sx * (H - 0.066), z = sz * (A - 0.066);
    if (i !== taken) {
      kit.stud({ at: [x, up - 0.004, z], radius: 0.024, tip: 0.016, height: 0.024, r: 0.003, seg: 8, round: 1, part: part(BRONZE) });
      kit.stud({ at: [x, up + 0.018, z], radius: 0.021, tip: 0.019, height: 0.036, r: 0.018, seg: 10, round: 4, part: part(LAMP) });
      return;
    }
    // The vine: a cord of beads up the corner, over the cornice, and along the roof's edge, with a few pods.
    const path = []; const n = 15;
    for (let k = 0; k <= n; k++) { const t = k / n; path.push([sx * (H - 0.016 - 0.020 * Math.sin(t * 9 + i)), -up + 0.02 + t * (2 * up - 0.02), sz * (A - 0.016 - 0.020 * Math.cos(t * 9 + i))]); }
    const long = Math.min(0.30, H - 0.1), m = 9;
    for (let k = 1; k <= m; k++) { const t = k / m; path.push([sx * (H - 0.04 - long * t), up + 0.004 - 0.006 * t, sz * (A - 0.044 - 0.018 * Math.sin(t * 7))]); }
    for (let k = 1; k <= m; k++) { const t = k / m; path.push([sx * (H - 0.044 - 0.018 * Math.sin(t * 6)), up + 0.004 - 0.006 * t, sz * (A - 0.05 - 0.28 * t)]); }
    path.forEach(([px, py, pz], k) => { const size = (k > n ? 0.036 - 0.0022 * ((k - n - 1) % m) : 0.036) * (0.85 + 0.3 * roll()); kit.stud({ at: [px, py - size, pz], radius: size, height: size * 2, r: size * 0.98, seg: 7, round: 3, part: part(VINE, k / path.length, roll()) }); });
    for (const k of [4, 9, n + 3, n + 7, n + m + 5]) { const [px, py, pz] = path[k], out = k > n ? 0 : 0.012; kit.stud({ at: [px + sx * out, py + (k > n ? 0.006 : -0.01), pz + sz * out], radius: 0.022, tip: 0.004, height: 0.056, r: 0.003, seg: 7, round: 1, part: part(POD) }); }
  });
}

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
  /** Distance to a fan of rays let into a field: a sunrise of nine, from the middle of its foot. x: across -1..1, y: up 0..1. */
  float sunrise(vec2 q, float px) {
    float r = length(q), a = atan(q.y, q.x) / 3.14159, ray = abs(fract(a * 9.0) - 0.5) / 9.0 * 3.14159 * r - 0.011 - 0.030 * r;
    ray = max(max(ray, 0.36 - r), r - 0.86);
    return min(min(ray, abs(r - 0.30) - 0.014), abs(r - 0.93) - 0.014);
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    #define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox), an = abs(no), n = b.n;
    float id = floor(b.block + 0.5), kind = floor(b.part.x + 0.5), clad = floor(b.part.y + 0.5), mine = b.part.z, t = b.time;
    float px = 0.7 * length(fwidth(b.box)), d2 = dot(b.toLight, b.toLight), ao = 1.0 - 0.85 * neighbourShade(b.box, b.nBox);
    vec3 L = b.toLight / sqrt(d2), stuff, lit = vec3(0.0);
    float gloss = 0.0, tight = 30.0, metal = 0.0, fine = valueNoise(own * 40.0 + id), big = valueNoise(own * 6.0 + id * 3.0);
    float wake = clamp(b.power * 1.25 / (1.0 + 2.6 * d2), 0.0, 1.0) + 0.30 * b.emphasis + 0.55 * b.crest + b.heat + 0.25 * b.selected;
    const vec3 BRASS = vec3(0.80, 0.43, 0.145), JADE = vec3(0.024, 0.250, 0.180), GHOST = vec3(0.46, 0.24, 1.0);
    // Three claddings: pale limestone, jade faience, oxblood brick glaze.
    vec3 stone = clad < 0.5 ? mix(vec3(0.62, 0.52, 0.42), vec3(0.78, 0.68, 0.56), big) : clad < 1.5 ? mix(vec3(0.030, 0.230, 0.175), vec3(0.060, 0.330, 0.240), big) : mix(vec3(0.250, 0.052, 0.050), vec3(0.340, 0.080, 0.066), big);
    stone *= 0.86 + 0.22 * fine;

    if (kind < 0.5) {
      // Glass in bronze bars, storey on storey; behind it rooms, most of them with someone still in.
      bool end = an.x > an.z; float wide = (end ? ext.z : ext.x) - 0.09, u = end ? sign(no.x) * own.z : -sign(no.z) * own.x, high = own.y + ext.y - 0.09, tall_ = 2.0 * ext.y - 0.19;
      float cols = 6.0, rows = 4.0;
      vec2 g = vec2((u / (2.0 * wide) + 0.5) * cols, high / tall_ * rows), cell = floor(g), q = fract(g) - 0.5, size = vec2(2.0 * wide / cols, tall_ / rows);
      // A tall pane, a mullion each side of it, and under it a spandrel with a chevron pressed in the bronze.
      vec2 at = q * size; at.y -= size.y * 0.11; float room_ = max(abs(at.x) - size.x * 0.5 + 0.008, abs(at.y) - size.y * 0.36), pane = smoothstep(px, -px, room_), bars = smoothstep(0.0028 + px, 0.0028, abs(at.y - size.y * 0.13)) * pane;
      float zig = abs(fract((at.y + size.y * 0.5) / (size.y * 0.20) + abs(at.x) / size.x * 1.5) - 0.5) * 2.0, who = hash12(cell + vec2(id * 7.0, end ? 3.0 : 11.0) + floor(no.x + no.z + 0.5) * 5.0), late = hash12(cell + vec2(id * 3.0, 40.0));
      // The room is seen into, a little way: its ceiling light, its walls.
      vec2 in_ = at - vec2(dot(b.view, end ? across * sign(no.x) : -b.travel * sign(no.z)), dot(b.view, b.up)) * 0.030;
      float lamp_ = exp(-dot(in_ - vec2(0.0, size.y * 0.20), in_ - vec2(0.0, size.y * 0.20)) * 700.0), on = smoothstep(0.24, 0.30, who) * (0.93 + 0.07 * sin(t * (0.5 + late) + late * 40.0));
      vec3 warm = mix(vec3(1.0, 0.36, 0.055), vec3(1.0, 0.55, 0.150), late); warm = late > 0.94 ? vec3(0.16, 0.80, 0.58) : warm;
      stuff = mix(mix(stone * 0.30, BRASS * 0.75, 0.80 * mix(smoothstep(0.55, 0.85, zig), 0.30, smoothstep(0.15, 0.50, px / (size.y * 0.20)))), vec3(0.012, 0.016, 0.034), pane); metal = 0.7 * (1.0 - pane); gloss = mix(0.22, 0.16, pane); tight = mix(20.0, 60.0, pane);
      lit += warm * pane * (1.0 - bars) * on * (0.62 + 1.30 * lamp_ + 0.25 * smoothstep(-0.4, 0.4, q.y)) * (0.86 + 0.24 * min(wake, 1.4));
      // Under the cornice, a panel in each bay with a sunrise in it.
      float bay = (fract(g.x / cols * 3.0) - 0.5) * 2.0, foot = (high - tall_ * 5.0 / 6.0) / (tall_ / 6.0);
      if (foot > 0.0) { float w = 2.0 * wide / 3.0 * 0.5, d = sunrise(vec2(bay * w, foot * tall_ / 6.0) / (tall_ / 6.0), px) * tall_ / 6.0; float ray = foot > 0.06 ? smoothstep(px, -px, d) : 1.0; stuff = mix(clad > 0.5 && clad < 1.5 ? vec3(0.300, 0.058, 0.050) : JADE, BRASS, ray); metal = ray; gloss = 0.5; tight = 26.0; lit = JADE * 0.10 * (1.0 - ray) + GHOST * wake * 0.05; }
      ao *= 1.0 - 0.45 * smoothstep(0.05, 0.0, min(tall_ - high, wide - abs(u)));
    } else if (kind < 1.5) {
      stuff = stone; gloss = clad < 0.5 ? 0.08 : 0.45; tight = clad < 0.5 ? 12.0 : 34.0;
      if (no.y > 0.7 && own.y > ext.y - 0.04) {
        // The roof: terrazzo in a bronze border stepped at its corners; the glyph is a sign, tubes of light in a bronze channel.
        vec2 e = ext.xz - abs(own.xz) - 0.085, s = e - 0.030; float frame_ = min(max(min(e.x, e.y), -1.0), max(min(s.x, e.y + 0.0), min(e.x, s.y))), line_ = smoothstep(px + 0.0045, 0.0045, abs(frame_)), line2 = smoothstep(px + 0.0022, 0.0022, abs(frame_ - 0.016));
        float field_ = smoothstep(-px, px, frame_);
        float speck = smoothstep(0.66, 0.80, valueNoise(vec3(own.xz * 62.0, id))) * smoothstep(0.011, 0.004, px);
        vec3 floor_ = clad < 0.5 ? vec3(0.006, 0.082, 0.070) : clad < 1.5 ? vec3(0.012, 0.022, 0.066) : vec3(0.040, 0.010, 0.040);
        floor_ = floor_ * (0.75 + 0.5 * big) + mix(floor_, BRASS, 0.5) * 0.35 * speck;
        stuff = mix(stuff, floor_, field_); gloss = mix(gloss, 0.34, field_); tight = mix(tight, 60.0, field_);
        float fan = 0.0; if (b.isStep < 0.5) { vec2 q = vec2(own.x, own.z) / (2.0 * min(ext.x, ext.z) - 0.2) + vec2(0.0, 0.5); fan = smoothstep(px, -px, sunrise(vec2(q.x, q.y) * 1.1, px) * 0.7) * field_; }
        float bronze = max(max(line_, line2 * 0.8), fan); stuff = mix(stuff, BRASS, bronze); metal = bronze;
        if (b.isStep > 0.5) {
          vec2 place = glyphPlace(b.box, b.travel, b.up); float d = glyphAt(id, place, glyphFit(b.ext, b.travel));
          float tube = smoothstep(px, -px, d + 0.003), rim = smoothstep(px, -px, d - 0.012) * (1.0 - tube), core = smoothstep(-0.012, -0.034, d), hum = 0.96 + 0.04 * sin(t * 7.0 + id * 3.0);
          stuff = mix(stuff, BRASS * 0.8, rim); metal = max(metal, rim); stuff = mix(stuff, vec3(0.05), tube); gloss *= 1.0 - tube;
          vec3 gas = clad < 0.5 ? vec3(1.0, 0.50, 0.085) : clad < 1.5 ? vec3(1.0, 0.235, 0.155) : vec3(0.13, 0.92, 0.66);
          lit += hum * (mix(gas, vec3(1.0, 0.93, 0.80), 0.42 * core) * tube * (0.92 + 0.35 * min(wake, 1.3)) + gas * (1.0 - tube) * (0.16 + 0.10 * min(wake, 1.3)) * exp(-max(d, 0.0) * 24.0) * mix(0.6, 1.0, field_));
        }
      }
    } else if (kind < 2.5) { stuff = mix(BRASS, vec3(0.20, 0.36, 0.29), 0.30 * smoothstep(0.52, 0.80, big + 0.20 * fine)); metal = 1.0; gloss = 0.7; tight = 22.0; }
    else if (kind < 3.5) {
      // The vine: dark wood outside, and light going up it.
      float run = fract(mine * 1.6 - t * 0.09 + id * 0.37), beat = exp(-pow((run - 0.5) * 5.0, 2.0));
      stuff = mix(vec3(0.060, 0.150, 0.085), vec3(0.120, 0.080, 0.180), b.part.w); gloss = 0.3;
      lit += mix(GHOST, vec3(0.95, 0.42, 0.85), b.part.w) * (0.26 + 0.75 * beat + 0.60 * wake) * (0.55 + 0.45 * smoothstep(0.35, 0.65, fine));
    } else if (kind < 4.5) { stuff = vec3(0.40, 0.18, 0.60); gloss = 0.5; lit += vec3(0.95, 0.46, 1.0) * (0.95 + 0.25 * sin(t * 1.4 + mine * 30.0) + 0.6 * wake); }
    else { stuff = vec3(0.30, 0.26, 0.20); gloss = 0.4; lit += vec3(1.0, 0.72, 0.36) * (0.95 + 0.2 * min(wake, 1.0)); }

    // Dusk: violet from over the bay, the last of the sun from one side of it.
    float key = keyTone(n), shade = smoothstep(0.04, 0.82, key);
    vec3 tone = stuff * mix(vec3(0.200, 0.185, 0.340), vec3(1.14, 0.80, 0.66), shade) * (0.40 + 0.72 * key) * pow(vec3(ao), vec3(1.1, 1.0, 0.92));
    vec3 mirror = reflect(-b.view, n); float over = toScreen(mirror).y;
    vec3 seen = mix(vec3(0.90, 0.36, 0.24), vec3(0.13, 0.15, 0.34), smoothstep(-0.25, 0.65, over)) * smoothstep(-0.9, 0.0, over);
    if (gloss > 0.25) seen *= mix(0.25, 1.0, mirrorOpen(b, n));      // bronze beside bronze mirrors the block, not the sky
    tone += mix(vec3(0.9, 0.80, 0.78), stuff * 1.6, metal) * gloss * ao * (0.45 * pow(max(dot(n, normalize(uKeyDir + b.view)), 0.0), tight) + (0.10 + 0.75 * metal) * seen * (0.35 + 0.65 * shade));
    tone *= 1.0 + 0.12 * b.emphasis + 0.25 * b.crest;
    vec3 glow = stuff * uAccent * b.power * b.seen * 1.7 * clamp(0.18 + 0.82 * dot(n, L), 0.0, 1.0) * mix(1.0, ao, 0.6) / (1.0 + 2.0 * d2);
    glow += mix(uAccent, stuff * uAccent * 1.7, metal) * gloss * b.power * b.seen * 0.8 * pow(max(dot(n, normalize(L + b.view)), 0.0), tight) / (1.0 + 1.2 * d2);
    glow += lit + (stuff + 0.04) * GHOST * (b.heat * 0.5 + (b.joint.x + b.joint.y) * 0.5 * exp(-5.0 * (ext.x - an.x * abs(own.x))));
    if (b.door > 0.0 && dot(b.nBox, b.travel) > 0.7) {
      // The way in has a bronze ring to it, wide enough to be found among the windows.
      float r = length(b.doorAt.zy), ring = smoothstep(px, -px, abs(r - 0.175 * b.door) - 0.030 * b.door);
      tone = mix(tone, BRASS * (0.34 + 0.95 * key), ring); glow = mix(glow, BRASS * uAccent * (0.10 + 0.9 * b.doorLight.w * 0.3), ring);
    }
    doorway(b, vec3(0.62, 0.42, 0.30), key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.007, noiseScale: 1.8, drift: [0.012, 0.004] },
    SHADING: { ambient: 0.05, fill: 0.20, mistFloor: 0.95, dimSelected: 0.42, grainAmount: 0.005, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 3.2, trailGain: 0.12 },
    DUST: { ambientCount: 80, fall: [0.004, 0.014], wander: 0.06, size: [1.2, 2.4], alpha: [0.08, 0.32], twinkle: 0.9 },
  },
  glsl: {
    // The bay at dusk: a sunburst behind the cloud, mountains, the city in two depths, the bridge, the light in the harbour, and the water.
    air: /* glsl */ `
    /** Rows of towers. x: how high the city stands at x (0..1); y, z: the place in its tower; w: which tower. */
    vec4 city(float x, float k) {
      float cell = floor(x), f = fract(x) - 0.5, r = hash12(vec2(cell, k + 3.0)), s = hash12(vec2(cell, k + 7.0)), a_ = abs(f);
      float tall = 0.24 + 0.76 * r * r, wide = 0.34 + 0.15 * s, top = a_ < wide ? 1.0 : 0.0;
      if (s < 0.55) top = a_ < wide * 0.42 ? 1.0 : a_ < wide * 0.72 ? 0.86 : a_ < wide ? 0.68 : 0.0;                    // set back, twice
      else if (s < 0.80) top = a_ < wide ? 1.0 - 0.34 * smoothstep(0.0, 1.0, pow(a_ / wide, 1.6)) : 0.0;               // a crown, rounded
      if (r > 0.52 && a_ < 0.022) top = 1.24;                                                                          // and a mast
      return vec4(max(tall * top, 0.13 + 0.05 * hash12(vec2(floor(x * 2.7), k + 9.0))), f, tall, r);
    }
    vec3 dusk(vec2 p, float t, float n, float px, float mid) {
      float y = p.y;
      vec3 c = mix(vec3(1.02, 0.455, 0.165), vec3(0.560, 0.185, 0.180), smoothstep(-0.17, 0.02, y));
      c = mix(c, vec3(0.138, 0.070, 0.190), smoothstep(-0.05, 0.17, y)); c = mix(c, vec3(0.027, 0.034, 0.108), smoothstep(0.12, 0.44, y)); c = mix(c, vec3(0.013, 0.018, 0.066), smoothstep(0.36, 0.72, y));
      // The sun is down; its rays stand up fan-wise, as they did on every cinema.
      vec2 s = p - vec2(mid, -0.20); float a_ = atan(s.y, s.x) / 3.14159, r = length(s), ray = abs(fract(a_ * 17.0) - 0.5) * 2.0, soft_ = clamp(px / max(r, 0.05) * 11.0, 0.01, 0.2);
      c += c * 0.20 * smoothstep(0.5 - soft_, 0.5 + soft_, ray) * smoothstep(1.05, 0.15, r) + vec3(0.55, 0.20, 0.07) * exp(-r * r * 7.0);
      // Long cloud, lit from under.
      float cloud = smoothstep(0.50, 0.74, vnoise(vec2(p.x * 1.3 + t * 0.006, y * 11.0 + 2.0)) * 0.72 + vnoise(vec2(p.x * 4.1 - t * 0.004, y * 29.0)) * 0.28) * smoothstep(-0.12, 0.02, y) * smoothstep(0.44, 0.20, y);
      c = mix(c, mix(vec3(0.95, 0.38, 0.27), vec3(0.150, 0.080, 0.200), smoothstep(0.0, 0.26, y)), 0.55 * cloud);
      vec2 g = p * 60.0, sc = floor(g); float mag = hash12(sc + 2.0);
      c += vec3(0.95, 0.90, 1.0) * smoothstep(0.93, 1.0, mag) * exp(-pow(length(g - sc - 0.2 - 0.6 * vec2(hash12(sc + 7.0), hash12(sc + 13.0))) * 10.0, 2.0)) * (0.6 + 0.4 * sin(t * 1.3 + mag * 900.0)) * smoothstep(0.16, 0.42, y) * (1.0 - cloud);
      return c;
    }
    /** The points of a row of pines at x, and how high they stand. */
    float pines(float x, float many, float k) { float cell = floor(x * many), f = abs(x * many - cell - 0.5); return step(hash12(vec2(cell, k)), 0.74) * max((0.012 + 0.026 * hash12(vec2(cell, k + 4.0))) * (1.0 - f * 2.3), 0.0); }
    /** An airship, a unit half as long as it: x forward. returns cover, and in y how much of the light is on it. */
    vec2 airship(vec2 q, float ed) {
      // Blunt at the nose, drawn out to a point behind; four fins stand off the point, swept back, so two are seen edge on.
      float w = q.x < 0.0 ? 1.0 - pow(-q.x / 1.22, 2.1) : sqrt(max(1.0 - q.x * q.x, 0.0)), hull = max(abs(q.y) - 0.27 * max(w, 0.0), max(q.x - 1.0, -q.x - 1.20));
      float up_ = abs(q.y), fin = max(max(up_ - 0.13 - 0.52 * clamp(-q.x - 0.62, 0.0, 0.26), q.x + 0.62), -q.x - 0.94 - 0.42 * up_), car = max(abs(q.x - 0.12) - 0.26, abs(q.y + 0.305) - 0.045);
      float cover = smoothstep(ed, -ed, min(min(hull, fin), car));
      float ribs = 0.86 + 0.14 * smoothstep(0.1, 0.4, abs(fract(q.y * 9.0 / sqrt(max(1.0 - q.x * q.x, 0.05))) - 0.5));
      return vec2(cover, ribs * smoothstep(0.24, -0.26, q.y));
    }
    vec3 airAt(AirIn a) {
      float vh = a.frag.y / max(a.uv.y, 1.0e-4), px = 1.0 / vh, t = a.time, land = step(1.0, a.aspect), mid = 0.16 * land, shore = -0.215;
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5), q = p; float down = shore - p.y, wet = step(0.0, down), break_ = 0.0;
      if (wet > 0.5) {
        // The bay: the same sight turned over, and shaken.
        float far = 0.050 / (down + 0.012); vec2 w = vec2(p.x * far * 8.0, far * 40.0);
        break_ = vnoise(w + vec2(t * 0.10, t * 0.5)) - 0.5 + 0.5 * (vnoise(w * vec2(2.7, 2.3) + vec2(-t * 0.2, t * 0.8)) - 0.5);
        q = vec2(p.x + break_ * 0.14 * down, shore + down * (1.0 + 0.5 * break_));
      }
      float lx = mix(px, px * 3.0, wet), y = q.y - shore;
      // The headland on the left is in front of all but the airships; where it covers the pixel there is only it.
      float e = q.x + 0.5 * a.aspect, slope_ = land * smoothstep(0.62, 0.30, e), hill = 0.0, top_ = 0.0, wooded = 0.0;
      if (slope_ > 0.0 && y < 0.35) {
        hill = slope_ * (0.235 + 0.030 * vnoise(vec2(e * 7.0, 3.0))) + 0.014 * slope_ * vnoise(vec2(e * 31.0, 8.0)); top_ = hill + step(0.05, slope_) * pines(e, 62.0, 21.0);
        wooded = smoothstep(lx, -lx, y - top_) * step(e, 0.62);
      }
      vec3 c = vec3(0.0);
      if (wooded < 1.0) {
      // The city, two depths of it, the nearer first: where it stands nothing behind it is worked out.
      vec3 near_ = vec3(0.0); float open_ = 1.0;
      for (int i = 1; i >= 0; i--) {
        float k = float(i), many = 21.0 - 8.5 * k, x = q.x * many + 3.7 * k + 0.5, high = 0.150 + 0.085 * k;
        // Lower in the middle, where the bay opens, and behind the words.
        float place_ = 0.42 + 0.58 * smoothstep(0.22, 0.75, abs(floor(x) / many - 0.10 * land)); vec4 at = city(x, k * 20.0); float top = at.x * high * mix(1.0, place_, 0.75 * k + 0.1);
        float in_ = smoothstep(lx, -lx, y - top); if (in_ <= 0.0) continue;
        vec3 wall = mix(vec3(0.150, 0.066, 0.150), vec3(0.028, 0.022, 0.066), k) + mix(vec3(0.34, 0.12, 0.07), vec3(0.10, 0.040, 0.062), k) * exp(-y * 20.0) + mix(vec3(0.20, 0.07, 0.05), vec3(0.11, 0.040, 0.050), k) * smoothstep(0.10, 0.45, at.y * sign(mid - q.x));
        vec2 g = vec2(at.y * (15.0 - 1.0 * k), y * many * (13.0 - 1.0 * k)), cell = floor(g), f = abs(fract(g) - 0.5); float room = hash12(cell + vec2(floor(x) * 17.0, k * 9.0 + 1.0)), blur = lx * many * 13.0;
        float win = step(0.60 - 0.12 * k, room) * smoothstep(0.30 + blur, 0.30 - blur, f.x) * smoothstep(0.32 + blur, 0.32 - blur, f.y) * step(at.x < 0.99 * at.z * 1.05 ? -1.0 : 2.0 - step(0.03, abs(at.y)) * 3.0, 0.0);
        wall += mix(vec3(1.0, 0.50, 0.17), vec3(1.0, 0.76, 0.42), room) * win * (0.42 + 0.34 * k) * smoothstep(0.004, 0.02, y);
        if (at.w > 0.52) wall += vec3(1.0, 0.24, 0.10) * smoothstep(0.022, 0.010, abs(at.y)) * step(at.z * 1.18 * high * mix(1.0, place_, 0.75 * k + 0.1), y) * (0.8 + 0.5 * sin(t * 1.5 + at.w * 40.0));
        near_ += wall * in_ * open_; open_ *= 1.0 - in_; if (in_ >= 1.0) break;
      }
      if (open_ > 0.0) {
      c = dusk(q, t, a.n, lx, mid);
      // Mountains round the bay.
      for (int i = 0; i < 2; i++) { float k = float(i), top = (0.175 - 0.070 * k) * (0.42 + 0.95 * vnoise(vec2(q.x * (1.9 + k) + k * 9.0 + 4.0, k)) + 0.17 * vnoise(vec2(q.x * 11.0, k + 4.0)) - 0.22); c = mix(c, mix(vec3(0.400, 0.145, 0.205), vec3(0.200, 0.082, 0.165), k) + vec3(0.30, 0.10, 0.05) * exp(-y * 26.0), smoothstep(lx, -lx, y - top)); }
      // The pillar of light in the harbour.
      float bx = q.x - (land > 0.5 ? 0.70 : 0.10), beam = exp(-pow(bx / 0.0055, 2.0)) + 0.30 * exp(-abs(bx) / 0.022) + 0.08 * exp(-abs(bx) / 0.09), rise = 0.80 + 0.20 * sin(q.y * 40.0 - t * 1.6 + 3.0 * vnoise(vec2(q.y * 7.0 - t * 0.4, 2.0)));
      c += vec3(0.42, 0.56, 1.0) * beam * rise * 0.95 * smoothstep(0.80, 0.18, y);
      // Three roots of the old wood, come up out of the bay to it: dark, and lit along their backs.
      for (int i = 0; i < 3; i++) {
        float k = float(i), foot = (0.075 + 0.055 * k) * (i == 1 ? -1.0 : 1.0), top = 0.34 - 0.075 * k, h_ = clamp(y / top, 0.0, 1.0), wind_ = foot * (land > 0.5 ? 1.0 : 0.7) * (1.0 - h_ * h_) + 0.013 * sin(h_ * 11.0 + k * 2.0) * (1.0 - h_ * 0.6), w = 0.0150 * (1.0 - h_) + 0.0008, off = bx - wind_;
        float root = smoothstep(lx, -lx, max(abs(off) - w, y - top)); c = mix(c, vec3(0.040, 0.030, 0.085) + vec3(0.28, 0.24, 0.62) * smoothstep(-0.2, 1.0, -off * sign(foot) / w) * 0.8, root);
        c += vec3(0.52, 0.36, 1.0) * root * smoothstep(0.35, 0.0, abs(off / w + 0.2)) * (0.35 + 0.65 * smoothstep(0.3, 1.0, sin(h_ * 9.0 - t * 1.1 + k * 2.0)));
      }
      }
      c = near_ + c * open_;
      // The bridge, from one side of the bay to the other: two towers, the great cable between, lamps along it.
      {
        float bxx = q.x - (land > 0.5 ? 0.02 : 0.0), span = 0.46, u = abs(mod(bxx + span * 0.5, span) - span * 0.5), deck = 0.034 + 0.004 * cos(bxx * 1.5), top = 0.200;      // u: from the nearest tower
        float sag = deck + 0.010 + (top - deck - 0.014) * pow(1.0 - u / (span * 0.5), 2.0), dark = 0.0;
        dark = max(dark, smoothstep(lx, -lx, abs(y - deck) - 0.0042)); dark = max(dark, 0.9 * smoothstep(lx, -lx, abs(y - sag) * (1.0 - 0.45 * (1.0 - u / (span * 0.5))) - 0.0011));
        float hang = abs(fract(bxx / 0.0128) - 0.5) * 0.0128; dark = max(dark, 0.45 * smoothstep(lx, 0.0, hang) * step(deck, y) * step(y, sag));
        float leg = max(abs(u - 0.0115) - 0.0038, y - top - 0.006), beam_ = max(u - 0.014, min(min(abs(y - 0.080) - 0.004, abs(y - 0.130) - 0.004), min(abs(y - 0.178) - 0.005, abs(y - 0.2015) - 0.0055))), cap = max(u - 0.006, abs(y - 0.212) - 0.007);
        dark = max(dark, smoothstep(lx, -lx, min(min(leg, beam_), cap)));
        c = mix(c, vec3(0.030, 0.018, 0.046) + vec3(0.20, 0.070, 0.040) * exp(-abs(y - deck) * 60.0), dark * step(0.0, y));
        float lampx = (fract(bxx / 0.0256) - 0.5) * 0.0256; vec2 e = vec2(lampx, y - deck - 0.009); float e2 = dot(e, e);
        c += vec3(1.0, 0.66, 0.30) * (1.1 * exp(-e2 / 0.0000050) + 0.16 * exp(-e2 / 0.00007));
        e = vec2(u, y - 0.224); c += vec3(0.40, 1.0, 0.80) * smoothstep(0.40, 0.46, q.x + 0.5 * a.aspect + 1.0 - land) * (exp(-dot(e, e) / 0.000012) + 0.22 * exp(-dot(e, e) / 0.0004));
      }
      }
      // The headland the bridge comes from: pines, a few houses down its far side, and dark enough to read by.
      if (wooded > 0.0) {
        vec3 wood = vec3(0.034, 0.024, 0.066);
        // Row under row of trees, a breath of the dusk caught between them.
        for (int j = 1; j < 4; j++) { float k = float(j), row = hill * (1.0 - 0.25 * k) - 0.006 + 0.008 * sin(e * 19.0 + k * 2.0) + pines(e + 0.31 * k, 62.0 - 7.0 * k, 21.0 + 9.0 * k); float in2 = smoothstep(lx * 1.5, -lx * 1.5, y - row); wood = mix(wood + vec3(0.034, 0.013, 0.030) * exp(-max(y - row, 0.0) * 55.0), vec3(0.034, 0.024, 0.066) * (1.0 - 0.17 * k), in2); }
        wood += vec3(0.10, 0.034, 0.028) * smoothstep(0.34, 0.60, e) * smoothstep(0.06, 0.0, hill - y);
        vec2 g = vec2(e * 58.0, y * 74.0), at = floor(g), h_ = (g - at - 0.3 - 0.4 * vec2(hash12(at + 31.0), hash12(at + 37.0))) / vec2(58.0, 74.0);
        wood += vec3(1.0, 0.58, 0.22) * step(hash12(at + 41.0), 0.20) * smoothstep(0.41, 0.45, e) * step(0.008, y) * step(y, top_ - 0.02) * (exp(-dot(h_, h_) / 0.0000035) + 0.14 * exp(-dot(h_, h_) / 0.00004));
        c = mix(c, wood, wooded);
      }
      // Airships, going over.
      for (int i = 0; i < 3; i++) {
        float k = float(i), size = 0.074 - 0.024 * k, way = i == 1 ? -1.0 : 1.0, wide = a.aspect + 0.6; vec2 at = vec2(mod((i == 0 ? 0.50 : i == 1 ? 1.55 : 1.02) + way * t * 0.0035 * (1.0 + 0.3 * k), wide) - wide * 0.5, (i == 0 ? 0.265 : i == 1 ? 0.335 : 0.150) + 0.004 * sin(t * 0.3 + k * 2.0));
        vec2 e = (q - at) / size; e.x *= way; if (abs(e.x) > 1.6 || abs(e.y) > 1.2) continue;
        vec2 ship = airship(e, lx / size); vec3 hull = mix(vec3(0.052, 0.038, 0.105), vec3(0.92, 0.36, 0.235), ship.y * ship.y) * (1.0 - 0.12 * k);
        float ports = smoothstep(0.028, 0.012, length(vec2((fract((e.x - 0.12) * 11.0) - 0.5) / 11.0, e.y + 0.30))) * step(abs(e.x - 0.12), 0.23);
        c = mix(c, hull + vec3(1.0, 0.70, 0.34) * ports, ship.x); c += vec3(1.0, 0.62, 0.30) * 0.10 * exp(-dot(e - vec2(0.12, -0.36), e - vec2(0.12, -0.36)) * 9.0);
      }
      if (wet > 0.5) {
        c *= mix(vec3(0.70, 0.66, 0.82), vec3(0.17, 0.18, 0.33), smoothstep(0.0, 0.26, down)); c += vec3(0.10, 0.050, 0.080) * smoothstep(0.16, 0.44, break_) * exp(-down * 5.0) + vec3(0.050, 0.026, 0.060) * exp(-down * 60.0);
        // What the towers in front let fall on it.
        c += vec3(1.0, 0.50, 0.20) * 0.10 * exp(-pow(a.toCentre.x / 0.55, 2.0)) * smoothstep(-0.12, 0.40, break_) * smoothstep(0.02, 0.10, down) * exp(-down * 2.0);
      }
      c *= 1.0 - 0.62 * (1.0 - land) * smoothstep(-0.03, 0.03, down);     // a telephone's words are on the water
      float v = length((a.uv - 0.5) * vec2(1.0, 1.05));
      return c * (1.0 - 0.36 * smoothstep(0.45, 0.95, v));
    }`,
    // The spirit: a round thing, pale, with two ears, two eyes and a tail of its own light.
    light: /* glsl */ `
    /** Its outline, ears and all: below 0 inside. */
    float spiritShape(vec2 q, float t) {
      float body = length(q * vec2(1.0, 1.08 + 0.03 * sin(t * 1.8))) - 0.084;
      vec2 e = mat2(0.96, 0.28, -0.28, 0.96) * vec2(abs(q.x) - 0.048, q.y - 0.090);
      return min(body, (length(e / vec2(0.024, 0.058)) - 1.0) * 0.024);
    }
    vec2 spiritPlace(LightIn l) { vec2 q = l.uv * ${(3.2 / 2).toFixed(2)}; q.y -= 0.006 * sin(l.time * 1.8); return q; }
    float beads(vec2 q, float t) { float b = 0.0; for (int i = 0; i < 3; i++) { float w = t * 1.3 + float(i) * 2.094; b += smoothstep(0.013, 0.004, length(q - vec2(0.150 * cos(w), 0.046 * sin(w) - 0.01))); } return b; }
    float lightCover(LightIn l) {
      float on = min(l.power, 1.0);
      if (l.part < 0.5) return clamp(0.46 * exp(-l.r * l.r * 4.2) * min(l.power, 1.3), 0.0, 1.0) * smoothstep(1.55, 0.9, l.r);
      if (l.r > 0.6) return 0.0;
      vec2 q = spiritPlace(l); float d = spiritShape(q, l.time);
      return max(max(smoothstep(0.006, -0.006, d), 0.62 * exp(-max(d, 0.0) * 26.0)), beads(q, l.time) * 0.9) * on * smoothstep(0.6, 0.4, l.r);
    }
    vec3 lightAt(LightIn l) {
      float cover = lightCover(l); if (l.part < 0.5) return mix(uAccent, vec3(0.80, 0.86, 1.0), 0.3) * cover;
      vec2 q = spiritPlace(l); float d = spiritShape(q, l.time);
      float blink = smoothstep(0.96, 1.0, sin(l.time * 0.9) * 0.5 + 0.5 * sin(l.time * 2.3)); vec2 eye = vec2(abs(q.x) - 0.032, q.y - 0.004);
      float eyes = smoothstep(0.0150, 0.0100, length(eye * vec2(1.0, 0.76 + 4.0 * blink))) * smoothstep(0.004, -0.004, d);
      vec3 fur = mix(vec3(0.58, 0.82, 1.0), vec3(1.0, 1.0, 0.99), smoothstep(-0.085, 0.02, q.y));
      vec3 c = mix(mix(uAccent, vec3(0.74, 0.60, 1.0), beads(q, l.time)), fur, smoothstep(0.006, -0.006, d));
      return mix(c, vec3(0.020, 0.022, 0.075), eyes) * cover;
    }`,
    // Spirit light coming off the vines, violet, rose and pale green, going up.
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) {
      float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
      vec3 hue = m.seed.z < 0.5 ? vec3(0.62, 0.42, 1.0) : m.seed.z < 0.8 ? vec3(1.0, 0.50, 0.80) : vec3(0.45, 1.0, 0.80);
      return vec4((hue + uAccent * m.warm * 1.6) * a, 1.0);
    }`,
  },
  body: { kind: 'mesh', mesh: tower, round: 0.012, look: LOOK, door: 'round', echo: false },
};
