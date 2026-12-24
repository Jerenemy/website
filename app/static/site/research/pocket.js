// The Y220C pocket of p53, to turn by hand (templates/works/research.html). The surfaces are computed
// from two crystal structures in the Protein Data Bank, laid over each other: 1UOL (tyrosine 220 in
// place) and 2VUK (Y220C, with PhiKan083 bound). Each drawing state is a list item already on the page,
// with a still in it; this module puts one live drawing beside them and turns their headings into
// buttons. Without WebGL 2 the stills stay. It draws only when something has changed.
import { grab, slide } from './touch.js';
const VERT = `#version 300 es
layout(location=0) in vec3 pos; layout(location=1) in vec2 shade; layout(location=2) in vec3 nrm; layout(location=3) in float mark;
uniform mat3 turn; uniform vec3 move, eye; uniform vec2 zoom; uniform float size;
out vec3 n, at; out vec2 s; out float flag;
const vec3 PIVOT = vec3(0., -5., -12.);
void main() {
  at = turn * (pos * size + move - PIVOT) + PIVOT; n = turn * nrm; s = shade; flag = mark;
  vec3 e = at - eye;
  gl_Position = vec4(e.xy * zoom, -e.z * 1.5 - 125., -e.z);   // near 50, far 250
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 n, at; in vec2 s; in float flag;
uniform vec3 eye; uniform float molecule, healthy, seat, alpha; out vec4 o;
void main() {
  vec3 N = normalize(n), L = normalize(vec3(-.55, .75, .62)), V = normalize(eye - at);
  float open = s.x, near = s.y * 12.;
  float wrap = clamp((dot(N, L) + .35) / 1.35, 0., 1.), sky = N.y * .5 + .5;
  float spec = pow(max(dot(N, normalize(L + V)), 0.), molecule > .5 ? 60. : 16.);
  vec3 base, deep;
  if (molecule > .5) { base = mix(vec3(.12, .50, .38), vec3(.16, .36, .62), smoothstep(.4, .6, flag)); deep = base * .4; open = 1.; }
  else {
    base = mix(vec3(.93, .82, .69), vec3(.88, .50, .34), (1. - smoothstep(2.6, 5.4, near)) * (1. - healthy));
    base = mix(base, vec3(.80, .30, .22), smoothstep(.3, .7, flag) * healthy);
    deep = vec3(.36, .14, .10);
    open *= mix(1., mix(.45, 1., smoothstep(1.2, 5., near)), seat);
  }
  open = pow(open, .8);
  vec3 c = mix(deep, base, min(open * 1.15, 1.)) * (.34 * sky + .26 + .66 * wrap * mix(.5, 1., open));
  c *= mix(vec3(1.04, .95, .86), vec3(1.02, 1., .97), wrap * open);   // shade is warm
  c += (molecule > .5 ? .5 : .06) * spec * open;
  o = vec4(c, 1.) * alpha;
}`;
const NAMES = ['turn', 'move', 'eye', 'zoom', 'size', 'molecule', 'healthy', 'seat', 'alpha'];

/** pocket.bin: [uint32 length][JSON: scale, and each mesh's counts and offsets], then for each mesh its
    12-byte vertices (int16 x y z; uint8 openness; uint8 distance to the molecule, 255 = 12 Å; int8 normal;
    uint8 flag: residue 220, or a nitrogen of the molecule) and its uint16 indices. */
function read(gl, buffer) {
  const n = new DataView(buffer).getUint32(0, true), base = 4 + n;
  const { scale, meshes } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, n)));
  for (const m of Object.values(meshes)) {
    m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buffer, base + m.at, m.v * 12), gl.STATIC_DRAW);
    [[3, gl.SHORT, 0], [2, gl.UNSIGNED_BYTE, 6], [3, gl.BYTE, 8], [1, gl.UNSIGNED_BYTE, 11]].forEach(([k, type, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, type, true, 12, at); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(buffer, base + m.idx, m.i), gl.STATIC_DRAW);
  }
  return { meshes, scale };
}

function program(gl) {
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'pocket: no program');
  return p;
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ease = (t) => 1 - (1 - t) ** 3;

async function start(root) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return;
  const response = await fetch(root.dataset.pocket);
  if (!response.ok) return;
  const { meshes, scale } = read(gl, await response.arrayBuffer());
  const p = program(gl), at = Object.fromEntries(NAMES.map((name) => [name, gl.getUniformLocation(p, name)]));

  const stage = root.querySelector('.pocket__stage'), range = stage.querySelector('input'), items = [...root.querySelectorAll('[data-state]')];
  let yaw = 0, pitch = 0, healthy = 1, seat = 0, from = null, frame = 0, lost = false;
  let target = { healthy: 1, seat: 0 }, close = 1;

  function mesh(m, o) {
    gl.uniform1f(at.molecule, m === meshes.molecule ? 1 : 0); gl.uniform1f(at.healthy, m === meshes.healthy ? 1 : 0); gl.uniform1f(at.alpha, o.alpha ?? 1);
    gl.uniform3f(at.move, 0, (o.away || 0) * 9, (o.away || 0) * 22);
    gl.bindVertexArray(m.vao);
    if ((o.alpha ?? 1) < 1) { gl.colorMask(false, false, false, false); gl.drawElements(gl.TRIANGLES, m.i, gl.UNSIGNED_SHORT, 0); gl.colorMask(true, true, true, true); }   // only its nearest face shows through
    gl.drawElements(gl.TRIANGLES, m.i, gl.UNSIGNED_SHORT, 0);
  }
  function draw() {
    if (lost || !canvas.clientWidth) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; close = parseFloat(getComputedStyle(canvas).getPropertyValue('--close')) || 1; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(p);
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), f = 4.75 * Math.min(1, w / h) * close;
    gl.uniformMatrix3fv(at.turn, false, [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]);
    gl.uniform3f(at.eye, 0, -9.5 + (close - 1) * 26, 125);   // closer in, its top stays where it was
    gl.uniform2f(at.zoom, f * h / w, f); gl.uniform1f(at.size, scale); gl.uniform1f(at.seat, seat);
    if (healthy < 1) mesh(meshes.mutant, {});
    if (seat > 0.001) mesh(meshes.molecule, { alpha: Math.min(1, seat * 1.6), away: 1 - seat });
    if (healthy > 0.001) { if (healthy < 1) gl.clear(gl.DEPTH_BUFFER_BIT); mesh(meshes.healthy, { alpha: healthy }); }
  }
  const later = () => { frame ||= requestAnimationFrame(tick); };
  function tick(now) {
    frame = 0;
    if (from) {
      const t = calm.matches ? 1 : Math.min(1, (now - (from.start ??= now)) / 1100), k = ease(t);
      healthy = from.healthy + (target.healthy - from.healthy) * k; seat = from.seat + (target.seat - from.seat) * k;
      if (from.turn != null) turnTo(from.turn * (1 - k), from.pitch * (1 - k));
      if (t === 1) from = null; else later();
    }
    draw();
  }
  function turnTo(y, x = pitch) { yaw = Math.max(-1.3, Math.min(1.3, y)); pitch = Math.max(-0.45, Math.min(0.45, x)); range.value = Math.round(yaw * 180 / Math.PI); later(); }
  /** Changes the drawing to a state and turns the pocket back to the front, from where it is or from `turn`. */
  function show(state, turn = yaw, tilt = pitch) {
    target = { healthy: state === 'healthy' ? 1 : 0, seat: state === 'molecule' ? 1 : 0 };
    from = { healthy, seat, turn, pitch: tilt };
    items.forEach((item) => { const on = item.dataset.state === state; item.classList.toggle('is-on', on); item.querySelector('button').setAttribute('aria-pressed', on); });
    later();
  }

  // The headings become buttons, and the stills give way to the live drawing.
  for (const item of items) {
    const h = item.querySelector('h2'), button = document.createElement('button');
    button.type = 'button'; button.append(...h.childNodes); h.append(button);
    item.addEventListener('click', () => show(item.dataset.state));
  }
  canvas.setAttribute('aria-hidden', 'true');
  stage.prepend(canvas); stage.hidden = false; root.classList.add('is-live');

  range.addEventListener('input', () => { if (from) from.turn = null; turnTo(range.value * Math.PI / 180); });
  slide(range);
  let held = null;
  grab(canvas, {
    start: (e) => { held = { x: e.clientX, y: e.clientY, yaw, pitch }; if (from) from.turn = null; },
    move: (e) => { turnTo(held.yaw + (e.clientX - held.x) * 0.008, e.pointerType === 'touch' ? held.pitch : held.pitch + (e.clientY - held.y) * 0.006); },
  });
  canvas.addEventListener('webglcontextlost', () => { lost = true; root.classList.remove('is-live'); stage.hidden = true; });
  new ResizeObserver(later).observe(canvas);
  root.pocket = { show, turnTo };   // how the stills are taken
  show('healthy', -0.7, 0.25);
}

const root = document.querySelector('[data-pocket]');
if (root) start(root).catch((e) => console.warn('The pocket kept its stills:', e));
