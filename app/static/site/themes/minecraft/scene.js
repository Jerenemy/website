// THEME: minecraft. The homepage's world as the game builds it: grass, oak planks and stone (16 x 16
// texels a face, drawn below), flat-shaded under the game's three face tones; a sky that keeps the
// visitor's own hour, season and weather (head.js); an experience orb for the light; square particles.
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
// away from the triangle. So the loop is a small world with its own ground.
const T = 16;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const shade = (c, k) => c.map((v) => Math.max(0, Math.min(255, v * k)));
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
// The stuff, in the game's own range of colours. Repeats weigh a colour.
const DIRT = from(['#593d29', '#593d29', '#79553a', '#79553a', '#79553a', '#966c4a', '#966c4a', '#966c4a', '#b9855c', '#b9855c']);
const STONE = from(['#686868', '#747474', '#747474', '#747474', '#7f7f7f', '#7f7f7f', '#7f7f7f', '#7f7f7f', '#7f7f7f', '#8f8f8f']);
const GRASS = from(['#527a31', '#5f8c39', '#699a40', '#699a40', '#74a848', '#74a848', '#7fb551', '#8dc25e']);
const OAK = from(['#9f844d', '#af8f55', '#af8f55', '#b8945f', '#b8945f', '#b8945f', '#c29d62', '#c29d62']);
const SEAM = from(['#674d2e', '#7e6237', '#7e6237']);

const grass = (roll) => face(() => GRASS(roll()));
/** Clods of one to three texels, and a pebble here and there. */
const dirt = (roll) => { const n = runs(roll, 1.35); return face((x, y) => (roll() < 0.035 ? rgb(roll() < 0.5 ? '#878787' : '#6c6c6c') : DIRT(n(x, y)))); };
/** Soil under a fringe of grass two to four texels deep, its hem in shade. */
const turf = (roll) => {
  const soil = dirt(roll), deep = Array.from({ length: T }, () => [2, 3, 3, 3, 4, 4, 5][Math.floor(roll() * 7)]);
  return face((x, y) => (y < deep[x] ? shade(GRASS(roll()), y === deep[x] - 1 ? 0.78 : 0.94) : soil[y * T + x]));
};
/** Long flat smears of four greys. */
const stone = (roll) => { const n = runs(roll, 3.4); return face((x, y) => STONE(n(x, y))); };
/** Four boards, the grain along them, a dark seam under each and one butt joint in it. */
const planks = (roll) => {
  const n = runs(roll, 4.2), joint = [7, 15, 5, 13];
  return face((x, y) => {
    if (y % 4 === 3) return SEAM(roll());
    if (x === joint[y >> 2]) return rgb(y % 4 === 0 ? '#967441' : '#7e6237');
    return x === (joint[y >> 2] + 1) % T ? rgb('#c29d62') : OAK(n(x, y));
  });
};

// Three kinds and no more: what is on top, on the walls and beneath; and how the glyph is cut into the top: how
// much of the block's own colour is left in it, and in the lip that catches the light.
const KINDS = {
  grass: { top: grass, side: turf, bottom: dirt, cut: 0.3, lip: 1.32 },
  planks: { top: planks, side: planks, bottom: planks, cut: 0.32, lip: 1.22 },
  stone: { top: stone, side: stone, bottom: stone, cut: 0.32, lip: 1.4 },
};
// A side of the loop is built of one kind. A block keeps its own when the works change places, so they mix then.
const SIDES = ['grass', 'planks', 'stone'];

// The picture: a row a block, and across it the tread with its glyph as it stands on a wide screen, the tread with the
// glyph a quarter turn on (portrait), the walls, the underside. Alpha is the texel as the orb lights it: how
// light it is beside the rest of its face, so that every kind of block glows alike when it is the lit one.
const FACES = 4;
const FINE = 2;               // the glyph's own texels to one of the block's, each way: a stroke needs them to keep its bends
const W = T * FINE;           // a face in the picture
const CUT = -0.1;             // the glyph's units: how far inside a stroke a texel must lie to be of it, so that gaps stay gaps
function paint(blocks) {
  const width = FACES * W, height = blocks.length * W, data = new Uint8Array(width * height * 4);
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
    const { top, side, bottom, cut: deep, lip } = KINDS[SIDES[b.side % 3]], seed = 101 + row * 977;   // no two alike, as the game turns them about
    const tread = top(dice(seed));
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
        if (is(x, y)) return [shade(c, deep), 0.03];
        if (is(x + hx, y + hy)) return [shade(c, lip), 0.6];   // the cut's lower lip catches the day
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
  uniform vec3 uDay;             // what the sky lights them by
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
    return Surface(mix(texel.rgb * uDay, vec3(texel.a), held), vec3(0.0), 0.0, 1.0, vec3(0.0));
  }
  Surface surfaceAt(SurfaceIn s) { return drawn(s, 0.0); }
`;
// The glyph is in the picture, twice: this only picks the one that stands upright.
const GLYPH = /* glsl */ `
  Surface glyphOn(Surface m, SurfaceIn s) { if (uGlyphTurn > 0.5) return drawn(s, 1.0); return m; }
`;

// The sky: the visitor's own hour, season and weather (head.js), brought up to date every half minute.
const SKY = { uSkyTop: { value: [0.19, 0.39, 1] }, uSkyLow: { value: [0.4, 0.58, 1] }, uDisc: { value: [0.5, 0, 0, 0.5] }, uStars: { value: 0 },
  uCloud: { value: [0.45, 0.8, 1] }, uFall: { value: [0, 0] }, uDay: { value: [1, 1, 1] } };
function look() {
  const s = globalThis.__sky?.now();
  if (!s) return;
  const wet = s.kind === 'rain' || s.kind === 'snow', { linear } = globalThis.__sky;
  SKY.uSkyTop.value = linear(s.top); SKY.uSkyLow.value = linear(s.low); SKY.uDay.value = linear(s.lit);
  SKY.uDisc.value = [s.across, s.up ? 0 : 1, wet ? 0 : 1, s.moon];
  SKY.uStars.value = wet ? 0 : Math.min(1, Math.max(0, (-3 - s.high) / 9));
  SKY.uCloud.value = [{ clear: 0.36, cloud: 0.56, rain: 0.6, snow: 0.6 }[s.kind], s.dark ? 0.5 : wet ? 0.28 : 0.75, s.dark ? 0.03 : 1];
  SKY.uFall.value = [s.kind === 'rain' ? 1 : 0, s.kind === 'snow' ? 1 : 0];
}
if (globalThis.document) { look(); setInterval(look, 30000); }

const AIR = /* glsl */ `
  uniform vec3 uSkyTop, uSkyLow;
  uniform vec4 uDisc;       // how far across, 0 the sun or 1 the moon, whether it shows, the moon's age
  uniform float uStars;
  uniform vec3 uCloud;      // how much of the sky, how solid, how bright
  uniform vec2 uFall;       // rain, snow
  vec3 airAt(AirIn a) {
    float vh = a.frag.y / max(a.uv.y, 1.0e-4);                               // the frame's height, device pixels
    float horizon = clamp(a.uv.y + (-0.95 - a.toCentre.y) * a.radius / vh, 0.05, 0.6);   // its uv.y (PLACE.footDepth)
    vec3 c = mix(uSkyLow, uSkyTop, smoothstep(horizon, horizon + 0.5, a.uv.y));
    float tx = max(1.0, floor(vh / 260.0 + 0.5));                            // a texel of the sky's own things, device pixels
    vec2 p = floor(a.frag / tx);

    if (uStars > 0.0) {
      vec2 cell = floor(p / 11.0), at = floor(vec2(hash12(cell + 3.1), hash12(cell + 71.7)) * 10.0);
      float on = step(0.62, hash12(cell + 19.3)) * step(max(abs(p.x - cell.x * 11.0 - at.x), abs(p.y - cell.y * 11.0 - at.y)), 0.5);
      c += on * uStars * (0.12 + 0.6 * hash12(cell + 40.9)) * smoothstep(horizon, horizon + 0.25, a.uv.y);
    }
    if (uDisc.z > 0.0) {
      // Square, as everything is: it rises on the left, stands over the monument at its height, and sets on the right.
      float turn = 3.14159 * uDisc.x, foot = a.aspect < 1.0 ? 0.36 : horizon;
      vec2 mid = vec2(0.5 - 0.24 * cos(turn), mix(foot, 0.79, sin(turn))) * vec2(a.aspect, 1.0) * vh;
      float side = max(2.0, floor(vh * 0.0085));                             // a texel of the disc
      vec2 q = floor((a.frag - mid) / side) + 0.5;                           // its eight texels each way: -3.5 .. 3.5
      float far = max(abs(q.x), abs(q.y));
      if (uDisc.y < 0.5) {
        c = mix(c, vec3(1.0, 0.86, 0.42), 0.3 * step(far, 7.0) * (1.0 - far / 9.0));
        if (far < 4.0) c = far < 3.0 ? vec3(1.0, 0.98, 0.82) : vec3(1.0, 0.87, 0.42);
      } else if (far < 4.0) {
        float phase = floor(uDisc.w * 8.0 + 0.5), edge = mod(phase, 8.0);    // the game's eight, by the moon's true age
        float lit = edge < 4.5 ? step(4.0 - 2.0 * edge, q.x) : step(q.x, 12.0 - 2.0 * edge);
        vec3 grey = vec3(0.62, 0.66, 0.74) * (hash12(floor(q) + 5.0) > 0.8 ? 0.72 : 1.0);
        c = mix(c, grey, max(lit, 0.05));
      }
    }
    // Clouds: flat, white and square, on a ceiling that runs away to the horizon.
    float rise = a.uv.y - horizon;
    if (rise > 0.03) {
      vec2 lie = vec2((a.uv.x - 0.5) * a.aspect, 1.0) * (1.6 / (rise + 0.12));
      vec2 cell = floor(lie * 6.5 + vec2(a.time * 0.06, 0.0));
      float thick = vnoise(cell * 0.31 + 11.0) * 0.8 + hash12(cell) * 0.2;
      float cover = step(1.0 - uCloud.x, thick) * smoothstep(0.03, 0.3, rise) * uCloud.y;
      c = mix(c, uCloud.z * mix(vec3(0.45, 0.65, 1.3), vec3(0.92, 0.96, 1.0), uCloud.z), cover);
    }
    if (uFall.x > 0.0) {
      // Rain: every third column or so a run of short pale strokes, each falling at its own pace.
      float own = hash12(vec2(p.x, 3.0)), dash = 5.0 + floor(own * 6.0);
      float at = mod(p.y + floor(a.time * (150.0 + 70.0 * own)) + floor(own * 900.0), 46.0 + floor(own * 40.0));
      c = mix(c, vec3(0.32, 0.45, 0.85), 0.42 * step(0.6, hash12(vec2(p.x, 9.0))) * step(at, dash));
    }
    if (uFall.y > 0.0) for (int i = 0; i < 2; i++) {
      // Snow: a flake to a square of the air, two depths of it, drifting as it comes down.
      float k = float(i), wide = 15.0 + 8.0 * k;
      vec2 s = p + vec2(floor(sin(a.time * 0.5 + k * 2.0) * 5.0), floor(a.time * (17.0 + 10.0 * k)));
      vec2 cell = floor(s / wide), at = floor(vec2(hash12(cell + k * 31.0), hash12(cell + 57.0 + k)) * (wide - 2.0));
      vec2 off = s - cell * wide - at;
      c = mix(c, vec3(0.95), 0.85 * step(0.35, hash12(cell + 7.7)) * step(0.0, min(off.x, off.y)) * step(max(off.x, off.y), k + 0.5));
    }
    return c;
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
  uniforms: SKY,
  glsl: { surface: SURFACE, glyph: GLYPH, air: AIR, light: LIGHT, mote: MOTE },
};
