// The summer at Chatham (templates/works/chatham.html): the body, the scraps, and the curve.
//
// The body is made of nine photographs and nothing else: each lies in a plane, and the body is what the planes
// enclose. Where the planes stand depends on which photograph faces you. That one is seen whole, a rectangle of
// its own proportions, because four others meet it exactly at its edges; between one and the next every plane is
// on its way, so the sides are never the same twice. Rolled over the table, it knocks the scraps of paper about,
// and so does the mouse.

const root = document.getElementById('summer'), table = document.getElementById('table'), canvas = document.getElementById('body'), grip = document.getElementById('grip'), roll = document.getElementById('roll');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const RAD = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (u) => u * u * u * (10 + u * (6 * u - 15)), step = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const toward = (yaw, pitch) => [Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD), Math.cos(yaw * RAD) * Math.cos(pitch * RAD)];
const rand = (a, b) => a + Math.random() * (b - a);

// ---- the shape ------------------------------------------------------------------------------------
// Where the photographs stand, [yaw, pitch], in the order they are turned to: far from one another, none at a pole.
const PLACES = [[0, 44], [60, 0], [120, -44], [120, 44], [180, 0], [240, -44], [240, 44], [300, 0], [0, -44]];
const FOCAL = 4.4, DEEP = 0.7, WIDE = 0.88, LEAN = 60 * RAD;       // how far off the eye is (the body is about 1); the plane in front, half its diagonal, and how the four beside it lean
const add = (a, p, b, q, c = a, r = 0) => [0, 1, 2].map((i) => a[i] * p + b[i] * q + c[i] * r), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const photos = [...document.querySelectorAll('.photos img')].slice(0, PLACES.length).map((img, i) => {
  const [yaw, pitch] = PLACES[i], n = toward(yaw, pitch), w = +img.getAttribute('width'), h = +img.getAttribute('height'), d = Math.hypot(w, h);
  return { img, yaw, pitch, n, u: [Math.cos(yaw * RAD), 0, -Math.sin(yaw * RAD)], v: [-Math.sin(yaw * RAD) * Math.sin(pitch * RAD), Math.cos(pitch * RAD), -Math.cos(yaw * RAD) * Math.sin(pitch * RAD)], w: w / d, h: h / d, face: [] };
});
let points = [], stir = 0;                         // the body's corners; how shaken it is, by rolling
/** Where all nine planes stand while photograph f is in front: { n, u, v, d } for each. */
const stands = photos.map((f) => {
  const { n: N, u: U, v: V } = f, c = Math.cos(LEAN), s = Math.sin(LEAN), spots = [];
  for (const k of [1, -1]) spots.push({ n: add(N, c, U, s * k), u: add(U, c, N, -s * k), v: V, d: c * DEEP + s * WIDE * f.w });
  for (const k of [1, -1]) spots.push({ n: add(N, c, V, s * k), u: U, v: add(V, c, N, -s * k), d: c * DEEP + s * WIDE * f.h });
  for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) spots.push({ n: unit(add(N, -0.78, U, 0.6 * x, V, 0.5 * y)), d: 0.86 });
  // Each of the others takes the spot nearest to where it stands by itself, so nothing has far to go.
  const others = photos.filter((p) => p !== f); let best = -1e9, pick = null;
  const go = (i, sum, taken) => {
    if (sum + (8 - i) <= best) return; if (i === 8) { best = sum; pick = [...taken]; return; }
    for (let k = 0; k < 8; k++) if (!taken.includes(k)) { taken.push(k); go(i + 1, sum + dot(others[i].n, spots[k].n), taken); taken.pop(); }
  };
  go(0, 0, []);
  return photos.map((p) => {
    if (p === f) return { n: N, u: U, v: V, d: DEEP };
    const spot = spots[pick[others.indexOf(p)]];
    return { u: p.u, v: p.v, ...spot };
  });
});
/** The body as it is seen from `eye`: every photograph's plane, its face, and what of it the face shows. */
function shape(eye, time) {
  const near = photos.map((p) => step(0.46, 0.965, dot(p.n, eye)) ** 1.5), all = near.reduce((a, b) => a + b, 0) || 1, loose = 1 - Math.max(...near) / all;
  for (const [k, p] of photos.entries()) {
    let n = [0, 0, 0], u = [0, 0, 0], d = 0;
    for (const [i, w] of near.entries()) if (w) { const s = stands[i][k]; n = add(n, 1, s.n, w / all); u = add(u, 1, s.u, w / all); d += s.d * w / all; }
    p.N = unit(n); p.U = unit(add(u, 1, p.N, -dot(u, p.N))); const [a, b, c] = p.N, [x, y, z] = p.U; p.V = [b * z - c * y, c * x - a * z, a * y - b * x];
    p.d = d + loose * (0.06 * Math.sin(time * 0.9 + k * 2.1) + stir * 0.1 * Math.sin(time * 5 + k * 1.7));
  }
  points = [];
  for (const p of photos) {
    // Its face: its plane, cut by the other eight. In the plane's own measure, from the point nearest the middle.
    let f = [[-2, -2], [2, -2], [2, 2], [-2, 2]];
    for (const q of photos) if (q !== p && f.length) {
      const a = dot(p.U, q.N), b = dot(p.V, q.N), c = q.d - p.d * dot(p.N, q.N), out = [];
      for (let i = 0; i < f.length; i++) {
        const s = f[i], e = f[(i + 1) % f.length], ds = s[0] * a + s[1] * b - c, de = e[0] * a + e[1] * b - c;
        if (ds <= 0) out.push(s); if ((ds < 0 && de > 0) || (ds > 0 && de < 0)) { const m = ds / (ds - de); out.push([s[0] + (e[0] - s[0]) * m, s[1] + (e[1] - s[1]) * m]); }
      }
      f = out;
    }
    p.face = f; if (f.length < 3) { p.face = []; continue; }
    const xs = f.map((c) => c[0]), ys = f.map((c) => c[1]), l = Math.min(...xs), r = Math.max(...xs), b = Math.min(...ys), t = Math.max(...ys), size = Math.max((r - l) / p.w, (t - b) / p.h) / 2;
    p.uv = f.map(([x, y]) => [0.5 + (x - (l + r) / 2) / (2 * size * p.w), 0.5 - (y - (b + t) / 2) / (2 * size * p.h)]);   // it covers its face, never stretched
    p.at = f.map(([x, y]) => add(p.N, p.d, p.U, x, p.V, y)); points.push(...p.at);
  }
}

// ---- drawing it -----------------------------------------------------------------------------------
const VERTEX = `#version 300 es
in vec3 aAt; in vec3 aFace; in vec2 aUv; uniform vec4 uTurn; uniform float uScale; out vec2 vUv; out vec3 vFace;
vec3 turn(vec3 p) { p = vec3(p.x * uTurn.x - p.z * uTurn.y, p.y, p.x * uTurn.y + p.z * uTurn.x); return vec3(p.x, p.y * uTurn.z - p.z * uTurn.w, p.y * uTurn.w + p.z * uTurn.z); }
void main() { vec3 p = turn(aAt); vFace = turn(aFace); vUv = aUv; float w = 1.0 - p.z / ${FOCAL.toFixed(2)}; gl_Position = vec4(p.xy * uScale, -p.z * 0.4 * w, w); }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vFace; uniform sampler2D uPhoto; out vec4 ink;
void main() {
  vec3 n = normalize(vFace); float light = clamp(0.5 + 0.56 * dot(n, normalize(vec3(-0.42, 0.62, 0.66))), 0.0, 1.0);
  float shade = mix(0.4 + 0.6 * light, 1.0, smoothstep(0.72, 0.96, n.z));      // the one that faces you is seen in full
  ink = vec4(texture(uPhoto, vUv).rgb * mix(vec3(0.84, 0.9, 1.0), vec3(1.0), shade) * shade, 1.0);
}`;
function painter() {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true }); if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  const U = Object.fromEntries(['uTurn', 'uScale'].map((n) => [n, gl.getUniformLocation(program, n)])), data = new Float32Array(8 * 3 * 100);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (const [name, size, at] of [['aAt', 3, 0], ['aFace', 3, 12], ['aUv', 2, 24]]) { const l = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, at); }
  const fine = gl.getExtension('EXT_texture_filter_anisotropic');
  let queue = null;
  for (const p of photos) {
    p.texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, p.texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([236, 236, 233, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    // Read off the main thread, and handed over one at a time, so the roll in does not catch.
    queue = Promise.all([queue, p.img.decode().then(() => createImageBitmap(p.img))]).then(async ([, bits]) => {
      await new Promise(requestAnimationFrame);
      gl.bindTexture(gl.TEXTURE_2D, p.texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bits); bits.close(); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }).catch(() => {});
  }
  return {
    size(px) { const k = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.height = Math.round(px * k); canvas.style.width = canvas.style.height = `${px}px`; gl.viewport(0, 0, canvas.width, canvas.height); },
    draw(yaw, pitch, scale) {
      let o = 0; const runs = [];
      for (const p of photos) {
        const from = o / 8;
        for (let i = 1; i + 1 < p.face.length; i++) for (const k of [0, i, i + 1]) { data.set(p.at[k], o); data.set(p.N, o + 3); data.set(p.uv[k], o + 6); o += 8; }
        runs.push([p, from, o / 8 - from]);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, o)); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(U.uTurn, Math.cos(yaw * RAD), Math.sin(yaw * RAD), Math.cos(pitch * RAD), Math.sin(pitch * RAD)); gl.uniform1f(U.uScale, scale);
      for (const [p, from, count] of runs) if (count) { gl.bindTexture(gl.TEXTURE_2D, p.texture); gl.drawArrays(gl.TRIANGLES, from, count); }
    },
  };
}

// ---- the table ------------------------------------------------------------------------------------
const scraps = [...document.querySelectorAll('.scrap')].filter((_, i) => innerWidth > 760 || i % 2 === 0).map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, turn: rand(-24, 24), spin: 0, z: 0, vz: 0, tilt: 0, moved: true }));
const body = { x: 0, y: 0, vx: 0, vy: 0, yaw: 0, pitch: 0 };
const GO = 1.7, ARRIVE = 2.8, REST = 2.4;                          // s from photograph to photograph; to come in; one stands
let paint = null, W = 0, H = 0, R = 200, up = 0, home = [0, 0], title = null;
let at = 0, t = 0, trip = null, held = null, loose = false, halted = false, seen = false, raf = 0, last = 0, clock = 0, outline = [];
const mouse = { x: -999, y: -999, vx: 0, vy: 0, when: 0 };

function measure(fresh) {
  const wide = innerWidth > 760, head = root.querySelector('.head').getBoundingClientRect();
  up = root.getBoundingClientRect().top + scrollY; W = document.documentElement.clientWidth;
  const top = wide ? 70 : head.bottom + scrollY + 12, screen = Math.max(620, innerHeight);
  R = Math.min(wide ? (screen - top - 30) / 2.62 : 230, W * (wide ? 0.22 : 0.37));
  home = wide ? [W * 0.67, top + (screen - top - 30) / 2] : [W * 0.5, top + R * 1.12];
  root.style.minHeight = `${(wide ? screen : home[1] + R * 1.12 + 190) - up}px`;
  table.style.setProperty('--up', `${-up}px`); table.style.setProperty('--table-w', `${W}px`); H = table.clientHeight;
  title = { r: wide ? Math.min(head.right, W * 0.36) : W, b: head.bottom + scrollY + 4 };
  paint.size(Math.round(R * 3.2)); grip.style.width = grip.style.height = `${R * 1.8}px`;
  for (const s of scraps) { const b = s.el.firstElementChild; s.w = b.offsetWidth; s.h = b.offsetHeight; }
  if (fresh) for (const s of scraps) for (let tries = 0; tries < 60; tries++) {
    s.x = rand(s.w / 2 + 10, W - s.w / 2 - 10); s.y = wide ? rand(80, H - 60) : Math.random() < 0.3 ? rand(title.b + 20, home[1] - R) : rand(home[1] + R * 0.95, H - 70); s.moved = true;   // on a phone, clear of the body's way in
    const apart = tries > 40 || scraps.every((o) => o === s || !o.set || Math.hypot((o.x - s.x) * 0.6, o.y - s.y) > (wide ? 62 : 36));
    if (apart && !(s.x - s.w / 2 < title.r && s.y < title.b + 30)) { s.set = true; break; }
  } else for (const s of scraps) { s.x = clamp(s.x, s.w / 2, W - s.w / 2); s.y = clamp(s.y, 20, H - 20); s.moved = true; }
}
/** Roll to a photograph, and to somewhere near home. */
function aim(i, seconds = GO, stay = false) {
  at = (i + photos.length) % photos.length; const p = photos[at], wide = W > 760;
  trip = { from: [body.yaw, body.pitch, body.x, body.y], to: [p.yaw + 360 * Math.round((body.yaw - p.yaw) / 360), p.pitch, stay ? body.x : home[0] + (wide ? rand(-0.05, 0.05) * W : 0), stay ? body.y : home[1] + (wide ? rand(-14, 14) : 0)], go: seconds };
  t = 0; loose = false;
}
function closest() { const eye = toward(body.yaw, body.pitch); return photos.reduce((b, p, i) => (dot(p.n, eye) > dot(photos[b].n, eye) ? i : b), 0); }
/** Move the body over the table: it rolls as far as it goes. */
function push(dx, dy) {
  const x = clamp(body.x + dx, R * 0.6, W - R * 0.6), y = clamp(body.y + dy, Math.min(R, home[1]), Math.max(home[1], H - R * 0.7));
  if (x !== body.x + dx) body.vx *= -0.5; if (y !== body.y + dy) body.vy *= -0.5;
  body.yaw -= (dx / R) * 57; body.pitch = clamp(body.pitch + (dy / R) * 57, -70, 70); body.x = x; body.y = y;
}
/** The body's outline on the table, clockwise as seen (y runs down). */
function trace(yaw, pitch) {
  const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD);
  const flat = points.map(([x, y, z]) => { const a = x * cy - z * sy, b = x * sy + z * cy, v = y * cp - b * sp, d = 1 / (1 - (y * sp + b * cp) / FOCAL); return [body.x + a * d * R, body.y - v * d * R]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => { const o = []; for (const p of list) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
  outline = [...half(flat), ...half(flat.reverse())];
}
function knock(s, nx, ny, speed, arm) {
  s.vx += nx * speed; s.vy += ny * speed; s.spin += clamp(arm * speed * 0.03, -500, 500) + rand(-0.4, 0.4) * speed;
  if (speed > 60) s.vz = Math.max(s.vz, Math.min(420, speed * 0.6)); s.moved = true;
}
function scatter(dt) {
  const reach = Math.max(...outline.map(([x, y]) => Math.hypot(x - body.x, y - body.y)));
  const quick = Math.hypot(mouse.vx, mouse.vy);
  for (const s of scraps) {
    const c = Math.cos(s.turn * RAD), n = Math.sin(s.turn * RAD), r = s.h / 2, long = Math.max(0, s.w / 2 - r);
    if (Math.hypot(s.x - body.x, s.y - body.y) < reach + s.w / 2 + r) for (const k of [-1, 0, 1]) {
      const px = s.x + c * long * k, py = s.y + n * long * k; let best = -1e9, bx = 0, by = 0;
      for (let i = 0; i < outline.length; i++) {
        const [ax, ay] = outline[i], [ex, ey] = outline[(i + 1) % outline.length], l = Math.hypot(ex - ax, ey - ay) || 1, ox = (ey - ay) / l, oy = -(ex - ax) / l, d = (px - ax) * ox + (py - ay) * oy;
        if (d > best) { best = d; bx = ox; by = oy; }
      }
      const deep = r - best; if (deep <= 0) continue;
      const want = Math.min(900, Math.max(0, body.vx * bx + body.vy * by) * 1.25 + Math.min(deep, 40) * 9), has = s.vx * bx + s.vy * by;
      s.x += bx * Math.min(deep, 16); s.y += by * Math.min(deep, 16); s.moved = true;
      if (has < want) knock(s, bx, by, want - has, k * long * (c * by - n * bx) * 0.1);
    }
    if (quick > 40) {                                              // the mouse: a finger dragged over the table
      const dx = s.x - mouse.x, dy = s.y - mouse.y, along = clamp(-(dx * c + dy * n), -long, long), ex = dx + c * along, ey = dy + n * along, d = Math.hypot(ex, ey);
      if (d < r + 16) { const l = d || 1; knock(s, 0.55 * ex / l + 0.45 * mouse.vx / quick, 0.55 * ey / l + 0.45 * mouse.vy / quick, Math.min(700, quick * 0.55) * (Math.hypot(s.vx, s.vy) > 400 ? 0.1 : 1), -along * 0.1); }
    }
    if (!s.moved && !s.vx && !s.vy) continue;
    const air = s.z > 0 || s.vz > 0, drag = Math.exp(-dt * (air ? 0.9 : 5)); s.vx *= drag; s.vy *= drag; s.spin *= drag;
    if (air) { s.vz -= 620 * dt; s.z += s.vz * dt; s.tilt += s.spin * dt * 1.4; if (s.z <= 0) { s.z = 0; s.vz = 0; } } else s.tilt *= Math.exp(-dt * 12), s.tilt = Math.abs(s.tilt) < 0.5 ? 0 : s.tilt;
    if (!air && Math.abs(s.tilt) > 180) s.tilt %= 180;
    s.x += s.vx * dt; s.y += s.vy * dt; s.turn += s.spin * dt;
    const side = Math.abs(c) * s.w / 2 + Math.abs(n) * r + 4;
    if (s.x < side || s.x > W - side) { s.vx *= -0.6; s.x = clamp(s.x, side, W - side); } if (s.y < 24 || s.y > H - 24) { s.vy *= -0.6; s.y = clamp(s.y, 24, H - 24); }
    // Nothing lies over the title or above it: a scrap is turned back at its edge.
    const tall = Math.abs(n) * s.w / 2 + Math.abs(c) * r, inX = title.r + 12 - (s.x - side), inY = title.b + 8 - (s.y - tall);
    if (inX > 0 && inY > 0) { if (inY < inX) { s.y += Math.min(inY, 14); s.vy = Math.abs(s.vy) * 0.6; } else { s.x += Math.min(inX, 14); s.vx = Math.abs(s.vx) * 0.6; } if (Math.min(inX, inY) > 0.5) s.moved = true; }
    if (s.x - side < 230 && s.y + tall > H - 52) { s.y -= Math.min(14, s.y + tall - H + 52); s.vy = -Math.abs(s.vy) * 0.6; s.moved = true; }   // nor over the buttons
    if (!air) for (const o of scraps) {                            // they do not settle in a heap
      if (o === s) continue; const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy) || 1, gap = 16 + (s.w + o.w) * 0.2 - d;
      if (gap > 0) { s.vx += (dx / d) * gap * 14 * dt * 10; s.vy += (dy / d) * gap * 14 * dt * 10; }
    }
    if (!air && Math.hypot(s.vx, s.vy) < 3) { s.vx = s.vy = s.spin = 0; }
    s.el.style.transform = `translate(${(s.x - s.w / 2).toFixed(1)}px, ${(s.y - s.h / 2).toFixed(1)}px) rotate(${s.turn.toFixed(1)}deg)${s.tilt ? ` rotateX(${(55 * Math.sin(s.tilt * RAD)).toFixed(1)}deg)` : ''}${s.z ? ` scale(${(1 + s.z / 420).toFixed(3)})` : ''}`;
    s.moved = !!s.tilt || s.z > 0;
  }
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.04, last ? (now - last) / 1000 : 0); last = now; if (!dt) return; clock += dt; t += dt;
  const was = [body.x, body.y, body.yaw, body.pitch];
  if (held) { push(held.dx, held.dy); held.dx = held.dy = 0; } else if (trip) {
    const k = ease(clamp(t / trip.go)), { from: a, to: b } = trip; body.yaw = a[0] + (b[0] - a[0]) * k; body.pitch = a[1] + (b[1] - a[1]) * k; body.x = a[2] + (b[2] - a[2]) * k; body.y = a[3] + (b[3] - a[3]) * k;
    if (t >= trip.go) { trip = null; t = 0; }
  } else if (loose) {                                              // let go of: it rolls on until it is tired
    const drag = Math.exp(-dt * 1.7); push(body.vx * dt, body.vy * dt); body.vx *= drag; body.vy *= drag;
    if (Math.hypot(body.vx, body.vy) < 70) aim(closest(), 1, true);
  } else if (!halted && t > REST) aim(at + 1);
  if (!loose) { const k = 1 - Math.exp(-dt * 18); body.vx += ((body.x - was[0]) / dt - body.vx) * k; body.vy += ((body.y - was[1]) / dt - body.vy) * k; }
  const quick = Math.hypot(body.yaw - was[2], body.pitch - was[3]) / dt; stir += (clamp(quick / 260) - stir) * (1 - Math.exp(-dt * (quick > 100 ? 6 : 1.6)));
  const rest = held || loose ? 0 : 1, yaw = body.yaw + rest * 4 * Math.sin(clock * 0.6), pitch = body.pitch + rest * 2.6 * Math.sin(clock * 0.45 + 1);
  shape(toward(yaw, pitch), clock); trace(yaw, pitch); scatter(dt);
  const px = R * 3.2; paint.draw(yaw, pitch, 1 / 1.6);
  canvas.style.transform = `translate(${(body.x - px / 2).toFixed(2)}px, ${(body.y - px / 2).toFixed(2)}px)`; grip.style.transform = `translate(${(body.x - R * 0.9).toFixed(1)}px, ${(body.y - R * 0.9).toFixed(1)}px)`;
  if (now - mouse.when > 60) mouse.vx = mouse.vy = 0;
}
function settle() {
  const live = !still.matches && !!paint, run = live && seen && !document.hidden;
  if (live !== root.classList.contains('is-live')) {
    root.classList.toggle('is-live', live); roll.hidden = !live;
    if (live) { measure(true); Object.assign(body, { x: W + R * 1.4, y: home[1], yaw: -320, pitch: -20 }); aim(0, ARRIVE); } else { root.style.minHeight = ''; for (const s of scraps) s.el.style.transform = ''; }
  }
  if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); } else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
}
if (root && photos.length === PLACES.length && !still.matches) paint = painter();
if (paint) {
  settle();
  roll.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.step) aim(at + +b.dataset.step); else { halted = !halted; b.textContent = halted ? 'Roll' : 'Stop'; }
  });
  grip.addEventListener('pointerdown', (e) => { if (e.button) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; trip = null; loose = false; t = 0; grip.classList.add('is-held'); grip.setPointerCapture(e.pointerId); });
  grip.addEventListener('pointermove', (e) => { if (held?.id !== e.pointerId) return; held.dx += e.clientX - held.x; held.dy += e.clientY - held.y; held.x = e.clientX; held.y = e.clientY; });
  const drop = (e) => { if (held?.id !== e.pointerId) return; held = null; loose = true; const v = Math.hypot(body.vx, body.vy), k = v > 1600 ? 1600 / v : 1; body.vx *= k; body.vy *= k; grip.classList.remove('is-held'); };
  grip.addEventListener('pointerup', drop); grip.addEventListener('pointercancel', drop);
  addEventListener('pointermove', (e) => {
    const x = e.pageX, y = e.pageY, dt = Math.max(4, e.timeStamp - mouse.when) / 1000;
    if (dt < 0.1) { mouse.vx = (x - mouse.x) / dt; mouse.vy = (y - mouse.y) / dt; } Object.assign(mouse, { x, y, when: e.timeStamp });
  }, { passive: true });
  let width = innerWidth;
  addEventListener('resize', () => { if (!root.classList.contains('is-live') || (innerWidth === width && width <= 760)) return; width = innerWidth; measure(); aim(at, 0.5); });
  still.addEventListener('change', settle);
  document.addEventListener('visibilitychange', settle);
  canvas.addEventListener('webglcontextlost', () => { paint = null; settle(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; settle(); }).observe(root);
}

// ---- the curve ----------------------------------------------------------------------------------
const NS = 'http://www.w3.org/2000/svg', svg = document.querySelector('#curves svg');
const TERMS = ['1Y', '2Y', '5Y', '10Y', '30Y'], WAS = [4.3, 3.7, 3.5, 3.9, 4.4], LOW = 2.5, HIGH = 5.5;
const X = (i) => 70 + i * 128, Y = (v) => 310 - ((v - LOW) / (HIGH - LOW)) * 280;
const make = (tag, attrs, parent = svg) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.append(el); return el; };
/** Through every point, no overshoot between them (monotone cubic). */
function path(v, back = false) {
  const n = v.length, x = v.map((_, i) => X(i)), y = v.map(Y), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  const at = (i) => `${x[i]} ${y[i].toFixed(2)}`, arm = (i, s) => `${x[i] + (s * 128) / 3} ${(y[i] + (s * m[i] * 128) / 3).toFixed(2)}`;
  let p = (back ? 'L' : 'M') + at(back ? n - 1 : 0);
  if (back) for (let i = n - 1; i > 0; i--) p += `C${arm(i, -1)} ${arm(i - 1, 1)} ${at(i - 1)}`;
  else for (let i = 0; i < n - 1; i++) p += `C${arm(i, 1)} ${arm(i + 1, -1)} ${at(i + 1)}`;
  return p;
}
if (svg) {
  const now = [4.0, 3.8, 3.9, 4.35, 4.7];
  for (const v of [3, 4, 5]) { make('line', { class: 'grid', x1: 40, x2: 620, y1: Y(v), y2: Y(v) }); make('text', { x: 0, y: Y(v) + 4 }).textContent = `${v}%`; }
  TERMS.forEach((t, i) => { make('text', { x: X(i), y: 345, 'text-anchor': 'middle' }).textContent = t; });
  const between = make('path', { class: 'between' });
  make('path', { class: 'was', d: path(WAS) });
  const line = make('path', { class: 'now' });
  const knots = now.map((_, i) => {
    const g = make('g', { class: 'knot', tabindex: 0, role: 'slider', 'aria-label': `${TERMS[i]} rate`, 'aria-orientation': 'vertical', 'aria-valuemin': LOW, 'aria-valuemax': HIGH });
    make('circle', { class: 'hit', r: 26 }, g); make('circle', { class: 'dot', r: 6 }, g); make('text', { y: -18 }, g);
    const set = (v) => { now[i] = Math.min(HIGH, Math.max(LOW, v)); draw(); };
    const drag = (e) => { const r = svg.getBoundingClientRect(); set(LOW + ((310 - ((e.clientY - r.top) / r.height) * 360) / 280) * (HIGH - LOW)); };
    g.addEventListener('pointerdown', (e) => { g.setPointerCapture(e.pointerId); g.classList.add('is-held'); drag(e); });
    g.addEventListener('pointermove', (e) => { if (g.classList.contains('is-held')) drag(e); });
    for (const end of ['pointerup', 'pointercancel']) g.addEventListener(end, () => g.classList.remove('is-held'));
    g.addEventListener('keydown', (e) => {
      const by = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
      if (by) { e.preventDefault(); set(now[i] + by); }
    });
    return g;
  });
  function draw() {
    line.setAttribute('d', path(now)); between.setAttribute('d', `${path(now)}${path(WAS, true)}Z`);
    knots.forEach((g, i) => {
      g.setAttribute('transform', `translate(${X(i)} ${Y(now[i])})`);
      g.setAttribute('aria-valuenow', now[i].toFixed(2)); g.setAttribute('aria-valuetext', `${now[i].toFixed(2)} percent`);
      g.lastChild.textContent = `${now[i].toFixed(2)}%`;
    });
  }
  draw();
}
