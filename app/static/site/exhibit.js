// THE EXHIBIT's motion (/me). One field of points (field/field.js) fills the dark hall; each room says what
// it should be. The hall never moves: a drawing stands where its room comes to rest, and the scroll only
// chooses which one (exhibit.css, .is-pinned), so nothing here has to keep up with the scroll. Replay
// plays a timelapse of everything Jeremy has made. Without WebGL 2 the page is the same page, still; with
// reduced motion the forms simply stand.
import { createField, pointsOf } from './field/field.js';
import { REACH } from './field/forms.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const token = (name, el = document.body) => getComputedStyle(el).getPropertyValue(name).trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 120));

const field = createField($('.hall canvas'), { calm, ink: token('--hall-ink'), accent: token('--accent') });
if (!field) { root.classList.remove('is-pinned'); $$('.room').forEach((r) => r.classList.add('is-on')); } else {
  root.classList.add('is-live');
  const rooms = $$('.room'), h1 = $('.lobby h1'), photo = $('.room__photo'), hall = $('.hall canvas'), main = $('#main');
  const tall = matchMedia('(min-height: 620px), (min-height: 481px) and (orientation: portrait)');   // exhibit.css pins the rooms in these windows only
  let current = null, shown = '', reeling = false, drawing = false;

  // ---- where things are. Measured when the layout changes, never while scrolling.
  let plan = [], walls = [], spots = new Map();
  function measure() {
    const foot = [...main.parentElement.children].slice([...main.parentElement.children].indexOf(main) + 1).reduce((h, el) => h + el.offsetHeight, 0);
    root.style.setProperty('--foot', `${foot}px`);
    const y = scrollY, top = (el) => el.getBoundingClientRect().top + y, px = (el, name) => (tall.matches ? { lead: el.previousElementSibling?.matches('.wall') ? pinned(el) : 0, tail: el.matches('[data-photo]') ? foot : el.matches('.room--last') ? pinned(el) : 0 }[name] : 0);
    plan = rooms.map((el) => ({ el, top: top(el), height: el.offsetHeight, view: pinned(el), lead: px(el, 'lead'), tail: px(el, 'tail') }));
    // Walls that touch are one wall.
    walls = $$('.wall').map((el) => [top(el), top(el) + el.offsetHeight]).reduce((all, w) => { const l = all[all.length - 1]; if (l && w[0] <= l[1] + 1) l[1] = w[1]; else all.push(w); return all; }, []);
    spots.clear();
  }
  const pinned = (room) => room.firstElementChild.offsetHeight;

  /** Where an element rests in the hall, in the field's units: its middle, and the scale at which a form that reaches `wide` fits it. */
  function spot(el) {
    if (!spots.has(el)) {
      const r = el.getBoundingClientRect(), pin = el.closest('.room').firstElementChild.getBoundingClientRect(), W = hall.clientWidth, H = hall.clientHeight, u = field.unit;
      // In a short window the words scroll past the drawing, which stands in the middle of the window.
      const mid = tall.matches ? r.top - pin.top + r.height / 2 : innerHeight / 2, h = tall.matches ? r.height : innerHeight * 0.8;
      spots.set(el, { x: (r.left + r.width / 2 - W / 2) / u, y: (H / 2 - mid) / u, w: r.width / 2 / u, h: h / 2 / u });
    }
    return spots.get(el);
  }
  const place = (el, k, wide) => () => { const s = spot(el); return { x: s.x, y: s.y, scale: Math.min(s.w / wide, s.h) * k }; };
  const exact = (el) => () => { const s = spot(el); return { x: s.x, y: s.y, scale: 1 }; };

  // ---- what each room shows
  let nameKey = 0;
  function drawName(o) {
    shown = 'name';
    // A short window scrolls its words, so there they stay letters.
    if (!tall.matches) { root.classList.remove('is-drawn'); field.alpha(0); return; }
    // The points are asked for at the size the letters have now: a new size is a new word. The letters
    // can be read until the points stand in their place.
    field.to(`name${nameKey}`, { points: pointsOf(h1, field), at: exact(h1), flat: true, noise: 0.5, grain: 1.5, ...o }).then(() => tall.matches && root.classList.add('is-drawn'));
  }
  let photoTimer = 0;
  function show({ el: room, top, height, view, lead, tail }, y) {
    if (room.dataset.name !== undefined) return void (shown !== 'name' && (field.alpha(1), drawName({ span: 1.3 })));
    clearTimeout(photoTimer);
    if (room.matches('[data-photo]')) {
      if (!photo.complete || !photo.naturalWidth) { if (!photo.complete) photo.addEventListener('load', () => current === room && look(), { once: true }); return; }
      if (shown === 'photo') return void photo.classList.add('is-shown');
      shown = 'photo'; photo.classList.remove('is-shown');
      if (!tall.matches) { field.alpha(0); photo.classList.add('is-shown'); return; }
      field.alpha(1);
      field.to(`photo${nameKey}`, { points: pointsOf(photo, field, { darkGround: true }), at: exact(photo), flat: true, span: 1.6 }).then(() => { photoTimer = setTimeout(() => current === room && photo.classList.add('is-shown'), calm ? 0 : 900); });
      return;
    }
    // A room with two things to show turns to the second half-way through.
    // Upright and too short to be pinned, the words pass over the drawing: it steps back.
    field.alpha(tall.matches || innerWidth > innerHeight ? 1 : 0.3);
    const forms = room.dataset.forms.split(' '), p = (y - top - lead) / Math.max(1, height - view - lead - tail), k = forms[Math.min(forms.length - 1, Math.max(0, Math.floor(p * forms.length)))];
    if (k !== shown) { shown = k; field.to(k, { at: place($('.room__form', room), 0.95, REACH[k] || 1), span: 1.25 }); }
  }
  function look() {
    if (reeling || !plan.length) return;
    const y = Math.max(0, scrollY), h = innerHeight, line = y + h * (tall.matches ? 0.1 : 0.5);
    const at = plan.reduce((a, r) => (r.top <= line ? r : a), plan[0]);
    // Nothing is drawn behind a wall that covers the window.
    const covered = walls.some(([a, b]) => a <= y && b >= y + h);
    if (covered === drawing) { drawing = !covered; if (covered) field.stop(); else if (!document.hidden) field.start(); }
    if (current !== at.el) { if (current) current.classList.remove('is-on'); if (current?.matches('[data-photo]')) photo.classList.remove('is-shown'); current = at.el; }
    // Its words come once the wall is half off it.
    if (y >= at.top + at.lead * 0.45 - h * 0.1) at.el.classList.add('is-on');
    show(at, y);
    // Drawn again a frame later: WebKit shows a canvas that is not being animated one drawing late.
    if (calm) { field.draw(); requestAnimationFrame(field.draw); }
  }

  // ---- the timelapse
  const reel = $('.reel'), word = $('.reel__word'), year = $('.reel__year');
  const REEL = JSON.parse(reel.dataset.reel);   // [form, word, its width in ems, year]
  async function timelapse() {
    reeling = true; let over = false;
    field.alpha(1); root.classList.add('is-reel'); root.classList.remove('is-drawn'); word.textContent = ''; year.textContent = '';
    const ends = ['wheel', 'touchstart', 'pointerdown', 'keydown'], stop = () => { over = true; }, at = () => ({ x: 0, y: innerWidth < innerHeight ? 0.12 : 0.14, scale: 0.62 });
    ends.forEach((e) => addEventListener(e, stop, { passive: true }));
    const beat = async (ms) => { for (const t0 = performance.now(); !over && performance.now() - t0 < ms;) await wait(30); };
    // The light: a point, coming nearer.
    const t0 = performance.now(), near = () => { const t = Math.min(1, (performance.now() - t0) / 1500); return { x: 0, y: 0, scale: 0.02 + 0.13 * t * t * t }; };
    field.to('light', { at: near, span: 0.01, noise: 0 });
    drawing = true; field.start();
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
    reeling = false; current = null;
    drawName({ span: over ? 0.8 : 1.5, noise: 0.75 });
    if (tall.matches) root.classList.add('is-drawn');
    setTimeout(() => root.classList.remove('is-reel'), over ? 150 : 700);
    look();
  }

  // ---- the hand
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') field.pointer(e.clientX, e.clientY); }, { passive: true });
  // A finger on a drawing is a scroll until it has rested there a moment.
  let held = 0;
  $$('.room__form').forEach((el) => el.addEventListener('pointerdown', (e) => { clearTimeout(held); held = setTimeout(() => field.hold(true), e.pointerType === 'touch' ? 260 : 0); }));
  ['pointerup', 'pointercancel', 'blur'].forEach((e) => addEventListener(e, () => { clearTimeout(held); field.hold(false); }));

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
    if (matchMedia('(hover: none)').matches) {
      let due = 0;
      addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; const d = rows.map((el) => Math.abs(el.getBoundingClientRect().top - innerHeight * 0.62)); pick(rows[d.indexOf(Math.min(...d))]); }); }, { passive: true });
    }
    see.addEventListener('pointermove', (ev) => f.pointer(ev.clientX, ev.clientY));
    new IntersectionObserver(([v]) => (v.isIntersecting ? f.start() : f.stop())).observe(see);
    addEventListener('resize', f.resize);
  }, { rootMargin: '30% 0px' }).observe($('.also'));

  // ---- the walk
  let asked = 0;
  addEventListener('scroll', () => { asked ||= requestAnimationFrame(() => { asked = 0; look(); }); }, { passive: true });
  // Focus can land in a room that waits behind a wall, or behind the room before it: go to it.
  rooms.forEach((room) => room.addEventListener('focusin', () => { const r = plan.find((p) => p.el === room); if (r && room !== current && tall.matches) scrollTo({ top: r.top + r.lead }); }));
  // A phone's address bar changes the window's height but not the hall's: then there is nothing to redraw.
  const size = () => `${hall.clientWidth} ${hall.clientHeight} ${tall.matches}`;
  let sized = 0, was = size();
  addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => {
    if (size() !== was) { was = size(); field.resize(); nameKey++; if (shown === 'name' || shown === 'photo') shown = ''; }
    measure(); look();
  }, 160); });
  let laid = 0;
  new ResizeObserver(() => { laid ||= requestAnimationFrame(() => { laid = 0; measure(); look(); }); }).observe(main);
  document.addEventListener('visibilitychange', () => { if (document.hidden) field.stop(); else if (drawing) field.start(); });
  $('[data-replay]')?.addEventListener('click', () => { if (!reeling && !calm) { scrollTo({ top: 0 }); timelapse(); } });

  // The letters must be themselves before the points take their shape.
  const font = document.fonts ? Promise.race([document.fonts.load('800 100px "Archivo"', 'JEREMY ZAY'), wait(1500)]) : Promise.resolve();
  font.then(() => {
    measure(); look();
    // Every room's drawing is made ahead, one at a time between frames, so none is made mid-scroll.
    const forms = [...new Set(rooms.flatMap((r) => r.dataset.forms?.split(' ') || []))];
    (function next() { const k = forms.shift(); if (k) idle(() => { field.prepare(k); next(); }); })();
  });
}
