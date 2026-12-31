#!/usr/bin/env node
// What the screen with all the themes (static/home/src/gallery.js) costs a phone:
//   node tools/gallery-speed.mjs [--url http://localhost:5055]
//
// The page is opened with a phone's window and finger on a processor made four times slower, once from the homepage's own
// button and once by its address. Pictures fly in, and hang there: no block is drawn, no shader is built, the scene behind
// sleeps, and once all hang still the page does nothing at all. Exits 1 when any of that is no longer so, or the page has an error.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const at = process.argv.indexOf('--url'), url = at < 0 ? 'http://localhost:5055' : process.argv[at + 1], SLOWER = 4;
const MOST = { opening: 34, worst: 250, task: 40 };      // ms: a typical picture on the way in, the longest hold-up, and all the work of 3 s at rest

const browser = await chromium.launch();
let over = false;
for (const how of ['button', 'address']) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await context.newPage(), wrong = [];
  page.on('pageerror', (e) => wrong.push(e.message));
  await page.addInitScript(() => {
    const seen = window.__seen = { drawn: 0, built: 0, gaps: [] }, G = WebGL2RenderingContext.prototype;
    for (const [name, count] of [['drawElements', 'drawn'], ['drawElementsInstanced', 'drawn'], ['drawArrays', 'drawn'], ['drawArraysInstanced', 'drawn'], ['linkProgram', 'built']]) { const own = G[name]; G[name] = function (...a) { seen[count]++; return own.apply(this, a); }; }
    let last = 0; const look = (t) => { if (seen.looking) { if (last) seen.gaps.push(t - last); last = t; requestAnimationFrame(look); } else last = 0; }; seen.look = (on) => { seen.looking = on; if (on) requestAnimationFrame(look); };
  });
  const cdp = await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOWER }); await cdp.send('Performance.enable');
  const busy = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value * 1000;
  const reset = (looking) => page.evaluate((on) => { Object.assign(__seen, { drawn: 0, built: 0, gaps: [] }); __seen.look(on); }, looking);
  await page.goto(`${url}/?skipIntro=1${how === 'address' ? '&themes=all' : ''}`);
  if (how === 'button') { await page.waitForTimeout(6000); await page.evaluate(() => document.getElementById('themes-all').click()); }
  await page.waitForFunction(() => !document.getElementById('gallery').hidden); await page.waitForTimeout(250);
  await reset(true); await page.waitForTimeout(3000);
  const opening = await page.evaluate(() => ({ ...__seen, gaps: [...__seen.gaps].sort((a, b) => a - b), look: 0 }));
  await reset(false); await page.waitForTimeout(8000);
  await reset(false); const from = await busy(); await page.waitForTimeout(3000); const task = await busy() - from, rest = await page.evaluate(() => ({ drawn: __seen.drawn, built: __seen.built }));
  const typical = opening.gaps[opening.gaps.length >> 1], worst = opening.gaps.at(-1);
  const bad = typical > MOST.opening || worst > MOST.worst || task > MOST.task || opening.drawn + opening.built + rest.drawn + rest.built > 0 || wrong.length > 0; over ||= bad;
  console.log(`${how.padEnd(8)} opening: ${typical.toFixed(0)} ms a picture, worst ${worst.toFixed(0)}, ${opening.drawn} drawn, ${opening.built} shaders built   at rest: ${task.toFixed(0)} ms of work in 3 s, ${rest.drawn} drawn, ${rest.built} built   ${bad ? 'OVER' : 'ok'}${wrong.map((e) => `\n  ${e}`).join('')}`);
  await context.close();
}
await browser.close();
process.exit(over ? 1 : 0);
