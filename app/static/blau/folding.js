// Blau's folding engine, ported from the app's Swift (Shared/Engine: StarDesign, Folding, PaperMesh,
// Choreography, Transition). Pure: a design and a time in, a frame of paper out. renderer.js draws it.
// Points are [x, y]; the star's centre is the origin and a leaf's tip points up the y axis.

export const PAPERS = {
  lemon: [0.94, 0.79, 0.25], sun: [0.95, 0.60, 0.11], tangerine: [0.95, 0.42, 0.10], coral: [0.91, 0.32, 0.20],
  scarlet: [0.82, 0.12, 0.12], rose: [0.87, 0.26, 0.44], violet: [0.38, 0.19, 0.56], indigo: [0.12, 0.22, 0.60],
  sky: [0.26, 0.57, 0.82], lagoon: [0.13, 0.55, 0.51], leaf: [0.45, 0.67, 0.20], moss: [0.15, 0.45, 0.20],
  white: [0.885, 0.855, 0.795],
};
export const SKIES = {
  morning: [[0.62, 0.79, 0.92], [1.00, 0.90, 0.76]], snow: [[0.56, 0.67, 0.80], [0.88, 0.92, 0.96]],
  dusk: [[0.0028, 0.0026, 0.0052], [0.0044, 0.0032, 0.0048]], midnight: [[0.0012, 0.0014, 0.0022], [0.0020, 0.0022, 0.0034]],
  linen: [[0.93, 0.90, 0.85], [0.87, 0.83, 0.77]], aurora: [[0.0016, 0.0024, 0.0042], [0.0022, 0.0032, 0.0050]],
  lake: [[0.0020, 0.0026, 0.0054], [0.0030, 0.0031, 0.0062]], chapel: [[0.0032, 0.0026, 0.0030], [0.0044, 0.0032, 0.0034]],
};
const DAY = new Set(['morning', 'snow', 'linen']);
export const FOLDS = ['kite', 'part', 'base', 'tuck', 'nip', 'open', 'wing', 'blunt', 'halve'];

const { PI, sin, cos, abs, min, max, floor, ceil, hypot, atan2, sqrt } = Math;
const clamp = (x, a, b) => min(max(x, a), b);
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (t, start, length) => clamp((t - start) / length, 0, 1);
export const smooth = (x) => { const t = clamp(x, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
export const glide = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const settle = (x) => { const t = clamp(x, 0, 1) ** 1.5 - 1; return 1 + 1.9 * t * t * t + 0.9 * t * t; };
const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const mean = (ps) => { let x = 0, y = 0; for (const p of ps) { x += p[0]; y += p[1]; } return [x / ps.length, y / ps.length]; };
const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return abs(s) / 2; };

// MARK: Sheets. The right half of each, anticlockwise from the bottom.
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const HALF = {
  square: [[0, 0], [sqrt(0.5), sqrt(0.5)], [0, 2 * sqrt(0.5)]], wide: [[0, 0], [0.5, 0], [0.5, 1.4], [0, 1.4]],
  tall: [[0, 0], [0.4, 0], [0.4, 1.6], [0, 1.6]], ribbon: [[0, 0], [0.27, 0], [0.27, 1.8], [0, 1.8]],
  diamond: [[0, 0], [0.52, 0.85], [0, 1.7]], kite: [[0, 0], [0.62, 0.55], [0, 1.7]],
  hexagon: [[0, 0], [0.65, 0.375], [0.65, 1.125], [0, 1.5]], octagon: [[0, 0], [0.53, 0.22], [0.75, 0.75], [0.53, 1.28], [0, 1.5]],
  circle: arc(20, (t) => [0.75 * sin(t * PI), 0.75 - 0.75 * cos(t * PI)]),
  strip: [[0, -1.05], [0.3, -1.05], [0.3, 1.65], [0, 1.65]], banner: [[0, -1.0], [0.44, -1.0], [0.44, 1.5], [0, 1.5]],
  lozenge: [[0, -1.05], [0.5, 0.1], [0, 1.7]], spindle: [[0, -1.0], [0.42, -0.5], [0.42, 0.85], [0, 1.6]],
  leaf: (() => {
    const r = 1.02, h = 0.85, c = -sqrt(r * r - h * h), a = Math.asin(h / r);
    return arc(16, (t) => { const u = -a + 2 * a * t; return [max(0, c + r * cos(u)), h + r * sin(u)]; });
  })(),
};
export const SHEETS = Object.keys(HALF);

// MARK: Folding
const crease = (point, normal) => ({ point, normal });
const off = (c, p) => (p[0] - c.point[0]) * c.normal[0] + (p[1] - c.point[1]) * c.normal[1];
const reflect = (c, p) => { const d = 2 * off(c, p); return [p[0] - d * c.normal[0], p[1] - d * c.normal[1]]; };
const ray = (o, a, down) => crease(o, [cos(a), down ? sin(a) : -sin(a)]);
const spread = (pts, o, down) => {
  let most = -Infinity;
  for (const p of pts) if (hypot(p[0] - o[0], p[1] - o[1]) > 1e-3) most = max(most, atan2(p[0] - o[0], down ? o[1] - p[1] : p[1] - o[1]));
  return most === -Infinity ? 0 : most;
};
const EPS = 1e-4;
function split(f, c) {
  const a = { sheet: [], at: [], moved: f.moved }, b = { sheet: [], at: [], moved: f.moved }, n = f.at.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, di = off(c, f.at[i]), dj = off(c, f.at[j]);
    if (di <= EPS) { a.at.push(f.at[i]); a.sheet.push(f.sheet[i]); }
    if (di >= -EPS) { b.at.push(f.at[i]); b.sheet.push(f.sheet[i]); }
    if ((di < -EPS && dj > EPS) || (di > EPS && dj < -EPS)) {
      const t = di / (di - dj), p = mix2(f.at[i], f.at[j], t), s = mix2(f.sheet[i], f.sheet[j], t);
      a.at.push(p); a.sheet.push(s); b.at.push(p); b.sheet.push(s);
    }
  }
  const real = (g) => (g.at.length >= 3 && area(g.at) > 1e-5 ? g : null);
  return [real(a), real(b)];
}
const covers = (f, x, y) => {
  let left = false, right = false;
  const at = f.at, n = at.length;
  for (let i = 0; i < n; i++) {
    const a = at[i], b = at[i + 1 === n ? 0 : i + 1], d = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (d > 1e-5) left = true; else if (d < -1e-5) right = true;
    if (left && right) return false;
  }
  return true;
};

export class Piece {
  constructor(sheet, folds, points) {
    const half = HALF[sheet], ys = half.map((p) => p[1]);
    this.outline = half;
    this.final = [{ sheet: half, at: half, moved: -1 }];
    this.steps = [];
    this.pivot = null;
    this.below = -min(...ys);
    this.height = max(...ys) + this.below;
    for (const op of folds) this.apply(op, points);
    this.radius = max(...this.final.flatMap((f) => f.at.map((p) => hypot(p[0], p[1]))));
    this.meanLayers = 2 * points * area(half) / max(this.starArea(points), 0.01);
  }

  /** Folds that would do something next. */
  static available(sheet, folds, points) {
    return FOLDS.filter((op) => new Piece(sheet, folds, points).apply(op, points));
  }

  apply(op, points) {
    const all = this.final.flatMap((f) => f.at), axis = all.filter((p) => abs(p[0]) < 1e-3).map((p) => p[1]);
    if (!axis.length) return false;
    const top = max(...axis), bottom = min(...axis), width = max(...all.map((p) => p[0])), last = this.steps.length - 1;
    let c, pivot = null, flapsOnly = false;
    switch (op) {
      case 'kite': { const a = spread(all, [0, top], true) / 2; if (!(a > 0.13)) return false; c = ray([0, top], a, true); pivot = 'tip'; break; }
      case 'part': { const a = spread(all, [0, top], true) * 0.75; if (!(a > 0.2)) return false; c = ray([0, top], a, true); pivot = 'tip'; break; }
      case 'base': {
        const a = spread(all, [0, bottom], false) / 2;
        if (!(bottom < 1e-3 && (bottom < -1e-3 ? a > 0.13 : a >= PI / points - 0.01))) return false;
        c = ray([0, bottom], a, false); pivot = 'base'; break;
      }
      case 'tuck': c = crease([width * 0.5, 0], [1, 0]); pivot = 'side'; break;
      case 'nip': c = crease([width * 0.72, 0], [1, 0]); break;
      case 'open': case 'wing': {
        const share = op === 'open' ? 0.5 : 0.7, previous = this.steps[last]?.crease;
        if (!this.pivot || !previous) return false;
        flapsOnly = true;
        if (this.pivot === 'side') c = crease([previous.point[0] * share, previous.point[1] * share], [-1, 0]);
        else if (this.pivot === 'end') {
          const flaps = this.final.filter((f) => f.moved === last).flatMap((f) => f.at.map((p) => p[1]));
          if (this.steps[last].op === 'halve') c = crease([0, max(...flaps) * (1 - share * 0.8)], [0, 1]);
          else c = crease([0, previous.point[1] - (previous.point[1] - min(...flaps)) * (1 - share)], [0, -1]);
        } else {
          const d = [previous.normal[1], -previous.normal[0]], a = atan2(abs(d[0]), abs(d[1])) * share;
          c = ray(previous.point, a, this.pivot === 'tip');
          c.normal = [-c.normal[0], -c.normal[1]];
        }
        break;
      }
      case 'blunt': if (this.steps[last]?.op === op) return false; c = crease([0, top - 0.16 * (top - bottom)], [0, 1]); pivot = 'end'; break;
      case 'halve': if (!(bottom < -0.05 && top > 0.05)) return false; c = crease([0, 0], [0, -1]); pivot = 'end'; break;
      default: return false;
    }
    const still = [], moving = [];
    for (const f of this.final) {
      if (flapsOnly && f.moved !== last) { still.push(f); continue; }
      const [a, b] = split(f, c);
      if (a) still.push(a);
      if (b) moving.push(b);
    }
    if (!moving.length) return false;
    const index = this.steps.length;
    this.steps.push({ op, crease: c, still, moving });
    this.final = [...still, ...moving.map((f) => ({ sheet: f.sheet, at: f.at.map((p) => reflect(c, p)), moved: index }))];
    this.pivot = pivot;
    return true;
  }

  starArea(points) {
    const sector = 2 * PI / points, n = 24, from = Math.trunc(-points / 2), to = Math.trunc(points / 2);
    let sum = 0;
    for (let k = 0; k < n; k++) {
      let reach = 0;
      for (let turn = from; turn <= to; turn++) {
        const a = sector * (k + 0.5) / n + turn * sector;
        for (const f of this.final) for (const side of [1, -1]) {
          const dx = side * sin(a), dy = cos(a);
          for (let i = 0; i < f.at.length; i++) {
            const p = f.at[i], q = f.at[(i + 1) % f.at.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
            if (abs(den) <= 1e-6) continue;
            const t = (p[0] * ey - p[1] * ex) / den, u = (p[0] * dy - p[1] * dx) / den;
            if (u >= 0 && u <= 1) reach = max(reach, t);
          }
        }
      }
      sum += reach * reach;
    }
    return PI * sum / n;
  }

  isCut(a, b) {
    if (!(max(a[0], b[0]) > 1e-3)) return false;
    const o = this.outline;
    return o.some((p, i) => {
      const q = o[(i + 1) % o.length], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey);
      if (l <= 1e-4) return false;
      const away = (r) => abs((r[0] - p[0]) * ey - (r[1] - p[1]) * ex) / l;
      return away(a) < 2e-3 && away(b) < 2e-3;
    });
  }

  /** Triangles for the whole leaf. 0 is the flat sheet, and each unit is one fold. */
  mesh(progress) {
    const out = new Mesh(), steps = this.steps;
    let k = clamp(floor(progress), 0, steps.length), x = max(progress, 0) - k;
    if (k < steps.length && x > 0.985) { k += 1; x = 0; }
    const hinge = k < steps.length ? steps[k].crease : null;
    const resting = hinge ? steps[k].still : this.final, moving = hinge ? steps[k].moving : [];
    const reach = hinge ? max(...moving.flatMap((f) => f.at.map((p) => off(hinge, p)))) : 1;
    const bend = new Bend(hinge ? x : 0, reach), press = bend.press;
    const landed = moving.map((f) => ({ sheet: f.sheet, at: f.at.map((p) => reflect(hinge, p)) }));
    const spine = this.final.flatMap((f) => f.at).filter((p) => p[0] < 2e-3).map((p) => p[1]);
    const top = max(...spine), bottom = min(...spine);
    const before = hinge ? [...resting, ...moving] : this.final, after = [...resting, ...landed];
    const shadow = (p, o, among) => {
      let w = 0;
      for (const d of [0.006, 0.012, 0.020, 0.030]) {
        const qx = abs(p[0] + o[0] * d), qy = p[1] + o[1] * d;
        if (!among.some((f) => covers(f, qx, qy))) break;
        w = d;
      }
      return w * 0.62;
    };
    for (const side of [1, -1]) {
      const warp = (moved) => {
        if (moved < 0) return [0, 0, 0];
        const a = (moved * 7 + (side < 0 ? 3 : 0)) * 2.399;
        return [cos(a) * 0.17, sin(a) * 0.17, 0];
      };
      [...resting, ...moving].forEach((f, index) => {
        const moves = index >= resting.length;
        const flap = moves ? max(press, f.moved >= 0 ? 1 : 0) : f.moved >= 0 ? 1 : 0;
        const lean = moves ? mix3(warp(f.moved), warp(k), press) : warp(f.moved);
        // Flaps folded to the middle by hand stop just short of it, and never by quite the same amount.
        const shy = (p, s) => {
          const c = moves ? hinge : null, q = c ? reflect(c, p) : [p[0], p[1]];
          if (!((moves || f.moved >= 0) && q[0] < 2e-3 && s[0] > 1e-2)) return p;
          q[0] += (moves ? press : 1) * (0.0055 + 0.0045 * sin(s[1] * 5 + (side < 0 ? 2 : 0))) * min(1, 3 * max(0, min(top - q[1], q[1] - bottom)));
          return c ? reflect(c, q) : q;
        };
        const n = f.at.length, edge = [], pressed = [];
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          if (f.sheet[i][0] < 1e-3 && f.sheet[j][0] < 1e-3) { edge.push(0); pressed.push(0); }
          else if (hinge && abs(off(hinge, f.at[i])) < 1e-3 && abs(off(hinge, f.at[j])) < 1e-3) { edge.push(0); pressed.push(press); }
          else { edge.push(1); pressed.push(this.isCut(f.sheet[i], f.sheet[j]) ? 0 : 1); }
        }
        const outline = { at: f.at.map((p, i) => shy(p, f.sheet[i])), sheet: f.sheet, edge, crease: pressed };
        const soft = (p, o) => {
          if (!hinge) return shadow(p, o, this.final);
          const first = press < 1 ? shadow(p, o, before) : 0;
          if (!(press > 0)) return first;
          let then;
          if (moves) { const d = 2 * dot(o, hinge.normal); then = shadow(reflect(hinge, p), [o[0] - d * hinge.normal[0], o[1] - d * hinge.normal[1]], after); }
          else then = shadow(p, o, after);
          return first + (then - first) * press;
        };
        if (!(moves && hinge && x > 0)) {
          out.add(outline, side, flap, true, hinge, soft, (p) => [p[0], p[1], 0, lean[0], lean[1], 1]);
          return;
        }
        const bands = 14, nx = hinge.normal[0], ny = hinge.normal[1];
        for (const band of sliced(outline, bands, (p) => off(hinge, p) / reach * bands)) {
          out.add(band, side, flap, false, hinge, soft, (p) => {
            const d = off(hinge, p), [along, up, angle] = bend.place(d), s = sin(angle);
            return [p[0] + (along - d) * nx, p[1] + (along - d) * ny, up, lean[0] - nx * s, lean[1] - ny * s, cos(angle)];
          });
        }
      });
    }
    return out.done();
  }
}

/** How the paper past a fold hangs: a wide, soft bend while it is carried over, pressed into a crease once it lies flat. */
class Bend {
  constructor(x, reach) {
    const N = 28;
    this.reach = max(reach, 0.02);
    this.press = smooth((x - 0.66) / 0.34);
    this.turn = PI * smooth(x / 0.80);
    this.length = 0.66 * this.reach * (1 - this.press);
    this.curl = 0.55 * sin(this.turn) / this.reach;
    this.along = new Float32Array(N + 1); this.up = new Float32Array(N + 1);
    const h = this.reach / N;
    for (let i = 0; i < N; i++) {
      const a = this.angle((i + 0.5) * h);
      this.along[i + 1] = this.along[i] + cos(a) * h;
      this.up[i + 1] = this.up[i] + sin(a) * h;
    }
  }
  angle(d) { return this.turn * (this.length > 1e-4 ? min(d / this.length, 1) : 1) - this.curl * d; }
  place(d) {
    if (!(d > 0)) return [d, 0, 0];
    const x = d / this.reach * 28, i = min(floor(x), 27), f = x - i;
    return [this.along[i] + (this.along[i + 1] - this.along[i]) * f, this.up[i] + (this.up[i + 1] - this.up[i]) * f, this.angle(d)];
  }
}

// MARK: Mesh. Solid shapes whose edges are feathered by geometry.
const ZERO = [0, 0];
function normalsOf(at) {
  const m = mean(at), n = at.length;
  return at.map((p, i) => {
    const q = at[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey);
    if (l <= 1e-5) return ZERO;
    const nx = ey / l, ny = -ex / l;
    return nx * (m[0] - p[0]) + ny * (m[1] - p[1]) > 0 ? [-nx, -ny] : [nx, ny];
  });
}
/** Moves a corner so that both of its sides shift by the distance asked. */
function cornerOf(a, b, h, k) {
  const det = a[0] * b[1] - a[1] * b[0], most = max(h, k);
  if (!(most > 0)) return ZERO;
  if (h === 0 || k === 0) {
    const still = h === 0 ? a : b, moving = h === 0 ? b : a, along = [-still[1], still[0]], slope = dot(along, moving);
    if (abs(slope) <= 1e-4) return ZERO;
    const s = clamp(most / slope, -4 * most, 4 * most);
    return [along[0] * s, along[1] * s];
  }
  if (abs(det) <= 0.05) return [(a[0] + b[0]) * 0.5 * most, (a[1] + b[1]) * 0.5 * most];
  const v = [(h * b[1] - k * a[1]) / det, (a[0] * k - b[0] * h) / det], l = hypot(v[0], v[1]);
  return l > 4 * most ? [v[0] * 4 * most / l, v[1] * 4 * most / l] : v;
}
/** Cuts paper into bands along a fold. Points on a border are worked out once and shared, so neighbours meet exactly. */
function sliced(o, count, level) {
  const out = normalsOf(o.at), n = o.at.length, corners = [];
  const levels = o.at.map((p) => { const l = clamp(level(p), 0, count), near = Math.round(l); return abs(l - near) < 0.004 ? near : l; });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = levels[i], b = levels[j];
    let before = (i + n - 1) % n;
    while (out[before] === ZERO && before !== i) before = (before + n - 1) % n;
    const joint = cornerOf(out[before], out[i] === ZERO ? out[before] : out[i], o.edge[before], o.edge[i]);
    const jl = max(hypot(joint[0], joint[1]), 1e-4);
    const normal = o.edge[before] === 0 ? out[i] : o.edge[i] === 0 ? out[before] : [joint[0] / jl, joint[1] / jl];
    corners.push({ at: o.at[i], sheet: o.sheet[i], joint, normal, level: a, edge: o.edge[i], crease: o.crease[i] });
    const low = floor(min(a, b)) + 1, high = ceil(max(a, b)) - 1;
    for (let s = 0; s <= high - low; s++) {
      const k = a < b ? low + s : high - s, t = (k - a) / (b - a);
      corners.push({ at: mix2(o.at[i], o.at[j], t), sheet: mix2(o.sheet[i], o.sheet[j], t), joint: [out[i][0] * o.edge[i], out[i][1] * o.edge[i]],
                     normal: out[i], level: k, edge: o.edge[i], crease: o.crease[i] });
    }
  }
  const bands = [];
  for (let k = 0; k < count; k++) {
    const mine = [];
    corners.forEach((c, i) => { if (c.level >= k && c.level <= k + 1) mine.push(i); });
    if (mine.length < 3) continue;
    const b = { at: [], sheet: [], edge: [], crease: [], joints: [], outward: [], levels: [] };
    mine.forEach((i, m) => {
      const next = mine[(m + 1) % mine.length], c = corners[i], on = next === (i + 1) % corners.length;
      b.at.push(c.at); b.sheet.push(c.sheet); b.joints.push(c.joint); b.outward.push(c.normal); b.levels.push(c.level);
      b.edge.push(on ? c.edge : 0); b.crease.push(on ? c.crease : 0);
    });
    if (area(b.at) > 1e-7) bands.push(b);
  }
  return bands;
}

export const STRIDE = 15;   // position 3, cover; normal 3, crease; edge 3, across; sheet 2, flap (rim is packed with it)
class Mesh {
  constructor() { this.v = []; }
  done() { return { data: new Float32Array(this.v), count: this.v.length / STRIDE }; }

  add(o, side, flap, cuts, fold, soft, place) {
    const n = o.at.length, middle = mean(o.at), sheetMiddle = mean(o.sheet), out = normalsOf(o.at), ring = [];
    const width = (p, i, shared) => {
      if (!(o.edge[i] > 0)) return 0;
      if (shared) return soft(p, out[i]);
      return min(soft(p, out[i]) * o.edge[i], 0.5 * abs((p[0] - middle[0]) * out[i][0] + (p[1] - middle[1]) * out[i][1]));
    };
    for (let i = 0; i < n; i++) {
      if (out[i] === ZERO) continue;
      const j = (i + 1) % n, before = (i + n - 1) % n, last = out[before] === ZERO ? (before + n - 1) % n : before, a = o.at[i], b = o.at[j];
      if (o.joints) {
        const joint = o.joints[i], w = joint[0] === 0 && joint[1] === 0 ? 0 : soft(a, o.outward[i]);
        ring.push({ at: a, sheet: o.sheet[i], hard: joint, soft: [joint[0] * w, joint[1] * w], rim: w > 0.004 ? 0 : 1, side: i });
        continue;
      }
      const shared = o.edge[last] === 0 || o.edge[i] === 0, from = width(a, last, shared), to = width(a, i, shared);
      ring.push({ at: a, sheet: o.sheet[i], hard: cornerOf(out[last], out[i], o.edge[last], o.edge[i]), soft: cornerOf(out[last], out[i], from, to),
                  rim: max(from, to) > 0.004 ? 0 : 1, side: i });
      const parts = cuts && o.edge[i] > 0 ? min(6, max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.16))) : 1;
      for (let k = 1; k < parts; k++) {
        const t = k / parts, p = mix2(a, b, t), w = width(p, i, false);
        ring.push({ at: p, sheet: mix2(o.sheet[i], o.sheet[j], t), hard: [out[i][0] * o.edge[i], out[i][1] * o.edge[i]],
                    soft: [out[i][0] * w, out[i][1] * w], rim: w > 0.004 ? 0 : 1, side: i });
      }
    }
    if (ring.length < 3) return;
    if (fold) {
      // A soft edge that runs into the fold stays on its own side of it, or the paper there would be drawn twice.
      const N = fold.normal, along = [-N[1], N[0]];
      for (const r of ring) {
        const v = r.soft, l = hypot(v[0], v[1]), over = dot(v, N), room = abs(off(fold, r.at));
        if (!(l > 1e-5 && abs(over) > room)) continue;
        const extra = over - (over < 0 ? -room : room), slope = dot(along, v) / l;
        const slide = clamp(abs(slope) > 0.05 ? extra * (over / l) / slope : 0, -3 * l, 3 * l);
        r.soft = [v[0] - N[0] * extra + along[0] * slide, v[1] - N[1] * extra + along[1] * slide];
      }
    }
    const V = this.v;
    const vertex = (px, py, sx, sy, ex, ey, cover, pressed, across, rim) => {
      const h = place([px, py]);
      let e0 = ex, e1 = ey, e2 = 0;
      if ((ex !== 0 || ey !== 0) && h[5] < 0.9999) {
        const f = place([px + ex * 1e-3, py + ey * 1e-3]);
        e0 = (f[0] - h[0]) * 1e3; e1 = (f[1] - h[1]) * 1e3; e2 = (f[2] - h[2]) * 1e3;
      }
      return [side * h[0], h[1], h[2], cover, side * h[3], h[4], h[5], pressed, side * e0, e1, e2, across, side * sx, sy, flap + 2 * rim];
    };
    const push = (a) => { for (let i = 0; i < STRIDE; i++) V.push(a[i]); };
    const inner = ring.map((r) => vertex(r.at[0] - r.soft[0] * 0.5, r.at[1] - r.soft[1] * 0.5, r.sheet[0] - r.soft[0] * 0.5, r.sheet[1] - r.soft[1] * 0.5, -r.hard[0], -r.hard[1], 1, 0, 0, r.rim));
    const outer = ring.map((r) => vertex(r.at[0] + r.soft[0] * 0.5, r.at[1] + r.soft[1] * 0.5, r.sheet[0] + r.soft[0] * 0.5, r.sheet[1] + r.soft[1] * 0.5, r.hard[0], r.hard[1], 0, 0, 0, r.rim));
    const count = ring.length;
    let heart;
    if (o.levels) {
      // A band is filled straight across from one end to the other, so that it can never spill over its borders.
      const level = ring.map((r) => o.levels[r.side]), low = min(...level), high = max(...level);
      const chain = (step) => {
        let i = level.indexOf(low);
        for (let q = 0; q < count && level[(i + step + count) % count] === low; q++) i = (i + step + count) % count;
        const c = [i];
        for (let q = 0; q < count && level[i] !== high; q++) { i = (i + step + count) % count; c.push(i); }
        return c;
      };
      const a = chain(1), b = chain(-1);
      let i = 0, j = 0;
      while (i < a.length - 1 || j < b.length - 1) {
        const first = j === b.length - 1 || (i < a.length - 1 && level[a[i + 1]] <= level[b[j + 1]]);
        push(inner[a[i]]); push(inner[b[j]]);
        if (first) push(inner[a[++i]]); else push(inner[b[++j]]);
      }
    } else heart = vertex(middle[0], middle[1], sheetMiddle[0], sheetMiddle[1], 0, 0, 1, 0, 0, 0);
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count, s = ring[i].side;
      if (heart) { push(heart); push(inner[i]); push(inner[j]); }
      if (o.edge[s] > 0) {
        push(inner[i]); push(outer[i]); push(inner[j]);
        push(inner[j]); push(outer[i]); push(outer[j]);
      }
      if (o.crease[s] > 0.01) {
        // The strip narrows into the corners, so that it never leaves the paper.
        const p = ring[i].at, room = abs((middle[0] - p[0]) * out[s][0] + (middle[1] - p[1]) * out[s][1]), share = min(0.034 / max(room, 1e-4), 0.7);
        const a = inner[i].slice(), b = inner[j].slice();
        a[7] = b[7] = o.crease[s];
        const far = (r) => { const q = mix2(r.at, middle, share), t = mix2(r.sheet, sheetMiddle, share); return vertex(q[0], q[1], t[0], t[1], 0, 0, 1, o.crease[s], 1, 0); };
        const c = far(ring[i]), d = far(ring[j]);
        push(a); push(b); push(c); push(b); push(d); push(c);
      }
    }
  }
}

// MARK: Performance. Turns time into where every sheet is.
const TINTS = (l, n) => Array.from({ length: n }, (_, i) => {
  const p = l.papers.map((k) => PAPERS[k]);
  if (!l.blend || p.length < 2) return p[i % p.length];
  const x = i / n * p.length, k = floor(x), a = p[k % p.length], b = p[(k + 1) % p.length];
  return a.map((v, c) => Math.exp(lerp(Math.log(v), Math.log(b[c]), x - k)));   // dyes mix in log space
});
const ARRIVE = 0.7, FOLD = 1.45, GAP = 1.0;
const leafAt = (o) => ({ lift: 0, roll: 0, lean: 0, z: 0, seed: 0, shiftY: 0, opacity: 1, ...o });

export class Performance {
  constructor(design) {
    this.design = design;
    const n = design.points;
    this.rings = design.layers.map((l) => {
      const layer = { swirl: 0, size: 1, ...l }, piece = new Piece(layer.sheet, layer.folds, n);
      const lean = layer.swirl * 0.6, gap = layer.swirl * 0.2 * piece.radius, c = cos(lean), w = sin(lean);
      let reach = 0;
      for (const f of piece.final) for (const p of f.at) for (const x of [p[0], -p[0]]) reach = max(reach, hypot(x * c + p[1] * w, p[1] * c - x * w + gap));
      return { layer, piece, tints: TINTS(layer, n), dip: layer.dip ? PAPERS[layer.dip] : null, scale: layer.size / reach, offset: gap * layer.size / reach, lean };
    });
    const notch = this.reachAtNotch = notchOf(this.rings[0], n);
    this.rings.forEach((r, k) => {
      const s = r.layer.size;
      if (k > 0 && s > notch * 0.95 && s < notch + 0.12) { const shrink = notch * 0.95 / s; r.scale *= shrink; r.offset *= shrink; }
    });
    const layers = this.rings.reduce((s, r, k) => s + (k ? 0.45 : 1) * r.piece.meanLayers, 0);
    const density = this.density = min(1.3, max(0.8, 4.6 / layers)), main = this.rings[0];
    const bright = main.tints.reduce((s, t) => { const d = main.dip || t; return s + max(...t.map((v, c) => ((v + d[c]) / 2) ** (2 * density))); }, 0) / n;
    this.exposure = clamp((0.66 / bright) ** 0.68, 0.74, 2.7);
    const steps = this.foldCount = main.piece.steps.length;
    const [end, assemble] = {
      fan: [ARRIVE + steps * FOLD + 0.25, 1.0 + 0.24 * n], ring: [ARRIVE + steps * FOLD + 0.1, 3.2], iris: [ARRIVE + steps * FOLD + 0.15, 3.2],
      lotus: [ARRIVE + steps * FOLD - 0.15, 4.3], flock: [ARRIVE + steps * FOLD * 0.85, 2.8],
    }[design.choreography];
    this.foldEnd = end; this.assembleTime = assemble; this.coreEnd = end + assemble;
    this.buildTime = this.coreEnd + GAP * (this.rings.length - 1) + (this.rings.length > 1 ? 0.5 : 0);
  }

  seed(layer, piece) { const b = this.design.b || [0, 0]; return layer * 31 + piece.seed + b[1] * 0.71 + b[0] * 0.13; }
  foldState(x) { x = clamp(x, 0, this.foldCount); return min(floor(x) + min((x - floor(x)) * 1.08, 0.9999), this.foldCount); }

  frame(time, clock = time) {
    const { design, rings, foldEnd, assembleTime, coreEnd, buildTime } = this, n = design.points, step = 2 * PI / n;
    const core = rings[0], height = core.piece.height, age = clock - buildTime, drift = max(0, age), turn = 0.042 * age;
    const entrance = smooth(ramp(time, 0, ARRIVE)), sway = smooth(ramp(drift, 0, 4));
    const f = { glow: lerp(0.32, 1, smooth(ramp(time, buildTime - 2.2, 2.8))), exposure: this.exposure, dark: DAY.has(design.backdrop) ? 0 : 1,
                sky: SKIES[design.backdrop], yaw: 0.17 * sin(drift * 0.42) * sway, pitch: 0.08 * sin(drift * 0.31) * sway, groups: [] };
    const pattern = (k) => { const x = age / (k === 1 ? 9 : 13); return x - 0.86 * sin(2 * PI * x) / (2 * PI); };
    const rest = (i) => leafAt({ angle: i * step + turn, offset: core.offset, scale: core.scale, lean: core.lean, tint: core.tints[i], seed: i });
    const hero = 1.6 / height * lerp(0.88, 1, entrance), heroBase = -0.8 + core.piece.below * hero;
    const tiltForHero = (away) => { f.pitch += lerp(-0.66, 0, away) * entrance; f.yaw += lerp(0.34 + 0.1 * sin(time * 0.7), 0, away) * entrance; };
    const group = (fold, pieces, layer = 0) => ({ show: this, layer, fold, pieces });
    const each = (fn) => { const o = []; for (let i = 0; i < n; i++) { const q = fn(i); if (q) o.push(q); } return o; };

    switch (design.choreography) {
      case 'fan': {
        const place = smooth(ramp(time, foldEnd, 0.9));
        tiltForHero(place);
        const p = smooth(ramp(time, foldEnd + 0.25, assembleTime - 0.25)) * (n - 1), ticks = floor(p) + lerp(p - floor(p), smooth(p - floor(p)), 0.7);
        f.groups = [group(this.foldState((time - ARRIVE) / FOLD), each((i) => {
          const landing = i === 0 ? 1 : ramp(ticks, i - 1, 1);
          if (i > 0 && landing <= 0) return null;
          const q = rest(i);
          q.angle = min(i, ticks) * step + turn * place;
          q.offset = lerp(heroBase, core.offset, place);
          q.scale = lerp(hero, core.scale, place);
          q.lean = core.lean * place;
          q.opacity = i === 0 ? entrance : ramp(landing, 0, 0.5);
          q.lift += i === 0 ? 0 : 0.75 * sin(landing * PI);
          return q;
        }))];
        break;
      }
      case 'ring': case 'iris': {
        const iris = design.choreography === 'iris', close = glide(ramp(time, foldEnd, assembleTime) * 1.04), small = 0.62 / height;
        f.pitch += lerp(-0.42, 0, close) * entrance;
        f.groups = each((i) => {
          const lag = i / n * (iris ? 0.35 : 0.8), shown = smooth(ramp(time, lag * 0.8, ARRIVE)), q = rest(i);
          q.angle -= (1 - close) * (iris ? -1.5 : 1.1);
          q.offset = lerp(lerp(0.46, 0.34, shown), core.offset, close);
          q.scale = lerp(small, core.scale, close);
          q.lean = iris ? lerp(1.35 * smooth(ramp(time, foldEnd - 0.4, 0.9)), core.lean, close) : core.lean * close;
          q.opacity = shown;
          q.roll = (1 - shown) * 1.2;
          q.lift += (iris ? 0.35 : 0.22) * sin(close * PI);
          return group(this.foldState((time - ARRIVE - lag) / FOLD), [q]);
        });
        break;
      }
      case 'lotus': {
        const gather = glide(ramp(time, foldEnd, 1.9));
        tiltForHero(lerp(0.55 * gather, 1, smooth(ramp(time, foldEnd + 1.0, assembleTime - 1.2))));
        f.groups = [group(this.foldState((time - ARRIVE) / FOLD), each((i) => {
          if (i > 0 && gather <= 0) return null;
          const place = (i <= floor(n / 2) ? i : i - n) * step, wait = (i % 2) * 0.55 + i / n * 0.25;
          const open = settle(ramp(time, foldEnd + 1.0 + wait, assembleTime - 2.0)), q = rest(i);
          q.angle = place * gather + turn * gather;
          q.offset = lerp(heroBase, core.offset, gather);
          q.scale = lerp(hero, core.scale, gather) * lerp(1, lerp(0.9, 1, open), gather);
          q.lift += 0.55 * sin(gather * PI / 2) * (1 - open);
          q.tint = mix3(q.tint, [1, 1, 1], max(i === 0 ? 0 : 0.85 * (1 - gather), 0.5 * gather * max(0, 1 - open)));
          q.lean = core.lean * open;
          q.opacity = i === 0 ? entrance : smooth(ramp(gather, 0.02, 0.6));
          return q;
        }))];
        break;
      }
      case 'flock': {
        f.pitch += -0.3 * (1 - smooth(ramp(time, coreEnd - 1.4, 1.4))) * entrance;
        f.groups = each((i) => {
          const late = i / n * 1.1 - 0.35, near = glide(ramp(ramp(time, late, coreEnd - 1.2), 0.12, 0.88)), away = 1 - near, a = i * 2.4, q = rest(i);
          q.angle += away * 2.2;
          q.offset = lerp(0.46 + 0.10 * (i % 3 - 1), core.offset, near) + 0.05 * sin(time * 1.3 + a) * away;
          q.scale = lerp(0.5 / height, core.scale, near);
          q.roll = away * (0.95 * sin(time * 0.9 + a * 0.5) + 0.15);
          q.lift += away * (0.55 * cos(time * 0.8 + a * 0.6));
          q.lean = lerp(0.5 + 0.3 * sin(time * 0.6 + a * 0.5), core.lean, near);
          q.z = away * 0.3 * sin(a + time * 0.7);
          q.opacity = smooth(ramp(time, max(late, 0), 0.7));
          const span = max(FOLD * 0.85 * this.foldCount, 0.01);
          return group(this.foldState((time - max(late, 0) - ARRIVE) / span * this.foldCount), [q]);
        });
      }
    }
    // The smaller rings bloom out of the centre as the first one closes, then turn against each other.
    rings.forEach((ring, k) => {
      const x = k ? ramp(time, coreEnd - 1.0 + (k - 1) * GAP, 2.5) : 0;
      if (!(x > 0)) return;
      const odd = k % 2 === 1, spin = turn + (odd ? -0.5 : 0.5) * step * pattern(k);
      f.groups.push(group(ring.piece.steps.length, each((i) => {
        const land = settle(ramp(x, (i % 2) * 0.12, 0.88));
        return leafAt({ angle: (i + 0.5 * (k % 2)) * step + spin + (1 - land) * (odd ? 1.3 : -1.3), offset: ring.offset + (1 - land) * 0.12,
                        scale: ring.scale * lerp(0.2, 1, land), opacity: smooth(ramp(x, 0, 0.45)), lift: (1 - land) * 1.1, lean: ring.lean, z: 0.012 * k,
                        tint: mix3(ring.tints[i], [1, 1, 1], 0.7 * (1 - min(land, 1))), seed: i });
      }), k));
    });
    return f;
  }
}

/** How far out the paper reaches halfway between two points. */
function notchOf(ring, points) {
  const step = 2 * PI / points, c = cos(ring.lean), w = sin(ring.lean);
  for (let k = 100; k > 10; k--) {
    const r = k / 100;
    for (const side of [-0.5, 0.5]) {
      const qx = r * sin(side * step) / ring.scale, qy = (r * cos(side * step) - ring.offset) / ring.scale;
      const px = abs(qx * c - qy * w), py = qy * c + qx * w;
      if (ring.piece.final.some((f) => covers(f, px, py))) return r;
    }
  }
  return 0;
}

// MARK: From one star to the next
const moved = (g, fn) => ({ ...g, pieces: g.pieces.map((p) => fn({ ...p })).filter(Boolean) });
export class Transition {
  /** `time` is how long the old star has been up. */
  constructor(from, time, to, kind) {
    Object.assign(this, { from, to, kind, time });
    [this.duration, this.entry] = { turn: [5.6, to.buildTime + 1], wind: [4.4, 1.6], close: [3.4, 1.4] }[kind];
    if (kind === 'turn') {
      // Round the clock from the top. Decided once, since the stars go on turning.
      this.turns = [from.frame(time), to.frame(this.entry, this.entry - this.duration)].map((f) => {
        const when = {};
        for (const g of f.groups) for (const p of g.pieces) { const r = p.angle / (2 * PI); when[g.layer * 64 + p.seed] = (r - floor(r)) * 2.9 + g.layer * 0.3; }
        return when;
      });
    }
  }
  frame(t) {
    const { from, to, kind, time, duration, entry } = this, old = from.frame(time + t), arrival = duration - entry;
    if (kind === 'turn') {
      const now = to.frame(entry, entry - duration + t), f = blend(old, now, smooth(t / duration));
      f.groups = [...old.groups.map((g) => moved(g, (p) => {
        const u = ramp(t, this.turns[0][g.layer * 64 + p.seed], 1.05);
        if (u >= 1) return null;
        p.roll += u * u * PI / 2; p.lift += 0.35 * u * u;
        return p;
      })), ...now.groups.map((g) => moved(g, (p) => {
        const u = ramp(t, this.turns[1][g.layer * 64 + p.seed] + 0.95, 1.1), v = (1 - u) * (1 - u);
        if (u <= 0) return null;
        p.roll -= v * PI / 2; p.lift += 0.35 * v;
        return p;
      }))];
      return f;
    }
    const now = to.frame(max(t - arrival, 0)), f = blend(old, now, smooth(t / arrival));
    f.groups = old.groups.map((g) => moved(g, (p) => {
      if (kind === 'wind') {
        const u = ramp(t, p.seed / from.design.points * 1.3 + 0.2 * g.layer, 2.3), e = u * u, own = p.seed * 2.4;
        if (u >= 1) return null;
        p.offset += e * (1.5 + 0.3 * sin(own)); p.angle += e * 0.9; p.lean += e * (0.9 + 0.5 * sin(own * 1.7)); p.roll += e * 1.1 * sin(own + 1);
        p.lift += 0.7 * u * (1 - 0.4 * u); p.shiftY += 0.25 * e; p.opacity *= 1 - smooth((u - 0.45) / 0.55);
        return p;
      }
      const u = ramp(t, 0.2 * g.layer, arrival + 0.3), e = glide(u);
      if (u >= 1) return null;
      p.lean += 1.25 * e; p.angle += 0.7 * e * e; p.scale *= 1 - 0.72 * e; p.offset *= 1 - e; p.lift += 0.5 * e; p.opacity *= 1 - smooth((u - 0.55) / 0.45);
      return p;
    }));
    if (t > arrival) f.groups.push(...now.groups);
    return f;
  }
}
/** Light and camera part way between two frames, with no paper in it yet. */
export function blend(a, b, x) {
  const f = { groups: [], sky: [mix3(a.sky[0], b.sky[0], x), mix3(a.sky[1], b.sky[1], x)] };
  for (const k of ['pitch', 'yaw', 'glow', 'exposure', 'dark']) f[k] = lerp(a[k], b[k], x);
  return f;
}
