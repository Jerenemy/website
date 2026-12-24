// Fingers on /research. A finger that lands on something may only be on its way down the page, so nothing
// answers to a touch until it is clear what the touch is: it moved sideways, it stayed, or it was a tap.
const SLOP = 10, HOLD = 280, GLIDE = 120;   // px a tap may wander; ms until a still finger has hold; ms a scroll counts as still going
let scrolled = -1e4, touch = null;
const now = () => performance.now(), gliding = () => now() - scrolled < GLIDE;
addEventListener('scroll', () => { scrolled = now(); }, { passive: true, capture: true });
addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY, top: scrollY, stops: gliding() } : null; }, { passive: true, capture: true });

/** A click made by a finger that was scrolling, or that only stopped the page from gliding, is not a click. */
addEventListener('click', (e) => {
  if (!touch || !e.detail) return;   // a mouse, or a key
  if (touch.stops || Math.abs(scrollY - touch.top) > 3 || Math.hypot(e.clientX - touch.x, e.clientY - touch.y) > SLOP) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);

/** Lets `el` be dragged. A finger has hold of it once it goes sideways or, with `hold`, once it has rested on it;
    going up or down first scrolls the page, as anywhere else (the element's touch-action is pan-y). A mouse has
    hold after `slop` px. start(e) and move(e) are given the pointer, end(e, thrown) whether it was let go of. */
export function grab(el, { start, move, end, hold = false, slop = 0 }) {
  let held = null, timer = 0;
  const lift = () => { clearTimeout(timer); held.on = true; try { el.setPointerCapture(held.id); } catch { /* already up */ } start(held.e); };
  el.addEventListener('pointerdown', (e) => {
    if (held || e.button) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, finger: e.pointerType === 'touch', on: false, e };
    if (held.finger) { if (hold && !gliding()) timer = setTimeout(lift, HOLD); } else if (!slop) lift();
  });
  el.addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return;
    held.e = e;
    if (!held.on) {
      const dx = Math.abs(e.clientX - held.x), dy = Math.abs(e.clientY - held.y);
      if (Math.hypot(dx, dy) < (held.finger ? SLOP : slop)) return;
      if (held.finger && dy >= dx) { clearTimeout(timer); held = null; return; }
      lift();
    } else move(e);
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    if (e.type === 'lostpointercapture' && e.target !== el) return;   // the picture inside, giving the finger up to `el`
    clearTimeout(timer); const { on } = held; held = null;
    if (on) end?.(e, e.type === 'pointerup');
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => el.addEventListener(name, drop));
  el.addEventListener('touchmove', (e) => { if (held?.on && e.cancelable) e.preventDefault(); }, { passive: false });   // once it is held, the page stays put
  el.addEventListener('contextmenu', (e) => { if (held?.finger) e.preventDefault(); });
}

/** A slider for a finger: its whole row slides it, by as much as the finger moves, and a tap goes to a place.
    A browser's own slider jumps the moment it is touched (research.css hands fingers' touches to the row). */
export function slide(range) {
  const row = range.closest('label'); let from = null;
  const set = (value) => { const was = range.value; range.value = value; if (range.value !== was) range.dispatchEvent(new Event('input', { bubbles: true })); };
  const across = () => (range.max - range.min) / Math.max(1, range.clientWidth - 28);
  row.addEventListener('pointerdown', (e) => { row.finger = e.pointerType === 'touch'; });
  grab(row, {
    slop: 1e9,   // a mouse has the browser's slider
    start: (e) => { from = { x: e.clientX, value: +range.value }; },
    move: (e) => { set(from.value + (e.clientX - from.x) * across()); },
  });
  row.addEventListener('click', (e) => {
    if (!row.finger || !e.detail) return;
    const box = range.getBoundingClientRect();
    e.preventDefault(); set(+range.min + (e.clientX - box.left - 14) * across());
  });
}
