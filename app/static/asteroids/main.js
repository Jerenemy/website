// The game on its page: the clock, the keys and touches, and what every event looks, sounds and
// feels like. sim.js holds the rules, scene.js the picture, scores.js the server's high scores.
import { createGame, startGame, step, TICKS } from './sim.js';
import { createRenderer } from './gl.js';
import { createScene, hull, rockPoints, saucer } from './scene.js';
import { createEffects } from './fx.js';
import { createAudio } from './audio.js';
import { createScores } from './scores.js';

const $ = id => document.getElementById(id);
const canvas = $('game'), form = $('initials'), field = $('letters'), say = $('say');
const store = { get(k) { try { return localStorage.getItem('asteroids.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('asteroids.' + k, v); } catch { /* private window */ } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WHITE = [0.92, 0.96, 1], ICE = [0.45, 0.85, 1], RED = [1, 0.2, 0.12], GOLD = [1, 0.8, 0.25], FIRE = [1, 0.5, 0.12];
const AREA = 1280 * 800;                   // the world's size, whatever the window's shape: a level is as crowded on a phone

let renderer = createRenderer(canvas);
const g = createGame(1280, 800), scene = createScene(), fx = createEffects(calm);
const audio = createAudio(store.get('muted') === '1'), scores = createScores();

let phase = 'title';                       // title, playing, over, initials, menu
let paused = false, touch = matchMedia('(pointer: coarse)').matches;
let time = 0, last = 0, behind = 0, freeze = 0, slow = 0, banner = 0, overFor = 0, menuFor = 0, dim = 0;
let beatIn = 0, beat = 0, thrustIn = 0, note = '', mine = null, letters = '', sendIn = 0, sending = false;
let best = Number(store.get('best')) || 0, perPixel = 1, quality = 1, slowFrames = 0, frames = 0;

/* ---------------------------------------------------------------- size */

function resize() {
  const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
  g.W = Math.sqrt(AREA * w / h); g.H = AREA / g.W;
  perPixel = scene.perPixel = g.W / w;
  const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(8.3e6 / (w * h))) * quality;
  renderer.resize(Math.round(w * dpr), Math.round(h * dpr), g.W, g.H);
}
addEventListener('resize', resize);
canvas.addEventListener('webglcontextlost', e => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => { renderer = createRenderer(canvas); resize(); });

// A machine that can't hold 45 frames a second gets slightly fewer pixels, never fewer frames.
function watchSpeed(ms) {
  if (ms > 100) return;
  frames++; slowFrames += ms > 22 ? 1 : 0;
  if (frames < 90) return;
  if (slowFrames > 60 && quality > 0.65) { quality -= 0.17; resize(); }
  frames = slowFrames = 0;
}

/* ---------------------------------------------------------------- input */

const held = new Set();
let shots = 0, stick = null, trigger = null;
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'thrust', KeyW: 'thrust', Space: 'fire' };

addEventListener('keydown', e => {
  audio.unlock();
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (phase === 'initials') { if (document.activeElement !== field) field.focus(); return; }
  const onButton = document.activeElement && document.activeElement.closest('.bar') && (e.code === 'Space' || e.code === 'Enter');
  if (onButton && phase !== 'playing') return;
  const key = KEYS[e.code];
  if (key || e.code === 'ArrowDown') e.preventDefault();
  if (e.repeat) return;
  touch = false;
  if (key) { held.add(key); if (key === 'fire' && phase === 'playing' && !paused) shots++; }
  if (e.code === 'KeyM') mute();
  else if (e.code === 'KeyF') fullscreen();
  else if (e.code === 'KeyP' || e.code === 'Escape') pause(!paused);
  else if (e.code === 'KeyR' && paused) quit();
  else if (e.code === 'Space' || e.code === 'Enter') begin();
});
addEventListener('keyup', e => { const key = KEYS[e.code]; if (key) held.delete(key); });

canvas.addEventListener('pointerdown', e => {
  e.preventDefault(); audio.unlock();
  touch = e.pointerType === 'touch';
  if (paused) { pause(false); return; }
  if (phase === 'initials') { field.focus(); return; }
  if (phase !== 'playing') { begin(); return; }
  try { canvas.setPointerCapture(e.pointerId); } catch { /* already up */ }
  if (touch && e.clientX < innerWidth / 2) stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
  else { trigger = e.pointerId; shots++; }
});
canvas.addEventListener('pointermove', e => { if (stick && stick.id === e.pointerId) { stick.x = e.clientX; stick.y = e.clientY; } });
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => {
  if (type === 'pointerup') audio.unlock();
  if (stick && stick.id === e.pointerId) stick = null;
  if (trigger === e.pointerId) trigger = null;
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

function input() {
  const i = { left: held.has('left'), right: held.has('right'), thrust: held.has('thrust'), fire: held.has('fire') || trigger !== null, shots, aim: null };
  if (stick) {
    const dx = stick.x - stick.x0, dy = stick.y - stick.y0, far = Math.hypot(dx, dy);
    if (far > 9) i.aim = Math.atan2(dx, -dy) * 180 / Math.PI;
    if (far > 40) i.thrust = true;
  }
  shots = 0;
  return i;
}
function letGo() { held.clear(); shots = 0; stick = trigger = null; }

addEventListener('blur', () => { letGo(); if (phase === 'playing') pause(true); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { letGo(); if (phase === 'playing') pause(true); audio.suspend(); } else audio.wake();
});

/* ---------------------------------------------------------------- the bar's buttons */

function mute() { audio.setMuted(!audio.muted); store.set('muted', audio.muted ? '1' : '0'); labels(); }
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
function labels() {
  $('mute').setAttribute('aria-pressed', String(audio.muted));
  $('pause').hidden = phase !== 'playing';
  $('pause').setAttribute('aria-pressed', String(paused));
  document.body.classList.toggle('flying', phase === 'playing' && !paused);
}
const button = (id, act) => $(id).addEventListener('click', e => { audio.unlock(); act(); e.currentTarget.blur(); });
button('mute', mute); button('full', fullscreen); button('pause', () => pause(!paused));
if (!document.documentElement.requestFullscreen) $('full').hidden = true;

/* ---------------------------------------------------------------- a run */

function begin() {
  if (paused || phase === 'playing' || phase === 'over' || phase === 'initials') return;
  if (phase === 'menu' && menuFor < 0.7) return;         // fire was still held down
  letGo(); fx.clear();
  phase = 'playing'; note = ''; mine = null; behind = freeze = slow = 0; beatIn = 0.4;
  scores.begin();
  startGame(g); events();
  audio.start(); audio.muffle(0); scene.jump(1.6);
  say.textContent = 'Playing'; labels();
}
function pause(on) {
  if (phase !== 'playing' || paused === on) return;
  paused = on; letGo(); audio.engine(false, 0); audio.muffle(on ? 0.8 : 0);
  say.textContent = on ? 'Paused' : 'Playing'; labels();
}
function quit() {
  paused = false; phase = 'title'; g.state = 'title'; g.ship = null; g.bullets = []; g.enemyBullets = []; g.enemies = [];
  audio.muffle(0); say.textContent = 'Title'; labels();
}
async function finish() {                  // GAME OVER has been up long enough
  phase = 'deciding';
  best = Math.max(best, g.points); store.set('best', best);
  await scores.load(2500);
  if (scores.makesBoard(g.points)) {
    phase = 'initials'; letters = ''; sendIn = 0; sending = false; note = '';
    field.value = ''; form.hidden = false; field.focus();
    say.textContent = `New high score, ${g.points} points. Enter your initials.`;
  } else menu();
}
function menu(message = '') {
  phase = 'menu'; menuFor = 0; note = message; form.hidden = true; field.blur(); labels();
  say.textContent = `Game over. ${g.points} points, level ${g.level}. ${message}`;
}
field.addEventListener('input', () => {
  const was = letters.length;
  letters = field.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  field.value = letters;
  if (letters.length > was) audio.key();
  sendIn = letters.length === 3 ? 1 : 0;   // as in the original: a second to see them, then on
  note = '';
});
form.addEventListener('submit', e => { e.preventDefault(); if (letters.length === 3) send(); });
async function send() {
  if (sending) return;
  sending = true; sendIn = 0; note = 'SAVING';
  const answer = await scores.submit(letters, g.points, g.level);
  sending = false;
  if (answer.ok) { mine = letters; menu(answer.rank ? `YOU ARE NUMBER ${answer.rank}` : `${letters} HAS A BETTER SCORE`); }
  else if (answer.retry) note = 'NOT SAVED. PRESS ENTER TO TRY AGAIN';
  else if (answer.initials) { letters = field.value = ''; note = 'PICK OTHER INITIALS'; }
  else menu('SCORE NOT SAVED');
}

/* ---------------------------------------------------------------- what happened, felt */

function events() {
  for (const e of g.events) {
    const pan = e.x === undefined ? 0 : (e.x / g.W) * 1.4 - 0.7;
    if (e.type === 'fire') {
      audio.fire(pan); fx.shake(0.07);
      for (let i = 0; i < 5; i++) { const q = (Math.random() - 0.5) * 0.9; fx.spark(e.x, e.y, (e.ax - e.ay * q) * 330 * Math.random(), (e.ay + e.ax * q) * 330 * Math.random(), 0.16, ICE, 1.4); }
    } else if (e.type === 'rock') {
      const r = e.rock, k = Math.min(1, r.size / 150), p = (r.x / g.W) * 1.4 - 0.7;
      const vx = r.vx * TICKS * 0.6, vy = r.vy * TICKS * 0.6;
      audio.rock(p, k, e.by === 'player' ? g.chain : 0);
      fx.burst(r.x, r.y, 14 + k * 70 | 0, 190 + k * 330, 0.55 + k * 0.7, r.color, vx, vy);
      fx.shatter(r.x, r.y, rockPoints(r), r.color, vx, vy, 90 + k * 90, 0.7 + k * 0.6);
      fx.ring(r.x, r.y, r.size * 1.9 + 24, 0.45 + k * 0.25, r.color, 2 + k * 3);
      fx.wave(r.x, r.y, r.size * 2.6 + 50, 0.45 + k * 0.2, 0.012 + k * 0.03);
      fx.shake(0.16 + k * 0.42); fx.light(0.015 + k * 0.05, r.color);
      if (k > 0.3) freeze = Math.max(freeze, 0.025 + k * 0.035);
      if (e.points) fx.label(e.points, r.x, r.y, 15 + e.mult * 2.5, e.mult > 1 ? GOLD : WHITE);
    } else if (e.type === 'enemyHit') {
      const q = e.enemy;
      audio.enemyHit((q.x / g.W) * 1.4 - 0.7);
      fx.burst(q.x, q.y, 80, 460, 1, RED); fx.burst(q.x, q.y, 30, 240, 1.2, GOLD);
      fx.shatter(q.x, q.y, saucer(q.x, q.y, q.size), RED, 0, 0, 170, 1.2);
      fx.ring(q.x, q.y, 170, 0.6, RED, 5); fx.wave(q.x, q.y, 300, 0.6, 0.035);
      fx.shake(0.55); fx.light(0.08, RED); fx.split(0.012); freeze = Math.max(freeze, 0.06);
      if (e.points) fx.label(e.points, q.x, q.y, 24, GOLD);
    } else if (e.type === 'death') {
      audio.death(pan); audio.engine(false, 0); audio.muffle(0.45);
      const vx = e.vx * 20, vy = e.vy * 20;
      fx.shatter(e.x, e.y, hull(e.x, e.y, e.angle), WHITE, vx, vy, 75, 2);
      fx.burst(e.x, e.y, 170, 620, 1.5, FIRE, vx, vy); fx.burst(e.x, e.y, 60, 260, 1.9, ICE, vx, vy);
      fx.ring(e.x, e.y, 460, 0.9, WHITE, 6); fx.ring(e.x, e.y, 240, 0.7, FIRE, 5); fx.wave(e.x, e.y, 620, 0.95, 0.07);
      fx.shake(1); fx.light(0.4); fx.split(0.05); freeze = 0.13; slow = 1.1;
      if (navigator.vibrate && touch) navigator.vibrate(120);
    } else if (e.type === 'spawn') { audio.muffle(0); fx.ring(e.x, e.y, 110, 0.6, ICE, 3); }
    else if (e.type === 'enemy') audio.enemy(e.small, pan);
    else if (e.type === 'enemyFire') audio.enemyFire(pan);
    else if (e.type === 'mult') audio.mult(e.mult);
    else if (e.type === 'life') { audio.life(); if (g.ship) { fx.label('EXTRA SHIP', g.ship.x, g.ship.y - 44, 17, ICE); fx.ring(g.ship.x, g.ship.y, 150, 0.8, ICE, 4); } }
    else if (e.type === 'level') { banner = 2.2; if (e.level > 1) { audio.level(); scene.jump(1.4); fx.light(0.06, ICE); } }
    else if (e.type === 'over') { phase = 'over'; overFor = 0; audio.muffle(0); labels(); }
  }
  g.events.length = 0;
}

/* ---------------------------------------------------------------- the clock */

function frame(now) {
  requestAnimationFrame(frame);
  const ms = now - last;
  last = now;
  const real = Math.min(0.1, Math.max(0, ms / 1000));    // a tab that slept doesn't fast-forward
  watchSpeed(ms);
  time += real;
  let dt = real;
  if (freeze > 0) { freeze -= real; dt *= 0.04; }
  else if (slow > 0) { slow -= real; dt *= 0.3 + 0.7 * Math.max(0, 1 - slow / 0.8); }

  if (!paused) {
    behind += dt * TICKS;
    while (behind >= 1) { behind--; step(g, phase === 'playing' ? input() : {}); events(); }
    fx.update(dt, real); scene.tick(g, dt, real);
    banner = Math.max(0, banner - dt);
    if (phase === 'playing') flying(dt);
    if (phase === 'over' && (overFor += real) > 1.6) finish();
    if (phase === 'menu') menuFor += real;
    if (sendIn > 0 && (sendIn -= real) <= 0) send();
  }
  dim += ((paused || phase === 'initials' || phase === 'menu' ? 0.45 : phase === 'title' ? 0.4 : 0) - dim) * Math.min(1, real * 8);
  draw(real);
}

function flying(dt) {
  const s = g.ship, on = !!s && s.thrust && s.dying === 0;
  audio.engine(on, s ? Math.hypot(s.vx, s.vy) : 0);
  const part = Math.min(1, g.levelMs / g.levelLength);
  audio.tension(part);
  if (on) {
    const a = s.angle * Math.PI / 180, ax = Math.sin(a), ay = -Math.cos(a), n = dt * 90;
    for (let i = Math.floor(n + Math.random()); i > 0; i--) {
      const q = (Math.random() - 0.5) * 0.7, v = 170 + Math.random() * 190;
      fx.spark(s.x - ax * 22, s.y - ay * 22, s.vx * 45 - (ax - ay * q) * v, s.vy * 45 - (ay + ax * q) * v, 0.4, Math.random() < 0.3 ? GOLD : FIRE, 2);
    }
    if ((thrustIn -= dt) <= 0) { audio.thrust((s.x / g.W) * 1.4 - 0.7); thrustIn = 0.285; }
  } else thrustIn = 0;
  // The heartbeat quickens by thirds of the level, as in the original.
  if ((beatIn -= dt) <= 0 && s && s.dying === 0) {
    audio.beat(beat, part); beat = 1 - beat;
    beatIn = g.clearing ? 0.5 : part <= 1 / 3 ? 1 : part <= 2 / 3 ? 0.5 : 0.25;
  }
}

function draw() {
  const r = renderer, rows = scores.rows, f = paused ? 0 : behind;
  r.begin();
  scene.sky2(r, g, time);
  scene.world(r, g, f, time, fx, 1 - dim * 1.5);
  r.hud();
  if (phase === 'playing') scene.hud(r, g, Math.max(best, rows.length ? rows[0].score : 0), paused ? 0 : banner, time);
  else if (phase === 'title') scene.title(r, g, rows, time, touch);
  else if (phase === 'over') scene.ended(r, g, Math.min(1, overFor * 2.5));
  else if (phase === 'deciding') scene.ended(r, g, 1);
  else if (phase === 'initials') scene.initials(r, g, letters, time, note);
  else if (phase === 'menu') scene.menu(r, g, rows, mine, note, time, touch);
  if (paused) scene.paused(r, g, touch);
  if (touch && phase === 'playing' && !paused) scene.stick(r, perPixel, stick);
  r.end({
    time, sky: scene.sky.map(c => c.map(v => v * (1.7 - dim * 1.6))), drift: scene.drift.map(v => v * 0.12),
    shake: fx.camera(time), zoom: 1, waves: fx.waves, split: fx.splitting + (calm ? 0 : 0.0012), flash: fx.flash, dim: 1,
  });
}

resize(); labels(); scores.load();
for (let i = 0; i < 700; i++) step(g, {});   // the title opens on a sky already full of rocks
g.events.length = 0;
document.body.dataset.ready = renderer.kind;
requestAnimationFrame(now => { last = now; frame(now); });
