// /apps: every app is a soft cube with its icon on all sides, hanging over its name. They are bodies, not pictures: brush
// one and it spins, take hold of one and it swings from where it was held, let go and it flies, knocks the others about
// and drifts home, face to the front. A press that did not drag opens the app. Without WebGL 2 the icons in the page stay.
// One unit here is one CSS pixel; x right, y up, z to the reader.
const wall = document.querySelector('[data-cubes]'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const FOV = 16, N = 5.5;                // a long lens, so that a cube at the edge is hardly seen from the side; the cube's roundness
const HOLD = 210, HOLD_DAMP = 17;       // the hand's pull on what it holds
const HOME = 15, HOME_DAMP = 3.1;       // the way back: slow, and a little past
const TURN = 34, TURN_DAMP = 3.4;       // and back to the front
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** A superellipsoid: a cube whose faces swell and whose edges have no beginning. */
function pillow(THREE, cells) {
  const at = [], normals = [], index = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const from = at.length / 3;
    for (let i = 0; i <= cells; i++) for (let j = 0; j <= cells; j++) {
      const v = [0, 0, 0], bend = (k) => { const t = k / cells * 2 - 1; return Math.tan(t * 0.76) / Math.tan(0.76); };   // more cells where it curves
      v[axis] = side; v[(axis + 1) % 3] = bend(i) * side; v[(axis + 2) % 3] = bend(j);
      const k = (Math.abs(v[0]) ** N + Math.abs(v[1]) ** N + Math.abs(v[2]) ** N) ** (-1 / N), p = v.map((c) => c * k), n = p.map((c) => Math.sign(c) * Math.abs(c) ** (N - 1)), l = Math.hypot(...n);
      at.push(...p); normals.push(...n.map((c) => c / l));
      if (i < cells && j < cells) { const a = from + i * (cells + 1) + j, b = a + cells + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3)); g.setIndex(index);
  return g;
}

/** What the cubes reflect: a room in the page's own light, with a wide window overhead and a strip at each side. */
function room(THREE, renderer, light) {
  const scene = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const put = (v, x, y, z, w, h, d) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.scale.set(w, h, d); scene.add(m); };
  put(light ? 0.62 : 0.4, 0, 0, 0, 20, 20, 20);
  put(light ? 0.3 : 0.12, 0, -9.8, 0, 19, 0.2, 19);
  put(light ? 5 : 6, -1, 9, 3, 9, 0.2, 5);
  put(light ? 3.4 : 5, -9.4, 2.5, 3, 0.2, 9, 2.2);
  put(light ? 2.2 : 3, 9.4, 1, 1, 0.2, 11, 1.2);
  put(light ? 0.95 : 0.8, 0, 2, 9.6, 12, 8, 0.2);
  const maker = new THREE.PMREMGenerator(renderer), map = maker.fromScene(scene, 0.025).texture;
  maker.dispose(); return map;
}

// The icon is laid on from all six sides, each fading into the next round the edges, and its drawing stands off the face.
const SKIN = `
uniform sampler2D icon, relief; uniform float raised; varying vec3 vAt; varying vec3 vOut;
vec2 face(vec2 p) { return clamp(p * 0.545 + 0.5, 0.004, 0.996); }
vec3 sides(vec3 n) { vec3 w = pow(abs(n), vec3(7.0)); return w / (w.x + w.y + w.z); }
vec2 onX(vec3 p, vec3 n) { return face(vec2(-p.z * sign(n.x), p.y)); }
vec2 onY(vec3 p, vec3 n) { return face(vec2(p.x, -p.z * sign(n.y))); }
vec2 onZ(vec3 p, vec3 n) { return face(vec2(p.x * sign(n.z), p.y)); }
vec4 skin(vec3 p, vec3 n) { vec3 w = sides(n); return texture2D(icon, onX(p, n)) * w.x + texture2D(icon, onY(p, n)) * w.y + texture2D(icon, onZ(p, n)) * w.z; }
vec2 slope(vec2 uv) { vec2 s = texture2D(relief, uv).rg * 2.0 - 1.0; return s * abs(s) * 26.0; }
/** Which way the drawing rises, on the cube itself. */
vec3 rise(vec3 p, vec3 n) {
  vec3 w = sides(n); vec2 x = slope(onX(p, n)) * w.x, y = slope(onY(p, n)) * w.y, z = slope(onZ(p, n)) * w.z;
  return vec3(y.x + z.x * sign(n.z), x.y + z.y, -x.x * sign(n.x) - y.y * sign(n.y));
}
`;
function skinned(THREE, icon, relief, { raised = 0, glow = 0, ...look }) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1, ...look });
  m.userData = { raised: { value: 0 }, much: raised };   // in pixels, as normalMatrix undoes the size: set when it is known
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { icon: { value: icon }, relief: { value: relief }, raised: m.userData.raised, glow: { value: glow } });
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vAt; varying vec3 vOut;\nvoid main() { vAt = position; vOut = normal;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', SKIN + 'uniform float glow; uniform mat3 normalMatrix;\nvoid main() {')
      .replace('#include <map_fragment>', 'vec3 paint = skin(vAt, vOut).rgb; diffuseColor.rgb *= paint;')
      .replace('#include <normal_fragment_maps>', `
        vec3 out_ = normalize(vOut), up_ = rise(vAt, out_) * raised, eye = normalize(vViewPosition); float facing = dot(normal, eye);
        normal = normalize(normal + eye * max(0.0, 0.16 - facing));   // never past the outline: its reflections would break up
        vec3 smoothNormal = normal;
        normal = normalize(normal - normalMatrix * (up_ - out_ * dot(up_, out_)) * smoothstep(0.05, 0.3, facing));`)
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normalize(mix(smoothNormal, normal, 0.7));')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += paint * paint * glow;');
  };
  return m;
}
// What sets an app's cube apart: how far its drawing is raised (in half cubes), how it shines, whether it is lit from inside.
const LOOK = {
  dew: { raised: 0.3, roughness: 0.3 }, feint: { raised: 0.05, roughness: 0.22, glow: 1.5 }, thaw: { raised: 0.06, roughness: 0.16 },
  blau: { raised: 0.035, glow: 0.12 }, thefates: { raised: 0.045, roughness: 0.6, clearcoat: 0.5, clearcoatRoughness: 0.25 }, sonar: { raised: 0.05 }, blink: { raised: 0.055 },
  skylight: { raised: 0.045, glow: 0.25 }, zaychess: { raised: 0.04 },
};

async function open() {
  const THREE = await import(wall.dataset.three);
  const canvas = document.createElement('canvas'); canvas.className = 'cubes'; canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.setClearColor(0, 0);
  const css = getComputedStyle(document.body).getPropertyValue('--bg').trim(), ground = new THREE.Color(css || '#000'), light = ground.getHSL({}).l > 0.4;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 10, 1e5);
  scene.environment = room(THREE, renderer, light);
  const lamp = new THREE.DirectionalLight(0xffffff, light ? 0.75 : 0.9); lamp.position.set(-0.5, 1.1, 1.2); scene.add(lamp);

  const loader = new THREE.TextureLoader(), picture = async (url, colour) => {
    const t = await loader.loadAsync(url); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
  };
  const shape = pillow(THREE, 36), flat = new THREE.PlaneGeometry(2, 2);
  const slots = [...wall.querySelectorAll('.app')], V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
  const cubes = await Promise.all(slots.map(async (slot, i) => {
    const { id, icon, relief } = slot.dataset, [a, b] = await Promise.all([picture(icon, true), picture(relief)]);
    const mesh = new THREE.Mesh(shape, skinned(THREE, a, b, LOOK[id] || {})); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false;
    // Its shadow on the page, or on a dark page the light it throws there, both in the icon's own colour.
    const dab = document.createElement('canvas'); dab.width = dab.height = 1; const pen = dab.getContext('2d'); pen.drawImage(a.image, 0, 0, 1, 1);
    const tint = new THREE.Vector3(...[...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255 * (light ? 0.42 : 1)));
    const shadow = new THREE.Mesh(flat, new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, uniforms: { tint: { value: tint }, dark: { value: 0 }, soft: { value: 0.5 } }, premultipliedAlpha: true,
      vertexShader: 'varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 at; uniform vec3 tint; uniform float dark, soft; void main() { vec2 p = abs(at); float r = pow(pow(p.x, 2.6) + pow(p.y, 2.6), 1.0 / 2.6); float s = 1.0 - smoothstep(1.0 - soft, 1.0, r); s *= s; gl_FragColor = vec4(tint, 1.0) * s * dark; }',
    })); shadow.renderOrder = -1;
    scene.add(shadow, mesh);
    const rest = Q().setFromEuler(new THREE.Euler(0.2 + 0.05 * Math.sin(i * 2.1), -0.42 + 0.12 * Math.sin(i * 1.7 + 1), 0.03 * Math.sin(i * 3)));
    return { slot, link: slot.querySelector('a'), mesh, shadow, home: V(), at: V(), v: V(), q: Q().copy(rest), w: V(), rest, half: 90, i, dent: 0, dentV: 0, axis: V(0, 1, 0), hot: 0, wait: 0 };
  }));

  // ---------------------------------------------------------------- where things are
  let W = 1, H = 1, deep = 1, left = 0, top = 0, dpr = 0;
  function size() {
    const box = wall.getBoundingClientRect(), view = document.documentElement.clientWidth, pad = 120;
    W = view; H = box.height + pad * 2; left = box.left; top = pad;
    canvas.style.cssText = `left:${-left}px;top:${-pad}px;width:${W}px;height:${H}px`;
    const most = Math.sqrt(9e6 / (W * H)); dpr = Math.min(devicePixelRatio || 1, 2, most);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    deep = H / 2 / Math.tan(FOV * Math.PI / 360);
    camera.aspect = W / H; camera.position.set(0, 0, deep); camera.near = deep * 0.3; camera.far = deep * 1.5; camera.updateProjectionMatrix();
    for (const c of cubes) {
      const r = c.slot.querySelector('.app__stage').getBoundingClientRect(), was = c.home.clone();
      c.half = r.width * 0.31; c.mesh.material.userData.raised.value = c.mesh.material.userData.much * c.half; c.home.set(r.left + r.width / 2 - W / 2, H / 2 - (r.top - box.top + top + r.height / 2), 0);
      c.at.add(c.home).sub(was);
    }
    draw();
  }
  const pageOf = (e) => { const r = canvas.getBoundingClientRect(); return V(e.clientX - r.left - W / 2, H / 2 - (e.clientY - r.top), 0); };
  /** Where a point of the page (at z = 0) is seen at depth z. */
  const seenAt = (p, z) => V(p.x * (1 - z / deep), p.y * (1 - z / deep), z);
  const ray = new THREE.Raycaster(), inverse = new THREE.Matrix4(), local = new THREE.Ray();
  /** The cube under a point of the page, and where on it: found on the smooth shape itself, not on its triangles. */
  function under(p) {
    ray.set(camera.position, p.clone().sub(camera.position).normalize());
    let best = null, near = Infinity;
    for (const c of cubes) {
      local.copy(ray.ray).applyMatrix4(inverse.copy(c.mesh.matrix).invert());
      const o = local.origin, d = local.direction, along = -o.dot(d); let t = along - 1.8, hit = false;
      const f = (x) => Math.abs(o.x + d.x * x) ** N + Math.abs(o.y + d.y * x) ** N + Math.abs(o.z + d.z * x) ** N - 1;
      for (let k = 0; k < 60 && !hit; k++, t += 0.06) hit = f(t) < 0;
      if (!hit) continue;
      const point = o.clone().addScaledVector(d, t).applyMatrix4(c.mesh.matrix), far = point.distanceTo(camera.position);
      if (far < near) { near = far; best = { c, point }; }
    }
    return best;
  }

  // ---------------------------------------------------------------- the hand
  const hand = { on: false, p: V(), last: V(), v: V(), held: null, grip: V(), from: V(), moved: 0, id: null };
  let lastMove = 0, dragged = false;
  /** Pushes a cube at a point of it: it moves a little and turns a lot. */
  function push(c, point, force) {
    const r = point.clone().sub(c.at);
    c.v.addScaledVector(force, 0.16); c.w.addScaledVector(r.cross(force), 1.15 / (c.half * c.half)); wake();
  }
  const squash = (c, dir, much) => { if (dir.lengthSq() > 1e-6) c.axis.copy(dir).normalize(); c.dentV += much; };
  function moved(e) {
    const p = pageOf(e), now = performance.now(), dt = Math.max(4, now - lastMove) / 1000, step = p.clone().sub(hand.on ? hand.p : p);
    lastMove = now; hand.last.copy(hand.p); hand.p.copy(p); hand.v.lerp(step.clone().divideScalar(Math.max(dt, 0.008)), 0.45);
    if (hand.held) { if (e.pointerId === hand.id) { hand.moved += step.length(); if (hand.moved > 7) dragged = true; } hand.on = true; wake(); return; }
    if (hand.on && e.pointerType === 'mouse' && step.lengthSq() > 0) {
      const hit = under(p); if (hit) push(hit.c, hit.point, step.clampLength(0, 60).multiplyScalar(2.6));
      over(hit && hit.c);
    }
    hand.on = true;
  }
  let hot = null;
  const over = (c) => { if (c === hot) return; hot?.slot.classList.remove('is-hot'); hot = c || null; hot?.slot.classList.add('is-hot'); canvas.parentNode.style.cursor = c ? 'grab' : ''; wake(); };
  function down(e) {
    if (e.button || calm.matches || e.ctrlKey || e.metaKey) return;
    dragged = false;
    const hit = under(pageOf(e)); if (!hit) return;
    hand.held = hit.c; hand.id = e.pointerId; hand.moved = 0; hand.p.copy(pageOf(e)); hand.v.set(0, 0, 0); hand.on = true;
    hand.grip.copy(hit.point).sub(hit.c.at).applyQuaternion(hit.c.q.clone().invert());
    squash(hit.c, V(0, 0, 1), -3.2); wall.classList.add('is-held'); over(hit.c); wake();
  }
  function up(e) {
    const c = hand.held; if (!c || e.pointerId !== hand.id) return;
    hand.held = null; wall.classList.remove('is-held');
    if (dragged) { c.v.clampLength(0, 3600); squash(c, c.v, Math.min(3, c.v.length() / 700)); } else squash(c, V(0, 0, 1), 3.4);
    if (e.pointerType !== 'mouse') { hand.on = false; over(null); }
    wake();
  }
  // Taken hold of anywhere on the wall, since a cube may be away from its place when it is caught.
  wall.addEventListener('pointerdown', down);
  addEventListener('pointermove', (e) => { if (e.isPrimary) moved(e); }, { passive: true });
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  wall.addEventListener('dragstart', (e) => e.preventDefault());
  document.documentElement.addEventListener('pointerleave', () => { hand.on = false; over(null); });
  wall.addEventListener('click', (e) => {
    if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); dragged = false; return; }
    if (!e.detail || e.target.closest('a')) return;
    under(pageOf(e))?.c.link.click();          // it was pressed away from its place
  }, true);
  for (const c of cubes) {                     // from the keyboard: the one in focus turns to look
    c.link.addEventListener('focus', () => { if (c.link.matches(':focus-visible')) { c.w.y += 9; squash(c, V(0, 1, 0), 2); wake(); } });
  }

  // ---------------------------------------------------------------- how they move
  const quarter = Q(), goal = Q(), diff = Q(), spin = V(), arm = V(), pull = V(), up3 = V(0, 1, 0), front = V(), gap = V(), tmp = V();
  let clock = 0;
  function step(dt) {
    clock += dt;
    for (const c of cubes) {
      if (c.wait > 0) { c.wait -= dt; continue; }
      const held = c === hand.held, a = c.half;
      if (held) {
        const target = seenAt(hand.p, a * 1.5);
        arm.copy(hand.grip).applyQuaternion(c.q);
        pull.copy(target).sub(c.at).sub(arm);
        tmp.copy(c.w).cross(arm).add(c.v);     // how fast the held point itself is going
        pull.multiplyScalar(HOLD).addScaledVector(tmp, -HOLD_DAMP);
        c.v.addScaledVector(pull, dt); c.v.multiplyScalar(Math.exp(-dt * 5));
        c.w.addScaledVector(arm.cross(pull), dt * 1.1 / (a * a)); c.w.multiplyScalar(Math.exp(-dt * 3.2));
      } else {
        const bob = calm.matches ? 0 : 1, y = bob * a * 0.055 * Math.sin(clock * 0.9 + c.i * 1.9), lift = c === hot ? a * 0.35 : 0;
        tmp.set(c.home.x, c.home.y + y, lift).sub(c.at);
        c.v.addScaledVector(tmp, HOME * dt); c.v.multiplyScalar(Math.exp(-dt * HOME_DAMP));
      }
      // Turns back to the front by the nearest quarter, but lets a fast spin run on.
      front.set(0, 0, 1).applyQuaternion(c.q);
      const yaw = Math.round(Math.atan2(front.x, front.z) / (Math.PI / 2)) * Math.PI / 2;
      quarter.setFromAxisAngle(up3, yaw);
      goal.copy(c.rest);
      if (hand.on && hot === c && !held) {     // looks at the pointer
        tmp.copy(hand.p).sub(c.at).divideScalar(a);
        diff.setFromEuler(new THREE.Euler(clamp(-tmp.y, -1, 1) * 0.32, clamp(tmp.x, -1, 1) * 0.4, 0)); goal.copy(diff);
      }
      goal.multiply(quarter);
      diff.copy(c.q).invert().premultiply(goal); if (diff.w < 0) diff.set(-diff.x, -diff.y, -diff.z, -diff.w);
      const s = Math.hypot(diff.x, diff.y, diff.z), angle = 2 * Math.atan2(s, diff.w), fast = c.w.length();
      if (s > 1e-5) spin.set(diff.x, diff.y, diff.z).multiplyScalar(angle / s); else spin.set(0, 0, 0);
      const care = (held ? 0.12 : 1) / (1 + (fast / 5) ** 2);
      c.w.addScaledVector(spin, TURN * care * dt); c.w.multiplyScalar(Math.exp(-dt * (0.75 + TURN_DAMP * care)));
      if (fast > 30) c.w.multiplyScalar(30 / fast);
      c.at.addScaledVector(c.v, dt);
      const turn = c.w.length() * dt; if (turn > 1e-6) c.q.premultiply(diff.setFromAxisAngle(tmp.copy(c.w).normalize(), turn)).normalize();
      // The edges of the wall are soft.
      for (const [k, edge] of [['x', W / 2 - a * 1.05], ['y', H / 2 - a * 1.05]]) if (Math.abs(c.at[k]) > edge && c.at[k] * c.v[k] > 0 && !held) { squash(c, tmp.set(k === 'x' ? 1 : 0, k === 'y' ? 1 : 0, 0), -Math.min(5, Math.abs(c.v[k]) / 260)); c.v[k] *= -0.62; c.at[k] = Math.sign(c.at[k]) * edge; }
      // Jelly: a dent springs back past itself a few times.
      c.dentV += (-c.dent * 420 - c.dentV * 9) * dt; c.dent = clamp(c.dent + c.dentV * dt, -0.3, 0.3);
    }
    for (let i = 0; i < cubes.length; i++) for (let j = i + 1; j < cubes.length; j++) {
      const a = cubes[i], b = cubes[j]; if (a.wait > 0 || b.wait > 0) continue;
      // Depth counts for little: one that passes in front of another still knocks it.
      const reach = (a.half + b.half) * 1.08; gap.copy(b.at).sub(a.at); gap.z *= 0.35; const d = gap.length();
      if (d >= reach || d < 1e-3) continue;
      gap.divideScalar(d);
      const ma = a === hand.held ? 0.15 : 1, mb = b === hand.held ? 0.15 : 1, deepIn = reach - d;
      a.at.addScaledVector(gap, -deepIn * ma / (ma + mb)); b.at.addScaledVector(gap, deepIn * mb / (ma + mb));
      const rel = tmp.copy(b.v).sub(a.v), closing = rel.dot(gap); if (closing >= 0) continue;
      const hit = -closing * 1.75 / (ma + mb), slide = rel.addScaledVector(gap, -closing);
      a.v.addScaledVector(gap, -hit * ma); b.v.addScaledVector(gap, hit * mb);
      const twist = spin.copy(gap).cross(slide).multiplyScalar(0.55 / reach); a.w.addScaledVector(twist, ma * 1.6); b.w.addScaledVector(twist, mb * 1.6);
      const tumble = arm.set(-gap.y, gap.x, 0.4).multiplyScalar(Math.min(5, -closing / 220)); a.w.addScaledVector(tumble, ma); b.w.addScaledVector(tumble, -mb);
      const dent = -Math.min(5.5, -closing / 170); squash(a, gap, dent); squash(b, gap, dent);
    }
  }
  const R = new THREE.Matrix4(), D = new THREE.Matrix4();
  function draw() {
    for (const c of cubes) {
      const a = c.half, u = c.axis, s = c.dent + 0, out = -s * 0.45, k = s - out;
      R.makeRotationFromQuaternion(c.q);
      D.set(1 + out + k * u.x * u.x, k * u.x * u.y, k * u.x * u.z, 0, k * u.y * u.x, 1 + out + k * u.y * u.y, k * u.y * u.z, 0, k * u.z * u.x, k * u.z * u.y, 1 + out + k * u.z * u.z, 0, 0, 0, 0, 1);
      c.mesh.matrix.copy(D).multiply(R).scale(tmp.set(a, a, a)).setPosition(c.at); c.mesh.visible = c.wait <= 0;
      // Lower and to the side, wider and fainter the further it has come off the page.
      const off = clamp(c.at.z / a, -1, 3), wide = a * (1.55 + 0.22 * off);
      c.shadow.position.set(c.at.x + a * (0.1 + 0.12 * off), c.at.y - a * (0.42 + 0.3 * off), -a * 1.6); c.shadow.scale.set(wide, wide, 1); c.shadow.visible = c.mesh.visible;
      c.shadow.material.uniforms.dark.value = (light ? 0.42 : 0.3) / (1 + 0.35 * Math.max(0, off)); c.shadow.material.uniforms.soft.value = 0.92;
    }
    renderer.render(scene, camera);
  }

  // ---------------------------------------------------------------- the clock
  let frame = 0, then = 0, seen = false;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - then) / 1000); then = now;
    const parts = Math.max(1, Math.ceil(dt / 0.006)); for (let k = 0; k < parts; k++) step(dt / parts);
    if (now - lastMove > 60) hand.v.set(0, 0, 0);
    draw();
  }
  function wake() { if (!frame && seen && !document.hidden && !calm.matches) { then = performance.now(); frame = requestAnimationFrame(tick); } }
  function sleep() { cancelAnimationFrame(frame); frame = 0; }

  // They come up out of the page one after another, turning.
  if (!calm.matches) cubes.forEach((c) => { c.fresh = true; c.wait = Infinity; });
  const arrive = (c, n) => { c.fresh = false; c.wait = 0.09 * n; c.at.copy(c.home).add(V(0, -c.half * 1.5, -c.half * 3)); c.v.set(0, c.half * 5, c.half * 6); c.w.set(-3, 9 + c.i % 3, 1.5 - c.i % 4); c.dent = -0.2; };
  wall.append(canvas); size();
  await renderer.compileAsync(scene, camera);
  wall.classList.add('is-live'); draw();
  const arrivals = new IntersectionObserver((all) => { let n = 0; for (const e of all) { if (!e.isIntersecting) continue; const c = cubes.find((x) => x.slot === e.target); if (c.fresh) arrive(c, n++); arrivals.unobserve(e.target); } wake(); }, { rootMargin: '0px 0px -10% 0px' });
  slots.forEach((s) => arrivals.observe(s));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? wake() : sleep(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake()));
  calm.addEventListener('change', () => { if (calm.matches) { sleep(); cubes.forEach((c) => { c.wait = 0; c.fresh = false; c.at.copy(c.home); c.q.copy(c.rest); c.dent = 0; }); draw(); } else wake(); });
  new ResizeObserver(size).observe(wall); addEventListener('resize', size);
  canvas.addEventListener('webglcontextlost', () => { sleep(); wall.classList.remove('is-live'); canvas.remove(); });
}
open().catch((e) => { console.error(e); wall.classList.remove('is-live'); });
