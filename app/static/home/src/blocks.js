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
import { Camera, Mat3, Quat, Texture, Vec2, Vec3, createRenderer } from 'flint';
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
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);   // a colour as written (sRGB) to light

/** @param canvas  one that is clear  @returns null where it cannot be drawn on */
export function createBlocks(canvas) {
  let gl = null;
  try { gl = canvas.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch { /* refused */ }
  if (!gl) return null;
  const gpu = createRenderer(canvas, gl);
  gpu.clearAlpha = 0;
  const tribar = buildTribar(WORKS), count = tribar.blocks.length, seam = createSeam(tribar);
  // What is seen through a clear block: the air of the page, as it lies behind the canvas.
  const behind = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), on = behind.getContext('2d');
  const air = { uAir: { value: new Texture({ data: new Uint8Array(512 * 512 * 4), width: 512, height: 512 }) }, uAirFrame: { value: new Vec2(1, 1) } };
  const none = new Float32Array(count), all = [];
  let W = 1, H = 1;

  /** From the structure to the screen, with this block's tread on top. */
  function facing(block) {
    const out = new Vec3(...VIEW_AXIS), up = new Vec3().setComponent(block.tread, 1), lean = up.dot(out);
    up.set(up.x - out.x * lean, up.y - out.y * lean, up.z - out.z * lean).normalize();
    // Its rows: the picture's right (up x out), its up, and toward the eye.
    return new Mat3().set(up.y * out.z - up.z * out.y, up.z * out.x - up.x * out.z, up.x * out.y - up.y * out.x, up.x, up.y, up.z, out.x, out.y, out.z);
  }

  return {
    /** Whether the card makes its programs without holding the page up. */
    aside: !!gl.getExtension('KHR_parallel_shader_compile'),
    /** @param theme { name, url (its scene.js; none: the void's own stone), accent (its light's colour, #rrggbb) }  @returns the block, once it can be drawn without a wait */
    async add({ name, url, accent }) {
      const module = url ? await import(new URL(`${url}${url.includes('?') ? '&' : '?'}own`, document.baseURI).href) : null, theme = module ? module.default ?? module.theme : {};
      const index = TAKEN[name] ?? USUAL, block = tribar.blocks[index];
      const made = wearing(theme, name, () => { const glyphs = createGlyphs(tribar, []); return theme.body ? createBody(tribar, glyphs, index) : createMonument(tribar, glyphs, index); });
      const { draws } = made, camera = new Camera({ left: -1, right: 1, top: 1, bottom: -1, near: 1, far: 2 * EYE, distance: EYE }), u = made.uniforms;
      for (const draw of draws) for (const key in AIR) if (draw.uniforms[key]) draw.uniforms[key] = air[key];
      const stage = facing(block), back = new Quat().setFromMatrix3(stage).invert(), forth = back.clone().invert();
      u.uStageRot.value.copy(stage); u.uPivot.value.set(...block.center); u.uMist.value.set(1e5, 1e6, 1);
      const splay = new Float32Array(count * 3).fill(FAR), twist = new Float32Array(count * 4), emphasis = new Float32Array(count);
      for (let i = 0; i < count; i++) twist[i * 4 + 3] = 1;
      const loose = { stretch: none.slice().fill(1), size: none.slice().fill(1), aloft: none.slice().fill(1), stand: none.slice().fill(1), depth: none, heat: none.slice(), skin: [...none.keys()], chain: new Float32Array(count * 3), waves: [] };
      const lamp = LIT[name] && [block.travel, block.tread, 3 - block.travel - block.tread], light = new Float32Array(count * 3), own = new Float32Array(count * 3);
      if (lamp) { own[index * 3 + lamp[2]] = 1; u.uLantern.value = 1; if (accent) u.uAccent.value.set(...[1, 3, 5].map((k) => linear(parseInt(accent.slice(k, k + 2), 16) / 255))); }
      const at = new Vec3(), q = new Quat();
      const one = {
        name, theme, draws, index,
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
          camera.left = -W / 2 / beam; camera.right = W / 2 / beam; camera.top = H / 2 / beam; camera.bottom = -H / 2 / beam; camera.update();
        },
        draw: () => gpu.render(draws, { camera, clear: 'depth' }),   // over those before it, whatever their depth
        dispose: () => made.dispose(),
      };
      one.place({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }, 100, 0);   // at rest, and small enough to be all there
      await gpu.compile(draws);
      all.push(one);
      return one;
    },
    size(w, h, sharp) { W = w; H = h; gpu.resize(w, h, sharp); air.uAirFrame.value.set(canvas.width, canvas.height); },
    /** @param picture the air's, or null  @param ground the colour over it, by `veil` */
    sky(picture, ground, veil) {
      on.globalAlpha = 1; on.fillStyle = ground; on.fillRect(0, 0, 512, 512);
      if (picture) {   // as `object-fit: cover` lays it on the page
        const { naturalWidth: w, naturalHeight: h } = picture, k = Math.min(w / W, h / H), a = W * k, b = H * k;
        on.drawImage(picture, (w - a) / 2, (h - b) / 2, a, b, 0, 0, 512, 512);
        on.globalAlpha = veil; on.fillRect(0, 0, 512, 512);
      }
      // To the card, its first row at the bottom, as every texture here is.
      const seen = on.getImageData(0, 0, 512, 512).data, held = air.uAir.value.data;
      for (let row = 0; row < 512; row++) held.set(seen.subarray(row * 2048, row * 2048 + 2048), (511 - row) * 2048);
      air.uAir.value.needsUpdate = true;
    },
    /** @param some the blocks, the furthest first: each lies over those before it */
    draw(some) { gpu.render([]); for (const one of some) one.draw(); },
    dispose() { all.forEach((one) => one.dispose()); air.uAir.value.dispose(); gpu.dispose(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
