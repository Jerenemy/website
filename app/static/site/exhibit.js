// THE EXHIBIT's motion (/me). One field of points (field/field.js) fills the dark hall; each room says what
// it should be. On the way in: the light from the homepage's door, a timelapse of everything Jeremy has
// made, then his name. After that nothing moves on its own: the visitor walks. Without WebGL 2, or with
// reduced motion, the page is the same page, still (the forms stand; the timelapse is not played).
import { createField, pointsOf } from './field/field.js';
import { REACH } from './field/forms.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const token = (name, el = document.body) => getComputedStyle(el).getPropertyValue(name).trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const endReel = () => { root.classList.remove('is-reel'); };
clearTimeout(window.__reelGuard);

const field = createField($('.hall canvas'), { calm, ink: token('--hall-ink'), accent: token('--accent') });
if (!field) { endReel(); $$('.room').forEach((r) => r.classList.add('is-on')); } else {
  root.classList.add('is-live');
  const rooms = $$('.room'), h1 = $('.lobby h1'), photo = $('.room__photo');
  let current = null, shown = '', reeling = false, walls = 0;

  /** Where an element is, in the field's units: its middle, and the scale at which a form that reaches `wide` fits it. */
  const place = (el, k = 1, wide = 1) => () => { const r = el.getBoundingClientRect(), u = field.unit; return { x: (r.left + r.width / 2 - innerWidth / 2) / u, y: (innerHeight / 2 - r.top - r.height / 2) / u, scale: (Math.min(r.width / wide, r.height) / 2 / u) * k }; };
  const exact = (el) => () => ({ ...place(el)(), scale: 1 });

  // ---- what each room shows
  let nameKey = 0;
  function drawName(o) {
    root.classList.add('is-drawn');
    // The points are asked for at the size the letters have now: a new size is a new word.
    shown = 'name'; return field.to(`name${nameKey}`, { points: pointsOf(h1, field), at: exact(h1), flat: true, noise: 0.5, grain: 1.5, ...o });
  }
  let photoTimer = 0;
  function show(room) {
    if (room.dataset.name !== undefined) return void (shown !== 'name' && drawName({ span: 1.3 }));
    clearTimeout(photoTimer);
    const at = room.matches('[data-photo]');
    if (at) {
      if (shown === 'photo' || !photo.complete || !photo.naturalWidth) { if (!photo.complete) photo.addEventListener('load', () => current === room && show(room), { once: true }); return; }
      shown = 'photo'; photo.classList.remove('is-shown');
      field.to(`photo${nameKey}`, { points: pointsOf(photo, field, { darkGround: true }), at: exact(photo), flat: true, span: 1.6 }).then(() => { photoTimer = setTimeout(() => current === room && photo.classList.add('is-shown'), calm ? 0 : 900); });
      return;
    }
    // A room with two things to show turns to the second half-way through.
    const forms = room.dataset.forms.split(' '), r = room.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - innerHeight), k = forms[Math.min(forms.length - 1, Math.max(0, Math.floor(p * forms.length)))];
    if (k !== shown) { shown = k; field.to(k, { at: place($('.room__form', room), 0.95, REACH[k]), span: 1.25 }); }
  }
  function look() {
    if (reeling) return;
    const mid = innerHeight / 2, room = rooms.find((r) => { const b = r.getBoundingClientRect(); return b.top <= mid && b.bottom > mid; });
    // Nothing is drawn behind a wall that covers the window.
    const covered = !rooms.some((r) => { const b = r.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; });
    if (covered !== !!walls) { walls = covered ? 1 : 0; if (covered) field.stop(); else field.start(); }
    if (room) { if (room !== current) { current = room; } room.classList.add('is-on'); show(room); }
    rooms.forEach((r) => { if (r !== room) { const b = r.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) r.classList.remove('is-on'); } });
    if (calm) field.draw();
  }

  // ---- the timelapse
  const reel = $('.reel'), word = $('.reel__word'), year = $('.reel__year');
  const REEL = JSON.parse(reel.dataset.reel);   // [form, word, its width in ems, year]
  async function timelapse() {
    reeling = true; let over = false;
    root.classList.add('is-reel'); root.classList.remove('is-drawn'); word.textContent = ''; year.textContent = '';
    const ends = ['wheel', 'touchstart', 'pointerdown', 'keydown'], stop = () => { over = true; }, at = () => ({ x: 0, y: innerWidth < innerHeight ? 0.12 : 0.14, scale: 0.62 });
    ends.forEach((e) => addEventListener(e, stop, { passive: true }));
    const beat = async (ms) => { for (const t0 = performance.now(); !over && performance.now() - t0 < ms;) await wait(30); };
    // The light: a point, coming nearer.
    const t0 = performance.now(), near = () => { const t = Math.min(1, (performance.now() - t0) / 1500); return { x: 0, y: 0, scale: 0.02 + 0.13 * t * t * t }; };
    field.to('light', { at: near, span: 0.01, noise: 0 });
    field.start();
    // Forms are made while the light is on its way, one a frame, so none is made mid-beat.
    for (const [k] of REEL) { field.prepare(k); await wait(0); }
    await beat(1350 - (performance.now() - t0));
    for (let i = 0; i < REEL.length && !over; i++) {
      const [k, text, em, y] = REEL[i];
      // It gathers pace, and never changes more than two and a half times a second (WCAG 2.3.1 allows three).
      const ms = Math.max(440, 820 - i * 55);
      field.to(k, { at, span: (ms / 1000) * 0.62, noise: 0.42 });
      await beat(ms * 0.2); if (over) break;
      word.style.setProperty('--em', em); word.textContent = text; if (y) year.textContent = y.trim();
      await beat(ms * 0.8);
    }
    ends.forEach((e) => removeEventListener(e, stop));
    word.textContent = ''; year.textContent = '';
    try { sessionStorage.setItem('me:reel', '1'); } catch { /* storage may be off */ }
    reeling = false; current = null;
    drawName({ span: over ? 0.8 : 1.5, noise: 0.75 });
    setTimeout(endReel, over ? 150 : 700);
    look();
  }

  // ---- the hand
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') field.pointer(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', (e) => field.pointer(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  $$('.room__form').forEach((el) => el.addEventListener('pointerdown', () => field.hold(true)));
  ['pointerup', 'pointercancel', 'blur'].forEach((e) => addEventListener(e, () => field.hold(false)));

  // ---- the smaller works: a second, lighter field that shows the row in hand
  const see = $('.also__see canvas'), rows = $$('.also [data-form]');
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const f = createField(see, { count: 22000, calm, ink: token('--ink'), accent: token('--accent') });
    if (!f) return;
    const at = () => ({ x: 0, y: 0, scale: 0.86 }), pick = (row) => { if (f.key !== row.dataset.form) f.to(row.dataset.form, { at, span: 0.8 }); };
    pick(rows[0]);
    rows.forEach((row) => ['pointerenter', 'focusin'].forEach((ev) => row.addEventListener(ev, () => pick(row))));
    // A finger has no hover: the row nearest the middle of the window is the one in hand.
    if (matchMedia('(hover: none)').matches) addEventListener('scroll', () => pick(rows.reduce((a, b) => { const d = (el) => Math.abs(el.getBoundingClientRect().top - innerHeight * 0.62); return d(b) < d(a) ? b : a; })), { passive: true });
    see.addEventListener('pointermove', (ev) => f.pointer(ev.clientX, ev.clientY));
    new IntersectionObserver(([v]) => (v.isIntersecting ? f.start() : f.stop())).observe(see);
    addEventListener('resize', f.resize);
  }, { rootMargin: '30% 0px' }).observe($('.also'));

  // ---- the walk
  let asked = 0;
  addEventListener('scroll', () => { asked ||= requestAnimationFrame(() => { asked = 0; look(); }); }, { passive: true });
  let sized = 0, width = innerWidth;
  addEventListener('resize', () => { field.resize(); clearTimeout(sized); sized = setTimeout(() => { if (innerWidth !== width || !calm) { width = innerWidth; nameKey++; if (shown === 'name' || shown === 'photo') shown = ''; } look(); }, 160); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) field.stop(); else if (!walls) field.start(); });
  $('[data-replay]')?.addEventListener('click', () => { if (!reeling) { scrollTo({ top: 0 }); timelapse(); } });

  // The letters must be themselves before the points take their shape.
  const font = document.fonts ? Promise.race([document.fonts.load('800 100px "Archivo"', 'JEREMY ZAY'), wait(1500)]) : Promise.resolve();
  if (root.classList.contains('is-reel') && !calm && scrollY < innerHeight / 2) font.then(timelapse);
  else { endReel(); font.then(() => { field.start(); look(); }); }
}
