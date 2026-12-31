#!/usr/bin/env node
// Where a frame's time goes, draw by draw, theme by theme:
//   node tools/profile.mjs --gpu [--themes a,b] [--size 2560x1440] [--dpr 2] [--present 3] [--frames 12] [--json] [--url U] [--chrome P]
//
// Opens each theme, lets it come to rest, and asks the renderer what each draw costs the card
// (window.__demo.profile(): static/flint/flint.js profile). On a card the browser lets time itself the numbers are the
// card's own; without --gpu the page is drawn in software, where a millisecond means little but the shares between
// draws still point at the dear one. A fast card finishes this scene in well under a millisecond at a desk's size, so
// the page is opened LARGE (5120 x 2880 device pixels unless told otherwise): what a draw costs there, divided by how many
// times more pixels that is than the screen in question, is about what it costs on it, and the order of the draws by
// cost is the same. --present N presents the Nth work first (the door open, the light at it), which is the dearest
// state of most themes.
import { arg, has, open, rendererOf, themes } from './browser.mjs';

const [width, height] = arg('size', '2560x1440').split('x').map(Number), dpr = Number(arg('dpr', 2)), frames = Number(arg('frames', 12));
const present = arg('present') === undefined ? null : Number(arg('present'));
const { browser, url, close } = await open();
const report = [];
let renderer = '';
for (const theme of themes()) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, reducedMotion: 'reduce' }), page = await context.newPage();
  const row = { theme, pixels: 0, timer: '', total: 0, draws: [], said: [] };
  page.on('pageerror', (e) => row.said.push(String(e).split('\n')[0]));
  page.on('console', (m) => { if (m.type() === 'error') row.said.push(m.text().split('\n')[0].slice(0, 200)); });
  try {
    await page.goto(`${url}/?skipIntro=1&theme=${theme}`);
    await page.waitForFunction(() => window.__demo?.state().renders > 0, null, { timeout: 120000 });
    renderer ||= await rendererOf(page);
    if (present !== null) await page.evaluate((k) => { const ids = [...document.querySelectorAll('#rail a')].map((a) => a.dataset.id); window.__demo.goTo(ids[k % ids.length]); }, present);
    for (let i = 0, last = -1; i < 40; i++) { await page.waitForTimeout(250); const s = await page.evaluate(() => window.__demo.state()); if (s.settled && s.renders === last) break; last = s.renders; }
    const got = await page.evaluate((n) => window.__demo.profile(n).then((p) => ({ ...p, size: window.__demo.drawn().size })), frames);
    Object.assign(row, { pixels: got.size[0] * got.size[1], size: got.size, timer: got.timer, total: got.total, draws: got.draws });
  } catch (err) { row.said.push(`failed: ${String(err).split('\n')[0]}`); }
  await context.close();
  report.push(row);
  if (has('json')) continue;
  console.log(`${theme.padEnd(11)} ${row.total.toFixed(2).padStart(7)} ms a frame at ${row.size ? row.size.join(' x ') : '?'} (${row.timer})   ${row.draws.filter((d) => d.share >= 0.02).sort((a, b) => b.ms - a.ms).map((d) => `${d.name} ${d.ms.toFixed(2)}`).join(', ')}`);
  for (const s of row.said) console.log(`  ${s}`);
}
await close();
if (has('json')) console.log(JSON.stringify({ renderer, report }, null, 1)); else console.log(`drawn by: ${renderer}`);
