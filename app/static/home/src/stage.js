// Renderer, camera, layout and the chain of spaces:
//
//   structure  --(pivot, true-view basis, roll about the view axis)-->  stage
//   stage      --(tilt about the light's own point, translation)----->  world
//   world      --(fixed orthographic camera looking down -z)--------->  pixels
//
// In stage space the true view axis IS +z. Rolling the monument about z keeps the paradox
// shut (it only turns the picture); tilting about x / y is the one thing that opens it. The
// tilt pivots about the point the light rests on, so however far the seam is torn open the
// light never leaves the dock ring, the leader and the caption that hang on it.
import * as THREE from 'three';
import { LAYOUT, RECOVERY, SHADING } from './config.js';
import { THEME } from './theme.js';
import { firstGuess } from './pace.js';
import { lite } from './lite.js';
import { IMAGE_RIGHT, IMAGE_UP, VIEW_AXIS, viewDirection } from './tribar.js';

const CAMERA_DISTANCE = 200;

// The drawing context is made here, not by three.js, so it can be asked for again: a browser may
// refuse one for a moment (a GPU process restarting, the last page's context not yet let go).
// three.js takes the context as it is: any buffer a renderer option would ask for is asked for here.
const CONTEXT = { alpha: true, depth: true, stencil: !!THEME.body, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false };
const REFUSED = 'tribar:refused';   // sessionStorage: this browser gave none, so ask once from now on

/** The canvas's WebGL 2 context, or null when the browser will not give one. */
export async function openContext(canvas) {
  let waits = RECOVERY.contextWaits;
  try { if (sessionStorage.getItem(REFUSED)) waits = []; } catch { /* storage may be off */ }
  for (let i = 0; ; i++) {
    let context = null;
    try { context = canvas.getContext('webgl2', { ...CONTEXT, powerPreference: i === 0 ? 'high-performance' : 'default' }); } catch { /* refused */ }
    if (context && !context.isContextLost()) { try { sessionStorage.removeItem(REFUSED); } catch { /* storage may be off */ } return context; }
    if (i >= waits.length) break;
    await new Promise((resolve) => { setTimeout(resolve, waits[i] * 1000); });
  }
  try { sessionStorage.setItem(REFUSED, '1'); } catch { /* storage may be off */ }
  return null;
}

export function createStage(canvas, context, tribar, { onContextLost, onContextRestored } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false });
  renderer.setClearColor(0x000000, 1);
  // three.js already prevents the default on loss (so the browser may restore) and rebuilds
  // its GL state on restore; programs, buffers and attributes are re-created lazily by the
  // next render. The app only needs to pause meanwhile and give up if restore never comes.
  const lost = () => onContextLost?.();
  const restored = () => onContextRestored?.();
  canvas.addEventListener('webglcontextlost', lost, false);
  canvas.addEventListener('webglcontextrestored', restored, false);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, CAMERA_DISTANCE * 2);
  camera.position.set(0, 0, CAMERA_DISTANCE);
  const rig = new THREE.Group();
  scene.add(rig);

  const layout = {
    width: 1, height: 1, dpr: 1, ppu: 1, portrait: false, low: false, restAngle: Math.PI,
    restPx: { x: 0, y: 0 }, rest: { x: 0, y: 0 }, dir: { x: -1, y: 0 },
    capReach: Infinity,   // px: how far left of the light the caption may sit (landscape)
    railEdge: Infinity,   // px: the rail's right edge is at most here (landscape)
  };
  const stageRot = new THREE.Matrix3();  // structure -> stage (rotation part)
  const tiltQuat = new THREE.Quaternion(), untilt = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const o = new THREE.Vector3(), d = new THREE.Vector3(), about = new THREE.Vector3(), turned = new THREE.Vector3();
  const base = new THREE.Vector3();      // the rig's untilted position: where the picture rests
  const view = VIEW_AXIS.slice();        // toward the eye, structure space, tilt included
  const pivot = tribar.pivot;
  const first = firstGuess(THEME.name, context, LAYOUT.maxDpr, lite ? LAYOUT.liteDpr : LAYOUT.maxDpr);   // device pixels per CSS pixel, in motion and at rest (src/pace.js)
  let sharpest = first.moving;   // what it is drawn at now, at most
  /** The drawing buffer, at its size: made anew only when that has changed (setting it, even to what it was, clears it). */
  function buffer() {
    const { width, height, dpr } = layout;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr) || renderer.getPixelRatio() !== dpr) renderer.setDrawingBufferSize(width, height, dpr);
  }

  /**
   * @param reserve portrait: CSS px the interface needs below the light (at least LAYOUT.tall.below)
   * @param ceiling portrait: CSS px from the top that the masthead occupies (its lowest row's bottom)
   * @param edge    a phone on its side: CSS px from the left where the words start (a notch pushes them in)
   */
  function resize(reserve = 0, ceiling = 0, edge = 0) {
    const width = canvas.clientWidth || window.innerWidth, height = canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, sharpest);
    const portrait = width / height < LAYOUT.portraitBelow;
    const low = !portrait && height < LAYOUT.low.heightBelow && width < LAYOUT.low.widthBelow;
    const bound = tribar.radius + LAYOUT.roamPad;
    let ppu, restX, restY;
    if (portrait) {
      const L = LAYOUT.tall;
      const top = Math.max(L.topMin, ceiling + L.topGap);
      const below = Math.max(L.below, reserve);
      // The picture turns so the light rests in place: across, its whole circle, times the bleed; above the
      // light, only as far as it really reaches at any station (src/tribar.js reach).
      const above = tribar.reach + LAYOUT.roamPad;
      const across = (width - 2 * L.side) / (2 * bound);
      ppu = Math.max(across / 4, Math.min(across * L.bleed, L.rise * (height - top - below) / above));   // a floor for windows too short to hold it
      const spare = Math.max(0, height - top - below - above * ppu);
      restX = Math.round(width / 2);
      restY = Math.round(Math.min(height - below, top + spare * L.slack + above * ppu));   // what is too tall goes up, never down
      layout.restAngle = L.restAngle;
    } else if (low) {
      const L = LAYOUT.low;
      restX = Math.round(Math.max(width * L.restX, L.restMinX) + Math.max(0, edge - L.margin));
      restY = Math.round(height / 2);
      ppu = Math.min((height * L.bleed) / (2 * bound), (width - L.right - restX) / (tribar.rhoMax + bound));
      layout.restAngle = LAYOUT.wide.restAngle;
      layout.capReach = layout.railEdge = Infinity;
    } else {
      const L = LAYOUT.wide;
      restX = Math.round(Math.max(width * L.restX, width < L.narrowBelow ? L.restMinXNarrow : L.restMinX));   // never crowd the caption
      restY = Math.round((L.top + height - L.bottom) / 2);
      ppu = Math.min((height - L.top - L.bottom) / (2 * bound), (width - L.right - restX) / (tribar.rhoMax + bound));
      layout.restAngle = L.restAngle;
      layout.capReach = L.capReach;
      layout.railEdge = restX + (tribar.rhoMax + tribar.radius) * ppu + L.railReach;   // the monument's far edge, plus the reach
    }
    Object.assign(layout, { width, height, dpr, ppu, portrait, low });
    layout.restPx.x = restX; layout.restPx.y = restY;
    layout.rest.x = (restX - width / 2) / ppu; layout.rest.y = (height / 2 - restY) / ppu;
    layout.dir.x = Math.cos(layout.restAngle); layout.dir.y = Math.sin(layout.restAngle);
    buffer();
    camera.left = -width / (2 * ppu); camera.right = width / (2 * ppu);
    camera.top = height / (2 * ppu); camera.bottom = -height / (2 * ppu);
    camera.updateProjectionMatrix();
    return layout;
  }

  /**
   * @param s       loop position the monument is presenting (it turns so this point rests in place)
   * @param roll    extra rotation about the view axis (intro only)
   * @param anchor  structure-space point the tilt turns about (the light's), or null for the rig origin
   */
  function setPose(s, roll, yaw, pitch, shakeX, shakeY, anchor) {
    const phi = layout.restAngle - tribar.thetaAt(s) + roll;
    viewDirection(phi, yaw, pitch, view);
    const c = Math.cos(phi), n = Math.sin(phi);
    const R = IMAGE_RIGHT, U = IMAGE_UP, A = VIEW_AXIS;
    // rows: Rz(phi) applied to the rows of the true-view basis
    stageRot.set(
      c * R[0] - n * U[0], c * R[1] - n * U[1], c * R[2] - n * U[2],
      n * R[0] + c * U[0], n * R[1] + c * U[1], n * R[2] + c * U[2],
      A[0], A[1], A[2],
    );
    const rho = tribar.rhoAt(s);
    base.set(layout.rest.x - rho * layout.dir.x + shakeX, layout.rest.y - rho * layout.dir.y + shakeY, 0);
    euler.set(pitch, yaw, 0, 'XYZ');
    tiltQuat.setFromEuler(euler);
    untilt.copy(tiltQuat).invert();
    rig.quaternion.copy(tiltQuat);
    // The tilt is a rotation about the rig's origin; moving the rig by what it would do to
    // the anchor makes it a rotation about the anchor instead.
    rig.position.copy(base);
    if (anchor) {
      structToStage(anchor, about);
      turned.copy(about).applyQuaternion(tiltQuat);
      rig.position.add(about).sub(turned);
    }
    rig.updateMatrixWorld(true);
  }

  function structToStage(p, out) {
    return out.set(p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]).applyMatrix3(stageRot);
  }
  /** Which way a finger moving down at x turns the loop with it: 1 on the monument's right, -1 on its left. */
  const turnAt = (x) => (x >= layout.width / 2 + base.x * layout.ppu ? 1 : -1);
  function stageToWorld(stage, out) {
    return out.copy(stage).applyQuaternion(tiltQuat).add(rig.position);
  }
  function worldToPx(world, out) {
    out.x = layout.width / 2 + world.x * layout.ppu;
    out.y = layout.height / 2 - world.y * layout.ppu;
    return out;
  }

  // Analytic picking against the blocks themselves, by the rule the shader draws with
  // (src/seam.js pick), so what you can point at is exactly what you see, at any tilt.
  // Picking is done against the UNTILTED pose first: the tilt is a transient the pointer
  // itself causes, and it is bleeding shut while the visitor aims, so the hit test is made
  // where the block is about to be, and a sweep then a click lands where it was aimed. With
  // `tilted` the test is made against the pose as drawn, for the click that comes while the
  // seam is still open: what is visibly under the pointer is a target too.
  const invRot = new THREE.Matrix3(), pivotV = new THREE.Vector3(...pivot);
  /** The line of sight through CSS pixel (px, py), structure space, into o and d (Vector3s). */
  function sight(px, py, tilted, oOut, dOut) {
    invRot.copy(stageRot).transpose();
    oOut.set((px - layout.width / 2) / layout.ppu, (layout.height / 2 - py) / layout.ppu, CAMERA_DISTANCE);
    dOut.set(0, 0, -1);
    if (tilted) { oOut.sub(rig.position).applyQuaternion(untilt); dOut.applyQuaternion(untilt); } else oOut.sub(base);
    oOut.applyMatrix3(invRot).add(pivotV);
    return dOut.applyMatrix3(invRot);
  }
  /** @param seam the seam solved this frame with the same lifts (src/seam.js)
   *  @param at    as drawn (`tilted`): how far each block stands off its bearing (src/splay.js offset) */
  function pick(px, py, lift, seam, tilted = false, at = undefined) {
    // A block out of its slot is in front of the rest, and always met where it is drawn (src/trade.js).
    if (stage.flights?.airborne) {
      sight(px, py, true, o, d);
      const hit = stage.flights.pick(o.toArray(), d.toArray());
      if (hit >= 0) return hit;
    }
    sight(px, py, tilted, o, d);
    return seam.pick(o.x, o.y, o.z, d.x, d.y, d.z, lift, tilted ? seam.offset : seam.restOffset, tilted ? at : undefined);
  }

  /**
   * Under the first frame everything is drawn once, what is still hidden too: a browser builds a shader, or
   * its pipeline, at the first draw that needs it, and that would hold up the arrival at the moment a part
   * first shows. The frame itself is drawn over it at once.
   */
  let primed = false;
  function prime() {
    primed = true;
    const undo = [];
    scene.traverse((part) => {
      if (!part.visible) { part.visible = true; undo.push(() => { part.visible = false; }); }
      if (part.geometry?.instanceCount === 0) { part.geometry.instanceCount = 1; undo.push(() => { part.geometry.instanceCount = 0; }); }
    });
    if (undo.length) renderer.render(scene, camera);
    undo.forEach((put) => put());
  }

  const stage = {
    /** The blocks out of their slots (src/trade.js), once there are any to ask. */
    flights: null,
    renderer, scene, camera, rig, base, layout, stageRot, view,
    resize, setPose, structToStage, stageToWorld, worldToPx, pick, sight, turnAt,
    /** True while the picture is tilted enough for the drawn and the untilted poses to differ by a pixel. */
    get tilted() { return Math.abs(tiltQuat.x) + Math.abs(tiltQuat.y) > 0.5 / (tribar.radius * layout.ppu); },
    /** Depth-buffer units per beam along the view (the camera is orthographic: depth is linear). */
    depthPerBeam: 1 / (camera.far - camera.near),
    /** Uniform scale of the whole picture about the screen centre (arrival only). */
    setZoom(zoom) {
      if (camera.zoom === zoom) return;
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    },
    mistRadii(out) { return out.set(SHADING.mistInner * tribar.radius, SHADING.mistOuter * tribar.radius, SHADING.mistFloor); },
    /** CSS pixel position of a structure-space point (test hook and tag placement). */
    project(p, out) { return worldToPx(stageToWorld(structToStage(p, o), d), out); },
    /** What is painted aside before a frame is drawn (src/backdrop.js). */
    aside: null,
    render() { if (!primed) prime(); stage.aside?.paint(renderer); renderer.render(scene, camera); },
    first,
    /** The resolution it could have, when it starts below that (a phone); or 0. */
    get reserved() { const most = Math.min(LAYOUT.maxDpr, window.devicePixelRatio || 1); return first.moving > 1 && first.moving < most ? most : 0; },
    /** Draw at this resolution, at most, from now on: the same picture and the same layout, in more pixels or fewer. @returns whether that is a change */
    sharpen(dpr) {
      sharpest = dpr;
      const next = Math.min(window.devicePixelRatio || 1, dpr);
      if (next === layout.dpr) return false;
      layout.dpr = next; buffer();
      return true;
    },
    /** Hands a program to the driver now, before there is anything to draw with it: it works at it while the page goes on. */
    ahead(material) {
      const blank = new THREE.BufferGeometry();   // a program is the same for any geometry with these two
      for (const name of ['position', 'normal']) blank.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(9), 3));
      renderer.compile(new THREE.Mesh(blank, material), camera, scene);
    },
    /** Builds every shader off the main thread before the first frame needs one, where the browser
     *  can (elsewhere the first frame builds them). Resolves either way, within `limit` seconds. */
    warm(limit) {
      if (!renderer.extensions.has('KHR_parallel_shader_compile')) return Promise.resolve();
      return Promise.race([
        Promise.all([renderer.compileAsync(scene, camera), stage.aside?.warm(renderer)]).catch(() => {}),
        new Promise((resolve) => { setTimeout(resolve, limit * 1000); }),
      ]);
    },
    /** Test hooks: drop and recover the GL context through WEBGL_lose_context. */
    loseContext() { renderer.forceContextLoss(); },
    restoreContext() { renderer.forceContextRestore(); },
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost, false);
      canvas.removeEventListener('webglcontextrestored', restored, false);
      renderer.dispose();
    },
  };
  return stage;
}
