// THEME: knit. Every block is a small cushion, knitted by hand in stocking stitch from a drawerful of old wool: oat, rust,
// denim, spruce. Two yarns are worked together into the patterns on its walls, a twisted cord is sewn round its edges, and
// the works' marks are embroidered on top. The blocks are sewn to one another through the joints. The light is a ball of
// warm yarn. The contract is static/home/src/theme.js ("THE BODY", "THE PAINT").

const ROUND = 0.15;
const GAUGE = [15, 19];     // stitches and rows to a beam

// ---------------------------------------------------------------- the charts
// What a knitter has on squared paper: which yarn every stitch is worked in (0 the ground, 1 the second yarn, 2 the third),
// by its column from the middle of the face (they are all symmetric) and its row from the middle.
const HALF = 16, ROWS = 20;
const mod = (a, n) => ((a % n) + n) % n;
const STRIPES = [1, 0, 1, 1, 0, 0, 2, 2, 0, 0, 0, 1, 1, 1, 0, 0, 2, 0, 1, 1];
const CHARTS = [
  // An eight-petalled star between two borders.
  (h, r) => {
    const b = Math.abs(r), p = Math.max(h, b), q = Math.min(h, b);
    if (b >= 8) return b === 8 ? 1 : h % 2;
    if (h > 7) return (h + b) % 4 === 0 ? 2 : 0;
    return q >= 1 && p !== q && p - q <= 3 && p + q <= 9 ? 1 : p === 0 ? 2 : 0;
  },
  // Zigzags.
  (h, r) => { const k = mod(r + Math.abs((h % 8) - 4), 10); return k < 2 ? 1 : k === 5 ? 2 : 0; },
  // Diamonds, one inside another.
  (h, r) => { const k = Math.abs(((h + 5) % 10) - 5) + Math.abs(mod(r + 5, 10) - 5); return k === 5 || k === 4 ? 1 : k < 2 ? 2 : 0; },
  // A stitch here and there.
  (h, r) => (mod(r, 3) === 0 && (h + (mod(r, 6) ? 2 : 0)) % 4 === 0 ? 1 : 0),
  // Stripes.
  (h, r) => STRIPES[mod(r + 9, 20)],
  // Little crosses.
  (h, r) => { const x = Math.abs(((h + 3) % 6) - 3), y = Math.abs(mod(r + 3, 6) - 3); return x + y === 0 ? 2 : x + y === 1 ? 1 : 0; },
  // Hills behind hills.
  (h, r) => { const k = mod(r + 9, 7); return k < 4 && Math.abs(((h + 4) % 8) - 4) <= 3 - k ? 1 : k === 5 ? 2 : 0; },
];
function paint() {
  const width = HALF, height = ROWS * CHARTS.length, data = new Uint8Array(width * height * 4);
  CHARTS.forEach((chart, i) => { for (let y = 0; y < ROWS; y++) for (let h = 0; h < HALF; h++) { const o = ((i * ROWS + y) * HALF + h) * 4; data[o + 3] = chart(h, y - 10) * 100; } });
  return { width, height, data };
}

// ---------------------------------------------------------------- the cushions
function cushion(kit, block) {
  const [h, up, across] = block.half, corner = block.step < 0;
  kit.box({ at: [0, 0, 0], half: [h - 0.004, up, across], r: ROUND, seg: 7 });
  kit.tenon({ deep: 0.075, long: 0.06, part: [1, 0, 0, 0] });
  // Sewn to the one before, over and over, through both their edges.
  const n = 3;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const v = ((i + 0.5) / n - 0.5) * (corner ? 2 * across - 0.3 : 2 * up - 0.42) - (corner ? 0 : 0.07);
    if (corner) kit.box({ at: [v * (h / across), -up, s * (across - 0.066)], half: [0.023, 0.082, 0.023], r: 0.0225, seg: 2, part: [2, 0, 1, 0] });
    else kit.box({ at: [-h, v, s * (across - 0.066)], half: [0.082, 0.023, 0.023], r: 0.0225, seg: 2, part: [2, 0, 0, 0] });
  }
}

// ---------------------------------------------------------------- the wool
const LOOK = /* glsl */ `
  uniform sampler2D uPaint;
  const vec3 OAT = vec3(0.66, 0.57, 0.43), RUST = vec3(0.46, 0.105, 0.040), DENIM = vec3(0.060, 0.115, 0.225), SPRUCE = vec3(0.055, 0.155, 0.125), HEATHER = vec3(0.34, 0.31, 0.30);
  void yarns(float id, out vec3 a, out vec3 b, out vec3 c) {
    float k = mod(id, 7.0);
    if (k < 1.0) { a = OAT; b = RUST; c = DENIM; }
    else if (k < 2.0) { a = DENIM; b = OAT; c = RUST; }
    else if (k < 3.0) { a = HEATHER; b = OAT; c = DENIM; }
    else if (k < 4.0) { a = OAT; b = SPRUCE; c = RUST; }
    else if (k < 5.0) { a = SPRUCE; b = OAT; c = RUST; }
    else if (k < 6.0) { a = RUST; b = OAT; c = DENIM; }
    else { a = OAT; b = DENIM; c = RUST; }
  }
  vec3 mine(BodyIn b, vec3 v) { return vec3(dot(v, b.travel), dot(v, b.up), dot(v, 1.0 - b.travel - b.up)); }
  /** What is lit, once it is known what the yarn is, which way the point faces (the block's own axes) and how deep in the work it lies. */
  Lit wool(BodyIn b, vec3 yarn, vec3 own, float deep, float ao) {
    vec3 n = turn(texel(SLOT, 1), normalize(b.travel * own.x + b.up * own.y + (1.0 - b.travel - b.up) * own.z));
    float key = keyTone(n), graze = 1.0 - max(dot(b.n, b.view), 0.0), haze = graze * graze * graze;
    // Wool takes the light in and gives it back warmer; its loose hairs stand in the light at the outline.
    vec3 tone = yarn * mix(vec3(1.10, 0.94, 0.86), vec3(1.0), smoothstep(0.1, 0.7, key)) * (0.13 + 0.98 * key) * deep * ao;
    tone += (0.6 * yarn + 0.09) * haze * (0.25 + 0.75 * key) * ao;
    tone *= 1.0 + 0.16 * b.emphasis + 0.30 * b.crest;
    float d2 = dot(b.toLight, b.toLight), to = clamp(0.25 + 0.75 * dot(n, b.toLight / sqrt(d2)), 0.0, 1.0);
    vec3 glow = uAccent * b.power * 2.1 * b.seen * ao / (1.0 + 2.4 * d2) * ((yarn + 0.02) * to * deep + 0.25 * haze);
    glow += uAccent * b.heat * (0.30 * yarn * deep + 0.25 * haze);
    return Lit(tone, glow);
  }
  Lit lookAt(BodyIn b) {
    vec3 own = mine(b, b.box), no = mine(b, b.nBox), ext = mine(b, b.ext), an = abs(no), ground, second, third;
    float id = b.block, ao = 1.0 - neighbourShade(b.box, b.nBox);
    yarns(id, ground, second, third);
    if (b.part.x > 1.5) {
      // The thread that sews two blocks together: twisted, a little darker where it goes in.
      float s = (b.part.z > 0.5 ? own.y + ext.y : own.x + ext.x), ply = sin(s * 120.0 + (own.z + own.y) * 90.0);
      return wool(b, OAT * 1.05, no + 0.25 * ply * vec3(1.0, 0.4, 0.2), (0.86 + 0.14 * ply) * smoothstep(0.088, 0.045, abs(s)), 1.0 - 0.6 * (1.0 - ao));
    }
    if (b.part.x > 0.5) {
      // Between the cushions: ribbing, in the shade.
      float rib = sin((own.y + own.z) * 95.0);
      Lit in_ = wool(b, ground * 0.8, no, 0.62 + 0.25 * rib, ao);
      in_.glow += ground * uAccent * b.joint.x * 0.9;
      return in_;
    }
    // The face, and where on it: across it, and up it.
    float face = an.y > an.x && an.y > an.z ? 1.0 : an.x > an.z ? 0.0 : 2.0, flip = face == 0.0 ? -sign(no.x) : sign(no.z);
    vec2 p = face == 1.0 ? vec2(own.x, -own.z) : face == 0.0 ? vec2(flip * own.z, own.y) : vec2(flip * own.x, own.y);
    vec2 size = face == 1.0 ? ext.xz : face == 0.0 ? ext.zy : ext.xy;
    // A whole number of stitches to a face, and an odd one, so that a pattern has its middle in the middle.
    vec2 count = 2.0 * floor(size * vec2(${GAUGE.map((g) => g.toFixed(1)).join(', ')})) + 1.0, st = p * count / (2.0 * size) + 0.5;
    float px = length(fwidth(b.box)), much = px * 15.0;                  // stitches to a pixel
    float plain = smoothstep(0.55, 1.1, much), fine = 1.0 - smoothstep(0.16, 0.40, much);

    // Stocking stitch: columns of Vs, each leg a plump strand that goes in under the one above it.
    float col = floor(st.x), x = fract(st.x) - 0.5, side = sign(x), v = st.y - 1.15 * abs(x) + 0.5, row = floor(v), t = v - row - 0.5, u = abs(x) * 4.0 - 1.0;
    float over_ = 1.0 - 0.9 * u * u, along = 1.0 - 3.2 * t * t, hump = over_ * along;
    vec2 slope = 0.22 * vec2(side * (6.4 * t * 1.15 * over_ - 7.2 * u * along), -6.4 * t * over_);
    // It is spun from two threads, and hairs stand out of it.
    float ply = sin((t * 3.0 + u * 1.2) * 6.2832);
#ifdef LITE
    float hair = hash12(floor(p * 170.0) + id) - 0.5;
#else
    float hair = vnoise(p * 170.0 + id * 7.0) + 0.6 * vnoise(vec2(p.x * 40.0 + p.y * 60.0, p.y * 300.0)) - 0.8;
#endif
    slope += fine * (vec2(0.6 * side, 0.8) * ply * 0.13 + 0.45 * hair);
    float work = 0.0;
    if (face != 1.0 || b.isStep < 0.5) {
      float chart = face == 1.0 ? 0.0 : mod(id * 3.0 + face * 2.0 + floor(id / 7.0), ${CHARTS.length}.0);
      work = floor(textureLod(uPaint, vec2((min(abs(col), 15.0) + 0.5) / ${HALF}.0, (chart * ${ROWS}.0 + clamp(row, -10.0, 9.0) + 10.5) / ${ROWS * CHARTS.length}.0), 0.0).a * 2.55 + 0.5);
    }
    vec3 yarn = work < 0.5 ? ground : work < 1.5 ? second : third;
    yarn *= 0.88 + 0.24 * hash12(vec2(col + id * 31.0, row + face * 17.0));      // no two stitches took the dye the same
    yarn *= 1.0 + 0.30 * hair * fine;
    float deep = mix(0.30 + 0.70 * smoothstep(-0.15, 0.80, hump), 0.72, plain);
    slope *= 1.0 - plain;

    // The work's mark: satin stitch, laid over a padding, side by side.
    if (b.isStep > 0.5 && no.y > 0.6) {
      float fit = glyphFit(b.ext, b.travel), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), fit), lay = (own.x + 0.8 * own.z) * 165.0;
      d += 0.004 * cos(lay) * fine;
      float in_ = smoothstep(0.7 * px, -0.7 * px, d - 0.007), pressed = smoothstep(0.045, 0.0, d);
      vec2 g = glyphSlope(id, glyphPlace(b.box, b.travel, b.up), fit), thread = vec2(0.78, 0.62) * sin(lay) * 0.42 * fine;
      vec2 round_ = g * 0.9 * smoothstep(-0.052, 0.0, d) + thread;
      slope = mix(slope * (1.0 - 0.5 * pressed), vec2(round_.x, -round_.y), in_);
      vec3 silk = second * (1.02 + 0.14 * cos(lay) * fine);
      yarn = mix(yarn * (1.0 - 0.42 * pressed), silk, in_); deep = mix(deep, 1.0, in_);
    }
    vec3 lean = face == 1.0 ? vec3(slope.x, 0.0, -slope.y) : face == 0.0 ? vec3(0.0, slope.y, flip * slope.x) : vec3(flip * slope.x, slope.y, 0.0);
    vec3 n = no - 0.55 * lean;

    // The cord sewn round the edges, where two pieces of the work meet: twisted, in the second yarn.
    float least = min(an.x, min(an.y, an.z)), most = max(an.x, max(an.y, an.z)), mid = an.x + an.y + an.z - least - most, off = (most - mid) / 0.27;
    if (off < 1.0) {
      vec3 run = an.x == least ? vec3(1.0, 0.0, 0.0) : an.y == least ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
      vec3 out_ = normalize(no * (1.0 - run)), aside = cross(run, out_) * sign(dot(cross(run, out_), no / most) + 1.0e-4);
      float way = dot(an, run.yzx) > dot(an, run.zxy) ? off : -off, turn_ = fract(dot(own, run) * 13.0 + 0.34 * way) - 0.5;
      float in_ = smoothstep(1.0, 1.0 - min(0.9, px * 26.0), off), bulge = 1.0 - 3.4 * turn_ * turn_;
      vec3 cord = normalize(out_ + (cross(run, out_)) * way * 0.75 - run * turn_ * 1.5 * (1.0 - plain) + 0.16 * hair * fine);
      yarn = mix(yarn, mix(second, ground, 0.10) * (0.92 + 0.10 * hair), in_); n = mix(n, cord, in_);
      deep = mix(deep * (1.0 - 0.45 * smoothstep(1.9, 1.0, off)), mix(0.42 + 0.58 * bulge, 0.8, plain) * (1.0 - 0.35 * off * off), in_);
    } else deep *= 1.0 - 0.45 * smoothstep(1.9, 1.0, off);
    Lit lit = wool(b, yarn, n, deep, ao);
    lit.glow += yarn * uAccent * b.joint.y * smoothstep(0.7, 0.95, no.x) * deep * 0.9;

    // The way in: a buttonhole in the leading end, worked round in the second yarn.
    if (b.door > 0.0 && no.x > 0.7) {
      float hole = 0.14 * b.door, lip = hole + 0.045 * b.door;
      vec2 at = b.doorAt.zy, dir = -b.doorView.zy;
      float r = length(at), w = fwidth(r) + 1.0e-5, a = dot(dir, dir), half_b = dot(at, dir), c = r * r - hole * hole;
      float far = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5), down = min(far * b.doorView.x, b.doorDepth);
      vec3 q = vec3(-down, (at + dir * down / max(b.doorView.x, 1.0e-3)).yx), nq = far * b.doorView.x > b.doorDepth ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz)), to = b.doorLight.xyz - q;
      float e2 = dot(to, to) + 0.004, inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
      float spoke = sin(atan(at.y, at.x) * 26.0);
      vec3 rim = second * (0.13 + 0.98 * keyTone(b.n)) * (0.75 + 0.25 * spoke) * ao;
      vec3 stuff = ground * (0.75 + 0.25 * sin(q.x * 130.0));
      lit.tone = mix(mix(lit.tone, rim, onLip), stuff * 0.10 * exp(-down * 9.0), inside);
      lit.glow = mix(lit.glow, (stuff + 0.05) * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, to / sqrt(e2)), 0.0)) * 1.1 / (0.12 + 9.0 * e2), inside);
    }
    return lit;
  }
`;

export default {
  config: {
    PLACE: { grain: 0.007, noiseScale: 1.4, drift: [0.008, 0.012] },
    SHADING: { ambient: 0.06, fill: 0.24, mistFloor: 0.95, dimSelected: 0.32, grainAmount: 0.004, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 2.8, trailGain: 0.16 },
    DUST: { ambientCount: 110, fall: [0.004, 0.009], wander: 0.05, size: [1.4, 2.4], alpha: [0.05, 0.13], twinkle: 0.4 },
  },
  glsl: {
    // A limewashed wall in a warm room, a window somewhere to the left of it.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      float h = smoothstep(-0.1, 1.05, a.uv.y + (a.n - 0.5) * 0.16);
      vec3 c = mix(vec3(0.335, 0.262, 0.196), vec3(0.500, 0.425, 0.340), h);
      vec2 d = (a.uv - vec2(0.18, 0.92)) * vec2(a.aspect, 1.0);
      c += vec3(0.20, 0.165, 0.115) * exp(-dot(d, d) / 0.9) * (0.85 + 0.3 * a.n);
      c *= 1.0 - 0.13 * a.below * a.across;
      return c * (1.0 - 0.26 * smoothstep(0.40, 1.0, length((a.uv - 0.5) * vec2(1.0, 1.15))));
    }`,
    // A ball of yarn with a light in it, wound this way and that.
    light: /* glsl */ `
    float ballOf(LightIn l, out vec3 c) {
      const float R = 0.118;
      vec2 q = l.uv * 1.4 / R; float r = length(q), aa = max(fwidth(r), 1.0e-3);
      vec3 n = vec3(q, sqrt(max(1.0 - r * r, 0.0)));
      float t = l.time * 0.25; n.xz = mat2(cos(t), -sin(t), sin(t), cos(t)) * n.xz;
      float over_ = 0.0, wound = 0.0;
      // Four windings, the last one on top: each a belt of threads round an axis of its own.
      for (int i = 0; i < 4; i++) {
        float k = float(i); vec3 axis = normalize(vec3(sin(k * 2.4 + 0.5), cos(k * 1.7), sin(k * 4.1 + 1.0)));
        float w = dot(n, axis), belt = smoothstep(0.42, 0.38, abs(w - 0.1 * sin(k * 5.0))), thread = 0.5 + 0.5 * cos(w * 42.0);
        wound = mix(wound, 0.35 + 0.65 * thread, belt); over_ = mix(over_, 1.0 - 0.25 * smoothstep(0.25, 0.40, abs(w)), belt);
      }
      c = mix(uAccent * vec3(0.95, 0.62, 0.36), mix(uAccent, vec3(1.0, 0.95, 0.80), 0.55), wound * over_) * (1.08 - 0.34 * r * r);
      c = mix(c, vec3(1.0, 0.97, 0.88), 0.35 * exp(-r * r * 2.5));
      return smoothstep(1.0 + aa, 1.0 - aa, r + 0.012 * sin(atan(q.y, q.x) * 23.0));
    }
    float lightCover(LightIn l) {
      vec3 c; if (l.part < 0.5) return 0.42 * exp(-l.r * l.r * 5.0) * min(l.power, 1.4);
      return max(ballOf(l, c), 0.5 * exp(-l.r * l.r * 34.0)) * min(l.power, 1.0);
    }
    vec3 lightAt(LightIn l) {
      if (l.part < 0.5) return uAccent * lightCover(l);
      vec3 c; float in_ = ballOf(l, c), haze = 0.5 * exp(-l.r * l.r * 34.0);
      return mix(uAccent * haze, c * (1.0 + 0.3 * max(l.power - 1.0, 0.0)), in_) * min(l.power, 1.0);
    }`,
    // Lint, in the window's light.
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) {
      float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
      return vec4((vec3(1.0, 0.92, 0.78) * 0.9 + uAccent * m.warm * 1.6) * a, 1.0);
    }`,
  },
  paint,
  body: { kind: 'mesh', mesh: cushion, round: ROUND, look: LOOK, door: 'round', echo: false },
};
