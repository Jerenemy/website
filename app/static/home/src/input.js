// Every way in: wheel / trackpad, pointer (mouse, pen, touch), keyboard. Nothing here
// decides what happens; it only translates gestures into the handful of intents below.
//
// Wheel events do not say what sent them, so they are classified by their shape. A notched
// mouse sends large, isolated, equal deltas; a trackpad a stream that starts small and, in a
// fling, decays. A lone large delta is therefore HELD for a moment: if nothing follows it
// was a notch (one station); if a follow-up arrives it was the head of a stream, and the
// stream scrubs the light in proportion. A stream of equal large deltas is a wheel being
// spun, one station each. Equal deltas closer together than a detent can repeat are either a
// wheel spun fast or a trackpad flick whose first deltas happen to be equal (frame-synced,
// 8-17 ms apart), and only how the run ends tells them apart: the run is held, and if it
// falls silent still equal it was a wheel (one station per detent); if it breaks into
// unequal deltas, the decay of a fling, it was a stream from its first delta. Once a stream
// is a stream it stays one until it falls silent.
import { MOTION, UI } from './config.js';

/**
 * @param handlers { scrub(stations, max), settle(past), turnAt(x): which way down turns the loop there, step(dir), home(), end(), hover(x, y, dx, dy, type, dragging),
 *                   leave(), press(x, y): what is under it, grab(body, x, y): whether it came, release(vx, vy),
 *                   tap(x, y, type, aside, body), enter(e), escape(), any() }
 *                 aside: the tap carried a modifier or the middle button: open beside, not through the door
 * @param words    the caption: a finger that sets off from it turns the loop too; a tap on it is its own
 */
export function bindInput(canvas, handlers, words = null) {
  const disposers = [];
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); disposers.push(() => target.removeEventListener(type, fn, opts)); };

  const wheel = { last: -1e9, lastSize: 0, stream: false, notching: false, held: null, timer: 0 };
  const notch = (deltaY, count = 1) => { wheel.notching = true; for (let k = 0; k < count; k++) handlers.step(Math.sign(deltaY)); };
  const scrub = (deltaY) => { wheel.stream = true; handlers.scrub(deltaY / MOTION.wheelPerStation, MOTION.wheelGestureMax); };
  const releaseHold = () => { clearTimeout(wheel.timer); const h = wheel.held; wheel.held = null; return h; };
  /** Hold a large delta (or a run of equal ones) until a follow-up or silence says what it was. */
  const hold = (h) => {
    clearTimeout(wheel.timer);
    wheel.held = h;
    wheel.timer = setTimeout(() => { const r = releaseHold(); if (r) notch(r.deltaY, r.count); }, MOTION.wheelNotchHold * 1000);
  };
  on(window, 'wheel', (e) => {
    if (e.ctrlKey) return;                                   // pinch-zoom belongs to the browser
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;     // so do horizontal swipes (history)
    handlers.any();
    const size = Math.abs(e.deltaY), gap = (e.timeStamp - wheel.last) / 1000;
    wheel.last = e.timeStamp;
    if (gap >= MOTION.wheelStreamGap) wheel.stream = wheel.notching = false;   // silence: a new gesture
    if (e.deltaMode !== 0) { notch(e.deltaY); }                // lines or pages: a notched device, said so
    else if (wheel.held) {
      // A follow-up to a held delta: equal and large, detents if they are a detent apart, and
      // a run still to be decided if they come faster; anything else, a stream from the start.
      const held = wheel.held;
      if (size >= MOTION.wheelNotchMin && e.deltaY === held.deltaY && gap < MOTION.wheelNotchGap) { held.count++; hold(held); }
      else if (size >= MOTION.wheelNotchMin && size === held.size && gap >= MOTION.wheelNotchGap) { releaseHold(); notch(held.deltaY, held.count); notch(e.deltaY); }
      else { releaseHold(); scrub(held.deltaY * held.count); scrub(e.deltaY); }
    }
    else if (wheel.notching && size >= MOTION.wheelNotchMin && size === wheel.lastSize && gap >= MOTION.wheelNotchGap) notch(e.deltaY);
    else if (wheel.stream) scrub(e.deltaY);
    else if (size >= MOTION.wheelNotchMin) hold({ deltaY: e.deltaY, size, count: 1 });
    else scrub(e.deltaY);
    wheel.lastSize = size;
  }, { passive: true });

  let drag = null, resting = 0;
  /** The hand's speed as it lets go, CSS px/s: over the last moments, and none if it had stopped. */
  function speed(d, now) {
    const span = UI.throwOver * 1000, way = d.way.filter((p) => now - p.t <= span);
    if (way.length < 2) return [0, 0];
    const a = way[0], b = way[way.length - 1], dt = Math.max(8, now - a.t) / 1000;
    return [(b.x - a.x) / dt, (b.y - a.y) / dt];
  }
  const aside = (e) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1;
  // A finger that moves was not pressing what it started on, whatever the browser makes of it: a swipe
  // begun on OPEN, a link or the strip never follows it.
  const finger = { id: -1, x: 0, y: 0, moved: false, at: -1e9 };
  on(window, 'pointerdown', (e) => { finger.id = e.pointerType === 'touch' ? e.pointerId : -1; finger.x = e.clientX; finger.y = e.clientY; finger.moved = false; }, true);
  const wander = (e) => {
    if (e.pointerId !== finger.id) return;
    if (Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > UI.touchSlop) finger.moved = true;
    finger.at = e.timeStamp;
  };
  for (const type of ['pointermove', 'pointerup']) on(window, type, wander, true);
  on(window, 'click', (e) => {
    if (e.detail === 0 || !finger.moved || e.timeStamp - finger.at > UI.tapAfterDrag * 1000) return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  const down = (e) => {
    const onWords = e.currentTarget !== canvas;
    if (e.button !== 0 || (onWords && e.pointerType !== 'touch')) return;
    handlers.any();
    clearTimeout(resting);
    drag = { id: e.pointerId, onWords, t0: 0, turn: 0, body: onWords ? null : handlers.press(e.clientX, e.clientY), held: false, way: [], x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: false, axis: 0, type: e.pointerType };
    if (!onWords) canvas.setPointerCapture(e.pointerId);
    // A finger's swipe turns the loop, so it takes a block by resting on it first; a mouse takes it as it drags.
    if (e.pointerType === 'touch' && drag.body) {
      const d = drag;
      resting = setTimeout(() => { if (drag === d && !d.moved) d.held = handlers.grab(d.body, d.x, d.y); }, UI.grabHold * 1000);
    }
  };
  const move = (e) => {
    const dx = e.movementX ?? 0, dy = e.movementY ?? 0;
    if (drag && drag.id === e.pointerId) {
      const ddx = e.clientX - drag.x, ddy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > (drag.type === 'touch' ? UI.touchSlop : UI.tapSlop)) {
        drag.moved = true; drag.t0 = e.timeStamp;
        drag.axis = Math.abs(e.clientX - drag.x0) > Math.abs(e.clientY - drag.y0) ? 0 : 1;
        // Across, a finger moves the loop on as it would a page; up and down, the side under it goes along with it.
        drag.turn = drag.axis === 1 && drag.type === 'touch' ? handlers.turnAt(drag.x0) : -1;
      }
      if (drag.moved && !drag.held && drag.type !== 'touch' && drag.body) {
        drag.held = handlers.grab(drag.body, drag.x0, drag.y0);
        drag.body = drag.held ? drag.body : null;   // it would not come: the drag scrubs
      }
      if (drag.held) { drag.way.push({ x: e.clientX, y: e.clientY, t: e.timeStamp }); if (drag.way.length > 24) drag.way.shift(); }
      else if (drag.moved) {
        // A swipe moves exactly one station, however far it travels; a finger that stays down turns
        // the loop as far as it goes; a mouse drag scrubs like a trackpad.
        const along = drag.turn * (drag.axis === 0 ? ddx : ddy) / MOTION.dragPerStation;
        drag.byHand = drag.type === 'touch' && e.timeStamp - drag.t0 > MOTION.swipeFor * 1000;
        handlers.scrub(along, drag.byHand ? MOTION.dragMax : drag.type === 'touch' ? MOTION.swipeMax : MOTION.wheelGestureMax);
      }
      handlers.hover(e.clientX, e.clientY, ddx, ddy, e.pointerType, true);
      drag.x = e.clientX; drag.y = e.clientY;
    } else if (e.currentTarget === canvas) {
      handlers.hover(e.clientX, e.clientY, dx, dy, e.pointerType, false);
    }
  };
  const end = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag; drag = null;
    clearTimeout(resting);
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    if (d.held) {
      const [vx, vy] = e.type === 'pointercancel' ? [0, 0] : speed(d, e.timeStamp);
      handlers.release(vx, vy);
      if (!d.moved && e.type !== 'pointercancel') handlers.tap(e.clientX, e.clientY, e.pointerType, aside(e), d.body);
    }
    else if (e.type === 'pointercancel' || d.moved) handlers.settle(d.byHand ? MOTION.dragSnap : undefined);
    else if (!d.onWords) handlers.tap(e.clientX, e.clientY, e.pointerType, aside(e), d.body);
    if (e.pointerType !== 'mouse') handlers.leave();
  };
  for (const surface of words ? [canvas, words] : [canvas]) {
    on(surface, 'pointerdown', down);
    on(surface, 'pointermove', move);
    on(surface, 'pointerup', end);
    on(surface, 'pointercancel', end);
  }
  on(canvas, 'pointerleave', (e) => { if (!drag) handlers.leave(e); });
  // A finger resting on a block is taking hold of it, not asking for the browser's menu.
  on(canvas, 'contextmenu', (e) => { if (drag?.type === 'touch') e.preventDefault(); });
  // The middle button never starts a drag; its click opens beside, like a middle-click on a link.
  on(canvas, 'auxclick', (e) => { if (e.button === 1) { handlers.any(); handlers.tap(e.clientX, e.clientY, 'mouse', true); } });

  on(window, 'keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case 'j': handlers.any(); handlers.step(1); e.preventDefault(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'k': handlers.any(); handlers.step(-1); e.preventDefault(); break;
      case 'Home': handlers.any(); handlers.home(); e.preventDefault(); break;
      case 'End': handlers.any(); handlers.end(); e.preventDefault(); break;
      case 'Enter': handlers.any(); if (handlers.enter(e)) e.preventDefault(); break;
      case 'Escape': handlers.any(); handlers.escape(); break;
      default: break;
    }
  });

  return () => { disposers.forEach((off) => off()); clearTimeout(wheel.timer); clearTimeout(resting); };
}
