// A work's drawing in points beside its title (ui.head's `form`): it condenses out of noise as the page
// arrives, answers the pointer, and stops when it is off screen. Without WebGL 2 there is simply none.
import { createField, coarse } from './field.js';
import { REACH } from './forms.js';

const canvas = document.querySelector('canvas[data-form]'), css = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();
const field = canvas && createField(canvas, { count: coarse() ? 14000 : 30000, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, ink: css('--ink'), accent: css('--accent') });
if (field) {
  field.to(canvas.dataset.form, { at: () => ({ x: 0, y: 0, scale: 0.92 * Math.min(0.78, 1 / (REACH[canvas.dataset.form] || 1)) }), span: 1.7, noise: 0.7 });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') field.pointer(e.clientX, e.clientY); }, { passive: true });
  canvas.addEventListener('pointerdown', () => field.hold(true));
  ['pointerup', 'pointercancel', 'blur'].forEach((e) => addEventListener(e, () => field.hold(false)));
  new ResizeObserver(field.resize).observe(canvas);   // its own size, not the window's: that changes as a phone scrolls
  new IntersectionObserver(([v]) => (v.isIntersecting ? field.start() : field.stop())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? field.stop() : field.start()));
}
