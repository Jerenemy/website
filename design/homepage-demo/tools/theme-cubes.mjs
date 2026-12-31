// The pictures the homepage's gallery of themes is made of (static/home/src/gallery.js): for each theme, three faces of its
// own blocks, seen square on (front, right, top; side by side in one file), and its air alone. Run it when a theme's blocks
// or air change, or for a new theme (which until then stands in the gallery as its icon):
//
//   node tools/theme-cubes.mjs [theme ...] [--url http://localhost:5055] [--sky-only | --cubes-only]
//
// It writes app/static/site/gallery/<theme>.webp and <theme>-sky.webp from the running site.
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2), at = args.indexOf('--url'), site = at >= 0 ? args.splice(at, 2)[1] : 'http://localhost:5055';
const skyOnly = args.includes('--sky-only'), cubesOnly = args.includes('--cubes-only');
const root = new URL('../../../app/static/site/', import.meta.url).pathname, out = `${root}gallery/`;
const SIZE = 256, SHARP = 2;     // px a face; how much finer it is drawn first
// Which faces: [block, 'side' | 'top' | 'bare' (a top without its mark) | 'door' (a side with the light in its slot), what the blocks are made of (a theme of several forms)].
const FACES = {
  void: [[0, 'door'], [0, 'side'], [3, 'bare']], chalk: [[0, 'door'], [0, 'side'], [3, 'bare']],
  wood: [[0, 'side'], [4, 'side'], [0, 'top']], porcelain: [[4, 'side'], [0, 'side'], [0, 'top']],
  glass: [[2, 'side'], [14, 'side'], [0, 'top']], lantern: [[3, 'side'], [5, 'side'], [0, 'top']],
  ukiyo: [[0, 'side'], [3, 'side'], [12, 'top']], worlds: [[1, 'side'], [8, 'side'], [12, 'top']],
  minecraft: [[2, 'side'], [3, 'side'], [3, 'bare']], spirit: [[4, 'side'], [2, 'side'], [0, 'top']],
  lego: [[0, 'side'], [1, 'side'], [0, 'top']], elements: [[0, 'side', 'water'], [2, 'side', 'fire'], [0, 'top', 'plant']],
};
const LIGHT = { void: ['#ff6a34', '#c4270a'], chalk: ['#8fdcf6', '#d3f1fb'] };   // in the slot
const USUAL = [[4, 'side'], [2, 'side'], [0, 'top']];

const named = args.filter((a) => !a.startsWith('--')), themes = named.length ? named : ['void', ...readdirSync(`${root}themes`, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

async function open(theme, form, size, bare = false) {
  // Noon on a summer's day, for a theme that keeps the hours.
  const context = await browser.newContext({ viewport: size, timezoneId: 'UTC' }), page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-06-15T13:00:00Z'));
  page.on('pageerror', (e) => console.error(theme, e.message));
  if (bare) await page.route('**/glyphs.js*', async (route) => { const got = await route.fetch(); await route.fulfill({ response: got, body: (await got.text()).replace('export const glyphOf', 'export const glyphOf = () => ({ strokes: [], dot: [12, 12, 0.01] }); const drawn') }); });
  await page.goto(`${site}/?skipIntro=1&theme=${theme}${form ? `&bending=${form}` : ''}`);
  await page.waitForFunction(() => window.__demo?.state().renders > 2);
  return page;
}

async function cube(theme) {
  const faces = FACES[theme] ?? USUAL, tiles = [];
  for (const form of new Set(faces.map((f) => f[2]))) {
    const page = await open(theme, form, { width: 700, height: 600 }, faces.some((f) => f[1] === 'bare'));
    // The light goes away from the blocks that are looked at, so that none of them is coloured by it.
    const far = await page.evaluate(() => { const all = [...document.querySelectorAll('#rail a')]; return all[Math.round(all.length * 0.6)].dataset.id; });
    await page.evaluate((id) => __demo.goTo(id, { select: false }), far);
    for (const [k, [block, kind, own]] of faces.entries()) {
      if (own !== form) continue;
      tiles[k] = await page.evaluate(async ([block_, kind_, size]) => {
        for (const axis of [0, 1, 2]) {
          const look = await __demo.faceLook({ block: block_, axis, size, reach: 0.965 });
          if (!look.travel && look.tread === (kind_ === 'top' || kind_ === 'bare')) return { ...look, door: kind_ === 'door' };
        }
      }, [block, kind, SIZE * SHARP]);
    }
    if (tiles.filter(Boolean).length === faces.length) {
      const picture = await page.evaluate(([looks, size, light]) => {
        const strip = Object.assign(document.createElement('canvas'), { width: size * 3, height: size }), to = strip.getContext('2d'); to.imageSmoothingQuality = 'high';
        looks.forEach((look, k) => {
          const raw = Uint8ClampedArray.from(atob(look.pixels), (c) => c.charCodeAt(0)), n = look.size, one = Object.assign(document.createElement('canvas'), { width: n, height: n }), on = one.getContext('2d'), flat = new ImageData(n, n);
          for (let y = 0; y < n; y++) flat.data.set(raw.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4);
          on.putImageData(flat, 0, 0);
          // Round its corners the block is not there: they are filled from the face itself, drawn a little larger underneath.
          to.save(); to.beginPath(); to.rect(k * size, 0, size, size); to.clip();
          for (const more of [1.5, 1.3, 1.2, 1.12, 1.07, 1.03, 1]) to.drawImage(one, k * size + size * (1 - more) / 2, size * (1 - more) / 2, size * more, size * more);
          if (look.door) {
            const glow = to.createLinearGradient(0, size * 0.26, 0, size * 0.74); light.forEach((c, i) => glow.addColorStop(i, c));
            to.fillStyle = glow; to.beginPath(); to.roundRect(k * size + size * 0.16, size * 0.27, size * 0.68, size * 0.46, size * 0.02); to.fill();
            const shade = to.createLinearGradient(0, size * 0.27, 0, size * 0.37); shade.addColorStop(0, 'rgb(0 0 0 / 0.38)'); shade.addColorStop(1, 'rgb(0 0 0 / 0)'); to.fillStyle = shade; to.fill();
          }
          to.restore();
        });
        return strip.toDataURL('image/webp', 0.86);
      }, [tiles, SIZE, LIGHT[theme]]);
      save(`${theme}.webp`, picture);
    }
    await page.context().close();
  }
}
async function sky(theme) {
  const page = await open(theme, null, { width: 1280, height: 800 });
  save(`${theme}-sky.webp`, await page.evaluate(() => __demo.faceLook({ sky: true, quality: 0.55 })));
  await page.context().close();
}
function save(name, url) { const bytes = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(out + name, bytes); console.log(name.padEnd(24), `${(bytes.length / 1024).toFixed(0)} KB`); }

const jobs = themes.flatMap((t) => [...(skyOnly ? [] : [() => cube(t)]), ...(cubesOnly ? [] : [() => sky(t)])]);
await Promise.all([0, 1, 2].map(async () => { let job; while ((job = jobs.shift())) await job(); }));
await browser.close();
