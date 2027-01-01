#!/usr/bin/env node
// What the screen with all the themes (static/home/src/gallery.js) costs, each part of it by itself:
//   node tools/gallery-speed.mjs [--url http://localhost:5055]
//
// On a computer made two times slower, with a mouse, and a phone made four times slower, with a finger: the way in, rest, a hand on
// one block and across them all, the way out, and a choice. Pictures move there and nothing else: no block is drawn, no shader is built, the
// scene behind sleeps until the way out is over, and at rest the page does nothing at all. Last, the page opened by its address.
// Exits 1 when any of that is no longer so, or the page has an error. (On the way out the scene is drawn again, by software here, so
// that part is timed until it wakes.)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const at = process.argv.indexOf('--url'), url = at < 0 ? 'http://localhost:5055' : process.argv[at + 1];
const MOST = { typical: 20, worst: 120, rest: 40, leaves: 1250 };      // ms: a typical picture, the longest hold-up, all the work of 2 s at rest, from a press to the new page
const SCREENS = {
  computer: { slower: 2, window: { viewport: { width: 1280, height: 800 } } },
  phone: { slower: 4, window: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
};

const browser = await chromium.launch();
let over = false;
async function open(kind, address = '') {
  const { slower, window: size } = SCREENS[kind], context = await browser.newContext(size), page = await context.newPage(), wrong = [];
  page.on('pageerror', (e) => wrong.push(e.message));
  await page.addInitScript(() => {
    const seen = window.__seen = { drawn: 0, built: 0, gaps: [] }, G = WebGL2RenderingContext.prototype;
    for (const [name, count] of [['drawElements', 'drawn'], ['drawElementsInstanced', 'drawn'], ['drawArrays', 'drawn'], ['drawArraysInstanced', 'drawn'], ['linkProgram', 'built']]) { const own = G[name]; G[name] = function (...a) { seen[count]++; return own.apply(this, a); }; }
    new MutationObserver((_, o) => { if (document.getElementById('carried')) { window.__carried = true; o.disconnect(); } }).observe(document, { childList: true, subtree: true });
    let last = 0; const look = (t) => { if (!seen.looking) { last = 0; return; } if (last) seen.gaps.push(t - last); last = t; requestAnimationFrame(look); };
    seen.look = (on) => { const was = seen.looking; seen.looking = on; if (on && !was) requestAnimationFrame(look); };
  });
  const cdp = await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slower }); await cdp.send('Performance.enable');
  await page.goto(`${url}/?skipIntro=1${address}`);
  const busy = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value * 1000;
  const say = (name, text, bad) => { over ||= bad; console.log(`${kind.padEnd(9)} ${name.padEnd(12)} ${text}   ${bad ? 'OVER' : 'ok'}`); };
  /** One part: what is done, and for how long it is watched (or until `end` is so). */
  async function part(name, act, ms, end, most = MOST.typical) {
    await page.evaluate(() => { Object.assign(__seen, { drawn: 0, built: 0, gaps: [] }); __seen.look(true); });
    const from = Date.now(); await act();
    if (end) await page.waitForFunction(end); else await page.waitForTimeout(Math.max(0, ms - (Date.now() - from)));
    const { gaps, drawn, built } = await page.evaluate(() => { __seen.look(false); return { drawn: __seen.drawn, built: __seen.built, gaps: __seen.gaps.sort((a, b) => a - b) }; });
    const typical = gaps[gaps.length >> 1], worst = gaps.at(-1);
    // (The scene may finish the frame it was in as it goes to sleep, and is drawn once as it wakes.)
    const woken = end || name === 'way in';
    say(name, `${typical.toFixed(0)} ms a picture, worst ${worst.toFixed(0)}, ${drawn} drawn, ${built} shaders built`, typical > most || worst > MOST.worst || built > 0 || (!woken && drawn > 0));
  }
  async function rest() {
    await page.waitForTimeout(1500);
    await page.evaluate(() => { __seen.drawn = __seen.built = 0; }); const from = await busy(); await page.waitForTimeout(2000);
    const task = await busy() - from, { drawn, built } = await page.evaluate(() => ({ drawn: __seen.drawn, built: __seen.built }));
    say('rest', `${task.toFixed(0)} ms of work in 2 s, ${drawn} drawn, ${built} shaders built`, task > MOST.rest || drawn + built > 0);
  }
  const middle = (i) => page.evaluate((n) => { const r = document.querySelectorAll('.gallery__block')[n].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i);
  return { page, cdp, part, rest, middle, say, close: async () => { if (wrong.length) { over = true; console.log(kind, wrong.join('\n')); } await context.close(); } };
}
const all = (page) => page.evaluate(() => document.getElementById('themes-all').click());

async function through(kind) {
  const { page, cdp, part, rest, middle, say, close } = await open(kind);
  await page.waitForFunction(() => document.documentElement.classList.contains('is-live')); await page.waitForTimeout(3000);
  await part('way in', () => all(page), 1600);
  await page.waitForTimeout(kind === 'phone' ? 0 : 4000);       // (a computer fetches the films here)
  await rest();
  if (kind === 'phone') {
    const [x, y] = await middle(9), touch = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await part('a finger on', () => touch('touchStart'), 1500);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  } else {
    const [x, y] = await middle(9), [left, top] = await middle(0);
    await page.mouse.move(x - 60, y - 60); await part('pointing', () => page.mouse.move(x, y, { steps: 8 }), 1500);
    await part('across them', async () => { for (let i = 0; i < 60; i++) { await page.mouse.move(left + (i % 30) * 30, top + Math.floor(i / 30) * 150); await page.waitForTimeout(16); } }, 1800);
    await page.mouse.move(x, y); await page.mouse.down(); await part('dragging', async () => { for (let i = 0; i < 40; i++) { await page.mouse.move(x + i * 5, y - i * 3); await page.waitForTimeout(16); } await page.mouse.up(); }, 1500);
    await page.mouse.move(2, 400);
  }
  await page.waitForTimeout(800);
  await part('way out', () => page.keyboard.press('Escape'), 0, () => document.getElementById('gallery').hidden);
  await page.waitForTimeout(800); await all(page); await page.waitForTimeout(1600);
  const from = Date.now(); await part('a flight', () => page.evaluate(() => { [...document.querySelectorAll('.gallery__themes a')].find((a) => !a.hasAttribute('aria-current')).click(); }), 700, null, 34);      // (the pieces are cut meanwhile, one a picture; the blocks fly on the browser's own thread)
  await page.waitForURL(/[?&]theme=/, { waitUntil: 'commit' }); const left = Date.now() - from;
  // (The scene's own building holds the page up after its first picture, so when that was is asked of the browser.)
  const { block, first } = await page.waitForFunction(() => { const [paint] = performance.getEntriesByName('first-contentful-paint'); return paint && { block: window.__carried && !!document.querySelector('#carried.whole, .is-drawn'), first: paint.startTime }; }).then((h) => h.jsonValue());
  say('a choice', `the new page after ${left} ms, and the triangle on it ${first.toFixed(0)} ms later`, left > MOST.leaves || !block);
  await close();
}
async function address() {
  const { page, rest, say, close } = await open('phone', '&themes=all');
  await page.waitForFunction(() => document.getElementById('gallery').classList.contains('is-open')); await page.waitForTimeout(4000);
  say('by address', '', false); await rest(); await close();
}
// (One after another: each needs the machine to itself.)
await through('computer'); await through('phone'); await address();
await browser.close();
process.exit(over ? 1 : 0);
