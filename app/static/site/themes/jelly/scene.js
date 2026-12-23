// THEME: jelly, the world. The blocks are drops of clear gel, strung round the loop: they neck where they
// touch, stretch when they are parted, let go, and slam back together with a ripple. A dusk of plum and
// indigo stands behind them, a studio's window and two coloured cards shine in them, and the light is
// warm gold and soaks right through. The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- the form: one drop, before it meets its neighbours
const SHAPE = /* glsl */ `
  float shapeAt(vec3 q, ShapeIn s) {
    vec3 across = 1.0 - s.travel;
    vec3 h = s.ext * (1.0 + 0.07 * across) + 0.035 * s.travel;
    // A drop at rest is never quite still: slow lobes wander over it.
    q += 0.02 * vec3(sin(q.y * 3.1 + s.time * 0.8 + s.block * 2.1), sin(q.z * 3.4 - s.time * 0.7 + s.block * 1.3), sin(q.x * 2.9 + s.time * 0.9 + s.block * 0.7));
    float d = cushion(q, h);
    if (s.ripple > 0.0) {
      float a = acos(clamp(dot(normalize(q + 1.0e-4), s.from), -1.0, 1.0));
      d -= s.ripple * sin(a * 5.5 - s.phase) * exp(-a * 0.35) * smoothstep(0.0, 0.6, a) * smoothstep(3.1, 2.2, a);
    }
    if (s.door > 0.0) {
      // The door: the skin of the riser draws in to a soft mouth.
      vec3 m = s.doorAt / vec3(0.17, 0.12, 0.16);
      d = smoothMax(d, (1.0 - length(m)) * 0.13 + (1.0 - s.door) * 0.16, 0.16);
    }
    return d;
  }
`;
// ---------------------------------------------------------------- the stuff: clear gel, refracting, dyed by its depth
const LOOK = /* glsl */ `
#ifdef LITE
  const int BUBBLES = 4, STEPS = 5;
#else
  const int BUBBLES = 6, STEPS = 6;
#endif
  // The studio, by a direction in screen space: a dusk that runs from plum to blue, a window, two coloured cards.
  float card(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
    vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u);
    float z = dot(d, n);
    if (z <= 0.0) return 0.0;
    vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size + 0.1;
    return smoothstep(edge, -edge, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.1);
  }
  vec3 studio(vec3 d) {
    vec3 low = vec3(0.07, 0.015, 0.10), mid = vec3(0.17, 0.06, 0.33), high = vec3(0.22, 0.20, 0.70);
    vec3 c = mix(low, mid, smoothstep(-0.9, 0.1, d.y));
    c = mix(c, high, smoothstep(0.0, 1.0, d.y));
    c += vec3(1.0, 0.97, 1.05) * 13.0 * card(d, vec3(-0.50, 0.72, 0.55), vec3(1.0, 0.3, 0.0), vec2(0.30, 0.17), 0.035);
    c += vec3(1.0, 0.40, 0.72) * 1.6 * card(d, vec3(0.9, -0.15, 0.2), vec3(0.0, 0.0, 1.0), vec2(0.20, 0.8), 0.16);
    c += vec3(0.25, 0.70, 1.2) * 1.3 * card(d, vec3(-0.9, -0.40, -0.1), vec3(0.0, 0.0, 1.0), vec2(0.35, 0.8), 0.3);
    return c;
  }
  vec3 hueOf(float i, float n) {
    float a = 6.2831853 * i / n;
    return vec3(0.60 + 0.36 * cos(a), 0.30 + 0.16 * cos(a + 2.6), 0.90 + 0.08 * cos(a + 3.6));
  }
  // Bubbles caught in the gel, on the line of sight o + t·d through it: a dark lens with a bright rim.
  vec2 bubbles(vec3 o, vec3 d, float far, float block, vec3 ext, float time) {
    float rim = 0.0, dark = 0.0;
    for (int i = 0; i < BUBBLES; i++) {
      float k = float(i) + block * 7.0;
      vec3 h = vec3(hash12(vec2(k, 1.3)), hash12(vec2(k, 7.7)), hash12(vec2(k, 4.1))) * 2.0 - 1.0;
      float r = 0.018 + 0.05 * pow(hash12(vec2(k, 9.2)), 3.0);
      vec3 c = h * ext * 0.62 + 0.02 * sin(time * (0.4 + 0.3 * h) + k);
      float t = clamp(dot(c - o, d), 0.0, far);
      float x = length(o + d * t - c) / r, w = fwidth(x) + 0.02;
      float in_ = smoothstep(1.0 + w, 1.0 - w, x);
      rim += in_ * smoothstep(0.55, 0.98, x) * 0.8;
      dark += in_ * 0.25;
      vec3 n = normalize(o + d * t - c + 1.0e-5);
      rim += in_ * pow(max(dot(toScreen(n), normalize(vec3(-0.5, 0.7, 0.4))), 0.0), 14.0) * 2.5 * step(0.2, x);
    }
    return vec2(rim, dark);
  }
  Lit lookAt(BodyIn b) {
    vec3 N = toScreen(b.n), V = toScreen(b.view);
    // At its very outline a skin turns edge on within a pixel: held just short of it, the rim is a line of
    // light and not a row of sparks.
    N = normalize(N + V * max(0.16 - dot(N, V), 0.0));
    vec3 dye = mix(hueOf(b.block, b.count), hueOf(b.other, b.count), b.blend);
    float cosv = max(dot(N, V), 0.0);
    float fres = 0.035 + 0.8 * pow(1.0 - cosv, 5.0);
    vec3 refl = studio(reflect(-V, N));
    // Through the gel: in at the skin, bent, out at the far side, coloured by how much of it was crossed.
    const float IOR = 1.33;
    vec3 rd = refract(-b.view, fromScreen(N), 1.0 / IOR);
    float t = 0.4;
#ifdef LITE
    // On a phone the far wall is the drop's own alone, and its normal is written down, not felt for.
    vec4 tw = texel(vBlock, 1);
    vec3 r = unturn(tw, rd), h = b.ext * (1.07 - 0.07 * b.travel) + 0.035 * b.travel;
    for (int i = 0; i < STEPS; i++) t += clamp(-cushion(b.box + r * t, h) * 1.1, -0.35, 0.6);
    vec3 u = (b.box + r * t) / h, nq = turn(tw, normalize(u * u * u / h));
#else
    for (int i = 0; i < STEPS; i++) { float d = fieldAt(b.p + rd * t); t += clamp(-d * 1.1, -0.35, 0.6); if (abs(d) < 0.003) break; }
    vec3 nq = fieldNormal(b.p + rd * t);
#endif
    float c1 = max(dot(rd, nq), 0.0), k2 = 1.0 - IOR * IOR * (1.0 - c1 * c1);
    vec3 outd = normalize(IOR * rd + (sqrt(max(k2, 0.0)) - IOR * c1) * nq), back = reflect(rd, -nq);
    float held = smoothstep(0.35, 0.0, k2);                                     // total internal reflection, eased in
    vec3 behind = mix(studio(toScreen(outd)), studio(toScreen(back)), held);
    behind = mix(studio(toScreen(rd)), behind, smoothstep(0.05, 0.4, c1));      // it left at a graze: no telling where to
    vec3 through = exp(-(1.04 - dye) * t * 1.9);
    float key = keyTone(b.n);
    float ao = clamp(0.35 + 0.65 * fieldAt(b.p + b.n * 0.3) / 0.3, 0.0, 1.0);   // the crease where two drops meet
    vec3 milk = dye * dye * (0.10 + 0.95 * key) * (1.0 - exp(-t * 1.1));
    vec3 body = behind * through + milk * 0.75;
    vec3 across = 1.0 - b.travel - b.up, dirIn = unturn(texel(vBlock, 1), rd);   // the bubbles are the drop's own, whichever side it stands on
    #define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec2 bub = bubbles(OWN(b.box), OWN(dirIn), t, b.block, OWN(b.ext), b.time) * smoothstep(0.4, 0.1, b.blend);
    body = body * (1.0 - min(bub.y, 0.6)) + (0.25 + dye) * bub.x * 0.45;
    vec3 tone = mix(body * ao, refl, fres);
    tone *= 1.0 + 0.22 * b.emphasis + 0.7 * b.crest;
    // The light soaks in: through the skin it faces, and on through the body to the far side.
    float d2 = dot(b.toLight, b.toLight);
    vec3 L = b.toLight / sqrt(d2);
    float facing = dot(b.n, L);
    vec3 exitTo = b.toLight - rd * t;
    float soak = pow(clamp(0.45 + 0.55 * facing, 0.0, 1.0), 1.5) / (1.0 + 2.0 * d2) + 0.5 * t / (1.0 + 3.0 * dot(exitTo, exitTo));
    vec3 glow = uAccent * b.power * 2.0 * soak * mix(vec3(1.0), dye, 0.35) * ao;
    glow += uAccent * b.power * 3.0 * pow(max(dot(b.n, normalize(L + b.view)), 0.0), 260.0) / (1.0 + d2);
    // The light runs in the loop: as a neck lets go, the ends it leaves burn with what was inside.
    float along = dot(b.box, b.travel) / dot(b.ext, b.travel);
    glow += uAccent * mix(vec3(1.0), dye * 1.3, 0.85) * (b.joint.y * pow(clamp(along, 0.0, 1.0), 3.0) + b.joint.x * pow(clamp(-along, 0.0, 1.0), 3.0)) * 0.7;
    // On its way it is lit from within, deepest where there is most of it; a landing's light runs through the rest.
    glow += uAccent * mix(vec3(1.0), dye * 1.3, 0.6) * b.heat * (0.10 + 0.55 * (1.0 - exp(-t * 0.9)) + 0.5 * pow(1.0 - cosv, 3.0));
    // Gone in at the door, it is swallowed: the drop lights up from within.
    vec3 in_ = b.doorLight.xyz - b.doorAt;
    glow += uAccent * mix(vec3(1.0), dye, 0.5) * b.doorLight.w * b.selected * 1.6 / (1.0 + 7.0 * dot(in_, in_));
    return Lit(tone, glow);
  }
`;
export default {
  config: {
    PLACE: { grain: 0.008 },
    SHADING: { mistFloor: 1.0, grainAmount: 0.006, dimSelected: 0.35 },
  },
  glsl: {
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      float y = a.uv.y + (a.n - 0.5) * 0.18;
      vec3 c = mix(vec3(0.030, 0.008, 0.050), vec3(0.010, 0.006, 0.034), smoothstep(0.0, 0.55, y));
      c = mix(c, vec3(0.003, 0.003, 0.013), smoothstep(0.4, 1.05, y));
      c += vec3(0.016, 0.007, 0.046) * exp(-dot(a.toCentre, a.toCentre) / 0.9);
      return c;
    }`,
  },
  body: { kind: 'soft', shape: SHAPE, look: LOOK, merge: 0.26, detail: 26, door: 'swallow', echo: false },
};
