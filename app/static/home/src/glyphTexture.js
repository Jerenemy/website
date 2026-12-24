// The glyphs on the graphics card: the drawings of src/glyphs.js as one small texture of distances, a square a
// block, and the GLSL a material asks where the strokes are (src/theme.js `glyph` and THE BODY).
import * as THREE from 'three';
import { drawAll, ACROSS, CELL, REACH, SPAN } from './glyphs.js';
import { THEME } from './theme.js';

/** The marks of the works as they stand now. A mark is keyed by the block it starts on, which is what a block's
 *  material is keyed by too (src/trade.js `skin`), so when works change places each one's mark goes with it. */
export function createGlyphs(tribar, works) {
  const ids = tribar.blocks.map((b) => works[b.station]?.id ?? null);
  const { data, width, height } = drawAll(ids);
  const texture = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.UnsignedByteType);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  const uniforms = { uGlyphs: { value: texture }, uGlyphTurn: { value: 0 }, ...THEME.uniforms };
  if (THEME.paint) uniforms.uPaint = { value: painted(tribar.blocks, ids, data, width) };
  return { uniforms, dispose: () => { texture.dispose(); uniforms.uPaint?.value.dispose(); } };
}

/** The theme's own picture (src/theme.js, THE PAINT), as a texture. */
function painted(blocks, ids, glyphs, across) {
  const markOf = (i) => (x, y) => {
    const u = Math.floor((x / SPAN + 0.5) * CELL), v = Math.floor((y / SPAN + 0.5) * CELL);
    if (u < 0 || v < 0 || u >= CELL || v >= CELL) return REACH;
    return (128 - glyphs[(Math.floor(i / ACROSS) * CELL + v) * across + (i % ACROSS) * CELL + u]) * REACH / 127;
  };
  const { data, width, height } = THEME.paint(blocks.map((b, index) => ({
    index, id: ids[index], side: b.side, step: b.step, mark: markOf(index),
    half: [b.half[b.travel], b.half[b.tread], b.half[3 - b.travel - b.tread]],
  })));
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export const GLYPH_SIZE = 0.72;    // beams: the 24 units, on a block a beam long or more
/** Declared before every material that has a glyph to show (src/theme.js). `slots`: squares in the texture. */
export const glyphGLSL = (slots) => /* glsl */ `
  uniform sampler2D uGlyphs;
  uniform float uGlyphTurn;    // 1 where the light rests under the monument (portrait): a quarter turn, so the mark there is upright
  /** How large a block's glyph is, as a share of full size: a block shorter than a beam has a smaller one. */
  float glyphFit(vec3 ext, vec3 travel) { return min(1.0, 2.0 * dot(ext, travel)); }
  /** A point of the block, seen from over its tread: beams from the tread's centre, x the glyph's right, y its foot. */
  vec2 glyphPlace(vec3 box, vec3 travel, vec3 up) {
    vec2 p = vec2(dot(box, travel), -dot(box, 1.0 - travel - up));
    return mix(p, vec2(p.y, -p.x), uGlyphTurn);
  }
  /** The signed distance, in beams, to the edge of a block's glyph: below 0 inside a stroke. (block: BodyIn.block, SurfaceIn.block) */
  float glyphAt(float block, vec2 place, float fit) {
    const float FAR = ${(REACH * GLYPH_SIZE / 24).toFixed(5)};
    vec2 q = place / (fit * ${(GLYPH_SIZE * SPAN / 24).toFixed(5)}) + 0.5;
    if (q.x <= 0.01 || q.y <= 0.01 || q.x >= 0.99 || q.y >= 0.99) return FAR * fit;
    float i = floor(block + 0.5);
    q = (q + vec2(mod(i, ${ACROSS.toFixed(1)}), floor(i / ${ACROSS.toFixed(1)}))) / vec2(${ACROSS.toFixed(1)}, ${Math.ceil(slots / ACROSS).toFixed(1)});
    return (0.50196 - textureLod(uGlyphs, q, 0.0).r) * ${(255 / 127).toFixed(5)} * FAR * fit;
  }
  /** Which way is out of the stroke here, in beams along [travel, across]: the slope of a cut's wall. */
  vec2 glyphSlope(float block, vec2 place, float fit) {
    const float e = 0.014;
    vec2 g = vec2(glyphAt(block, place + vec2(e, 0.0), fit) - glyphAt(block, place - vec2(e, 0.0), fit),
                  glyphAt(block, place + vec2(0.0, e), fit) - glyphAt(block, place - vec2(0.0, e), fit)) / (2.0 * e);
    g = mix(g, vec2(-g.y, g.x), uGlyphTurn);
    return vec2(g.x, -g.y);
  }
`;
