#!/usr/bin/env node
// Pictures of every theme, and whether they are still the same pictures:
//   node tools/pictures.mjs --out before            (on the code as it was: git stash, or another checkout with --url)
//   node tools/pictures.mjs --out after --against before
//   [--themes a,b] [--gpu] [--allow N] [--url U] [--chrome P]
//
// Each theme is opened at a desk's size and a phone's, with the intro skipped and motion reduced (a still frame), and
// photographed once two photographs in a row are the same. With --against, each is compared with the picture of the
// same name there, pixel for pixel: a change to the renderer or to shared shader code that is meant to change nothing
// must leave every one identical. Exits 1 if any differs by more than --allow pixels (0 unless told), or is missing.
//
// In software (the default) the same code gives the same picture every time, on any machine, except `ice` and
// `nature`, where a few pixels (up to a few dozen) differ from run to run. --gpu draws on the machine's own card, and asks the
// page for no antialiasing (?antialias=0): with it, a card's first frame into a new buffer is not the same twice on
// every driver, so pictures could not be compared.
import fs from 'node:fs';
import path from 'node:path';
import { arg, has, open, rendererOf, themes } from './browser.mjs';

const out = arg('out'), against = arg('against'), allow = Number(arg('allow', 0));
if (!out) { console.error('--out DIR: where the pictures go'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const VIEWS = { desk: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };
const { browser, url, gpu, close } = await open();
let renderer = '', changed = 0, failed = 0, n = 0;

/** How many pixels of two PNGs differ (counted in a page, which can read them), or -1 when their sizes do. */
const differing = (page, a, b) => page.evaluate(async ([x, y]) => {
  const read = async (b64) => { const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob()); const c = new OffscreenCanvas(image.width, image.height), g = c.getContext('2d'); g.drawImage(image, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
  const [p, q] = [await read(x), await read(y)];
  if (p.width !== q.width || p.height !== q.height) return -1;
  let count = 0;
  for (let i = 0; i < p.data.length; i += 4) if (p.data[i] !== q.data[i] || p.data[i + 1] !== q.data[i + 1] || p.data[i + 2] !== q.data[i + 2] || p.data[i + 3] !== q.data[i + 3]) count++;
  return count;
}, [a.toString('base64'), b.toString('base64')]);

for (const theme of themes()) for (const [view, options] of Object.entries(VIEWS)) {
  const context = await browser.newContext({ ...options, reducedMotion: 'reduce' }), page = await context.newPage(), name = `${theme}-${view}.png`;
  n++;
  try {
    await page.goto(`${url}/?skipIntro=1&theme=${theme}${gpu ? '&antialias=0' : ''}`);
    await page.waitForFunction(() => window.__demo?.state().renders > 0, null, { timeout: 120000 });
    renderer ||= await rendererOf(page);
    await page.evaluate(() => document.fonts.ready);
    let png = null, last = null;
    for (let i = 0; i < 40; i++) { await page.waitForTimeout(400); png = await page.screenshot(); if (last && png.equals(last)) break; last = png; }
    fs.writeFileSync(path.join(out, name), png);
    if (against) {
      const other = path.join(against, name);
      if (!fs.existsSync(other)) { console.log(`MISSING  ${name}: no such picture in ${against}`); failed++; }
      else {
        const was = fs.readFileSync(other), count = was.equals(png) ? 0 : await differing(page, was, png);
        if (count !== 0) changed++;
        if (count < 0 || count > allow) { failed++; console.log(`CHANGED  ${name}: ${count < 0 ? 'another size' : `${count} pixels differ`}`); } else if (count) console.log(`near     ${name}: ${count} pixels differ`);
      }
    }
  } catch (err) { failed++; console.log(`FAILED   ${name}: ${String(err).split('\n')[0]}`); }
  await context.close();
}
await close();
console.log(against ? `${n - changed} of ${n} pictures identical to ${against}${failed ? `, ${failed} failed` : ''} (${renderer})` : `${n - failed} pictures in ${out} (${renderer})`);
process.exit(failed ? 1 : 0);
