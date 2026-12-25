// /side-projects: the drawing beside the words (field.js) becomes the project whose words are nearest the reader's eye.
import { createField, coarse } from '../field/field.js';
import { REACH } from '../field/forms.js';

const grid = document.querySelector('.sides__grid'), canvas = grid.querySelector('canvas'), sides = [...grid.querySelectorAll('.side')];
const css = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();
grid.classList.add('is-live');   // the canvas has its size before it is drawn on
const field = createField(canvas, { count: coarse() ? 18000 : 40000, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, ink: css('--ink'), accent: css('--accent') });
if (!field) grid.classList.remove('is-live');
else {
  // Inside the narrower side of the box, however far the form reaches.
  const at = (form) => () => { const w = canvas.clientWidth, h = canvas.clientHeight; return { x: 0, y: 0, scale: Math.min(0.86, (0.94 * w) / Math.min(w, h) / (REACH[form] || 1)) }; };
  let shown = null;
  const read = () => {
    const narrow = innerWidth <= 900, eye = narrow ? innerHeight * 0.72 : innerHeight * 0.6;
    const side = sides.findLast((s) => s.getBoundingClientRect().top + (narrow ? 0 : s.offsetHeight * 0.2) < eye) || sides[0];
    if (side === shown) return;
    shown = side; canvas.dataset.shown = side.dataset.form;
    field.to(side.dataset.form, { at: at(side.dataset.form), span: 1.5, noise: 0.6 });
  };
  read();
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', () => { field.resize(); read(); });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') field.pointer(e.clientX, e.clientY); }, { passive: true });
  new IntersectionObserver(([v]) => (v.isIntersecting ? field.start() : field.stop())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? field.stop() : field.start()));
}
