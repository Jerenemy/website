// Composition root: builds the parts, wires them together and exposes the test hooks. All
// behaviour lives in the modules: src/state.js holds the shared facts, src/frame.js steps
// everything once per frame and fills the uniforms, src/intents.js turns input into state,
// and src/interface.js is the DOM, which is the whole site without WebGL. src/main.js imports
// this module only once the theme's world is in place (src/theme.js): everything below sees the
// theme's config and shader hooks as the scene's own.
//
// Where the loop opens: at the work named in the URL's hash (written by the interface as
// the visitor moves), or the first. A visitor coming back from a work's page in the same
// session (the flag the departure leaves) skips the arrival and finds that work presented,
// whether or not the browser kept the page alive; a kept-alive page simply resumes. Back (or
// Forward) to this page from anywhere else, not kept alive, also skips the arrival and
// presents again the work that was presented (the history entry's state, src/interface.js).
// A departure by keyboard returns focus to OPEN.
import { carried, land, seen } from './carried.js';
import { INTRO, RECOVERY } from './config.js';
import { works, person, flags } from './content.js';
import { buildTribar } from './tribar.js';
import { createSeam } from './seam.js';
import { createStage, openContext } from './stage.js';
import { createMonument } from './monument.js';
import { createBody } from './body.js';
import { createGlyphs } from './glyphTexture.js';
import { THEME } from './theme.js';
import { createLantern } from './lantern.js';
import { createDust } from './dust.js';
import { createBackdrop } from './backdrop.js';
import { createInterface } from './interface.js';
import { bindInput } from './input.js';
import { createIntro } from './intro.js';
import { createVoyage } from './voyage.js';
import { createTilt } from './tilt.js';
import { createSplay } from './splay.js';
import { createLifts } from './lifts.js';
import { createTrade, permute } from './trade.js';
import { createEcho } from './echo.js';
import { createIdle } from './idle.js';
import { createState } from './state.js';
import { createFrame } from './frame.js';
import { createIntents } from './intents.js';
import { createShuffle } from './shuffle.js';
import { createSound } from './sound.js';
import { createThemeMenu } from './themes.js';
import { createBending } from './bending.js';

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let resolveReady;
const ready = new Promise((resolve) => { resolveReady = resolve; });
let app = null;
const ui = createInterface({
  person, works, scaled: flags.scaled,
  onFocus: (i) => app?.intents.focus(i),
  onActivate: (i, viaKeyboard) => app?.intents.activate(i, viaKeyboard),
  onTravel: (i) => app?.intents.travel(i),
  onOpen: (viaKeyboard) => app?.intents.open(viaKeyboard),
  onPeek: (on) => app?.intents.peek(on),
  onHome: () => app?.intents.exit(),
});
const indexOf = (id) => works.findIndex((w) => w.id === id), first = works.map((w) => w.id);   // (the order a page begins with)
let returningTo = -1, leftByKeyboard = false;
try {
  returningTo = indexOf(sessionStorage.getItem('tribar:left'));
  leftByKeyboard = returningTo >= 0 && sessionStorage.getItem('tribar:left-by') === 'keyboard';
  sessionStorage.removeItem('tribar:left'); sessionStorage.removeItem('tribar:left-by');
} catch { /* storage may be off */ }
if (returningTo >= 0) {
  // Works that had changed places when the visitor left stand where they were left.
  try {
    const order = JSON.parse(sessionStorage.getItem('tribar:order') || '[]');
    const map = works.map((w) => order.indexOf(w.id));
    if (order.length === works.length && new Set(map).size === map.length && !map.includes(-1) && map.some((v, i) => v !== i)) {
      const left = works[returningTo];
      permute(works, map); ui.reorder(map);
      returningTo = works.indexOf(left);
    }
  } catch { /* storage may be off, or hold something else */ }
}
try { sessionStorage.removeItem('tribar:order'); } catch { /* storage may be off */ }
let named = '';
try { named = decodeURIComponent(location.hash.slice(1)); } catch { /* a malformed hash names no work */ }
const revisit = performance.getEntriesByType?.('navigation')?.[0]?.type === 'back_forward';
const kept = revisit && history.state && typeof history.state === 'object' ? indexOf(history.state.presented) : -1;
const start = Math.max(0, returningTo >= 0 ? returningTo : indexOf(named));
const represent = returningTo >= 0 ? returningTo : (kept === start ? kept : -1);

/** The scene is gone for good: the DOM index, which was always complete, stands alone. */
function abandonScene() {
  const gone = app;
  app = null;
  gone?.dispose(); land(null);
  root.classList.remove('two-views', 'gl', 'is-live', 'is-tall', 'is-low', 'is-close', 'is-snug', 'is-drawn', 'is-leaving');
  ui.reveal();
  resolveReady(true);
}
/** The scene has stopped: the page is loaded afresh once (templates/home.html), else the index stands. */
function recoverScene() { if (window.__retry) window.__retry(abandonScene); else abandonScene(); }

function createApp(canvas, context) {
  root.classList.add('gl');
  ui.withhold(!carried);

  const tribar = buildTribar(works.length);
  const calm = reducedMotion.matches;
  const state = createState({ calm, skipArrival: flags.skipIntro || calm || carried || represent >= 0 || revisit, arrivalDuration: INTRO.duration });
  const stage = createStage(canvas, context, tribar, { onContextLost: () => frame.contextLost(), onContextRestored: () => frame.contextRestored() });
  const glyphs = createGlyphs(tribar, works);
  // The two big programs, the air's and the blocks', are handed to the driver before the blocks are built: it works at them meanwhile.
  const backdrop = createBackdrop();
  stage.ahead(...backdrop.painted);
  const monument = THEME.body ? createBody(tribar, glyphs, null, stage.ahead) : createMonument(tribar, glyphs), lantern = createLantern(), dust = createDust();
  stage.add(backdrop.draw, dust.draw, ...lantern.draws);
  stage.addToRig(...monument.draws);
  stage.aside = backdrop;
  const splay = createSplay(tribar), trade = createTrade(tribar, splay), echo = createEcho(tribar, trade);
  if (monument.echo !== false) stage.addToRig(echo.draw);
  stage.flights = trade;
  const voyage = createVoyage(tribar, () => intents.moved(), start);
  const sound = createSound(document.getElementById('sound'));   // off until the visitor turns it on
  const parts = {
    canvas, tribar, seam: createSeam(tribar), stage, monument, lantern, dust, backdrop, voyage, ui, sound, state, works, flags,
    intro: createIntro(tribar), tilt: createTilt(), splay, trade, echo, lifts: createLifts(tribar), idle: createIdle(tribar),
  };
  const frame = createFrame(parts, {
    pickStation: (x, y) => intents.pickStation(x, y),
    setFocus: (i, source) => intents.setFocus(i, source),
    leave: () => intents.leave(),
    traded: (map) => intents.traded(map),
    ready: () => { resolveReady(true); intents.ignited(); },
    abandon: recoverScene,
  });
  const intents = createIntents(parts, frame);
  const shuffle = createShuffle(document.getElementById('shuffle'), frame.shuffle);
  const themeMenu = createThemeMenu(document.getElementById('themes'), document.getElementById('themes-button'));
  const bending = createBending(document.getElementById('bending'), {
    at: () => frame.blockAt(), calm: () => reducedMotion.matches, changed: frame.remade,
  });
  let unbind = () => {};
  ui.setCurrent(start, true);
  // Back to a page the browser kept alive: the scene is still here, at the work it was leaving.
  const onPageShow = (e) => { if (e.persisted) intents.returned(); };
  window.addEventListener('pageshow', onPageShow);
  if (represent >= 0) ready.then(() => intents.activate(represent, leftByKeyboard));
  return {
    intents, frame,
    warm: () => stage.warm(RECOVERY.warmLimit),
    start() { unbind = bindInput(canvas, intents.input, document.getElementById('caption')); frame.start(); },
    putAway() { unbind(); unbind = () => {}; intents.setFocus(-1, ''); frame.putAway(true); },
    bringBack(i) { unbind = bindInput(canvas, intents.input, document.getElementById('caption')); frame.putAway(false); intents.travel(i); },
    dispose() { unbind(); window.removeEventListener('pageshow', onPageShow); frame.dispose(); sound.dispose(); shuffle.dispose(); themeMenu.dispose(); bending.dispose(); },
  };
}

/** What was carried over from all the themes gives way to the triangle once that stands there (src/carried.js). */
function landed(made) {
  if (app !== made) return;
  if (!root.classList.contains('is-drawn')) { requestAnimationFrame(() => landed(made)); return; }
  land(made.frame.blockPoints());
}

/** Context, parts, shaders, then the first frame: nothing is shown until it can move. */
async function openScene() {
  // (What was carried over is on the page before the work begins, which would hold it up.)
  ui.setCurrent(start, true);
  if (carried) await seen();
  const canvas = document.getElementById('stage');
  const context = await openContext(canvas);
  if (!context) { abandonScene(); return; }   // no WebGL here: loading again would not help
  try {
    const made = app = createApp(canvas, context);
    await made.warm();
    if (app === made) { made.start(); if (carried) landed(made); }   // the context may have been lost for good meanwhile
  } catch (err) { console.error('the scene could not be built', err); recoverScene(); }
}
if (!flags.noGL && works.length) openScene(); else abandonScene();

// The switch between the scene and the list (src/view.js), which has set the page's classes first.
/** The list is the page: the scene stops where it is, keeping its work, its door and its context. */
export function putAway() { app?.putAway(); }
/** Where each block stands on the page, and half its width there, CSS px (src/gallery.js); none while the scene is not up.
 *  @param id  rather where they will stand on a page that opens on this work; only while the scene is put away */
export function blocks(id) {
  if (!app || !root.classList.contains('is-live')) return null;
  const station = id === undefined ? -1 : Math.max(0, first.indexOf(id));
  return { ...app.frame.blockPoints(station), station };
}
/** The scene is the page again, the light on its way to the work the list was read to. */
export function bringBack(id) { app?.bringBack(indexOf(id)); }

// Test hooks.
const qa = () => import('./probe.js');
window.__demo = {
  ready,
  /** Present a work by id. `{ select: false }` only points at it, as hovering would. */
  goTo(id, { select = true } = {}) {
    const i = indexOf(id);
    if (i < 0 || !app) return false;
    if (select) return app.intents.activate(i);
    app.intents.focus(i);
    return true;
  },
  /** The second action on the presented work: through the door, then the link (unless ?stay=1). */
  open: () => (app ? app.intents.open() : false),
  /** CSS-pixel centres of a work's step (null without the scene) and of its rail tick. */
  locate(id) {
    const i = indexOf(id);
    if (i < 0) return null;
    return { step: app ? app.frame.stepPoint(i, { x: 0, y: 0 }) : null, tick: ui.tickPoint(i) };
  },
  state: () => ({
    ...(app ? app.frame.snapshot() : { current: null, selected: null, focus: null, phase: 'static', settled: true, renders: 0, context: 'none' }),
    markup: ui.adopted ? 'adopted' : 'built',
  }),
  /** Have the works change places now (`size`: how many blocks, else as the dice fall). */
  trade: (size) => (app ? app.frame.trade(size) : false),
  facePoints: () => (app ? app.frame.facePoints() : []),
  /** Drop and recover the WebGL context (WEBGL_lose_context); the page must survive both. */
  loseContext: () => { app?.frame.loseContext(); return !!app; },
  restoreContext: () => { app?.frame.restoreContext(); return !!app; },
  bench: (frames) => (app ? app.frame.bench(frames) : 0),
  /** What a frame costs and what it is made of (src/frame.js cost; design/homepage-demo/tools/bench.mjs). */
  cost: (frames, rounds) => (app ? app.frame.cost(frames, rounds) : null),
  /** What is drawn, in order, and what went wrong: a shader that did not build is named with the theme's hook and
   *  the line in it (static/flint/flint.js; design/homepage-demo/tools/check-themes.mjs reads this for every theme). */
  drawn: () => (app ? app.frame.drawn() : null),
  /** What each draw costs the card, in ms a frame: resolves to { timer, total, draws: [{ name, order, ms, share }] }
   *  (static/flint/flint.js profile). On a fast card ask at a large size, or the numbers are too small to tell apart. */
  profile: (frames, options) => (app ? app.frame.profile(frames, options) : Promise.resolve(null)),
  sharpness: (dpr) => (app ? app.frame.sharpness(dpr) : 0),
  /** The door's light transport against an independent line-of-sight test, model and GPU (src/probe.js,
   *  fetched on the first call, so it never loads for a visitor). Resolves to the result. */
  doorProbe: async (options) => { const probe = await qa(); return app ? app.frame.doorProbe(options, probe) : { error: 'no scene' }; },
  /** QA: hold the light at a point of the open door's frame ([out of the riser, up, along the wall], beams), or null. */
  doorPin: (at) => (app ? app.frame.doorPin(at) : false),
  /** The door and the step in front as drawn (no sprite): rose pixels, the riser, the tread, the spill (src/frame.js).
   *  Resolves to the result, as doorProbe. */
  doorLook: async (options) => { const probe = await qa(); return app ? app.frame.doorLook(options, probe) : { error: 'no scene' }; },
  /** The air alone (src/probe.js skyPicture). */
  skyLook: async (options) => { const probe = await qa(); return app ? app.frame.skyLook(options, probe) : { error: 'no scene' }; },
  /** The triangle alone (src/probe.js wholePicture). */
  wholeLook: async (options) => { const probe = await qa(); return app ? app.frame.wholeLook(options, probe) : { error: 'no scene' }; },
  /** The light's pool against the stone with the light off, along rays from the light (src/frame.js, src/probe.js). */
  poolLook: async (options) => { const probe = await qa(); return app ? app.frame.poolLook(options, probe) : { error: 'no scene' }; },
};
