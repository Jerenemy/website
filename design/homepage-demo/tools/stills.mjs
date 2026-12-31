// The homepage's first picture: each theme's air with nothing in it yet, which is also where its arrival begins. The page shows
// it at once and lays the live scene over it when that can move (templates/home.html, static/home/styles.css .still).
// Run it when a theme's air changes, or for a new theme:
//
//   node design/homepage-demo/tools/stills.mjs [theme ...] [--url http://localhost:5000]
//
// It writes app/static/site/stills/<theme>-<shape>.webp from the running site, one for each shape of window (the shapes and which
// windows get them: STILLS in app/design.py): an air is painted to the window's proportions, so one picture would not lie under it.
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2), at = args.indexOf('--url'), site = at >= 0 ? args.splice(at, 2)[1] : 'http://localhost:5000';
const root = new URL('../../../app/static/site/', import.meta.url).pathname, out = `${root}stills/`;
// Each is taken at the widest window it is for: a narrower one sees less at the sides, as the air itself does it.
const phone = { deviceScaleFactor: 1.5, isMobile: true, hasTouch: true };
const SHAPES = {
  tall: { viewport: { width: 418, height: 760 }, ...phone }, stout: { viewport: { width: 422, height: 660 }, ...phone }, tablet: { viewport: { width: 840, height: 800 }, hasTouch: true, isMobile: true },
  square: { viewport: { width: 1160, height: 800 } }, wide: { viewport: { width: 1360, height: 800 } }, broad: { viewport: { width: 1440, height: 800 } },
};
const MOST = 14 * 1024;      // bytes: it goes ahead of the scene itself, so it may not hold that up
const NONE = ['minecraft'];  // its sky is the hour's: no one picture is right
const themes = args.length ? args : ['void', ...readdirSync(`${root}themes`, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)].filter((t) => !NONE.includes(t));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const theme of themes) for (const [shape, size] of Object.entries(SHAPES)) {
  // Asked for less motion the scene's clock stands at its first moment, which is the moment the live one starts from.
  const context = await browser.newContext({ ...size, reducedMotion: 'reduce' }), page = await context.newPage();
  page.on('pageerror', (e) => console.error(theme, e.message));
  await page.goto(`${site}/?theme=${theme}`);
  await page.waitForFunction(() => window.__demo?.state().renders > 0);
  let bytes;
  for (const quality of [0.72, 0.6, 0.48, 0.36, 0.26]) {
    bytes = Buffer.from((await page.evaluate((q) => __demo.faceLook({ sky: true, quality: q }), quality)).split(',')[1], 'base64');
    if (bytes.length <= MOST) break;
  }
  writeFileSync(`${out}${theme}-${shape}.webp`, bytes);
  console.log(`${theme}-${shape}`.padEnd(18), `${(bytes.length / 1024).toFixed(1)} KB`);
  await context.close();
}
await browser.close();
