// The star in the window behind /blau. One canvas is fixed behind the page; each [data-stage]
// section says where the star hangs and what it does there: the blue star at rest, the same star folded
// by scrolling, the gallery's stars, the visitor's own, and a white one to finish.
import { FOLDS, PAPERS, Performance, Piece, SHEETS, Transition, glide, lerp, ramp, smooth } from './folding.js';
import { Renderer } from './renderer.js';

const root = document.documentElement, canvas = document.getElementById('star'), $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 860px)');
const shelves = JSON.parse($('shelves').textContent), stars = new Map(shelves.flatMap((s) => s.stars).map((d) => [d.id, d]));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// MARK: What hangs in the window
const BLAU = { id: 900, b: [9, 0], name: 'Blau', points: 11, backdrop: 'midnight', choreography: 'fan',
               layers: [{ sheet: 'tall', folds: ['kite', 'base', 'kite'], papers: ['sky'], dip: 'indigo' }] };

/** Plays one star, and turns it into another when asked. */
class Player {
  constructor(design, finished = true) { this.kinds = []; this.set(design, finished); }
  set(design, finished = true) {
    this.show = new Performance(design);
    this.change = null;
    this.clock = finished || still.matches ? this.show.buildTime + 1.4 : 0;
  }
  replay() { this.change = null; this.clock = 0; }
  become(design) {
    if (still.matches) return this.set(design);
    const next = new Performance(design), done = !this.change && this.clock >= this.show.buildTime + 1;
    // Asked again while still changing: start from the star that was on its way in.
    const from = this.change ? max(this.change.move.entry, this.show.buildTime + 1) : this.clock;
    if (!this.kinds.length) this.kinds = ['turn', 'wind', 'close'];
    this.change = { move: new Transition(this.show, from, next, done ? this.kinds.shift() : 'close'), t: 0, pace: done ? 1.25 : 1.6 };
    this.show = next;
  }
  get resting() { return !this.change && this.clock > this.show.buildTime + 1; }
  step(dt) {
    const c = this.change;
    if (!c) { this.clock += dt; return this.show.frame(this.clock); }
    c.t += dt * c.pace;
    if (c.t < c.move.duration) return c.move.frame(c.t);
    this.clock = c.move.entry + (c.t - c.move.duration);
    this.change = null;
    return this.show.frame(this.clock);
  }
}
const { max, min } = Math;

const blau = new Performance(BLAU);
// How far the fold has got at each step of the story: flat, three folds, and the finished star.
const MARKS = [0.7, 2.15, 3.6, 5.05, blau.buildTime];
let idle = 1.4, at = blau.buildTime;

const own = { b: [3, 7], name: 'Yours', points: 12, backdrop: 'midnight', choreography: 'iris',
              layers: [{ sheet: 'tall', folds: ['kite', 'base', 'open', 'kite'], papers: ['lemon'], dip: 'coral' }] };
const HEART = { sheet: 'square', folds: ['kite', 'open'], size: 0.58 };
let inner = true, swirl = false;
function design() {
  const outer = { ...own.layers[0], swirl: swirl ? 0.5 : 0 }, layers = [outer];
  if (inner) layers.push({ ...HEART, papers: [outer.dip || outer.papers[0]], swirl: outer.swirl });
  return { ...own, layers: layers.map((l) => ({ ...l, papers: [...l.papers], folds: [...l.folds] })) };
}
let gallery, maker, last;   // made when first needed
const makers = {
  stars: () => gallery ||= new Player(BLAU),
  make: () => maker ||= new Player(design()),
  last: () => last ||= new Player(stars.get(501), false),
};

// MARK: Where it hangs. Centre in clip space, y up; size is the star's radius against half the shorter side.
const PLACES = {
  hero: [[0.42, 0, 0.94], [0, 0.40, 0.90]], story: [[0.36, 0, 0.86], [0, 0.34, 0.84]], stars: [[-0.47, 0.05, 0.80], [0, 0.50, 0.76]],
  make: [[-0.47, 0.05, 0.80], [0, 0.60, 0.66]], last: [[0.42, 0, 0.90], [0, 0.36, 0.86]],
};
const sections = [...document.querySelectorAll('[data-stage]')], steps = [...document.querySelectorAll('.step')], solid = document.querySelector('.solid');
const pose = { x: 0, y: 0, size: 0, set: false }, lean = { x: 0, y: 0, tx: 0, ty: 0 };
let stage = 'hero', shown = null, dim = 1;

function stageNow(h) {
  let now = 'hero';
  for (const s of sections) if (s.getBoundingClientRect().top < h * 0.55) now = s.dataset.stage;
  return now;
}
/** The moment of the fold that the scroll asks for: each step holds still while its words are in the middle. */
function moment(h) {
  const mid = h / 2, marks = [blau.buildTime, ...MARKS];
  const spots = [-Infinity, ...steps.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; })];
  spots[0] = spots[1] - h * 1.05;
  let k = 0;
  while (k < spots.length - 1 && spots[k + 1] <= mid) k++;
  if (k >= spots.length - 1) return blau.buildTime;
  if (spots[k] > mid) return blau.buildTime;
  return lerp(marks[k], marks[k + 1], glide(ramp((mid - spots[k]) / (spots[k + 1] - spots[k]), 0.16, 0.66)));
}

let renderer, scale = 1, slow = 0, frames = 0, before = 0, running = false, tried = null, steady = false;
function fit() {
  const most = narrow.matches ? 1.6e6 : 3e6, w = canvas.clientWidth, h = canvas.clientHeight;
  const dpr = min(devicePixelRatio || 1, 2, Math.sqrt(most / (w * h))) * scale;
  const W = max(2, Math.round(w * dpr)), H = max(2, Math.round(h * dpr));
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
}
/** A device that cannot keep up draws a little coarser, unless that turns out not to help (a phone saving power
    shows thirty frames a second however little there is to draw). */
function watch(ms) {
  if (ms > 250 || steady) return;
  slow = frames++ ? slow * 0.95 + ms * 0.05 : ms;
  if (frames <= 60) return;
  if (tried && slow > tried.slow * 0.9) { scale = tried.scale; steady = true; return fit(); }
  tried = null;
  if (slow > 24 && scale > 0.6) { tried = { slow, scale }; scale *= 0.8; frames = 0; fit(); }
}
/** On a phone the words pass over the star on their way out, so they fade before they reach it. */
const passing = [...document.querySelectorAll('.hero__copy, .step > div, .hang')];
function fade(h) {
  for (const e of passing) {
    const o = narrow.matches ? ramp(e.getBoundingClientRect().top / h, 0.17, 0.18).toFixed(2) : '';
    if (e.style.opacity !== o) e.style.opacity = o;
  }
}

function draw(now) {
  if (!running) return;
  requestAnimationFrame(draw);
  const gone = now - before, h = steadyHeight();
  before = now;
  const r = solid.getBoundingClientRect();
  if (r.top < -200 && r.bottom > h + 240) return;   // the room covers the window
  watch(gone);
  fade(h);
  const dt = min(gone, 60) / 1000, wanted = stageNow(h), live = still.matches ? 0 : dt;

  // The hero and the story are one star, so nothing need happen between them. Anything else fades past.
  const same = (a, b) => a === b || (a !== 'last' && b !== 'last' && ['hero', 'story'].includes(a) === ['hero', 'story'].includes(b) && ['hero', 'story'].includes(a));
  if (stage !== wanted) {
    const quiet = same(stage, wanted) || (stage === 'story' && wanted === 'stars' && !gallery && at > blau.buildTime - 0.3);
    if (!quiet) dim = max(0, dim - dt * 4);
    if (quiet || dim === 0) {
      if (wanted === 'stars' && !gallery) { gallery = makers.stars(); gallery.clock = quiet ? at + idle : blau.buildTime + 1.4; choose(stars.get(101)); }
      stage = wanted;
      if (!quiet) pose.set = false;
      if (stage === 'last') { makers.last(); if (!still.matches) last.replay(); }
    }
  } else dim = min(1, dim + dt * 2.5);

  let frame;
  if (stage === 'hero' || stage === 'story') {
    at = lerp(at, moment(h), still.matches ? 1 : 1 - Math.exp(-dt * 9));
    idle += live;
    frame = blau.frame(at, at + idle);
  } else {
    const p = makers[stage]();
    frame = p.step(live);
  }
  lean.x = lerp(lean.x, lean.tx, 1 - Math.exp(-dt * 4)); lean.y = lerp(lean.y, lean.ty, 1 - Math.exp(-dt * 4));
  frame.yaw += lean.x * 0.16; frame.pitch += lean.y * 0.12;

  const [x, y, size] = PLACES[stage][narrow.matches ? 1 : 0], k = pose.set && !still.matches ? 1 - Math.exp(-dt * 3.2) : 1;
  pose.x = lerp(pose.x, x, k); pose.y = lerp(pose.y, y, k); pose.size = lerp(pose.size, size, k); pose.set = true;
  // Never wider than the half of the window it hangs in.
  const half = narrow.matches ? 1 : min(1, canvas.width * 0.52 / min(canvas.width, canvas.height));
  renderer.draw(frame, { size: pose.size * half, centre: [pose.x, pose.y], dim: smooth(dim) });
  root.classList.add('is-live');
}
function run(on) {
  if (on === running || !renderer) return;
  running = on;
  if (on) { before = performance.now(); frames = 0; requestAnimationFrame(draw); }
}

// MARK: The gallery
const name = $('star-name'), note = $('star-note');
function choose(d) {
  makers.stars().become(d);
  shown = d;
  const sheets = d.points * d.layers.length, folds = d.layers[0].folds.length;
  name.textContent = d.name;
  note.textContent = `${sheets} sheets, ${folds === 0 ? 'left flat' : folds === 1 ? 'folded once' : folds === 2 ? 'folded twice' : `folded ${folds} times`}`;
  for (const b of document.querySelectorAll('[data-star]')) b.setAttribute('aria-pressed', +b.dataset.star === d.id);
}
function openShelf(title) {
  for (const s of document.querySelectorAll('.shelf')) s.hidden = s.dataset.shelf !== title;
  for (const b of $('shelf-tabs').children) b.setAttribute('aria-pressed', b.textContent === title);
}
/** A star nobody has seen, from folds that are known to go well together (StarDesign.generated). */
function invent() {
  const outer = [['square', ['kite', 'open']], ['square', ['tuck', 'kite']], ['square', ['kite', 'wing']], ['tall', ['kite', 'base', 'kite']], ['tall', ['kite', 'base', 'open', 'kite']],
                 ['ribbon', ['kite', 'open', 'base', 'kite']], ['diamond', ['kite', 'open']], ['kite', ['kite', 'wing']], ['hexagon', ['kite', 'open', 'kite']], ['circle', ['kite', 'open']],
                 ['leaf', ['kite', 'open']], ['strip', ['kite', 'base', 'halve', 'kite']], ['spindle', ['kite', 'open', 'halve']]];
  const heart = [['leaf', []], ['circle', ['tuck']], ['hexagon', ['tuck']], ['octagon', ['kite']], ['square', ['kite', 'open']], ['diamond', ['kite', 'open']], ['kite', ['kite', 'open']]];
  const beside = { lemon: ['sun', 'leaf'], sun: ['lemon', 'tangerine'], tangerine: ['sun', 'coral'], coral: ['tangerine', 'rose'], scarlet: ['coral', 'tangerine'], rose: ['coral', 'violet'],
                   violet: ['rose', 'indigo'], indigo: ['sky', 'violet'], sky: ['lagoon', 'indigo'], lagoon: ['sky', 'moss'], leaf: ['lemon', 'moss'], moss: ['leaf', 'lagoon'], white: ['sky', 'lemon', 'rose'] };
  const first = ['Winter', 'Candle', 'Meadow', 'Harbour', 'Lantern', 'Garden', 'Frost', 'Orchard', 'Honey', 'River', 'Ember', 'Velvet', 'Quiet', 'Linden', 'Juniper', 'Evening', 'Northern'];
  const second = ['Rose', 'Wheel', 'Window', 'Bloom', 'Compass', 'Crown', 'Lace', 'Dahlia', 'Clover', 'Daisy', 'Halo', 'Lotus', 'Aster', 'Thistle', 'Mandala', 'Beacon', 'Anemone'];
  const [sheet, folds] = pick(outer), main = pick(Object.keys(PAPERS)), near = pick(beside[main]), layers = [{ sheet, folds, papers: [main] }];
  if (Math.random() < 0.45) layers[0].dip = near;
  if (!folds.includes('halve') && Math.random() < 0.75) { const [s, f] = pick(heart); layers.push({ sheet: s, folds: f, papers: [Math.random() < 0.5 ? main : near], size: 0.5 + Math.random() * 0.16 }); }
  return { id: -1, b: [Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)], name: `${pick(first)} ${pick(second)}`, points: pick([8, 9, 10, 11, 11, 12, 13, 16]),
           backdrop: 'midnight', choreography: pick(['fan', 'ring', 'iris', 'lotus', 'flock']), layers };
}
function setUpGallery() {
  const tabs = $('shelf-tabs');
  tabs.hidden = false;
  tabs.append(...shelves.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.title; b.onclick = () => openShelf(s.title); return b; }));
  openShelf(shelves[0].title);
  for (const b of document.querySelectorAll('[data-star]')) b.onclick = () => choose(stars.get(+b.dataset.star));
  $('surprise').onclick = () => choose(invent());
}

// MARK: The maker
const SHEET_NAMES = { square: 'Square', wide: 'Short', tall: 'Long', ribbon: 'Ribbon', diamond: 'Diamond', kite: 'Kite', hexagon: 'Hexagon', octagon: 'Octagon', circle: 'Circle', leaf: 'Leaf',
                      strip: 'Long strip', banner: 'Banner', lozenge: 'Lozenge', spindle: 'Spindle' };
const FOLD_NAMES = { kite: 'Edges to centre', part: 'Edges part way', base: 'Base to centre', tuck: 'Corners in', nip: 'Nip corners', open: 'Open flaps', wing: 'Wings out', blunt: 'Tip down', halve: 'Fold in half' };
const srgb = (paper) => `rgb(${PAPERS[paper].map((v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))).join(' ')})`;

/** A small drawing of a folded leaf: every layer of paper over the first is a shade darker. */
function leaf(sheet, folds, points, paper) {
  const piece = new Piece(sheet, folds, points), facets = piece.final.flatMap((f) => [1, -1].map((s) => ({ d: f.at.map((p) => `${(s * p[0]).toFixed(3)},${(-p[1]).toFixed(3)}`).join(' '), over: f.moved >= 0 })));
  const ys = piece.final.flatMap((f) => f.at.map((p) => -p[1])), xs = max(...piece.final.flatMap((f) => f.at.map((p) => p[0]))), top = min(...ys), tall = max(...ys) - top;
  const poly = (f, fill) => `<polygon points="${f.d}" fill="${fill}"/>`;
  return `<svg viewBox="${-xs} ${top} ${2 * xs} ${tall}" aria-hidden="true">${facets.map((f) => poly(f, srgb(paper))).join('')}${facets.filter((f) => f.over).map((f) => poly(f, 'rgb(12 14 34 / .3)')).join('')}</svg>`;
}
function button(className, label, pressed, act, picture = '') {
  const b = document.createElement('button');
  b.type = 'button'; b.className = className; b.onclick = act;
  if (pressed !== null) b.setAttribute('aria-pressed', pressed);
  b.innerHTML = picture;
  if (className === 'pic') b.append(label); else { b.setAttribute('aria-label', label); b.title = label; }
  return b;
}
/** Redraws a row, keeping its scroll and the keyboard's place in it. */
function fill(id, items) {
  const row = $(id), left = row.scrollLeft, focused = [...row.children].indexOf(document.activeElement);
  row.replaceChildren(...items);
  row.scrollLeft = left;
  if (focused >= 0) row.children[min(focused, row.children.length - 1)]?.focus({ preventScroll: true });
}
/** Keeps only the folds that still do something, when the sheet or the points change. */
function valid(sheet, folds, points) {
  const piece = new Piece(sheet, [], points);
  return folds.filter((op) => piece.apply(op, points));
}
function show() {
  const l = own.layers[0], n = own.points, paper = l.papers[0];
  l.folds = valid(l.sheet, l.folds, n);
  const change = (fn) => () => { fn(); show(); };
  $('points-out').textContent = n;
  fill('sheets', SHEETS.map((s) => button('pic', SHEET_NAMES[s], s === l.sheet, change(() => { l.sheet = s; l.folds = valid(s, l.folds, n); if (!l.folds.length) l.folds = valid(s, ['kite'], n); }), leaf(s, [], n, paper))));
  fill('folded', [button('pic', 'Flat', !l.folds.length, change(() => { l.folds = []; }), leaf(l.sheet, [], n, paper)),
    ...l.folds.map((op, i) => button('pic', FOLD_NAMES[op], i === l.folds.length - 1, change(() => { l.folds = l.folds.slice(0, i + 1); }), leaf(l.sheet, l.folds.slice(0, i + 1), n, paper)))]);
  const next = l.folds.length < 6 ? FOLDS.filter((op) => Piece.available(l.sheet, l.folds, n).includes(op)) : [];
  const words = document.createElement('p');
  words.textContent = 'This sheet is as folded as it goes.';
  fill('next', next.length ? next.map((op) => button('pic', FOLD_NAMES[op], null, change(() => { l.folds = [...l.folds, op]; }), leaf(l.sheet, [...l.folds, op], n, paper))) : [words]);
  const dye = (p, on, act) => { const b = button('dye', p ? p[0].toUpperCase() + p.slice(1) : 'No dip', on, act); if (p) b.style.setProperty('--dye', srgb(p)); else b.classList.add('is-none'); return b; };
  fill('papers', Object.keys(PAPERS).map((p) => dye(p, p === paper, change(() => { l.papers = [p]; }))));
  fill('dips', [null, ...Object.keys(PAPERS)].map((p) => dye(p, p === (l.dip || null), change(() => { l.dip = p || undefined; }))));
  if (maker) { const clock = maker.resting ? maker.clock - maker.show.buildTime : 1.4; maker.set(design()); maker.clock = maker.show.buildTime + clock; }
}
function setUpMaker() {
  $('points').value = own.points;
  $('points').oninput = (e) => { own.points = +e.target.value; show(); };
  $('inner').onchange = (e) => { inner = e.target.checked; show(); };
  $('swirl').onchange = (e) => { swirl = e.target.checked; show(); };
  $('inner').checked = inner; $('swirl').checked = swirl;
  for (const b of $('parts').children) b.onclick = () => { $('maker').dataset.part = b.dataset.part; for (const o of $('parts').children) o.setAttribute('aria-pressed', o === b); };
  $('watch').onclick = () => makers.make().replay();
  $('again').onclick = () => makers.last().replay();
  show();
}

// MARK: Start
try {
  renderer = new Renderer(canvas, { pulp: narrow.matches ? 1024 : 2048 });
  fit();
  setUpGallery();
  setUpMaker();
  new ResizeObserver(fit).observe(canvas);
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { if (!still.matches) { lean.tx = e.clientX / innerWidth * 2 - 1; lean.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  document.addEventListener('visibilitychange', () => run(!document.hidden));
  canvas.addEventListener('webglcontextlost', () => { run(false); renderer = null; root.classList.remove('is-live'); });
  run(!document.hidden);
} catch (error) {
  // The still star and the page's words stay.
  console.warn('The live star is off:', error.message);
}
