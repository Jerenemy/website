#!/usr/bin/env node
// How the homepage feels in the hand, and what it does when nobody touches it:
//   node tools/feel.mjs [--url http://localhost:5000] [--themes chalk,wood] [--size 1280x800] [--dpr 1] [--hz 120] [--save file.json]
//
// tools/bench.mjs says what one frame costs; this says how many are drawn, when, and how long a visitor waits for the one
// that answers. For each theme: at rest, frames and wake-ups a second and the pixels they fill (which do not depend on the
// machine); then a sweep across the stone, a turn of the wheel and a drag, each with the time between frames and the
// time from an event to the picture that shows it, finished on the GPU (a fence). --hz pretends to be a faster display.
// The figures in ms do depend on the machine: compare two runs made on the same one, one after the other.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const url = arg('url', 'http://localhost:5000'), themes = arg('themes', 'chalk').split(','), [width, height] = arg('size', '1280x800').split('x').map(Number);
const hz = Number(arg('hz', 0)), dpr = Number(arg('dpr', 1)), only = arg('only', '').split(',').filter(Boolean);

/** In the page, before anything else: watches the loop, the canvas and the hand. */
const WATCH = (hz) => {
  const feel = window.__feel = { raf: 0, timers: 0, frames: [], asked: [], events: [], gl: null };
  const real = window.requestAnimationFrame.bind(window);
  // A faster display than the browser's: frames handed out by a timer on its grid.
  let last = 0;
  const next = hz ? (fn) => { const at = performance.now(), step = 1000 / hz, due = Math.max(last + step, (Math.floor(at / step) + 1) * step); return setTimeout(() => { last = due; fn(due); }, due - at); } : real;
  if (hz) window.cancelAnimationFrame = (id) => clearTimeout(id);
  window.requestAnimationFrame = (fn) => next((t) => { feel.raf++; fn(t); });
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    const gl = get.call(this, kind, ...rest);
    if (gl && this.id === 'stage' && !feel.gl) {
      feel.gl = gl;
      let bound = null, frame = null, aside = 0;
      const bind = gl.bindFramebuffer.bind(gl);
      gl.bindFramebuffer = (t, f) => { if (t !== gl.READ_FRAMEBUFFER) bound = f; bind(t, f); };
      const close = () => {
        const f = frame, sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        frame = null; f.aside = aside; aside = 0; gl.flush();
        f.answers = feel.events.splice(0);
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => { if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) { f.done = performance.now(); gl.deleteSync(sync); port1.close(); } else setTimeout(() => port2.postMessage(0), 1); };
        port2.postMessage(0);
      };
      for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
        const draw = gl[name].bind(gl);
        gl[name] = (...a) => {
          if (bound) { const box = gl.isEnabled(gl.SCISSOR_TEST) ? gl.getParameter(gl.SCISSOR_BOX) : gl.getParameter(gl.VIEWPORT); aside += box[2] * box[3]; } else if (!frame) {
            frame = { at: performance.now(), pixels: this.width * this.height, done: 0 }; feel.frames.push(frame); queueMicrotask(close);
          }
          draw(...a);
        };
      }
    }
    return gl;
  };
  for (const type of ['pointermove', 'pointerdown', 'wheel', 'keydown']) window.addEventListener(type, (e) => feel.events.push(e.timeStamp), { capture: true, passive: true });
  feel.take = () => { const out = { raf: feel.raf, frames: feel.frames, at: performance.now() }; feel.raf = 0; feel.frames = []; feel.events.length = 0; return out; };
};
const at = (list, p) => { const s = list.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const all = {};
for (const theme of themes) {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr })).newPage();
  await page.addInitScript(WATCH, hz);
  await page.goto(`${url}/?skipIntro=1&theme=${theme}`);
  await page.waitForFunction(() => window.__demo?.state().renders > 2, null, { timeout: 40000 });
  await page.waitForFunction(() => window.__demo.state().settled, null, { timeout: 40000 }).catch(() => {});
  const cdp = await page.context().newCDPSession(page);
  const spell = async (name, act) => {
    if (only.length && !only.includes(name)) return;
    await page.evaluate(() => { __feel.take(); });
    const from = await page.evaluate(() => performance.now());
    await act();
    const got = await page.evaluate(() => { __feel.dpr = document.getElementById('stage').width / document.getElementById('stage').clientWidth; return { ...__feel.take(), dpr: __feel.dpr }; });
    const s = (got.at - from) / 1000, gaps = got.frames.slice(1).map((f, i) => f.at - got.frames[i].at);
    const waits = got.frames.flatMap((f) => (f.done ? f.answers.map((t) => f.done - t) : []));
    const r = { fps: got.frames.length / s, raf: got.raf / s, mpx: got.frames.reduce((a, f) => a + f.pixels, 0) / 1e6 / s, air: got.frames.reduce((a, f) => a + f.aside, 0) / 1e6 / s, gap: at(gaps, 0.5), gap95: at(gaps, 0.95), wait: at(waits, 0.5), wait95: at(waits, 0.95), dpr: got.dpr };
    (all[theme] ??= {})[name] = r;
    const n = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '-').padStart(7);
    console.log(`${theme.padEnd(10)} ${name.padEnd(9)} frames/s ${n(r.fps)}  wake-ups/s ${n(r.raf)}  Mpx/s ${n(r.mpx)}  air Mpx/s ${n(r.air)}  between ${n(r.gap)} p95 ${n(r.gap95)}  answered ${n(r.wait)} p95 ${n(r.wait95)}  at ${r.dpr.toFixed(2)}`);
  };
  const hand = (type, x, y, more = {}) => cdp.send('Input.dispatchMouseEvent', { type, x, y, ...more }).catch(() => {});
  const over = async (ms, fn) => { const t0 = Date.now(); let p = 0; while (p < 1) { p = Math.min(1, (Date.now() - t0) / ms); fn(p); await new Promise((r) => { setTimeout(r, 15); }); } };
  const cx = width * 0.6, cy = height * 0.5;
  await page.waitForTimeout(300);
  await spell('rest', () => page.waitForTimeout(2500));
  await hand('mouseMoved', 5, 5);
  // Taken by surprise: a move now and then on a scene that has come to rest.
  await page.waitForTimeout(1500);
  await spell('touched', async () => { for (let i = 0; i < 12; i++) { await hand('mouseMoved', 5 + 50 * (i & 1), 5); await page.waitForTimeout(1190 + (i * 37) % 45); } });
  await spell('sweep', () => over(2000, (p) => hand('mouseMoved', cx + width * 0.3 * Math.sin(p * 14), cy + height * 0.3 * Math.sin(p * 9))));
  await spell('calming', () => page.waitForTimeout(2500));
  await spell('wheel', () => over(1500, (p) => hand('mouseWheel', 8, 8, { deltaX: 0, deltaY: 9 * Math.sin(p * Math.PI) + 0.5 })));
  await page.waitForTimeout(2500);
  await spell('drag', async () => { await hand('mouseMoved', 8, height - 8); await hand('mousePressed', 8, height - 8, { button: 'left', buttons: 1, clickCount: 1 }); await over(1500, (p) => hand('mouseMoved', 8 + width * 0.25 * p, height - 8, { button: 'left', buttons: 1 })); await hand('mouseReleased', 8 + width * 0.25, height - 8, { button: 'left' }); });
  await page.context().close();
}
await browser.close();
if (arg('save')) fs.writeFileSync(arg('save'), JSON.stringify(all, null, 1));
