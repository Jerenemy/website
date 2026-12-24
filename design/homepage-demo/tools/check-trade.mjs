// The proof of the trade (src/trade.js), in node, without a renderer: long runs of trades, throws,
// grabs in mid-flight and puts, at uneven frame times, for several counts of works. It checks that
//   - every slot always has exactly one body, and the orders handed out add up to who stands where;
//   - nothing jumps: a body as drawn moves and turns by no more than a flight's speed allows in one
//     frame, the frame its slot changes hands included;
//   - a block rising from its slot or dropping into one is never brought toward the eye (there it must pass its neighbours);
//   - everything comes home, exactly.
//   node tools/check-trade.mjs
import { buildTribar, VIEW_AXIS, IMAGE_RIGHT, IMAGE_UP } from '../src/tribar.js';
import { createSplay } from '../src/splay.js';
import { createTrade, permute } from '../src/trade.js';
import { TRADE } from '../src/config.js';

let failed = 0;
const fail = (what) => { if (failed++ < 12) console.log(`FAIL  ${what}`); };
const rot = (q, v) => {
  const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]];
};
TRADE.first = 5; TRADE.every = [9, 14];   // far more often than a visitor sees it, so a run holds many
const FASTEST = 75;   // beams/s any corner may move (a throw at its limit, spinning)

for (const n of [3, 4, 5, 8, 10, 16, 24]) {
  let seed = 7 + n;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tribar = buildTribar(n), splay = createSplay(tribar), trade = createTrade(tribar, splay, random);
  const lifts = new Float32Array(tribar.blocks.length), order = Array.from({ length: n }, (_, i) => i);
  const s = { calm: false, lifts, view: VIEW_AXIS, right: IMAGE_RIGHT, up: IMAGE_UP, hand: null, free: true, spare: (k, struck) => !struck && k === 0, pace: 1 };
  const parting = { calm: false, at: 0, roll: 0, still: -1, sample: null, near: () => 0.5, toward: (i, o) => { o[0] = o[1] = o[2] = 0; } };
  /** A body's two far corners as drawn, from what the renderer is given (without the layers toward the eye). */
  const corners = (b) => {
    const i = trade.blockOf(b.slot), blk = tribar.blocks[i], q = trade.twist.subarray(i * 4, i * 4 + 4);
    // The block's own axes, in the order travel, tread, wall: the same corner whichever side draws it.
    const wall = 3 - blk.travel - blk.tread;
    return [[1, 1, 1], [1, -1, 1]].map((g) => {
      const v = [0, 0, 0];
      v[blk.travel] = g[0] * blk.half[blk.travel] * trade.stretch[i] * trade.size[i]; v[blk.tread] = g[1] * blk.half[blk.tread] * trade.size[i]; v[wall] = g[2] * blk.half[wall] * trade.size[i];
      const r = rot(q, v);
      return [0, 1, 2].map((k) => blk.center[k] + trade.offset[i * 3 + k] + (k === blk.tread ? lifts[i] : 0) + r[k]);
    });
  };
  const was = new Map(trade.bodies.map((b) => [b, corners(b)]));
  let slams = 0, trades = 0, throws = 0, puts = 0, landings = 0, holding = 0, most = 0;
  for (let f = 0; f < 60 * 150; f++) {
    const dt = f % 97 === 0 ? 1 / 20 : 1 / (random() < 0.5 ? 60 : 120);
    if (trade.airborne) splay.breathe(TRADE.breath);
    for (let i = 0; i < lifts.length; i++) lifts[i] += ((i === trade.blockOf(Math.floor(f / 200) % n) ? 0.11 : 0) - lifts[i]) * 0.2;
    splay.step(dt, parting);
    if (!trade.holding && random() < 0.004) {
      const b = trade.bodies[Math.floor(random() * n)];
      s.hand = b.P.slice();
      if (trade.grab(b, s.hand)) holding = 25;
    } else if (trade.holding && --holding <= 0) {
      if (random() < 0.5) { const a = random() * 7, v = 6 + random() * 40; trade.release(IMAGE_RIGHT.map((r, k) => (r * Math.cos(a) + IMAGE_UP[k] * Math.sin(a)) * v), s); throws++; } else {
        const o = trade.seat(Math.floor(random() * n)), h = s.hand;   // carried over another's slot, and let go
        for (let k = 1; k <= 60; k++) { s.hand = h.map((v, a) => v + (o[a] - v) * Math.min(1, k / 40)); trade.step(1 / 60, s); check(1 / 60); }
        trade.release([0, 0, 0], s); puts++;
      }
    } else if (trade.holding) for (let k = 0; k < 3; k++) s.hand[k] += (random() - 0.5) * 0.4;
    if (f % 700 === 699) trade.now(s, Math.min(n - 1, 2 + (f % 3)));
    trade.step(dt, s); check(dt);
  }
  function check(dt) {
    for (const map of trade.commits) { permute(order, map); trades++; if (new Set(map).size !== n) fail(`n=${n}: an order that is not one`); }
    landings += trade.landed.length; slams += trade.landed.filter((l) => l.slam).length;
    trade.heard();
    const slots = new Set(trade.bodies.map((b) => b.slot));
    if (slots.size !== n) fail(`n=${n}: two bodies in one slot`);
    for (const b of trade.bodies) {
      if (order[b.slot] !== b.id) fail(`n=${n}: the orders disagree with who stands where`);
      if (trade.bodyAt(b.slot) !== b) fail(`n=${n}: bodyAt disagrees`);
      if (b.mode >= 1 && b.mode <= 4 && b.mode !== 2 && b.depth !== 0) fail(`n=${n}: body ${b.id} is brought forward in its slot`);
      const c = corners(b), w = was.get(b);
      for (let j = 0; j < 2; j++) {
        const d = Math.hypot(...c[j].map((v, k) => v - w[j][k]));
        most = Math.max(most, d / dt);
        if (!(d <= FASTEST * dt + 1e-3)) fail(`n=${n}: body ${b.id} jumps ${d.toFixed(3)} beams in ${(dt * 1000).toFixed(0)} ms (mode ${was.get(b).mode} -> ${b.mode})`);
      }
      c.mode = b.mode;
      was.set(b, c);
    }
  }
  if (trade.holding) trade.release([0, 0, 0], s);
  s.free = false;
  for (let f = 0; f < 60 * 8; f++) { splay.step(1 / 60, parting); trade.step(1 / 60, s); check(1 / 60); }
  if (!trade.resting || trade.active) fail(`n=${n}: not at rest at the end`);
  if (trade.offset.some((v) => v !== 0) || trade.aloft.some((v) => v !== 0) || trade.stretch.some((v) => v !== 1)) fail(`n=${n}: not exactly home`);
  if (!trades || !throws || !puts || !slams) fail(`n=${n}: nothing happened`);
  console.log(`n=${n}: ${trades} orders, ${throws} throws, ${puts} puts, ${landings} landings, ${slams} of the whole loop; fastest corner ${most.toFixed(1)} beams/s`);
}
console.log(failed ? `\nFAIL: ${failed}` : '\nPASS: one body per slot throughout, no jumps, all home.');
process.exit(failed ? 1 : 0);
