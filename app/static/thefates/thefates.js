// The Fates' page: the thread that follows the reader, the spindle, the lesson worked by scrolling, and three things to try.
// The page is whole without any of this.
(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const press = (all, one) => all.forEach(b => b.setAttribute('aria-pressed', b === one));

  // The thread: down the margin beside each section, and across the gap to the next one's side.
  const thread = $('.thread'), lines = $$('path', thread), hero = $('.hero'), end = $('.end');
  let stops = [], length = 0, drawn = 0;

  function layThread() {
    const w = document.documentElement.clientWidth, top = el => el.getBoundingClientRect().top + scrollY;
    const margin = clamp(w * .032, 9, 60), gap = parseFloat(getComputedStyle($('.find')).paddingTop);
    const dip = top(hero) + hero.offsetHeight, spindle = $('.spindle').getBoundingClientRect();
    // Out from behind the spindle's tip, and straight down to the page. On a phone the title is there, so it starts below.
    const clear = spindle.left > $('.hero h1').getBoundingClientRect().left + w * .4;
    let x = spindle.left + spindle.width / 2, y = clear ? spindle.bottom + scrollY - spindle.width * .1 : dip, d = `M${x} ${y}V${dip}`;
    y = dip;
    for (const g of $$('linearGradient', thread)) {
      g.setAttribute('y2', dip * 2);
      $$('[data-dip]', g).forEach(s => s.setAttribute('offset', .5));
    }
    // Yarn hangs before it turns, so every bend leaves and arrives upright.
    const to = (nx, ny) => { const h = (ny - y) * .62; d += `C${x} ${y + h} ${nx} ${ny - h} ${nx} ${ny}`; x = nx; y = ny; };
    for (const section of $$('main > section')) {
      const side = section.dataset.side, start = top(section), foot = start + section.offsetHeight;
      if (side) {
        to(side === 'left' ? margin : w - margin, start + gap * 1.02);
        // The last one leaves room to come back to the middle, where the cloth begins.
        const until = section.matches('.promise') ? foot - gap * .95 : foot;
        if (until > y) to(x, until);
      } else {
        // A section with its own ground covers the thread, which comes out below it.
        to(w / 2, start + 40);
        to(w / 2, foot);
      }
    }
    to(w / 2, top(end) + 6);
    lines.forEach(p => p.setAttribute('d', d));
    length = lines[0].getTotalLength();
    // It only ever runs downward, so a height on the page is one place on the thread.
    stops = Array.from({ length: 401 }, (_, i) => lines[0].getPointAtLength(length * i / 400).y);
  }

  function threadAt(y) {
    if (y <= stops[0]) return 0;
    let a = 0, b = stops.length - 1;
    if (y >= stops[b]) return length;
    while (b - a > 1) { const m = (a + b) >> 1; stops[m] <= y ? a = m : b = m; }
    return length * (a + (y - stops[a]) / Math.max(1e-3, stops[b] - stops[a])) / (stops.length - 1);
  }

  function drawThread(to) {
    for (const p of lines) { p.style.strokeDasharray = `${to} ${length + 10}`; p.style.visibility = to < 1 ? 'hidden' : ''; }
  }

  // The lesson.
  const learn = $('.learn'), canvas = $('canvas', learn), pen = canvas.getContext('2d'), steps = $$('li', learn);
  const beats = steps.map(li => +li.dataset.frame), COUNT = 68, frames = [];
  let shown = -1, asked = false;

  function loadFrames() {
    if (asked) return;
    asked = true;
    // Every eighth frame first, so there's something to scrub long before the rest are here.
    const order = [...Array(COUNT).keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b);
    const next = () => {
      const i = order.shift();
      if (i === undefined) return;
      const im = new Image();
      im.src = `${learn.dataset.frames}${String(i).padStart(2, '0')}.webp`;
      im.decode().then(() => { frames[i] = im; shown = -1; wake(); }, () => {}).then(next);
    };
    for (let k = 0; k < 6; k++) next();
  }

  function drawLesson() {
    const box = learn.getBoundingClientRect(), room = box.height - steadyHeight();
    if (box.top > steadyHeight() * 2.5 || box.bottom < -steadyHeight()) return;
    loadFrames();
    // Each step moves for the first two thirds of its share of the scroll, then holds while it's read.
    const at = clamp(-box.top / room, 0, 1) * (beats.length - .35), step = Math.min(beats.length - 1, Math.floor(at));
    const t = clamp((at - step) / .66, 0, 1), ease = t * t * (3 - 2 * t);
    const frame = step ? beats[step - 1] + (beats[step] - beats[step - 1]) * ease : 0;
    steps.forEach((li, i) => li.classList.toggle('is-on', i === step));
    const want = clamp(Math.round(frame / 2), 0, COUNT - 1);
    let i = want;
    for (let k = 0; k < COUNT && !frames[i]; k++) i = clamp(want + (k % 2 ? -1 : 1) * ((k >> 1) + 1), 0, COUNT - 1);
    if (!frames[i] || i === shown) return;
    if (canvas.width !== 1440) { canvas.width = 1440; canvas.height = 900; }
    pen.drawImage(frames[i], 0, 0);
    shown = i;
    document.documentElement.classList.add('is-ready');
  }

  // The spindle: it drops in, turns, and turns faster when the page is pulled.
  const swing = $('.spindle__swing'), wind = $('.spindle__wind');
  const born = performance.now();
  let turned = 0, pull = 0, lastY = scrollY, last = born, running = false;

  function frame(now) {
    const dt = Math.min(50, now - last); last = now;
    pull = pull * Math.pow(.95, dt / 16) + Math.abs(scrollY - lastY) * .02; lastY = scrollY;
    const heroSeen = scrollY < hero.offsetHeight;
    if (heroSeen) {
      const age = (now - born) / 1000, drop = Math.pow(2, -5.5 * age) * Math.cos(age * 5.2);
      turned = (turned + dt * (.045 + Math.min(.5, pull * .06) + .5 * Math.exp(-age * 1.1))) % 67.5;
      wind.setAttribute('transform', `translate(0 ${turned})`);
      swing.setAttribute('transform', `translate(0 ${-900 * drop}) rotate(${Math.sin(age * 1.05) * .15} 512 -1400)`);
    }
    const goal = threadAt(scrollY + steadyHeight() * .68);
    drawn += (goal - drawn) * (1 - Math.pow(.86, dt / 16));
    if (Math.abs(goal - drawn) < .5) drawn = goal;
    drawThread(drawn);
    drawLesson();
    if (heroSeen || drawn !== goal) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (!running && !still) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  // Say what to knit.
  const racks = $$('.rack'), word = $('[data-word]');
  const choose = rack => { press(racks, rack); word.textContent = rack.dataset.words; };
  racks.forEach(r => r.addEventListener('click', () => choose(r)));
  word.addEventListener('click', () => choose(racks[(racks.findIndex(r => r.getAttribute('aria-pressed') === 'true') + 1) % racks.length]));

  // Mark a row.
  const page = $('.page'), rows = $$('.rows button', page), lifeline = $('.lifeline', page), number = $('[data-row]');
  function mark(row) {
    press(rows, row);
    number.textContent = rows.indexOf(row) + 1;
    const a = row.getBoundingClientRect(), b = page.getBoundingClientRect();
    lifeline.style.transform = `translateY(${a.top - b.top + 3}px)`;
    lifeline.style.height = `${a.height - 6}px`;
    lifeline.classList.add('is-set');
    const w = lifeline.offsetWidth, n = Math.max(6, Math.round(w / 74)), s = w / n;
    let d = 'M0 5';
    for (let i = 0; i < n; i++) d += `q${s / 2} ${i % 2 ? 7 : -7} ${s} 0`;
    $('path', lifeline).setAttribute('d', d);
  }
  const marked = () => rows.find(r => r.getAttribute('aria-pressed') === 'true');
  rows.forEach(r => r.addEventListener('click', () => mark(r)));
  $('[data-next]').addEventListener('click', () => mark(rows[(rows.indexOf(marked()) + 1) % rows.length]));

  // Try a yarn.
  const yarns = $$('[data-yarn]'), pieces = $$('[data-piece]');
  const fetchPiece = im => { if (im.dataset.src) { im.loading = 'eager'; im.src = im.dataset.src; delete im.dataset.src; } };
  yarns.forEach(b => b.addEventListener('click', () => {
    const im = pieces.find(p => p.dataset.piece === b.dataset.yarn);
    fetchPiece(im);
    press(yarns, b);
    $('.yarns__name').textContent = $('.sr', b).textContent;
    im.decode().catch(() => {}).then(() => { if (b.getAttribute('aria-pressed') === 'true') pieces.forEach(p => p.classList.toggle('is-on', p === im)); });
  }));
  new IntersectionObserver((seen, me) => { if (seen.some(s => s.isIntersecting)) { pieces.forEach(fetchPiece); me.disconnect(); } }, { rootMargin: '400px' }).observe($('.see'));

  if (!still) document.documentElement.classList.add('is-moving');
  let width = 0, tall = 0;
  const lay = () => {
    const w = document.documentElement.clientWidth, h = document.body.offsetHeight;
    if (w === width && h === tall) return;
    width = w; tall = h;
    layThread(); mark(marked());
    if (still) drawThread(length); else { shown = -1; wake(); }
  };
  lay();
  new ResizeObserver(lay).observe(document.body);
  document.fonts.ready.then(lay);
  addEventListener('scroll', wake, { passive: true });
})();
