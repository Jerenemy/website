// What a hit leaves behind: sparks, pieces of outline, rings, floating points, and the camera's
// shake. Purely for the eye; the rules (sim.js) never read any of it.
import { text } from './text.js';

const TAU = Math.PI * 2, rand = (a, b) => a + (b - a) * Math.random(), WHITE = [1, 1, 1];
const MAX_SPARKS = 1400;

export function createEffects(calm) {
  let sparks = [], pieces = [], rings = [], labels = [], waves = [], trauma = 0, flash = 0, flashColor = WHITE, split = 0;

  const spark = (x, y, vx, vy, life, color, width = 1.6, drag = 1.6) => {
    if (sparks.length < MAX_SPARKS) sparks.push({ x, y, vx, vy, life, age: 0, color, width, drag });
  };
  const burst = (x, y, n, speed, life, color, vx = 0, vy = 0) => {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), v = speed * Math.pow(Math.random(), 0.6);
      spark(x, y, vx + Math.cos(a) * v, vy + Math.sin(a) * v, life * rand(0.35, 1), Math.random() < 0.25 ? WHITE : color, rand(1.2, 2.6));
    }
  };
  const ring = (x, y, to, life, color, width = 2.5) => rings.push({ x, y, to, life, age: 0, color, width });
  const wave = (x, y, to, life, k) => { if (!calm) waves.push({ x, y, to, life, age: 0, k0: k, r: 0, k }); };
  const shake = k => { trauma = Math.min(1, trauma + k * (calm ? 0.25 : 1)); };
  const light = (k, color = WHITE) => { flash = Math.max(flash, calm ? k * 0.25 : k); flashColor = color; };

  // Break an outline into its edges, each flying out and tumbling. points: x, y pairs around cx, cy.
  const shatter = (cx, cy, points, color, vx, vy, speed, life) => {
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length, x0 = points[i], y0 = points[i + 1], x1 = points[j], y1 = points[j + 1];
      const x = (x0 + x1) / 2, y = (y0 + y1) / 2, a = Math.atan2(y - cy, x - cx) + rand(-0.4, 0.4), v = speed * rand(0.4, 1.2);
      pieces.push({ x, y, vx: vx + Math.cos(a) * v, vy: vy + Math.sin(a) * v, a: Math.atan2(y1 - y0, x1 - x0), spin: rand(-5, 5), half: Math.hypot(x1 - x0, y1 - y0) / 2, life: life * rand(0.6, 1), age: 0, color });
    }
  };

  return {
    spark, burst, ring, wave, shake, light, shatter,
    label(s, x, y, size, color) { labels.push({ s, x, y, size, color, life: 0.9, age: 0 }); },
    split(k) { split = Math.max(split, calm ? 0 : k); },
    clear() { sparks = []; pieces = []; rings = []; labels = []; waves = []; trauma = flash = split = 0; },
    get waves() { return waves; },
    get flash() { return flashColor.map(c => c * flash); },
    get splitting() { return split; },
    camera(t) {
      const k = trauma * trauma, wobble = (f, p) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 1.7 + p * 3) * 0.4;
      return [wobble(61, 0) * 26 * k, wobble(53, 2) * 26 * k, wobble(47, 4) * 0.022 * k];
    },
    update(dt, real) {
      const alive = p => (p.age += dt) < p.life;
      for (const p of sparks) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; }
      for (const p of pieces) { p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt; p.vx *= 1 - 0.5 * dt; p.vy *= 1 - 0.5 * dt; }
      for (const l of labels) l.y -= 46 * dt * (1 - l.age / l.life);
      sparks = sparks.filter(alive); pieces = pieces.filter(alive); rings = rings.filter(alive); labels = labels.filter(alive);
      waves = waves.filter(alive);
      for (const w of waves) { const t = w.age / w.life; w.r = w.to * (1 - (1 - t) * (1 - t)); w.k = w.k0 * (1 - t) * (1 - t); }
      trauma = Math.max(0, trauma - real * 1.5);
      flash *= Math.exp(-real * 11); split *= Math.exp(-real * 5);
    },
    draw(r) {
      for (const p of sparks) {
        const k = 1 - p.age / p.life;
        r.line(p.x, p.y, p.x - p.vx * 0.022, p.y - p.vy * 0.022, p.width * (0.4 + 0.6 * k), 5, p.color, k * 1.5);
      }
      for (const p of pieces) {
        const k = 1 - p.age / p.life, c = Math.cos(p.a) * p.half, s = Math.sin(p.a) * p.half;
        r.line(p.x - c, p.y - s, p.x + c, p.y + s, 2.4, 9, p.color, k * 1.2);
      }
      for (const g of rings) {
        const t = g.age / g.life, radius = g.to * (1 - Math.pow(1 - t, 3)), k = (1 - t) * (1 - t), n = Math.min(64, 20 + (radius / 8 | 0));
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU, b = (i + 1) / n * TAU;
          r.line(g.x + Math.cos(a) * radius, g.y + Math.sin(a) * radius, g.x + Math.cos(b) * radius, g.y + Math.sin(b) * radius, g.width * (0.3 + k), 12, g.color, k);
        }
      }
      for (const l of labels) text(r, l.s, l.x, l.y - l.size / 2, l.size * Math.min(1, 0.5 + l.age * 7), l.color, { alpha: Math.min(1, (l.life - l.age) * 3) });
    },
  };
}
