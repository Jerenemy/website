// The looking-up half: a platform or curb, and the inside of a train or bus. Plain 2D canvas.
{
const TAU = Math.PI * 2, FONT = '"Helvetica Neue",Helvetica,Inter,Arial,sans-serif';
const COATS = ['#2f4858', '#c8553d', '#588157', '#6d597a', '#e09f3e', '#3d5a80', '#9a8c98', '#7f5539'], SKIN = ['#8a5636', '#f0c5a0', '#c98a62', '#a86b45', '#eab68e'], HAIR = ['#1c1512', '#3b2417', '#8b8f94', '#b5651d', '#241a17', '#d9a441'];
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const shade = (h, k) => { const v = parseInt(h.slice(1), 16); return `rgb(${[16, 8, 0].map(s => Math.max(0, Math.min(255, (v >> s & 255) * k | 0))).join()})`; };
const ink = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) * .299 + (v >> 8 & 255) * .587 + (v & 255) * .114) > 172 ? '#17191a' : '#fff'; };

// Everyone leans together when the train pulls away or brakes. LEAN is set once a frame by car() and platform().
let LEAN = 0, NOW = 0;
function person(c, x, y, s, i, back, o = {}) { // y is the shoulder line, o.sit cuts off at the lap
  i = Math.abs(i); const coat = COATS[i * 7 % COATS.length], skin = SKIN[i * 3 % SKIN.length], hair = HAIR[i * 5 % HAIR.length], kind = i % 7, foot = y + (o.sit ? 90 : back ? 490 : 300) * s, k = LEAN * (o.sit ? .5 : 1) * (.8 + (i % 5) * .12);
  c.save(); c.transform(1, 0, -k, 1, k * foot, 0); y += Math.sin(NOW * 1.7 + i) * 1.1 * s;
  if (back) { c.fillStyle = ['#2b3a4a', '#4a4038', '#39424a', '#23292e'][i % 4]; for (const d of [-22, 22]) { rr(c, x + (d - 19) * s, y + 200 * s, 38 * s, 290 * s, 10 * s); c.fill(); } c.fillStyle = '#15181a'; for (const d of [-22, 22]) { rr(c, x + (d - 21) * s, y + 474 * s, 42 * s, 26 * s, 10 * s); c.fill(); } }
  const hem = back ? 250 : 300;
  c.fillStyle = coat; c.beginPath(); c.moveTo(x - 46 * s, y + hem * s); c.lineTo(x - 48 * s, y + 42 * s); c.quadraticCurveTo(x - 46 * s, y + 4 * s, x, y); c.quadraticCurveTo(x + 46 * s, y + 4 * s, x + 48 * s, y + 42 * s); c.lineTo(x + 46 * s, y + hem * s); c.fill();
  c.fillStyle = '#00000020'; c.beginPath(); c.moveTo(x + 14 * s, y + 2 * s); c.quadraticCurveTo(x + 46 * s, y + 4 * s, x + 48 * s, y + 42 * s); c.lineTo(x + 46 * s, y + hem * s); c.lineTo(x + 20 * s, y + hem * s); c.fill();
  if (kind === 5) { c.fillStyle = shade(coat, .6); if (back) { rr(c, x - 30 * s, y + 26 * s, 60 * s, 84 * s, 16 * s); c.fill(); c.fillStyle = '#ffffff18'; rr(c, x - 22 * s, y + 66 * s, 44 * s, 32 * s, 8 * s); c.fill(); } else { for (const d of [-1, 1]) { rr(c, x + d * 26 * s - 5 * s, y + 4 * s, 10 * s, 80 * s, 5 * s); c.fill(); } } }
  if (kind === 2) { c.fillStyle = hair; rr(c, x - 29 * s, y - 62 * s, 58 * s, 78 * s, 26 * s); c.fill(); } if (kind === 4) { c.fillStyle = hair; c.beginPath(); c.arc(x, y - 78 * s, 11 * s, 0, TAU); c.fill(); }
  const nod = Math.sin(NOW * .5 + i * 2) * 2 * s; c.translate(nod, 0);
  c.fillStyle = shade(skin, .86); c.fillRect(x - 10 * s, y - 16 * s, 20 * s, 22 * s); c.fillStyle = skin; c.beginPath(); c.ellipse(x, y - 38 * s, 24 * s, 29 * s, 0, 0, TAU); c.fill();
  c.fillStyle = hair; c.beginPath(); if (back) c.ellipse(x, y - 43 * s, 26 * s, 29 * s, 0, 0, TAU); else c.ellipse(x, y - 48 * s, 26 * s, 23 * s, 0, Math.PI, TAU); c.fill();
  if (kind === 2 && back) { rr(c, x - 29 * s, y - 64 * s, 58 * s, 78 * s, 26 * s); c.fill(); }
  if (kind === 3) { c.fillStyle = COATS[(i * 3 + 2) % COATS.length]; c.beginPath(); c.ellipse(x, y - 52 * s, 28 * s, 26 * s, 0, Math.PI, TAU); c.fill(); rr(c, x - 29 * s, y - 56 * s, 58 * s, 12 * s, 5 * s); c.fill(); }
  if (kind === 1) { c.strokeStyle = '#15181a'; c.lineWidth = 5 * s; c.beginPath(); c.arc(x, y - 42 * s, 28 * s, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.fillStyle = '#15181a'; for (const d of [-32, 21]) { rr(c, x + d * s, y - 46 * s, 11 * s, 20 * s, 5 * s); c.fill(); } }
  if (!back) { c.fillStyle = '#241a17'; const shut = (NOW * .37 + i * .31) % 1 < .035; for (const d of [-8, 8]) { c.beginPath(); shut ? c.rect(x + d * s - 3 * s, y - 38 * s, 6 * s, 1.5 * s) : c.arc(x + d * s, y - 38 * s, 2.7 * s, 0, TAU); c.fill(); } c.strokeStyle = '#241a1790'; c.lineWidth = 2 * s; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 30 * s, 6 * s, .35, Math.PI - .35); c.stroke(); }
  c.restore();
  if (o.sit && i % 3 === 0) { c.fillStyle = '#9fd8ff30'; c.beginPath(); c.arc(x, y + 34 * s, 34 * s, 0, TAU); c.fill(); c.fillStyle = '#14181b'; rr(c, x - 10 * s, y + 30 * s, 20 * s, 32 * s, 4 * s); c.fill(); c.fillStyle = skin; for (const d of [-13, 13]) { c.beginPath(); c.arc(x + d * s, y + 54 * s, 8 * s, 0, TAU); c.fill(); } }
}
function fitText(c, t, w, size, weight = 700) { do { c.font = `${weight} ${size}px ${FONT}`; size -= 1; } while (c.measureText(t).width > w && size > 10); }
function sign(c, x, y, w, name, color, pole) { // the only place a stop's name appears while you ride
  const h = 46; if (pole) { c.fillStyle = '#39424a'; c.fillRect(x - 4, y + h - 4, 8, 260); }
  c.fillStyle = '#0003'; rr(c, x - w / 2 + 3, y + 5, w, h, 4); c.fill(); c.fillStyle = pole ? '#1552a8' : '#17191b'; rr(c, x - w / 2, y, w, h, 4); c.fill(); c.fillStyle = pole ? '#fff' : color; c.fillRect(x - w / 2, y + 5, w, 4);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; const two = name.length > 21 && name.match(/^(.*?)( & | - |\/)(.*)$/);
  if (two) { const b = two[2] + two[3]; for (const [t, q] of [[two[1], 19], [b.trim(), 35]]) { fitText(c, t, w - 20, 15); c.fillText(t, x, y + q); } } else { fitText(c, name, w - 20, 22); c.fillText(name, x, y + 29); }
}
const GAP = 300, reach = W => W / 2 + 400;
function station(c, W, y0, y1, x, s) { // underground platform wall, moving past at offset x
  const L = reach(W); if (Math.abs(x) > W / 2 + L + 60) return; const a = W / 2 + x - L, w = L * 2, g = y1 - 62, n = Math.ceil(L / GAP);
  c.save(); c.beginPath(); c.rect(a, y0, w, y1 - y0); c.clip();
  const wall = c.createLinearGradient(0, y0, 0, g); wall.addColorStop(0, '#d9d1bf'); wall.addColorStop(.25, '#f6f0e2'); wall.addColorStop(1, '#e4dcca'); c.fillStyle = wall; c.fillRect(a, y0, w, y1 - y0); c.strokeStyle = '#00000012'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < w; k += 26) { c.moveTo(a + k, y0); c.lineTo(a + k, g); } for (let k = y0; k < g; k += 14) { c.moveTo(a, k); c.lineTo(a + w, k); } c.stroke();
  c.fillStyle = s.color; c.fillRect(a, y0 + 54, w, 12); c.fillStyle = shade(s.color, .7); c.fillRect(a, y0 + 66, w, 3);
  c.fillStyle = '#c9c2b2'; c.fillRect(a, g, w, 62); c.fillStyle = '#f4c430'; c.fillRect(a, y1 - 15, w, 15);
  for (let k = -n; k <= n; k++) sign(c, W / 2 + x + k * GAP + s.jit * 62, y0 + 96, 196, s.name, s.color);
  const m = Math.ceil(L / 128); for (let k = -m; k <= m; k++) if ((k * k * 7 + s.seed) % 5) person(c, W / 2 + x + k * 128 + (k * 37 % 30), g - 62 + (k & 1) * 6, .58, k + 30 + s.seed, false);
  for (let k = -n - 1; k <= n; k++) { const X = W / 2 + x + (k + .5) * GAP; c.fillStyle = '#2d6a5b'; c.fillRect(X - 9, y0, 18, y1 - y0 - 6); c.fillStyle = '#0002'; c.fillRect(X + 3, y0, 6, y1 - y0 - 6); }
  c.restore();
}
function street(c, W, y0, y1, x, scroll, s) {
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#9ad8f2'); g.addColorStop(1, '#fdf0d5'); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
  const base = y1 - 70, tone = ['#d9b99b', '#c97b63', '#e3cfa8', '#b9a18a', '#d08c60', '#a7b0a5'];
  for (let k = Math.floor(scroll * .6 / 130) - 1; k < (scroll * .6 + W) / 130 + 1; k++) { const X = k * 130 - scroll * .6, H = 210 + (k * 7919 % 5 + 5) % 5 * 42, t = tone[((k * 31) % 6 + 6) % 6]; c.fillStyle = t; c.fillRect(X, base - H, 128, H); c.fillStyle = shade(t, .82); c.fillRect(X + 108, base - H, 20, H); c.fillStyle = '#fdf6e3'; for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) if (base - H + 20 + j * 38 < base - 60) c.fillRect(X + 14 + i * 32, base - H + 20 + j * 38, 17, 23); c.fillStyle = shade(t, .55); c.fillRect(X + 6, base - 46, 98, 46); c.fillStyle = ['#c8553d', '#2f7a6b', '#e09f3e'][((k % 3) + 3) % 3]; c.fillRect(X, base - 56, 110, 13); }
  c.fillStyle = '#cfc8ba'; c.fillRect(0, base, W, 70); c.fillStyle = '#a59d8d'; c.fillRect(0, y1 - 14, W, 14);
  for (let k = Math.floor(scroll / 330) - 1; k < (scroll + W) / 330 + 1; k++) { const X = k * 330 - scroll; c.fillStyle = '#6b4f3a'; c.fillRect(X - 4, base - 76, 8, 90); c.fillStyle = '#5b9a4b'; c.beginPath(); c.arc(X, base - 100, 36, 0, TAU); c.arc(X + 22, base - 82, 25, 0, TAU); c.arc(X - 22, base - 84, 27, 0, TAU); c.fill(); }
  if (Math.abs(x) < W + 300) { for (let k = 0; k < 3; k++) person(c, W / 2 + x + 60 + k * 62, base - 34, .58, k + 3 + s.seed, false); sign(c, W / 2 + x - 30 + s.jit * 40, base - 186, 200, s.name, s.color, true); }
}
function tunnel(c, W, y0, y1, scroll, v) {
  c.fillStyle = '#1a232c'; c.fillRect(0, y0, W, y1 - y0); c.fillStyle = '#222d37'; for (let k = Math.floor(scroll / 220); k < (scroll + W) / 220 + 1; k++) c.fillRect(k * 220 - scroll, y0, 34, y1 - y0);
  c.strokeStyle = '#34424f'; c.lineWidth = 5; c.beginPath(); for (const k of [.3, .36, .8]) { c.moveTo(0, y0 + (y1 - y0) * k); c.lineTo(W, y0 + (y1 - y0) * k); } c.stroke();
  const len = 16 + Math.min(150, v * .09); for (let k = Math.floor(scroll / 300) - 1; k < (scroll + W) / 300 + 1; k++) { const X = k * 300 - scroll; const g = c.createLinearGradient(X - len, 0, X + len, 0); g.addColorStop(0, '#ffe3a000'); g.addColorStop(.5, '#ffe9b8'); g.addColorStop(1, '#ffe3a000'); c.fillStyle = g; c.fillRect(X - len, y0 + (y1 - y0) * .17, len * 2, 7); }
}
function passing(c, W, y0, y1, p, color) { // p: 0..1 across the window
  const len = 1500, x = -len + p * (W + len * 2), y = y0 + (y1 - y0) * .14, h = (y1 - y0) * .6; c.fillStyle = '#c3cacd'; c.fillRect(x, y, len, h); c.fillStyle = color; c.fillRect(x, y + h - 30, len, 12); c.fillStyle = '#ffeebb'; for (let k = 0; k < len; k += 120) { rr(c, x + k + 14, y + 34, 92, h * .42, 10); c.fill(); }
}
const bullet = (c, x, y, r, s) => { c.fillStyle = s.color; if (s.bus) { c.font = `800 ${r * .95}px ${FONT}`; const w = Math.max(r * 2, c.measureText(s.label).width + r * .8); rr(c, x - w / 2, y - r * .85, w, r * 1.7, r * .4); c.fill(); } else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.fillStyle = ink(s.color); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${r * (s.bus ? .95 : 1.25)}px ${FONT}`; c.fillText(s.label, x, y + 1); };

// Two sliding leaves over a doorway. `open` 0..1.
function leaves(c, x, y, w, h, open, col, warn) {
  const lw = w / 2; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (const d of [-1, 1]) { const X = d < 0 ? x - lw * open : x + lw + lw * open; c.save();
    c.beginPath(); c.rect(X, y, lw, h); c.roundRect(X + lw * .16, y + 34, lw * .68, h * .52, 16); c.clip('evenodd'); c.fillStyle = col; c.fillRect(X, y, lw, h); c.fillStyle = '#0001'; c.fillRect(d < 0 ? X + lw - 10 : X, y, 10, h); c.restore();
    c.strokeStyle = '#3a4248'; c.lineWidth = 5; rr(c, X + lw * .16, y + 34, lw * .68, h * .52, 16); c.stroke(); c.fillStyle = '#ffffff22'; c.beginPath(); c.moveTo(X + lw * .3, y + 36); c.lineTo(X + lw * .5, y + 36); c.lineTo(X + lw * .32, y + 32 + h * .52); c.lineTo(X + lw * .2, y + 32 + h * .52); c.fill();
    c.fillStyle = '#22282c'; c.fillRect(d < 0 ? X + lw - 4 : X, y, 4, h); }
  c.restore(); if (warn) { c.fillStyle = '#ff3b2f'; for (const k of [x + 14, x + w - 26]) { rr(c, k, y - 15, 12, 9, 4); c.fill(); } }
}
function beckon(c, x, y, t, out) { // the one affordance: arrows on the floor through the doorway
  for (let k = 0; k < 3; k++) { c.globalAlpha = .35 + .65 * Math.max(0, Math.sin(t * 7 - k * 1.1)); c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 30, y - k * 26 + 15); c.lineTo(x, y - k * 26); c.lineTo(x + 30, y - k * 26 + 15); c.stroke(); } c.globalAlpha = 1;
}

function plate(c, x, w, top, s, t) { // line map, or on hard just the destination
  c.fillStyle = '#fff'; rr(c, x, top - 62, w, 50, 8); c.fill(); c.strokeStyle = '#0002'; c.lineWidth = 1.5; c.stroke(); bullet(c, x + (s.bus ? 32 : 26), top - 37, 16, s);
  if (s.strip) { const n = s.strip.length, x0 = x + 70, x1 = x + w - 26, q = n > 1 ? (x1 - x0) / (n - 1) : 0; c.strokeStyle = s.color; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, top - 28); c.lineTo(x1, top - 28); c.stroke(); s.strip.forEach((p, i) => { const on = p.here; c.fillStyle = on && Math.sin(t * 6) > -.3 ? '#ff3b2f' : '#fff'; c.strokeStyle = s.color; c.lineWidth = 3; c.beginPath(); c.arc(x0 + i * q, top - 28, on ? 7 : 4.5, 0, TAU); c.fill(); c.stroke(); if (p.name) { let nm = p.name; const mw = i === 1 ? q * .8 : q * .58; c.font = `600 12px ${FONT}`; if (c.measureText(nm).width > mw * 1.15) { nm = nm.split(/ & | - |-/)[0]; while (c.measureText(nm).width > mw && nm.length > 4) nm = nm.slice(0, -2).trim() + '.'; } c.fillStyle = '#17191a'; c.textAlign = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center'; fitText(c, nm, mw, 13, 600); c.fillText(nm, i === 0 ? x0 - 6 : i === n - 1 ? x1 + 8 : x0 + i * q, top - 49); } }); }
  else { c.fillStyle = '#17191a'; c.textAlign = 'left'; c.textBaseline = 'middle'; fitText(c, s.head, w - 84, 21); c.fillText(s.head, x + 70, top - 36); }
}


// One long car: a bench under a window, then a doorway, then the next bench. You sit at bench 0 and leave by doorway 0.
const SW = 300, DW = 410, PER = SW + DW, LEAF = 268;
function walls(c, X, w, s, top, bot, hole) { c.fillStyle = s.bus ? '#e9e4d8' : '#dfe3e3'; c.beginPath(); c.rect(X, top - 130, w, bot - top + 131); hole(); c.fill('evenodd'); }
function bench(c, X, i, s, H, top, bot) {
  const wy = top + 22, wh = (bot - top) * .56, col = s.bus ? '#2b6cb0' : '#e07a3f', sy = H * .575; c.save(); c.translate(X, 0);
  walls(c, 0, SW + 1, s, top, bot, () => c.roundRect(16, wy, SW - 32, wh, 20)); c.strokeStyle = '#3a4248'; c.lineWidth = 5; rr(c, 16, wy, SW - 32, wh, 20); c.stroke();
  c.fillStyle = '#ffffff22'; c.beginPath(); c.moveTo(SW * .3, wy + 3); c.lineTo(SW * .42, wy + 3); c.lineTo(SW * .24, wy + wh - 3); c.lineTo(SW * .12, wy + wh - 3); c.fill();
  c.fillStyle = col; rr(c, 4, H * .475, SW - 8, 92, 14); c.fill();
  const P = [0, 1, 2].filter(k => i === 0 || (k + i * 3 + s.seed) % 4), at = k => SW * (.18 + k * .32);
  for (const k of P) { c.save(); c.beginPath(); c.rect(at(k) - 70, 0, 140, sy + 6); c.clip(); person(c, at(k), H * .495, .78, k + 11 + s.seed + i * 5, false, { sit: 1 }); c.restore(); }
  c.fillStyle = shade(col, .85); rr(c, 4, sy, SW - 8, 26, 8); c.fill();
  for (const k of P) { const x = at(k); c.fillStyle = ['#2b3a4a', '#4a4038', '#39424a'][k]; for (const d of [-1, 1]) { rr(c, x + d * 15 - 12, sy - 6, 24, H * .115, 10); c.fill(); } c.fillStyle = '#1a1d20'; for (const d of [-1, 1]) { rr(c, x + d * 16 - 14, sy + H * .1, 28, 14, 6); c.fill(); } }
  for (let k = 0; k < 3; k++) { const x = SW * (.2 + k * .3); c.save(); c.translate(x, top + 4); c.rotate(-LEAN * 1.9 + Math.sin(NOW * 3 + k + i) * .02); c.fillStyle = '#5c666c'; c.fillRect(-3, 0, 6, 34); c.strokeStyle = '#f4f6f6'; c.lineWidth = 6; rr(c, -13, 33, 26, 24, 9); c.stroke(); c.restore(); }
  c.restore();
}
function doorway(c, X, i, s, H, top, bot, t) {
  const l = (DW - LEAF) / 2; c.save(); c.translate(X, 0); leaves(c, l, top, LEAF, bot - top, s.open, s.bus ? '#3b6ea5' : '#c3cacd', s.warn && Math.sin(t * 22) > 0);
  walls(c, 0, DW + 1, s, top, bot, () => { c.rect(l, top, LEAF, bot - top + 1); });
  c.fillStyle = '#0000000d'; c.fillRect(l - 9, top, 9, bot - top); c.fillRect(l + LEAF, top, 9, bot - top); c.fillStyle = '#f4c430'; c.fillRect(l, bot, LEAF, 7);
  if (s.left > 0) { c.fillStyle = '#1b2226'; rr(c, l, top - 7, LEAF, 9, 4); c.fill(); c.fillStyle = s.left < .42 ? '#ff3b2f' : '#37d67a'; const w = LEAF * s.left; rr(c, l + (LEAF - w) / 2, top - 7, w, 9, 4); c.fill(); }  // how long the doors will stay open
  c.strokeStyle = '#8f999e'; c.lineWidth = 7; c.beginPath(); for (const x of [l - 5, l + LEAF + 5]) { c.moveTo(x, top - 10); c.lineTo(x, H); } c.stroke(); c.strokeStyle = '#ffffff70'; c.lineWidth = 2; c.beginPath(); for (const x of [l - 7, l + LEAF + 3]) { c.moveTo(x, top - 10); c.lineTo(x, H); } c.stroke();
  c.restore();
}
function car(c, W, H, s) { // u: 0 seated, 1 at the door
  const t = NOW = s.now / 1000, top = H * .19, bot = H * .635, e = s.u * s.u * (3 - 2 * s.u), sw = s.calm ? 0 : Math.min(1, s.v / 900), walk = s.u > 0 && s.u < 1 && !s.calm ? Math.abs(Math.sin(s.u * Math.PI * 3)) * -9 : 0; LEAN = s.calm ? 0 : s.lean || 0;
  const f0 = SW / 2 + Math.max(0, Math.min(W / 2 - SW / 2, 52)), f1 = SW + DW / 2, cam = f0 + (f1 - f0) * e - W / 2, off = SW / 2 + (f1 - SW / 2) * e - cam - W / 2;
  c.save(); c.translate(Math.sin(t * 9) * 2.2 * sw, Math.sin(t * 13.7) * 1.6 * sw + walk); c.translate(W / 2, H); c.rotate(LEAN * .05); c.translate(-W / 2, -H);
  c.save(); c.beginPath(); c.rect(-20, top - 6, W + 40, bot - top + 6); c.clip(); c.translate(-20, 0); const V = W + 40, o = off;
  if (s.street) street(c, V, top, bot, s.x + o, s.scroll - o, s); else { tunnel(c, V, top, bot, s.scroll - o, s.v); if (s.oppo > 0 && s.oppo < 1) passing(c, V, top, bot, s.oppo, s.color); if (s.pass) station(c, V, top, bot, s.pass.x + o, { ...s, name: s.pass.name, jit: 0 }); if (s.x !== null) station(c, V, top, bot, s.x + o, s); } c.restore();
  // inside: floor and ceiling run the whole width, then one bench or doorway after another
  const fl = c.createLinearGradient(0, bot, 0, H); fl.addColorStop(0, '#59626a'); fl.addColorStop(1, '#3a4148'); c.fillStyle = fl; c.fillRect(-30, bot, W + 60, H - bot + 30);
  const i0 = Math.floor((cam - 40) / PER), i1 = Math.floor((cam + W + 40) / PER);
  for (let i = i0; i <= i1; i++) doorway(c, i * PER + SW - cam, i, s, H, top, bot, t); for (let i = i0; i <= i1; i++) bench(c, i * PER - cam, i, s, H, top, bot);
  const g = c.createLinearGradient(0, 0, 0, top); g.addColorStop(0, '#a5aeb1'); g.addColorStop(1, s.bus ? '#e9e4d8' : '#dfe3e3'); c.fillStyle = g; c.fillRect(-30, -40, W + 60, top - 22); c.fillStyle = '#fffbe8'; for (let i = i0; i <= i1; i++) { rr(c, i * PER - cam + 40, -10, PER - 80, 70, 10); c.fill(); }
  c.strokeStyle = '#8f999e'; c.lineWidth = 6; c.beginPath(); for (let i = i0; i <= i1; i++) { c.moveTo(i * PER - cam + 6, top + 3); c.lineTo(i * PER - cam + SW - 6, top + 3); } c.stroke();
  if (!s.street && s.v > 60 && !s.calm) { c.globalCompositeOperation = 'soft-light'; for (let k = Math.floor(s.scroll / 300) - 1; k < (s.scroll + W) / 300 + 1; k++) { const X = k * 300 - s.scroll, q = c.createLinearGradient(X - 90, 0, X + 90, 0); q.addColorStop(0, '#ffe9b800'); q.addColorStop(.5, '#ffe9b8aa'); q.addColorStop(1, '#ffe9b800'); c.fillStyle = q; c.fillRect(X - 90, top - 40, 180, H); } c.globalCompositeOperation = 'source-over'; }
  // riders standing in your way
  const A = SW - cam, n = [0, 2, 3, 4][s.level], at = [[.02, .5, .98], [.98, .52, 1.02], [.14, .6, 1.14], [.88, .61, 1.18]];
  for (let i = i0; i <= i1; i++) for (let k = 0; k < n; k++) { if (i && (k + i + s.seed) % 3 === 0) continue; const [a, b, z] = at[k]; person(c, i * PER + A + DW * a + Math.sin(t * .6 + k * 2) * 5, H * b, z, k + s.seed + i * 9 + 40, true); }
  const sp = [[.02, .5, 1.1], [.62, .53, 1.12], [.3, .57, 1.22]]; for (let k = 0; k < s.level; k++) person(c, -cam + SW * sp[k][0] + Math.sin(t * .55 + k * 2.1 + s.seed) * (k ? 26 : 8), H * sp[k][1], sp[k][2], k + 21 + s.seed, true);
  if (s.open > .5 && s.beckon) beckon(c, A + DW / 2, bot + 40, t);
  (s.block || []).forEach((p, i) => { const side = i % 2 ? 1 : -1; person(c, A + DW * (.5 + [0, -.15, .15][i % 3]) + side * (p.out * 260 + (1 - p.in) * 200), H * (.47 + i * .03), 1.05 + i * .06, p.who, true); });
  c.restore(); dim(c, W, H); const pw = Math.min(W - 28, 460), z = s.zoom || 1; c.save(); if (z > 1) { c.translate(W - pw * z - 70, 8 - (top - 62) * z); c.scale(z, z); plate(c, 0, pw, top, s, t); } else plate(c, (W - pw) / 2, pw, top, s, t); c.restore(); // in a short window the line map moves beside the clock and grows
}
function dim(c, W, H) { const v = c.createRadialGradient(W / 2, H * .42, H * .3, W / 2, H * .42, Math.max(W, H) * .75); v.addColorStop(0, '#0000'); v.addColorStop(1, '#0a121848'); c.fillStyle = v; c.fillRect(0, 0, W, H); }

const CAR = 420, far = W => W + 620;
function platform(c, W, H, s) { // x: how far the vehicle still has to come (negative) or has gone (positive), 0..1 of its run
  const t = NOW = s.now / 1000, top = H * .1, bot = H * .635, dw = 236, x = s.x === null ? 1e5 : s.x * far(W); LEAN = s.calm ? 0 : s.lean || 0; c.save();
  if (s.street) street(c, W, 0, bot + 10, 1e5, 400, s); else { c.fillStyle = '#1a232c'; c.fillRect(0, 0, W, bot); const wl = c.createLinearGradient(0, H * .16, 0, bot - 70); wl.addColorStop(0, '#cfc7b5'); wl.addColorStop(.3, '#f3ecdd'); wl.addColorStop(1, '#ddd5c3'); c.fillStyle = wl; c.fillRect(0, H * .16, W, bot - H * .16 - 70); c.strokeStyle = '#00000012'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < W; k += 26) { c.moveTo(k, H * .16); c.lineTo(k, bot - 70); } for (let k = H * .16; k < bot - 70; k += 14) { c.moveTo(0, k); c.lineTo(W, k); } c.stroke(); c.fillStyle = s.home; c.fillRect(0, H * .16 + 30, W, 12); c.fillStyle = '#20282f'; c.fillRect(0, bot - 70, W, 70); c.fillStyle = '#6b757d'; c.fillRect(0, bot - 30, W, 6); c.fillRect(0, bot - 52, W, 4); }
  if (s.street) sign(c, W / 2, H * .3, 200, s.name, s.home, true); else for (let k = -Math.ceil(W / 840); k <= Math.ceil(W / 840); k++) sign(c, W / 2 + k * CAR, H * .3, 230, s.name, s.home);
  if (Math.abs(x) < far(W) + 10) {
    const half = s.bus ? Math.min(330, W / 2 + 200) : W / 2 + 560, n = s.bus ? 0 : Math.ceil(half / CAR), y = top + 40, h = bot - y - (s.bus ? 0 : 8), dy = y + 86, dh = bot - dy - 12, body = s.bus ? '#2f6fb2' : '#cfd5d8', go = Math.min(1, Math.abs(s.x) * 3), cx = W / 2 + x;
    if (go > .02) { const nose = cx + half, b = c.createLinearGradient(nose, 0, nose + 560, 0); b.addColorStop(0, '#fff3c8cc'); b.addColorStop(1, '#fff3c800'); c.fillStyle = b; c.beginPath(); c.moveTo(nose - 20, bot - 130); c.lineTo(nose + 560, bot - 290); c.lineTo(nose + 560, bot); c.lineTo(nose - 20, bot - 70); c.fill(); }
    c.save(); c.translate(x, 0);
    for (let k = -n; k <= n; k++) { const X = W / 2 + k * CAR - dw / 2; if (X + x > W + 40 || X + x + dw < -40) continue; c.fillStyle = '#f6edd6'; c.fillRect(X, dy, dw, dh); for (let j = 0; j < 3; j++) person(c, X + dw * (.16 + j * .34), dy + dh * .36, .8, j + 20 + k * 3 + s.seed, false); leaves(c, X, dy, dw, dh, s.open, s.bus ? '#24588f' : '#b4bcc0', s.warn && Math.sin(t * 22) > 0); }
    c.fillStyle = body; c.beginPath(); c.roundRect(W / 2 - half, y, half * 2, h, 30); for (let k = -n; k <= n; k++) c.rect(W / 2 + k * CAR - dw / 2, dy, dw, dh); c.fill('evenodd'); c.fillStyle = '#ffffff38'; c.fillRect(W / 2 - half + 30, y + 5, half * 2 - 60, 5);
    if (!s.bus) { c.fillStyle = s.color; for (let k = -n; k < n; k++) c.fillRect(W / 2 + k * CAR + dw / 2, bot - 120, CAR - dw, 16); c.fillStyle = '#17202a'; for (let k = -n; k < n; k++) { rr(c, W / 2 + k * CAR + dw / 2 + 32, dy + 30, CAR - dw - 64, dh * .42, 14); c.fill(); } } else { c.fillStyle = '#16181a'; for (const d of [-1, 1]) { c.beginPath(); c.arc(W / 2 + d * half * .68, bot - 4, 34, 0, TAU); c.fill(); } }
    for (let k = -n; k <= n; k++) { const X = W / 2 + k * CAR; c.fillStyle = '#111416'; rr(c, X - 152, y + 16, 304, 56, 10); c.fill(); bullet(c, X - 118, y + 44, 21, s); c.fillStyle = '#ffd257'; c.textAlign = 'left'; c.textBaseline = 'middle'; fitText(c, s.head, 210, 22); c.fillText(s.head, X - 78 + (s.bus ? 14 : 0), y + 45);
      if (s.left > 0) { c.fillStyle = s.left < .42 ? '#ff3b2f' : '#37d67a'; const w = dw * s.left; rr(c, X - w / 2, dy - 9, w, 7, 3); c.fill(); } }
    c.restore();
  }
  c.fillStyle = s.street ? '#cfc8ba' : '#bdb6a6'; c.fillRect(0, bot, W, H - bot); c.fillStyle = s.street ? '#8d8677' : '#f4c430'; c.fillRect(0, bot, W, 15); c.fillStyle = '#00000014'; if (!s.street) for (let k = 0; k < W; k += 16) c.fillRect(k, bot + 4, 7, 7);
  if (s.open > .5 && s.beckon) beckon(c, W / 2, bot + 62, t);
  const m = [0, 2, 3, 4][s.level], q = Math.min(W / 2, 330), sp = [[-.9, .55, 1.05], [.9, .56, 1.1], [-.56, .63, 1.2], [.6, .64, 1.22]]; for (let i = 0; i < m; i++) person(c, W / 2 + q * sp[i][0] + Math.sin(t * .9 + i) * 3, H * sp[i][1], sp[i][2], i + 4 + s.seed, true);
  if (W > 900) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) person(c, W / 2 + d * (440 + i * 130), H * (.58 + i * .05), 1.1 + i * .1, i + 7 + d + s.seed, true);
  c.restore(); dim(c, W, H);
}

// Sound is all made here. A rumble follows the speed; everything else is a short note or a puff of noise.
let ac, rumble, filt, out, noise; const snd = {
  on: true, start() { if (ac) return ac.state === 'suspended' && ac.resume?.(); try { ac = new (self.AudioContext || self.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0), b = ac.createBuffer(1, d.length, ac.sampleRate), e = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; l = (l + d[i] * .02) / 1.02; e[i] = l * 3.5; } const n = ac.createBufferSource(); n.buffer = b; n.loop = true; filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 200; rumble = ac.createGain(); rumble.gain.value = 0; n.connect(filt).connect(rumble).connect(out); n.start(); } catch { ac = null; } },
  rest(h) { if (ac) h ? ac.suspend() : ac.resume(); },
  speed(v) { if (!rumble) return; const k = this.on ? Math.min(1, v / 1300) : 0; rumble.gain.setTargetAtTime(k * .45, ac.currentTime, .12); filt.frequency.setTargetAtTime(120 + k * 480, ac.currentTime, .12); },
  tone(f, at, len, g = .12, type = 'sine', to) { if (!ac || !this.on) return; const o = ac.createOscillator(), a = ac.createGain(); o.type = type; const T = ac.currentTime + at; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + len); a.gain.setValueAtTime(0, T); a.gain.linearRampToValueAtTime(g, T + .012); a.gain.exponentialRampToValueAtTime(.001, T + len); o.connect(a).connect(out); o.start(T); o.stop(T + len + .05); },
  puff(f, at, len, g = .1, to = f, q = 1) { if (!ac || !this.on) return; const n = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(), T = ac.currentTime + at; n.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, T); b.frequency.exponentialRampToValueAtTime(to, T + len); a.gain.setValueAtTime(0, T); a.gain.linearRampToValueAtTime(g, T + len * .25); a.gain.exponentialRampToValueAtTime(.001, T + len); n.connect(b).connect(a).connect(out); n.start(T, Math.random()); n.stop(T + len + .05); },
  chime() { this.tone(659, 0, .5, .1); this.tone(523, .28, .7, .1); this.puff(900, 0, .4, .12, 2600); }, close() { for (let i = 0; i < 3; i++) this.tone(880, i * .13, .09, .05, 'square'); }, shut() { this.puff(2200, 0, .22, .14, 500); this.tone(95, .16, .16, .25, 'triangle'); },
  brake() { this.puff(3100, 0, 1, .035, 1900, 14); }, clack() { this.tone(120, 0, .05, .1, 'triangle'); this.tone(105, .09, .05, .08, 'triangle'); }, step(k) { this.puff(k ? 340 : 420, 0, .07, .16, 200, 2); }, tick() { this.tone(1500, 0, .03, .035, 'square'); }, pop() { this.tone(520, 0, .07, .07, 'sine', 780); }, thud() { this.tone(150, 0, .22, .25, 'triangle', 60); },
  coin(k = 0) { const r = 2 ** (k / 12); this.tone(988 * r, 0, .1, .07); this.tone(1319 * r, .08, .25, .07); }, clean(n) { const r = 2 ** ([0, 2, 4, 7, 9, 12][Math.min(5, n)] / 12); [523, 659, 784].forEach((f, i) => this.tone(f * r, i * .07, .3, .09, 'triangle')); }, oops() { this.tone(330, 0, .18, .1, 'triangle'); this.tone(233, .16, .4, .12, 'triangle'); },
  stamp() { this.tone(180, 0, .16, .28, 'triangle', 70); this.tone(1047, .03, .35, .08); }, win() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, i * .09, .45, .1, 'triangle')); }, lose() { [392, 330, 262].forEach((f, i) => this.tone(f, i * .18, .5, .1, 'triangle')); }, gone() { this.tone(520, 0, 1.6, .1, 'sine', 180); this.tone(780, .1, 1.5, .05, 'sine', 260); }
};
self.Cab = { car, platform, snd };
}
