// The glyphs' rules (src/glyphs.js), checked: every drawn mark keeps to its square, has one dot and shows
// up in the texture; a mark made from an id is always the same, keeps to the square too, and its parts stay
// clear of one another. Run: node tools/check-glyphs.mjs [id ...] (the ids given must each have a drawing).
import { GLYPHS, glyphOf, made, pointsOf, drawAll, CELL, ACROSS, DOT } from '../src/glyphs.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.error(`FAIL ${what}`); } };
const HALF = 1.42;   // half a stroke, at its widest
const inside = (id, { strokes, dot: [x, y, r = DOT] }) => {
  for (const s of strokes) for (const p of pointsOf(s)) check(Math.min(...p) - HALF >= 1 && Math.max(...p) + HALF <= 23, `${id}: a stroke leaves the square at ${p}`);
  check(Math.min(x, y) - r >= 1 && Math.max(x, y) + r <= 23, `${id}: the dot leaves the square`);
};
for (const id of process.argv.slice(2)) check(Object.hasOwn(GLYPHS, id), `${id} has no drawing`);
for (const [id, g] of Object.entries(GLYPHS)) { check(g.dot.length === 2 || g.dot.length === 3, `${id}: one dot`); inside(id, g); }

const seen = new Set();
for (let i = 0; i < 2000; i++) {
  const id = `work-${i}`, g = made(id);
  check(JSON.stringify(g) === JSON.stringify(made(id)), `${id}: not the same twice`);
  inside(id, g);
  const [large, small] = g.strokes.map(pointsOf), gap = (a, b) => Math.min(...a.flatMap((p) => b.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))));
  check(gap(large, [g.dot]) > DOT + HALF, `${id}: the dot touches the large stroke (${JSON.stringify(g)})`);
  check(gap(large, small) > 2 * HALF, `${id}: the strokes touch (${JSON.stringify(g)})`);
  check(gap(small, [g.dot]) > DOT + HALF, `${id}: the dot touches the small stroke (${JSON.stringify(g)})`);
  seen.add(JSON.stringify(g));
  if (failed > 8) break;
}
check(seen.size > 60, `only ${seen.size} different marks in 2000 ids`);
check(glyphOf('constructor').strokes.length === 2, 'an id that is a property of every object gets a mark of its own');

const ids = [null, ...Object.keys(GLYPHS)], { data, width } = drawAll(ids);
ids.forEach((id, k) => {
  let ink = 0;
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) if (data[(Math.floor(k / ACROSS) * CELL + y) * width + (k % ACROSS) * CELL + x] >= 128) ink++;
  const share = ink / (CELL * CELL);
  check(id === null ? ink === 0 : share > 0.1 && share < 0.3, `${id}: ${(share * 100).toFixed(1)}% ink (one weight: 10 to 30)`);
});
console.log(failed ? `glyphs: ${failed} failed` : `glyphs: ${Object.keys(GLYPHS).length} drawn, ${seen.size} made from 2000 ids, all within the rules`);
process.exit(failed ? 1 : 0);
