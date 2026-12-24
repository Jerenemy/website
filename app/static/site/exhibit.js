// THE EXHIBIT's motion (/me). One field of points (field/field.js) fills the dark hall; each room says what
// it should be. On the way in: the light from the homepage's door, a timelapse of everything Jeremy has
// made, then his name. After that nothing moves on its own: the visitor walks. Without WebGL 2, or with
// reduced motion, the page is the same page, still (the forms stand; the timelapse is not played).
import { createField, pointsOf } from './field/field.js';
import { REACH } from './field/forms.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)'), upright = matchMedia('(max-width: 900px) and (orientation: portrait)');
const token = (name, el = document.body) => getComputedStyle(el).getPropertyValue(name).trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const endReel = () => { root.classList.remove('is-reel'); };
clearTimeout(window.__reelGuard);

// The canvas lives in the room it draws for, reaching a window's height past it on the side the last
// form is leaving by, so the browser scrolls drawing and words as one thing. (Fixed to the window and
// moved by script it always trailed the scroll, which Safari and Firefox do not hold back for a script.)
const hall = $('.hall'), canvas = Object.assign(document.createElement('canvas'), { className: 'field' }), PAST = 1, SPARE = 0.2;
canvas.setAttribute('aria-hidden', 'true');
const view = () => hall.clientHeight;   // the window at its shortest: a phone's address bar does not change it
const fit = () => { canvas.style.height = `${Math.round(view() * (1 + PAST + SPARE))}px`; };
fit(); $('.lobby').prepend(canvas);
const field = createField(canvas, { calm, ink: token('--hall-ink'), accent: token('--accent'), unit: () => Math.min(hall.clientWidth, view()) / 2, sharpest: (w, h) => Math.max(1, Math.min(2, Math.sqrt(9e6 / (w * h)))) });
if (!field) { canvas.remove(); endReel(); $$('.room').forEach((r) => r.classList.add('is-on')); } else {
  root.classList.add('is-live');
  const rooms = $$('.room');
  // The page may already be part-way down (a slow script, or a Back): what is on screen stays.
  rooms.forEach((r) => { const b = r.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) r.classList.add('is-on'); });
  const h1 = $('.lobby h1'), photo = $('.room__photo');
  let current = null, shown = '', reeling = false, walls = 0;

  const hostOf = (el) => el.closest('.room__in, .lobby');
  let host = null;
  /** Moves the canvas into the element's room. What is drawn stays put on the screen; the new form stands in its room. */
  const enter = (el) => () => {
    const next = hostOf(el), was = canvas.getBoundingClientRect().top;
    if (next !== host) {
      const down = !host || next.getBoundingClientRect().top >= host.getBoundingClientRect().top;
      host?.closest('.room').classList.remove('has-field'); next.closest('.room').classList.add('has-field');
      host = next; canvas.style.top = `${-Math.round(view() * (down ? PAST : SPARE))}px`; next.prepend(canvas);
    }
    const now = canvas.getBoundingClientRect();
    return { by: (now.top - was) / field.unit, dy: (now.top + now.height / 2 - next.getBoundingClientRect().top - view() / 2) / field.unit };
  };
  /** Where an element is in its room, in the field's units: its middle, and the scale at which a form that reaches `wide` fits it. */
  const place = (el, k = 1, wide = 1) => () => { const r = el.getBoundingClientRect(), b = hostOf(el).getBoundingClientRect(), u = field.unit; return { x: (r.left + r.width / 2 - b.left - b.width / 2) / u, y: (view() / 2 - (r.top - b.top) - r.height / 2) / u, scale: (Math.min(r.width / wide, r.height) / 2 / u) * k }; };
  const exact = (el) => () => ({ ...place(el)(), scale: 1 });

  // ---- what each room shows
  let nameKey = 0;
  function drawName(o) {
    // Without motion there is nothing to gather: the letters stand as they are.
    if (calm) { shown = 'name'; field.alpha(0); return; }
    root.classList.add('is-drawn');
    // The points are asked for at the size the letters have now: a new size is a new word.
    shown = 'name'; return field.to(`name${nameKey}`, { points: pointsOf(h1, field), at: exact(h1), enter: enter(h1), flat: true, noise: 0.5, grain: 1.5, ...o });
  }
  let photoTimer = 0;
  function show(room) {
    if (room.dataset.name !== undefined) return void (shown !== 'name' && drawName({ span: 1.3 }));
    field.alpha(1);
    if (room.matches('[data-photo]')) {
      if (shown === 'photo' || !photo.complete || !photo.naturalWidth) { if (!photo.complete) photo.addEventListener('load', () => current === room && show(room), { once: true }); return; }
      clearTimeout(photoTimer); shown = 'photo'; photo.classList.remove('is-shown');
      field.to(`photo${nameKey}`, { points: pointsOf(photo, field, { darkGround: true }), at: exact(photo), enter: enter(photo), flat: true, span: 1.6 }).then(() => { photoTimer = setTimeout(() => current === room && photo.classList.add('is-shown'), calm ? 0 : 900); });
      return;
    }
    // A room with two things to show turns to the second half-way through.
    const forms = room.dataset.forms.split(' '), r = room.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - innerHeight), k = forms[Math.min(forms.length - 1, Math.max(0, Math.floor(p * forms.length)))];
    if (k !== shown) { shown = k; const el = $('.room__form', room); field.to(k, { at: place(el, 0.95, REACH[k]), enter: enter(el), span: 1.25 }); }
  }
  function look() {
    if (reeling) return;
    const h = innerHeight, seen = rooms.map((r) => [r, r.getBoundingClientRect()]).filter(([, b]) => b.bottom > 0 && b.top < h);
    // Of two rooms, the one in the middle of the window; one coming from behind a wall begins as soon
    // as a third of it shows, or on an upright phone its edge: a flick goes far, and the dark must not be empty.
    const near = upright.matches ? 0.9 : 0.67, mid = upright.matches ? 0.7 : 0.5;   // upright, a drawing is the top of its room
    const room = (seen.length > 1 ? seen.find(([, b]) => b.top <= h * mid && b.bottom > h * mid) : seen.find(([, b]) => b.top <= h * near && b.bottom > h * (1 - near)))?.[0];
    // Nothing is drawn behind a wall that covers the window.
    const covered = !seen.length;
    if (covered !== !!walls) { walls = covered ? 1 : 0; if (covered) field.stop(); else field.start(); }
    if (room) { if (room !== current) { current = room; } room.classList.add('is-on'); show(room); }
    rooms.forEach((r) => { if (r !== room) { const b = r.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) r.classList.remove('is-on'); } });
    // Drawn again a frame later: WebKit shows a canvas that is not being animated one drawing late.
    if (calm) { field.draw(); requestAnimationFrame(field.draw); }
  }

  // ---- the timelapse
  const reel = $('.reel'), word = $('.reel__word'), year = $('.reel__year');
  const REEL = JSON.parse(reel.dataset.reel);   // [form, word, its width in ems, year]
  async function timelapse() {
    reeling = true; let over = false;
    root.classList.add('is-reel'); root.classList.remove('is-drawn'); word.textContent = ''; year.textContent = '';
    // A finger ends it by lifting or by scrolling, never by touching down: the page under it would take the tap.
    const ends = ['wheel', 'scroll', 'touchmove', 'pointerup', 'keydown'], stop = () => { over = true; }, at = () => ({ x: 0, y: innerWidth < innerHeight ? 0.12 : 0.14, scale: 0.62 });
    ends.forEach((e) => addEventListener(e, stop, { passive: true }));
    const beat = async (ms) => { for (const t0 = performance.now(); !over && performance.now() - t0 < ms;) await wait(30); };
    // The light: a point, coming nearer.
    const t0 = performance.now(), near = () => { const t = Math.min(1, (performance.now() - t0) / 800); return { x: 0, y: 0, scale: 0.02 + 0.13 * t * t * t }; };
    field.to('light', { at: near, enter: enter(h1), span: 0.01, noise: 0 });
    field.start();
    // Forms are made while the light is on its way, one a frame, so none is made mid-beat.
    for (const [k] of REEL) { field.prepare(k); await wait(0); }
    await beat(700 - (performance.now() - t0));
    for (let i = 0; i < REEL.length && !over; i++) {
      const [k, text, em, y] = REEL[i];
      // It gathers pace, and never changes more than two and a half times a second (WCAG 2.3.1 allows three).
      const ms = Math.max(430, 680 - i * 45);
      field.to(k, { at, enter: enter(h1), span: (ms / 1000) * 0.62, noise: 0.42 });
      await beat(ms * 0.2); if (over) break;
      word.style.setProperty('--em', em); word.textContent = text; if (y) year.textContent = y.trim();
      await beat(ms * 0.8);
    }
    ends.forEach((e) => removeEventListener(e, stop));
    word.textContent = ''; year.textContent = '';
    try { sessionStorage.setItem('me:intro', '1'); } catch { /* storage may be off */ }
    reeling = false; current = null;
    drawName({ span: over ? 0.8 : 1.5, noise: 0.75 });
    setTimeout(endReel, over ? 400 : 700);
    look(); ahead();
  }

  // ---- the hand
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') field.pointer(e.clientX, e.clientY); }, { passive: true });
  // A finger on a drawing is a scroll until it has slid sideways, or rested there without the page moving.
  const SLIP = 10;
  let held = 0, grip = null, scrolled = -1e9;
  addEventListener('scroll', () => { scrolled = performance.now(); if (grip) letGo(); }, { passive: true });
  function letGo() { clearTimeout(held); grip = null; field.hold(false); }
  $$('.room__form').forEach((el) => el.addEventListener('pointerdown', (e) => {
    clearTimeout(held);
    if (e.pointerType !== 'touch') { field.hold(true); return; }
    if (!e.isPrimary || performance.now() - scrolled < 150) return;   // this touch stops a glide
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY, slid: false };
    held = setTimeout(() => field.hold(true), 350);
  }));
  addEventListener('pointermove', (e) => {
    if (!grip || e.pointerId !== grip.id) return;
    const x = Math.abs(e.clientX - grip.x), y = Math.abs(e.clientY - grip.y);
    if (!grip.slid && Math.hypot(x, y) > SLIP) { clearTimeout(held); if (x > y) grip.slid = true; }
    if (grip.slid) field.pointer(e.clientX, e.clientY);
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
  // A phone's address bar changes the window but not the hall: then there is nothing to redraw.
  const size = () => `${hall.clientWidth} ${view()}`;
  let sized = 0, was = size();
  addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => {
    if (size() !== was) { was = size(); fit(); if (host) canvas.style.top = `${-Math.round(view() * SPARE)}px`; field.resize(); nameKey++; shown = ''; }
    look();
  }, 160); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) field.stop(); else if (!walls) field.start(); });
  $('[data-replay]')?.addEventListener('click', () => { if (!reeling) { scrollTo({ top: 0 }); timelapse(); } });

  // Every room's drawing is made ahead, one at a time between frames, so none is made mid-scroll.
  function ahead() {
    const forms = [...new Set(rooms.flatMap((r) => r.dataset.forms?.split(' ') || []))], idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 120));
    (function next() { const k = forms.shift(); if (k) idle(() => { field.prepare(k); next(); }); })();
  }

  // The letters must be themselves before the points take their shape.
  const font = document.fonts ? Promise.race([document.fonts.load('800 100px "Archivo"', 'JEREMY ZAY'), wait(1500)]) : Promise.resolve();
  if (root.classList.contains('is-reel') && performance.now() < 3500 && !calm && scrollY < innerHeight / 2) font.then(timelapse);
  else { endReel(); font.then(() => { field.start(); look(); ahead(); }); }
}
