// What the browser tools here share (check-themes, profile, look): this folder served over HTTP, a headless browser
// on the software renderer or on the machine's own card, and the list of themes.
//   --url U       a site that is already up (the Flask app, the live site) instead of serving this folder
//   --chrome P    the browser to run (or CHROME=P); else playwright's own
//   --gpu         draw on the machine's graphics card (headless, through EGL) instead of in software
//   --themes a,b  only these
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url), here = path.dirname(fileURLToPath(import.meta.url));
export const demo = path.join(here, '..'), root = path.join(here, '../../../app/static/site/themes');
export const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
export const has = (name) => process.argv.includes(`--${name}`);

/** The themes asked for, or all of them: the void, then every folder with a theme.css (the hidden ones too: they are
 *  still drawn when asked for). */
export function themes() {
  const asked = arg('themes', '')?.split(',').filter(Boolean);
  return asked.length ? asked : ['void', ...fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'theme.css'))).sort()];
}

/** This folder over HTTP, for as long as the tool runs (its links into app/static are followed). */
function serve() {
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
  const server = http.createServer((req, res) => {
    let file = path.join(demo, path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!file.startsWith(demo)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** A browser and the site's address: { browser, url, gpu, close() }. */
export async function open() {
  let chromium;
  try { ({ chromium } = require('playwright')); } catch { try { ({ chromium } = require('playwright-core')); } catch { console.error('needs playwright (npm i playwright), or playwright-core with --chrome'); process.exit(2); } }
  const server = arg('url') ? null : await serve(), chrome = arg('chrome', process.env.CHROME), gpu = has('gpu');
  const browser = await chromium.launch({
    ...(chrome ? { executablePath: chrome } : {}),
    args: gpu ? ['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  return { browser, gpu, url: arg('url') || `http://127.0.0.1:${server.address().port}`, async close() { await browser.close(); server?.close(); } };
}

/** What draws WebGL in a page: the card's name, or the software renderer's. */
export const rendererOf = (page) => page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2'), d = gl?.getExtension('WEBGL_debug_renderer_info');
  return gl ? String(d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : 'no WebGL 2';
});
