/* /scic answers the pointer: pick a person, in the list or in the shell, and everyone who shared a
   semester with them stays lit while the rest fade. Also opens the Street View panoramas, which
   ask nothing of Google until then. The page reads whole without any of this. */

const list = [...document.querySelectorAll('.roll .person')];
const roll = document.querySelector('.roll');
const say = document.querySelector('[data-say]');
const shell = document.querySelector('.shell');
const big = shell.querySelector('.shell__big'), small = shell.querySelector('.shell__small');
const resting = [big.textContent, small.textContent];

const people = new Map(list.map((row) => [row.dataset.name, {
  row, name: row.dataset.name, when: row.dataset.when, at: new Set(row.dataset.at.split(' ').map(Number)),
}]));
for (const arcs of shell.querySelectorAll('.spell')) {
  const person = people.get(arcs.dataset.name);
  person.arcs = arcs;
  person.r = Number(arcs.dataset.r);
}
for (const a of people.values()) {
  a.with = [...people.values()].filter((b) => b !== a && [...a.at].some((term) => b.at.has(term)));
}

let kept = null, shown = null;

function show(person) {
  if (person === shown) return;
  shown = person;
  roll.classList.toggle('is-picking', !!person);
  shell.classList.toggle('is-picking', !!person);
  shell.classList.toggle('is-named', !!person);
  for (const p of people.values()) {
    const lit = !!person && (p === person || person.with.includes(p));
    for (const el of [p.row, p.arcs]) {
      el.classList.toggle('is-with', lit);
      el.classList.toggle('is-picked', p === person);
    }
  }
  [big.textContent, small.textContent] = person ? [person.name, person.when] : resting;
  say.textContent = person
    ? `${person.name}, ${person.when}. Shared a semester with ${person.with.length} others.`
    : 'Pick a name to see who else was here at the time.';
}

function keep(person) {
  kept = person === kept ? null : person;
  for (const p of people.values()) p.button.setAttribute('aria-pressed', p === kept);
  show(kept);
}

for (const person of people.values()) {
  const label = person.row.querySelector('.person__name');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = label.className;
  button.textContent = person.name;
  button.setAttribute('aria-pressed', 'false');
  label.replaceWith(button);
  person.button = button;
  button.addEventListener('click', () => keep(person));
  person.row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(person); });
}
roll.addEventListener('pointerleave', () => show(kept));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && kept) keep(kept); });
say.hidden = false;
say.textContent = 'Pick a name to see who else was here at the time.';

/* The arc under the pointer: whoever was here in the semester it points at, nearest first. */
const drawing = shell.querySelector('.shell__arcs');
const slots = Number(drawing.querySelector('.arc').getAttribute('pathLength'));
function under(event) {
  const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(drawing.getScreenCTM().inverse());
  const r = Math.hypot(x, y), term = Math.floor((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1 * slots);
  let best = null;
  for (const p of people.values()) {
    if (p.at.has(term) && (!best || Math.abs(p.r - r) < Math.abs(best.r - r))) best = p;
  }
  return best && Math.abs(best.r - r) < 40 ? best : null;
}
drawing.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') show(under(e) || kept); });
drawing.addEventListener('pointerleave', () => show(kept));
drawing.addEventListener('click', (e) => { const person = under(e) || kept; if (person) keep(person); });

for (const view of document.querySelectorAll('.view')) {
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
