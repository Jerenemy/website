// The page around the game: fetches Python, PyGame and the game, starts it (web.py), and does what
// only a page can: fit the window, touch buttons, full screen, and the shared high scores.
const VERSION = '314.0.8', PYODIDE = `https://cdn.jsdelivr.net/pyodide/v${VERSION}/full/`;
const own = /(^|\.)jeremyzay\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const SCORES = (own ? '' : 'https://jeremyzay.com') + '/api/leaderboard', LEAVE = 'https://jeremyzay.com/game';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), note = $('note');
let python = null, web = null, state = null, run = null;

const file = name => fetch(new URL(name, import.meta.url)).then(r => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r; });
async function ask(path, body, wait = 8000) {
  const r = await fetch(SCORES + path, { signal: AbortSignal.timeout(wait), cache: 'no-store', ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
  return { status: r.status, data: await r.json().catch(() => null) };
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
let settling;
addEventListener('resize', () => { fit(); clearTimeout(settling); settling = setTimeout(() => { if (web) { web.get('resize')(...size()); fit(); } }, 150); });

/* ---- what the game tells the page */
globalThis.asteroids = {
  state(now) {
    state = now; document.body.dataset.state = now;
    if (now === 'playing') run = ask('/run', {}).then(a => a.data.run).catch(() => null);
    if (now === 'new_high_score') { $('letters').value = ''; if (document.body.classList.contains('touch')) $('letters').focus(); }
    else canvas.focus();
  },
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
    if (a.status === 201) { web.get('update_scores')(asFile(a.data)); return; }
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
document.addEventListener('visibilitychange', () => { if (document.hidden && web) web.get('pause')(); });

/* ---- touch: buttons that press the same keys */
const KEY = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, Space: 32, KeyP: 80 };
function press(type, code, key, keyCode) { canvas.dispatchEvent(new KeyboardEvent(type, { code, key, keyCode, which: keyCode, bubbles: true, cancelable: true })); }
const named = code => [code, code === 'Space' ? ' ' : code === 'KeyP' ? 'p' : code, KEY[code]];
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.add('touch'); });
for (const b of document.querySelectorAll('[data-key]')) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); press('keydown', ...named(b.dataset.key)); b.setPointerCapture(e.pointerId); });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => press('keyup', ...named(b.dataset.key)));
}
$('letters').addEventListener('input', async e => {      // a phone's keyboard gives text, not keys
  const typed = e.target.value.toLowerCase().replace(/[^a-z]/g, ''); e.target.value = '';
  for (const c of typed) {
    const k = ['Key' + c.toUpperCase(), c, c.toUpperCase().charCodeAt(0)];
    press('keydown', ...k); await new Promise(r => setTimeout(r, 60)); press('keyup', ...k); await new Promise(r => setTimeout(r, 60));
  }
});
for (const t of ['keydown', 'keypress', 'keyup']) $('letters').addEventListener(t, e => e.stopPropagation());
canvas.addEventListener('contextmenu', e => e.preventDefault());

/* ---- start */
async function start() {
  const scores = ask('', null, 4000).then(a => a.status === 200 ? asFile(a.data) : null).catch(() => null);
  const files = Promise.all([file('asteroids.zip').then(r => r.arrayBuffer()), file('keyboard.ttf').then(r => r.arrayBuffer()), file('web.py').then(r => r.text())]);
  files.catch(() => {});
  const { loadPyodide } = await import(PYODIDE + 'pyodide.mjs');
  python = await loadPyodide({ indexURL: PYODIDE, packages: ['pygame-ce'] });
  python._api._skip_unwind_fatal_error = true;           // SDL's way of leaving its setup is not an error
  python.canvas.setCanvas2D(canvas);
  const [game, font, code] = await files;
  python.unpackArchive(game, 'zip', { extractDir: '/game' });
  python.FS.mkdirTree('/web'); python.FS.writeFile('/web/keyboard.ttf', new Uint8Array(font));
  python.FS.chdir('/game');
  python.runPython("import sys; sys.path.insert(0, '/game')");
  const space = python.toPy({ __name__: 'web' });
  python.runPython(code, { globals: space, filename: 'web.py' });
  const playing = space.get('run')(...size(), await scores);
  web = space; $('wait').hidden = true; canvas.focus(); fit(); setTimeout(fit, 0);
  await playing;
  location.href = LEAVE;
}
start().catch(e => {
  console.error(e);
  $('wait').hidden = false; $('wait').textContent = 'The game stopped working. Reload the page to try again.';
});
