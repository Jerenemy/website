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
// Bubbles caught in the gel: where each is, as shares of the half extents along [travel, up, across], and how big. They
// wander a little.
const BUBBLES = 6;
const chance = (x, y) => {   // src/glsl.js hash12
  const fract = (v) => v - Math.floor(v);
  let a = fract(x * 0.1031), b = fract(y * 0.1031), c = a;
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d; b += d; c += d;
  return fract((a + b) * c);
};
const bubble = (block, i, time) => {
  const k = i + block * 7, h = [1.3, 7.7, 4.1].map((y) => chance(k, y) * 2 - 1);
  return [...h.map((x) => x * 0.62 + 0.04 * Math.sin(time * (0.4 + 0.3 * x) + k)), 0.018 + 0.05 * chance(k, 9.2) ** 3];
};
const LOOK = /* glsl */ `
#ifdef LITE
  const int FEW = 4;
#else
  const int FEW = ${BUBBLES};
#endif
  // The studio, by a direction in screen space: a dusk that runs from plum to blue, a window, two coloured cards.
  // (n: toward the card; u, v: its own axes, unit and square to it; far: the cosine beyond which none of it is seen.)
  float card(vec3 d, vec3 n, vec3 u, vec3 v, vec2 size, float edge, float far) {
    float z = dot(d, n);
    if (z <= far) return 0.0;
    vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size + 0.1;
    return smoothstep(edge, -edge, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.1);
  }
  vec3 studio(vec3 d) {
    const vec3 low = vec3(0.07, 0.015, 0.10), mid = vec3(0.17, 0.06, 0.33), high = vec3(0.22, 0.20, 0.70);
    ${[['A', [-0.50, 0.72, 0.55], [1, 0.3, 0]], ['B', [0.9, -0.15, 0.2], [0, 0, 1]], ['C', [-0.9, -0.40, -0.1], [0, 0, 1]]].map(([k, at, across]) => {
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], unit = (p) => p.map((x) => x / Math.sqrt(dot(p, p)));
    const n = unit(at), u = unit(across.map((x, i) => x - n[i] * dot(across, n)));
    const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    return [['N', n], ['U', u], ['V', v]].map(([name, p]) => `const vec3 ${name}${k} = vec3(${p.map((x) => x.toFixed(6)).join(', ')});`).join(' ');
  }).join('\n    ')}
    vec3 c = d.y < 0.1 ? mix(low, mid, smoothstep(-0.9, 0.1, d.y)) : mid;
    c = mix(c, high, smoothstep(0.0, 1.0, d.y));
    c += vec3(13.0, 12.61, 13.65) * card(d, NA, UA, VA, vec2(0.30, 0.17), 0.035, 0.93);
    c += vec3(1.6, 0.64, 1.152) * card(d, NB, UB, VB, vec2(0.20, 0.8), 0.16, 0.69);
    c += vec3(0.325, 0.91, 1.56) * card(d, NC, UC, VC, vec2(0.35, 0.8), 0.3, 0.61);
    return c;
  }
  vec3 hueOf(float i, float n) {
    float a = 6.2831853 * i / n;
    return vec3(0.60 + 0.36 * cos(a), 0.30 + 0.16 * cos(a + 2.6), 0.90 + 0.08 * cos(a + 3.6));
  }
  // The bubbles on the line of sight o + t·d through the gel: each a dark lens with a bright rim, and the
  // window's light in it. glint: the way the window lies; px: a pixel, in beams.
  vec2 bubbles(float block, vec3 ext, vec3 o, vec3 d, float far, vec3 glint, float px) {
    float rim = 0.0, dark = 0.0;
    for (int i = 0; i < FEW; i++) {
      vec4 at = noteOf(block, i);
      vec3 e = o - at.xyz * ext;
      e += d * clamp(-dot(e, d), 0.0, far);
      float w = px / at.w + 0.02, most = (1.0 + w) * at.w, x = dot(e, e);
      if (x > most * most) continue;
      x = sqrt(x) / at.w;
      float in_ = smoothstep(1.0 + w, 1.0 - w, x);
      rim += in_ * (smoothstep(0.55, 0.98, x) * 0.8 + pow(max(dot(e, glint) / (x * at.w + 1.0e-5), 0.0), 14.0) * 2.5 * step(0.2, x));
      dark += in_ * 0.25;
    }
    return vec2(rim, dark);
  }
  // Where the line u0 + t·du, inside a cushion's own scale, leaves it: |u|^4 = 1 along a line is a quartic, and
  // convex, so from where the line leaves the box round it Newton's steps run down onto the skin and never past it.
  float leaves(vec3 u0, vec3 du) {
    vec3 wall = (sign(du) - u0) / (abs(du) + 1.0e-4) * sign(du);
    float t = max(min(wall.x, min(wall.y, wall.z)), 0.05);
    for (int i = 0; i < 3; i++) { vec3 u = u0 + du * t, u2 = u * u; t -= (dot(u2, u2) - 1.0) / max(4.0 * dot(u2 * u, du), 0.5); }
    return clamp(t, 0.03, 3.0);
  }
  Lit lookAt(BodyIn b) {
    vec3 N = toScreen(b.n), V = toScreen(b.view);
    // At its very outline a skin turns edge on within a pixel: held just short of it, the rim is a line of
    // light and not a row of sparks.
    N = normalize(N + V * max(0.16 - dot(N, V), 0.0));
    vec3 dye = hueOf(b.block, b.count);
    if (b.blend > 0.0) dye = mix(dye, hueOf(b.other, b.count), b.blend);
    float cosv = max(dot(N, V), 0.0), graze = 1.0 - cosv;
    float fres = 0.035 + 0.8 * graze * graze * graze * graze * graze;
    vec3 refl = studio(reflect(-V, N));
    // Through the gel: in at the skin, bent, out at the far side, coloured by how much of it was crossed.
    const float IOR = 1.33;
    vec3 rs = refract(-V, N, 1.0 / IOR), rd = fromScreen(rs);
    // The far wall is the drop's own cushion; or, where the line leaves it into the next drop, that one's.
    vec4 tw = texel(SLOT, 1);
    vec3 h = b.form * (1.07 - 0.07 * b.travel) + 0.035 * b.travel;
    vec3 r = unturn(tw, rd), u0 = b.box / h, du = r / h;
    float t = leaves(u0, du);
    vec3 u = u0 + du * t, wall = normalize(u * u * u / h);
#ifndef LITE
    float end = dot(u, b.travel);
    if (abs(end) > 0.5) {
      vec3 at, h2;
      float home = neighbour(end < 0.0 ? -1 : 1, at, h2);
      h2 = h2 * (1.07 - 0.07 * b.travel) + 0.035 * b.travel;
      vec3 v0 = (b.box - at) / h2, dv = r / h2, v = v0 + dv * t, v2 = v * v;
      float into = home * smoothstep(1.5, 0.1, dot(v2, v2) - 1.0);
      if (into > 0.0) {
        float t2 = max(leaves(v0, dv), t);
        v = v0 + dv * t2;
        wall = normalize(mix(wall, normalize(v * v * v / h2), into));
        t = mix(t, t2, into);
      }
    }
#endif
    vec3 nq = toScreen(turn(tw, wall));
    float c1 = max(dot(rs, nq), 0.0), k2 = 1.0 - IOR * IOR * (1.0 - c1 * c1);
    float held = smoothstep(0.35, 0.0, k2), told = smoothstep(0.05, 0.4, c1);   // total internal reflection, eased in; how far it can be told where it left to
    vec3 behind = vec3(0.0);
    if (held < 1.0) behind += studio(normalize(IOR * rs + (sqrt(max(k2, 0.0)) - IOR * c1) * nq)) * (1.0 - held);
    if (held > 0.0) behind += studio(reflect(rs, -nq)) * held;
    if (told < 1.0) behind = mix(studio(rs), behind, told);
    vec3 through = exp(-(1.04 - dye) * t * 1.9);
    float ao = 0.35 + 0.65 * b.open;                                            // the crease where two drops meet
    vec3 milk = dye * dye * (0.10 + 0.95 * keyTone(b.n)) * (1.0 - exp(-t * 1.1));
    vec3 body = behind * through + milk * 0.75;
    vec3 across = 1.0 - b.travel - b.up;                                        // the bubbles are the drop's own, whichever side it stands on
    #define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec3 glint = unturn(tw, fromScreen(vec3(-0.527046, 0.737865, 0.421637)));
    vec2 bub = bubbles(b.block, OWN(b.ext), OWN(b.box), OWN(r), t, OWN(glint), length(fwidth(b.box)) * 0.6) * smoothstep(0.4, 0.1, b.blend);
    body = body * (1.0 - min(bub.y, 0.6)) + (0.25 + dye) * bub.x * 0.45;
    // The work's glyph: a frosted thing set in the gel, a little under the skin of its top.
    if (b.isStep > 0.5) {
      float down = -dot(r, b.up), k = (dot(b.box, b.up) - 0.33) / max(down, 0.05);
      if (down > 0.05 && k > 0.0 && k < t) {
        vec3 at = (b.box + r * k) * b.ext / b.form;
        float px = length(fwidth(b.box)) * 0.8;
        float d = glyphAt(b.block, glyphPlace(at, b.travel, b.up), glyphFit(b.ext, b.travel));
        float shade_ = glyphAt(b.block, glyphPlace(at - 0.05 * b.up, b.travel, b.up) + vec2(-0.02, -0.03), glyphFit(b.ext, b.travel));
        body *= 1.0 - 0.35 * smoothstep(0.03, -0.03, shade_);
        body = mix(body, (0.55 + 0.45 * dye) * (0.42 + 0.75 * keyTone(turn(tw, b.up))), 0.88 * smoothstep(px, -px, d));
      }
    }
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
    if (b.joint.x + b.joint.y > 0.0) {
      float along = dot(b.box, b.travel) / dot(b.ext, b.travel);
      glow += uAccent * mix(vec3(1.0), dye * 1.3, 0.85) * (b.joint.y * pow(clamp(along, 0.0, 1.0), 3.0) + b.joint.x * pow(clamp(-along, 0.0, 1.0), 3.0)) * 0.7;
    }
    // On its way it is lit from within, deepest where there is most of it; a landing's light runs through the rest.
    if (b.heat > 0.0) glow += uAccent * mix(vec3(1.0), dye * 1.3, 0.6) * b.heat * (0.10 + 0.55 * (1.0 - exp(-t * 0.9)) + 0.5 * graze * graze * graze);
    // Gone in at the door, it is swallowed: the drop lights up from within.
    if (b.doorLight.w * b.selected > 0.0) {
      vec3 in_ = b.doorLight.xyz - b.doorAt;
      glow += uAccent * mix(vec3(1.0), dye, 0.5) * b.doorLight.w * b.selected * 1.6 / (1.0 + 7.0 * dot(in_, in_));
    }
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
  body: { kind: 'soft', shape: SHAPE, look: LOOK, notes: { count: BUBBLES, at: bubble }, merge: 0.26, detail: 16, door: 'swallow', echo: false },
};
