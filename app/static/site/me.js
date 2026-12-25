// /me's print: "New noise" runs his diffusion model here (research/denoiser.js, the same network and steps as on
// /research) and draws both sheets again, a step at a time. The model is fetched only when it is asked for.
const root = document.querySelector('[data-print]'), button = root.querySelector('button');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const sheets = [...root.querySelectorAll('svg')].map((svg) => ({ cell: +svg.dataset.cell, unit: +svg.dataset.unit, steps: [...svg.querySelectorAll('g')] }));
let model, drawing = 0;

async function load() {
  const [code, weights] = await Promise.all([import(new URL(root.dataset.modelCode, location.href)), fetch(root.dataset.weights)]);
  if (!weights.ok) throw new Error(`weights: ${weights.status}`);
  const net = code.network(await weights.arrayBuffer());
  return () => code.run(net, Float32Array.from({ length: 12 }, gauss), Float32Array.from({ length: 600 }, gauss));
}
function draw({ cell, unit, steps }, runs, c) {
  [...steps[c].children].forEach((shape, r) => {
    const x = runs[r][+steps[c].dataset.step];
    shape.setAttribute('points', Array.from({ length: 6 }, (_, i) => `${((c + 0.5) * cell + x[i * 2] * unit).toFixed(1)},${((r + 0.5) * cell - x[i * 2 + 1] * unit).toFixed(1)}`).join(' '));
  });
}
button.addEventListener('click', async () => {
  cancelAnimationFrame(drawing);
  let one;
  try { one = await (model ||= load()); } catch (e) { model = null; console.warn('No new print:', e); return; }
  cancelAnimationFrame(drawing);   // pressed twice while the model was on its way
  const runs = Array.from({ length: 14 }, one), begun = performance.now(), done = sheets.map(() => 0);
  const tick = (now) => {
    const t = calm.matches ? 1 : Math.min(1, Math.max(0, now - begun) / 1100);
    sheets.forEach((sheet, s) => { while (done[s] < Math.ceil(t * sheet.steps.length)) draw(sheet, runs, done[s]++); });
    if (t < 1) drawing = requestAnimationFrame(tick);
  };
  drawing = requestAnimationFrame(tick);
});
button.hidden = false;
