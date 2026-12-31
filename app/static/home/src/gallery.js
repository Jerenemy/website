// Every theme at once, over the homepage (#gallery, templates/partials/_gallery.html): the triangle comes apart, and each of
// its blocks flies to a place of its own as a block of another theme. They are bodies, as /apps' are (static/site/works/
// bodies.js moves them, cubes.js draws them): brush one and it spins, throw one and it knocks the others about. The air is
// that of the one pointed at. A press takes the site there: the block comes to the visitor, and its page opens behind it.
// Closed, they fly back and are the triangle again.
//
// The scene sleeps meanwhile. No theme's shaders are built for this: a block is three small pictures of the theme's own
// (design/homepage-demo/tools/theme-cubes.mjs), all on one shader, which is what a phone can do at once. One unit is one CSS
// pixel; x right, y up, z to the reader.
import { V, Q } from '../../site/works/turn.js';
import { cubeDrawer } from '../../site/works/cubes.js';
import { body, clamp, createBodies } from '../../site/works/bodies.js';

const SQUARE = 8;             // how square the blocks are (cubes.js n)
const SHARE = 0.295;          // half a block, as a share of its place
const APART = 0.028;          // s between one block leaving the triangle and the next
const BACK = 0.62;            // s they are given to be the triangle again
const TAKEN = 0.72;           // s from a press to the new page
const LOOKS = 90;             // ms a block is pointed at before the air is its own
const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)').matches;

// How each theme's block shines: roughness, its lacquer and that one's roughness, and how far it is lit from inside.
const MATTE = [0.75, 0.12, 0.5], LOOK = {
  void: [0.8, 0.1, 0.5, 0.25], chalk: [0.9, 0, 0.5], wood: [0.6, 0.25, 0.35], minecraft: [0.95, 0, 0.5], ukiyo: MATTE, worlds: [0.8, 0.2, 0.4],
  jelly: [0.2, 1, 0.05, 0.3], glass: [0.3, 0.9, 0.08, 0.45], lantern: [0.7, 0.15, 0.4, 0.5], lego: [0.3, 0.9, 0.12], porcelain: [0.25, 1, 0.05], elements: [0.3, 0.9, 0.08, 0.15], spirit: [0.45, 0.5, 0.2, 0.35],
};

const root = document.getElementById('gallery'), list = root.querySelector('.gallery__themes'), air = root.querySelector('.gallery__sky'), shut = document.getElementById('gallery-close');
const slots = [...list.children];
const picture = (src) => { const image = new Image(); image.decoding = 'async'; image.src = src; return image; };

// ---------------------------------------------------------------- made once, on the way here
let made = null;
/** The blocks' pictures and their shader: begun when the visitor reaches for the themes, so that they are there when asked for. */
export function warm() {
  made ??= (async () => {
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
    const cubes = slots.filter((slot) => slot.dataset.faces).map((slot, i) => Object.assign(
      body(i, new Q().euler(0.44 + 0.05 * Math.sin(i * 2.1), -0.62 + 0.10 * Math.sin(i * 1.7 + 1), 0.03 * Math.sin(i * 3))),
      { slot, link: slot.querySelector('a'), stage: slot.querySelector('.gallery__block'), faces: picture(slot.dataset.faces) }));
    for (const c of cubes) { const [rough, coat, coatRough, glow = 0] = LOOK[c.slot.dataset.theme] ?? MATTE; c.look = [0, rough, coat, coatRough]; c.glow = glow; c.seen = true; c.wait = 0; c.born = 1; }
    const drawer = await cubeDrawer(canvas, { light: true, cells: touch ? 20 : 30, n: SQUARE, sides: 3 });
    if (!drawer) return null;
    const flat = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), on = flat.getContext('2d'); on.fillStyle = 'rgb(128 128 128)'; on.fillRect(0, 0, 1, 1);
    const relief = drawer.picture(flat, false);
    await Promise.all(cubes.map(async (c) => { try { await c.faces.decode(); c.icon = drawer.picture(c.faces, true); c.relief = relief; c.ready = true; } catch { /* its icon stays */ } }));
    return { canvas, drawer, cubes: cubes.filter((c) => c.ready) };
  })().catch((err) => { console.error('the themes could not be drawn', err); return null; });
  return made;
}

// ---------------------------------------------------------------- the air
let shown = '', turning = 0;
function breathe(slot) {
  if (!slot || slot.dataset.theme === shown) return;
  const { theme, sky, bg, ink } = slot.dataset; shown = theme;
  root.style.setProperty('--sky-bg', bg); root.style.setProperty('--sky-ink', ink);
  let next = [...air.children].find((image) => image.dataset.of === theme);
  if (!next && sky) { next = picture(sky); next.alt = ''; next.dataset.of = theme; air.append(next); }
  const turn = () => { if (shown !== theme) return; for (const image of air.children) image.classList.toggle('is-on', image === next); };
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
  const before = root.hidden ? scene?.blocks?.() : null, button = from?.getBoundingClientRect();
  let W = 1, H = 1, deep = 1, stirred = false, field = null, set = null, frame = 0, then = 0, leaving = false, asleep = false;
  open_ = { close };
  root.classList.toggle('is-away', root.hidden); root.classList.remove('is-flying'); root.hidden = false; root.scrollTop = 0;
  others.forEach((e) => { e.inert = true; });
  document.documentElement.classList.add('is-gallery');
  breathe(here);
  fit();

  /** As many to a row as lets them be largest and still all be seen. */
  function fit() {
    W = root.clientWidth; H = root.clientHeight;
    const n = slots.length, room = { w: Math.min(W - 24, 1320), h: H - 92 };
    let best = { cell: 0, cols: 3 };
    for (let cols = 2; cols <= n; cols++) { const cell = Math.min(room.w / cols, room.h / Math.ceil(n / cols) - 20, 230); if (cell > best.cell + 0.5) best = { cell, cols }; }
    list.style.setProperty('--cell', `${Math.floor(Math.max(92, best.cell))}px`); list.style.setProperty('--cols', best.cols);
  }
  function size() {
    if (!field) return;
    fit();
    deep = set.drawer.size(W, H, Math.min(devicePixelRatio || 1, 2, Math.sqrt((touch ? 1.6e6 : 5e6) / (W * H))));
    field.size(W, H, deep);
    if (leaving) return;
    for (const c of set.cubes) {
      const r = c.stage.getBoundingClientRect(), x = r.left + r.width / 2 - W / 2, y = H / 2 - r.top - r.height / 2;
      c.at.x += x - c.home.x; c.at.y += y - c.home.y; c.home.set(x, y, 0); c.goal = r.width * SHARE;
    }
    draw();
  }
  const pageOf = (e) => new V(e.clientX - W / 2, H / 2 - e.clientY, 0);
  const draw = () => set.drawer.draw(set.cubes.filter((c) => Math.abs(c.at.y) < H).map((c) => field.place(c, 0.32)));
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - then) / 1000); then = now;
    for (const c of set.cubes) if (!(c.still > 0)) c.full += (c.goal - c.full) * (1 - Math.exp(-dt * (c.quick ?? 4)));
    const parts = Math.max(1, Math.ceil(dt / 0.009)); for (let k = 0; k < parts; k++) field.step(dt / parts);
    draw();
  }
  const wake = () => { if (!frame && field && !document.hidden && !calm.matches) { then = performance.now(); frame = requestAnimationFrame(tick); } };
  const sleep = () => { cancelAnimationFrame(frame); frame = 0; };
  const rest = (on_) => { if (!scene || on_ === asleep) return; asleep = on_; if (on_) scene.putAway(); else scene.bringBack(document.querySelector('#rail a[aria-current="true"]')?.dataset.id); };

  /** Where each block of the gallery stands in the triangle: every so many of its blocks, all the way round. */
  function placesInTriangle() {
    const at = before?.at, n = set.cubes.length;
    if (!at) { const x = button?.width ? button.left + button.width / 2 : W / 2, y = button?.width ? button.top + button.height / 2 : H / 2; return { half: 3, at: set.cubes.map((_, i) => new V(x - W / 2 + Math.cos(i) * 9, H / 2 - y + Math.sin(i) * 9, 0)) }; }
    return { half: before.half, at: set.cubes.map((_, i) => { const p = at[Math.round((i * at.length) / n) % at.length]; return new V(p.x - W / 2, H / 2 - p.y, 0); }) };
  }

  // ---------------------------------------------------------------- the way out
  /** @param at_once without the flight: the page is being left, or was come back to */
  async function close({ at_once = false } = {}) {
    if (leaving) return;
    leaving = true; clearTimeout(turning); breathe(here);
    root.classList.add('is-flying');
    const live = scene && document.documentElement.classList.contains('gl');
    if (field && !calm.matches && !at_once) {
      const { half, at } = placesInTriangle();
      field.letGo(); field.walls = field.knocks = false; field.home = 58; field.homeDamp = 11;
      set.cubes.forEach((c, i) => { c.home.copy(at[i]); c.goal = half; c.quick = 9; c.rest = new Q().euler(0.615, -Math.PI / 4, 0); c.still = i * 0.012; });
      wake();
      await new Promise((r) => setTimeout(r, BACK * 500)); if (live) rest(false);
      await new Promise((r) => setTimeout(r, BACK * 500));
    } else if (live) rest(false);
    root.classList.add('is-away');
    if (!at_once) await new Promise((r) => setTimeout(r, calm.matches ? 0 : 300));
    finish();
  }
  function finish() {
    sleep(); stops.abort(); set?.canvas.remove(); root.hidden = true;
    root.classList.remove('is-away', 'is-flying', 'is-live', 'is-held'); document.documentElement.classList.remove('is-gallery');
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
    const c = set?.cubes.find((one) => one.slot === slot);
    if (!c || calm.matches) { go(); return; }
    root.classList.add('is-flying');
    field.letGo(); field.walls = false;
    for (const other of set.cubes) if (other !== c) {
      const away = other.at.clone().sub(c.at); away.z = 0; if (away.length < 1) away.set(1, 0, 0); away.unit();
      other.home.copy(other.at).add(away, W + H); other.v.add(away, 900); other.w.add(new V(-away.y, away.x, 0.3), 5);
    }
    c.home.set(0, 0, 0); c.goal = Math.min(W, H) * 0.23; c.quick = 5; c.w.y += 7; field.home = 30; field.homeDamp = 7;
    wake();
    setTimeout(go, TAKEN * 1000);
  }

  on(shut, 'click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); leave(); });
  on(list, 'click', (e) => {
    if (field?.dragged && e.detail) { e.preventDefault(); field.dragged = false; return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    // A block may be away from its place when it is pressed.
    const slot = (e.detail && !calm.matches && field?.under(pageOf(e))?.c.slot) || e.target.closest('li');
    if (slot) { e.preventDefault(); take(slot); }
  });
  on(root, 'pointerdown', (e) => { if (field && !leaving && !(e.button || calm.matches || e.ctrlKey || e.metaKey || shut.contains(e.target))) field.down(e, pageOf(e)); });
  // (A hand that has only just pressed the button has not pointed at anything here.)
  on(window, 'pointermove', (e) => { if (!stirred && e.movementX ** 2 + e.movementY ** 2 < 5) return; stirred = true; if (field && !leaving && e.isPrimary && (field.held || e.pointerType === 'mouse')) field.moved(e, pageOf(e)); }, { passive: true });
  on(window, 'pointerup', (e) => field?.up(e)); on(window, 'pointercancel', (e) => field?.up(e));
  on(list, 'dragstart', (e) => e.preventDefault());
  on(document.documentElement, 'pointerleave', () => field?.left());
  // Touched, a wall that all fits is for throwing, not for scrolling.
  on(root, 'touchmove', (e) => { if (e.cancelable && field?.held && (field.dragged || root.scrollHeight <= root.clientHeight + 1)) e.preventDefault(); }, { passive: false });
  on(list, 'pointerover', (e) => { if (stirred && e.pointerType === 'mouse' && !field?.held) lookAt(e.target.closest('li')); });
  on(list, 'focusin', (e) => { const slot = e.target.closest('li'); if (!e.target.matches(':focus-visible')) return; lookAt(slot); const c = set?.cubes.find((one) => one.slot === slot); if (c && !calm.matches) field.nod(c); });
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
  set = await warm();
  if (leaving) return;
  if (set) {
    field = createBodies({
      cubes: set.cubes, n: SQUARE, wake: () => wake(), held: (on_) => root.classList.toggle('is-held', on_), out: (c) => c.slot.classList.add('is-out'),
      over: (c) => { root.style.cursor = c ? 'grab' : ''; for (const one of set.cubes) one.slot.classList.toggle('is-hot', one === c); if (c) lookAt(c.slot); },
    });
    root.append(set.canvas); root.classList.add('is-live');
    size();
    const { half, at } = placesInTriangle();
    set.cubes.forEach((c, i) => {
      c.slot.classList.add('is-out');
      c.quick = undefined; c.v.set(0, 0, 0); c.dent = c.dentV = 0; c.rest = new Q().euler(0.44 + 0.05 * Math.sin(i * 2.1), -0.62 + 0.10 * Math.sin(i * 1.7 + 1), 0.03 * Math.sin(i * 3));
      if (calm.matches) { c.full = c.goal; field.stand(c); return; }
      c.at.copy(at[i]); c.q.euler(0.615, -Math.PI / 4, 0); c.w.set(3 * Math.sin(i * 1.9), 6 + 2 * Math.cos(i), 2 * Math.sin(i)); c.full = half; c.still = 0.12 + i * APART;
    });
    draw(); wake();
    set.canvas.addEventListener('webglcontextlost', () => { sleep(); field = null; made = null; root.classList.remove('is-live'); set.canvas.remove(); }, { signal: stops.signal });
  }
  requestAnimationFrame(() => root.classList.remove('is-away'));
  here.querySelector('a').focus({ preventScroll: true });
  setTimeout(() => { if (!leaving && scene && document.documentElement.classList.contains('gl')) rest(true); }, 350);
}
export const close = () => open_?.close();
