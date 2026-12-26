// /side-projects: the drawing beside the words (field.js) becomes the project whose words are nearest the reader's eye.
// It can turn back at any moment of the way, so however the page is scrolled it never waits, jumps or starts again. The
// canvas is the whole window wide and stands behind the words: points in flight are cut off by no edge.
import { createField, coarse } from '../field/field.js';
import { REACH } from '../field/forms.js';

const grid = document.querySelector('.sides__grid'), stage = grid.querySelector('.sides__stage'), canvas = stage.querySelector('canvas'), sides = [...grid.querySelectorAll('.side')];
const css = (name) => getComputedStyle(document.body).getPropertyValue(name).trim(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)'), words = sides.flatMap((s) => [...s.children]);
const SPEED = 0.78, HURRY = 1.9;   // forms a second; and when the reader is already past the one it is making

let box = { x: 0, y: 0, w: 1, h: 1 };
/** Lays the canvas across the window, round the place where the forms stand. */
function lay() {
  canvas.style.left = '0'; canvas.style.width = '';
  const s = stage.getBoundingClientRect(), w = document.documentElement.clientWidth;
  canvas.style.left = `${-s.left}px`; canvas.style.width = `${w}px`;
  box = { x: s.left, y: -canvas.offsetTop, w: s.width, h: s.height };
}
grid.classList.add('is-live'); lay();   // the canvas has its size before it is drawn on
const field = createField(canvas, { count: coarse() ? 18000 : 40000, calm, ink: css('--ink'), accent: css('--accent'), box: () => box, each });
if (!field) grid.classList.remove('is-live');
else {
  // Inside the narrower side of the box, however far the form reaches.
  const at = (form) => () => ({ x: 0, y: 0, scale: Math.min(0.86, (0.94 * box.w) / Math.min(box.w, box.h) / (REACH[form] || 1)) });
  // Where the words are on the page, measured when it changes shape and not at each scroll.
  let tops = [], heads = [], foot = 0, high = 1;
  function measure() {
    lay(); high = steadyHeight(); foot = stage.offsetHeight;
    const top = (e) => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
    heads = sides.map((s) => top(s) + (narrow.matches ? 0 : s.offsetHeight * 0.2)); tops = words.map(top);
    field.resize(); read();
  }
  let from = 'noise', to = sides[0].dataset.form, t = 0, v = 0, now = 0;
  const show = () => { canvas.dataset.shown = sides[now].dataset.form; field.between(from, to, t, { from: at(from), to: at(to), noise: from === 'noise' ? 0.6 : 0.12 }); };
  function read() {
    const y = scrollY, eye = y + high * (narrow.matches ? 0.72 : 0.6);
    // A little past the line before it turns back, so that a thumb resting there does not set it flickering.
    while (now < sides.length - 1 && heads[now + 1] < eye) now++;
    while (now > 0 && heads[now] > eye + 28) now--;
    // On a phone the words pass behind the drawing on their way out, so they fade before they reach it.
    words.forEach((e, i) => {
      const o = narrow.matches ? Math.max(0, Math.min(1, (tops[i] - y - foot + 52) / 48)).toFixed(2) : '';
      if (e.style.opacity !== o) { e.style.opacity = o; e.style.pointerEvents = o && o < 0.3 ? 'none' : ''; }
    });
    if (calm && (to !== sides[now].dataset.form || !t)) { to = sides[now].dataset.form; t = 1; show(); }
  }
  each.run = (dt) => {
    const want = sides[now].dataset.form;
    if (t === 0 && from !== want) to = want;                       // at rest: straight to it, whatever is between
    if (t === 1 && to !== want) { from = to; to = want; t = 0; }
    const way = want === to ? 1 : want === from ? -1 : t < 0.5 && from !== 'noise' ? -1 : 1, past = want !== to && want !== from;
    v += (way * (past ? HURRY : from === 'noise' ? 0.62 : SPEED) - v) * (1 - Math.exp(-dt * 9));
    t = Math.max(0, Math.min(1, t + v * dt));
    if ((t === 1 && want === to) || (t === 0 && want === from)) v = 0;
    show();
  };
  measure();
  addEventListener('scroll', read, { passive: true });
  new ResizeObserver(measure).observe(grid);
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') field.pointer(e.clientX, e.clientY); }, { passive: true });
  new IntersectionObserver(([e]) => (e.isIntersecting ? field.start() : field.stop())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? field.stop() : field.start()));
  // The other forms are made while nothing else is going on, one at a time, not when the reader gets to them.
  const later = window.requestIdleCallback || ((f) => setTimeout(f, 120)), left = sides.slice(1).map((s) => s.dataset.form);
  const next = () => { const f = left.shift(); if (f) { field.ready(f); later(next); } };
  setTimeout(() => later(next), 400);
}
function each(dt) { each.run?.(dt); }
