// How a wall of soft cubes moves: each hangs at its place on a slow spring and turns back to the front, spins when it is
// brushed, swings from the point it is held by, flies when it is let go, and knocks the others about. apps.js (/apps) draws
// them with cubes.js, static/home/src/gallery.js (the themes) with blocks.js. One unit is one CSS pixel; x right, y up, z to
// the reader.
import { V, Q } from './turn.js';

const HOLD = 210, HOLD_DAMP = 17;       // the hand's pull on what it holds
const HOME = 15, HOME_DAMP = 3.1;       // the way back: slow, and a little past
const TURN = 34, TURN_DAMP = 3.4;       // and back to the front
const OPENS = 1.15;                     // seconds an icon takes to become a cube
const FLAT = 0.28, FULL = 0.31;         // half its size, as a share of its place: the icon's, the cube's
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * t * (t * (t * 6 - 15) + 10), mix = (a, b, t) => a + (b - a) * t;
export const share = FULL;

/** A cube at rest. `full` is half its size once it is one; `wait` the seconds until it is there at all, `still` until it may move. */
export const body = (i, rest) => ({
  i, rest, ready: false, seen: false, home: new V(), at: new V(), v: new V(), q: new Q(), w: new V(), full: 90, half: 90, tilt: 0, dent: 0, dentV: 0, axis: new V(0, 1, 0),
  wait: Infinity, still: 0, born: 0, deep: 1, lit: 1, round: 1, wrap: 0.545, shade: { x: 0, y: 0, z: 0, wide: 1, tint: [0, 0, 0, 0] },
});

/**
 * @param cubes  bodies  @param n  their roundness (cubes.js N)
 * @param wake   something moves again  @param over  the pointer is on this one, or on none  @param held  one is held, or let go
 * @param out    this one has just appeared
 */
export function createBodies({ cubes, n, wake, over: hovers = () => {}, held: holds = () => {}, out = () => {} }) {
  let W = 1, H = 1, deep = 1, clock = 0, hot = null;
  /** The cube under a point of the page, and where on it: found on the smooth shape itself, not on its triangles. */
  function under(p) {
    let best = null, near = Infinity;
    const eye = new V(0, 0, deep), look = p.clone().sub(eye).unit();
    for (const c of cubes) {
      if (c.wait > 0) continue;
      const back = c.q.clone().back(), o = eye.clone().sub(c.at).times(1 / c.half).turn(back), d = look.clone().turn(back); let t = -o.dot(d) - 1.8, hit = false;
      if (o.dot(o) - o.dot(d) ** 2 > 3.1) continue;      // the look goes past even its corners
      const outside = (x) => Math.abs(o.x + d.x * x) ** n + Math.abs(o.y + d.y * x) ** n + Math.abs(o.z + d.z * x) ** n - 1;
      for (let k = 0; k < 60 && !hit; k++, t += 0.06) hit = outside(t) < 0;
      if (hit && t * c.half < near) { near = t * c.half; best = { c, point: eye.clone().add(look, near) }; }
    }
    return best;
  }

  // ---------------------------------------------------------------- the hand
  const hand = { on: false, p: new V(), held: null, grip: new V(), moved: 0, id: null };
  /** Pushes a cube at a point of it: it moves a little and turns a lot. */
  function push(c, point, force) { c.v.add(force, 0.16); c.w.add(point.clone().sub(c.at).cross(force), 1.15 / (c.half * c.half)); wake(); }
  const squash = (c, dir, much) => { if (dir.length > 1e-3) c.axis.copy(dir).unit(); c.dentV += much; };
  const over = (c) => { if (c === hot) return; hot = c || null; hovers(hot); wake(); };

  // ---------------------------------------------------------------- how they move
  const quarter = new Q(), goal = new Q(), diff = new Q(), spin = new V(), arm = new V(), pull = new V(), front = new V(), gap = new V(), tmp = new V(), UP = new V(0, 1, 0);

  /** The edges of the wall are soft. None stands between a cube and its own place, which may be further down the page, nor so
   *  near that place that a cube hanging there swings into it. */
  function edges(c) {
    const a = c.half;
    if (field.walls && c !== hand.held) for (const k of ['x', 'y']) {
      const edge = Math.max((k === 'x' ? W : H) / 2 - a * 1.05, Math.abs(c.home[k]) + a * 0.3);
      if (Math.abs(c.at[k]) <= edge || c.at[k] * c.v[k] <= 0) continue;
      squash(c, tmp.set(k === 'x' ? 1 : 0, k === 'y' ? 1 : 0, 0), -Math.min(5, Math.abs(c.v[k]) / 260)); c.v[k] *= -0.62; c.at[k] = Math.sign(c.at[k]) * edge;
    }
  }
  const field = {
    under, squash, over,
    dragged: false,                       // the last press moved what it held: it opens nothing
    home: HOME, homeDamp: HOME_DAMP, walls: true, knocks: true,
    sides: true,                          // any side may end up in front; false: it turns back as it was
    swing: 0.055,                         // how far each floats up and down where it hangs, as a share of half its size
    turns: () => false,                   // asked of a picture (`flat`) that is set spinning: whether it can be a cube from now on
    get clock() { return clock; }, get held() { return hand.held; }, get hot() { return hot; },
    size(w, h, eye) { W = w; H = h; deep = eye; },
    /** @param p where the pointer is, on the page of the cubes */
    moved(e, p) {
      const step = p.clone().sub(hand.on ? hand.p : p); hand.p.copy(p);
      if (hand.held) { if (e.pointerId === hand.id) { hand.moved += step.length; if (hand.moved > 7) field.dragged = true; } hand.on = true; wake(); return; }
      if (hand.on && step.length > 0) { const hit = under(p); if (hit) push(hit.c, hit.point, step.atMost(60).times(2.6)); over(hit && hit.c); }
      hand.on = true;
    },
    down(e, p) {
      field.dragged = false;
      const hit = under(p); if (!hit) return;
      hand.held = hit.c; hand.id = e.pointerId; hand.moved = 0; hand.p.copy(p); hand.on = true;
      hand.grip.copy(hit.point).sub(hit.c.at).turn(hit.c.q.clone().back());
      squash(hit.c, new V(0, 0, 1), -3.2); holds(true); over(hit.c); wake();
    },
    up(e) {
      const c = hand.held; if (!c || e.pointerId !== hand.id) return;
      hand.held = null; holds(false);
      if (field.dragged) { c.v.atMost(3600); squash(c, c.v, Math.min(3, c.v.length / 700)); } else squash(c, new V(0, 0, 1), 3.4);
      if (e.pointerType !== 'mouse') { hand.on = false; over(null); }
      wake();
    },
    left() { hand.on = false; over(null); },
    letGo() { if (hand.held) { hand.held = null; holds(false); } hand.on = false; },
    /** From the keyboard: this one turns to look. */
    nod(c) { if (c.wait <= 0) { c.w.y += 9; squash(c, new V(0, 1, 0), 2); wake(); } },
    /** At once, and at rest: for a reader who wants nothing to move. */
    stand(c) { c.wait = 0; c.born = 1; c.at.copy(c.home); c.q.copy(c.rest); c.v.set(0, 0, 0); c.w.set(0, 0, 0); c.dent = 0; out(c); },
    step(dt) {
      clock += dt;
      for (const c of cubes) {
        if (!c.ready || !c.seen) continue;
        if (c.wait > 0) { c.wait -= dt; if (c.wait > 0) continue; out(c); }
        if (c.still > 0) { c.still -= dt; continue; }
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
          const lift = (c === hot ? a * 0.35 : 0) + a * 0.9 * Math.sin(Math.PI * born), y = born * a * field.swing * Math.sin(clock * 0.9 + c.i * 1.9);
          tmp.set(c.home.x, c.home.y + y, c.home.z + lift).sub(c.at);
          c.v.add(tmp, field.home * dt).times(Math.exp(-dt * field.homeDamp));
        }
        if (c.flat && !(c.w.length > 0.6 && field.turns(c))) {      // a picture goes about too, and turns as a picture can: in its own plane
          c.w.z = clamp((c.w.z - TURN * dt * c.tilt) * Math.exp(-dt * TURN_DAMP), -9, 9); c.w.x = c.w.y = 0;
          c.tilt += c.w.z * dt; if (Math.abs(c.tilt) > Math.PI) c.tilt -= 2 * Math.PI * Math.sign(c.tilt);
          c.q.copy(c.rest).then(diff.about(tmp.set(0, 0, 1), c.tilt)); c.at.add(c.v, dt); edges(c); continue;
        }
        // Turns back to the front by the nearest quarter, but lets a fast spin run on.
        front.set(0, 0, 1).turn(c.q);
        if (!field.sides) quarter.set(0, 0, 0, 1);
        else quarter.about(UP, Math.round(Math.atan2(front.x, front.z) / (Math.PI / 2)) * Math.PI / 2);
        const looks = hand.on && hot === c && !held;      // at the pointer
        if (looks) goal.euler(clamp((c.at.y - hand.p.y) / a, -1, 1) * 0.32, clamp((hand.p.x - c.at.x) / a, -1, 1) * 0.4, 0);
        if (!looks) goal.copy(c.rest); else if (!field.sides) goal.copy(diff.copy(c.rest).then(goal));
        diff.copy(c.q).back().then(quarter).then(goal); if (diff.w < 0) diff.set(-diff.x, -diff.y, -diff.z, -diff.w);
        const s = Math.hypot(diff.x, diff.y, diff.z), angle = 2 * Math.atan2(s, diff.w), fast = c.w.length, care = (held ? 0.12 : 1) / (1 + (fast / 5) ** 2);
        if (s > 1e-5) c.w.add(spin.set(diff.x, diff.y, diff.z), TURN * born * care * dt * angle / s);
        c.w.times(Math.exp(-dt * (0.75 + TURN_DAMP * care)) * (fast > 30 ? 30 / fast : 1));
        c.at.add(c.v, dt);
        const turn = c.w.length; if (turn * dt > 1e-6) c.q.then(diff.about(tmp.copy(c.w).times(1 / turn), turn * dt)).unit();
        edges(c);
        // Jelly: a dent springs back past itself a few times.
        c.dentV += (-c.dent * 420 - c.dentV * 9) * dt; c.dent = clamp(c.dent + c.dentV * dt, -0.3, 0.3);
      }
      if (field.knocks) for (let i = 0; i < cubes.length; i++) for (let j = i + 1; j < cubes.length; j++) {
        const a = cubes[i], b = cubes[j]; if (a.wait > 0 || b.wait > 0 || a.still > 0 || b.still > 0) continue;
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
    },
    /** What cubes.js needs to draw this one as it is now. @param dark how strong its shadow is */
    place(c, dark) {
      const born = ease(c.born), a = c.half = c.full * mix(FLAT / FULL, 1, born);
      c.deep = mix(0.03, 1, born); c.lit = clamp(born * 2.2, 0, 1); c.round = clamp(born * 1.7, 0, 1); c.wrap = mix(0.5, 0.545, born);
      // Its shadow is lower and to the side, wider and fainter the further it has come off the page.
      const off = clamp(c.at.z / a, -1, 3), s = c.shade;
      s.x = c.at.x + a * (0.1 + 0.12 * off); s.y = c.at.y - a * (0.42 + 0.3 * off); s.z = -a * 1.6; s.wide = a * (1.55 + 0.22 * off); s.tint[3] = born * dark / (1 + 0.35 * Math.max(0, off));
      return c;
    },
  };
  return field;
}
