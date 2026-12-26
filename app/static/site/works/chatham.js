// The summer at Chatham (templates/works/chatham.html): the papers, and the curve.
//
// Nine photographs and twenty-eight scraps with words on them, each there once, tend to spell the company's name.
// They do it as paper can: a sheet lying flat tips up about its long side until it stands on its edge, and from above
// it is only a line. Standing, it can bend, and is a curve. The mouse knocks them down, and they lie flat and come
// near to be looked at before they go back. On a phone a finger drawn sideways does what the mouse does, a tap drops
// them, and a tap on a photograph brings it up close.

const root = document.getElementById('summer'), table = document.getElementById('table'), canvas = document.getElementById('paper'), blow = document.getElementById('blow');
const still = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(hover: none)'), next = blow?.querySelector('[data-look]');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rand = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, step = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the letters ----------------------------------------------------------------------------------
// Each is drawn one high, y down: its width, its thick strokes and its thin ones, every stroke a path for one paper.
const arc = (cx, cy, rx, ry, from, to, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const LETTERS = {
  C: [0.8, [arc(0.46, 0.5, 0.46, 0.5, -42, -318)], []],
  H: [0.7, [[[0, 0], [0, 1]], [[0.7, 0], [0.7, 1]]], [[[0, 0.49], [0.7, 0.49]]]],
  A: [0.86, [[[0.43, 0], [0.86, 1]]], [[[0, 1], [0.43, 0]], [[0.14, 0.67], [0.72, 0.67]]]],
  T: [0.76, [[[0.38, 0], [0.38, 1]]], [[[0, 0], [0.76, 0]]]],
  M: [0.94, [[[0.88, 0], [0.94, 1]]], [[[0, 1], [0.06, 0]], [[0.06, 0], [0.47, 0.94]], [[0.47, 0.94], [0.88, 0]]]],
  F: [0.5, [], [[[0, 1], [0, 0], [0.5, 0]], [[0, 0.48], [0.42, 0.48]]]],
  I: [0, [], [[[0, 1], [0, 0]]]], N: [0.7, [], [[[0, 1], [0, 0]], [[0, 0], [0.7, 1]], [[0.7, 1], [0.7, 0]]]],
  a: [0.8, [], [[[0, 1], [0.4, 0]], [[0.4, 0], [0.8, 1]], [[0.13, 0.67], [0.67, 0.67]]]],
  c: [0.78, [], [arc(0.46, 0.5, 0.46, 0.5, -45, -315)]], L: [0.48, [], [[[0, 0], [0, 1], [0.48, 1]]]],
};
const PARTS = 64;       // how many pieces a paper's length bends in
/** A place for one paper: its middle, which way it runs, how each part of it turns from that, and how thick its edge is. */
function place(path, x, y, h, wide) {
  const pts = path.map(([a, b]) => [x + a * h, y + b * h]), at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const long = at.at(-1), on = (s) => { let i = 1; while (at[i] < s && i < pts.length - 1) i++; const u = (s - at[i - 1]) / (at[i] - at[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; };
  const even = Array.from({ length: PARTS + 1 }, (_, i) => on(long * i / PARTS)), bend = []; let mx = 0, my = 0, turn = 0;
  for (let i = 0; i < PARTS; i++) { let a = Math.atan2(even[i + 1][1] - even[i][1], even[i + 1][0] - even[i][0]); if (i) a += TAU * Math.round((bend[i - 1] - a) / TAU); bend.push(a); turn += a / PARTS; }
  for (const [a, b] of even) { mx += a / (PARTS + 1); my += b / (PARTS + 1); }
  return { x: mx, y: my, turn, bend: bend.map((a) => a - turn), long, wide: Math.max(1.6, wide), bent: path.length > 2 };
}
function spell(word, x, y, h, gap, thin, bold = 0.042) {
  const prints = [], strips = [];
  for (const [i, ch] of [...word].entries()) {
    const [w, thick, fine] = LETTERS[ch];
    for (const path of thick) prints.push(place(path, x, y, h, h * bold)); for (const path of fine) strips.push(place(path, x, y, h, h * thin));
    x += h * (w + after(word, i, gap));
  }
  return { prints, strips };
}
/** The room after a letter: less where an A leans away from its neighbour. */
const after = (word, i, gap) => gap - ({ AT: 0.2, HA: 0.06, AM: 0.06 }[word[i] + word[i + 1]] || 0);
const width = (word, gap) => [...word].reduce((s, c, i) => s + LETTERS[c][0] + after(word, i, gap), -gap);
/** The whole name, in the room there is: its nine thick strokes, C first, and its twenty-eight thin ones. */
function name(x, y, h) {
  const a = spell('CHATHAM', x, y, h, 0.26, 0.032), k = 0.36, w = width('CHATHAM', 0.26), b = spell('FINaNcIaL', x + h * (w - k * width('FINaNcIaL', 0.72)) / 2, y + h * 1.36, h * k, 0.72, 0.062);
  return { prints: a.prints, strips: [...a.strips, ...b.strips], lens: 1 / 3600 };
}
/** The same strokes for a screen that is taller than it is wide: CHAT, HAM and FINANCIAL, each as wide as the others. */
const LINES = [['CHAT', 0.26], ['HAM', 0.26], ['FINaNcIaL', 0.72]], LEADING = 0.085, stacked = LINES.reduce((s, [word, gap]) => s + 1 / width(word, gap), LEADING * 2);
function stack(x, y, w) {
  const prints = [], strips = [];
  for (const [i, [word, gap]] of LINES.entries()) { const h = w / width(word, gap), a = spell(word, x, y, h, gap, i < 2 ? w * 0.0095 / h : 0.062, w * 0.0125 / h); prints.push(...a.prints); strips.push(...a.strips); y += h + w * LEADING; }
  return { prints, strips, lens: 1 / 1500 };
}
/** CF, as large as it can be: every paper a line of it, six photographs and twelve scraps round the C, the rest in the F. */
function mark(x, y, h) {
  const prints = [], strips = [], ring = (r, n, to, wide) => { for (let i = 0; i < n; i++) { const from = -44 - 272 * i / n; to.push(place(arc(0.5, 0.5, r, r, from - 1.2, from - 272 / n + 1.2), x, y, h, h * wide)); } };
  for (const r of [0.5, 0.41, 0.32]) ring(r, 2, prints, 0.013); for (const r of [0.455, 0.365]) ring(r, 6, strips, 0.007);
  x += h * 1.02; for (const v of [0, 0.09, 0.18]) prints.push(place([[v, 0], [v, 1]], x, y, h, h * 0.013));
  for (const [top, long] of [[0, 0.44], [0.41, 0.34]]) for (let r = 0; r < 4; r++) { const v = top + 0.005 + r * 0.057, u = 0.225 + long * (r % 2 ? 0.42 : 0.58); strips.push(place([[0.215, v], [u, v]], x, y, h, h * 0.009), place([[u + 0.012, v], [0.215 + long, v]], x, y, h, h * 0.009)); }
  return { prints, strips, lens: 1 / 9000 };
}

// ---- the papers, printed on one sheet ---------------------------------------------------------------
const PAD = 12, SHEET = [2048, 3840];
function press() {
  const sheet = document.createElement('canvas'); sheet.width = SHEET[0]; sheet.height = SHEET[1]; const g = sheet.getContext('2d'), css = getComputedStyle(root), papers = [];
  let x = 0, y = 0, row = 0; const room = (w, h) => { if (x + w > sheet.width) { x = 0; y += row; row = 0; } const at = [x, y]; x += w; row = Math.max(row, h); return at; };
  const imgs = [...document.querySelectorAll('.photos img')], size = (img) => [Number(img.getAttribute('width')), Number(img.getAttribute('height'))];
  for (const img of [...imgs].sort((a, b) => size(b)[1] / size(b)[0] - size(a)[1] / size(a)[0])) {      // the upright ones first: they pack better
    const [W, H] = size(img), k = 800 / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), e = 19, all = [w + 2 * (e + PAD), h + 2 * (e + PAD)], [px, py] = room(...all);
    const long = Math.max(w, h) + 2 * e, short = Math.min(w, h) + 2 * e;
    /** The photograph on its white card, once it is here, and where on the sheet it goes. */
    const print = async () => {
      await img.decode(); const card = document.createElement('canvas'); [card.width, card.height] = all; const c = card.getContext('2d');
      c.fillStyle = '#fdfcf9'; c.fillRect(0, 0, ...all); c.imageSmoothingQuality = 'high'; c.drawImage(img, PAD + e, PAD + e, w, h); return [card, px, py];
    };
    papers[imgs.indexOf(img)] = { photo: true, print, tall: h > w, thin: short / long, uv: [px + PAD, py + PAD, w + 2 * e, h + 2 * e] };
  }
  g.fillStyle = css.getPropertyValue('--ink').trim(); g.fillRect(SHEET[0] - 8, SHEET[1] - 8, 8, 8); const tint = g.getImageData(SHEET[0] - 4, SHEET[1] - 4, 1, 1).data;
  // A scrap is cut to the shape of its own stroke in the name, the longest words for the longest strokes.
  const FONTS = ['500 1px ' + css.fontFamily, '500 1px ui-monospace, Menlo, Consolas, monospace', '400 1px Georgia, "Times New Roman", serif', '700 1px ' + css.fontFamily, 'italic 400 1px Georgia, "Times New Roman", serif'];
  const strokes = name(0, 0, 100).strips.map((s, i) => ({ i, need: s.long / (i < 10 ? 12 : 5.8) })).sort((a, b) => b.need - a.need);
  const words = [...document.querySelectorAll('.scrap')].map((li, i) => { const text = li.textContent.trim(), font = FONTS[i % 5].replace('1px', '46px'); g.font = font; return { text, font, w: g.measureText(text).width }; }).sort((a, b) => b.w - a.w);
  x = 0; y += row; row = 0; g.textBaseline = 'middle'; const cut = [];
  for (const [k, word] of words.entries()) {
    const s = strokes[k % strokes.length], h = 74, w = Math.round(h * s.need), [px, py] = room(w + 2 * PAD, h + 2 * PAD), space = clamp((w - 92 - word.w) / Math.max(1, word.text.length - 1), 0, 26), fit = Math.min(1, (w - 46) / word.w);
    g.fillStyle = css.getPropertyValue('--ink').trim(); g.fillRect(px, py, w + 2 * PAD, h + 2 * PAD);
    g.save(); g.translate(px + PAD + w / 2, py + PAD + h / 2 + 2); g.scale(fit, fit); g.font = word.font; g.fillStyle = css.getPropertyValue('--bg').trim(); let at = -(word.w + space * (word.text.length - 1)) / 2;
    for (const ch of word.text) { g.fillText(ch, at, 0); at += g.measureText(ch).width + space; } g.restore();
    cut[s.i] = { photo: false, tall: false, thin: h / w, uv: [px + PAD, py + PAD, w, h] };
  }
  return { sheet, papers: [...papers, ...cut], edge: [...tint] };
}

// ---- drawing them ----------------------------------------------------------------------------------
const ACROSS = 14, COLS = ACROSS + 2, BODY = (PARTS + 1) * (COLS + 1), SHADE = (PARTS + 1) * 3, FLOATS = 8;
const VERTEX = `#version 300 es
in vec3 aAt; in vec2 aUv; in vec3 aN; uniform vec2 uTable; out vec2 vUv; out vec3 vN; out vec2 vXy;
void main() { vUv = aUv; vN = aN; vXy = aAt.xy; gl_Position = vec4(aAt.xy / uTable * vec2(2.0, -2.0) + vec2(-1.0, 1.0), clamp(-aAt.z / 1200.0, -1.0, 1.0), 1.0); }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vN; in vec2 vXy; uniform sampler2D uSheet; uniform float uShadow; uniform vec3 uEdge; out vec4 ink;
void main() {
  if (uShadow > 0.0) { vec2 e = smoothstep(0.0, 1.0, vUv); ink = vec4(0.0, 0.0, 0.0, e.x * e.y * uShadow); return; }
  if (dot(vN, vN) < 0.01) { ink = vec4(uEdge, 1.0); return; }                 // the edge of the paper
  vec3 n = normalize(vN), c = texture(uSheet, vUv, -0.5).rgb;
  if (gl_FrontFacing != (dot(vN, vN) > 2.0)) { n = -n; c = vec3(0.93, 0.92, 0.89); }      // its back: which side is seen, not which way it leans
  float lit = dot(n, normalize(vec3(-0.42, -0.45, 0.8))), light = 0.5 + 0.5 * clamp(lit / 0.8, 0.0, 1.12);
  float gloss = pow(max(0.0, dot(n, normalize(vec3(-0.24, -0.26, 0.94)))), 70.0) * 0.10 * step(n.z, 0.995);
  ink = vec4(c * light + gloss, 1.0);
}`;
function painter(sheet, papers, edge) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(program, s); }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  const U = Object.fromEntries(['uTable', 'uShadow', 'uEdge'].map((n) => [n, gl.getUniformLocation(program, n)])), each = BODY + SHADE, data = new Float32Array(papers.length * each * FLOATS), index = [];
  const weave = (from, cols) => { for (let i = 0; i < PARTS; i++) for (let j = 0; j < cols; j++) { const a = from + i * (cols + 1) + j, b = a + cols + 1; index.push(a, b, a + 1, a + 1, b, b + 1); } };
  for (let k = 0; k < papers.length; k++) { weave(k * each, COLS); weave(k * each + BODY, 2); }
  const nBody = PARTS * COLS * 6, nShade = PARTS * 2 * 6;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (const [n, size, at] of [['aAt', 3, 0], ['aUv', 2, 3], ['aN', 3, 5]]) { const l = gl.getAttribLocation(program, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, FLOATS * 4, at * 4); }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); sheet.width = sheet.height = 0;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const fine = gl.getExtension('EXT_texture_filter_anisotropic'); if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.uniform3f(U.uEdge, edge[0] / 255, edge[1] / 255, edge[2] / 255); let W = 1, H = 1;
  /** One paper: its length runs along its spine, and it stands up about its upper edge, which is the line it draws. */
  function shape(p, k, lens) {
    let o = k * each * FLOATS; const [u0, v0, uw, vh] = p.look.uv, paper = p.long * p.look.thin, cx = Math.cos(p.tx), sx = Math.sin(p.tx), cy = Math.cos(p.ty), sy = Math.sin(p.ty), base = o + BODY * FLOATS;
    const rise = p.stand * (Math.PI / 2 - p.lean), up = Math.sin(rise), out = Math.cos(rise), tall = paper * up, way = p.side, eye = lens * p.stand + (1 - p.stand) / 1500, wide = 1.2 + (p.slot.wide - 1.2) * p.stand;
    const lift = Math.min(60, p.z * 0.3), blur = 4 + p.z * 0.09 + p.loose * 5, roll = 0.02 + p.loose * (1 - 0.92 * p.view) * ((p.look.photo ? 0.16 : 0.1) + p.bow), r = paper / 2 / roll, cast = Math.min(16, tall * 0.13);
    for (let i = 0; i <= PARTS; i++) {
      const [px, py] = p.spine[i], a = p.turn + p.curl * (p.slot.bend[Math.min(i, PARTS - 1)] + p.slot.bend[Math.max(0, i - 1)]) / 2, ca = Math.cos(a), sa = Math.sin(a), along = i / PARTS;
      const curl = p.loose * p.bow * 0.5 * p.long * (along - 0.5) ** 2; let bx = 0, by = 0, X = 0, Y = 0, Z = 0;
      const hand = way > 0 ? 1 : 2;     // a paper stood on its other edge is wound the other way: its normals say so by their length
      const Nx = sa * way * up, Ny = -ca * way * up, Nz = out;                 // which way its face looks
      for (let j = 0; j <= COLS; j++) {
        const t = way * (Math.min(j, ACROSS) / ACROSS * 2 - 1), f = t * roll, q = Math.sin(f) * r, puff = (Math.cos(f) - 1) * r + roll * r * 0.98 * (1 - p.stand) + curl, reach = (q - p.stand * way * paper / 2) * out;
        let x = px - sa * reach + Nx * puff, y = py + ca * reach + Ny * puff, z = q * way * up + tall / 2 + Nz * puff, nx = Nx * Math.cos(f) - sa * out * Math.sin(f), ny = Ny * Math.cos(f) + ca * out * Math.sin(f), nz = Nz * Math.cos(f) + way * up * Math.sin(f), v = y * cx - z * sx, w = y * sx + z * cx; y = v; z = w; v = ny * cx - nz * sx; w = ny * sx + nz * cx; ny = v; nz = w;
        v = x * cy + z * sy; w = -x * sy + z * cy; x = v; z = w; v = nx * cy + nz * sy; w = -nx * sy + nz * cy; nx = v; nz = w;
        // Seen from above the middle of the table, so what stands off to the side shows a sliver of its face.
        const high = 1 + (p.z + z - tall) * eye; X = W / 2 + (p.x + x - W / 2) * high; Y = H / 2 + (p.y + y - H / 2) * high; Z = p.z + z; if (!j) { bx = X; by = Y; }
        if (j >= ACROSS) { const e = (j === ACROSS ? 0 : j === ACROSS + 1 ? -0.5 : 0.5) * wide * up; X -= sa * e; Y += ca * e; if (j > ACROSS) { nx = ny = nz = 0; Z += 1; } }
        data[o] = X; data[o + 1] = Y; data[o + 2] = Z;
        data[o + 3] = (p.look.tall ? u0 + uw * (0.5 - t / 2) : u0 + uw * along) / SHEET[0]; data[o + 4] = (p.look.tall ? v0 + vh * along : v0 + vh * (0.5 + t / 2)) / SHEET[1]; data[o + 5] = nx * hand; data[o + 6] = ny * hand; data[o + 7] = nz * hand; o += FLOATS;
      }
      // Its shadow falls from its foot to where the light throws its upper edge, away to the lower right.
      const end = i === 0 ? -blur : i === PARTS ? blur : 0, sx1 = X + 1.5 + lift * 0.7 + cast, sy1 = Y + 3 + lift * 1.3 + cast * 1.1, mx = (bx + 1.5 + lift * 0.7 + sx1) / 2 + ca * end, my = (by + 3 + lift * 1.3 + sy1) / 2 + sa * end;
      let hx = sx1 - mx + ca * end, hy = sy1 - my + sa * end; const half = Math.hypot(hx, hy) || 1; hx *= 1 + blur / half; hy *= 1 + blur / half; let q = base + i * 3 * FLOATS;
      for (let j = -1; j <= 1; j++) { data[q] = mx + hx * j; data[q + 1] = my + hy * j; data[q + 2] = 0; data[q + 3] = j ? 0 : (half + blur) / (2 * blur); data[q + 4] = (Math.min(along, 1 - along) * p.long + (end ? 0 : blur)) / (2 * blur); q += FLOATS; }
    }
  }
  return {
    size(w, h) { W = w; H = h; const k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.uTable, w, h); },
    add([card, x, y]) { gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, card); gl.generateMipmap(gl.TEXTURE_2D); card.width = card.height = 0; },
    draw(lens) {
      for (const [k, p] of papers.entries()) if (p.here) shape(p, k, lens);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); gl.depthRange(0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // From the lowest up, each with its shadow on what is under it, and each in its own slice of the depth.
      const order = pile.filter((p) => p.here).map((p) => papers.indexOf(p)), n = order.length, start = (k) => k * (nBody + nShade) * 2;
      order.forEach((k, i) => {
        gl.disable(gl.DEPTH_TEST); gl.uniform1f(U.uShadow, 0.3 - 0.14 * clamp(papers[k].z / 160)); gl.drawElements(gl.TRIANGLES, nShade, gl.UNSIGNED_SHORT, start(k) + nBody * 2);
        gl.enable(gl.DEPTH_TEST); gl.depthRange((n - 1 - i) / n, (n - i) / n); gl.uniform1f(U.uShadow, 0); gl.drawElements(gl.TRIANGLES, nBody, gl.UNSIGNED_SHORT, start(k));
      });
    },
  };
}

// ---- the table ------------------------------------------------------------------------------------
let paint = null, papers = [], W = 0, H = 0, wide = true, shows = [], on = 0, hold = 0, halted = false, live = false, seen = false, raf = 0, last = 0, clock = 0, looking = null, rising = false, opening = false, opened = 0, pile = [];
// On a screen taller than it is wide the papers keep to the room below the words, `box`, and whole.
let tall = false, box = { top: 0, low: 0 };
const mouse = { x: -999, y: -999, vx: 0, vy: 0, when: 0 };

function measure() {
  const up = root.getBoundingClientRect().top + scrollY, high = Math.max(innerWidth > 760 ? 620 : 540, steadyHeight()); wide = innerWidth > 760; W = document.documentElement.clientWidth;
  root.style.minHeight = `${high - up}px`; table.style.setProperty('--up', `${-up}px`); table.style.setProperty('--table-w', `${W}px`); H = high; tall = W < H * 0.85; paint.size(W, H);
  const head = root.querySelector('.head__line').getBoundingClientRect().bottom + scrollY, ridge = (table.querySelector('.ridge').clientWidth || W) * 300 / 1600; box = { top: head + (wide ? 24 : 12), low: H - (wide ? 76 : 60) };
  // The name stands clear of the mountains, whose peak is just under its F: where there is little room they sink to the
  // foot of the table, though not into the buttons, then flatten a little, and only then is the name any smaller.
  const PEAK = 0.934, foot = (flat) => Math.max(2, 40 - ridge * flat * (wide ? 0.28 : 0.18)), under = (flat) => H - foot(flat) - ridge * flat * PEAK - 18, least = tall ? 1 : 0.72;
  const sink = (low) => { let flat = 1; while (flat > least && under(flat) < low) flat -= 0.01; table.style.setProperty('--ridge-h', `${ridge * flat}px`); table.style.setProperty('--ridge-b', `${clamp(H - low - 18 - ridge * flat * PEAK, foot(flat), 60)}px`); };
  const big = () => { const top = head + (wide ? 26 : 34), low = H - (tall ? 60 + ridge * 0.7 : 90), w = 1.02 + 0.655, h = Math.min(low - top, W * (tall ? 0.9 : 0.6) / w); return mark((W - h * w) / 2, top + (low - top - h) / 2, h); };
  const whole = () => { const w = width('CHATHAM', 0.26), h = Math.min((W - (wide ? 130 : 44)) / w, 250, (under(least) - head - 30) / 1.72), all = h * 1.72, y = Math.max(head + 30, Math.min(H - 78 - ridge * PEAK - all, H * (wide ? 0.4 : 0.47) - all * 0.4)); sink(y + all); return name((W - h * w) / 2, y, h); };
  const lines = () => { const low = under(1), w = Math.min(W - (wide ? 120 : 40), (low - box.top - 12) / stacked), y = box.top + Math.max(6, (Math.min(low, H - 78 - ridge * PEAK) - box.top - w * stacked) / 2); sink(y + w * stacked); return stack((W - w) / 2, y, w); };
  shows = [tall ? lines() : whole(), big()];
  for (const p of papers) p.own = p.look.photo ? (wide ? clamp(W * (tall ? 0.36 : 0.19), 200, 330) : W * 0.46) * p.vary : Math.min(W * 0.62, (wide ? 27 : 21) / p.look.thin * p.vary);
}
/** Give every paper its place in one of the shows, with its face to the middle of the table. */
function call(i, wait) {
  on = i % shows.length; const { prints, strips } = shows[on];
  const give = (p, s) => { p.slot = s; p.side = Math.sin(s.turn) * (W / 2 - s.x) - Math.cos(s.turn) * (H / 2 - s.y) < 0 ? -1 : 1; p.pull = 0; p.free = wait(p); };
  papers.filter((p) => p.look.photo).forEach((p, k) => give(p, prints[k])); papers.filter((p) => !p.look.photo).forEach((p, k) => give(p, strips[k]));
  for (const p of papers) p.give = swing(p);
  hold = on ? 9 : 16;      // the name is what to remember, so it stays the longest
}
/** How far a hanging paper may swing: less than half way to whatever hangs next on that side, so that no two can meet.
    One with a stroke joined to it there hardly moves. */
function swing(p) {
  const s = p.slot, c = Math.cos(s.turn), n = Math.sin(s.turn); let free = 1e9; if (s.bent) return 0;
  for (const q of papers) {
    if (q === p) continue; let x = 0, y = 0, mx = 0, my = 0; const part = q.slot.long / PARTS, at = [[0, 0]];
    for (const b of q.slot.bend) { x += Math.cos(q.slot.turn + b) * part; y += Math.sin(q.slot.turn + b) * part; at.push([x, y]); mx += x / (PARTS + 1); my += y / (PARTS + 1); }
    for (const [a, b] of at) { const dx = q.slot.x + a - mx - s.x, dy = q.slot.y + b - my - s.y, out = (dx * n - dy * c) * p.side; if (Math.abs(dx * c + dy * n) < s.long / 2 - 4 && out > -3) free = Math.min(free, Math.max(0, out)); }
  }
  return clamp(Math.asin(clamp(free * 0.45 / (s.long * p.look.thin))), 0.04, 0.4);
}
function strew() {
  const laid = [];
  for (const p of papers) {
    let best = -1; for (let k = 0; k < 30; k++) { const x = (tall ? rand(0.2, 0.8) : rand(0.06, 0.94)) * W, y = rand(box.top + 60, box.low - 50), d = Math.min(p.look.photo ? 1e9 : 1e4, ...laid.filter((q) => q.look.photo === p.look.photo).map((q) => Math.hypot(q.x - x, q.y - y))); if (d > best) { best = d; p.x = x; p.y = y; } }
    laid.push(p); Object.assign(p, { z: p.look.photo ? rand(0, 20) : rand(20, 45), turn: (p.look.tall ? Math.PI / 2 : 0) + rand(-0.45, 0.45), long: p.own, vx: 0, vy: 0, vz: 0, spin: 0, tx: 0, ty: 0, loose: 1, stand: 0, curl: 0, lean: 0, bow: 0.15, view: 0, goal: null }); keep(p, 1);
    p.spot = { x: p.x, y: p.y }; p.here = !p.look.photo;
  }
  papers.filter((p) => p.look.photo && p.due < 1e9).forEach((p, i) => { p.due = clock + i * 0.07; });
  pile = [...papers].sort((a, b) => height(a) - height(b)); opening = true; opened = clock;
}
/** A photograph has arrived: it is thrown in from the nearest side, over what lies there. */
function toss(p) {
  const left = p.spot.x < W / 2, off = p.own * 0.75; p.here = true; p.goal = p.spot;
  Object.assign(p, { x: left ? -off : W + off, y: Math.max(p.spot.y, p.spot.y + rand(-40, 90)), z: rand(190, 260), vx: 0, vy: 0, vz: 0, spin: rand(-3, 3), long: p.own, loose: 1, free: opening ? 1e9 : 0.8, pull: 0 });
  pile.splice(pile.indexOf(p), 1); pile.push(p);
}
/** Standing, a paper hangs from its upper edge, and all those edges are level. */
const hangs = (p) => p.stand > 0.999 && p !== looking;
/** How high in the pile a paper would like to be. */
const height = (p) => (p === looking ? 1e4 : 0) + p.z + p.seed + p.loose * (p.look.photo ? 6 : 0) + (1 - p.loose) * (p.look.photo ? 0 : 4) - (1 - p.loose) * Math.hypot(p.x - W / 2, p.y - H / 2) / 60;
/** Of two that hang, a scrap is over a photograph, which reaches far below it and passes under when it swings; of two
    alike the one nearer the middle is over the other, whose face is seen running down behind it. */
const level = (p) => (p.look.photo ? 0 : 1e4) - Math.hypot(p.slot.x - W / 2, p.slot.y - H / 2);
/** The room a paper takes, seen from above, a little generously: its middle, its direction and its half sizes. */
function room(p) {
  const c = Math.cos(p.turn), s = Math.sin(p.turn), k = 1 + (p.z + p.long * p.look.thin * 0.5 * (1 - p.stand)) * (shows[on].lens * p.stand + (1 - p.stand) / 1500); let a = 0, b = 0;
  for (const [x, y] of p.spine) { a = Math.max(a, Math.abs(x * c + y * s)); b = Math.max(b, Math.abs(y * c - x * s)); }
  return { x: W / 2 + (p.x - W / 2) * k, y: H / 2 + (p.y - H / 2) * k, c, s, a: a * k + 4, b: (b + p.long * p.look.thin * (p.stand > 0.98 ? 0.06 : 0.5 + 0.5 * step(0, 0.3, p.stand))) * k + 4 };
}
function touching(p, q) {
  const dx = q.x - p.x, dy = q.y - p.y, c = Math.abs(p.c * q.c + p.s * q.s), s = Math.abs(p.c * q.s - p.s * q.c);
  return Math.abs(dx * p.c + dy * p.s) < p.a + q.a * c + q.b * s && Math.abs(dy * p.c - dx * p.s) < p.b + q.a * s + q.b * c
    && Math.abs(dx * q.c + dy * q.s) < q.a + p.a * c + p.b * s && Math.abs(dy * q.c - dx * q.s) < q.b + p.a * s + p.b * c;
}
/** Papers are not ghosts: one gets above another only while the two are clear of each other. Neighbours in the pile
    change places one pair at a time, so no two that touch ever do; but those that hang touch where they are joined, and
    are put in the one order that can be. */
function restack() {
  for (const p of pile) p.room = room(p);
  for (let again = 4, moved = true; again && moved; again--) {
    moved = false;
    for (let i = 1; i < pile.length; i++) { const p = pile[i - 1], q = pile[i]; if (hangs(p) && hangs(q) ? level(p) > level(q) : height(p) > height(q) + 1 && !(p.here && q.here && touching(p.room, q.room))) { pile[i - 1] = q; pile[i] = p; moved = true; } }
  }
  // What lies over a photograph that is asked for is swept off to the side, and only then does it come up.
  if (rising) {
    const over = pile.slice(pile.indexOf(looking) + 1).filter((q) => q.here && touching(looking.room, q.room)); rising = over.length > 0;
    for (const q of over) if (!q.aside) { q.aside = true; q.goal = { x: q.x < looking.x ? -q.long * 0.8 : W + q.long * 0.8, y: q.y }; q.free = 1e9; }
    if (!rising) for (const q of papers) if (q.aside) { q.aside = false; q.goal = null; q.pull = 0; q.free = 0; }
  }
}
/** How much larger a loose paper is drawn for lying this high. */
const near = (p, z, stand = 0) => 1 + (z + p.long * p.look.thin * 0.49 * (1 - stand)) / 1500, UP = 180;
/** Not over the edge, and not under the page's words: a loose paper is turned back at the side of the room, all of it
    still in sight. One on its way to its place is only held off the words, and only until it has its shape: the C's is
    far longer straight than bent. The answer is how high its middle may be. */
function keep(p, all = 0, homing = false) {
  if (homing && p.loose < 0.02) return p.slot.y;
  const c = Math.abs(Math.cos(p.turn)), s = Math.abs(Math.sin(p.turn)), k = near(p, p.z, homing ? p.stand : 0), half = p.long * (homing ? 0.5 : 0.53) * k, broad = p.look.thin * (1 - p.stand), ex = half * (c + broad * s) + 5, ey = homing ? Math.max(...p.spine.map(([, y]) => -y)) * k + half * broad * c : half * (s + broad * c) + 5;
  const on = (v, mid) => mid + (v - mid) / k, mid = (box.top + box.low) / 2, back = (to, at) => (all || Math.abs(to - at) < 24 ? to : at + (to - at) * (homing ? 0.4 : 0.16));      // from where it is seen to where it is
  const top = Math.min(on(box.top + ey, H / 2), on(mid, H / 2)), y = clamp(p.y, top, homing ? 1e9 : Math.max(top, on(box.low - ey, H / 2)));
  if (y !== p.y) { p.y = back(y, p.y); if (!homing) p.vy *= -0.35; else p.vy = Math.max(0, p.vy); } if (homing) return top;
  const x = clamp(p.x, Math.min(W / 2, on(ex, W / 2)), Math.max(W / 2, on(W - ex, W / 2))); if (x !== p.x) { p.x = back(x, p.x); p.vx *= -0.35; }
}
/** Bring a photograph up close, as large as the room, or with nothing put back the one that is. */
function look(p) {
  if (looking) { looking.pull = 0; looking.free = 0; } looking = p || null; rising = !!looking; if (looking) looking.goal = null; hold = Math.max(hold, 6);
  for (const q of papers) if (q.aside) { q.aside = false; q.goal = null; q.pull = 0; q.free = 0; }
  next.textContent = looking ? 'Next photo' : 'Photos';
}
function another(by) { const prints = papers.filter((p) => p.look.photo && p.here), i = prints.indexOf(looking); if (prints.length) look(prints[(i < 0 && by < 0 ? prints.length - 1 : i + by + prints.length) % prints.length]); }
/** The photograph lying at a point, the topmost if there are several. */
function under(x, y) {
  let best = null; for (const p of pile) { if (!p.look.photo || !p.here || p.loose < 0.6) continue; const dx = x - p.x, dy = y - p.y, c = Math.cos(p.turn), s = Math.sin(p.turn); if (Math.abs(dx * c + dy * s) < p.long / 2 && Math.abs(dy * c - dx * s) < p.long * p.look.thin / 2) best = p; } return best;
}
function hit(p, vx, vy, force) {
  if (p === looking || p.aside || !p.here || (p.goal && (p.x < 0 || p.x > W))) return; p.goal = null;
  p.vx += (vx - p.vx) * force; p.vy += (vy - p.vy) * force; p.vz += (rand(200, 520) - p.vz) * force; p.spin += rand(-7, 7) * force; p.pull = 0; p.free = Math.max(p.free, (p.look.photo ? rand(2, 3.6) : rand(1.4, 3)) * (touch.matches ? 1.7 : 1));
}
/** The part of a paper nearest to a point. */
function nearest(p, x, y) { let d = 1e9, dx = 0, dy = 0; for (let i = 0; i <= PARTS; i += 4) { const a = p.x + p.spine[i][0] - x, b = p.y + p.spine[i][1] - y, l = Math.hypot(a, b); if (l < d) { d = l; dx = a; dy = b; } } return [d, dx / (d || 1), dy / (d || 1)]; }
function burst(x, y, reach, speed) {
  for (const p of papers) { const d = nearest(p, x, y)[0]; if (d < reach) { const f = (1 - d / reach) ** 0.6, a = Math.atan2(p.y - y, p.x - x) + rand(-0.3, 0.3), v = speed * rand(0.5, 1.15) * f; hit(p, Math.cos(a) * v, Math.sin(a) * v, 0.4 + 0.6 * f); } }
  hold = Math.max(hold, 7);
}
function move(dt) {
  const quick = Math.hypot(mouse.vx, mouse.vy), reach = (wide ? 62 : 52) + Math.min(70, quick * 0.04), breeze = halted ? -999 : ((clock * 0.12) % 1.5 - 0.25) * W;
  for (const p of papers) {
    if (!p.here) { if (clock < p.due) continue; toss(p); }
    if (quick > 60) { const [d, dx, dy] = nearest(p, mouse.x, mouse.y); if (d < reach) { const f = 1 - d / reach, v = Math.min(1300, quick); hit(p, (mouse.vx / quick * 0.6 + dx * 0.7) * v, (mouse.vy / quick * 0.6 + dy * 0.7) * v, clamp(f * 1.6) * (1 - Math.exp(-dt * 20))); hold = Math.max(hold, 5); } }
    const s = p.slot; let far = 1;
    if (p === looking && rising) { const c = Math.exp(-dt * 9); p.vx *= c; p.vy *= c; p.vz *= c; p.spin *= c; }
    else if (p === looking) {
      const k = 30, c = 10.5, right = p.look.tall ? Math.PI / 2 : 0, off = right - p.turn, y = H / 2 + ((box.top + box.low) / 2 - H / 2) / near(p, UP);
      p.vx += ((W / 2 - p.x) * k - p.vx * c) * dt; p.vy += ((y - p.y) * k - p.vy * c) * dt; p.vz += ((UP - p.z) * k - p.vz * c) * dt; p.spin += ((off - TAU * Math.round(off / TAU)) * k - p.spin * c) * dt;
    } else if (p.free > 0) {
      p.free -= dt; const drag = Math.exp(-dt * 1.7); p.vx *= drag; p.vy *= drag; p.vz = p.vz * Math.exp(-dt * 2.4) + ((50 + 50 * p.seed - p.z) * 2.6) * dt;
      const right = p.look.tall ? Math.PI / 2 : 0, off = right + (p.seed - 0.5) * 0.5 - p.turn; p.spin = p.spin * Math.exp(-dt * 1.6) + (off - TAU * Math.round(off / TAU)) * 5 * dt;
      p.vx += Math.sin(clock * 1.3 + p.seed * 9) * 24 * dt; p.vy += Math.cos(clock * 1.1 + p.seed * 7) * 24 * dt;
      if (p.goal) { p.vx += ((p.goal.x - p.x) * 60 - p.vx * 13) * dt; p.vy += ((p.goal.y - p.y) * 60 - p.vy * 13) * dt; }
      if (!p.aside) keep(p, 0, !!p.goal);
    } else {
      p.goal = null; p.pull = Math.min(1, p.pull + dt * 0.7); const k = 32 * p.pull * p.pull, c = 2 * Math.sqrt(k) * 0.94 + 0.5, dx = s.x - p.x, dy = s.y - p.y, curl = p.way * 8 * p.pull * (1 - p.pull);
      p.vx += (dx * k - dy * curl - p.vx * c) * dt; p.vy += (dy * k + dx * curl - p.vy * c) * dt; p.vz += (-p.z * (5 + 24 * p.pull) - p.vz * (5 + 5 * p.pull)) * dt;
      const turn = s.turn - p.turn - TAU * Math.round((s.turn - p.turn) / TAU); p.spin += (turn * k - p.spin * c) * dt;
      // As near as the words let it come is near enough to bend, or it would wait there, straight, for good.
      far = step(6, 230, Math.hypot(dx, Math.max(s.y, keep(p, 0, true)) - p.y));
    }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.turn += p.spin * dt;
    p.loose += (far - p.loose) * (1 - Math.exp(-dt * (far > p.loose ? 6 : 4.5))); if (p.loose < 0.0005) p.loose = 0; p.long = s.long + (p.own - s.long) * p.loose;
    p.view += ((p === looking && !rising ? 1 : 0) - p.view) * (1 - Math.exp(-dt * 5)); if (p.view > 0.001) p.long += (Math.min(p.look.tall ? (W - 32) / p.look.thin : W - 32, (box.low - box.top - 24) / (p.look.tall ? 1 : p.look.thin)) / near(p, UP) - p.long) * p.view; else p.view = 0;
    const g = Math.exp(-(((p.x + p.y * 0.35 - breeze) / 90) ** 2)) * (1 - p.loose), e = 1 - Math.exp(-dt * 9), sway = p.loose * (1 - p.view) * 0.2 * clamp(p.z / 40);
    p.tx += (clamp(p.vy * 0.0013, -0.9, 0.9) + sway * Math.sin(clock * 1.7 + p.seed * 20) - p.tx) * e; p.ty += (clamp(-p.vx * 0.0013, -0.9, 0.9) + sway * Math.cos(clock * 1.4 + p.seed * 30) - p.ty) * e;
    p.bow += (0.15 + clamp(Math.hypot(p.vx, p.vy) / 1100) * 0.9 + 0.12 * Math.sin(clock * 2 + p.seed * 40)) * (1 - p.view) * e - p.bow * e;
    // First it stands, and only then can it bend; a breeze going by leans the straight ones over a little.
    p.stand = step(0, 0.6, 1 - p.loose); p.curl = step(0.5, 1, 1 - p.loose); p.lean = g * p.give; follow(p);
  }
}
/** Where its spine lies, from its middle: straight when it is loose, along its stroke when it is home. */
function follow(p) {
  const part = p.long / PARTS; let x = 0, y = 0, mx = 0, my = 0; p.spine[0][0] = p.spine[0][1] = 0;
  for (let i = 0; i < PARTS; i++) { const a = p.turn + p.curl * p.slot.bend[i]; x += Math.cos(a) * part; y += Math.sin(a) * part; p.spine[i + 1][0] = x; p.spine[i + 1][1] = y; mx += x; my += y; }
  mx /= PARTS + 1; my /= PARTS + 1; for (const q of p.spine) { q[0] -= mx; q[1] -= my; }
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.033, last ? (now - last) / 1000 : 0); last = now; if (!dt) return; clock += dt;
  if (!halted && !looking && !opening && (hold -= dt) < 0) { call(on + 1, (p) => 0.4 + 0.9 * p.x / W + rand(0, 0.4)); for (const p of papers) { p.vz = rand(160, 380); p.vx += rand(-180, 180); p.vy += rand(-200, 80); } }
  // It opens as a pile, and becomes the name as soon as most of the photographs are in it, or soon after.
  if (opening && clock - opened > 1.2 && (papers.filter((p) => p.look.photo && p.here && clock - p.due > 0.5).length > 5 || clock - opened > 4)) { opening = false; call(0, (p) => (p.here ? 0.3 * clamp(p.x / W) + rand(0, 0.12) : 0)); for (const p of papers) p.pull = 0.4; }
  move(dt); restack(); paint.draw(shows[on].lens);
  if (now - mouse.when > 60) mouse.vx = mouse.vy = 0;
}
function settle() {
  const want = !still.matches && !!paint, run = want && seen && !document.hidden;
  if (want !== live) {
    live = want; root.classList.toggle('is-live', live); blow.hidden = !live;
    root.classList.toggle('is-laid', !live); if (live) { measure(); strew(); call(0, () => 1e9); } else root.style.minHeight = '';
  }
  if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); } else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
}
async function start() {
  const { sheet, papers: looks, edge } = press();
  papers = looks.map((look) => ({ look, vary: rand(0.92, 1.08), seed: Math.random(), way: Math.random() < 0.5 ? -1 : 1, slot: null, give: 0, view: 0, stand: 0, here: !look.photo, due: look.photo ? Infinity : 0, goal: null, aside: false, pull: 0, free: 0, spine: Array.from({ length: PARTS + 1 }, () => [0, 0]) }));
  paint = painter(sheet, papers, edge); if (!paint) { root.classList.add('is-laid'); return; }
  for (const p of papers) if (p.look.photo) p.look.print().then((card) => { if (paint) { paint.add(card); p.due = clock; } }).catch(() => {});      // one that can't be had is left out
  canvas.addEventListener('webglcontextlost', () => { paint = null; settle(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; settle(); }).observe(root);
  blow.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if ('look' in b.dataset) another(1); else if ('scatter' in b.dataset) { look(); burst(W / 2, H / 2, Math.hypot(W, H) * 0.7, 1200); } else { halted = !halted; b.textContent = halted ? 'Resume' : 'Pause'; } });
  // A finger: sideways it ploughs through them, up and down it only scrolls the page. A tap is one that stayed where it
  // was, on a page that was still, so neither a scroll nor the touch that stops one does anything here.
  let finger = null, rolled = -1e9; addEventListener('scroll', () => { rolled = performance.now(); if (finger && !finger.drags) finger = null; }, { passive: true });
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') finger = live && e.isPrimary && !e.target.closest('a, button') && performance.now() - rolled > 160 ? { x: e.clientX, y: e.clientY, when: e.timeStamp, still: true, drags: false } : null;
  });
  addEventListener('pointercancel', () => { finger = null; });
  addEventListener('pointerup', (e) => {
    const f = finger; if (e.pointerType === 'mouse' || !f || !live) return; finger = null; const dx = e.clientX - f.x;
    if (f.drags) { if (looking && Math.abs(dx) > 40) another(dx < 0 ? 1 : -1); return; }
    if (!f.still || e.timeStamp - f.when > 500) return;
    if (looking) { look(); return; } const p = under(e.pageX, e.pageY); if (p) look(p); else burst(e.pageX, e.pageY, wide ? 360 : 260, 900);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && looking) look(); });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') {
      if (!finger) return; const dx = Math.abs(e.clientX - finger.x), dy = Math.abs(e.clientY - finger.y); if (Math.hypot(dx, dy) > 9) { if (finger.still && dx > dy) finger.drags = true; finger.still = false; }
      if (!finger.drags || looking) return;
    }
    const dt = Math.max(4, e.timeStamp - mouse.when) / 1000; if (dt < 0.1) { mouse.vx = (e.pageX - mouse.x) / dt; mouse.vy = (e.pageY - mouse.y) / dt; } Object.assign(mouse, { x: e.pageX, y: e.pageY, when: e.timeStamp });
  }, { passive: true });
  root.addEventListener('pointerdown', (e) => { if (live && e.pointerType === 'mouse' && !e.button && !e.target.closest('a, button')) burst(e.pageX, e.pageY, wide ? 360 : 230, 1000); });
  let was = innerWidth;
  addEventListener('resize', () => { if (!live || (innerWidth === was && was <= 760)) return; was = innerWidth; measure(); if (!opening) call(on, () => 0); });
  still.addEventListener('change', settle); document.addEventListener('visibilitychange', settle);
}
if (root) { if (still.matches) still.addEventListener('change', () => { if (!paint) start(); }, { once: true }); else start().catch(() => root.classList.add('is-laid')); }

// ---- the curve ----------------------------------------------------------------------------------
const NS = 'http://www.w3.org/2000/svg', svg = document.querySelector('#curves svg');
const TERMS = ['1Y', '2Y', '5Y', '10Y', '30Y'], WAS = [4.3, 3.7, 3.5, 3.9, 4.4], LOW = 2.5, HIGH = 5.5;
const small = matchMedia('(max-width: 760px)'), WIDE = { w: 640, h: 360, x: 70, by: 128, foot: 310, rise: 280, left: 40, right: 620 }, SMALL = { w: 350, h: 340, x: 52, by: 68, foot: 292, rise: 258, left: 32, right: 350 };
let plot = small.matches ? SMALL : WIDE;                     // a phone's is nearly square, its points a thumb apart
const X = (i) => plot.x + i * plot.by, Y = (v) => plot.foot - ((v - LOW) / (HIGH - LOW)) * plot.rise;
const make = (tag, attrs, parent = svg) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.append(el); return el; };
/** Through every point, no overshoot between them (monotone cubic). */
function path(v, back = false) {
  const n = v.length, x = v.map((_, i) => X(i)), y = v.map(Y), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  const at = (i) => `${x[i]} ${y[i].toFixed(2)}`, arm = (i, s) => `${x[i] + (s * plot.by) / 3} ${(y[i] + (s * m[i] * plot.by) / 3).toFixed(2)}`;
  let p = (back ? 'L' : 'M') + at(back ? n - 1 : 0);
  if (back) for (let i = n - 1; i > 0; i--) p += `C${arm(i, -1)} ${arm(i - 1, 1)} ${at(i - 1)}`;
  else for (let i = 0; i < n - 1; i++) p += `C${arm(i, 1)} ${arm(i + 1, -1)} ${at(i + 1)}`;
  return p;
}
const now = [4.0, 3.8, 3.9, 4.35, 4.7];
function chart() {
  svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${plot.w} ${plot.h}`);
  for (const v of [3, 4, 5]) { make('line', { class: 'grid', x1: plot.left, x2: plot.right, y1: Y(v), y2: Y(v) }); make('text', { x: 0, y: Y(v) + 4 }).textContent = `${v}%`; }
  TERMS.forEach((t, i) => { make('text', { x: X(i), y: plot.h - 15, 'text-anchor': 'middle' }).textContent = t; });
  const between = make('path', { class: 'between' });
  make('path', { class: 'was', d: path(WAS) });
  const line = make('path', { class: 'now' });
  const knots = now.map((_, i) => {
    const g = make('g', { class: 'knot', tabindex: 0, role: 'slider', 'aria-label': `${TERMS[i]} rate`, 'aria-orientation': 'vertical', 'aria-valuemin': LOW, 'aria-valuemax': HIGH });
    make('circle', { class: 'hit', r: 26 }, g); make('circle', { class: 'dot', r: 6 }, g); make('text', { y: plot === SMALL ? -34 : -18 }, g); let held = 0, wait = 0;
    const set = (v) => { now[i] = Math.min(HIGH, Math.max(LOW, v)); draw(); };
    const at = (e) => { const r = svg.getBoundingClientRect(); return LOW + ((plot.foot - ((e.clientY - r.top) / r.height) * plot.h) / plot.rise) * (HIGH - LOW); };
    const take = (e) => { g.classList.add('is-held'); held = now[i] - at(e); }, drop = () => { clearTimeout(wait); wait = 0; g.classList.remove('is-held'); };
    g.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') { g.setPointerCapture(e.pointerId); take(e); } });
    g.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' && g.classList.contains('is-held')) set(at(e) + held); });
    for (const end of ['pointerup', 'pointercancel']) g.addEventListener(end, (e) => { if (e.pointerType !== 'touch') drop(); });
    // A finger has to rest on a point for a moment to take it: one that sets off at once is scrolling the page.
    g.addEventListener('touchstart', (e) => { drop(); if (e.touches.length > 1) return; const f = e.touches[0]; wait = setTimeout(() => { wait = 0; take(f); }, 160); }, { passive: true });
    g.addEventListener('touchmove', (e) => { if (g.classList.contains('is-held')) { e.preventDefault(); set(at(e.touches[0]) + held); } else drop(); }, { passive: false });
    for (const end of ['touchend', 'touchcancel']) g.addEventListener(end, drop);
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
if (svg) { chart(); small.addEventListener('change', () => { plot = small.matches ? SMALL : WIDE; chart(); }); }
