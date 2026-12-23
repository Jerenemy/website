// The picture of a game: the sky, the rocks, the ships, and the words over them. `f` (0 to 1) is
// how far the screen is between the last tick and the next, so movement is smooth at any refresh
// rate while the rules keep their 50 ticks a second.
import { SHIP_SIZE, INVULNERABLE, BULLET_LIFE, CHAIN_TICKS } from './sim.js';
import { text, textWidth, signature } from './text.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180, WHITE = [0.92, 0.96, 1], RED = [1, 0.16, 0.12], DIM = [0.45, 0.55, 0.75], GOLD = [1, 0.8, 0.25], ICE = [0.45, 0.85, 1];
const mix = (a, b, f) => a + (b - a) * f;
const SKIES = [
  [[0.10, 0.16, 0.52], [0.38, 0.09, 0.42]], [[0.04, 0.30, 0.40], [0.16, 0.10, 0.55]], [[0.40, 0.10, 0.22], [0.10, 0.12, 0.50]],
  [[0.05, 0.34, 0.24], [0.06, 0.16, 0.48]], [[0.44, 0.20, 0.06], [0.36, 0.05, 0.30]], [[0.26, 0.10, 0.52], [0.05, 0.28, 0.42]],
];

// The ship's "A", from the original's UserSpaceshipPolygon, and its flame; [size, degrees from the nose].
const HULL = [[1, 0], [1.4, 160], [0.8, 155], [0.8, 205], [1.4, 200]], FLAME = [[0.8, 200], [1, 180], [0.8, 160]];
const place = (x, y, angle, size, pts) => pts.flatMap(([k, d]) => [x + size * k * Math.sin((angle + d) * RAD), y - size * k * Math.cos((angle + d) * RAD)]);
export const hull = (x, y, angle, size = SHIP_SIZE) => place(x, y, angle, size, HULL);
export function rockPoints(r, x = r.x, y = r.y, turn = r.turn) {
  const n = r.radii.length;
  return r.radii.flatMap((q, i) => [x + q * Math.cos(turn + i / n * TAU), y + q * Math.sin(turn + i / n * TAU)]);
}
// EnemySpaceshipPolygon: top left, shoulder, rim, base, and their mirror images.
const SAUCER = [[0.9, -10], [0.6, -45], [1, -90], [0.8, -135], [0.8, 135], [1, 90], [0.6, 45], [0.9, 10]];
export const saucer = (x, y, size) => place(x, y, 0, size, SAUCER);

function outline(r, p, width, glow, color, a, open) {
  for (let i = 0; i < p.length - (open ? 2 : 0); i += 2) { const j = (i + 2) % p.length; r.line(p[i], p[i + 1], p[j], p[j + 1], width, glow, color, a); }
}

const stars = Array.from({ length: 260 }, () => {
  const z = Math.pow(Math.random(), 2.2) * 0.9 + 0.1;
  return { x: Math.random(), y: Math.random(), z, t: Math.random() * TAU, c: Math.random() < 0.2 ? [1, 0.8, 0.6] : Math.random() < 0.4 ? [0.6, 0.75, 1] : [0.9, 0.94, 1] };
});

export function createScene() {
  const drift = [0, 0], sky = SKIES[0].map(c => c.slice());
  let warp = 0, shown = 0, bump = 0;
  const small = n => Math.max(n, 8 * out.perPixel);   // the least height, in world units, that reads on a phone

  const out = {
    drift, sky, perPixel: 1,
    jump(k = 1) { warp = Math.max(warp, k); },
    tick(g, dt, real) {
      const s = g.ship, vx = s ? s.vx : 0.6, vy = s ? s.vy : 0.15;
      drift[0] += vx * dt * 0.02; drift[1] += (vy + warp * 26) * dt * 0.02;
      warp *= Math.exp(-dt * 1.9);
      const to = SKIES[(g.level - 1) % SKIES.length], k = 1 - Math.exp(-real * 0.9);
      sky.forEach((c, i) => c.forEach((_, j) => { c[j] = mix(c[j], to[i][j], k); }));
      if (g.points < shown) shown = g.points;
      if (g.points > shown) { shown = Math.min(g.points, shown + Math.max(1, (g.points - shown) * real * 9)); bump = 1; }
      bump *= Math.exp(-real * 9);
    },

    sky2(r, g, time) {
      const { W, H } = g, s = g.ship, vx = s ? s.vx : 0.6, vy = (s ? s.vy : 0.15) + warp * 60;
      for (const q of stars) {
        const x = (((q.x - drift[0] * q.z * 0.35) % 1) + 1) % 1 * W, y = (((q.y - drift[1] * q.z * 0.35) % 1) + 1) % 1 * H;
        r.line(x, y, x + vx * q.z * 0.9, y + vy * q.z * 0.9, 0.7 + q.z * 1.3, 2 + q.z * 3, q.c, (0.18 + q.z * 0.7) * (0.75 + 0.25 * Math.sin(time * 1.7 + q.t)));
      }
    },

    world(r, g, f, time, fx, light = 1) {     // light: under 1, the rocks step back behind words
      const { W, H } = g;
      for (const k of g.rocks) {
        const x = mix(k.px, k.x, f), y = mix(k.py, k.y, f), p = rockPoints(k, x, y, mix(k.pturn, k.turn, f)), c = k.color;
        r.shape(x, y, p, c.map(v => v * 0.012 + 0.004), c.map(v => v * 0.13 * light + 0.01), 0.94);
        outline(r, p, 2.6, 11, c, 1.05 * light);
      }
      for (const e of g.enemies) {
        const x = mix(e.px, e.x, f), y = mix(e.py, e.y, f), p = saucer(x, y, e.size), pulse = 0.8 + 0.35 * Math.sin(time * 14);
        r.shape(x, y, p, [0.05, 0.004, 0.004], [0.2, 0.015, 0.01], 0.95);
        outline(r, p, 2.8, 14, RED, 1.25);
        r.line(p[2], p[3], p[12], p[13], 2, 8, RED, 1); r.line(p[4], p[5], p[10], p[11], 2, 8, RED, 1);
        for (let i = -1; i <= 1; i++) r.line(x + i * e.size * 0.45, y + e.size * 0.22, x + i * e.size * 0.45, y + e.size * 0.22, 3, 12, GOLD, i === Math.round(Math.sin(time * 7)) ? 2 : pulse * 0.4);
      }
      for (const b of g.bullets) {
        const x = mix(b.px, b.x, f), y = mix(b.py, b.y, f), a = Math.min(1, b.life / 8), n = BULLET_LIFE - b.life < 2 ? 0.4 : 1.7;
        r.line(x, y, x - b.vx * n, y - b.vy * n, 1.6, 9, ICE, 0.55 * a);
        r.line(x, y, x - b.vx * 0.35, y - b.vy * 0.35, 4.2, 18, WHITE, 1.7 * a);
      }
      for (const b of g.enemyBullets) {
        const x = mix(b.px, b.x, f), y = mix(b.py, b.y, f), a = Math.min(1, b.life / 15);
        r.line(x, y, x - b.vx, y - b.vy, 2, 10, RED, 0.7 * a);
        r.line(x, y, x, y, 7 + Math.sin(time * 30), 20, [1, 0.45, 0.3], 1.6 * a);
      }
      const s = g.ship;
      if (s && s.dying === 0) {
        const x = mix(s.px, s.x, f), y = mix(s.py, s.y, f), angle = mix(s.pa, s.angle, f);
        for (const ox of [0, x < 60 ? W : x > W - 60 ? -W : null]) for (const oy of [0, y < 60 ? H : y > H - 60 ? -H : null]) {
          if (ox === null || oy === null) continue;
          this.ship(r, x + ox, y + oy, angle, s, time);
        }
      }
      fx.draw(r);
    },

    ship(r, x, y, angle, s, time) {
      if (s.thrust) {
        const k = 1.25 + 0.55 * Math.random(), p = place(x, y, angle, SHIP_SIZE, FLAME.map(([q, d]) => [d === 180 ? q * k + 0.35 : q, d]));
        outline(r, p, 2.6, 16, [1, 0.55, 0.15], 1.5, true);
      }
      const p = hull(x, y, angle);
      r.shape(x, y, p, [0.02, 0.03, 0.05], [0.05, 0.08, 0.12], 0.95);
      outline(r, p, 2.6, 12, WHITE, 1.35);
      if (s.safe > 0) {                    // the original flickers the ship; here a shield does, faster as it runs out
        const left = s.safe / INVULNERABLE, a = (left < 0.35 ? (Math.sin(time * 26) > 0 ? 0.8 : 0.12) : 0.55) * Math.min(1, left * 4 + 0.3), n = 28;
        for (let i = 0; i < n; i++) {
          const q = i / n * TAU + time * 0.8, w = (i + 0.72) / n * TAU + time * 0.8, R = 36 + Math.sin(time * 5) * 1.5;
          r.line(x + Math.cos(q) * R, y + Math.sin(q) * R, x + Math.cos(w) * R, y + Math.sin(w) * R, 1.6, 9, ICE, a);
        }
      }
    },

    hud(r, g, best, banner, time) {
      const { W } = g, u = Math.min(1, W / 900), tell = g.mult > 1 ? GOLD : WHITE;
      text(r, Math.round(shown), W - 26, 26, 34 * u * (1 + bump * 0.12), tell, { align: 1 });
      if (best > 0) text(r, `HI ${Math.max(best, g.points)}`, W - 26, 26 + 50 * u, small(13 * u), DIM, { align: 1 });
      if (g.mult > 1) {
        const k = g.chainLeft / CHAIN_TICKS, y = 26 + 82 * u;
        text(r, `X${g.mult}`, W - 26, y, 26 * u, GOLD, { align: 1, alpha: 0.6 + 0.6 * k });
        r.line(W - 26 - 90 * u * k, y + 38 * u, W - 26, y + 38 * u, 2.5, 8, GOLD, 0.9);
      }
      const spare = Math.max(0, g.lives - 1);
      for (let i = 0; i < Math.min(spare, 6); i++) outline(r, hull(38 + i * 34 * u, 46, 0, 15 * u + 2), 2, 7, WHITE, 0.9);
      text(r, `LEVEL ${g.level}`, 26, 26 + 50 * u, small(13 * u), DIM, { align: 0 });
      if (banner > 0) {
        const a = Math.min(1, banner * 1.4) * Math.min(1, (2.2 - banner) * 5);
        text(r, `LEVEL ${g.level}`, W / 2, g.H * 0.3, 74 * u * (1 + (2.2 - banner) * 0.05), WHITE, { alpha: a * 0.8 });
      }
    },

    board(r, g, rows, y, mine, count) {
      const u = Math.min(1, g.W / 760), w = 470 * u, x = g.W / 2, size = small(15 * u), h = size * 2;
      rows.slice(0, count).forEach((row, i) => {
        const me = mine && row.player === mine, c = me ? GOLD : i === 0 ? WHITE : DIM, a = me ? 1.3 : 1, at = y + i * h;
        text(r, String(i + 1), x - w / 2 + 28 * u, at, size, c, { align: 1, alpha: a });
        text(r, row.player, x - w / 2 + 70 * u, at, size, c, { align: 0, alpha: a });
        text(r, `L${row.level}`, x + 40 * u, at, size, c, { align: 0, alpha: a * 0.8 });
        text(r, row.score, x + w / 2, at, size, c, { align: 1, alpha: a });
      });
      return y + Math.min(count, rows.length) * h;
    },

    title(r, g, rows, time, touch) {
      const { W, H } = g, u = Math.min(1, W / 900), x = W / 2, size = Math.min(118, (W * 0.84) / (textWidth('ASTEROIDS', 6) / 6));
      const top = Math.max(110, H * 0.5 - 300);
      text(r, 'ASTEROIDS', x, top + Math.sin(time * 0.9) * 4, size, WHITE, { width: size * 0.045, glow: size * 0.3, alpha: 1.15 });
      this.prompt(r, x, top + size + 50 * u, touch, time, u);
      let y = top + size + 122 * u;
      if (rows.length) { text(r, 'HIGH SCORES', x, y, small(13 * u), DIM); y = this.board(r, g, rows, y + 36 * u, null, 5); }
      signature(r, x, Math.max(y + 60 * u, H - 150), 170 * Math.max(u, 0.8), WHITE, 0.55);
      const help = touch ? ['LEFT THUMB STEERS', 'RIGHT THUMB FIRES'] : ['ARROWS OR WASD TO FLY', 'SPACE FIRES   P PAUSES'];
      const s = small(11.5);
      if (W > 900) text(r, help.join('   '), x, H - 60, s, DIM);
      else help.forEach((l, i) => text(r, l, x, H - 74 + i * 26, s, DIM));
    },
    prompt(r, x, y, touch, time, u) { text(r, touch ? 'TAP TO PLAY' : 'CLICK TO PLAY', x, y, 24 * u, ICE, { alpha: 0.65 + 0.5 * Math.sin(time * 3.4) }); },

    ended(r, g, a) { const u = Math.min(1, g.W / 900); text(r, 'GAME OVER', g.W / 2, g.H / 2 - 50 * u, 84 * u, WHITE, { alpha: a }); },

    initials(r, g, letters, time, note) {
      const { W, H } = g, u = Math.min(1, W / 900), x = W / 2, y = Math.max(120, H * 0.5 - 230);
      text(r, 'NEW HIGH SCORE', x, y, 46 * u, GOLD);
      text(r, g.points, x, y + 90 * u, 34 * u, WHITE);
      text(r, 'ENTER YOUR INITIALS', x, y + 172 * u, small(15 * u), DIM);
      for (let i = 0; i < 3; i++) {
        const cx = x + (i - 1) * 92 * u, on = i === Math.min(letters.length, 2) && letters.length < 3;
        if (letters[i]) text(r, letters[i], cx, y + 222 * u, 66 * u, WHITE, { alpha: 1.2 });
        r.line(cx - 26 * u, y + 306 * u, cx + 26 * u, y + 306 * u, 2.5, 8, on ? ICE : DIM, on ? 0.6 + 0.6 * Math.sin(time * 7) : 0.6);
      }
      if (note) text(r, note, x, y + 350 * u, small(14 * u), ICE);
    },

    menu(r, g, rows, mine, note, time, touch) {
      const { W, H } = g, u = Math.min(1, W / 900), x = W / 2, y = Math.max(100, H * 0.5 - 290);
      text(r, 'GAME OVER', x, y, 62 * u, WHITE);
      text(r, `${g.points} POINTS   LEVEL ${g.level}`, x, y + 96 * u, 20 * u, GOLD);
      let at = y + 158 * u;
      if (rows.length) { text(r, 'HIGH SCORES', x, at, small(13 * u), DIM); at = this.board(r, g, rows, at + 34 * u, mine, 8); }
      if (note) { text(r, note, x, at + 12 * u, small(13 * u), ICE); at += 34 * u; }
      this.prompt(r, x, at + 36 * u, touch, time, u);
    },

    paused(r, g, touch) {
      const u = Math.min(1, g.W / 900), x = g.W / 2, y = g.H * 0.3;
      text(r, 'PAUSED', x, y - 60 * u, 70 * u, WHITE);
      text(r, touch ? 'TAP TO RESUME' : 'P RESUMES   R QUITS TO TITLE', x, y + 44 * u, small(16 * u), DIM);
    },

    stick(r, k, stick) {                   // where the left thumb is, on a touch screen
      if (!stick) return;
      const x = stick.x0 * k, y = stick.y0 * k, R = 62 * k;
      for (let i = 0; i < 28; i++) r.line(x + Math.cos(i / 28 * TAU) * R, y + Math.sin(i / 28 * TAU) * R, x + Math.cos((i + 1) / 28 * TAU) * R, y + Math.sin((i + 1) / 28 * TAU) * R, 1.6, 8, ICE, 0.35);
      const dx = stick.x - stick.x0, dy = stick.y - stick.y0, d = Math.hypot(dx, dy), m = Math.min(d, 62) / (d || 1);
      r.line(x + dx * m * k, y + dy * m * k, x + dx * m * k, y + dy * m * k, 34 * k, 18, ICE, 0.35);
    },
  };
  return out;
}
