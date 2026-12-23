// The splay: the blocks part. Moving the pointer opens every joint of the loop a little, most
// where the hand is; each block hangs loose in its own space, turning toward the hand on its own
// soft spring; and when the hand rests the joints pull shut like magnets, one after another, each
// a small dead stop. (The tilt, src/tilt.js, turns the whole; this moves the parts.)
//
// It stays the impossible object while it is apart. The displacement is not a push per block but
// an opening per joint, laid end to end round the chain: the block after joint i stands g_i
// further along the joint's own axis than the block before it. Two things follow:
//   - Openings are never negative and every block only ever moves forward of the ones before it
//     along the loop's three axes, so no two blocks can meet, whatever the openings are.
//   - The three sides run along x, y and z. When their openings add up to the same length T the
//     chain's end moves by T·(1, 1, 1): along the true view, where it cannot be seen. So the
//     loop still closes on screen, joint by joint. The targets are always levelled to that.
//
// The whole is held by the step the light rests over, which stays put: the light keeps its ring,
// its leader and its caption, and everything else moves away from it.
//
// The arrival (src/intro.js) uses the same chain: it gives the openings and each block's flight
// itself, and this module lays them out. Pure arithmetic, no renderer types, so
// tools/check-splay.mjs runs it in node.
import { MOTION } from './config.js';
import { clamp } from './spring.js';

const EPS = 1e-5;                  // beams, radians: smaller than this is nothing
const TURN = Math.SQRT1_2;         // a block turned by a (small) reaches at most a·0.71 further along its joint

/** The chain of joints of a tribar: joint i is between block i and the next; the last is the seam. */
export function createChain(tribar) {
  const { blocks } = tribar, n = blocks.length;
  const axis = blocks.map((b) => b.travel), side = blocks.map((b) => b.side);
  const perSide = [0, 0, 0];
  side.forEach((k) => { perSide[k]++; });
  const first = [0, 1, 2].map((k) => side.indexOf(k));
  const at = [0, 0, 0], sums = [0, 0, 0];
  return {
    n, axis, side, perSide,
    /** Joint i's place along its side, 0 at the corner cube to 1 at the last. */
    place: blocks.map((_, i) => (perSide[side[i]] > 1 ? (i - first[side[i]]) / (perSide[side[i]] - 1) : 0)),
    /** Open the sides that open least, evenly over their joints, until all three open alike. @returns that length */
    level(gaps) {
      sums[0] = sums[1] = sums[2] = 0;
      for (let i = 0; i < n; i++) sums[side[i]] += gaps[i];
      const most = Math.max(sums[0], sums[1], sums[2]);
      for (let i = 0; i < n; i++) gaps[i] += (most - sums[side[i]]) / perSide[side[i]];
      return most;
    },
    /** Lay the openings end to end from block 0 into `out` (3 per block). The seam's own opening is
     *  not laid: it is what the levelled sides leave between the two ends. */
    lay(gaps, out) {
      at[0] = at[1] = at[2] = 0;
      for (let i = 0; i < n; i++) {
        out[i * 3] = at[0]; out[i * 3 + 1] = at[1]; out[i * 3 + 2] = at[2];
        at[axis[i]] += gaps[i];
      }
      return out;
    },
    /** Hold the loop at position s (stations): what stands there does not move. */
    hold(s, out) {
      const N = tribar.stepCount, w = ((s % N) + N) % N, i = Math.min(Math.floor(w), N - 1), f = w - i, u = f * f * (3 - 2 * f);
      const a = tribar.stations[i].block * 3, b = tribar.stations[(i + 1) % N].block * 3;
      for (let k = 0; k < 3; k++) at[k] = out[a + k] + (out[b + k] - out[a + k]) * u;
      for (let j = 0; j < n; j++) { out[j * 3] -= at[0]; out[j * 3 + 1] -= at[1]; out[j * 3 + 2] -= at[2]; }
      return out;
    },
  };
}

/** The unit quaternion (x, y, z, w) of the rotation vector (x, y, z), into out[o..]. */
export function quatOf(x, y, z, out, o) {
  const a = Math.hypot(x, y, z), k = a < 1e-9 ? 0.5 : Math.sin(a / 2) / a;
  out[o] = x * k; out[o + 1] = y * k; out[o + 2] = z * k; out[o + 3] = Math.cos(a / 2);
}
/** Row-major rotation of the quaternion at q[o..]. */
export function matrixOf(q, o, m) {
  const x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3];
  m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - w * z); m[2] = 2 * (x * z + w * y);
  m[3] = 2 * (x * y + w * z); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - w * x);
  m[6] = 2 * (x * z - w * y); m[7] = 2 * (y * z + w * x); m[8] = 1 - 2 * (x * x + y * y);
  return m;
}

const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function createSplay(tribar) {
  const chain = createChain(tribar), { n } = chain;
  const gap = new Float64Array(n), speed = new Float64Array(n), want = new Float64Array(n), wait = new Float64Array(n);
  const turn = new Float64Array(n * 3), turnSpeed = new Float64Array(n * 3);   // rotation vectors, structure space
  const was = new Float32Array(n * 3);
  const omega = Array.from({ length: n }, (_, i) => MOTION.splayTurnOmega * (0.8 + 0.4 * hash(i, 1)));
  const lean = Array.from({ length: n }, (_, i) => [hash(i, 2) - 0.5, hash(i, 3) - 0.5, hash(i, 4) - 0.5]);
  let energy = 0, sincePush = 1e3, open = false, resting = true;

  const splay = {
    chain,
    /** Per block (3 each), structure space: how far it stands from its bearing, and how fast it moves. */
    offset: new Float32Array(n * 3), velocity: new Float32Array(n * 3),
    /** Per block (4 each): its turn about its own centre, a unit quaternion (x, y, z, w). */
    twist: new Float32Array(n * 4),
    /** Per joint: its opening, beams (the seam's: src/seam.js measures the real one). */
    gaps: new Float32Array(n),
    /** Anything displaced or turned at all this frame. */
    active: false,
    /** Joints that shut this frame, and how hard (0..1). */
    contacts: [], force: new Float32Array(n),
    get resting() { return resting; },
    get shut() { return !splay.active; },
    get energy() { return energy; },

    /** The pointer moved this far (CSS px). */
    push(dx, dy) {
      sincePush = 0;
      energy = Math.min(1, energy + Math.hypot(dx, dy) * MOTION.splayGain);
    },
    /** One breath out, as after a blow: the joints open by this share of a full splay and lock again. */
    breathe(amount) { energy = Math.max(energy, amount); sincePush = 0; },
    /** Let go now: everything goes home. */
    release() { energy = 0; sincePush = 1e3; },

    /**
     * @param s { calm, at: loop position held still, roll: |stations/s| of the stone,
     *            near(i): how near the pointer block i is (0..1), toward(i, out): unit axis that turns block i's face to it,
     *            still: a block that must not turn (its door is open), or -1,
     *            sample: the arrival's { gaps, offset, turn } (src/intro.js), or null }
     */
    step(dt, s) {
      splay.contacts.length = 0;
      if (s.calm) { energy = 0; gap.fill(0); speed.fill(0); turn.fill(0); turnSpeed.fill(0); open = false; }
      else if (s.sample) {
        // The arrival: its openings and flights as given; what touches this frame is a contact.
        for (let i = 0; i < n; i++) {
          const g = s.sample.gaps[i];
          if (gap[i] > EPS && g <= EPS) { splay.contacts.push(i); splay.force[i] = 1; }
          gap[i] = g; speed[i] = 0;
        }
        turn.set(s.sample.turn); turnSpeed.fill(0);
      } else {
        sincePush += dt;
        // The stone turning at speed throws its blocks outward a little; the hand opens them the rest.
        const thrown = Math.min(1, s.roll / MOTION.splayRollFull) * MOTION.splayRoll;
        energy *= Math.exp(-dt / MOTION.splayHold);
        const held = Math.max(sincePush > MOTION.splayRest ? 0 : energy, thrown > 0.05 ? thrown : 0);
        const opening = held > 0.02;
        if (opening) {
          for (let i = 0; i < n; i++) {
            const near = Math.max(s.near(i), s.near((i + 1) % n));
            want[i] = MOTION.splayGap * held * (MOTION.splayFar + (1 - MOTION.splayFar) * near);
          }
          chain.level(want);
        } else if (open) {
          // Let go: along each side, from the far end back to its corner, the three alike (so the loop stays closed).
          for (let i = 0; i < n; i++) wait[i] = (1 - chain.place[i]) * MOTION.splayCascade;
          energy = 0;
        }
        open = opening;
        for (let i = 0; i < n; i++) {
          if (!opening) wait[i] -= dt;
          if (opening || wait[i] > 0) {
            // Loose: a soft spring toward its opening (or hanging where it was, waiting its turn).
            const target = opening ? want[i] : gap[i], w = MOTION.splayOmega;
            const a = (target - gap[i]) * w * w - 2 * MOTION.splayZeta * w * speed[i];
            speed[i] += a * dt; gap[i] += speed[i] * dt;
            if (gap[i] < 0) { gap[i] = 0; speed[i] = Math.max(0, speed[i]); }
          } else if (gap[i] > 0) {
            // Pulled shut: accelerating all the way, to a dead stop. No bounce: a heavy thing seats.
            if (speed[i] > 0) speed[i] *= Math.exp(-dt * 30);
            speed[i] -= MOTION.splayPull * dt; gap[i] += speed[i] * dt;
            if (gap[i] <= 0) {
              const hit = Math.min(1, -speed[i] / Math.sqrt(2 * MOTION.splayPull * MOTION.splayGap));
              if (hit > 0.2) { splay.contacts.push(i); splay.force[i] = hit; }
              gap[i] = 0; speed[i] = 0;
            }
          } else speed[i] = 0;
        }
        for (let i = 0; i < n; i++) {
          // Its turn: toward the hand, a little askew, each on its own spring; and never further than
          // its joints have room for, so it squares up as they close and is true when they touch.
          const room = Math.min(gap[i], gap[(i + n - 1) % n], gap[(i + 1) % n], gap[(i + n - 2) % n]) * MOTION.splayTurn;
          if (opening) s.toward(i, axisOut); else axisOut[0] = axisOut[1] = axisOut[2] = 0;
          const w = omega[i];
          let size = 0;
          for (let k = 0; k < 3; k++) {
            const j = i * 3 + k, target = (axisOut[k] + lean[i][k] * MOTION.splayAskew) * room;
            turnSpeed[j] += ((target - turn[j]) * w * w - 2 * MOTION.splayTurnZeta * w * turnSpeed[j]) * dt;
            turn[j] += turnSpeed[j] * dt;
            size = Math.max(size, 0) + turn[j] * turn[j];
          }
          size = Math.sqrt(size);
          const most = i === s.still ? 0 : room;
          if (size > most) for (let k = 0; k < 3; k++) { turn[i * 3 + k] *= most / size; turnSpeed[i * 3 + k] *= most / size; }
        }
      }

      let live = false;
      for (let i = 0; i < n; i++) if (gap[i] > EPS || Math.abs(speed[i]) > EPS) live = true;
      if (s.sample) live = true;
      if (!live) { gap.fill(0); speed.fill(0); turn.fill(0); turnSpeed.fill(0); }
      was.set(splay.offset);
      chain.lay(gap, splay.offset);
      chain.hold(s.at, splay.offset);
      if (s.sample) for (let j = 0; j < n * 3; j++) splay.offset[j] += s.sample.offset[j];
      for (let i = 0; i < n; i++) { quatOf(turn[i * 3], turn[i * 3 + 1], turn[i * 3 + 2], splay.twist, i * 4); splay.gaps[i] = gap[i]; }
      if (!live) splay.offset.fill(0);
      const moved = live || splay.active;
      for (let j = 0; j < n * 3; j++) splay.velocity[j] = moved && dt > 0 ? (splay.offset[j] - was[j]) / dt : 0;
      splay.active = live;
      resting = !live && energy < 0.02 && !open;
      if (resting) energy = 0;
      return splay;
    },
  };
  const axisOut = [0, 0, 0];
  for (let i = 0; i < n; i++) splay.twist[i * 4 + 3] = 1;
  splay.maxTurn = (i) => Math.min(splay.gaps[i], splay.gaps[(i + n - 1) % n]) * clamp(TURN, 0, 1);
  return splay;
}
