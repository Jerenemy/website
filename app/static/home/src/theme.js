// THE THEME CONTRACT for the homepage's world. The site's look is tokens (static/site/tokens.css);
// a theme is a folder, static/site/themes/<name>/, whose theme.css overrides them. The scene
// renders its own world (stone, air, light, dust) in shaders, which no stylesheet reaches, so a
// theme that changes the world adds a scene.js beside its theme.css, a plain ES module with no
// imports, exporting an object of this shape (every part optional):
//
//   export default {
//     config: { PALETTE: {…}, PLACE: {…}, SHADING: {…}, MOTION: {…}, LANTERN: {…}, DUST: {…}, … },
//     glsl: { surface: `…`, glyph: `…`, air: `…`, light: `…`, mote: `…` },
//     body: { kind: 'soft' | 'mesh', … },   // only when the blocks are not boxes (THE BODY, below)
//     paint: (blocks) => ({ width, height, data }),   // a picture of its own, drawn once (THE PAINT, below)
//   };
//
// `config` is laid over src/config.js before the scene is built (deep-merged; arrays, such as a
// colour, are replaced whole), so a theme tunes the key light, the mist, the halo or the motes by
// name, and never has to rewrite a shader to do it. `glsl` holds the five looks a theme can
// draw itself, one shader chunk each, every one defining a function the scene's shaders call:
//
//   surface  Surface surfaceAt(SurfaceIn s)   the blocks' material (src/monument.js); optionally also
//            float surfaceCover(SurfaceIn s), the fragment's coverage (0..1; default 1): a theme whose
//            blocks are not boxes carves their outline with it. silhouetteCover(s, r), below, is the
//            coverage of a box whose arrises are rounded by r beams, antialiased: the usual answer.
//   glyph    Surface glyphOn(Surface m, SurfaceIn s)   the work's glyph (src/glyphs.js) in that material: asked on a
//            step's tread, it takes the material there and gives it back marked. glyphFit, glyphPlace, glyphAt and
//            glyphSlope (src/glyphTexture.js glyphGLSL) say where the strokes are; how they are made is the theme's.
//   air      vec3 airAt(AirIn a)              the air behind everything (src/backdrop.js)
//   light    vec3 lightAt(LightIn l)          the light itself as drawn (src/lantern.js); with
//            LANTERN.blend 'over' also float lightCover(LightIn l), its coverage
//   mote     vec4 moteAt(MoteIn m)            one mote of dust (src/dust.js)
//
// The structs are declared below (THEME_GLSL) and prepended to every chunk, with the helpers of
// src/glsl.js (toSRGB, hash12, grain) and the noise functions here (hash13, valueNoise, vnoise).
// A chunk may define its own helper functions before the one the contract names. The defaults
// below ARE the scene's own world (void), and the reference for what each hook must deliver.
// A hook replaces the void's whole, so the config values only the void's reads are moot beside it:
// PALETTE.stoneAlbedo and SHADING.mottling/speckle/blockVariance beside a `surface`; PLACE.airDeep/
// airLift/rampDrift/pocket*/mist/vignette beside an `air`; LANTERN.haloGain/haloGrain/bloom/bloomGain
// and PALETTE.coreDisplay beside a `light` (LANTERN.haloSize still sizes the quad, trailGain the
// comet). Screened (the default LANTERN.blend), the light can only brighten the frame, so over a
// bright air a halo thins toward white; a theme with a bright air sets LANTERN.blend to 'over' and
// draws its light with coverage (lightCover) instead, opaque where it wants to be.
// Derivatives (fwidth, dFdx) are available in every hook: a thin procedural line (a crack, a grain
// line) is antialiased by the fwidth of the smooth coordinate it is drawn on, never of the line
// itself. A chunk is a JS template literal: a backtick inside a GLSL comment ends it early, and the
// module then fails to load (the console warns and the scene keeps its own world).
// Mind GLSL's reserved words when naming variables: `half`, `patch`, `filter`, `input`, `output`,
// `sample`, `fixed`, `long`, `short`, `double` are among the ones that fail to compile.
//
// THE PAINT. A material that is drawn, not computed, is a picture: `paint` is called once, before the first
// frame, and what it returns (RGBA bytes, the colours sRGB, row 0 at v = 0) is the sampler2D uPaint, declared
// by the chunk that reads it (the colours are read as linear light; alpha comes as it is). It is given
// every block round the loop: { index (SurfaceIn.block), id (its work's; null on a corner), side, step (-1: a
// corner), half: [along, up, across], mark(x, y) }, the last its glyph's signed distance at a point, all in the
// glyph's own units (24 across, y down, from its centre; below 0 inside a stroke).
//
// THE UNIFORMS. What a theme changes while the page stands (an hour, a weather) it keeps in `uniforms`, cells of the form
// { name: { value } } (static/flint/flint.js, THE UNIFORMS): the air and the blocks both have them, and a chunk that reads one declares it.
//
// THE BODY. Without one the blocks are the boxes of src/monument.js and `surface` is their stuff. A
// theme whose blocks have another form gives a `body` instead (its `surface` is then moot), and
// src/body.js draws it, with the seam, the lens, the splay, the door's frame and the light already
// solved. Both kinds hand their fragments to one function, `look`:
//
//   look     Lit lookAt(BodyIn b)             the stuff, and how it is lit (the structs: BODY_GLSL below)
//
//   kind 'soft': one smooth body per block, melting into its neighbours where they touch.
//   shape    float shapeAt(vec3 q, ShapeIn s) the signed distance of one body, in the block's own
//            coordinates; it must be star-shaped about its centre. The scene stretches, squashes,
//            trails and ripples it as the block moves (`motion` overrides MOTION_SOFT, src/body.js).
//   merge    beams: how far apart two skins feel each other and neck (0.3)
//   mingle   beams: how wide their colours run together there (0.24)
//   detail   the grid across one of a body's six faces (18; coarser with many works, and on phones). The field is
//            asked at the grid's points and nowhere else, and what it answers is smoothed between them, so a shape's
//            own waves must be broad beside a cell of it (about 5 degrees, seen from the centre).
//
//   notes    { count, at(block, k, time, now) => [x, y, z, w] }: up to `count` things a look must know of each body
//            and would otherwise work out again at every pixel (where its bubbles are). Asked once a frame, read
//            back with noteOf(b.block, k). `now`: { lift, emphasis, aloft }, what the body is doing this frame, for a theme whose bodies
//            remember it. `changed()`, optional: true once when they have changed while time stood still.
//
//   kind 'mesh': a rigid body per block, built once.
//   mesh     (kit, block) => void, called per block with { index, count, side, step (-1: a corner), steps,
//            half: [along, up, across] }; kit.box({ at, half, r, seg, part }) and kit.stud({ at, radius,
//            height, r, seg, tip, part }) add rounded pieces, in beams from the block's centre, [along the
//            travel, up the tread, across]; kit.carve({ half, field, r, seg, grid, part }) a box no machine made, its
//            surface wherever field(p), a signed distance near a rounded box's, is 0; kit.tenon({ deep, long, r, seg, part })
//            the joint that holds the block to the one before it: `deep` inside its faces, `long` past its end. `part`, four numbers, comes back as BodyIn.part.
//
//            kit.ball({ seg, round, part }) a ball of radius 1 at the block's middle, for `move` to place.
//   move     void moveAt(inout vec3 at, inout vec3 n, inout vec4 part, MoveIn m): moves the mesh's points, every frame, in
//            the same axes as the mesh. m.ext is the half size, m.rise the way up on the screen, m.block, m.time; noteOf works here too.
//   clear    true: the look may ask airBehind(bent) for the air behind it, `bent` screens to the side
//            and may look through its block for real: cross_(box, nBox, the way of the eye, ext, round, ior) goes in at the skin and out
//            at the far side, bent both times (a Crossing: how far through, the far wall, the way out); besideThat(from, way, ...) says
//            which neighbour stands there, airThatWay(way on the screen) what of the air; airParted the same, its colours parted
//
//   sheer    for blocks that are no solid thing: lightning, a flame, wind. Such a block is drawn as strands: strips of light
//            and veil laid through its room, seen through wherever nothing is (src/body.js, WHAT HAS NO BODY). A theme can have both kinds,
//            and a block can go from one to the other:
//              of(body, time)  how far this body has none: 0 a solid (its mesh is drawn), 1 strands alone, between: both
//              strands, steps  how many strips a block, in how many pieces along; lite: { strands, steps } a phone's
//                              (STRANDS and STEPS in the shader)
//              few(body, time)  if it has one: how many strands, from the first, this body lays at all (none said: all of them). The rest are not even asked for
//                              while no block needs more
//              strand   void strandAt(StrandIn s, inout vec3 at, inout vec4 one, inout vec4 two): where this point of the strip is (left
//                       at 0, a strand is not drawn), and eight numbers that look reads back, smooth between the points
//              look     vec4 sheerAt(SheerIn s): its light (linear), and how much of what is behind it hides. Never less than the
//                       light itself hides: so it shows on a pale sky too. markAt(own, block, isStep) is how far the work's mark is.
//            Lay the far strands down first: they are drawn in order.
//              volume   vec4 volumeAt(VolumeIn v), if it has one: what fills the block's room, as one pixel sees through it: its light (linear) and
//                       how much it hides, as sheerAt. It lies under the strands. strandAt is asked for it too, as strand -1: `at` is then how far
//                       past the block's outline it reaches (to each side, down, up: none of it 0), or left at 0 for none; one and two are the same all over.
//                       It can ask insideOf(from, way, box) for where the ray is in a box, and stirAt(p) for noise at the price of one read of a texture.
//
//   echo     false: a flight leaves no outlines of its box in the air (src/echo.js); a form that is no box wants none
//
//   glyph    each step shows its work's mark, in the body's own stuff. A look that has a tread asks the same four
//            functions (src/glyphTexture.js glyphGLSL), with b.block, b.box, b.travel, b.up and b.ext, where b.isStep > 0.5.
//
//   door     how the light goes in: 'round' (the ellipse within the slot; draw the hole in `look` from
//            b.door and b.doorAt) or 'swallow' (no opening hides it: a clear body it is seen inside). Left out,
//            the light is masked by the stone's own slot, which the look must then draw.
//
// Beside its own functions a look may call keyTone(n) (the key's tone for a normal), toScreen(v) and
// fromScreen(v), neighbourShade(box, nBox) (sky the neighbours hide, down into the groove between two rounds),
// openTo(box, dir, most) (whether a neighbour is in the way of a ray, softly), mirrorOpen(b, n) (whether one is in the
// way of what a glossy body mirrors), and neighbour(k, at, ext) (where the one before, -1, or after, 1, stands, in this
// block's own coordinates). In a mesh body keyTone already has the neighbours' cast shadow in it, and b.seen is the
// light's: multiply what the light adds to a face by it. These know the neighbours as boxes: `round` (beams: how round
// the body's edges are, 0.02) and `seat` (how far inside its box it stands, 0) in the theme's body tell them the rest. A look never asks a soft body's field: a
// pixel is asked for several times a frame on a screen of millions, and that is what makes a page stutter. What the
// field knows comes in BodyIn (n, blend, open); to look through the body, use a form with an answer of its own, as
// jelly's far wall does (its cushion, from b.form). LITE is defined on a touch
// device: do less there. Works change places in mid-air (src/trade.js), from one side of the loop to another:
// mark a body by b.block and its own axes [dot(b.box, b.travel), dot(b.box, b.up), across], never by structure
// x, y, z or b.rest, or the marks jump on the way. Keep a body near its box: pointing at a work and the arrival's proofs
// (tools/check-splay.mjs) use the boxes.
//
// A theme in several forms exports choose(name, { block, calm }) too: the visitor picked `name` (src/bending.js), and the
// change should start from `block`, or be there at once when calm. <html data-bending> has the first choice.
//
// What a theme must keep, so the paradox still reads and the interface still works:
//   * The paradox rule. Nothing in a surface may depend on distance along the view: a block's
//     look is a function of the block itself (rest position, face, index, time), the air of
//     screen position and time only. No fog. Shadows only through keyTone, b.seen and the helpers
//     above, which stand a block's neighbours across the seam where the picture has them; never a shadow map.
//   * Three tones. The three visible face families (+x, +y, +z) must stay told apart at every
//     roll: keep the key fixed to the stone (SHADING.keyDir) and let the material modulate it;
//     a material that flattens the families turns the monument into a silhouette.
//   * One light. The light is what the visitor is: PALETTE.accent* (from --accent in theme.css)
//     is its colour, and it is the only thing in the world that reads as a colour against the
//     material. A warm material should keep its accent clearly apart from it.
//   * The DOM is the theme's too: --world-* in theme.css are what the interface is drawn in over
//     this world, so a bright air needs dark --world-ink and so on; nothing here styles the DOM.
//   * Linear light in, display in the hooks that say so: surfaceAt and airAt return linear light
//     (the frame is graded once, by toSRGB); lightAt and moteAt return display-space colour,
//     composited additively (the light screened, a mote added).
//
// Loading: src/main.js calls loadTheme() before importing the scene. The module's URL is the
// page's <html data-scene> (templates/home.html, from app/design.py); the standalone demo
// (design/homepage-demo) derives it from ?theme=<name>. A theme that fails to load or evaluate
// is logged and ignored: the scene keeps its own world rather than breaking.
import { source } from 'flint';
import * as CONFIG from './config.js';

/** The air as last painted, for a body one can see through (body.clear): src/backdrop.js keeps it. */
export const AIR = { uAir: { value: null }, uAirFrame: { value: { x: 1, y: 1 } } };
export const THEME = {
  name: 'void',
  glsl: { surface: '', glyph: '', air: '', light: '', mote: '' },
  body: null,   // the blocks' real form, when the theme gives one (THE BODY, below)
  paint: null,  // its picture, when it draws one (THE PAINT, above)
};

// ---------------------------------------------------------------- the shared GLSL
// Declared before every hook: the structs the hooks take and give, and noise for materials.
export const NOISE_GLSL = /* glsl */ `
  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  // Smooth value noise, 0..1, cells one unit wide.
  float valueNoise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  // Three of them at once, each its own, for the price of little more than one: a wobble for a normal, a warp for a place.
  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }
  vec3 valueNoise3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash33(i), hash33(i + vec3(1, 0, 0)), f.x), mix(hash33(i + vec3(0, 1, 0)), hash33(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash33(i + vec3(0, 0, 1)), hash33(i + vec3(1, 0, 1)), f.x), mix(hash33(i + vec3(0, 1, 1)), hash33(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
  }
`;
export const THEME_GLSL = NOISE_GLSL + /* glsl */ `
  // A point of a block's surface, as the material sees it. Structure space: the blocks' own
  // axes, before any roll or tilt; one beam is the block's cross-section.
  struct SurfaceIn {
    vec3 rest;      // the point in the block's rest coordinates (lift removed): texture sticks to the block
    vec3 box;       // the point relative to the block's centre
    vec3 ext;       // the block's half extents (a step is one beam square and longer along its travel)
    vec3 n;         // the face's normal, unit, axis-aligned (only +x, +y, +z faces are ever seen)
    vec3 edge;      // distance to the block's edges along each axis (very large along n's own axis)
    vec3 travel;    // the unit axis the block's side runs along (the loop's direction here)
    vec3 up;        // the unit axis of the block's tread (its top; the light hovers above it)
    float onTop;    // 1 on the block's top face, 0 on its two walls
    float fromTop;  // beams down from the block's top face (0 along its top edge): moss creeping down a wall, a nosing
                    // (each side's up is a different structure axis, so by up a thing "runs down" a different way
                    // per side; what the picture shows as down at every roll is structure -y: for drips, use rest.y)
    float block;    // the block's index round the loop: each block its own piece
    float isStep;   // 1 on a step (one per work), 0 on a plain block of a side
    float time;     // seconds
    vec3 view;      // toward the eye, structure space, unit: a direction only (the whole picture turns with it;
                    // both ends of the seam see the same one), never a distance along it
  };
  // What the material gives back, in linear light.
  struct Surface {
    vec3 albedo;    // the colour of the stuff (0..1 per channel; the void's stone is vec3(0.78))
    vec3 bump;      // a nudge to the face normal, structure space, tangent to the face (vec3(0): flat)
    float gloss;    // the specular highlight's strength (0: matte stone; 0.2: a sheen; 1: wet)
    float shine;    // its exponent (8: broad; 60: tight). Ignored while gloss is 0.
    vec3 emit;      // light the surface gives off of itself (vec3(0): none)
  };

  // A point of the air (the full-screen pass behind everything). Screen x, y and time only.
  struct AirIn {
    vec2 uv;        // 0..1 across the frame, y up
    vec2 frag;      // device pixels
    float aspect;   // width / height
    vec2 toCentre;  // this pixel from the monument's centre, in monument radii (y up)
    float radius;   // the monument's bounding radius, device pixels
    float below;    // 0..1: how far under the monument's foot this pixel lies (where ground mist pools)
    float across;   // 0..1: how near the monument's column this pixel lies, sideways
    float n;        // the drifting mist noise, 0..1 (PLACE.noiseScale cells, PLACE.drift)
    float time;     // seconds
  };

  // A point of the light's quad. The light is drawn in two passes: part 0 (the halo) under the
  // stone, part 1 (the core and bloom) over everything. With LANTERN.blend 'screen' (the default)
  // both are screened onto the frame, so they can only brighten: a glow. With 'over' the theme also
  // defines float lightCover(LightIn l), the coverage (0..1) of what lightAt returns, and the two
  // parts are laid over the frame as premultiplied colour (lightAt's colour already times the
  // coverage): a thing that can be opaque, and darker than the air behind it (an orb, a lantern's
  // body), with a soft glow where the coverage falls off.
  struct LightIn {
    float r;        // beams from the light's centre
    vec2 uv;        // -1..1 across the quad
    vec2 frag;      // device pixels
    float power;    // the light's power now (0 before it is struck, 1 at full, more in a flare)
    float part;     // 0 or 1, as above
    float time;     // seconds
  };

  // A point of one mote's point sprite. Its weight (m.alpha) already carries the slow twinkle and
  // the size-weighted alpha of DUST (src/config.js): a theme that blinks or shapes its motes itself
  // sets DUST.twinkle to 0 and raises DUST.alpha, then does the rest here.
  struct MoteIn {
    vec2 pc;        // -1..1 across the sprite
    float alpha;    // the mote's weight now (its twinkle, its fade in and out)
    float warm;     // how much of the light reaches it (0 far away)
    float chroma;   // 1 within the light's reach, where a mote carries its hue; 0 beyond
    vec4 seed;      // the mote's own four random numbers, 0..1
    float kind;     // 0 an ambient mote, 1 a burst mote (thrown when something lands)
    float time;     // seconds
  };

  // The coverage of a box whose arrises are rounded by r: 1 where the line of sight through this
  // point still meets the rounded block, 0 where it misses (the corners of the outline, and a hair
  // inside its straight edges), antialiased over a pixel. The rounded block is the box shrunk by r
  // and swollen back by a sphere of r, so the test is the distance, across the view, from the point
  // to the shrunk box's outline (a hexagon: the projection of a box) against r. Pass the result back
  // from surfaceCover; the scene writes it as the fragment's coverage.
  float silhouetteCover(SurfaceIn s, float r) {
    vec3 V = s.view;
    vec3 a = abs(V.x) < 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 e1 = normalize(cross(V, a)), e2 = cross(V, e1);
    vec3 h = max(s.ext - r, 0.0);
    // The shrunk box's three axes, projected across the view: the outline is their zonotope.
    vec2 g0 = h.x * vec2(e1.x, e2.x), g1 = h.y * vec2(e1.y, e2.y), g2 = h.z * vec2(e1.z, e2.z);
    g0 *= g0.y < 0.0 || (g0.y == 0.0 && g0.x < 0.0) ? -1.0 : 1.0;
    g1 *= g1.y < 0.0 || (g1.y == 0.0 && g1.x < 0.0) ? -1.0 : 1.0;
    g2 *= g2.y < 0.0 || (g2.y == 0.0 && g2.x < 0.0) ? -1.0 : 1.0;
    vec2 t;   // sort by angle
    if (g0.x * g1.y - g0.y * g1.x < 0.0) { t = g0; g0 = g1; g1 = t; }
    if (g1.x * g2.y - g1.y * g2.x < 0.0) { t = g1; g1 = g2; g2 = t; }
    if (g0.x * g1.y - g0.y * g1.x < 0.0) { t = g0; g0 = g1; g1 = t; }
    vec2 v[6];
    v[0] = -(g0 + g1 + g2); v[1] = v[0] + 2.0 * g0; v[2] = v[1] + 2.0 * g1;
    v[3] = v[2] + 2.0 * g2; v[4] = v[3] - 2.0 * g0; v[5] = v[4] - 2.0 * g1;
    vec2 p = vec2(dot(s.box, e1), dot(s.box, e2));
    // Signed distance to the hexagon.
    float d2 = dot(p - v[0], p - v[0]);
    float sgn = 1.0;
    vec2 prev = v[5];
    for (int i = 0; i < 6; i++) {
      vec2 e = prev - v[i], w = p - v[i];
      vec2 b = w - e * clamp(dot(w, e) / max(dot(e, e), 1.0e-12), 0.0, 1.0);
      d2 = min(d2, dot(b, b));
      bvec3 c = bvec3(p.y >= v[i].y, p.y < prev.y, e.x * w.y > e.y * w.x);
      if (all(c) || all(not(c))) sgn = -sgn;
      prev = v[i];
    }
    float d = sgn * sqrt(d2) - r;
    return clamp(-d / max(fwidth(d), 1.0e-6) + 0.5, 0.0, 1.0);
  }
`;

// ---------------------------------------------------------------- the body
// Declared before a body's `shape` and `look` (src/body.js), after the noise above and src/glsl.js.
export const BODY_GLSL = /* glsl */ `
  // One soft body, as its shape is asked for its signed distance: the block's own coordinates, from
  // its centre, the squash, the stretch and the lag of its springs already undone.
  struct ShapeIn {
    vec3 ext;       // the block's half extents (keep the body close to them: pointing uses the box)
    vec3 travel;    // the unit axis the block's side runs along: its neighbours stand at both ends of it
    vec3 up;        // the unit axis of its tread: the light hovers above it
    float block;    // which body it is: its index round the loop at first, and still its own when works change places
    float isStep;   // 1 on a step (one per work), 0 on a corner
    float time;     // seconds (frozen under reduced motion)
    float ripple;   // beams: the height of the waves a contact has sent over its skin, dying away...
    float phase;    // ...how far they have run (radians)...
    vec3 from;      // ...and the unit direction from its centre to where it was struck
    float door;     // 0 unless this is the presented step: how far its door is open (0..1)
    vec3 doorAt;    // the point in the door's frame (x out of the riser, y up, z across), while door > 0
  };

  // A point of a body's surface, as its look is asked to light it. Structure space, unless said.
  struct BodyIn {
    vec3 p;         // from the body's centre as it stands
    vec3 box;       // the same in the block's own coordinates (its twist undone)
    vec3 rest;      // where that point rests: texture sticks to the block
    vec3 ext;       // the block's half extents
    vec3 form;      // soft: the same, as its springs have squashed and stretched them now
    vec3 n;         // the surface normal
    vec3 nBox;      // the same in the block's own coordinates
    vec3 view;      // toward the eye: a direction only
    vec3 travel;    // the block's own axes: its side's direction...
    vec3 up;        // ...and its tread's normal
    vec2 screen;    // beams on screen from the picture's clearest air: a place, never a depth
    float block;    // which body it is (ShapeIn.block): what its colour and its marks hang on
    float other;    // soft: the one it is melting into here...
    float blend;    // ...and by how much (0: all itself; 0.5: half and half, at the middle of the neck)
    float open;     // soft: how open the place is: 1 out in the air, 0 deep in the crease where two bodies meet
    float isStep, count;
    vec3 toLight;   // from the point to the light, as this block sees it
    float seen;     // mesh: how much of the light gets past the neighbours to the point (0 in their shadow .. 1)
    float power;    // the light's power now
    vec3 hold;      // per face (+x, +y, +z): how far the light holds it (src/hold.js)
    float emphasis; // 0..1: the pointer is on this block
    float selected; // 1 on the presented block
    float crest;    // the idle swell's crest passing (0..1)
    float time;
    float heat;     // how it glows: leaving its slot and in flight (0..1), and as a landing's light passes
    float away;     // 0 in its slot .. 1 clear of it, in flight
    float made;     // half the length it was built with: ext may be another side's, or on its way there
    vec4 part;      // mesh: the four numbers its piece was built with
    vec2 joint;     // the light inside the joint before this block (x) and after it (y), as far as each is open
    float door;     // how far this block's door is open (0..1; 0 on every other block)
    vec3 doorAt, doorView;   // the point, and the direction toward the eye, in the door's frame
    float doorDepth;         // beams: how deep its recess runs
    vec4 doorLight;          // the light in the door's frame, and its power
  };
  // A point of a strand of a block with no body (THE BODY, sheer), as the theme is asked to lay it out. The block's own axes [travel, up, across], beams.
  struct StrandIn {
    float strand;            // which strand: 0, 1, 2...
    float along, side;       // how far along it (0..1); across it: -1 and 1 the edges of its glow, a little either side of 0 its core
    vec3 ext;                // the block's half extents
    float size;              // how large it is drawn (1, but in flight)
    vec3 right, rise, eye;   // the screen's right, its up, and the way to the eye: a strip lies across 'eye'
    vec3 key;                // the way to the key
    vec3 toLight;            // from the block's middle to the light
    float block, isStep, time;
    float near;              // how near the light is (0..1 and a little)
    float wake;              // the same, and the pointer, the swell, a flight, a landing: how much it is stirred
  };
  // The same point as it is lit.
  struct SheerIn {
    float along, side;
    vec3 own;                // the point, in the block's own axes
    vec4 one, two;           // what strandAt said
    float block, isStep, time, near, wake;
  };
  // A pixel of the window on a block's volume (sheer.volume), in the block's own axes. Every ray goes the same way; nothing here says how far off the block is.
  struct VolumeIn {
    vec3 from, way;          // the ray: where it crosses the plane through the block's middle that faces the eye, and which way it goes on
    vec2 at;                 // the same point on the screen, beams from the block's middle: right, up
    vec3 ext;                // the block's half extents
    vec3 right, rise, eye;   // the screen's right, its up, the way to the eye
    vec4 one, two;           // what strandAt said
    float block, isStep, time, near, wake;
    float grain;             // 0..1, another in each pixel: where its steps start, so that they do not show as shells
  };
  // What it gives back, in linear light. The scene dims the tone when another work is presented, never the glow.
  struct Lit {
    vec3 tone;      // the body in the hall's own light
    vec3 glow;      // what the light (you) adds
  };

  // Forms to build a shape from: signed distances, near enough true ones close to the surface.
  // A cushion: the superellipsoid |x|^4 + |y|^4 + |z|^4 = 1 stretched over the half extents h. Its
  // curvature never jumps, so a reflection runs over it unbroken.
  float cushion(vec3 q, vec3 h) {
    vec3 u = q / h, u2 = u * u;
    float s = sqrt(dot(u2, u2)), k = sqrt(s);                 // the 4-norm
    vec3 g = u2 * u / h / max(k * s, 1.0e-6);                  // its gradient
    return k < 0.05 ? -min(h.x, min(h.y, h.z)) * (1.0 - k) : (k - 1.0) / max(length(g), 1.0e-3);
  }
  float roundBox(vec3 q, vec3 h, float r) {
    vec3 d = abs(q) - h + r;
    return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0) - r;
  }
  float smoothMin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * h * k / 6.0; }
  float smoothMax(float a, float b, float k) { return -smoothMin(-a, -b, k); }
`;

// ---------------------------------------------------------------- the void: the scene's own world
// The default of each hook, reproducing exactly what the scene drew before themes existed.

/** The stone: neutral, mottled, speckled, each block its own piece (PALETTE, SHADING). */
export const VOID_SURFACE = () => /* glsl */ `
  Surface surfaceAt(SurfaceIn s) {
    float mottle = valueNoise(s.rest * 1.7) * 0.6 + valueNoise(s.rest * 6.3 + 11.0) * 0.3 + valueNoise(s.rest * 23.0) * 0.1;
    float speckle = hash13(floor(s.rest * 90.0)) - 0.5;
    float quarry = hash13(vec3(s.block, 7.0, 3.0)) - 0.5;
    float albedo = ${CONFIG.PALETTE.stoneAlbedo.toFixed(3)} * (1.0 + (mottle - 0.5) * ${(CONFIG.SHADING.mottling * 2).toFixed(3)} + speckle * ${(CONFIG.SHADING.speckle * 2).toFixed(3)} + quarry * ${(CONFIG.SHADING.blockVariance * 2).toFixed(3)});
    return Surface(vec3(albedo), vec3(0.0), 0.0, 1.0, vec3(0.0));
  }
`;

/** The glyph: cut into the stone, its walls catching the key (SHADING.glyph*). */
export const VOID_GLYPH = () => {
  const S = CONFIG.SHADING, f = (v) => v.toFixed(4);
  return /* glsl */ `
  Surface glyphOn(Surface m, SurfaceIn s) {
    float fit = glyphFit(s.ext, s.travel), px = 0.7 * length(fwidth(s.box));
    vec2 at = glyphPlace(s.box, s.travel, s.up);
    float d = glyphAt(s.block, at, fit);
    if (d > 0.05) return m;
    float cut = smoothstep(px, -px, d);
    // A V-shaped cut: its walls lean from the edge to the middle, where it is darkest.
    float wall = cut * smoothstep(-0.05, -0.02, d);
    vec2 out_ = glyphSlope(s.block, at, fit);
    vec3 across = 1.0 - s.travel - s.up;
    m.bump = m.bump * (1.0 - cut) - (s.travel * out_.x + across * out_.y) * ${f(S.glyphLean)} * wall;
    m.albedo *= mix(1.0, ${f(S.glyphShade)}, cut);
    // The arris left standing round it, a little worn.
    m.albedo *= 1.0 + ${f(S.glyphRim)} * smoothstep(px + 0.012, px, d) * (1.0 - cut);
    m.gloss *= 1.0 - cut;
    return m;
  }
`;
};

/** The void's blocks are boxes: every fragment of them counts. */
export const VOID_COVER = /* glsl */ `
  float surfaceCover(SurfaceIn s) { return 1.0; }
`;

/** The air of a hall too large to see: near-black above, charcoal and mist below (PLACE). */
export const VOID_AIR = () => {
  const P = CONFIG.PLACE, f = (v) => v.toFixed(5);
  return /* glsl */ `
  vec3 airAt(AirIn a) {
    // The air: a vertical ramp the mist wanders across.
    float h = smoothstep(-0.05, 1.05, a.uv.y + (a.n - 0.5) * ${f(P.rampDrift)});
    float tone = mix(${f(P.airLift)}, ${f(P.airDeep)}, h);
    // A pocket of lifted air behind the monument, and the mist that pools under it.
    tone += ${f(P.pocket)} * exp(-dot(a.toCentre, a.toCentre) / ${f(P.pocketReach * P.pocketReach)});
    tone += ${f(P.mist)} * a.below * a.across * (0.45 + 1.1 * a.n);
    // The corners fall away.
    float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
    tone *= 1.0 - ${f(P.vignette)} * smoothstep(0.35, 0.95, v);
    return vec3(tone);
  }
`;
};

/** The light: a halo of lit air, a bloom in the eye, a core that burns to white (LANTERN, PALETTE). */
export const VOID_LIGHT = () => {
  const L = CONFIG.LANTERN, R = CONFIG.SHADING.lightRadius, core = CONFIG.PALETTE.coreDisplay.map((c) => c.toFixed(3)).join(', ');
  return /* glsl */ `
  vec3 lightAt(LightIn l) {
    float edge = smoothstep(${(L.haloSize / 2).toFixed(3)}, ${(L.haloSize / 2 * 0.55).toFixed(3)}, l.r);
    float halo = 0.055 / (l.r * l.r + 0.055) * edge;
    float bloom = exp(-l.r * l.r / ${L.bloom.toFixed(3)});
    float core = smoothstep(${(R * 1.25).toFixed(4)}, ${(R * 0.55).toFixed(4)}, l.r);
    // In display space: halo and bloom carry the hue, the core burns to white.
    return l.part < 0.5
      ? uAccent * halo * ${L.haloGain.toFixed(3)} * l.power + grain(l.frag, l.time, ${L.haloGrain.toFixed(4)}) * step(0.004, halo)
      : uAccent * bloom * ${L.bloomGain.toFixed(3)} * l.power + vec3(${core}) * core * min(l.power, 1.0);
  }
`;
};

/** A mote: a soft neutral point that carries the light's hue within its reach. */
export const VOID_MOTE = () => /* glsl */ `
  vec4 moteAt(MoteIn m) {
    float d = length(m.pc);
    float a = smoothstep(1.0, 0.2, d) * m.alpha;
    // Motes are neutral; near the light they carry its light, nothing else.
    vec3 tint = mix(vec3(dot(uAccent, vec3(0.2126, 0.7152, 0.0722))), uAccent, m.chroma);
    vec3 c = vec3(0.75) + tint * m.warm * 2.5;
    return vec4(c * a, 1.0);
  }
`;

/** A piece of the theme's GLSL, marked as its own: an error in it is reported by this name and its own line
 *  numbers (static/flint/flint.js, WHEN A SHADER IS WRONG). `part`: 'glsl.surface', 'body.look', ... */
export const ofTheme = (part, glsl) => source(`theme ${THEME.name}: ${part}`, glsl);

/** The chunk a shader includes: the shared declarations, then the theme's hook or the void's. */
export function hook(name, fallback) {
  const own = THEME.glsl[name], chunk = own || fallback();
  const cover = name === 'surface' && !/\bsurfaceCover\s*\(/.test(chunk) ? VOID_COVER : '';
  return source('src/theme.js: what every hook is given', THEME_GLSL) + (own ? ofTheme(`glsl.${name}`, own) : source(`src/theme.js: the void's ${name}`, chunk)) + cover;
}

// ---------------------------------------------------------------- loading
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Lays `over` onto `base` in place: plain objects recurse, anything else (arrays included) replaces. */
export function merge(base, over) {
  for (const key of Object.keys(over)) {
    if (isPlain(base[key]) && isPlain(over[key])) merge(base[key], over[key]);
    else base[key] = over[key];
  }
  return base;
}

/** The theme module's URL for this page: the server's, or the demo's from ?theme=<name>. */
export function themeUrl() {
  const root = document.documentElement;
  if (root.dataset.scene) return root.dataset.scene;
  if (root.dataset.theme) return '';   // the server named the theme and gave it no scene: the void's world
  const name = new URLSearchParams(location.search).get('theme') || '';
  return /^[a-z0-9-]+$/.test(name) && name !== 'void' ? new URL(`../site/themes/${name}/scene.js`, import.meta.url).href : '';
}

/** Applies a loaded theme object: its config over src/config.js, its chunks into THEME.glsl. */
export function applyTheme(theme, name = 'theme') {
  if (!isPlain(theme)) throw new TypeError('a theme is an object');
  const config = theme.config || {};
  for (const key of Object.keys(config)) {
    if (!isPlain(CONFIG[key])) throw new Error(`unknown config object ${key}`);
    if (!isPlain(config[key])) throw new Error(`config.${key} must be an object`);
    merge(CONFIG[key], config[key]);
  }
  const glsl = theme.glsl || {};
  for (const key of Object.keys(glsl)) {
    if (!(key in THEME.glsl)) throw new Error(`unknown shader hook ${key}`);
    if (typeof glsl[key] !== 'string') throw new Error(`glsl.${key} must be a string`);
    THEME.glsl[key] = glsl[key];
  }
  if (theme.body) {
    const { kind, look, shape, mesh } = theme.body;
    if (kind !== 'soft' && kind !== 'mesh') throw new Error('body.kind is soft or mesh');
    if (typeof look !== 'string') throw new Error('body.look must be a string');
    if (kind === 'soft' && typeof shape !== 'string') throw new Error('a soft body needs a shape (a string)');
    if (kind === 'mesh' && typeof mesh !== 'function') throw new Error('a mesh body needs a mesh (a function)');
    THEME.body = theme.body;
  }
  if (theme.paint) {
    if (typeof theme.paint !== 'function') throw new Error('paint is a function');
    THEME.paint = theme.paint;
  }
  if (theme.uniforms) THEME.uniforms = theme.uniforms;
  if (theme.choose) THEME.choose = theme.choose;
  THEME.name = name;
  return THEME;
}

// What a page has on: every object of src/config.js, and THEME. `kept` copies the settings; `putBack` lays a copy over the same
// objects, which others hold on to. What THEME points at (a theme's own body) is never copied, nor written to.
const kept = (o) => Object.fromEntries(Object.entries(o).map(([key, value]) => [key, isPlain(value) ? kept(value) : value]));
function putBack(o, was) {
  for (const key of Object.keys(o)) if (!(key in was)) delete o[key];
  for (const [key, value] of Object.entries(was)) if (isPlain(value) && isPlain(o[key])) putBack(o[key], value); else o[key] = isPlain(value) ? kept(value) : value;
}
const settings = () => Object.fromEntries(Object.entries(CONFIG).filter(([, value]) => isPlain(value)));
const worn = () => ({ ...THEME, glsl: { ...THEME.glsl } });
function wear(it) { for (const key of Object.keys(THEME)) delete THEME[key]; Object.assign(THEME, it, { glsl: { ...it.glsl } }); }
const BARE = { config: kept(settings()), theme: worn() };   // before any theme is laid over them

/** Calls make() as if the page wore another theme, and puts everything back as it was (src/blocks.js). make() must not wait for anything. */
export function wearing(theme, name, make) {
  const config = settings(), was = { config: kept(config), theme: worn() };
  try {
    putBack(config, BARE.config); wear(BARE.theme);
    applyTheme(theme, name);
    return make();
  } finally { putBack(config, was.config); wear(was.theme); }
}

/** Loads the page's theme, if it has a scene module; resolves either way. */
export async function loadTheme() {
  const url = themeUrl();
  if (!url) return THEME;
  try {
    const mod = await import(url);
    const name = document.documentElement.dataset.theme || new URLSearchParams(location.search).get('theme') || 'theme';
    return applyTheme(mod.default ?? mod.theme, name);
  } catch (err) {
    console.warn(`theme ${url} could not be loaded; the scene keeps its own world`, err);
    return THEME;
  }
}
