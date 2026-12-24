/* /scic, worked through its spiral. The dark arcs are always the people in the list. Touch a year,
   or step through them from the middle, and the list is that year's tutors; touch a name, or the
   year again, for one person. A finger only has to find a year, a wide slice, never an arc.
   Also opens the Street View panoramas, which ask nothing of Google until then.
   Without any of this the page lists everyone. */

const shell = document.querySelector('.shell'), roll = document.querySelector('.roll');
const drawing = shell.querySelector('.shell__arcs'), wedge = shell.querySelector('.shell__wedge');
const big = shell.querySelector('.shell__big'), small = shell.querySelector('.shell__small');
const title = document.querySelector('[data-title]'), all = document.querySelector('[data-all]');
const resting = [big.textContent, small.textContent];
const labels = [...shell.querySelectorAll('.shell__year')];
const years = labels.map((label) => label.dataset.year);
const slots = Number(wedge.getAttribute('pathLength'));

const people = [...roll.querySelectorAll('.person')].map((row) => {
  const arcs = shell.querySelector(`.spell[data-name="${CSS.escape(row.dataset.name)}"]`);
  return { row, arcs, r: Number(arcs.dataset.r), name: row.dataset.name, when: row.dataset.when, grade: row.dataset.class,
    at: new Set(row.dataset.at.split(' ').map(Number)), years: row.dataset.years.split(' '),
    linked: row.classList.contains('is-linked') };
});

let year = null, everyone = false, picked = null, hovered = null;
const listed = (p) => everyone || (year ? p.years.includes(year) : p.linked);

function draw() {
  const one = hovered || picked, count = people.filter((p) => p.years.includes(year)).length;
  roll.classList.toggle('is-all', everyone);
  roll.classList.toggle('is-picking', !!one);
  shell.classList.toggle('is-picking', !!one);
  shell.classList.toggle('is-named', !!one);
  for (const p of people) {
    p.row.hidden = !listed(p);
    p.row.classList.toggle('is-picked', p === one);
    p.arcs.classList.toggle('is-lit', year ? p.years.includes(year) : p.linked);
    p.arcs.classList.toggle('is-picked', p === one);
    p.button.setAttribute('aria-pressed', p === picked);
  }
  for (const label of labels) label.classList.toggle('is-on', label.dataset.year === year);
  /* A year is a spring and a fall; the first has only its fall. */
  const fall = years.indexOf(year) * 2, spring = Math.max(0, fall - 1);
  wedge.setAttribute('stroke-dasharray', `${year ? fall + 1 - spring : 0} ${slots}`);
  wedge.setAttribute('stroke-dashoffset', -spring);
  if (year) {  // from the middle out to just past the last arc of that year
    const edge = Math.max(...people.filter((p) => p.years.includes(year)).map((p) => p.r)) + 10;
    wedge.setAttribute('r', (edge + 112) / 2);
    wedge.setAttribute('stroke-width', edge - 112);
  }
  [big.textContent, small.textContent] = one ? [one.name, one.grade ? `${one.when}\nClass of ${one.grade}` : one.when]
    : year ? [year, `${count} tutors`] : resting;
  title.textContent = everyone ? 'Everyone, by the year they arrived' : year ? `Tutors in ${year}` : title.dataset.rest;
  all.textContent = everyone ? 'Fewer' : `All ${people.length}`;
}

function turnTo(next) { year = next; everyone = false; picked = hovered = null; draw(); }
function pick(person) { picked = person === picked ? null : person; hovered = null; draw(); }

for (const p of people) {
  const label = p.row.querySelector('.person__name');
  p.button = document.createElement('button');
  p.button.type = 'button';
  p.button.className = label.className;
  p.button.textContent = p.name;
  label.replaceWith(p.button);
  p.button.addEventListener('click', () => pick(p));
  p.row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = p; draw(); } });
}
roll.addEventListener('pointerleave', () => { if (hovered) { hovered = null; draw(); } });

/* One step past either end is the spiral at rest. */
for (const button of shell.querySelectorAll('[data-turn]')) {
  button.addEventListener('click', () => {
    const stops = [null, ...years], step = Number(button.dataset.turn);
    turnTo(stops[(stops.indexOf(year) + step + stops.length) % stops.length]);
  });
}
all.addEventListener('click', () => { const on = !everyone; turnTo(null); everyone = on; draw(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (picked) pick(picked); else if (year || everyone) turnTo(null);
});

/* Where on the spiral: the semester pointed at, and how far out. */
function place(event) {
  const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(drawing.getScreenCTM().inverse());
  const r = Math.hypot(x, y);
  return { r, term: Math.floor((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1 * slots) };
}
/* The gap at the top, between now and the start, goes to whichever end is nearer. */
function yearAt({ r, term }) {
  if (term > 2 * (years.length - 1)) return r > 244 ? years.at(-1) : years[0];
  return years[Math.ceil(term / 2)];
}
function near({ r, term }, among, reach) {
  let best = null;
  for (const p of among) if (p.at.has(term) && (!best || Math.abs(p.r - r) < Math.abs(best.r - r))) best = p;
  return best && Math.abs(best.r - r) < reach ? best : null;
}

let dragged = false, from = null;
drawing.addEventListener('pointerdown', (e) => { dragged = false; from = [e.clientX, e.clientY]; });
drawing.addEventListener('pointermove', (e) => {
  const at = place(e);
  if (e.pointerType !== 'mouse') return;  // a finger here is on its way down the page: only a tap counts
  if (e.buttons && from) {  // a held mouse turns through the years
    if (!dragged && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) return;
    dragged = true;
    if (yearAt(at) !== year) turnTo(yearAt(at));
  } else {
    const over = near(at, year ? people.filter(listed) : people, 40);
    if (over !== hovered) { hovered = over; draw(); }
  }
});
drawing.addEventListener('pointerleave', () => { if (hovered) { hovered = null; draw(); } });
drawing.addEventListener('click', (e) => {
  if (dragged) return;
  const at = place(e), next = yearAt(at);
  if (next !== year) return turnTo(next);
  const person = near(at, people.filter(listed), Infinity);
  if (person) pick(person);
});

shell.querySelector('.shell__turn').hidden = all.hidden = false;
draw();
roll.classList.add('is-ready');

/* The history's strip: a finger moves it; a mouse gets arrows. */
const track = document.querySelector('[data-strip]'), slides = [...document.querySelectorAll('[data-slide]')];
const stops = [...track.children];
let aim = null;  // where a press is taking it, so that two quick presses go two years
function ends() {
  slides[0].disabled = track.scrollLeft < 2;
  slides[1].disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 2;
}
for (const button of slides) {
  button.addEventListener('click', () => {
    const at = aim ?? track.scrollLeft, left = stops[0].offsetLeft, where = stops.map((s) => s.offsetLeft - left);
    const next = Number(button.dataset.slide) > 0 ? where.find((x) => x > at + 2) : where.findLast((x) => x < at - 2);
    aim = Math.min(next ?? at, track.scrollWidth - track.clientWidth);
    track.scrollTo({ left: aim, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}
let still;
track.addEventListener('scroll', () => { ends(); clearTimeout(still); still = setTimeout(() => { aim = null; }, 150); }, { passive: true });
document.querySelector('.strip__turn').hidden = false;
ends();

for (const view of document.querySelectorAll('.view[data-view]')) {
  view.addEventListener('toggle', () => {
    if (!view.open || view.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.src = view.dataset.view;
    frame.title = `${view.querySelector('summary').textContent.trim()}, in Google Street View`;
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    view.querySelector('summary').after(frame);
  });
}
