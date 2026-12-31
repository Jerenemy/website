// THEME: teenage-engineering, the world. Small instruments one wants to touch. A light grey body, painted to a fine tooth, a
// grid of drilled holes to hear through, one good key on top with the work's mark printed on it (white mostly, now and then
// black or orange), and on the corners four coloured knobs, each turned to a number of its own. Everything that can be left
// off has been. The ground is their orange, all of it. The light is the small lamp that says the thing is on.
// The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- the parts
function unit(kit, block) {
  const [h, up, across] = block.half, i = block.index, s = 0.045;
  kit.box({ at: [0, -s / 2, 0], half: [h - 0.005, up - s / 2, across], r: 0.045, seg: 4, part: [0, 0, 0, 0] });
  kit.tenon({ deep: 0.05, long: 0.03, part: [9, 0, 0, 0] });
  const top = up - s;
  if (block.step >= 0) {
    const cap = i % 5 === 2 ? 2 : i % 7 === 1 ? 3 : 1;
    kit.box({ at: [0, top + 0.035, 0], half: [h - 0.07, 0.045, across - 0.075], r: 0.032, seg: 4, part: [cap, 0, 0, 0] });
  } else {
    const w = Math.min(h, across) * 0.30;
    [[-1, -1, 4], [1, -1, 5], [-1, 1, 6], [1, 1, 7]].forEach(([x, z, k]) => { kit.stud({ at: [x * h * 0.46, top, z * across * 0.46], radius: w, height: 0.13, r: 0.02, seg: 40, tip: w * 0.93, part: [k, x * h * 0.46, z * across * 0.46, w] }); });
  }
}

// ---------------------------------------------------------------- paint, plastic and print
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
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
    vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
    float id = b.block, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox), px = 0.7 * length(fwidth(b.box)), k = b.part.x;
    if (k > 8.5) return Lit(vec3(0.02) * key, uAccent * (b.joint.x * 0.6 + b.heat * 0.4));
    float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2);
    vec3 grey = vec3(0.70, 0.70, 0.685), albedo = grey; float gloss = 0.10;
    if (k < 0.5) {
      if (an.z > 0.7) {
        // the speaker: a grid of drilled holes
        vec2 g = own.xy / 0.0745, c = floor(g) + 0.5, f = g - c;
        vec2 room = ext.xy - 0.14 - abs(c * 0.0745);
        float w = px / 0.0745, in_ = min(room.x, room.y) > 0.0 ? 1.0 : 0.0;
        // (Too small for the screen they come out as the even tone they would print as.)
        float hole = in_ * mix(smoothstep(0.29 + w, 0.29 - w, length(f)), 0.26, smoothstep(0.35, 0.7, w));
        float lip = in_ * smoothstep(0.42, 0.30, length(f)) * smoothstep(0.1, -0.3, f.y) * (1.0 - smoothstep(0.2, 0.4, w));
        albedo = mix(albedo * (1.0 + 0.25 * lip * (1.0 - hole)), vec3(0.030) + 0.05 * smoothstep(0.0, -0.3, f.y), hole);
      }
      if (no.y > 0.7) { vec2 r = ext.xz - 0.07 - abs(own.xz); albedo *= mix(0.55, 1.0, smoothstep(0.03, -0.01, min(r.x, r.y))); }
    } else if (k < 3.5) {
      albedo = k < 1.5 ? vec3(0.86, 0.86, 0.84) : k < 2.5 ? vec3(0.95, 0.16, 0.015) : vec3(0.10, 0.10, 0.105);
      vec2 r = own.xz / (ext.xz - 0.1);
      if (no.y > 0.8) {
        float dish = 1.0 - 0.10 * smoothstep(1.0, 0.1, length(r)); albedo *= dish;
        float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel));
        albedo = mix(albedo, k > 2.5 || (k > 1.5 && k < 2.5) ? vec3(0.9) : vec3(0.03), smoothstep(px, -px, d));
      }
    } else {
      vec3 cap = k < 4.5 ? vec3(0.02, 0.14, 0.55) : k < 5.5 ? vec3(0.62, 0.36, 0.05) : k < 6.5 ? vec3(0.42, 0.42, 0.42) : vec3(0.95, 0.16, 0.015);
      vec2 at = own.xz - b.part.yz; float r = length(at) / b.part.w;
      albedo = cap;
      if (no.y > 0.8) { float a = id * 1.7 + k * 2.1; vec2 dir = vec2(cos(a), sin(a)); float l = max(abs(dot(at, vec2(-dir.y, dir.x))) - 0.012, abs(dot(at, dir) - b.part.w * 0.5) - b.part.w * 0.38);
        albedo = mix(albedo, vec3(0.92), smoothstep(px, -px, l)); albedo *= 1.0 - 0.12 * smoothstep(0.86, 0.9, r); }
      else albedo *= 0.85;
    }
    #ifndef LITE
    albedo *= 0.975 + 0.05 * hash13(floor(own * 130.0));     // the paint's tooth
    #endif
    vec3 tone = albedo * (0.17 + 0.98 * key) * (0.35 + 0.65 * ao);
    vec3 H = normalize(uKeyDir + b.view); tone += gloss * pow(max(dot(b.n, H), 0.0), 22.0) * ao * sunlit;
    vec3 glow = albedo * (uAccent * 0.8 + vec3(0.25, 0.17, 0.10)) * b.power * 1.9 * clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0) * b.seen * ao / (1.0 + 2.4 * d2) + albedo * b.heat * 0.3;
    doorway(b, vec3(0.7), key, tone, glow);
    return Lit(tone * (1.0 + 0.12 * b.emphasis + 0.2 * b.crest), glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.006, noiseScale: 1.2, drift: [0.004, 0.003] },
    SHADING: { ambient: 0.05, fill: 0.25, mistFloor: 0.97, dimSelected: 0.30, grainAmount: 0.004, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 2.4 },
    DUST: { ambientCount: 40, alpha: [0.02, 0.05] },
  },
  glsl: {
    // Orange, from edge to edge: paper, with a lamp over it.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      vec3 c = mix(vec3(0.66, 0.066, 0.006), vec3(0.88, 0.115, 0.012), smoothstep(-0.1, 1.0, a.uv.y + 0.06 * (a.n - 0.5)));
      c += vec3(0.07, 0.040, 0.010) * exp(-dot(a.toCentre, a.toCentre) / 1.4);
      float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
      return c * (1.0 - 0.14 * smoothstep(0.4, 1.0, v));
    }`,
    // A lamp under a clear cap: white where it is hottest, a ring round it, its glow on the paper.
    light: /* glsl */ `
    float lightCover(LightIn l) { return l.part < 0.5 ? 0.38 * exp(-l.r * l.r * 8.0) * min(l.power, 1.4) : smoothstep(0.078, 0.071, l.r) * min(l.power, 1.0); }
    vec3 lightAt(LightIn l) {
      vec3 c = mix(vec3(1.0, 0.80, 0.52), vec3(1.0, 0.99, 0.95), smoothstep(0.066, 0.040, l.r));
      return (l.part < 0.5 ? vec3(1.0, 0.86, 0.62) : c) * lightCover(l);
    }`,
  },
  body: { kind: 'mesh', mesh: unit, round: 0.045, look: LOOK, door: 'round', echo: false },
};
