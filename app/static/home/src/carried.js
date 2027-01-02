// From all the themes to the page of the one chosen (src/gallery.js), without a seam. The blocks have flown together into the chosen
// theme's triangle, and the last thing the old page shows is a picture of it, where the scene will stand. This is that picture again,
// on the new page from its first paint (templates/home.html puts it there, from what the last page left): the scene is built meanwhile,
// and comes up over it, block for block.
//
// Where there was no triangle to fly to (the gallery was opened by its address, or no picture was made for so many works), the one
// block is carried over instead: it hangs in the middle of the window, and goes to its place in the triangle once there is one.
import { upright } from './taken.js';

// sessionStorage: { theme, at (when), sky, still and bg (its air, as the old page had it: two pictures' URLs, the second once it was there, and a colour), and either
//   whole: { src, lie (its style) }, classes, vars   the triangle, and the page's layout (src/interface.js setLayout)
//   or block: { src, wide (CSS px across the picture) } }
export const CARRIED = 'tribar:carried';
export const LAYOUT_CLASSES = ['is-tall', 'is-low', 'is-close', 'is-snug'], LAYOUT_VARS = ['--rest-x', '--rest-y', '--cap-x', '--rail-right', '--row', '--hit', '--cap-no'];
const STILL = 2.5;            // blocks across a block's picture (src/blocks.js)
const HOME = { duration: 620, easing: 'cubic-bezier(0.5, 0, 0.15, 1)', fill: 'forwards' };

/** The picture of a whole triangle, lying as it is drawn. */
export const lie = ({ x, y, side, turn }) => `left: ${(x - side / 2).toFixed(2)}px; top: ${(y - side / 2).toFixed(2)}px; width: ${side.toFixed(2)}px; height: ${side.toFixed(2)}px; transform: rotate(${turn.toFixed(3)}deg);`;
/** How far round a block's own picture is when the block stands in the triangle; degrees, the short way. */
export const round = (theme, { turns }) => ((turns[upright(theme)] + 540) % 360) - 180;

const left = document.getElementById('carried'), whole = left?.classList.contains('whole');
export const carried = !!left;
/** Once it is unpacked and on the screen, and the card has had a moment to finish it: what the scene then asks of the card would keep it off. */
export const seen = () => new Promise((resolve) => {
  const images = left.matches('img') ? [left] : [...left.querySelectorAll('img')], unpacked = Promise.allSettled(images.map((image) => image.decode()));
  const done = () => unpacked.then(() => requestAnimationFrame(() => setTimeout(resolve, 180)));
  setTimeout(resolve, 1200);
  try { new PerformanceObserver((list) => { if (list.getEntriesByName('first-contentful-paint').length) done(); }).observe({ type: 'paint', buffered: true }); } catch { requestAnimationFrame(done); }
});
/** Once the scene has come up over the picture, however slowly its first frames follow each other. */
const risen = () => new Promise((resolve) => {
  const canvas = document.getElementById('stage'), over = (e) => { if (e.propertyName === 'opacity') requestAnimationFrame(() => requestAnimationFrame(resolve)); };
  canvas.addEventListener('transitionend', over, { once: true }); setTimeout(resolve, 4000);
});
/** @param places  the triangle's blocks on the page (src/frame.js blockPoints), once it is drawn; or null: there is no scene */
export async function land(places) {
  if (!left?.isConnected) return;
  if (whole) {
    if (places) { left.querySelector('img[style]').style.cssText = lie(places.whole); await risen(); }
    if (!places || left.classList.contains('is-noon')) await left.animate({ opacity: 0 }, { duration: 360, fill: 'forwards' }).finished.catch(() => {});
    left.remove();
    return;
  }
  const from = getComputedStyle(left).transform; left.style.animation = 'none';
  let way = [{ transform: from, opacity: 1 }, { transform: `${from === 'none' ? '' : from} scale(0.9)`, opacity: 0 }];
  if (places) {
    // The nearest of those that can be seen whole (on a phone the triangle is larger than the window), and that bear no mark, if there is one.
    const W = innerWidth, H = innerHeight, to = nearest(places, W / 2, H / 2), small = 2 * places.half * STILL / left.offsetWidth;
    if (to) { const there = `translate(${(to.x - W / 2).toFixed(1)}px, ${(to.y - H / 2).toFixed(1)}px) scale(${small.toFixed(4)}) rotate(${round(document.documentElement.dataset.theme, places).toFixed(2)}deg)`; way = [{ transform: from, opacity: 1 }, { transform: there, opacity: 1, offset: 0.7 }, { transform: there, opacity: 0 }]; }
  }
  await left.animate(way, HOME).finished.catch(() => {});
  left.remove();
}
/** Of the blocks that can be seen whole, the nearest to a point, one without a mark first. */
export function nearest({ at, half }, x, y) {
  return at.filter((p) => p.x > half && p.x < innerWidth - half && p.y > half && p.y < innerHeight - half).sort((a, b) => b.bare - a.bare || Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
}
