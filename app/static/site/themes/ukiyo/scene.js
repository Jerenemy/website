// THEME: ukiyo, the world. A woodblock print that has not stopped moving. Every block is printed: a sheet of colour, a
// pattern cut into it, a key line of ink that does not quite meet the colour's edge. Behind them Fuji stands over
// a sea with the great wave in it, and the light is the red sun. The interface sits on the print's own paper
// margin. The contract is static/home/src/theme.js ("THE BODY", "THE PAINT", "THE UNIFORMS").

// ---------------------------------------------------------------- the patterns
// Twelve blocks for the colour printer, cut once: white where the pattern is, black where it is not. 100 units across, y down.
const CELL = 320, ACROSS = 4, ROWS = 3, TAU = Math.PI * 2;
function cutter(g) {
  const paper = (w) => { g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = w; };
  const line = (points, w) => { paper(w); g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  const poly = (points, dark = false) => { g.fillStyle = dark ? '#000' : '#fff'; g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
  const arc = (x, y, r, w, a = 0, b = TAU) => { paper(w); g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const disc = (x, y, r, dark = false) => { g.fillStyle = dark ? '#000' : '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  return { g, line, poly, arc, disc };
}
const flower = ({ g, disc }, x, y, r, turn = 0) => {
  for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y); g.rotate(turn + i / 5 * TAU); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.55, -r * 0.35, r * 0.5, -r * 0.95, r * 0.12, -r); g.lineTo(0, -r * 0.84); g.lineTo(-r * 0.12, -r); g.bezierCurveTo(-r * 0.5, -r * 0.95, -r * 0.55, -r * 0.35, 0, 0); g.fill(); g.strokeStyle = '#000'; g.lineWidth = r * 0.055; g.stroke(); g.restore(); }
  for (let i = 0; i < 5; i++) { const a = turn + (i + 0.0) / 5 * TAU - Math.PI / 2; g.strokeStyle = '#000'; g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42); g.stroke(); disc(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.07, true); }
};
const PATTERNS = [
  // Seigaiha: the sea.
  (c) => { for (let j = -1; j < 12; j++) for (let i = -1; i < 7; i++) { const x = i * 20 + (j & 1) * 10, y = j * 10 + 6; c.disc(x, y, 11.6, true); for (const r of [10.6, 7.2, 3.8]) c.arc(x, y, r, 1.6); } },
  // Asanoha: hemp leaves.
  (c) => { const s = 25, h = s * Math.sqrt(3) / 2; for (let j = -1; j < 6; j++) for (let i = -1; i < 6; i++) { const x = i * s + (j & 1) * s / 2, y = j * h; for (const t of [[[x, y], [x + s, y], [x + s / 2, y + h]], [[x, y], [x + s / 2, y + h], [x - s / 2, y + h]]]) { const m = [0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3); c.line([...t, t[0]], 1.4); for (const p of t) c.line([p, m], 1.4); } } },
  // Shippo: seven treasures.
  (c) => { for (let j = -1; j < 6; j++) for (let i = -1; i < 6; i++) for (const o of [0, 12.5]) c.arc(i * 25 + o, j * 25 + o, 17.7, 1.6); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if ((i + j) % 2) c.disc(i * 12.5, j * 12.5, 1.7); },
  // Cherry, falling.
  (c) => { for (const [x, y, r, t] of [[24, 26, 17, 0.2], [70, 20, 11, 0.9], [84, 56, 16, 0.5], [44, 62, 19, 1.0], [14, 78, 11, 0.1], [74, 88, 12, 0.7], [48, 34, 6, 0.3], [96, 18, 7, 0.2]]) flower(c, x, y, r, t); },
  // Uroko: scales.
  (c) => { const s = 20; for (let j = 0; j < 6; j++) for (let i = -1; i < 6; i++) { const x = i * s + (j & 1) * s / 2, y = j * 17.4; c.poly([[x, y + 17.4], [x + s, y + 17.4], [x + s / 2, y]]); } },
  // Yagasuri: arrow feathers.
  (c) => { for (let i = 0; i < 5; i++) for (let j = -2; j < 6; j++) { const x = i * 20, y = j * 40 + (i & 1) * 20; c.poly([[x, y], [x + 10, y + 12], [x + 10, y + 32], [x, y + 20]]); c.poly([[x + 20, y], [x + 10, y + 12], [x + 10, y + 32], [x + 20, y + 20]]); c.line([[x + 10, y + 10], [x + 10, y + 34]], 1.2); } c.g.strokeStyle = '#000'; c.g.lineWidth = 1.3; for (let i = 0; i <= 5; i++) { c.g.beginPath(); c.g.moveTo(i * 20, 0); c.g.lineTo(i * 20, 100); c.g.stroke(); c.g.beginPath(); c.g.moveTo(i * 20 + 10, 0); c.g.lineTo(i * 20 + 10, 100); c.g.stroke(); } },
  // Chrysanthemums, whole and cut by the edge.
  (c) => { const mum = (x, y, r) => { c.disc(x, y, r * 1.06, true); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.g.save(); c.g.translate(x, y); c.g.rotate(a); c.g.fillStyle = '#fff'; c.g.beginPath(); c.g.ellipse(r * 0.62, 0, r * 0.38, r * 0.105, 0, 0, TAU); c.g.fill(); c.g.restore(); } c.arc(x, y, r * 0.15, r * 0.08); }; mum(28, 30, 25); mum(78, 70, 27); mum(80, 14, 15); mum(18, 82, 17); mum(55, 100, 13); },
  // Kumo: clouds.
  (c) => { for (const [x, y, s] of [[24, 24, 1.1], [72, 40, 1.25], [26, 66, 1.2], [80, 84, 1], [84, 8, 0.8], [-4, 94, 1]]) { for (const [dx, dy, r] of [[-10, 0, 6.5], [0, -4.5, 9], [10, 0, 6.5]]) { c.disc(x + dx * s, y + dy * s, r * s, true); c.arc(x + dx * s, y + dy * s, r * s, 1.7, Math.PI * 0.9, TAU + 0.3); c.arc(x + dx * s, y + dy * s, r * s * 0.5, 1.5, Math.PI * 0.4, Math.PI * 1.9); } c.line([[x - 20 * s, y + 6.4 * s], [x + 20 * s, y + 6.4 * s]], 1.7); c.line([[x - 11 * s, y + 10 * s], [x + 27 * s, y + 10 * s]], 1.5); } },
  // Ichimatsu: checks.
  (c) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if ((i + j) % 2) { c.poly([[i * 20, j * 20], [i * 20 + 20, j * 20], [i * 20 + 20, j * 20 + 20], [i * 20, j * 20 + 20]]); } else { c.arc(i * 20 + 10, j * 20 + 10, 5, 1.5); } },
  // Kikko: tortoise shell.
  (c) => { const s = 12; for (let j = -1; j < 7; j++) for (let i = -1; i < 6; i++) { const x = i * s * Math.sqrt(3) + (j & 1) * s * Math.sqrt(3) / 2, y = j * s * 1.5; for (const [r, w] of [[s, 1.8], [s * 0.62, 1.2]]) c.line(Array.from({ length: 7 }, (_, k) => [x + r * Math.sin(k * TAU / 6), y + r * Math.cos(k * TAU / 6)]), w); c.disc(x, y, 1.8); } },
  // Rain, as Hiroshige cut it.
  (c) => { for (let i = 0; i < 46; i++) { const x = (i * 37) % 130 - 4, y = (i * 61) % 120 - 30, l = 26 + (i * 13) % 34; c.line([[x, y], [x - l * 0.28, y + l]], 0.9 + (i % 3) * 0.35); } },
  // Cranes, wing to wing.
  (c) => { for (const [x, y, s, t] of [[30, 34, 1.15, 0.2], [72, 66, 1.15, 0.2], [82, 20, 0.72, 0.2], [18, 82, 0.72, 0.2]]) { const { g } = c; g.save(); g.translate(x, y); g.rotate(t); g.scale(s, s); for (const m of [-1, 1]) for (let k = 0; k < 7; k++) { g.save(); g.rotate(m * (0.55 + k * 0.2) - Math.PI / 2 + (m > 0 ? 0 : 0)); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(14 - k * 0.6, 0, 9.5 - k * 0.55, 1.35, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 3.6, 8.5, 0, 0, TAU); g.fill(); c.line([[0, -7], [2.5, -13], [0, -18], [2, -23]], 1.8); c.line([[0, 8], [-1, 18]], 1.1); c.line([[1, 8], [2, 18]], 1.1); g.restore(); } },
];
function paint() {
  const width = CELL * ACROSS, height = CELL * ROWS, canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, width, height); g.lineCap = g.lineJoin = 'round';
  PATTERNS.forEach((draw, i) => { g.save(); g.translate((i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 100, CELL / 100); draw(cutter(g)); g.restore(); });
  return { width, height, data: new Uint8Array(g.getImageData(0, 0, width, height).data.buffer) };
}

// ---------------------------------------------------------------- the inks
const lin = (hex) => `vec3(${[1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).toFixed(4); }).join(', ')})`;
const INK = lin('#14203a'), PAPER = lin('#f3e8cf'), PRUSSIAN = lin('#1d3f73'), AI = lin('#3f7396'), MIZU = lin('#a5c6c9');
/** Per side of the loop: three sheets a block may be printed from, [ground, pattern]. */
const SHEETS = [
  [['#24497e', '#b9d2d0'], ['#7fa9b4', '#f3e8cf'], ['#1c3663', '#7fa9b4']],
  [['#c98a2b', '#f6e3b4'], ['#5f7d4a', '#dfe0b2'], ['#e0b04c', '#8c5a22']],
  [['#b9695a', '#f7dccb'], ['#d9a08c', '#8a3f3c'], ['#73466a', '#e6bdb6']],
];

function sheet(kit, block) {
  const [h, up, across] = block.half;
  kit.box({ at: [0, 0, 0], half: [h, up, across], r: 0.012, seg: 2, part: [0, block.side, 0, 0] });
}

const LOOK = /* glsl */ `
  uniform sampler2D uPaint;
  float cutAt(float cell, vec2 uv, float soft) {
    vec2 at = vec2(mod(cell, ${ACROSS}.0), floor(cell / ${ACROSS}.0)), grid = vec2(${ACROSS}.0, ${ROWS}.0);
    #define TAP(o) texture2D(uPaint, (at + clamp(uv + (o) * soft, 0.004, 0.996)) / grid).r
    return 0.25 * (TAP(vec2(1.0, 0.4)) + TAP(vec2(-0.4, 1.0)) + TAP(vec2(-1.0, -0.4)) + TAP(vec2(0.4, -1.0)));
  }
  void inks(float side, float k, out vec3 ground, out vec3 cut_) {
    ${SHEETS.map((set, s) => `${s ? 'else ' : ''}if (side < ${s}.5) { ${set.map(([a, b], i) => `${i ? 'else ' : ''}if (k < ${i}.5) { ground = ${lin(a)}; cut_ = ${lin(b)}; }`).join(' ')} else { ground = ${lin(set[0][0])}; cut_ = ${lin(set[0][1])}; } }`).join('\n    ')}
    else { ground = ${AI}; cut_ = ${PAPER}; }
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
  Lit lookAt(BodyIn b) {
    vec3 across = 1.0 - b.travel - b.up;
    #define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
    vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox), an = abs(no);
    float id = b.block, side = b.part.y, px = length(fwidth(own)) * 0.6;
    bool lid = an.y > an.x && an.y > an.z, end = !lid && an.x > an.z;
    vec2 uv = lid ? own.xz / (2.0 * ext.xz) + 0.5 : vec2(end ? 0.5 + sign(no.x) * own.z / (2.0 * ext.z) : 0.5 - sign(no.z) * own.x / (2.0 * ext.x), 0.5 - own.y / (2.0 * ext.y));
    float key = keyTone(b.n), pick = floor(hash12(vec2(id, 6.0)) * 3.0);
    vec3 ground, cut_;
    inks(side, pick, ground, cut_);
    // The colour block was laid down a hair out of register, and wanders.
    vec2 slip = (vec2(hash12(vec2(id, 31.0)), hash12(vec2(id, 32.0))) - 0.5) * 0.022;
    vec2 at = uv + slip + 0.004 * (vec2(valueNoise(own * 7.0 + id), valueNoise(own * 7.0 + id + 9.0)) - 0.5);
    float soft = length(fwidth(uv)) * 0.25 + 0.0008;
    vec3 c;
    float ink = 0.0;
    if (lid && b.isStep > 0.5) {
      // A tread is left the paper's own, with a printed border; the glyph is the publisher's mark on it, in ink.
      c = ${PAPER};
      float rim = min(min(at.x, 1.0 - at.x), min(at.y, 1.0 - at.y)), e = soft * 4.0;
      float band = smoothstep(0.105 + e, 0.105 - e, rim), hair = smoothstep(0.006 + e, 0.006 - e, abs(rim - 0.135));
      c = mix(c, mix(ground, cut_, 0.85 * cutAt(mod(id + 4.0, 3.0) < 0.5 ? 8.0 : 4.0, fract(at * 2.0), soft * 2.0)), band);
      c = mix(c, ground, hair);
      float w = 0.7 * length(fwidth(b.box)), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.007 * (valueNoise(own * 38.0 + id) - 0.5);
      float worn = smoothstep(0.80, 0.90, valueNoise(own * vec3(40.0, 1.0, 90.0) + id));
      ink = smoothstep(w, -w, d) * (1.0 - 0.45 * worn);
    } else {
      float cell = mod(id * 5.0 + (end ? 3.0 : lid ? 7.0 : 0.0), 12.0);
      float cut = cutAt(cell, at, soft);
      // Bokashi: the ink wiped to nothing by hand across the block before it was printed.
      float wipe = smoothstep(0.0, 0.62, lid ? uv.y : uv.y + 0.03 * sin(uv.x * 9.0 + id));
      vec3 g = mix(mix(ground, ${PRUSSIAN}, 0.55), ground, wipe);
      c = mix(g, cut_, cut * (0.88 + 0.12 * wipe));
    }
    // The grain of the plank, pressed into every flat colour, and the paper's fibres that took no ink.
    vec3 grainAt = lid ? own.xzy : end ? own.zyx : own;
    float plank = valueNoise(vec3(grainAt.x * 2.2, grainAt.y * 46.0 + 3.0 * valueNoise(grainAt * 2.4 + id), id));
    float fibre = smoothstep(0.86, 0.94, valueNoise(own * vec3(80.0, 34.0, 60.0) + id * 3.0));
    c *= 0.93 + 0.13 * plank;
    c = mix(c, ${PAPER}, 0.20 * fibre);
    // Three flat tones and nothing between: the side in light, the side out of it, and the one overprinted in blue.
    float level = smoothstep(0.62, 0.66, key), low = smoothstep(0.34, 0.30, key);
    vec3 press = mix(mix(vec3(1.0), vec3(0.60, 0.66, 0.74), 1.0 - level), vec3(0.225, 0.295, 0.42), low);
    float ao = smoothstep(0.24, 0.30, neighbourShade(b.box, b.nBox));                     // a cut shadow, with an edge
    press *= mix(vec3(1.0), vec3(0.62, 0.68, 0.80), ao);
    vec3 tone = c * press;
    // The key block: a line round every face, swelling and thinning, dry in places.
    vec3 room = ext - abs(own) + an * 9.0;
    float edge = min(room.x, min(room.y, room.z)), wander = valueNoise(own * 6.0 + id * 3.0), broad = 0.015 + 0.015 * wander;
    float key_ = smoothstep(broad + px, broad - px, edge) * (1.0 - 0.5 * smoothstep(0.78, 0.92, valueNoise(own * 52.0 + id)));
    vec3 dark = ${INK} * (0.85 + 0.4 * plank);
    tone = mix(tone, dark * mix(vec3(1.0), press, 0.4), max(ink * 0.96, key_));
    tone *= 1.0 + 0.10 * b.emphasis + 0.22 * b.crest;
    // The sun: a wash of red, wiped out from where it stands, in the few flat steps a printer could manage.
    float d2 = dot(b.toLight, b.toLight);
    float reach = b.power * clamp(0.35 + 0.65 * dot(b.n, b.toLight / sqrt(d2)), 0.0, 1.0) / (0.75 + 1.3 * d2) + 0.75 * b.heat + 0.7 * (b.joint.x + b.joint.y) * exp(-3.0 * (ext.x - abs(own.x)));
    float step_ = reach * 5.0 + 0.30 * (plank - 0.5), wash = (floor(step_) + smoothstep(0.0, 0.16, fract(step_))) / 5.0;
    float take = clamp(wash, 0.0, 1.0) * (1.0 - 0.9 * max(ink, key_));
    vec3 warm = mix(tone, (c * 0.62 + 0.40) * mix(vec3(1.0, 0.72, 0.50), vec3(1.0, 0.36, 0.20), take), min(take * 1.15, 0.86));
    vec3 glow = max(warm - tone, vec3(0.0)); tone = min(tone, warm);
    doorway(b, ${lin('#c4553a')}, key, tone, glow);
    return Lit(tone, glow);
  }
`;

// ---------------------------------------------------------------- the picture behind
// The great wave, cut as a line of points (x right, y up; it stands on y = 0 and breaks to the right), and the foam along its lip.
const WAVE = [[-0.30, -0.4], [-0.30, 0.20], [-0.22, 0.30], [-0.10, 0.375], [0.03, 0.402], [0.15, 0.388], [0.245, 0.338], [0.295, 0.272], [0.300, 0.222], [0.262, 0.252], [0.205, 0.274], [0.150, 0.262], [0.118, 0.215], [0.118, 0.150], [0.150, 0.085], [0.220, 0.030], [0.34, -0.010], [0.50, -0.03], [0.50, -0.4]];
const FOAM = [[-0.10, 0.378, 15], [-0.05, 0.394, 19], [0.005, 0.404, 17], [0.055, 0.404, 23], [0.108, 0.398, 19], [0.155, 0.386, 25], [0.204, 0.362, 21], [0.243, 0.332, 26], [0.275, 0.293, 22], [0.297, 0.250, 23], [0.305, 0.210, 16], [0.268, 0.236, 14], [0.235, 0.257, 17], [0.196, 0.262, 13], [0.284, 0.186, 9], [0.314, 0.176, 8], [0.250, 0.206, 9], [0.330, 0.226, 9], [0.216, 0.228, 8]];
const v2 = ([x, y]) => `vec2(${x.toFixed(4)}, ${y.toFixed(4)})`;
const VIEW = { uWindow: { value: [1440, 900] } };   // the window in css pixels: the margin is the interface's, and measured in them
if (globalThis.window?.addEventListener) { const size = () => { VIEW.uWindow.value = [innerWidth || 1440, innerHeight || 900]; }; size(); addEventListener('resize', size); }

const AIR = /* glsl */ `
  uniform vec2 uWindow;
  float inside_(float d, float px) { return smoothstep(px, -px, d); }
  /** A crest line: swells that lean the way they run, sharp at the top. */
  float swell(float x, float t, float k) {
    float a = x + t, s = a - 0.16 * sin(a * 2.0 + 0.7);
    return pow(1.0 - abs(sin(s)), 1.35) * 0.72 + 0.20 * pow(1.0 - abs(sin(s * 2.3 + k * 2.0)), 1.6) + 0.10 * sin(x * 0.7 - t * 0.6 + k);
  }
  /** One row of sea laid over the picture: its colour, stripes that follow the wave down, scalloped foam, an ink line.
   *  crest_: the swell here; where the water is a pixel deep nothing under it is seen. */
  vec3 row_(vec3 c, vec2 p, float crest_, float base, float tall, float wide, float t, float k, vec3 body, vec3 stripe, vec3 ink, float px) {
    float h = base + tall * crest_, d = h - p.y;
    float most = 0.0140 * (0.7 + 0.35 * k);      // the largest finger of its foam
    if (p.y > base + 1.02 * tall + most + px) return c;
    float w = 0.0011 + 0.0006 * sin(p.x * 31.0 + k);
    vec3 sea = body;
    float band = sin((d * 62.0 + 1.2 * sin(p.x / wide * 1.7 + k)) * (1.0 - 0.3 * d / tall));
    sea = mix(sea, stripe, smoothstep(0.35 - px * 60.0, 0.35 + px * 60.0, band) * smoothstep(tall * 2.4, tall * 0.4, d));
    c = mix(c, sea, inside_(-d, px));
    // Foam: two courses of round fingers along the crest, only where it stands high enough to break.
    if (p.y > base + 0.34 * tall - 1.5 * most - px) for (int i = 0; i < 2; i++) {
      float pitch = (i == 0 ? 0.017 : 0.011) * (0.7 + 0.35 * k), x = p.x / pitch + float(i) * 0.5, cell = floor(x);
      for (int j = -1; j <= 1; j++) {
        float n = cell + float(j), cx = (n + 0.5 - float(i) * 0.5) * pitch, crest = swell(cx / wide, t, k);
        float r = pitch * (0.42 + 0.40 * hash12(vec2(n, k * 7.0 + float(i)))) * smoothstep(0.34, 0.66, crest);
        if (r < px) continue;
        float cy = base + tall * crest - r * (i == 0 ? 0.25 : 1.15), e = length(p - vec2(cx, cy)) - r;
        c = mix(c, ${PAPER}, inside_(e, px));
        c = mix(c, ink, inside_(abs(e) - w * 0.75, px) * step(-0.2 * r, p.y - cy + 0.4 * r));
      }
    }
    return mix(c, ink, inside_(abs(d) - w * 0.7, px) * smoothstep(0.62, 0.35, crest_));
  }
  vec3 airAt(AirIn a) {
    float vh = a.frag.y / max(a.uv.y, 1.0e-4), css = uWindow.y, px = 0.75 / vh;
    vec2 size = vec2(a.aspect, 1.0), p = vec2(a.uv.x * a.aspect, a.uv.y) - 0.5 * size;       // from the middle, the window one high
    vec3 paper = ${PAPER} * (0.955 + 0.07 * vnoise(a.frag / vh * 210.0) + 0.025 * vnoise(vec2(p.x * 40.0, p.y * 420.0)));
    vec3 ink = ${INK};
    float phone = step(uWindow.x, uWindow.y);
    // Everything is asked for from the front: the margin, then the sea's nearest row, and what stands behind is only
    // painted where it shows. (Most of the picture is water, and under the water was a sky, a mountain and a great wave.)
    vec2 margin = (phone > 0.5 ? vec2(10.0, 141.0) : vec2(20.0, 84.0)) / css, framed = p - vec2(0.0, phone * 77.0 / css);
    float out_ = max(abs(framed.x) - 0.5 * size.x + margin.x, abs(framed.y) - 0.5 * size.y + margin.y);
    if (out_ > 1.1 / css + px + 0.0007) return paper;
    vec2 sheet = p; p.y -= 0.15 * phone;       // on a phone the caption and the rail stand in the margin under the print, so the view moves up

    // ---- the sky: bare paper, a band of blue wiped down from the top, a blush low down, a few cut clouds
    float t = a.time, top = mix(0.415, 0.30, phone), wood = vnoise(vec2(p.x * 3.0 + 0.6 * vnoise(p * 4.0), p.y * 74.0));
    vec4 crest = vec4(swell(p.x / 0.060, t * 0.05, 1.0), swell(p.x / 0.105, -t * 0.065 + 2.0, 2.0), swell(p.x / 0.165, t * 0.085 + 0.6, 3.0), swell(p.x / 0.230, -t * 0.10 + 1.0, 4.0));
    vec4 depth = vec4(-0.262, -0.300, -0.372, -0.452) + vec4(0.026, 0.044, 0.062, 0.070) * crest - p.y;      // of each row, far to near, here
    vec3 c = paper;
    if (depth.w < px && depth.z < px) {
    if (depth.y < px && depth.x < px) {
    c = paper * mix(vec3(1.0), vec3(0.985, 0.955, 0.90), wood * 0.6);
    c = mix(c, ${lin('#88b0b8')} * (0.94 + 0.10 * wood), 0.92 * smoothstep(top - 0.24, top + 0.02, p.y + 0.012 * wood));
    c = mix(c, ${lin('#eeb79a')} * (0.96 + 0.06 * wood), 0.62 * smoothstep(0.17, -0.16, p.y) );
    for (int i = 0; i < 5; i++) {
      float k = float(i), y = 0.27 - 0.085 * k + 0.03 * sin(k * 5.0); if (abs(p.y - y) > 0.0225 + px) continue; float x = p.x + 0.0016 * a.time * (1.0 + 0.5 * mod(k, 2.0)) - 0.9 * sin(k * 2.7);
      x = mod(x + 1.5, 3.0) - 1.5;
      float l = 0.20 + 0.09 * sin(k * 3.1), e = length(vec2(max(abs(x) - l, 0.0), p.y - y)) - 0.0075;
      e = min(e, length(vec2(max(abs(x - 0.10) - l * 0.62, 0.0), p.y - y - 0.0150)) - 0.0075); e = min(e, length(vec2(max(abs(x + 0.13) - l * 0.42, 0.0), p.y - y + 0.0150)) - 0.0075);
      c = mix(c, mix(paper, c, 0.12), inside_(e, px) * 0.92);
    }
    // ---- Fuji: a little right of the middle, red in the early light, snow run down its gullies
    vec2 f = p - vec2(mix(0.080, 0.0, phone), -0.232);
    float side_ = abs(f.x) / mix(1.0, 0.62, phone), slope = 0.315 * exp(-side_ * 4.6) + 0.016 * exp(-side_ * 40.0) - 0.030;
    float rim = min(slope, 0.246 + 0.0045 * sin(f.x * 170.0) + 0.003 * sin(f.x * 71.0));
    float m = f.y - rim;
    if (m < px + 0.0012) {
    vec3 rock = mix(${lin('#7e9a86')}, ${lin('#c9826a')}, smoothstep(0.02, 0.15, f.y + 0.012 * wood));
    rock = mix(rock, ${lin('#8d4a48')}, smoothstep(0.13, 0.25, f.y) * 0.75) * (0.93 + 0.12 * wood);
    float gully = 0.168 + 0.026 * sin(f.x * 118.0 + 1.0) + 0.020 * sin(f.x * 53.0) + 0.012 * sin(f.x * 211.0) - side_ * 0.12;
    rock = mix(rock, paper, smoothstep(gully - px, gully + px, f.y));
    c = mix(c, rock, inside_(m, px)); c = mix(c, ink, 0.85 * inside_(abs(m) - 0.0012, px)); }
    // ---- geese, going home
    for (int i = 0; i < 7; i++) {
      float k = float(i), beat = sin(a.time * 2.6 + k * 1.3);
      vec2 q = p - vec2(mod(0.10 + a.time * 0.0052, 2.6) - 1.3 - 0.030 * abs(k - 2.0) + 0.05, 0.215 + 0.018 * (k - 2.0) + 0.004 * sin(a.time * 0.7 + k));
      float s = 0.0125; q /= s; if (max(abs(q.x) - 1.25, abs(q.y) - 1.10) > px / s) continue;
      float wing = abs(q.y - (0.55 + 0.35 * beat) * (1.0 - pow(abs(abs(q.x) - 0.62) / 0.62, 2.0)) * step(abs(q.x), 1.25)) - 0.16 * (1.0 - 0.7 * abs(q.x) / 1.25);
      c = mix(c, ink, inside_(max(wing, abs(q.x) - 1.25), px / s));
    }

    }
    // ---- the sea, row over row, and the great wave between them
    if (depth.y < px) c = row_(c, p, crest.x, -0.262, 0.026, 0.060, t * 0.05, 1.0, ${MIZU}, ${lin('#7fabb8')}, ink, px);
    c = row_(c, p, crest.y, -0.300, 0.044, 0.105, -t * 0.065 + 2.0, 2.0, ${lin('#6b9db2')}, ${lin('#3f7396')}, ink, px);
    {
      float big = mix(1.0, 0.62, phone);
      vec2 q = p - vec2(-0.5 * a.aspect + mix(0.27, 0.13, phone), -0.485);
      q /= big; q -= vec2(0.010 * sin(t * 0.42), 0.008 * sin(t * 0.42 + 1.1));
      float wpx = px / big;
      q += 0.0035 * vec2(sin(q.y * 41.0), sin(q.x * 37.0));     // round the cut corners a little, as a knife would
      if (q.x < 0.515 && q.y < 0.42) {
        const int N = ${WAVE.length};
        vec2 v[N]; ${WAVE.map((p, i) => `v[${i}] = ${v2(p)};`).join(' ')}
        float d2 = 1.0e3, sgn = 1.0; vec2 prev = v[N - 1];
        for (int i = 0; i < N; i++) {
          vec2 e = prev - v[i], w = q - v[i], o = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
          d2 = min(d2, dot(o, o));
          bvec3 k = bvec3(q.y >= v[i].y, q.y < prev.y, e.x * w.y > e.y * w.x);
          if (all(k) || all(not(k))) sgn = -sgn;
          prev = v[i];
        }
        float d = sgn * sqrt(d2) - 0.006;
        if (d < wpx + 0.0014) {
        // The back of it, deep blue; the hollow, striped, every stripe drawn up into the lip.
        vec2 hub = q - vec2(0.215, 0.150);
        float round_ = length(hub * vec2(0.92, 1.0)), turn = atan(hub.y, hub.x), lines = sin(round_ * 150.0 + 2.0 * turn);
        vec3 sea = mix(${PRUSSIAN}, ${lin('#142c56')}, smoothstep(0.0, 0.20, -d) * 0.8) * (0.93 + 0.14 * wood);
        float hollow = smoothstep(0.235, 0.215, round_);
        sea = mix(sea, mix(${MIZU}, ${lin('#5f93ab')}, smoothstep(0.10, 0.21, round_)), smoothstep(-0.15, 0.35, lines) * hollow);
        sea = mix(sea, ${lin('#6b9db2')}, smoothstep(0.55, 0.70, sin((q.y - 0.55 * q.x) * 120.0 + 5.0 * q.x)) * (1.0 - hollow) * 0.62);
        c = mix(c, sea, inside_(d, wpx)); c = mix(c, ink, inside_(abs(d) - 0.0014, wpx)); }
      }
      // The foam and the spray stand along the lip, and nowhere else.
      if (q.x > -0.18 && q.x < 0.42 && q.y > 0.09 && q.y < 0.49) {
        vec3 fm[${FOAM.length}]; ${FOAM.map(([x, y, r], i) => `fm[${i}] = vec3(${v2([x, y]).slice(5, -1)}, ${(r / 1000).toFixed(4)});`).join(' ')}
        for (int i = 0; i < ${FOAM.length}; i++) {
          float k = float(i), r = fm[i].z * (1.0 + 0.07 * sin(t * 0.9 + k * 2.1)); vec2 at = q - fm[i].xy - 0.0022 * vec2(sin(t * 0.6 + k), cos(t * 0.5 + k * 1.7));
          float l = length(at); if (l > 2.3 * r + 0.0011 + wpx) continue; float an_ = atan(at.y, at.x), scallop = r * (1.0 + 0.17 * abs(sin(an_ * 3.5 + k)));
          // Claws: three hooked fingers from every knuckle on the lip.
          float claw = 9.0; if (i > 2 && i < 13) for (int j = 0; j < 3; j++) { float an2 = -0.25 - 0.55 * float(j) + 0.06 * sin(t * 0.8 + k); vec2 dir = vec2(cos(an2), sin(an2)), to = at - dir * r * 0.9; float al = clamp(dot(to, dir) / (r * 1.15), 0.0, 1.0); vec2 bend = vec2(-dir.y, dir.x) * -0.35 * r * al * al; claw = min(claw, length(to - dir * al * r * 1.15 - bend) - r * 0.26 * (1.0 - 0.82 * al)); }
          float e = min(l - scallop, claw);
          c = mix(c, paper, inside_(e, wpx)); c = mix(c, ink, inside_(abs(e) - 0.0011, wpx) * 0.92);
          c = mix(c, ${MIZU}, inside_(abs(l - r * 0.50) - 0.0013, wpx) * step(0.1, sin(an_ + k * 1.3)));
        }
      }
      // Spray thrown ahead of it.
      if (q.x > 0.16 && q.x < 0.55 && q.y > 0.06 && q.y < 0.44) {
        for (int i = 0; i < 26; i++) { float k = float(i), life = fract(t * 0.045 + hash12(vec2(k, 3.0))); vec2 at = vec2(0.18 + 0.30 * hash12(vec2(k, 1.0)), 0.42 - 0.12 * hash12(vec2(k, 2.0))) + vec2(0.05 * life, -0.22 * life * life); float r = (0.0016 + 0.0032 * hash12(vec2(k, 5.0))) * smoothstep(1.0, 0.7, life) * smoothstep(0.0, 0.1, life); float e = length(q - at) - r; if (e > 0.0007 + wpx) continue; c = mix(c, paper, inside_(e, wpx) * step(0.0003, r)); c = mix(c, ink, inside_(abs(e) - 0.0007, wpx) * step(0.0015, r)); }
      }
    }
    }
    if (depth.w < px) c = row_(c, p, crest.z, -0.372, 0.062, 0.165, t * 0.085 + 0.6, 3.0, ${AI}, ${PRUSSIAN}, ink, px);
    c = row_(c, p, crest.w, -0.452, 0.070, 0.230, -t * 0.10 + 1.0, 4.0, ${PRUSSIAN}, ${lin('#6b9db2')}, ink, px);
    // Petals from a tree outside the picture.
    for (int i = 0; i < 12; i++) {
      float k = float(i), v = 0.012 + 0.010 * hash12(vec2(k, 8.0)), life = fract(t * v + hash12(vec2(k, 9.0)));
      vec2 at = vec2((hash12(vec2(k, 10.0)) - 0.2) * a.aspect - 0.35 * life + 0.02 * sin(t * 0.9 + k * 3.0), 0.5 - life * 1.0) - vec2(0.3 * a.aspect, 0.0);
      if (dot(p - at, p - at) > 0.00016 + 0.03 * px) continue;
      float turn = t * (0.5 + 0.5 * hash12(vec2(k, 11.0))) + k; vec2 q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (p - at) / vec2(1.0, 0.35 + 0.6 * abs(sin(turn * 0.8 + k)));
      float e = max(length(q - vec2(0.0035, 0.0)) - 0.0068, length(q + vec2(0.0035, 0.0)) - 0.0068);
      c = mix(c, ${lin('#e59d94')}, inside_(e, px)); c = mix(c, ${lin('#8a3f3c')}, 0.6 * inside_(abs(e) - 0.0005, px));
    }

    // ---- the margin: the interface's edge, and the picture's frame line, printed a little unevenly
    p = framed;
    vec2 half_ = 0.5 * size - margin, q = abs(p + 0.0007 * vec2(vnoise(p.yx * 30.0), vnoise(p * 30.0))) - half_;
    out_ = max(q.x, q.y);
    c = mix(c, paper, smoothstep(-px, px, out_));
    c = mix(c, ink, inside_(abs(out_) - 1.1 / css, px) * (0.80 + 0.2 * wood));
    return c;
  }
`;

export default {
  config: {
    PLACE: { grain: 0.004, noiseScale: 2.0, drift: [0.004, 0.004] },
    SHADING: { ambient: 0.05, fill: 0.2, mistFloor: 1.0, dimSelected: 0.22, grainAmount: 0.004, doorWidth: 0.28 },
    LANTERN: { blend: 'over', haloSize: 2.6, trailGain: 0.0 },
    DUST: { ambientCount: 1, burstCount: 1, alpha: [0.0, 0.0] },     // a print has no dust in its air
  },
  glsl: {
    air: AIR,
    // The rising sun: a flat red disc, cut round, with its bokashi.
    light: /* glsl */ `
    float lightCover(LightIn l) {
      float aa = fwidth(l.r) + 1.0e-4, on = min(l.power, 1.0);
      if (l.part < 0.5) return 0.42 * smoothstep(0.42 * min(l.power, 1.6), 0.10, l.r) * on;
      return smoothstep(0.125 + aa, 0.125 - aa, l.r) * on;
    }
    vec3 lightAt(LightIn l) {
      vec3 c = l.part < 0.5 ? mix(uAccent, vec3(1.0, 0.62, 0.42), 0.55) : uAccent * (0.95 + 0.08 * vnoise(vec2(l.uv.x * 8.0, l.uv.y * 70.0)));
      return c * lightCover(l);
    }`,
    mote: /* glsl */ `vec4 moteAt(MoteIn m) { return vec4(0.0); }`,
  },
  uniforms: VIEW,
  paint,
  body: { kind: 'mesh', mesh: sheet, round: 0.012, look: LOOK, door: 'round', echo: false },
};
