// One block of each theme, as it is on that theme's own homepage: its geometry, its material, its light, drawn by the same
// two modules (src/body.js, src/monument.js) and moved by hand. The gallery (src/gallery.js) hangs them side by side, and
// design/homepage-demo/tools/theme-gallery.mjs takes the stills that stand there until these are ready.
//
// A theme's settings are the whole page's while a scene is built (src/theme.js), so each block is built inside
// `wearing`, which puts its theme on and takes it off again before anything else runs. What it builds has
// everything it needs written into it. Its scene.js is fetched under an address of its own, so that a theme which remembers
// something (elements: what it is made of) does not share it with the page behind.
//
// The blocks do not know of one another here: each is drawn alone, by a camera measured in its own beams, into one picture
// with one depth. The view is the homepage's, along (1, 1, 1), without perspective, turned so that the tread is on top.
import * as THREE from 'three';
import { VIEW_AXIS, buildTribar } from './tribar.js';
import { createSeam } from './seam.js';
import { createBody } from './body.js';
import { createMonument } from './monument.js';
import { createGlyphs } from './glyphTexture.js';
import { AIR, wearing } from './theme.js';

const WORKS = 14;            // the triangle a block is taken from: how long its sides are, and so the block
const FAR = 1000;            // beams: where the rest of that triangle stands, out of everything's reach
const STILL = 2.5;           // beams across a still (styles.css .gallery__block img has it too)
const EYE = 60;              // beams from the eye to the page
// Which block of the triangle: one of its corners, which bear no work's mark. The third is the one lit from above.
const USUAL = 12, TAKEN = { elements: 0, jelly: 0, lantern: 0, lego: 0, minecraft: 0, ukiyo: 0 };
// A plain stone is what the light makes of it: these stand in theirs, which holds the face across and is [travel, up, across]
// from their middle, in beams.
const LIT = { void: [0.25, -0.3, 0.86], chalk: [0.25, -0.3, 0.86] };
export { STILL };

/** @param canvas  one that is clear  @returns null where it cannot be drawn on */
export function createBlocks(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  renderer.setClearColor(0x000000, 0); renderer.autoClear = false;
  const tribar = buildTribar(WORKS), count = tribar.blocks.length, seam = createSeam(tribar);
  // What is seen through a clear block: the air of the page, as it lies behind the canvas.
  const behind = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), on = behind.getContext('2d');
  const air = { uAir: { value: new THREE.CanvasTexture(behind) }, uAirFrame: { value: new THREE.Vector2(1, 1) } };
  air.uAir.value.generateMipmaps = false; air.uAir.value.minFilter = THREE.LinearFilter;
  const none = new Float32Array(count), all = [];
  let W = 1, H = 1;

  /** From the structure to the screen, with this block's tread on top. */
  function facing(block) {
    const up = new THREE.Vector3().setComponent(block.tread, 1), out = new THREE.Vector3(...VIEW_AXIS);
    up.addScaledVector(out, -up.dot(out)).normalize();
    return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, out), up, out).transpose();
  }

  return {
    /** Whether the card makes its programs without holding the page up. */
    aside: !!renderer.getContext().getExtension('KHR_parallel_shader_compile'),
    /** @param theme { name, url (its scene.js; none: the void's own stone), accent (its light's colour, #rrggbb) }  @returns the block, once it can be drawn without a wait */
    async add({ name, url, accent }) {
      const module = url ? await import(new URL(`${url}${url.includes('?') ? '&' : '?'}own`, document.baseURI).href) : null, theme = module ? module.default ?? module.theme : {};
      const index = TAKEN[name] ?? USUAL, block = tribar.blocks[index];
      const made = wearing(theme, name, () => { const glyphs = createGlyphs(tribar, []); return theme.body ? createBody(tribar, glyphs, index) : createMonument(tribar, glyphs, index); });
      const mesh = made.meshes[0], scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2 * EYE), u = made.uniforms;
      camera.position.z = EYE; scene.add(mesh);
      for (const m of [mesh.material].flat()) for (const key in AIR) if (m.uniforms[key]) m.uniforms[key] = air[key];
      const stage = facing(block), back = new THREE.Quaternion().setFromRotationMatrix(stage).invert(), forth = back.clone().invert();
      u.uStageRot.value.setFromMatrix4(stage); u.uPivot.value.set(...block.center); u.uMist.value.set(1e5, 1e6, 1);
      const splay = new Float32Array(count * 3).fill(FAR), twist = new Float32Array(count * 4), emphasis = new Float32Array(count);
      for (let i = 0; i < count; i++) twist[i * 4 + 3] = 1;
      const loose = { stretch: none.slice().fill(1), size: none.slice().fill(1), aloft: none.slice().fill(1), stand: none.slice().fill(1), depth: none, heat: none.slice(), skin: [...none.keys()], chain: new Float32Array(count * 3), waves: [] };
      const lamp = LIT[name] && [block.travel, block.tread, 3 - block.travel - block.tread], light = new Float32Array(count * 3), own = new Float32Array(count * 3);
      if (lamp) { own[index * 3 + lamp[2]] = 1; u.uLantern.value = 1; if (accent) { const { r, g, b } = new THREE.Color(accent); u.uAccent.value.set(r, g, b); } }
      const at = new THREE.Vector3(), q = new THREE.Quaternion();
      const one = {
        name, theme, mesh, index,
        /**
         * @param x, y, z  CSS px from the middle of the page, up and to the reader  @param turn its turn from how it stands at home, on the screen
         * @param beam CSS px  @param time s  @param lit 0..1: how much it is pointed at
         */
        place({ x, y, z }, turn, beam, time, lit = 0) {
          at.set(x / beam, y / beam, z / beam); u.uFocus.value.set(at.x, at.y);
          at.applyQuaternion(back).toArray(splay, index * 3);
          q.set(turn.x, turn.y, turn.z, turn.w).premultiply(back).multiply(forth).toArray(twist, index * 4);
          if (lamp) { lamp.forEach((axis, k) => { light[index * 3 + axis] = block.center[axis] + splay[index * 3 + axis] + LIT[name][k]; }); made.setLights(light, own); }
          emphasis[index] = lit; u.uTime.value = time;
          made.setDynamics(none, emphasis, seam, splay, null, twist, loose);
          camera.left = -W / 2 / beam; camera.right = W / 2 / beam; camera.top = H / 2 / beam; camera.bottom = -H / 2 / beam; camera.updateProjectionMatrix();
        },
        draw: () => renderer.render(scene, camera),
        dispose: () => made.dispose(),
      };
      one.place({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }, 100, 0);   // at rest, and small enough to be all there
      await renderer.compileAsync(scene, camera);
      all.push(one);
      return one;
    },
    size(w, h, sharp) { W = w; H = h; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); renderer.getDrawingBufferSize(air.uAirFrame.value); },
    /** @param picture the air's, or null  @param ground the colour over it, by `veil` */
    sky(picture, ground, veil) {
      on.globalAlpha = 1; on.fillStyle = ground; on.fillRect(0, 0, 512, 512);
      if (picture) {   // as `object-fit: cover` lays it on the page
        const { naturalWidth: w, naturalHeight: h } = picture, k = Math.min(w / W, h / H), a = W * k, b = H * k;
        on.drawImage(picture, (w - a) / 2, (h - b) / 2, a, b, 0, 0, 512, 512);
        on.globalAlpha = veil; on.fillRect(0, 0, 512, 512);
      }
      air.uAir.value.needsUpdate = true;
    },
    /** @param some the blocks, the furthest first: each lies over those before it */
    draw(some) { renderer.clear(); for (const one of some) { renderer.clearDepth(); one.draw(); } },
    dispose() { all.forEach((one) => one.dispose()); air.uAir.value.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
