// The pace: a machine that cannot keep up draws fewer pixels rather than fewer frames. While the
// picture moves, the time between frames is watched; when the typical one stays slower than SLOW, the
// drawing resolution steps down, never below one pixel per CSS pixel. If that did not help, the
// pixels were not the cause (a display capped at 30 Hz, a phone saving power, a busy page): the
// resolution goes back up and the matter is closed.
const SLOW = 1000 / 42;    // ms: a typical frame longer than this is worth fewer pixels
const WINDOW = 40;         // frames judged at a time (their median: a hitch is not a pace)
const PATIENCE = 2;        // slow windows in a row before a step: a busy moment is not a slow machine
const SETTLE = 6;          // frames let go after a change, while the new buffers are made
const STEP = 0.75;         // each step's resolution, of the last
const HELPED = 0.88;       // a step has helped when the typical frame is at most this share of what it was

/** @param dpr() the resolution drawn now; @param draw(dpr) draw at this one from now on */
export function createPace({ dpr, draw }) {
  const times = [];
  let skip = SETTLE, slow = 0, before = null, closed = false;
  return {
    /** Input: ms since the last frame, for a frame that followed a drawn one directly. */
    frame(ms) {
      if (closed) return;
      if (skip > 0) { skip--; return; }
      times.push(ms);
      if (times.length < WINDOW) return;
      const typical = times.sort((a, b) => a - b)[WINDOW / 2];
      times.length = 0;
      const now = dpr();
      if (before && typical > before.typical * HELPED) { draw(before.dpr); closed = true; return; }
      before = null;
      slow = typical > SLOW ? slow + 1 : 0;
      if (slow < PATIENCE) return;
      slow = 0;
      const next = Math.max(1, now * STEP);
      if (next >= now) { closed = true; return; }
      before = { typical, dpr: now };
      skip = SETTLE;
      draw(next);
    },
    /** The frames stopped (a hidden tab, a lost context): what was measured no longer counts. */
    rest() { times.length = 0; skip = SETTLE; slow = 0; },
  };
}
