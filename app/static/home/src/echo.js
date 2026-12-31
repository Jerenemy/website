// What a flying block leaves in the air: the outlines of where it just was, each fainter, drawn in the
// light's own colour. They stand behind their block and in front of everything else, and are gone
// a third of a second after it. (src/trade.js flies the blocks; this only remembers where they were.)
//
// Drawn like the light (src/lantern.js): screened onto a dark world, laid over a bright one.
import * as THREE from 'three';
import { LANTERN, PALETTE, TRADE } from './config.js';

const over = LANTERN.blend === 'over';
const BEHIND = 1.1;   // beams behind its block's own layer (more than a block's half diagonal is not needed: only its outline shows)

export function createEcho(tribar, trade) {
  const { blocks } = tribar, depths = TRADE.echoes, flying = trade.count, total = depths * flying;
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = cube.index;
  geometry.setAttribute('position', cube.getAttribute('position'));
  geometry.setAttribute('normal', cube.getAttribute('normal'));
  const attr = (name, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(total * size), size); a.setUsage(THREE.DynamicDrawUsage); geometry.setAttribute(name, a); return a; };
  const aAt = attr('aAt', 3), aTurn = attr('aTurn', 4), aHalf = attr('aHalf', 3), aFade = attr('aFade', 1);
  geometry.instanceCount = 0;
  const uniforms = { uStageRot: { value: new THREE.Matrix3() }, uPivot: { value: new THREE.Vector3(...tribar.pivot) }, uAccent: { value: new THREE.Vector3(...PALETTE.accentDisplay) } };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: over ? THREE.OneFactor : THREE.OneMinusDstColorFactor, blendDst: over ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor,
    vertexShader: /* glsl */ `
      uniform mat3 uStageRot;
      uniform vec3 uPivot;
      attribute vec3 aAt;
      attribute vec4 aTurn;
      attribute vec3 aHalf;
      attribute float aFade;
      varying vec3 vBox;
      flat varying vec3 vHalf;
      flat varying vec3 vN;
      varying float vFade;
      vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
      void main() {
        vBox = position * 2.0 * aHalf; vHalf = aHalf; vN = abs(normal); vFade = aFade;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(uStageRot * (aAt + turned(aTurn, vBox) - uPivot), 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uAccent;
      varying vec3 vBox;
      flat varying vec3 vHalf;
      flat varying vec3 vN;
      varying float vFade;
      void main() {
        vec3 e = vHalf - abs(vBox) + vN * 1.0e3;
        float d = min(min(e.x, e.y), e.z), w = max(fwidth(d), 1.0e-5);
        float line = (1.0 - smoothstep(0.5 * w, 1.7 * w, d)) + 0.28 * exp(-d / 0.09) + 0.035;
        float a = clamp(line * vFade, 0.0, 1.0);
        gl_FragColor = vec4(uAccent * a, a);
      }
    `,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false; mesh.visible = false;
  mesh.renderOrder = 2;   // after the stone

  // Each body's last poses, newest first, in structure space (so they turn with the monument).
  const past = trade.bodies.map(() => []);
  let since = 0, resting = true;

  return {
    mesh, uniforms,
    get resting() { return resting; },
    /** @param view toward the eye, structure space */
    step(dt, view, stageRot) {
      since += dt;
      if (resting && !trade.airborne) return;   // nothing flies and nothing is left in the air
      const mark = since >= TRADE.echoEvery;
      if (mark) since %= TRADE.echoEvery;
      let k = 0;
      resting = true;
      const life = depths * TRADE.echoEvery;
      for (let n = 0; n < trade.bodies.length; n++) {
        const b = trade.bodies[n], trail = past[n], i = trade.blockOf(b.slot), blk = blocks[i];
        for (let j = 0; j < trail.length; j++) trail[j].age += dt;
        while (trail.length && trail[trail.length - 1].age > life) trail.pop();
        if (mark && trade.aloft[i] > 0.3) {
          const at = [0, 1, 2].map((a) => blk.center[a] + trade.offset[i * 3 + a] - view[a] * trade.depth[i]);
          const half = [0, 1, 2].map((a) => blk.half[a] * trade.size[i] * (a === blk.travel ? trade.stretch[i] : 1));
          trail.unshift({ age: 0, at, half, turn: Array.from(trade.twist.subarray(i * 4, i * 4 + 4)), depth: trade.depth[i], heat: b.heat, moved: Math.hypot(...b.V) });
        }
        if (trail.length) resting = false;
        for (let j = 0; j < trail.length && k < total; j++) {
          const p = trail[j], left = 1 - p.age / life, z = Math.max(0, p.depth - BEHIND - p.age);
          aAt.setXYZ(k, p.at[0] + view[0] * z, p.at[1] + view[1] * z, p.at[2] + view[2] * z);
          aTurn.array.set(p.turn, k * 4); aHalf.array.set(p.half, k * 3);
          // One that hangs still leaves nothing: its echoes would only thicken its own lines.
          aFade.setX(k++, TRADE.echoGain * p.heat * left * left * Math.min(1, p.moved / 4));
        }
      }
      geometry.instanceCount = k;
      mesh.visible = k > 0;
      if (k) { for (const a of [aAt, aTurn, aHalf, aFade]) a.needsUpdate = true; uniforms.uStageRot.value.copy(stageRot); }
    },
    clear() { past.forEach((t) => { t.length = 0; }); geometry.instanceCount = 0; mesh.visible = false; resting = true; },
    dispose() { cube.dispose(); geometry.dispose(); material.dispose(); },
  };
}
