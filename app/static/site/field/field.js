// THE FIELD: some tens of thousands of points that can be anything Jeremy has made (forms.js). It goes
// from one form to the next the way his research models make a molecule: what was there is taken
// back into noise, and the next thing is found in it. One draw call, plain WebGL 2, no library; it draws
// only while something moves or is on screen, and nothing at all without WebGL 2 (the page is whole without it).
import { form, POSE, seeded } from './forms.js';

const VERT = `#version 300 es
in vec4 aFrom, aTo, aRnd;
uniform vec2 uHalf;               // the box, in units of half its shorter side
uniform float uT, uTime, uNoise, uHold, uPx;
uniform vec2 uGrain;              // how much larger each form's points are drawn
uniform mat3 uTurnA, uTurnB; uniform vec4 uAtA, uAtB;   // xy, scale, depth of each form
uniform vec4 uPointer;            // xy, reach, strength
uniform vec2 uPulse; uniform vec3 uInk, uInkWas, uAccent; uniform float uGround;
out vec4 vInk; out float vFront, vLight;
void main() {
  // Each point sets off at its own moment.
  float t = clamp(uT * 1.45 - aRnd.w * 0.45, 0.0, 1.0), e = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  vec3 a = uTurnA * aFrom.xyz * uAtA.z, b = uTurnB * aTo.xyz * uAtB.z;
  a.z *= uAtA.w; b.z *= uAtB.w;
  vec3 p = mix(a + vec3(uAtA.xy, 0.0), b + vec3(uAtB.xy, 0.0), e);
  // Forward and back through the noise: most of it at the middle of the way.
  vec3 eps = aRnd.xyz * 2.0 - 1.0; eps = eps * (0.35 + dot(eps, eps));
  float drift = uTime * 0.35 + aRnd.w * 6.283;
  eps += 0.22 * vec3(sin(drift + eps.y * 3.0), cos(drift * 0.9 + eps.x * 3.0), sin(drift * 1.1));
  float sigma = uNoise * pow(sin(3.14159 * t), 1.5) + uHold;
  p += eps * sigma;
  // At rest a form still breathes, by less than a point's width.
  p.xy += 0.0016 * vec2(sin(drift * 2.0), cos(drift * 1.7));
  // The hand parts it.
  vec2 away = p.xy - uPointer.xy; float d = length(away);
  p.xy += away / max(d, 1e-3) * uPointer.w * exp(-d * d / (uPointer.z * uPointer.z));
  float persp = 4.0 / max(0.6, 4.0 - p.z);
  gl_Position = vec4(p.xy * persp / uHalf, 0.0, 1.0);
  float tone = mix(aFrom.w, aTo.w, e), accent = clamp(tone - 1.0, 0.0, 1.0), ink = min(tone, 1.0);
  float ring = uPulse.x * smoothstep(0.16, 0.0, abs(length(b.xy) - mod(uTime * 0.34, 1.6))) * e;
  float size = (0.75 + 0.75 * aRnd.x) * uPx * mix(uGrain.x, uGrain.y, e) * persp * mix(1.0, 1.25, accent) * (1.0 + 0.8 * ring);
  gl_PointSize = max(size, 1.0);
  float alpha = clamp((0.16 + 0.84 * ink) * min(1.0, size) * (1.0 + ring), 0.0, 1.0) * uPulse.y * mix(1.0, 0.5, min(1.0, sigma * 1.2));
  vec3 c = mix(mix(uInkWas, uInk, uGround), uAccent, accent);
  vInk = vec4(c, alpha); vFront = p.z; vLight = accent;
}`;
const FRAG = `#version 300 es
precision highp float; in vec4 vInk; in float vFront, vLight; out vec4 o;
uniform float uFade;               // how near the canvas's top and foot (px) points begin to go: so none is cut off by them
uniform vec2 uEnds; uniform sampler2D uWord; uniform vec4 uWordAt; uniform vec3 uBehind; uniform float uCross;   // a word standing in the form: its letters, where they are (px from the canvas's foot, and size), and what is behind them
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0; float a = vInk.a * smoothstep(1.0, 0.55, dot(q, q)); vec3 c = vInk.rgb;
  if (uFade > 0.0) a *= smoothstep(0.0, uFade, min(gl_FragCoord.y - uEnds.x, uEnds.y - gl_FragCoord.y));
  if (uWordAt.z > 0.0) {
    vec2 at = (gl_FragCoord.xy - uWordAt.xy) / uWordAt.zw;
    float word = at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0 ? 0.0 : texture(uWord, vec2(at.x, 1.0 - at.y)).a;
    // Behind the letters a point is hidden by them; in front it is dark on them, and the light is still the light.
    a *= mix(1.0, smoothstep(-0.02, 0.02, vFront), word);
    a *= mix(1.0, uCross, word * (1.0 - vLight));
    c = mix(c, uBehind, word * (1.0 - vLight));
  }
  o = vec4(c * a, a);
}`;

const rgb = (() => { let c; return (v) => { c ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, 1, 1); c.fillStyle = '#888'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; }; })();
const turning = (pitch, yaw) => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch); return [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]; };   // columns

const made = new Map();   // the forms, by name and count: every field on the page shares them
const pointsFor = (key, count) => { const k = `${key} ${count}`; if (!made.has(k)) made.set(k, form(key, count)); return made.get(k); };
export const coarse = () => matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;

/**
 * @param canvas  drawn at its own CSS size, transparent
 * @param opts    unit: () => the field's unit in CSS px (half the canvas's shorter side); sharpest: device pixels per
 *                CSS pixel, at most; count: points; calm: no motion (each form simply stands there); ink / accent / behind: CSS colours (behind: the ground, seen on the letters of a word()); fade: points thin out toward the canvas's top and its foot (or the line floor() draws above it), for one whose edges show
 * @returns null without WebGL 2, else { to, stand, word, hold, ink, resize, start, stop, unit, busy }
 */
export function createField(canvas, { count = coarse() ? 26000 : 64000, calm = false, ink = '#ddd', accent = '#f40', behind = '#000', fade = false, unit: unitOf = null, sharpest = () => 2 } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  let program, U, lost = false;
  const buffers = new Map(), given = new Map(), rnd = new Float32Array(count * 4);
  { const r = seeded(42); for (let i = 0; i < rnd.length; i++) rnd[i] = r(); }
  function build() {
    program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s); }
    ['aFrom', 'aTo', 'aRnd'].forEach((n, i) => gl.bindAttribLocation(program, i, n));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error('field:', gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s))); return false; }
    U = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(program, k)) });
    buffers.clear(); upload('#rnd', rnd);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  function upload(key, array) { const b = buffers.get(key) || gl.createBuffer(); buffers.set(key, b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW); return b; }
  /** A form's points on the card: made once, by name, or handed over (a word, a photograph). */
  function ready(key, points) {
    if (points) { given.set(key, points); return upload(key, points); }
    return buffers.get(key) || upload(key, given.get(key) || pointsFor(key, count));
  }
  if (!build()) return null;

  const still = () => ({ x: 0, y: 0, scale: 1 });
  let from = { key: 'noise', at: still }, to = from, queued = null, waiting = false, t = 1, span = 1.1, noise = 0.5;
  let letters = null, texture = null, wordAt = [0, 0, 0, 0], cross = 1, foot = 0;
  let clock = 0, last = 0, raf = 0, W = 1, H = 1, half = [1, 1], unit = 1, dpr = 1, alpha = 1;
  let inkNow = rgb(ink), inkWas = inkNow, hue = rgb(accent), under = rgb(behind), ground = 1, holding = 0, held = 0;
  const hand = { x: 0, y: 0, vx: 0, on: 0, tx: 0, ty: 0, leanX: 0, leanY: 0, sway: 0, swayY: 0 };

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(devicePixelRatio || 1, sharpest(W, H));
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    unit = unitOf ? unitOf() : Math.min(W, H) / 2; half = [W / 2 / unit, H / 2 / unit];
    if (letters) word(letters);
    draw();   // at once: a canvas is emptied by its new size
  }
  const pose = (f) => { const p = POSE[f.key] || (f.flat ? { flat: true } : {}); if (p.flat) return turning(0, 0); const [pitch, yaw] = p.turn || [0, 0]; return turning(pitch + hand.swayY * 0.18 + 0.03 * Math.sin(clock * 0.5), yaw + hand.sway * 0.35 + (p.spin && !calm ? clock * p.spin : 0.09 * Math.sin(clock * 0.33))); };
  const depth = (f) => ((POSE[f.key] || f).flat ? 0 : 1);
  function draw() {
    if (lost) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    for (const [i, key] of [[0, from.key], [1, to.key], [2, '#rnd']]) { gl.bindBuffer(gl.ARRAY_BUFFER, i === 2 ? buffers.get(key) : ready(key)); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); }
    const A = from.at(), B = to.at();
    gl.uniform2fv(U.uHalf, half); gl.uniform1f(U.uT, t); gl.uniform1f(U.uTime, calm ? 0 : clock); gl.uniform1f(U.uNoise, noise); gl.uniform1f(U.uHold, held * 0.9);
    // A bigger box spreads the same points further: each is drawn a little larger.
    gl.uniform1f(U.uPx, dpr * Math.min(2.6, Math.max(1.25, 1.55 * Math.sqrt((unit * unit * 0.32) / count))));
    gl.uniformMatrix3fv(U.uTurnA, false, pose(from)); gl.uniformMatrix3fv(U.uTurnB, false, pose(to));
    gl.uniform4f(U.uAtA, A.x, A.y, A.scale, depth(from)); gl.uniform4f(U.uAtB, B.x, B.y, B.scale, depth(to));
    gl.uniform4f(U.uPointer, hand.x, hand.y, 0.34, calm ? 0 : hand.on * 0.16 * (1 - (to.key === 'light' ? 1 : 0)));
    gl.uniform2f(U.uGrain, from.grain || 1, to.grain || 1); gl.uniform2f(U.uPulse, calm ? 0 : (POSE[to.key]?.pulse || 0), alpha);
    gl.uniform3fv(U.uInk, inkNow); gl.uniform3fv(U.uInkWas, inkWas); gl.uniform3fv(U.uAccent, hue); gl.uniform1f(U.uGround, ground);
    gl.uniform1f(U.uFade, fade ? canvas.height * 0.06 : 0); gl.uniform2f(U.uEnds, foot * dpr, canvas.height); gl.uniform4fv(U.uWordAt, wordAt); gl.uniform3fv(U.uBehind, under); gl.uniform1f(U.uCross, cross);
    gl.drawArrays(gl.POINTS, 0, count);
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    clock += dt;
    if (t < 1 && !waiting) { t = Math.min(1, t + (dt / span) * (queued ? 3 : 1)); if (t === 1) settle(); }
    ground = Math.min(1, ground + dt / 0.5);
    const k = 1 - Math.exp(-dt * 9);
    hand.x += (hand.tx - hand.x) * k; hand.y += (hand.ty - hand.y) * k; hand.on *= Math.exp(-dt * 1.6);
    hand.sway += (hand.leanX - hand.sway) * k * 0.35; hand.swayY += (hand.leanY - hand.swayY) * k * 0.35;
    held += (holding - held) * (1 - Math.exp(-dt * (holding ? 3 : 5.5)));
    draw();
  }
  let done = null;
  function settle() {
    from = to; const f = done; done = null; if (f) f();
    if (queued) { const q = queued; queued = null; go(...q); }
  }
  const wear = (key, o) => ({ key, at: o.at || still, flat: o.flat, grain: o.grain ?? POSE[key]?.grain });
  /** A form in its place now, nothing before it: whole, or (`t` under 1) that far out of the noise around it and `waiting` there until go() is called. */
  function stand(key, o = {}, { t: at = 1, wait = false } = {}) {
    ready(key, o.points); const f = done; done = null; queued?.[2]?.(); queued = null; f?.();
    to = wear(key, o); span = o.span ?? 1.15; noise = o.noise ?? 0.55; t = calm ? 1 : at; waiting = wait && t < 1;
    from = t < 1 ? { key: 'noise', at: to.at, grain: to.grain } : to;
    if (!raf) draw();
  }
  /** The word the form stands round (an element beside the canvas), or none: its letters hide what is behind them, and what is in front crosses them. */
  function word(el) {
    letters = el; wordAt = [0, 0, 0, 0];
    if (!el) return;
    const c = canvas.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (!b.width) return;
    cross = b.height < 80 ? 0.72 : 1;   // a small word is crossed more lightly: it has to be read
    texture ||= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, inked(el, dpr));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    wordAt = [(b.left - c.left) * dpr, (c.bottom - b.bottom) * dpr, b.width * dpr, b.height * dpr];
  }
  function go(key, o = {}, resolve) {
    if (o.points) ready(key, o.points); else ready(key);
    to = wear(key, o); waiting = false;
    span = o.span ?? 1.15; noise = o.noise ?? 0.55; done = resolve;
    if (calm) { t = 1; settle(); draw(); } else t = 0;
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = !build(); texture = null; if (!lost) { word(letters); draw(); } });
  resize();
  return {
    count, get unit() { return unit; }, get half() { return half; }, get key() { return to.key; }, get busy() { return t < 1; },
    /** Go to a form. o: at() its place ({x, y, scale}, asked every frame, in units), points, flat, span (s), noise, grain (the size of a point). Resolves when it stands. */
    to(key, o) { return new Promise((resolve) => { if (t < 1) { if (queued) queued[2]?.(); queued = [key, o, resolve]; waiting = false; } else go(key, o, resolve); }); },
    stand, word, floor(px) { foot = px; }, go() { waiting = false; },
    /** Make a form ready before it is wanted. */
    prepare: (key) => ready(key),
    /** While held, everything goes back toward noise. */
    hold(on) { holding = on && !calm ? 1 : 0; },
    ink(css, accentCss) { inkWas = inkNow.map((v, i) => inkWas[i] + (v - inkWas[i]) * ground); inkNow = rgb(css); if (accentCss) hue = rgb(accentCss); ground = calm ? 1 : 0; if (!raf) draw(); },
    alpha(v) { alpha = v; if (!raf) draw(); },
    pointer(clientX, clientY) { const r = canvas.getBoundingClientRect(), x = (clientX - r.left - W / 2) / unit, y = (H / 2 - clientY + r.top) / unit; hand.on = Math.min(1, hand.on + Math.hypot(x - hand.tx, y - hand.ty) * 1.5); hand.tx = x; hand.ty = y;
      // A form leans toward the hand: across the canvas, or across the window when the canvas is larger than what is seen.
      hand.leanX = unitOf ? (clientX / innerWidth) * 2 - 1 : x / half[0]; hand.leanY = unitOf ? (clientY / innerHeight) * 2 - 1 : -y / half[1]; },
    resize, draw,
    start() { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } else draw(); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}

/** A word on the page, drawn as it stands there: a canvas the size of its box, `k` pixels to one of the page's. */
function inked(el, k) {
  const box = el.getBoundingClientRect(), c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(box.width * k)), height: Math.max(1, Math.ceil(box.height * k)) }), g = c.getContext('2d', { willReadFrequently: true });
  g.scale(k, k);
  const WIDTH = { '62%': 'ultra-condensed', '75%': 'condensed', '100%': 'normal', '125%': 'expanded' };
  g.fillStyle = '#000'; g.textBaseline = 'alphabetic';
  const wear = (s) => {
    const width = WIDTH[s.fontStretch] || 'normal';
    g.font = `${s.fontStyle} ${s.fontWeight} ${width} ${s.fontSize} ${s.fontFamily}`;
    if ('letterSpacing' in g) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    if ('fontStretch' in g) { try { g.fontStretch = width; } catch { /* the plain width */ } }
  };
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n; (n = walk.nextNode());) {
    if (!n.data.trim()) continue;
    const s = getComputedStyle(n.parentElement); wear(s);   // a word may be larger than its neighbour
    range.selectNodeContents(n); const r = range.getBoundingClientRect(), text = s.textTransform === 'uppercase' ? n.data.toUpperCase() : n.data, m = g.measureText(text);
    // Safari's canvas knows neither the width of a face nor its spacing: the word is drawn out to the one on the page.
    const wide = Math.abs(r.width / m.width - 1) > 0.02 ? r.width / m.width : 1;
    g.save(); g.translate(r.left - box.left, r.top - box.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent); g.scale(wide, 1); g.fillText(text, 0, 0); g.restore();
  }
  return c;
}

/**
 * Points standing exactly where something on the page is: a word (its glyphs) or a photograph (its darks,
 * or its lights on a dark ground). In units of the field, about the element's own centre.
 */
export function pointsOf(el, field, { darkGround = false, tone = 1 } = {}) {
  const box = el.getBoundingClientRect(), k = Math.min(2, 1100 / box.width), photo = el instanceof HTMLImageElement;
  let c;
  if (photo) { c = Object.assign(document.createElement('canvas'), { width: Math.ceil(box.width * k), height: Math.ceil(box.height * k) }); c.getContext('2d', { willReadFrequently: true }).drawImage(el, 0, 0, c.width, c.height); } else c = inked(el, k);
  const g = c.getContext('2d');
  const d = g.getImageData(0, 0, c.width, c.height).data, cum = new Float32Array(c.width * c.height); let sum = 0;
  for (let i = 0; i < cum.length; i++) { const a = d[i * 4 + 3] / 255, l = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255; sum += photo ? (darkGround ? l : 1 - l) ** 1.6 : a; cum[i] = sum; }
  const out = new Float32Array(field.count * 4), r = seeded(9), u = field.unit * k;
  if (!sum) return out;
  for (let i = 0; i < field.count; i++) {
    const v = r() * sum; let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < v) lo = m + 1; else hi = m; }
    out[i * 4] = (lo % c.width + r() - c.width / 2) / u; out[i * 4 + 1] = (c.height / 2 - Math.floor(lo / c.width) - r()) / u; out[i * 4 + 3] = tone;
  }
  return out;
}
