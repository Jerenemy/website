// THEME: polaroid, the world. Afternoons, kept in white frames. Every side of a block is an instant photograph, a little
// faded, a little warm, its frame deeper at the foot; the work's mark is written on the back of one in black pen. They lie
// on the tan leather of a folding camera, with a leak of light along the edge. When a block is sent flying its pictures go
// back to milk, and come up again as it settles. The light is the flash, still warm.
// The contract is static/home/src/theme.js ("THE BODY", "THE PAINT").

// ---------------------------------------------------------------- the photographs
// Twelve squares, 100 units across each, y down, drawn once.
const CELL = 256, ACROSS = 4, ROWS = 3;
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const down = (g, stops, y0 = 0, y1 = 100) => { const w = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => w.addColorStop(k, c)); g.fillStyle = w; g.fillRect(0, y0, 100, y1 - y0); };
const sun = (g, x, y, r, c, glow) => { const w = g.createRadialGradient(x, y, 0, x, y, r * 6); w.addColorStop(0, glow); w.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = w; g.fillRect(0, 0, 100, 100); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const PHOTOS = [
  (g, roll) => { down(g, [[0, '#355f8c'], [0.5, '#d99a7c'], [1, '#ffd9a0']], 0, 60); sun(g, 62, 50, 6, '#fff3c8', 'rgba(255,214,140,.9)'); down(g, [[0, '#c98a6c'], [0.4, '#4d6f86'], [1, '#1f3f57']], 60, 100); for (let i = 0; i < 40; i++) { const y = 61 + 38 * roll(); g.fillStyle = `rgba(255,232,180,${0.7 * roll()})`; g.fillRect(62 + (roll() - 0.5) * (y - 50) * 0.9, y, 2 + 5 * roll(), 0.7); } },
  (g, roll) => { down(g, [[0, '#4aa3b8'], [0.7, '#f3c6a0'], [1, '#f79b7c']]); for (const [x, y, s] of [[30, 100, 1], [66, 100, 0.8]]) { g.strokeStyle = '#1d2a2c'; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4 * s, 70, x + 10 * s, 100 - 70 * s); g.stroke(); for (let k = 0; k < 9; k++) { const a = -2.9 + k * 0.33 + 0.1 * roll(), l = 26 * s; g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(x + 10 * s, 100 - 70 * s); g.quadraticCurveTo(x + 10 * s + Math.cos(a) * l * 0.7, 100 - 70 * s + Math.sin(a) * l * 0.8, x + 10 * s + Math.cos(a) * l, 100 - 70 * s + Math.sin(a) * l * 0.5 + 10 * s); g.stroke(); } } },
  (g) => { down(g, [[0, '#7fb0c9'], [1, '#f2e2c8']], 0, 62); for (const [y, c, a, p] of [[46, '#8ea6b4', 14, 0], [54, '#5f7f86', 10, 2], [60, '#3c5a55', 6, 4]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 100); for (let x = 0; x <= 100; x += 4) g.lineTo(x, y - a * Math.abs(Math.sin(x * 0.055 + p)) - 2 * Math.sin(x * 0.3 + p)); g.lineTo(100, 100); g.fill(); } down(g, [[0, '#9db9bd'], [1, '#38606b']], 64, 100); },
  (g, roll) => { down(g, [[0, '#18233f'], [1, '#4b2f4d']]); for (let i = 0; i < 46; i++) { const c = ['255,190,90', '255,120,90', '120,200,220', '255,236,190'][Math.floor(roll() * 4)]; g.fillStyle = `rgba(${c},${0.25 + 0.5 * roll()})`; g.beginPath(); g.arc(100 * roll(), 30 + 70 * roll(), 2 + 7 * roll(), 0, 7); g.fill(); } },
  (g) => { down(g, [[0, '#5fb7c9'], [1, '#a9d8d2']], 0, 38); g.fillStyle = '#f1ddc4'; g.fillRect(0, 34, 100, 12); g.fillStyle = '#e88f7a'; g.fillRect(56, 12, 44, 24); g.fillStyle = '#fbeee0'; g.fillRect(64, 18, 12, 10); down(g, [[0, '#49c2cf'], [1, '#1c8fb0']], 46, 100); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.2; for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = 0; x <= 100; x += 3) g.lineTo(x, 52 + i * 6 + 2 * Math.sin(x * 0.17 + i * 1.7)); g.stroke(); } },
  (g, roll) => { down(g, [[0, '#f5cf9a'], [1, '#e7a07a']], 0, 55); down(g, [[0, '#b8894a'], [1, '#5d6b33']], 55, 100); for (let i = 0; i < 90; i++) { const y = 56 + 44 * roll() ** 0.7; g.fillStyle = ['#e2502f', '#f7c948', '#f4efe2', '#d9608a'][Math.floor(roll() * 4)]; g.beginPath(); g.arc(100 * roll(), y, (y - 50) * 0.075, 0, 7); g.fill(); } sun(g, 24, 28, 7, '#fff6da', 'rgba(255,244,200,.9)'); },
  (g) => { down(g, [[0, '#20304e'], [0.6, '#7d6b8c'], [1, '#d7a59a']], 0, 70); g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(68, 26, 7, 0, 7); g.fill(); for (const [y, c] of [[62, '#b9795c'], [74, '#8d5242'], [88, '#5a3334']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 100); g.lineTo(0, y); g.bezierCurveTo(30, y - 18, 45, y + 12, 100, y - 8); g.lineTo(100, 100); g.fill(); } },
  (g) => { down(g, [[0, '#d9e3dc'], [1, '#e9d7b8']]); g.fillStyle = 'rgba(255,250,225,.9)'; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { g.save(); g.transform(1, 0.25, 0, 1, 18 + i * 32, 8 + j * 26); g.fillRect(0, 0, 27, 21); g.restore(); } g.strokeStyle = 'rgba(70,95,70,.75)'; g.lineWidth = 1.6; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(74, 100); g.quadraticCurveTo(70 + k, 60, 38 + k * 7, 36 + Math.abs(k - 4) * 6); g.stroke(); } },
  // A road, and where it goes.
  (g) => { down(g, [[0, '#3f7f9c'], [0.75, '#f0c9a4'], [1, '#f7ddb4']], 0, 52); g.fillStyle = '#6d7f8c'; g.beginPath(); g.moveTo(0, 54); g.lineTo(0, 44); g.lineTo(16, 36); g.lineTo(30, 46); g.lineTo(46, 40); g.lineTo(62, 47); g.lineTo(80, 34); g.lineTo(100, 45); g.lineTo(100, 54); g.fill(); down(g, [[0, '#c98f5a'], [1, '#9b5f38']], 52, 100); g.fillStyle = '#4b4a4e'; g.beginPath(); g.moveTo(49.4, 52); g.lineTo(50.6, 52); g.lineTo(84, 100); g.lineTo(16, 100); g.fill(); g.fillStyle = '#f3d27a'; for (const [y, h] of [[56, 2], [61, 3], [69, 5], [81, 9]]) { const w = (y - 50) * 0.045; g.beginPath(); g.moveTo(50 - w, y); g.lineTo(50 + w, y); g.lineTo(50 + w * 1.4, y + h); g.lineTo(50 - w * 1.4, y + h); g.fill(); } },
  // A kite over the shore.
  (g) => { down(g, [[0, '#8cc5cf'], [1, '#e9efe0']], 0, 66); down(g, [[0, '#4f9fae'], [1, '#79bfc0']], 66, 80); down(g, [[0, '#f0dcb8'], [1, '#d9b88a']], 80, 100); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= 100; x += 4) g.lineTo(x, 80 + 0.8 * Math.sin(x * 0.3)); g.stroke(); const tri = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); }; tri('#e4532f', [62, 14], [76, 26], [62, 30]); tri('#f3b63d', [62, 14], [62, 30], [50, 24]); tri('#c93c50', [62, 30], [76, 26], [60, 46]); tri('#f0e3cc', [62, 30], [50, 24], [60, 46]); g.strokeStyle = 'rgba(60,60,70,.7)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(60, 46); g.bezierCurveTo(48, 60, 40, 60, 30, 84); g.stroke(); g.fillStyle = '#3c3f4c'; g.beginPath(); g.arc(30, 81, 1.8, 0, 7); g.fill(); g.fillRect(28.6, 82, 2.8, 8); },
  // An orange, cut.
  (g) => { down(g, [[0, '#2d6d6a'], [1, '#1f4f52']]); g.fillStyle = 'rgba(10,30,34,.4)'; g.beginPath(); g.ellipse(56, 60, 31, 29, 0, 0, 7); g.fill(); for (const [r, c] of [[30, '#e8792a'], [27.5, '#fbe3bd'], [25.5, '#f49a35']]) { g.fillStyle = c; g.beginPath(); g.arc(50, 52, r, 0, 7); g.fill(); } g.strokeStyle = '#fbe3bd'; g.lineWidth = 1.7; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + 0.2; g.beginPath(); g.moveTo(50, 52); g.lineTo(50 + 26 * Math.cos(a), 52 + 26 * Math.sin(a)); g.stroke(); } g.fillStyle = 'rgba(255,240,200,.35)'; g.beginPath(); g.ellipse(41, 40, 9, 5, -0.6, 0, 7); g.fill(); },
  // Hills in the last light, one behind another.
  (g) => { down(g, [[0, '#f6b78a'], [1, '#f9dcae']], 0, 100); for (let i = 0; i < 6; i++) { const k = i / 5; g.fillStyle = `rgb(${Math.round(214 - 172 * k)},${Math.round(134 - 82 * k)},${Math.round(120 - 38 * k)})`; g.beginPath(); g.moveTo(0, 100); for (let x = 0; x <= 100; x += 2) g.lineTo(x, 36 + i * 11 - (9 - i) * Math.sin(x * 0.05 + i * 2.1) - 3 * Math.sin(x * 0.13 + i * 3.7)); g.lineTo(100, 100); g.fill(); } },
];
function paint() {
  const c = document.createElement('canvas'); c.width = CELL * ACROSS; c.height = CELL * ROWS; const g = c.getContext('2d', { willReadFrequently: true });
  PHOTOS.forEach((draw, i) => { g.save(); g.translate((i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 100, CELL / 100); const roll = dice(5 + i); draw(g, roll);
    g.fillStyle = 'rgba(255,170,90,.10)'; g.fillRect(0, 0, 100, 100); const v = g.createRadialGradient(50, 48, 30, 50, 50, 78); v.addColorStop(0, 'rgba(40,20,20,0)'); v.addColorStop(1, 'rgba(30,18,30,.45)'); g.fillStyle = v; g.fillRect(0, 0, 100, 100); g.restore(); });
  return { width: c.width, height: c.height, data: new Uint8Array(g.getImageData(0, 0, c.width, c.height).data.buffer) };
}

// ---------------------------------------------------------------- the frames
function pack(kit, block) {
  kit.box({ at: [0, 0, 0], half: [block.half[0] - 0.005, block.half[1], block.half[2]], r: 0.045, seg: 4 });
  kit.tenon({ deep: 0.05, long: 0.03, part: [1, 0, 0, 0] });
}

// ---------------------------------------------------------------- card, and gloss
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
  uniform sampler2D uPaint;
  vec3 photo(float cell, vec2 uv) {
    vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), size = vec2(4.0, 3.0);
    #define TAP(o) texture2D(uPaint, (at + clamp(uv + o, 0.006, 0.994)) / size).rgb
    #ifdef LITE
    return TAP(vec2(0.0));
    #else
    vec2 x = clamp(dFdx(uv), -0.02, 0.02) * 0.25, y = clamp(dFdy(uv), -0.02, 0.02) * 0.25;
    return 0.25 * (TAP(x + y) + TAP(x - y) + TAP(y - x) + TAP(-x - y));
    #endif
  }
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
    vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
    float id = b.block, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox), px = 0.7 * length(fwidth(b.box));
    if (b.part.x > 0.5) return Lit(vec3(0.02) * key, uAccent * (b.joint.x * 0.6 + b.heat * 0.4));
    float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2);
    // The card: matt, a tooth to it, each pack its own white.
    float tooth = 0.0;
    #ifndef LITE
    tooth = valueNoise(own * 70.0 + id) - 0.5;
    #endif
    vec3 card = mix(vec3(0.88, 0.865, 0.82), vec3(0.90, 0.89, 0.865), hash12(vec2(id, 3.0))) * (1.0 + 0.05 * tooth), albedo = card;
    float gloss = 0.0, up_ = 0.0;
    bool top = an.y > an.x && an.y > an.z, end = !top && an.x > an.z;
    vec2 uv = top ? own.xz : vec2(end ? sign(no.x) * own.z : -sign(no.z) * own.x, -own.y), size = top ? ext.xz : vec2(end ? ext.z : ext.x, ext.y);
    if (!(top && b.isStep > 0.5)) {
      // The picture, a hair under the frame.
      vec2 lo = -size + 0.095, hi = size - vec2(0.095, 0.245), q = (uv - lo) / (hi - lo);
      float d = max(max(lo.x - uv.x, uv.x - hi.x), max(lo.y - uv.y, uv.y - hi.y));
      vec3 p = photo(mod(id * 5.0 + (end ? 4.0 : 0.0) + (top ? 8.0 : 0.0), 12.0), q);
      // Sent flying it goes back to milk, and develops again.
      p = mix(p, vec3(0.50, 0.60, 0.56), 0.92 * smoothstep(0.05, 0.7, b.heat));
      p *= 1.0 - 0.38 * smoothstep(-0.028, 0.0, d) * step(uv.y, lo.y + 0.03);
      float in_ = smoothstep(px, -px, d);
      albedo = mix(albedo * (1.0 - 0.16 * smoothstep(0.014, 0.0, d)), p, in_); gloss = in_;
    } else {
      // Written on the back with a felt pen: it goes on wet, and dries darker at the edges.
      float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.004 * tooth;
      albedo = mix(albedo, mix(vec3(0.050, 0.046, 0.052), vec3(0.020, 0.018, 0.022), smoothstep(-0.03, -0.004, d)), 0.96 * smoothstep(px, -px, d));
    }
    vec3 warm = mix(vec3(0.80, 0.86, 1.0), vec3(1.0, 0.985, 0.95), smoothstep(0.1, 0.7, key));
    vec3 tone = albedo * warm * (0.17 + 0.92 * key) * pow(vec3(ao), vec3(0.9, 1.0, 1.05));
    // The film's own gloss: a window's light, lying slantwise over the picture.
    vec3 R = normalize(reflect(-toScreen(b.view), toScreen(b.n)) + vec3(b.screen * 0.14, 0.0));
    float glare = smoothstep(0.80, 0.99, dot(R, normalize(vec3(-0.45, 0.62, 0.64)))) * 0.16 + 0.035 * smoothstep(0.0, 0.05, sin((uv.x + uv.y * 0.6) * 3.2 + id * 2.0) - 0.55);
    tone += vec3(1.0, 0.97, 0.92) * glare * gloss * ao;
    vec3 glow = albedo * (uAccent * 0.75 + vec3(0.25, 0.19, 0.12)) * b.power * 1.9 * clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0) * b.seen * ao / (1.0 + 2.4 * d2);
    glow += albedo * (0.5 + 0.5 * uAccent) * (b.heat * 0.35 + b.joint.y * smoothstep(0.7, 0.95, no.x));
    doorway(b, card, key, tone, glow);
    return Lit(tone * (1.0 + 0.12 * b.emphasis + 0.2 * b.crest), glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.008, noiseScale: 1.2, drift: [0.004, 0.003] },
    SHADING: { ambient: 0.05, fill: 0.25, mistFloor: 0.95, dimSelected: 0.32, grainAmount: 0.006, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 3.0 },
    DUST: { ambientCount: 110, fall: [0.004, 0.008], alpha: [0.03, 0.10], size: [1.2, 2.2] },
  },
  glsl: {
    // Tan leather, its grain worn smooth, the light coming over it from the upper left, and the leak along the edge that
    // every old camera has. (It keeps to the margin: the name and the captions are written just inside it.)
    air: /* glsl */ `
    vec3 airAt(AirIn a) {
      float k = 900.0 * a.uv.y / max(a.frag.y, 1.0);
      vec2 p = a.frag * k;
      // The grain: small pebbles, the creases between them where three soft fields of noise cross their middles.
      float one = abs(vnoise(p * 0.26) - 0.5), two = abs(vnoise(p * vec2(0.36, 0.33) + 31.0) - 0.5);
      float crease = smoothstep(0.10, 0.0, min(one, two)), pore = vnoise(p * 0.8 + 7.0);
      vec3 c = mix(vec3(0.090, 0.031, 0.011), vec3(0.185, 0.072, 0.028), smoothstep(-0.15, 1.05, a.uv.y - 0.25 * a.uv.x + 0.22 + 0.10 * (a.n - 0.5)));
      c *= 1.0 - 0.085 * crease + 0.05 * (pore - 0.5);
      c += vec3(0.050, 0.022, 0.009) * exp(-dot(a.toCentre, a.toCentre) / 1.3);
      float edge = a.uv.x + 0.012 * sin(a.uv.y * 5.0 + 1.0) + 0.012 * a.n;
      c += vec3(0.55, 0.115, 0.012) * exp(-edge * edge / 0.00035) * smoothstep(0.1, 0.95, a.uv.y) + vec3(0.075, 0.022, 0.003) * exp(-edge * edge / 0.010) * smoothstep(-0.1, 0.9, a.uv.y);
      float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
      return c * (1.0 - 0.36 * smoothstep(0.4, 1.0, v));
    }`,
    // The flash, a moment after: a warm white bead, and its bloom in the lens.
    light: /* glsl */ `
    float lightCover(LightIn l) { return l.part < 0.5 ? 0.42 * exp(-l.r * l.r * 5.0) * min(l.power, 1.4) : max(smoothstep(0.082, 0.070, l.r), 0.55 * exp(-l.r * l.r * 60.0)) * min(l.power, 1.0); }
    vec3 lightAt(LightIn l) { return (l.part < 0.5 ? mix(uAccent, vec3(1.0, 0.85, 0.6), 0.35) : mix(uAccent, vec3(1.0, 0.985, 0.94), smoothstep(0.12, 0.045, l.r))) * lightCover(l); }`,
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) { return vec4(vec3(1.0, 0.82, 0.58) * smoothstep(1.0, 0.2, length(m.pc)) * m.alpha * (0.8 + 1.8 * m.warm), 1.0); }`,
  },
  paint,
  body: { kind: 'mesh', mesh: pack, round: 0.045, look: LOOK, door: 'round', echo: false },
};
