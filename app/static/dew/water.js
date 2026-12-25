// The app's water (Dew/Design/Water.metal) in WebGL 2: clear water standing at the foot of a picture.
// One hidden GL canvas draws every picture in turn, and each .water keeps the result in a 2D canvas of its own.

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1), 0, 1); }`

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec2 size;      // of the box, in CSS pixels
uniform vec4 cover;     // the part of the picture the box shows: origin, extent
uniform float scale, level, time, swell, fog, dry;
out vec4 color;

vec3 at(vec2 p) {
  vec3 c = texture(picture, cover.xy + p / size * cover.zw).rgb;
  vec3 faded = mix(vec3(dot(c, vec3(0.213, 0.715, 0.072))), c, 0.38) * vec3(1.0, 0.955, 0.87);
  return mix(c, faded, dry);
}
vec2 scatter(vec2 cell) {
  vec2 k = vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)));
  return fract(sin(k) * 43758.5453);
}
// Breath on the inside of the glass: soft and pale, with a few clear drops in it.
vec3 misted(vec2 p, float height) {
  vec3 clear = at(p), soft = clear;
  float start = scatter(p).x * 6.2832;
  for (int i = 0; i < 24; i++) {
    float turn = start + float(i) * 2.39996, far = 13.0 * sqrt((float(i) + 0.5) / 24.0);
    soft += at(clamp(p + vec2(cos(turn), sin(turn)) * far, vec2(1), size - 1.0));
  }
  soft /= 25.0;
  float thick = fog * (0.55 + 0.45 * exp(-height / (size.y * 0.16)));
  vec3 mist = mix(clear, mix(soft, vec3(0.90, 0.95, 0.95), 0.42), thick);
  vec2 cell = floor(p / 30.0), inside = p - cell * 30.0, r = scatter(cell);
  if (r.x < 0.30) {
    float radius = 1.6 + 2.6 * r.y;
    vec2 from = inside - (8.0 + 14.0 * scatter(cell + 7.0));
    from.y *= 0.86;
    vec3 drop = at(clamp(p - from * 0.6, vec2(1), size - 1.0));
    drop = mix(drop, mist, 0.35) + 0.12 * smoothstep(0.1, 0.75, 0.85 - length(from / radius + vec2(0.35, 0.4)));
    mist = mix(mist, drop, fog * (1.0 - smoothstep(0.82, 1.05, length(from) / radius)));
  }
  return mist;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  float deep = size.y * level;
  color.a = 1.0;
  if (deep < 0.5) { color.rgb = at(p); return; }
  float u = p.x / size.x;
  // Three slow waves that never line up.
  float wave = (sin(u * 5.1 + time * 1.1) * 0.55 + sin(u * 9.7 - time * 0.8 + 1.3) * 0.3 + sin(u * 17.0 + time * 1.7) * 0.15) * swell;
  // Water climbs a little where it meets the glass.
  float climb = 5.0 * exp(-min(p.x, size.x - p.x) / 7.0);
  float depth = p.y - (size.y - deep + wave - climb);
  if (depth < 0.0) {
    vec3 above = fog > 0.001 ? misted(p, -depth) : at(p);
    color.rgb = above * (1.0 - 0.10 * exp(depth / 2.5));
    return;
  }
  // Refraction: a sideways sway, and everything looks a little nearer than it is.
  float fade = smoothstep(0.0, 26.0, depth);
  vec2 bend = vec2(sin(depth * 0.045 + time * 0.9) * 3.2 + sin(depth * 0.11 - time * 1.3 + u * 6.0) * 1.3, -min(depth * 0.10, 16.0));
  vec3 c = at(clamp(p + bend * (0.35 + 0.65 * fade), vec2(1), size - 1.0));
  // Deeper is cooler and a touch darker.
  float d = clamp(depth / max(deep, 1.0), 0.0, 1.0);
  c = mix(c, c * vec3(0.80, 0.93, 0.95), 0.45 + 0.4 * d);
  c += vec3(0.030, 0.050, 0.052) * (1.0 - d);
  c = mix(c, vec3(0.56, 0.80, 0.82), 0.15 + 0.13 * d);
  // Water that's stood too long is greener and less clear.
  c = mix(c, vec3(0.44, 0.62, 0.56), fog * (0.12 + 0.16 * d));
  // Light moving through it.
  float ray = sin(p.x * 0.050 + depth * 0.030 + time * 0.5) * sin(p.x * 0.021 - depth * 0.017 - time * 0.35);
  c += 0.05 * clamp(ray, 0.0, 1.0) * (1.0 - d) * fade;
  // The surface: a bright hairline, with a soft band beneath it.
  float line = smoothstep(0.0, 0.7, depth) * (1.0 - smoothstep(0.9, 2.2, depth));
  color.rgb = mix(c, vec3(1), line * 0.62 + exp(-depth / 9.0) * 0.16);
}`

const NAMES = ['size', 'cover', 'scale', 'level', 'time', 'swell', 'fog', 'dry']
const still = matchMedia('(prefers-reduced-motion: reduce)')
const ease = t => 1 - (1 - t) ** 3

let gl, at, surface
const pools = new Set()

function setUp() {
  surface = document.createElement('canvas')
  gl = surface.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) return false
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(program)); return false }
  gl.useProgram(program)
  at = Object.fromEntries(NAMES.map(name => [name, gl.getUniformLocation(program, name)]))
  return true
}

const works = setUp()
if (works) surface.addEventListener('webglcontextlost', () => {
  // The pictures underneath and the stylesheet's plain tint take over.
  for (const pool of pools) { pool.canvas.remove(); pool.box.classList.remove('is-drawn') }
  pools.clear()
})

/** The water on one .water element. `to()` changes how much there is. */
export class Pool {
  constructor(box) {
    this.box = box
    this.img = box.querySelector('img')
    this.reach = Number(box.dataset.reach ?? 0.42)
    this.fog = Number(box.dataset.fog ?? 0)
    this.dry = box.classList.contains('is-dry') ? 1 : 0
    this.moving = 'moving' in box.dataset
    this.level = Number(box.dataset.level) * this.reach
    if (!works) return
    this.canvas = document.createElement('canvas')
    this.canvas.setAttribute('aria-hidden', 'true')
    this.paint = this.canvas.getContext('2d', { alpha: false })
    this.img.after(this.canvas)
    pools.add(this)
    new ResizeObserver(() => { this.stale = true; wake() }).observe(box)
    new IntersectionObserver(([entry]) => { this.near = entry.isIntersecting; wake() }, { rootMargin: '120px' }).observe(box)
    this.img.addEventListener('load', () => this.load())
    if (this.img.complete) this.load()
  }

  async load() {
    if (!this.img.naturalWidth) return
    await this.img.decode().catch(() => {})
    this.texture ??= gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    this.shape = [this.img.naturalWidth, this.img.naturalHeight]
    this.stale = true
    wake()
  }

  /** `level` runs from 0 (dry) to 1 (just watered). `seconds` is how long the water takes to get there. */
  to(level, { dry = 0, seconds = 0 } = {}) {
    const goal = { level: level * this.reach, dry }
    this.box.style.setProperty('--level', goal.level)
    this.box.classList.toggle('is-dry', dry > 0)
    if (this.goal ? this.goal.level === goal.level && this.goal.dry === dry : this.level === goal.level && this.dry === dry) return
    this.goal = goal
    this.from = { level: this.level, dry: this.dry }
    this.began = performance.now()
    this.lasts = still.matches ? 0 : seconds * 1000
    this.stale = true
    wake()
  }

  step(now) {
    if (this.goal) {
      const t = this.lasts ? Math.min((now - this.began) / this.lasts, 1) : 1
      this.level = this.from.level + (this.goal.level - this.from.level) * ease(t)
      this.dry = this.from.dry + (this.goal.dry - this.from.dry) * ease(t)
      if (t === 1) this.goal = null
      this.stale = true
    }
    const flows = this.moving && !still.matches && this.level > 0
    if (!this.near || !this.texture) return false
    if (this.stale || flows) this.draw(flows ? now / 1000 : 2, flows ? 4 : 2.5)
    return flows || Boolean(this.goal)
  }

  draw(time, swell) {
    const { clientWidth: w, clientHeight: h } = this.box
    if (!w || !h) return
    this.stale = false
    // A full window at three pixels a point is more than anyone can see through water.
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h)))
    const wide = Math.round(w * scale), tall = Math.round(h * scale)
    if (surface.width < wide || surface.height < tall) {
      surface.width = Math.max(surface.width, wide)
      surface.height = Math.max(surface.height, tall)
    }
    if (this.canvas.width !== wide || this.canvas.height !== tall) { this.canvas.width = wide; this.canvas.height = tall }
    // What object-fit: cover shows, at the image's own object-position.
    const [pw, ph] = this.shape, fit = Math.max(w / pw, h / ph)
    const extent = [w / (pw * fit), h / (ph * fit)]
    const [x, y] = getComputedStyle(this.img).objectPosition.split(' ').map(v => parseFloat(v) / 100)
    gl.viewport(0, 0, wide, tall)
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.uniform2f(at.size, w, h)
    gl.uniform4f(at.cover, (1 - extent[0]) * x, (1 - extent[1]) * y, ...extent)
    for (const [name, value] of Object.entries({ scale, level: this.level, time, swell, fog: this.fog, dry: this.dry })) gl.uniform1f(at[name], value)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.paint.drawImage(surface, 0, surface.height - tall, wide, tall, 0, 0, wide, tall)
    this.box.classList.add('is-drawn')
  }
}

let frame = 0
function wake() { frame ||= requestAnimationFrame(tick) }
function tick(now) {
  frame = 0
  let again = false
  for (const pool of pools) again = pool.step(now) || again
  if (again) wake()
}
still.addEventListener('change', () => { for (const pool of pools) pool.stale = true; wake() })
