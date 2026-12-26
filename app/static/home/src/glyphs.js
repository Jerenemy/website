// The glyphs: every work's own mark, cut into the tread of its block (the face the light hovers over).
//
// A glyph belongs to the work's id, never to its place: the works change places (src/trade.js, or the order
// set in /admin/portfolio) and each keeps its mark. An id with no drawing here gets one made from the id
// itself (`made`, below): the same id always gives the same mark, so a new work never looks unfinished.
// To draw one, add an entry to GLYPHS under the work's id; nothing else needs to change.
//
// One hand drew them all, with one tool, and these are its rules:
//   * a square of 24 units, y down, the ink within 1.5 .. 22.5;
//   * a few strokes of one gouge: round ends, going in at full width and lifting out a little narrower;
//   * nothing ruled: lines bow, corners are near enough;
//   * exactly one dot, and it is what the work is about (the head in the alcove, the point on the curve).
// `strokes` are SVG paths (M, L, C, Z, absolute); `dot` is [x, y, radius].
//
// They are drawn once, at the start, into a small texture of distances (src/glyphTexture.js), so a stroke's edge is
// sharp at any size and a theme can carve it, print it or set it in gel: see `glyph` in src/theme.js. The scene
// is hidden from assistive technology as a whole, and each work's name is spoken by its link in the rail.

export const DOT = 2.5;
const DEEP = 1.42, SHALLOW = 1.12;   // half a stroke's width where the gouge goes in, and where it lifts out

export const GLYPHS = {
  // The alcove on /me, and somebody in it.
  me: { strokes: ['M4.1 20.9 C3.8 17.2 3.9 13.6 4.2 10.8 C4.9 5.6 8.2 3.1 12.1 3.1 C16.1 3.1 19.2 5.8 19.8 10.8 C20.2 14.2 20.1 17.6 19.9 20.7', 'M8.7 20.8 C8.9 18.4 10.2 17.5 12 17.5 C13.9 17.5 15.1 18.5 15.3 20.7'], dot: [12, 12.2] },
  // A call goes out, and one comes back.
  sonar: { strokes: ['M11.6 6.9 C14.6 6.7 17 9.1 17.1 12.2', 'M11.4 2.9 C16.9 2.6 21.2 6.9 21.1 12.4', 'M12.3 21 C6.9 21.2 2.9 17.2 3 11.8'], dot: [11.3, 12.7] },
  // An eye that is already going: the lid is there, the lower lashes are breaking up.
  blink: { strokes: ['M2.8 12.6 C6.4 5.2 17.4 4.9 21.2 12.4', 'M4.7 17 L6.3 18.4', 'M11.2 19.7 L13.1 19.7', 'M17.9 18.2 L19.4 16.8'], dot: [12, 13.1, 2.9] },
  // Research: a molecule let down into the pocket the mutation opens.
  posters: { strokes: ['M2.8 9.6 C6.2 9 3.4 20.9 12 20.9 C20.6 20.9 17.8 9 21.2 9.4', 'M17 2.9 L12.6 5.8 L12.3 10.6', 'M12.6 5.8 L8 3.3'], dot: [12.1, 13.9, 2.7] },
  // Noise on one side, a shape coming out of it on the other.
  diffusion: { strokes: ['M3.4 4.4 L5.1 3.2', 'M10.6 3.1 L11 5.1', 'M4.6 9.8 L6.3 10.6', 'M3.4 16.6 L4.4 14.9', 'M9.6 18.6 C7.8 13.6 10.6 8.9 14.8 8.8 C19 8.8 21.6 12 20.9 15.8 C20.2 19.8 16.2 21.8 13 20.6'], dot: [14.9, 14.9] },
  // A try round, then straight for it.
  'reinforcement-learning': { strokes: ['M3 20.8 C2.6 9.6 8.6 4.4 12.8 8.2 C17.4 12.8 13 20.2 8.4 17.8 C4 14.8 8.2 5.6 15.4 4.5'], dot: [19.8, 4.2] },
  // A hexagon, half of it still noise.
  polydiff: { strokes: ['M4.4 7.7 L12.1 3.1 L19.9 7.8 L19.8 16.5 L12.1 20.9', 'M9.4 19.4 C8.6 16.6 6.4 19.6 5.8 17 C5.3 14.7 2.6 15.4 3.5 13'], dot: [12, 12] },
  // Chatham: a C, and a curve rising out of it to the point picked on it.
  'curve-explorer': { strokes: ['M17.8 4.4 C12.4 0.9 3 3.8 3 12 C3 20.2 12.4 23.1 17.9 19.4', 'M7.9 15.4 C12.4 15.2 11.2 9.2 15.4 8.8'], dot: [19.8, 9.9] },
  // A reel of tape, wound off to the moment that was asked for.
  karchive: { strokes: ['M12 7.6 C9.2 7.2 7.2 9 7.2 11.4 C7.2 14.4 9.6 16.2 12.2 15.9 C15.8 15.6 17.8 13.2 17.6 10.2 C17.2 5.6 13.8 3 10.8 3.1 C6 3.3 2.9 7 2.9 11.6 C2.9 16.8 6.6 20.3 11.6 20.4 C14 20.5 15.4 20.4 17 20.4'], dot: [19, 20, 2.7] },
  // A pawn that has earned a crown.
  zaychess: { strokes: ['M6.9 3 L9.4 5.4 L12.1 2.7 L14.7 5.4 L17.2 3', 'M10.4 15.4 C10 17.4 8 18.8 5.6 20.9 L18.5 20.8 C16.2 18.8 14.2 17.4 13.7 15.4'], dot: [12, 10.5, 2.7] },
  // Every reply looked at, one of them followed.
  zaybot: { strokes: ['M12 2.9 C11.6 7.4 8 8 5.8 10.9 C4.2 13.2 3.4 16.6 3.2 20.8', 'M5.8 10.9 C8.2 12.8 9 16.4 9 20.6', 'M12 2.9 C12.4 7.4 16 8 18.2 10.9 C19.2 12.2 19.8 13.6 20.1 14.8', 'M18.2 10.9 C15.8 12.8 15 16.4 14.9 20.6'], dot: [20.4, 18.9, 2.4] },
  // A food tub whose own line comes back round, lid and all.
  eqoscan: { strokes: ['M3 10.8 L5.4 20.6 L17.6 20.7 L19.8 11.2 C21.6 5.4 16.4 2.2 9.4 4'], dot: [11.4, 13.4, 2.7] },
  // The ship, its shot, and the next rock.
  asteroids: { strokes: ['M14.6 8.4 L8.8 20.9 L8.6 14.6 L2.9 12.4 Z', 'M16.6 14.9 L20.8 14.1 L21.2 18.4 L17.6 20.9 L14.9 18.4 Z'], dot: [18.9, 4.6] },
  // An ear with an eye in it.
  ear: { strokes: ['M5.1 10.2 C4.8 5.6 8.2 2.9 12.4 3 C17 3.1 19.8 6.4 19.4 10.4 C19 14.4 15.4 14.8 14.8 17.8 C14.1 21.3 9.4 21.9 7.7 18.6', 'M8.8 10.1 C10 6.6 14.2 6.5 15.8 9.4'], dot: [12.1, 11.9, 2.3] },
  // Four apps on a screen, one of them just tapped.
  apps: { strokes: ['M4 4 C6 3.7 8 3.7 9.7 4 C10 6 10 8 9.7 9.8 C8 10.1 6 10.1 4 9.8 C3.7 8 3.7 6 4 4', 'M14.4 4 C16.4 3.7 18.4 3.7 20.1 4 C20.4 6 20.4 8 20.1 9.8 C18.4 10.1 16.4 10.1 14.4 9.8 C14.1 8 14.1 6 14.4 4', 'M4 14.4 C6 14.1 8 14.1 9.7 14.4 C10 16.4 10 18.4 9.7 20.2 C8 20.5 6 20.5 4 20.2 C3.7 18.4 3.7 16.4 4 14.4'], dot: [17.2, 17.3, 3.3] },
  // A window star: two sheets crossed, and the light behind them.
  blau: { strokes: ['M5.8 6.1 C10 5.7 14.1 5.6 18.2 5.8 C18.5 10 18.5 14.1 18.3 18.2 C14.1 18.5 10 18.5 5.9 18.3 C5.6 14.2 5.6 10 5.8 6.1', 'M12.1 3 L21 12.1 L11.9 21 L3 11.9 Z'], dot: [12, 12, 2.7] },
  // Three odd pieces, nothing to do with each other.
  'side-projects': { strokes: ['M3 10.6 L8 3 L12.8 10.4 Z', 'M10.2 20.6 L10.6 14.2 L17.4 14.6 L17 21 Z'], dot: [18.6, 7.2, 2.9] },
  // Chalk, sharp and dry, running into a drop of ink.
  thaw: { strokes: ['M3 11.4 L6.2 3.4 L9.4 11.2 L12.6 3.6 L14.8 8.6 C15.8 11 19 7.6 19 13'], dot: [19, 18.6, 2.8] },
  // The hill, the stone, and whoever is behind it.
  sisyphus: { strokes: ['M2.9 20.9 C9 18.6 15.4 14.8 21.1 10.7', 'M6 16.1 C6 12.6 7.4 10.8 10 10.2'], dot: [14.9, 8.2, 4.1] },
  // A frame of film with the mark in its corner that tells the projectionist: now.
  cue: { strokes: ['M20.8 11.4 C20.9 14 20.8 16.4 20.6 18.9 C15 19.2 9 19.2 3.4 18.9 C3.1 14.2 3.1 9.6 3.4 4.9 C6.8 4.7 9.9 4.7 13.2 4.8'], dot: [18.7, 6.5, 2.7] },
  // A question, in brackets.
  scic: { strokes: ['M6 3.2 C2.4 3.4 4.8 9.6 2.8 12 C4.8 14.4 2.4 20.6 6 20.8', 'M18 3.2 C21.6 3.4 19.2 9.6 21.2 12 C19.2 14.4 21.6 20.6 18 20.8', 'M9 7.6 C9.4 3.4 15 3.6 15 7.8 C15 10.6 12 10.4 12 14'], dot: [12, 18.8, 2.2] },
};

// ---------------------------------------------------------------- a mark for an id that has none
// One large gesture, a small one, and the dot, each chosen by the id. `rooms` are the places the large gesture
// leaves free: the dot takes one of them, the small gesture another.
const GESTURES = [
  { stroke: 'M3.4 20.6 C2.6 11 5.4 3.2 12 3.2 C18.6 3.2 21.3 11 20.6 20.6', rooms: [[12, 10], [12, 17.6]] },
  { stroke: 'M20.6 4 C21.4 13.4 18.4 20.9 12 20.9 C5.4 20.9 2.8 13.4 3.4 4', rooms: [[12, 14], [12, 6]] },
  { stroke: 'M18.6 5.6 C12.8 0.8 3.2 4.4 3.1 12 C3 19.8 13 23.4 18.8 18.2', rooms: [[11, 12], [19, 12]] },
  { stroke: 'M3.2 6.6 C8.6 2.2 20.8 1.4 20.7 8.9 C20.5 14.8 11 12.4 10.7 20.8', rooms: [[11.2, 8.9], [18.4, 18.6], [4.8, 15.2]] },
  { stroke: 'M3.2 3.4 C3 9 3 15 3.3 20.7 C9 21 15 21 20.8 20.7', rooms: [[9.6, 14.2], [16.6, 14.6], [9.4, 6.2], [17, 7]] },
  { stroke: 'M3 14.4 C5.4 4.4 9.8 4.4 12 11.6 C14.2 19 18.6 19 21 9.4', rooms: [[17.4, 5], [6.6, 19]] },
  { stroke: 'M4.4 20.8 C4.6 14.8 9.6 13.8 12 11.2 C14.6 8.4 19.6 8.6 20 3.2', rooms: [[6.8, 6.6], [17.4, 17.4]] },
  { stroke: 'M3 5.4 C10.6 5.2 18.2 11.2 18.7 20.8', rooms: [[6.2, 12.2], [18.7, 5.4], [11.2, 18.6]] },
];
const TOUCHES = [[2, -0.2], [-0.2, 2], [1.6, -1.5], [1.5, 1.5]];   // half of each: from the room's middle
/** FNV-1a, stirred: a number from an id, the same on every machine. */
function seedOf(id) {
  let h = 0x811c9dc5;
  for (const c of String(id)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  return h >>> 0;
}
const mirrored = (path) => { let k = 0; return path.replace(/-?\d+(\.\d+)?/g, (v) => (k++ % 2 ? v : String(+(24 - v).toFixed(2)))); };
/** The mark an id makes for itself. */
export function made(id) {
  let seed = seedOf(id);
  const pick = (n) => { const k = seed % n; seed = Math.floor(seed / n); return k; };
  const { stroke, rooms } = GESTURES[pick(GESTURES.length)], flip = pick(2) === 1;
  const at = pick(rooms.length), dot = rooms[at], other = rooms[(at + 1 + pick(rooms.length - 1)) % rooms.length];
  const [x, y] = other, [a, b] = TOUCHES[pick(TOUCHES.length)], at_ = (v) => +v.toFixed(2);
  const strokes = [stroke, `M${at_(x - a)} ${at_(y - b)} L${at_(x + a)} ${at_(y + b)}`];
  return flip ? { strokes: strokes.map(mirrored), dot: [24 - dot[0], dot[1]] } : { strokes, dot };
}
export const glyphOf = (id) => (Object.hasOwn(GLYPHS, id) ? GLYPHS[id] : made(id));

// ---------------------------------------------------------------- the drawing, as distances
export const CELL = 64;             // texels across a glyph's square of the texture...
const PAD = 3;
export const SPAN = 24 + 2 * PAD;   // ...which holds the 24 units and a margin...
export const REACH = 2;             // ...and tells distances up to this many units either side of an edge

/** A path as points, its curves cut into short chords. */
export function pointsOf(path) {
  const out = [];
  for (const [, op, rest] of path.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const v = (rest.match(/-?\d+(\.\d+)?/g) || []).map(Number), last = out[out.length - 1];
    if (op === 'Z') out.push(out[0]);
    else if (op !== 'C') out.push(v);
    else for (let i = 1; i <= 9; i++) {
      const t = i / 9, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      out.push([0, 1].map((k) => a * last[k] + b * v[k] + c * v[2 + k] + d * v[4 + k]));
    }
  }
  return out;
}

/** One glyph into `data` (R8, `width` texels a row), its square's corner at (x0, y0): 128 is an edge, more is inside. */
export function drawGlyph(data, width, x0, y0, glyph) {
  const unit = CELL / SPAN;
  const dab = (a, b, ra, rb) => {
    // A round-ended piece of a stroke: only the texels it can reach are asked.
    const far = Math.max(ra, rb) + REACH, dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9;
    const lo = (p, q) => Math.max(0, Math.floor((Math.min(p, q) - far + PAD) * unit)), hi = (p, q) => Math.min(CELL - 1, Math.ceil((Math.max(p, q) + far + PAD) * unit));
    const bottom = hi(a[1], b[1]), left = lo(a[0], b[0]), right = hi(a[0], b[0]);
    for (let y = lo(a[1], b[1]); y <= bottom; y++) for (let x = left; x <= right; x++) {
      const px = (x + 0.5) / unit - PAD - a[0], py = (y + 0.5) / unit - PAD - a[1];
      const t = Math.min(1, Math.max(0, (px * dx + py * dy) / l2));
      const ex = px - t * dx, ey = py - t * dy, d = Math.sqrt(ex * ex + ey * ey) - ra - (rb - ra) * t;
      const v = Math.round(128 - (127 * d) / REACH), at = (y0 + y) * width + x0 + x;
      if (v > data[at]) data[at] = Math.min(255, v);
    }
  };
  for (const path of glyph.strokes) {
    const pts = pointsOf(path), run = [0];
    for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const wide = (i) => DEEP + (SHALLOW - DEEP) * (run[i] / (run[run.length - 1] || 1));
    for (let i = 1; i < pts.length; i++) dab(pts[i - 1], pts[i], wide(i - 1), wide(i));
  }
  const [x, y, r = DOT] = glyph.dot;
  dab([x, y], [x, y], r, r);
}

export const ACROSS = 8;   // glyphs in a row of the texture: 512 texels, which every device takes
/** The texture's texels: one square per entry of `ids`, in order; a null leaves its square empty. */
export function drawAll(ids) {
  const rows = Math.ceil(ids.length / ACROSS), width = ACROSS * CELL, height = rows * CELL, data = new Uint8Array(width * height);
  ids.forEach((id, i) => { if (id != null) drawGlyph(data, width, (i % ACROSS) * CELL, Math.floor(i / ACROSS) * CELL, glyphOf(id)); });
  return { data, width, height };
}
