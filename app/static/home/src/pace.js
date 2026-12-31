// The pace: a machine that cannot keep up draws fewer pixels rather than fewer frames. While the
// picture moves, the time between frames is watched; when the typical one stays slower than SLOW, for
// about half a second, the drawing resolution steps down, at once by as much as the slowness asks. If that
// did not help, the pixels were not the cause (a display capped at 30 Hz, a phone saving power, a busy
// page): the resolution goes back up and the matter is closed. If it did, one look is taken back up some
// seconds later, in case only the page's own loading had been slow; and what was found is kept for the
// visit, so the next page starts there and nobody waits through the stutter twice.
const SLOW = 1000 / 42;    // ms: a typical frame longer than this is worth fewer pixels
const GOAL = 1000 / 60;    // ms: what a step aims for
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
const KEPT = 'tribar:pace';   // sessionStorage: "<theme> <resolution>", what this machine draws in time

const recall = (of) => { try { const [name, dpr] = (sessionStorage.getItem(KEPT) || '').split(' '); return name === of && dpr > 0 ? Number(dpr) : 0; } catch { return 0; } };
const keep = (of, dpr) => { try { sessionStorage.setItem(KEPT, `${of} ${dpr}`); } catch { /* storage may be off */ } };

/** Where to start: what this visit has already found; on a machine that draws in software, the least there is; else `start`. */
export function firstGuess(of, context, most, start = most) {
  const found = recall(of);
  if (found) return Math.min(most, found);
  let by = '';
  try {
    by = String(context.getParameter(context.RENDERER));
    // (Firefox says so at once; the others only when asked by the longer name.)
    const longer = /^webkit webgl$/i.test(by) && context.getExtension('WEBGL_debug_renderer_info');
    if (longer) by = String(context.getParameter(longer.UNMASKED_RENDERER_WEBGL));
  } catch { /* it will not say */ }
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(by) ? LOWEST : Math.min(most, start);
}

/** @param dpr() the resolution drawn now; @param draw(dpr) draw at this one from now on; @param of the theme drawn
 *  @param most the resolution it would have, when it starts below it: tried once, after a while of quick frames; or 0 */
export function createPace({ dpr, draw, of = '', most = 0 }) {
  const times = [];
  let spent = 0, passed = 0, skip = SETTLE, slow = 0, before = null, closed = false, good = 0, back = most, looked = !!recall(of), slowed = false;
  const set = (next, why) => { before = why; skip = AFTER; slow = 0; good = 0; draw(next); };
  return {
    /** Input: ms since the last frame, for a frame that followed a drawn one directly. */
    frame(ms) {
      if (closed) return;
      if (skip > 0) { skip--; passed += ms; if (passed >= SPAN) skip = 0; return; }
      passed = 0;
      times.push(ms); spent += ms;
      if (times.length < FEWEST || spent < SPAN) return;
      const typical = times.sort((a, b) => a - b)[times.length >> 1], span = spent, now = dpr();
      times.length = 0; spent = 0;
      if (before) {
        const { typical: was, dpr: from, up } = before;
        before = null;
        if (up && typical > (up === true ? SLOW : up)) { closed = true; keep(of, from); draw(from); return; }          // the look back up: it was the machine
        if (up) { keep(of, now); return; }
        if (typical > was * HELPED) { closed = true; draw(from); return; }
        keep(of, now);
      }
      if (typical <= SLOW) {
        slow = 0; good += slowed || typical <= QUICK ? span : 0;
        if (!looked && good > LOOK_BACK && back) { looked = true; const up = back; back = 0; set(up, { dpr: now, up: slowed ? true : Math.max(QUICK, typical * 1.15) }); }
        return;
      }
      good = 0;
      slow += span >= SPAN * PATIENCE ? PATIENCE : 1;
      if (slow < PATIENCE) return;
      const least = typical > HARD && now <= LOWEST ? LAST : Math.min(now, LOWEST);
      const next = Math.max(least, now * Math.min(MILD, Math.max(STEEP, Math.sqrt(GOAL / typical))));
      if (next >= now) { slow = 0; closed = now <= LAST; return; }
      back = slowed ? back : now; slowed = true;
      set(next, { typical, dpr: now });
    },
    /** No more changes (a measurement sets its own resolution). */
    close() { closed = true; },
    /** The frames stopped (a hidden tab, a lost context): what was measured no longer counts. */
    rest() { times.length = 0; spent = 0; skip = SETTLE; slow = 0; good = 0; },
  };
}
