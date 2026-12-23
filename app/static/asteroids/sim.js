// The game's rules, ported from the PyGame original (github.com/Jerenemy/asteroids_): the same
// speeds, sizes, timers and points, advanced by the same 50 ticks a second. Nothing here draws,
// plays a sound or reads a clock, so it runs the same on every screen (main.js draws between
// ticks) and under Node (tests/asteroids_sim.mjs).
//
// Where it differs from the original, on purpose:
//   - each level opens with a few rocks, and its clock starts when the last level's rocks are gone
//   - kills in quick succession multiply the score, and every 10,000 points is a new ship
//   - holding fire keeps firing
//   - the ship is hit by a rock's drawn edge, not by a circle around it
//   - bullets are swept along their path, so a fast one can't jump over a small rock

export const TICKS = 50;                 // a second (FPS)
const MS = 1000 / TICKS;

export const ACCELERATION = 0.3, DECELERATION = 0.02, ROTATE = 4.5, MAX_SPEED = 15;
export const SHIP_SIZE = 20, LIVES = 3;
const SHIP_HIT = 10;                     // the part of the ship that can be hit
export const INVULNERABLE = 5000 / MS, DYING = 1600 / MS;
export const BULLET_SPEED = 20, BULLET_LIFE = 40, BULLET_SIZE = 3, FIRE_EVERY = 8;
const ENEMY_BULLET_SPEED = 5, ENEMY_BULLET_LIFE = 200;
const BIG = { size: 45, speed: 3, points: 100 }, SMALL = { size: 25, speed: 6, points: 200 };
const LEVEL_MS = 6000, LEVEL_MORE_MS = 4000;
const ROCK_MS = 4000, ROCK_MIN_MS = 400, ENEMY_MS = 6000, ENEMY_MIN_MS = 300, SHORTEN_MS = 3;
const MIN_ROCK = 10;                     // a rock over twice this splits
export const CHAIN_TICKS = 110, CHAIN_STEP = 4, MAX_MULT = 5, NEW_SHIP = 10000;

export const COLORS = [                  // yellow, orange, green, blue, purple
  [1, 0.92, 0.1], [1, 0.5, 0.05], [0.15, 1, 0.4], [0.2, 0.5, 1], [0.8, 0.2, 1],
];
const RAD = Math.PI / 180, TAU = Math.PI * 2;

export function createGame(W, H, rng = Math.random) {
  return {
    W, H, rng, state: 'title', tick: 0, points: 0, lives: 0, level: 1,
    rocks: [], bullets: [], enemyBullets: [], enemies: [], ship: null, events: [],
    chain: 0, chainLeft: 0, mult: 1, nextShip: NEW_SHIP,
    levelMs: 0, levelLength: LEVEL_MS, clearing: false,
    rockEvery: ROCK_MS, rockMs: 0, enemyEvery: ENEMY_MS, enemyMs: 0, cooldown: 0,
  };
}

const between = (g, a, b) => a + (b - a) * g.rng();
const int = (g, a, b) => Math.floor(between(g, a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function startGame(g) {
  Object.assign(g, {
    state: 'playing', points: 0, lives: LIVES, level: 1, rocks: [], bullets: [], enemyBullets: [], enemies: [],
    chain: 0, chainLeft: 0, mult: 1, nextShip: NEW_SHIP, levelLength: LEVEL_MS, cooldown: 0,
  });
  newShip(g);
  beginLevel(g);
}

function newShip(g) {
  const x = g.W / 2, y = g.H / 2;
  g.ship = { x, y, px: x, py: y, vx: 0, vy: 0, angle: 0, pa: 0, thrust: false, safe: INVULNERABLE, dying: 0 };
  g.events.push({ type: 'spawn', x, y });
}

function beginLevel(g) {
  Object.assign(g, { levelMs: 0, clearing: false, rockEvery: ROCK_MS, rockMs: 0, enemyEvery: ENEMY_MS, enemyMs: 0 });
  for (let i = Math.min(7, 2 + (g.level >> 1)); i > 0; i--) addRock(g);
  g.events.push({ type: 'level', level: g.level });
}

/* ---------------------------------------------------------------- things */

export function makeRock(g, x, y, size, direction, color) {
  const speed = 100 / size + 1, n = size > 60 ? 12 : size > 25 ? 10 : 8;
  return {
    x, y, px: x, py: y, size, direction, color, points: size > MIN_ROCK * 2 ? 10 : 100,
    vx: speed * Math.cos(direction * RAD), vy: speed * Math.sin(direction * RAD),
    radii: Array.from({ length: n }, () => size * between(g, 0.72, 1.22)),
    turn: between(g, 0, TAU), pturn: 0, spin: between(g, -1, 1) * 0.9 / Math.sqrt(size), flash: 0,
  };
}

function addRock(g) {
  const size = int(g, 30, 150), out = size * 1.25, edge = int(g, 0, 3);
  let x, y, direction;
  if (edge === 0) { x = between(g, 0, g.W); y = -out; direction = between(g, 10, 170); }
  else if (edge === 1) { x = g.W + out; y = between(g, 0, g.H); direction = between(g, 100, 260); }
  else if (edge === 2) { x = between(g, 0, g.W); y = g.H + out; direction = between(g, 190, 350); }
  else { x = -out; y = between(g, 0, g.H); direction = between(g, 280, 440); }
  const rock = makeRock(g, x, y, size, direction, COLORS[int(g, 0, COLORS.length - 1)]);
  rock.pturn = rock.turn;
  g.rocks.push(rock);
}

function split(g, rock) {
  if (rock.size <= MIN_ROCK * 2) return;
  for (const side of [45, -45]) {
    const r = makeRock(g, rock.x, rock.y, Math.floor(rock.size / 2), rock.direction + side, rock.color);
    r.pturn = r.turn;
    g.rocks.push(r);
  }
}

function addEnemy(g) {
  const kind = g.rng() < 0.5 ? BIG : SMALL, right = g.rng() < 0.5;
  const x = right ? g.W + kind.size : -kind.size, y = between(g, kind.size, g.H - kind.size);
  g.enemies.push({ x, y, px: x, py: y, size: kind.size, speed: kind.speed, points: kind.points, direction: right ? 180 : 0 });
  g.events.push({ type: 'enemy', small: kind === SMALL, x, y });
}

/* ---------------------------------------------------------------- one tick
   input: { left, right, thrust, fire (held), shots (presses since the last tick), aim (degrees or null) } */

export function step(g, input) {
  g.tick++;
  if (g.state === 'playing') moveShip(g, input);
  for (const r of g.rocks) {
    r.px = r.x; r.py = r.y; r.pturn = r.turn;
    r.x += r.vx; r.y += r.vy; r.turn += r.spin;
  }
  moveEnemies(g);
  for (const list of [g.bullets, g.enemyBullets]) {
    for (const b of list) { b.px = b.x; b.py = b.y; b.x += b.vx; b.y += b.vy; b.life--; }
  }
  collide(g);
  const outside = (o, m) => o.x < -m || o.x > g.W + m || o.y < -m || o.y > g.H + m;
  g.rocks = g.rocks.filter(r => !r.gone && !outside(r, r.size * 1.3));
  g.enemies = g.enemies.filter(e => !e.gone && !outside(e, e.size + 1));
  g.bullets = g.bullets.filter(b => !b.gone && b.life > 0);
  g.enemyBullets = g.enemyBullets.filter(b => !b.gone && b.life > 0);
  if (g.state === 'playing') runLevel(g);
  else if (g.tick % 60 === 0 && g.rocks.length < 9) addRock(g);   // the title's drifting rocks
}

function moveShip(g, input) {
  const s = g.ship;
  s.px = s.x; s.py = s.y; s.pa = s.angle;
  if (g.chainLeft > 0 && --g.chainLeft === 0) { g.chain = 0; g.mult = 1; }
  if (s.dying > 0) {
    s.thrust = false;
    if (--s.dying === 0) {
      if (g.lives > 0) newShip(g);
      else { g.state = 'over'; g.ship = null; g.events.push({ type: 'over' }); }
    }
    return;
  }
  if (s.safe > 0) s.safe--;

  let turn = (input.right ? ROTATE : 0) - (input.left ? ROTATE : 0);
  if (input.aim !== null && input.aim !== undefined) {           // a thumb stick points; the ship turns to it
    const off = ((input.aim - s.angle) % 360 + 540) % 360 - 180;
    turn = clamp(off, -ROTATE * 1.4, ROTATE * 1.4);
  }
  s.angle += turn;

  const ax = Math.sin(s.angle * RAD), ay = -Math.cos(s.angle * RAD);
  s.thrust = !!input.thrust;
  let speed = Math.hypot(s.vx, s.vy);
  if (s.thrust) {
    s.vx += ACCELERATION * ax; s.vy += ACCELERATION * ay;
    speed = Math.hypot(s.vx, s.vy);
    if (speed > MAX_SPEED) { s.vx *= MAX_SPEED / speed; s.vy *= MAX_SPEED / speed; }
  } else {
    const k = speed > DECELERATION ? (speed - DECELERATION) / speed : 0;
    s.vx *= k; s.vy *= k;
  }
  s.x += s.vx; s.y += s.vy;
  // Around the edge: the last position moves too, so nothing is drawn sweeping across the screen.
  if (s.x < 0) { s.x += g.W; s.px += g.W; } else if (s.x > g.W) { s.x -= g.W; s.px -= g.W; }
  if (s.y < 0) { s.y += g.H; s.py += g.H; } else if (s.y > g.H) { s.y -= g.H; s.py -= g.H; }

  if (g.cooldown > 0) g.cooldown--;
  if (input.shots > 0 || (input.fire && g.cooldown === 0)) {
    g.cooldown = FIRE_EVERY;
    const x = s.x + SHIP_SIZE * ax, y = s.y + SHIP_SIZE * ay;
    const v = Math.max(6, BULLET_SPEED + s.vx * ax + s.vy * ay);  // the ship's speed along the shot counts
    g.bullets.push({ x, y, px: x, py: y, vx: v * ax, vy: v * ay, life: BULLET_LIFE });
    g.events.push({ type: 'fire', x, y, ax, ay });
  }
}

function moveEnemies(g) {
  for (const e of g.enemies) {
    e.px = e.x; e.py = e.y;
    if (g.rng() < 1 / 99) e.direction += g.rng() < 0.5 ? 45 : -45;
    const c = Math.cos(e.direction * RAD), d = Math.sin(e.direction * RAD);
    e.x += e.speed * c; e.y += e.speed * d;
    if (g.state !== 'playing' || g.rng() >= 1 / Math.max(20, 1000 / g.level - 1)) continue;
    let target = g.ship;
    if (g.rng() < 0.5) {
      let near = Infinity;
      for (const r of g.rocks) {
        const far = Math.hypot(r.x - e.x, r.y - e.y);
        if (far < near) { near = far; target = r; }
      }
    }
    const a = Math.atan2(target.y - e.y, target.x - e.x), ax = Math.cos(a), ay = Math.sin(a);
    const v = Math.max(2, ENEMY_BULLET_SPEED + e.speed * (c * ax + d * ay));
    const x = e.x + (e.size + 10) * ax, y = e.y + (e.size + 10) * ay;
    g.enemyBullets.push({ x, y, px: x, py: y, vx: v * ax, vy: v * ay, life: ENEMY_BULLET_LIFE });
    g.events.push({ type: 'enemyFire', x, y });
  }
}

/* ---------------------------------------------------------------- hits */

// How near the bullet's path this tick came to a point.
function pathDistance(b, x, y) {
  const dx = b.x - b.px, dy = b.y - b.py, n = dx * dx + dy * dy;
  const t = n ? clamp(((x - b.px) * dx + (y - b.py) * dy) / n, 0, 1) : 0;
  return Math.hypot(b.px + dx * t - x, b.py + dy * t - y);
}

// The rock's radius towards a point, along its drawn outline.
export function edgeRadius(rock, x, y) {
  const n = rock.radii.length, slice = TAU / n;
  const a = (((Math.atan2(y - rock.y, x - rock.x) - rock.turn) % TAU) + TAU) % TAU;
  const i = Math.floor(a / slice) % n, r1 = rock.radii[i], r2 = rock.radii[(i + 1) % n], f = a - i * slice;
  return r1 * r2 * Math.sin(slice) / (r1 * Math.sin(f) + r2 * Math.sin(slice - f));
}

function score(g, thing) {
  g.chain++;
  g.chainLeft = CHAIN_TICKS;
  const mult = Math.min(MAX_MULT, 1 + Math.floor(g.chain / CHAIN_STEP));
  if (mult > g.mult) g.events.push({ type: 'mult', mult, x: thing.x, y: thing.y });
  g.mult = mult;
  const points = thing.points * mult;
  g.points += points;
  while (g.points >= g.nextShip) {
    g.nextShip += NEW_SHIP; g.lives++;
    g.events.push({ type: 'life' });
  }
  return points;
}

function breakRock(g, rock, by, points = 0) {
  rock.gone = true;
  g.events.push({ type: 'rock', rock, by, points, mult: g.mult });
  split(g, rock);
}

function breakEnemy(g, e, points = 0) {
  e.gone = true;
  g.events.push({ type: 'enemyHit', enemy: e, points, mult: g.mult });
}

function killShip(g) {
  const s = g.ship;
  g.lives--; s.dying = DYING; g.chain = 0; g.chainLeft = 0; g.mult = 1;
  g.events.push({ type: 'death', x: s.x, y: s.y, vx: s.vx, vy: s.vy, angle: s.angle, last: g.lives === 0 });
}

function collide(g) {
  const rocks = g.rocks.slice(), s = g.ship;      // a rock made by a hit can't be hit until the next tick
  const open = s && s.dying === 0 && s.safe === 0;
  for (const b of g.bullets) {
    for (const e of g.enemies) {
      if (!e.gone && pathDistance(b, e.x, e.y) < e.size + BULLET_SIZE) { b.gone = true; breakEnemy(g, e, score(g, e)); break; }
    }
    if (b.gone) continue;
    for (const r of rocks) {
      if (!r.gone && pathDistance(b, r.x, r.y) < r.size + BULLET_SIZE) { b.gone = true; breakRock(g, r, 'player', score(g, r)); break; }
    }
  }
  for (const b of g.enemyBullets) {
    if (open && s.dying === 0 && pathDistance(b, s.x, s.y) < SHIP_HIT + BULLET_SIZE) { b.gone = true; killShip(g); continue; }
    for (const e of g.enemies) {
      if (!e.gone && pathDistance(b, e.x, e.y) < e.size + BULLET_SIZE) { b.gone = true; breakEnemy(g, e); break; }
    }
    if (b.gone) continue;
    for (const r of rocks) {
      if (!r.gone && pathDistance(b, r.x, r.y) < r.size + BULLET_SIZE) { b.gone = true; breakRock(g, r, 'enemy'); break; }
    }
  }
  for (const e of g.enemies) {
    if (e.gone) continue;
    if (open && s.dying === 0 && Math.hypot(e.x - s.x, e.y - s.y) < e.size * 0.8 + SHIP_HIT) { breakEnemy(g, e); killShip(g); continue; }
    for (const r of rocks) {
      if (!r.gone && Math.hypot(e.x - r.x, e.y - r.y) < e.size + r.size) { breakRock(g, r, 'enemy'); breakEnemy(g, e); break; }
    }
  }
  if (!open) return;
  for (const r of rocks) {
    if (r.gone || s.dying > 0) continue;
    if (Math.hypot(r.x - s.x, r.y - s.y) < edgeRadius(r, s.x, s.y) + SHIP_HIT) { breakRock(g, r, 'ship'); killShip(g); }
  }
}

/* ---------------------------------------------------------------- the level's clock */

function runLevel(g) {
  if (g.clearing) {                       // no more arrive; the next level waits for the field to empty
    if (g.rocks.length + g.enemies.length > 0) return;
    g.level++;
    g.levelLength += LEVEL_MORE_MS;
    beginLevel(g);
    return;
  }
  g.levelMs += MS;
  g.rockEvery = Math.max(ROCK_MIN_MS, g.rockEvery - SHORTEN_MS);
  g.enemyEvery = Math.max(ENEMY_MIN_MS, g.enemyEvery - SHORTEN_MS);
  if ((g.rockMs += MS) >= g.rockEvery) { g.rockMs = 0; addRock(g); }
  if ((g.enemyMs += MS) >= g.enemyEvery) { g.enemyMs = 0; addEnemy(g); }
  if (g.levelMs >= g.levelLength) g.clearing = true;
}

// The least time, in seconds, a run can take to reach a level; the server holds scores to it.
export const secondsToLevel = level => 2 * (level - 1) * (level + 1);
