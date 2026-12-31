// FLINT. What stands between the homepage's scene and the graphics card: one file, no build step, no
// dependency. It draws with WebGL 2, which is the only way a page reaches the card in every browser; what it
// replaces is the general-purpose engine that used to sit on top of it. The scene never needed one: every
// pixel of it is its own shader, and all it asked of the engine was to compile them, hold a few buffers and
// draw a short list in order. Flint is that and nothing else, so it can be read in one sitting and held
// whole in the head (or in a context window), and when a shader is wrong it says where in whose source.
//
// HOW A PICTURE IS MADE. A scene is a flat list of draws. A draw is data: two shaders, a geometry, the
// uniforms' cells, a little state and a number, `order`, that says when it is drawn. Nothing here builds a
// tree, sorts by distance, or decides anything from a flag called `transparent`: the list is drawn in
// `order`, lowest first, ties in the order they were given.
//
//   const gpu = createRenderer(canvas, context);
//   const draw = new Draw({ name: 'stone', order: 0, vertex, fragment, uniforms, geometry: box() });
//   gpu.resize(width, height, dpr);
//   gpu.render([draw, ...], { camera });
//
// Everything a draw is made of (Buffer, Geometry, Texture, Target, Draw) is described first and handed to
// the card only when it is first drawn, so the description can be made before there is a context, read by a
// test in node, and made again without ceremony after the browser has taken the context away.
//
// THE DIALECT. Shaders are GLSL ES 3.00 in the older spelling, as the scene and every theme are written:
// `attribute`, `varying`, `gl_FragColor` and `texture2D` are understood (PRELUDE, below), precision is highp,
// and a vertex shader is given `position`, `normal` and `uv` (when its geometry has them) with four matrices:
// `modelMatrix`, `viewMatrix`, `projectionMatrix` and `modelViewMatrix`. That is all that is declared for it.
//
// THE UNIFORMS. A draw's `uniforms` is { name: { value } }. The cell, not the value, is what a draw holds on
// to, so two draws given the same cell share one number, and changing `cell.value` is all it takes: never
// replace a cell after the first frame. A value is a number, a Vec2/3/4 or Quat (anything with x, y...), a
// Mat3 or Mat4 (anything with `elements`), a Texture, an array of those, or a flat array of numbers. Only
// what changed since the program last drew is sent.
//
// WHEN A SHADER IS WRONG. source(name, glsl) marks a piece of GLSL with whose it is. The pieces are joined
// as plain strings, as ever; when the compiler refuses the result, the error is given back against the
// piece and the line within it ("theme wood: glsl.surface, line 12"), with the lines round it, in
// gpu.problems and in the console. The draw is left out and the rest of the frame is drawn. A uniform a
// shader reads that no one gave, and an attribute its geometry lacks, are said once too, as warnings.
// gpu.describe(draws) is the whole frame as JSON: what is drawn, in what order, with which state.

// ---------------------------------------------------------------------------------------------- the arithmetic
// Vectors, a quaternion and two matrices, with the handful of operations the scene uses, named as three.js
// names them (which is how everyone who has written this kind of code already knows them). Matrices are
// column-major in `elements`; Mat3.set takes its nine numbers by rows.

export class Vec2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  set(x, y) { this.x = x; this.y = y; return this; }
  copy(v) { this.x = v.x; this.y = v.y; return this; }
  clone() { return new Vec2(this.x, this.y); }
  add(v) { this.x += v.x; this.y += v.y; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; return this; }
  dot(v) { return this.x * v.x + this.y * v.y; }
  lengthSq() { return this.x * this.x + this.y * this.y; }
  length() { return Math.sqrt(this.x * this.x + this.y * this.y); }
  normalize() { return this.multiplyScalar(1 / (this.length() || 1)); }
  fromArray(a, o = 0) { this.x = a[o]; this.y = a[o + 1]; return this; }
  toArray(a = [], o = 0) { a[o] = this.x; a[o + 1] = this.y; return a; }
}

export class Vec3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vec3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  cross(v) { const { x, y, z } = this; this.x = y * v.z - z * v.y; this.y = z * v.x - x * v.z; this.z = x * v.y - y * v.x; return this; }
  lengthSq() { return this.x * this.x + this.y * this.y + this.z * this.z; }
  length() { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
  normalize() { return this.multiplyScalar(1 / (this.length() || 1)); }
  lerpVectors(a, b, t) { this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t; this.z = a.z + (b.z - a.z) * t; return this; }
  getComponent(i) { return i === 0 ? this.x : i === 1 ? this.y : this.z; }
  setComponent(i, v) { if (i === 0) this.x = v; else if (i === 1) this.y = v; else this.z = v; return this; }
  /** By a Mat3. */
  applyMatrix3(m) {
    const { x, y, z } = this, e = m.elements;
    this.x = e[0] * x + e[3] * y + e[6] * z; this.y = e[1] * x + e[4] * y + e[7] * z; this.z = e[2] * x + e[5] * y + e[8] * z;
    return this;
  }
  /** By a Mat4, as a point (w = 1), for a matrix with no perspective. */
  applyMatrix4(m) {
    const { x, y, z } = this, e = m.elements;
    this.x = e[0] * x + e[4] * y + e[8] * z + e[12]; this.y = e[1] * x + e[5] * y + e[9] * z + e[13]; this.z = e[2] * x + e[6] * y + e[10] * z + e[14];
    return this;
  }
  /** Turned by a unit quaternion. */
  applyQuaternion(q) {
    const vx = this.x, vy = this.y, vz = this.z, qx = q.x, qy = q.y, qz = q.z, qw = q.w;
    const tx = 2 * (qy * vz - qz * vy), ty = 2 * (qz * vx - qx * vz), tz = 2 * (qx * vy - qy * vx);
    this.x = vx + qw * tx + qy * tz - qz * ty; this.y = vy + qw * ty + qz * tx - qx * tz; this.z = vz + qw * tz + qx * ty - qy * tx;
    return this;
  }
  fromArray(a, o = 0) { this.x = a[o]; this.y = a[o + 1]; this.z = a[o + 2]; return this; }
  toArray(a = [], o = 0) { a[o] = this.x; a[o + 1] = this.y; a[o + 2] = this.z; return a; }
}

export class Vec4 {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; this.w = v.w; return this; }
  clone() { return new Vec4(this.x, this.y, this.z, this.w); }
  fromArray(a, o = 0) { this.x = a[o]; this.y = a[o + 1]; this.z = a[o + 2]; this.w = a[o + 3]; return this; }
  toArray(a = [], o = 0) { a[o] = this.x; a[o + 1] = this.y; a[o + 2] = this.z; a[o + 3] = this.w; return a; }
}

/** A rotation: a unit quaternion (x, y, z, w). */
export class Quat {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; }
  clone() { return new Quat(this.x, this.y, this.z, this.w); }
  identity() { return this.set(0, 0, 0, 1); }
  /** Its inverse (it is a unit quaternion: the conjugate). */
  invert() { this.x *= -1; this.y *= -1; this.z *= -1; return this; }
  /** this = a x b: b's turn first, then a's. */
  multiplyQuaternions(a, b) {
    const ax = a.x, ay = a.y, az = a.z, aw = a.w, bx = b.x, by = b.y, bz = b.z, bw = b.w;
    this.x = ax * bw + aw * bx + ay * bz - az * by; this.y = ay * bw + aw * by + az * bx - ax * bz;
    this.z = az * bw + aw * bz + ax * by - ay * bx; this.w = aw * bw - ax * bx - ay * by - az * bz;
    return this;
  }
  multiply(q) { return this.multiplyQuaternions(this, q); }
  premultiply(q) { return this.multiplyQuaternions(q, this); }
  /** From a turn of x about the x axis, then y about y, then z about z (radians; the order three.js calls XYZ). */
  setFromEuler(x, y, z) {
    const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
    this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  /** From a Mat3 that is a pure rotation. */
  setFromMatrix3(m) {
    const e = m.elements, m11 = e[0], m12 = e[3], m13 = e[6], m21 = e[1], m22 = e[4], m23 = e[7], m31 = e[2], m32 = e[5], m33 = e[8], trace = m11 + m22 + m33;
    if (trace > 0) {
      const s = 0.5 / Math.sqrt(trace + 1.0);
      this.w = 0.25 / s; this.x = (m32 - m23) * s; this.y = (m13 - m31) * s; this.z = (m21 - m12) * s;
    } else if (m11 > m22 && m11 > m33) {
      const s = 2.0 * Math.sqrt(1.0 + m11 - m22 - m33);
      this.w = (m32 - m23) / s; this.x = 0.25 * s; this.y = (m12 + m21) / s; this.z = (m13 + m31) / s;
    } else if (m22 > m33) {
      const s = 2.0 * Math.sqrt(1.0 + m22 - m11 - m33);
      this.w = (m13 - m31) / s; this.x = (m12 + m21) / s; this.y = 0.25 * s; this.z = (m23 + m32) / s;
    } else {
      const s = 2.0 * Math.sqrt(1.0 + m33 - m11 - m22);
      this.w = (m21 - m12) / s; this.x = (m13 + m31) / s; this.y = (m23 + m32) / s; this.z = 0.25 * s;
    }
    return this;
  }
  fromArray(a, o = 0) { this.x = a[o]; this.y = a[o + 1]; this.z = a[o + 2]; this.w = a[o + 3]; return this; }
  toArray(a = [], o = 0) { a[o] = this.x; a[o + 1] = this.y; a[o + 2] = this.z; a[o + 3] = this.w; return a; }
}

export class Mat3 {
  constructor() { this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]; }
  /** By rows: the first three numbers are the top row. */
  set(n11, n12, n13, n21, n22, n23, n31, n32, n33) {
    const e = this.elements;
    e[0] = n11; e[1] = n21; e[2] = n31; e[3] = n12; e[4] = n22; e[5] = n32; e[6] = n13; e[7] = n23; e[8] = n33;
    return this;
  }
  identity() { return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1); }
  copy(m) { for (let i = 0; i < 9; i++) this.elements[i] = m.elements[i]; return this; }
  clone() { return new Mat3().copy(this); }
  transpose() {
    const e = this.elements; let t;
    t = e[1]; e[1] = e[3]; e[3] = t; t = e[2]; e[2] = e[6]; e[6] = t; t = e[5]; e[5] = e[7]; e[7] = t;
    return this;
  }
  /** The upper left of a Mat4: its rotation, when it has no scale. */
  setFromMatrix4(m) { const e = m.elements; return this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]); }
}

export class Mat4 {
  constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  identity() { const e = this.elements; e.fill(0); e[0] = e[5] = e[10] = e[15] = 1; return this; }
  copy(m) { for (let i = 0; i < 16; i++) this.elements[i] = m.elements[i]; return this; }
  clone() { return new Mat4().copy(this); }
  /** A turn (a Quat) and then a move (a Vec3): where a rigid thing stands. */
  compose(position, quaternion) {
    const e = this.elements, { x, y, z, w } = quaternion, x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
    e[0] = 1 - (yy + zz); e[1] = xy + wz; e[2] = xz - wy; e[3] = 0;
    e[4] = xy - wz; e[5] = 1 - (xx + zz); e[6] = yz + wx; e[7] = 0;
    e[8] = xz + wy; e[9] = yz - wx; e[10] = 1 - (xx + yy); e[11] = 0;
    e[12] = position.x; e[13] = position.y; e[14] = position.z; e[15] = 1;
    return this;
  }
  /** A move alone. */
  makeTranslation(x, y, z) { this.identity(); const e = this.elements; e[12] = x; e[13] = y; e[14] = z; return this; }
  /** this = a x b. */
  multiplyMatrices(a, b) {
    const ae = a.elements, be = b.elements, e = this.elements;
    const a11 = ae[0], a12 = ae[4], a13 = ae[8], a14 = ae[12], a21 = ae[1], a22 = ae[5], a23 = ae[9], a24 = ae[13];
    const a31 = ae[2], a32 = ae[6], a33 = ae[10], a34 = ae[14], a41 = ae[3], a42 = ae[7], a43 = ae[11], a44 = ae[15];
    const b11 = be[0], b12 = be[4], b13 = be[8], b14 = be[12], b21 = be[1], b22 = be[5], b23 = be[9], b24 = be[13];
    const b31 = be[2], b32 = be[6], b33 = be[10], b34 = be[14], b41 = be[3], b42 = be[7], b43 = be[11], b44 = be[15];
    e[0] = a11 * b11 + a12 * b21 + a13 * b31 + a14 * b41; e[4] = a11 * b12 + a12 * b22 + a13 * b32 + a14 * b42;
    e[8] = a11 * b13 + a12 * b23 + a13 * b33 + a14 * b43; e[12] = a11 * b14 + a12 * b24 + a13 * b34 + a14 * b44;
    e[1] = a21 * b11 + a22 * b21 + a23 * b31 + a24 * b41; e[5] = a21 * b12 + a22 * b22 + a23 * b32 + a24 * b42;
    e[9] = a21 * b13 + a22 * b23 + a23 * b33 + a24 * b43; e[13] = a21 * b14 + a22 * b24 + a23 * b34 + a24 * b44;
    e[2] = a31 * b11 + a32 * b21 + a33 * b31 + a34 * b41; e[6] = a31 * b12 + a32 * b22 + a33 * b32 + a34 * b42;
    e[10] = a31 * b13 + a32 * b23 + a33 * b33 + a34 * b43; e[14] = a31 * b14 + a32 * b24 + a33 * b34 + a34 * b44;
    e[3] = a41 * b11 + a42 * b21 + a43 * b31 + a44 * b41; e[7] = a41 * b12 + a42 * b22 + a43 * b32 + a44 * b42;
    e[11] = a41 * b13 + a42 * b23 + a43 * b33 + a44 * b43; e[15] = a41 * b14 + a42 * b24 + a43 * b34 + a44 * b44;
    return this;
  }
  /** A box of space onto the picture, parallel lines kept parallel: depth runs evenly from near (-1) to far (1). */
  makeOrthographic(left, right, top, bottom, near, far) {
    const e = this.elements;
    e[0] = 2 / (right - left); e[4] = 0; e[8] = 0; e[12] = -(right + left) / (right - left);
    e[1] = 0; e[5] = 2 / (top - bottom); e[9] = 0; e[13] = -(top + bottom) / (top - bottom);
    e[2] = 0; e[6] = 0; e[10] = -2 / (far - near); e[14] = -(far + near) / (far - near);
    e[3] = 0; e[7] = 0; e[11] = 0; e[15] = 1;
    return this;
  }
}

/** A camera with no perspective, looking down -z from `distance` up the z axis. Change its numbers, then update(). */
export class Camera {
  constructor({ left = -1, right = 1, top = 1, bottom = -1, near = 0, far = 1, distance = 0 } = {}) {
    Object.assign(this, { left, right, top, bottom, near, far, distance, zoom: 1 });
    this.projection = new Mat4(); this.view = new Mat4();
    this.update();
  }
  update() {
    const dx = (this.right - this.left) / (2 * this.zoom), dy = (this.top - this.bottom) / (2 * this.zoom);
    const cx = (this.right + this.left) / 2, cy = (this.top + this.bottom) / 2;
    this.projection.makeOrthographic(cx - dx, cx + dx, cy + dy, cy - dy, this.near, this.far);
    this.view.makeTranslation(0, 0, -this.distance);
    return this;
  }
}

// ---------------------------------------------------------------------------------------------- what is drawn
/** Numbers for the card, `size` to a vertex (or to an instance, or one to an index). Change `array`, then set
 *  `needsUpdate`: it is sent whole before the next draw that uses it. */
export class Buffer {
  /** @param array a Float32Array; for an index, a Uint16Array or Uint32Array
   *  @param options { instanced: one item an instance, not a vertex; dynamic: it changes often; index: it is an index } */
  constructor(array, size = 1, { instanced = false, dynamic = false, index = false } = {}) {
    if (!ArrayBuffer.isView(array)) throw new TypeError('flint: a Buffer is made from a typed array');
    if (index && !(array instanceof Uint16Array || array instanceof Uint32Array)) throw new TypeError('flint: an index is a Uint16Array or a Uint32Array');
    Object.assign(this, { array, size, instanced, dynamic, index, needsUpdate: false });
    this._handle = null; this._made = 0; this._gpu = null;
  }
  get count() { return this.array.length / this.size; }
  setX(i, x) { this.array[i * this.size] = x; return this; }
  setXYZ(i, x, y, z) { const o = i * this.size; this.array[o] = x; this.array[o + 1] = y; this.array[o + 2] = z; return this; }
  setXYZW(i, x, y, z, w) { const o = i * this.size; this.array[o] = x; this.array[o + 1] = y; this.array[o + 2] = z; this.array[o + 3] = w; return this; }
  dispose() { this._gpu?.forget(this); }
}

/** What a draw draws: named buffers, one a vertex or one an instance, and how they are read.
 *  @param mode       'triangles' or 'points'
 *  @param index      a Buffer of indices, or none
 *  @param instances  how many instances to draw (0 draws nothing); null when nothing is instanced
 *  @param ranges     [[first index, count], ...]: only these runs of the index are drawn, in this order (of every instance, where there are any); null draws it all.
 *  `index`, `instances` and `ranges` may be changed between frames; the attributes may not be exchanged. */
export class Geometry {
  constructor({ attributes = {}, index = null, mode = 'triangles', instances = null, ranges = null } = {}) {
    if (mode !== 'triangles' && mode !== 'points') throw new Error(`flint: a geometry's mode is 'triangles' or 'points', not '${mode}'`);
    for (const [name, b] of Object.entries(attributes)) if (!(b instanceof Buffer)) throw new TypeError(`flint: attribute ${name} is not a Buffer`);
    Object.assign(this, { attributes, index, mode, instances, ranges });
    this._arrays = new Map(); this._made = 0; this._gpu = null;
  }
  /** How many vertices it has, when it is not indexed. */
  get count() { for (const b of Object.values(this.attributes)) if (!b.instanced) return b.count; return 0; }
  dispose() { this._gpu?.forget(this); Object.values(this.attributes).forEach((b) => b.dispose()); this.index?.dispose(); }
}

const FORMATS = {
  rgba8: ['RGBA8', 'RGBA', 'UNSIGNED_BYTE', 4],
  srgb8: ['SRGB8_ALPHA8', 'RGBA', 'UNSIGNED_BYTE', 4],   // colours kept as sRGB and read as linear light; alpha as it is
  r8: ['R8', 'RED', 'UNSIGNED_BYTE', 1],
  rgba32f: ['RGBA32F', 'RGBA', 'FLOAT', 4],              // read with texelFetch or filter 'nearest': floats are not smoothed
};
/** A picture the shaders read: `data` is rows of pixels, the first row at v = 0. Change `data`, then set `needsUpdate`.
 *  @param format 'rgba8', 'srgb8', 'r8' or 'rgba32f'   @param filter 'linear' or 'nearest'. It has no mipmaps.
 *  @param depth  more than 0: a cube of numbers, so many pictures one behind another, read by a `sampler3D`
 *  @param repeat it goes on past its edges, over and over; else its last row does */
export class Texture {
  constructor({ data = null, width = 1, height = 1, depth = 0, format = 'rgba8', filter = 'linear', repeat = false } = {}) {
    if (!FORMATS[format]) throw new Error(`flint: unknown texture format '${format}' (${Object.keys(FORMATS).join(', ')})`);
    if (filter !== 'linear' && filter !== 'nearest') throw new Error(`flint: a texture's filter is 'linear' or 'nearest', not '${filter}'`);
    const numbers = width * height * (depth || 1) * FORMATS[format][3];
    if (data && data.length !== numbers) throw new Error(`flint: a ${width} x ${height}${depth ? ` x ${depth}` : ''} ${format} texture needs ${numbers} numbers, not ${data.length}`);
    Object.assign(this, { data, width, height, depth, format, filter, repeat, needsUpdate: true });
    this._handle = null; this._made = 0; this._gpu = null;
  }
  dispose() { this._gpu?.forget(this); }
}

/** A picture that is drawn into instead of onto the page (gpu.render's `target`), then read as `target.texture`.
 *  Colour only, unless `depth` is asked for: then it has a depth and a stencil of its own, so draws that test
 *  against one another (and stencil marks) work in it as on the page. That is what a pass at a smaller size needs:
 *  see-through things that are dear by the pixel (a march through a volume) drawn into a Target a half or a third
 *  of the frame a side, behind the solid things restated without colour (Draw, `colour: false`), then laid over
 *  the page by one draw that reads `target.texture`. What it holds is lost with the context, and when its size
 *  changes. */
export class Target {
  constructor({ width = 1, height = 1, filter = 'linear', depth = false } = {}) {
    this.width = width; this.height = height; this.depth = !!depth; this._depth = null; this._depthSize = '';
    this.texture = new Texture({ width, height, filter });
    this._handle = null; this._made = 0; this._gpu = null;
  }
  setSize(width, height) {
    if (width === this.width && height === this.height) return;
    this.width = this.texture.width = width; this.height = this.texture.height = height;
  }
  dispose() { this._gpu?.forget(this); this.texture.dispose(); }
}

const BLENDS = {
  // [colour: source factor, destination factor; alpha: the same two]
  add: ['SRC_ALPHA', 'ONE', 'ONE', 'ONE'],                                               // light added, weighted by its alpha
  screen: ['ONE_MINUS_DST_COLOR', 'ONE', 'ONE_MINUS_DST_COLOR', 'ONE'],                 // brightens toward white, never past it
  over: ['ONE', 'ONE_MINUS_SRC_ALPHA', 'ONE', 'ONE_MINUS_SRC_ALPHA'],                   // laid over: colour already times its coverage
};
const COMPARE = { always: 'ALWAYS', equal: 'EQUAL', notequal: 'NOTEQUAL' }, STENCIL_OPS = { keep: 'KEEP', replace: 'REPLACE' };

/**
 * One thing drawn: shaders, a geometry, uniforms, and how its pixels meet the ones already there.
 * @param name      what to call it in errors and in describe()
 * @param order     when it is drawn: lowest first; equal ones in the order they were given to render()
 * @param vertex, fragment  the shaders (THE DIALECT, above), with pieces marked by source() where they come from elsewhere
 * @param uniforms  { name: { value } } (THE UNIFORMS, above)
 * @param model     a Mat4, where it stands in the world (its `modelMatrix`), shared with whatever moves with it; none: where it is
 * @param depth     true: hidden by what is nearer, and hides what is farther; false: neither; or { test, write }
 * @param blend     null: its pixels replace; 'add', 'screen' or 'over' (BLENDS)
 * @param stencil   null, or { ref, test: 'always' | 'equal' | 'notequal', pass: 'keep' | 'replace', mask = 0xff }: a mark kept
 *                  per pixel; `test` is against `ref`, `pass` is what a drawn pixel leaves, and a mask of 0 leaves the marks alone
 * @param coverage  true: the alpha it writes becomes how much of the pixel it covers, so an edge cut in the shader is as
 *                  smooth as a triangle's (where the picture is multisampled)
 * @param colour    false: it writes depth and stencil marks but no colour. For restating solid things in a pass of
 *                  their own (a Target with depth), so that what is drawn there after them is hidden where they are.
 * @param behind    a Target, for a thing one can see through: just before this is drawn, the picture as it stands (all
 *                  that was drawn before it this frame: the air, and whatever stands behind) is copied into it, and the
 *                  shaders may read it as `behind.texture`, to bend it, blur it or tint it. One copy a frame for each
 *                  Target, however many draws name it: the first of them in `order` decides what it holds. It holds the
 *                  page's own colours (sRGB, as they were written), at the frame's size, first row at the bottom, so
 *                  gl_FragCoord.xy / its size is this pixel in it.
 * @param twoSided  true: its triangles are drawn whichever way they face (a ribbon that turns); else only those that face the eye
 * @param visible   false: left out
 */
export class Draw {
  constructor({ name, order = 0, vertex, fragment, uniforms = {}, geometry, model = null, depth = true, blend = null, stencil = null, coverage = false, colour = true, behind = null, twoSided = false, visible = true }) {
    if (!name) throw new Error('flint: a draw needs a name (errors are reported by it)');
    if (typeof vertex !== 'string' || typeof fragment !== 'string') throw new TypeError(`flint: draw "${name}" needs a vertex and a fragment shader (strings)`);
    if (!(geometry instanceof Geometry)) throw new TypeError(`flint: draw "${name}" needs a Geometry`);
    if (blend !== null && !BLENDS[blend]) throw new Error(`flint: draw "${name}": unknown blend '${blend}' (${Object.keys(BLENDS).join(', ')}, or null)`);
    if (stencil && (!COMPARE[stencil.test] || !STENCIL_OPS[stencil.pass])) throw new Error(`flint: draw "${name}": a stencil is { ref, test: ${Object.keys(COMPARE).join(' | ')}, pass: ${Object.keys(STENCIL_OPS).join(' | ')} }`);
    if (behind !== null && !(behind instanceof Target)) throw new TypeError(`flint: draw "${name}": behind is a Target (what was drawn so far is copied into it)`);
    for (const [key, cell] of Object.entries(uniforms)) if (cell === null || typeof cell !== 'object' || !('value' in cell)) throw new TypeError(`flint: draw "${name}": uniform ${key} must be a cell, { value }`);
    const d = depth === true ? { test: true, write: true } : depth === false ? { test: false, write: false } : { test: depth.test !== false, write: depth.write !== false };
    Object.assign(this, { name, order, vertex, fragment, uniforms, geometry, model, depth: d, blend, stencil, coverage, colour, behind, twoSided, visible });
    this._program = null; this._cells = null; this._made = 0;
  }
}

// ---------------------------------------------------------------------------------------------- shapes
/** A cube, one unit a side, about the origin: `position`, `normal` and `uv`, four corners a face. */
export function box() {
  const position = [], normal = [], uv = [], index = [];
  const face = (u, v, w, su, sv, sw) => {
    const at = position.length / 3;
    for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 2; ix++) {
      const p = [0, 0, 0], n = [0, 0, 0];
      p[u] = (ix - 0.5) * su; p[v] = (iy - 0.5) * sv; p[w] = 0.5 * sw; n[w] = sw;
      position.push(...p); normal.push(...n); uv.push(ix, 1 - iy);
    }
    index.push(at, at + 2, at + 1, at + 2, at + 3, at + 1);
  };
  face(2, 1, 0, -1, -1, 1); face(2, 1, 0, 1, -1, -1);
  face(0, 2, 1, 1, 1, 1); face(0, 2, 1, 1, -1, -1);
  face(0, 1, 2, 1, -1, 1); face(0, 1, 2, -1, -1, -1);
  return { position: new Buffer(new Float32Array(position), 3), normal: new Buffer(new Float32Array(normal), 3), uv: new Buffer(new Float32Array(uv), 2), index: new Buffer(new Uint16Array(index), 1, { index: true }) };
}

/** A rectangle in the plane z = 0, about the origin, facing +z: a Geometry with `position`, `normal` and `uv`.
 *  quad(2, 2) with a vertex shader that passes `position` straight through covers the whole picture. */
export function quad(width = 1, height = 1) {
  const w = width / 2, h = height / 2;
  return new Geometry({
    attributes: {
      position: new Buffer(new Float32Array([-w, h, 0, w, h, 0, -w, -h, 0, w, -h, 0]), 3),
      normal: new Buffer(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3),
      uv: new Buffer(new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]), 2),
    },
    index: new Buffer(new Uint16Array([0, 2, 1, 2, 3, 1]), 1, { index: true }),
  });
}

// ---------------------------------------------------------------------------------------------- shaders
const PRECISION = 'precision highp float;\nprecision highp int;\nprecision highp sampler2D;\nprecision highp sampler3D;\n';
/** What every shader is given before its own text (THE DIALECT, above). */
export const PRELUDE = {
  vertex: `#version 300 es\n#define attribute in\n#define varying out\n#define texture2D texture\n${PRECISION}`
    + 'uniform mat4 modelMatrix;\nuniform mat4 modelViewMatrix;\nuniform mat4 projectionMatrix;\nuniform mat4 viewMatrix;\n'
    + 'attribute vec3 position;\nattribute vec3 normal;\nattribute vec2 uv;\n',
  fragment: `#version 300 es\n#define varying in\nlayout(location = 0) out highp vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\n#define texture2D texture\n${PRECISION}`
    + 'uniform mat4 viewMatrix;\n',
};
const GIVEN = ['modelMatrix', 'modelViewMatrix', 'projectionMatrix', 'viewMatrix'];   // set by the renderer, never by a draw's uniforms
const MARKS = /\/\*#flint (.*?)\*\//g, CLOSE = '.';

/** Marks a piece of GLSL with whose it is, so that an error in it is reported against `name` and its own line
 *  numbers (line 1 is the line the text starts on: for a template literal, the one with its opening backtick).
 *  Pieces may hold other pieces. The result is GLSL still (the marks are comments), and takes up one line of the
 *  text it is put into, as the `${...}` that put it there did. */
export function source(name, glsl) { return `/*#flint ${String(name).replace(/\s+/g, ' ').replace(/\*\//g, '* /')}*/\n${glsl}\n/*#flint ${CLOSE}*/`; }

/** For every line of a shader as it is compiled: whose it is, and which line of theirs. `own` names the unmarked text. */
export function mapSource(text, own, prelude = '') {
  const lines = (prelude + text).split('\n'), skip = prelude.split('\n').length - 1, map = [];
  const stack = [{ name: own, line: 0 }];
  lines.forEach((content, i) => {
    if (i < skip) { map.push({ name: 'flint: the prelude', line: i + 1, text: content }); return; }
    // A line with marks is the line of the piece they were put into: where a piece ends, the rest of the line it
    // began on. So the line is counted once, where the first piece on it begins.
    const marks = [...content.matchAll(MARKS)].map((m) => m[1]);
    for (const mark of marks) if (mark === CLOSE && stack.length > 1) stack.pop(); else if (mark !== CLOSE) break;
    const whose = stack[stack.length - 1];
    if (!marks.length || marks[0] !== CLOSE) whose.line++;
    map.push({ name: whose.name, line: whose.line, text: content.replace(MARKS, '').trimEnd() });
    let closing = true;
    for (const mark of marks) {
      if (mark === CLOSE) { if (!closing && stack.length > 1) stack.pop(); continue; }
      closing = false;
      stack.push({ name: mark, line: 0 });
    }
  });
  return map;
}

/** A compiler's log, read against a map of the source: [{ source, line, message, excerpt }]. */
export function readLog(log, map) {
  const found = [];
  for (const row of String(log || '').split('\n')) {
    const m = /^\s*(ERROR|WARNING):\s*\d+:(\d+):\s*(.*)$/.exec(row);
    if (!m || m[1] !== 'ERROR') continue;
    const at = Number(m[2]) - 1, here = map[at];
    if (!here) { found.push({ source: '?', line: Number(m[2]), message: m[3], excerpt: '' }); continue; }
    const excerpt = [];
    for (let k = Math.max(0, at - 2); k <= Math.min(map.length - 1, at + 2); k++) {
      if (map[k].name !== here.name || !map[k].text.trim() && k !== at) continue;
      excerpt.push(`${k === at ? '>' : ' '} ${String(map[k].line).padStart(4)} | ${map[k].text}`);
    }
    found.push({ source: here.name, line: here.line, message: m[3], excerpt: excerpt.join('\n') });
  }
  return found;
}

// ---------------------------------------------------------------------------------------------- the renderer
/**
 * Draws on a canvas through a WebGL 2 context that the caller has already been given (so the caller decides
 * what the context is asked for, and how often it is asked).
 * @param hooks { lost(), restored() }: the browser took the context away; it gave one back. Between the two nothing
 *              is drawn. After the second everything is handed to the card again by itself, at the next frame;
 *              what a Target held is gone.
 */
export function createRenderer(canvas, gl, { lost, restored } = {}) {
  let made = 1;                       // which context this is: anything handed to an earlier one is handed over again
  let parallel = null, multi = null, loser = null, empty = null;
  const programs = new Map(), problems = [], said = new Set();
  const stats = { calls: 0, triangles: 0, points: 0, copies: 0 };
  const now = {};                     // the card's state, as last set here
  const scratch = new Mat4(), IDENTITY = new Mat4(), sorted = [];
  let counts = new Int32Array(16), offsets = new Int32Array(16);
  let pixelWidth = canvas.width, pixelHeight = canvas.height, clearAlpha = 1;
  let turn = 0, probe = null;         // which render() this is; and, while profile() runs, what times each draw

  const problem = (level, where, message, more = {}) => {
    const key = `${level}|${where}|${message}|${more.source ?? ''}|${more.line ?? ''}`;
    if (said.has(key)) return;
    said.add(key);
    problems.push({ level, where, message, ...more });
    const text = `flint: ${level === 'error' ? 'shader error' : 'warning'} in ${where}: ${more.source ? `${more.source}, line ${more.line}: ` : ''}${message}${more.excerpt ? `\n${more.excerpt}` : ''}`;
    if (level === 'error') console.error(text); else console.warn(text);
  };

  function begin() {
    parallel = gl.getExtension('KHR_parallel_shader_compile');
    multi = gl.getExtension('WEBGL_multi_draw');
    loser = gl.getExtension('WEBGL_lose_context');
    empty = null;
    for (const key of Object.keys(now)) delete now[key];
    now.units = [];
    gl.clearDepth(1); gl.clearStencil(0);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); now.depthTest = true;
    gl.frontFace(gl.CCW); gl.cullFace(gl.BACK); gl.enable(gl.CULL_FACE); now.cull = true;
    gl.blendEquation(gl.FUNC_ADD);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  }
  begin();
  const onLost = (e) => { e.preventDefault(); lost?.(); };
  const onRestored = () => { made++; programs.clear(); begin(); restored?.(); };
  canvas.addEventListener('webglcontextlost', onLost, false);
  canvas.addEventListener('webglcontextrestored', onRestored, false);

  // ---- programs: one for each pair of shaders, however many draws share it --------------------------------
  function compile(type, text) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }
  function programFor(draw) {
    const key = `${draw.vertex}\u0000${draw.fragment}`;
    let p = programs.get(key);
    if (p) return p;
    const handle = gl.createProgram();
    const vs = compile(gl.VERTEX_SHADER, PRELUDE.vertex + draw.vertex), fs = compile(gl.FRAGMENT_SHADER, PRELUDE.fragment + draw.fragment);
    gl.attachShader(handle, vs); gl.attachShader(handle, fs);
    gl.bindAttribLocation(handle, 0, 'position');
    gl.linkProgram(handle);
    p = { handle, vs, fs, name: draw.name, vertex: draw.vertex, fragment: draw.fragment, checked: false, ok: false, uniforms: [], samplers: [], attributes: [], names: [] };
    programs.set(key, p);
    return p;
  }
  const finished = (p) => p.checked || !parallel || gl.getProgramParameter(p.handle, parallel.COMPLETION_STATUS_KHR);
  /** The first time a program is needed: did it build? What does it read? */
  function check(p) {
    p.checked = true;
    p.ok = gl.getProgramParameter(p.handle, gl.LINK_STATUS);
    if (!p.ok) {
      const where = `draw "${p.name}"`;
      let read = 0;
      for (const [stage, shader, text, prelude] of [['vertex', p.vs, p.vertex, PRELUDE.vertex], ['fragment', p.fs, p.fragment, PRELUDE.fragment]]) {
        if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) continue;
        for (const e of readLog(gl.getShaderInfoLog(shader), mapSource(text, `${p.name} (${stage} shader)`, prelude))) { problem('error', `${where} (${stage})`, e.message, e); read++; }
      }
      if (!read) problem('error', where, (gl.getProgramInfoLog(p.handle) || 'the program did not link').trim());
    }
    gl.deleteShader(p.vs); gl.deleteShader(p.fs);
    if (!p.ok) return;
    let unit = 0;
    for (let i = 0, n = gl.getProgramParameter(p.handle, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const info = gl.getActiveUniform(p.handle, i), name = info.name.replace(/\[0\]$/, ''), at = gl.getUniformLocation(p.handle, info.name);
      if (!at) continue;
      const kind = KINDS[info.type];
      if (!kind) { problem('error', `draw "${p.name}"`, `uniform ${name} has a type flint does not set (0x${info.type.toString(16)}): float, int, bool, vec2/3/4, mat3, mat4, sampler2D and sampler3D are understood`); continue; }
      const u = { name, at, size: info.size, kind: kind[0], parts: kind[1], given: GIVEN.indexOf(name), deep: info.type === 0x8B5F, unit: -1, sent: null, next: null };
      if (u.kind === 't') u.unit = unit++; else { u.next = new Float32Array(u.parts * u.size); u.sent = new Float32Array(u.parts * u.size).fill(NaN); }
      p.uniforms.push(u); p.names.push(name);
      if (u.kind === 't') p.samplers.push(u);
    }
    for (let i = 0, n = gl.getProgramParameter(p.handle, gl.ACTIVE_ATTRIBUTES); i < n; i++) {
      const info = gl.getActiveAttrib(p.handle, i), at = gl.getAttribLocation(p.handle, info.name);
      if (at >= 0) p.attributes.push({ name: info.name, at });
    }
  }
  // gl type -> [how it is sent, how many numbers one of it is]
  const KINDS = { 0x1406: ['f', 1], 0x8B50: ['f', 2], 0x8B51: ['f', 3], 0x8B52: ['f', 4], 0x1404: ['i', 1], 0x8B56: ['i', 1], 0x8B5B: ['m', 9], 0x8B5C: ['m', 16], 0x8B5E: ['t', 1], 0x8B5F: ['t', 1] };

  function one(out, o, v, parts) {
    if (parts === 1) out[o] = v;
    else if (v.elements) for (let k = 0; k < parts; k++) out[o + k] = v.elements[k];
    else if (v.x !== undefined) { out[o] = v.x; out[o + 1] = v.y; if (parts > 2) out[o + 2] = v.z; if (parts > 3) out[o + 3] = v.w; }
    else for (let k = 0; k < parts; k++) out[o + k] = v[k];
  }
  function send(u, value) {
    const out = u.next, sent = u.sent, n = out.length;
    if (u.size === 1) one(out, 0, value, u.parts);
    else if (typeof value[0] === 'number') for (let k = 0, m = Math.min(n, value.length); k < m; k++) out[k] = value[k];   // flat numbers
    else for (let i = 0, m = Math.min(u.size, value.length); i < m; i++) one(out, i * u.parts, value[i], u.parts);
    let same = true;
    for (let k = 0; k < n; k++) if (out[k] !== sent[k]) { same = false; break; }
    if (same) return;
    sent.set(out);
    if (u.kind === 'm') { if (u.parts === 9) gl.uniformMatrix3fv(u.at, false, out); else gl.uniformMatrix4fv(u.at, false, out); }
    else if (u.kind === 'i') gl.uniform1i(u.at, out[0]);
    else if (u.parts === 1) gl.uniform1fv(u.at, out);
    else if (u.parts === 2) gl.uniform2fv(u.at, out);
    else if (u.parts === 3) gl.uniform3fv(u.at, out);
    else gl.uniform4fv(u.at, out);
  }

  // ---- what the card holds: made when first needed, and again after a lost context ----------------------
  function buffer(b) {
    const target = b.index ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
    if (b._made === made && !b.needsUpdate) return b._handle;
    if (b.index) { gl.bindVertexArray(null); now.array = null; }   // (which index is bound belongs to the vertex array)
    if (b._made !== made) {
      b._handle = gl.createBuffer(); b._made = made; b._gpu = api; b._bytes = b.array.byteLength;
      gl.bindBuffer(target, b._handle); gl.bufferData(target, b.array, b.dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    } else {
      gl.bindBuffer(target, b._handle);
      if (b.array.byteLength === b._bytes) gl.bufferSubData(target, 0, b.array); else { gl.bufferData(target, b.array, b.dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); b._bytes = b.array.byteLength; }
    }
    b.needsUpdate = false;
    return b._handle;
  }
  function texture(t) {
    if (t._made === made && !t.needsUpdate) return t._handle;
    const [internal, format, type] = FORMATS[t.format].map((name) => gl[name] ?? name);
    const target = t.depth ? gl.TEXTURE_3D : gl.TEXTURE_2D;
    if (t._made !== made || t._width !== t.width || t._height !== t.height) {
      if (t._made === made) gl.deleteTexture(t._handle);
      t._handle = gl.createTexture(); t._made = made; t._gpu = api; t._width = t.width; t._height = t.height;
      bind(0, t._handle, target, true);
      if (t.depth) gl.texStorage3D(target, 1, internal, t.width, t.height, t.depth); else gl.texStorage2D(target, 1, internal, t.width, t.height);
      const filter = t.filter === 'nearest' ? gl.NEAREST : gl.LINEAR, edge = t.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, edge); gl.texParameteri(target, gl.TEXTURE_WRAP_T, edge);
      if (t.depth) gl.texParameteri(target, gl.TEXTURE_WRAP_R, edge);
    } else bind(0, t._handle, target, true);
    if (t.data && t.depth) gl.texSubImage3D(target, 0, 0, 0, 0, t.width, t.height, t.depth, format, type, t.data);
    else if (t.data) gl.texSubImage2D(target, 0, 0, 0, t.width, t.height, format, type, t.data);
    t.needsUpdate = false;
    return t._handle;
  }
  /** @param write  it is written to next, which goes to the unit in use: so that unit is made this one, even where it holds it already */
  function bind(unit, handle, target = gl.TEXTURE_2D, write = false) {
    if (now.units[unit] === handle && !(write && now.unit !== unit)) return;
    if (now.unit !== unit) { gl.activeTexture(gl.TEXTURE0 + unit); now.unit = unit; }
    gl.bindTexture(target, handle); now.units[unit] = handle;
  }
  /** What a sampler reads when it was given nothing: black. */
  function nothing() {
    if (!empty) empty = new Texture({ data: new Uint8Array([0, 0, 0, 255]) });
    return texture(empty);
  }
  function frame(target) {
    const t = target.texture, fresh = t._made !== made || t._width !== t.width || t._height !== t.height;
    if (target._made === made && !fresh) return target._handle;
    if (fresh) t.needsUpdate = true;
    const handle = texture(t);
    if (target._made !== made) { target._handle = gl.createFramebuffer(); target._made = made; target._gpu = api; target._depth = null; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, target._handle);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, handle, 0);
    if (target.depth) {
      const size = `${t.width}x${t.height}`;
      if (!target._depth) { target._depth = gl.createRenderbuffer(); target._depthSize = ''; }
      if (target._depthSize !== size) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, target._depth);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, t.width, t.height);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, target._depth);
        target._depthSize = size;
      }
    }
    now.frame = target._handle;
    return target._handle;
  }
  /** The picture as it stands, copied into a Target for the draws that look through themselves (Draw, `behind`). */
  function grab(draw, into, width, height, scissor) {
    const t = draw.behind;
    t._turn = turn;
    if (t === into) { problem('error', `draw "${draw.name}"`, 'its `behind` is the Target the frame is being drawn into: a picture cannot be copied into itself'); return; }
    t.setSize(width, height);
    const tex = t.texture;
    if (tex._made !== made || tex._width !== width || tex._height !== height) tex.needsUpdate = true;
    const handle = texture(tex);       // (bound on unit 0 by this when it was made anew)
    bind(0, handle, undefined, true);
    if (scissor) gl.disable(gl.SCISSOR_TEST);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, width, height);
    if (scissor) gl.enable(gl.SCISSOR_TEST);
    stats.copies++;
  }
  /** The vertex array that reads a geometry for a program: each attribute the program reads, from the buffer of its name. */
  function arrayFor(draw, p) {
    const g = draw.geometry;
    if (g._made !== made) { g._arrays.clear(); g._made = made; g._gpu = api; }
    let a = g._arrays.get(p);
    if (!a) {
      a = { handle: gl.createVertexArray(), index: null, buffers: [] };
      gl.bindVertexArray(a.handle); now.array = a;
      for (const { name, at } of p.attributes) {
        const b = g.attributes[name];
        if (!b) { problem('warning', `draw "${draw.name}"`, `its shader reads the attribute ${name}, which its geometry does not have (${Object.keys(g.attributes).join(', ')}): it reads as zero`); continue; }
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer(b));
        gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, b.size, gl.FLOAT, false, 0, 0);
        if (b.instanced) gl.vertexAttribDivisor(at, 1);
        a.buffers.push(b);
      }
      g._arrays.set(p, a);
    }
    for (let i = 0; i < a.buffers.length; i++) { const b = a.buffers[i]; if (b.needsUpdate || b._made !== made) buffer(b); }
    if (g.index && (g.index.needsUpdate || g.index._made !== made)) { buffer(g.index); a.index = null; }
    if (now.array !== a) { gl.bindVertexArray(a.handle); now.array = a; }
    if (a.index !== g.index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.index ? g.index._handle : null); a.index = g.index; }
    return a;
  }

  // ---- how a draw's pixels meet the frame ---------------------------------------------------------------
  const flag = (name, cap, on) => { if (now[name] !== on) { if (on) gl.enable(cap); else gl.disable(cap); now[name] = on; } };
  function setState(draw) {
    flag('depthTest', gl.DEPTH_TEST, draw.depth.test);
    if (now.depthWrite !== draw.depth.write) { gl.depthMask(draw.depth.write); now.depthWrite = draw.depth.write; }
    flag('blend', gl.BLEND, draw.blend !== null);
    if (draw.blend !== null && now.blendAs !== draw.blend) { const b = BLENDS[draw.blend]; gl.blendFuncSeparate(gl[b[0]], gl[b[1]], gl[b[2]], gl[b[3]]); now.blendAs = draw.blend; }
    flag('coverage', gl.SAMPLE_ALPHA_TO_COVERAGE, draw.coverage);
    flag('cull', gl.CULL_FACE, !draw.twoSided);
    if (now.colour !== draw.colour) { gl.colorMask(draw.colour, draw.colour, draw.colour, draw.colour); now.colour = draw.colour; }
    const s = draw.stencil;
    flag('stencil', gl.STENCIL_TEST, !!s);
    if (s && now.stencilAs !== s) {
      gl.stencilMask(s.mask ?? 0xff); gl.stencilFunc(gl[COMPARE[s.test]], s.ref ?? 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl[STENCIL_OPS[s.pass]]);
      now.stencilAs = s; now.stencilMask = s.mask ?? 0xff;
    }
  }

  function drawOne(draw, camera) {
    const g = draw.geometry;
    if (g.instances === 0 || (g.ranges && g.ranges.length === 0)) return;
    let p = draw._program;
    if (draw._made !== made) { p = draw._program = programFor(draw); draw._cells = null; draw._made = made; }
    if (!p.checked) check(p);
    if (!p.ok) return;
    if (!draw._cells) {
      draw._cells = p.uniforms.map((u) => {
        if (u.given >= 0) return null;
        const cell = draw.uniforms[u.name];
        if (!cell) problem('warning', `draw "${draw.name}"`, `its shader reads the uniform ${u.name}, which it was not given: it reads as zero`);
        return cell ?? null;
      });
    }
    if (now.program !== p) { gl.useProgram(p.handle); now.program = p; }
    setState(draw);
    for (let i = 0; i < p.uniforms.length; i++) {
      const u = p.uniforms[i];
      if (u.given >= 0) {
        const m = u.given === 0 ? draw.model : u.given === 1 ? (draw.model ? scratch.multiplyMatrices(camera.view, draw.model) : camera.view) : u.given === 2 ? camera.projection : camera.view;
        send(u, m ?? IDENTITY);
        continue;
      }
      const cell = draw._cells[i];
      if (u.kind === 't') {
        if (u.sent !== u.unit) { gl.uniform1i(u.at, u.unit); u.sent = u.unit; }
        u.reads = cell?.value ? texture(cell.value) : u.deep ? null : nothing();   // (handing one over borrows unit 0: they are bound below)
        continue;
      }
      if (cell && cell.value !== null && cell.value !== undefined) send(u, cell.value);
    }
    for (let i = 0; i < p.samplers.length; i++) bind(p.samplers[i].unit, p.samplers[i].reads, p.samplers[i].deep ? gl.TEXTURE_3D : gl.TEXTURE_2D);
    arrayFor(draw, p);
    const mode = g.mode === 'points' ? gl.POINTS : gl.TRIANGLES;
    let drawn = 0, copies = g.instances === null ? 1 : g.instances;
    if (g.index) {
      const wide = g.index.array instanceof Uint32Array, type = wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, bytes = wide ? 4 : 2;
      if (g.ranges) {
        const n = g.ranges.length;
        if (g.instances !== null) for (let k = 0; k < n; k++) { gl.drawElementsInstanced(mode, g.ranges[k][1], type, g.ranges[k][0] * bytes, copies); drawn += g.ranges[k][1]; stats.calls++; }
        else if (multi && n > 1) {
          if (counts.length < n) { counts = new Int32Array(n * 2); offsets = new Int32Array(n * 2); }
          for (let k = 0; k < n; k++) { offsets[k] = g.ranges[k][0] * bytes; counts[k] = g.ranges[k][1]; drawn += counts[k]; }
          multi.multiDrawElementsWEBGL(mode, counts, 0, type, offsets, 0, n); stats.calls++;
        } else for (let k = 0; k < n; k++) { gl.drawElements(mode, g.ranges[k][1], type, g.ranges[k][0] * bytes); drawn += g.ranges[k][1]; stats.calls++; }
      } else {
        drawn = g.index.array.length;
        if (g.instances === null) gl.drawElements(mode, drawn, type, 0); else gl.drawElementsInstanced(mode, drawn, type, 0, copies);
        stats.calls++;
      }
    } else {
      drawn = g.count;
      if (g.instances === null) gl.drawArrays(mode, 0, drawn); else gl.drawArraysInstanced(mode, 0, drawn, copies);
      stats.calls++;
    }
    if (mode === gl.POINTS) stats.points += drawn * copies; else stats.triangles += (drawn / 3) * copies;
  }
  /** The list as it is drawn: by `order`, ties as given. (Nearly always in order already: an insertion sort.) */
  function inOrder(draws) {
    sorted.length = 0;
    for (const d of draws) {
      let k = sorted.length;
      while (k > 0 && sorted[k - 1].order > d.order) k--;
      sorted.splice(k, 0, d);
    }
    return sorted;
  }

  const api = {
    gl, canvas, problems, stats,
    /** How transparent the page's picture is cleared to (1: opaque black). */
    get clearAlpha() { return clearAlpha; },
    set clearAlpha(a) { clearAlpha = a; },
    get programs() { return programs.size; },
    get lost() { return gl.isContextLost(); },
    /** The picture's size: CSS pixels and how many device pixels each is. The canvas's own style is left alone. */
    resize(width, height, dpr = 1) {
      canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
      pixelWidth = Math.round(width * dpr); pixelHeight = Math.round(height * dpr);
    },
    /**
     * Draws a list.
     * @param draws   the draws, in any order (they are drawn by `order`)
     * @param options { camera: what `projectionMatrix` and `viewMatrix` are (a Camera; needed when a shader reads them)
     *                  target: a Target to draw into, instead of the page's picture
     *                  scissor: [x, y, width, height], device pixels from the bottom left: only these are touched
     *                  clear: wipe colour, depth and stencil first (true unless said) }
     */
    render(draws, { camera = NO_CAMERA, target = null, scissor = null, clear = true } = {}) {
      if (gl.isContextLost()) return;
      const to = target ? frame(target) : null;
      if (now.frame !== to) { gl.bindFramebuffer(gl.FRAMEBUFFER, to); now.frame = to; }
      gl.viewport(0, 0, target ? target.width : pixelWidth, target ? target.height : pixelHeight);
      flag('scissor', gl.SCISSOR_TEST, !!scissor);
      if (scissor) gl.scissor(scissor[0], scissor[1], scissor[2], scissor[3]);
      if (clear) {
        if (now.depthWrite !== true) { gl.depthMask(true); now.depthWrite = true; }
        if (now.stencilMask !== 0xff) { gl.stencilMask(0xff); now.stencilMask = 0xff; now.stencilAs = null; }
        if (now.colour !== true) { gl.colorMask(true, true, true, true); now.colour = true; }
        gl.clearColor(0, 0, 0, clearAlpha);
        gl.clear((clear === 'depth' ? 0 : gl.COLOR_BUFFER_BIT) | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      }
      stats.calls = stats.triangles = stats.points = stats.copies = 0;
      turn++;
      const width = target ? target.width : pixelWidth, height = target ? target.height : pixelHeight;
      for (const draw of inOrder(draws)) {
        if (!draw.visible) continue;
        const g = draw.geometry;
        if (g.instances === 0 || (g.ranges && g.ranges.length === 0)) continue;
        const copy = draw.behind && draw.behind._turn !== turn ? () => grab(draw, target, width, height, scissor) : null;
        if (probe) probe(draw, camera, copy); else { if (copy) copy(); drawOne(draw, camera); }
      }
    },
    /** Has every shader of these draws built, off the main thread where the browser can, before a frame needs them.
     *  Resolves when they are ready (at once where the browser cannot say). Errors are reported when first drawn. */
    compile(draws) {
      if (gl.isContextLost()) return Promise.resolve();
      const building = draws.map((d) => { if (d._made !== made) { d._program = programFor(d); d._cells = null; d._made = made; } return d._program; });
      if (!parallel) return Promise.resolve();
      return new Promise((resolve) => {
        const from = made;
        const look = () => { if (from !== made || gl.isContextLost() || building.every(finished)) resolve(); else setTimeout(look, 10); };
        look();
      });
    },
    /** The frame as data: every draw in the order it is drawn, what it is made of, and whether its shaders built.
     *  For tests, tools and anyone who cannot look at the picture. Builds what has not been built yet. */
    describe(draws) {
      const lost = gl.isContextLost();
      return {
        size: [pixelWidth, pixelHeight], lost, programs: programs.size, calls: stats.calls, triangles: stats.triangles,
        draws: inOrder(draws).map((d) => {
          let p = null;
          if (!lost) { if (d._made !== made) { d._program = programFor(d); d._cells = null; d._made = made; } p = d._program; if (!p.checked) check(p); }
          const g = d.geometry;
          return {
            name: d.name, order: d.order, visible: d.visible, built: p ? p.ok : null,
            depth: d.depth, blend: d.blend, stencil: d.stencil, coverage: d.coverage, colour: d.colour, behind: !!d.behind, twoSided: d.twoSided,
            geometry: { mode: g.mode, attributes: Object.fromEntries(Object.entries(g.attributes).map(([k, b]) => [k, `${b.count} x ${b.size}${b.instanced ? ' an instance' : ''}`])), indices: g.index ? g.index.array.length : 0, instances: g.instances, ranges: g.ranges ? g.ranges.length : null },
            reads: p ? p.names.slice() : [], given: Object.keys(d.uniforms).length,
          };
        }),
        problems: problems.slice(),
      };
    },
    /**
     * What each draw of a frame costs the card. Draws the list `frames` times (and once before, uncounted, so that
     * nothing is being built or handed over), with a clock round every draw, and resolves to
     *   { timer, frames, total, draws: [{ name, order, ms, share }] }       ms: a frame's worth, the middle of the frames
     * `timer` says how it was timed: 'gpu' where the browser lets the card time itself
     * (EXT_disjoint_timer_query_webgl2: the card's own time, to about a tenth of a millisecond), else 'wait': the
     * time until the card says it has finished the draw, which is coarser and counts the asking. A draw that costs
     * too little to see is best asked about at a larger size (resize first). The copy a draw's `behind` asks for is
     * counted as that draw's. Nothing else may draw meanwhile.
     */
    profile(draws, options = {}, frames = 8) {
      if (gl.isContextLost()) return Promise.resolve(null);
      const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), pixel = new Uint8Array(4);
      const times = new Map(), waiting = [];
      const add = (draw, ms) => { if (!times.has(draw)) times.set(draw, []); times.get(draw).push(ms); };
      const drain = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      const clocked = ext
        ? (draw, camera, copy) => { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); if (copy) copy(); drawOne(draw, camera); gl.endQuery(ext.TIME_ELAPSED_EXT); waiting.push([draw, q]); }
        : (draw, camera, copy) => { drain(); const t = performance.now(); if (copy) copy(); drawOne(draw, camera); drain(); add(draw, performance.now() - t); };
      api.render(draws, options);
      if (ext) gl.getParameter(ext.GPU_DISJOINT_EXT);      // (asking clears it)
      probe = clocked;
      try { for (let f = 0; f < frames; f++) api.render(draws, options); } finally { probe = null; }
      const report = () => {
        const middle = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
        const rows = inOrder(draws).filter((d) => times.has(d)).map((d) => ({ name: d.name, order: d.order, ms: middle(times.get(d)) }));
        const total = rows.reduce((sum, r) => sum + r.ms, 0);
        for (const r of rows) r.share = total > 0 ? r.ms / total : 0;
        return { timer: ext ? 'gpu' : 'wait', frames, total, draws: rows };
      };
      if (!ext) return Promise.resolve(report());
      return new Promise((resolve) => {
        const from = made;
        const look = () => {
          if (from !== made || gl.isContextLost()) { resolve(report()); return; }
          const torn = gl.getParameter(ext.GPU_DISJOINT_EXT);     // the card was interrupted: what it timed meanwhile is worthless
          while (waiting.length && gl.getQueryParameter(waiting[0][1], gl.QUERY_RESULT_AVAILABLE)) {
            const [draw, q] = waiting.shift();
            if (!torn) add(draw, gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
            gl.deleteQuery(q);
          }
          if (waiting.length) setTimeout(look, 4); else resolve(report());
        };
        look();
      });
    },
    /** Test hooks: have the browser take the context away, and give it back. */
    lose() { loser?.loseContext(); },
    restore() { loser?.restoreContext(); },
    /** (What a disposed thing held is given back to the card.) */
    forget(thing) {
      if (thing._made !== made || gl.isContextLost()) { thing._made = 0; return; }
      if (thing instanceof Buffer) gl.deleteBuffer(thing._handle);
      else if (thing instanceof Texture) { gl.deleteTexture(thing._handle); for (let k = 0; k < now.units.length; k++) if (now.units[k] === thing._handle) now.units[k] = undefined; }
      else if (thing instanceof Target) { gl.deleteFramebuffer(thing._handle); if (thing._depth) gl.deleteRenderbuffer(thing._depth); thing._depth = null; }
      else if (thing instanceof Geometry) { for (const a of thing._arrays.values()) gl.deleteVertexArray(a.handle); thing._arrays.clear(); now.array = null; }
      thing._made = 0; thing._handle = null;
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost, false);
      canvas.removeEventListener('webglcontextrestored', onRestored, false);
      if (!gl.isContextLost()) for (const p of programs.values()) gl.deleteProgram(p.handle);
      programs.clear();
    },
  };
  return api;
}
const NO_CAMERA = { projection: new Mat4(), view: new Mat4() };
