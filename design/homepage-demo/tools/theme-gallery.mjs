// The stills the homepage's gallery of themes begins with (static/home/src/gallery.js): for each theme, one of its own blocks
// as src/blocks.js draws it, and its air alone. Run it when a theme's blocks or air change, or for a new theme (which until
// then stands in the gallery as its icon):
//
//   node tools/theme-gallery.mjs [theme ...] [--url http://localhost:5055] [--sky-only | --blocks-only]
//
// It writes app/static/site/gallery/<theme>.webp and <theme>-sky.webp from the running site.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2), at = args.indexOf('--url'), site = at >= 0 ? args.splice(at, 2)[1] : 'http://localhost:5055';
const skyOnly = args.includes('--sky-only'), blocksOnly = args.includes('--blocks-only');
const root = new URL('../../../app/static/site/', import.meta.url).pathname, out = `${root}gallery/`;
const SIZE = 512, SHARP = 2;     // px; how much finer it is drawn first
const named = args.filter((a) => !a.startsWith('--')), themes = named.length ? named : ['void', ...readdirSync(`${root}themes`, { withFileTypes: true }).filter((d) => d.isDirectory() && !existsSync(`${root}themes/${d.name}/hidden`)).map((d) => d.name)];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

async function open(theme, address, size) {
  // Noon on a summer's day, for a theme that keeps the hours.
  const context = await browser.newContext({ viewport: size, timezoneId: 'UTC', reducedMotion: address.includes('themes=all') ? 'reduce' : 'no-preference' }), page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-06-15T13:00:00Z'));
  page.on('pageerror', (e) => console.error(theme, e.message));
  await page.goto(site + address);
  return page;
}
async function block(theme) {
  // The list, not the scene: nothing else is drawn meanwhile. Its own air lies behind it, for a block that is seen through.
  const page = await open(theme, '/?view=list&themes=all', { width: 900, height: 700 });
  save(`${theme}.webp`, await page.evaluate(async ([name, size, sharp]) => {
    // (The sources name what draws them by its bare name; a page that is served built has no import map to say where that is.)
    if (!document.querySelector('script[type=importmap]')) document.head.append(Object.assign(document.createElement('script'), { type: 'importmap', textContent: '{"imports":{"flint":"/static/flint/flint.js"}}' }));
    const slot = document.querySelector(`#gallery li[data-theme="${name}"]`), { createBlocks, STILL } = await import('/static/home/src/blocks.js');
    const canvas = document.createElement('canvas'), drawn = createBlocks(canvas), n = size * sharp;
    drawn.size(n, n, 1);
    let air = null; if (slot.dataset.sky) { air = new Image(); air.src = slot.dataset.sky; await air.decode().catch(() => { air = null; }); }
    drawn.sky(air, slot.dataset.bg, 0.42);
    const one = await drawn.add({ name, url: slot.dataset.scene, accent: slot.dataset.accent });
    for (let t = 0; t <= 60; t++) one.place({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }, n / STILL, t / 60);
    drawn.draw([one]);
    const picture = Object.assign(document.createElement('canvas'), { width: size, height: size }), to = picture.getContext('2d'); to.imageSmoothingQuality = 'high';
    to.drawImage(canvas, 0, 0, size, size);
    return picture.toDataURL('image/webp', 0.9);
  }, [theme, SIZE, SHARP]));
  await page.context().close();
}
async function sky(theme) {
  const page = await open(theme, `/?skipIntro=1&theme=${theme}`, { width: 1280, height: 800 });
  await page.waitForFunction(() => window.__demo?.state().renders > 2);
  save(`${theme}-sky.webp`, await page.evaluate(() => __demo.skyLook({ quality: 0.55 })));
  await page.context().close();
}
function save(name, url) { const bytes = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(out + name, bytes); console.log(name.padEnd(24), `${(bytes.length / 1024).toFixed(0)} KB`); }

const jobs = themes.flatMap((t) => [...(blocksOnly ? [] : [() => sky(t)]), ...(skyOnly ? [] : [() => block(t)])]);
await Promise.all([0, 1, 2].map(async () => { let job; while ((job = jobs.shift())) await job(); }));
await browser.close();
