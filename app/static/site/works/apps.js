// /apps: every app is a soft cube with its icon on all sides, hanging over its name. They are bodies, not pictures: brush
// one and it spins, take hold of one and it swings from where it was held, let go and it flies, knocks the others about
// and drifts home, face to the front. A press that did not drag opens the app. Each begins as the flat icon of the page,
// in its place, and swells into a cube from there. cubes.js draws them; without WebGL 2 the icons stay.
// One unit here is one CSS pixel; x right, y up, z to the reader.
import { V, Q } from './turn.js';
import { cubeDrawer, N } from './cubes.js';

const wall = document.querySelector('[data-cubes]'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const HOLD = 210, HOLD_DAMP = 17;       // the hand's pull on what it holds
const HOME = 15, HOME_DAMP = 3.1;       // the way back: slow, and a little past
const TURN = 34, TURN_DAMP = 3.4;       // and back to the front
const OPENS = 1.15, APART = 0.075;      // seconds an icon takes to become a cube, and between one and the next
const FLAT = 0.28, FULL = 0.31;         // half its size, as a share of its place: the icon's (apps.css), the cube's
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * t * (t * (t * 6 - 15) + 10), mix = (a, b, t) => a + (b - a) * t;

// What sets an app's cube apart: how far its drawing is raised (in half cubes), how it shines, whether it is lit from inside.
const LOOK = {
  dew: { raised: 0.3, rough: 0.3 }, feint: { raised: 0.05, rough: 0.22, glow: 1.5 }, thaw: { raised: 0.06, rough: 0.16 },
  blau: { raised: 0.035, glow: 0.12 }, thefates: { raised: 0.045, rough: 0.6, coat: 0.5, coatRough: 0.25 }, sonar: { raised: 0.05 }, blink: { raised: 0.055 },
  skylight: { raised: 0.045, glow: 0.25 }, zaychess: { raised: 0.04 },
};

async function open() {
  const canvas = document.createElement('canvas'), touch = matchMedia('(pointer: coarse)').matches; canvas.className = 'cubes'; canvas.setAttribute('aria-hidden', 'true');
  const dab = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }).getContext('2d', { willReadFrequently: true });
  /** The colour of what is on the little canvas: its mean, with the brighter hues counting for more. */
  const read = () => {
    const d = dab.getImageData(0, 0, 16, 16).data, sum = [0, 0, 0]; let all = 0;
    for (let i = 0; i < d.length; i += 4) { const k = 0.02 + (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255; all += k; for (let j = 0; j < 3; j++) sum[j] += k * d[i + j] / 255; }
    return sum.map((v) => v / all);
  };
  dab.fillStyle = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#000'; dab.fillRect(0, 0, 16, 16);
  const ground = read(), light = Math.max(...ground) + Math.min(...ground) > 0.8;
  const cubes = [...wall.querySelectorAll('.app')].map((slot, i) => {
    const { raised = 0, rough = 0.42, coat = 1, coatRough = 0.06, glow = 0 } = LOOK[slot.dataset.id] || {};
    const relief = new Image(); relief.src = slot.dataset.relief;
    const rest = new Q().euler(0.2 + 0.05 * Math.sin(i * 2.1), -0.42 + 0.12 * Math.sin(i * 1.7 + 1), 0.03 * Math.sin(i * 3));
    return {
      slot, i, rest, link: slot.querySelector('a'), stage: slot.querySelector('.app__stage'), pictures: [slot.querySelector('img'), relief], ready: false, seen: false,
      home: new V(), at: new V(), v: new V(), q: new Q(), w: new V(), full: 90, half: 90, dent: 0, dentV: 0, axis: new V(0, 1, 0),
      wait: Infinity, born: 0, deep: 1, lit: 1, round: 1, wrap: 0.545,
      look: [raised, rough, coat, coatRough], glow, shade: { x: 0, y: 0, z: 0, wide: 1, tint: [0, 0, 0, 0] },
    };
  });
  const drawer = await cubeDrawer(canvas, { light, cells: touch ? 22 : 34 });
  if (!drawer) return;

  // ---------------------------------------------------------------- where things are
  let W = 1, H = 1, deep = 1, scale = 1, wide = 0, tall = 0;
  const PAD = 120;
  function size() {
    const box = wall.getBoundingClientRect(); wide = box.width; tall = box.height;
    W = document.documentElement.clientWidth; H = box.height + PAD * 2;
    canvas.style.cssText = `left:${-box.left}px;top:${-PAD}px;width:${W}px;height:${H}px`;
    deep = drawer.size(W, H, Math.min(devicePixelRatio || 1, 2, Math.sqrt((touch ? 3.2e6 : 9e6) / (W * H))) * scale);
    for (const c of cubes) {
      const r = c.stage.getBoundingClientRect(), x = r.left + r.width / 2 - W / 2, y = H / 2 - (r.top - box.top + PAD + r.height / 2);
      c.full = r.width * FULL; c.at.x += x - c.home.x; c.at.y += y - c.home.y; c.home.set(x, y, 0);
    }
    draw();
  }
  const pageOf = (e) => { const r = canvas.getBoundingClientRect(); return new V(e.clientX - r.left - W / 2, H / 2 - (e.clientY - r.top), 0); };
  /** The cube under a point of the page, and where on it: found on the smooth shape itself, not on its triangles. */
  function under(p) {
    let best = null, near = Infinity;
    const eye = new V(0, 0, deep), look = p.clone().sub(eye).unit();
    for (const c of cubes) {
      if (c.wait > 0) continue;
      const back = c.q.clone().back(), o = eye.clone().sub(c.at).times(1 / c.half).turn(back), d = look.clone().turn(back); let t = -o.dot(d) - 1.8, hit = false;
      const out = (x) => Math.abs(o.x + d.x * x) ** N + Math.abs(o.y + d.y * x) ** N + Math.abs(o.z + d.z * x) ** N - 1;
      for (let k = 0; k < 60 && !hit; k++, t += 0.06) hit = out(t) < 0;
      if (hit && t * c.half < near) { near = t * c.half; best = { c, point: eye.clone().add(look, near) }; }
    }
    return best;
  }

  // ---------------------------------------------------------------- the hand
  const hand = { on: false, p: new V(), held: null, grip: new V(), moved: 0, id: null };
  let dragged = false;
  /** Pushes a cube at a point of it: it moves a little and turns a lot. */
  function push(c, point, force) { c.v.add(force, 0.16); c.w.add(point.clone().sub(c.at).cross(force), 1.15 / (c.half * c.half)); wake(); }
  const squash = (c, dir, much) => { if (dir.length > 1e-3) c.axis.copy(dir).unit(); c.dentV += much; };
  function moved(e) {
    if (!hand.held && e.pointerType !== 'mouse') return;
    const p = pageOf(e), step = p.clone().sub(hand.on ? hand.p : p); hand.p.copy(p);
    if (hand.held) { if (e.pointerId === hand.id) { hand.moved += step.length; if (hand.moved > 7) dragged = true; } hand.on = true; wake(); return; }
    if (hand.on && step.length > 0) { const hit = under(p); if (hit) push(hit.c, hit.point, step.atMost(60).times(2.6)); over(hit && hit.c); }
    hand.on = true;
  }
  let hot = null;
  const over = (c) => { if (c === hot) return; hot = c || null; canvas.parentNode.style.cursor = c ? 'grab' : ''; wake(); };
  function down(e) {
    if (e.button || calm.matches || e.ctrlKey || e.metaKey) return;
    dragged = false;
    const p = pageOf(e), hit = under(p); if (!hit) return;
    hand.held = hit.c; hand.id = e.pointerId; hand.moved = 0; hand.p.copy(p); hand.on = true;
    hand.grip.copy(hit.point).sub(hit.c.at).turn(hit.c.q.clone().back());
    squash(hit.c, new V(0, 0, 1), -3.2); wall.classList.add('is-held'); over(hit.c); wake();
  }
  function up(e) {
    const c = hand.held; if (!c || e.pointerId !== hand.id) return;
    hand.held = null; wall.classList.remove('is-held');
    if (dragged) { c.v.atMost(3600); squash(c, c.v, Math.min(3, c.v.length / 700)); } else squash(c, new V(0, 0, 1), 3.4);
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
    c.link.addEventListener('focus', () => { if (c.link.matches(':focus-visible') && c.wait <= 0) { c.w.y += 9; squash(c, new V(0, 1, 0), 2); wake(); } });
  }

  // ---------------------------------------------------------------- how they move
  const quarter = new Q(), goal = new Q(), diff = new Q(), spin = new V(), arm = new V(), pull = new V(), front = new V(), gap = new V(), tmp = new V(), UP = new V(0, 1, 0);
  let clock = 0;
  function step(dt) {
    clock += dt;
    for (const c of cubes) {
      if (!c.ready || !c.seen) continue;
      if (c.wait > 0) { c.wait -= dt; if (c.wait > 0) continue; c.slot.classList.add('is-out'); }
      if (c.born < 1) c.born = Math.min(1, c.born + dt / OPENS);
      const held = c === hand.held, a = c.half, born = ease(c.born);
      if (held) {
        tmp.set(hand.p.x, hand.p.y, 0).times(1 - a * 1.5 / deep); tmp.z = a * 1.5;     // the hand's place on the page, seen that near
        arm.copy(hand.grip).turn(c.q); pull.copy(tmp).sub(c.at).sub(arm);
        tmp.copy(c.w).cross(arm).add(c.v);     // how fast the held point itself is going
        pull.times(HOLD).add(tmp, -HOLD_DAMP);
        c.v.add(pull, dt).times(Math.exp(-dt * 5));
        c.w.add(arm.cross(pull), dt * 1.1 / (a * a)).times(Math.exp(-dt * 3.2));
      } else {
        // As it opens it comes a little off the page and settles back.
        const lift = (c === hot ? a * 0.35 : 0) + a * 0.9 * Math.sin(Math.PI * born), y = born * a * 0.055 * Math.sin(clock * 0.9 + c.i * 1.9);
        tmp.set(c.home.x, c.home.y + y, lift).sub(c.at);
        c.v.add(tmp, HOME * dt).times(Math.exp(-dt * HOME_DAMP));
      }
      // Turns back to the front by the nearest quarter, but lets a fast spin run on.
      front.set(0, 0, 1).turn(c.q);
      quarter.about(UP, Math.round(Math.atan2(front.x, front.z) / (Math.PI / 2)) * Math.PI / 2);
      if (hand.on && hot === c && !held) goal.euler(clamp((c.at.y - hand.p.y) / a, -1, 1) * 0.32, clamp((hand.p.x - c.at.x) / a, -1, 1) * 0.4, 0);   // looks at the pointer
      else goal.copy(c.rest);
      diff.copy(c.q).back().then(quarter).then(goal); if (diff.w < 0) diff.set(-diff.x, -diff.y, -diff.z, -diff.w);
      const s = Math.hypot(diff.x, diff.y, diff.z), angle = 2 * Math.atan2(s, diff.w), fast = c.w.length, care = (held ? 0.12 : 1) / (1 + (fast / 5) ** 2);
      if (s > 1e-5) c.w.add(spin.set(diff.x, diff.y, diff.z), TURN * born * care * dt * angle / s);
      c.w.times(Math.exp(-dt * (0.75 + TURN_DAMP * care)) * (fast > 30 ? 30 / fast : 1));
      c.at.add(c.v, dt);
      const turn = c.w.length; if (turn * dt > 1e-6) c.q.then(diff.about(tmp.copy(c.w).times(1 / turn), turn * dt)).unit();
      // The edges of the wall are soft.
      for (const [k, edge] of [['x', W / 2 - a * 1.05], ['y', H / 2 - a * 1.05]]) if (Math.abs(c.at[k]) > edge && c.at[k] * c.v[k] > 0 && !held) { squash(c, tmp.set(k === 'x' ? 1 : 0, k === 'y' ? 1 : 0, 0), -Math.min(5, Math.abs(c.v[k]) / 260)); c.v[k] *= -0.62; c.at[k] = Math.sign(c.at[k]) * edge; }
      // Jelly: a dent springs back past itself a few times.
      c.dentV += (-c.dent * 420 - c.dentV * 9) * dt; c.dent = clamp(c.dent + c.dentV * dt, -0.3, 0.3);
    }
    for (let i = 0; i < cubes.length; i++) for (let j = i + 1; j < cubes.length; j++) {
      const a = cubes[i], b = cubes[j]; if (a.wait > 0 || b.wait > 0) continue;
      // Depth counts for little: one that passes in front of another still knocks it.
      const reach = (a.half + b.half) * 1.08; gap.copy(b.at).sub(a.at); if (Math.abs(gap.y) > reach) continue; gap.z *= 0.35; const d = gap.length;
      if (d >= reach || d < 1e-3) continue;
      gap.times(1 / d);
      const ma = a === hand.held ? 0.15 : 1, mb = b === hand.held ? 0.15 : 1, deepIn = reach - d;
      a.at.add(gap, -deepIn * ma / (ma + mb)); b.at.add(gap, deepIn * mb / (ma + mb));
      const slide = tmp.copy(b.v).sub(a.v), closing = slide.dot(gap); if (closing >= 0) continue;
      const hit = -closing * 1.75 / (ma + mb); slide.add(gap, -closing);
      a.v.add(gap, -hit * ma); b.v.add(gap, hit * mb);
      const twist = spin.copy(gap).cross(slide).times(0.55 / reach); a.w.add(twist, ma * 1.6); b.w.add(twist, mb * 1.6);
      const tumble = arm.set(-gap.y, gap.x, 0.4).times(Math.min(5, -closing / 220)); a.w.add(tumble, ma); b.w.add(tumble, -mb);
      const dent = -Math.min(5.5, -closing / 170); squash(a, gap, dent); squash(b, gap, dent);
    }
  }
  function draw() {
    // Only those near the window: the wall is several windows tall on a phone.
    const top = canvas.getBoundingClientRect().top, view = steadyHeight(), shown = [];
    for (const c of cubes) {
      if (!c.ready || c.wait > 0) continue;
      const y = top + H / 2 - c.at.y; if (y < -view * 0.7 || y > view * 1.7) continue;
      const born = ease(c.born), a = c.half = c.full * mix(FLAT / FULL, 1, born);
      c.deep = mix(0.03, 1, born); c.lit = clamp(born * 2.2, 0, 1); c.round = clamp(born * 1.7, 0, 1); c.wrap = mix(0.5, 0.545, born);
      // Its shadow is lower and to the side, wider and fainter the further it has come off the page.
      const off = clamp(c.at.z / a, -1, 3), s = c.shade;
      s.x = c.at.x + a * (0.1 + 0.12 * off); s.y = c.at.y - a * (0.42 + 0.3 * off); s.z = -a * 1.6; s.wide = a * (1.55 + 0.22 * off); s.tint[3] = born * (light ? 0.42 : 0.3) / (1 + 0.35 * Math.max(0, off));
      shown.push(c);
    }
    drawer.draw(shown);
  }

  // ---------------------------------------------------------------- the clock
  let frame = 0, then = 0, seen = false, pace = 16, frames = 0, tried = 0;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const ms = now - then, dt = Math.min(0.05, ms / 1000); then = now;
    const parts = Math.max(1, Math.ceil(dt / 0.009)); for (let k = 0; k < parts; k++) step(dt / parts);
    draw();
    // Where they cannot be drawn in time they are drawn a little coarser, unless that turns out not to help
    // (a phone saving power shows thirty frames a second however little there is to draw).
    if (tried === Infinity || ms > 250) return;
    pace += (ms - pace) * 0.05;
    if (++frames < 50) return;
    if (tried && pace > tried * 0.85) { scale = Math.min(1, scale / 0.75); tried = Infinity; size(); }
    else if (pace > 24 && scale === 1) { tried = pace; scale *= 0.75; frames = 0; size(); }
  }
  function wake() { if (!frame && seen && !document.hidden && !calm.matches) { then = performance.now(); frame = requestAnimationFrame(tick); } }
  function sleep() { cancelAnimationFrame(frame); frame = 0; }
  /** At once, and at rest: for a reader who wants nothing to move. */
  function stand(c) { c.wait = 0; c.born = 1; c.at.copy(c.home); c.q.copy(c.rest); c.v.set(0, 0, 0); c.w.set(0, 0, 0); c.dent = 0; c.slot.classList.add('is-out'); }

  wall.append(canvas); size(); wall.classList.add('is-live');
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? wake() : sleep(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake()));
  calm.addEventListener('change', () => { if (calm.matches) { sleep(); cubes.filter((c) => c.ready).forEach(stand); draw(); } else wake(); });
  // The wall's own size, not the window's: that changes as a phone scrolls.
  const fit = () => { const b = wall.getBoundingClientRect(); if (Math.abs(b.width - wide) > 0.5 || Math.abs(b.height - tall) > 0.5 || document.documentElement.clientWidth !== W) size(); };
  new ResizeObserver(fit).observe(wall); addEventListener('resize', fit);
  if (calm.matches) addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  canvas.addEventListener('webglcontextlost', () => { sleep(); cubes.forEach((c) => { c.ready = false; c.slot.classList.remove('is-out'); }); wall.classList.remove('is-live'); canvas.remove(); });

  // One icon opens after another as they come into view, each once its pictures are on the card (one cube's to a frame,
  // so that the page never waits for them).
  let last = -1;
  const queue = (c) => { if (c.ready && c.seen && c.wait === Infinity) { if (calm.matches) { stand(c); draw(); return; } last = Math.max(clock, last + APART); c.wait = Math.max(0.001, last - clock); wake(); } };
  const views = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { const c = cubes.find((x) => x.stage === e.target); c.seen = true; views.unobserve(e.target); queue(c); } }, { rootMargin: '0px 0px -6% 0px' });
  cubes.forEach((c) => views.observe(c.stage));
  for (const c of cubes) {
    await Promise.all(c.pictures.map((p) => p.decode()));
    if (!canvas.isConnected) return;
    c.icon = drawer.picture(c.pictures[0], true); c.relief = drawer.picture(c.pictures[1], false);
    dab.drawImage(c.pictures[0], 0, 0, 16, 16); c.shade.tint.splice(0, 3, ...read().map((v) => v * (light ? 0.42 : 1)));
    c.ready = true; queue(c);
    await new Promise((r) => requestAnimationFrame(r));
  }
}
open().catch((e) => { console.error(e); wall.classList.remove('is-live'); });
