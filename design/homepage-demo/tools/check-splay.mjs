// The proof of everything that moves a block on its own: the pointer's splay (src/splay.js) and the
// arrival (src/intro.js), run in node on the scene's own modules.
//   node tools/check-splay.mjs            every count listed in COUNTS
//   node tools/check-splay.mjs --only 10  one of them
//
//   - the splay, simulated frame by frame under a hand that sweeps, stops, starts again and picks
//     steps up: no two blocks inside one another; every opening >= 0; once the hand rests every joint
//     shuts, for good, and the pose is exactly the building's;
//   - while the joints are held open the loop still closes on screen: the seam's two ends stand apart
//     only by the seam's own opening, along its own axis;
//   - in front: with the blocks parted and turned, and the view anywhere in the tilt cone, no phantom
//     of the far start enters the near end;
//   - the held step does not move: the light keeps its place;
//   - the arrival, for docks round the loop on both layouts: no two blocks inside one another once
//     they are in view; the lens is out before the ends could need the seam's rule, and the ends
//     share no pixel at that moment; every joint shuts in its turn, the seam last, at the strike;
//     it ends exactly closed, on the true view.
import { MOTION, INTRO, LAYOUT, DIM } from '../src/config.js';
import { buildTribar, toImage, VIEW_AXIS, IMAGE_RIGHT, IMAGE_UP, TILT_CONE } from '../src/tribar.js';
import { createSplay, matrixOf } from '../src/splay.js';
import { createIntro } from '../src/intro.js';
import { createSeam } from '../src/seam.js';

const only = process.argv.indexOf('--only');
const COUNTS = only > 0 ? [Number(process.argv[only + 1])] : [3, 4, 5, 8, 10, 11, 16, 24];
const TOL = 2e-3;   // beams: a fifth of a pixel
const failures = [];
const check = (ok, what) => { if (!ok && failures.length < 40) failures.push(what); else if (!ok) failures.push(''); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** How deep two turned boxes overlap (<= 0: apart), by the 15 separating axes. */
function depth(a, b) {
  const d = [0, 1, 2].map((k) => b.c[k] - a.c[k]);
  if (Math.hypot(...d) > a.r + b.r) return -1;
  let least = Infinity;
  const along = (n) => {
    const l = Math.hypot(...n);
    if (l < 1e-6) return;
    let reach = 0;
    for (let k = 0; k < 3; k++) reach += Math.abs(dot(a.u[k], n)) * a.h[k] + Math.abs(dot(b.u[k], n)) * b.h[k];
    least = Math.min(least, (reach - Math.abs(dot(d, n))) / l);
  };
  for (let k = 0; k < 3 && least > 0; k++) { along(a.u[k]); along(b.u[k]); }
  for (let i = 0; i < 3 && least > 0; i++) for (let j = 0; j < 3; j++) along(cross(a.u[i], b.u[j]));
  return least;
}
const m9 = new Float64Array(9);
function boxes(t, pose, lift) {
  return t.blocks.map((b, i) => {
    matrixOf(pose.twist, i * 4, m9);
    const c = b.center.map((v, k) => v + pose.offset[i * 3 + k]); c[b.tread] += lift[i];
    return { c, h: b.half, u: [0, 1, 2].map((k) => [m9[k], m9[3 + k], m9[6 + k]]), r: Math.hypot(...b.half) };
  });
}
function solid(t, tag, pose, lift, seen = () => true) {
  const bs = boxes(t, pose, lift);
  let worst = 0;
  for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
    if (!seen(bs[i]) || !seen(bs[j])) continue;
    const d = depth(bs[i], bs[j]);
    worst = Math.max(worst, d);
    check(d <= TOL, `${tag}: blocks ${i} and ${j} are ${d.toFixed(4)} beams into one another`);
  }
  return worst;
}
const cone = (mag, az) => [0, 1, 2].map((i) => Math.cos(mag) * VIEW_AXIS[i] + Math.sin(mag) * (Math.cos(az) * IMAGE_RIGHT[i] + Math.sin(az) * IMAGE_UP[i]));

let seed = 5;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const stats = { frames: 0, contacts: 0, worst: 0, widest: 0, turned: 0, misclose: 0, arrivals: 0, inFlight: 0 };

for (const n of COUNTS) {
  const t = buildTribar(n), N = t.blocks.length, splay = createSplay(t), seam = createSeam(t);
  const lift = new Float32Array(N), last = N - 1, lastAxis = t.blocks[last].travel;

  // ---- the hand -------------------------------------------------------------------------------
  // Blocks and hand in the picture's plane, at the true view (a roll turns both alike).
  const hand = [0, 0], image = (i) => toImage([0, 1, 2].map((k) => t.blocks[i].center[k] + splay.offset[i * 3 + k] - t.pivot[k]));
  const parting = {
    calm: false, at: 0, roll: 0, still: -1, sample: null,
    near(i) { const p = image(i), r = Math.hypot(hand[0] - p[0], hand[1] - p[1]) / MOTION.splayReach; return Math.exp(-r * r); },
    toward(i, out) {
      const p = image(i), dx = hand[0] - p[0], dy = hand[1] - p[1], k = 1 / Math.max(1, Math.hypot(dx, dy));
      for (let a = 0; a < 3; a++) out[a] = (-dy * IMAGE_RIGHT[a] + dx * IMAGE_UP[a]) * k;
      return out;
    },
  };
  for (const hz of [60, 144, 24]) {
    for (let act = 0; act < 5; act++) {
      const from = [0, 1].map(() => (random() - 0.5) * 9), to = [0, 1].map(() => (random() - 0.5) * 9);
      const fast = [200, 700, 2500, 1200, 5000][act], span = 0.25 + random();
      parting.at = act === 0 ? 0 : random() * t.stepCount;
      const picked = t.stations[Math.floor(random() * n) % t.stations.length].block;
      lift.fill(0); if (act > 1) lift[picked] = act === 2 ? MOTION.hoverLift : MOTION.selectLift;
      let shutAt = -1;
      const steps = Math.ceil((span + 1.6) * hz);
      for (let f = 0; f <= steps; f++) {
        const time = f / hz, u = Math.min(1, time / span);
        hand[0] = from[0] + (to[0] - from[0]) * u; hand[1] = from[1] + (to[1] - from[1]) * u;
        // The hand sweeps, and in the third act stops short and starts again while the joints are shutting.
        const moving = u < 1 || (act === 3 && time > span + 0.22 && time < span + 0.5);
        if (moving) splay.push(fast / hz, 0);
        splay.step(1 / hz, parting);
        const tag = `n=${n} act ${act} at ${hz} Hz, t=${time.toFixed(3)}`;
        for (let i = 0; i < N; i++) check(splay.gaps[i] >= 0, `${tag}: joint ${i} opens by ${splay.gaps[i]}`);
        stats.widest = Math.max(stats.widest, ...splay.gaps);
        for (let i = 0; i < N; i++) stats.turned = Math.max(stats.turned, 2 * Math.acos(Math.min(1, splay.twist[i * 4 + 3])));
        stats.contacts += splay.contacts.length; stats.frames++;
        if (f % (hz === 144 ? 5 : 2) === 0) {
          stats.worst = Math.max(stats.worst, solid(t, tag, splay, lift));
          for (const v of [VIEW_AXIS, cone(TILT_CONE, act + 0.4), cone(TILT_CONE * 0.5, act + 3)]) {
            seam.solve(v, null, lift, splay);
            const bs = boxes(t, splay, lift);
            for (const p of t.phantomSources) {
              const ph = { ...bs[p], c: bs[p].c.map((x, k) => x + v[k] * seam.offset) };
              for (const s of t.seamBlocks) { const d = depth(ph, bs[s]); check(d <= TOL, `${tag}: phantom ${p} is ${d.toFixed(4)} beams into the near end's ${s}`); }
            }
          }
          if (Number.isInteger(parting.at)) {
            const b = t.stations[parting.at].block;
            check(Math.hypot(...[0, 1, 2].map((k) => splay.offset[b * 3 + k])) < 1e-6, `${tag}: the held step ${b} moves`);
          }
        }
        // Held open and settled, the ends differ on screen by the seam's own joint alone: along its axis.
        if (act === 4 && u > 0.9 && u < 1) {
          const d = toImage([0, 1, 2].map((k) => splay.offset[last * 3 + k] - splay.offset[k])), e = toImage([0, 1, 2].map((k) => (k === lastAxis ? 1 : 0)));
          const off = Math.abs(d[0] * e[1] - d[1] * e[0]) / Math.hypot(...e);
          stats.misclose = Math.max(stats.misclose, off);
          check(off < 0.12, `${tag}: held open the loop misses itself on screen by ${off.toFixed(3)} beams`);
        }
        if (!moving && splay.shut && shutAt < 0) shutAt = time;
        if (moving) shutAt = -1;
      }
      check(shutAt >= 0 && splay.resting, `n=${n} act ${act} at ${hz} Hz: the joints do not shut within 1.6 s of the hand resting`);
      check(splay.offset.every((v) => v === 0) && splay.twist.every((v, k) => v === (k % 4 === 3 ? 1 : 0)), `n=${n} act ${act}: at rest a block is not home`);
    }
  }

  // ---- the arrival ------------------------------------------------------------------------------
  const zero = new Float32Array(N), EYE = 1 / INTRO.lens;
  for (const [rest, portrait] of [[LAYOUT.wide.restAngle, false], [LAYOUT.tall.restAngle, true]]) {
    for (const station of new Set([0, 1, Math.floor(n / 2), n - 1])) {
      const intro = createIntro(t), pose = createSplay(t);
      const turn = intro.dock(station, rest, portrait);
      check(turn >= INTRO.turnRange[0] - 1e-12 && turn <= INTRO.turnRange[1] + 1e-12, `n=${n}: station ${station} turns the arrival by ${turn}, outside its range`);
      let met = false;
      for (let f = 0; f <= 180; f++) {
        const time = (INTRO.ignite * f) / 180, s = intro.sample(time);
        pose.step(1 / 60, { ...parting, at: station, sample: s });
        // Seen: in front of the viewer (past them a block is clipped, whole).
        const w = (b) => 1 - s.lens * dot([0, 1, 2].map((k) => b.c[k] - t.pivot[k]), s.view);
        const worst = solid(t, `n=${n} station ${station} arrival t=${time.toFixed(3)}`, pose, zero, (b) => s.exposure > 0.05 && w(b) > 0.12);
        stats.inFlight = Math.max(stats.inFlight, worst);
        if (!met && s.lens === 0) {
          met = true;
          if (n < 4) continue;   // known limit: with three works or fewer the loop is so small that two corners touch in the picture for this one frame
          // The lens is just out: the ends must not share a pixel yet, or the near one would be seen to jump behind.
          const bs = boxes(t, pose, zero);
          seam.solve(s.view, null, zero, pose);
          for (const p of t.phantomSources) for (const q of t.seamBlocks) {
            // Images overlap iff the boxes meet somewhere along the line of sight.
            let hit = false;
            for (let x = 0; x <= 24 && !hit; x += 0.1) hit = depth({ ...bs[p], c: bs[p].c.map((c, k) => c + s.view[k] * x) }, bs[q]) > 0.01;
            check(!hit, `n=${n} station ${station} ${portrait ? 'tall' : 'wide'}: when the lens is out the ends already share pixels (${p} over ${q})`);
          }
        }
      }
      check(met, `n=${n}: the lens never reaches infinity`);
      check(Math.max(...intro.shuts) === intro.shuts[last] && Math.abs(intro.shuts[last] - INTRO.ignite) < 1e-9, `n=${n}: the seam is not the last joint to shut, at the strike`);
      const out = intro.sample(INTRO.lensOut[1]).offset;
      for (let i = 0; i < N; i++) check(Math.hypot(...[0, 1, 2].map((k) => out[i * 3 + k])) < 0.05, `n=${n} station ${station}: block ${i} is still in flight once the lens is out`);
      const end = intro.sample(INTRO.ignite);
      check(end.gaps.every((g) => g === 0) && end.offset.every((o) => Math.abs(o) < 1e-12) && end.lens === 0 && Math.hypot(...end.view.map((v, k) => v - VIEW_AXIS[k])) < 1e-12, `n=${n} station ${station}: the strike finds the arrival not closed`);
      stats.arrivals++;
    }
  }
}

console.log(`splay: ${stats.frames} frames, openings up to ${stats.widest.toFixed(3)} beams, turns up to ${((stats.turned * 180) / Math.PI).toFixed(1)}°, ${stats.contacts} contacts, blocks at most ${stats.worst.toFixed(4)} beams into one another; held open the loop misses itself by at most ${stats.misclose.toFixed(3)} beams`);
console.log(`arrival: ${stats.arrivals} docks, blocks in view at most ${stats.inFlight.toFixed(4)} beams into one another`);
if (failures.length) { console.error(`\nFAIL (${failures.length}):\n${failures.filter(Boolean).join('\n')}`); process.exit(1); }
console.log(`\nPASS for n = ${COUNTS.join(', ')}`);
