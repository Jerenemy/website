// THE EXHIBIT's motion (/me). One field of points (field/field.js) fills the dark hall; each room says what
// it should be. On the way in: the light from the homepage's door, a timelapse of everything Jeremy has
// made, then his name. After that nothing moves on its own: the visitor walks. Without WebGL 2, or with
// reduced motion, the page is the same page, still (the forms stand; the timelapse is not played).
import { createField, pointsOf } from './field/field.js';
import { REACH, STANDS } from './field/forms.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)'), upright = matchMedia('(max-width: 900px) and (orientation: portrait)');
const token = (name, el = document.body) => getComputedStyle(el).getPropertyValue(name).trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const endReel = () => { root.classList.remove('is-reel'); };
clearTimeout(window.__reelGuard);

// A drawing belongs to its room: its canvas is in there with the words, so
// the browser scrolls them as one thing and nothing has to be carried from room to room. Two canvases do
// for all of them, the odd rooms' and the even rooms', for no more than two rooms are ever on screen; each
// moves on only while it is out of sight, and its next drawing is waiting before the room comes in.
const hall = $('.hall'), rooms = $$('.room'), hostOf = (el) => el.closest('.room__in, .lobby');
const view = () => hall.clientHeight;   // the window at its shortest: a phone's address bar does not change it
function hand(host) {
  const canvas = Object.assign(document.createElement('canvas'), { className: 'field' });
  canvas.setAttribute('aria-hidden', 'true'); host.prepend(canvas);
  const field = createField(canvas, { calm, ink: token('--hall-ink'), accent: token('--accent'), behind: token('--hall-bg'), fade: true, unit: () => Math.min(hall.clientWidth, view()) / 2, sharpest: (w, h) => Math.max(1, Math.min(2, Math.sqrt(6e6 / (w * h)))) });
  if (!field) { canvas.remove(); return null; }
  return { canvas, field, room: null, on: false };
}
const first = hand(hostOf($('.lobby h1')));
if (!first) { endReel(); rooms.forEach((r) => r.classList.add('is-on')); } else {
  const field = first.field;   // the lobby's, and the timelapse's
  root.classList.add('is-live');
  const hands = [first, null], other = () => (hands[1] ||= hand(hostOf($('.room__form', rooms[1]))));
  const h1 = $('.lobby h1'), photo = $('.room__photo'), seen = new Set();
  let reeling = false;

  /** Where an element is in its room, in the field's units: its middle. */
  const place = (el) => () => { const r = el.getBoundingClientRect(), b = hostOf(el).getBoundingClientRect(), u = field.unit; return { x: (r.left + r.width / 2 - b.left - b.width / 2) / u, y: (b.top + b.height / 2 - r.top - r.height / 2) / u }; };
  /** Points taken from something on the page stand on it: at the size it has now, whatever it was when they were taken. */
  const over = (el, o) => { const was = el.getBoundingClientRect().width / field.unit, at = place(el); return { points: pointsOf(el, field, o), flat: true, at: () => ({ ...at(), scale: el.getBoundingClientRect().width / field.unit / was }) }; };

  // ---- what each room shows
  let name = null, taken = '';
  /** The name. It is on the page from the first paint, so it is never taken away to be brought back: its letters turn to points where they stand. */
  function drawName(o) {
    // Without motion there is nothing to turn: the letters stay as they are.
    if (calm) { field.alpha(0); return; }
    const wide = `${h1.offsetWidth} ${h1.offsetHeight} ${field.unit}`;
    if (wide !== taken) { taken = wide; name = { ...over(h1), grain: 1.5 }; }
    if (o) field.to('name', { ...name, ...o }); else field.stand('name', name);
    root.classList.add('is-drawn');
  }
  /** The drawing a room has at this scroll: one with two turns to the second half-way through. */
  function formOf(room) {
    if (room.dataset.name !== undefined) return 'name';
    if (room.matches('[data-photo]')) return 'photo';
    const forms = room.dataset.forms.split(' '), r = room.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - innerHeight);
    return forms[Math.min(forms.length - 1, Math.max(0, Math.floor(p * forms.length)))];
  }
  /** Puts a hand in a room, its drawing half out of the noise, or whole if it has been seen. */
  function enter(h, room) {
    h.room = room; h.key = formOf(room); hostOf($('.room__form, h1', room)).prepend(h.canvas);
    h.field.alpha(1); h.canvas.classList.remove('is-spent'); h.field.word(wordOf(room)); size(h);
    if (h.key === 'name') return drawName();
    const whole = seen.has(room), start = { t: whole ? 1 : 0.4, wait: true };
    if (h.key !== 'photo') return h.field.stand(h.key, drawing(room, h.key), start);
    if (whole) return void h.canvas.classList.add('is-spent');
    const put = () => { if (h.room === room && photo.naturalWidth) { h.field.stand('photo', { ...over(photo, { darkGround: true }), span: 1.6 }, start); look(); } };
    if (photo.complete) put(); else { h.field.stand('noise', {}, start); photo.addEventListener('load', put, { once: true }); }
  }
  const ends = document.createRange();
  /** A drawing stands round its room's word: as large as its place allows, the word at the height in it that STANDS gives. */
  const round = (word, el, key) => () => {
    const w = word.getBoundingClientRect(), r = el.getBoundingClientRect(), b = hostOf(el).getBoundingClientRect(), u = field.unit, low = STANDS[key] ?? 0.6, foot = w.top + w.height / 2;
    const scale = Math.min(r.width / 2 / (REACH[key] || 1), (foot - r.top) / (1 + low));
    // It does not stand off past the end of a short word.
    ends.selectNodeContents(word); const x = Math.min(r.left + r.width / 2, ends.getBoundingClientRect().right + scale * 0.55);
    return { x: (x - b.left - b.width / 2) / u, y: (b.top + b.height / 2 - foot + low * scale) / u, scale: scale / u };
  };
  /** The canvas at its size now. Where the words are under the drawing, not beside it, its points stop short of them. */
  function size(h) {
    const c = $('.room__copy', h.room), b = h.canvas.getBoundingClientRect(), under = c && upright.matches && wordOf(h.room);
    h.field.floor(under ? b.bottom - c.getBoundingClientRect().top : 0); h.field.resize();
  }
  const wordOf = (room) => (room.dataset.forms ? $('.room__title .huge', room) : null);
  const drawing = (room, key) => ({ at: round(wordOf(room), $('.room__form', room), key), span: 1.5 });
  function look() {
    if (reeling) return;
    const h = innerHeight, off = (b) => Math.max(b.top - h, -b.bottom, 0), at = rooms.map((r) => r.getBoundingClientRect());
    rooms.forEach((r, i) => { if (off(at[i]) === 0) r.classList.add('is-on'); });
    [0, 1].forEach((side) => {
      // The nearest room of this side; within half a window it is made ready.
      let i = side; for (let k = side; k < rooms.length; k += 2) if (off(at[k]) < off(at[i])) i = k;
      const d = off(at[i]), room = rooms[i], it = d < h / 2 ? (side ? other() : first) : hands[side];
      if (!it) return;
      if (d < h / 2 && it.room !== room) enter(it, room);
      const on = d === 0 && it.room === room && !document.hidden && !it.canvas.matches('.is-spent');
      if (on !== it.on) { it.on = on; if (on) it.field.start(); else it.field.stop(); }
      if (!on) return;
      const key = formOf(room);
      if (key !== it.key) { it.key = key; it.field.to(key, { ...drawing(room, key), span: 1.1 }); }
      // It gathers as its place comes into the window.
      if (!seen.has(room) && key !== 'name' && (key !== 'photo' || photo.naturalWidth) && $('.room__form', room).getBoundingClientRect().top < h * 0.85) {
        seen.add(room); it.field.go();
        if (key === 'photo') setTimeout(() => { photo.classList.add('is-shown'); setTimeout(() => it.room === room && it.canvas.classList.add('is-spent'), 1400); }, calm ? 0 : 1000);
      }
      // Drawn again a frame later: WebKit shows a canvas that is not being animated one drawing late.
      if (calm) { it.field.draw(); requestAnimationFrame(it.field.draw); }
    });
  }

  // ---- the timelapse
  const reel = $('.reel'), word = $('.reel__word'), year = $('.reel__year');
  const REEL = JSON.parse(reel.dataset.reel);   // [form, word, its width in ems, year]
  async function timelapse() {
    reeling = true; let over = false; first.room = rooms[0]; first.key = 'name';
    root.classList.add('is-reel'); root.classList.remove('is-drawn'); word.textContent = ''; year.textContent = '';
    // A finger ends it by lifting or by scrolling, never by touching down: the page under it would take the tap.
    const ends = ['wheel', 'scroll', 'touchmove', 'pointerup', 'keydown'], stop = () => { over = true; }, at = (k) => () => { const u = field.unit, w = word.getBoundingClientRect(), low = STANDS[k] ?? 0.6, top = innerHeight * 0.1, foot = w.top + w.height / 2, scale = Math.min((innerWidth * 0.46) / (REACH[k] || 1), (foot - top) / (1 + low)); return { x: 0, y: (view() / 2 - foot + low * scale) / u, scale: scale / u }; };
    ends.forEach((e) => addEventListener(e, stop, { passive: true }));
    const beat = async (ms) => { for (const t0 = performance.now(); !over && performance.now() - t0 < ms;) await wait(30); };
    // The light: a point, coming nearer.
    const t0 = performance.now(), near = () => { const t = Math.min(1, (performance.now() - t0) / 800); return { x: 0, y: 0, scale: 0.02 + 0.13 * t * t * t }; };
    field.stand('light', { at: near, noise: 0 });
    first.on = true; field.start();
    // Forms are made while the light is on its way, one a frame, so none is made mid-beat.
    for (const [k] of REEL) { field.prepare(k); await wait(0); }
    await beat(700 - (performance.now() - t0));
    for (let i = 0; i < REEL.length && !over; i++) {
      const [k, text, em, y] = REEL[i];
      // It gathers pace, and never changes more than two and a half times a second (WCAG 2.3.1 allows three).
      const ms = Math.max(430, 680 - i * 45);
      field.to(k, { at: at(k), span: (ms / 1000) * 0.62, noise: 0.42 });
      await beat(ms * 0.2); if (over) break;
      word.style.setProperty('--em', em); word.textContent = text; field.word(word); if (y) year.textContent = y.trim();
      await beat(ms * 0.8);
    }
    ends.forEach((e) => removeEventListener(e, stop));
    word.textContent = ''; year.textContent = ''; field.word(null);
    try { sessionStorage.setItem('me:intro', '1'); } catch { /* storage may be off */ }
    reeling = false;
    drawName({ span: over ? 0.8 : 1.5, noise: 0.75 });
    setTimeout(endReel, over ? 400 : 700);
    look(); ahead();
  }

  // ---- the hand
  const live = () => hands.filter((h) => h?.on), point = (e) => live().forEach((h) => h.field.pointer(e.clientX, e.clientY)), hold = (on) => hands.forEach((h) => h?.field.hold(on && h.on));
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') point(e); }, { passive: true });
  // A finger on a drawing is a scroll until it has slid sideways, or rested there without the page moving.
  const SLIP = 10;
  let held = 0, grip = null, scrolled = -1e9;
  addEventListener('scroll', () => { scrolled = performance.now(); if (grip) letGo(); }, { passive: true });
  function letGo() { clearTimeout(held); grip = null; hold(false); }
  $$('.room__form').forEach((el) => el.addEventListener('pointerdown', (e) => {
    clearTimeout(held);
    if (e.pointerType !== 'touch') { hold(true); return; }
    if (!e.isPrimary || performance.now() - scrolled < 150) return;   // this touch stops a glide
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY, slid: false };
    held = setTimeout(() => hold(true), 350);
  }));
  addEventListener('pointermove', (e) => {
    if (!grip || e.pointerId !== grip.id) return;
    const x = Math.abs(e.clientX - grip.x), y = Math.abs(e.clientY - grip.y);
    if (!grip.slid && Math.hypot(x, y) > SLIP) { clearTimeout(held); if (x > y) grip.slid = true; }
    if (grip.slid) point(e);
  }, { passive: true });
  ['pointerup', 'pointercancel', 'blur'].forEach((e) => addEventListener(e, letGo));

  // ---- the smaller works: a second, lighter field that shows the row in hand
  const see = $('.also__see canvas'), rows = $$('.also [data-form]');
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const f = createField(see, { count: 22000, calm, ink: token('--ink'), accent: token('--accent') });
    if (!f) return;
    const at = () => ({ x: 0, y: 0, scale: 0.86 }), pick = (row) => { if (f.key !== row.dataset.form) f.to(row.dataset.form, { at, span: 0.8 }); };
    pick(rows[0]);
    rows.forEach((row) => { row.addEventListener('focusin', () => pick(row)); row.addEventListener('pointerenter', (ev) => { if (ev.pointerType !== 'touch') pick(row); }); });
    // On a narrow screen the list is a rail to swipe: the work at its left edge is the one drawn.
    const rail = rows[0].closest('ol'); let due = 0;
    rail.addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; const left = rail.getBoundingClientRect().left, d = rows.map((el) => Math.abs(el.getBoundingClientRect().left - left)); pick(rows[d.indexOf(Math.min(...d))]); }); }, { passive: true });
    // On a wide one without a hover, the row nearest the middle of the window is the one in hand.
    let owed = 0;
    if (matchMedia('(hover: none)').matches) addEventListener('scroll', () => { if (narrow.matches) return; owed ||= requestAnimationFrame(() => { owed = 0; const d = rows.map((el) => Math.abs(el.getBoundingClientRect().top - innerHeight * 0.62)); pick(rows[d.indexOf(Math.min(...d))]); }); }, { passive: true });
    see.addEventListener('pointermove', (ev) => f.pointer(ev.clientX, ev.clientY));
    new IntersectionObserver(([v]) => (v.isIntersecting ? f.start() : f.stop())).observe(see);
    addEventListener('resize', f.resize);
  }, { rootMargin: '30% 0px' }).observe($('.also'));

  // ---- the walk
  let asked = 0;
  addEventListener('scroll', () => { asked ||= requestAnimationFrame(() => { asked = 0; look(); }); }, { passive: true });
  // A new size: every drawing stands where its place is now, in the same frame. A name or a photograph is
  // drawn out with what it covers, and its points are taken again once the size has settled.
  let settled = 0;
  new ResizeObserver(() => hands.forEach((h) => h?.room && size(h))).observe(hall);
  addEventListener('resize', () => { clearTimeout(settled); settled = setTimeout(() => { if (first.key === 'name' && !reeling && !field.busy) drawName(); }, 200); look(); });
  document.addEventListener('visibilitychange', () => { if (reeling) { if (document.hidden) field.stop(); else field.start(); } else look(); });
  $('[data-replay]')?.addEventListener('click', () => { if (!reeling) { scrollTo({ top: 0 }); timelapse(); } });

  // Every room's drawing is made ahead, one at a time between frames, so none is made mid-scroll.
  function ahead() {
    const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 120));
    const jobs = [other, ...rooms.flatMap((r, i) => (r.dataset.forms?.split(' ') || []).map((k) => () => (i % 2 ? other() : first)?.field.prepare(k)))];
    (function next() { const job = jobs.shift(); if (job) idle(() => { job(); next(); }); })();
  }

  // The letters must be themselves before the points take their shape.
  const font = document.fonts ? Promise.race([document.fonts.load('800 100px "Archivo"', 'JEREMY ZAY'), wait(1500)]) : Promise.resolve();
  if (root.classList.contains('is-reel') && performance.now() < 3500 && !calm && scrollY < innerHeight / 2) font.then(timelapse);
  else { endReel(); font.then(() => { look(); ahead(); }); }
}
