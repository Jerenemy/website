// Every theme at once, over the homepage (#gallery, templates/partials/_gallery.html): the triangle comes apart, and each of
// its blocks flies to a place of its own as a block of another theme, as that theme draws it (src/blocks.js). They are bodies
// (static/site/works/bodies.js, as /apps' are): brush one and it spins, throw one and it knocks the others about. The air is
// that of the one pointed at. A press takes the site there: the block comes to the visitor, and its page opens behind it.
// Closed, they fly back and are the triangle again.
//
// The scene sleeps meanwhile, or, for one who came straight here, waits to be fetched until this is closed. The stills in
// the page are pictures of the same blocks, by the same shaders, in the same pose (design/homepage-demo/tools/theme-gallery.mjs).
// They are what hangs here, flies in and floats, which costs no script and no drawing: the browser moves a finished picture.
// A block is drawn for real only while a picture would not do: pointed at, held, or set spinning. Home and at rest again, it is
// its picture. So nothing runs while nothing is touched, and no block's shaders are built before it is wanted (a card needs
// seconds for all of them). For a reader who wants nothing to move, the stills are all there is. One unit is one CSS pixel;
// x right, y up, z to the reader.
import { V, Q } from '../../site/works/turn.js';
import { body, clamp, createBodies } from '../../site/works/bodies.js';

const touch = matchMedia('(pointer: coarse)').matches;
const SQUARE = 12;            // how square a block is to the hand (bodies.js n)
const SHARE = 0.262;          // half a block, as a share of its place (styles.css sizes the stills by it)
const NEARER = 1000;          // px toward the reader that make a block twice as large
const APART = 0.028;          // s between one block leaving the triangle and the next
const BACK = 0.62;            // s they are given to be the triangle again
const TAKEN = 0.72;           // s from a press to the new page
const LOOKS = 90;             // ms a block is pointed at before the air is its own
const VEIL = 0.42;            // of its own ground over a theme's air (styles.css .gallery__sky::after)
const SLOW = 0.024;           // s a frame may take before the blocks are drawn less finely, and then fewer of them
const REAL = touch ? 4 : 10;  // how many are real at once
const HELD = 0.18;            // s a finger holds a block before that is no press, and it is made real
const FADE = 0.24;            // s a block that has come to rest takes to be its picture again (styles.css .is-back)
const FLOAT = 3.5;            // s from the lowest a picture floats to the highest, and
const SWING = 0.055;          // how far that is from its middle, as a share of half a block
const SPARE = 260;            // ms with nothing moving before a card with nothing to do makes the next block ready
const LONG = 1400;            // ms one may take to make: a card that needs longer is not asked for any that are not wanted
const HOME = new Q().euler(0.6155, -Math.PI / 4, 0);   // how a block of the triangle stands, seen from the homepage
const BACK_HOME = HOME.clone().back();
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const root = document.getElementById('gallery'), list = root.querySelector('.gallery__themes'), air = root.querySelector('.gallery__sky'), shut = document.getElementById('gallery-close');
const slots = [...list.children];
const picture = (src) => { const image = new Image(); image.decoding = 'async'; image.src = src; return image; };
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const free = () => new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r, window.requestIdleCallback ? { timeout: 400 } : 30));

// ---------------------------------------------------------------- made once, on the way here
const bodies = slots.map((slot, i) => Object.assign(body(i, HOME.clone()), { slot, still: 0, stage: slot.querySelector('.gallery__block'), image: slot.querySelector('img, svg'), real: null, asked: false, flat: true, back: 0, drawnAt: '', float: null, ready: true, seen: true, wait: 0, born: 1, quick: 4, lit: 0 }));
let made = null;                     // the real blocks' drawing, once one is wanted
/** Begun when the visitor reaches for the themes: their pictures. */
export function warm() { for (const { image } of bodies) if (image.decode) { image.loading = 'eager'; image.decode().catch(() => {}); } }
/** What draws the real ones. They are made one at a time, the one wanted last first. */
async function build() {
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.hidden = true;
  const drawn = (await import('./blocks.js')).createBlocks(canvas);
  if (!drawn) return null;
  const wanted = [], set = { canvas, drawn, lost: false, busy: false, tired: touch || !drawn.aside, changed: () => {},
    want(c) {
      if (c.real || c.asked || set.lost) return;
      c.asked = true; wanted.push(c); if (!set.busy) next();
    } };
  async function next() {
    const c = wanted.pop(); set.busy = !!c && !set.lost; if (!set.busy) return;
    const from = performance.now(), { theme: name, scene: url, accent } = c.slot.dataset;
    try { const real = await drawn.add({ name, url, accent }); if (!set.lost) { if (canvas.hidden) drawn.draw([real]); c.real = real; set.changed(c); } } catch (err) { console.error(name, err); /* its still stays */ }
    set.tired ||= performance.now() - from > LONG;
    next();
  }
  canvas.addEventListener('webglcontextlost', () => { set.lost = true; made = null; for (const c of bodies) { c.real = null; c.asked = false; } canvas.remove(); set.changed(null); });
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
  const turn = () => { if (shown !== theme) return; for (const image of air.children) image.classList.toggle('is-on', image === next); breath = { image: next?.naturalWidth ? next : null, bg }; };
  if (next) next.decode().then(() => requestAnimationFrame(turn), turn); else turn();
}
const lookAt = (slot) => { clearTimeout(turning); if (slot) turning = setTimeout(breathe, LOOKS, slot); };

// ---------------------------------------------------------------- open, and shut
let open_ = null;
/**
 * @param scene   says what src/app.js is by now: itself, or null (the list, no WebGL, or not begun)
 * @param begin   starts a scene that waits for this to close (src/main.js)
 * @param from    the element it was opened from
 * @param pushed  whether the way in is a step of the browser's history, so that Back is the way out
 */
export async function open({ scene = () => null, begin = () => {}, from = null, pushed = false } = {}) {
  if (open_) return;
  const stops = new AbortController(), on = (target, type, fn, options = {}) => target.addEventListener(type, fn, { signal: stops.signal, ...options });
  const here = slots.find((slot) => slot.querySelector('[aria-current]')) ?? slots[0], others = [...document.body.children].filter((e) => e !== root && !e.inert && e.tagName !== 'SCRIPT');
  const before = root.hidden ? scene()?.blocks?.() : null, button = from?.getBoundingClientRect(), moves = !calm.matches;
  let W = 1, H = 1, set = null, stirred = false, frame = 0, then = 0, clock = 0, leaving = false, asleep = false, front = null, gone = false;
  let sharp = 1, most = Infinity, many = REAL, frames = 0, spent = 0;      // how finely and how many are drawn, and what that costs
  let holding = 0, seenAt = 0, air_ = null, spare = 0, high = 0, wide = 0;
  open_ = { close };
  root.classList.toggle('is-away', root.hidden); root.classList.remove('is-flying'); root.hidden = false; root.scrollTop = 0;
  others.forEach((e) => { e.inert = true; });
  document.documentElement.classList.add('is-gallery');
  warm(); made?.then((got) => { if (got && !gone && !set) take_(got); });
  breathe(here);
  const field = createBodies({
    cubes: bodies, n: SQUARE, wake: () => wake(), held: (on_) => root.classList.toggle('is-held', on_),
    over: (c) => { if (c) want(c); root.style.cursor = c ? 'grab' : ''; for (const one of bodies) one.slot.classList.toggle('is-hot', one === c); if (c) lookAt(c.slot); },
  });
  field.sides = false; field.swing = 0;            // (the browser floats them: float(), below)
  field.turns = (c) => { if (stirred) want(c); return stirred && live(c); };      // (on the way in they only jostle)

  // ---------------------------------------------------------------- a picture, or the block itself
  /** Asks for the real one. A finger that only presses goes on to the theme's own page: it wants none. */
  function want(c) {
    if (gone || leaving || c.real || (touch && !(c === field.held && (field.dragged || holding > HELD)))) return;
    if (!set) { made ??= build().catch((err) => { console.error('the blocks could not be drawn', err); return null; }); made.then((got) => { if (got && !gone && !set) { take_(got); want(c); } }); return; }
    set.want(c);
  }
  function take_(got) {
    set = got; set.changed = (c) => { if (set?.lost) { set = null; bodies.forEach(picture_); } wake(); };
    root.append(set.canvas); air_ = null; grain();
  }
  /** The block takes over from its picture, as it stands. @returns whether it could */
  function live(c) {
    if (!c.flat) return true;
    if (!set || !c.real || (leaving && c === front) || bodies.reduce((n, one) => n + !one.flat, 0) >= many) return false;
    c.flat = false; c.back = c.tilt = 0; return true;
  }
  function picture_(c) { c.flat = true; c.back = 0; c.tilt = 0; c.image.classList.remove('is-back'); c.image.style.visibility = c.image.style.opacity = ''; }
  /** Home, upright and still, it fades into its picture; touched meanwhile, it stays. */
  function settle(c, dt) {
    const at_rest = c !== field.held && c !== field.hot && c !== front && c.lit < 0.02 && c.w.length < 0.04 && c.v.length < 2.5 && Math.abs(c.dent) < 0.01
      && Math.hypot(c.at.x - c.home.x, c.at.y - c.home.y, c.at.z - c.home.z) < 0.6 && Math.abs(turn.copy(c.rest).back().then(c.q).w) > 0.99999;
    if (!at_rest) { if (c.back) { c.back = 0; c.image.classList.remove('is-back'); c.image.style.opacity = '0'; } return; }
    if (!c.back) { c.image.style.visibility = ''; c.image.classList.add('is-back'); c.image.style.opacity = '1'; }
    if ((c.back += dt) > FADE) picture_(c);
  }

  /** As many to a row as lets them be largest and still all be seen. */
  function fit() {
    W = root.clientWidth; H = root.clientHeight;
    // A phone's browser puts its bars away and brings them back: the blocks do not change size for that.
    if (touch && W === wide && Math.abs(H - high) < 130) return;
    wide = W; high = H;
    const n = slots.length, room = { w: Math.min(W - 24, 1320), h: H - 92 };
    let best = { cell: 0, cols: 3 };
    for (let cols = 2; cols <= n; cols++) { const cell = Math.min(room.w / cols, room.h / Math.ceil(n / cols) - 20, 230); if (cell > best.cell + 0.5) best = { cell, cols }; }
    list.style.setProperty('--cell', `${Math.floor(Math.max(92, best.cell))}px`); list.style.setProperty('--cols', best.cols);
  }
  /** How finely the real ones are drawn. */
  function grain() { if (set) { sharp = Math.min(devicePixelRatio || 1, 2, most, Math.sqrt((touch ? 1.6e6 : 5e6) / (W * H))); set.drawn.size(W, H, sharp); } }
  function size() {
    fit();
    field.size(W, H, 1e5);            // seen from afar, as the homepage is: a block is not seen from its side at the edge of the window
    if (!moves) return;
    grain(); air_ = null; seenAt = root.scrollTop;
    const places = bodies.map((c) => c.stage.getBoundingClientRect());      // (all read, then all written)
    bodies.forEach((c, i) => {
      const r = places[i], x = r.left + r.width / 2 - W / 2, y = H / 2 - r.top - r.height / 2;
      c.x = x; c.y = y; c.wide = r.width * SHARE;
      if (leaving) return;
      c.at.x += x - c.home.x; c.at.y += y - c.home.y; c.home.set(x, y, 0); c.goal = c.wide;
    });
    draw();
  }
  /** The page has gone up or down: the pictures went with it, and what is drawn follows. */
  function scrolled() {
    const by = root.scrollTop - seenAt; seenAt = root.scrollTop; if (!by || !moves) return;
    for (const c of bodies) { c.y += by; if (!leaving) { c.at.y += by; c.home.y += by; } }
    if (bodies.some((c) => !c.flat)) draw();
  }
  /** Each floats a little where it hangs. A picture does it by itself (an animation the browser runs aside from the script);
   *  a real one is drawn where its picture would be. */
  function float() {
    bodies.forEach((c, i) => {
      const far = `${(SWING * SHARE / (c.image.tagName === 'IMG' ? 1.31 : 0.62) * 100).toFixed(2)}%`;
      c.float ??= c.image.animate?.({ translate: [`0 -${far}`, `0 ${far}`] }, { duration: FLOAT * 1000, delay: -i * 1870, direction: 'alternate', iterations: Infinity, easing: 'cubic-bezier(0.37, 0, 0.63, 1)' });
      c.float?.play();
    });
  }
  const floated = (c) => (1 - 2 * (c.float?.effect.getComputedTiming().progress ?? 0.5)) * SWING * c.wide;

  const pageOf = (e) => new V(e.clientX - W / 2, H / 2 - e.clientY, 0);
  const turn = new Q(), spot = new V();
  /** The real ones on the canvas, furthest first; a picture where it has got to. */
  function draw() {
    const real = [];
    for (const c of bodies) {
      c.half = c.full; const beam = 2 * c.half * (1 + c.at.z / NEARER);
      if (c.flat || c.back) {
        const to = `translate(${(c.at.x - c.x).toFixed(2)}px, ${(c.y - c.at.y).toFixed(2)}px) rotate(${(-c.tilt).toFixed(4)}rad) scale(${(beam / 2 / c.wide).toFixed(4)})`;
        if (to !== c.drawnAt) c.image.style.transform = c.drawnAt = to;
      }
      if (!c.flat && Math.abs(c.at.y) < H * 0.5 + beam && Math.abs(c.at.x) < W * 0.5 + beam) {
        spot.copy(c.at).y += floated(c); c.real.place(spot, turn.copy(BACK_HOME).then(c.q), beam, clock, c.lit); real.push(c);
      }
    }
    if (!set) return;
    if (set.canvas.hidden === !!real.length) set.canvas.hidden = !real.length;
    if (!real.length) return;
    if (air_ !== breath && breath) { air_ = breath; set.drawn.sky(breath.image, breath.bg, VEIL); }      // what a clear one shows behind it
    set.drawn.draw(real.sort((a, b) => (a === front) - (b === front) || a.at.z - b.at.z).map((c) => c.real));
    for (const c of real) if (!c.back && c.image.style.visibility !== 'hidden') { c.image.style.visibility = 'hidden'; c.image.style.opacity = '0'; }
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const real = (now - then) / 1000, dt = Math.min(0.05, real); then = now; clock += dt;
    holding = field.held ? holding + dt : 0; const at = field.held ?? field.hot; if (at) { want(at); live(at); }
    for (const c of bodies) { if (!(c.still > 0)) c.full += (c.goal - c.full) * (1 - Math.exp(-dt * c.quick)); c.lit += ((field.hot === c || front === c ? 1 : 0) - c.lit) * (1 - Math.exp(-dt * 9)); }
    const parts = Math.max(1, Math.ceil(dt / 0.009)); for (let k = 0; k < parts; k++) field.step(dt / parts);
    for (const c of bodies) if (!c.flat) settle(c, dt);
    draw();
    if (still_()) { sleep(); return; }
    // Too much for this card (and not only a block being made): drawn less finely, and where even that is slow, fewer of them.
    if (!set || set.busy || bodies.every((c) => c.flat)) { frames = spent = 0; return; }
    spent += Math.min(real, 0.25); if (++frames < 16) return;
    const each = spent / frames; frames = spent = 0;
    if (each < SLOW) return;
    if (sharp > 1) { most = Math.max(1, sharp * 0.75); grain(); } else many = Math.max(1, many >> 1);
  }
  /** All of them pictures, each in its place: there is nothing to do until one is touched. */
  function still_() {
    if (leaving || field.held || field.hot) return false;
    for (const c of bodies) if (!c.flat || c.still > 0 || c.v.length > 1.5 || Math.abs(c.w.z) > 0.02 || Math.abs(c.tilt) > 0.002 || Math.abs(c.goal - c.full) > 0.05 || Math.hypot(c.at.x - c.home.x, c.at.y - c.home.y, c.at.z) > 0.3) return false;
    for (const c of bodies) { c.at.copy(c.home); c.v.set(0, 0, 0); c.w.set(0, 0, 0); c.tilt = c.lit = c.dent = c.dentV = 0; c.full = c.goal; }
    draw(); return true;
  }
  const wake = () => { clearTimeout(spare); if (!frame && moves && !document.hidden) { then = performance.now(); frames = spent = 0; frame = requestAnimationFrame(tick); } };
  const sleep = () => { cancelAnimationFrame(frame); frame = 0; clearTimeout(spare); if (!gone && !leaving && !touch) spare = setTimeout(prepare, SPARE); };
  /** With a mouse, and nothing going on, the next block is made ready for when it is pointed at. */
  async function prepare() {
    if (frame || gone || document.hidden) return;
    if (!set) { const got = await (made ??= build().catch(() => null)); if (!got || gone || frame) return; if (!set) take_(got); }
    const c = set.tired || set.busy ? null : bodies.find((one) => !one.asked);
    if (c) { await free(); if (!frame && !gone) set.want(c); }
  }
  const rest = (on_) => { const at = scene(); if (!at || on_ === asleep) return; asleep = on_; if (on_) at.putAway(); else at.bringBack(document.querySelector('#rail a[aria-current="true"]')?.dataset.id); };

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
    if (moves && !at_once) {
      const { half, at } = placesInTriangle();
      field.letGo(); field.walls = field.knocks = false; field.home = 58; field.homeDamp = 11;
      bodies.forEach((c, i) => { c.home.copy(at[i]); c.goal = half; c.quick = 9; c.still = i * 0.012; });
      wake();
      await nap(BACK * 500); rest(false);
      await nap(BACK * 500);
    } else rest(false);
    if (!scene()) begin();
    root.classList.add('is-away');
    if (!at_once) await nap(calm.matches ? 0 : 300);
    finish();
  }
  function finish() {
    gone = true; sleep(); stops.abort(); if (set) { set.changed = () => {}; set.canvas.remove(); } for (const c of bodies) { picture_(c); c.float?.cancel(); } root.hidden = true; root.style.cursor = '';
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
    const c = front = bodies.find((one) => one.slot === slot); if (c.flat) c.image.style.willChange = 'auto';      // (drawn anew as it grows, not enlarged)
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
  on(window, 'pointermove', (e) => { if (!stirred && e.movementX ** 2 + e.movementY ** 2 < 5) return; stirred = true; if (moves && !leaving && e.isPrimary && (field.held || e.pointerType === 'mouse')) field.moved(e, pageOf(e)); }, { passive: true });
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
  on(root, 'scroll', scrolled, { passive: true });
  on(document, 'visibilitychange', () => (document.hidden ? sleep() : wake()));

  // ---------------------------------------------------------------- the way in
  root.classList.remove('is-taken'); for (const slot of slots) slot.classList.remove('is-taken', 'is-hot');
  size();
  if (moves) {
    const { half, at } = placesInTriangle();
    bodies.forEach((c, i) => {
      c.v.set(0, 0, 0); c.dent = c.dentV = c.lit = c.tilt = 0; c.quick = 4; c.at.copy(at[i]); c.full = half; c.still = 0.12 + i * APART;
      c.q.copy(HOME); c.w.set(0, 0, 0); c.image.style.willChange = '';
    });
    float(); draw(); wake();
  }
  requestAnimationFrame(() => root.classList.remove('is-away'));
  here.querySelector('a').focus({ preventScroll: true });
  rest(true);
}
export const close = () => open_?.close();
