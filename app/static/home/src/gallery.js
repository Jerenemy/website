// Every theme at once, over the homepage (#gallery, templates/partials/_gallery.html): the triangle comes apart, and each of
// its blocks flies to a place of its own as a block of another theme, as that theme draws it (src/blocks.js). They are bodies
// (static/site/works/bodies.js, as /apps' are): brush one and it spins, throw one and it knocks the others about. The air is
// that of the one pointed at. A press takes the site there: the block comes to the visitor, and its page opens behind it.
// Closed, they fly back and are the triangle again.
//
// The scene sleeps meanwhile. The stills in the page are pictures of the same blocks, by the same shaders, in the same pose
// (design/homepage-demo/tools/theme-gallery.mjs): they do the flying from the first frame, and each gives its place to the
// real block once the card has that one ready. For a reader who wants nothing to move, the stills are all there is. One unit
// is one CSS pixel; x right, y up, z to the reader.
import { V, Q } from '../../site/works/turn.js';
import { body, clamp, createBodies } from '../../site/works/bodies.js';

const SQUARE = 12;            // how square a block is to the hand (bodies.js n)
const SHARE = 0.262;          // half a block, as a share of its place (styles.css sizes the stills by it)
const NEARER = 1000;          // px toward the reader that make a block twice as large
const APART = 0.028;          // s between one block leaving the triangle and the next
const BACK = 0.62;            // s they are given to be the triangle again
const TAKEN = 0.72;           // s from a press to the new page
const LOOKS = 90;             // ms a block is pointed at before the air is its own
const VEIL = 0.42;            // of its own ground over a theme's air (styles.css .gallery__sky::after)
const SLOW = 0.024;           // s a frame may take before the blocks are drawn less finely
const HOME = new Q().euler(0.6155, -Math.PI / 4, 0);   // how a block of the triangle stands, seen from the homepage
const BACK_HOME = HOME.clone().back();
const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)').matches;

const root = document.getElementById('gallery'), list = root.querySelector('.gallery__themes'), air = root.querySelector('.gallery__sky'), shut = document.getElementById('gallery-close');
const slots = [...list.children];
const picture = (src) => { const image = new Image(); image.decoding = 'async'; image.src = src; return image; };
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const free = () => new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r, window.requestIdleCallback ? { timeout: 400 } : 30));

// ---------------------------------------------------------------- made once, on the way here
const bodies = slots.map((slot, i) => Object.assign(body(i, HOME.clone()), { slot, still: 0, stage: slot.querySelector('.gallery__block'), image: slot.querySelector('img, svg'), real: null, flat: true, ready: true, seen: true, wait: 0, born: 1, quick: 4, lit: 0 }));
let made = null, first = null;       // the real blocks' drawing; the theme whose block is built first
/** Begun when the visitor reaches for the themes: the stills, and as many real blocks as a card can make without holding the page up. */
export function warm() {
  for (const { image } of bodies) if (image.decode) { image.loading = 'eager'; image.decode().catch(() => {}); }
  if (!calm.matches) made ??= build().catch((err) => { console.error('the blocks could not be drawn', err); return null; });
  return made;
}
let opened = () => {};
const opening = new Promise((r) => { opened = r; });
async function build() {
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const drawn = (await import('./blocks.js')).createBlocks(canvas);
  if (!drawn) return null;
  const set = { canvas, drawn, lost: false, changed: () => {} };
  canvas.addEventListener('webglcontextlost', () => { set.lost = true; made = null; for (const c of bodies) { c.real = null; c.flat = true; } canvas.remove(); set.changed(null); });
  (async () => {
    // A card that compiles on the page's own thread would hold up the flight: it begins once they hang.
    if (!drawn.aside) { await opening; await nap(900); }
    for (const c of [...bodies].sort((a, b) => (b.slot === first) - (a.slot === first))) {
      await free();
      if (set.lost) return;
      try { const real = await drawn.add({ name: c.slot.dataset.theme, url: c.slot.dataset.scene, accent: c.slot.dataset.accent }); if (!set.lost) { c.real = real; set.changed(c); } } catch (err) { console.error(c.slot.dataset.theme, err); /* its still stays */ }
    }
    set.changed(null);
  })();
  return set;
}

// ---------------------------------------------------------------- the air
let shown = '', turning = 0, breath = null;
function breathe(slot) {
  if (!slot || slot.dataset.theme === shown) return;
  const { theme, sky, bg, ink } = slot.dataset; shown = theme;
  root.style.setProperty('--sky-bg', bg); root.style.setProperty('--sky-ink', ink);
  let next = [...air.children].find((image) => image.dataset.of === theme);
  if (!next && sky) { next = picture(sky); next.alt = ''; next.dataset.of = theme; air.append(next); }
  const turn = () => { if (shown !== theme) return; for (const image of air.children) image.classList.toggle('is-on', image === next); breath = { image: next?.naturalWidth ? next : null, bg }; made?.then((set) => set?.drawn.sky(breath.image, bg, VEIL)); };
  if (next) next.decode().then(() => requestAnimationFrame(turn), turn); else turn();
}
const lookAt = (slot) => { clearTimeout(turning); if (slot) turning = setTimeout(breathe, LOOKS, slot); };

// ---------------------------------------------------------------- open, and shut
let open_ = null;
/**
 * @param scene   src/app.js once it runs, or null (the list, or no WebGL)
 * @param from    the element it was opened from
 * @param pushed  whether the way in is a step of the browser's history, so that Back is the way out
 */
export async function open({ scene = null, from = null, pushed = false } = {}) {
  if (open_) return;
  const stops = new AbortController(), on = (target, type, fn, options = {}) => target.addEventListener(type, fn, { signal: stops.signal, ...options });
  const here = slots.find((slot) => slot.querySelector('[aria-current]')) ?? slots[0], others = [...document.body.children].filter((e) => e !== root && !e.inert && e.tagName !== 'SCRIPT');
  const before = root.hidden ? scene?.blocks?.() : null, button = from?.getBoundingClientRect(), moves = !calm.matches;
  let W = 1, H = 1, set = null, stirred = false, frame = 0, then = 0, clock = 0, leaving = false, asleep = false, front = null;
  let sharp = 1, most = Infinity, frames = 0, spent = 0, quiet = 0;      // how finely they are drawn, and what that costs
  open_ = { close };
  root.classList.toggle('is-away', root.hidden); root.classList.remove('is-flying'); root.hidden = false; root.scrollTop = 0;
  others.forEach((e) => { e.inert = true; });
  document.documentElement.classList.add('is-gallery');
  first ??= here; warm();
  breathe(here);
  const field = createBodies({
    cubes: bodies, n: SQUARE, wake: () => wake(), held: (on_) => root.classList.toggle('is-held', on_),
    over: (c) => { root.style.cursor = c ? 'grab' : ''; for (const one of bodies) one.slot.classList.toggle('is-hot', one === c); if (c) lookAt(c.slot); },
  });
  field.sides = false;

  /** As many to a row as lets them be largest and still all be seen. */
  function fit() {
    W = root.clientWidth; H = root.clientHeight;
    const n = slots.length, room = { w: Math.min(W - 24, 1320), h: H - 92 };
    let best = { cell: 0, cols: 3 };
    for (let cols = 2; cols <= n; cols++) { const cell = Math.min(room.w / cols, room.h / Math.ceil(n / cols) - 20, 230); if (cell > best.cell + 0.5) best = { cell, cols }; }
    list.style.setProperty('--cell', `${Math.floor(Math.max(92, best.cell))}px`); list.style.setProperty('--cols', best.cols);
  }
  function size() {
    fit();
    field.size(W, H, 1e5);            // seen from afar, as the homepage is: a block is not seen from its side at the edge of the window
    if (!moves) return;
    if (set) { sharp = Math.min(devicePixelRatio || 1, 2, most, Math.sqrt((touch ? 1.6e6 : 5e6) / (W * H))); set.drawn.size(W, H, sharp); if (breath) set.drawn.sky(breath.image, breath.bg, VEIL); }
    for (const c of bodies) {
      const r = c.stage.getBoundingClientRect(), x = r.left + r.width / 2 - W / 2, y = H / 2 - r.top - r.height / 2;
      c.x = x; c.y = y; c.wide = r.width * SHARE;
      if (leaving) continue;
      c.at.x += x - c.home.x; c.at.y += y - c.home.y; c.home.set(x, y, 0); c.goal = c.wide;
    }
    draw();
  }
  const pageOf = (e) => new V(e.clientX - W / 2, H / 2 - e.clientY, 0);
  const turn = new Q();
  /** The real ones on the canvas, furthest first; a still where it has got to. */
  function draw() {
    const real = [];
    for (const c of bodies) {
      c.half = c.full; const beam = 2 * c.half * (1 + c.at.z / NEARER);
      if (!c.flat) { if (Math.abs(c.at.y) < H * 0.5 + beam && Math.abs(c.at.x) < W * 0.5 + beam) { c.real.place(c.at, turn.copy(BACK_HOME).then(c.q), beam, clock, c.lit); real.push(c); } continue; }
      c.image.style.transform = `translate(${(c.at.x - c.x).toFixed(2)}px, ${(c.y - c.at.y).toFixed(2)}px) scale(${(beam / 2 / c.wide).toFixed(4)})`;
    }
    if (set) set.drawn.draw(real.sort((a, b) => (a === front) - (b === front) || a.at.z - b.at.z).map((c) => c.real));
  }
  /** A real block takes over from its still. */
  function swap(c) {
    if (!c) { frames = spent = 0; return; }
    if (!c.real || !c.flat || (leaving && c === front)) return;
    c.flat = false; c.q.copy(c.rest); c.w.set(0, 0, 0);
    draw(); c.image.style.visibility = 'hidden';
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const real = (now - then) / 1000, dt = Math.min(0.05, real); then = now; clock += dt; quiet += dt;
    for (const c of bodies) { if (!(c.still > 0)) c.full += (c.goal - c.full) * (1 - Math.exp(-dt * c.quick)); c.lit += ((field.hot === c || front === c ? 1 : 0) - c.lit) * (1 - Math.exp(-dt * 9)); }
    const parts = Math.max(1, Math.ceil(dt / 0.009)); for (let k = 0; k < parts; k++) field.step(dt / parts);
    draw();
    if (!set || document.hidden || real > 0.25) return;
    // Too much for this card: drawn less finely, and where even that is slow they hang still, each in its place, until they are touched.
    spent += real; if (++frames < 24) return;
    const each = spent / frames; frames = spent = 0;
    const tired = each > SLOW * 1.6 && sharp <= 1 && quiet > 2.5 && !leaving && !field.held;
    if (!leaving) field.knocks = !tired;      // each slips past the others to its own place before they rest
    if (each < SLOW) return;
    if (sharp > 1) { most = Math.max(1, sharp * 0.75); size(); } else if (tired && bodies.every((c) => Math.hypot(c.at.x - c.home.x, c.at.y - c.home.y) < c.wide * 0.05)) sleep();
  }
  const wake = () => { quiet = 0; if (!frame && moves && !document.hidden) { then = performance.now(); frames = spent = 0; frame = requestAnimationFrame(tick); } };
  const sleep = () => { cancelAnimationFrame(frame); frame = 0; };
  const rest = (on_) => { if (!scene || on_ === asleep) return; asleep = on_; if (on_) scene.putAway(); else scene.bringBack(document.querySelector('#rail a[aria-current="true"]')?.dataset.id); };

  /** Where each block of the gallery stands in the triangle: every so many of its blocks, all the way round. */
  function placesInTriangle() {
    const at = before?.at, n = bodies.length;
    if (!at) { const x = button?.width ? button.left + button.width / 2 : W / 2, y = button?.width ? button.top + button.height / 2 : H / 2; return { half: 3, at: bodies.map((_, i) => new V(x - W / 2 + Math.cos(i) * 9, H / 2 - y + Math.sin(i) * 9, 0)) }; }
    return { half: before.half, at: bodies.map((_, i) => { const p = at[Math.round((i * at.length) / n) % at.length]; return new V(p.x - W / 2, H / 2 - p.y, 0); }) };
  }

  // ---------------------------------------------------------------- the way out
  /** @param at_once without the flight: the page is being left, or was come back to */
  async function close({ at_once = false } = {}) {
    if (leaving) return;
    leaving = true; clearTimeout(turning); breathe(here);
    root.classList.add('is-flying');
    const live = scene && document.documentElement.classList.contains('gl');
    if (moves && !at_once) {
      const { half, at } = placesInTriangle();
      field.letGo(); field.walls = field.knocks = false; field.home = 58; field.homeDamp = 11;
      bodies.forEach((c, i) => { c.home.copy(at[i]); c.goal = half; c.quick = 9; c.still = i * 0.012; });
      wake();
      await nap(BACK * 500); if (live) rest(false);
      await nap(BACK * 500);
    } else if (live) rest(false);
    root.classList.add('is-away');
    if (!at_once) await nap(calm.matches ? 0 : 300);
    finish();
  }
  function finish() {
    sleep(); stops.abort(); if (set) { set.changed = () => {}; set.canvas.remove(); } root.hidden = true; root.style.cursor = '';
    root.classList.remove('is-away', 'is-flying', 'is-held'); document.documentElement.classList.remove('is-gallery');
    others.forEach((e) => { e.inert = false; });
    open_ = null;
    (from?.checkVisibility?.({ visibilityProperty: true }) ? from : document.getElementById('themes-button'))?.focus({ preventScroll: true });
  }
  function leave() {
    if (leaving) return;
    if (pushed) { history.back(); return; }      // popstate closes it
    const url = new URL(location.href); url.searchParams.delete('themes'); history.replaceState(history.state, '', url);
    close();
  }

  // ---------------------------------------------------------------- one is chosen
  function take(slot) {
    if (leaving) return;
    if (slot === here) { leave(); return; }
    leaving = true; clearTimeout(turning); breathe(slot);
    const url = new URL(location.href); url.searchParams.delete('themes'); url.searchParams.delete('bending'); url.searchParams.set('theme', slot.dataset.theme);
    // Back, from there, is the page this was opened on.
    const go = () => location.replace(url);
    if (!moves) { go(); return; }
    const c = front = bodies.find((one) => one.slot === slot);
    root.classList.add('is-flying'); slot.classList.add('is-taken');
    field.letGo(); field.walls = false;
    for (const other of bodies) if (other !== c) {
      const away = other.at.clone().sub(c.at); away.z = 0; if (away.length < 1) away.set(1, 0, 0); away.unit();
      other.home.copy(other.at).add(away, W + H); other.v.add(away, 900); other.w.add(new V(-away.y, away.x, 0.3), 5);
    }
    c.home.set(0, 0, 0); c.goal = Math.min(W, H) * 0.2; c.quick = 5; c.w.add(new V(0, 0.82, 0.58), 9); field.home = 30; field.homeDamp = 7;
    wake();
    setTimeout(go, TAKEN * 1000);
  }

  on(shut, 'click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); leave(); });
  on(list, 'click', (e) => {
    if (field.dragged && e.detail) { e.preventDefault(); field.dragged = false; return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    // A block may be away from its place when it is pressed.
    const slot = (e.detail && moves && field.under(pageOf(e))?.c.slot) || e.target.closest('li');
    if (slot) { e.preventDefault(); take(slot); }
  });
  on(root, 'pointerdown', (e) => { if (moves && !leaving && !(e.button || e.ctrlKey || e.metaKey || shut.contains(e.target))) field.down(e, pageOf(e)); });
  // (A hand that has only just pressed the button has not pointed at anything here.)
  on(window, 'pointermove', (e) => { if (!stirred && e.movementX ** 2 + e.movementY ** 2 < 5) return; stirred = true; quiet = 0; if (moves && !leaving && e.isPrimary && (field.held || e.pointerType === 'mouse')) field.moved(e, pageOf(e)); }, { passive: true });
  on(window, 'pointerup', (e) => field.up(e)); on(window, 'pointercancel', (e) => field.up(e));
  on(list, 'dragstart', (e) => e.preventDefault());
  on(document.documentElement, 'pointerleave', () => field.left());
  // Touched, a wall that all fits is for throwing, not for scrolling.
  on(root, 'touchmove', (e) => { if (e.cancelable && field.held && (field.dragged || root.scrollHeight <= root.clientHeight + 1)) e.preventDefault(); }, { passive: false });
  on(list, 'pointerover', (e) => { if (stirred && e.pointerType === 'mouse' && !field.held) lookAt(e.target.closest('li')); });
  on(list, 'focusin', (e) => { const slot = e.target.closest('li'); if (!e.target.matches(':focus-visible')) return; lookAt(slot); const c = bodies.find((one) => one.slot === slot); if (c && moves) field.nod(c); });
  on(window, 'keydown', (e) => {
    if (e.key === 'Escape') leave();
    else {
      const at = slots.findIndex((slot) => slot.contains(document.activeElement)), across = Math.max(1, slots.filter((slot) => slot.offsetTop === slots[0].offsetTop).length);
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
      if (!step) { e.stopPropagation(); return; }
      slots[at < 0 ? slots.indexOf(here) : clamp(at + step, 0, slots.length - 1)].querySelector('a').focus();
    }
    e.preventDefault(); e.stopPropagation();   // these keys are the scene's otherwise (src/input.js)
  }, { capture: true });
  on(window, 'popstate', () => close());
  on(window, 'pageshow', (e) => { if (e.persisted) { leaving = false; close({ at_once: true }); } });
  on(window, 'resize', size);
  on(root, 'scroll', size, { passive: true });
  on(document, 'visibilitychange', () => (document.hidden ? sleep() : wake()));

  // ---------------------------------------------------------------- the way in
  root.classList.remove('is-taken'); for (const slot of slots) slot.classList.remove('is-taken', 'is-hot');
  size();
  if (moves) {
    const { half, at } = placesInTriangle();
    bodies.forEach((c, i) => {
      c.v.set(0, 0, 0); c.dent = c.dentV = c.lit = 0; c.quick = 4; c.at.copy(at[i]); c.full = half; c.still = 0.12 + i * APART;
      c.q.copy(HOME); c.w.set(0, 0, 0); if (!c.flat) c.w.set(3 * Math.sin(i * 1.9), 6 + 2 * Math.cos(i), 2 * Math.sin(i));
    });
    draw(); wake();
    warm().then((got) => {
      if (!got || !open_ || stops.signal.aborted) return;
      set = got; set.changed = (c) => { if (set?.lost) { set = null; for (const one of bodies) one.image.style.visibility = ''; } else if (!stops.signal.aborted) swap(c); };
      root.append(set.canvas); size(); bodies.forEach((c) => { if (c.real) swap(c); });
    });
    opened();
  }
  requestAnimationFrame(() => root.classList.remove('is-away'));
  here.querySelector('a').focus({ preventScroll: true });
  setTimeout(() => { if (!leaving && scene && document.documentElement.classList.contains('gl')) rest(true); }, 350);
}
export const close = () => open_?.close();
