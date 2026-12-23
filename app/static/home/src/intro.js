// The arrival, as a pure function of time. The visitor starts inside it: the blocks come past
// them from behind, tumbling, near enough to fill the screen, and fall into a loose ring; the lens
// lengthens meanwhile, from a real perspective to none, so the depth between the ring's two ends
// drains away and what could not close closes; then the joints slam shut round the loop, faster
// and faster, and the last to shut is the seam.
//
// The lens is how an impossible figure is really made: two ends far apart, seen from far enough
// away along the one line where they meet. It is at infinity (0) before the ends share a pixel
// (lensOut ends before the first joint has shut), so the seam's rule (src/seam.js), which
// needs parallel lines of sight, is never asked for while they are not.
//
// Each block's flight is toward its own place from further out along its own bearing, and its
// tumble dies with the distance left; of the flights it might take it takes the first that keeps
// clear of every block before it, so none passes through another; in the ring each hangs a
// joint's opening from the next, laid out by the same chain as the pointer's splay (src/splay.js).
// The swing is a line of sight fixed to the monument, not to the screen: authored as seen landing
// on the first work docked at the left, and for any other dock turned about the true axis, within
// INTRO.turnRange, so that the tear lies along the screen's long side.
//
// Pure arithmetic, no renderer types: tools/check-splay.mjs samples the whole timeline in node.
import { INTRO, LAYOUT, MOTION } from './config.js';
import { VIEW_AXIS, viewDirection } from './tribar.js';
import { createChain, quatOf, matrixOf } from './splay.js';
import { ramp, easeOutCubic, easeInOutCubic, easeInQuad } from './spring.js';

const easeOutQuart = (t) => 1 - (1 - t) ** 4;
const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const rand = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const TRIES = 90, SAMPLES = 60, CLEAR = 0.03;   // flights tried per block, instants each is tested at, beams kept between
const between = ([a, b], u) => a + (b - a) * u;

/** How far two turned boxes (centre c, half extents, rotation m) are inside one another, or within CLEAR of it; 0 when apart. */
const axis = [0, 0, 0];
function overlap(a, b) {
  const dx = b.c[0] - a.c[0], dy = b.c[1] - a.c[1], dz = b.c[2] - a.c[2], near = a.r + b.r + CLEAR;
  if (dx * dx + dy * dy + dz * dz > near * near) return 0;
  let least = Infinity;
  for (let k = 0; k < 15; k++) {
    if (k < 6) { const m = k < 3 ? a.m : b.m, j = k % 3; axis[0] = m[j]; axis[1] = m[3 + j]; axis[2] = m[6 + j]; } else {
      const i = Math.floor((k - 6) / 3), j = (k - 6) % 3, p = a.m, q = b.m;
      axis[0] = p[3 + i] * q[6 + j] - p[6 + i] * q[3 + j]; axis[1] = p[6 + i] * q[j] - p[i] * q[6 + j]; axis[2] = p[i] * q[3 + j] - p[3 + i] * q[j];
    }
    const [x, y, z] = axis, len = Math.hypot(x, y, z);
    if (len < 1e-6) continue;
    let reach = 0;
    for (let j = 0; j < 3; j++) reach += Math.abs(x * a.m[j] + y * a.m[3 + j] + z * a.m[6 + j]) * a.half[j] + Math.abs(x * b.m[j] + y * b.m[3 + j] + z * b.m[6 + j]) * b.half[j];
    least = Math.min(least, (reach - Math.abs(x * dx + y * dy + z * dz)) / len + CLEAR);
    if (least <= 0) return 0;
  }
  return least;
}

export function createIntro(tribar) {
  const { blocks, pivot } = tribar, n = blocks.length;
  const A = VIEW_AXIS;
  // The ring's openings, levelled so that it too closes on screen.
  const ring = new Float64Array(n).fill(INTRO.ringGap);
  const chain = createChain(tribar), rung = new Float64Array(n * 3), quat = new Float64Array(4);
  chain.level(ring);
  // Where each block sets off from, and how it tumbles: outward in the picture plane, and toward the
  // viewer or away. `go` numbers the tries (fly, below): the later the calmer.
  const bearing = blocks.map((b) => {
    const c = [0, 1, 2].map((k) => b.center[k] - pivot[k]), along = c[0] * A[0] + c[1] * A[1] + c[2] * A[2];
    for (let k = 0; k < 3; k++) c[k] -= A[k] * along;
    const len = Math.hypot(c[0], c[1], c[2]) || 1;
    return c.map((v) => v / len);
  });
  const far = blocks.map(() => [0, 0, 0]), tumble = blocks.map(() => [0, 0, 0]);
  function candidate(i, go) {
    const s = i + go * 57.31, out = between(INTRO.farAcross, rand(s, 1));
    const deep = (go < TRIES / 3 ? i % 2 === 1 : rand(s, 7) < 0.5) ? -between(INTRO.farDeep, rand(s, 2)) : between(INTRO.farNear, rand(s, 2));
    const t = [rand(s, 3) - 0.5, rand(s, 4) - 0.5, rand(s, 5) - 0.5], tl = Math.hypot(t[0], t[1], t[2]) || 1;
    const size = (INTRO.tumble * (0.5 + 0.5 * rand(s, 6)) * (1 - go / TRIES)) / tl;
    for (let k = 0; k < 3; k++) { far[i][k] = bearing[i][k] * out + A[k] * deep; tumble[i][k] = t[k] * size; }
  }
  const snapFraction = INTRO.snapFrom / Math.abs(INTRO.startYaw);
  const authored = LAYOUT.wide.restAngle - tribar.thetaAt(0);
  const [turnMin, turnMax] = INTRO.turnRange;
  // When each block is in the ring and each joint shuts: outward along the chain from the block the
  // light will rest over, the seam's own joint last (set by dock).
  const lands = new Float64Array(n), shuts = new Float64Array(n);
  function order(from) {
    const [f0, f1] = INTRO.flight, [l0, l1] = INTRO.lock;
    const reach = Math.max(from, n - 1 - from, 1);
    for (let i = 0; i < n; i++) lands[i] = f0 + INTRO.flightSpan + (f1 - f0 - INTRO.flightSpan) * (Math.abs(i - from) / reach);
    // Joint i joins blocks i and i + 1: ranked by the further of the two; each its own moment.
    const joints = Array.from({ length: n - 1 }, (_, i) => i).sort((a, b) => Math.abs(a + 0.5 - from) - Math.abs(b + 0.5 - from));
    joints.forEach((i, k) => { shuts[i] = l0 + (l1 - l0) * ((k + 1) / n) ** INTRO.lockHurry; });
    shuts[n - 1] = l1;
    fly(from);
  }
  /** Give each block, in the order they land, the first flight that keeps clear of every one before it. */
  function fly(from) {
    const placed = [], [t0, t1] = [0, INTRO.flight[1]];
    const boxes = blocks.map((b) => ({ half: b.half, r: Math.hypot(...b.half), c: [0, 0, 0], m: new Float64Array(9) }));
    chain.lay(ring, rung);
    const byLanding = blocks.map((_, i) => i).sort((a, b) => lands[a] - lands[b]);
    const put = (i, t) => {
      const w = flight(i, t);
      for (let k = 0; k < 3; k++) boxes[i].c[k] = blocks[i].center[k] + rung[i * 3 + k] + far[i][k] * w;
      const s = turnShare(w) + askew(ring, i) / INTRO.tumble;
      quatOf(tumble[i][0] * s, tumble[i][1] * s, tumble[i][2] * s, quat, 0);
      matrixOf(quat, 0, boxes[i].m);
    };
    for (const i of byLanding) {
      let best = 0, least = Infinity;
      for (let go = 0; go < TRIES && least > 0; go++) {
        candidate(i, go);
        let deepest = 0;
        for (let q = 0; q <= SAMPLES && deepest < least; q++) {
          const t = t0 + ((t1 - t0) * q) / SAMPLES;
          put(i, t);
          for (const j of placed) { put(j, t); deepest = Math.max(deepest, overlap(boxes[i], boxes[j])); }
        }
        if (deepest < least) { least = deepest; best = go; }
      }
      candidate(i, best);
      placed.push(i);
    }
  }
  const flight = (i, t) => 1 - easeOutQuart(ramp(t, lands[i] - INTRO.flightSpan, lands[i]));   // the share of its way still to go
  const turnShare = (w) => w ** 1.4;                                                            // it squares up a little before it is home
  const askew = (gaps, i) => Math.min(gaps[i], gaps[(i + n - 1) % n], gaps[(i + 1) % n], gaps[(i + n - 2) % n]) * MOTION.splayTurn;

  const out = {
    exposure: 0, roll: 0, zoom: 1, assembled: 1, lens: 0,
    /** The line of sight, toward the eye, structure space (src/frame.js turns it into a tilt). */
    view: VIEW_AXIS.slice(),
    /** Per joint its opening; per block its flight still to go and its turn (a rotation vector), 3 each. */
    gaps: new Float64Array(n), offset: new Float64Array(n * 3), turn: new Float64Array(n * 3),
    lift: new Float32Array(n),
    /** The sides are one piece each only in the building; here every block is its own (src/monument.js still takes these). */
    sideOff: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], sideRot: [IDENTITY, IDENTITY, IDENTITY],
  };

  const intro = {
    duration: INTRO.duration,
    /** Radians about the true axis the authored swing is turned by (set by dock). */
    turn: 0,
    lands, shuts,
    /**
     * Fix the swing and the order of things for an arrival that opens with `station` at the dock:
     * the monument is then rolled by delta from the authored view, and the swing is turned by
     * delta, plus a quarter turn when the screen is taller than wide, modulo a half turn (a tear
     * either way along an axis frames the same), into the range.
     */
    dock(station, restAngle, portrait) {
      let turn = restAngle - tribar.thetaAt(station) - authored + (portrait ? Math.PI / 2 : 0);
      turn -= Math.PI * Math.floor((turn - turnMin) / Math.PI);          // into [turnMin, turnMin + pi)
      if (turn > turnMax) turn = turn - turnMax < turnMin + Math.PI - turn ? turnMax : turnMin;   // the nearer end
      intro.turn = turn;
      const N = tribar.stepCount;
      order(tribar.stations[((Math.round(station) % N) + N) % N].block);
      return turn;
    },
    sample(t) {
      out.exposure = easeOutCubic(ramp(t, INTRO.fadeIn[0], INTRO.fadeIn[1]));
      for (let i = 0; i < n; i++) {
        const away = flight(i, t);
        const go = 1 - easeInQuad(ramp(t, shuts[i] - INTRO.lockSpan, shuts[i]));
        out.gaps[i] = ring[i] * go;
        for (let k = 0; k < 3; k++) { out.offset[i * 3 + k] = far[i][k] * away; out.turn[i * 3 + k] = tumble[i][k] * turnShare(away); }
      }
      for (let i = 0; i < n; i++) {
        // In the ring each still hangs a little askew, and squares up as its joints close.
        const room = askew(out.gaps, i);
        for (let k = 0; k < 3; k++) out.turn[i * 3 + k] += (tumble[i][k] / INTRO.tumble) * room;
      }
      // The lens is let out as its reciprocal, the viewer's distance, would be drawn back: slowly, then away.
      out.lens = INTRO.lens * (1 - easeInOutCubic(ramp(t, INTRO.lensOut[0], INTRO.lensOut[1])));
      // Swing: ease out toward a hair short of true. Snap: the hair closes accelerating, the way a
      // heavy latch drops, so the stop is abrupt and the impact has a moment.
      const swing = 1 - (1 - snapFraction) * easeOutCubic(ramp(t, INTRO.swing[0], INTRO.swing[1]));
      const open = t < INTRO.snap[0] ? swing : snapFraction * (1 - easeInQuad(ramp(t, INTRO.snap[0], INTRO.snap[1])));
      out.roll = INTRO.startRoll * (1 - easeInOutCubic(ramp(t, 0, INTRO.swing[1])));
      viewDirection(authored + intro.turn + out.roll, INTRO.startYaw * open, INTRO.startPitch * open, out.view);
      out.zoom = INTRO.startZoom + (1 - INTRO.startZoom) * easeInOutCubic(ramp(t, 0, INTRO.snap[1]));
      return out;
    },
  };
  return intro;
}
