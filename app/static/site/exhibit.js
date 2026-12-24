// THE EXHIBIT's motion (/me). The page is one hall, and the scroll turns the visitor through it: each title is
// stones hung in the air (field/stones.js) that close into its word from one angle. A word stands closed while its
// words are read; then the view turns on, it comes apart, and the next one closes. The light is the sight: when it
// sits in its ring, the visitor is standing in the right place. Without WebGL 2 the titles are letters filled with
// still pictures (exhibit.css); with reduced motion, or in a window too short for it, the stones stand closed.
import { createStones, clamp, smooth, fetchPicture, FACES } from './field/stones.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)'), upright = matchMedia('(max-width: 900px) and (orientation: portrait)');
const token = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();
const FILM = JSON.parse($('#film').textContent), small = Math.min(screen.width, screen.height) < 600 || !!navigator.connection?.saveData;
const urls = (el) => (el.dataset.film || '').split(' ').filter((n) => FILM[n]).map((n) => FILM[n][small ? 1 : 0]);
const hall = $('.hall'), canvas = $('.stones'), light = $('.light'), seconds = () => performance.now() / 1000;
clearTimeout(window.__late);
const stones = createStones(canvas, { kind: Number(token('--stone-kind')) || 0, colours: token('--stones').split(/\s+/) });
const live = (yes) => { root.classList.toggle('is-film', yes); root.classList.toggle('is-live', yes); };
if (!stones) live(false); else {
  const rooms = $$('.room').map((el, i) => ({ el, i, inner: $('.room__in', el), title: $('.room__title', el), ring: $('.ring', el), film: urls(el), at: null, turn: null, page: 0, shown: -1, word: null, box: null, spot: null }));
  const see = $('.also__see'), rows = $$('.also [data-film]'), number = { word: null, from: 0, to: 0, born: -9, at: null, key: '' }, record = $('.record');
  let W = 1, H = 1, flat = calm, raf = 0, last = 0, ready = false, sharp = 1, before = 0, judged = false, pace = [];
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 }, lamp = { x: 0, y: 0, on: 0, set: false };

  // ---- where everything stands when its word is closed, from the top left of the window
  function measure() {
    W = hall.clientWidth; H = hall.clientHeight; flat = calm || getComputedStyle(rooms[1].inner).position !== 'sticky';
    // As sharp as the screen, within what the card can fill at every frame.
    stones.size(W, H, Math.max(1, Math.min(devicePixelRatio || 1, 2, Math.sqrt((small ? 2.4e6 : 4.6e6) / (W * H)))) * sharp);
    for (const r of rooms) {
      const top = r.inner.getBoundingClientRect().top, b = r.title.getBoundingClientRect(), g = r.ring?.getBoundingClientRect(), key = `${Math.round(b.width)}x${Math.round(b.height)}${upright.matches}`;
      r.box = { x: b.left, y: b.top - top, w: b.width, h: b.height }; r.spot = g ? { x: g.left + g.width / 2, y: g.top - top + g.height / 2 } : null;
      if (r.key !== key) { r.key = key; r.word = null; }
    }
  }
  const lines = (title) => (upright.matches ? $$('.row', title).map((l) => l.textContent.trim().toUpperCase()) : [$('.huge', title).textContent.trim().toUpperCase()]);
  function word(r) {
    if (r.word) return r.word; const w = r.word = stones.lay(lines(r.title), r.box.w / Math.max(1, r.box.h), r.i + 2); w.pages = r.film.length > w.groups ? Math.min(3, Math.ceil(r.film.length / w.groups)) : 1;
    for (const b of w.blocks) b.pages = Array.from({ length: w.pages }, (_, k) => ({ ch: b.ch, w: b.w, x: b.x, gx: b.gx, gw: b.gw, url: r.film[(b.group + k * w.groups) % Math.max(1, r.film.length)] }));
    return w;
  }

  // ---- how the visitor has walked
  /** How far the view is from a word's angle: -1 before it, 0 while it stands, 1 after. It comes to rest softly. */
  const eased = (v) => { const u = clamp(Math.abs(v)); return Math.sign(v) * u ** 1.6; };
  function walk(r) {
    const b = r.el.getBoundingClientRect(), into = -b.top, end = b.height - innerHeight, final = r.i === rooms.length - 1;
    r.shift = flat ? r.inner.getBoundingClientRect().top : final ? Math.min(0, r.inner.getBoundingClientRect().top) : 0;
    r.seen = b.top < innerHeight * 1.05 && b.bottom > -innerHeight * 0.05;
    if (flat) return { turn: 0, page: 0 };
    const v = innerHeight, turn = into < 0 ? (r.i ? -eased(-into / (0.9 * v)) : 0) : final ? 0 : eased(Math.max(0, into - end + 0.08 * v) / (0.95 * v));
    return { turn, page: clamp((into - 0.12 * v) / Math.max(1, end - 0.24 * v)) };
  }
  /** The pictures change while the word stands: each block turns over, a page of them at a time. */
  const pages = (hold, n) => { let p = 0; for (let k = 1; k < n; k++) p += smooth((k - 0.32) / n, (k + 0.32) / n, hold); return p; };

  // ---- the opening: once a visit the visitor walks in; after that the name is only a step away
  let begun = 0, from = 0, long = 1;
  const opening = (t) => (begun ? -from * (1 - clamp((t - begun) / long)) ** 4 : -from);
  function open(far) { from = far; long = far > 0.3 ? 2.8 : 1.3; begun = seconds(); wake(); }

  function frame(ms) {
    raf = 0; const t = ms / 1000, gap = last ? t - last : 1 / 60, dt = Math.min(0.05, gap), ease = 1 - Math.exp(-dt / 0.085); last = t; let more = false;
    // A card that cannot keep up draws fewer points rather than fewer frames.
    if (ready && !judged && gap < 0.4) pace.push(gap);
    if (pace.length === 14) {
      const typical = pace.sort((x, y) => x - y)[7]; pace = [];
      if (before && typical > before * 0.88) { sharp = 1; judged = true; measure(); }   // it was not the drawing (a screen held to 30 a second): as it was
      else if (typical > 0.024 && sharp > 0.5) { before = typical; sharp *= 0.7; measure(); } else before = 0;
    }
    stones.begin(); tilt.x += (tilt.tx - tilt.x) * (1 - Math.exp(-dt / 0.16)); tilt.y += (tilt.ty - tilt.y) * (1 - Math.exp(-dt / 0.16)); if (Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) > 0.0002) more = true;
    let along = 0, nearest = null;
    for (const r of rooms) {
      const to = walk(r); if (r.turn === null) { r.turn = to.turn; r.page = to.page; }
      r.turn += (to.turn - r.turn) * ease; r.page += (to.page - r.page) * ease; if (Math.abs(to.turn - r.turn) + Math.abs(to.page - r.page) > 0.0004) more = true; else { r.turn = to.turn; r.page = to.page; }
      let turn = r.turn; if (!r.i && begun && !flat) { const o = opening(t) * (1 - clamp(r.turn * 5)); turn += o; if (t - begun < long) more = true; }
      const inn = r.i || !flat ? 1 - smooth(0.02, 0.17, Math.abs(turn)) : 1; if (Math.abs(inn - r.shown) > 0.004) { r.shown = inn; r.inner.style.setProperty('--in', inn.toFixed(3)); }
      r.now = turn; r.off = flat ? Math.abs(r.shift) / H : Math.abs(turn); if (!nearest || r.off < nearest.off) nearest = r;
      if (Math.abs(turn) < 0.985 && (r.seen || !flat) && ready) { const w = word(r), p = pages(r.page, w.pages); stones.add(w, { ...r.box, y: r.box.y + r.shift }, { turn, tilt: [tilt.x, tilt.y], page: p, faces: (b, k) => b.pages[Math.min(k, w.pages - 1)] }); }
    }
    more = also(t) || more;
    const n = stones.draw();
    // What will turn up next: the backs of the word that stands, and the faces of the one after it.
    if (ready && went) { const k = rooms.indexOf(nearest); stones.ready(nearest.film); if (Math.abs(nearest.now) > 0.02 || nearest.page > 0.5) for (const r of [rooms[k + 1], rooms[k - 1]]) if (r && Math.abs(r.now) < 1) stones.ready(r.film.slice(0, 5)); if (nearSmall) stones.ready(rows.flatMap((row) => urls(row).slice(0, 1))); }
    more = stones.busy || more;
    more = shine(nearest, dt) || more; along = n;
    if (more && !document.hidden) raf = requestAnimationFrame(frame); else { last = 0; pace = []; }
    if (along && !root.classList.contains('is-live')) live(true);
  }
  const wake = () => { raf ||= requestAnimationFrame(frame); };

  // ---- the light: in its ring while a word stands, out to the left and round while the view turns, and on the
  // row in hand among the smaller works
  function shine(r, dt) {
    let x = 0, y = 0, on = 1; const s = r.spot, a = $('.also').getBoundingClientRect(), p = record.getBoundingClientRect();
    if (number.at && a.top < innerHeight * 0.55 && a.bottom > innerHeight * 0.3) { const b = $('.index__no', number.at).getBoundingClientRect(); x = narrow.matches ? b.left + b.width / 2 : b.left - 18; y = narrow.matches ? number.at.getBoundingClientRect().top : b.top + b.height / 2; on = y > 40 && y < H - 20 ? 1 : 0; }
    else if (!s || (p.top < innerHeight * 0.9 && p.bottom > innerHeight * 0.1)) { on = 0; x = lamp.x; y = lamp.y; }
    else {
      const go = Math.min(1, Math.abs(r.now)), arc = Math.sin(Math.min(1, go) * Math.PI / 2), side = narrow.matches ? 0.5 : 0.74;
      x = s.x - arc * W * side; y = s.y + r.shift + Math.sin(go * Math.PI) * H * 0.07 * Math.sign(r.now) - arc * H * 0.16; if (narrow.matches) on = 1 - smooth(0.4, 0.7, go);
      x += Math.sin(tilt.x) * -W * 0.5; y += Math.sin(tilt.y) * W * 0.4;
    }
    if (!lamp.set) { lamp.set = true; lamp.x = root.classList.contains('from-void') ? W / 2 : x; lamp.y = root.classList.contains('from-void') ? H / 2 : y; }
    const e = 1 - Math.exp(-dt / (calm ? 0.001 : 0.07)); lamp.x += (x - lamp.x) * e; lamp.y += (y - lamp.y) * e; lamp.on += (on - lamp.on) * (1 - Math.exp(-dt / 0.12));
    light.style.transform = `translate(${lamp.x.toFixed(2)}px, ${lamp.y.toFixed(2)}px)`; light.style.opacity = lamp.on.toFixed(3);
    return Math.abs(x - lamp.x) + Math.abs(y - lamp.y) > 0.15 || Math.abs(on - lamp.on) > 0.01;
  }

  // ---- the smaller works: the number of the row in hand, in stone, its pictures on it. Another row, and the stones turn over.
  const digits = (n) => String(n + 1).padStart(2, '0');
  function sheet(n) {   // one page: the number's letters, where they stand and what is on them
    const w = stones.lay([digits(n)], 0.95, 40, 2), film = urls(rows[n]);
    return w.blocks.map((b) => ({ ch: b.ch, w: b.w, x: b.x, gx: b.gx, gw: b.gw, url: film[b.group % Math.max(1, film.length)], tint: n, family: w.family }));
  }
  const sheets = [];
  function also(t) {
    if (!see.offsetParent && getComputedStyle(see).display === 'none') return false; const b = see.getBoundingClientRect(); if (b.top > H * 1.1 || b.bottom < -H * 0.1 || !ready || !number.at) return false;
    number.word ||= stones.lay(['00'], 0.95, 40, 2);
    const c = (b.top + b.height / 2) / H, turn = flat ? 0 : c > 0.66 ? -eased((c - 0.66) / 0.5) : c < 0.24 ? eased((0.24 - c) / 0.5) : 0, page = calm ? 1 : clamp((t - number.born) / 0.95);
    const s = [sheets[number.from] ||= sheet(number.from), sheets[number.to] ||= sheet(number.to)];
    stones.add(number.word, { x: b.left, y: b.top, w: b.width, h: b.height }, { turn, tilt: [tilt.x, tilt.y], page, faces: (k, p) => s[Math.min(1, p)][number.word.blocks.indexOf(k)] });
    return page < 1;
  }
  function pick(row) {
    if (number.at === row) return; const n = rows.indexOf(row); number.from = number.at ? number.to : n; number.to = n; number.at = row; number.born = seconds(); wake();
  }
  rows.forEach((row) => { row.addEventListener('focusin', () => pick(row)); row.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') pick(row); }); });
  // On a narrow screen the list is a rail to swipe: the work at its left edge is the one shown.
  const rail = rows[0].closest('ol'); let due = 0;
  rail.addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; const left = rail.getBoundingClientRect().left, d = rows.map((el) => Math.abs(el.getBoundingClientRect().left - left)); pick(rows[d.indexOf(Math.min(...d))]); }); }, { passive: true });
  // On a wide one without a hover, the row nearest the middle of the window is the one in hand.
  const unpointed = matchMedia('(hover: none)').matches;
  function middle() { if (!unpointed || narrow.matches) return; const d = rows.map((el) => Math.abs(el.getBoundingClientRect().top - innerHeight * 0.5)); pick(rows[d.indexOf(Math.min(...d))]); }
  pick(rows[0]);

  // ---- what is asked for ahead: a room's pictures when it is two windows away, the letters one at a time between frames
  let went = false, nearSmall = false; const asked = new Set();
  function near() {
    if (!went) return; const v = innerHeight, a = $('.also').getBoundingClientRect(); nearSmall = a.top < v * 1.5 && a.bottom > 0;
    for (const el of [...rooms.map((r) => r.el), ...rows]) { if (asked.has(el)) continue; const b = el.getBoundingClientRect(); if (b.top < 3 * v && b.bottom > -2 * v) { asked.add(el); urls(el).forEach((u) => fetchPicture(u).catch(() => {})); } }
  }
  function ahead() {
    if (went) return; went = true; near(); const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60)), jobs = [];
    for (const r of rooms.slice(1)) jobs.push(() => { for (const ch of word(r).chars) jobs.push(() => stones.field(ch, r.word.family)); });
    rows.forEach((_, n) => jobs.push(() => { for (const f of (sheets[n] ||= sheet(n))) jobs.push(() => stones.field(f.ch, f.family)); }));
    (function next() { const job = jobs.shift(); if (job) idle(() => { job(); next(); }); })();
  }

  // ---- the hand, the walk
  if (!calm && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; tilt.tx = (e.clientX / innerWidth - 0.5) * 0.05; tilt.ty = (e.clientY / innerHeight - 0.5) * 0.03; wake(); }, { passive: true });
    root.addEventListener('pointerleave', () => { tilt.tx = tilt.ty = 0; wake(); });
  }
  addEventListener('scroll', () => { near(); middle(); wake(); }, { passive: true });
  const resized = () => { measure(); wake(); }; new ResizeObserver(resized).observe(hall); new ResizeObserver(resized).observe($('#main'));
  document.addEventListener('visibilitychange', () => { last = 0; wake(); }); addEventListener('pageshow', wake);
  stones.wake = wake; stones.lost = (yes) => { if (yes) live(false); else { live(true); wake(); } };
  $('[data-replay]')?.addEventListener('click', () => { scrollTo({ top: 0, behavior: 'instant' }); lamp.set = true; open(0.62); });

  const font = document.fonts ? Promise.race([Promise.all(FACES.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  font.then(async () => {
    measure(); let seen = true; try { seen = !!sessionStorage.getItem('me:intro'); sessionStorage.setItem('me:intro', '1'); } catch { /* storage may be off */ }
    if (scrollY < innerHeight / 2) {
      // The name comes in with most of its pictures on it, if they are nearly here.
      const w = word(rooms[0]), mine = rooms[0].film.slice(0, w.groups).map((u) => fetchPicture(u).catch(() => {})); for (const ch of w.chars) { stones.field(ch, w.family); await new Promise((r) => setTimeout(r)); } await Promise.race([Promise.all(mine), new Promise((r) => setTimeout(r, 900))]);
      if (!calm) { from = seen ? 0.14 : 0.62; open(from); }
    }
    ready = true; live(true); wake(); ahead();
  });
}
