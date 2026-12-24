/* /scic's history, for every visitor: its strip, and the Street View panoramas, which ask nothing of
   Google until one is opened. (The people have scic.js, sent only to those who may see them.) */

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
