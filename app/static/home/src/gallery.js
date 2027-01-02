// Every theme at once, over the homepage (#gallery, templates/partials/_gallery.html): the triangle comes apart, and each of
// its blocks glides to a place of its own as a block of another theme. The one pointed at comes forward and makes a quarter turn, in
// front of a round of its own air, and those about it make room; it can be taken by the hand, and springs back. A press takes the
// site there: the round opens until it is the page, the block comes to the middle of it, and there it waits on the new page
// (src/carried.js) until the scene is ready and it can take its place in the triangle.
//
// NOTHING IS DRAWN HERE. The blocks are the themes' own, but as pictures and films made ahead (design/homepage-demo/tools/theme-gallery.mjs):
// building one theme's shaders takes a card anything up to seconds, and that is a frozen page under the visitor's hand. So the flights are
// the browser's own animations, which run even while the script is busy; what follows the hand is a spring or two a block; and
// once nothing moves nothing runs. The scene behind sleeps from the first moment, its last picture still on its canvas, and is woken only
// when the way back is over. design/homepage-demo/tools/gallery-speed.mjs measures each of these moments.
//
// For a reader who wants nothing to move, the pictures are all there is.
import { CARRIED, LAYOUT_CLASSES, LAYOUT_VARS, lie, nearest, round } from './carried.js';

const SHARE = 0.524;          // a block, as a share of its place (styles.css sizes the pictures by it)
const STILL = 2.5;            // blocks across a picture (src/blocks.js)
const TURN = { across: 6, frames: 24, size: 400 };   // the film of a block's quarter turn, as theme-gallery.mjs lays it out
const KEPT = 6;               // films held unpacked at once (15 MB each)
const OUT = { seen: 110, ms: 640, apart: 9, ease: 'cubic-bezier(0.2, 0.9, 0.25, 1)' };          // the way in: each a little after the last
const BACK = { ms: 460, apart: 5, ease: 'cubic-bezier(0.6, 0, 0.2, 1)' };            // and back
// One is chosen: its air opens over the page; each block it comes to turns into one of the chosen, and flies; the triangle sets.
const TAKE = { wave: 520, turns: 130, ms: 500, sets: 200, ease: 'cubic-bezier(0.5, 0, 0.1, 1)' };
const PART = 1.7;             // blocks across what is cut out for one, of the picture of them all
const GROWS = 0.12;           // how much larger the one under the hand is
const ROOM = 0.1;             // how far the ones about it move aside, as a share of a place (and up or down less: a name is there)
const FOLLOW = { k: 170, c: 21 }, LEFT = { k: 120, c: 13 }, HAND = { k: 420, c: 34 };   // springs: after the pointer, let go, held
const ROUND = { k: 95, c: 17 };                      // the turn's
const DRAG = 6;               // px a press may move and still be a press
const HOLD = 180;             // ms a finger rests on one before it turns for it
const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)').matches;

const root = document.getElementById('gallery'), list = root.querySelector('.gallery__themes'), air = root.querySelector('.gallery__sky'), shut = document.getElementById('gallery-close');
const nap = (ms) => new Promise((r) => setTimeout(r, ms)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const blocks = [...list.children].map((slot, i) => {
  const one = slot.querySelector('.gallery__one');
  return { i, slot, one, image: one.firstElementChild, round: slot.querySelector('.gallery__air'), x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0, turn: 0, vt: 0, hx: 0, hy: 0, shown: -1, set: '', free: false, film: null, sheet: null, screen: null };
});
const here = blocks.find((b) => b.slot.querySelector('[aria-current]')) ?? blocks[0];

// ---------------------------------------------------------------- the films
const unpacked = [];
/** Fetches a block's film, once, and unpacks it, away from the page's own thread. */
async function film(b) {
  if (!b.slot.dataset.turn || !window.createImageBitmap) return;
  const blob = await (b.film ??= fetch(b.slot.dataset.turn, { priority: 'low' }).then((r) => (r.ok ? r.blob() : null)).catch(() => (b.film = null)));
  return blob;
}
async function unpack(b) {
  if (b.sheet || b.unpacking) return;
  b.unpacking = true;
  try {
    const blob = await film(b), sheet = blob && await createImageBitmap(blob); if (!sheet) return;
    b.sheet = sheet; unpacked.push(b);
    while (unpacked.length > KEPT) { const at = unpacked.findIndex((o) => o !== b && !(o.turn > 0)); if (at < 0) break; const [o] = unpacked.splice(at, 1); o.sheet.close(); o.sheet = null; }
  } catch { /* it does not turn */ } finally { b.unpacking = false; }
}
/** Shows a block `t` of the way round (0..1): a mix of the two frames it is between, or at 0 its picture. */
function show(b, t) {
  if (t <= 0 || !b.sheet) { if (b.shown > 0) { b.image.style.visibility = ''; b.screen.style.visibility = 'hidden'; b.shown = 0; } return; }
  // (The frames lie close together at both ends: where in the film `t` is, from smoothstep(u) = t.)
  const at = (0.5 - Math.sin(Math.asin(1 - 2 * t) / 3)) * (TURN.frames - 1);
  if (Math.abs(at - b.shown) < 0.02) return;
  if (!b.screen) {
    b.screen = Object.assign(document.createElement('canvas'), { width: TURN.size, height: TURN.size, className: 'gallery__film' }); b.one.append(b.screen);
    b.on = b.screen.getContext('2d');
  }
  const n = TURN.size, i = Math.min(TURN.frames - 1, Math.floor(at)), part = at - i, { on } = b;
  const frame = (k, share) => { on.globalAlpha = share; on.drawImage(b.sheet, (k % TURN.across) * n, Math.floor(k / TURN.across) * n, n, n, 0, 0, n, n); };
  on.globalCompositeOperation = 'copy'; frame(i, 1 - part);
  if (part > 0) { on.globalCompositeOperation = 'lighter'; frame(i + 1, part); }
  if (!(b.shown > 0)) { b.screen.style.visibility = ''; b.image.style.visibility = 'hidden'; }
  b.shown = at;
}

/** Begun when the visitor reaches for the themes: their pictures. */
export function warm() { for (const { image } of blocks) if (image.decode) { image.loading = 'eager'; image.decode().catch(() => {}); } if (here.slot.dataset.sky) new Image().src = here.slot.dataset.sky; }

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
  const others = [...document.body.children].filter((e) => e !== root && !e.inert && e.tagName !== 'SCRIPT');
  const triangle = root.hidden ? scene()?.blocks?.() : null, moves = !calm.matches;
  let cell = 148, high = 0, wide = 0, frame = 0, then = 0, leaving = false, asleep = false, gone = false, hot = null, held = null, near = null, pressed = null, holding = 0, dragged = false, idle = 0;
  open_ = { close };
  root.classList.remove('is-open', 'is-taken', 'is-there'); root.hidden = false; root.scrollTop = 0;
  others.forEach((e) => { e.inert = true; });
  document.documentElement.classList.add('is-gallery');
  warm();
  ground();

  /** The air of the theme the site has now, for as long as this is open. */
  function ground() {
    const { sky, bg, ink } = here.slot.dataset;
    root.style.setProperty('--sky-bg', bg); root.style.setProperty('--sky-ink', ink);
    air.style.backgroundImage = sky ? `url("${sky}")` : '';
  }
  const rest = (on_) => { const at = scene(); if (!at || on_ === asleep) return; asleep = on_; if (on_) at.putAway(); else at.bringBack(document.querySelector('#rail a[aria-current="true"]')?.dataset.id); };

  /** As many to a row as lets them be largest and still all be seen. */
  function fit() {
    const W = root.clientWidth, H = root.clientHeight;
    // A phone's browser puts its bars away and brings them back: the blocks do not change size for that.
    if (!(touch && W === wide && Math.abs(H - high) < 130)) {
      wide = W; high = H;
      const n = blocks.length, room = { w: Math.min(W - 24, 1320), h: H - 92 };
      let best = { cell: 0, cols: 3 };
      for (let cols = 2; cols <= n; cols++) { const size = Math.min(room.w / cols, room.h / Math.ceil(n / cols) - 20, 230); if (size > best.cell + 0.5) best = { cell: size, cols }; }
      cell = Math.floor(Math.max(92, best.cell));
      list.style.setProperty('--cell', `${cell}px`); list.style.setProperty('--cols', best.cols);
    }
    const from_ = root.scrollTop, places = blocks.map((b) => b.round.parentElement.getBoundingClientRect());
    blocks.forEach((b, i) => { b.hx = places[i].left + places[i].width / 2; b.hy = places[i].top + places[i].height / 2 + from_; });
  }

  // ---------------------------------------------------------------- after the hand
  const wake = () => { if (!frame && moves && !gone && !document.hidden) { then = performance.now(); frame = requestAnimationFrame(tick); } };
  const sleep = () => { cancelAnimationFrame(frame); frame = 0; };
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - then) / 1000), parts = Math.max(1, Math.ceil(dt / 0.008)), h = dt / parts, top = root.scrollTop; then = now;
    // Where they make room: under the hand, or about the one it holds, or about the one the keyboard is on.
    const spot = leaving ? null : held ? { x: held.hx + held.x, y: held.hy + held.y } : near ? { x: near.x, y: near.y + top } : hot ? { x: hot.hx, y: hot.hy } : null;
    let busy = false;
    for (const b of blocks) {
      let x = 0, y = 0, s = 1; const mine = b === held;
      if (mine) { x = near.x - held.gx - b.hx; y = near.y + top - held.gy - b.hy; s = 1 + GROWS; }
      else if (spot && b.free) {
        const dx = b.hx - spot.x, dy = b.hy - spot.y, d = Math.hypot(dx, dy) / cell, push = b === hot ? 0 : ROOM * cell * Math.exp(-((d - 0.9) ** 2) * 1.6);
        if (d > 0) { x = dx / (d * cell) * push; y = dy / (d * cell) * push * 0.4; }
        s = b === hot ? 1 + GROWS : 1;
      }
      const { k, c } = mine ? HAND : b.thrown ? LEFT : FOLLOW, to = b === hot && !leaving && b.sheet ? 1 : 0;
      for (let p = 0; p < parts; p++) {
        b.vx += ((x - b.x) * k - b.vx * c) * h; b.vy += ((y - b.y) * k - b.vy * c) * h; b.vs += ((s - b.s) * k - b.vs * c) * h;
        b.x += b.vx * h; b.y += b.vy * h; b.s += b.vs * h;
        b.vt += ((to - b.turn) * ROUND.k - b.vt * ROUND.c) * h; b.turn = clamp(b.turn + b.vt * h, 0, 1);
      }
      const there = Math.abs(x - b.x) < 0.05 && Math.abs(y - b.y) < 0.05 && Math.abs(s - b.s) < 0.0005 && Math.hypot(b.vx, b.vy) < 1 && Math.abs(b.vs) < 0.01;
      if (there) { b.x = x; b.y = y; b.s = s; b.vx = b.vy = b.vs = 0; b.thrown = false; } else busy = true;
      if (Math.abs(to - b.turn) < 0.0008 && Math.abs(b.vt) < 0.01) { b.turn = to; b.vt = 0; } else busy = true;
      if (b.free) { const set = there && x === 0 && y === 0 && s === 1 ? '' : `translate(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px) scale(${b.s.toFixed(4)})`; if (set !== b.set) b.one.style.transform = b.set = set; }
      show(b, b.turn);
    }
    if (!busy) sleep();
  }
  /** The one the hand, or the keyboard, is on. */
  function point(b) {
    if (b === hot || leaving) return;
    hot?.slot.classList.remove('is-hot'); hot = b; hot?.slot.classList.add('is-hot');
    if (hot) { airOf(hot); if (moves) { const one = hot; unpack(one).then(() => { if (one === hot) wake(); }); } }
    wake();
  }
  function airOf(b) { const { sky, bg } = b.slot.dataset; if (!b.aired) { b.aired = true; b.round.style.backgroundColor = bg; if (sky) b.round.style.backgroundImage = `url("${sky}")`; } }
  /** With a mouse and nothing else to do, the films are fetched before they are asked for, one after another. */
  async function ahead() {
    if (touch || !moves || navigator.connection?.saveData) return;
    for (const b of blocks) { if (gone || leaving) return; airOf(b); await film(b); }
  }

  // ---------------------------------------------------------------- the flights
  /** Which place in the triangle each comes out of: those nearest to their own, no two ways crossing more than they must.
   *  @param of  the triangle's blocks  @param chief  one that is to have a place it is seen whole in  @returns how far it is to each one's place, CSS px */
  function places({ at, half } = triangle, chief = null) {
    const n = blocks.length, from_ = blocks.map((_, i) => at[Math.round((i * at.length) / n) % at.length]), way = (b, p) => (b.hx - p.x) ** 2 + (b.hy - root.scrollTop - p.y) ** 2;
    for (let better = true, tries = 0; better && tries < 40; tries++) {
      better = false;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (way(blocks[i], from_[j]) + way(blocks[j], from_[i]) < way(blocks[i], from_[i]) + way(blocks[j], from_[j]) - 1) { [from_[i], from_[j]] = [from_[j], from_[i]]; better = true; }
    }
    if (chief) { const best = nearest({ at, half }, chief.hx, chief.hy - root.scrollTop), other = from_.indexOf(best); if (best && other >= 0) [from_[chief.i], from_[other]] = [from_[other], from_[chief.i]]; }
    return blocks.map((b, i) => ({ x: (from_[i].x - b.hx).toFixed(1), y: (from_[i].y - b.hy + root.scrollTop).toFixed(1) }));
  }
  /** The ways to and from the triangle that is there. */
  const ways = () => triangle && places().map(({ x, y }) => `translate(${x}px, ${y}px) scale(${(2 * triangle.half / (SHARE * cell)).toFixed(4)})`);
  let flights = [];
  const fly = (b, frames, timing) => { const a = b.one.animate(frames, { fill: 'both', ...timing }); flights.push(a); return a; };
  function arrive() {
    const from_ = ways(), order = [...blocks].sort((a, b) => a.hy - b.hy || a.hx - b.hx);
    order.forEach((b, k) => {
      // (All of them are there at once, in the triangle's stead; then they leave it one after another.)
      const start = from_?.[b.i], all = OUT.seen + k * OUT.apart + OUT.ms, a = start
        ? fly(b, [{ transform: start, opacity: 0, easing: 'linear' }, { transform: start, opacity: 1, offset: OUT.seen / all, easing: 'linear' }, { transform: start, opacity: 1, offset: (all - OUT.ms) / all, easing: OUT.ease }, { transform: 'none', opacity: 1 }], { duration: all })
        : fly(b, [{ transform: 'translate(0, 14px) scale(0.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: k * 12, easing: OUT.ease });
      a.finished.then(() => { if (leaving) return; a.cancel(); b.free = true; wake(); }, () => {});
    });
  }
  /** Where each is now, for a flight that sets out from there. */
  const standing = () => blocks.map((b) => { const { transform, opacity } = getComputedStyle(b.one); return { transform, opacity }; });
  const land = () => { flights.forEach((a) => a.cancel()); flights = []; };

  // ---------------------------------------------------------------- the way out
  /** @param at_once without the flight: the page is being left, or was come back to */
  async function close({ at_once = false } = {}) {
    if (leaving) return;
    leaving = true; held = near = null; hot?.slot.classList.remove('is-hot'); hot = null; wake();
    if (!at_once) {
      if (moves) {
        const now = standing(), to = ways(); land();
        blocks.forEach((b, i) => (to
          ? fly(b, [now[i], { transform: to[i], opacity: 1, offset: 0.86, easing: 'linear' }, { transform: to[i], opacity: 0 }], { duration: BACK.ms, delay: i * BACK.apart, easing: BACK.ease })
          : fly(b, [now[i], { transform: 'scale(0.9)', opacity: 0 }], { duration: 220, delay: i * 5, easing: 'ease-in' })));
        root.classList.remove('is-open'); root.classList.toggle('is-returning', !!to);
        if (!scene()) begin();
        await nap(to ? BACK.ms + blocks.length * BACK.apart : 340);
      } else { root.classList.remove('is-open'); if (!scene()) begin(); }
    } else if (!scene()) begin();
    finish();
  }
  function finish() {
    gone = true; clearTimeout(idle); clearTimeout(holding); sleep(); stops.abort(); land(); root.hidden = true; root.style.cursor = '';
    for (const b of blocks) { Object.assign(b, { x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0, turn: 0, vt: 0, free: false, thrown: false, set: '' }); b.one.style.transform = ''; show(b, 0); }
    root.classList.remove('is-open', 'is-returning', 'is-held', 'is-taken', 'is-there'); document.documentElement.classList.remove('is-gallery');
    others.forEach((e) => { e.inert = false; });
    open_ = null; rest(false);
    (from?.checkVisibility?.({ visibilityProperty: true }) ? from : document.getElementById('themes-button'))?.focus({ preventScroll: true });
  }
  function leave() {
    if (leaving) return;
    if (pushed) { history.back(); return; }      // popstate closes it
    const url = new URL(location.href); url.searchParams.delete('themes'); history.replaceState(history.state, '', url);
    close();
  }

  // ---------------------------------------------------------------- one is chosen
  /** The chosen theme's air as its own page first shows it (templates/home.html): the picture of it for this shape of window. */
  function stillOf({ slot: { dataset: { still, shapes } } }) { return still && still.replace('+', shapes.split(',').map((s) => s.split(' ')).find(([, widest]) => !widest || matchMedia(`(max-aspect-ratio: ${widest})`).matches)[0]); }
  /** What a theme's page needs, asked for as soon as a visitor means it. */
  function prepare(b) {
    if (b === here || b.prepared) return;
    b.prepared = true;
    for (const [rel, href, as] of [['modulepreload', b.slot.dataset.scene], ['preload', b.slot.dataset.whole ?? b.slot.dataset.near, 'image']]) if (href) document.head.append(Object.assign(document.createElement('link'), as ? { rel, as, href } : { rel, href }));
  }
  async function take(b) {
    if (leaving) return;
    const began = performance.now();
    if (b === here) { leave(); return; }
    const { theme, bg, sky, near: closer } = b.slot.dataset, W = root.clientWidth, H = root.clientHeight;
    const url = new URL(location.href); url.searchParams.delete('themes'); url.searchParams.delete('bending'); url.searchParams.set('theme', theme);
    // Back, from there, is the page this was opened on.
    const go = () => location.replace(url);
    airOf(b); b.slot.classList.add('is-hot');
    leaving = true; held = near = hot = null;
    if (!moves) { go(); return; }
    const work = document.querySelector('#rail a[aria-current="true"]')?.dataset.id, top = root.scrollTop, now = standing(); land();
    // Its own page opens on the work this one is at, and so with its triangle in this very place.
    const will = b.slot.dataset.whole && triangle && document.documentElement.classList.contains('gl') ? scene()?.blocks?.(work) : null, whole = will && Math.abs(will.width - innerWidth) < 2 && Math.abs(will.height - innerHeight) < 2 ? will : null;
    if (whole) url.hash = will.station ? work : '';
    prepare(b);
    root.classList.add('is-taken'); b.slot.classList.add('is-chosen');
    // The round of its air opens from where it is until it is the page...
    const veil = Object.assign(document.createElement('div'), { className: 'gallery__next' }), x = b.hx, y = b.hy - top, first = 0.5 * cell, reach = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 20;
    const plan = { theme, sky, bg }, place = document.createElement('div'), still = stillOf(b); place.style.backgroundImage = sky ? `url("${sky}")` : ''; veil.dataset.theme = theme; veil.style.backgroundColor = bg; veil.append(place);
    if (still) { const over = new Image(); over.alt = ''; over.src = still; over.decode().then(() => { plan.still = still; veil.append(over); over.animate({ opacity: [0, 1] }, 200); }, () => {}); }
    const brow = Object.assign(document.createElement('div'), { className: 'gallery__brow' }); brow.style.backgroundColor = bg;
    air.after(veil); root.append(brow);
    const ring = (r) => `circle(${r.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
    for (const e of [veil, brow]) e.animate({ clipPath: [ring(first), ring(reach)] }, { duration: TAKE.wave, easing: 'cubic-bezier(0.3333, 0, 0.6667, 1)', fill: 'both' });
    /** When its edge comes to what lies so far from its middle (the easing above is u * u * (3 - 2 * u), and this that the other way about). */
    const met = (d) => TAKE.wave * (0.5 - Math.sin(Math.asin(1 - 2 * clamp((d - first) / (reach - first), 0, 1)) / 3));
    let ends = TAKE.wave; const lands = [];
    if (whole) {
      // ...and each block its edge comes to turns into one of this theme's, and flies: together they are its triangle.
      const size = (2 * whole.half / (SHARE * cell)).toFixed(4), turned = `rotate(${round(theme, whole).toFixed(2)}deg)`, to = places(whole, b);
      blocks.forEach((o, i) => {
        const wait = o === b ? 0 : met(Math.hypot(o.hx - b.hx, o.hy - b.hy) - 0.4 * cell), ms = o === b ? 0 : TAKE.ms; ends = Math.max(ends, wait + ms); lands[i] = wait + ms;
        if (o === b) return;
        const own = new Image(); own.alt = ''; own.src = b.image.src; own.className = 'gallery__turned'; o.one.append(own);
        show(o, 0); flights.push(own.animate({ opacity: [0, 1] }, { duration: TAKE.turns, delay: wait, easing: 'ease-out', fill: 'both' }), o.image.animate({ opacity: [1, 0] }, { duration: TAKE.turns, delay: wait + 0.4 * TAKE.turns, fill: 'both' }));
        fly(o, [now[i], { transform: `translate(${to[i].x}px, ${to[i].y}px) scale(${size}) ${turned}`, opacity: 1 }], { duration: ms, delay: wait, easing: TAKE.ease });
      });
      fly(b, [now[b.i], { transform: `translate(${to[b.i].x}px, ${to[b.i].y}px) scale(${size}) ${turned}`, opacity: 1 }], { duration: lands[b.i] = ends, easing: TAKE.ease });
      // As it lands each takes on the face it has there: its part of the picture of them all. Then that picture, which the new page has too, stands in for them.
      const box = Object.assign(document.createElement('div'), { className: 'whole' }), all = new Image(), src = b.slot.dataset.whole; all.alt = ''; all.src = src; all.style.cssText = lie(whole.whole); box.style.opacity = 0; box.append(all); root.append(box);
      // (Unpacked from the file, which is done away from the page's own thread; from the image it would not be.)
      const bitmap = fetch(src).then((r) => r.blob()).then((blob) => createImageBitmap(blob)).catch(() => null);
      const made = await Promise.race([all.decode().then(() => true, () => false), nap(ends + 900)]);
      if (made) {
        // (One cut a picture, the first to land first, so nothing stops for it. Where several come to one place the last of them has it, and the others go.)
        const sheet = await bitmap ?? all, kept = new Set(), spot = (i) => `${(blocks[i].hx + Number(to[i].x)).toFixed(0)} ${(blocks[i].hy + Number(to[i].y)).toFixed(0)}`, timing = (i) => { const since = performance.now() - began, delay = Math.max(0, lands[i] - TAKE.sets - since); done = Math.max(done, since + delay + TAKE.sets); return { duration: TAKE.sets, delay, easing: 'ease-in-out', fill: 'both' }; };
        let done = 0;
        for (const o of [...blocks].sort((p, q) => lands[q.i] - lands[p.i])) if (!kept.has(spot(o.i))) { kept.add(spot(o.i)); o.stays = true; } else o.stays = false;
        for (const o of [...blocks].sort((p, q) => lands[p.i] - lands[q.i])) {
          if (!o.stays) { const { easing, ...rest } = timing(o.i); flights.push(o.slot.animate({ opacity: [1, 0] }, { ...rest, delay: rest.delay + TAKE.sets })); continue; }
          const cut = part(sheet, whole.whole, { x: o.hx + Number(to[o.i].x), y: o.hy - top + Number(to[o.i].y) }, whole.half, round(theme, whole));
          o.one.append(cut); flights.push(cut.animate({ opacity: [0, 1] }, timing(o.i)));
          await new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 40); });
        }
        done -= performance.now() - began;
        flights.push(box.animate({ opacity: [0, 1] }, { duration: 60, delay: done, fill: 'both' }), list.animate({ opacity: [1, 0] }, { duration: 40, delay: done + 50, fill: 'both' }));
        ends = performance.now() - began + done + 90;
        const { classList, style } = document.documentElement;
        Object.assign(plan, { whole: { src, lie: lie(whole.whole) }, classes: LAYOUT_CLASSES.filter((name) => classList.contains(name)), vars: Object.fromEntries(LAYOUT_VARS.map((name) => [name, style.getPropertyValue(name)]).filter(([, value]) => value)) });
      }
    } else {
      // (Or only it is carried over, in the middle of the window.)
      const beam = clamp(Math.min(W, H) * 0.3, 110, 250);
      fly(b, [now[b.i], { transform: `translate(${(W / 2 - b.hx).toFixed(1)}px, ${(H / 2 - b.hy + top).toFixed(1)}px) scale(${(beam / (SHARE * cell)).toFixed(4)})`, opacity: 1 }], { duration: TAKE.wave, easing: TAKE.ease });
      blocks.forEach((o, i) => { if (o !== b) fly(o, [now[i], { transform: `${now[i].transform === 'none' ? '' : now[i].transform} scale(0.8)`, opacity: 0 }], { duration: 200, delay: met(Math.hypot(o.hx - b.hx, o.hy - b.hy) - 0.5 * cell) * 0.6, easing: 'ease-in' }); });
      plan.block = { src: closer || b.image.src, wide: Math.round(beam * STILL) };
    }
    wake();
    await nap(Math.max(0, began + ends - performance.now()));
    try { if (plan.whole || plan.block) sessionStorage.setItem(CARRIED, JSON.stringify({ ...plan, at: Date.now() })); } catch { /* it is not carried over */ }
    go();
  }

  /** What the picture of a whole triangle has of the block about a point of the page, cut out (once: a clip that flies is a dear thing), standing
   *  as the block's own picture does, which is turned `deg` from it. */
  function part(all, { x, y, side, turn }, mid, half, deg) {
    const dpr = Math.min(1.5, devicePixelRatio || 1), beam = 2 * half * dpr, n = Math.ceil(PART * beam), e = Object.assign(document.createElement('canvas'), { className: 'gallery__part', width: n, height: n }), cut = e.getContext('2d');
    e.style.opacity = 0; e.style.width = e.style.height = `${(PART * SHARE * 100).toFixed(2)}%`; e.style.left = e.style.top = `${(50 - PART * SHARE * 50).toFixed(2)}%`;
    cut.translate(n / 2, n / 2);
    // (A cube as it is seen from over a corner, and a little over for what stands out from it.)
    cut.beginPath(); for (let k = 0; k < 6; k++) cut.lineTo(0.84 * beam * Math.sin(k * Math.PI / 3), -0.84 * beam * Math.cos(k * Math.PI / 3)); cut.clip();
    cut.rotate(-deg * Math.PI / 180); cut.translate((x - mid.x) * dpr, (y - mid.y) * dpr); cut.rotate(turn * Math.PI / 180);
    cut.imageSmoothingQuality = 'medium'; cut.drawImage(all, -side * dpr / 2, -side * dpr / 2, side * dpr, side * dpr);
    return e;
  }
  /** Come back to, from the theme that was chosen: as if it had not been. */
  function unmade() { root.querySelectorAll('.gallery__next, .gallery__brow, .whole, .gallery__turned, .gallery__part').forEach((e) => e.remove()); }

  // ---------------------------------------------------------------- the hand, and the keys
  const of = (e) => { const slot = e.target.closest?.('.gallery__themes li'); return slot ? blocks.find((b) => b.slot === slot) : null; };
  on(shut, 'click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); leave(); });
  on(list, 'click', (e) => {
    if (dragged && e.detail) { e.preventDefault(); dragged = false; return; }
    const b = of(e); if (!b || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); take(b);
  });
  on(root, 'pointerdown', (e) => {
    dragged = false; const b = of(e); if (!b || leaving || e.button || e.ctrlKey || e.metaKey) return;
    prepare(b);
    if (e.pointerType !== 'mouse') { airOf(b); b.slot.classList.add('is-hot'); pressed = b; clearTimeout(holding); holding = setTimeout(() => { if (pressed === b) point(b); }, HOLD); return; }
    if (moves && b.free) b.grip = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  let stirred = false;
  on(root, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse' || leaving) return;
    // (A hand that has only just pressed the button has not pointed at anything here.)
    if (!stirred && e.movementX ** 2 + e.movementY ** 2 < 2) return; stirred = true;
    near = { x: e.clientX, y: e.clientY };
    const gripped = hot?.grip;
    if (gripped && !held && Math.hypot(near.x - gripped.x, near.y - gripped.y) > DRAG) {
      held = hot; dragged = true; held.gx = gripped.x - held.hx - held.x; held.gy = gripped.y + root.scrollTop - held.hy - held.y; root.classList.add('is-held'); root.setPointerCapture(e.pointerId);
    }
    if (!held) point(of(e)); wake();
  }, { passive: true });
  const letGo = (e) => {
    for (const b of blocks) b.grip = null;
    if (e.pointerType !== 'mouse') { clearTimeout(holding); if (pressed && !leaving) { if (pressed !== hot) pressed.slot.classList.remove('is-hot'); point(null); } pressed = null; return; }
    if (!held) return;
    held.thrown = true; held = null; root.classList.remove('is-held'); wake();
  };
  on(window, 'pointerup', letGo); on(window, 'pointercancel', letGo);
  on(root, 'pointerleave', () => { if (held) return; near = null; point(null); });
  on(list, 'dragstart', (e) => e.preventDefault());
  on(list, 'contextmenu', (e) => { if (pressed) e.preventDefault(); });      // (a held finger is not asking for the link's menu)
  on(list, 'focusin', (e) => { if (e.target.matches(':focus-visible')) { near = null; point(of(e)); } });
  on(window, 'keydown', (e) => {
    if (e.key === 'Escape') leave();
    else {
      const slots = blocks.map((b) => b.slot), at = slots.findIndex((slot) => slot.contains(document.activeElement)), across = Math.max(1, slots.filter((slot) => slot.offsetTop === slots[0].offsetTop).length);
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
      if (!step) { e.stopPropagation(); return; }
      slots[at < 0 ? here.i : clamp(at + step, 0, slots.length - 1)].querySelector('a').focus();
    }
    e.preventDefault(); e.stopPropagation();   // these keys are the scene's otherwise (src/input.js)
  }, { capture: true });
  on(window, 'popstate', () => close());
  on(window, 'pageshow', (e) => { if (e.persisted) { leaving = false; unmade(); root.querySelector('.is-chosen')?.classList.remove('is-chosen'); close({ at_once: true }); } });
  on(window, 'resize', () => { fit(); wake(); });
  on(document, 'visibilitychange', () => (document.hidden ? sleep() : wake()));

  // ---------------------------------------------------------------- the way in
  rest(true);
  fit();
  if (moves) arrive();
  root.focus({ preventScroll: true });
  requestAnimationFrame(() => root.classList.add('is-open'));
  idle = setTimeout(() => { root.classList.add('is-there'); ahead(); }, 1200);
}
export const close = () => open_?.close();
