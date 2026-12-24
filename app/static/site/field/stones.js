// WORDS THAT CLOSE FROM ONE ANGLE (/me: exhibit.js). A word is cut into blocks, and each block hangs somewhere
// along the line of sight, near or far. Seen from the one right place they lie side by side and are the word;
// from anywhere else they are stones in the air. Nothing is moved to put the word together: the view turns.
// It is the homepage's impossible triangle, told in letters, and its rules hold here: no perspective, one key
// light fixed to the hall, three plain tones, nothing that depends on distance.
//
// Every block carries its share of a picture on its face, and other pictures on the face behind (`page`).
//
// WebGL 2, no library, one quad to a block. A letter is a distance field, and the fragment walks its ray through
// the slab the letter is cut from, so any letter can be cut, turned and lit without a mesh, with a clean edge.

/** exhibit.css's families for a canvas, one to a width of letter. They must be loaded before a word is laid. */
export const FACES = [62.5, 75, 87.5, 100].map((v) => `900 100px "Archivo ${v}"`);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const CAP = 192, PAD = 30, RISE = 0.69;      // a letter's height in its field, the field's margin (texels); Archivo's capitals (ems)
const GAP = 0.095, LEAD = 0.1, DEEP = 0.24;  // between letters, between lines, and how thick the stone is (letter heights)
const YAW = -27 * Math.PI / 180, PITCH = 15 * Math.PI / 180;   // the one angle
const TURN = 68 * Math.PI / 180, DIP = 24 * Math.PI / 180;     // how far the view turns from one word to the next
const SPREAD = 0.52, KEPT = 32;              // how far the blocks hang apart (stage widths); pictures held on the card at once

// ---- a little algebra: 3 by 3, by rows
const mul = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
const rx = (t, s = Math.sin(t), c = Math.cos(t)) => [1, 0, 0, 0, c, -s, 0, s, c];
const ry = (t, s = Math.sin(t), c = Math.cos(t)) => [c, 0, s, 0, 1, 0, -s, 0, c];
const rz = (t, s = Math.sin(t), c = Math.cos(t)) => [c, -s, 0, s, c, 0, 0, 0, 1];
const level = (() => { const r = mul(rx(PITCH), ry(YAW)); return rz(-Math.atan2(r[3], r[0])); })();   // the line the words stand on is kept flat
const view = (yaw, pitch) => mul(level, mul(rx(PITCH + pitch), ry(YAW + yaw)));
const REST = view(0, 0), SIGHT = [REST[6], REST[7], REST[8]];
/** What a box, half its size [x, y, z], covers on the screen: [left, foot, right, top]. */
const cover = (m, x, y, z) => { const w = Math.abs(m[0]) * x + Math.abs(m[1]) * y + Math.abs(m[2]) * z, h = Math.abs(m[3]) * x + Math.abs(m[4]) * y + Math.abs(m[5]) * z; return [w, h]; };

const VERT = `#version 300 es
uniform vec4 quad; uniform vec2 size; out vec2 p;
void main() { p = mix(quad.xy, quad.zw, vec2(gl_VertexID & 1, gl_VertexID >> 1)); gl_Position = vec4(p / size * 2. - 1., 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 p; out vec4 o;
uniform sampler2D letter, picture;
uniform mat3 turn;                 // the block, as the view has it
uniform vec2 at, field;            // its middle on the screen (px); the field's size (letter heights)
uniform vec3 above, below, stone;  // where it was cut off the blocks over and under it; its stuff's colour, linear
uniform vec4 crop; uniform vec2 from;   // where its picture lies
uniform float high, deep, pixel, own, lit, there; uniform int kind;
float hash(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
float noise(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
/** How far a point of the letter's plane is from this block, in letter heights: below 0 inside it. */
float far(vec2 q) { float d = textureLod(letter, vec2(q.x, -q.y) / field + .5, 0.).r; return max(d, max(dot(vec3(q, 1.), above), dot(vec3(q, 1.), below))); }
void main() {
  vec3 eye = vec3((p - at) / high, 0.) * turn, ray = vec3(0., 0., -1.) * turn;   // row times matrix: into the block
  float z = deep * .5 / abs(ray.z), mid = -eye.z / ray.z, t = mid - z, end = mid + z, run = length(ray.xy) + 1e-5, e = pixel / high;
  vec3 h = eye + ray * t; float d = far(h.xy), near = d, best = t; bool face = d <= 0.;
  if (!face) {
    for (int i = 0; i < 28; i++) { t += max(d, e * .25) / run; if (t > end) break; h = eye + ray * t; d = far(h.xy); if (d < near) { near = d; best = t; } if (d < e * .2) break; }
    h = eye + ray * best;
  }
  float cover = 1. - smoothstep(0., e * 1.1, near); if (cover < .004) discard;
  const vec2 s = vec2(.022, 0.);
  vec3 n = face ? vec3(0., 0., -sign(ray.z)) : vec3(normalize(vec2(far(h.xy + s) - far(h.xy - s), far(h.xy + s.yx) - far(h.xy - s.yx)) + 1e-6), 0.);
  vec3 seen = turn * n; const vec3 KEY = vec3(-.4427, .787, .4312);
  float tone = .13 + .87 * pow(max(dot(seen, KEY) * .5 + .5, 0.), 2.6), back = (h.z * sign(-ray.z) + deep * .5) / deep;   // back: 1 at the face, 0 behind
  vec2 w = face ? h.xy : vec2(h.x - h.y, h.z + h.y * .37) + 3.; vec3 body = stone; float grain = 0., shine = 0.;
  if (kind == 0) grain = (noise(w * 90. + own * 9.) - .5) * .06 + (noise(w * 14. + own * 5.) - .5) * .07 + (hash(floor(w * 420.)) - .5) * .035;                  // stone, chalk
  else if (kind == 1) { tone = .42 + .72 * tone; shine = pow(max(dot(seen, normalize(vec3(-.25, .62, .74))), 0.), 14.) * .55; body = mix(stone, stone.zyx + .12, .22 * (1. - back)); }   // jelly
  else if (kind == 2) { tone = .22 + .86 * tone; shine = pow(max(dot(seen, normalize(vec3(-.3, .75, .59))), 0.), 30.) * .16; }                                                       // plastic
  else if (kind == 3) { vec2 c = floor(w * 16.); grain = (hash(c + own * 31.) - .5) * .42 + (hash(floor(w * 8.) + own * 7.) - .5) * .16; }                                              // pixels, sixteen to a letter
  else { float ring = noise(vec2(w.x * 5. + own * 40., w.y * 60.)); grain = (ring - .5) * .2 + (noise(vec2(w.x * 2. + own * 9., w.y * 14.)) - .5) * .2; body *= mix(vec3(1.), vec3(1.04, .97, .88), ring); }   // wood
  vec3 c = body * tone * (1. + grain) + shine;
  if (face) {
    vec3 im = textureLod(picture, (vec2(h.x, -h.y) + from) * crop.zw + crop.xy, crop.w > 0. ? log2(max(1., float(textureSize(picture, 0).y) * crop.w * e)) : 0.).rgb;
    im = pow(im, vec3(2.2)) * (.93 + (kind == 3 ? 0. : grain * .5)) * (.74 + .4 * tone);
    float edge = smoothstep(0., .012, -near); c = mix(c * (1. - .22 * (1. - smoothstep(0., .03, -near))), mix(body * tone * .5, im, edge) * (1. - .2 * (1. - smoothstep(0., .03, -near))), lit);
  } else c *= (.8 + .2 * smoothstep(0., .9, back)) * (1. - .35 * (1. - smoothstep(0., .035, deep * (1. - back))));
  o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.) * cover * there;
}`;

/** Felzenszwalb and Huttenlocher's exact distance transform, a line at a time. */
function distances(f, w, h) {
  const n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), t = new Float32Array(n);
  const line = (o, step, len) => {
    for (let i = 0; i < len; i++) t[i] = f[o + i * step];
    let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9;
    for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (t[q] - t[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e9; }
    for (let q = 0, j = 0; q < len; q++) { while (z[j + 1] < q) j++; const r = v[j]; f[o + q * step] = t[r] + (q - r) * (q - r); }
  };
  for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w);
}

const got = new Map();
/** A picture, decoded, asked for once. What the page asked for before this script came (window.__film) is taken over. */
export function fetchPicture(url) {
  if (!got.has(url)) got.set(url, (window.__film?.[url] || fetch(url)).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b)).catch((e) => { got.delete(url); if (window.__film) delete window.__film[url]; throw e; }));
  return got.get(url);
}
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

/** `kind`: what the stones are made of (0 stone, 1 jelly, 2 plastic, 3 pixels, 4 wood); `colours`: theirs, as #rrggbb. Null where it cannot be drawn. */
export function createStones(canvas, { kind = 0, colours = ['#efefef'] } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const tints = colours.map(linear), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  let u = {}, blank, fields = new Map(), pictures = new Map(), seq = 0, W = 1, H = 1, dpr = 1, budget = 0, list = [];
  const self = { lost: null, wake: null };

  function start() {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn(gl.getShaderInfoLog(s)); return false; } }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
    gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); gl.uniform1i(u.letter, 0); gl.uniform1i(u.picture, 1); gl.uniform1i(u.kind, kind);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    fields = new Map(); pictures = new Map(); blank = texture(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 200, 200, 255]));
    return true;
  }
  function texture(min) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }

  // ---- letters
  const set = (family) => { pen.font = `900 ${CAP / RISE}px "Archivo ${family}"`; };
  const sizes = new Map();
  /** A letter's ink: how wide, and how far it hangs to the left, in letter heights. */
  function size(ch, family) {
    const key = family + ch; if (!sizes.has(key)) { set(family); const m = pen.measureText(ch); sizes.set(key, { left: m.actualBoundingBoxLeft / CAP, w: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / CAP }); }
    return sizes.get(key);
  }
  /** Its field. A few milliseconds of work the first time: exhibit.js asks ahead. */
  function field(ch, family) {
    const key = family + ch; if (fields.has(key)) return fields.get(key);
    const s = size(ch, family), w = Math.ceil(s.w * CAP) + 2 * PAD, h = CAP + 2 * PAD, n = w * h, k = pen.canvas; k.width = w; k.height = h; set(family);
    pen.fillText(ch, PAD + s.left * CAP, PAD + CAP); const px = pen.getImageData(0, 0, w, h).data, out = new Float32Array(n), inn = new Float32Array(n);
    for (let i = 0; i < n; i++) { const v = px[i * 4 + 3] / 255; out[i] = v >= 1 ? 0 : v <= 0 ? 1e9 : Math.max(0, 0.5 - v) ** 2; inn[i] = v <= 0 ? 0 : v >= 1 ? 1e9 : Math.max(0, v - 0.5) ** 2; }
    distances(out, w, h); distances(inn, w, h); for (let i = 0; i < n; i++) out[i] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) / CAP;
    const t = texture(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, out);
    // The ink is not quite as wide as its field's middle: `off` puts the letter's middle in the field's.
    const f = { t, w: w / CAP, h: h / CAP }; fields.set(key, f); return f;
  }

  /** A word laid out: `rows` of text one under another, for a place `shape` times as wide as high. `cuts`: blocks to a letter, or as it falls. */
  function lay(rows, shape, seed = 1, cuts = 0) {
    let r = (seed * 7919 + 11) % 2147483647; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; rnd();
    // The width of letter that fills the place best.
    const spans = (family) => rows.map((text) => { let x = 0; const letters = []; for (const ch of text) { if (ch === ' ') { x += 0.3; continue; } const s = size(ch, family); letters.push({ ch, x, w: s.w }); x += s.w + GAP; } return { letters, w: x - GAP }; });
    const tall = (lines) => { const w = Math.max(...lines.map((l) => l.w)); return lines.reduce((h, l) => h + w / l.w + LEAD, -LEAD) / w; };
    const family = [62.5, 75, 87.5, 100].map((f) => [f, Math.abs(Math.log(tall(spans(f)) * shape * 0.92))]).sort((a, b) => a[1] - b[1])[0][0];
    const lines = spans(family), wide = Math.max(...lines.map((l) => l.w)), blocks = []; let top = 0, groups = 0, no = 0;
    for (const line of lines) {
      const scale = wide / line.w, all = line.letters, parts = clamp(Math.round(line.w / 1.45), 1, all.length), runs = [];
      for (let i = 0; i < parts; i++) runs.push([Math.round((i * all.length) / parts), Math.round(((i + 1) * all.length) / parts) - 1]);
      for (const [a, b] of runs) {
        const x0 = all[a].x, w = all[b].x + all[b].w - x0, group = groups++;
        for (let i = a; i <= b; i++, no++) {
          const l = all[i], n = cuts || 1 + (rnd() > 0.25) + (rnd() > 0.72), edges = [];
          for (let j = 1; j < n; j++) edges.push([0.5 - j / n + (rnd() - 0.5) * 0.14, (rnd() - 0.5) * 0.5]);
          const plane = ([y, slope], side) => { const q = side / Math.hypot(1, slope); return [-slope * q, q, -y * q]; }, none = [0, 0, -9];
          // The upper blocks of a letter hang nearer, so no block's top hides the one above it when the word is closed.
          let off = (rnd() > 0.5 ? 1 : -1) * (0.3 + rnd() * 1.35) + (n - 1) * 0.3;
          for (let j = 0; j < n; j++) {
            blocks.push({ ch: l.ch, family, letter: no, x: (l.x + l.w / 2 - line.w / 2) * scale, y: -(top + 0.5 * scale), scale, w: l.w, above: j ? plane(edges[j - 1], 1) : none, below: edges[j] ? plane(edges[j], -1) : none, off, turn: rnd(), own: rnd(), group, gx: l.x + l.w / 2 - x0, gw: w });
            off -= rnd() * 0.8 + 0.3;
          }
        }
      }
      top += scale + LEAD;
    }
    top -= LEAD; let L = 1e9, F = 1e9, R = -1e9, T = -1e9;
    for (const b of blocks) { b.y += top / 2; const [w, h] = cover(REST, b.w / 2 * b.scale, 0.5 * b.scale, DEEP / 2), x = REST[0] * b.x + REST[1] * b.y, y = REST[3] * b.x + REST[4] * b.y; L = Math.min(L, x - w); R = Math.max(R, x + w); F = Math.min(F, y - h); T = Math.max(T, y + h); }
    return { blocks, groups, w: R - L, h: T - F, cx: (L + R) / 2, cy: (F + T) / 2, chars: [...new Set(blocks.map((b) => b.ch))], family };
  }

  // ---- pictures: decoded off the page's thread, put on the card one a frame, and taken off when they are long unseen
  function picture(url, ahead) {
    if (!url) return null; let p = pictures.get(url);
    if (!p) { p = { t: null, a: 1.5, born: 0, seen: 0, bitmap: null }; pictures.set(url, p); fetchPicture(url).then((b) => { p.bitmap = b; self.wake?.(); }, () => {}); }
    p.seen = ++seq;
    if (!p.t && p.bitmap && budget > 0) {
      budget--; p.t = texture(gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, p.bitmap); gl.generateMipmap(gl.TEXTURE_2D); p.a = p.bitmap.width / p.bitmap.height; p.born = ahead ? -1e6 : performance.now(); p.bitmap.close(); p.bitmap = null; got.delete(url);   // the card has it now
      const held = [...pictures.entries()].filter(([, q]) => q.t).sort((a, b) => a[1].seen - b[1].seen); while (held.length > KEPT) { const [k, q] = held.shift(); gl.deleteTexture(q.t); pictures.delete(k); }
    }
    return p;
  }

  Object.assign(self, {
    lay, field,
    /** The stage: its size in px, and how sharp. */
    size(w, h, sharp) { W = w; H = h; dpr = sharp; const x = Math.round(w * sharp), y = Math.round(h * sharp); if (canvas.width !== x || canvas.height !== y) { canvas.width = x; canvas.height = y; } },
    begin() { list = []; budget = 1; self.busy = false; },
    /** Pictures that will be wanted soon, put on the card while there is time: a face that turns up without its picture is a blank one. */
    ready(urls) { for (const url of urls) { const p = picture(url, true); if (!p.t && p.bitmap) self.busy = true; } },
    /** A word in its place { x, y, w, h } (px, y down). turn: how far the view is from the one angle, in words (0 is closed);
     *  tilt: the visitor's own few degrees [yaw, pitch]; faces(block, page): the letter it is on that page and its picture; page: which, turning over between two. */
    add(word, place, { turn = 0, tilt = [0, 0], page = 0, faces }) {
      const K = Math.min(place.w / word.w, place.h / word.h), m = view(turn * TURN + tilt[0], turn * DIP + tilt[1]), spread = (W / K) * SPREAD * (1 + 3.2 * Math.abs(turn) ** 3), plain = smooth(0.4, 0.8, Math.abs(turn)), there = 1 - smooth(0.46, 0.82, Math.abs(turn));   // far from the angle a block gives up its picture, then goes into the air
      if (there < 0.01) return;
      const ox = place.x + place.w / 2 - word.cx * K, oy = H - (place.y + place.h / 2) - word.cy * K, base = Math.floor(page + 1e-6), part = page - base;
      for (const b of word.blocks) {
        const v = clamp(part * 1.6 - b.turn * 0.6), f = v * v * (3 - 2 * v), over = f > 0.5, face = faces(b, base + (over ? 1 : 0)), off = b.off * spread;
        const near = faces(b, base), next = part > 0 ? faces(b, base + 1) : near, x = near.x + (next.x - near.x) * f;
        const px = x + SIGHT[0] * off, py = b.y + SIGHT[1] * off, pz = SIGHT[2] * off, cx = ox + (m[0] * px + m[1] * py + m[2] * pz) * K, cy = oy + (m[3] * px + m[4] * py + m[5] * pz) * K;
        const own = mul(m, ry((over ? f - 1 : f) * Math.PI)), [w, h] = cover(own, face.w / 2 * b.scale * K, 0.5 * b.scale * K, DEEP / 2 * K);
        if (cx + w < 0 || cx - w > W || cy + h < 0 || cy - h > H) continue;
        list.push({ b, face, own, cx, cy, w: w + 2, h: h + 2, high: b.scale * K, z: (m[6] * px + m[7] * py + m[8] * pz) * K, plain, there });
      }
    },
    draw() {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.size, W, H); gl.uniform1f(u.pixel, 1 / dpr);
      list.sort((a, b) => a.z - b.z); const now = performance.now();
      for (const { b, face, own, cx, cy, w, h, high, plain, there } of list) {
        const f = field(face.ch, face.family || b.family), p = picture(face.url), a = p ? p.a : 1, wide = face.gw; let lit = 0;
        if (p?.t) { const age = (now - p.born) / 420; lit = clamp(age) * (1 - plain); if (age < 1) self.busy = true; } else if (p?.bitmap) self.busy = true;
        const sx = a > wide ? wide / a : 1, sy = a > wide ? 1 : a / wide, c = tints[(b.group + (face.tint || 0)) % tints.length];
        gl.uniform4f(u.quad, cx - w, cy - h, cx + w, cy + h); gl.uniform2f(u.at, cx, cy); gl.uniform2f(u.field, f.w, f.h); gl.uniformMatrix3fv(u.turn, true, own);
        gl.uniform3fv(u.above, b.above); gl.uniform3fv(u.below, b.below); gl.uniform3fv(u.stone, c); gl.uniform4f(u.crop, (1 - sx) / 2, (1 - sy) / 2, sx / wide, sy); gl.uniform2f(u.from, face.gx, 0.5);
        gl.uniform1f(u.high, high); gl.uniform1f(u.deep, DEEP / b.scale); gl.uniform1f(u.own, b.own); gl.uniform1f(u.lit, lit); gl.uniform1f(u.there, there);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p?.t || blank); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      return list.length;
    },
  });
  if (!start()) return null;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); self.lost?.(true); });
  canvas.addEventListener('webglcontextrestored', () => { if (start()) self.lost?.(false); });
  return self;
}
