// THEME: apple, the world. The end of the nineties, when a computer came in the colours of sweets and one could see into it.
// Every block is a hard, domed shell of coloured clear plastic over a frosted liner with fine white ribs, the shadow of what
// is inside showing through; its tread is white, pinstriped, with the work's mark set into it in the block's own colour.
// The corners are rounded the way the maker rounds them: they come on slowly, with no place where the curve begins.
// They stand in a white studio, and stain the light that goes through them. The light is the small amber lamp of a machine
// asleep, which breathes. The contract is static/home/src/theme.js ("THE BODY").

// ---------------------------------------------------------------- the shell
/** A box whose curves never jump (a cube-ish norm at the corners in place of a round one) and whose faces swell a little. */
function moulded(kit, block) {
  const H = [block.half[0] - 0.006, block.half[1], block.half[2]], r = Math.min(0.25, H[0] * 0.55), P = 2.5, CROWN = 0.034;
  const field = (p) => {
    const u = [0, 1, 2].map((k) => Math.max(0, 1 - (p[k] / H[k]) ** 2));
    const d = [0, 1, 2].map((k) => Math.abs(p[k]) - H[k] + r + (k ? CROWN : CROWN * 0.4) * (1 - u[(k + 1) % 3] * u[(k + 2) % 3])), m = d.map((v) => Math.max(v, 0));
    return Math.pow(m[0] ** P + m[1] ** P + m[2] ** P, 1 / P) + Math.min(Math.max(...d), 0) - r;
  };
  kit.carve({ half: H, field, r, seg: 6, grid: 7 });
  kit.tenon({ deep: 0.165, long: 0.035, r: 0.02, part: [1, 0, 0, 0] });
}

// ---------------------------------------------------------------- the plastic
const LOOK = /* glsl */ `
  // A lamp of the room, as a mirror shows it: a soft rectangle hung in the direction at.
  float panel(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
    vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u);
    float z = dot(d, n);
    if (z <= 0.0) return 0.0;
    vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
    return smoothstep(edge, -edge, max(q.x, q.y));
  }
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
  // The studio the shell mirrors: white all round, one large window of light over it, a strip beside.
  vec3 studio(vec3 d) {
    vec3 c = mix(vec3(0.30, 0.33, 0.37), vec3(0.86, 0.89, 0.93), smoothstep(-0.5, 0.8, d.y));
    c += vec3(1.0) * 5.5 * panel(d, vec3(-0.36, 0.80, 0.48), vec3(1.0, 0.25, 0.0), vec2(0.62, 0.15), 0.05);
    c += vec3(1.0) * 1.8 * panel(d, vec3(0.85, 0.2, 0.35), vec3(0.0, 0.0, 1.0), vec2(0.10, 0.6), 0.05);
    return c;
  }
  float rounded(vec2 p, vec2 h, float r) { vec2 d = abs(p) - h + r, m = max(d, 0.0); m *= m * sqrt(m); return pow(m.x + m.y, 0.4) + min(max(d.x, d.y), 0.0) - r; }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
    vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
    // Five flavours, round and round: sea, tangerine, lime, grape, strawberry. What each takes out of the light per beam.
    float id = b.block, k5 = mod(id * 2.0 + floor(id / 5.0), 5.0);
    vec3 dye = k5 < 0.5 ? vec3(0.008, 0.40, 0.52) : k5 < 1.5 ? vec3(0.98, 0.235, 0.012) : k5 < 2.5 ? vec3(0.30, 0.62, 0.018) : k5 < 3.5 ? vec3(0.27, 0.095, 0.66) : vec3(0.88, 0.048, 0.165);
    float key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
    float d2 = dot(b.toLight, b.toLight), px = 0.7 * length(fwidth(b.box));
    vec3 L = b.toLight / sqrt(d2);
    if (b.part.x > 0.5) return Lit(vec3(0.80, 0.83, 0.86) * (0.30 + 0.7 * key) * (0.35 + 0.65 * ao), uAccent * (b.joint.x * 0.9 + b.heat * 0.5 + b.power * b.seen / (1.0 + 2.4 * d2)));

    vec3 V = toScreen(b.view), N = toScreen(b.n);
    float cosv = max(dot(N, V), 0.0), fres = 0.045 + 0.80 * pow(1.0 - cosv, 5.0);
    // The way in, bent by the shell: the liner lies a little under it, what is inside deeper.
    vec3 into = refract(-b.view, b.nBox, 0.70), io = vec3(dot(into, b.travel), dot(into, b.up), dot(into, across));
    vec3 lining = own + io * 0.07, q = own + io * 0.34;
    // How much plastic the light has gone through: least in the middle of a face, most where the shell turns away.
    vec3 e = own / ext; e *= e;
    float turned = dot(max(1.0 - no * no, 0.0), e * e), thick = 0.52 + 0.85 * turned + 0.40 * (1.0 - cosv);
    vec3 through = exp(log(dye) * thick);
    // Fine ribs moulded into the liner, and the machine behind it, out of focus.
    float run = an.y > 0.7 ? lining.z : lining.y, w = fwidth(run) * 21.0;
    float ribs = mix(0.5 + 0.5 * cos(run * 6.2832 * 21.0), 0.5, smoothstep(0.22, 0.55, w));
    float inside = 0.0;
    #ifndef LITE
    float h = hash12(vec2(id, 8.0)) - 0.5;
    inside = smoothstep(0.16, -0.10, rounded(q.xy - vec2(0.10 * h, -0.07), vec2(0.20, 0.15), 0.06)) + 0.7 * smoothstep(0.10, -0.06, rounded(q.zy - vec2(-0.12, 0.17), vec2(0.13, 0.06), 0.04));
    inside *= 1.0 - smoothstep(0.55, 0.8, an.y);
    #endif
    // Lit from the front like anything, and from within by what came in on the lamp's side and is on its way out.
    vec3 sideways = b.box / b.ext;
    float leaving = smoothstep(-0.9, 0.9, -dot(sideways, uKeyDir));
    vec3 tone = through * ((0.10 + 0.74 * key) * (0.86 + 0.28 * ribs) + 0.66 * leaving * (1.0 - 0.4 * turned)) * mix(vec3(1.0), 0.45 + 0.4 * sqrt(dye), clamp(inside, 0.0, 1.0)) * (0.45 + 0.55 * ao);

    float mark = 0.0;
    if (no.y > 0.72) {
      // The white face, let into the shell, its stripes in the plastic and not on it.
      float d = rounded(own.xz, ext.xz - 0.135, 0.17), in_ = smoothstep(px, -px, d);
      float ws = fwidth(own.z) * 19.0, stripe = mix(smoothstep(0.30, 0.70, 0.5 + 0.5 * cos(own.z * 6.2832 * 19.0)), 0.5, smoothstep(0.22, 0.6, ws));
      vec3 white = mix(vec3(0.86, 0.88, 0.90), vec3(0.735, 0.77, 0.805), stripe * 0.75) * (0.16 + 0.80 * key) * (0.45 + 0.55 * ao);
      white *= 1.0 - 0.16 * smoothstep(-0.035, 0.0, d);
      tone = mix(tone * (1.0 - 0.25 * smoothstep(0.03, 0.0, d)), white, in_);
      if (b.isStep > 0.5) {
        // The mark: a piece of the same coloured plastic, a hair lower than the face, brighter where the light leaves it.
        float fit = glyphFit(b.ext, b.travel); vec2 at = glyphPlace(b.box, b.travel, b.up);
        float g = glyphAt(id, at, fit), cut = smoothstep(px, -px, g);
        vec2 s = glyphSlope(id, at, fit);
        vec2 k2 = vec2(dot(uKeyDir, b.travel), dot(uKeyDir, across));
        float wall = smoothstep(-0.030, -0.004, g) * dot(s, k2);
        vec3 gem = exp(log(dye) * 1.12) * (0.20 + 0.78 * key) * (1.0 + 1.1 * wall);
        tone = mix(tone, gem * (0.45 + 0.55 * ao), cut); mark = cut;
      }
    }
    vec3 R = normalize(reflect(-V, N) + vec3(b.screen * 0.10, 0.0));
    tone += mix(dye * 0.25, studio(R), mirrorOpen(b, b.n)) * fres * (0.35 + 0.65 * ao);
    tone *= 1.0 + 0.10 * b.emphasis + 0.22 * b.crest;

    // The amber lamp: it goes into the plastic and lights it from inside, in the plastic's own colour.
    float to = 0.38 + 0.62 * clamp(dot(b.n, L), 0.0, 1.0);
    vec3 warm = through * 0.75 + 0.25 * sqrt(through);
    vec3 glow = warm * (uAccent * 0.8 + 0.2) * b.power * 1.9 * to * b.seen * (0.4 + 0.6 * ao) / (1.0 + 2.2 * d2);
    glow += uAccent * b.power * b.seen * 1.4 * pow(max(dot(b.n, normalize(L + b.view)), 0.0), 200.0) / (1.0 + d2);
    glow += warm * (b.heat * 0.75 + b.selected * 0.10 + b.joint.y * uAccent * smoothstep(0.7, 0.95, no.x));
    glow *= 1.0 - 0.80 * mark;     // (the mark stays its own colour under the lamp, or lime on white goes yellow on cream)
    doorway(b, vec3(0.80), key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.005, noiseScale: 1.3, drift: [0.006, 0.004] },
    SHADING: { ambient: 0.06, fill: 0.26, mistFloor: 0.97, dimSelected: 0.30, grainAmount: 0.003, doorWidth: 0.28, cast: 0.42 },
    LANTERN: { blend: 'over', haloSize: 2.6 },
    DUST: { ambientCount: 60, alpha: [0.02, 0.06] },
  },
  glsl: {
    // White paper swept up behind them, and on it the colours the light has picked up on its way through the loop.
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      vec3 c = mix(vec3(0.60, 0.655, 0.70), vec3(0.86, 0.885, 0.91), smoothstep(-0.05, 0.85, a.uv.y));
      c = mix(c, vec3(0.955, 0.965, 0.975), 0.75 * exp(-dot(a.toCentre, a.toCentre) / 1.5));
      vec2 p = a.toCentre + 0.16 * (a.n - 0.5);
      vec3 stain = vec3(0.0);
      stain += vec3(0.62, 0.12, 0.05) * exp(-dot(p - vec2(-0.85, -0.95), p - vec2(-0.85, -0.95)) / 0.42);
      stain += vec3(0.04, 0.32, 0.72) * exp(-dot(p - vec2(-0.05, -1.25), p - vec2(-0.05, -1.25)) / 0.34);
      stain += vec3(0.16, 0.50, 0.04) * exp(-dot(p - vec2(0.75, -1.05), p - vec2(0.75, -1.05)) / 0.36);
      stain += vec3(0.42, 0.10, 0.52) * exp(-dot(p - vec2(1.30, -0.80), p - vec2(1.30, -0.80)) / 0.30);
      return c * (1.0 - 0.20 * (max(max(stain.r, stain.g), stain.b) - stain) * 1.6);
    }`,
    // The lamp of a machine asleep: amber under a clear dome, five seconds in and out.
    light: /* glsl */ `
    float asleep(LightIn l) { float s = 0.5 + 0.5 * sin(l.time * 1.257); return 0.62 + 0.38 * s * s * (3.0 - 2.0 * s); }
    float lightCover(LightIn l) {
      float a = asleep(l), aa = 0.004;
      return l.part < 0.5 ? 0.50 * a * exp(-l.r * l.r * 6.5) * min(l.power, 1.4) : max(smoothstep(0.078 + aa, 0.078 - aa, l.r), 0.45 * a * exp(-l.r * l.r * 55.0)) * min(l.power, 1.0);
    }
    vec3 lightAt(LightIn l) {
      vec2 q = l.uv * 1.3 / 0.078;
      float a = asleep(l);
      vec3 c = mix(uAccent * vec3(0.93, 0.72, 0.6), uAccent * vec3(1.0, 1.0, 1.0), a);
      c = mix(c, vec3(1.0, 0.93, 0.74), a * smoothstep(1.0, 0.0, length(q - vec2(0.0, -0.15))));
      c = mix(c, vec3(1.0), 0.9 * smoothstep(0.30, 0.16, length(q - vec2(-0.30, 0.42))));
      return (l.part < 0.5 ? uAccent : l.r < 0.084 ? c : uAccent) * lightCover(l);
    }`,
  },
  body: { kind: 'mesh', mesh: moulded, round: 0.17, look: LOOK, door: 'round', echo: false },
};
