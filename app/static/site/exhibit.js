// THE EXHIBIT's motion (/me). Each room's title is a window (field/titles.js): the camera draws back from
// inside its letters as the room comes in, film of the work runs behind them and comes to rest, and a light
// goes across and leaves it in colour. The scroll holds the camera, so it is never waited for. On the way in
// the same is done, once a visit, with the name. Without WebGL 2 the titles are filled with still pictures by
// the stylesheet; with reduced motion they are drawn once, standing.
import { createTitles, clamp, smooth, fetchPicture, FACES } from './field/titles.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)'), upright = matchMedia('(max-width: 900px) and (orientation: portrait)');
const token = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();
const FILM = JSON.parse($('#film').textContent), small = Math.min(screen.width, screen.height) < 600 || !!navigator.connection?.saveData;
const urls = (el) => (el.dataset.film || '').split(' ').filter((n) => FILM[n]).map((n) => FILM[n][small ? 1 : 0]);
const hall = $('.hall'), rooms = $$('.room'), now = () => performance.now() / 1000, still = calm;
let wake = null;
const endReel = () => root.classList.remove('is-reel');
clearTimeout(window.__reelGuard);

/** The title as the page has set it: each line's text, box and letter, from the title's own left and top. */
function set(title) {
  const lines = upright.matches && title.closest('.room') ? $$('.row', title) : [title], b = lines.map((l) => l.getBoundingClientRect()), left = Math.min(...b.map((r) => r.left)), top = b[0].top, q = (v) => Math.round(v * 4) / 4;
  return { left, top, rows: lines.map((l, i) => { const s = getComputedStyle(l); return { text: l.textContent.trim().toUpperCase(), size: q(parseFloat(s.fontSize)), stretch: s.fontStretch, x: q(b[i].left - left), y: q(b[i].top - top), w: q(b[i].width), high: q(b[i].height) }; }) };
}
const out = (t) => 1 - (1 - clamp(t)) ** 2.3;
/** Film is seen a picture at a time: each stands a moment and is whipped away. */
const flick = (v) => { const i = Math.floor(v); return i + smooth(0.45, 1, v - i); };
/** How far strip i still has to run, `t` seconds after it was let go: one way or the other, slower and slower, on to
 *  a picture. It begins at four pictures a second, held near one light while it hurries (`haste`): under three flashes (WCAG 2.3.1). */
const RATE = 4, run = (i, t, far = 4) => { const n = far + (i % 2); return (i % 2 ? -1 : 1) * (n - flick(n * out((t * RATE) / (n * 2.3)))); };
/** Stairs: `n` quick steps in 0..1, with a rest between them. */
const stairs = (v, n) => { if (!n) return 0; const x = clamp(v) * n, i = Math.floor(x); return Math.min(n, i + smooth(0.3, 0.9, x - i)); };

function hand(host) {
  const canvas = Object.assign(document.createElement('canvas'), { className: 'film' }); canvas.setAttribute('aria-hidden', 'true'); host.prepend(canvas);
  const film = createTitles(canvas, { ink: token('--hall-ink'), light: token('--accent'), small, sharpest: (w, h) => Math.max(1, Math.min(2, Math.sqrt((small ? 2.2e6 : 5e6) / (w * h)))) });
  if (!film) { canvas.remove(); return null; }
  film.lost = (yes) => { live(!yes); if (yes) endReel(); else wake?.(); };
  return { canvas, film, room: null, on: false, was: [] };
}
const first = hand($('.lobby'));
/** Whether the letters are windows onto the film, or onto pictures that stand still (exhibit.css). */
const live = (yes) => { root.classList.toggle('is-film', yes); root.classList.toggle('is-live', yes); };
live(!!first);
if (!first) endReel(); else {
  const hands = [first, null], other = () => (hands[1] ||= hand($('.room__in', rooms[1]))), hosts = rooms.map((r) => $('.room__in', r) || r);
  const state = new Map(rooms.map((r) => [r, { born: 0, lit: 0, q: null, hold: 0, set: null }])), light = { x: 0, y: 0, on: 0, to: 0 };
  let reel = null, raf = 0, last = 0;

  // ---- one room's frame
  const START = small ? 4.5 : 5.5;
  /** Where the visitor is in a room: q, 0 as it comes into the window and 1 once the title stands; hold, the rest of it. */
  function walked(room) {
    const r = room.getBoundingClientRect(), vh = hall.clientHeight, end = 0.06 * Math.max(0, r.height - vh);
    return { q: clamp((vh - r.top) / (vh + end)), hold: clamp((-r.top - end) / Math.max(1, r.height - vh - end)), top: r.top };
  }
  /** Draws a hand's room as it is now. True while there is more to come. */
  function shoot(h, t, dt) {
    const room = h.room, s = state.get(room), host = hosts[rooms.indexOf(room)], title = $('.huge', room), lobby = room === rooms[0];
    const b = host.getBoundingClientRect(); s.set ||= { ...set(title), hl: b.left, ht: b.top };
    const pics = urls(room), cutOut = h.film.lay(s.set.rows, pics.length), film = h.film.film(pics), steps = pics.length > cutOut.strips.length ? 2 : 0, n = cutOut.strips.length, x = s.set.left - s.set.hl, y = s.set.top - s.set.ht;
    const shot = { x, y, run: [], speed: [], colour: 1, sweep: 3, zoom: 1, push: 1.04 };
    let more = h.film.waiting(film);
    if (lobby) more = opening(shot, s, t, cutOut, b) || more;
    else if (!still) {
      const to = walked(room), ease = 1 - Math.exp(-dt / 0.085);
      if (s.q === null) { s.q = to.q; s.hold = to.hold; } else { s.q += (to.q - s.q) * ease; s.hold += (to.hold - s.hold) * ease; }
      if (Math.abs(to.q - s.q) + Math.abs(to.hold - s.hold) > 0.0006) more = true;
      s.born ||= t; const age = t - s.born, near = 1 - smooth(0.12, 1, s.q), e = near ** 1.15;
      shot.zoom = Math.exp(Math.log(START) * e); aim(shot, room, cutOut, b, e);
      for (let i = 0; i < n; i++) shot.run[i] = run(i, age) + (i % 2 ? -1 : 1) * near * 0.5 + stairs(s.hold * 1.12 - 0.05 - i * 0.03, steps) * (i % 2 ? -1 : 1);
      if (age < 3.6) more = true;
      if (!s.lit && near < 0.16 && age > 1.3) s.lit = t;
      const l = s.lit ? t - s.lit : 0; shot.colour = 0; shot.haste = 1 - smooth(1.2, 2.2, age); shot.sweep = s.lit ? -0.22 + l / 1.5 * 1.3 : -1; if (l > 1.6) { shot.colour = 1; shot.sweep = 3; } else if (s.lit) more = true;
      shot.push = 1.16 - 0.12 * smooth(0, 1, s.q) + 0.1 * s.hold; if (to.top > 0) shot.veil = -to.top > 0 ? 0 : (b.top > 0 ? 0 : -1e5);
      host.style.setProperty('--in', smooth(0.72, 0.9, s.q).toFixed(3));
      shot.eye = [b.width / 2 + (light.x - b.width / 2) * light.on * 0.6, y + cutOut.high / 2 + (light.y - b.top - y - cutOut.high / 2) * light.on * 0.6];
    } else shot.eye = [b.width / 2, y + cutOut.high / 2];
    for (let i = 0; i < n; i++) { shot.run[i] ??= 0; const v = h.was[i] === undefined ? 0 : (shot.run[i] - h.was[i]) / Math.max(dt, 1 / 120); shot.speed[i] = clamp(v, -14, 14); h.was[i] = shot.run[i]; }
    if (Math.abs(light.to - light.on) > 0.004) more = true;
    if (!lobby || reel || light.on > 0.01) { h.film.draw(cutOut, film, shot); h.clean = false; } else if (!h.clean) { h.film.clear(); h.clean = true; }
    if (lobby) root.classList.toggle('is-lit', !h.clean && !reel);
    return more;
  }
  /** The camera is on one letter to begin with, in the middle of the window, and ends on the word where it lies. */
  function aim(shot, room, cutOut, b, e) {
    const [fx, fy] = (room.dataset.eye || '0.5 0.5').split(' ').map(Number), px = shot.x + fx * cutOut.w, py = shot.y + fy * cutOut.high, k = e ** 0.8;
    shot.focus = [fx, fy]; shot.at = [px + (b.width / 2 - px) * k, py + (b.height / 2 - py) * k];
  }

  // ---- the opening, and the name after it
  const OPEN = 3.5;
  function opening(shot, s, t, cutOut, b) {
    const n = cutOut.strips.length; shot.eye = [b.width / 2, shot.y + cutOut.high / 2];
    if (!reel) {
      shot.solid = 1; shot.lamp = [light.x, light.y - b.top, light.on]; for (let i = 0; i < n; i++) shot.run[i] = reelEnd(i);
      return false;
    }
    const age = t - reel.born, e = 1 - smooth(0, 1, clamp(age / 2.7)) ** 0.9;
    shot.zoom = Math.exp(Math.log(START * 1.7) * e); aim(shot, rooms[0], cutOut, b, e); shot.push = 1.2 - 0.14 * clamp(age / OPEN);
    for (let i = 0; i < n; i++) shot.run[i] = reelEnd(i) + run(i, age - 0.05 * i, 5);
    shot.colour = smooth(0, 1.1, age); shot.haste = 0.85 * (1 - smooth(1.5, 2.6, age)); const l = age - 2.35; shot.sweep = l > 0 ? -0.22 + l / 1.15 * 1.3 : -1; shot.solid = l > 0 ? 1 : 0;
    if (age > OPEN + 0.1) finish();
    return true;
  }
  const reelEnd = (i) => i % 2;
  function finish() {
    if (!reel) return; ['wheel', 'scroll', 'touchmove', 'pointerup', 'keydown'].forEach((e) => removeEventListener(e, finish)); reel = null; endReel(); first.film.clear(); first.clean = true;
    try { sessionStorage.setItem('me:intro', '1'); } catch { /* storage may be off */ }
    wake(); ahead();
  }
  async function play() {
    root.classList.add('is-reel'); const film = first.film.film(urls(rooms[0])), t0 = now(); first.room = rooms[0]; first.film.resize();
    first.film.lay(set($('.huge', rooms[0])).rows, urls(rooms[0]).length);
    // It begins with half of its pictures here, or not at all.
    while (film.waiting.length + film.slot.filter((v) => v >= 0).length < 5) { if (now() - t0 > 1.6) { endReel(); look(); ahead(); return; } await new Promise((r) => setTimeout(r, 40)); }
    reel = { born: now() + 0.05 };
    // A finger ends it by lifting or by scrolling, never by touching down: the page under it would take the tap.
    ['wheel', 'scroll', 'touchmove', 'pointerup', 'keydown'].forEach((e) => addEventListener(e, finish, { passive: true, once: true }));
    wake();
  }

  // ---- which rooms are on
  // Two canvases take turns, the odd rooms' and the even rooms', for no more than two rooms are ever on screen;
  // each moves on only while it is out of sight, and its next film is loaded before the room comes in.
  function look() {
    const vh = innerHeight, off = (r) => { const b = r.getBoundingClientRect(); return Math.max(b.top - vh, -b.bottom, 0); }, far = rooms.map(off);
    let any = false; if (went) rooms.forEach((r, i) => { if (far[i] < 2.5 * vh) load(r); });
    [0, 1].forEach((side) => {
      let i = side; for (let k = side; k < rooms.length; k += 2) if (far[k] < far[i]) i = k;
      const it = far[i] < vh ? (side ? other() : first) : hands[side]; if (!it) return;
      if (far[i] < vh && it.room !== rooms[i] && !reel) { it.room = rooms[i]; it.was = []; it.clean = false; hosts[i].prepend(it.canvas); it.film.resize(); it.film.film(urls(rooms[i])); }
      it.on = far[i] === 0 && it.room === rooms[i] && !document.hidden; any ||= it.on;
    });
    return any;
  }
  /** A room's pictures are asked for when it is two windows away, once the opening is over. */
  const asked = new Set(); let went = false;
  function load(room) { if (asked.has(room)) return; asked.add(room); urls(room).forEach((u) => fetchPicture(u).catch(() => {})); }
  function frame(ms) {
    raf = 0; const t = ms / 1000, dt = Math.min(0.05, last ? t - last : 1 / 60); last = t; let more = false;
    look(); light.on += (light.to - light.on) * (1 - Math.exp(-dt / 0.18));
    for (const h of hands) if (h?.on) more = shoot(h, t, dt) || more;
    if (more && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  wake = () => { raf ||= requestAnimationFrame(frame); };

  // ---- the hand
  let dim = 0;
  function shine(e) { if (still) return; light.x = e.clientX; light.y = e.clientY; light.to = 1; clearTimeout(dim); if (e.pointerType === 'touch') dim = setTimeout(() => { light.to = 0; wake(); }, 700); wake(); }
  addEventListener('pointermove', shine, { passive: true }); root.addEventListener('pointerleave', () => { light.to = 0; wake(); });

  // ---- the smaller works: the number of the row in hand, and its pictures in it
  const see = $('.also__see'), rows = $$('.also [data-film]');
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return; io.disconnect();
    const c = Object.assign(document.createElement('canvas'), { className: 'film' }); see.append(c);
    const film = createTitles(c, { ink: token('--ink'), light: token('--accent'), small, sharpest: () => 2 }); if (!film) return;
    const title = $('.huge', see), text = $('.row', see); let at = null, born = 0, tick = 0, was = [], prev = 0, inView = false;
    function show(ms) {
      tick = 0; const t = ms / 1000, dt = Math.min(0.05, prev ? t - prev : 1 / 60), list = urls(at), pics = film.film(list.length ? list : urls(rows[0])), s = set(title), b = see.getBoundingClientRect(), cutOut = film.lay(s.rows), age = still ? 9 : t - born;
      const run1 = cutOut.strips.map((_, i) => run(i, age, 2)), speed = run1.map((v, i) => clamp((v - (was[i] ?? v)) / Math.max(dt, 1 / 120), -14, 14)); was = run1; prev = t;
      film.draw(cutOut, pics, { x: s.left - b.left, y: s.top - b.top, run: run1, speed, colour: smooth(0.1, 0.9, age), sweep: -0.2 + age * 1.1, solid: list.length ? 0 : 1, push: 1.14 - 0.1 * smooth(0, 2.4, age), eye: [b.width / 2, b.height / 2] });
      if (inView && (age < 2.6 || film.waiting(pics))) go(); else prev = 0;
    }
    const go = () => { tick ||= requestAnimationFrame(show); };
    film.wake = go;
    function pick(row) { if (at === row) return; at = row; text.textContent = String(rows.indexOf(row) + 1).padStart(2, '0'); born = now(); was = []; go(); }
    pick(rows[0]);
    rows.forEach((row) => { row.addEventListener('focusin', () => pick(row)); row.addEventListener('pointerenter', (ev) => { if (ev.pointerType !== 'touch') pick(row); }); });
    // On a narrow screen the list is a rail to swipe: the work at its left edge is the one shown.
    const rail = rows[0].closest('ol'); let due = 0;
    rail.addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; const left = rail.getBoundingClientRect().left, d = rows.map((el) => Math.abs(el.getBoundingClientRect().left - left)); pick(rows[d.indexOf(Math.min(...d))]); }); }, { passive: true });
    // On a wide one without a hover, the row nearest the middle of the window is the one in hand.
    let owed = 0;
    if (matchMedia('(hover: none)').matches) addEventListener('scroll', () => { if (narrow.matches) return; owed ||= requestAnimationFrame(() => { owed = 0; const d = rows.map((el) => Math.abs(el.getBoundingClientRect().top - innerHeight * 0.62)); pick(rows[d.indexOf(Math.min(...d))]); }); }, { passive: true });
    new IntersectionObserver(([v]) => { inView = v.isIntersecting; if (inView) { born = Math.max(born, now() - 0.2); go(); } }).observe(see);
    new ResizeObserver(() => { film.resize(); go(); }).observe(see);
  }, { rootMargin: '30% 0px' }).observe($('.also'));

  // ---- the walk
  addEventListener('scroll', () => { if (look()) wake(); }, { passive: true });
  function resized() { for (const s of state.values()) s.set = null; hands.forEach((h) => { if (h?.room) { h.film.resize(); h.clean = false; } }); wake(); }
  new ResizeObserver(resized).observe(hall); addEventListener('resize', resized);
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  hands.forEach((h) => { if (h) h.film.wake = wake; });
  $('[data-replay]')?.addEventListener('click', () => { if (!reel) { scrollTo({ top: 0, behavior: 'instant' }); play(); } });

  // The words are cut ahead, one at a time between frames.
  function ahead() {
    if (went) return; went = true; look(); const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 100));
    const jobs = [() => { const h = other(); if (h) h.film.wake = wake; }, ...rooms.slice(1).map((r, i) => () => (i % 2 ? first : other())?.film.lay(set($('.huge', r)).rows, urls(r).length))];
    (function next() { const job = jobs.shift(); if (job) idle(async () => { await job(); next(); }); })();
  }

  const font = document.fonts ? Promise.race([Promise.all(FACES.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  if (root.classList.contains('is-reel') && performance.now() < 3500 && !calm && scrollY < innerHeight / 2) font.then(play);
  else { endReel(); font.then(() => { look(); wake(); ahead(); }); }
}

