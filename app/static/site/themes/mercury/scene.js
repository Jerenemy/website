// THEME: mercury. Drops of liquid metal that hold the shape of blocks by their skin alone. They run together where they
// meet, tremble a little, and give back the whole studio they hang in: its lamps, its dark floor, the red-hot drop that
// goes round them. The contract is static/home/src/theme.js ("THE BODY").

const SHAPE = /* glsl */ `
  float shapeAt(vec3 q, ShapeIn s) {
    vec3 across = 1.0 - s.travel, h = s.ext * (1.0 + 0.05 * across) + 0.03 * s.travel;
    // The tremble: slow, and out of step from one drop to the next.
    q += 0.010 * vec3(sin(q.y * 3.1 + s.time * 0.8 + s.block * 2.1), sin(q.z * 3.4 - s.time * 0.7 + s.block * 1.3), sin(q.x * 2.9 + s.time * 0.9 + s.block * 0.7));
    float d = mix(cushion(q, h), roundBox(q, h - 0.01, 0.2), 0.35);
    if (s.ripple > 0.0) { float a = acos(clamp(dot(normalize(q + 1.0e-4), s.from), -1.0, 1.0)); d -= s.ripple * sin(a * 5.5 - s.phase) * exp(-a * 0.35) * smoothstep(0.0, 0.6, a) * smoothstep(3.1, 2.2, a); }
    if (s.door > 0.0) { vec3 m = s.doorAt / vec3(0.17, 0.12, 0.16); d = smoothMax(d, (1.0 - length(m)) * 0.13 + (1.0 - s.door) * 0.16, 0.16); }
    return d;
  }
`;

const LOOK = /* glsl */ `
  float lamp(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
    vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u); float z = dot(d, n);
    if (z <= 0.0) return 0.0;
    vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
    return smoothstep(edge, -edge, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0));
  }
  /** What the metal sees: a pale vault that darkens to blue half way down, a black line where it meets the floor, and the floor, with a pale cloth on it. */
  vec3 studio(vec3 d) {
    float y = d.y + 0.12 * sin(d.x * 2.6 + 0.7) + 0.06 * sin(d.z * 4.0);
    vec3 c = mix(vec3(0.075, 0.070, 0.115), vec3(0.66, 0.63, 0.70), smoothstep(-1.0, -0.62, y));
    c = mix(c, vec3(0.20, 0.215, 0.31), smoothstep(-0.62, -0.40, y)); c = mix(c, vec3(0.018, 0.018, 0.032), smoothstep(-0.36, -0.10, y));
    c = mix(c, vec3(0.72, 0.76, 0.86), smoothstep(-0.03, 0.10, y));
    c = mix(c, vec3(0.105, 0.135, 0.225), smoothstep(0.14, 0.50, y));
    c = mix(c, vec3(0.74, 0.75, 0.82), smoothstep(0.50, 0.92, y));
    c += vec3(4.6, 4.6, 4.8) * lamp(d, vec3(-0.50, 0.78, 0.42), vec3(1.0, 0.25, 0.0), vec2(0.40, 0.085), 0.025);
    c += vec3(1.9, 1.9, 2.1) * lamp(d, vec3(-0.95, 0.05, 0.30), vec3(0.0, 1.0, 0.0), vec2(0.75, 0.10), 0.05);
    c += vec3(0.75, 0.55, 0.60) * lamp(d, vec3(0.95, -0.20, 0.25), vec3(0.0, 1.0, 0.0), vec2(0.6, 0.12), 0.10);
    return c;
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up, n = b.n, p = b.box + b.block * 3.7;
    // The skin is never quite still: long shallow waves, and the lamps swim in them.
    float t = uTime * 0.35;
    vec3 wave = vec3(cos(p.y * 5.2 + 1.7 * sin(p.z * 2.6 + t) + t), cos(p.z * 4.7 + 1.7 * sin(p.x * 2.9 - t) - 0.8 * t), cos(p.x * 5.0 + 1.7 * sin(p.y * 2.4 + t) + 0.7 * t));
    n = normalize(n + 0.125 * (wave - b.n * dot(wave, b.n)));
    float mark = 0.0, rim = 0.0;
    if (b.isStep > 0.5 && dot(b.nBox, b.up) > 0.4) {
      // The mark stands up out of it, round, as if a finger had drawn it from beneath; and it is the darker metal.
      vec2 at = glyphPlace(b.box, b.travel, b.up); float fit = glyphFit(b.ext, b.travel), d = glyphAt(b.block, at, fit), px = 0.7 * length(fwidth(b.box));
      vec2 g = glyphSlope(b.block, at, fit);
      mark = smoothstep(px, -px, d); rim = smoothstep(0.030, 0.0, abs(d));
      n = normalize(n + (b.travel * g.x + across * g.y) * 0.75 * smoothstep(-0.055, 0.0, d) * smoothstep(0.022, 0.0, d));
    }
    vec3 N = toScreen(n), V = toScreen(b.view);
    N = normalize(N + V * max(0.12 - dot(N, V), 0.0));
    vec3 seen = studio(reflect(-V, N) + vec3(b.screen * 0.10, 0.0));
    // No lamp finds the bottom of a crease; and a tread keeps some silver whatever it mirrors, or a dark mark would be lost on it.
    seen = mix(vec3(0.13, 0.13, 0.18), min(seen, vec3(mix(0.5, 9.0, smoothstep(0.45, 0.85, b.open)))), smoothstep(0.30, 0.75, b.open));
    if (b.isStep > 0.5) seen = mix(seen, seen * 0.45 + vec3(0.36, 0.37, 0.43), smoothstep(0.55, 0.92, dot(b.nBox, b.up)));
    float graze = 1.0 - max(dot(N, V), 0.0), key = keyTone(b.n);
    // A breath of oil on it: the film's colours, the stronger the more it is seen aslant.
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (graze * 1.25 + 0.18 * N.y + 0.10 * N.x + vec3(0.0, 0.33, 0.67)));
    seen *= mix(vec3(1.0), 0.70 + 0.62 * film, 0.16 + 0.55 * graze);
    float ao = 0.22 + 0.78 * b.open;
    vec3 tone = seen * (0.34 + 0.92 * key) * ao;
    tone = mix(tone, vec3(0.012, 0.012, 0.022) + tone * 0.16, mark) * (1.0 - 0.35 * rim * (1.0 - mark));
    tone *= 1.0 + 0.20 * b.emphasis * (1.0 - mark) + 0.45 * b.crest;
    // The hot drop, mirrored: a hard small image of it, and its colour lying along whatever faces it.
    float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2), R = reflect(-b.view, n); float near = max(dot(R, L), 0.0);
    vec3 glow = uAccent * b.power * ao * (pow(near, 220.0) * 6.0 / (1.0 + d2) + pow(near, 10.0) * 0.95 / (1.0 + 1.2 * d2) + 0.34 * exp(-d2 * 1.6)) * (1.0 - 0.86 * mark);
    glow += uAccent * b.heat * (0.10 + 0.85 * graze * graze) * (1.0 - 0.86 * mark);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.006, noiseScale: 1.1, drift: [0.010, 0.014] },
    SHADING: { ambient: 0.06, fill: 0.24, mistFloor: 0.95, dimSelected: 0.36, grainAmount: 0.004 },
    LANTERN: { blend: 'over', haloSize: 2.6, trailGain: 0.18 },
    DUST: { ambientCount: 0, burstCount: 50 },
  },
  glsl: {
    // The studio's paper, silver, with light off the metal moving on it.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      vec3 c = mix(vec3(0.330, 0.325, 0.385), vec3(0.640, 0.655, 0.725), smoothstep(-0.05, 1.05, a.uv.y + 0.18 * (a.n - 0.5)));
      vec2 p = vec2(a.uv.x * a.aspect, a.uv.y) * 2.1; float t = a.time * 0.05;
      p += 0.55 * vec2(sin(p.y * 1.7 + t), cos(p.x * 1.5 - t)); p += 0.30 * vec2(sin(p.y * 3.3 - 1.3 * t), cos(p.x * 2.9 + t));
      float web = 1.0 - abs(sin(p.x * 1.3 + p.y * 0.8)), web2 = 1.0 - abs(sin(p.y * 1.5 - p.x * 0.7 + 1.0));
      c += vec3(0.085, 0.085, 0.100) * (pow(web, 5.0) + 0.7 * pow(web2, 7.0)) * smoothstep(0.1, 1.0, a.uv.y) + vec3(0.020, 0.0, 0.012) * a.n;
      c *= 1.0 - 0.16 * a.below * a.across;
      return c * (1.0 - 0.26 * smoothstep(0.40, 1.0, length((a.uv - 0.5) * vec2(1.0, 1.15))));
    }`,
    // A drop of it, red-hot: round, and trembling.
    light: /* glsl */ `
    float drop(LightIn l) { vec2 q = l.uv * 1.4; float a = atan(q.y, q.x); return length(q) - 0.092 * (1.0 + 0.035 * sin(a * 2.0 + l.time * 1.3) + 0.025 * sin(a * 3.0 - l.time * 1.7)); }
    float lightCover(LightIn l) {
      if (l.part < 0.5) return 0.42 * exp(-l.r * l.r * 5.0) * min(l.power, 1.4);
      return max(smoothstep(0.006, -0.006, drop(l)), 0.55 * exp(-l.r * l.r * 52.0)) * min(l.power, 1.0);
    }
    vec3 lightAt(LightIn l) {
      if (l.part < 0.5) return uAccent * lightCover(l);
      vec2 q = l.uv * 1.4 / 0.092; float in_ = smoothstep(0.006, -0.006, drop(l)), r = length(q);
      vec3 c = mix(vec3(1.0, 0.80, 0.52), uAccent, smoothstep(0.0, 0.75, r + 0.25 * q.y)); c = mix(c, uAccent * 0.55, smoothstep(0.75, 1.0, r) * 0.6);
      c = mix(c, vec3(1.0, 0.98, 0.94), smoothstep(0.24, 0.12, length((q - vec2(-0.30, 0.42)) * vec2(0.8, 1.4))));
      return mix(uAccent * 0.55 * exp(-l.r * l.r * 52.0), c * (1.0 + 0.3 * max(l.power - 1.0, 0.0)), in_) * min(l.power, 1.0);
    }`,
  },
  body: { kind: 'soft', shape: SHAPE, look: LOOK, merge: 0.3, detail: 18, door: 'swallow', echo: false },
};
