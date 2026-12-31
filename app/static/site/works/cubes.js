// How /apps' cubes look: a superellipsoid with the app's icon on all sides, its drawing raised, under a coat of clear
// lacquer that reflects a room (or, for the homepage's gallery of themes, with three pictures: front, right and top). Plain WebGL 2, and the room is six lines of arithmetic in the shader, not a picture of
// one: a phone has nothing to download but the icons, and little to work out for each pixel. bodies.js moves them.
// One unit is one CSS pixel; x right, y up, z to the reader.
export const N = 5.5;                   // the cube's roundness: |x|^N + |y|^N + |z|^N = 1
const SLOPE = Math.tan(8 * Math.PI / 180);   // a long lens, so that a cube at the edge is hardly seen from the side

/** The cube: faces that swell and edges that have no beginning. Its points and its normals, and the triangles. */
function pillow(cells, N) {
  const at = [], index = [], bend = (k) => Math.tan((k / cells * 2 - 1) * 0.76) / Math.tan(0.76);   // more cells where it curves
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const from = at.length / 6;
    for (let i = 0; i <= cells; i++) for (let j = 0; j <= cells; j++) {
      const v = [0, 0, 0]; v[axis] = side; v[(axis + 1) % 3] = bend(i) * side; v[(axis + 2) % 3] = bend(j);
      const k = v.reduce((s, c) => s + Math.abs(c) ** N, 0) ** (-1 / N), p = v.map((c) => c * k), n = p.map((c) => Math.sign(c) * Math.abs(c) ** (N - 1)), l = Math.hypot(...n);
      at.push(...p, ...n.map((c) => c / l));
      if (i < cells && j < cells) { const a = from + i * (cells + 1) + j, b = a + cells + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
    }
  }
  return { at: new Float32Array(at), index: new Uint16Array(index) };
}

// The room: walls, a floor, a wide window overhead, a strip at each side and a pale card behind the reader, each
// [axis, how far along it, its middle and half its size on the other two, how bright on a light page, on a dark one].
const WALL = [0.62, 0.4], FLOOR = [0.3, 0.12];
const PANES = [[1, 9, [3, -1], [2.5, 4.5], 5, 6], [0, -9.4, [2.5, 3], [4.5, 1.1], 3.4, 5], [0, 9.4, [1, 1], [5.5, 0.6], 2.2, 3], [2, 9.6, [0, 2], [6, 4], 0.95, 0.8]];
const f = (v) => v.toFixed(4), PLANE = ['yz', 'zx', 'xy'];
const ROOM = (dark) => `
float pane(vec2 at, vec2 mid, vec2 half_, float soft) { vec2 d = abs(at - mid) - half_; vec2 c = 1.0 - smoothstep(-soft, soft, d); return c.x * c.y; }
/** What is seen that way, through a surface so rough. */
float room(vec3 r, float rough) {
  float light = mix(${f(FLOOR[dark])}, ${f(WALL[dark])}, smoothstep(-0.68 - rough * 0.4, -0.66 + rough, r.y)), d;
  ${PANES.map(([axis, far, mid, half, ...v]) => { const a = 'xyz'[axis]; return `if (r.${a} * ${f(Math.sign(far))} > 0.02) { d = ${f(far)} / r.${a}; light = mix(light, ${f(v[dark])}, pane(r.${PLANE[axis]} * d, vec2(${mid.map(f)}), vec2(${half.map(f)}), 0.12 + rough * 1.1 * d) * smoothstep(0.02, 0.12, r.${a} * ${f(Math.sign(far))})); }`; }).join('\n  ')}
  return light;
}`;
/** What the room sheds on a surface from everywhere at once: its mean, and how that leans in x, y and z. */
function shed(dark) {
  const sum = [0, 0, 0, 0], count = 4000;
  for (let i = 0; i < count; i++) {
    const y = 1 - 2 * (i + 0.5) / count, s = Math.sqrt(1 - y * y), a = i * 2.39996, r = [s * Math.cos(a), y, s * Math.sin(a)];
    let v = r[1] < -0.68 ? FLOOR[dark] : WALL[dark];
    for (const [axis, far, mid, half, ...lit] of PANES) { const d = far / r[axis]; if (d > 0 && [1, 2].every((k) => Math.abs(r[(axis + k) % 3] * d - mid[k - 1]) < half[k - 1])) v = lit[dark]; }
    sum[0] += v / count; for (let k = 0; k < 3; k++) sum[k + 1] += 2 * v * r[k] / count;
  }
  return sum;
}

const CUBE = `#version 300 es
in vec3 at, normal; uniform mat3 shape, lean; uniform vec3 place; uniform vec3 lens;   // half the canvas, and how far off the eye is
out vec3 vAt, vOut, vNormal, vEye;
void main() {
  vec3 p = shape * at + place; float w = lens.z - p.z;
  vAt = at; vOut = normal; vNormal = lean * normal; vEye = vec3(-p.xy, w);
  gl_Position = vec4(p.xy / lens.xy * lens.z, 1.5 * w - 0.75 * lens.z, w);
}`;
// The icon is laid on from all six sides, each fading into the next round the edges, and its drawing stands off the face.
const SKIN = (dark, sides) => `#version 300 es
precision highp float;
in vec3 vAt, vOut, vNormal, vEye; out vec4 colour;
uniform sampler2D icon, relief; uniform mat3 spin; uniform float wrap, lit, round;      // round: 0, the front picture alone; 1, all six
uniform vec4 look, shed; uniform float glow;       // look: how far the drawing is raised, roughness, lacquer and its roughness
const vec3 LAMP = vec3(-0.2936, 0.6458, 0.7045);
${ROOM(dark)}
${sides > 1 ? 'vec2 face(vec2 p, float k) { p = clamp(p * wrap + 0.5, 0.008, 0.992); return vec2((p.x + k) / 3.0, p.y); }' : 'vec2 face(vec2 p) { return clamp(p * wrap + 0.5, 0.004, 0.996); }'}
vec2 bend(vec2 s) { s = s * 2.0 - 1.0; return s * abs(s) * 26.0; }
vec2 reach(float rough, float nv) { vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04); float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; return vec2(-1.04, 1.04) * a + r.zw; }
float glint(vec3 n, vec3 eye, float rough) {         // the lamp, in the surface
  vec3 h = normalize(LAMP + eye); float a = rough * rough, a2 = a * a, nh = max(dot(n, h), 0.0), nl = max(dot(n, LAMP), 0.0), nv = max(dot(n, eye), 0.001), d = nh * nh * (a2 - 1.0) + 1.0;
  float v = 0.5 / max(nl * sqrt(a2 + (1.0 - a2) * nv * nv) + nv * sqrt(a2 + (1.0 - a2) * nl * nl), 1e-4);
  return nl * v * a2 / (3.14159 * d * d) * (0.04 + 0.96 * pow(1.0 - max(dot(eye, h), 0.0), 5.0));
}
vec3 film(vec3 c) {                                  // Khronos PBR neutral: colours stay what they are, only the brightest give way
  float x = min(c.r, min(c.g, c.b)); c -= x < 0.08 ? x - 6.25 * x * x : 0.04;
  float peak = max(c.r, max(c.g, c.b)); if (peak < 0.76) return c;
  float low = 1.0 - 0.0576 / (peak - 0.52); c *= low / peak; return mix(vec3(low), c, 1.0 / (0.15 * (peak - low) + 1.0));
}
vec3 shown(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(0.41667)) - 0.055, step(0.0031308, c)); }
void main() {
  vec3 o = normalize(vOut), w = pow(abs(o), vec3(7.0)), s = sign(o); w /= w.x + w.y + w.z; w = mix(vec3(0.0, 0.0, 1.0), w, round);
  vec2 x = face(vec2(-vAt.z * s.x, vAt.y)${sides > 1 ? ', 1.0' : ''}), y = face(vec2(vAt.x, -vAt.z * s.y)${sides > 1 ? ', 2.0' : ''}), z = face(vec2(vAt.x * s.z, vAt.y)${sides > 1 ? ', 0.0' : ''});
  vec3 paint = texture(icon, x).rgb * w.x + texture(icon, y).rgb * w.y + texture(icon, z).rgb * w.z;
  vec2 a = bend(texture(relief, x).rg) * w.x, b = bend(texture(relief, y).rg) * w.y, c = bend(texture(relief, z).rg) * w.z;
  vec3 up = vec3(b.x + c.x * s.z, a.y + c.y, -a.x * s.x - b.y * s.y);

  vec3 eye = normalize(vEye), n = normalize(vNormal); float facing = dot(n, eye);
  n = normalize(n + eye * max(0.0, 0.16 - facing));   // never past the outline: its reflections would break up
  vec3 coat = n; n = normalize(n - spin * (up - o * dot(up, o)) * look.x * smoothstep(0.05, 0.3, facing)); coat = normalize(mix(coat, n, 0.7));

  float nv = clamp(dot(n, eye), 0.0, 1.0), cv = clamp(dot(coat, eye), 0.0, 1.0); vec2 r = reach(look.y, nv), q = reach(look.w, cv);
  float gloss = 0.04 * r.x + r.y, lamp = ${dark ? '0.9' : '0.75'};
  vec3 c0 = paint * ((1.0 - gloss) * max(0.0, shed.x + dot(shed.yzw, n)) + lamp * 0.31831 * max(dot(n, LAMP), 0.0));
  c0 += gloss * room(reflect(-eye, n), look.y) + lamp * glint(n, eye, look.y) + paint * paint * glow;
  float over = look.z * (0.04 + 0.96 * pow(1.0 - cv, 5.0));
  c0 = c0 * (1.0 - over) + look.z * ((0.04 * q.x + q.y) * room(reflect(-eye, coat), look.w) + lamp * glint(coat, eye, max(look.w, 0.0525)));
  colour = vec4(mix(shown(paint), shown(film(c0)), lit), 1.0);
}`;
const PATCH = `#version 300 es
in vec2 at; uniform vec3 place, lens; uniform float wide; out vec2 p;
void main() { p = at; float w = lens.z - place.z; gl_Position = vec4((place.xy + at * wide) / lens.xy * lens.z, 0.0, w); }`;
// Its shadow on the page, or on a dark page the light it throws there, in the icon's own colour.
const SHADE = `#version 300 es
precision mediump float; in vec2 p; uniform vec4 tint; out vec4 colour;
void main() { vec2 q = abs(p); float s = 1.0 - smoothstep(0.08, 1.0, pow(pow(q.x, 2.6) + pow(q.y, 2.6), 0.3846)); colour = vec4(tint.rgb, 1.0) * s * s * tint.a; }`;

/** The drawing of the cubes on `canvas`, or null where it cannot be had. Waits for the card without holding the page up.
 *  @param n how square they are  @param sides 1: the icon on every side; 3: a picture of three faces in a row (front, right, top) */
export async function cubeDrawer(canvas, { light, cells, n = N, sides = 1 }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const aside = gl.getExtension('KHR_parallel_shader_compile'), sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  const programs = [[CUBE, SKIN(light ? 0 : 1, sides)], [PATCH, SHADE]].map((sources) => {
    const p = gl.createProgram();
    sources.forEach((source, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'at'); gl.linkProgram(p); return p;
  });
  for (const p of programs) {
    while (aside && !gl.isContextLost() && !gl.getProgramParameter(p, aside.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 8));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error('cubes:', ...gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))); return null; }
  }
  const [cube, patch] = programs.map((p) => { const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); } return { p, u }; });
  const solid = pillow(cells, n), bodies = [gl.createVertexArray(), gl.createVertexArray()];
  gl.bindVertexArray(bodies[0]); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, solid.at, gl.STATIC_DRAW);
  for (const [i, from] of [[0, 0], [gl.getAttribLocation(cube.p, 'normal'), 12]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, from); }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, solid.index, gl.STATIC_DRAW);
  gl.bindVertexArray(bodies[1]); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(cube.p); gl.uniform1i(cube.u.icon, 0); gl.uniform1i(cube.u.relief, 1); gl.uniform4fv(cube.u.shed, shed(light ? 0 : 1));

  const spin = new Float32Array(9), shape = new Float32Array(9), lean = new Float32Array(9);
  let lens = [1, 1, 1];
  return {
    /** Puts a picture on the card: the icon's colours, or the slopes of its drawing, which are numbers and not colours. */
    picture(image, isColour) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, isColour ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, isColour ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    },
    /** Returns how far off the eye is. */
    size(w, h, dpr) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); lens = [w / 2, h / 2, h / 2 / SLOPE]; return lens[2]; },
    /** `all`: { at, q, half, deep (0 flat, 1 a cube), lit, round, wrap, axis, dent, look, glow, icon, relief, shade: { x, y, z, wide, tint } } */
    draw(all) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(patch.p); gl.bindVertexArray(bodies[1]); gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.uniform3fv(patch.u.lens, lens);
      for (const { shade: s } of all) { gl.uniform3f(patch.u.place, s.x, s.y, s.z); gl.uniform1f(patch.u.wide, s.wide); gl.uniform4fv(patch.u.tint, s.tint); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.useProgram(cube.p); gl.bindVertexArray(bodies[0]); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.uniform3fv(cube.u.lens, lens);
      for (const c of all) {
        // A dent presses it along one axis and swells it across the other two; `lean` is what that does to a normal.
        const u = [c.axis.x, c.axis.y, c.axis.z], across = 1 - c.dent * 0.45, k = c.dent * 1.45, back = k / (across + k), size = [c.half, c.half, c.half * c.deep], thin = [1, 1, 1 / c.deep];
        c.q.matrix(spin);
        for (let j = 0; j < 3; j++) { const m = j * 3, d = u[0] * spin[m] + u[1] * spin[m + 1] + u[2] * spin[m + 2]; for (let i = 0; i < 3; i++) { shape[m + i] = (across * spin[m + i] + k * d * u[i]) * size[j]; lean[m + i] = (spin[m + i] - back * d * u[i]) * thin[j]; } }
        gl.uniformMatrix3fv(cube.u.spin, false, spin); gl.uniformMatrix3fv(cube.u.shape, false, shape); gl.uniformMatrix3fv(cube.u.lean, false, lean);
        gl.uniform3f(cube.u.place, c.at.x, c.at.y, c.at.z); gl.uniform1f(cube.u.wrap, c.wrap); gl.uniform1f(cube.u.lit, c.lit); gl.uniform1f(cube.u.round, c.round); gl.uniform4fv(cube.u.look, c.look); gl.uniform1f(cube.u.glow, c.glow);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, c.relief); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.icon);
        gl.drawElements(gl.TRIANGLES, solid.index.length, gl.UNSIGNED_SHORT, 0);
      }
    },
  };
}
