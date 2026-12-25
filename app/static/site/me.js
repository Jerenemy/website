// /me's print, live: shapes come in from the left as noise and cross the window one step of Polydiff at a time, until
// they leave it on the right as hexagons. Along a row the noise changes slowly, so neighbours are near relations. The
// pointer turns what it passes back towards noise, and it heals. Behind it is the still print of the page.
import { STEPS, gausses, model, walk, between, colours, player, whenNear } from './field/polydiff.js';

const root = document.querySelector('[data-print]'), button = root.querySelector('button');
const APART = 4;          // the model is run for one shape in four; those between are blends of the two beside them
const PACE = 0.42;        // columns a second
const DONE = 0.9;         // how far across the window a shape is finished

function print(sheet, run) {
  const still = sheet.querySelector('svg'), unit = still.dataset.unit / still.dataset.cell;
  const cols = still.querySelectorAll('g').length, rows = still.querySelector('g').children.length;
  const lanes = Array.from({ length: rows }, (_, r) => ({ at: walk(), noise: gausses(STEPS * 12), runs: new Map(), lead: Math.random(), sway: r * 0.55 }));
  let canvas = null, pen, cell = 1, dpr = 1, clock = 0, ink = {}, due = 0;
  const hand = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };
  const a = new Float32Array(12), b = new Float32Array(12);

  const ask = (lane, k) => { if (!lane.runs.has(k)) { lane.runs.set(k, null); run(lane.at(k * APART * 0.055), lane.noise).then((path) => lane.runs.set(k, path)); } };
  /** Asks for the runs a lane needs now and next, and forgets those that have left. Shape n is n columns behind the first. */
  function supply() {
    for (const lane of lanes) {
      const head = clock * PACE + lane.lead, from = Math.floor((head - cols - 2) / APART), to = Math.ceil((head + 3) / APART);
      for (let k = from; k <= to; k++) ask(lane, k);
      for (const k of lane.runs.keys()) if (k < from - 1) lane.runs.delete(k);
    }
  }
  function size() {
    const box = sheet.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2); cell = box.width / cols;
    canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    size.y = (canvas.clientHeight - box.height) / 2;
    draw();
  }
  function shape(x, y, colour, alpha, width) {
    const k = unit * cell;
    pen.globalAlpha = alpha; pen.strokeStyle = colour; pen.lineWidth = width; pen.beginPath();
    for (let i = 0; i < 12; i += 2) pen.lineTo(x + a[i] * k, y - a[i + 1] * k);
    pen.closePath(); pen.stroke();
  }
  function draw() {
    pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.lineJoin = 'round';
    lanes.forEach((lane, r) => {
      const head = clock * PACE + lane.lead, y = (r + 0.5) * cell + size.y;
      for (let n = Math.floor(head) + 1; n > head - cols - 1; n--) {
        const place = head - n + 0.35 * Math.sin(clock * 0.5 + lane.sway - n * 0.12), x = (place + 0.5) * cell;   // the lanes sway a little against each other
        const k = Math.floor(n / APART), one = lane.runs.get(k), two = lane.runs.get(k + 1);
        if (!one || !two) continue;
        const far = hand.on > 0.01 ? Math.hypot(x - hand.x, y - hand.y) / cell : 9;
        const u = Math.max(0, Math.min(STEPS, place / (cols - 1) / DONE * STEPS) - 42 * hand.on * Math.exp(-far * far / 5));
        between(one, u, a); between(two, u, b);
        const mix = n / APART - k;
        for (let i = 0; i < 12; i++) a[i] += (b[i] - a[i]) * mix;
        const done = Math.max(0, Math.min(1, (u - 45) / 5));
        if (done < 1) shape(x, y, ink.ink, (0.35 + 0.55 * u / STEPS) * (1 - done), 0.8);
        if (done > 0) shape(x, y, ink.accent, done, 0.8 + 0.8 * done);
      }
    });
  }
  function tick(dt) {
    clock += dt; due -= dt;
    if (due < 0) { due = 0.4; ink = colours(root); supply(); }
    const k = 1 - Math.exp(-dt * 7);
    hand.x += (hand.tx - hand.x) * k; hand.y += (hand.ty - hand.y) * k; hand.on += (hand.want - hand.on) * (1 - Math.exp(-dt * (hand.want ? 6 : 1.6)));
    draw();
  }
  supply();
  Promise.all(lanes.map(async (lane) => { while ([...lane.runs.values()].includes(null)) await new Promise((r) => setTimeout(r, 40)); })).then(() => {
    canvas = sheet.appendChild(document.createElement('canvas')); pen = canvas.getContext('2d'); ink = colours(root);
    new ResizeObserver(size).observe(sheet);
    player(root, sheet, button, tick);
  });
  const point = (e) => { const box = sheet.getBoundingClientRect(); hand.tx = e.clientX - box.left; hand.ty = e.clientY - box.top + size.y; if (!hand.want && hand.on < 0.05) { hand.x = hand.tx; hand.y = hand.ty; } hand.want = 1; };
  size.y = 0;
  sheet.addEventListener('pointerdown', point); sheet.addEventListener('pointermove', point);
  for (const end of ['pointerleave', 'pointercancel']) sheet.addEventListener(end, () => { hand.want = 0; });
  sheet.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') hand.want = 0; });
}

// Only one of the two sheets is displayed, the wide or the phone's: the other opens if the window ever shows it.
for (const sheet of root.querySelectorAll('.print__sheet')) whenNear(sheet, () => { model(root.dataset).then((run) => print(sheet, run), () => {}); });
