// THEME: openai, the world. Almost nothing: black, white, and one light that is alive. Every block is a dark satin shell with
// soft corners, and behind the satin there is fog with a light in it. It is the same light in all of them: the blocks are
// windows on to one slow cloud of blue that turns to white and, here and there, to the colour of a morning. It drifts, and
// it breathes. The works' marks are where the satin was left clear. The light is a plain white dot that swells and settles,
// as if about to say something. The contract is static/home/src/theme.js ("THE BODY").

function satin(kit, block) {
  const H = [block.half[0] - 0.006, block.half[1], block.half[2]], r = Math.min(0.2, H[0] * 0.5), P = 2.5;
  const field = (p) => { const d = [0, 1, 2].map((k) => Math.abs(p[k]) - H[k] + r), m = d.map((v) => Math.max(v, 0)); return Math.pow(m[0] ** P + m[1] ** P + m[2] ** P, 1 / P) + Math.min(Math.max(...d), 0) - r; };
  kit.carve({ half: H, field, r, seg: 6, grid: 2 });
  kit.tenon({ deep: 0.10, long: 0.03, part: [1, 0, 0, 0] });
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
  // The one light in all of them: fog, with colour drifting through it.
  vec3 fog(vec2 p, float t) {
    vec3 w = valueNoise3(vec3(p * 0.30, t * 0.05));
    vec3 n = valueNoise3(vec3(p * 0.36 + 1.5 * (w.xy - 0.5), 7.0 + t * 0.04));
    vec3 c = vec3(0.002, 0.010, 0.085) + vec3(0.004, 0.050, 0.62) * smoothstep(0.36, 0.72, n.x);
    c = mix(c, vec3(0.13, 0.46, 1.0), smoothstep(0.42, 0.70, n.y));
    c = mix(c, vec3(1.10, 0.42, 0.34), 0.94 * smoothstep(0.52, 0.76, n.z));
    return mix(c, vec3(0.66, 0.86, 1.12), 0.90 * smoothstep(0.56, 0.78, 0.5 * (n.y + w.x)));
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
    vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
    float id = b.block, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
    vec3 N = toScreen(b.n), V = toScreen(b.view);
    vec3 c = fog(b.screen + N.xy * 0.9, b.time);
    if (b.part.x > 0.5) return Lit(vec3(0.004), c * 0.25 + uAccent * (b.joint.x * 0.6 + b.heat * 0.4));
    float d2 = dot(b.toLight, b.toLight), px = 0.7 * length(fwidth(b.box)), cosv = max(dot(N, V), 0.0);
    vec3 L = b.toLight / sqrt(d2);
    vec3 q2 = own / ext; q2 *= q2; vec3 w2 = max(1.0 - no * no, 0.0); float rim = dot(w2, q2 * q2);
    float breath = 0.92 + 0.08 * sin(b.time * 1.25);
    float deep = 1.0 / (1.0 + 1.9 * rim), near = b.power * b.seen / (1.0 + 1.4 * d2);
    vec3 glow = c * (0.03 + 1.30 * deep * deep) * (0.40 + 0.75 * key) * breath * (0.4 + 0.6 * ao);
    glow += (c * 0.8 + 0.25) * near * 0.9 * (0.4 + 0.6 * clamp(dot(b.n, L), 0.0, 1.0)) + c * (b.heat * 0.8 + b.crest * 0.5 + b.emphasis * 0.25);
    // satin: a wide soft sheen, and a rim
    vec3 H = normalize(uKeyDir + b.view);
    vec3 tone = vec3(0.030) * (0.3 + key) * ao + (0.30 + 0.75 * c) * (0.075 * pow(max(dot(b.n, H), 0.0), 12.0) * sunlit + 0.16 * pow(1.0 - cosv, 3.0)) * ao;
    if (b.isStep > 0.5 && no.y > 0.6) {
      float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)), in_ = smoothstep(px, -px, d);
      glow *= mix(0.55, 1.0, smoothstep(0.0, 0.3, d)); 
      glow = mix(glow, vec3(0.93, 0.96, 1.0), in_);
    }
    doorway(b, vec3(0.3), key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.010, noiseScale: 1.2, drift: [0.010, 0.006] },
    SHADING: { ambient: 0.05, fill: 0.24, mistFloor: 0.92, dimSelected: 0.36, grainAmount: 0.010, doorWidth: 0.28 },
    LANTERN: { haloSize: 3.0, trailGain: 0.16 },
    DUST: { ambientCount: 60, alpha: [0.01, 0.045] },
  },
  glsl: {
    // Dark, and the least trace of the cloud in it.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      vec3 c = vec3(0.0026, 0.0027, 0.0031) + vec3(0.0030) * a.uv.y;
      float near = exp(-dot(a.toCentre, a.toCentre) / 0.95);
      c += mix(vec3(0.0020, 0.0055, 0.0185), vec3(0.0075, 0.0060, 0.0110), smoothstep(0.35, 0.75, a.n)) * near * (0.45 + 0.9 * a.n);
      return c;
    }`,
    // A white dot. It swells a little, and settles.
    light: /* glsl */ `
    vec3 lightAt(LightIn l) {
      float s = 0.5 + 0.5 * sin(l.time * 2.6), R = 0.062 + 0.016 * s * s * (3.0 - 2.0 * s);
      if (l.part < 0.5) return vec3(0.62, 0.78, 1.0) * 0.20 * exp(-l.r * l.r * 3.2) * l.power + grain(l.frag, l.time, 0.010) * step(l.r, 1.0);
      return vec3(1.0) * (smoothstep(R + 0.004, R - 0.004, l.r) + 0.16 * exp(-l.r * l.r * 40.0)) * min(l.power, 1.0);
    }`,
  },
  body: { kind: 'mesh', mesh: satin, round: 0.13, look: LOOK, door: 'round', echo: false },
};
