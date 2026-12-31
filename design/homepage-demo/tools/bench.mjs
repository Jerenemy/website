#!/usr/bin/env node
// The homepage's speed, theme by theme, against its budget:
//   node tools/bench.mjs [--url http://localhost:5000] [--themes a,b] [--save file.json] [--against file.json] [--no-budget]
//
// Each theme's page is opened at one size and one pixel ratio, and asked what a frame costs (window.__demo.cost:
// script and GPU together, drained by a readback). Milliseconds depend on the machine, so each is also given in UNITS:
// divided by the time the same machine takes over a fixed reference drawing (REFERENCE, below), measured just before
// and just after. The budget (speed-budget.json) is in units, so it means the same on a laptop, on a build machine
// that draws in software, and a year from now: the most units a frame of each theme may cost (`most`, or its own under
// `themes`), the ms of script in one, and the triangles. The figures leave about a quarter over what was measured, which is
// the noise of a busy machine. Exits 1 when a theme is over. Needs playwright; --gpu draws on the machine's own card, in a
// window. In any browser, on any device, `__demo.cost()` in the console says the same of the page it is on, in ms.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url), here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = require('playwright');
const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const root = path.join(here, '../../../app/static/site/themes');
const url = arg('url', 'http://localhost:5000');
const themes = arg('themes', '')?.split(',').filter(Boolean);
if (!themes.length) themes.push('void', ...fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'theme.css')) && !fs.existsSync(path.join(root, d, 'hidden'))).sort());
const against = arg('against') ? JSON.parse(fs.readFileSync(arg('against'))) : null;
const budget = JSON.parse(fs.readFileSync(path.join(here, 'speed-budget.json')));
const VIEW = { width: 1280, height: 800 }, DPR = 1;

/** A fixed amount of the kind of work the page does: value noise over a square, drawn and read back. */
const REFERENCE = () => {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const gl = c.getContext('webgl2'), program = gl.createProgram();
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${text}`); gl.compileShader(s); gl.attachShader(program, s); };
  shader(gl.VERTEX_SHADER, 'void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }');
  shader(gl.FRAGMENT_SHADER, `out vec4 o; float h(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
    void main() { float s = 0.0; for (int i = 0; i < 24; i++) { vec3 p = vec3(gl_FragCoord.xy * 0.03, float(i)); vec3 c = floor(p), f = fract(p); s += mix(h(c), h(c + 1.0), f.x * f.y) * sqrt(f.x + 1.0); } o = vec4(s / 24.0); }`);
  gl.linkProgram(program); gl.useProgram(program);
  const pixel = new Uint8Array(4), draw = (n) => { const t = performance.now(); for (let i = 0; i < n; i++) gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return (performance.now() - t) / n; };
  draw(4);
  const times = Array.from({ length: 9 }, () => draw(8)).sort((a, b) => a - b);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return times[4];
};

const software = !process.argv.includes('--gpu');
const browser = await chromium.launch({ headless: software, args: software ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [] });
const out = {};
let failed = 0;
console.log(`${'theme'.padEnd(11)}   units    ms  blocks    air  script  calls  triangles  budget${against ? '   before' : ''}`);
for (const theme of themes) {
  const page = await (await browser.newContext({ viewport: VIEW, deviceScaleFactor: DPR })).newPage();
  // A shader that did not compile draws nothing, very fast.
  page.on('console', (m) => { if (/Shader Error/.test(m.text())) { console.error(`${theme}: ${m.text().slice(0, 400)}`); failed++; } });
  await page.goto(`${url}/?skipIntro=1&theme=${theme}`);
  await page.waitForFunction(() => window.__demo?.state().context === 'ok' && window.__demo.state().renders > 2, null, { timeout: 25000 });
  await page.waitForTimeout(700);
  const before = await page.evaluate(REFERENCE);
  const c = await page.evaluate(() => window.__demo.cost(3, 3));
  const unit = (before + await page.evaluate(REFERENCE)) / 2;
  await page.context().close();
  const r = out[theme] = { units: c.ms / unit, blocks: c.blocks / unit, air: c.air / unit, ms: c.ms, calls: c.calls, triangles: c.triangles, script: c.script };
  const most = budget.themes[theme] ?? budget.most, over = r.units > most || c.triangles > budget.triangles || c.script > budget.script;
  if (over) failed++;
  const was = against?.[theme];
  console.log(`${theme.padEnd(11)} ${r.units.toFixed(2).padStart(7)} ${c.ms.toFixed(1).padStart(5)} ${r.blocks.toFixed(2).padStart(7)} ${r.air.toFixed(2).padStart(6)} ${c.script.toFixed(2).padStart(7)} ${String(c.calls).padStart(6)} ${String(c.triangles).padStart(10)} ${most.toFixed(1).padStart(7)}${over ? ' OVER' : ''}${was ? `   ${was.units.toFixed(2)} (${r.units > was.units ? '+' : ''}${Math.round(100 * (r.units / was.units - 1))}%)` : ''}`);
}
await browser.close();
if (arg('save')) fs.writeFileSync(arg('save'), JSON.stringify(out, null, 1));
if (failed && !process.argv.includes('--no-budget')) { console.error(`${failed} over budget`); process.exit(1); }
