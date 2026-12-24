// THEME: lego, the world. Every block is built of glossy plastic bricks: a brick's course over two of
// plates, their joints broken, two rows of studs on its tread. Each side of the loop has its own primary, so
// the eye can follow the three beams into the corner where they cannot meet. A sky-blue studio backdrop
// stands behind them. The light is a warm lamp; the door it goes in at is a round pin hole.
// The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- the bricks
const lin = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const HUES = [
  ['#d3140c', '#e8380f', '#b80d10'].map(lin),   // reds
  ['#f7b500', '#ffcb1f', '#f59a00'].map(lin),   // yellows
  ['#0a5cc4', '#1580dc', '#0b479f'].map(lin),   // blues
];
const WHITE = lin('#f1ece2');
const GAP = 0.004, STUD = { radius: 0.15, height: 0.11, r: 0.016 };
const pick = (i, k, n) => { const x = Math.sin(i * 12.9898 + k * 78.233 + 3.7) * 43758.5453; return Math.floor((x - Math.floor(x)) * n); };

function bricks(kit, block) {
  const [h, up, across] = block.half, i = block.index, hues = HUES[block.side];
  const studs = Math.max(1, Math.round(h * 2 / 0.5)), pitch = (h * 2) / studs;   // many works: short bricks, one row, smaller studs
  // What shows down a joint: the dark inside.
  kit.box({ at: [0, 0, 0], half: [h - 0.03, up - 0.03, across - 0.03], r: 0.01, seg: 1, part: [0.012, 0.011, 0.01, 2] });
  // A course from y0 to y1, cut into bricks at the given studs along it.
  const course = (y0, y1, cuts, colours) => {
    const ends = [0, ...cuts.filter((c) => c > 0 && c < studs), studs];
    for (let k = 0; k < ends.length - 1; k++) {
      const a = -h + ends[k] * pitch, b = -h + ends[k + 1] * pitch;
      kit.box({ at: [(a + b) / 2, (y0 + y1) / 2, 0], half: [(b - a) / 2 - GAP, (y1 - y0) / 2 - GAP, across - GAP], r: 0.02, seg: 3, part: [...colours[k % colours.length], 0] });
    }
  };
  const main = hues[block.step < 0 ? 0 : [0, 1, 0, 2][(block.step + block.side) % 4]], other = hues[(hues.indexOf(main) + 1 + pick(i, 1, 2)) % 3];
  const cut = 1 + pick(i, 2, Math.max(1, studs - 1));
  const top = up - 0.6;
  course(top, up, studs > 2 ? [cut] : [], [main, main]);
  course(top - 0.2, top, [studs - cut], [other, main]);
  course(-up, top - 0.2, studs > 2 ? [cut] : [], block.step < 0 ? [WHITE] : [main, pick(i, 3, 3) === 0 ? WHITE : other]);
  if (block.step >= 0) {
    // A work's block ends in a flat tile with its glyph printed on it; the corners keep their studs.
    kit.box({ at: [0, up + 0.034, 0], half: [h - 0.022, 0.038, across - 0.022], r: 0.018, seg: 3, part: [...main, 3] });
    return;
  }
  for (let s = 0; s < studs; s++) for (const z of [-0.25, 0.25]) kit.stud({ at: [-h + (s + 0.5) * pitch, up - GAP, z], ...STUD, radius: Math.min(STUD.radius, 0.45 * pitch), part: [...main, 1] });
}

// ---------------------------------------------------------------- the plastic
const LOOK = /* glsl */ `
  float panel(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
    vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u);
    float z = dot(d, n);
    if (z <= 0.0) return 0.0;
    vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
    return smoothstep(edge, -edge, max(q.x, q.y));
  }
  // The studio the plastic mirrors: a bright ceiling, a floor in the backdrop's colour, a window and a strip lamp.
  vec3 studio(vec3 d) {
    vec3 c = mix(vec3(0.14, 0.20, 0.22), vec3(0.75, 0.80, 0.88), smoothstep(-0.7, 0.8, d.y));
    c += vec3(1.0, 0.98, 0.94) * 5.0 * panel(d, vec3(-0.45, 0.75, 0.5), vec3(1.0, 0.25, 0.0), vec2(0.42, 0.26), 0.05);
    c += vec3(1.0, 0.98, 0.95) * 2.2 * panel(d, vec3(0.85, 0.25, 0.25), vec3(0.0, 0.0, 1.0), vec2(0.5, 0.22), 0.10);
    c += vec3(1.0, 0.95, 0.88) * 0.8 * panel(d, vec3(-0.85, -0.25, 0.2), vec3(0.0, 0.0, 1.0), vec2(0.6, 0.20), 0.12);
    return c;
  }
  /** How much of the tread's light its own studs keep from it: where they stand, and the shadow the key throws from them. */
  float studShade(vec2 at, float len, float made, vec2 key) {
    float studs = max(1.0, floor(made / 0.5 + 0.5)), pitch = len / studs, radius = min(0.15, 0.45 * pitch), shade = 0.0, round_ = 0.0;
    float mine = floor((at.x + 0.5 * len) / pitch);
    for (int i = -1; i <= 1; i++) for (int j = 0; j < 2; j++) {
      float s = mine + float(i);
      if (s < 0.0 || s > studs - 1.0) continue;
      vec2 q = at - vec2((s + 0.5) * pitch - 0.5 * len, j == 0 ? -0.25 : 0.25);
      round_ = max(round_, exp(-max(length(q) - radius, 0.0) * 22.0));
      float t = clamp(dot(q, key) / dot(key, key), 0.0, 1.0);
      shade = max(shade, smoothstep(0.03 + 0.05 * t, -0.02, length(q - key * t) - radius));
    }
    return (1.0 - 0.42 * shade) * (1.0 - 0.38 * round_);
  }
  Lit lookAt(BodyIn b) {
    vec3 albedo = b.part.rgb;
    if (b.part.w > 2.5) {
      // Printed: cream on the reds and blues, near black on the yellows.
      float px = 0.7 * length(fwidth(b.box));
      float ink = smoothstep(px, -px, glyphAt(b.block, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel))) * step(0.7, dot(b.nBox, b.up));
      albedo = mix(albedo, dot(albedo, vec3(0.2126, 0.7152, 0.0722)) > 0.3 ? vec3(0.022, 0.018, 0.016) : vec3(0.87, 0.83, 0.74), ink);
    }
    vec3 across = 1.0 - b.travel - b.up;
    float len = 2.0 * dot(b.ext, b.travel);
    vec3 bn = b.nBox, n = b.n;
    // Moulded, not machined: every face is a hair off true, each brick its own way, and it shows only in what it mirrors.
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across));
    float brick = floor(own.x / 0.5 + 40.0) + 90.0 * b.block;
    vec3 warp = (vec3(hash12(vec2(brick, 1.7)), hash12(vec2(brick, 5.1)), hash12(vec2(brick, 9.4))) - 0.5) * 0.09
      + 0.09 * (vec3(valueNoise(own * 1.9 + b.block * 3.7), valueNoise(own * 1.9 + b.block * 3.7 + 7.0), valueNoise(own * 1.9 + b.block * 3.7 + 15.0)) - 0.5);
    vec3 N = normalize(toScreen(n + warp)), V = toScreen(b.view);

    float key = keyTone(n), ao = 1.0 - neighbourShade(b.box, bn);
    float topward = dot(bn, b.up), y = dot(b.box, b.up);
    if (b.part.w < 0.5 && b.isStep < 0.5 && topward > 0.6) {
      vec3 k = uKeyDir;
      vec2 thrown = -vec2(dot(k, b.travel), dot(k, across)) / max(dot(k, b.up), 0.25) * 0.11;
      ao *= studShade(vec2(dot(b.box, b.travel), dot(b.box, across)), len, 2.0 * b.made, thrown + 1.0e-4);
    }
    if (b.part.w > 0.5 && b.part.w < 1.5) ao *= mix(0.62, 1.0, smoothstep(0.0, 0.06, y - dot(b.ext, b.up)));   // a stud's foot

    // Coloured through: light that goes in comes out deeper in its own hue, so the shaded faces stay clean.
    vec3 body = albedo * mix(pow(albedo + 0.02, vec3(0.45)) * 1.2, vec3(1.0), smoothstep(0.1, 0.75, key));
    vec3 tone = body * (0.20 + 1.12 * key) * ao;
    float cosv = max(dot(N, V), 0.0), fres = 0.055 + 0.7 * pow(1.0 - cosv, 5.0);
    vec3 R = reflect(-V, N);
    R = normalize(R + vec3(b.screen * 0.13, 0.0));             // a room has a near side: its lamps slide over the loop
    tone += studio(R) * fres * (0.35 + 0.65 * ao) * (b.part.w > 1.5 ? 0.0 : 1.0);
    tone *= 1.0 + 0.20 * b.emphasis + 0.40 * b.crest;

    // The lamp.
    float d2 = dot(b.toLight, b.toLight);
    vec3 L = b.toLight / sqrt(d2);
    float facing = clamp(0.12 + 0.88 * dot(n, L), 0.0, 1.0);
    vec3 glow = (albedo + 0.03) * uAccent * b.power * 6.0 * facing * ao / (1.0 + 2.6 * d2);
    glow += uAccent * b.power * 1.6 * pow(max(dot(n, normalize(L + b.view)), 0.0), 180.0) / (1.0 + d2);
    // The light runs in the loop: a joint that opens shows it on the brick's end.
    float ending = smoothstep(0.7, 0.95, dot(bn, b.travel));
    vec2 rim = abs(vec2(dot(b.box, across), y));
    glow += (albedo + 0.05) * uAccent * b.joint.y * ending * (0.5 + 1.8 * smoothstep(0.5, 0.0, max(rim.x, rim.y)));

    // On its way it warms: lit plastic, brightest at the arrises, and a landing's light runs through the rest.
    if (b.heat > 0.004) {
      vec3 e = b.ext - abs(b.box) + abs(bn) * 1.0e3;
      float arris = min(min(e.x, e.y), e.z);
      glow += (albedo + 0.06) * uAccent * b.heat * (0.10 + 0.9 * exp(-max(arris, 0.0) / 0.07) + 0.25 * step(0.5, b.part.w) * step(b.part.w, 1.5));
    }

    // The door: a round pin hole with a turned-down lip, that opens like an iris.
    if (b.door > 0.0 && ending > 0.5) {
      float hole = 0.13 * b.door, lip = hole + 0.028 * b.door;
      vec2 at = b.doorAt.zy;
      float r = length(at), w = fwidth(r) + 1.0e-5;
      vec2 dir = -b.doorView.zy;
      float a = dot(dir, dir), half_b = dot(at, dir), c = r * r - hole * hole;
      float t = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5);
      float deep = min(t * b.doorView.x, b.doorDepth);
      bool floor_ = t * b.doorView.x > b.doorDepth;
      vec3 q = vec3(-deep, (at + dir * deep / max(b.doorView.x, 1.0e-3)).yx);                    // x, y, z in the door's frame
      vec3 nq = floor_ ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz));
      vec3 to = b.doorLight.xyz - q;
      float e2 = dot(to, to) + 0.004;
      vec3 inTone = body * (0.05 + 0.30 * key * exp(-deep * 12.0));
      vec3 inGlow = (albedo + 0.06) * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, to / sqrt(e2)), 0.0)) * 1.1 / (0.12 + 9.0 * e2);
      float inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
      tone *= mix(1.0, 0.72 + 0.5 * smoothstep(-lip, lip, at.y * -1.0), onLip);
      tone = mix(tone, inTone, inside); glow = mix(glow, inGlow, inside);
    }
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.006 },
    SHADING: { mistFloor: 1.0, grainAmount: 0.004, dimSelected: 0.42, doorWidth: 0.26 },
    LANTERN: { blend: 'over' },
  },
  glsl: {
    // A paper backdrop under a high window, in linear light.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      float y = a.uv.y + (a.n - 0.5) * 0.06;
      vec3 c = mix(vec3(0.33, 0.56, 0.60), vec3(0.22, 0.50, 0.62), smoothstep(-0.1, 1.0, y));
      c = mix(c, vec3(0.52, 0.76, 0.78), 0.8 * exp(-dot(a.toCentre, a.toCentre) / 1.6));
      float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
      return c * (1.0 - 0.24 * smoothstep(0.35, 0.95, v));
    }`,
    // The lamp: a white-hot bead in a warm bloom, laid over the bright paper.
    light: /* glsl */ `
    float lightCover(LightIn l) {
      return l.part < 0.5 ? 0.5 * exp(-l.r * l.r * 9.0) * min(l.power, 1.4) : max(smoothstep(0.075, 0.055, l.r), 0.85 * exp(-l.r * l.r * 90.0)) * min(l.power, 1.0);
    }
    vec3 lightAt(LightIn l) {
      vec3 warm = mix(uAccent, vec3(1.0, 0.98, 0.9), l.part < 0.5 ? 0.35 : smoothstep(0.11, 0.05, l.r));
      return warm * lightCover(l);
    }`,
  },
  body: { kind: 'mesh', mesh: bricks, look: LOOK, door: 'round' },
};
