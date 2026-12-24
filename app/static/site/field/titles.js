// TITLES THAT ARE WINDOWS: a word as large as its place, cut out of the dark, with real pictures running past
// behind it (/me: exhibit.js). The camera starts close to a letter and draws back until the word stands; the
// pictures run through it like film and come to rest, one behind every two or three letters; a light goes
// across and leaves them in colour. WebGL 2, one triangle: the word is a texture, so its edge is sharp at any
// distance, and the pictures are the layers of another.
//
// Nothing here moves by itself for long: a page asks for frames while something is under way, and for none after.

/** exhibit.css's families for a canvas, one to a width of letter. They must be loaded before a word is laid. */
export const FACES = [62.5, 75, 87.5, 100].map((v) => `900 100px "Archivo ${v}"`);
const STRIPS = 10, LAYERS = 12, CAP = 0.69, TIGHT = 0.012;   // Archivo's capitals and exhibit.css's tracking, in ems
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2D word; uniform sampler2DArray film;
uniform vec2 size, focus, at, eye;            // the canvas; the point of the word the camera is on, and where that is seen; where it looks from
uniform vec4 box;                             // the word's texture on the page: left, top, width, height
uniform vec4 strip[${STRIPS}], run[${STRIPS}];   // left, right, top, bottom; how far it has run, its speed, its first picture, how many it may show
uniform float zoom, day, haste, taps, push, colour, solid, sweep, wide, deep, veil, layers, tall;
uniform int strips; uniform float slot[${LAYERS}]; uniform vec3 ink, light; uniform vec3 lamp;   // the pointer: where, how strong
out vec4 o;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float inside(vec2 q) { vec2 u = (q - box.xy) / box.zw; vec2 e = smoothstep(vec2(0.), vec2(.05, .12), min(u, 1. - u)); return e.x * e.y; }   // the word's glow ends before its texture does
float cut(vec2 q, float lod) { vec2 u = (q - box.xy) / box.zw; vec2 e = step(vec2(0.), u) * step(u, vec2(1.)); return textureLod(word, u, lod).r * e.x * e.y; }
/** The film behind a point of the word's plane, further back than the word, so it grows less as the camera comes near. */
vec3 behind(vec2 q, float grain, float lod, out float fast) {
  int k = 0; float best = 1e9;
  for (int i = 0; i < strips; i++) { vec4 s = strip[i]; vec2 d = max(max(s.xz - q, q - s.yw), 0.); float far = d.x + d.y * 4.; if (far < best) { best = far; k = i; } }
  vec4 s = strip[k], r = run[k]; float high = tall * (s.w - s.z), shape = (s.y - s.x) / high / 1.5;
  float v = (q.y - (s.z + s.w) * .5) / high + .5, u = (q.x - s.x) / (s.y - s.x); fast = abs(r.y); vec3 sum = vec3(0.); float n = fast > .25 ? taps : 1.;
  for (float i = 0.; i < n; i++) {
    float w = v + r.x + (n > 1. ? ((i + grain) / n - .5) * r.y * .07 : 0.), turn = floor(w), pic = mod(r.z + turn * r.w, layers);
    vec2 c = vec2(u, w - turn) - .5; c = (shape > 1. ? vec2(c.x, c.y / shape) : vec2(c.x * shape, c.y)) / push + .5;
    sum += textureLod(film, vec3(c, slot[int(pic + .5)]), lod + (n > 1. ? 1. : 0.)).rgb;
  }
  return sum / n;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), q = focus + (p - at) / zoom; float grain = rnd(p);
  float m = cut(q, 0.), soft = clamp(fwidth(m) * .75, .02, .5), on = smoothstep(.5 - soft, .5 + soft, m);
  float back = pow(zoom, .42), fast; vec2 b = focus + (p - at) / back + (eye - size * .5) * .018;
  float across = q.x + (q.y - box.y) * .32, lit = exp(-pow((across - sweep) / wide, 2.)), passed = smoothstep(wide * .4, -wide * .4, across - sweep);
  vec4 c = vec4(0.);
  if (on > 0.) {
    vec3 t = behind(b, grain, 0., fast); t = mix(t, vec3(.5), haste * .42); float l = min(dot(t, vec3(.3, .59, .11)), 1.), tone = max(colour, passed);
    // In grey while it runs, and never darker than the letter can bear: the word must be read against the dark.
    float calm = 1. / (1. + fast * .06); vec3 grey = ink * mix(.5, .2 + .8 * smoothstep(0., 1., l), calm);
    grey = mix(grey, mix(ink, vec3(.84), l), day);
    t = mix(grey, mix(t * .94 + ink * .36 * pow(1. - l, 2.5), t * .8, day), tone);
    // The word has a thickness: its near edges shade the film, the far ones catch the light.
    float up = cut(q - vec2(deep, deep * 1.3) * .45, 2.5) * .5 + cut(q - vec2(deep, deep * 1.3) * .8, 3.5) * .5, dn = cut(q + vec2(deep, deep * 1.3) * .5, 2.);
    t *= mix(.5, 1., smoothstep(.2, 1., up)); t += (ink * .26 * (1. - day) + light * lit * .9) * (1. - smoothstep(.35, .85, dn));
    t += (t * .55 + ink * .16 * (1. - day)) * lit;
    t *= 1. - .3 * haste;   // and the light comes up as it slows
    float held = solid * (1. - lamp.z * smoothstep(1., .25, length(p - lamp.xy) / (box.w * .34)));
    t = mix(t, ink, held * mix(1., passed, step(sweep, box.x + box.z * 1.6)));
    c = vec4(min(t, 1.), 1.) * on;
  }
  if (on < 1.) {
    // The sides of the letters, going back into the dark, and the light that comes out of them.
    float side = 0.; const float N = 9.;
    for (float i = 1.; i <= N; i++) { float d = (i + grain * .6) / N; vec2 g = eye + (p - eye) * (1. + d * .055 * (1. - solid)); if (cut(focus + (g - at) / zoom, 1.) > .5) { side = 1. - d * .82; break; } }
    vec3 glow = behind(b, .5, 6.5, fast); float gl = dot(glow, vec3(.333)); glow = mix(vec3(gl), glow, max(colour, passed) * .9);
    float halo = (cut(q, 5.) * .5 + cut(q + vec2(0., -box.w * .05), 6.) * .5) * inside(q);
    vec3 r = glow * (side * (.30 + .5 * lit) + (1. - side) * halo * halo * .5 * (1. - solid * .8)); r += (grain - .5) / 160.;
    float a = clamp(max(max(r.r, r.g), r.b) * 1.2 + side, 0., 1.); c = c + vec4(max(r, 0.), a) * (1. - on);
  }
  c *= smoothstep(0., 1., clamp((p.y - veil) / (size.y * .22) + step(veil, -size.y * .22), 0., 1.));
  o = c;
}`;

/**
 * @param canvas  drawn at its own CSS size, transparent
 * @param ink, light  colours, as CSS writes them
 * @param sharpest    (w, h) => the most device pixels to a CSS pixel
 */
export function createTitles(canvas, { ink = '#eee', light = '#f40', small = false, sharpest = () => 2 } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const W = small ? 600 : 960, H = small ? 400 : 640, WIDE = Math.min(small ? 2048 : 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  let program, U, lost = false, k = 1, w = 0, h = 0;
  const sets = new Map(), words = new Map();   // the pictures of the last two words, and the words cut
  const rgb = (css) => { const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); c.fillStyle = css; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
  const INK = rgb(ink), LIGHT = rgb(light);
  function build() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    program = gl.createProgram(); gl.attachShader(program, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(program, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(program); U = null;
  }
  function ready() {
    if (U) return true; if (lost) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(program), gl.getShaderInfoLog(gl.getAttachedShaders(program)[1])); lost = true; api.lost?.(true); return false; }
    U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(program, n))) });
    gl.useProgram(program); gl.uniform1i(U.word, 0); gl.uniform1i(U.film, 1); return true;
  }
  build();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; api.lost?.(true); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; sets.clear(); words.clear(); build(); api.lost?.(false); });

  /** The pictures of a word: asked for at once, sent to the GPU a few a frame. */
  function film(urls) {
    const key = urls.join(' '); let set = sets.get(key);
    if (set) { sets.delete(key); sets.set(key, set); return set; }
    for (const [old, s] of sets) { if (sets.size < 2) break; gl.deleteTexture(s.texture); s.gone = true; sets.delete(old); }
    set = { texture: gl.createTexture(), slot: new Float32Array(LAYERS).fill(-1), n: urls.length, waiting: [] }; sets.set(key, set);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, set.texture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1 + Math.floor(Math.log2(W)), gl.RGBA8, W, H, urls.length);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, e, gl.MIRRORED_REPEAT);
    urls.forEach((url, i) => picture(url).then((image) => { if (set.gone) return; set.waiting.push([i, image]); api.wake?.(); }).catch(() => {}));   // one that can't be had is left out
    return set;
  }
  function send(set, most) {
    if (!set.waiting.length || lost) return;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, set.texture);
    for (const [i, image] of set.waiting.splice(0, most)) { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, image); image.close(); set.slot[i] = i; }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  }

  /**
   * A word as the page has set it, cut out. `rows`: the text of each, where its box is from the word's left and top
   * (x, y, w, high), its size in pixels and its width, which is one of Archivo's named ones. `most`: into how many pictures at most.
   */
  function lay(rows, most = 4) {
    const key = JSON.stringify([rows, most]); let cutOut = words.get(key); if (cutOut) return cutOut;
    const w = Math.max(...rows.map((r) => r.x + r.w)), high = Math.max(...rows.map((r) => r.y + r.high)), edge = Math.round(Math.max(w * 0.03, high * 0.2));
    const c = document.createElement('canvas'), g = c.getContext('2d'), K = Math.min(WIDE / (w + 2 * edge), 2048 / (high + 2 * edge), 3), strips = [];
    c.width = Math.ceil((w + 2 * edge) * K); c.height = Math.ceil((high + 2 * edge) * K); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff';
    for (const r of rows) {
      g.font = `900 ${r.size}px "Archivo ${parseFloat(r.stretch)}", Archivo`; const n = r.text.length, set = [...r.text, ''].map((_, i) => g.measureText(r.text.slice(0, i)).width - i * TIGHT * r.size);
      const fit = r.w / set[n], left = set.map((v) => v * fit);   // one, or near it: the word ends where the page's does
      // The capitals fill their box, and are pulled as tall as it is.
      [...r.text].forEach((ch, i) => { g.setTransform(K * fit, 0, 0, (K * r.high) / (r.size * CAP), (edge + r.x + left[i]) * K, (edge + r.y + r.high) * K); g.fillText(ch, 0, -0.01 * r.size); });
      // Two or three letters to a picture, near its own shape; the seams fall between letters.
      const want = Math.max(1, Math.min(4, most, Math.round(r.w / (r.high * 1.42)))); let from = 0;
      for (let i = 1; i <= want; i++) { const to = Math.round((n * i) / want); if (to > from) strips.push([r.x + left[from], r.x + left[to], r.y, r.y + r.high]); from = to; }
    }
    const texture = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE);
    cutOut = { texture, edge, high, w, strips: strips.slice(0, STRIPS) }; words.set(key, cutOut);
    if (words.size > 6) { const [old, was] = words.entries().next().value; gl.deleteTexture(was.texture); words.delete(old); }
    return cutOut;
  }

  const api = {
    small, wake: null, lost: null, film, lay,
    resize() {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; k = Math.min(devicePixelRatio || 1, sharpest(cw, ch)); const a = Math.max(1, Math.round(cw * k)), b = Math.max(1, Math.round(ch * k));
      if (a !== w || b !== h) { w = canvas.width = a; h = canvas.height = b; }
    },
    clear() { if (!lost) { gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } },
    /**
     * One frame. `x`, `y`: the word's left and top on the canvas. `run`: how far each strip has run and how fast,
     * in pictures. `haste`: 0 to 1, how near to one light, and how dim, the pictures are held. All lengths in CSS pixels.
     */
    draw(cutOut, set, { x, y, zoom = 1, focus = [0.5, 0.5], at = null, eye = null, run, speed, push = 1, colour = 0, solid = 0, sweep = -1, haste = 0, veil = -1e5, lamp = [0, 0, 0] }) {
      if (!ready()) return false;
      if (!w) api.resize(); send(set, 2);
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cutOut.texture); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, set.texture);
      const f = [x + focus[0] * cutOut.w, y + focus[1] * cutOut.high], a = at || f, e = eye || [w / k / 2, h / k / 2], n = cutOut.strips.length;
      gl.uniform2f(U.size, w, h); gl.uniform2f(U.focus, f[0] * k, f[1] * k); gl.uniform2f(U.at, a[0] * k, a[1] * k); gl.uniform2f(U.eye, e[0] * k, e[1] * k);
      gl.uniform4f(U.box, (x - cutOut.edge) * k, (y - cutOut.edge) * k, (cutOut.w + 2 * cutOut.edge) * k, (cutOut.high + 2 * cutOut.edge) * k);
      const s = new Float32Array(STRIPS * 4), r = new Float32Array(STRIPS * 4);
      cutOut.strips.forEach((v, i) => { s.set([(x + v[0]) * k, (x + v[1]) * k, (y + v[2]) * k, (y + v[3]) * k], i * 4); r.set([run[i], speed[i], i, n], i * 4); });
      gl.uniform4fv(U['strip[0]'], s); gl.uniform4fv(U['run[0]'], r); gl.uniform1i(U.strips, n);
      // A picture that is not here yet lends its place to one that is.
      const have = [...set.slot].filter((v) => v >= 0); gl.uniform1fv(U['slot[0]'], set.slot.map((v, i) => (v >= 0 ? v : have.length ? have[i % have.length] : 0)));
      gl.uniform1f(U.haste, haste); gl.uniform1f(U.day, INK[1] < 0.5 ? 1 : 0); gl.uniform1f(U.layers, set.n); gl.uniform1f(U.tall, 1.04); gl.uniform1f(U.zoom, zoom); gl.uniform1f(U.taps, small ? 4 : 7); gl.uniform1f(U.push, push); gl.uniform1f(U.colour, colour); gl.uniform1f(U.solid, have.length ? solid : 1);
      gl.uniform1f(U.wide, cutOut.w * 0.13 * k); gl.uniform1f(U.sweep, (x + sweep * cutOut.w * 1.5) * k); gl.uniform1f(U.deep, cutOut.high * 0.022 * k); gl.uniform1f(U.veil, veil * k);
      gl.uniform3f(U.lamp, lamp[0] * k, lamp[1] * k, lamp[2]); gl.uniform3fv(U.ink, INK); gl.uniform3fv(U.light, LIGHT);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return have.length > 0;
    },
    waiting: (set) => set.waiting.length > 0,
  };
  return api;
}

const files = new Map();
/** A picture's file, asked for once. */
export function fetchPicture(url) {
  if (!files.has(url)) files.set(url, (window.__film?.[url] || fetch(url)).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))));
  return files.get(url);
}
/** The picture, decoded off the page's own thread. */
const picture = (url) => fetchPicture(url).then(createImageBitmap);
