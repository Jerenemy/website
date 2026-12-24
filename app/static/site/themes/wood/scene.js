// THEME: wood. The monument is a child's set of building blocks from a time before plastic: pale maple, beech
// and pine, sawn and sanded by hand, so none is quite square and no two are alike; their corners rounded unevenly
// by the maker and by years on the nursery floor. The wood is solid: one field of growth rings runs through
// each block, so the lines on a side carry over the edge and close into rings on its end. The wall behind is
// faded nursery paint in window light; the light is a small paper lantern; the dust is sunlit.
// The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- the cutting
const rand = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233 + 1.3) * 43758.5453; return x - Math.floor(x); };

/** One block, as somebody's hands left it: every face a little out of true, every corner its own roundness. */
function cut(kit, block) {
  const i = block.index, half = block.half, any = (k) => rand(i, k) * 2 - 1;
  // Six faces, each leaning its own way and set in by what keeps it inside its box (two blocks never meet).
  const faces = [0, 1, 2, 3, 4, 5].map((k) => {
    const x = k >> 1, y = (x + 1) % 3, z = (x + 2) % 3, lean = x === 0 ? 0.02 : 0.058;
    const a = any(k * 7 + 1) * lean, b = any(k * 7 + 2) * lean;
    return { a, b, y, z, at: half[x] - 0.006 - Math.abs(a) * half[y] - Math.abs(b) * half[z] - (x === 0 ? 0.003 : 0.024) * rand(i, k * 7 + 3) };
  });
  // Eight corners: most sanded soft, one or two knocked blunter.
  const corners = Array.from({ length: 8 }, (_, k) => 0.05 + 0.05 * rand(i, 50 + k) + (rand(i, 60 + k) > 0.86 ? 0.055 : 0));
  const wave = [0, 1, 2].map((k) => [any(70 + k) * 4, any(73 + k) * 5, any(76 + k) * 5, rand(i, 79 + k) * 6.28]);
  const d = [0, 0, 0];
  const field = (p) => {
    for (let x = 0; x < 3; x++) { const f = faces[x * 2 + (p[x] > 0 ? 1 : 0)]; d[x] = Math.abs(p[x]) - f.at - f.a * p[f.y] - f.b * p[f.z]; }
    const u = Math.min(1, Math.max(0, 0.5 + p[0] / half[0] / 2)), v = Math.min(1, Math.max(0, 0.5 + p[1] / half[1] / 2)), w = Math.min(1, Math.max(0, 0.5 + p[2] / half[2] / 2));
    let r = 0;
    for (let k = 0; k < 8; k++) r += corners[k] * (k & 1 ? u : 1 - u) * (k & 2 ? v : 1 - v) * (k & 4 ? w : 1 - w);
    r = Math.min(r, half[0] * 0.6);
    const a = Math.max(d[0] + r, 0), b = Math.max(d[1] + r, 0), c = Math.max(d[2] + r, 0);
    // The sanding block's slow hollows.
    let hollow = 0;
    for (const [e, f, g, h] of wave) hollow += 1 + Math.sin(e * p[0] + f * p[1] + g * p[2] + h);
    return Math.hypot(a, b, c) + Math.min(Math.max(d[0], d[1], d[2]) + r, 0) - r + 0.0045 * hollow;
  };
  kit.carve({ half, field, r: Math.min(0.08, half[0] * 0.5), seg: 4, grid: 8 });
}

// ---------------------------------------------------------------- the wood
const LOOK = /* glsl */ `
  /** The neighbour's box between this point and the key: a soft shadow where two blocks stand together. */
  float shaded(vec3 p, vec3 dir, vec3 at, vec3 ext) {
    vec3 inv = 1.0 / (dir + vec3(1.0e-4)), a = (at - ext * 0.97 - p) * inv, b = (at + ext * 0.97 - p) * inv;
    vec3 lo = min(a, b), hi = max(a, b);
    float t0 = max(max(lo.x, lo.y), lo.z), t1 = min(min(hi.x, hi.y), hi.z);
    return smoothstep(0.0, 0.30 + 0.5 * max(t0, 0.0), t1 - max(t0, 0.0)) * step(0.0, t1);
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across));    // along the grain, and across it
    vec3 nOwn = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across));
    float id = b.block;
    vec4 h = vec4(hash12(vec2(id, 1.7)), hash12(vec2(id, 5.3)), hash12(vec2(id, 9.1)), hash12(vec2(id, 13.9)));
    vec4 g = vec4(hash12(vec2(id, 21.7)), hash12(vec2(id, 25.3)), hash12(vec2(id, 29.1)), hash12(vec2(id, 33.9)));
    vec3 q = own + vec3(h.x, h.y, h.z) * 37.0;                                      // its own place in its own tree
    float endness = smoothstep(0.45, 0.9, abs(nOwn.x));

    // --- the tree -------------------------------------------------------------------------------
    // The heart lies beside the block, seldom in it, and never quite along it: lines run out of a face in long arches.
    float turnTo = 6.2832 * h.w, away = 0.45 + 1.5 * g.x;
    vec2 heart = away * vec2(cos(turnTo), sin(turnTo)) + own.x * (vec2(g.y, g.z) - 0.5) * 0.34;
    vec2 out_ = own.yz - heart;
    float bow = valueNoise(q * vec3(0.9, 1.5, 1.5)) - 0.5;
    float r = length(out_) + 0.13 * bow + 0.018 * (valueNoise(q * vec3(2.6, 6.0, 6.0)) - 0.5);
    // A knot, in a few: a branch that left the heart, and the rings that had to go round it.
    float knot = 0.0, knotAt = 9.0, girth = 0.035 + 0.05 * h.w;
    if (g.w > 0.80) {
      vec2 dir = normalize(-heart + (vec2(h.y, h.z) - 0.5) * 0.5);
      vec2 rel = own.yz - heart;
      float side_ = dot(rel, vec2(-dir.y, dir.x)), along = own.x - (h.x - 0.5) * b.made;
      knotAt = length(vec2(along * 0.8, side_)) * (1.0 + 0.25 * bow);
      knot = smoothstep(girth + 0.012, girth - 0.008, knotAt);
      r += (0.03 + girth) * exp(-knotAt * knotAt / 0.03);
    }
    float phase = r * (11.0 + 9.0 * h.x) + 1.6 * valueNoise(vec3(r * 3.1, id * 3.7, 0.5));
    if (knot > 0.0) phase = mix(phase, knotAt * 42.0, step(0.5, knot));
    float w = min(fwidth(phase), fwidth(r) * 40.0) + 0.001, f = fract(phase);
    // Spring wood darkens slowly into summer wood, and stops there.
    float late = f * f * f * (1.0 - smoothstep(1.0 - max(0.10, min(w, 0.6)), 1.0, f));
    late = mix(late, 0.2, smoothstep(0.35, 1.1, w));

    // --- the fibre ------------------------------------------------------------------------------
    float fine = 1.0 - smoothstep(0.35, 1.0, max(fwidth(own.y), fwidth(own.z)) * 95.0);
    float fibre = valueNoise(q * vec3(3.0, 42.0, 42.0)) - 0.5;
    float hair = (valueNoise(q * vec3(6.0, 95.0, 95.0)) - 0.5) * fine;
    float fleck = smoothstep(0.76, 0.93, valueNoise(q * vec3(7.0, 58.0, 58.0) + 9.0));     // the short dark dashes beech has; dots on its end
    float cloud = valueNoise(q * vec3(0.8, 2.6, 2.6) + 40.0) - 0.5;

    // Maple, beech, pine: pale, and paler where the tree was young.
    vec3 maple = vec3(0.86, 0.665, 0.450), beech = vec3(0.80, 0.560, 0.365), pine = vec3(0.86, 0.635, 0.365);
    vec3 pale = h.z < 0.5 ? mix(maple, beech, h.z * 2.0) : mix(beech, pine, h.z * 2.0 - 1.0);
    vec3 dark = pale * vec3(0.66, 0.53, 0.40);
    float strength = mix(0.50, 0.85, h.y);
    vec3 albedo = mix(pale, dark, clamp(late * strength + 0.16 * cloud + 0.16 * fibre + 0.16 * hair + 0.05, 0.0, 1.0));
    albedo = mix(albedo, dark * 0.72, 0.34 * fleck * (0.4 + 0.6 * g.y));
    albedo = mix(albedo, pale * vec3(0.34, 0.225, 0.15) * (1.25 - 0.7 * late), 0.86 * knot);
    albedo = mix(albedo, dark, 0.55 * exp(-abs(knotAt - girth) * 34.0) * step(0.80, g.w));
    albedo *= 0.90 + 0.18 * g.z;                                                   // each its own board, its own years in the sun
    albedo *= mix(vec3(1.0), vec3(0.80, 0.74, 0.67), endness);                      // cut across, wood drinks the light

    // --- the years ------------------------------------------------------------------------------
    // Handled: the round of an edge is burnished a shade darker, never lighter, and unevenly.
    vec3 an = abs(nOwn);
    float roundness = smoothstep(0.02, 0.28, 1.0 - max(an.x, max(an.y, an.z)));
    float smudge = valueNoise(q * 2.3 + 70.0);
    albedo *= 1.0 - (0.05 + 0.17 * smoothstep(0.35, 0.8, smudge)) * roundness;
    albedo *= 1.0 - 0.10 * smoothstep(0.55, 0.85, valueNoise(q * vec3(1.1, 1.7, 1.7) + 90.0)) * vec3(0.7, 0.9, 1.1);
    // Relief: the hard summer lines stand a hair proud, and a few dents where it was dropped.
    vec3 bump = vec3(0.0);
    bump.yz += out_ / max(length(out_), 1.0e-3) * (f - 0.5) * 0.035 * (1.0 - smoothstep(0.2, 0.7, w));
    bump += vec3(0.0, fibre, -fibre) * 0.05;
    float dent = 0.0;
    for (int k = 0; k < 4; k++) {
      vec4 z = vec4(hash12(vec2(id, 41.0 + float(k) * 7.0)), hash12(vec2(id, 42.0 + float(k) * 7.0)), hash12(vec2(id, 43.0 + float(k) * 7.0)), hash12(vec2(id, 44.0 + float(k) * 7.0)));
      vec3 at = (z.xyz * 2.0 - 1.0) * vec3(b.made, 0.5, 0.5) * 0.9;
      if (z.w < 0.4) at.y = 0.5; else if (z.w < 0.7) at.z = z.w < 0.55 ? 0.5 : -0.5; else at.x = z.w < 0.85 ? b.made : -b.made;
      vec3 to = own - at;
      float size = 0.018 + 0.03 * z.x, e = exp(-dot(to * vec3(1.0, 1.0 + z.y, 1.0 + z.z), to) / (size * size));
      dent = max(dent, e);
      bump += to / size * e * 0.5;
    }
    albedo *= 1.0 - 0.24 * dent;
    // The work's glyph, cut with a gouge and stained; the stain has worn off the high places since.
    float px = 0.7 * length(fwidth(b.box));
    if (b.isStep > 0.5 && nOwn.y > 0.7) {
      float fit = glyphFit(b.ext, b.travel);
      vec2 at = glyphPlace(b.box, b.travel, b.up);
      float d = glyphAt(id, at, fit) + 0.006 * (valueNoise(q * vec3(9.0, 30.0, 30.0)) - 0.5);
      float in_ = smoothstep(px, -px, d);
      vec2 slope = glyphSlope(id, at, fit);
      bump.xz = bump.xz * (1.0 - in_) + slope * 0.75 * in_ * smoothstep(-0.055, -0.015, d);
      albedo = mix(albedo, dark * vec3(0.20, 0.17, 0.16) * (1.0 + 0.9 * smudge + 0.6 * fibre), in_ * 0.92);
      albedo *= 1.0 - 0.10 * smoothstep(0.03, 0.0, d) * (1.0 - in_);
    }
    bump -= nOwn * dot(bump, nOwn);
    vec3 nB = normalize(b.nBox - (b.travel * bump.x + b.up * bump.y + across * bump.z));
    vec3 n = normalize(b.n + (nB - b.nBox));

    // --- the room -------------------------------------------------------------------------------
    float ao = 1.0 - neighbourShade(b.box, b.nBox), sun = 1.0;
    for (int k = -1; k <= 1; k += 2) {
      vec3 at, ext;
      float home = neighbour(k, at, ext);
      // Where two rounds meet there is a groove, and little light gets to the bottom of it.
      vec3 room = ext - abs(b.box - at);
      float side_ = min(dot(room, b.up), dot(room, across));
      float facing = max(dot(b.nBox, normalize(at)), 0.0) * smoothstep(-0.05, 0.10, side_);
      ao *= 1.0 - 0.70 * home * smoothstep(0.15, 0.95, facing) * smoothstep(0.13, 0.02, b.made - abs(own.x));
      sun *= 1.0 - 0.38 * home * shaded(b.box + b.nBox * 0.035, uKeyDir, at, ext);
    }
    float key = keyTone(n);
    float lit = 0.17 + 0.96 * key * mix(1.0, sun, 0.8);
    // Light goes a little way into wood and comes out warmer.
    vec3 warm = mix(pow(albedo, vec3(0.34)) * vec3(1.10, 1.0, 0.92), vec3(1.0), smoothstep(0.08, 0.7, key * sun));
    vec3 tone = albedo * warm * lit * pow(vec3(ao), vec3(0.82, 1.0, 1.15));
    // Bare wood, rubbed by hands: no shine, only a wide soft sheen, broken by the grain.
    vec3 H = normalize(uKeyDir + b.view);
    float sheen = pow(max(dot(n, H), 0.0), 14.0) * (0.045 + 0.05 * roundness * smudge) * (1.0 - 0.5 * late) * (1.0 - endness);
    tone += vec3(1.0, 0.96, 0.88) * sheen * ao * sun;
    tone *= 1.0 + 0.16 * b.emphasis + 0.30 * b.crest;

    // The lantern's own light, and what of it stands in an open joint.
    float d2 = dot(b.toLight, b.toLight);
    float to = clamp(0.18 + 0.82 * dot(n, b.toLight / sqrt(d2)), 0.0, 1.0);
    vec3 glow = albedo * uAccent * b.power * 1.8 * to * ao / (1.0 + 2.4 * d2);
    float ending = smoothstep(0.7, 0.95, nOwn.x);
    vec2 rim = abs(own.zy);
    glow += albedo * uAccent * b.joint.y * ending * (0.4 + 1.2 * smoothstep(0.5, 0.0, max(rim.x, rim.y)));
    // In flight it is warm all through.
    glow += albedo * uAccent * b.heat * 0.26;

    // The way in: a hole drilled in the end of the block, its rim softened by the same sandpaper.
    if (b.door > 0.0 && ending > 0.5) {
      float hole = 0.15 * b.door, lip = hole + 0.03 * b.door;
      vec2 at = b.doorAt.zy;
      float rr = length(at), aa = fwidth(rr) + 1.0e-5;
      vec2 dir = -b.doorView.zy;
      float a = dot(dir, dir), half_b = dot(at, dir), c = rr * rr - hole * hole;
      float t = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5);
      float deep = min(t * b.doorView.x, b.doorDepth);
      bool floor_ = t * b.doorView.x > b.doorDepth;
      vec3 qd = vec3(-deep, (at + dir * deep / max(b.doorView.x, 1.0e-3)).yx);
      vec3 nq = floor_ ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -qd.yz));
      vec3 toIn = b.doorLight.xyz - qd;
      float e2 = dot(toIn, toIn) + 0.004;
      vec3 raw = pale * vec3(0.78, 0.66, 0.54) * (0.86 + 0.28 * valueNoise(vec3(qd.x * 70.0, qd.yz * 9.0)));   // the drill's turns
      vec3 inTone = raw * (0.05 + 0.34 * key * exp(-deep * 10.0));
      vec3 inGlow = raw * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, toIn / sqrt(e2)), 0.0)) * 1.0 / (0.12 + 9.0 * e2);
      float inside = smoothstep(hole + aa, hole - aa, rr), onLip = smoothstep(lip + aa, hole, rr) * (1.0 - inside);
      tone *= 1.0 - 0.35 * onLip;
      tone = mix(tone, inTone, inside); glow = mix(glow, inGlow, inside);
    }
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { noiseScale: 1.6, drift: [0.012, 0.018], grain: 0.008 },
    SHADING: {
      ambient: 0.06, fill: 0.26,     // a room lit all round; the three families kept apart
      mistFloor: 0.9, dimSelected: 0.3, grainAmount: 0.006, doorWidth: 0.3,
    },
    // The lantern is drawn by the light hook below, laid over the frame (a thing, not a glow).
    LANTERN: { blend: 'over', haloSize: 3.0, trailGain: 0.25 },
    DUST: { ambientCount: 170, fall: [0.006, 0.012], wander: 0.04, size: [1.4, 2.2], alpha: [0.05, 0.12], twinkle: 0.5 },
  },
  body: { kind: 'mesh', mesh: cut, look: LOOK, door: 'round', echo: false },
  glsl: {
    // ------------------------------------------------------------ the air: a nursery wall
    air: /* glsl */ `
      vec3 airAt(AirIn a) {
        // Old paint, a grey green gone chalky, lighter toward the window at the upper left.
        float h = smoothstep(-0.15, 1.1, a.uv.y + (a.n - 0.5) * 0.12);
        vec3 tone = mix(vec3(0.290, 0.330, 0.300), vec3(0.410, 0.460, 0.420), h);
        vec2 d = (a.uv - vec2(0.2 + 0.03 * sin(a.time * 0.07), 0.85)) * vec2(a.aspect, 1.0);
        tone += vec3(0.17, 0.155, 0.115) * exp(-dot(d, d) / 1.3) * (0.85 + 0.3 * a.n);
        float v = length((a.uv - 0.5) * vec2(1.0, 1.2));
        return tone * (1.0 - 0.18 * smoothstep(0.45, 1.05, v));
      }
    `,

    // ------------------------------------------------------------ the light: a paper lantern
    // Drawn on the light's quad (LANTERN.haloSize beams wide, l.uv -1..1 across it) and laid OVER
    // the frame (LANTERN.blend 'over': premultiplied colour and coverage), so it is a thing, not a
    // glow: a small round paper globe lit from within, warm amber, its paper deeper toward the rim
    // than the ivory behind it, centred on the light's point (the point the scene lights the stone
    // from), on a short string; a soft haze of its light round it, fading out through coverage.
    light: /* glsl */ `
      void lantern(LightIn l, out vec3 colour, out float cover) {
        vec2 q = l.uv * 1.5;                       // beams from the globe's centre (haloSize 3.0 / 2)
        float aa = max(fwidth(q.y), 0.0015);       // about a device pixel
        vec3 amber = uAccent;
        vec3 deep = amber * vec3(0.9, 0.64, 0.4);  // the paper where the light inside does not reach it
        float breath = 1.0 + 0.06 * sin(l.time * 1.396);   // four and a half seconds in and out
        float lit = min(l.power, 1.0);
        if (l.part < 0.5) {
          // Under the stone: a wide, warm haze of its light in the air.
          float halo = exp(-l.r * l.r * 5.0);
          cover = 0.4 * halo * lit * breath;
          colour = amber * vec3(1.0, 0.95, 0.85) + grain(l.frag, l.time, 0.01);
          return;
        }
        // The globe: paper lit from within, luminous at its centre, amber, deeper at its rim.
        float R = 0.125;
        float d = l.r / R;
        float inside = smoothstep(1.0 + aa / R, 1.0 - aa / R, d);
        vec3 centre = vec3(1.0, 0.94, 0.78);
        vec3 paper = mix(deep, amber, smoothstep(1.0, 0.5, d));
        paper = mix(paper, centre, pow(max(1.0 - d, 0.0), 2.0) * (0.85 + 0.15 * breath));
        // The hoops of its frame, seen through the paper as faint bands round the globe.
        float lat = asin(clamp(q.y / R, -1.0, 1.0));
        paper *= 1.0 - 0.07 * (0.5 + 0.5 * cos(lat * 11.0)) * smoothstep(1.0, 0.45, d);
        // The paper's edge, a shade deeper, and a small warm highlight near the top.
        paper *= 1.0 - 0.14 * exp(-(d - 0.95) * (d - 0.95) / 0.003);
        vec2 hq = (q - vec2(-0.03, 0.075)) / R;
        paper += vec3(0.22, 0.18, 0.12) * exp(-dot(hq, hq) / 0.05);
        paper *= 0.95 + 0.05 * breath + 0.3 * max(l.power - 1.0, 0.0);   // a flare brightens it
        // Its light in the air round it: a soft haze whose coverage falls away.
        float out_ = max(l.r - R, 0.0);
        float haze = exp(-out_ * out_ / 0.03) * 0.42 * breath;
        // A short string above it, a hint that it hangs.
        float string = smoothstep(0.0045 + aa, 0.0045 - aa, abs(q.x)) * smoothstep(R - 0.01, R + 0.01, q.y) * (1.0 - smoothstep(R + 0.12, R + 0.24, q.y));
        vec3 thread = vec3(0.5, 0.4, 0.28);
        // Laid together: the globe, then its haze and the string where the globe is not.
        float cGlobe = inside;
        float cHaze = haze * (1.0 - inside);
        float cString = string * 0.75 * (1.0 - inside);
        float sum = cGlobe + cHaze + cString;
        cover = clamp(sum, 0.0, 1.0) * lit;
        colour = (paper * cGlobe + amber * vec3(1.0, 0.92, 0.78) * cHaze + thread * cString) / max(sum, 1.0e-4);
      }
      vec3 lightAt(LightIn l) { vec3 c; float a; lantern(l, c, a); return c * a; }
      float lightCover(LightIn l) { vec3 c; float a; lantern(l, c, a); return a; }
    `,

    // ------------------------------------------------------------ the dust: sunlit
    mote: /* glsl */ `
      vec4 moteAt(MoteIn m) {
        float d = length(m.pc);
        float a = smoothstep(1.0, 0.15, d) * m.alpha;
        vec3 gold = vec3(1.0, 0.88, 0.62);
        vec3 tint = mix(gold, uAccent, m.chroma);
        vec3 c = gold * 0.85 + tint * m.warm * 2.0;
        return vec4(c * a, 1.0);
      }
    `,
  },
};
