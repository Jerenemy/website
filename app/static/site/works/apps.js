// /apps: every app is a soft cube with its icon on all sides, hanging over its name. They are bodies, not pictures: brush
// one and it spins, take hold of one and it swings from where it was held, let go and it flies, knocks the others about
// and drifts home, face to the front. A press that did not drag opens the app. Each begins as the flat icon of the page,
// in its place, and swells into a cube from there. bodies.js moves them and cubes.js draws them; without WebGL 2 the icons stay.
// One unit here is one CSS pixel; x right, y up, z to the reader.
import { V, Q } from './turn.js';
import { cubeDrawer, N } from './cubes.js';
import { body, createBodies, share } from './bodies.js';

const wall = document.querySelector('[data-cubes]'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const APART = 0.075;                    // seconds between one icon opening and the next

// What sets an app's cube apart: how far its drawing is raised (in half cubes), how it shines, whether it is lit from inside.
const LOOK = {
  dew: { raised: 0.3, rough: 0.3 }, feint: { raised: 0.05, rough: 0.22, glow: 1.5 }, thaw: { raised: 0.06, rough: 0.16 },
  blau: { raised: 0.035, glow: 0.12 }, thefates: { raised: 0.045, rough: 0.6, coat: 0.5, coatRough: 0.25 }, sonar: { raised: 0.05 }, blink: { raised: 0.055 },
  skylight: { raised: 0.045, glow: 0.25 }, zaychess: { raised: 0.04 },
};

async function open() {
  const canvas = document.createElement('canvas'), touch = matchMedia('(pointer: coarse)').matches; canvas.className = 'cubes'; canvas.setAttribute('aria-hidden', 'true');
  const dab = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }).getContext('2d', { willReadFrequently: true });
  /** The colour of what is on the little canvas: its mean, with the brighter hues counting for more. */
  const read = () => {
    const d = dab.getImageData(0, 0, 16, 16).data, sum = [0, 0, 0]; let all = 0;
    for (let i = 0; i < d.length; i += 4) { const k = 0.02 + (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255; all += k; for (let j = 0; j < 3; j++) sum[j] += k * d[i + j] / 255; }
    return sum.map((v) => v / all);
  };
  dab.fillStyle = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#000'; dab.fillRect(0, 0, 16, 16);
  const ground = read(), light = Math.max(...ground) + Math.min(...ground) > 0.8;
  const cubes = [...wall.querySelectorAll('.app')].map((slot, i) => {
    const { raised = 0, rough = 0.42, coat = 1, coatRough = 0.06, glow = 0 } = LOOK[slot.dataset.id] || {};
    const relief = new Image(); relief.src = slot.dataset.relief;
    const rest = new Q().euler(0.2 + 0.05 * Math.sin(i * 2.1), -0.42 + 0.12 * Math.sin(i * 1.7 + 1), 0.03 * Math.sin(i * 3));
    return Object.assign(body(i, rest), {
      slot, link: slot.querySelector('a'), stage: slot.querySelector('.app__stage'), pictures: [slot.querySelector('img'), relief],
      look: [raised, rough, coat, coatRough], glow,
    });
  });
  const drawer = await cubeDrawer(canvas, { light, cells: touch ? 22 : 34 });
  if (!drawer) return;
  const field = createBodies({
    cubes, n: N, wake: () => wake(), over: (c) => { canvas.parentNode.style.cursor = c ? 'grab' : ''; },
    held: (on) => wall.classList.toggle('is-held', on), out: (c) => c.slot.classList.add('is-out'),
  });

  // ---------------------------------------------------------------- where things are
  let W = 1, H = 1, deep = 1, scale = 1, wide = 0, tall = 0;
  const PAD = 120;
  function size() {
    const box = wall.getBoundingClientRect(); wide = box.width; tall = box.height;
    W = document.documentElement.clientWidth; H = box.height + PAD * 2;
    canvas.style.cssText = `left:${-box.left}px;top:${-PAD}px;width:${W}px;height:${H}px`;
    deep = drawer.size(W, H, Math.min(devicePixelRatio || 1, 2, Math.sqrt((touch ? 3.2e6 : 9e6) / (W * H))) * scale);
    sharp = canvas.width / W;
    field.size(W, H, deep);
    for (const c of cubes) {
      const r = c.stage.getBoundingClientRect(), x = r.left + r.width / 2 - W / 2, y = H / 2 - (r.top - box.top + PAD + r.height / 2);
      c.full = r.width * share; c.at.x += x - c.home.x; c.at.y += y - c.home.y; c.home.set(x, y, 0);
    }
    draw();
  }
  const pageOf = (e) => { const r = canvas.getBoundingClientRect(); return new V(e.clientX - r.left - W / 2, H / 2 - (e.clientY - r.top), 0); };

  // ---------------------------------------------------------------- the hand
  // Taken hold of anywhere on the wall, since a cube may be away from its place when it is caught.
  wall.addEventListener('pointerdown', (e) => { if (!(e.button || calm.matches || e.ctrlKey || e.metaKey)) field.down(e, pageOf(e)); });
  addEventListener('pointermove', (e) => { if (e.isPrimary && (field.held || e.pointerType === 'mouse')) field.moved(e, pageOf(e)); }, { passive: true });
  addEventListener('pointerup', field.up); addEventListener('pointercancel', field.up);
  wall.addEventListener('dragstart', (e) => e.preventDefault());
  document.documentElement.addEventListener('pointerleave', field.left);
  wall.addEventListener('click', (e) => {
    if (field.dragged && e.detail) { e.preventDefault(); e.stopPropagation(); field.dragged = false; return; }
    if (!e.detail || e.target.closest('a')) return;
    field.under(pageOf(e))?.c.link.click();          // it was pressed away from its place
  }, true);
  for (const c of cubes) {                     // from the keyboard: the one in focus turns to look
    c.link.addEventListener('focus', () => { if (c.link.matches(':focus-visible')) field.nod(c); });
  }

  // What was last drawn, and whether anything would be seen to have moved since: at rest the cubes only sway, a few pixels
  // a second, and most frames would show the same picture again.
  const NEAR = 0.25;   // of a pixel of the screen
  let drawnAt = NaN, sharp = 1;
  function moved() {
    if (canvas.getBoundingClientRect().top !== drawnAt) return true;
    for (const c of cubes) {
      if (!c.ready || c.wait > 0) continue;
      const w = c.was; if (!w) return true;
      const a = c.half * sharp, turn = 2 * Math.hypot(c.q.x - w[3], c.q.y - w[4], c.q.z - w[5], c.q.w - w[6]);
      if (Math.max(Math.abs(c.at.x - w[0]), Math.abs(c.at.y - w[1]), Math.abs(c.at.z - w[2])) * sharp + (turn + Math.abs(c.dent - w[7])) * a > NEAR || c.born !== w[8]) return true;
    }
    return false;
  }
  function draw() {
    // Only those near the window: the wall is several windows tall on a phone.
    const top = drawnAt = canvas.getBoundingClientRect().top, view = steadyHeight(), shown = [];
    for (const c of cubes) {
      if (!c.ready || c.wait > 0) continue;
      const w = c.was ||= []; w[0] = c.at.x; w[1] = c.at.y; w[2] = c.at.z; w[3] = c.q.x; w[4] = c.q.y; w[5] = c.q.z; w[6] = c.q.w; w[7] = c.dent; w[8] = c.born;
      const y = top + H / 2 - c.at.y; if (y < -view * 0.7 || y > view * 1.7) continue;
      field.place(c, light ? 0.42 : 0.3);
      shown.push(c);
    }
    drawer.draw(shown);
  }

  // ---------------------------------------------------------------- the clock
  let frame = 0, then = 0, seen = false, inRow = false, pace = 16, frames = 0, tried = 0;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const ms = now - then, dt = Math.min(0.05, ms / 1000); then = now;
    const parts = Math.max(1, Math.ceil(dt / 0.009)); for (let k = 0; k < parts; k++) field.step(dt / parts);
    const drew = moved(), again = drew && inRow; inRow = drew;
    if (drew) draw();
    // Where they cannot be drawn in time they are drawn a little coarser, unless that turns out not to help
    // (a phone saving power shows thirty frames a second however little there is to draw).
    if (!again || tried === Infinity || ms > 250) return;   // (only frames in a row say how long one takes)
    pace += (ms - pace) * 0.05;
    if (++frames < 50) return;
    if (tried && pace > tried * 0.85) { scale = Math.min(1, scale / 0.75); tried = Infinity; size(); }
    else if (pace > 24 && scale === 1) { tried = pace; scale *= 0.75; frames = 0; size(); }
  }
  function wake() { if (!frame && seen && !document.hidden && !calm.matches) { then = performance.now(); frame = requestAnimationFrame(tick); } }
  function sleep() { cancelAnimationFrame(frame); frame = 0; }

  wall.append(canvas); size(); wall.classList.add('is-live');
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? wake() : sleep(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake()));
  calm.addEventListener('change', () => { if (calm.matches) { sleep(); cubes.filter((c) => c.ready).forEach(field.stand); draw(); } else wake(); });
  // The wall's own size, not the window's: that changes as a phone scrolls.
  const fit = () => { const b = wall.getBoundingClientRect(); if (Math.abs(b.width - wide) > 0.5 || Math.abs(b.height - tall) > 0.5 || document.documentElement.clientWidth !== W) size(); };
  new ResizeObserver(fit).observe(wall); addEventListener('resize', fit);
  if (calm.matches) addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  canvas.addEventListener('webglcontextlost', () => { sleep(); cubes.forEach((c) => { c.ready = false; c.slot.classList.remove('is-out'); }); wall.classList.remove('is-live'); canvas.remove(); });

  // One icon opens after another as they come into view, each once its pictures are on the card (one cube's to a frame,
  // so that the page never waits for them).
  let last = -1;
  const queue = (c) => { if (c.ready && c.seen && c.wait === Infinity) { if (calm.matches) { field.stand(c); draw(); return; } last = Math.max(field.clock, last + APART); c.wait = Math.max(0.001, last - field.clock); wake(); } };
  const views = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { const c = cubes.find((x) => x.stage === e.target); c.seen = true; views.unobserve(e.target); queue(c); } }, { rootMargin: '0px 0px -6% 0px' });
  cubes.forEach((c) => views.observe(c.stage));
  for (const c of cubes) {
    await Promise.all(c.pictures.map((p) => p.decode()));
    if (!canvas.isConnected) return;
    c.icon = drawer.picture(c.pictures[0], true); c.relief = drawer.picture(c.pictures[1], false);
    dab.drawImage(c.pictures[0], 0, 0, 16, 16); c.shade.tint.splice(0, 3, ...read().map((v) => v * (light ? 0.42 : 1)));
    c.ready = true; queue(c);
    await new Promise((r) => requestAnimationFrame(r));
  }
}
open().catch((e) => { console.error(e); wall.classList.remove('is-live'); });
