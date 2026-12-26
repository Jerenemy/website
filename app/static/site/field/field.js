// THE FIELD: some tens of thousands of points that can be anything Jeremy has made (forms.js). It goes
// from one form to the next the way his research models make a molecule: what was there is taken
// back into noise, and the next thing is found in it. One draw call, plain WebGL 2, no library; it draws
// only while something moves or is on screen, and nothing at all without WebGL 2 (the page is whole without it).
import { form, POSE, seeded } from './forms.js';

const VERT = `#version 300 es
in vec4 aFrom, aTo, aRnd;
uniform vec2 uHalf, uMid;         // the canvas, and the middle of the box in it, in units of half the box's shorter side
uniform float uSoft;              // how far from its top and bottom edge the canvas fades
uniform float uT, uTime, uNoise, uHold, uPx;
uniform vec2 uGrain;              // how much larger each form's points are drawn
uniform mat3 uTurnA, uTurnB; uniform vec4 uAtA, uAtB;   // xy, scale, depth of each form
uniform vec4 uPointer;            // xy, reach, strength
uniform float uPulse; uniform vec3 uInk, uAccent;
out vec4 vInk;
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
  vec2 at = p.xy * persp + uMid;
  gl_Position = vec4(at / uHalf, 0.0, 1.0);
  float tone = mix(aFrom.w, aTo.w, e), accent = clamp(tone - 1.0, 0.0, 1.0), ink = min(tone, 1.0);
  float ring = uPulse * smoothstep(0.16, 0.0, abs(length(b.xy) - mod(uTime * 0.34, 1.6))) * e;
  float size = (0.75 + 0.75 * aRnd.x) * uPx * mix(uGrain.x, uGrain.y, e) * persp * mix(1.0, 1.25, accent) * (1.0 + 0.8 * ring);
  gl_PointSize = max(size, 1.0);
  float alpha = clamp((0.16 + 0.84 * ink) * min(1.0, size) * (1.0 + ring), 0.0, 1.0) * mix(1.0, 0.5, min(1.0, sigma * 1.2));
  if (uSoft > 0.0) alpha *= smoothstep(0.0, uSoft, uHalf.y - abs(at.y));
  vec3 c = mix(uInk, uAccent, accent);
  vInk = vec4(c, alpha);
}`;
const FRAG = `#version 300 es
precision highp float; in vec4 vInk; out vec4 o;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0; float a = vInk.a * smoothstep(1.0, 0.55, dot(q, q)); vec3 c = vInk.rgb;
  o = vec4(c * a, a);
}`;

const rgb = (() => { let c; return (v) => { c ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, 1, 1); c.fillStyle = '#888'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; }; })();
const turning = (pitch, yaw) => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch); return [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]; };   // columns

const made = new Map();   // the forms, by name and count: every field on the page shares them
const pointsFor = (key, count) => { const k = `${key} ${count}`; if (!made.has(k)) made.set(k, form(key, count)); return made.get(k); };
export const coarse = () => matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;

/**
 * @param canvas  drawn at its own CSS size, transparent
 * @param opts    count: points; calm: no motion (each form simply stands there); ink / accent: CSS colours
 *                box: () => {x, y, w, h}, where on the canvas a form stands (CSS px), if it is not all of it: the points
 *                may then leave the box, and fade before the canvas ends; each(dt): called before each frame
 * @returns null without WebGL 2, else { to, between, ready, hold, pointer, resize, start, stop }
 */
export function createField(canvas, { count = coarse() ? 26000 : 64000, calm = false, ink = '#ddd', accent = '#f40', box = null, each = null } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  let program, U, lost = false;
  const buffers = new Map(), rnd = new Float32Array(count * 4);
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
  /** A form's points on the card: made once, by name. */
  const ready = (key) => buffers.get(key) || upload(key, pointsFor(key, count));
  if (!build()) return null;

  const still = () => ({ x: 0, y: 0, scale: 1 });
  let from = { key: 'noise', at: still }, to = from, queued = null, t = 1, span = 1.1, noise = 0.5;
  let clock = 0, last = 0, raf = 0, W = 1, H = 1, half = [1, 1], mid = [0, 0], unit = 1, dpr = 1;
  const tint = rgb(ink), hue = rgb(accent); let holding = 0, held = 0;
  const hand = { x: 0, y: 0, vx: 0, on: 0, tx: 0, ty: 0, leanX: 0, leanY: 0, sway: 0, swayY: 0 };

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const b = box ? box() : { x: 0, y: 0, w: W, h: H };
    unit = Math.max(1, Math.min(b.w, b.h) / 2); half = [W / 2 / unit, H / 2 / unit]; mid = [(b.x + b.w / 2 - W / 2) / unit, (H / 2 - b.y - b.h / 2) / unit];
    draw();   // at once: a canvas is emptied by its new size
  }
  const pose = (f) => { const p = POSE[f.key] || {}; if (p.flat) return turning(0, 0); const [pitch, yaw] = p.turn || [0, 0]; return turning(pitch + hand.swayY * 0.18 + 0.03 * Math.sin(clock * 0.5), yaw + hand.sway * 0.35 + (p.spin && !calm ? clock * p.spin : 0.09 * Math.sin(clock * 0.33))); };
  const depth = (f) => (POSE[f.key]?.flat ? 0 : 1);
  function draw() {
    if (lost) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    for (const [i, key] of [[0, from.key], [1, to.key], [2, '#rnd']]) { gl.bindBuffer(gl.ARRAY_BUFFER, i === 2 ? buffers.get(key) : ready(key)); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); }
    const A = from.at(), B = to.at();
    gl.uniform2fv(U.uHalf, half); gl.uniform2fv(U.uMid, mid); gl.uniform1f(U.uSoft, box ? 0.3 : 0); gl.uniform1f(U.uT, t); gl.uniform1f(U.uTime, calm ? 0 : clock); gl.uniform1f(U.uNoise, noise); gl.uniform1f(U.uHold, held * 0.9);
    // A bigger box spreads the same points further: each is drawn a little larger.
    gl.uniform1f(U.uPx, dpr * Math.min(2.6, Math.max(1.25, 1.55 * Math.sqrt((unit * unit * 0.32) / count))));
    gl.uniformMatrix3fv(U.uTurnA, false, pose(from)); gl.uniformMatrix3fv(U.uTurnB, false, pose(to));
    gl.uniform4f(U.uAtA, A.x, A.y, A.scale, depth(from)); gl.uniform4f(U.uAtB, B.x, B.y, B.scale, depth(to));
    gl.uniform4f(U.uPointer, hand.x, hand.y, 0.34, calm ? 0 : hand.on * 0.16);
    gl.uniform2f(U.uGrain, from.grain || 1, to.grain || 1); gl.uniform1f(U.uPulse, calm ? 0 : (POSE[to.key]?.pulse || 0));
    gl.uniform3fv(U.uInk, tint); gl.uniform3fv(U.uAccent, hue);
    gl.drawArrays(gl.POINTS, 0, count);
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    clock += dt;
    if (each) each(dt);
    else if (t < 1) { t = Math.min(1, t + (dt / span) * (queued ? 3 : 1)); if (t === 1) settle(); }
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
  const wear = (key, o) => ({ key, at: o.at || still, grain: POSE[key]?.grain });
  function go(key, o = {}, resolve) {
    ready(key); to = wear(key, o);
    span = o.span ?? 1.15; noise = o.noise ?? 0.55; done = resolve;
    if (calm) { t = 1; settle(); draw(); } else t = 0;
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = !build(); if (!lost) draw(); });
  resize();
  return {
    /** Go to a form. o: at() its place ({x, y, scale}, asked every frame, in units), span (s), noise. Resolves when it stands. */
    to(key, o) { return new Promise((resolve) => { if (t < 1) { if (queued) queued[2]?.(); queued = [key, o, resolve]; } else go(key, o, resolve); }); },
    /** Stands `u` of the way from one form to another, for a page that keeps the time itself. */
    between(a, b, u, o = {}) { if (from.key !== a) from = wear(a, { at: o.from }); if (to.key !== b) to = wear(b, { at: o.to }); t = u; noise = o.noise ?? 0.55; if (!raf) draw(); },
    /** Makes a form's points ahead of time. */
    ready,
    /** While held, everything goes back toward noise. */
    hold(on) { holding = on && !calm ? 1 : 0; },
    pointer(clientX, clientY) { const r = canvas.getBoundingClientRect(), x = (clientX - r.left - W / 2) / unit - mid[0], y = (H / 2 - clientY + r.top) / unit - mid[1]; hand.on = Math.min(1, hand.on + Math.hypot(x - hand.tx, y - hand.ty) * 1.5); hand.tx = x; hand.ty = y;
      hand.leanX = x / half[0]; hand.leanY = -y / half[1]; },
    resize,
    start() { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } else draw(); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}
