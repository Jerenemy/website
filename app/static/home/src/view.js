// The homepage's two views of the same works, and the switch between them (#view in templates/home.html):
// the scene, and a plain list to read. The list is the page's own markup, styled by static/site/home-list.css
// wherever the scene is not (html:not(.gl)); this module draws each work's mark on it, keeps which work the
// visitor is at, and hands that work across, so the switch never loses their place.
//
// The choice is kept in a cookie, not in localStorage, because the server reads it too: with the list chosen the
// page asks for none of the scene's files. The script in the page's head puts the right view up before the
// first paint. ?view=list and ?view=3d ask for one by address.
//
// The scene is stopped, not taken down, while the list is up (src/app.js putAway), so coming back is instant.
// When it was never opened, choosing it opens it, with its arrival.
import { glyphOf, DOT } from './glyphs.js';

const root = document.documentElement;
const rail = document.getElementById('rail'), buttons = [...document.querySelectorAll('#view button')];
const YEAR = 60 * 60 * 24 * 365;
const TOP = 0.4;          // the reading line, down the window: which work is being read once the last one is out of view
const SLOP = 10;          // px: a finger that has gone further than this is not tapping (a browser allows it about 15)
const STILL = 120;        // ms: a finger put down sooner than this after the page moved is stopping it, not choosing
const anchors = () => [...rail.querySelectorAll('a[data-id]')];
const listed = () => !root.classList.contains('gl');
let main = null;          // src/main.js, once it has run
import('./main.js').then((module) => { main = module; }, () => {});

// ---------------------------------------------------------------- the marks
const SVG = 'http://www.w3.org/2000/svg';
const node = (name, attributes) => {
  const made = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) made.setAttribute(key, value);
  return made;
};
function markOf(id) {
  const { strokes, dot: [cx, cy, r = DOT] } = glyphOf(id);
  const svg = node('svg', { class: 'mark', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  svg.append(...strokes.map((d) => node('path', { d, pathLength: 1 })), node('circle', { cx, cy, r }));
  return svg;
}
let seen = null;
/** Every work's mark, each drawn as it first comes into view. */
function drawMarks() {
  if (seen) return;
  seen = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-seen'); seen.unobserve(entry.target); }
  }, { threshold: 0.2 });
  for (const a of anchors()) { a.prepend(markOf(a.dataset.id)); seen.observe(a); }
}

// ---------------------------------------------------------------- where the visitor is
const currentOf = () => rail.querySelector('a[aria-current="true"]') ?? anchors()[0];
let hashTimer = 0;
function writeAddress() {
  clearTimeout(hashTimer);
  const at = currentOf(), url = new URL(location.href);
  url.hash = at && at !== anchors()[0] ? at.dataset.id : '';
  if (listed()) url.searchParams.set('view', 'list'); else url.searchParams.delete('view');
  try { history.replaceState(history.state, '', url.pathname + url.search + url.hash); } catch { /* rate-limited: the next change writes it */ }
}
function setCurrent(a) {
  if (!a || a === currentOf()) return;
  for (const other of anchors()) if (other !== a) other.removeAttribute('aria-current');
  a.setAttribute('aria-current', 'true');
  clearTimeout(hashTimer);
  hashTimer = setTimeout(() => { if (listed()) writeAddress(); }, 250);
}
const barHeight = () => document.getElementById('masthead').getBoundingClientRect().bottom;
function inView(a) {
  const { top, bottom } = a.getBoundingClientRect();
  return (top + bottom) / 2 > barHeight() && (top + bottom) / 2 < innerHeight;
}
/** The list, with the current work in view: from its top when that shows it. */
function bringIntoView() {
  const at = currentOf();
  scrollTo({ top: 0, behavior: 'instant' });
  if (at && at.getBoundingClientRect().bottom > innerHeight) at.scrollIntoView({ block: 'center', behavior: 'instant' });
}
let movedAt = -1e9, asked = 0;
addEventListener('scroll', () => {
  movedAt = performance.now();
  if (asked || !listed()) return;
  asked = requestAnimationFrame(() => {
    asked = 0;
    if (!listed() || inView(currentOf())) return;
    const line = innerHeight * TOP, off = (a) => { const r = a.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - line); };
    setCurrent(anchors().reduce((best, a) => (off(a) < off(best) - 1 ? a : best)));
  });
}, { passive: true });

// A touch that scrolls, or stops a page still gliding, never opens a work.
let press = null;
rail.addEventListener('pointerdown', (e) => { press = { touch: e.pointerType === 'touch', x: e.clientX, y: e.clientY, gliding: performance.now() - movedAt < STILL }; });
rail.addEventListener('click', (e) => {
  if (!listed()) return;
  if (press?.touch && e.detail !== 0 && (press.gliding || Math.hypot(e.clientX - press.x, e.clientY - press.y) > SLOP)) { e.preventDefault(); return; }
  setCurrent(e.target.closest('a[data-id]'));   // Back finds it here
  writeAddress();
});

// ---------------------------------------------------------------- the switch
function show() { for (const b of buttons) b.setAttribute('aria-pressed', String((b.dataset.view === 'list') === listed())); }
function choose(view) {
  if ((view === 'list') === listed()) return;
  document.cookie = `view=${view}; path=/; max-age=${YEAR}; samesite=lax`;
  root.classList.add('is-switched');   // from now on the switch itself never waits for the scene
  if (view === 'list') {
    // Still loading or arriving: a page that asks for the list is quicker than waiting for the scene to stop.
    if (!root.classList.contains('is-live') || !main?.scene) { const url = new URL(location.href); url.searchParams.set('view', 'list'); location.replace(url); return; }
    main.scene.putAway();
    root.classList.remove('gl');
    drawMarks();
    bringIntoView();
    writeAddress();
  } else {
    const at = currentOf();
    root.classList.add('gl');
    writeAddress();                    // the scene opens at the work the address names
    if (main?.scene) main.scene.bringBack(at?.dataset.id);
    else import('./main.js').then((module) => module.openScene(), () => location.reload());
  }
  show();
}
for (const b of buttons) b.addEventListener('click', () => choose(b.dataset.view));

// ---------------------------------------------------------------- all the themes
// The gallery (src/gallery.js) over either view, fetched when a visitor goes for the themes.
const all = document.getElementById('themes-all');
const gallery = () => import('./gallery.js');
/** @param again Forward has come back to it: its step in the browser's history is there already */
async function openGallery(from, again = false) {
  const pushed = !!from;
  if (pushed && !again) { const url = new URL(location.href); url.searchParams.set('themes', 'all'); history.pushState(history.state, '', url); }
  const scene = () => (root.classList.contains('gl') ? main?.scene ?? null : null);
  const begin = () => { if (root.classList.contains('gl')) import('./main.js').then((module) => module.scene ?? module.openScene(), () => {}); };
  try { await (await gallery()).open({ scene, begin, from, pushed }); } catch (err) { console.error(err); if (from) location.reload(); else begin(); }
}
all?.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openGallery(all);
});
document.getElementById('themes')?.addEventListener('pointerenter', () => gallery().then((module) => module.warm()), { once: true });
const wanted = () => /[?&]themes=all(&|$)/.test(location.search);
if (wanted()) openGallery(null);
if (all) window.addEventListener('popstate', () => { if (wanted() && document.getElementById('gallery')?.hidden) openGallery(all, true); });

show();
if (listed()) {
  drawMarks();
  let named = '';
  try { named = decodeURIComponent(location.hash.slice(1)); } catch { /* a malformed hash names no work */ }
  setCurrent(anchors().find((a) => a.dataset.id === named));
  // A reload or a return is the browser's to place.
  if (named && performance.getEntriesByType?.('navigation')?.[0]?.type === 'navigate') bringIntoView();
}
