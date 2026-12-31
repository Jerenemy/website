// The body: what stands in for the stone (src/monument.js) when a theme's blocks are not boxes.
// A theme that gives a `body` (src/theme.js, "THE BODY") is drawn by this module instead; every
// other theme never loads a line of it into a shader. It offers the frame the same surface as
// createMonument(), so src/app.js picks one or the other and nothing else knows.
//
// One idea serves both kinds of form: real geometry, one body per block, so that silhouettes,
// studs and creases are antialiased by the same multisampling as everything else, nothing is
// marched across the screen, and a phone pays for vertices it has plenty of.
//
//   mesh   hard, detailed bodies (bricks). The theme builds each block's geometry once, from the
//          rounded boxes and cylinders of `kit` below. The body is rigid: it goes where the block goes.
//   soft   smooth implicit bodies (drops, gel). The theme gives a signed distance to one body, in
//          the block's own coordinates, and each is blended with its two neighbours in the loop by a
//          smooth union. Every block carries a fine spherical grid whose vertices are pulled, in the
//          vertex shader, along rays from the block's centre onto the blended surface, and which
//          bring back all the field can tell there: the normal, how far the body is melted into the
//          next, how closed in the place is. The pixels between them only look, and never ask the
//          field: a few thousand questions a frame, where a question a pixel was millions. A body
//          may bulge past its box, neck toward a neighbour, let go and merge again: the two
//          halves of a neck are drawn by the two blocks it joins, each up to its middle, on
//          one and the same surface. (The rays need the body star-shaped about its centre, which a
//          drop with a neck is: along the neck the angle from the axis only falls.)
//
// THE SEAM. The far start (side 0) must read in front of the near end (side 2) although it is a
// whole gap behind it. The stone settles that per fragment, against boxes. Bodies of any form
// need a rule that does not ask what the form is, so it is settled by drawing order:
//   1. every block but the near end's steps;
//   2. the near end's steps, each pixel (each sample) they win marked in the stencil;
//   3. the far start again, restated nearer along the view by the seam's offset (src/seam.js: nothing
//      on screen moves), drawn only where the stencil is marked, by an ordinary depth test.
// So near the seam the eye sees the closed loop's own local arrangement, tested sample by sample, and
// nowhere else does the restated start hide anything. For a soft body the smooth union across the seam
// takes its neighbour from the same restated place, so the join is one surface: whole at rest, and as
// the tilt slides the two ends apart it stretches and lets go like any other neck.
//
// THE TRADE (src/trade.js). A block's slot and the body standing in it are two things: works change places,
// in mid-air, and nothing on screen may move when they do. So whatever belongs to the body is keyed by the
// body (`skin`): a brick's own geometry, a drop's colour, its springs. Those are kept along [travel, up, across]
// and not along x, y, z, since a body that goes to another side of the loop has its axes cycled. What belongs
// to the place (the door, the joints, who its neighbours are) is keyed by the slot. A flight is drawn nearer the
// eye than it is, by its `depth`: springs and restatement leave that out.
//
// WHAT HAS NO BODY (a theme's `sheer`): lightning, a flame, wind. Such a block is no solid with see-through paint on it: nothing of
// it is drawn but strands of light and veils, each a strip of a few triangles that the theme lays through the block's room and turns
// to the eye. They come after everything solid, farthest first, over it as a picture with clear parts is laid over a page
// (premultiplied, its alpha never less than its light, so it is the same on a canvas of its own); the depth is asked and never
// written. So between two strands there is what there is: the air, another block, the far side of its own. The seam:
//   4. all of them but the near end's, where they stand;
//   5. the far start's solid blocks restated once more, in depth alone, and the near end's strands against that;
//   6. the far start's strands restated, where the stencil has a solid of the near end.
// Such a block may also be a volume (sheer.volume): its room is looked into through one rectangle that faces the eye, laid down
// before its strands, and marched in the block's own axes, a few steps, through noise that was made once (stirTexture).
// A block with no body shades nothing beside it and throws no shadow (standBeside).
//
// Paradox rule: as in the stone. What a look is given is the block's own (its rest position, its normal,
// the light as that block sees it, and its loop neighbours as they stand round it: across the seam where the picture
// has them, so the shadows close too), the screen position, and directions; never a distance along the view.
import * as THREE from 'three';
import { PALETTE, SHADING, MOTION, DIM } from './config.js';
import { GRADE } from './glsl.js';
import { DOOR_GLSL } from './door.js';
import { THEME, AIR, NOISE_GLSL, BODY_GLSL } from './theme.js';
import { lite } from './lite.js';
import { GLYPH_SIZE, glyphGLSL } from './glyphTexture.js';
import { REACH } from './glyphs.js';

const ROW = 21;                 // texels per block in the state texture (see `write` below)
const BESIDE = 12;              // ...of which the last, from here, are what stands beside it (standBeside)
const OVERLAP = 0.006;          // beams: how much nearer another body is where a body leaves a neck to it: the halves just overlap
const MARCH = 5;                // steps of a vertex's ray onto the surface, at most...
const THERE = 0.0008;           // ...which has reached it at this distance (beams: well under a pixel)
const FEEL = 0.3;               // beams: how far off its skin a body feels for what stands over it (BodyIn.open)
const VERTEX_BUDGET = 90000;    // soft grids together: many works get coarser grids, never a slower page
const LENS_APART = 0.02;        // the arrival's lens past which the two ends hang apart and nothing is restated
const SPRING_STEP = 1 / 240;    // s: the soft bodies' springs are integrated at least this finely
const NEAR = [-1, 1, 2];        // the loop neighbours a body is shaded by: round a corner, the one beyond the next stands over a side's last step
const ROUNDED = 0.0004;         // beams: how far the facets of a round may stand inside it: an eighth of a pixel on the sharpest screens
const FLAT = 1e-4;              // beams: how far off the line between its neighbours a row of a carved face may lie and not be needed
const PLAIN = 0.012;            // beams: an edge rounded by no more than this is under two of a phone's pixels
const AWAY = -0.99;             // ...and of one on the flat of a face that looks straight away from it
const UNSEEN = -0.5;            // the sum of a normal's parts under which the eye, (1, 1, 1) give or take the tilt, is behind it (17 degrees behind)
const f = (v) => Number(v).toFixed(5);


// ---------------------------------------------------------------- geometry for hard bodies
/**
 * The kit a theme's `mesh(kit, block)` builds with. Coordinates are the block's own, in beams from
 * its centre: [along the travel, up the tread normal, across along the wall axis]. Every piece takes
 * `part`, four numbers of the theme's own that its look reads back (BodyIn.part).
 */
function createKit(out, index, { half, step }, lite, moves) {
  // On a phone a round has fewer facets, and a carved face fewer cells: at its size on that screen the outline is the same.
  const less = (n, least, by = 0.6) => (lite ? Math.max(Math.min(n, least), Math.round(n * by)) : n);
  /** Segments an edge rounded by r is worth, over the 45 degrees each of its two faces has of it: a finer one looks the same. */
  const enough = (r, seg) => Math.min(seg, Math.max(1, Math.ceil(Math.PI / 8 / Math.acos(1 - Math.min(ROUNDED / r, 1)))));
  let part = [0, 0, 0, 0], loose = false;
  // `hold`: the place along the travel this vertex keeps its distance from when the brick is drawn longer or
  // shorter than it was built (a side's steps have their own length): an edge stays round, a stud stays a stud.
  const vertex = (p, n, hold) => { out.position.push(p[0], p[1], p[2]); out.normal.push(n[0], n[1], n[2]); out.block.push(index); out.hold.push(hold); out.part.push(part[0], part[1], part[2], part[3]); out.loose.push(loose); return out.block.length - 1; };
  // (travel, up, across) is a left-handed triple of structure axes on every side: triangles are turned over.
  const quad = (i, j, k, l) => out.index.push(i, k, j, i, l, k);
  const use = (o) => { part = [0, 1, 2, 3].map((k) => (o.part && o.part[k]) || 0); loose = false; patch(); };
  const patch = () => out.patch.push(out.index.length);      // what is drawn in one run (meshGeometry below sets the runs nearest first)
  return {
    /** A box with rounded edges. at: its centre; half: its half extents; r: the edges' radius; seg: segments of the round. */
    box({ at, half, r = 0.02, seg = 3, ...o }) {
      use(o); seg = enough(r, less(seg, 2));
      // Each face is a grid whose rows bunch into the rounded border: a rounded cube, one patch per face.
      // (On a phone an edge too fine to be seen round is a plain one: a ninth of the triangles.)
      const plain = lite && r <= PLAIN && Math.max(...half) < 0.4, stops = plain ? [[-1, 1], [1, 1]] : [];
      if (plain) r = 0;
      else {
        for (let i = 0; i <= seg; i++) stops.push([-1, i / seg]);
        for (let i = seg; i >= 0; i--) stops.push([1, i / seg]);
      }
      for (let face = 0; face < 6; face++) {
        const x = face >> 1, s = face & 1 ? 1 : -1, y = (x + 1) % 3, z = (x + 2) % 3;
        const at0 = out.block.length, n = stops.length;
        patch();
        for (const [sv, fv] of stops) for (const [su, fu] of stops) {
          // The face's border runs to the middle of the round (45 degrees), where its neighbour takes over.
          const au = Math.tan((1 - fu) * Math.PI / 4) * su, av = Math.tan((1 - fv) * Math.PI / 4) * sv;
          const l = Math.hypot(1, au, av), nrm = [0, 0, 0], p = [0, 0, 0];
          nrm[x] = s / l; nrm[y] = au / l; nrm[z] = av / l;
          p[x] = at[x] + s * (half[x] - r) + r * nrm[x];
          p[y] = at[y] + su * (half[y] - r) + r * nrm[y];
          p[z] = at[z] + sv * (half[z] - r) + r * nrm[z];
          vertex(p, nrm, at[0] + Math.sign(nrm[0] || p[0] - at[0]) * half[0]);
        }
        for (let v = 0; v < n - 1; v++) for (let u = 0; u < n - 1; u++) {
          const i = at0 + v * n + u;
          if (s > 0) quad(i, i + 1, i + n + 1, i + n); else quad(i + 1, i, i + n, i + n + 1);
        }
      }
    },
    /**
     * A box no machine made: `field(p)` is the signed distance of its surface, close to that of a box of half
     * extents `half` rounded by r (its points start there and go down the field's own slope).
     * grid: cells across a face between its rounds, enough for the field's own bends.
     */
    carve({ half, field, r = 0.1, seg = 4, grid = 8, ...o }) {
      use(o); seg = less(seg, 2); grid = less(grid, 6);
      const stops = [];
      for (let i = 0; i <= seg; i++) stops.push([-1, i / seg]);
      for (let i = 1; i < grid; i++) stops.push([2 * i / grid - 1, 1]);
      for (let i = seg; i >= 0; i--) stops.push([1, i / seg]);
      const e = 1e-3, n = stops.length, points = [];      // [place, normal], by face, row and column
      for (let face = 0; face < 6; face++) {
        const x = face >> 1, s = face & 1 ? 1 : -1, y = (x + 1) % 3, z = (x + 2) % 3;
        for (const [sv, fv] of stops) for (const [su, fu] of stops) {
          const au = fu === 1 ? 0 : Math.tan((1 - fu) * Math.PI / 4) * su, av = fv === 1 ? 0 : Math.tan((1 - fv) * Math.PI / 4) * sv;
          const l = Math.hypot(1, au, av), nrm = [0, 0, 0], p = [0, 0, 0];
          nrm[x] = s / l; nrm[y] = au / l; nrm[z] = av / l;
          p[x] = s * (half[x] - r) + r * nrm[x]; p[y] = su * (half[y] - r) + r * nrm[y]; p[z] = sv * (half[z] - r) + r * nrm[z];
          const slope = () => { const here = field(p), g = [0, 1, 2].map((j) => { const q = p.slice(); q[j] += e; return field(q) - here; }), m = Math.hypot(...g) || 1; return g.map((c) => c / m); };
          for (let k = 0; k < 2; k++) { const g = slope(), d = field(p); for (let j = 0; j < 3; j++) p[j] -= g[j] * d; }
          points.push([p, slope()]);
        }
      }
      // A row nothing bends at is left out, on all four faces it crosses together, so no edge comes apart: the sides of a
      // piece of land are flat, however its top rolls.
      const at = (face, u, v) => points[(face * n + v) * n + u];
      const straight = (a, b, c) => {
        const d = [0, 1, 2].map((k) => c[0][k] - a[0][k]), w = [0, 1, 2].map((k) => b[0][k] - a[0][k]), t = (d[0] * w[0] + d[1] * w[1] + d[2] * w[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1);
        return Math.hypot(...w.map((c_, k) => c_ - t * d[k])) < FLAT && Math.hypot(...b[1].map((c_, k) => c_ - a[1][k])) < 2e-3 && Math.hypot(...b[1].map((c_, k) => c_ - c[1][k])) < 2e-3;
      };
      const kept = [0, 1, 2].map((axis) => {
        if (moves) return stops.map((_, k) => k);      // (a skin that ripples needs every row it asked for)
        const rows = [0];
        for (let k = 1; k < n - 1; k++) {
          let needed = false;
          for (let face = 0; face < 6 && !needed; face++) {
            const x = face >> 1;
            if (x === axis) continue;
            const across = (x + 1) % 3 === axis, from = rows[rows.length - 1];
            for (let i = 0; i < n && !needed; i++) needed = across ? !straight(at(face, from, i), at(face, k, i), at(face, k + 1, i)) : !straight(at(face, i, from), at(face, i, k), at(face, i, k + 1));
          }
          if (needed) rows.push(k);
        }
        return rows.concat(n - 1);
      });
      for (let face = 0; face < 6; face++) {
        const x = face >> 1, us = kept[(x + 1) % 3], vs = kept[(x + 2) % 3], at0 = out.block.length, w = us.length;
        patch();
        for (const v of vs) for (const u of us) { const [p, normal] = at(face, u, v); vertex(p, normal, p[0]); }   // drawn longer or shorter, it is stretched evenly
        for (let v = 0; v < vs.length - 1; v++) for (let u = 0; u < w - 1; u++) {
          const i = at0 + v * w + u;
          if (face & 1) quad(i, i + 1, i + w + 1, i + w); else quad(i + 1, i, i + w, i + w + 1);
        }
      }
    },
    /**
     * What holds this block to the one before it: a tongue across the joint, set `deep` beams under both their faces, so
     * the groove between two rounds has a floor and is never open to the air behind. It stands in the end that never
     * has a door.
     */
    tenon({ deep = 0.04, long = 0.09, r = 0.012, seg = 1, ...o }) {
      const [h, up, across] = half, corner = step < 0, drop = step > 0 ? DIM.rise : 0;
      // A corner stands on the side before it; a step hangs from the step above, lower by the rise.
      if (corner) this.box({ at: [0, -up, 0], half: [h - deep, long, across - deep], r, seg, ...o });
      else this.box({ at: [-h, drop / 2, 0], half: [Math.min(long, h * 0.6), up - drop / 2 - deep, across - deep], r, seg, ...o });
    },
    /** A ball of radius 1 about the block's middle, for the theme's `move` to put somewhere and make something of. */
    ball({ seg = 8, round = 5, ...o }) {
      use(o); loose = true; seg = less(seg, 6, 0.7); round = less(round, 4);
      const at0 = out.block.length;
      for (let i = 0; i <= round; i++) for (let k = 0; k <= seg; k++) {
        const a = (i / round) * Math.PI, c = (k / seg) * 2 * Math.PI, p = [Math.sin(a) * Math.cos(c), Math.cos(a), Math.sin(a) * Math.sin(c)];
        vertex(p, p, 0);
      }
      for (let i = 0; i < round; i++) for (let k = 0; k < seg; k++) { const v = at0 + i * (seg + 1) + k; quad(v, v + 1, v + seg + 2, v + seg + 1); }
    },
    /** A cylinder standing up from `at` (the centre of its foot), its top edge rounded by r; `tip`: its radius at the top, when it narrows. */
    stud({ at, radius, height, r = 0.02, seg = 40, round = 4, tip = radius, ...o }) {
      use(o); seg = less(seg, 12); round = less(round, 2);
      const lean = Math.atan2(radius - tip, height);   // how far its side leans back
      // The profile, foot to centre of the top: [distance from the axis, height, normal out, normal up].
      const profile = [[radius, 0, Math.cos(lean), Math.sin(lean)]];
      for (let i = 0; i <= round; i++) { const q = lean + (i / round) * (Math.PI / 2 - lean); profile.push([tip - r + r * Math.cos(q), height - r + r * Math.sin(q), Math.cos(q), Math.sin(q)]); }
      profile.push([0, height, 0, 1]);
      const at0 = out.block.length;
      for (let i = 0; i <= seg; i++) {
        const c = Math.cos((i / seg) * 2 * Math.PI), s = Math.sin((i / seg) * 2 * Math.PI);
        for (const [d, h, no, nu] of profile) vertex([at[0] + d * c, at[1] + h, at[2] + d * s], [no * c, nu, no * s], at[0]);
      }
      const n = profile.length;
      for (let i = 0; i < seg; i++) for (let k = 0; k < n - 1; k++) { const v = at0 + i * n + k; quad(v, v + 1, v + n + 1, v + n); }
    },
  };
}

/** @param moves the theme moves its vertices: which way they face is not known here  @param only the one block to build, or null */
function meshGeometry(tribar, build, lite, moves, only) {
  const out = { position: [], normal: [], block: [], hold: [], part: [], index: [], loose: [], patch: [], from: [] };
  tribar.blocks.forEach((blk, i) => {
    out.from.push(out.index.length);
    if (only !== null && i !== only) return;
    const wall = 3 - blk.travel - blk.tread;
    const block = {
      index: i, count: tribar.blocks.length, side: blk.side, step: blk.step, steps: tribar.counts[blk.side],
      half: [blk.half[blk.travel], blk.half[blk.tread], blk.half[wall]], lite,
    };
    build(createKit(out, i, block, lite, moves), block);
  });
  out.from.push(out.index.length);
  const attributes = {
    position: new THREE.Float32BufferAttribute(out.position, 3), normal: new THREE.Float32BufferAttribute(out.normal, 3),
    aBlock: new THREE.Float32BufferAttribute(out.block, 1), aHold: new THREE.Float32BufferAttribute(out.hold, 1), aPart: new THREE.Float32BufferAttribute(out.part, 4),
  };
  // Two indexes: every triangle, and those an eye out along (1, 1, 1), or anywhere the tilt takes it from there, could
  // see. Nearly half of them never are while the blocks sit square, and a corner that is not drawn is not worked out.
  // Both are laid nearest first, block by block, and in a block face by face: along (1, 1, 1) that order is known once and
  // for all, so what lies under something (a core under its bricks, an end against the next block) is turned away unlit.
  // (A theme that moves its skin turns it too, but never the flat of an away face round to the eye; its loose balls go anywhere.)
  const seen = (t) => {
    for (let k = 0; k < 3; k++) { const o = out.index[t + k], n = o * 3; if (moves && out.loose[o] || out.normal[n] + out.normal[n + 1] + out.normal[n + 2] > (moves ? AWAY : UNSEEN)) return true; }
    return false;
  };
  const depth = (c) => c[0] + c[1] + c[2], last = (b) => (b.side === 2 && b.step >= 0 ? 1 : 0), starts = [...new Set(out.patch)];
  // (the near end's blocks are a draw of their own, so they stand together at the end)
  const near = tribar.blocks.map((b, i) => [last(b), -depth(b.center), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((k) => k[2]);
  const rank = []; near.forEach((i, k) => { rank[i] = k; });
  const every = { from: [], list: [] }, facing = { from: [], list: [] };
  for (const i of near) {
    every.from.push(every.list.length); facing.from.push(facing.list.length);
    const end = out.from[i + 1], runs = starts.filter((t) => t >= out.from[i] && t < end).map((t, k, of) => {
      const stop = of[k + 1] ?? end; let d = 0;
      for (let q = t; q < stop; q++) { const o = out.index[q] * 3; d += out.position[o] + out.position[o + 1] + out.position[o + 2]; }
      return [d / (stop - t), t, stop];
    }).sort((a, b) => b[0] - a[0]);
    for (const [, t0, stop] of runs) for (let t = t0; t < stop; t += 3) {
      const three = [out.index[t], out.index[t + 1], out.index[t + 2]];
      every.list.push(...three); if (seen(t)) facing.list.push(...three);
    }
  }
  const [whole, front] = [every, facing].map(({ from, list }) => ({ from: [...from, list.length], index: new THREE.Uint32BufferAttribute(list, 1) }));
  return {
    make() {
      const g = new THREE.BufferGeometry();
      for (const [name, a] of Object.entries(attributes)) g.setAttribute(name, a);
      g.setIndex(whole.index);
      return g;
    },
    /** Which bodies a geometry draws: runs of the one index, so a trade uploads nothing. @param square none is turned: their backs are left out */
    list(g, bodies, square = false) {
      const { from: start, index } = square ? front : whole;
      g.setIndex(index);
      g.clearGroups();
      const order = bodies.map((i) => rank[i]).sort((a, b) => a - b);
      for (let i = 0; i < order.length;) {
        let j = i;
        while (j + 1 < order.length && order[j + 1] === order[j] + 1) j++;
        g.addGroup(start[order[i]], start[order[j] + 1] - start[order[i]], 0);
        i = j + 1;
      }
    },
  };
}

/** The soft bodies' grid: a cube's surface, its rows spread so they are even as seen from the centre. */
function softGeometry(detail) {
  const position = [], index = [], n = detail + 1;
  for (let face = 0; face < 6; face++) {
    const x = face >> 1, s = face & 1 ? 1 : -1, y = (x + 1) % 3, z = (x + 2) % 3, at0 = position.length / 3;
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
      const p = [0, 0, 0];
      p[x] = s; p[y] = Math.tan((2 * u / detail - 1) * Math.PI / 4); p[z] = Math.tan((2 * v / detail - 1) * Math.PI / 4);
      position.push(...p);
    }
    for (let v = 0; v < detail; v++) for (let u = 0; u < detail; u++) {
      const i = at0 + v * n + u, q = [i, i + 1, i + n + 1, i + n];
      if (s > 0) index.push(q[0], q[1], q[2], q[0], q[2], q[3]); else index.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  const attribute = new THREE.Float32BufferAttribute(position, 3), idx = new THREE.Uint16BufferAttribute(index, 1);
  return (list) => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', attribute); g.setIndex(idx);
    g.setAttribute('aBlock', new THREE.InstancedBufferAttribute(new Float32Array(list), 1));
    g.instanceCount = list.length;
    return g;
  };
}
/** Which soft bodies a geometry draws, and in what order: a few numbers, sent only when they change. */
function listSoft(g, slots) {
  const a = g.attributes.aBlock;
  let same = g.instanceCount === slots.length;
  for (let i = 0; i < slots.length; i++) if (a.array[i] !== slots[i]) { a.array[i] = slots[i]; same = false; }
  if (same) return;
  g.instanceCount = slots.length;
  a.needsUpdate = true;
}

/** What stirs in a block with no body (sheer.volume): a cube of noise that tiles, smooth, made once: four fields of it, the same one
 *  read from four places, so a look gets a push each way and a thickness for one read of a texture. */
const STIR = 32;
let stirred = null;
function stirTexture() {
  if (stirred) return stirred;
  const N = STIR, field = new Float32Array(N ** 3); let seed = 7;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (const [cells, weight] of [[4, 1], [8, 0.5]]) {
    // Slopes at the corners of cells x cells x cells, and between them a smooth way from one to the next.
    const slope = Float32Array.from({ length: cells ** 3 * 3 }, () => random() * 2 - 1), step = N / cells;
    const low = new Uint8Array(N), high = new Uint8Array(N), part = new Float32Array(N), ease = new Float32Array(N);
    for (let i = 0; i < N; i++) { const x = (i + 0.5) / step; low[i] = x; high[i] = (low[i] + 1) % cells; const t = part[i] = x - low[i]; ease[i] = t * t * t * (t * (t * 6 - 15) + 10); }
    const dot = (x, y, z, a, b, c) => { const o = (x + cells * (y + cells * z)) * 3; return slope[o] * a + slope[o + 1] * b + slope[o + 2] * c; };
    for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o++) {
      const x0 = low[x], x1 = high[x], y0 = low[y], y1 = high[y], z0 = low[z], z1 = high[z], a = part[x], b = part[y], c = part[z], u = ease[x], v = ease[y], w = ease[z];
      const row = (Y, Z, B, C) => { const l = dot(x0, Y, Z, a, B, C); return l + u * (dot(x1, Y, Z, a - 1, B, C) - l); };
      const near = row(y0, z0, b, c), far = row(y0, z1, b, c - 1), n = near + v * (row(y1, z0, b - 1, c) - near), f = far + v * (row(y1, z1, b - 1, c - 1) - far);
      field[o] += weight * (n + w * (f - n));
    }
  }
  const data = new Uint8Array(N ** 3 * 4), M = N - 1;
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const k of [0, 11, 19, 26]) {
    const v = field[((x + k) & M) + N * (((y + k * 5) & M) + N * ((z + k * 3) & M))];
    data[o++] = 255 * Math.min(1, Math.max(0, 0.5 + 0.62 * v));
  }
  stirred = new THREE.Data3DTexture(data, N, N, N);
  stirred.minFilter = stirred.magFilter = THREE.LinearFilter; stirred.wrapS = stirred.wrapT = stirred.wrapR = THREE.RepeatWrapping; stirred.needsUpdate = true;
  return stirred;
}

/** The strands of a block with no body: `strands` strips of `steps` pieces, four points across (the glow's edge, the core's two, the
 *  glow's other edge), one instance a block. position: how far along (0..1), across (-1..1), which strand. */
const sheerOf = (body, lite) => (lite ? { ...body.sheer, ...body.sheer.lite } : body.sheer);
function sheerGeometry({ strands, steps, core = 0.14, volume }) {
  const position = [], index = [], across = [-1, -core, core, 1];
  // Under them all, the window its volume is looked at through: a rectangle, strand -1.
  if (volume) { for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, 1]]) position.push(x, y, -1); index.push(0, 1, 2, 0, 2, 3); }
  for (let k = 0; k < strands; k++) for (let i = 0; i <= steps; i++) {
    const at = position.length / 3;
    for (const v of across) position.push(i / steps, v, k);
    if (i < steps) for (let j = 0; j < 3; j++) index.push(at + j, at + j + 1, at + j + 5, at + j, at + j + 5, at + j + 4);
  }
  const attribute = new THREE.Float32BufferAttribute(position, 3), idx = new THREE.Uint16BufferAttribute(index, 1);
  return (most) => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', attribute); g.setIndex(idx);
    g.setAttribute('aBlock', new THREE.InstancedBufferAttribute(new Float32Array(most), 1));
    g.instanceCount = 0;
    return g;
  };
}

// ---------------------------------------------------------------- the shaders
/** What both stages read about the blocks: the state texture; and, for the vertices of soft bodies, their field. */
const stateChunk = (field, body, count) => /* glsl */ `
  precision highp float;
  precision highp int;
  precision highp sampler2D;
  uniform sampler2D uBlocks;   // ${ROW} texels a row, a row a block (src/body.js write)
  uniform mat3 uStageRot;
  uniform mat3 uRigRot;        // the tilt: stage directions into world space
  uniform float uTime;
  uniform vec3 uSeamShift;     // where the far start stands beside the near end: along the view, structure space
  uniform vec4 uDoor;          // the open door's block (or -1), how open (0..1), the block in front of it, its depth
  uniform vec3 uDoorO;         // the opening's centre on the seated, unmoved block, lift included
  uniform mat3 uDoorAxes;      // structure -> door frame: out of the riser, up the tread normal, along the wall
  uniform float uLens;         // the arrival's perspective, 1/beams; 0: orthographic, the paradox
  uniform vec2 uLensAt;        // its principal point, world x, y
  const int COUNT = ${count};
  ${GRADE}
  ${NOISE_GLSL}
  ${BODY_GLSL}
  uniform vec3 uWave[4];       // the light a landing sends round the loop, both ways (src/trade.js): from, how far, how strong
  vec4 texel(int i, int k) { return texelFetch(uBlocks, ivec2(k, i), 0); }
  vec3 axisVec(float i) { return vec3(1.0) - min(abs(vec3(i) - vec3(0.0, 1.0, 2.0)), 1.0); }
  vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  vec3 unturn(vec4 q, vec3 v) { return turn(vec4(-q.xyz, q.w), v); }
  // The trade, a row's last two texels: whose body stands in slot i, its glow, how far toward the eye it is drawn,
  // how clear of its slot it is; and, for body i, the slot it stands in and the half length it was built with.
  float skinOf(int i) { return texel(i, 10).x; }
  ${field ? /* glsl */ `
  // The body and its neighbours in the loop, read once, in the loop's order: two before, itself, two after.
  // Places are relative to the body's own centre. The next but one counts only round a corner, where the
  // first step of a side stands over the wall of the last step of the one before (elsewhere it is a whole
  // block away): the three bodies that meet there must each see all three, or their halves would not agree.
  struct Drop { vec3 at; vec4 q; vec3 lag; vec3 grow; ShapeIn s; vec3 toDoor; vec3 bound; float away; };
  Drop drops[5];
  bool heard[5];
  float apart[5];              // each body's own distance, as fieldAt last found them
  ${body.shape}
  Drop readDrop(int i, vec3 from) {
    Drop d;
    vec4 c = texel(i, 0), h = texel(i, 3), a = texel(i, 4), g = texel(i, 7), l = texel(i, 8), r = texel(i, 9);
    d.at = c.xyz - from; d.q = texel(i, 1); d.lag = l.xyz; d.grow = exp(-g.xyz);
    float open = abs(float(i) - uDoor.x) < 0.5 ? uDoor.y : 0.0;
    vec4 trade = texel(i, 10);
    d.away = trade.w;
    d.s = ShapeIn(h.xyz, axisVec(a.x), axisVec(a.y), trade.x, h.w, uTime, g.w, l.w, r.xyz, open, vec3(0.0));
    d.toDoor = texel(i, 2).xyz + axisVec(a.y) * c.w - uDoorO;
    // A box it never leaves, along the structure's axes: its block's, by as much as it bulges, trails, stretches and turns.
    float most = max(1.0 / d.grow.x, max(1.0 / d.grow.y, 1.0 / d.grow.z));
    d.bound = h.xyz * max(most, 1.0) * 1.08 + 0.06 + length(l.xyz) + g.w + 2.0 * length(d.q.xyz) * length(h.xyz);
    return d;
  }
  /** Those a ray from the body's centre along dir can meet: the one beside it that is behind the ray is out of its
   *  reach (but not round a corner, where three join, and each has a hand in how the other two do). */
  bool readOther(out Drop d, int j, vec3 own, vec3 dir, bool pick) {
    vec3 from = j < 0 ? own + uSeamShift : j >= COUNT ? own - uSeamShift : own;
    j = (j + COUNT) % COUNT;
    if (pick && dot(texel(j, 0).xyz - from, dir) < 0.0) return false;
    d = readDrop(j, from);
    return true;
  }
  void readDrops(int i, vec3 dir) {
    vec3 own = texel(i, 0).xyz;
    vec4 corner = texel(i, 6);
    heard[0] = corner.w > 1.5; heard[4] = mod(corner.w, 2.0) > 0.5; heard[1] = heard[2] = heard[3] = true;
    // (Written out, here and below, so no array is asked for by a changing index: some compilers keep those in slow memory.)
    ${[0, 1, 2, 3, 4].map((k) => (k === 2 ? 'drops[2] = readDrop(i, own);' : `if (heard[${k}]) heard[${k}] = readOther(drops[${k}], i + ${k - 2}, own, dir, corner.w < 0.5);`)).join('\n    ')}
  }
  // One body's distance, squashed, stretched and lagging as its springs have it (src/body.js springs).
  float dropAt(int k, vec3 p) {
    vec3 q = unturn(drops[k].q, p - drops[k].at);
    vec3 u = q / drops[k].s.ext;
    q -= drops[k].lag * clamp(1.0 - 0.3 * dot(u, u), 0.0, 1.0);
    vec3 grow = drops[k].grow;
    ShapeIn s = drops[k].s;
    if (s.door > 0.0) s.doorAt = uDoorAxes * (q + drops[k].toDoor);
    return shapeAt(q * grow, s) / max(grow.x, max(grow.y, grow.z));
  }
  // A smooth union with a bounded reach (cubic: the join is smooth to the second derivative, so a
  // reflection crosses it without a kink), and none at all beyond k.
  float join(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * h * k / 6.0;
  }
  float reach(int a, int b) {
    float shortest = min(dot(drops[a].s.ext, drops[a].s.travel), dot(drops[b].s.ext, drops[b].s.travel));
    // A body leaving its slot feels its neighbours less and less, and is let go before it goes anywhere else.
    return max(min(${f(body.merge ?? 0.3)}, 0.8 * shortest) * (1.0 - max(drops[a].away, drops[b].away)), 1.0e-3);
  }
  /** Whether a body can matter at a point this far (own) from this one: heard, and not surely past the reach of a join. */
  bool near(int k, vec3 p, float own) {
    if (!heard[k]) return false;
    vec3 off = max(abs(p - drops[k].at) - drops[k].bound, 0.0);
    float most = max(own, 0.0) + ${f((body.merge ?? 0.3) + 0.01)};
    return dot(off, off) < most * most;
  }
  /** The blended field at a point given from the body's own centre (structure axes): < 0 inside; and how far the
   *  point is from the body itself and from the nearest of the others. */
  float fieldAt(vec3 p, out float own, out float others) {
    own = dropAt(2, p);
    float a = near(1, p, own) ? dropAt(1, p) : 1.0e3, b = near(3, p, own) ? dropAt(3, p) : 1.0e3, d = a;
    others = min(a, b);
    apart[0] = apart[4] = 1.0e3;
    if (near(0, p, own)) { apart[0] = dropAt(0, p); others = min(others, apart[0]); d = join(apart[0], d, reach(0, 1)); }
    d = join(d, own, reach(1, 2));
    d = join(d, b, reach(2, 3));
    if (near(4, p, own)) { apart[4] = dropAt(4, p); others = min(others, apart[4]); d = join(d, apart[4], reach(3, 4)); }
    apart[1] = a; apart[2] = own; apart[3] = b;
    return d;
  }
` : ''}
`;

const varyings = /* glsl */ `
  // centroid: never read past the outline of a triangle, where a curved skin has already turned away
  centroid varying vec3 vP;    // the point from the body's centre, structure axes
  centroid varying vec3 vBox;           // the same in the block's own coordinates (its twist undone)
  centroid varying vec3 vN;             // the mesh's normal, structure space
  varying vec3 vWorld;         // world position
  flat varying int vBlock;
  flat varying vec4 vPart;
`;

// What a soft body's vertices hand its fragments: everything the field was asked for, already answered. (Fifteen
// vectors is all some phones pass on; these are seven.)
const softVaryings = /* glsl */ `
  // centroid: never read past the outline of a triangle, where a curved skin has already turned away
  centroid varying vec3 vBox;      // the point in the block's own coordinates
  centroid varying vec3 vN;        // the field's normal, structure space
  varying vec3 vView;              // toward the eye, structure space
  varying vec3 vToLight;           // to the light, as this block and the one it melts into see it
  varying vec4 vPlace;             // screen x, y from the clearest air; its glow; the swell's crest
  varying vec4 vMelt;              // how far it is melted into the next body (> 0) or the one before (< 0); emphasis, selected, open
  flat varying vec4 vForm;         // its half extents as its springs have it now; its slot
`;

/** From the point of a body to the picture: the lens, and the far start restated (both kinds; needs own, vP, i). */
const projectChunk = () => /* glsl */ `
    vec4 W = modelMatrix * vec4(uStageRot * (own.xyz + vP - uPivot), 1.0);
    vWorld = W.xyz;
    // The arrival's lens: a perspective whose centre lies on +z, 1/uLens beams from the plane of the picture;
    // at uLens 0 it is the orthographic camera exactly.
    float w = 1.0 - uLens * W.z;
    vec4 c = projectionMatrix * viewMatrix * W;
    vec4 p = projectionMatrix * viewMatrix * vec4(uLensAt, 0.0, 1.0);
    gl_Position = vec4(p.xy * w + (c.xy - p.xy), c.z - p.z * (1.0 - w), w);
    // Restated: nearer by the seam's offset, in depth alone (a block in flight, by what its own depth leaves of it). Under a strong lens the two ends hang apart, each
    // where it really is, and nothing is restated.
    // (One program for all three draws, asked by a number: a phone spends longest on building it.)
    gl_Position.z += uRestated * projectionMatrix[2][2] * max(uSeamNear - texel(i, 10).z, 0.0) * w;
    if (uRestated > 0.5 && uLens > ${LENS_APART}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
`;

/** What passes round the loop, and the turn from the screen's axes to the structure's. */
const passingChunk = (count) => /* glsl */ `
  uniform vec2 uSwell;         // the idle lap swell: head of the crest in loop units, weight
  /** A direction in structure space, as the screen has it: x right, y up, z toward the eye. */
  vec3 toScreen(vec3 v) { return uRigRot * (uStageRot * v); }
  vec3 fromScreen(vec3 v) { return (v * uRigRot) * uStageRot; }
  float crestAt(float loop) {
    if (uSwell.y == 0.0) return 0.0;
    float behind = mod(loop - uSwell.x + ${f(count / 2)}, ${f(count)}) - ${f(count / 2)};
    return uSwell.y * exp(-behind * behind / ${f(MOTION.swellWidth * MOTION.swellWidth)});
  }
  /** The light a landing sends round the loop, passing here. */
  float waveAt(float loop) {
    float s = 0.0;
    // (asked first whether there is any: most of the time there is none, and a loop is walked whatever it finds)
    if (max(max(uWave[0].z, uWave[1].z), max(uWave[2].z, uWave[3].z)) > 0.0) for (int i = 0; i < 4; i++) {
      if (uWave[i].z <= 0.0) continue;
      float away = abs(mod(loop - uWave[i].x + ${f(count / 2)}, ${f(count)}) - ${f(count / 2)}) - uWave[i].y;
      s += uWave[i].z * exp(-away * away / 0.5);
    }
    return s;
  }
`;

/** What the theme's notes say of a body (src/theme.js `notes`). */
const noteChunk = (body) => (body.notes ? `uniform sampler2D uNotes;    // a row a body
  vec4 noteOf(float body, int k) { return texelFetch(uNotes, ivec2(k, int(body + 0.5)), 0); }` : '');

const meshVertexShader = (body, count) => /* glsl */ `
  ${stateChunk(false, body, count)}
  uniform vec3 uPivot;
  uniform float uSeamNear;     // beams: how far nearer the restated far start stands
  uniform float uRestated;     // 1 while it is drawn
  attribute float aBlock;
  attribute vec4 aPart;
  attribute float aHold;
  ${varyings}
  ${body.move ? `${noteChunk(body)}
  struct MoveIn { vec3 ext; vec3 rise; float block; float time; };
  ${body.move}` : ''}
  void main() {
    vec4 stands = texel(int(aBlock + 0.5), 11);   // a body, and where it stands
    int i = int(stands.x + 0.5);
    vec4 own = texel(i, 0), q = texel(i, 1);
    vBlock = i;
    vec4 axes = texel(i, 4), ext = texel(i, 3);
    vec3 A = axisVec(axes.x), U = axisVec(axes.y), W_ = 1.0 - A - U;
    float size = texel(i, 11).z;
    vec3 at = position;
    at.x += aHold * (dot(ext.xyz, A) / (size * stands.y) - 1.0);
    vec3 out_ = normal;
    vPart = aPart;
    ${body.move ? `vec3 lift = unturn(q, (vec3(0.0, 1.0, 0.0) * uRigRot) * uStageRot);    // the way up on the screen
    moveAt(at, out_, vPart, MoveIn(vec3(dot(ext.xyz, A), dot(ext.xyz, U), dot(ext.xyz, W_)) / size, vec3(dot(lift, A), dot(lift, U), dot(lift, W_)), aBlock, uTime));` : ''}
    vP = turn(q, (A * at.x + U * at.y + W_ * at.z) * size);
    vN = turn(q, A * out_.x + U * out_.y + W_ * out_.z);
    vBox = unturn(q, vP);
    ${projectChunk()}
  }
`;

const softVertexShader = (body, count) => /* glsl */ `
  ${stateChunk(true, body, count)}
  uniform vec3 uPivot;
  uniform float uSeamNear;     // beams: how far nearer the restated far start stands
  uniform float uRestated;     // 1 while it is drawn
  uniform vec2 uFocus;
  uniform float uSelected;
  ${passingChunk(count)}
  attribute float aBlock;      // a slot
  ${softVaryings}
  void main() {
    int i = int(aBlock + 0.5);
    vec4 own = texel(i, 0), q = texel(i, 1);
    vec3 dir = turn(q, position * texel(i, 3).xyz);
    float len = length(dir);
    dir /= len;
    readDrops(i, dir);
    // Out along the ray from inside, by the distance at first, then by the secant, to the skin; or, inside a neck,
    // to where the point is another body's: the cut across its middle. That body draws on from there. Then a step
    // aside along each axis, for the normal, and one off the skin, for what stands over it.
    // (Every question to the field is asked in one place, round one loop: the field is by far the longest piece of
    // this program, and written out at each question it is more than a graphics chip can hold at speed.)
    const float e = 0.004;
    int asking = 0;               // 0 the ray, 1..3 the axes, 4 off the skin
    float t0 = 0.0, f0 = -min(drops[2].s.ext.x, min(drops[2].s.ext.y, drops[2].s.ext.z));
    vec3 u2 = position * position;
    float t = len / sqrt(sqrt(dot(u2, u2)));     // about where a rounded box's own skin is
    vec3 probe = dir * t, vP = probe * 0.95;
    float here, mine = 0.0, before = 1.0e3, after = 1.0e3, open = 1.0;
    vN = dir;
    // The far side of a body is never seen: those vertices stay about where they are, and ask nothing.
    bool seen = dot(dir, fromScreen(vec3(0.0, 0.0, 1.0))) > -0.7;
    for (int n = 1; seen && n <= ${MARCH + 4}; n++) {
      float a, b, f1 = fieldAt(probe, a, b);
      if (asking == 0) {
        float g = max(f1, 0.5 * (a - b - ${f(OVERLAP)}));
        if (abs(g) < ${f(THERE)} || n == ${MARCH}) {
          vP = probe; here = f1; mine = a; before = apart[1]; after = apart[3];
          asking = 1; probe = vP + vec3(e, 0.0, 0.0);
        } else {
          float slope = (g - f0) / (abs(t - t0) < 1.0e-5 ? 1.0e-5 : t - t0);
          float go = n == 1 || slope < 0.15 ? -g : -g / slope;
          t0 = t; f0 = g;
          t = max(t + clamp(go, -0.25, 0.35), 0.02);
          probe = dir * t;
        }
      }
      else if (asking == 1) { vN.x = f1 - here; asking = 2; probe = vP + vec3(0.0, e, 0.0); }
      else if (asking == 2) { vN.y = f1 - here; asking = 3; probe = vP + vec3(0.0, 0.0, e); }
      else if (asking == 3) { vN.z = f1 - here; vN = normalize(vN); asking = 4; probe = vP + vN * ${f(FEEL)}; }
      else { open = clamp(f1 / ${f(FEEL)}, 0.0, 1.0); break; }
    }
    vBox = unturn(q, vP);
    vec3 vWorld;
    // Near a neighbour the two bodies' own facts are blended, half and half where they are equally near,
    // so whichever of the two draws a point of the neck draws the same colour.
    bool next = after <= before;
    float blend = smoothstep(-1.0, 1.0, (mine - min(before, after)) / ${f(body.mingle ?? 0.24)});
    int j = next ? (i + 1) % COUNT : (i + COUNT - 1) % COUNT;
    vec3 across = !next && i == 0 ? -uSeamShift : next && i == COUNT - 1 ? uSeamShift : vec3(0.0);
    vec4 trade = texel(i, 10), theirs = texel(j, 10);
    vToLight = mix(texel(i, 5).xyz, texel(j, 5).xyz + across, blend) - (own.xyz + vP);
    float along = float(i) + 0.5 + 0.5 * dot(vBox, drops[2].s.travel) / max(dot(drops[2].s.ext, drops[2].s.travel), 1.0e-4);
    vMelt = vec4(next ? blend : -blend, mix(texel(i, 4).w, texel(j, 4).w, blend),
      mix(1.0 - min(abs(float(i) - uSelected), 1.0), 1.0 - min(abs(float(j) - uSelected), 1.0), blend), open);
    vForm = vec4(drops[2].s.ext / drops[2].grow, float(i));
    ${projectChunk()}
    vPlace = vec4(vWorld.xy - uFocus, mix(trade.y, theirs.y, blend) + 0.85 * waveAt(along), crestAt(along));
    vView = fromScreen(vec3((uLensAt - vWorld.xy) * uLens, 1.0 - uLens * vWorld.z));
  }
`;

// ---- what has no body: its strands laid out, and lit
const sheerVaryings = /* glsl */ `
  varying vec2 vAlong;         // along the strand (0..1), across it (-1..1)
  varying vec3 vOwn;           // the point, in the block's own axes [travel, up, across]
  varying vec4 vOne, vTwo;     // the theme's own
  varying vec2 vPlace;         // screen x, y from the clearest air
  flat varying vec4 vWhose;    // which body it is; its slot; how awake it is; the light's nearness
`;
// ...and what the window of a volume tells its pixels of the block it is in (src/theme.js VolumeIn).
const volumeVaryings = (body) => (body.sheer.volume ? /* glsl */ `
  flat varying vec4 vExt;      // the half extents; 1: this is such a window
  flat varying vec3 vRight, vRise;
` : '');
const sheerVertexShader = (body, count, lite) => /* glsl */ `
  ${lite ? '#define LITE 1' : ''}
  #define STRANDS ${sheerOf(body, lite).strands}.0
  #define STEPS ${sheerOf(body, lite).steps}.0
  ${stateChunk(false, body, count)}
  uniform vec3 uPivot;
  uniform float uSeamNear;
  uniform float uRestated;
  uniform vec2 uFocus;
  uniform vec3 uKeyDir;
  uniform float uSelected;
  uniform float uLantern;
  ${passingChunk(count)}
  attribute float aBlock;      // a slot
  ${sheerVaryings}${volumeVaryings(body)}
  ${noteChunk(body)}
  ${body.sheer.strand}
  void main() {
    int i = int(aBlock + 0.5);
    vec4 own = texel(i, 0), q = texel(i, 1), axes = texel(i, 4), ext = texel(i, 3), trade = texel(i, 10);
    vec3 A = axisVec(axes.x), U = axisVec(axes.y), W_ = 1.0 - A - U;
    #define INTO(v) vec3(dot(v, A), dot(v, U), dot(v, W_))
    vec3 toLight = texel(i, 5).xyz - own.xyz;
    StrandIn s;
    s.strand = position.z; s.along = position.x; s.side = position.y;
    s.size = texel(i, 11).z; s.ext = INTO(ext.xyz) / s.size;
    s.right = INTO(unturn(q, fromScreen(vec3(1.0, 0.0, 0.0)))); s.rise = INTO(unturn(q, fromScreen(vec3(0.0, 1.0, 0.0)))); s.eye = INTO(unturn(q, fromScreen(vec3(0.0, 0.0, 1.0))));
    s.key = INTO(unturn(q, uKeyDir)); s.toLight = INTO(unturn(q, toLight)) / s.size;
    s.block = trade.x; s.isStep = ext.w; s.time = uTime;
    s.near = uLantern * 1.25 / (1.0 + 1.6 * dot(toLight, toLight));
    s.wake = clamp(s.near, 0.0, 1.0) + 0.30 * axes.w + 0.55 * crestAt(float(i) + 0.5) + trade.y + 0.85 * waveAt(float(i) + 0.5) + 0.25 * (1.0 - min(abs(float(i) - uSelected), 1.0));
    vec3 at = vec3(0.0);
    vOne = vTwo = vec4(0.0);
    strandAt(s, at, vOne, vTwo);
    ${body.sheer.volume ? /* glsl */ `
    vExt = vec4(s.ext, 0.0); vRight = s.right; vRise = s.rise;
    if (position.z < -0.5 && at != vec3(0.0)) {
      // How far past the block's outline it reaches (at: to the sides, down, up); it hangs a little before the block's middle: behind
      // any solid block that is nearer than this one, before any that is farther (their corners stand 0.29 beams apart).
      vec2 span = vec2(dot(s.ext, abs(s.right)), dot(s.ext, abs(s.rise)));
      at = s.right * (position.x * 2.0 - 1.0) * (span.x + at.x) + s.rise * (position.y < 0.0 ? -span.y - at.y : span.y + at.z) + s.eye * 0.29;
      vExt.w = 1.0;
    }` : ''}
    vOwn = at; vAlong = position.xy; vWhose = vec4(trade.x, float(i), s.wake, s.near);
    vec3 vP = turn(q, (A * at.x + U * at.y + W_ * at.z) * s.size);
    vec3 vWorld;
    ${projectChunk()}
    vPlace = vWorld.xy - uFocus;
  }
`;
const sheerFragmentShader = (body, count, lite) => /* glsl */ `
  ${lite ? '#define LITE 1' : ''}
  ${stateChunk(false, body, count)}
  uniform vec3 uAccent;
  uniform vec3 uMist;
  uniform float uExposure;
  uniform float uDim;
  uniform float uSelected;
  ${sheerVaryings}${volumeVaryings(body)}
  ${glyphGLSL(count)}
  /** How far off the edge of the work's mark a point of the tread is (below 0: in a stroke), and never more than MARK_FAR. */
  const float MARK_FAR = ${f(REACH * GLYPH_SIZE / 24)};
  float markAt(vec3 own, float block, float isStep) {
    vec4 axes = texel(int(vWhose.y + 0.5), 4), ext = texel(int(vWhose.y + 0.5), 3);
    vec3 A = axisVec(axes.x), U = axisVec(axes.y);
    float fit = glyphFit(ext.xyz, A);
    return isStep < 0.5 ? MARK_FAR : glyphAt(block, glyphPlace(A * own.x + U * own.y + (1.0 - A - U) * own.z, A, U), fit) / fit;
  }
  ${body.sheer.volume ? /* glsl */ `
  precision highp sampler3D;
  uniform sampler3D uStir;
  /** What stirs at a point: four smooth fields, 0..1, that repeat every 1.0; a swell is a quarter of that across. */
  vec4 stirAt(vec3 p) { return textureLod(uStir, p, 0.0); }
  /** Where a ray is inside a box: from x to y along it (x > y: nowhere). */
  vec2 insideOf(vec3 o, vec3 d, vec3 E) { vec3 k = 1.0 / (d + vec3(1.0e-5)), a = -o * k, b = E * abs(k); vec3 n = a - b, f_ = a + b; return vec2(max(n.x, max(n.y, n.z)), min(f_.x, min(f_.y, f_.z))); }
  ${body.sheer.volume}` : ''}
  ${body.sheer.look}
  void main() {
    vec4 ext = texel(int(vWhose.y + 0.5), 3);
    vec4 c;
    ${body.sheer.volume ? /* glsl */ `
    if (vExt.w > 0.5) {
      VolumeIn v;
      v.ext = vExt.xyz; v.right = vRight; v.rise = vRise; v.eye = cross(vRight, vRise);
      v.at = vec2(dot(vOwn, vRight), dot(vOwn, vRise)); v.from = v.right * v.at.x + v.rise * v.at.y; v.way = -v.eye;
      v.one = vOne; v.two = vTwo; v.block = vWhose.x; v.wake = vWhose.z; v.near = vWhose.w; v.time = uTime; v.isStep = ext.w;
      v.grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      c = volumeAt(v);
    } else` : ''} {
    SheerIn s;
    s.along = vAlong.x; s.side = vAlong.y; s.own = vOwn; s.one = vOne; s.two = vTwo;
    s.block = vWhose.x; s.wake = vWhose.z; s.near = vWhose.w; s.time = uTime; s.isStep = ext.w;
    c = sheerAt(s);
    }
    float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(vPlace)));
    float dim = 1.0 - ${f(SHADING.dimSelected)} * uDim * min(abs(vWhose.y - uSelected), 1.0);
    vec3 light = min(toSRGB(c.rgb * mist * dim * uExposure), 1.0);
    gl_FragColor = vec4(light, max(clamp(c.a, 0.0, 1.0) * min(uExposure, 1.0), max(light.r, max(light.g, light.b))));
  }
`;

/** The point a fragment draws, as its look is told of it (src/theme.js BodyIn). */
const MESH_POINT = /* glsl */ `
  BodyIn pointHere() {
    vec4 rest = texel(vBlock, 2), half_ = texel(vBlock, 3), axes = texel(vBlock, 4), light = texel(vBlock, 5), trade = texel(vBlock, 10), q = texel(vBlock, 1);
    vec3 eye = normalize(vec3((uLensAt - vWorld.xy) * uLens, 1.0 - uLens * vWorld.z));   // toward the eye, world
    BodyIn b;
    b.p = vP; b.n = normalize(vN); b.view = fromScreen(eye);
    b.box = unturn(q, b.p); b.nBox = unturn(q, b.n); b.rest = rest.xyz + b.box; b.ext = b.form = half_.xyz;
    b.travel = axisVec(axes.x); b.up = axisVec(axes.y);
    b.screen = vWorld.xy - uFocus;
    b.block = b.other = trade.x; b.blend = 0.0; b.open = 1.0; b.isStep = half_.w; b.made = texel(int(trade.x + 0.5), 11).y;
    b.toLight = light.xyz - (texel(vBlock, 0).xyz + b.p); b.hold = texel(vBlock, 6).xyz;
    float along = float(vBlock) + 0.5 + 0.5 * dot(b.box, b.travel) / max(dot(half_.xyz, b.travel), 1.0e-4);
    b.emphasis = axes.w; b.selected = 1.0 - min(abs(float(vBlock) - uSelected), 1.0); b.crest = crestAt(along);
    b.heat = trade.y + 0.85 * waveAt(along); b.away = trade.w;
    b.part = vPart;
    return b;
  }
`;
const SOFT_POINT = /* glsl */ `
  BodyIn pointHere() {
    int i = SLOT;
    vec4 half_ = texel(i, 3), axes = texel(i, 4), trade = texel(i, 10), q = texel(i, 1);
    BodyIn b;
    b.box = vBox; b.p = turn(q, vBox); b.rest = texel(i, 2).xyz + vBox; b.ext = half_.xyz; b.form = vForm.xyz;
    b.n = normalize(vN); b.nBox = unturn(q, b.n); b.view = normalize(vView);
    b.travel = axisVec(axes.x); b.up = axisVec(axes.y);
    b.screen = vPlace.xy;
    b.block = trade.x; b.other = skinOf((i + (vMelt.x < 0.0 ? COUNT - 1 : 1)) % COUNT); b.blend = abs(vMelt.x); b.open = vMelt.w;
    b.isStep = half_.w; b.made = texel(int(trade.x + 0.5), 11).y;
    b.toLight = vToLight; b.hold = texel(i, 6).xyz;
    b.emphasis = vMelt.y; b.selected = vMelt.z; b.crest = vPlace.w;
    b.heat = vPlace.z; b.away = trade.w;
    b.part = vec4(0.0);
    return b;
  }
`;
const fragmentShader = (soft, body, count, lite) => /* glsl */ `
  ${lite ? '#define LITE 1' : ''}
  ${stateChunk(false, body, count)}
  uniform vec3 uKeyDir;
  uniform vec3 uFillDir;
  uniform float uLantern;      // the light's power on the outside
  uniform vec3 uAccent;
  uniform vec2 uFocus;
  uniform vec3 uMist;
  uniform float uExposure;
  uniform float uDim;
  uniform float uSelected;
  uniform vec4 uDoorLight;     // the light in the door's frame, its power
  uniform vec3 uDoorView;
  uniform float uGlow[COUNT];  // the light inside each joint, as far as it is open (joint i: after block i)
  ${passingChunk(count)}
  ${soft ? softVaryings + '\n  #define SLOT int(vForm.w + 0.5)' : varyings + '\n  #define SLOT vBlock'}
  ${DOOR_GLSL}
  /** The light's own law of distance (src/door.js), 1 right on it. */
  float lightFall(vec3 toLight) { return lanternFall(dot(toLight, toLight)); }
  // THE NEIGHBOURS. What stands beside this body in the loop, in its own axes: solved once a frame for each block (standBeside,
  // below), read once a pixel, then asked as often as a look likes. Each is a box with its edges rounded as the theme says it
  // builds them (body.round), so the shade runs into the groove between two rounds. Across the seam a neighbour is
  // where the paradox says it is, and one in flight casts nothing: so nothing here is a distance along the view.
  const float ROUND = ${f(body.round ?? 0.02)};
  ${NEAR.map((k, i) => `vec4 near${i}, wide${i};   // where neighbour ${k > 0 ? '+' : ''}${k} stands, how much it counts; its half extents, how much it can keep the key from this block`).join('\n  ')}
  vec4 sunOwn, lampOwn, lampBy;   // the key's direction, the light's place, and how much each neighbour can keep the light from this block
  float sunlit = 1.0;             // how much of the key gets past them to this point
  void standBeside() {
    ${NEAR.map((k, i) => `near${i} = texel(SLOT, ${BESIDE + i * 2}); wide${i} = texel(SLOT, ${BESIDE + i * 2 + 1});`).join('\n    ')}
    sunOwn = texel(SLOT, ${BESIDE + NEAR.length * 2}); lampOwn = texel(SLOT, ${BESIDE + NEAR.length * 2 + 1}); lampBy = texel(SLOT, ${BESIDE + NEAR.length * 2 + 2});
  }
  /** Where the loop neighbour k (-1 or +1) stands, from this block's centre, in this block's own axes; its half extents.
   *  Returns how far the two are at home (1) and not in flight (0). */
  float neighbour(int k, out vec3 at, out vec3 ext) {
    at = k < 0 ? near0.xyz : near1.xyz; ext = k < 0 ? wide0.xyz : wide1.xyz;
    return k < 0 ? near0.w : near1.w;
  }
  /** Beams from a point of this block's box to a neighbour's skin. */
  float skinOf(vec3 p, vec3 ext) {
    vec3 d = abs(p) - ext + ROUND;
    return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0) - ROUND;
  }
  float wallShadow(vec3 p, vec3 n, vec3 oc, vec3 oh) {
    float rise = dot(oc - p, n) + dot(oh, abs(n)) - ${f(SHADING.aoBias)};
    if (rise <= 0.0) return 0.0;
    vec3 gap = max(abs(p - oc) - oh, 0.0) * (1.0 - abs(n));
    float d = length(gap) + ${f(SHADING.aoBias)};
    return 0.5 * (1.0 - d / sqrt(d * d + rise * rise));
  }
  /** One neighbour's part of the shade: x the wide shade of a wall that stands over the point, y how open the groove is. */
  vec2 shadeOf(vec3 box, vec3 n, vec4 near, vec3 ext) {
    vec3 p = box - near.xyz;
    // Out along the normal: how much nearer the other skin is than open air would be.
    float a = clamp(1.0 - skinOf(p + n * 0.022, ext) / 0.022, 0.0, 1.6), c = clamp(1.0 - skinOf(p + n * 0.085, ext) / 0.085, 0.0, 1.6);
    return vec2(near.w * wallShadow(box, n, near.xyz, ext), 1.0 - near.w * min(0.36 * a + 0.30 * c, 0.94));
  }
  /** Sky hidden from a point of the block's box by its loop neighbours (0..1): the wide shade of a wall that stands over
   *  it, and the groove where two rounds meet, darker the closer their skins come, black where they touch. */
  float neighbourShade(vec3 box, vec3 n) {
    vec2 s = vec2(0.0, 1.0), one;
    ${NEAR.map((k, i) => `if (near${i}.w > 0.0) { one = shadeOf(box, n, near${i}, wide${i}.xyz); s = vec2(s.x + one.x, s.y * one.y); }`).join('\n    ')}
    return 1.0 - (1.0 - min(s.x, 0.62)) * s.y;
  }
  /** Whether a neighbour is in the way of a ray (its direction's inverse given): the length of the way through it, softly. */
  float inWay(vec3 p, vec3 inv, vec3 ext, float most) {
    vec3 h = ext - 0.29 * ROUND, mid = p * inv, w = h * abs(inv), lo = mid - w, hi = mid + w;    // (the box a round leaves, on the diagonal)
    float t0 = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(min(hi.x, min(hi.y, hi.z)), most);
    return smoothstep(0.0, ${f(SHADING.castSoft[0])} + ${f(SHADING.castSoft[1])} * t0, t1 - t0);
  }
  vec3 inverse_(vec3 dir) { return 1.0 / mix(dir, vec3(1.0e-4), vec3(lessThan(abs(dir), vec3(1.0e-4)))); }
  /** How open the way is from a point of the box along a direction (unit, the block's own axes), as far as "most" beams:
   *  1 clear, 0 behind a neighbour. Cast at their boxes; the edge of the shadow is as soft as what throws it is far. */
  float openTo(vec3 box, vec3 dir, float most, vec3 by) {
    vec3 inv = inverse_(dir);
    float open = 1.0;
    ${NEAR.map((k, i) => `if (by.${'xyz'[i]} > 0.0) open *= 1.0 - by.${'xyz'[i]} * inWay(near${i}.xyz - box, inv, wide${i}.xyz, most);`).join('\n    ')}
    return open;
  }
  float openTo(vec3 box, vec3 dir, float most) { return openTo(box, dir, most, vec3(${NEAR.map((_, i) => `near${i}.w`).join(', ')})); }
  /** The key's three tones for a normal (structure space), as SHADING sets them: what the stone is lit by, and what of it
   *  the neighbours let through. */
  float keyTone(vec3 n) {
    float key = pow(0.5 + 0.5 * dot(n, uKeyDir), ${f(SHADING.keyWrapPower)});
    float fill = pow(0.5 + 0.5 * dot(n, uFillDir), ${f(SHADING.fillWrapPower)});
    return ${f(SHADING.ambient)} + ${f(SHADING.key)} * key * sunlit + ${f(SHADING.fill)} * fill;
  }
  /** How much of the room a mirror here would show, by its normal (structure space): 1 all, 0 where a neighbour is in the way. */
  float mirrorOpen(BodyIn b, vec3 n) { return openTo(b.box + b.nBox * 0.012, unturn(texel(SLOT, 1), reflect(-b.view, n)), 1.0e3); }
  ${noteChunk(body)}
  ${body.clear ? `uniform sampler2D uAir;      // the air as last painted (src/backdrop.js), and the frame it fills
  uniform vec2 uAirFrame;
  /** What of the air is behind this pixel, linear light, looked for aside by so many heights of the frame. */
  vec3 airBehind(vec2 bent) { return pow(textureLod(uAir, gl_FragCoord.xy / uAirFrame + bent * vec2(uAirFrame.y / uAirFrame.x, 1.0), 0.0).rgb, vec3(2.2)); }
  // THROUGH A CLEAR BLOCK. A line of sight goes in at the skin, bent; crosses; meets a far wall, whose edges are rounded as the
  // block's are, and goes out there bent again, or is thrown back by it (past the critical angle) and leaves by the next. What it
  // sees then is a neighbour, or the air that way. All of it is worked out in the block's own axes, on one point of its skin and
  // directions alone: nothing in it is a distance along the view, so the paradox holds.
  struct Crossing {
    float far;         // beams of the stuff it went through
    vec3 at, wall;     // where it first met a far wall; the way that wall faces
    vec3 from, way;    // where it left, and which way it went on
    float held;        // how far the first wall kept it in (0..1)
  };
  float wallAhead(vec3 p, vec3 d, vec3 ext) { vec3 t = (sign(d) * ext - p) / (abs(d) + 1.0e-4) * sign(d); return max(min(t.x, min(t.y, t.z)), 0.0); }
  vec3 wallNormal(vec3 q, vec3 ext, float round_) { vec3 e = max(abs(q) - ext + round_, 0.0); e *= e; return normalize(e * sign(q) + 1.0e-6); }
  /** @param p, n  a point of the skin and its normal  @param v the way from the eye  (all in the block's box axes)
   *  @param round_ how wide the bend of a far edge is  @param ior how much the stuff bends light */
  Crossing cross_(vec3 p, vec3 n, vec3 v, vec3 ext, float round_, float ior) {
    Crossing c; vec3 r = refract(v, n, 1.0 / ior);
    c.far = wallAhead(p, r, ext); c.at = p + r * c.far; c.wall = wallNormal(c.at, ext, round_);
    float a = max(dot(r, c.wall), 0.0), k = 1.0 - ior * ior * (1.0 - a * a);
    c.held = smoothstep(0.10, -0.02, k); c.from = c.at; c.way = ior * r + (sqrt(max(k, 0.0)) - ior * a) * c.wall;
    if (c.held > 0.5) {
      vec3 b = reflect(r, -c.wall); float t = wallAhead(c.at * 0.999, b, ext); c.far += t; c.from = c.at + b * t;
      vec3 w = wallNormal(c.from, ext, round_); a = max(dot(b, w), 0.0); k = 1.0 - ior * ior * (1.0 - a * a);
      c.way = k > 0.0 ? ior * b + (sqrt(k) - ior * a) * w : reflect(b, -w);
    }
    c.way = normalize(c.way);
    return c;
  }
  /** Which neighbour stands that way: 0 none, else its number in the loop and one (skinOf(which - 1) is the body there); how it
   *  faces there, and how far off it is. */
  float besideThat(vec3 p, vec3 d, out int slot, out vec3 n, out float off) {
    vec3 inv = inverse_(d); float home = 0.0; off = 1.0e3; n = vec3(0.0); slot = 0;
    ${NEAR.map((k, i) => `if (near${i}.w > 0.0) { vec3 h = wide${i}.xyz, m = (near${i}.xyz - p) * inv, w = h * abs(inv), lo = m - w, hi = m + w; float t0 = max(lo.x, max(lo.y, lo.z)), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 > max(t0, 0.0) && t0 < off) { off = max(t0, 0.0); home = near${i}.w * smoothstep(0.0, 0.06, t1 - max(t0, 0.0)); n = -sign(d) * step(vec3(t0 - 1.0e-4), lo); slot = (SLOT + ${k} + COUNT) % COUNT; } }`).join('\n    ')}
    return home;
  }
  /** The air that way (the screen's axes, z to the eye), linear light: as far aside of what is straight behind as the way leans
   *  (and less far down than up: a picture of the air is darkest at its foot, and it is the sky that is looked for). */
  vec2 airPlace(vec3 d, float reach) { d.y *= d.y < 0.0 ? 0.45 : 1.0; vec2 at = gl_FragCoord.xy / uAirFrame + d.xy / (abs(d.z) + 0.55) * reach * vec2(uAirFrame.y / uAirFrame.x, 1.0); return 1.0 - abs(1.0 - abs(at)); }
  vec3 linearNear(vec3 c) { return c * c * (0.8 + 0.2 * c); }      // (2.2, near enough, without the three powers)
  vec3 airThatWay(vec3 d) { return linearNear(textureLod(uAir, airPlace(d, 0.26), 0.0).rgb); }
  /** The same, its colours a little parted, as an edge parts them. */
  vec3 airParted(vec3 d, float much) {
    #ifdef LITE
    return airThatWay(d);
    #else
    vec4 c = vec4(textureLod(uAir, airPlace(d, 0.26 * (1.0 - much)), 0.0).rg, textureLod(uAir, airPlace(d, 0.26 * (1.0 + much)), 0.0).gb);
    return linearNear(vec3(c.x, 0.5 * (c.y + c.z), c.w));
    #endif
  }` : ''}
  ${glyphGLSL(count)}
  ${body.look}
  ${soft ? SOFT_POINT : MESH_POINT}
  void main() {
    BodyIn b = pointHere();
    b.count = ${f(count)}; b.power = uLantern; b.time = uTime;
    int before = (SLOT + COUNT - 1) % COUNT;
    b.joint = vec2(uGlow[before], uGlow[SLOT]);
    b.door = abs(float(SLOT) - uDoor.x) < 0.5 ? uDoor.y : 0.0;
    ${soft ? 'b.doorAt = vec3(0.0); if (uDoor.x > -0.5) ' : ''}b.doorAt = uDoorAxes * (b.rest + b.up * texel(SLOT, 0).w - uDoorO);
    b.seen = 1.0;
    ${soft ? '' : `standBeside();
    vec3 off = b.box + b.nBox * 0.03;
    vec3 sunBy = vec3(${NEAR.map((_, i) => `wide${i}.w`).join(', ')});
    if (sunBy.x + sunBy.y + sunBy.z > 0.0) sunlit = mix(1.0, mix(${f(1 - SHADING.cast)}, 1.0, openTo(off, sunOwn.xyz, 1.0e3, sunBy)), smoothstep(-0.35, 0.05, dot(b.nBox, sunOwn.xyz)));
    if (lampBy.x + lampBy.y + lampBy.z > 0.0) {
      vec3 lamp = lampOwn.xyz - b.box;
      float far = length(lamp);
      b.seen = openTo(off, lamp / max(far, 1.0e-3), max(far - 0.06, 0.0), lampBy.xyz);
    }`}
    b.doorView = uDoorView; b.doorDepth = uDoor.w; b.doorLight = uDoorLight;
    Lit lit = lookAt(b);
    float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(b.screen)));
    float dim = 1.0 - ${f(SHADING.dimSelected)} * uDim * (1.0 - b.selected);
    vec3 color = toSRGB((lit.tone * mist * dim + lit.glow) * uExposure);
    color += grain(gl_FragCoord.xy, uTime, ${f(SHADING.grainAmount)});
    gl_FragColor = vec4(color, 1.0);
  }
`;

// ---------------------------------------------------------------- the soft bodies' springs
// A drop is not rigid: it stretches along its flight, and what stops its skin does not stop its
// middle. Per block, in its own axes: `grow`, the logarithm of its stretch along each axis (they sum to
// zero: what it gains one way it loses the others, so its volume holds), pulled long by speed and struck
// flat by a stop; `lag`, how far its middle trails its skin; and `ripple`, the height of the waves a
// contact sends over it, which spread from where it was struck. All of it is driven by how the block
// really moves (its splay, its lift, the arrival), so whatever moves the stone moves the liquid.
const MOTION_SOFT = {
  stretch: 0.02, stretchMost: 0.32,   // log stretch per beam/s, and at most
  strike: 0.55,                       // how hard a stop flattens: log stretch/s per beam/s lost
  omega: 17, zeta: 0.17,              // rad/s: the stretch rings at this, and dies at this rate
  lag: 0.55, lagMost: 0.2, lagOmega: 15, lagZeta: 0.2,
  ripple: 0.007, rippleMost: 0.03, rippleDecay: 2.2, rippleSpeed: 13,
};
function createSprings(count, motion) {
  const M = { ...MOTION_SOFT, ...motion };
  const v = new Float32Array(count * 3), grow = new Float32Array(count * 3), growV = new Float32Array(count * 3);
  const lag = new Float32Array(count * 3), lagV = new Float32Array(count * 3), from = new Float32Array(count * 3).map((_, k) => (k % 3 ? 0 : 1));
  const ripple = new Float32Array(count), phase = new Float32Array(count), struck = new Float32Array(count);
  const soft = (x, most) => most * Math.tanh(x / most);
  return {
    grow, lag, ripple, phase, from,
    still() { for (const a of [v, grow, growV, lag, lagV, ripple]) a.fill(0); },
    /** All of it per body. @param now velocity, in the body's own axes [travel, up, across], beams/s
     *  @param skin per slot: the body in it (a blow is passed on to who stands beside it) */
    step(dt, now, skin) {
      const n = Math.max(1, Math.ceil(dt / SPRING_STEP)), h = dt / n;
      struck.fill(0);
      for (let i = 0; i < count; i++) {
        const o = i * 3, was = Math.hypot(v[o], v[o + 1], v[o + 2]), is = Math.hypot(now[o], now[o + 1], now[o + 2]);
        const speeds = [Math.abs(now[o]), Math.abs(now[o + 1]), Math.abs(now[o + 2])], mean = (speeds[0] + speeds[1] + speeds[2]) / 3;
        const lost = Math.max(0, was - is);
        for (let k = 0; k < 3; k++) {
          const dv = now[o + k] - v[o + k];
          lagV[o + k] -= dv * M.lag;
          if (was > 1e-3) growV[o + k] -= lost * M.strike * ((v[o + k] / was) ** 2 - 1 / 3) * 1.5;
          const target = soft((speeds[k] - mean) * M.stretch, M.stretchMost);
          for (let s = 0; s < n; s++) {
            growV[o + k] += (-(grow[o + k] - target) * M.omega * M.omega - 2 * M.zeta * M.omega * growV[o + k]) * h;
            grow[o + k] += growV[o + k] * h;
            lagV[o + k] += (-lag[o + k] * M.lagOmega * M.lagOmega - 2 * M.lagZeta * M.lagOmega * lagV[o + k]) * h;
            lag[o + k] += lagV[o + k] * h;
          }
        }
        // A real stop (not an easing) rings the skin, from the side it was struck on.
        if (lost > 0.6 && lost > was * 0.25) {
          struck[i] = lost * M.ripple;
          for (let k = 0; k < 3; k++) from[o + k] = v[o + k] / was;
          phase[i] = 0;
        }
        phase[i] += M.rippleSpeed * dt;
        for (let k = 0; k < 3; k++) v[o + k] = now[o + k];
      }
      const die = Math.exp(-M.rippleDecay * dt);
      for (let slot = 0; slot < count; slot++) {
        const i = skin[slot], before = skin[(slot + count - 1) % count], after = skin[(slot + 1) % count];
        // The blow is passed on to the neighbours it was struck against, weaker, and comes in from their side.
        const passed = 0.45 * Math.max(struck[before], struck[after]);
        if (passed > struck[i] && passed > ripple[i]) { phase[i] = 0; from.set([struck[after] > struck[before] ? 1 : -1, 0, 0], i * 3); }
        ripple[i] = Math.min(M.rippleMost, ripple[i] * die + Math.max(struck[i], passed));
        if (ripple[i] < 1e-5) ripple[i] = 0;
      }
    },
    most: { grow: 0.5, lag: M.lagMost },
    soft,
  };
}

// ---------------------------------------------------------------- the renderer
/** @param glyphs the works' marks, by body (src/glyphTexture.js createGlyphs)  @param alone the one block that is ever drawn, by the first mesh (src/blocks.js)
 *  @param ahead takes the bodies' material before they are built, to have its program begun (src/stage.js) */
export function createBody(tribar, glyphs, alone = null, ahead = null) {
  const body = THEME.body, soft = body.kind === 'soft';
  const { blocks, gap, pivot, sideCentre } = tribar, count = blocks.length;

  // The state texture, one row a block: what the shaders know of it, and of its neighbours.
  const data = new Float32Array(count * ROW * 4), sent = new Float32Array(data.length).fill(NaN);
  const texture = new THREE.DataTexture(data, ROW, count, THREE.RGBAFormat, THREE.FloatType);
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  const write = (i, k, x, y, z, w) => { const o = (i * ROW + k) * 4; data[o] = x; data[o + 1] = y; data[o + 2] = z; data[o + 3] = w; };
  // Which steps stand at a corner: 1 the last of a side, 2 the first, 3 both (three works or so).
  const corner = blocks.map((b, i) => (b.step < 0 ? 0 : (blocks[(i + 1) % count].step < 0 ? 1 : 0) + (b.step === 0 ? 2 : 0)));
  blocks.forEach((b, i) => {
    write(i, 0, ...b.center, 0);                              // where it stands now (structure space); its lift
    write(i, 1, 0, 0, 0, 1);                                  // its rotation about its centre
    write(i, 2, ...b.center, b.side);                         // where it rests
    write(i, 3, ...b.half, b.step >= 0 ? 1 : 0);
    write(i, 4, b.travel, b.tread, 0, 0);                     // its axes; its emphasis (w)
    write(i, 5, 0, 1e3, 0, 0);                                // the light as it sees it
    write(i, 6, 0, 0, 0, corner[i]);                          // how far the light holds its faces; its corners
    write(i, 7, 0, 0, 0, 0);                                  // soft: log stretch; the ripple's height
    write(i, 8, 0, 0, 0, 0);                                  // soft: the middle's lag; the ripple's phase
    write(i, 9, 1, 0, 0, 0);                                  // soft: the side it was struck on
    write(i, 10, i, 0, 0, 0);                                 // the trade: whose body, its glow, its depth, how aloft
    write(i, 11, i, b.half[b.travel], 1, 0);                  // body i: its slot, its built half length; slot i: its body's size
  });
  const send = () => {
    for (let k = 0; k < data.length; k++) if (data[k] !== sent[k]) { sent.set(data); texture.needsUpdate = true; return; }
  };

  // What stands beside each block, in its own axes, and which of it can be in the way of the key, and of the light, at
  // all: most cannot, and a pixel then never asks. (All of it is the same for every pixel of a block.)
  const away = new THREE.Vector3(), turnBack = new THREE.Quaternion(), key = new THREE.Vector3(...SHADING.keyDir).normalize(), sun = new THREE.Vector3(), lamp = new THREE.Vector3();
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const EDGE = 0.012, seat = body.seat ?? 0;
  const bare = new Float32Array(count);   // per slot: how far what stands there has no body (the theme's `sheer`): 0 a solid, 1 nothing but light
  function standBeside(shift) {
    for (let i = 0; i < count; i++) {
      const o = i * ROW * 4, at = o + BESIDE * 4, sunAt = at + NEAR.length * 8, lampAt = sunAt + 4, lampBy = sunAt + 8;
      turnBack.set(-data[o + 4], -data[o + 5], -data[o + 6], data[o + 7]);
      sun.copy(key).applyQuaternion(turnBack);
      lamp.set(data[o + 20] - data[o], data[o + 21] - data[o + 1], data[o + 22] - data[o + 2]).applyQuaternion(turnBack);
      data[sunAt] = sun.x; data[sunAt + 1] = sun.y; data[sunAt + 2] = sun.z;
      data[lampAt] = lamp.x; data[lampAt + 1] = lamp.y; data[lampAt + 2] = lamp.z;
      // The light far off gives a face too little for its shadow to be seen.
      const reach = 1 - smooth(3, 4.2, lamp.length());
      let inside = 1;     // the light in a block (gone in at its door) shines out of it: that block throws no shadow
      NEAR.forEach((k, n) => {
        const j = (i + k + count) % count, p = j * ROW * 4, a = at + n * 8, over = i + k < 0 ? -1 : i + k >= count ? 1 : 0;
        away.set(data[p] - data[o] + over * shift.x, data[p + 1] - data[o + 1] + over * shift.y, data[p + 2] - data[o + 2] + over * shift.z).applyQuaternion(turnBack);
        // Two along, only what stands round a corner is near enough to matter.
        const counts = k === 2 && blocks[i].side === blocks[j].side ? 0 : 1;
        const home = counts * (1 - data[o + 43]) * (1 - data[p + 43]) * (1 - bare[j]);
        let bySun = home, byLamp = home, gap = 0, deepest = -Infinity;
        for (let c = 0; c < 3; c++) {
          const x = away.getComponent(c), h = data[p + 12 + c] - seat, own = data[o + 12 + c], s = sun.getComponent(c), l = lamp.getComponent(c);
          data[a + c] = x; data[a + 4 + c] = h;
          if (s > 0 ? x + h <= -own + EDGE : x - h >= own - EDGE) bySun = 0;
          if (x + h <= Math.min(-own, l) + EDGE || x - h >= Math.max(own, l) - EDGE) byLamp = 0;
          const d = Math.abs(l - x) - h; deepest = Math.max(deepest, d); gap += Math.max(d, 0) ** 2;
        }
        inside *= 1 - home * (1 - smooth(0, 0.09, gap > 0 ? Math.sqrt(gap) : deepest));
        data[a + 3] = home; data[a + 7] = bySun; data[lampBy + n] = byLamp * reach;
      });
      for (let n = 0; n < NEAR.length; n++) data[lampBy + n] *= inside;
    }
  }

  // The theme's own notes on each body (src/theme.js `notes`): said once a frame, not worked out at every pixel.
  const notes = body.notes ? new THREE.DataTexture(new Float32Array(count * body.notes.count * 4), body.notes.count, count, THREE.RGBAFormat, THREE.FloatType) : null;
  let noted = NaN;
  const now = { lift: 0, emphasis: 0, aloft: 0 };
  const note = (time) => {
    if (!notes || time === noted && !body.notes.changed?.()) return;
    noted = time;
    for (let i = 0; i < count; i++) {
      const o = data[(i * ROW + 11) * 4] * ROW * 4;      // the slot the body stands in
      now.lift = data[o + 3]; now.emphasis = data[o + 19]; now.aloft = data[o + 43];
      for (let k = 0; k < body.notes.count; k++) notes.image.data.set(body.notes.at(i, k, time, now), (i * body.notes.count + k) * 4);
    }
    notes.needsUpdate = true;
  };

  const uniforms = {
    ...glyphs.uniforms,
    ...AIR, uBlocks: { value: texture }, uNotes: { value: notes },
    uStageRot: { value: new THREE.Matrix3() }, uRigRot: { value: new THREE.Matrix3() }, uPivot: { value: new THREE.Vector3(...pivot) },
    uSeamShift: { value: new THREE.Vector3(...gap) }, uSeamNear: { value: Math.hypot(...gap) },
    uLens: { value: 0 }, uLensAt: { value: new THREE.Vector2() },
    uKeyDir: { value: new THREE.Vector3(...SHADING.keyDir).normalize() }, uFillDir: { value: new THREE.Vector3(...SHADING.fillDir).normalize() },
    uLantern: { value: 0 }, uAccent: { value: new THREE.Vector3(...PALETTE.accentLinear) },
    uFocus: { value: new THREE.Vector2() }, uMist: { value: new THREE.Vector3(1, 2, SHADING.mistFloor) },
    uTime: { value: 0 }, uExposure: { value: 1 }, uDim: { value: 0 }, uSelected: { value: -1 }, uSwell: { value: new THREE.Vector2() }, uGlow: { value: new Float32Array(count) },
    uDoor: { value: new THREE.Vector4(-1, 0, -1, SHADING.doorDepth) }, uDoorO: { value: new THREE.Vector3() }, uDoorAxes: { value: new THREE.Matrix3() },
    uWave: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) },
    uDoorLight: { value: new THREE.Vector4(0, 10, 0, 0) }, uDoorView: { value: new THREE.Vector3(1, 1, 1).normalize() },
    // Set by the frame for the stone and moot here (no phantoms, joints, or bounce to solve): kept so it need not ask.
    uSideRot: { value: [new THREE.Matrix3(), new THREE.Matrix3(), new THREE.Matrix3()] },
    uSideOff: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
    uAssembled: { value: 1 }, uCorner: { value: new THREE.Vector3(1, 1, 1) }, uSeamDepth: { value: 0 },
    uDoorHold: { value: 0 }, uDoorShift: { value: new THREE.Vector3() }, uDoorBounce: { value: 0 },
  };

  // The three draws of the header. The near end is every step of side 2, the far start all of side 0: the
  // stencil confines the restated start to the pixels the near end holds, so listing more than meet there draws
  // nothing wrong (but costs: listBodies, below, leaves out the soft ones that are nowhere near).
  const all = blocks.map((_, i) => i);
  const near = all.filter((i) => blocks[i].side === 2 && blocks[i].step >= 0), far = all.filter((i) => blocks[i].side === 0);
  const rest = all.filter((i) => !near.includes(i));
  if (alone !== null) { rest.splice(0, rest.length, alone); near.length = far.length = 0; }
  const fragment = fragmentShader(soft, body, count, lite);
  const material = (restated, stencil) => new THREE.ShaderMaterial({ uniforms: { ...uniforms, uRestated: { value: restated ? 1 : 0 } }, vertexShader: (soft ? softVertexShader : meshVertexShader)(body, count), fragmentShader: fragment, ...stencil });
  ahead?.(material(false, {}));
  let geometryOf, bricks = null;
  if (soft) {
    const wanted = Math.round((body.detail ?? 18) * (lite ? 0.7 : 1));
    geometryOf = softGeometry(Math.max(12, Math.min(wanted, Math.floor(Math.sqrt(VERTEX_BUDGET / (count * 6))) - 1)));
  } else {
    // Hard bodies never pass one another along the view while they are home: nearest first once and for all, so an end
    // hidden by the next block is turned away before it is lit.
    const depth = (i) => blocks[i].center[0] + blocks[i].center[1] + blocks[i].center[2];
    for (const list of [rest, near, far]) list.sort((a, b) => depth(b) - depth(a));
    bricks = meshGeometry(tribar, body.mesh, lite, !!body.move, alone); geometryOf = (list) => { const g = bricks.make(); bricks.list(g, list); return g; }; }
  const mark = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp };
  const only = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp, ...(soft ? { stencilWriteMask: 0 } : {}) };
  const lists = [rest, near, far];   // slots
  // Soft bodies are drawn nearest first, so what is covered is never lit; and of the far start only those that
  // stand on the near end's pixels are drawn again (elsewhere the stencil would turn away all of it).
  const depthOf = new Float32Array(count), shown = [], order = (a, b) => depthOf[b] - depthOf[a];
  const span = (i) => Math.hypot(data[(i * ROW + 3) * 4], data[(i * ROW + 3) * 4 + 1], data[(i * ROW + 3) * 4 + 2]) * 1.35 + 0.2;
  function listBodies(view) {
    for (let i = 0; i < count; i++) { const o = i * ROW * 4; depthOf[i] = data[o] * view[0] + data[o + 1] * view[1] + data[o + 2] * view[2]; }
    listSoft(meshes[0].geometry, rest.sort(order));
    listSoft(meshes[1].geometry, near.sort(order));
    shown.length = 0;
    for (const i of far.sort(order)) {
      const over = near.some((j) => {
        const p = i * ROW * 4, q = j * ROW * 4, d = depthOf[i] - depthOf[j], r = span(i) + span(j);
        return (data[p] - data[q]) ** 2 + (data[p + 1] - data[q + 1]) ** 2 + (data[p + 2] - data[q + 2]) ** 2 - d * d < r * r;
      });
      if (over) shown.push(i);
    }
    listSoft(meshes[2].geometry, shown);
  }
  const meshes = [material(false, {}), material(false, mark), material(true, only)].map((m, order) => {
    const mesh = new THREE.Mesh(geometryOf(lists[order]), soft ? m : [m]);   // (groups are drawn only from a list of materials)
    mesh.frustumCulled = false;
    mesh.renderOrder = order;   // after the halo, before the dust and the light
    return mesh;
  });

  // What has no body: the header's draws 4 to 6. They hang on the first mesh, and go wherever it is taken.
  const veils = body.sheer ? createVeils() : null;
  function createVeils() {
    const make = sheerGeometry(sheerOf(body, lite)), vertexShader = sheerVertexShader(body, count, lite), light = sheerFragmentShader(body, count, lite);
    const over = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
    const of = (slots, restated, more) => {
      const mesh = new THREE.Mesh(make(Math.max(1, slots.length)), new THREE.ShaderMaterial({ uniforms: { ...uniforms, uRestated: { value: restated }, ...(body.sheer.volume ? { uStir: { value: stirTexture() } } : {}) }, vertexShader, fragmentShader: light, ...over, ...more }));
      return { mesh, slots, list: [] };
    };
    const parts = [of(rest.concat(far.filter((i) => !rest.includes(i))), 0, {})];
    if (alone === null) parts.push(of(near, 0, {}), of(far, 1, { ...only, stencilWriteMask: 0 }));
    let hold = null;
    if (alone === null) {
      hold = new THREE.Mesh(geometryOf(far), [new THREE.ShaderMaterial({ uniforms: { ...uniforms, uRestated: { value: 1 } }, vertexShader: meshVertexShader(body, count), fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', colorWrite: false })]);
      hold.frustumCulled = false; meshes[0].add(hold);
    }
    parts.forEach(({ mesh }) => { mesh.frustumCulled = false; meshes[0].add(mesh); });
    // Among the see-through things, which three.js sorts, all stand at one distance: their order is this one. (The dust comes after, 5, and the light's core, 10.)
    parts[0].mesh.renderOrder = 3; if (hold) { hold.renderOrder = 3.2; hold.material[0].transparent = true; parts[1].mesh.renderOrder = 3.4; parts[2].mesh.renderOrder = 3.6; }
    return { parts, hold };
  }
  let bareWas = '';
  /** What each slot holds now, solid or not. @returns whether the solid ones are not the ones they were */
  function strip(view) {
    let key = '';
    for (let i = 0; i < count; i++) { bare[i] = body.sheer.of(skin[i], uniforms.uTime.value); key += bare[i] >= 1 ? '1' : '0'; }
    for (let i = 0; i < count; i++) { const o = i * ROW * 4; depthOf[i] = data[o] * view[0] + data[o + 1] * view[1] + data[o + 2] * view[2]; }
    const open = uniforms.uLens.value > LENS_APART;
    for (const part of veils.parts) {
      part.list.length = 0;
      for (const i of part.slots) if (bare[i] > 0) part.list.push(i);
      part.list.sort((a, b) => depthOf[a] - depthOf[b]);
      part.mesh.visible = part.list.length > 0;
      if (part.mesh.visible) {
        listSoft(part.mesh.geometry, part.list);
        // Of the strands, as many as the one that asks for most of them (sheer.few); the window of the volume is before them.
        const whole = sheerOf(body, lite), most = body.sheer.few ? Math.max(...part.list.map((i) => body.sheer.few(skin[i], uniforms.uTime.value) ?? whole.strands)) : whole.strands;
        part.mesh.geometry.setDrawRange(0, (body.sheer.volume ? 6 : 0) + most * whole.steps * 18);
      }
    }
    if (veils.hold) { veils.hold.visible = veils.parts[1].mesh.visible && !open; if (open) veils.parts[2].mesh.visible = false; }
    const changed = key !== bareWas; bareWas = key;
    return changed;
  }

  // ---- how the blocks move ---------------------------------------------------------------
  const springs = soft ? createSprings(count, body.motion) : null;
  const at = new Float32Array(count * 3), splayed = new Float32Array(count * 3), velocity = new Float32Array(count * 3);   // per body
  const skin = blocks.map((_, i) => i), flew = new Uint8Array(count);   // per slot: the body in it; per body: away last frame
  const axesOf = blocks.map((b) => [b.travel, b.tread, 3 - b.travel - b.tread]);
  let clock = NaN, first = true, wasSquare = false, wobble = 0;
  const speed = [0, 0, 0], v = new THREE.Vector3(), q = new THREE.Quaternion(), side = new THREE.Quaternion(), m4 = new THREE.Matrix4();
  const identity = (m) => { const e = m.elements; return e[0] === 1 && e[4] === 1 && e[8] === 1; };

  return {
    meshes, uniforms, count,
    /** How the body's door is drawn, for the light's mask (src/lantern.js). */
    door: body.door,
    /** Whether the block in slot i has no body to go into: the light is seen in it (src/lantern.js). */
    clear: (i) => i >= 0 && bare[i] > 0.5,
    /** Whether a flight leaves the outlines of a box behind it (src/echo.js). */
    echo: body.echo !== false,
    /** Soft bodies ring on after what struck them has come to rest: whether it can still be seen (half a hundredth of a block). */
    get wobbling() { return wobble > 0.005; },
    /**
     * @param {Float32Array} lift per block, beams along its tread  @param {Float32Array} emphasis per block
     * @param seam     the seam solved for this frame (src/seam.js)
     * @param {Float32Array=} splay     per block (3): its displacement, structure space, beams
     * @param {Float32Array=} splayVel  per block (3): beams/s, of the splay alone (src/splay.js)
     * @param {Float32Array=} twist     per block (4): a unit quaternion (x, y, z, w) about its displaced centre
     * @param trade    the blocks out of their slots (src/trade.js: stretch, size, aloft, stand, depth, heat, skin, chain, waves), or none
     */
    setDynamics(lift, emphasis, seam, splay, splayVel, twist, trade = null) {
      const dt = Math.min(uniforms.uTime.value - clock, MOTION.maxFrame);
      const moving = dt > 0 && !first;
      let apart = false;
      for (let k = 0; k < 3; k++) if (!identity(uniforms.uSideRot.value[k]) || uniforms.uSideOff.value[k].lengthSq() > 0) apart = true;
      let traded = false;
      for (let i = 0; i < count; i++) {
        const b = blocks[i], o = i * 3, axes = axesOf[i];
        for (let k = 0; k < 3; k++) v.setComponent(k, b.center[k] + (k === b.tread ? lift[i] : 0) + (splay ? splay[o + k] : 0));
        if (twist) q.set(twist[i * 4], twist[i * 4 + 1], twist[i * 4 + 2], twist[i * 4 + 3]); else q.identity();
        if (apart) {   // a side carried whole (the arrival as it once was): about its own centre
          const c = sideCentre[b.side], R = uniforms.uSideRot.value[b.side];
          v.set(v.x - c[0], v.y - c[1], v.z - c[2]).applyMatrix3(R).add(uniforms.uSideOff.value[b.side]);
          v.x += c[0]; v.y += c[1]; v.z += c[2];
          q.premultiply(side.setFromRotationMatrix(m4.setFromMatrix3(R)));
        }
        write(i, 0, v.x, v.y, v.z, lift[i]);
        write(i, 1, q.x, q.y, q.z, q.w);
        data[(i * ROW + 4) * 4 + 3] = emphasis[i];
        const depth = trade ? trade.depth[i] : 0, body_ = trade ? trade.skin[i] : i;
        if (trade) {
          const size = trade.size[i];
          for (let k = 0; k < 3; k++) data[(i * ROW + 3) * 4 + k] = b.half[k] * size * (k === b.travel ? trade.stretch[i] : 1);
          write(i, 10, body_, trade.heat[i], depth, trade.aloft[i]);
          data[(i * ROW + 11) * 4 + 2] = size;
          if (skin[i] !== body_) { skin[i] = body_; traded = true; }
        }
        if (springs) {
          // Its speed: the splay's own where it is told, and what is left (the lift, a side) by difference; away
          // from its slot, all of it by difference, less the depth it is drawn at.
          const p = body_ * 3, away = trade && trade.stand[i] > 0 ? 1 : 0, given = !away && !flew[body_] && splay && splayVel, view = seam.view;
          for (let k = 0; k < 3; k++) {
            const now = v.getComponent(k) - depth * view[k], s = splay ? (trade ? trade.chain[o + k] : splay[o + k]) : 0;
            speed[k] = !moving ? 0 : given ? (now - s - (at[p + k] - splayed[p + k])) / dt + splayVel[o + k] : (now - at[p + k]) / dt;
            at[p + k] = now; splayed[p + k] = s;
          }
          flew[body_] = away;
          q.invert(); v.fromArray(speed).applyQuaternion(q);
          for (let k = 0; k < 3; k++) velocity[p + k] = v.getComponent(axes[k]);
        }
      }
      note(uniforms.uTime.value);
      if (trade) for (let i = 0; i < trade.waves.length; i++) uniforms.uWave.value[i].fromArray(trade.waves[i]);
      if (traded) skin.forEach((b, i) => { data[(b * ROW + 11) * 4] = i; });
      if (bricks) {
        const square = !apart && uniforms.uLens.value === 0 && !(twist && twist.some((c, k) => k % 4 !== 3 && Math.abs(c) > 1e-3));
        const stripped = veils ? strip(seam.view) : false;
        if (traded || stripped || square !== wasSquare) {
          wasSquare = square;
          const solid = (slots) => slots.filter((i) => bare[i] < 1).map((i) => skin[i]);
          meshes.forEach((m, k) => bricks.list(m.geometry, solid(lists[k]), square));
          if (veils?.hold) bricks.list(veils.hold.geometry, solid(far), square);
        }
      }
      if (springs) {
        if (moving) springs.step(dt, velocity, skin); else if (uniforms.uTime.value === clock) springs.still();   // a frozen clock: no wobble
        const { grow, lag, ripple, phase, from, most, soft: ease } = springs;
        wobble = 0;
        for (let i = 0; i < count; i++) {
          const n = skin[i], o = n * 3, r = i * ROW * 4;
          axesOf[i].forEach((axis, k) => {   // from the body's own axes to the slot's
            data[r + 28 + axis] = ease(grow[o + k], most.grow); data[r + 32 + axis] = ease(lag[o + k], most.lag); data[r + 36 + axis] = from[o + k];
          });
          data[r + 31] = ripple[n]; data[r + 35] = phase[n];
          for (let k = 0; k < 3; k++) wobble = Math.max(wobble, Math.abs(grow[o + k]), Math.abs(lag[o + k]));
          wobble = Math.max(wobble, 2 * ripple[n]);
        }
      }
      clock = uniforms.uTime.value; first = false;
      // Where the far start stands beside the near end: along the view, by the seam's own offset. Solid
      // bodies take the offset that keeps them clear of one another (src/seam.js); liquid ones the loop's
      // own closing distance, whatever the tilt, since where they meet they may merge.
      const view = seam.view, t = soft && !apart ? gap[0] * view[0] + gap[1] * view[1] + gap[2] * view[2] : seam.offset;
      uniforms.uSeamNear.value = t;
      if (soft) listBodies(view);
      meshes[2].visible = uniforms.uLens.value <= LENS_APART && (!soft || shown.length > 0);
      uniforms.uSeamShift.value.set(t * view[0], t * view[1], t * view[2]);
      if (!soft) standBeside(uniforms.uSeamShift.value);
      send();
    },
    /**
     * @param {Float32Array} light per block (3 each): the light as that block sees it, structure space
     * @param {Float32Array} own   per block and face (3 per block): how far the light holds it (src/hold.js)
     */
    setLights(light, own) {
      for (let i = 0; i < count; i++) {
        v.fromArray(light, i * 3);
        const r = i * ROW * 4;
        if (data[r + 43] > 0) {
          // To a block in flight the frame gives the light in the block's own axes (the stone is lit square to
          // them): a body is lit as it is turned, so it is turned back.
          const x = data[r], y = data[r + 1], z = data[r + 2];
          v.set(v.x - x, v.y - y, v.z - z).applyQuaternion(q.set(data[r + 4], data[r + 5], data[r + 6], data[r + 7]));
          v.x += x; v.y += y; v.z += z;
        }
        write(i, 5, v.x, v.y, v.z, 0);
        write(i, 6, own[i * 3], own[i * 3 + 1], own[i * 3 + 2], corner[i]);
      }
      if (!soft) standBeside(uniforms.uSeamShift.value);
      send();
    },
    dispose() { meshes.forEach((m) => { m.geometry.dispose(); [m.material].flat().forEach((x) => x.dispose()); }); veils?.parts.concat(veils.hold ? { mesh: veils.hold } : []).forEach(({ mesh }) => { mesh.geometry.dispose(); [mesh.material].flat().forEach((x) => x.dispose()); }); texture.dispose(); notes?.dispose(); glyphs.dispose(); },
  };
}
