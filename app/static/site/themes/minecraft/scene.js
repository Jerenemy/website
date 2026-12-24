// THEME: minecraft. The homepage's world as the game builds it: every work a block of its own kind
// (16 x 16 texels a face, drawn below), flat-shaded under the game's three face tones; a clean day
// sky; an experience orb for the light; square particles.
// A plain ES module with no imports, of the shape static/home/src/theme.js describes.

// sRGB hex to the linear light the surface and air hooks return, as a GLSL literal.
const lin = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return `vec3(${c.map((v) => v.toFixed(4)).join(', ')})`;
};
// Display-space colours (the light and the motes are composited in display space).
const disp = (hex) => `vec3(${[1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')})`;

// ---------------------------------------------------------------- the blocks
// Every texture is drawn here, by the rules of its stuff and a fixed seed: none is the game's own file, or
// traced from one. A face is T x T texels, row 0 its top edge; a colour is [r, g, b], sRGB, 0..255.
//
// Which way is up: up is out of the tread, on every side of the loop. The monument turns, so no block could
// keep its grass to the sky; but the light always hangs over a tread, and the three treads face outward,
// away from the triangle. So the loop is a small world with its own ground: grass, snow and a log's
// rings are on the outside all the way round, and dirt and bark hang from them toward the middle.
const T = 16;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const shade = (c, k) => c.map((v) => Math.max(0, Math.min(255, v * k)));
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Numbers from a seed, the same on every machine (mulberry32). */
const dice = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** A face, texel by texel. */
const face = (at) => Array.from({ length: T * T }, (_, i) => at(i % T, Math.floor(i / T)));
/** A field of short runs, `long` texels on average, each a number 0..1: the grain of most stuff in the game. */
function runs(roll, long, upright = false) {
  const f = new Array(T * T);
  for (let row = 0; row < T; row++) for (let k = 0, v = roll(); k < T; k++) {
    if (roll() < 1 / long) v = roll();
    f[upright ? k * T + row : row * T + k] = v;
  }
  return (x, y) => f[y * T + x];
}
/** The palette's colour for a number 0..1. */
const from = (palette) => { const c = palette.map(rgb); return (v) => c[Math.min(c.length - 1, Math.floor(v * c.length))]; };
/** Rounded pieces fitted together: for each texel its piece, how near its edge, and which way that edge lies. */
function pieces(roll, across) {
  const seeds = [], cell = T / across;
  for (let j = -1; j <= across; j++) for (let i = -1; i <= across; i++) seeds.push([(i + 0.5 + (j % 2 ? 0.25 : -0.25) + (roll() - 0.5) * 0.5) * cell, (j + 0.5 + (roll() - 0.5) * 0.5) * cell, roll()]);
  return (x, y) => {
    const [a, b] = seeds.map(([sx, sy, own]) => ({ d: Math.hypot(x + 0.5 - sx, (y + 0.5 - sy) * 1.15), own, lit: (sx - x) + (sy - y) })).sort((p, q) => p.d - q.d);
    return { own: a.own, edge: b.d - a.d, lit: a.lit };
  };
}

const DIRT = from(['#5b3f29', '#6e4d33', '#7d583b', '#7d583b', '#8c6646', '#9a7352']);
const STONE = from(['#6a6b6d', '#77787a', '#828385', '#828385', '#8f9092']);
const dirt = (roll) => { const n = runs(roll, 1.5); return face((x, y) => (roll() < 0.02 ? rgb('#8d8a86') : DIRT(n(x, y)))); };
const stone = (roll) => { const n = runs(roll, 3.6); return face((x, y) => STONE(n(x, y))); };
/** Soil with something lying on it, hanging over the edge by a few texels, unevenly. */
const turf = (roll, cover) => {
  const soil = dirt(roll);
  let hang = 3;
  const deep = Array.from({ length: T }, () => (hang = Math.max(2, Math.min(5, hang + Math.floor(roll() * 5) - 2))));
  return face((x, y) => (y < deep[x] ? shade(cover(x, y), y === deep[x] - 1 ? 0.84 : 1) : y === deep[x] ? shade(soil[y * T + x], 0.72) : soil[y * T + x]));
};
const planks = (roll, palette) => {
  const tone = from(palette), n = runs(roll, 5), joint = [3, 11, 6, 14], own = [0, 1, 2, 3].map(() => 0.94 + roll() * 0.12);
  return face((x, y) => {
    const board = y >> 2, c = shade(tone(n(x, y)), own[board]);
    return y % 4 === 3 ? shade(c, 0.66) : x === joint[board] ? shade(c, 0.74) : y % 4 === 0 ? shade(c, 1.06) : c;
  });
};
const OAK = ['#97794a', '#a68654', '#b08f5b', '#b89865', '#bb9b69'];
const bark = (roll) => {
  const n = runs(roll, 4.5, true), groove = Array.from({ length: T }, (_, x) => (x % 4 === 1 ? 0.62 : x % 4 === 2 ? 0.86 : 1));
  const tone = from(['#5a4427', '#67502f', '#735a36', '#7f653e']);
  return face((x, y) => shade(tone(n(x, y)), roll() < 0.1 ? 1 : groove[x]));
};
const rings = (roll) => {
  const n = runs(roll, 3);
  return face((x, y) => {
    const r = Math.floor(Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)));   // 7 at the bark .. 0 at the heart
    const round = Math.abs(x - 7.5) + Math.abs(y - 7.5) > 13.5;
    if (r === 7 || round) return shade(rgb('#6b5331'), 0.85 + 0.3 * n(x, y));
    return shade(rgb(r % 2 ? '#c09d63' : '#997745'), 0.95 + 0.1 * n(x, y));
  });
};
const masonry = (roll, { tall, wide, tones, mortar, lit = 1.1, dark = 0.8 }) => {
  const tone = from(tones), n = runs(roll, 3), own = Array.from({ length: 64 }, () => roll());
  return face((x, y) => {
    const row = Math.floor(y / tall), at = (x + (row % 2 ? wide / 2 : 0)) % T, brick = row * 8 + Math.floor(at / wide), dx = at % wide, dy = y % tall;
    if (dy === tall - 1 || dx === wide - 1) return shade(rgb(mortar), 0.94 + 0.12 * n(x, y));
    return shade(tone(0.6 * own[brick] + 0.4 * n(x, y)), dy === 0 ? lit : dy === tall - 2 && tall > 4 ? dark : 1);
  });
};
/** Lumps of something in stone: a bright heart, a dark hollow on its lower right. */
const ore = (roll, gem, spots) => {
  const g = gem.map(rgb), f = stone(roll);
  for (const [cx, cy] of spots) for (const [dx, dy, k] of [[0, 0, 0], [1, 0, 1], [0, 1, 1], [-1, 1, 2], [1, 1, 2], [2, 0, 3], [2, 1, 3], [0, 2, 3], [1, 2, 3], [-1, 0, 1]]) {
    const x = cx + dx, y = cy + dy;
    if (x >= 0 && y >= 0 && x < T && y < T) f[y * T + x] = k === 3 ? shade(f[y * T + x], 0.62) : g[k];
  }
  return f;
};
const books = (roll) => {
  const wood = planks(roll, OAK), spines = ['#8e2f2a', '#2f5d8c', '#c9a13b', '#3f6b45', '#6b3f77', '#b9b2a0', '#a4562a', '#27457a'].map(rgb), f = wood.slice();
  for (const top of [2, 9]) {
    let last = -1;
    for (let x = 1; x < T - 1;) {
      const wide = Math.min(roll() < 0.45 ? 1 : 2, T - 1 - x), low = roll() < 0.3 ? 1 : 0;
      let k = Math.floor(roll() * spines.length); if (k === last) k = (k + 3) % spines.length; last = k;
      for (let dx = 0; dx < wide; dx++) for (let y = top; y < top + 5; y++) {
        f[y * T + x + dx] = y < top + low ? rgb('#2a1c10') : shade(spines[k], (dx ? 0.78 : 1) * (y === top + 4 ? 0.75 : y === top + low + 1 ? 1.25 : 1));
      }
      x += wide;
    }
  }
  return f.map((c, i) => { const x = i % T, y = Math.floor(i / T); return y === 1 || y === 8 || y === 15 || ((x === 0 || x === 15) && y > 1) ? shade(wood[i], 0.72) : y === 7 || y === 14 || y === 0 ? shade(rgb('#b89865'), 0.95) : c; });
};
/** Smooth stuff with a worked edge. */
const slab = (roll, tones, rim = 0.9, long = 5) => { const tone = from(tones), n = runs(roll, long); return face((x, y) => shade(tone(n(x, y)), x === 0 || y === 0 ? 1.03 : x === 15 || y === 15 ? rim : 1)); };

// The kinds: what is on top, on the walls and beneath; `ink`, what the glyph is cut or set in; `plate`, the calm
// ground kept round it, so that no speck of the stuff can pass for a stroke.
const kind = (top, side, bottom, ink, plate) => ({ top, side, bottom: bottom || side, ink, plate });
const plain = (draw, ink, plate) => kind(draw, draw, draw, ink, plate);
const GRASS = from(['#5f8a3c', '#6b9844', '#76a34c', '#76a34c', '#82ae57']), SNOW = from(['#dfe9ee', '#eaf2f5', '#f4f8fa', '#f8fbfc']);
const over = (tone, long) => (roll) => { const n = runs(roll, long); return face((x, y) => tone(n(x, y))); };
const KINDS = {
  log: kind(rings, bark, rings, '#3a2814', '#ad8a55'),
  grass: kind(over(GRASS, 1.5), (roll) => { const n = runs(roll, 1.5); return turf(roll, (x, y) => GRASS(n(x, y))); }, dirt, '#20330f', '#76a34c'),
  snow: kind(over(SNOW, 3), (roll) => { const n = runs(roll, 3); return turf(roll, (x, y) => SNOW(n(x, y))); }, dirt, '#33475a', '#f0f5f8'),
  sand: plain((roll) => { const n = runs(roll, 2.6), tone = from(['#cfc08e', '#d8ca9a', '#dfd2a4', '#dfd2a4', '#e7dcb3']); return face((x, y) => tone(n(x, y))); }, '#5e4a22', '#ddd0a2'),
  prismarine: plain((roll) => {
    const at = pieces(roll, 4), tone = from(['#4d9488', '#5aa595', '#69b3a2', '#7cc0ad']);
    return face((x, y) => { const p = at(x, y); return p.edge < 0.9 ? rgb('#3c7a74') : shade(tone(p.own), p.lit > 1.5 ? 1.08 : 1); });
  }, '#e2fff4', '#478d82'),
  diamond: plain((roll) => ore(roll, ['#c9fbf4', '#4fe0d8', '#2bb3b4'], [[2, 2], [11, 1], [6, 6], [13, 7], [2, 9], [9, 11], [4, 13], [13, 13]]), '#1d2226', '#87888a'),
  bricks: plain((roll) => masonry(roll, { tall: 4, wide: 8, tones: ['#86402f', '#944a37', '#a05440', '#a95c47'], mortar: '#b5a79b' }), '#f6e6d2', '#94493a'),
  bookshelf: kind((roll) => planks(roll, OAK), books, (roll) => planks(roll, OAK), '#3a2814', '#b08f5b'),
  quartz: plain((roll) => slab(roll, ['#e6dfd6', '#ece6de', '#f0ebe4', '#f3efe9'], 0.86), '#45403c', '#eee8e0'),
  pumpkin: kind((roll) => {
    const n = runs(roll, 2.4), tone = from(['#c4700f', '#d07b14', '#db871b']);
    return face((x, y) => { const a = Math.atan2(y - 7.5, x - 7.5) / Math.PI * 4 + 8.5, r = Math.hypot(x - 7.5, y - 7.5); return shade(tone(n(x, y)), r > 3.4 && Math.abs(a - Math.round(a)) < 0.13 ? 0.72 : 1); });
  }, (roll) => {
    const n = runs(roll, 4, true), tone = from(['#cb7411', '#d98217', '#e58f21']);
    return face((x, y) => shade(tone(n(x, y)), ([0.7, 0.92, 1.04, 1, 0.84][(x + 2) % 5]) * (y === 0 ? 0.86 : y > 14 ? 0.8 : 1)));
  }, null, '#3d1c04', '#d7831a'),
  obsidian: plain((roll) => { const n = runs(roll, 2.2), m = runs(roll, 3, true), tone = from(['#0f0b18', '#161022', '#1d152e', '#271c3d', '#3a2a58']); return face((x, y) => tone(0.55 * n(x, y) + 0.45 * m(x, y))); }, '#e6d8ff', '#1a132a'),
  cobblestone: plain((roll) => {
    const at = pieces(roll, 4), n = runs(roll, 2), tone = from(['#76777a', '#858689', '#939497', '#a1a2a5']);
    return face((x, y) => { const p = at(x, y); return p.edge < 1.3 ? shade(rgb('#54555a'), 0.9 + 0.2 * n(x, y)) : shade(tone(p.own), p.lit > 1.2 ? 1.12 : p.lit < -2 ? 0.86 : 1); });
  }, '#17181b', '#96979a'),
  planks: plain((roll) => planks(roll, OAK), '#3a2814', '#b08f5b'),
  stoneBricks: plain((roll) => {
    const f = masonry(roll, { tall: 8, wide: 16, tones: ['#77787a', '#7f8082', '#88898b'], mortar: '#58595c', lit: 1.18, dark: 0.84 }), n = runs(roll, 2.5), moss = from(['#5c7038', '#6a7f41']);
    return f.map((c, i) => { const x = i % T, y = Math.floor(i / T); return n(x, y) > 0.84 && (y % 8 > 4 || y % 8 === 0) ? moss(roll()) : c; });
  }, '#17181b', '#88898b'),
  // Kept for works to come.
  gold: plain((roll) => ore(roll, ['#fff3a0', '#f2c62f', '#c98d17'], [[3, 1], [12, 3], [7, 6], [2, 10], [12, 11], [7, 13]]), '#1d2226', '#87888a'),
  terracotta: plain((roll) => { const n = runs(roll, 6), band = ['#a4562f', '#a4562f', '#b8693b', '#8c4427', '#c98a5c', '#a4562f', '#9a4e2b', '#d9b48f']; return face((x, y) => shade(rgb(band[y >> 1]), 0.96 + 0.08 * n(x, y))); }, '#30120a', '#ac6038'),
  amethyst: plain((roll) => { const at = pieces(roll, 4), tone = from(['#7a55b5', '#8a65c6', '#9d79d6', '#b796e6']); return face((x, y) => { const p = at(x, y); return shade(tone(p.own), p.edge < 1 ? 0.76 : p.lit > 1.5 ? 1.12 : 1); }); }, '#24123f', '#9672d0'),
  hay: kind((roll) => { const n = runs(roll, 1.6), tone = from(['#b08a1d', '#c49c26', '#d6af35']); return face((x, y) => { const r = Math.floor(Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5))); return shade(tone(n(x, y)), r % 2 ? 0.86 : 1); }); },
    (roll) => { const n = runs(roll, 4, true), tone = from(['#a8821a', '#c49c26', '#d9b43a']); return face((x, y) => (y === 3 || y === 4 || y === 11 || y === 12 ? shade(rgb('#a5372a'), y % 2 ? 1 : 0.8) : tone(n(x, y)))); }, null, '#3c2a06', '#c9a22c'),
  iron: plain((roll) => { const n = runs(roll, 7); return face((x, y) => shade(rgb(y % 4 === 3 ? '#b4b6ba' : '#d2d4d8'), 0.97 + 0.05 * n(x, y))); }, '#2c2f36', '#d2d4d8'),
  darkPlanks: plain((roll) => planks(roll, ['#3d2612', '#452b15', '#4d3119', '#543720']), '#e2c48e', '#472d16'),
  lapis: plain((roll) => slab(roll, ['#1d3f94', '#2349a6', '#2b55b6', '#3a66c6'], 0.8, 2.2), '#dfe8ff', '#2650ae'),
};

// Who gets which. The three corners are logs, the posts of the frame. Between them, as the works are set out:
// first the land, from the lawn past the sea and the beach down to the mine and up to its brickworks; then the
// house and its garden; then the cold keep: snow, cobbles, boards, dressed stone. Within a side no two
// neighbours share a hue or a weight. A kind belongs to the work's id, so it is the work's own wherever it stands.
const WORKS = {
  me: 'grass', sonar: 'prismarine', blink: 'sand', posters: 'diamond', 'curve-explorer': 'bricks',
  karchive: 'bookshelf', zaychess: 'quartz', eqoscan: 'pumpkin', asteroids: 'obsidian',
  thaw: 'snow', sisyphus: 'cobblestone', cue: 'planks', scic: 'stoneBricks',
};
/** The kind of every block round the loop. A work not named above takes the first kind that no work has yet; when
 *  all are taken they go round again, never the same as a neighbour. */
function chosen(blocks) {
  const own = blocks.map((b) => (b.step < 0 ? 'log' : Object.hasOwn(WORKS, b.id ?? '') ? WORKS[b.id] : null));
  const names = Object.keys(KINDS).filter((k) => k !== 'log'), spare = names.filter((k) => !own.includes(k)).reverse();
  let turn = 0;
  own.forEach((k, i) => {
    if (k) return;
    let next = spare.pop();
    while (!next || next === own[i - 1] || next === own[i + 1]) next = names[turn++ % names.length];
    own[i] = next;
  });
  return own;
}

// The picture: a row a block, and across it the tread with its glyph as it stands on a wide screen, the tread with the
// glyph a quarter turn on (portrait), the walls, the underside. Alpha is the texel as the orb lights it: how
// light it is beside the rest of its face, so that every kind of block glows alike when it is the lit one.
const FACES = 4;
const FINE = 2;               // the glyph's own texels to one of the block's, each way: a stroke needs them to keep its bends
const W = T * FINE;           // a face in the picture
const HALO = 3;               // ...and how far round a stroke the block's own specks are smoothed away
const CUT = -0.1;             // the glyph's units: how far inside a stroke a texel must lie to be of it, so that gaps stay gaps
function paint(blocks) {
  const width = FACES * W, height = blocks.length * W, data = new Uint8Array(width * height * 4), kinds = chosen(blocks);
  const luma = (c) => c.reduce((sum, v, i) => sum + [0.2126, 0.7152, 0.0722][i] * (v / 255) ** 2.2, 0);
  const lay = (row, col, colours, marked = null) => {
    const mean = colours.reduce((sum, c) => sum + luma(c), 0) / colours.length;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const own = colours[Math.floor(y / FINE) * T + Math.floor(x / FINE)], [c, lit] = marked?.(x, y, own) ?? [own, 0], at = ((row * W + y) * width + col * W + x) * 4;
      c.forEach((v, k) => { data[at + k] = Math.round(v); });
      data[at + 3] = Math.round(255 * (lit || Math.min(0.8, 0.3 * (luma(c) / mean) ** 0.6)));
    }
  };
  blocks.forEach((b, row) => {
    const { top, side, bottom, ink, plate } = KINDS[kinds[row]], seed = [...kinds[row]].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 7);
    const tread = top(dice(seed)), [inked, ground] = [ink, plate].map(rgb), pale = luma(inked) > luma(ground);
    const lip = blend(ground, pale ? [0, 0, 0] : [255, 255, 255], pale ? 0.45 : 0.4);
    for (const turned of [0, 1]) {
      if (b.step < 0) { lay(row, turned, tread); continue; }
      const long = 2 * b.half[0], unit = 24 / (W * 14 / T);   // fourteen of the sixteen; and a tread is not quite square
      const cut = Array.from({ length: W * W }, (_, i) => {
        const u = (i % W - (W - 1) / 2) * unit * Math.max(1, long), v = (Math.floor(i / W) - (W - 1) / 2) * unit / Math.min(1, long);
        return b.mark(turned ? v : u, turned ? -u : v) < CUT;
      });
      const is = (x, y) => x >= 0 && y >= 0 && x < W && y < W && cut[y * W + x];
      const [hx, hy] = turned ? [1, 0] : [0, -1];   // toward the glyph's head
      lay(row, turned, tread, (x, y, c) => {
        if (is(x, y)) return [inked, 0.02];
        if (is(x + hx, y + hy)) return [lip, pale ? 0.2 : 0.5];   // cut, its lower lip catches the day; inlaid, it stands proud and shades it
        for (let dy = -HALO; dy <= HALO; dy++) for (let dx = -HALO; dx <= HALO; dx++) if (Math.abs(dx) + Math.abs(dy) <= HALO + 1 && is(x + dx, y + dy)) return [blend(c, ground, 0.88), 0.3];
        return null;
      });
    }
    lay(row, 2, side(dice(seed + 1)));
    lay(row, 3, bottom(dice(seed + 2)));
  });
  return { width, height, data };
}

const SURFACE = /* glsl */ `
  uniform sampler2D uPaint;      // the blocks, drawn (paint, above)
  Surface drawn(SurfaceIn s, float tread) {
    const float W = ${W}.0;
    // The point in the block's own axes, 0..1 across it: along its side, down from its tread, and across.
    vec3 q = s.rest - (vRest - vBox), side = 1.0 - s.travel - s.up;
    float along = 0.5 + 0.5 * dot(q, s.travel) / dot(s.ext, s.travel);
    float down = 0.5 - 0.5 * dot(q, s.up) / dot(s.ext, s.up);
    float over = 0.5 - 0.5 * dot(q, side) / dot(s.ext, side);
    float lies = dot(s.n, s.up);
    bool inside = min(s.edge.x, min(s.edge.y, s.edge.z)) > 9.0e2;            // within the doorway: no tread there
    float face = lies > 0.5 && !inside ? tread : abs(lies) > 0.5 ? 3.0 : 2.0;
    vec2 at = abs(lies) > 0.5 ? vec2(along, over) : vec2(abs(dot(s.n, s.travel)) > 0.5 ? over : along, down);
    // One texel, its edges one pixel soft at any angle: the filter does it, asked just beside the edge.
    vec2 p = at * W, near = floor(p + 0.5);
    p = clamp(near + clamp((p - near) / max(fwidth(p), 1.0e-4), -0.5, 0.5), 0.5, W - 0.5);
    vec4 texel = texture2D(uPaint, (vec2(face, s.block) * W + p) / vec2(textureSize(uPaint, 0)));
    // A face the orb holds (vOwn.x: src/monument.js) is all orb-light: every kind as bright as the next, its texture kept.
    float held = inside ? 1.0 : step(0.5, vOwn.x);
    return Surface(mix(texel.rgb, vec3(texel.a), held), vec3(0.0), 0.0, 1.0, vec3(0.0));
  }
  Surface surfaceAt(SurfaceIn s) { return drawn(s, 0.0); }
`;
// The glyph is in the picture, twice: this only picks the one that stands upright.
const GLYPH = /* glsl */ `
  Surface glyphOn(Surface m, SurfaceIn s) { if (uGlyphTurn > 0.5) return drawn(s, 1.0); return m; }
`;

const AIR = /* glsl */ `
  vec3 airAt(AirIn a) {
    // The game's day: one blue, with its fog's haze blending in toward the horizon (the
    // monument's foot), and the same haze on below it.
    float vh = a.frag.y / max(a.uv.y, 1.0e-4);                               // the frame's height, device pixels
    float horizon = clamp(a.uv.y + (-0.95 - a.toCentre.y) * a.radius / vh, 0.05, 0.6);   // its uv.y (PLACE.footDepth)
    float h = smoothstep(horizon, horizon + 0.42, a.uv.y);
    return mix(${lin('#a9c8ff')}, ${lin('#78a7ff')}, h);
  }
`;

const LIGHT = /* glsl */ `
  // The experience orb: a round sprite of eight texels, its colour swirling between the game's
  // lime and yellow, a lighter core, a darker rim, bobbing a texel or two; and the glow it
  // casts on the air (part 0), under the stone.
  const float TX = 0.036;   // beams per texel of the orb (its diameter 8 texels, 0.29 beams)
  const float H = 1.0;      // beams: half the quad (LANTERN.haloSize / 2)
  vec2 orbTexel(LightIn l) {
    float bob = floor(sin(l.time * 2.4) * 1.5 + 0.5);                        // texels up and down
    return floor(l.uv * H / TX) - vec2(0.0, bob) + 0.5;                       // the texel's centre
  }
  float lightCover(LightIn l) {
    vec2 m = orbTexel(l);
    if (l.part < 0.5) {
      float r2 = dot(l.uv * H, l.uv * H);
      return exp(-r2 / 0.11) * 0.55 * min(l.power, 1.5);
    }
    return step(length(m), 4.0) * min(l.power, 1.0);
  }
  vec3 lightAt(LightIn l) {
    float cover = lightCover(l);
    if (l.part < 0.5) return ${disp('#9dff3c')} * cover;
    vec2 m = orbTexel(l);
    float d = length(m);
    // The swirl: a slow cycle, each texel a little ahead or behind its neighbours.
    float phase = l.time * 2.2 + (m.x - m.y) * 0.45 + hash12(m) * 0.8;
    vec3 c = mix(${disp('#7fff00')}, ${disp('#fff52a')}, smoothstep(-0.1, 1.0, sin(phase)));   // mostly lime, yellow passing through
    c = mix(c, ${disp('#f6ffd0')}, 0.55 * (1.0 - step(1.6, d)));              // the core
    c *= 1.0 - 0.22 * step(3.1, d);                                           // the rim
    return c * cover;
  }
`;

const MOTE = /* glsl */ `
  vec4 moteAt(MoteIn m) {
    // A square, on or off: the game's particles.
    float on = step(max(abs(m.pc.x), abs(m.pc.y)), 0.85);
    // It blinks in steps, each mote on its own clock, and its weight is one of a few levels.
    float blink = step(0.35, hash12(vec2(floor(m.time * 3.0 + m.seed.x * 10.0), m.seed.y * 50.0)));
    float a = floor(m.alpha * blink * 16.0) / 16.0;
    // Lime near the orb, white specks beyond; burst motes are the dust of a block landing.
    vec3 c = mix(vec3(0.95), mix(uAccent, ${disp('#f6ffd0')}, m.seed.z), m.chroma);
    c = mix(c, ${disp('#e8dcc4')}, m.kind);
    return vec4(c * a * on, 1.0);
  }
`;

export default {
  config: {
    PLACE: {
      grain: 0.003,        // just enough to keep the sky's fall from banding
    },
    SHADING: {
      // The game's three tones, top 1.0 and the walls 0.8 and 0.6 (sRGB), as the reference
      // render of a stone block shows: in linear light 1.0 / 0.61 / 0.325 (y / z / x), which
      // these land on (0.98 / 0.61 / 0.32). No screen-fixed light: the game has none.
      keyWrapPower: 3.5,
      fillWrapPower: 1.0,
      key: 1.0,
      fill: 0.15,
      ambient: 0.2,
      topLight: 0,
      aoStrength: 0.5,     // the game's smooth lighting: a little contact shadow, no more
      grainAmount: 0,
      jointDarken: 0,
      bevelGain: 0,
      wearGain: 0,
      wearWidth: 0.002,
      lineWidthPx: 0.2,
      mistFloor: 1.0,      // the game lights everything alike: no darkening far from the focus
      dimSelected: 0.3,
      lanternWhite: [0.14, 0.17, 0.12],   // a faces the orb does not hold takes a faint lime-white
      lanternEdge: 0,
      glowRadius: 1.25,
      lightRadius: 0.14,   // the orb's radius, beams
    },
    LANTERN: {
      blend: 'over',       // the orb is a solid thing on the bright sky (src/theme.js)
      haloSize: 2.0,
      trailSize: 0.2,
      trailGain: 0.12,
    },
    DUST: {
      ambientCount: 60,
      burstCount: 60,
      fall: [-0.008, -0.014],   // the particles rise
      wander: 0.02,
      size: [4, 2],
      alpha: [0.12, 0.3],
      twinkle: 0,               // the motes blink in the hook instead
      depth: 12,
    },
  },
  paint,
  glsl: { surface: SURFACE, glyph: GLYPH, air: AIR, light: LIGHT, mote: MOTE },
};
