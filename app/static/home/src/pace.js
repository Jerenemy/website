// The pace: a machine that cannot keep up draws fewer pixels rather than fewer frames, and only while something moves.
// There are two resolutions. `still` is the picture at rest, drawn a few times a second: as sharp as the machine has
// pixels, however slow it is (one that needs long for it draws fewer of them, never softer ones, down to TIRED). `moving` is
// the picture in motion, where a frame has to be ready for the next one of the display: it is the one that gives way. The
// frame (src/frame.js) goes from one to the other as the scene comes to rest and leaves it.
//
// How a machine is found out. A fence behind a frame says how long the GPU was at it. Frames that come late one after
// another while the GPU takes as long over them are its own doing, and LATE of them are proof: the resolution steps down at
// once by as much as the slowness asks, a few frames into the first motion. Where the GPU is not to blame, or a browser
// cannot tell, the time between frames is watched alone: when the typical one stays slower than SLOW, for about half a second,
// it steps down as well, and if that did not help, the pixels were not the cause (a display capped at 30 Hz, a phone
// saving power, a busy page): it goes back up and the matter is closed. If it did, one look is taken back up some
// seconds later, in case only the page's own loading had been slow; and what was found is kept for the
// visit, so the next page starts there and nobody waits through the stutter twice.
const SLOW = 1000 / 42;    // ms: a typical frame longer than this is worth fewer pixels
const GOAL = 1000 / 60;    // ms: what a step aims for
const LATE = 3, LONG = 110;   // late frames in a row, and ms of them, the GPU as long at two of them, before a step
const SPAN = 240;          // ms of frames judged at a time (their median: a hitch is not a pace)...
const FEWEST = 3;          // ...and at least this many of them
const PATIENCE = 2;        // slow windows in a row before a step: a busy moment is not a slow machine (one long enough is two)
const SETTLE = 6;          // frames let go at the start, while the page finds its feet, or as many as fill a window...
const AFTER = 2;           // ...and after a change, while the new buffers are made
const MILD = 0.8;          // a step's resolution, of the last: at most this...
const STEEP = 0.5;         // ...and at least this
const LOWEST = 1;          // device pixels per CSS pixel: never fewer...
const LAST = 0.75;         // ...unless a frame is still slower than HARD there: soft and moving beats sharp and stuck
const HARD = 1000 / 28;
const QUICK = 1000 / 52;   // ms: a machine that started below its best is tried at it only when it is this quick, and stays only while it is
const HELPED = 0.88;       // a step has helped when the typical frame is at most this share of what it was
const LOOK_BACK = 4000;    // ms of good frames before the one look back up
const SHARE = 0.5;         // at rest the GPU works at most this share of the time: what a slow one has to spare is for the hand's first move
const PLAIN = 2 * SLOW;    // ms: a picture at rest that takes longer than this says so of motion too (a GPU at rest is slowed down by its own thrift: not less)
const TIRED = 60;          // ms: a picture at rest that takes longer than this holds everything else on the page up, and gives way too
const KEPT = 'tribar:pace';   // sessionStorage: "<theme> <moving> <still>", what this machine draws in time

const recall = (of) => { try { const [name, moving, still] = (sessionStorage.getItem(KEPT) || '').split(' '); return name === of && moving > 0 ? { moving: +moving, still: +still || 0 } : null; } catch { return null; } };

/** Where to start: what this visit has already found; on a machine that draws in software, the least there is; else `start`. @returns { moving, still } */
export function firstGuess(of, context, most, start = most) {
  const found = recall(of);
  if (found) return { moving: Math.min(most, found.moving), still: Math.min(most, found.still || start) };
  let by = '';
  try {
    by = String(context.getParameter(context.RENDERER));
    // (Firefox says so at once; the others only when asked by the longer name.)
    const longer = /^webkit webgl$/i.test(by) && context.getExtension('WEBGL_debug_renderer_info');
    if (longer) by = String(context.getParameter(longer.UNMASKED_RENDERER_WEBGL));
  } catch { /* it will not say */ }
  const dpr = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(by) ? LOWEST : Math.min(most, start);
  return { moving: dpr, still: dpr };
}

/** When the GPU is done with a frame: one fence at a time. */
export function createFence(gl) {
  let sync = null, since = 0;
  const reached = () => {
    if (sync && (gl.isContextLost() || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED)) { gl.deleteSync(sync); sync = null; }
    return !sync;
  };
  return {
    /** Tells `done` how many ms the GPU was at the frame just drawn, asking every few ms (or nothing, while another is waited for). */
    time(done) {
      if (sync || !(sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0))) return;
      gl.flush();
      const from = since = performance.now(), ask = () => { if (since !== from) return; if (reached()) done(performance.now() - from); else setTimeout(ask, 3); };
      setTimeout(ask, 3);
    },
    forget() { sync = null; since = 0; },
  };
}

/** @param start { moving, still }, device pixels per CSS pixel  @param of the theme drawn
 *  @param most the resolution it would have, when it starts below it: tried once, after a while of quick frames; or 0 */
export function createPace({ start, of = '', most = 0 }) {
  const times = [];
  let { moving, still } = start;
  if (still < moving) still = moving;
  let spent = 0, passed = 0, skip = SETTLE, slow = 0, late = 0, lasted = 0, least = 0, heavy = -1, before = null, closed = false, good = 0, back = most, looked = !!recall(of), slowed = false, tired = 0, took = 0, quick = 0, unasked = 0, rests = 0, dull = 0;
  const keep = () => { try { sessionStorage.setItem(KEPT, `${of} ${moving} ${still}`); } catch { /* storage may be off */ } };
  // Up, both; down, the one in motion alone.
  const draw = (next) => { moving = next; if (next > still) still = next; };
  const set = (next, why) => { before = why; skip = AFTER; slow = late = lasted = good = rests = 0; heavy = -1; times.length = 0; spent = 0; draw(next); };
  const lower = (typical) => {
    const floor = typical > HARD && moving <= LOWEST ? LAST : Math.min(moving, LOWEST);
    return Math.max(floor, moving * Math.min(MILD, Math.max(STEEP, Math.sqrt(GOAL / typical))));
  };
  return {
    get moving() { return moving; },
    get still() { return still; },
    /** ms from one picture at rest to the next, at least. */
    get breath() { return Math.min(took, TIRED) / SHARE; },
    /** Whether it would like to be told how long the GPU takes (drawn): often until it knows the machine, then now and then. */
    get asks() { return !closed && (quick < 8 || ++unasked % 40 === 0); },
    /** Input: ms the GPU was at a frame in motion. The first after a change is let go: it stood behind whatever else was queued. */
    drawn(ms) {
      if (ms <= SLOW) { quick++; heavy = 0; } else { quick = 0; heavy++; }
    },
    /** Input: ms since the last frame, for a frame in motion that followed another directly. */
    frame(ms) {
      if (closed) return;
      if (ms > SLOW) { least = late++ ? Math.min(least, ms) : ms; lasted += ms; } else late = lasted = 0;   // (the quickest of them: a hitch says nothing)
      // The GPU's own lateness needs no trial: what it could not finish in time it will with fewer pixels.
      if (late >= LATE && lasted > LONG && heavy >= 2 && !before) {
        const next = lower(least);
        if (next < moving) { back = slowed ? back : moving; slowed = true; set(next, null); keep(); return; }
      }
      if (skip > 0) { skip--; passed += ms; if (passed >= SPAN) skip = 0; return; }
      passed = 0;
      times.push(ms); spent += ms;
      if (times.length < FEWEST || spent < SPAN) return;
      const typical = times.sort((a, b) => a - b)[times.length >> 1], span = spent, now = moving;
      times.length = 0; spent = 0;
      if (before) {
        const { typical: was, dpr: from, still: rested, up } = before;
        before = null;
        if (up && typical > (up === true ? SLOW : up)) { closed = true; draw(from); still = rested; keep(); return; }          // the look back up: it was the machine
        if (up) { keep(); return; }
        if (typical > was * HELPED) { closed = true; draw(from); return; }
        keep();
      }
      if (typical <= SLOW) {
        slow = 0; good += slowed || typical <= QUICK ? span : 0;
        if (!looked && good > LOOK_BACK && back) { looked = true; const up = back; back = 0; set(up, { dpr: now, still, up: slowed ? true : Math.max(QUICK, typical * 1.15) }); }
        return;
      }
      good = 0;
      slow += span >= SPAN * PATIENCE ? PATIENCE : 1;
      if (slow < PATIENCE) return;
      const next = lower(typical);
      if (next >= now) { slow = 0; closed = now <= LAST; return; }
      back = slowed ? back : now; slowed = true;
      set(next, { typical, dpr: now });
    },
    /** Whether it would like to be told that of a picture at rest: the first few, then now and then. */
    get rests() { return !closed && (rests < 6 || rests++ % 60 === 0); },
    /** Input: ms the GPU took over a picture at rest. */
    rested(ms) {
      if (closed) return;
      if (rests < 6) rests++;
      took = took ? took + (ms - took) * 0.5 : ms;
      tired = ms > TIRED ? tired + 1 : 0;
      // One that needs that long for a still picture will for a moving one: known before the hand's first move, not from it.
      dull = ms > PLAIN ? dull + 1 : 0;
      if (dull >= 3 && !slowed && !before && moving === still && moving > LOWEST) { back = moving; slowed = true; moving = lower(ms); keep(); }
      if (tired < 3) return;
      const next = Math.max(Math.min(still, LOWEST), still * Math.max(STEEP, Math.sqrt(0.75 * TIRED / ms)));
      tired = 0;
      if (next >= still) return;
      still = next; moving = Math.min(moving, still); took = rests = 0;
      keep();
    },
    /** No more changes (a measurement sets its own resolution). */
    fix(dpr) { closed = true; moving = still = dpr; took = 0; },
    /** The frames stopped (a hidden tab, a lost context): what was measured no longer counts. */
    rest() { times.length = 0; spent = 0; skip = SETTLE; slow = late = lasted = good = 0; heavy = -1; },
  };
}
