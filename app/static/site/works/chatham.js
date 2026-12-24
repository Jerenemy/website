// The summer at Chatham (templates/works/chatham.html): the papers, and the curve.
//
// Prints of the photographs and scraps with words on them lie about, and tend to spell the company's name: the
// photographs make the thick strokes of its letters and the words the thin ones. The mouse blows them apart. A
// paper by itself is large, near and turning; as it finds its place it grows small and lies flat along its stroke.

const root = document.getElementById('summer'), table = document.getElementById('table'), canvas = document.getElementById('paper'), blow = document.getElementById('blow');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rand = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;

// ---- the letters ----------------------------------------------------------------------------------
// Each is drawn on a square one high, y down: thick strokes, thin strokes ([x, y] from and to), and its width.
const arc = (cx, cy, rx, ry, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const LETTERS = {
  C: { w: 0.86, thick: [arc(0.5, 0.5, 0.39, 0.41, -42, -318, 40)], thin: [] },
  H: { w: 0.92, thick: [[[0.12, 0.02], [0.12, 0.98]], [[0.8, 0.02], [0.8, 0.98]]], thin: [[[0.2, 0.5], [0.72, 0.5]]] },
  A: { w: 0.98, thick: [[[0.5, 0.03], [0.87, 0.98]]], thin: [[[0.45, 0], [0.05, 1]], [[0.2, 0.68], [0.72, 0.68]]] },
  T: { w: 0.86, thick: [[[0.43, 0.08], [0.43, 0.98]]], thin: [[[0, 0.05], [0.86, 0.05]]] },
  M: { w: 1.2, thick: [[[0.2, 0.04], [0.58, 0.92]], [[1.05, 0.02], [1.09, 0.98]]], thin: [[[0.13, 0], [0.05, 1]], [[0.6, 0.98], [0.99, 0]]] },
  F: { w: 0.72, thick: [[[0.14, 0.02], [0.14, 0.98]]], thin: [[[0.22, 0.05], [0.74, 0.05]], [[0.22, 0.49], [0.62, 0.49]]] },
};
const FINE = {   // all thin
  F: [0.5, [[0.05, 0], [0.05, 1]], [[0.05, 0.05], [0.52, 0.05]], [[0.05, 0.5], [0.42, 0.5]]], I: [0.1, [[0.05, 0], [0.05, 1]]],
  N: [0.72, [[0.05, 1], [0.05, 0]], [[0.05, 0], [0.67, 1]], [[0.67, 1], [0.67, 0]]], A: [0.8, [[0.4, 0], [0.03, 1]], [[0.4, 0], [0.77, 1]], [[0.18, 0.7], [0.62, 0.7]]],
  C: [0.78, ...arc(0.44, 0.5, 0.38, 0.47, -45, -315, 5).map((p, i, all) => [p, all[i + 1]]).slice(0, 5)], L: [0.5, [[0.05, 0], [0.05, 1]], [[0.05, 0.95], [0.5, 0.95]]],
};
const THICK = 0.235, THIN = 0.122;
/** Places on the table for a word: photographs along its thick strokes, scraps along its thin ones. */
function spell(word, x, y, h, { gap = 0.13, rows = 1, step = 0.15 } = {}) {
  const prints = [], strips = [];
  for (const ch of word) {
    const L = LETTERS[ch];
    for (const path of L.thick) {
      const at = [0]; for (let i = 1; i < path.length; i++) at.push(at[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
      const long = at.at(-1), round = path.length > 2, end = THICK * (rows > 1 ? 0.3 : 0.42), n = Math.max(2, Math.round((long - 2 * end) / step) + 1);
      for (let k = 0; k < n; k++) for (let r = 0; r < rows; r++) {
        const s = end + (long - 2 * end) * clamp((k + (r ? 0.5 : 0)) / (n - (rows > 1 ? 0.5 : 1))); let i = 1; while (at[i] < s && i < path.length - 1) i++;
        const u = (s - at[i - 1]) / (at[i] - at[i - 1]), dx = path[i][0] - path[i - 1][0], dy = path[i][1] - path[i - 1][1], l = Math.hypot(dx, dy);
        const wide = THICK * (round ? 0.62 + 0.42 * Math.sin(Math.PI * s / long) : 1), off = rows > 1 ? (r ? 1 : -1) * wide * 0.2 : 0;
        prints.push({ x: x + h * (path[i - 1][0] + dx * u - dy / l * off), y: y + h * (path[i - 1][1] + dy * u + dx / l * off), dir: Math.atan2(dy, dx), wide: h * wide * (rows > 1 ? 0.7 : 1.04) });
      }
    }
    for (const line of L.thin) strips.push(...lay(line, x, y, h, h * THIN));
    x += h * (L.w + gap);
  }
  return { prints, strips };
}
function lay([a, b], x, y, h, tall) {
  const dx = (b[0] - a[0]) * h, dy = (b[1] - a[1]) * h, l = Math.hypot(dx, dy), n = Math.max(1, Math.round(l / (tall * 5.6)));
  return Array.from({ length: n }, (_, i) => ({ x: x + a[0] * h + dx * (i + 0.5) / n, y: y + a[1] * h + dy * (i + 0.5) / n, dir: Math.atan2(dy, dx), long: l / n * 1.03, tall }));
}
const width = (word, gap) => [...word].reduce((s, c) => s + LETTERS[c].w + gap, -gap);
function fine(word, middle, y, h, gap) {
  const strips = []; let x = middle - h * ([...word].reduce((s, c) => s + FINE[c][0] + gap, -gap)) / 2;
  for (const c of word) { for (const line of FINE[c].slice(1)) strips.push(...lay(line, x, y, h, h * 0.165)); x += h * (FINE[c][0] + gap); }
  return strips;
}

// ---- the papers, drawn once each --------------------------------------------------------------------
const PAD = 26;
async function press() {
  const sheet = document.createElement('canvas'); sheet.width = 2048; sheet.height = 2560; const g = sheet.getContext('2d'), looks = [], css = getComputedStyle(root);
  let x = 0, y = 0, row = 0; const place = (w, h) => { if (x + w > sheet.width) { x = 0; y += row; row = 0; } const at = [x, y]; x += w; row = Math.max(row, h); return at; };
  for (const img of document.querySelectorAll('.photos img')) {
    await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight, k = 520 / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), e = 15, [px, py] = place(w + 2 * (e + PAD), h + 2 * (e + PAD));
    g.fillStyle = '#fdfcf9'; g.fillRect(px + PAD, py + PAD, w + 2 * e, h + 2 * e); g.imageSmoothingQuality = 'high'; g.drawImage(img, px + PAD + e, py + PAD + e, w, h);
    looks.push({ photo: true, w: w + 2 * e, h: h + 2 * e, at: [px, py, w + 2 * (e + PAD), h + 2 * (e + PAD)] });
  }
  const FONTS = ['400 46px ' + css.fontFamily, '500 42px ui-monospace, Menlo, Consolas, monospace', '400 52px Georgia, "Times New Roman", serif', '700 46px ' + css.fontFamily, 'italic 400 52px Georgia, "Times New Roman", serif'];
  x = 0; y += row; row = 0; g.textBaseline = 'middle';
  for (const [i, li] of [...document.querySelectorAll('.scrap')].entries()) {
    const text = li.textContent.trim(); g.font = FONTS[i % 5];
    const w = Math.ceil(g.measureText(text).width) + 44, h = 78, [px, py] = place(w + 2 * PAD, h + 2 * PAD), j = () => rand(-3.5, 3.5);
    g.fillStyle = css.getPropertyValue('--ink').trim(); g.beginPath();     // cut out by hand
    for (const [cx, cy] of [[0, 0], [0.4, 0], [1, 0], [1, 1], [0.6, 1], [0, 1]]) g.lineTo(px + PAD + cx * w + j(), py + PAD + cy * h + j()); g.fill();
    g.fillStyle = css.getPropertyValue('--bg').trim(); g.fillText(text, px + PAD + 22, py + PAD + h / 2 + 2);
    looks.push({ photo: false, w, h, at: [px, py, w + 2 * PAD, h + 2 * PAD] });
  }
  return { sheet, looks };
}
const VERTEX = `#version 300 es
in vec2 aP; in vec3 iAt; in vec4 iTurn; in vec2 iSize; in vec4 iUv; in vec2 iKind; uniform vec2 uTable;
out vec2 vUv; out vec3 vN; flat out vec2 vKind; out vec2 vXy;
void main() {
  float shadow = iKind.x, c = cos(iTurn.x), s = sin(iTurn.x); vec2 l = aP * iSize; vKind = iKind; vUv = mix(iUv.xy, iUv.zw, aP + 0.5);
  // A paper bends along its diagonal, then leans two ways, then turns on the table.
  float q = aP.x + aP.y * 0.6, z = iTurn.w * q * q * min(iSize.x, iSize.y); vec2 slope = 2.0 * iTurn.w * q * vec2(1.0, 0.6);
  vec3 p = vec3(l, z), n = normalize(vec3(-slope, 1.0));
  float a = cos(iTurn.y), b = sin(iTurn.y), d = cos(iTurn.z), e = sin(iTurn.z);
  p = vec3(p.x, p.y * a - p.z * b, p.y * b + p.z * a); n = vec3(n.x, n.y * a - n.z * b, n.y * b + n.z * a);
  p = vec3(p.x * d + p.z * e, p.y, -p.x * e + p.z * d); n = vec3(n.x * d + n.z * e, n.y, -n.x * e + n.z * d);
  p.xy = mat2(c, s, -s, c) * p.xy; n.xy = mat2(c, s, -s, c) * n.xy; vN = n;
  vec2 at = iAt.xy + p.xy; float high = iAt.z + p.z;
  if (shadow > 0.5) at += vec2(0.22, 0.42) * max(0.0, iAt.z) + vec2(1.0, 2.0); else { vec2 m = uTable * 0.5; at = m + (at - m) * (1.0 + high / 1500.0) + (iAt.xy - m) * 0.0; }
  vXy = at; gl_Position = vec4(at / uTable * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vN; flat in vec2 vKind; in vec2 vXy; uniform sampler2D uSheet; uniform vec3 uSun; out vec4 ink;
void main() {
  if (vKind.x > 0.5) { float a = textureLod(uSheet, vUv, vKind.y).a; ink = vec4(0.0, 0.0, 0.0, a * mix(0.34, 0.13, clamp((vKind.y - 1.5) / 3.0, 0.0, 1.0))); return; }
  vec4 c = texture(uSheet, vUv, -0.6); vec3 n = normalize(vN);
  float light = 0.62 + 0.38 * dot(n, normalize(vec3(-0.35, -0.5, 0.8))) / 0.8;
  float glow = smoothstep(130.0, 0.0, abs(vXy.x + vXy.y * 0.35 - uSun.x)) * uSun.y;
  ink = vec4(min(c.rgb * light + c.a * glow * vec3(0.13, 0.09, 0.03), vec3(c.a)), c.a);
}`;
const GRID = 6, SIZE = 15;
function painter(sheet, most) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(program, s); }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const U = Object.fromEntries(['uTable', 'uSun'].map((n) => [n, gl.getUniformLocation(program, n)])), grid = [], data = new Float32Array(most * 2 * SIZE);
  for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) grid.push((i + a) / GRID - 0.5, (j + b) / GRID - 0.5);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'aP'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  let o = 0; for (const [name, n] of [['iAt', 3], ['iTurn', 4], ['iSize', 2], ['iUv', 4], ['iKind', 2]]) { const l = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, SIZE * 4, o * 4); gl.vertexAttribDivisor(l, 1); o += n; }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return {
    size(w, h) { const k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.uTable, w, h); },
    draw(list, sun) {
      let o = 0;
      for (const a of list) {
        const k = a.size / a.look.w, [x, y, w, h] = a.look.at, lod = Math.log2(Math.max(1, 1 / k)) + 1.2 + Math.min(2.4, a.z / 70);
        for (const shadow of [1, 0]) { data.set([a.x, a.y, a.z, a.turn, a.tx, a.ty, a.bend, w * k, h * k, x / sheet.width, y / sheet.height, (x + w) / sheet.width, (y + h) / sheet.height, shadow, lod], o); o += SIZE; }
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, o)); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(U.uSun, sun[0], sun[1], 0);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, GRID * GRID * 6, list.length * 2);
    },
  };
}

// ---- the table ------------------------------------------------------------------------------------
let paint = null, papers = [], W = 0, H = 0, wide = true, shows = [], on = 0, hold = 0, halted = false, live = false, seen = false, raf = 0, last = 0, clock = 0;
const mouse = { x: -999, y: -999, vx: 0, vy: 0, when: 0 };

function measure() {
  const up = root.getBoundingClientRect().top + scrollY, tall = Math.max(620, innerHeight); wide = innerWidth > 760; W = document.documentElement.clientWidth;
  root.style.minHeight = `${tall - up}px`; table.style.setProperty('--up', `${-up}px`); table.style.setProperty('--table-w', `${W}px`); H = tall; paint.size(W, H);
  const head = root.querySelector('.head__line').getBoundingClientRect().bottom + scrollY, ridge = (wide ? 1 : 1.75) * W * 300 / 1600;
  const mark = () => {                                                        // CF, as large as there is room for
    const top = head + (wide ? 22 : 34), low = H - (wide ? 110 : 60 + ridge * 0.7), w = width('CF', 0.12), h = Math.min(low - top, W * (wide ? 0.6 : 0.86) / w), x = (W - h * w) / 2, y = top + (low - top - h) / 2;
    return spell('CF', x, y, h, { gap: 0.12, rows: 2, step: wide ? 0.082 : 0.13 });
  };
  const name = () => {                                                        // the whole name, over the mountains
    const w = width('CHATHAM', 0.11), h = Math.min((W - 110) / w, 250), all = h * 1.72, x = (W - h * w) / 2, y = Math.max(head + 30, Math.min(H - 60 - ridge * 0.93 - all, H * 0.4 - all * 0.4)), s = spell('CHATHAM', x, y, h, { gap: 0.11 });
    s.strips.push(...fine('FINANCIAL', W / 2, y + h * 1.32, h * 0.38, 0.55)); return s;
  };
  shows = wide ? [name(), mark()] : [mark()];
}
/** Give every paper its place in one of the shows; whoever is left over lies about at the foot of the page. */
function call(i, wait) {
  on = i % shows.length; const { prints, strips } = shows[on], across = (a, b) => a.x - b.x, photos = papers.filter((p) => p.look.photo).sort(across), words = papers.filter((p) => !p.look.photo);
  const give = (p, s) => { p.slot = s; p.order = s ? s.order : -1; p.pull = 0; p.free = wait(p); };
  prints.forEach((s, k) => { s.order = k; }); strips.forEach((s, k) => { s.order = 1000 + k; });
  const sorted = [...prints].sort(across), n = Math.min(sorted.length, photos.length), used = new Set();
  for (let k = 0; k < n; k++) { const p = photos[Math.floor(k * photos.length / n)], s = sorted[Math.floor(k * sorted.length / n)]; used.add(p); give(p, fit(p, s)); }
  // Each thin stroke takes the word that fills it best, the large strokes first, and not the one beside it again.
  let before = null;
  for (const s of [...strips].sort((a, b) => b.tall - a.tall || b.long - a.long)) {
    let best = null, off = 1e9; for (const p of words) if (!used.has(p)) { const d = Math.abs(Math.log((p.look.w / p.look.h) / (s.long / s.tall))) + (p.look === before ? 1 : 0); if (d < off) { off = d; best = p; } }
    if (!best) break; used.add(best); before = best.look; give(best, fit(best, s));
  }
  let spare = 0;                                                             // a dozen lie in sight, the rest wait below the edge
  for (const p of [...papers].sort((a, b) => a.seed - b.seed)) if (!used.has(p)) { const y = spare++ % 60 < (wide ? 14 : 7) ? H - rand(44, wide ? 116 : 84) : H + 130; give(p, { x: rand(wide ? 260 : 170, W - 40), y, turn: rand(-0.5, 0.5), size: p.look.photo ? p.own * 0.5 : p.own * 0.7, order: -1 }); }
  hold = wide ? (on ? 8 : 10) : 1e9;
}
function fit(p, s) {
  let turn = s.dir, size;
  if (p.look.photo) {                                                          // kept as near upright as its stroke lets it be
    const q = Math.round(turn / (Math.PI / 2)); turn -= q * Math.PI / 2; size = q % 2 ? s.wide : s.wide * p.look.w / p.look.h; turn += rand(-0.05, 0.05);
    if (p.look.w > p.look.h && q % 2) size *= 1.12;
  } else { if (Math.cos(turn) < -0.01) turn += Math.PI; size = clamp(s.long, s.tall * 0.8 * p.look.w / p.look.h, s.tall * 1.6 * p.look.w / p.look.h); turn += rand(-0.015, 0.015); }
  return { x: s.x, y: s.y, turn, size, order: s.order };
}
function strew() {
  for (const p of papers) {
    for (let k = 0; k < 40; k++) { p.x = rand(20, W - 20); p.y = rand(40, H - 30); if (!(p.x < Math.min(W, 470) && p.y < 230)) break; }
    Object.assign(p, { z: rand(0, 60), turn: rand(-0.9, 0.9), size: p.own, vx: 0, vy: 0, vz: 0, spin: 0, tx: 0, ty: 0, loose: 1 });
  }
}
function hit(p, vx, vy, force) {
  p.vx += (vx - p.vx) * force; p.vy += (vy - p.vy) * force; p.vz += (rand(260, 620) - p.vz) * force; p.spin += rand(-9, 9) * force; p.pull = 0; p.free = Math.max(p.free, rand(1.1, 2.6));
}
function burst(x, y, reach, speed) {
  for (const p of papers) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d < reach) { const f = (1 - d / reach) ** 0.6; hit(p, dx / d * speed * rand(0.5, 1.2) * f, dy / d * speed * rand(0.5, 1.2) * f, 0.4 + 0.6 * f); } }
  hold = Math.max(hold, 6);
}
function move(dt) {
  const quick = Math.hypot(mouse.vx, mouse.vy), reach = (wide ? 78 : 56) + Math.min(90, quick * 0.05), breeze = halted ? -999 : ((clock * 0.13) % 1.5 - 0.25) * W;
  for (const p of papers) {
    if (quick > 60) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy) || 1;
      if (d < reach) { const f = 1 - d / reach, v = Math.min(1500, quick); hit(p, mouse.vx / quick * v * 0.6 + dx / d * v * 0.75, mouse.vy / quick * v * 0.6 + dy / d * v * 0.75, clamp(f * 1.6) * (1 - Math.exp(-dt * 22))); }
    }
    const s = p.slot; let far = 1;
    if (p.free > 0) {
      p.free -= dt; const drag = Math.exp(-dt * 1.5); p.vx *= drag; p.vy *= drag; p.vz = p.vz * Math.exp(-dt * 2.2) + ((70 - p.z) * 2.4) * dt; p.spin *= Math.exp(-dt * 1.1);
      p.vx += Math.sin(clock * 1.3 + p.seed * 9) * 26 * dt; p.vy += Math.cos(clock * 1.1 + p.seed * 7) * 26 * dt;
      if ((p.x < 0 && p.vx < 0) || (p.x > W && p.vx > 0)) p.vx *= -0.7; if ((p.y < 0 && p.vy < 0) || (p.y > H && p.vy > 0)) p.vy *= -0.7;
    } else {
      p.pull = Math.min(1, p.pull + dt * 0.75); const k = 34 * p.pull * p.pull, c = 2 * Math.sqrt(k) * 0.92 + 0.5, dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy), curl = p.way * 9 * p.pull * (1 - p.pull);
      p.vx += (dx * k - dy * curl - p.vx * c) * dt; p.vy += (dy * k + dx * curl - p.vy * c) * dt; p.vz += (-p.z * (6 + 24 * p.pull) - p.vz * (5 + 5 * p.pull)) * dt;
      const turn = s.turn - p.turn - TAU * Math.round((s.turn - p.turn) / TAU); p.spin += (turn * k - p.spin * c) * dt; far = clamp(d / 240);
    }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.turn += p.spin * dt;
    p.loose += (far - p.loose) * (1 - Math.exp(-dt * (far > p.loose ? 5 : 6))); p.size = s.size + (Math.max(p.own, s.size) - s.size) * p.loose;
    const g = Math.exp(-(((p.x + p.y * 0.35 - breeze) / 90) ** 2)) * (1 - p.loose), lx = clamp(p.vy * 0.0016, -1, 1) + p.loose * 0.35 * Math.sin(clock * 2.1 + p.seed * 20), ly = clamp(-p.vx * 0.0016, -1, 1) + p.loose * 0.35 * Math.cos(clock * 1.7 + p.seed * 30), e = 1 - Math.exp(-dt * 9);
    p.tx += (lx + 0.25 * g - p.tx) * e; p.ty += (ly - 0.55 * g - p.ty) * e; p.bend = 0.05 + 0.22 * p.loose + 0.12 * g;
  }
  return breeze;
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.033, last ? (now - last) / 1000 : 0); last = now; if (!dt) return; clock += dt;
  if (!halted && (hold -= dt) < 0) { call(on + 1, (p) => 0.05 + 0.9 * p.x / W + rand(0, 0.25)); for (const p of papers) { p.vz = rand(120, 420); p.vx += rand(-120, 120); p.vy += rand(-160, 60); p.spin += rand(-3, 3); } }
  const breeze = move(dt);
  paint.draw([...papers].sort((a, b) => (a.z > 25 || b.z > 25 ? a.z - b.z : 0) || a.order - b.order), [breeze, 1]);
  if (now - mouse.when > 60) mouse.vx = mouse.vy = 0;
}
function settle() {
  const want = !still.matches && !!paint, run = want && seen && !document.hidden;
  if (want !== live) {
    live = want; root.classList.toggle('is-live', live); blow.hidden = !live;
    if (live) { measure(); strew(); call(0, (p) => 1.1 + 1.1 * p.x / W + rand(0, 0.4)); hold += 4; } else root.style.minHeight = '';
  }
  if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); } else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
}
async function start() {
  const { sheet, looks } = await press(), few = innerWidth <= 760, prints = looks.filter((l) => l.photo), words = looks.filter((l) => !l.photo);
  const deck = [...Array.from({ length: few ? 45 : 72 }, (_, i) => prints[i % prints.length]), ...Array.from({ length: few ? 14 : 58 }, (_, i) => words[(i * 11) % words.length])];
  papers = deck.map((look) => ({ look, own: look.photo ? (few ? 0.2 : 0.29) * look.w * rand(0.85, 1.15) : (few ? 0.34 : 0.42) * look.w, seed: Math.random(), way: Math.random() < 0.5 ? -1 : 1, slot: null, order: 0, pull: 0, free: 0 }));
  paint = painter(sheet, papers.length); if (!paint) return;
  canvas.addEventListener('webglcontextlost', () => { paint = null; settle(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; settle(); }).observe(root);
  blow.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if ('scatter' in b.dataset) burst(W / 2, H / 2, Math.hypot(W, H) * 0.7, 1300); else { halted = !halted; b.textContent = halted ? 'Go on' : 'Stop'; } });
  addEventListener('pointermove', (e) => {
    const dt = Math.max(4, e.timeStamp - mouse.when) / 1000; if (dt < 0.1) { mouse.vx = (e.pageX - mouse.x) / dt; mouse.vy = (e.pageY - mouse.y) / dt; } Object.assign(mouse, { x: e.pageX, y: e.pageY, when: e.timeStamp });
  }, { passive: true });
  root.addEventListener('pointerdown', (e) => { if (live && !e.button && !e.target.closest('a, button')) burst(e.pageX, e.pageY, wide ? 330 : 210, 1100); });
  let was = innerWidth;
  addEventListener('resize', () => { if (!live || (innerWidth === was && was <= 760)) return; was = innerWidth; measure(); call(on, () => 0); });
  still.addEventListener('change', settle); document.addEventListener('visibilitychange', settle);
}
if (root) { if (still.matches) still.addEventListener('change', () => { if (!paint) start(); }, { once: true }); else start(); }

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
