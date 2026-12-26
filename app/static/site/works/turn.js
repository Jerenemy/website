// The little arithmetic a turning body needs: a vector and a quaternion. Every method changes its object and returns it.
export class V {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { return this.set(v.x, v.y, v.z); }
  clone() { return new V(this.x, this.y, this.z); }
  add(v, k = 1) { this.x += v.x * k; this.y += v.y * k; this.z += v.z * k; return this; }
  sub(v) { return this.add(v, -1); }
  times(k) { this.x *= k; this.y *= k; this.z *= k; return this; }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  get length() { return Math.hypot(this.x, this.y, this.z); }
  unit() { return this.times(1 / (this.length || 1)); }
  atMost(l) { const n = this.length; return n > l ? this.times(l / n) : this; }
  cross(v) { return this.set(this.y * v.z - this.z * v.y, this.z * v.x - this.x * v.z, this.x * v.y - this.y * v.x); }
  toward(v, k) { return this.set(this.x + (v.x - this.x) * k, this.y + (v.y - this.y) * k, this.z + (v.z - this.z) * k); }
  turn(q) {
    const { x, y, z } = this, a = 2 * (q.y * z - q.z * y), b = 2 * (q.z * x - q.x * z), c = 2 * (q.x * y - q.y * x);
    return this.set(x + q.w * a + q.y * c - q.z * b, y + q.w * b + q.z * a - q.x * c, z + q.w * c + q.x * b - q.y * a);
  }
}
export class Q {
  constructor() { this.set(0, 0, 0, 1); }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  copy(q) { return this.set(q.x, q.y, q.z, q.w); }
  clone() { return new Q().copy(this); }
  back() { return this.set(-this.x, -this.y, -this.z, this.w); }
  /** This turn first, then `a`. */
  then(a) { const b = this; return this.set(a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z); }
  about(axis, angle) { const s = Math.sin(angle / 2); return this.set(axis.x * s, axis.y * s, axis.z * s, Math.cos(angle / 2)); }
  /** Pitch, yaw and roll. */
  euler(x, y, z) {
    const a = Math.cos(x / 2), b = Math.cos(y / 2), c = Math.cos(z / 2), d = Math.sin(x / 2), e = Math.sin(y / 2), f = Math.sin(z / 2);
    return this.set(d * b * c + a * e * f, a * e * c - d * b * f, a * b * f + d * e * c, a * b * c - d * e * f);
  }
  unit() { const l = 1 / Math.hypot(this.x, this.y, this.z, this.w); return this.set(this.x * l, this.y * l, this.z * l, this.w * l); }
  /** As the nine numbers of a matrix, column by column. */
  matrix(m) {
    const { x, y, z, w } = this;
    m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y + z * w); m[2] = 2 * (x * z - y * w);
    m[3] = 2 * (x * y - z * w); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z + x * w);
    m[6] = 2 * (x * z + y * w); m[7] = 2 * (y * z - x * w); m[8] = 1 - 2 * (x * x + y * y);
    return m;
  }
}
