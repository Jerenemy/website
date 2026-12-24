// The page around the game: fetches Python, PyGame and the game, starts it (web.py), and does what
// only a page can: fit the window, touch controls and menus, full screen, and the shared high scores.
const VERSION = '314.0.8', PYODIDE = `https://cdn.jsdelivr.net/pyodide/v${VERSION}/full/`;
const own = /(^|\.)jeremyzay\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const SCORES = (own ? '' : 'https://jeremyzay.com') + '/api/leaderboard', LEAVE = (own ? '' : 'https://jeremyzay.com') + '/game';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), note = $('note'), all = q => document.querySelectorAll(q);
const touch = () => document.body.classList.contains('touch');
let python = null, web = null, state = null, run = null, wanted = false;

const file = name => fetch(new URL(name, import.meta.url)).then(r => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r; });
async function ask(path, body, wait = 8000) {
  const r = await fetch(SCORES + path, { signal: AbortSignal.timeout(wait), cache: 'no-store', ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
  return { status: r.status, data: await r.json().catch(() => null) };
}
// Both best scores, on the touch menus.
function showBest(d) {
  const [p, l] = [d.points[0], d.level[0]];
  for (const e of all('.best')) e.textContent = p && l ? `Best: ${p.score.toLocaleString()} by ${p.player}, level ${l.level} by ${l.player}` : '';
}
// The server's rows as the game's own high_scores.json: {"points": {"JTZ": 100}, "level": {"JTZ": 3}}
const asFile = d => JSON.stringify({ points: Object.fromEntries(d.points.map(r => [r.player, r.score])), level: Object.fromEntries(d.level.map(r => [r.player, r.level])) });

/* ---- size: one game pixel is one CSS pixel, as in the desktop window. A phone shows a
   desktop-sized field shrunk to fit, or a single rock would fill it. */
function size() {
  const w = innerWidth, h = innerHeight, k = Math.min(w, h) < 500 ? Math.max(1, Math.sqrt(1165 * 756 / (w * h))) : 1;
  return [Math.round(w * k), Math.round(h * k)];
}
function fit() {
  canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
}
let settling, upright = innerHeight > innerWidth;
function resized() {
  if (state === 'new_high_score') return;                // a phone's keyboard, not a new window: see state()
  if (web && touch() && upright !== innerHeight > innerWidth) pause();       // turned over in mid-flight
  upright = innerHeight > innerWidth;
  fit(); clearTimeout(settling); settling = setTimeout(() => { if (web) { web.get('resize')(...size()); fit(); } }, 150);
}
addEventListener('resize', resized);

/* ---- what the game tells the page */
globalThis.asteroids = {
  state(now, points, level) {
    const before = state;
    state = now; document.body.dataset.state = now;
    if (now !== 'playing') letGo();
    for (const e of all('.yours')) e.textContent = `${points.toLocaleString()} points, level ${level}`;
    if (now === 'new_high_score') { $('letters').value = ''; $('entry').querySelector('button').disabled = false; if (touch()) $('letters').focus(); }
    else canvas.focus({ preventScroll: true });
    if (wanted && now === 'title_menu') { wanted = false; if (!document.hidden) web.get('begin')(); }   // Play, tapped while it loaded
    if (before === 'new_high_score') { scrollTo(0, 0); resized(); }
  },
  // A new game, not one resumed: the server times a run from here.
  begin() { run = ask('/run', {}).then(a => a.data.run).catch(() => null); },
  // The game saves points and level one after the other; both belong to one run, sent once.
  save(player, score, level) {
    if (!run) return;
    const ticket = run; run = null;
    send(ticket, { player, score, level });
  },
};
async function send(ticket, entry) {
  const id = await ticket;
  for (let wait = 1; id && wait < 60; wait *= 3) {
    const a = await ask('', { run: id, ...entry }).catch(() => ({ status: 0 }));
    if (a.status === 201) { web.get('update_scores')(asFile(a.data)); showBest(a.data); return; }
    if (a.status && a.status < 500) break;
    await new Promise(r => setTimeout(r, wait * 1000));
  }
  tell('Your score could not be saved to the website.');
}
function tell(words) { note.textContent = words; note.hidden = false; setTimeout(() => { note.hidden = true; }, 8000); }

/* ---- keys: PyGame reads them from the canvas, so it keeps the focus; the page only stops them scrolling it */
addEventListener('focus', () => canvas.focus());
addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && state !== 'new_high_score') {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {});
  }
});
function pause() { letGo(); if (web) web.get('pause')(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && touch()) pause(); });   // Android's Back

/* ---- touch: thumbs press the same keys. The left half of the screen turns and the right half flies and
   fires: the nearest ring to the thumb is pressed, and sliding moves to the next. Between fly and
   fire both are, so one thumb can rock from one to the other without letting go. */
const KEY = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, Space: 32 };
function press(type, code) { canvas.dispatchEvent(new KeyboardEvent(type, { code, key: code === 'Space' ? ' ' : code, keyCode: KEY[code], which: KEY[code], bubbles: true, cancelable: true })); }
const thumbs = new Map(), held = new Set();              // pointer: the keys under it; keys now down
function under(half, x) {
  const rings = [...half.querySelectorAll('[data-key]')].map(e => { const r = e.getBoundingClientRect(); return { key: e.dataset.key, far: Math.abs(x - r.left - r.width / 2), width: r.width }; });
  const [near, next] = rings.sort((a, b) => a.far - b.far);
  return half.dataset.half === 'act' && next.far - near.far < near.width * 0.3 ? [near.key, next.key] : [near.key];
}
function settle() {
  const now = new Set([...thumbs.values()].flat());
  for (const e of all('[data-key]')) {
    const k = e.dataset.key;
    if (now.has(k) === held.has(k)) continue;
    e.classList.toggle('on', now.has(k));
    if (now.has(k)) { held.add(k); press('keydown', k); } else { held.delete(k); press('keyup', k); }
  }
}
function letGo() { thumbs.clear(); settle(); }
for (const half of all('.half')) {
  half.addEventListener('pointerdown', e => { e.preventDefault(); half.setPointerCapture(e.pointerId); thumbs.set(e.pointerId, under(half, e.clientX)); settle(); });
  half.addEventListener('pointermove', e => { if (thumbs.has(e.pointerId)) { thumbs.set(e.pointerId, under(half, e.clientX)); settle(); } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) half.addEventListener(t, e => { if (thumbs.delete(e.pointerId)) settle(); });
}
$('pause').addEventListener('click', pause);
addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch' || touch()) return;
  document.body.classList.add('touch'); if (web) web.get('touch')(true);
}, true);
// No scroll, pinch, double-tap zoom, magnifier or callout while flying.
addEventListener('touchstart', e => { if (state === 'playing' && touch() && !e.target.closest('#pause')) e.preventDefault(); }, { passive: false });
addEventListener('gesturestart', e => e.preventDefault());
addEventListener('contextmenu', e => { if (touch() || e.target === canvas) e.preventDefault(); });

/* ---- the touch menus */
for (const a of all('.back')) a.href = LEAVE;
for (const b of all('[data-do]')) b.addEventListener('click', () => {
  if (b.dataset.do === 'begin' && touch() && Math.min(innerWidth, innerHeight) < 500) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  if (web) { web.get(b.dataset.do)(); return; }
  wanted = true; b.textContent = 'Loading…'; document.body.classList.add('waiting');  // it starts as soon as it can
});
$('entry').addEventListener('submit', e => {
  e.preventDefault();
  e.target.querySelector('button').disabled = true; $('letters').blur();
  web.get('enter')($('letters').value.toUpperCase());
});
$('letters').addEventListener('input', e => { const v = e.target.value.replace(/[^a-z]/gi, ''); if (v !== e.target.value) e.target.value = v; });
for (const t of ['keydown', 'keypress', 'keyup']) $('letters').addEventListener(t, e => e.stopPropagation());

/* ---- sound: a browser holds it until a touch or a key, and a phone holds it again after a call */
function sound() { const c = python?._module?.SDL2?.audioContext; if (c && c.state !== 'running' && c.state !== 'closed') c.resume().catch(() => {}); }
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, sound, true);

/* ---- start */
async function start() {
  const scores = ask('', null, 4000).then(a => { if (a.status !== 200) return null; showBest(a.data); return asFile(a.data); }).catch(() => null);
  const done = part => document.body.style.setProperty('--done', part);
  const files = Promise.all([file('asteroids.zip').then(r => r.arrayBuffer()), file('keyboard.ttf').then(r => r.arrayBuffer()), file('web.py').then(r => r.text())]);
  files.catch(() => {});
  done('10%');
  const { loadPyodide } = await import(PYODIDE + 'pyodide.mjs');
  done('25%');
  python = await loadPyodide({ indexURL: PYODIDE, packages: ['pygame-ce'] });
  done('85%');
  python._api._skip_unwind_fatal_error = true;           // SDL's way of leaving its setup is not an error
  python.canvas.setCanvas2D(canvas);
  const [game, font, code] = await files;
  python.unpackArchive(game, 'zip', { extractDir: '/game' });
  python.FS.mkdirTree('/web'); python.FS.writeFile('/web/keyboard.ttf', new Uint8Array(font));
  python.FS.chdir('/game');
  python.runPython("import sys; sys.path.insert(0, '/game')");
  const space = python.toPy({ __name__: 'web' });
  python.runPython(code, { globals: space, filename: 'web.py' });
  const best = await scores;
  space.get('touch')(touch());
  const playing = space.get('run')(...size(), best);
  web = space; $('wait').hidden = true; canvas.focus({ preventScroll: true }); fit(); setTimeout(fit, 0);
  document.body.classList.remove('loading', 'waiting'); document.querySelector('[data-do]').textContent = 'Play';
  await playing;
  location.href = LEAVE;
}
start().catch(e => {
  console.error(e);
  document.body.className = ''; document.body.dataset.state = 'stopped';
  $('wait').hidden = false; $('wait').textContent = 'The game stopped working. Reload the page to try again.';
});
