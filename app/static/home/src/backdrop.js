// The place. One full-screen pass behind everything: the air of a hall too large to see.
// Near-black above (the ceiling is beyond sight), lifting through slow, drifting mist to
// charcoal below; a pocket of lifted air behind the monument keeps its darkest faces legible; ground mist
// pools under it; the corners fall away.
//
// Paradox rule: everything here is a function of screen x, y and time only, never of
// distance along the view axis. And all of it is neutral grey: the monument is the only
// object with full contrast, the light the only colour. Grain doubles as dither.
//
// The air itself is the theme's (src/theme.js `air`, with the PLACE values of src/config.js):
// this pass computes what every air needs (the frame, the monument's place in it, the drifting
// mist noise) and grades what the hook returns.
//
// It is the largest thing on the page and the slowest: it fills every pixel, and only drifts. So it is painted
// aside, a band a frame, and the frame lays down the last finished picture: the air moves some ten times a second, whole
// (never half of one moment and half of the next). A band is as high as the time since the last one asks, so a second of
// it costs the same however many frames are drawn in it: a frame of sixty, a sixth of a picture.
import * as THREE from 'three';
import { PLACE, LAYOUT } from './config.js';
import { lite } from './lite.js';
import { GRADE } from './glsl.js';
import { hook, THEME, AIR, VOID_AIR } from './theme.js';

const EVERY = 0.1;        // s a new picture of the air is painted over, at rest and in motion alike...
const MOST = 1 / 3;       // ...but never more of it than this in one frame (a slow machine's air is slower, not its frames)
const SHARE = lite ? LAYOUT.liteAir : 1;   // device pixels it is painted with, a side, of those the frame has
const f = (v) => v.toFixed(5);

export function createBackdrop() {
  const uniforms = {
    uViewport: { value: new THREE.Vector2(1, 1) },   // device pixels
    uCenter: { value: new THREE.Vector2(0.5, 0.5) }, // monument centre, device pixels, y up
    uRadius: { value: 600 },                         // monument bounding radius, device pixels
    uTime: { value: 0 },
    uExposure: { value: 1 },
    ...THEME.uniforms,
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec2 uViewport;
      uniform vec2 uCenter;
      uniform float uRadius;
      uniform float uTime;
      uniform float uExposure;
      ${GRADE}
      ${hook('air', VOID_AIR)}
      void main() {
        vec2 frag = gl_FragCoord.xy;
        vec2 uv = frag / uViewport;
        float aspect = uViewport.x / uViewport.y;
        vec2 q = vec2(uv.x * aspect, uv.y) * ${f(PLACE.noiseScale)};   // square cells, whatever the frame
        vec2 run = vec2(${f(PLACE.drift[0])}, -${f(PLACE.drift[1])}) * uTime;
        float n = vnoise(q + run) * 0.65 + vnoise(q * 2.7 - run * 1.6 + 7.3) * 0.35;

        // Where the monument stands: the pocket of air behind it, the mist that pools under it.
        vec2 toCentre = (frag - uCenter) / uRadius;
        float foot = uCenter.y - uRadius * ${f(PLACE.footDepth)};
        float below = smoothstep(foot + 0.4 * uRadius, foot - 0.7 * uRadius, frag.y);
        float across = exp(-toCentre.x * toCentre.x / ${f(PLACE.mistReach * PLACE.mistReach)});

        vec3 tone = airAt(AirIn(uv, frag, aspect, toCentre, uRadius, below, across, n, uTime));
        vec3 c = toSRGB(tone * uExposure) + grain(frag, uTime, ${f(PLACE.grain)});
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  });
  // Two pictures: the one shown, and the one being painted.
  const plane = new THREE.PlaneGeometry(2, 2), lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), studio = new THREE.Scene();
  const painter = new THREE.Mesh(plane, material);
  painter.frustumCulled = false; studio.add(painter);
  const pictures = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }));
  const at = { width: 1, height: 1, dpr: 1, cx: 0, cy: 0, radius: 1 };   // the place, CSS px (y up), and the resolution it is painted at
  let shown = 0, row = 0, last = NaN, painted = 0, stale = true;   // the rows of the next picture already painted; when the last ones were; the moment it is of
  const lay = new THREE.ShaderMaterial({
    uniforms: { uPicture: { value: pictures[0].texture }, uFrame: { value: new THREE.Vector2(1, 1) } }, depthTest: false, depthWrite: false,
    vertexShader: /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler2D;
      uniform sampler2D uPicture;
      uniform vec2 uFrame;
      void main() { gl_FragColor = vec4(textureLod(uPicture, gl_FragCoord.xy / uFrame, 0.0).rgb, 1.0); }
    `,
  });
  AIR.uAir.value = pictures[0].texture; AIR.uAirFrame.value = lay.uniforms.uFrame.value;
  const mesh = new THREE.Mesh(plane, lay);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return {
    mesh, uniforms,
    /** Before the frame: the next rows of the next picture, or a whole one when there is none that fits. */
    paint(renderer) {
      const now = uniforms.uTime.value, target = pictures[1 - shown];
      if (!stale && now === last) return;                      // a still clock: the air stands
      if (stale) row = 0;
      if (row === 0) {   // a picture is of one size, and one moment, from its first row to its last
        const { dpr } = at;
        uniforms.uViewport.value.set(at.width * dpr, at.height * dpr); uniforms.uCenter.value.set(at.cx * dpr, at.cy * dpr); uniforms.uRadius.value = at.radius * dpr;
      }
      const width = Math.ceil(uniforms.uViewport.value.x), height = Math.ceil(uniforms.uViewport.value.y);
      const from = row, share = Math.min(MOST, Math.max(0, now - last) / EVERY);
      const to = stale ? height : Math.min(height, from + Math.ceil(height * share));
      last = now;
      if (from === 0) painted = now;
      if (target.width !== width || target.height !== height) target.setSize(width, height);
      // Every band of a picture is of one moment: the one it was begun at.
      uniforms.uTime.value = painted;
      target.scissorTest = true; target.scissor.set(0, from, width, to - from);
      const before = renderer.getRenderTarget(), clear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.setRenderTarget(target); renderer.render(studio, lens); renderer.setRenderTarget(before);
      renderer.autoClear = clear;
      uniforms.uTime.value = now;
      row = to % height;
      if (row === 0) { shown = 1 - shown; AIR.uAir.value = lay.uniforms.uPicture.value = target.texture; }
      stale = false;
    },
    /** Its program, begun ahead of the first frame (which a target of its own needs, not the page's). @param how the renderer's `compile`, or `compileAsync` to wait for it */
    warm(renderer, how = 'compileAsync') {
      renderer.setRenderTarget(pictures[1]);
      const built = renderer[how](studio, lens);
      renderer.setRenderTarget(null);
      return built;
    },
    /** The next frame needs a whole picture: another size, or a context that has lost the last. */
    renew() { stale = true; },
    /** @param layout the stage layout  @param cx, cy monument centre in CSS px (y down)  @param radius bounding radius in CSS px */
    place(layout, cx, cy, radius) {
      stale = true;
      at.width = layout.width; at.height = layout.height; at.cx = cx; at.cy = layout.height - cy; at.radius = radius;
      this.sharpen(layout.dpr);
    },
    /** The same picture at another resolution: the next one begun is painted for it, and the one there is serves till then. */
    sharpen(dpr) { at.dpr = dpr * SHARE; lay.uniforms.uFrame.value.set(Math.ceil(at.width * at.dpr) / SHARE, Math.ceil(at.height * at.dpr) / SHARE); },
    dispose() { plane.dispose(); material.dispose(); lay.dispose(); pictures.forEach((p) => p.dispose()); },
  };
}
