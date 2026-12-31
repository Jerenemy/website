// The one coloured thing in the world: a small light. It is drawn without depth test
// because on an impossible object "behind" has no meaning for something that floats
// outside the surface; its influence on the stone is computed in the stone shader.
//
// Crossing the seam the light exists at both ends of the chain at once, a gap apart along
// the view axis: from the true angle one place, tilted two. So it is drawn twice there,
// cross-fading from the near end to the far start, and never visibly jumps the gap.
//
// It is drawn in two parts. Its halo, and the comet it leaves while it moves, are the hall's air lit
// round it: drawn before the stone, so the stone stands in front of them and shows only the light
// that falls on it (src/monument.js), never a veil of red over grey. Its core and bloom are the
// eye's: drawn over everything. Both are screened (src + dst - src * dst), brightening toward white
// and never past it.
//
// The one place it can be behind something is the door: once it has gone into the opening the
// riser round it hides it, and only what lies within the opening on screen is still seen
// (src/frame.js passes the opening's outline and how far in the light is).
//
// How it looks is the theme's (src/theme.js `light`, with the LANTERN values of src/config.js):
// the void's is a halo of lit air, a bloom in the eye and a core that burns white.
import { Buffer, Draw, Geometry, Mat4, Vec2, Vec3, quad } from 'flint';
import { PALETTE, SHADING, LANTERN } from './config.js';
import { GRADE } from './glsl.js';
import { THEME, hook, VOID_LIGHT } from './theme.js';

const HALO_SIZE = LANTERN.haloSize;   // beams, full quad width
const CORE_RADIUS = SHADING.lightRadius;
const BLOOM = LANTERN.bloom;          // beams squared: the bloom's spread (exp(-r^2 / BLOOM))
const TRAIL_POINTS = LANTERN.trailPoints; // afterimages laid back along the path while the light is moving
const TRAIL_SIZE = LANTERN.trailSize; // beams, diameter of the newest afterimage
// A theme may draw its light OVER the frame instead (LANTERN.blend 'over'): premultiplied colour and
// coverage, so it can be opaque and darker than the air behind it (an orb, a lantern's body).
const over = LANTERN.blend === 'over';
// When each part is drawn (the air is -10, the blocks 0 to 2, the echoes 3, the dust 5). Screened, the halo is
// the air's, under the blocks. Laid over, it is a thing with coverage and goes on after them, as it always has.
const ORDER = { halo: over ? 2.5 : -5, trail: -4, core: 10 };
// The opening it goes in at: the stone's slot, or a theme's own (its body's `door`): 'round', the ellipse
// within the slot; 'swallow', none, a clear body that the light is still seen in once it is inside.
const DOOR = THEME.body?.door;

const spriteVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vWorld;
  void main() {
    vUv = uv * 2.0 - 1.0;
    vWorld = (modelMatrix * vec4(position, 1.0)).xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const spriteFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uAccent;
  uniform float uPower;
  uniform float uWeight;   // share of the light drawn here (the two ends of a crossing sum to 1)
  uniform float uTime;
  uniform vec2 uMaskO, uMaskU, uMaskV;   // the door's opening on screen (world x, y): a corner and its two edges
  uniform float uMaskOn;                // how far the light is inside the opening (0: nothing hides it)
  uniform float uPart;                  // 0: the halo, under the stone; 1: core and bloom, over everything
  varying vec2 vUv;
  varying vec2 vWorld;
  ${GRADE}
  ${hook('light', VOID_LIGHT)}
  void main() {
    // Inside the wall the riser hides the light except through the opening (antialiased edges).
    float seen = 1.0;
    if (uMaskOn > 0.0) {
      vec2 w = vWorld - uMaskO;
      float det = uMaskU.x * uMaskV.y - uMaskU.y * uMaskV.x;
      vec2 ab = vec2(w.x * uMaskV.y - w.y * uMaskV.x, uMaskU.x * w.y - uMaskU.y * w.x) / det;
      ${DOOR === 'round' ? 'vec2 edge = vec2(0.5 - length(ab - 0.5)); edge /= max(fwidth(edge), 1.0e-6);' : 'vec2 edge = min(ab, 1.0 - ab) / max(fwidth(ab), 1.0e-6);'}
      seen = mix(1.0, clamp(min(edge.x, edge.y) + 0.5, 0.0, 1.0), uMaskOn);
    }
    float r = length(vUv) * ${(HALO_SIZE / 2).toFixed(3)};   // beams from the centre
    vec3 c = lightAt(LightIn(r, vUv, gl_FragCoord.xy, uPower, uPart, uTime));
    gl_FragColor = vec4(max(c, 0.0) * uWeight * seen, ${over ? 'clamp(lightCover(LightIn(r, vUv, gl_FragCoord.xy, uPower, uPart, uTime)), 0.0, 1.0) * uWeight * seen' : '1.0'});
  }
`;

export function createLantern() {
  const shared = {
    uAccent: { value: new Vec3(...PALETTE.accentDisplay) },
    uTime: { value: 0 },
    uMaskO: { value: new Vec2() }, uMaskU: { value: new Vec2(1, 0) }, uMaskV: { value: new Vec2(0, 1) },
    uMaskOn: { value: 0 },
  };
  const uniforms = { ...shared, uPower: { value: 0 }, uWeight: { value: 1 } };
  const twinUniforms = { ...shared, uPower: uniforms.uPower, uWeight: { value: 0 } };
  const square = quad(HALO_SIZE, HALO_SIZE);
  const at = new Mat4(), atTwin = new Mat4();   // where each end of the light stands in the world
  /** One part of one end of the light: the halo (under the stone) or the core and bloom (over all). */
  const sprite = (name, u, part, model) => new Draw({
    name, order: part === 1 ? ORDER.core : ORDER.halo, uniforms: { ...u, uPart: { value: part } }, geometry: square, model,
    depth: false, blend: over ? 'over' : 'screen', vertex: spriteVertex, fragment: spriteFragment,
  });
  const halo = sprite('light: halo', uniforms, 0, at), haloTwin = sprite('light: halo, far end', twinUniforms, 0, atTwin);
  const core = sprite('light: core', uniforms, 1, at), twin = sprite('light: core, far end', twinUniforms, 1, atTwin);
  twin.visible = haloTwin.visible = false;

  // The trail: the light is weightless, the eye is not. A short comet, the air it has just lit,
  // shows which way round the loop it went (under the stone, like the halo); at rest every point
  // has zero fade and nothing is drawn. Each point is two, one per end of the seam, weighted like
  // the light itself.
  const trailPosition = new Buffer(new Float32Array(TRAIL_POINTS * 2 * 3), 3, { dynamic: true });
  const trailFade = new Buffer(new Float32Array(TRAIL_POINTS * 2), 1, { dynamic: true });
  const trailGeometry = new Geometry({ attributes: { position: trailPosition, aFade: trailFade }, mode: 'points' });
  const trailUniforms = { uAccent: shared.uAccent, uPixelsPerBeam: { value: 100 } };
  const trail = new Draw({
    name: 'light: trail', order: ORDER.trail,   // in the air, under the stone
    uniforms: trailUniforms, geometry: trailGeometry, depth: false, blend: 'screen',
    vertex: /* glsl */ `
      uniform float uPixelsPerBeam;
      attribute float aFade;
      varying float vFade;
      void main() {
        vFade = aFade;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = ${TRAIL_SIZE.toFixed(2)} * uPixelsPerBeam * (0.35 + 0.65 * aFade);
      }
    `,
    fragment: /* glsl */ `
      precision highp float;
      uniform vec3 uAccent;
      varying float vFade;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(uAccent * max(exp(-d * d * 3.5) - 0.03, 0.0) * vFade * ${LANTERN.trailGain.toFixed(3)}, 1.0);
      }
    `,
  });

  return {
    uniforms, trailUniforms, trailPoints: TRAIL_POINTS, coreRadius: CORE_RADIUS,
    bloomRadius: Math.sqrt(BLOOM * Math.log(30)),   // beams: where the bloom has fallen under 1/30
    /** Everything drawn for the light (test hooks hide it all to look at the stone alone). */
    draws: [halo, haloTwin, core, twin, trail],
    /**
     * @param near  world position at the near end of the seam (or simply where the light is)
     * @param far   world position at the far start; only read while blend > 0
     * @param blend 0 = all at near, 1 = all at far
     */
    setLight(near, far, z, power, blend) {
      at.makeTranslation(near.x, near.y, z);
      uniforms.uPower.value = power;
      uniforms.uWeight.value = 1 - blend;
      twin.visible = haloTwin.visible = blend > 0;
      if (twin.visible) { atTwin.makeTranslation(far.x, far.y, z); twinUniforms.uWeight.value = blend; }
    },
    /** The light is `inside` (0..1) the opening whose screen outline is corner o and edges du, dv (world x, y). */
    setMask(inside, o, du, dv) {
      if (DOOR === 'swallow') inside = 0;
      shared.uMaskOn.value = inside;
      if (inside > 0) { shared.uMaskO.value.set(o.x, o.y); shared.uMaskU.value.set(du.x, du.y); shared.uMaskV.value.set(dv.x, dv.y); }
    },
    setTrailPoint(i, near, far, z, fade, blend) {
      trailPosition.setXYZ(2 * i, near.x, near.y, z); trailFade.array[2 * i] = fade * (1 - blend);
      trailPosition.setXYZ(2 * i + 1, far.x, far.y, z); trailFade.array[2 * i + 1] = fade * blend;
    },
    commitTrail() { trailPosition.needsUpdate = true; trailFade.needsUpdate = true; },
    dispose() { square.dispose(); trailGeometry.dispose(); },
  };
}
