// The papers on /research's table can be picked up, turned and thrown. Where each lies is in research.css;
// this adds how far it has been carried. A press that does not move is still a click, so a poster opens.
const FRICTION = 0.007, SPIN = 0.006;   // how fast a thrown sheet stops, for each millisecond
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const table = document.querySelector('.desk'), top = table?.querySelector('.desk__top');
let above = 1, frame = 0, last = 0;
const moving = new Set();

function place(s) {
  s.el.style.setProperty('--dx', `${s.x.toFixed(1)}px`); s.el.style.setProperty('--dy', `${s.y.toFixed(1)}px`); s.el.style.setProperty('--dr', `${s.a.toFixed(2)}deg`);
}
/** Keeps a sheet's middle on the table; a thrown one comes back off the edge. */
function keep(s) {
  const w = top.clientWidth, h = top.clientHeight, cx = s.el.offsetLeft + s.el.offsetWidth / 2, cy = s.el.offsetTop + s.el.offsetHeight / 2;
  const x = Math.max(-cx, Math.min(w - cx, s.x)), y = Math.max(-cy, Math.min(h - cy, s.y));
  if (x !== s.x) { s.x = x; s.vx *= -0.35; }
  if (y !== s.y) { s.y = y; s.vy *= -0.35; }
}
function tick(now) {
  const dt = Math.min(32, now - last); last = now;
  for (const s of moving) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt;
    const f = Math.exp(-FRICTION * dt); s.vx *= f; s.vy *= f; s.va *= Math.exp(-SPIN * dt);
    keep(s); place(s);
    if (Math.hypot(s.vx, s.vy) < 0.01 && Math.abs(s.va) < 0.002) moving.delete(s);
  }
  frame = moving.size ? requestAnimationFrame(tick) : 0;
}

function loosen(el) {
  const s = { el, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 };
  let held = null, carried = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    moving.delete(s); s.vx = s.vy = s.va = 0; carried = false;
    const box = el.getBoundingClientRect();
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, sx: e.clientX, sy: e.clientY, gx: (e.clientX - box.left) / box.width - 0.5, gy: (e.clientY - box.top) / box.height - 0.5 };
    el.style.zIndex = ++above;
  });
  el.addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return;
    if (!carried) { if (Math.hypot(e.clientX - held.sx, e.clientY - held.sy) < 5) return; carried = true; el.setPointerCapture(e.pointerId); el.classList.add('is-held'); }
    const dx = e.clientX - held.x, dy = e.clientY - held.y, dt = Math.max(1, e.timeStamp - held.t);
    const da = (held.gx * dy - held.gy * dx) * 0.09;   // held off its middle, a sheet swings
    s.x += dx; s.y += dy; s.a = Math.max(-28, Math.min(28, s.a + da)); keep(s);
    const k = Math.min(1, dt / 60);
    s.vx += (dx / dt - s.vx) * k; s.vy += (dy / dt - s.vy) * k; s.va += (da / dt - s.va) * k;
    held.x = e.clientX; held.y = e.clientY; held.t = e.timeStamp;
    place(s);
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    const still = e.timeStamp - held.t > 80; held = null; el.classList.remove('is-held');
    if (!carried || still || calm.matches) return;
    moving.add(s); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => el.addEventListener(name, drop));
  el.addEventListener('click', (e) => { if (carried) { e.preventDefault(); e.stopPropagation(); carried = false; } }, true);
  el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('focusin', () => { el.style.zIndex = ++above; });
}
if (top) {
  top.querySelectorAll('.sheet').forEach(loosen);
  table.classList.add('is-live');
}
