// The trade: works change places. Rarely, and then all at once: from the light on round, every block
// lifts out of the loop, they cross in the air, and drop into new places one after another, faster
// and faster, until the last one hangs over the last gap and falls. And a block can be taken in the
// hand, carried and thrown, and what it runs into comes loose with it. The loop itself never
// changes: a place (a station) is a fixed slot, and a trade is a permutation of who stands where.
//
// Each work has a body. At home it is its slot's block and this module adds nothing. Away it has a
// pose of its own in structure space: where its centre is, how it is turned, how long it is (the
// three sides' steps differ), and it is drawn by the block of the slot it belongs to, as an offset
// and a twist from that slot's bearing. So a trade can hand two bodies each other's slots in one
// frame, in mid-air, and nothing on screen moves: only what they are the offset FROM changes.
// That frame is the commit: from it on the rail, the caption, the hash and the hit test all read the
// new order (src/intents.js traded). Before it and after it every slot has exactly one body.
//
// A flight is four strokes, each starting from the pose and the speed the last one left:
//   rise    out of the slot along its own tread, gathering speed;
//   cruise  minimum-jerk to a point over the new slot, swung out sideways (two that trade swing to
//           opposite sides, so they go round each other), turning over once on the way. From one
//           side of the loop to another the block's own axes turn by a third of a turn about the
//           true view;
//   drop    straight down into the slot, accelerating, to a dead stop;
//   settle  one small sink into the bearing.
//
// Depth. The camera is orthographic, so moving toward the eye shows nowhere; it only decides who is in
// front. A block that has risen its own height clear of its neighbours is in front of them already
// (a plane parts them), so from there it can be brought any distance toward the eye unseen, above the
// far start's phantoms and all. Each flight gets a layer of its own, so no two ever meet.
//
// Pure arithmetic, no renderer types: tools/check-trade.mjs runs it in node.
import { TRADE } from './config.js';
import { VIEW_AXIS } from './tribar.js';
import { clamp, smoothstep } from './spring.js';

const HOME = 0, RISE = 1, CRUISE = 2, DROP = 3, SETTLE = 4, HELD = 5, LOOSE = 6;
const CLEAR = 0.97;       // how aloft every member must be before a trade is committed
const LAYERS = 24;        // more than can be up at once: no two flights share a depth
const COOL = 0.004;       // heat below this is none

// ---- small vector and quaternion arithmetic (x, y, z, w; all in place) ------------------------------
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0]; };
/** The turn by `angle` about the unit axis n. */
const about = (n, angle) => { const s = Math.sin(angle / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(angle / 2)]; };
const times = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const back = (q) => [-q[0], -q[1], -q[2], q[3]];
const turned = (q, v) => {
  const t = cross(q, v), a = [t[0] + q[3] * v[0], t[1] + q[3] * v[1], t[2] + q[3] * v[2]], c = cross(q, a);
  return [v[0] + 2 * c[0], v[1] + 2 * c[1], v[2] + 2 * c[2]];
};
/** From a to b (b's sign chosen when the flight set off, so the short way round never flips). */
function slerp(a, b, sign, u) {
  const d = clamp((a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) * sign, -1, 1), th = Math.acos(d);
  const p = th < 1e-4 ? 1 - u : Math.sin((1 - u) * th) / Math.sin(th), q = (th < 1e-4 ? u : Math.sin(u * th) / Math.sin(th)) * sign;
  const out = [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q, a[3] * p + b[3] * q], l = Math.hypot(...out);
  return out.map((v) => v / l);
}
const signOf = (a, b) => (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1);

// Minimum-jerk: `coast` carries the speed a stroke begins with to nothing, `reach` goes from 0 to 1 at rest at both ends.
const coast = (t) => t * (1 + t * t * (-6 + t * (8 - 3 * t)));
const reach = (t) => t * t * t * (10 + t * (6 * t - 15));

// A side's block carried to the next side's: the axes cycle, a third of a turn about the true view.
const SIDE = [0, 1, 2].map((k) => about(VIEW_AXIS, (k * 2 * Math.PI) / 3));

/**
 * @param tribar  the loop (src/tribar.js)
 * @param splay   the loop's own give (src/splay.js): the slots stand where it puts them
 * @param random  () => 0..1
 */
export function createTrade(tribar, splay, random = Math.random) {
  const { blocks, stations } = tribar, n = blocks.length;
  const places = stations.map((s) => s.block).filter((b) => blocks[b].station >= 0);   // station -> block, works only
  const count = places.length;

  const bodies = places.map((b, i) => ({
    id: i, slot: i, to: i, mode: HOME, t: 0, group: null, delay: 0,
    P: blocks[b].center.slice(), V: [0, 0, 0], G: SIDE[blocks[b].side].slice(), len: blocks[b].half[blocks[b].travel],
    depth: 0, layer: 0, size: 1, aloft: 0, heat: 0, skin: b,
    from: null, progress: 0, origin: i, spin: [0, 0, 1], rate: 0, sway: [0, 0, 0], swayRate: [0, 0, 0], grip: [0, 0, 0],
  }));
  const at = bodies.slice();      // station -> the body whose slot it is
  let groups = [], held = null, clock = 0, due = TRADE.first, own = true, lastPair = '', layers = 0;
  let lifts = new Float32Array(n);

  const trade = {
    /** Per block, structure space: how far it stands off its bearing, the splay included; its turn; toward the eye, how far. */
    offset: new Float32Array(n * 3), twist: new Float32Array(n * 4), depth: new Float32Array(n),
    /** The splay's own offsets: where the slots stand, whoever is in them (src/seam.js measures the loop by them). */
    chain: splay.offset,
    /** Per block: 0 in its slot .. 1 clear of it; how far from it (beams); how it glows (0..1). */
    aloft: new Float32Array(n), stand: new Float32Array(n), heat: new Float32Array(n),
    /** Per block: its length and its size, as shares of its slot's; and whose material it wears (a block index). */
    stretch: new Float32Array(n).fill(1), size: new Float32Array(n).fill(1), skin: new Float32Array(n).map((_, i) => i),
    /** Anything off its bearing at all, splayed or away. */
    active: false,
    /** A body is out of its slot. */ airborne: false,
    /** The whole loop is trading, and its last block is not home yet. */ great: false,
    /** What happened since heard() was last called: slots taken off from, landed in ({ station, force }), struck by a thrown block, and the orders committed. */
    left: [], landed: [], struck: [], commits: [],
    /** The waves of light the landings send round the loop: [where (loop units), how far, how strong]. */
    waves: Array.from({ length: 4 }, () => [0, 0, 0]),
    get resting() { return !trade.airborne && !held && trade.waves.every((w) => w[2] === 0) && bodies.every((b) => b.heat === 0); },
    get holding() { return !!held; },
    /** The station a held block would take if let go here, or -1. */
    offer: -1,
    count, bodyAt: (station) => at[station] ?? null, stationOf: (body) => body.slot,
    /** Every body that has a say in where the rail's ticks are: (station, stations it still stands from there, how far out, its glow). */
    ticks(fn) { for (const b of bodies) fn(b.slot, b.mode === HOME ? 0 : ticksOff(b), b.mode === HOME ? 0 : b.out ?? 0, b.heat); },
  };
  for (let i = 0; i < n; i++) trade.twist[i * 4 + 3] = 1;

  const ticksOff = (b) => {
    // Before the commit the tick is still in its old row, after it in the new one: the same place either way.
    const u = b.progress;
    return b.slot === b.to ? (b.origin - b.to) * (1 - u) : (b.to - b.slot) * u;
  };

  // ---- the slots ---------------------------------------------------------------------------
  /** Where station s's block stands at home now: splayed, lifted. */
  function seat(s, out = [0, 0, 0]) {
    const i = places[s], b = blocks[i];
    for (let k = 0; k < 3; k++) out[k] = b.center[k] + splay.offset[i * 3 + k];
    out[b.tread] += lifts[i];
    return out;
  }
  const bearing = (s) => { const i = places[s]; return times([splay.twist[i * 4], splay.twist[i * 4 + 1], splay.twist[i * 4 + 2], splay.twist[i * 4 + 3]], SIDE[blocks[i].side]); };
  const lengthOf = (s) => { const b = blocks[places[s]]; return b.half[b.travel]; };
  const treadOf = (s) => blocks[places[s]].tread;

  // ---- the strokes -------------------------------------------------------------------------
  function leave(b) {
    if (b.mode === HOME) { b.P = seat(b.slot); b.V = [0, 0, 0]; b.G = bearing(b.slot); b.len = lengthOf(b.slot); b.depth = 0; b.size = 1; b.aloft = 0; }
    b.layer = TRADE.depth + (layers++ % LAYERS) * TRADE.layer;
  }
  function rise(b, to, delay) {
    leave(b);
    b.mode = RISE; b.t = 0; b.due = 0; b.delay = delay; b.to = to; b.origin = b.slot; b.progress = 0; b.started = false;
  }
  /** On to over `b.to`, from wherever it is and however fast. @param s the frame's picture axes */
  function cruise(b, s, { span, turns = 1, swing = 1, due = 0 }) {
    b.mode = CRUISE; b.t = 0;
    const end = seat(b.to), from = b.P.slice(), way = [end[0] - from[0], end[1] - from[1], end[2] - from[2]];
    // The way as seen: along the picture, and square to it.
    const along = [dot3(way, s.right), dot3(way, s.up)], far = Math.hypot(along[0], along[1]);
    const u = far > 1e-6 ? [along[0] / far, along[1] / far] : [1, 0];
    const bulge = swing * clamp(far * TRADE.swing, TRADE.swingMin, TRADE.swingMax);
    const side = [0, 1, 2].map((k) => (-u[1] * s.right[k] + u[0] * s.up[k]) * bulge);
    // It rolls over its way, like a thing with weight, unless it is already spinning its own way.
    if (Math.abs(b.rate) < 0.5) { b.spin = unit([0, 1, 2].map((k) => -u[1] * s.right[k] + u[0] * s.up[k] + s.view[k] * 0.35)); b.rate = 0; }
    b.span = due ? Math.max(TRADE.cruise, due - b.group.t) : span + TRADE.cruisePerBeam * far;   // one of the whole loop's is told when to be there
    const whole = b.rate ? Math.round((b.rate * b.span * 0.5) / (2 * Math.PI)) : turns;
    b.from = { P: from, V: b.V.slice(), G: b.G.slice(), len: b.len, depth: b.depth, side, turn: whole * 2 * Math.PI, rate: b.rate, sign: signOf(b.G, bearing(b.to)), progress: b.progress };
  }
  function commit(g) {
    if (g.done) return;
    g.done = true;
    const map = Int32Array.from({ length: count }, (_, i) => i);
    for (const b of g.members) map[b.slot] = b.to;
    for (const b of g.members) { b.slot = b.to; at[b.slot] = b; }
    trade.commits.push(map);
  }
  const join = (g, b) => { b.group = g; g.members.push(b); };
  /** Everyone to someone else's slot, in one ring, in a random order. */
  function ring(members) {
    const order = members.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const slots = order.map((b) => b.slot);
    order.forEach((b, i) => { b.to = slots[(i + 1) % slots.length]; b.origin = b.slot; b.progress = 0; });
    return order;
  }
  const idle = (b) => b.mode === HOME && !b.group, isUp = (b) => b.mode !== HOME && b.mode !== SETTLE;
  function some(list, k) { const pool = list.slice(), out = []; while (out.length < k && pool.length) out.push(pool.splice(Math.floor(random() * pool.length), 1)[0]); return out; }

  /** The whole loop trades: everyone up, in order from the light; everyone home, in order, the last one alone. */
  function great(free, from) {
    if (free.length < 2) return false;
    const g = { members: [], done: false, t: 0, great: true }, round = (s) => (((s - from) % count) + count) % count;
    groups.push(g);
    const ups = free.slice().sort((a, b) => round(a.slot) - round(b.slot)), m = ups.length;
    ring(ups);
    ups.forEach((b, i) => { join(g, b); rise(b, b.to, i * TRADE.ripple); });
    // All of them are clear of the loop before the first is home, so the order changes hands with everyone in the air.
    const first = (m - 1) * TRADE.ripple + TRADE.rise + TRADE.aloft;
    const downs = ups.slice().sort((a, b) => round(a.to) - round(b.to));
    downs.forEach((b, i) => { b.due = first + TRADE.locks * (m > 1 ? i / (m - 1) : 0) ** TRADE.hurry + (i === m - 1 ? TRADE.last : 0); });
    g.last = downs[m - 1];
    return true;
  }
  /** A few of the loop trade (QA). @returns whether there was a trade to make */
  function begin(free, k) {
    if (free.length < k) return false;
    let picked = some(free, k), name = picked.map((b) => b.id).sort().join();
    if (name === lastPair) { picked = some(free, k); name = picked.map((b) => b.id).sort().join(); }
    lastPair = name;
    const rings = k === 4 ? [picked.slice(0, 2), picked.slice(2)] : [picked];
    rings.forEach((members, r) => {
      const g = { members: [], done: false, t: 0 };
      groups.push(g);
      ring(members).forEach((b, i) => { join(g, b); rise(b, b.to, r * TRADE.stagger * 2.5 + i * TRADE.stagger); });
    });
    return true;
  }
  /** A thrown block's flight is over: it and what it struck (and, if too few, some that were not) trade round. */
  function jumble(g, s) {
    const enough = clamp(2 + Math.floor(g.speed / TRADE.beamsPerJoin), 2, TRADE.most);
    const rest = some(bodies.filter((b) => idle(b) && !s.spare(b.slot)), Math.max(0, enough - g.members.length));
    for (const b of rest) join(g, b);
    g.loose = false;
    if (g.members.length < 2) { const b = g.members[0]; b.to = b.origin = b.slot; g.done = true; cruise(b, s, { span: TRADE.cruise, turns: 0 }); return; }
    ring(g.members).forEach((b, i) => {
      if (b.mode === HOME) rise(b, b.to, i * TRADE.stagger * 0.6);
      else cruise(b, s, { span: TRADE.cruise + i * TRADE.stagger, turns: 1 });
    });
  }

  // ---- each body, one step -------------------------------------------------------------------
  function advance(b, dt, s) {
    b.out = 0;
    let glow = 1, size = 1;
    if (b.mode === HOME) { b.heat *= Math.exp(-dt * TRADE.cool); if (b.heat < COOL) b.heat = 0; return; }
    if (b.mode === RISE) {
      if (b.delay > 0) { b.delay -= dt; b.P = seat(b.origin); b.G = bearing(b.origin); glow = 0; } else {
        if (!b.started) { b.started = true; trade.left.push(b.origin); b.base = b.P.slice(); b.line = treadOf(b.origin); }
        b.t += dt;
        // It glows first, then goes: held a moment, then faster and faster.
        const f = Math.min(1, b.t / TRADE.rise), h = TRADE.height * f ** TRADE.gather, was = b.P[b.line];
        b.P = b.base.slice(); b.P[b.line] += h;
        b.V = [0, 0, 0]; b.V[b.line] = dt > 0 ? (b.P[b.line] - was) / dt : 0;
        b.aloft = smoothstep(0.03, 0.95, h);
        if (f >= 1) { b.V[b.line] = (TRADE.height * TRADE.gather) / TRADE.rise; b.aloft = 1; cruise(b, s, { span: TRADE.cruise, due: b.due }); }
      }
    } else if (b.mode === CRUISE) {
      b.t += dt;
      const f = Math.min(1, b.t / b.span), go = reach(f), run = coast(f) * b.span, o = b.from, end = seat(b.to), up = treadOf(b.to);
      end[up] += TRADE.hover;
      const swing = Math.sin(Math.PI * f) ** 2, was = b.P;
      b.P = [0, 1, 2].map((k) => o.P[k] + o.V[k] * run + (end[k] - o.P[k]) * go + o.side[k] * swing);
      if (dt > 0) b.V = [0, 1, 2].map((k) => (b.P[k] - was[k]) / dt);
      b.G = times(about(b.spin, o.rate * run + o.turn * go), slerp(o.G, bearing(b.to), o.sign, go));
      b.len = o.len + (lengthOf(b.to) - o.len) * go;
      b.depth = (o.depth + (b.layer - o.depth) * smoothstep(0, 0.24, f)) * (1 - smoothstep(0.8, 0.97, f));
      b.progress = o.progress + (1 - o.progress) * go;
      b.out = swing;
      b.aloft = Math.min(1, b.aloft + dt * TRADE.loosen);
      size = 1 + TRADE.near * swing;
      if (f >= 1) { b.mode = DROP; b.t = 0; b.rate = 0; b.depth = 0; b.aloft = 1; }
    } else if (b.mode === DROP) {
      b.t += dt;
      const f = Math.min(1, b.t / TRADE.drop), up = treadOf(b.to), h = TRADE.hover * (1 - f * f);
      b.P = seat(b.to); b.P[up] += h; b.G = bearing(b.to); b.len = lengthOf(b.to); b.progress = 1;
      b.aloft = smoothstep(0.03, 0.95, h);
      if (f >= 1) {
        b.mode = SETTLE; b.t = 0; b.aloft = 0;
        trade.landed.push({ station: b.to, slam: !!b.group?.great && b.group.last === b });
        const wave = trade.waves.reduce((a, w) => (w[2] < a[2] ? w : a));
        wave[0] = places[b.to] + 0.5; wave[1] = 0; wave[2] = 1;
      }
    } else if (b.mode === SETTLE) {
      b.t += dt;
      const k = b.t * TRADE.sinkRate;
      b.P = seat(b.slot); b.P[treadOf(b.slot)] -= TRADE.sink * k * Math.exp(1 - k); b.G = bearing(b.slot);
      glow = -1; b.aloft = 0;
      if (k >= 6) { b.mode = HOME; b.group = null; b.progress = 0; }
    } else if (b.mode === HELD) {
      // In the hand: a taut spring to it, leaning into the way it is carried.
      const w = TRADE.handOmega, z = TRADE.handZeta;
      for (let k = 0; k < 3; k++) {
        const want = s.hand ? s.hand[k] + b.grip[k] : b.P[k];
        b.V[k] += ((want - b.P[k]) * w * w - 2 * z * w * b.V[k]) * dt;
        b.P[k] += b.V[k] * dt;
      }
      const lean = cross(s.view, b.V), l = Math.hypot(...lean), m = l > 1e-6 ? Math.min(l * TRADE.lean, TRADE.leanMost) / l : 0;
      sway(b, lean.map((v) => v * m), dt);
      b.depth += (b.layer - b.depth) * (1 - Math.exp(-dt * 22));
      b.aloft += (1 - b.aloft) * (1 - Math.exp(-dt * TRADE.loosen)); b.out = 0.45 * b.aloft;
      size = 1 + TRADE.near;
    } else if (b.mode === LOOSE) {
      b.t += dt;
      const slow = Math.exp(-dt * TRADE.drag);
      for (let k = 0; k < 3; k++) { b.V[k] *= slow; b.P[k] += b.V[k] * dt; }
      b.G = times(about(b.spin, b.rate * dt), b.G);
      s.fence?.(b.P, b.V);
      b.depth += (b.layer - b.depth) * (1 - Math.exp(-dt * 22));
      b.aloft += (1 - b.aloft) * (1 - Math.exp(-dt * TRADE.loosen)); b.out = 0.45 * b.aloft;
      size = 1 + TRADE.near;
    }
    b.size += (size - b.size) * (1 - Math.exp(-dt * 9));
    if (glow >= 0) b.heat += (glow - b.heat) * (1 - Math.exp(-dt * TRADE.warm)); else b.heat *= Math.exp(-dt * TRADE.cool);
  }
  /** Its lean in the hand, on an under-damped spring, laid over how it was turned when taken (which it squares up from). */
  function sway(b, want, dt) {
    const w = TRADE.leanOmega;
    for (let k = 0; k < 3; k++) { b.swayRate[k] += ((want[k] - b.sway[k]) * w * w - 2 * 0.45 * w * b.swayRate[k]) * dt; b.sway[k] += b.swayRate[k] * dt; }
    b.t = Math.min(1, b.t + dt * 3.2);
    const a = Math.hypot(...b.sway), base = slerp(b.from.G, bearing(b.slot), b.from.sign, reach(b.t));
    b.G = a > 1e-6 ? times(about(b.sway.map((v) => v / a), a), base) : base;
  }

  /** The bodies laid out as offsets, turns and sizes of the blocks that draw them. */
  function layOut() {
    trade.offset.set(splay.offset); trade.twist.set(splay.twist);
    trade.airborne = false;
    for (const b of bodies) {
      const i = places[b.slot], blk = blocks[i];
      trade.skin[i] = b.skin; trade.heat[i] = b.heat;
      if (b.mode === HOME) { trade.aloft[i] = trade.stand[i] = trade.depth[i] = 0; trade.stretch[i] = trade.size[i] = 1; continue; }
      trade.airborne = true;
      const home = seat(b.slot);
      let off = 0;
      for (let k = 0; k < 3; k++) {
        trade.offset[i * 3 + k] = b.P[k] - blk.center[k] - (k === blk.tread ? lifts[i] : 0);
        off += (b.P[k] - home[k]) ** 2;
      }
      const q = times(b.G, back(SIDE[blk.side]));
      for (let k = 0; k < 4; k++) trade.twist[i * 4 + k] = q[k];
      trade.stand[i] = Math.sqrt(off); trade.aloft[i] = b.aloft; trade.depth[i] = b.depth;
      trade.stretch[i] = b.len / blk.half[blk.travel]; trade.size[i] = 1 + (b.size - 1) * b.aloft;
    }
    trade.active = splay.active || trade.airborne;
  }
  /** On screen, how far apart (beams). */
  const apart = (p, q, s) => { const d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]]; return Math.hypot(dot3(d, s.right), dot3(d, s.up)); };

  Object.assign(trade, {
    /**
     * @param s { calm, lifts (per block), view, right, up: the picture's axes in structure space, hand: where the
     *            pointer is (a structure point) while a block is held, free: the loop may trade of its own accord,
     *            at: the station the light is at, spare(station): one that must be left alone, fence(P, V): keeps a thrown block on the screen, pace }
     */
    step(dt, s) {
      lifts = s.lifts;
      if (s.calm) { trade.settle(); layOut(); return trade; }
      dt *= s.pace ?? 1;
      clock += s.free && own ? dt : 0;
      if (s.free && own && clock >= due && !held && !groups.length) {
        clock = 0; due = TRADE.every[0] + (TRADE.every[1] - TRADE.every[0]) * random();
        great(bodies.filter((b) => idle(b) && !s.spare(b.slot)), s.at ?? 0);
      }
      for (const b of bodies) advance(b, dt, s);
      for (const g of groups) {
        g.t += dt;
        if (g.loose) {
          // What a thrown block runs into comes loose too, and carries some of the throw on.
          if (g.t < TRADE.strikes) {
            for (const b of bodies) {
              if (!idle(b) || s.spare(b.slot, true) || g.members.length >= TRADE.most) continue;
              const by = g.members[0], here = seat(b.slot);
              if (apart(by.P, here, s) > TRADE.touch) continue;
              leave(b); join(g, b);
              b.mode = LOOSE; b.t = 0; b.V = by.V.map((v) => v * TRADE.passOn); b.V[treadOf(b.slot)] += TRADE.kick;
              b.spin = unit([random() - 0.5, random() - 0.5, random() - 0.5]); b.rate = TRADE.tumble * (0.6 + 0.6 * random());
              for (let k = 0; k < 3; k++) by.V[k] *= TRADE.keep;
              trade.struck.push(b.slot);
            }
          }
          if (g.t >= TRADE.loose) jumble(g, s);
        }
        if (!g.done && !g.loose && g.members.every((b) => b.aloft >= CLEAR)) commit(g);
      }
      groups = groups.filter((g) => !g.done || g.members.some((b) => b.group === g && b.mode !== HOME));
      for (const w of trade.waves) if (w[2] > 0) { w[1] += dt * TRADE.waveSpeed; w[2] *= Math.exp(-dt * TRADE.waveFade); if (w[2] < 0.01 || w[1] > n) w[2] = 0; }
      trade.great = groups.some((g) => g.great && isUp(g.last));
      trade.offer = held ? offerOf(held, s) : -1;
      layOut();
      return trade;
    },
    /** What happened has been read (src/frame.js, every frame): the lists start over. */
    heard() { trade.left.length = trade.landed.length = trade.struck.length = trade.commits.length = 0; },
    /** The layers toward the eye, along the line of sight of this frame: they show nowhere. After step, once the pose is set. */
    face(view) {
      if (!trade.airborne) return;
      for (let i = 0; i < n; i++) if (trade.depth[i] > 0) for (let k = 0; k < 3; k++) trade.offset[i * 3 + k] += view[k] * trade.depth[i];
    },
    /** Take a block in the hand, at home or in flight. @param point where the pointer is on it (structure space) */
    grab(b, point) {
      if (held) return false;
      if (b.group && !b.group.done) {
        // Taken before its trade was committed: the order it was to bring is made now.
        if (b.group.loose) return false;
        commit(b.group);
      }
      leave(b);
      b.group = null; b.to = b.origin = b.slot; b.progress = 1;
      b.mode = HELD; b.t = 0; b.rate = 0; b.sway = [0, 0, 0]; b.swayRate = [0, 0, 0];
      b.grip = [0, 1, 2].map((k) => b.P[k] - point[k]);
      b.from = { G: b.G.slice(), sign: signOf(b.G, bearing(b.slot)) };
      held = b;
      trade.left.push(b.slot);
      return true;
    },
    /** Let go of it, moving at V (structure space, beams/s). @returns 'thrown', 'placed' (on another's slot) or 'home' */
    release(V, s) {
      const b = held;
      if (!b) return '';
      held = null; trade.offer = -1;
      const speed = Math.hypot(...V);
      if (speed > TRADE.throwFrom) {
        const k = Math.min(1, TRADE.throwMost / speed), g = { members: [], done: false, loose: true, t: 0, speed: speed * k };
        groups.push(g); join(g, b);
        b.mode = LOOSE; b.t = 0; b.V = V.map((v) => v * k);
        b.spin = unit(cross(s.view, V).map((v, i) => v + s.view[i] * speed * (random() - 0.5))); b.rate = Math.min(TRADE.tumble * 1.4, speed * k * TRADE.roll);
        return 'thrown';
      }
      const other = offerOf(b, s);
      if (other >= 0) {
        const o = at[other], g = { members: [], done: false, t: 0 };
        groups.push(g); join(g, b); join(g, o);
        b.to = other; b.origin = b.slot; b.progress = 0; rise(o, b.slot, 0);
        cruise(b, s, { span: TRADE.cruise, turns: 0, swing: 0.4 });
        return 'placed';
      }
      const g = { members: [], done: true, t: 0 };
      groups.push(g); join(g, b);
      b.to = b.origin = b.slot;
      cruise(b, s, { span: TRADE.returns, turns: 0, swing: 0 });
      return 'home';
    },
    /** Trade now (QA). @param size how many blocks, or none for the whole loop */
    now(s, size) { const free = bodies.filter((b) => idle(b) && !s.spare(b.slot)); return size ? begin(free, size) : great(free, s.at ?? 0); },
    /** Whether they change places of their own accord; `soon`: the next time as soon as they may. */
    unasked(on, soon) { own = on; if (soon) clock = on ? due : 0; },
    /** Everything into its slot at once (reduced motion). */
    settle() {
      for (const g of groups) if (!g.done && !g.loose) commit(g);
      groups = []; held = null; trade.offer = -1; trade.great = false;
      for (const b of bodies) { b.mode = HOME; b.group = null; b.heat = b.aloft = b.depth = 0; b.size = 1; b.to = b.slot; b.progress = 0; }
      for (const w of trade.waves) w[2] = 0;
    },
    /** The nearest block out of its slot that the line o + t·d meets, as drawn, or -1. */
    pick(o, d) {
      let best = -1, near = Infinity;
      if (!trade.airborne) return best;
      for (const b of bodies) {
        if (b.mode === HOME) continue;
        const i = places[b.slot], blk = blocks[i], q = back([trade.twist[i * 4], trade.twist[i * 4 + 1], trade.twist[i * 4 + 2], trade.twist[i * 4 + 3]]);
        const c = [0, 1, 2].map((k) => o[k] - blk.center[k] - trade.offset[i * 3 + k] - (k === blk.tread ? lifts[i] : 0));
        const p = turned(q, c), v = turned(q, d);
        let t0 = -Infinity, t1 = Infinity;
        for (let k = 0; k < 3; k++) {
          const h = blk.half[k] * trade.size[i] * (k === blk.travel ? trade.stretch[i] : 1);
          if (Math.abs(v[k]) < 1e-9) { if (Math.abs(p[k]) > h) t0 = Infinity; continue; }
          const a = (-h - p[k]) / v[k], z = (h - p[k]) / v[k];
          t0 = Math.max(t0, Math.min(a, z)); t1 = Math.min(t1, Math.max(a, z));
        }
        if (t0 <= t1 && t0 < near) { near = t0; best = i; }
      }
      return best;
    },
    /** Every body as it is (the afterimages and the proof read these). */
    bodies, seat, bearing, blockOf: (station) => places[station], isAway: isUp,
  });
  function offerOf(b, s) {
    let best = -1, near = TRADE.offerWithin;
    for (let k = 0; k < count; k++) {
      const d = apart(b.P, seat(k), s);
      if (d < near) { near = d; best = k; }
    }
    return best >= 0 && best !== b.slot && idle(at[best]) && !s.spare(best, true) ? best : -1;
  }
  layOut();
  return trade;
}

/** The items of a list, each moved from index i to map[i], in place. */
export function permute(list, map) {
  const was = list.slice();
  for (let i = 0; i < map.length; i++) list[map[i]] = was[i];
  return list;
}
