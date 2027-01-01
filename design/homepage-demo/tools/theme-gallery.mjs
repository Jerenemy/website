// The pictures of the homepage's gallery of themes (static/home/src/gallery.js): for each theme one of its own blocks as
// src/blocks.js draws it, the same block from nearer by, and filmed as it makes a quarter turn, its air alone, and the whole triangle alone. The page itself draws nothing, so
// run this when a theme's blocks or air change, or for a new theme (which until then stands in the gallery as its icon):
//
//   node tools/theme-gallery.mjs [theme ...] [--url http://localhost:5055] [--sky-only | --blocks-only | --turns-only | --whole-only] [--works 12]
//
// It writes app/static/site/gallery/<theme>.webp, <theme>-near.webp, <theme>-turn.webp, <theme>-sky.webp and <theme>-whole-<works>.webp from the running site.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2), at = args.indexOf('--url'), site = at >= 0 ? args.splice(at, 2)[1] : 'http://localhost:5055';
const skyOnly = args.includes('--sky-only'), blocksOnly = args.includes('--blocks-only'), turnsOnly = args.includes('--turns-only'), wholeOnly = args.includes('--whole-only');
const root = new URL('../../../app/static/site/', import.meta.url).pathname, out = `${root}gallery/`;
// How many works the site shows, which is how many blocks a triangle has: its picture is for that many only (--works N when it changes).
const works = Number(args.includes('--works') ? args.splice(args.indexOf('--works'), 2)[1] : 12);
const SIZE = 512, NEAR = 1024, SHARP = 2;     // px, in its place and once it is chosen; how much finer each is drawn first
// The turn: its pictures, row by row on one sheet; how large each is, and how many beams across (src/gallery.js TURN has the first two too).
const TURN = { across: 6, down: 4, size: 400, beams: 2 };
const named = args.filter((a) => !a.startsWith('--')), themes = named.length ? named : ['void', ...readdirSync(`${root}themes`, { withFileTypes: true }).filter((d) => d.isDirectory() && !existsSync(`${root}themes/${d.name}/hidden`)).map((d) => d.name)];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

async function open(theme, address, size, more = {}) {
  // Noon on a summer's day, for a theme that keeps the hours.
  const context = await browser.newContext({ viewport: size, timezoneId: 'UTC', reducedMotion: address?.includes('themes=all') ? 'reduce' : 'no-preference', ...(more.reducedMotion && { ...more, deviceScaleFactor: 2 }) }), page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-06-15T13:00:00Z'));
  page.on('pageerror', (e) => console.error(theme, e.message));
  if (address) await page.goto(site + address);
  return page;
}
async function block(theme) {
  // The list, not the scene: nothing else is drawn meanwhile. Its own air lies behind it, for a block that is seen through.
  const page = await open(theme, '/?view=list&themes=all', { width: 900, height: 700 });
  const [still, near, film] = await page.evaluate(async ([name, size, near, sharp, turn]) => {
    // (The sources name what draws them by its bare name; a page that is served built has no import map to say where that is.)
    if (!document.querySelector('script[type=importmap]')) document.head.append(Object.assign(document.createElement('script'), { type: 'importmap', textContent: '{"imports":{"flint":"/static/flint/flint.js"}}' }));
    const slot = document.querySelector(`#gallery li[data-theme="${name}"]`), { createBlocks, STILL } = await import('/static/home/src/blocks.js'), { V, Q } = await import('/static/site/works/turn.js');
    const canvas = document.createElement('canvas'), drawn = createBlocks(canvas);
    let air = null; if (slot.dataset.sky) { air = new Image(); air.src = slot.dataset.sky; await air.decode().catch(() => { air = null; }); }
    const one = await drawn.add({ name, url: slot.dataset.scene, accent: slot.dataset.accent });
    // Its own upright as it is seen on the page, which it turns about.
    const up = new V(0, 1, 0).turn(new Q().euler(0.6155, -Math.PI / 4, 0)), turned = new Q(), here = { x: 0, y: 0, z: 0 };
    let clock = 0;      // (which goes on a little: a body that stands in stopped time stays as it was drawn)
    const picture = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), to = c.getContext('2d'); to.imageSmoothingQuality = 'high'; return [c, to]; };
    const frame = (n, beams, angle) => { one.place(here, turned.about(up, angle), n / beams, 1 + (clock += 1e-3)); drawn.draw([one]); };
    const sized = (n) => { drawn.size(n, n, 1); drawn.sky(air, slot.dataset.bg, 0.42); };
    const still = (n) => { sized(n * sharp); frame(n * sharp, STILL, 0); const [c, on] = picture(n, n); on.drawImage(canvas, 0, 0, n, n); return c.toDataURL('image/webp', n > size ? 0.84 : 0.9); };
    sized(size * sharp);
    for (let t = 0; t <= 60; t++) one.place(here, turned.about(up, 0), size * sharp / STILL, t / 60);
    const stills = [still(size), still(near)];
    // Close together where the turn begins and ends, and it is slow; further apart where it is fast.
    const n = turn.across * turn.down, [film, to] = picture(turn.across * turn.size, turn.down * turn.size);
    sized(turn.size * sharp);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1); frame(turn.size * sharp, turn.beams, Math.PI / 2 * u * u * (3 - 2 * u));
      to.drawImage(canvas, (i % turn.across) * turn.size, Math.floor(i / turn.across) * turn.size, turn.size, turn.size);
    }
    return [...stills, film.toDataURL('image/webp', 0.8)];
  }, [theme, SIZE, NEAR, SHARP, TURN]);
  if (!turnsOnly) { save(`${theme}.webp`, still); save(`${theme}-near.webp`, near); }
  save(`${theme}-turn.webp`, film);
  await page.context().close();
}
async function sky(theme) {
  const page = await open(theme, `/?skipIntro=1&theme=${theme}`, { width: 1280, height: 800 });
  await page.waitForFunction(() => window.__demo?.state().renders > 2);
  save(`${theme}-sky.webp`, await page.evaluate(() => __demo.skyLook({ quality: 0.55 })));
  await page.context().close();
}
async function whole(theme) {
  // (Without their names the works have no marks, and their blocks are bare: which block has whose mark is set in the admin, and comes with the scene.)
  const page = await open(theme, null, { width: 1500, height: 1200 }, { reducedMotion: 'reduce' });
  await page.route((url) => url.pathname === '/', async (route) => { const got = await route.fetch(); await route.fulfill({ response: got, body: (await got.text()).replace(/"id": ?"/g, '"bare": "') }); });
  await page.goto(`${site}/?skipIntro=1&theme=${theme}&n=${works}`);
  await page.waitForFunction(() => window.__demo?.state().renders > 0);
  save(`${theme}-whole-${works}.webp`, await page.evaluate(async () => { __demo.sharpness(2); return (await __demo.wholeLook({ size: 1400 })).picture; }));
  await page.context().close();
}
function save(name, url) { const bytes = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(out + name, bytes); console.log(name.padEnd(24), `${(bytes.length / 1024).toFixed(0)} KB`); }

const jobs = themes.flatMap((t) => [...(blocksOnly || turnsOnly || wholeOnly ? [] : [() => sky(t)]), ...(skyOnly || wholeOnly ? [] : [() => block(t)]), ...(wholeOnly || !(skyOnly || blocksOnly || turnsOnly) ? [() => whole(t)] : [])]);
await Promise.all([0, 1, 2].map(async () => { let job; while ((job = jobs.shift())) await job(); }));
await browser.close();
