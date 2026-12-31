// THEME: elements, the world of four peoples. The loop goes round them as the year goes round its seasons: carved ice,
// then sandstone and jade, then red lacquer over iron, then pale stone under tiled domes; each writes its works' glyphs
// in what it bends to its will (moonlit water, green crystal, embers, saffron). Behind them, ink and wash: pillars of
// rock standing in mist before a great low moon. The light is a spirit with a bead of each element going round it,
// and where it passes the carvings wake. The contract is static/home/src/theme.js ("THE BODY", "THE PAINT").

// ---------------------------------------------------------------- the carvings
// Twelve squares, three to a people. Red: how far the carving stands up (0..1). Green: the line inlaid in it, which wakes.
const CELL = 320, ACROSS = 4, ROWS = 3, TAU = Math.PI * 2;
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function tools(g) {
  const trace = (points, close) => { g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); if (close) g.closePath(); };
  /** A raised cord with a line of inlay along it. */
  const cord = (points, w = 5, inlay = 1.6, close = false) => { trace(points, close); g.lineWidth = w; g.strokeStyle = 'rgb(255,0,0)'; g.stroke(); if (inlay) { g.lineWidth = inlay; g.strokeStyle = 'rgb(255,255,0)'; g.stroke(); } };
  const raise = (points, k = 0.6) => { trace(points, true); g.fillStyle = `rgb(${Math.round(255 * k)},0,0)`; g.fill(); };
  const disc = (x, y, r, k = 1, inlaid = false) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = `rgb(${Math.round(255 * k)},${inlaid ? 255 : 0},0)`; g.fill(); };
  const ring = (x, y, r, w = 4, inlay = 1.4, from = 0, to = TAU) => cord(Array.from({ length: 49 }, (_, i) => { const a = from + (to - from) * i / 48; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), w, inlay);
  /** A line that winds in on itself: from radius r, `turns` round, starting at angle a. */
  const curl = (x, y, r, a, turns, hand = 1) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, q = a + hand * turns * TAU * t, k = r * (1 - 0.86 * t); return [x + k * Math.cos(q), y + k * Math.sin(q)]; });
  return { g, cord, raise, disc, ring, curl };
}
const CARVINGS = [
  // ---- water: rollers, each curling over the next
  ({ cord, curl, raise }) => { for (let j = 3; j >= 0; j--) for (let i = -1; i < 4; i++) { const x = i * 33 + (j % 2) * 16 + 12, y = 16 + j * 24; raise([[x - 24, y + 30], [x - 20, y + 8], [x - 8, y - 9], [x + 8, y - 8], [x + 14, y + 6], [x + 22, y + 30]], 0.30 + 0.08 * j); cord([[x - 24, y + 26], [x - 19, y + 9], ...curl(x, y, 12, Math.PI, 1.15)], 3.6, 1.3); } },
  // rings where drops have fallen, and the drops
  ({ ring, disc, raise }) => { for (const [x, y, n] of [[30, 64, 4], [74, 34, 3], [82, 88, 2]]) for (let k = 1; k <= n; k++) ring(x, y, k * 7.5, 3.2, k % 2 ? 1.3 : 0); for (const [x, y, s] of [[30, 22, 1.2], [52, 12, 0.8], [14, 36, 0.7], [58, 76, 0.8]]) { raise([[x, y - 9 * s], [x + 5 * s, y + 1 * s], [x + 3 * s, y + 5 * s], [x - 3 * s, y + 5 * s], [x - 5 * s, y + 1 * s]], 0.9); disc(x, y + 2.6 * s, 2 * s, 1, true); } },
  // frost: six arms, each with its barbs
  ({ cord }) => { for (const [x, y, s, t] of [[50, 50, 1, 0], [12, 14, 0.42, 0.3], [88, 86, 0.42, 0.2], [88, 12, 0.32, 0.5], [12, 88, 0.32, 0.1]]) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t, at = (r, q = 0) => [x + s * r * Math.cos(a + q), y + s * r * Math.sin(a + q)]; cord([[x, y], at(42)], 4 * Math.sqrt(s), 1.5); for (const r of [14, 24, 33]) for (const h of [-1, 1]) cord([at(r), at(r + 8, h * 5.5 / r * 1.4)], 2.8 * Math.sqrt(s), 1); } },
  // ---- earth: a key fret
  ({ cord }) => { const u = 50 / 6; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const P = (a, b) => [i * 50 + a * u, j * 50 + b * u]; cord([P(0, 5.5), P(0.7, 5.5), P(0.7, 0.7), P(5.3, 0.7), P(5.3, 4.3), P(2.3, 4.3), P(2.3, 2.5), P(3.7, 2.5)], 4.4, 1.7); cord([P(0.7, 5.5), P(6, 5.5)], 4.4, 1.7); } },
  // hills behind hills, terraced
  ({ raise, cord, disc }) => { disc(66, 24, 11, 0.8); disc(66, 24, 6.5, 1, true); for (const [x, y, w, h, k] of [[22, 100, 34, 72, 0.35], [80, 100, 32, 58, 0.45], [50, 100, 38, 46, 0.65]]) for (let i = 0; i < 5; i++) { const t = i / 5, ww = w * (1 - t * 0.86), top = y - h * (t + 0.2); raise([[x - ww, y], [x - ww, top + 5], [x - ww + 5, top], [x + ww - 5, top], [x + ww, top + 5], [x + ww, y]], Math.min(1, k + 0.09 * i)); cord([[x - ww + 3, top + 1.4], [x + ww - 3, top + 1.4]], 2, i % 2 ? 0 : 1.2); } },
  // a tortoise's back
  ({ cord }) => { const s = 17; for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) { const x = i * s * 1.732 + (j & 1 ? s * 0.866 : 0) + 8, y = j * s * 1.5 + 10; for (const [r, w, l] of [[s, 3.4, 0], [s * 0.62, 3, 1.4], [s * 0.26, 3, 0]]) cord(Array.from({ length: 6 }, (_, k) => [x + r * Math.sin(k * TAU / 6), y + r * Math.cos(k * TAU / 6)]), w, l, true); } },
  // ---- fire: tongues above tongues
  ({ raise, cord }) => { for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const x = i * 33.3 + (j % 2) * 16.7, y = 30 + j * 25, T = (s) => [[-15, 6], [-14, -6], [-7, -15], [-6, -7], [1, -26], [6, -12], [10, -17], [14, -5], [14, 6]].map(([a, b]) => [x + a * s + 8, y + b * s]); raise(T(1), 0.35 + 0.1 * j); cord(T(0.94), 2.6, 1.3); cord([[x + 4, y + 2], [x + 6, y - 6], [x + 9, y - 14], [x + 12, y - 5], [x + 12, y + 2]], 2.4, 1.2); } },
  // scales
  ({ g, ring, disc }) => { for (let j = 6; j >= -1; j--) for (let i = -1; i < 6; i++) { const x = i * 20 + (j & 1 ? 10 : 0), y = j * 14 + 4; g.save(); disc(x, y, 11.5, 0.30 + 0.07 * ((i * 3 + j * 5 + 40) % 4)); ring(x, y, 10.6, 2.4, 1.5, 0, Math.PI); ring(x, y, 5.4, 2, 0, 0.3, Math.PI - 0.3); g.restore(); } },
  // the sun, its rays bent as if by a wind
  ({ raise, cord, disc, ring }) => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, at = (r, q) => [50 + r * Math.cos(a + q), 50 + r * Math.sin(a + q)], L = i % 2 ? 34 : 45; raise([at(19, -0.24), at(28, -0.16), at(L, 0.20), at(29, 0.16), at(19, 0.24)], 0.8); cord([at(20, 0), at(28, 0.03), at(L - 4, 0.17)], 1.6, 1.4); } disc(50, 50, 16, 0.6); ring(50, 50, 15, 3.4, 1.6); disc(50, 50, 6, 1, true); },
  // ---- air: clouds that wind and unwind
  ({ cord, curl }) => { for (const [x, y, r, h] of [[24, 24, 15, 1], [72, 18, 12, -1], [52, 52, 17, -1], [90, 56, 12, 1], [16, 74, 13, -1], [70, 86, 13, 1]]) { cord(curl(x, y, r, h > 0 ? 0.6 : 2.5, 1.7, h), 3.8, 1.4); const a = h > 0 ? 0.6 : 2.5; cord([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + h * r * 1.5, y + r * 1.15], [x + h * r * 2.4, y + r * 1.0]], 3.4, 1.2); } },
  // birds going over, high up
  ({ cord, raise }) => { for (let i = 0; i < 5; i++) { const y = 14 + i * 19; cord(Array.from({ length: 30 }, (_, k) => [k * 3.6 - 2, y + 5 * Math.sin(k * 0.33 + i * 1.3)]), 2.2, i % 2 ? 1.1 : 0); } for (const [x, y, s] of [[36, 32, 1.3], [66, 50, 1.05], [28, 68, 0.9], [78, 22, 0.75], [62, 80, 0.8]]) raise([[x, y - 3 * s], [x + 6 * s, y - 9 * s], [x + 17 * s, y - 8 * s], [x + 9 * s, y - 3 * s], [x + 2 * s, y + 5 * s], [x - 2 * s, y + 5 * s], [x - 9 * s, y - 3 * s], [x - 17 * s, y - 8 * s], [x - 6 * s, y - 9 * s]], 1); },
  // a lotus, open
  ({ raise, cord, disc, ring }) => { for (const [n, r0, r1, w, k, o] of [[12, 22, 46, 0.20, 0.45, 0.13], [8, 12, 34, 0.32, 0.75, 0]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + o, at = (r, q) => [50 + r * Math.cos(a + q), 50 + r * Math.sin(a + q)], petal = [at(r0, 0), at((r0 + r1) / 2, -w), at(r1 - 5, -w * 0.5), at(r1, 0), at(r1 - 5, w * 0.5), at((r0 + r1) / 2, w)]; raise(petal, k); cord(petal, 2, 1.2, true); } ring(50, 50, 9, 3, 1.4); disc(50, 50, 4, 1, true); },
];
function paint() {
  const width = CELL * ACROSS, height = CELL * ROWS, canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, width, height); g.lineCap = g.lineJoin = 'round';
  CARVINGS.forEach((draw, i) => { g.save(); g.translate((i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 100, CELL / 100); draw(tools(g)); g.restore(); });
  return { width, height, data: new Uint8Array(g.getImageData(0, 0, width, height).data.buffer) };
}

// ---------------------------------------------------------------- the four peoples' building
// What a piece is made of (BodyIn.part.x); y: whose it is; z: a number of its own.
const BODY = 0, CAP = 1, TRIM = 2, GEM = 3, FLAME = 4, TILE = 5;
function hall(kit, block) {
  const [h, up, across] = block.half, who = Math.min(3, Math.floor((block.index * 4) / block.count)), roll = dice(77 + block.index * 131);
  const part = (kind, z = roll()) => [kind, who, z, 0], H = h - 0.010, A = across - 0.004, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  if (who === 0) {
    // Ice, sawn and worn by the wind, a drift of snow over it, crystals grown at two corners.
    const w = 6.28 * roll();
    kit.carve({ half: [H, up, A], r: 0.05, seg: 3, grid: 9, part: part(BODY, w), field: (p) => {
      const snow = Math.min(Math.max((p[1] - up + 0.115) / 0.03, 0), 1), rim = Math.max(Math.abs(p[0]) / H, Math.abs(p[2]) / A), slim = 0.020 * (1 - snow) + 0.004;
      const d = [Math.abs(p[0]) - H + 0.05 + slim, Math.abs(p[1]) - up + 0.05 + (p[1] > 0 ? 0.006 + 0.012 * Math.min(1, Math.max(0, rim - 0.76) / 0.2) * (1 + Math.sin(p[0] * 9 + w) * Math.cos(p[2] * 8 + w)) : 0), Math.abs(p[2]) - A + 0.05 + slim];
      return Math.hypot(...d.map((v) => Math.max(v, 0))) + Math.min(Math.max(...d), 0) - 0.05;
    } });
    corners.forEach(([sx, sz], i) => { if (roll() > (block.step < 0 ? 0.9 : 0.62)) return; const x = sx * (H - 0.075), z = sz * (A - 0.075); for (let k = 0; k < 4; k++) { const a = k * 2.2 + i, r = k ? 0.036 : 0; kit.stud({ at: [x + r * Math.cos(a), up - 0.02, z + r * Math.sin(a)], radius: 0.026 - 0.003 * k, tip: 0.003, height: (k ? 0.085 : 0.15) * (0.75 + 0.4 * roll()), r: 0.0015, seg: 6, round: 1, part: part(GEM) }); } });
  } else if (who === 1) {
    // Dressed sandstone: quoins at the corners, a course proud of it top and bottom; green crystal and loose rock above.
    kit.box({ at: [0, 0, 0], half: [H - 0.022, up - 0.02, A - 0.022], r: 0.012, seg: 1, part: part(BODY) });
    kit.box({ at: [0, up - 0.045, 0], half: [H, 0.045, A], r: 0.014, seg: 2, part: part(CAP) });
    kit.box({ at: [0, 0.035 - up, 0], half: [H, 0.035, A], r: 0.012, seg: 1, part: part(TRIM) });
    for (const [sx, sz] of corners) for (let k = 0; k < 4; k++) { const long = k % 2, y = -up + 0.07 + (k + 0.5) * (2 * up - 0.16) / 4; kit.box({ at: [sx * (H - 0.004 - (long ? 0.085 : 0.05)), y, sz * (A - 0.004 - (long ? 0.05 : 0.085))], half: [long ? 0.085 : 0.05, (2 * up - 0.16) / 8 - 0.004, long ? 0.05 : 0.085], r: 0.010, seg: 1, part: part(TRIM) }); }
    corners.forEach(([sx, sz], i) => { const x = sx * (H - 0.078), z = sz * (A - 0.078), pick = roll(); if (pick < 0.45) for (let k = 0; k < 4; k++) { const a = k * 2.1 + i, r = k ? 0.034 : 0; kit.stud({ at: [x + r * Math.cos(a), up - 0.008, z + r * Math.sin(a)], radius: 0.022, tip: 0.004, height: (k ? 0.06 : 0.12) * (0.7 + 0.5 * roll()), r: 0.002, seg: 6, round: 1, part: part(GEM) }); } else if (pick < 0.9) for (const [dx, dz, s] of [[0, 0, 0.046], [0.05 * -sx, 0.012, 0.026], [0.01, 0.046 * -sz, 0.020]]) kit.stud({ at: [x + dx, up - 0.01, z + dz], radius: s, tip: s * 0.72, height: s * 1.25, r: s * 0.34, seg: 7, round: 2, part: part(TRIM) }); });
  } else if (who === 2) {
    // Lacquer panels in an iron frame, two eaves edged with gold, horns at the corners and a fire burning at each.
    kit.box({ at: [0, 0, 0], half: [H - 0.030, up - 0.02, A - 0.030], r: 0.010, seg: 1, part: part(BODY) });
    kit.box({ at: [0, up - 0.030, 0], half: [H, 0.030, A], r: 0.010, seg: 2, part: part(CAP) });
    kit.box({ at: [0, up - 0.080, 0], half: [H - 0.014, 0.014, A - 0.014], r: 0.005, seg: 1, part: part(TRIM) });
    kit.box({ at: [0, 0.040 - up, 0], half: [H - 0.002, 0.040, A - 0.002], r: 0.010, seg: 1, part: part(CAP) });
    kit.box({ at: [0, 0.092 - up, 0], half: [H - 0.018, 0.010, A - 0.018], r: 0.004, seg: 1, part: part(TRIM) });
    corners.forEach(([sx, sz]) => {
      kit.box({ at: [sx * (H - 0.038), 0, sz * (A - 0.038)], half: [0.032, up - 0.05, 0.032], r: 0.006, seg: 1, part: part(CAP) });
      const x = sx * (H - 0.070), z = sz * (A - 0.070);
      kit.stud({ at: [x, up - 0.004, z], radius: 0.022, tip: 0.044, height: 0.034, r: 0.004, seg: 10, round: 1, part: part(TRIM) });
      for (const [dx, dz, s] of [[0, 0, 1], [0.017, 0.006, 0.62], [-0.013, -0.012, 0.7]]) kit.stud({ at: [x + dx, up + 0.026, z + dz], radius: 0.020 * s + 0.004, tip: 0.0015, height: 0.095 * s, r: 0.001, seg: 7, round: 1, part: part(FLAME) });
    });
  } else {
    // Pale stone on round columns, a tiled dome at the corners, each with its gold point.
    kit.box({ at: [0, 0, 0], half: [H - 0.040, up - 0.02, A - 0.040], r: 0.012, seg: 1, part: part(BODY) });
    kit.box({ at: [0, up - 0.036, 0], half: [H, 0.036, A], r: 0.018, seg: 3, part: part(CAP) });
    kit.box({ at: [0, up - 0.086, 0], half: [H - 0.020, 0.014, A - 0.020], r: 0.006, seg: 1, part: part(TRIM) });
    kit.box({ at: [0, 0.040 - up, 0], half: [H, 0.040, A], r: 0.018, seg: 2, part: part(CAP) });
    corners.forEach(([sx, sz], i) => {
      kit.stud({ at: [sx * (H - 0.040), 0.07 - up, sz * (A - 0.040)], radius: 0.034, tip: 0.028, height: 2 * up - 0.16, r: 0.002, seg: 12, round: 1, part: part(CAP) });
      if (roll() > 0.7 && i) return;
      const x = sx * (H - 0.074), z = sz * (A - 0.074);
      kit.stud({ at: [x, up - 0.004, z], radius: 0.050, height: 0.030, r: 0.003, seg: 16, round: 1, part: part(CAP) });
      kit.stud({ at: [x, up + 0.024, z], radius: 0.058, tip: 0.052, height: 0.054, r: 0.050, seg: 16, round: 5, part: part(TILE) });
      kit.stud({ at: [x, up + 0.072, z], radius: 0.010, tip: 0.002, height: 0.052, r: 0.0008, seg: 6, round: 1, part: part(TRIM) });
    });
  }
}

const LOOK = /* glsl */ `
  uniform sampler2D uPaint;
  /** A carving's height (x) and inlay (y) at a place in its square. */
  vec2 carved(float cell, vec2 uv) { return sqrt(texture2D(uPaint, (vec2(mod(cell, ${ACROSS}.0), floor(cell / ${ACROSS}.0)) + clamp(uv, 0.006, 0.994)) / vec2(${ACROSS}.0, ${ROWS}.0)).rg); }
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
    #define OUT(v) (b.travel * (v).x + b.up * (v).y + across * (v).z)
    vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox), an = abs(no), n = b.n;
    float id = floor(b.block + 0.5), kind = floor(b.part.x + 0.5), who = floor(b.part.y + 0.5), mine = b.part.z, t = b.time;
    float px = 0.7 * length(fwidth(b.box)), d2 = dot(b.toLight, b.toLight), ao = 1.0 - 0.85 * neighbourShade(b.box, b.nBox);
    vec3 L = b.toLight / sqrt(d2), stuff = vec3(0.5), lit = vec3(0.0);
    float gloss = 0.0, tight = 30.0, inlay = 0.0, metal = 0.0;
    #define WHO(k) (abs(who - (k)) < 0.5)
    // How awake the carvings are here: the spirit's doing, or a pointer's, or the swell going round.
    float wake = clamp(b.power * 1.25 / (1.0 + 2.6 * d2), 0.0, 1.0) + 0.30 * b.emphasis + 0.55 * b.crest + b.heat + 0.25 * b.selected;
    vec3 power_ = WHO(0.0) ? vec3(0.16, 0.62, 1.0) : WHO(1.0) ? vec3(0.13, 0.95, 0.36) : WHO(2.0) ? vec3(1.0, 0.27, 0.035) : vec3(1.0, 0.72, 0.30);
    float fine = valueNoise(own * 46.0 + id), big = valueNoise(own * 7.0 + id * 3.0);
    bool lid = no.y > 0.7;
    // The snow lies over the ice, and hangs a little way down its walls.
    if (WHO(0.0) && kind < 0.5) { float hem = own.y - ext.y + 0.085 + 0.022 * sin(dot(own.xz, vec2(17.0)) + mine) + 0.030 * valueNoise(vec3(own.xz * 13.0, id)); if (hem > 0.0 || lid) kind = 1.0; else ao *= 1.0 - 0.45 * exp(hem * 40.0); }

    if (kind < 0.5) {
      // The panel: its carving, standing up out of the wall.
      bool end = an.x > an.z;
      vec2 room = vec2(end ? ext.z : ext.x, ext.y) - vec2(0.09, 0.115);
      vec2 at = vec2(end ? sign(no.x) * own.z : -sign(no.z) * own.x, -own.y), uv = at / (2.0 * min(room.x, room.y)) + 0.5;
      float cell = who * 3.0 + floor(3.0 * fract(id * 0.618 + (end ? 0.0 : 0.38)));
      vec2 e = vec2(0.010, 0.0), seen = vec2(0.0), slope_ = vec2(0.0);
      vec2 in2 = room - abs(at); float inside = smoothstep(-px, px, min(in2.x, in2.y));
      if (!lid && inside > 0.0) {
        uv = vec2(fract(uv.x), clamp(uv.y, 0.0, 1.0));
        seen = carved(cell, uv) * inside; slope_ = vec2(carved(cell, uv + e.xy).x, carved(cell, uv + e.yx).x) * inside - seen.x;
        vec3 lean = end ? vec3(0.0, slope_.y, -sign(no.x) * slope_.x) : vec3(sign(no.z) * slope_.x, slope_.y, 0.0);
        n = normalize(n + OUT(lean) * (WHO(2.0) ? 0.55 : 0.80));
      }
      float edge = smoothstep(0.012, 0.0, abs(min(in2.x, in2.y)));     // the groove round the panel
      inlay = seen.y;
      if (WHO(0.0)) {
        // Ice: white where it is worn, deep where one looks into it; cracks hang inside, and shift as the block turns.
        vec3 deep = own - OWN(b.view) * 0.16; float crack_ = smoothstep(0.030, 0.0, abs(valueNoise(deep * vec3(5.0, 3.0, 5.0) + id) - 0.5));
        float low = smoothstep(0.45, -0.5, own.y);
        stuff = mix(vec3(0.36, 0.70, 0.86), vec3(0.030, 0.19, 0.42), low * 0.75 + 0.25 * big); stuff = mix(stuff, vec3(0.72, 0.90, 0.97), 0.55 * crack_ + 0.60 * seen.x + 0.30 * smoothstep(0.55, 0.8, fine));
        lit += vec3(0.010, 0.070, 0.115) * (1.0 - low * 0.6) * (1.0 - 0.5 * seen.x); gloss = 0.55; tight = 50.0;
      } else if (WHO(1.0)) {
        // Sandstone in its beds, the carving's inlay jade.
        stuff = mix(vec3(0.58, 0.32, 0.115), vec3(0.80, 0.51, 0.215), valueNoise(vec3(own.x * 3.0, own.y * 26.0 + big * 2.0, own.z * 3.0) + id)) * (0.86 + 0.24 * fine);
        stuff *= mix(0.62, 1.05, max(seen.x, 1.0 - inside)); stuff = mix(stuff, vec3(0.030, 0.30, 0.150) * (0.8 + 0.5 * big), smoothstep(0.35, 0.65, seen.y)); gloss = 0.35 * seen.y;
      } else if (WHO(2.0)) {
        // Red lacquer, many coats; the carving gilt.
        stuff = mix(vec3(0.34, 0.016, 0.010), vec3(0.50, 0.032, 0.014), big); stuff = mix(vec3(0.040, 0.026, 0.028), stuff, inside);
        float gilt = smoothstep(0.45, 0.80, seen.x) * 0.75 + 0.25 * seen.y; stuff = mix(stuff, vec3(0.86, 0.46, 0.110), gilt); metal = gilt; gloss = 0.50; tight = 42.0;
      } else {
        // Pale stone, a wash of saffron behind the carving.
        stuff = mix(vec3(0.66, 0.60, 0.50), vec3(0.80, 0.75, 0.66), big) * (0.90 + 0.14 * fine);
        stuff = mix(stuff, mix(vec3(0.92, 0.33, 0.035), vec3(1.0, 0.46, 0.065), fine), inside * smoothstep(0.55, 0.20, seen.x)); lit += vec3(0.125, 0.040, 0.005) * inside * (1.0 - seen.x); gloss = 0.08;
      }
      stuff *= 1.0 - 0.45 * edge; ao *= 1.0 - 0.32 * smoothstep(0.10, 0.0, min(ext.y - 0.08 - abs(own.y), (end ? ext.z : ext.x) - 0.06 - abs(at.x)));
    } else if (kind < 1.5) {
      // What it is roofed and framed with; on a tread, the work's glyph.
      stuff = WHO(0.0) ? mix(vec3(0.62, 0.76, 0.93), vec3(0.93, 0.96, 1.0), big) * (0.94 + 0.08 * fine) : WHO(1.0) ? mix(vec3(0.66, 0.41, 0.165), vec3(0.88, 0.62, 0.300), big) * (0.84 + 0.26 * fine)
        : WHO(2.0) ? vec3(0.052, 0.040, 0.044) * (0.75 + 0.5 * fine) : mix(vec3(0.70, 0.64, 0.54), vec3(0.86, 0.81, 0.72), big) * (0.90 + 0.14 * fine);
      gloss = WHO(2.0) ? 0.30 : 0.05; tight = 20.0;
      if (lid && b.isStep > 0.5) {
        vec2 place = glyphPlace(b.box, b.travel, b.up); float fit = glyphFit(b.ext, b.travel), d = glyphAt(id, place, fit), rag = 0.008 * (fine - 0.5), g = d + (WHO(0.0) || WHO(1.0) ? rag : 0.0), in_ = smoothstep(px, -px, g), rim = smoothstep(0.022, 0.0, g) * (1.0 - in_);
        float frame_ = max(abs(own.x) - ext.x, abs(own.z) - ext.z) + 0.105, band = smoothstep(px + 0.004, 0.004, abs(frame_));     // a line round the tread
        float breath = 0.80 + 0.20 * sin(t * 1.3 + id), hot = 0.40 + 0.60 * min(wake, 1.4);
        if (WHO(0.0)) { float ripple_ = sin(own.x * 46.0 + own.z * 30.0 + 7.0 * big + t * 1.4); stuff = mix(stuff * (1.0 - 0.45 * rim), mix(vec3(0.020, 0.30, 0.56), vec3(0.004, 0.09, 0.27), smoothstep(0.0, -0.045, g)), in_); lit += power_ * in_ * (0.13 + 0.05 * ripple_ + 0.17 * wake * breath); gloss = mix(gloss, 1.0, in_); }
        else if (WHO(1.0)) {
          // A slab of banded jade let into the stone; the glyph is the stone again, gilt where the chisel turned.
          float cut = abs(fract(big * 2.4 + own.x * 3.0 + own.z * 2.0) - 0.5) * 2.0, slab = smoothstep(px, -px, frame_);
          stuff = mix(stuff, mix(vec3(0.010, 0.120, 0.066), vec3(0.048, 0.330, 0.170), cut) * (0.8 + 0.4 * fine), slab * (1.0 - in_)); stuff = mix(stuff, vec3(1.0, 0.80, 0.44), in_); stuff *= 1.0 - 0.55 * rim * slab;
          stuff = mix(stuff, vec3(0.90, 0.56, 0.17), 0.9 * band); gloss = mix(gloss, 0.75, slab * (1.0 - in_)); lit += vec3(0.20, 0.13, 0.05) * in_ + power_ * (1.0 - in_) * slab * wake * breath * (0.03 + 0.16 * exp(-max(g, 0.0) * 26.0) + 0.05 * cut);
        }
        else if (WHO(2.0)) { float coal = valueNoise(own * 24.0 + vec3(0.0, t * 0.22, 0.0) + id); stuff = mix(stuff, vec3(0.86, 0.46, 0.110), 0.9 * band); metal = band; lit += mix(vec3(0.62, 0.045, 0.004), vec3(1.55, 0.50, 0.060), smoothstep(0.34, 0.72, coal)) * in_ * (0.70 + 0.55 * hot) + power_ * 0.22 * exp(-max(g, 0.0) * 34.0) * (1.0 - in_) * hot; stuff *= 1.0 - in_; }
        else { stuff = mix(stuff * (1.0 - 0.45 * rim), mix(vec3(0.78, 0.24, 0.022), vec3(0.88, 0.34, 0.045), fine), in_); stuff = mix(stuff, vec3(0.80, 0.30, 0.040), 0.85 * band); lit += power_ * in_ * 0.34 * wake * breath; gloss = mix(gloss, 0.4, in_); }
      }
    } else if (kind < 2.5) {
      if (WHO(1.0)) stuff = mix(vec3(0.46, 0.29, 0.14), vec3(0.72, 0.50, 0.27), mine) * (0.82 + 0.30 * fine);
      else { stuff = WHO(2.0) ? vec3(0.86, 0.46, 0.110) : vec3(0.90, 0.56, 0.16); metal = 1.0; gloss = 0.6; tight = 30.0; if (WHO(3.0) && own.y < ext.y) { stuff = vec3(0.12, 0.40, 0.40); metal = 0.0; } }
    } else if (kind < 3.5) {
      // Crystal: a light of its own, low down in it.
      vec3 facet = normalize(cross(dFdx(b.box), dFdy(b.box))); facet *= sign(dot(facet, b.nBox)); n = normalize(b.n + facet - b.nBox);
      stuff = WHO(0.0) ? vec3(0.42, 0.78, 0.95) : vec3(0.050, 0.52, 0.24); lit += power_ * (0.10 + 0.40 * wake) * smoothstep(0.16, 0.0, own.y - ext.y); gloss = 0.9; tight = 24.0;
    } else if (kind < 4.5) {
      float high = clamp((own.y - ext.y - 0.026) / 0.095, 0.0, 1.0), lick = 0.82 + 0.18 * sin(t * 9.0 + mine * 40.0 + own.y * 60.0);
      stuff = vec3(0.0); lit = mix(vec3(1.7, 0.95, 0.26), vec3(1.15, 0.16, 0.012), smoothstep(0.05, 0.85, high)) * lick * (0.85 + 0.25 * min(wake, 1.0));
    } else { stuff = vec3(0.045, 0.27, 0.29) * (0.70 + 0.55 * smoothstep(0.25, 0.75, fract(own.y * 74.0))); gloss = 0.5; tight = 26.0; }

    // Evening: teal out of the sky, and a low gold from the moon's side of it.
    float key = keyTone(n), shade = smoothstep(0.04, 0.82, key);
    vec3 sky = mix(vec3(0.265, 0.235, 0.275), vec3(1.08, 0.90, 0.68), shade) * (0.44 + 0.76 * key);
    vec3 tone = stuff * sky * pow(vec3(ao), vec3(1.10, 1.0, 0.92));
    vec3 mirror = reflect(-b.view, n);
    tone += mix(vec3(0.9, 0.86, 0.74), stuff * 1.5, metal) * gloss * ao * (0.42 * pow(max(dot(n, normalize(uKeyDir + b.view)), 0.0), tight) + (0.06 + 0.40 * metal) * smoothstep(-0.2, 0.9, toScreen(mirror).y) * (0.3 + 0.7 * shade));
    tone *= 1.0 + 0.14 * b.emphasis + 0.28 * b.crest;
    vec3 glow = stuff * uAccent * b.power * b.seen * 1.9 * clamp(0.18 + 0.82 * dot(n, L), 0.0, 1.0) * mix(1.0, ao, 0.6) / (1.0 + 2.0 * d2);
    glow += mix(uAccent, stuff * uAccent * 1.6, metal) * gloss * b.power * b.seen * pow(max(dot(n, normalize(L + b.view)), 0.0), tight) / (1.0 + 1.2 * d2);
    if (WHO(0.0) && lid && b.isStep > 0.5 && kind < 1.5) glow *= 0.72;
    glow += lit + power_ * inlay * wake * (0.55 + 0.20 * sin(t * 1.7 + own.y * 9.0 + id)) + stuff * power_ * (b.heat * 0.6 + (b.joint.x + b.joint.y) * 0.5 * exp(-5.0 * (ext.x - an.x * abs(own.x))));
    if (kind < 0.5 || WHO(0.0) && kind < 1.5) doorway(b, vec3(0.42, 0.34, 0.26), key, tone, glow);
    return Lit(tone, glow);
  }
`;

export default {
  config: {
    PLACE: { grain: 0.008, noiseScale: 1.8, drift: [0.014, 0.004] },
    SHADING: { ambient: 0.05, fill: 0.22, mistFloor: 0.96, dimSelected: 0.40, grainAmount: 0.005, doorWidth: 0.28 },
    LANTERN: { haloSize: 3.2, haloGain: 0.5, trailGain: 0.30 },
    DUST: { ambientCount: 80, fall: [-0.004, 0.012], wander: 0.07, size: [1.2, 2.4], alpha: [0.08, 0.30], twinkle: 0.8 },
  },
  glsl: {
    // Ink and wash: a great moon low down, pillars of rock standing out of the mist one behind another, a wind drawn in the sky.
    air: /* glsl */ `
    /** The tops of a row of rock pillars at x: one to a place, some places empty. y: how far through its pillar x is (-1..1); z: which. */
    vec3 pillars(float x, float k) {
      vec3 best = vec3(0.0, 0.0, -1.0);
      for (int j = -1; j <= 1; j++) {
        float cell = floor(x) + float(j), r = hash12(vec2(cell, k + 3.0)); if (r < 0.24) continue;
        float wide = 0.13 + 0.20 * hash12(vec2(cell, k + 7.0)), off = (x - cell - 0.25 - 0.5 * hash12(vec2(cell, k + 11.0))) / wide, a_ = abs(off + 0.16 * (r - 0.6));
        if (a_ > 2.6) continue;
        float tall = (0.35 + 0.85 * r) * (a_ < 0.55 ? 1.0 - 0.34 * a_ * a_ : a_ < 0.95 ? 0.897 - 1.05 * (a_ - 0.55) * (0.3 + (a_ - 0.55) * 1.8) : 0.469 * exp(-(a_ - 0.95) * 2.6) * smoothstep(2.6, 1.3, a_));
        if (tall > best.x) best = vec3(tall, off, r);
      }
      return best;
    }
    vec3 airAt(AirIn a) {
      float vh = a.frag.y / max(a.uv.y, 1.0e-4), px = 1.0 / vh, t = a.time;
      vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
      float wash = vnoise(vec2(p.x * 1.6, p.y * 5.0) + 3.0) * 0.6 + vnoise(vec2(p.x * 5.0 + p.y * 3.0, p.y * 17.0)) * 0.4;      // the brush's own passes
      float y = p.y + 0.05 * (wash - 0.5);
      vec3 c = mix(vec3(0.86, 0.40, 0.135), vec3(0.36, 0.270, 0.190), smoothstep(-0.24, 0.02, y));
      c = mix(c, vec3(0.052, 0.165, 0.185), smoothstep(-0.04, 0.20, y)); c = mix(c, vec3(0.010, 0.056, 0.092), smoothstep(0.12, 0.50, y)); c *= 0.90 + 0.22 * wash;
      vec2 s = p * 58.0, sc = floor(s); float mag = hash12(sc + 2.0);
      c += vec3(0.8, 0.95, 1.0) * smoothstep(0.93, 1.0, mag) * exp(-pow(length(s - sc - 0.2 - 0.6 * vec2(hash12(sc + 7.0), hash12(sc + 13.0))) * 10.0, 2.0)) * (0.6 + 0.4 * sin(t * 1.2 + mag * 900.0)) * smoothstep(0.14, 0.42, p.y);
      // The moon, near rising, wide as a hill; the paint is thin on it.
      vec2 m = p - vec2(0.055 * step(1.0, a.aspect), 0.015); float r = length(m), disc = smoothstep(0.272 + px, 0.272 - px, r + 0.0025 * (vnoise(p * 40.0) - 0.5));
      float seas = smoothstep(0.42, 0.72, vnoise(m * 9.0 + 5.0) * 0.65 + vnoise(m * 21.0) * 0.35);
      c = mix(c, mix(vec3(1.02, 0.66, 0.30), vec3(0.98, 0.80, 0.54), smoothstep(-0.25, 0.22, m.y)) * (0.92 + 0.10 * wash - 0.15 * seas), disc * 0.88);
      c += vec3(0.30, 0.135, 0.040) * exp(-max(r - 0.272, 0.0) * 9.0) * (1.0 - disc);
      // The wind: long strokes that run, dry out and are laid again.
      for (int i = 0; i < 4; i++) {
        float k = float(i), u = p.x * (0.8 + 0.1 * k) + k * 2.3, line_ = p.y - (0.375 - 0.093 * k) - 0.040 * sin(u * 3.1 + t * 0.05 + k) - 0.018 * sin(u * 7.3 - t * 0.04);
        float run = smoothstep(0.42, 0.75, vnoise(vec2(u * 1.7 - t * 0.055, k * 9.0))), w = 0.0012 + 0.0042 * run, dry = 0.55 + 0.45 * vnoise(vec2(u * 26.0, line_ * 900.0 + k));
        c = mix(c, vec3(0.70, 0.86, 0.82), 0.40 * run * dry * smoothstep(w + px, w - px, abs(line_)));
      }
      // Kites, a long way up.
      for (int i = 0; i < 3; i++) { float k = float(i); vec2 q = (p - vec2(mod(0.2 + 0.62 * k + t * 0.007, 2.6) - 1.3, 0.235 + 0.065 * sin(k * 2.6) + 0.006 * sin(t * 0.5 + k))) / (0.013 - 0.0025 * k); float ed = px / 0.011; float wing = max(abs(q.x) - 1.5, abs(q.y - 0.16 * q.x * q.x) - 0.34 * (1.0 - 0.42 * abs(q.x)) ), tail_ = max(abs(q.x + 0.25 * sin(q.y * 2.0 + t)) - 0.07, abs(q.y + 1.1) - 0.8); c = mix(c, vec3(0.42, 0.10, 0.035), 0.85 * smoothstep(ed, -ed, min(wing, tail_))); }
      // The pillars, far to near, ink over ink; mist takes their feet.
      for (int i = 0; i < 5; i++) {
        float k = float(i), near = k * 0.25, scale_ = mix(9.0, 2.6, near), foot = -0.170 - 0.070 * k, size = mix(0.150, 0.46, near) * (i == 4 ? 0.62 : 1.0);
        float x = p.x * scale_ + k * 5.37 + 1.3; vec3 at = pillars(x, k * 13.0);
        // On the left one stands behind the words, whatever the window.
        if (i == 3) { float off = (p.x + 0.5 * a.aspect - 0.20) / 0.27; float left = step(1.0, a.aspect) * (off < 0.62 ? 1.13 - 0.45 * (off - 0.22) * (off - 0.22) + 0.30 * smoothstep(0.10, -0.30, off) : 1.058 * exp(-(off - 0.62) * 3.0)); if (left > at.x) at = vec3(left, off, 0.30); }
        float rough = (vnoise(vec2(p.x * scale_ * 6.0, k + 2.0)) - 0.5) * 0.12 + (vnoise(vec2(p.x * scale_ * 21.0, k)) - 0.5) * 0.055;
        float top = foot + size * max(at.x + rough * smoothstep(0.0, 0.14, at.x) * (1.6 - 0.6 * near), 0.0);
        // Pines on the crowns, a hall on some.
        float crown = smoothstep(0.75, 0.55, abs(at.y)) * step(0.02, at.x); top += crown * size * (i == 4 ? 0.085 : 0.050) * vnoise(vec2(p.x * scale_ * 34.0, k + 5.0));
        if (at.z > 0.62 && i < 4 && i > 0) { vec2 q = vec2(at.y * 3.6, (p.y - foot - size * at.x * 0.985) / size * 6.6); float roof = 1.0e3; for (int j = 0; j < 3; j++) { float w = 0.62 - 0.15 * float(j), base = 0.20 + 0.34 * float(j); float rise = q.y - base - 0.10 * pow(abs(q.x) / w, 3.0); roof = min(roof, max(max(abs(q.x) - w * (1.0 - 0.75 * clamp(rise / 0.18, 0.0, 1.0)), -rise), rise - 0.18)); roof = min(roof, max(abs(q.x) - w * 0.52, max(q.y - base - 0.02, base - 0.36 - q.y))); } roof = min(roof, max(abs(q.x) - 0.02, abs(q.y - 1.22) - 0.18)); if (roof < 0.0) top = max(top, p.y + 2.0 * px); }
        float soft = mix(0.055, px * 1.2, smoothstep(0.02, 0.42, at.x)), in_ = smoothstep(-soft, soft, top - p.y), drift_ = 0.06 * (vnoise(vec2(p.x * 2.6 + t * 0.02 * (1.0 + near), k * 4.0)) - 0.5);
        vec3 mist_ = i < 2 ? mix(vec3(0.98, 0.56, 0.245), vec3(0.66, 0.43, 0.27), k) : mix(vec3(0.250, 0.260, 0.215), vec3(0.018, 0.070, 0.078), (k - 2.0) * 0.5);
        if (in_ > 0.0) {
          // Ink laid down the rock in long strokes, wetter on the side away from the moon.
          float strokes = vnoise(vec2(p.x * scale_ * 15.0 + 0.5 * sin(p.y * 26.0 + k), p.y * 3.4 / size * 0.35 + k)), face = smoothstep(-0.9, 0.7, clamp(at.y, -1.0, 1.0) * clamp(p.x * 5.0, -1.0, 1.0) * smoothstep(0.08, 0.55, at.x) + 0.8 * (strokes - 0.5));
          vec3 ink = i == 0 ? vec3(0.62, 0.40, 0.245) : i == 1 ? vec3(0.285, 0.245, 0.200) : i == 2 ? vec3(0.066, 0.115, 0.118) : i == 3 ? vec3(0.0165, 0.0560, 0.0640) : vec3(0.0050, 0.0230, 0.0300);
          ink *= mix(1.32, 0.62, face) * (0.82 + 0.36 * strokes);
          c = mix(c, mix(ink, mist_, mix(smoothstep(0.72, 0.05, (p.y + drift_ - foot) / size) * mix(0.95, 0.60, near), 1.0, smoothstep(foot + 0.09, foot - 0.02, p.y))), in_);
        }
        // The mist between this row and the next.
        c = mix(c, mist_, 0.72 * smoothstep(foot + 0.09 + drift_, foot - 0.02 + drift_, p.y) * (1.0 - 0.4 * near));
      }
      c = mix(c, vec3(0.006, 0.022, 0.030), smoothstep(-0.36, -0.52, p.y + 0.02 * wash) * 0.8);
      c *= 1.0 - 0.66 * step(a.aspect, 1.0) * smoothstep(-0.12, -0.22, p.y);     // a telephone's words are here
      float v = length((a.uv - 0.5) * vec2(1.0, 1.05));
      return c * (1.0 - 0.38 * smoothstep(0.45, 0.95, v)) * (0.97 + 0.05 * hash12(floor(a.frag * 0.5)));
    }`,
    // The spirit: white and still at its heart; round it, on one tilted ring, water, earth, fire and air.
    light: /* glsl */ `
    vec3 lightAt(LightIn l) {
      vec2 q = l.uv * ${(3.2 / 2).toFixed(2)};
      float breath = 0.92 + 0.08 * sin(l.time * 1.6), halo = 0.045 / (l.r * l.r + 0.045) * smoothstep(1.55, 0.6, l.r);
      if (l.part < 0.5) return uAccent * halo * 0.46 * l.power * breath + grain(l.frag, l.time, 0.010) * step(0.004, halo);
      vec3 c = uAccent * exp(-l.r * l.r / 0.012) * 0.80 * l.power * breath + vec3(0.95, 1.0, 1.0) * smoothstep(0.058, 0.026, l.r) * min(l.power, 1.0);
      float on = min(l.power, 1.0);
      if (l.r < 0.30) for (int i = 0; i < 4; i++) {
        float k = float(i), at = l.time * 1.5 + k * 1.5708; vec3 hue = i == 0 ? vec3(0.20, 0.62, 1.0) : i == 1 ? vec3(0.26, 0.95, 0.40) : i == 2 ? vec3(1.0, 0.36, 0.08) : vec3(1.0, 0.92, 0.72);
        for (int j = 0; j < 4; j++) { float w = at - 0.17 * float(j), fade = 1.0 - 0.26 * float(j); vec2 e = q - mat2(0.92, 0.39, -0.39, 0.92) * vec2(0.135 * cos(w), 0.052 * sin(w)); float size = (0.0145 + 0.0035 * -sin(w)) * (1.0 - 0.13 * float(j)); c += hue * on * fade * fade * (0.95 * smoothstep(size, size * 0.45, length(e)) + 0.10 * exp(-dot(e, e) / 0.0009)); }
      }
      return c;
    }`,
    // Snow, pollen, sparks, down: one of each four.
    mote: /* glsl */ `
    vec4 moteAt(MoteIn m) {
      float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha, k = m.seed.z * 4.0;
      vec3 hue = k < 1.0 ? vec3(0.45, 0.80, 1.0) : k < 2.0 ? vec3(0.45, 0.95, 0.50) : k < 3.0 ? vec3(1.0, 0.45, 0.12) : vec3(1.0, 0.92, 0.75);
      return vec4((hue + uAccent * m.warm * 1.6) * a, 1.0);
    }`,
  },
  paint,
  body: { kind: 'mesh', mesh: hall, round: 0.02, look: LOOK, door: 'round', echo: false },
};
