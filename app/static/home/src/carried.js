// The block chosen among all the themes (src/gallery.js), carried over to the theme's own page: it stands in the middle of the
// window from the page's first picture on (templates/home.html puts it there, from what the last page left), hangs there while the scene is
// being built, and goes to its place in the triangle once there is one.
export const CARRIED = 'tribar:carried';      // sessionStorage: { theme, src, sky, wide (CSS px across the picture), at (when) }
const STILL = 2.5;            // blocks across a picture (src/blocks.js)
const HOME = { duration: 620, easing: 'cubic-bezier(0.5, 0, 0.15, 1)', fill: 'forwards' };

const image = document.getElementById('carried');
export const carried = !!image;
/** @param places  the triangle's blocks on the page: { at: [{ x, y, bare: no work's mark on it }], half }, CSS px; or null: there is no scene */
export async function land(places) {
  if (!image?.isConnected) return;
  const from = getComputedStyle(image).transform; image.style.animation = 'none';
  let way = [{ transform: from, opacity: 1 }, { transform: `${from === 'none' ? '' : from} scale(0.9)`, opacity: 0 }];
  if (places) {
    // The nearest of those that can be seen whole (on a phone the triangle is larger than the window), and that bear no mark, if there is one.
    const W = innerWidth, H = innerHeight, seen = places.at.filter((p) => p.x > places.half && p.x < W - places.half && p.y > places.half && p.y < H - places.half);
    const to = seen.sort((a, b) => b.bare - a.bare || Math.hypot(a.x - W / 2, a.y - H / 2) - Math.hypot(b.x - W / 2, b.y - H / 2))[0], small = 2 * places.half * STILL / image.offsetWidth;
    if (to) { const there = `translate(${(to.x - W / 2).toFixed(1)}px, ${(to.y - H / 2).toFixed(1)}px) scale(${small.toFixed(4)})`; way = [{ transform: from, opacity: 1 }, { transform: there, opacity: 1, offset: 0.7 }, { transform: there, opacity: 0 }]; }
  }
  await image.animate(way, HOME).finished.catch(() => {});
  image.remove();
}
