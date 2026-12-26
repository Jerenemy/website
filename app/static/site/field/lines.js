// Thin closed outlines by the hundred, drawn on the graphics card in one call: what /me's two live drawings are made of.
// A 2D canvas strokes each outline on the page's own thread, which held up the first scroll.
const VERTEX = `#version 300 es
in vec4 ends; in vec3 look; uniform vec2 size; uniform float dpr;
out vec2 at; flat out float far, half_, alpha, tone;
void main() {
  vec2 a = ends.xy * dpr, b = ends.zw * dpr, along = b - a; far = length(along); along = far > 0.001 ? along / far : vec2(1, 0);
  half_ = look.x * dpr * 0.5; alpha = look.y; tone = look.z;
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1); float pad = half_ + 1.0;
  at = vec2(mix(-pad, far + pad, corner.x), mix(-pad, pad, corner.y));
  vec2 p = a + along * at.x + vec2(-along.y, along.x) * at.y;
  gl_Position = vec4(p / size * vec2(2, -2) + vec2(-1, 1), 0, 1);
}`;
// Solid lines have round ends, which join them; see-through ones stop at the corner, where a join would show as a dot.
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; flat in float far, half_, alpha, tone; uniform vec3 tones[2]; out vec4 colour;
void main() {
  float past = max(max(-at.x, at.x - far), 0.0), d = alpha > 0.99 ? length(vec2(past, at.y)) : abs(at.y);
  float cover = max(0.0, min(d + 0.5, half_) - max(d - 0.5, -half_));
  if (alpha <= 0.99) cover *= clamp(1.0 - past, 0.0, 1.0);
  colour = vec4(tones[int(tone)], 1) * cover * alpha;
}`;

const known = new Map(); let dab;
/** Any CSS colour as three numbers from 0 to 1. */
function rgb(css) {
  if (!known.has(css)) {
    dab ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    dab.fillStyle = css; dab.fillRect(0, 0, 1, 1);
    known.set(css, [...dab.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255));
  }
  return known.get(css);
}

/** A pen for `canvas`, or null where there is no WebGL 2. Distances are CSS pixels; `lost` is called if the card drops it.
    Waits for the card to get ready without holding the page up. */
export async function linePen(canvas, lost) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(kind); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); }
  gl.bindAttribLocation(program, 0, 'ends'); gl.bindAttribLocation(program, 1, 'look');
  gl.linkProgram(program);
  const aside = gl.getExtension('KHR_parallel_shader_compile');
  while (aside && !gl.getProgramParameter(program, aside.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await new Promise((r) => setTimeout(r, 16));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const uniform = (name) => gl.getUniformLocation(program, name), size = uniform('size'), ratio = uniform('dpr'), tones = uniform('tones');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [i, n, from] of [[0, 4, 0], [1, 3, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, from); gl.vertexAttribDivisor(i, 1); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  canvas.addEventListener('webglcontextlost', lost);
  let data = new Float32Array(7 * 2048), n = 0, dpr = 1;
  return {
    size(w, h, to) { dpr = to; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); },
    /** An outline through `points` (x0, y0, x1, ...), `k` pixels to a unit, y up, about (x, y). tone: 0 the ink, 1 the accent. */
    outline(points, x, y, k, tone, alpha, width) {
      const last = points.length;
      if (n + 7 * last / 2 > data.length) { const more = new Float32Array(data.length * 2); more.set(data); data = more; }
      for (let i = 0, j = last - 2; i < last; j = i, i += 2) {
        data[n++] = x + points[j] * k; data[n++] = y - points[j + 1] * k; data[n++] = x + points[i] * k; data[n++] = y - points[i + 1] * k;
        data[n++] = width; data[n++] = alpha; data[n++] = tone;
      }
    },
    /** Shows what was outlined since the last time, in these two colours. */
    show({ ink, accent }) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (n) {
        gl.uniform2f(size, canvas.width, canvas.height); gl.uniform1f(ratio, dpr); gl.uniform3fv(tones, [...rgb(ink), ...rgb(accent)]);
        gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.STREAM_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n / 7);
      }
      n = 0;
    },
  };
}
