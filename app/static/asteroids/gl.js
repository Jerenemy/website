// Drawing: glowing lines and dark filled shapes in world units, on WebGL 2. Each line is one
// instanced quad whose shader measures the distance to the segment, so it is sharp at any screen
// density. The frame is drawn to a float texture, its bright parts are blurred through a chain of
// smaller ones (the glow), and the last pass bends it at shockwaves and splits its colours on a hit.
// createRenderer falls back to a plain 2D canvas (canvas2d.js) where WebGL 2 is missing.
import { createCanvas2D } from './canvas2d.js';

const MAX_LINES = 9000, LINE_FLOATS = 10, MAX_FILL = 6000, FILL_FLOATS = 6, WAVES = 4, BLURS = 5;

const QUAD = `#version 300 es
out vec2 uv;
void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0, 1); }`;

const LINE_VS = `#version 300 es
layout(location=0) in vec4 seg; layout(location=1) in vec2 size; layout(location=2) in vec4 color;
uniform vec4 view; uniform vec2 spin; uniform float px;
out vec2 p; flat out float len; flat out vec2 w; flat out vec4 c;
void main() {
  vec2 d = seg.zw - seg.xy; len = length(d); vec2 t = len > 1e-4 ? d / len : vec2(1, 0);
  float r = size.x * .5 + size.y + px;
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  p = vec2(mix(-r, len + r, k.x), mix(-r, r, k.y));
  vec2 q = seg.xy + t * p.x + vec2(-t.y, t.x) * p.y;
  q = q * view.xy + view.zw;
  q = vec2(q.x * spin.x - q.y * spin.y, q.x * spin.y + q.y * spin.x);
  gl_Position = vec4(q, 0, 1); w = size; c = color;
}`;
const LINE_FS = `#version 300 es
precision highp float;
in vec2 p; flat in float len; flat in vec2 w; flat in vec4 c; uniform float px; out vec4 o;
void main() {
  float d = length(vec2(p.x - clamp(p.x, 0., len), p.y)) - w.x * .5;
  float core = 1. - smoothstep(-px * .5, px * .75, d);
  float g = max(0., 1. - max(d, 0.) / max(w.y, 1e-3));
  vec3 hot = mix(c.rgb, vec3(1), .35 * core);
  o = vec4((hot * core + c.rgb * g * g * g * .22) * c.a, 0);
}`;
const FILL_VS = `#version 300 es
layout(location=0) in vec2 at; layout(location=1) in vec4 color;
uniform vec4 view; uniform vec2 spin; out vec4 c;
void main() { vec2 q = at * view.xy + view.zw; gl_Position = vec4(q.x * spin.x - q.y * spin.y, q.x * spin.y + q.y * spin.x, 0, 1); c = color; }`;
const FILL_FS = `#version 300 es
precision mediump float; in vec4 c; out vec4 o; void main() { o = vec4(c.rgb * c.a, c.a); }`;

const SKY_FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform float time, aspect; uniform vec3 a, b; uniform vec2 drift;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float s = 0., k = .5; for (int i = 0; i < 5; i++) { s += k * n(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; k *= .5; } return s; }
void main() {
  vec2 p = (uv - .5) * vec2(aspect, 1) * 2.2 + drift;
  float w = fbm(p + time * .012);
  float f = fbm(p * 1.3 + 2.4 * w + vec2(time * .008, -time * .01));
  float g = fbm(p * .8 - 1.7 * w + 7.);
  o = vec4(a * pow(f, 3.2) * .62 + b * pow(g, 4.) * .55, 1);
}`;
const COPY_FS = `#version 300 es
precision mediump float; in vec2 uv; out vec4 o; uniform sampler2D t; void main() { o = vec4(texture(t, uv).rgb, 1); }`;
const DOWN_FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float cut;
void main() {
  vec3 c = texture(t, uv + px * vec2(-1, -1)).rgb + texture(t, uv + px * vec2(1, -1)).rgb
         + texture(t, uv + px * vec2(-1, 1)).rgb + texture(t, uv + px).rgb;
  o = vec4(min(max(c * .25 - cut, 0.), vec3(12)), 1);
}`;
const UP_FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main() {
  vec3 c = texture(t, uv).rgb * 4.;
  c += (texture(t, uv + px * vec2(1, 0)).rgb + texture(t, uv - px * vec2(1, 0)).rgb + texture(t, uv + px * vec2(0, 1)).rgb + texture(t, uv - px * vec2(0, 1)).rgb) * 2.;
  c += texture(t, uv + px).rgb + texture(t, uv - px).rgb + texture(t, uv + px * vec2(1, -1)).rgb + texture(t, uv + px * vec2(-1, 1)).rgb;
  o = vec4(c / 16., 1);
}`;
const LAST_FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D scene, glow;
uniform vec4 waves[${WAVES}]; uniform float aspect, split, time, dim; uniform vec3 flash;
void main() {
  vec2 p = uv;
  for (int i = 0; i < ${WAVES}; i++) {                     // x, y, radius, strength; in screen heights
    vec2 d = (uv - waves[i].xy) * vec2(aspect, 1); float r = length(d), k = (r - waves[i].z) / .045;
    p -= (d / max(r, 1e-4)) / vec2(aspect, 1) * exp(-k * k) * waves[i].w;
  }
  vec2 e = uv - .5; vec2 s = e * split * (.4 + dot(e, e) * 2.);
  vec3 c = split < 1e-4 ? texture(scene, p).rgb
    : vec3(texture(scene, p + s).r, texture(scene, p).g, texture(scene, p - s).b);
  c += texture(glow, p).rgb * .85 + flash;
  c *= (1. - dot(e, e) * .75) * dim;
  c = 1. - exp(-c * 1.35);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(time) * 91., vec2(12.9898, 78.233))) * 43758.5453);
  o = vec4(c + (n - .5) * .014, 1);
}`;

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  return gl ? createGL(canvas, gl) : createCanvas2D(canvas);
}

function createGL(canvas, gl) {
  const hdr = !!gl.getExtension('EXT_color_buffer_float');
  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error('shader: ' + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(''));
    }
    const at = {};
    return { use: () => gl.useProgram(p), u: name => name in at ? at[name] : (at[name] = gl.getUniformLocation(p, name)) };
  };
  const line = program(LINE_VS, LINE_FS), fill = program(FILL_VS, FILL_FS), sky = program(QUAD, SKY_FS);
  const copy = program(QUAD, COPY_FS), down = program(QUAD, DOWN_FS), up = program(QUAD, UP_FS), last = program(QUAD, LAST_FS);

  const lines = new Float32Array(MAX_LINES * LINE_FLOATS), fills = new Float32Array(MAX_FILL * FILL_FLOATS);
  const buffer = (data, attributes, stride, divisor) => {
    const vao = gl.createVertexArray(), b = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    let offset = 0;
    attributes.forEach((n, i) => {
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(i, divisor); offset += n;
    });
    return { vao, b };
  };
  const lineBuffer = buffer(lines, [4, 2, 4], LINE_FLOATS, 1), fillBuffer = buffer(fills, [2, 4], FILL_FLOATS, 0);
  const none = gl.createVertexArray();

  const target = () => ({ tex: gl.createTexture(), fb: gl.createFramebuffer(), w: 0, h: 0 });
  const size = (t, w, h) => {
    t.w = Math.max(1, w | 0); t.h = Math.max(1, h | 0);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    if (hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, t.w, t.h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  };
  const scene = target(), air = target(), blurs = Array.from({ length: BLURS }, target);
  const into = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height); };
  const read = (t, unit = 0) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t.tex); };
  const quad = () => { gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  let W = 1, H = 1, nLines = 0, nFill = 0, worldLines = -1;
  const waveData = new Float32Array(WAVES * 4);

  return {
    kind: 'webgl2',
    // Width and height in device pixels; the world's size fills them.
    resize(w, h, worldW, worldH) {
      canvas.width = w; canvas.height = h; W = worldW; H = worldH;
      size(scene, w, h); size(air, w / 6, h / 6);
      blurs.forEach((t, i) => size(t, w >> (i + 1), h >> (i + 1)));
    },
    begin() { nLines = 0; nFill = 0; worldLines = -1; },
    line(x0, y0, x1, y1, width, glow, c, a) {
      if (nLines === MAX_LINES) return;
      const i = nLines++ * LINE_FLOATS;
      lines[i] = x0; lines[i + 1] = y0; lines[i + 2] = x1; lines[i + 3] = y1; lines[i + 4] = width; lines[i + 5] = glow;
      lines[i + 6] = c[0]; lines[i + 7] = c[1]; lines[i + 8] = c[2]; lines[i + 9] = a;
    },
    // A shape seen whole from its centre, as a fan: one colour in the middle, another at its edge.
    shape(cx, cy, pts, inner, outer, a) {
      for (let k = 0; k < pts.length; k += 2) {
        if (nFill + 3 > MAX_FILL) return;
        const n = (k + 2) % pts.length;
        for (const [x, y, c] of [[cx, cy, inner], [pts[k], pts[k + 1], outer], [pts[n], pts[n + 1], outer]]) {
          const i = nFill++ * FILL_FLOATS;
          fills[i] = x; fills[i + 1] = y; fills[i + 2] = c[0]; fills[i + 3] = c[1]; fills[i + 4] = c[2]; fills[i + 5] = a;
        }
      }
    },
    hud() { worldLines = nLines; },        // lines after this don't shake with the camera
    end(o) {
      if (gl.isContextLost()) return;
      if (worldLines < 0) worldLines = nLines;
      const px = H / canvas.height, aspect = W / H;
      gl.disable(gl.BLEND);
      into(air); sky.use();
      gl.uniform1f(sky.u('time'), o.time); gl.uniform1f(sky.u('aspect'), aspect);
      gl.uniform3fv(sky.u('a'), o.sky[0]); gl.uniform3fv(sky.u('b'), o.sky[1]); gl.uniform2f(sky.u('drift'), o.drift[0], o.drift[1]);
      quad();
      into(scene); copy.use(); read(air); quad();

      gl.enable(gl.BLEND);
      const view = (p, shake) => {
        const z = shake ? o.zoom : 1;
        gl.uniform4f(p.u('view'), 2 * z / W, -2 * z / H, -z + (shake ? o.shake[0] * 2 / W : 0), z - (shake ? o.shake[1] * 2 / H : 0));
        gl.uniform2f(p.u('spin'), Math.cos(shake ? o.shake[2] : 0), Math.sin(shake ? o.shake[2] : 0));
      };
      if (nFill) {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        fill.use(); view(fill, true); gl.bindVertexArray(fillBuffer.vao); gl.bindBuffer(gl.ARRAY_BUFFER, fillBuffer.b);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, fills, 0, nFill * FILL_FLOATS);
        gl.drawArrays(gl.TRIANGLES, 0, nFill);
      }
      gl.blendFunc(gl.ONE, gl.ONE);
      line.use(); gl.uniform1f(line.u('px'), px);
      gl.bindVertexArray(lineBuffer.vao); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer.b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lines, 0, nLines * LINE_FLOATS);
      const run = (from, count) => {
        if (!count) return;
        [[4, 0], [2, 4], [4, 6]].forEach(([n, at], i) => gl.vertexAttribPointer(i, n, gl.FLOAT, false, LINE_FLOATS * 4, (from * LINE_FLOATS + at) * 4));
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      };
      view(line, true); run(0, worldLines);
      view(line, false); run(worldLines, nLines - worldLines);

      gl.disable(gl.BLEND); down.use();
      let from = scene;
      blurs.forEach((t, i) => {
        into(t); read(from); gl.uniform2f(down.u('px'), 0.5 / t.w, 0.5 / t.h); gl.uniform1f(down.u('cut'), i ? 0 : 0.1); quad(); from = t;
      });
      gl.enable(gl.BLEND); up.use();
      for (let i = BLURS - 1; i > 0; i--) {
        into(blurs[i - 1]); read(blurs[i]); gl.uniform2f(up.u('px'), 1 / blurs[i].w, 1 / blurs[i].h); quad();
      }
      gl.disable(gl.BLEND);

      into(null); last.use(); read(scene, 0); read(blurs[0], 1);
      gl.uniform1i(last.u('scene'), 0); gl.uniform1i(last.u('glow'), 1);
      waveData.fill(0);
      o.waves.slice(-WAVES).forEach((w, i) => waveData.set([w.x / W, 1 - w.y / H, w.r / H, w.k], i * 4));
      gl.uniform4fv(last.u('waves[0]'), waveData);
      gl.uniform1f(last.u('aspect'), aspect); gl.uniform1f(last.u('split'), o.split); gl.uniform1f(last.u('time'), o.time % 10);
      gl.uniform1f(last.u('dim'), o.dim); gl.uniform3fv(last.u('flash'), o.flash);
      quad();
    },
  };
}
