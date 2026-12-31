// THEME: agate. Every block is one stone, sawn and polished: bands laid down one inside another over a very long time, and
// at the heart of each wall, where they never quite met, a hollow full of crystals. The edges are gilded, and the marks are
// let into the treads in gold. Near the light the pale bands glow from within. A lit bead of gold goes round. The contract
// is static/home/src/theme.js ("THE BODY").

const ROUND = 0.032;
function stone(kit, block) {
  const [h, up, across] = block.half;
  kit.box({ at: [0, 0, 0], half: [h - 0.006, up, across], r: ROUND, seg: 5 });
  kit.tenon({ deep: 0.022, long: 0.03, part: [1, 0, 0, 0] });          // a leaf of gold between one stone and the next
}

// Dark, middle and pale, for seven stones: blue lace, carnelian, chrysoprase, amethyst, onyx, sea, rose.
const STONES = [
  [[0.022, 0.075, 0.23], [0.115, 0.29, 0.55], [0.76, 0.85, 0.93]], [[0.23, 0.026, 0.008], [0.60, 0.145, 0.030], [0.93, 0.74, 0.53]], [[0.004, 0.075, 0.048], [0.030, 0.275, 0.165], [0.70, 0.85, 0.70]],
  [[0.055, 0.014, 0.135], [0.25, 0.115, 0.43], [0.85, 0.78, 0.91]], [[0.016, 0.013, 0.012], [0.200, 0.145, 0.110], [0.87, 0.80, 0.70]], [[0.004, 0.080, 0.105], [0.025, 0.305, 0.345], [0.78, 0.90, 0.87]], [[0.31, 0.055, 0.065], [0.68, 0.30, 0.27], [0.95, 0.82, 0.76]],
];
const v3 = (c) => `vec3(${c.map((x) => x.toFixed(3)).join(', ')})`;

const LOOK = /* glsl */ `
  vec2 dice2(vec2 p) { return vec2(hash12(p), hash12(p + 57.3)); }
  float pane(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
    vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u); float z = dot(d, n);
    if (z <= 0.0) return 0.0;
    vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
    return smoothstep(edge, -edge, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0));
  }
  /** The gallery, as the polish gives it back: a pale ceiling, a tall window in two lights, the floor. */
  vec3 gallery(vec3 d) {
    vec3 c = mix(vec3(0.20, 0.17, 0.145), vec3(0.88, 0.89, 0.92), smoothstep(-0.35, 0.95, d.y));
    return c + vec3(4.6, 4.7, 5.0) * (pane(d, vec3(-0.60, 0.72, 0.42), vec3(1.0, 0.2, 0.0), vec2(0.10, 0.26), 0.02) + pane(d, vec3(-0.36, 0.78, 0.42), vec3(1.0, 0.2, 0.0), vec2(0.10, 0.26), 0.02));
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    #define MINE(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec3 own = MINE(b.box), no = MINE(b.nBox), ext = MINE(b.ext), an = abs(no), dark, middle, pale;
    float id = b.block, k = mod(id, 7.0), h1 = hash12(vec2(id, 1.0)), h2 = hash12(vec2(id, 2.0)), px = length(fwidth(b.box)), ao = 1.0 - neighbourShade(b.box, b.nBox);
    ${STONES.map((c, i) => `${i ? 'else ' : ''}${i < 6 ? `if (k < ${i + 1}.0) ` : ''}{ dark = ${v3(c[0])}; middle = ${v3(c[1])}; pale = ${v3(c[2])}; }`).join('\n    ')}
    vec3 V = toScreen(b.view);

    // The bands: how far from the heart (there is one in either wall), in a space that the noise has pulled about.
    vec3 q = own + id * 7.31, w = valueNoise3(q * 2.1) - 0.5;
    vec3 from = vec3(own.x - (h1 - 0.5) * 0.34, own.y + 0.10 + 0.20 * (h2 - 0.5), abs(own.z) - ext.z) + 0.55 * w;
    float r = length(from * vec3(0.92, 1.18, 0.85));
#ifndef LITE
    r += 0.055 * (valueNoise(q * 7.0) - 0.5);
#endif
    float rind = 0.17 + 0.09 * h2, ph = (r - rind) * 21.0, w1 = max(fwidth(ph), 1.0e-3), n0 = floor(ph), t = fract(ph);
    // Each was laid down slowly and stopped at once: soft on its inner side, sharp on its outer.
    #define BAND(i) hash12(vec2(i, id + 3.0))
    float one = BAND(n0), next = BAND(n0 + 1.0), tone_ = mix(one, next, 0.35 * t), stop_ = smoothstep(1.0 - min(1.5 * w1, 1.0), 1.0, t);
    tone_ = mix(tone_, next, stop_);
    if (b.isStep > 0.5 && no.y > 0.6) tone_ *= 0.66;                            // the deeper bands for a tread: gold wants a ground
    float fine = 0.5 + 0.5 * sin(ph * (13.0 + 9.0 * one)); fine = mix(fine, 0.5, smoothstep(0.05, 0.16, w1));
    vec3 stone_ = tone_ < 0.5 ? mix(dark, middle, smoothstep(0.08, 0.5, tone_)) : mix(middle, pale, smoothstep(0.5, 0.86, tone_));
    float clear = 1.0 - smoothstep(0.45, 0.85, tone_);                         // the dark ones are the clear ones
    stone_ *= 0.84 + 0.32 * fine * (0.5 + 0.5 * tone_);
    stone_ = mix(stone_, pale, 0.85 * smoothstep(0.9 + w1, 0.0, abs(ph - 0.35)));  // a white rind round the hollow

    float gilt = 0.0, polish = 1.0, spark = 0.0, hollow = 0.0; vec3 lean = vec3(0.0);
    if (r < rind && an.z > 0.7) {
      // The hollow: quartz points crowded together, each with its own six faces, and deep between them.
      vec2 p = vec2(own.x, own.y) * 8.5 + 1.2 * w.xy, cell = floor(p), g = p - cell, best = vec2(0.0); float d0 = 9.0, d1 = 9.0; vec2 who = vec2(0.0);
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 c = vec2(float(i), float(j)), o = c + 0.5 + 0.72 * (dice2(cell + c + id * 13.0) - 0.5) - g; float d = dot(o, o);
        if (d < d0) { d1 = d0; d0 = d; best = o; who = cell + c; } else d1 = min(d1, d);
      }
      hollow = smoothstep(0.0, 1.5 * px, rind - r);
      float spin = hash12(who + 5.0) * 1.047, six = floor((atan(-best.y, -best.x) - spin) / 1.0472) + 0.5, face = six * 1.0472 + spin, gap = sqrt(d1) - sqrt(d0), tip = 1.0 - smoothstep(0.0, 0.75, sqrt(d0)), lift_ = hash12(who + 9.0);
      vec2 tilt = 0.45 * (dice2(who + 21.0) - 0.5);
      lean = vec3(vec2(cos(face), sin(face)) * 0.48 + tilt, 0.0);
      float deep = smoothstep(0.0, 0.075, rind - r), pit = (0.78 + 0.22 * smoothstep(0.0, 0.16, gap)) * (0.72 + 0.28 * tip) * mix(1.0, 0.68 + 0.32 * lift_, deep);
      vec3 quartz = mix(mix(dark, middle, 0.80), mix(sqrt(middle), vec3(0.96, 0.95, 0.98), 0.45), 0.25 + 0.45 * tip + 0.60 * hash12(vec2(six, who.x + who.y * 7.0)));
      stone_ = mix(stone_, quartz * pit, hollow); polish = mix(1.0, 0.40 * pit, hollow); spark = hollow * pit * smoothstep(0.25, 0.9, lift_); clear = mix(clear, 0.75, hollow);
    }

    // Gold: along the edges, where the saw broke the stone a little, and the mark.
    vec3 e = ext - abs(own); float edge = min(max(e.x, e.y), min(max(e.y, e.z), max(e.x, e.z))), rough_ = valueNoise(q * 26.0) - 0.5;
    gilt = smoothstep(px, -px, edge - 0.024 - 0.014 * rough_ - 0.012 * (w.x + w.y));
    if (b.isStep > 0.5 && no.y > 0.6) {
      float fit = glyphFit(b.ext, b.travel); vec2 at = glyphPlace(b.box, b.travel, b.up); float d = glyphAt(id, at, fit); vec2 g = glyphSlope(id, at, fit);
      gilt = max(gilt, smoothstep(0.7 * px, -0.7 * px, d));
      stone_ *= 1.0 - 0.45 * smoothstep(0.03, 0.0, d);
      lean += vec3(g.x, 0.0, g.y) * 0.55 * smoothstep(-0.030, -0.006, d) * smoothstep(0.7 * px, -0.7 * px, d);
    }
    if (b.part.x > 0.5) gilt = 1.0;
    lean += gilt * 0.16 * (valueNoise3(own * 34.0) - 0.5);
    vec3 own_n = normalize(no + (an.z > 0.7 && hollow > 0.0 ? lean * sign(no.z) * vec3(sign(no.z), sign(no.z), 1.0) : lean)), n = turn(texel(SLOT, 1), b.travel * own_n.x + b.up * own_n.y + across * own_n.z);

    float key = keyTone(n), d2 = dot(b.toLight, b.toLight);
    vec3 N = toScreen(n), R = reflect(-V, N), L = b.toLight / sqrt(d2);
    float facing = max(dot(N, V), 0.0), fres = 0.045 + 0.70 * pow(1.0 - facing, 5.0);
    vec3 room = gallery(R + vec3(b.screen * 0.12, 0.0));
    // Stone lets the light a little way in: it is never quite black, and warmer in the shade.
    vec3 tone = stone_ * (0.15 + 0.95 * key) * ao + 0.05 * middle * clear * ao;
    tone += room * fres * polish * ao * (0.35 + 0.65 * key) + spark * room * mix(sqrt(middle), vec3(1.0), 0.4) * 0.20 * key;
    vec3 gold = vec3(1.0, 0.62, 0.22) * (0.10 + 0.55 * key + 0.40 * room * (0.35 + 0.65 * key)) * ao;
    tone = mix(tone, gold, gilt) * (1.0 + 0.16 * b.emphasis + 0.30 * b.crest);
    // The light near it: on the polish a glint, and in the stone a glow that the pale bands keep and the clear ones let by.
    float to = clamp(0.30 + 0.70 * dot(n, L), 0.0, 1.0);
    vec3 warm = uAccent * b.power * b.seen * ao, within = mix(stone_, sqrt(max(middle, 0.0)), 0.45 * clear * (1.0 - gilt));
    vec3 glow = warm * (mix(within, vec3(1.0, 0.72, 0.36), gilt) * 2.6 * to / (1.0 + 2.6 * d2) + 0.9 * within * exp(-d2 * 3.0) * (1.0 - gilt));
    glow += warm * (1.2 * gilt + 1.0 * polish) * pow(max(dot(n, normalize(L + b.view)), 0.0), 90.0) / (1.0 + d2);
    glow += uAccent * (b.heat * 0.55 * within + b.joint.x * gilt * 0.7 + 0.9 * b.joint.y * smoothstep(0.7, 0.95, no.x) * within);

    // The way in: a round hole drilled through and polished, a gold collar in its mouth.
    if (b.door > 0.0 && no.x > 0.7) {
      float hole = 0.14 * b.door, lip = hole + 0.020 * b.door;
      vec2 at = b.doorAt.zy, dir = -b.doorView.zy;
      float rr = length(at), wr = fwidth(rr) + 1.0e-5, a = dot(dir, dir), half_b = dot(at, dir), c = rr * rr - hole * hole;
      float far = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5), down = min(far * b.doorView.x, b.doorDepth);
      vec3 i = vec3(-down, (at + dir * down / max(b.doorView.x, 1.0e-3)).yx), ni = far * b.doorView.x > b.doorDepth ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -i.yz)), in3 = b.doorLight.xyz - i;
      float e2 = dot(in3, in3) + 0.004, inside = smoothstep(hole + wr, hole - wr, rr), onLip = smoothstep(lip + wr, lip - wr, rr) * (1.0 - inside);
      vec3 cut = mix(middle, pale, 0.5 + 0.5 * sin(i.x * 60.0 + 3.0 * w.x));
      tone = mix(mix(tone, vec3(1.0, 0.62, 0.22) * (0.10 + 0.8 * key) * ao, onLip), cut * 0.10 * exp(-down * 8.0), inside);
      glow = mix(glow, cut * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(ni, in3 / sqrt(e2)), 0.0)) / (0.12 + 9.0 * e2), inside);
    }
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.006, noiseScale: 1.2, drift: [0.006, 0.0] },
    SHADING: { ambient: 0.06, fill: 0.24, mistFloor: 0.95, dimSelected: 0.34, grainAmount: 0.004, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 2.6, trailGain: 0.16 },
    DUST: { ambientCount: 70, fall: [0.002, 0.006], wander: 0.04, size: [1.0, 1.8], alpha: [0.08, 0.20], twinkle: 0.9 },
  },
  glsl: {
    // A gallery wall in pale limestone, honed, the afternoon lying across it from a window.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      vec2 p = vec2(a.uv.x * a.aspect, a.uv.y);
      float bed = vnoise(vec2(p.x * 1.3, p.y * 9.0 + 0.8 * vnoise(p * 2.0))) * 0.6 + vnoise(vec2(p.x * 3.1, p.y * 27.0)) * 0.4;
      vec3 c = mix(vec3(0.395, 0.360, 0.312), vec3(0.560, 0.528, 0.476), smoothstep(-0.1, 1.05, a.uv.y + 0.12 * (a.n - 0.5))) * (0.965 + 0.07 * bed);
      // Two lights of a tall window, thrown aslant; their edges are soft, for the sun is not a point.
      float s = p.x + 0.55 * p.y - 0.50, t = p.y + 0.10 * p.x, bar = smoothstep(0.0, 0.10, s) * smoothstep(0.42, 0.32, s) + smoothstep(0.47, 0.57, s) * smoothstep(0.89, 0.79, s);
      c += vec3(0.150, 0.112, 0.062) * bar * smoothstep(0.02, 0.30, t) * (0.85 + 0.3 * a.n);
      c *= 1.0 - 0.14 * a.below * a.across;
      return c * (1.0 - 0.22 * smoothstep(0.42, 1.0, length((a.uv - 0.5) * vec2(1.0, 1.15))));
    }`,
    // A bead of polished gold, lit from inside.
    light: /* glsl */ `
    float lightCover(LightIn l) {
      if (l.part < 0.5) return 0.40 * exp(-l.r * l.r * 6.0) * min(l.power, 1.4);
      return max(smoothstep(0.082, 0.070, l.r), 0.55 * exp(-l.r * l.r * 60.0)) * min(l.power, 1.0);
    }
    vec3 lightAt(LightIn l) {
      if (l.part < 0.5) return uAccent * lightCover(l);
      float in_ = smoothstep(0.082, 0.070, l.r); vec2 q = l.uv * 1.4 / 0.076;
      vec3 c = mix(vec3(1.0, 0.97, 0.86), uAccent * vec3(1.0, 0.86, 0.62), smoothstep(0.15, 1.0, length(q + vec2(0.18, -0.22))));
      return mix(uAccent * 0.55 * exp(-l.r * l.r * 60.0), c * (1.0 + 0.3 * max(l.power - 1.0, 0.0)), in_) * min(l.power, 1.0);
    }`,
  },
  body: { kind: 'mesh', mesh: stone, round: ROUND, look: LOOK, door: 'round', echo: false },
};
