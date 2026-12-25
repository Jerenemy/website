// Draws a frame of folding.js with WebGL 2: Blau's own Metal shaders (Star.metal), translated.
// What each sheet soaks up is added together in a half-float buffer, so paper can be drawn in any order.
import { STRIDE } from './folding.js';

const HEAD = `#version 300 es
precision highp float; precision highp int;
#define saturate(x) clamp(x, 0.0, 1.0)
uniform vec4 uTop, uBottom; uniform vec2 uScale, uCentre, uSize; uniform float uPitch, uYaw, uGlow, uExposure, uDark;
vec2 turned(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(p.x * c + p.y * s, p.y * c - p.x * s); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
// A broad, frosted light behind the whole star. It never moves, so nothing slides across the paper but the paper itself.
const vec2 LAMP = vec2(-0.10, 0.16);
float lampDepth() { return mix(2.6, 1.35, uDark); }
vec3 lampColour() { return mix(vec3(1.0, 0.98, 0.95) * 1.22, vec3(1.0, 0.95, 0.87) * 2.55 * uExposure * mix(0.80, 1.0, uGlow), uDark); }
float lampOn(vec2 p, vec2 n) {
  float depth = lampDepth(); vec2 away = LAMP - p; float d2 = dot(away, away) + depth * depth;
  return max((depth - dot(n, away) * 1.5) / sqrt(d2), 0.06) * depth * depth / d2;
}
`;

const PAPER_VS = HEAD + `
layout(location=0) in vec4 aPos; layout(location=1) in vec4 aNormal; layout(location=2) in vec4 aEdge; layout(location=3) in vec3 aSheet;
layout(location=4) in vec4 iPlace; layout(location=5) in vec4 iTurn; layout(location=6) in vec4 iHand; layout(location=7) in vec4 iGap; layout(location=8) in vec4 iEdge;
layout(location=9) in vec4 iTint; layout(location=10) in vec4 iDip; layout(location=11) in vec4 iLaid; layout(location=12) in vec4 iPulp;
out vec4 vNormal; out vec4 vSheet; out vec4 vMore; flat out vec4 fTint; flat out vec4 fDip; flat out vec4 fLaid; flat out vec4 fPulp;
vec3 tilt(vec3 p) {
  p.xz = vec2(p.x * cos(uYaw) + p.z * sin(uYaw), p.z * cos(uYaw) - p.x * sin(uYaw));
  return vec3(p.x, p.y * cos(uPitch) - p.z * sin(uPitch), p.y * sin(uPitch) + p.z * cos(uPitch));
}
vec3 posed(vec3 v) {
  v.xz = turned(v.xz, iTurn.y);
  v.yz = vec2(v.y * cos(iTurn.x) - v.z * sin(iTurn.x), v.y * sin(iTurn.x) + v.z * cos(iTurn.x));
  v.xy = turned(v.xy, iTurn.z);
  return v;
}
vec3 down(vec3 l, float scale) {
  l.x = l.x * iHand.z + l.y * iHand.w + 0.0022 * sin(l.y * 5.1 + iPulp.w) * smoothstep(0.0, 0.1, abs(l.x));
  vec3 q = posed(l * scale);
  q.y += iPlace.y; q.z += iTurn.w;
  q.xy = turned(q.xy, iPlace.x + iHand.x);
  q.y += iEdge.z;
  return tilt(q);
}
vec2 pixel(vec3 q) { return q.xy * uScale / max(1.0 - q.z / 4.5, 0.15) * uSize * 0.5; }
void main() {
  float cover = aPos.w, rim = floor(aSheet.z * 0.5 + 0.001), flap = aSheet.z - 2.0 * rim;
  vec3 leaf = aPos.xyz, along = aEdge.xyz; vec2 sheet = aSheet.xy;
  float scale = iPlace.z * iHand.y;
  if (rim > 0.0 && iEdge.x > 0.0 && cover < 0.5) {
    float far = length(leaf.xy * scale + vec2(0, iPlace.y));
    float under = iEdge.w > 0.5 ? 1.0 - smoothstep(-0.06, 0.02, leaf.x) : 1.0;
    vec3 past = along * (iEdge.x * under * (1.0 - smoothstep(iEdge.y * 0.72, iEdge.y, far)) * smoothstep(0.03, 0.15, far) / max(scale, 0.01));
    leaf += past; sheet += past.xy;
  }
  float up = saturate(leaf.y / max(iTint.w, 0.1));
  float open = leaf.x < 0.0 ? mix(iGap.x, iGap.y, up) : mix(iGap.z, iGap.w, up);
  leaf.x = mix(leaf.x, leaf.x * open, flap * (1.0 - smoothstep(0.012, 0.03, abs(leaf.x))));
  vec3 q = down(leaf, scale);
  float reach = length(along);
  if (reach > 0.0) {
    // Every edge fades over the same pixel and a bit, whatever the size of the star or the lean of the leaf.
    float pixels = length(pixel(down(leaf + along * 0.004, scale)) - pixel(q)) / 0.004 / reach, flat_ = scale * uScale.y * uSize.y * 0.5;
    q = down(leaf + along * (0.62 / max(pixels, flat_ * 0.2)), scale);
  }
  vec3 m = posed(aNormal.xyz);
  m.xy = turned(m.xy, iPlace.x) ;
  m.xy += 0.10 * vec2(sin(iPulp.w * 3.3), cos(iPulp.w * 4.7));
  m = tilt(m);
  float w = max(1.0 - q.z / 4.5, 0.15);
  gl_Position = vec4(q.xy * uScale + uCentre * w, 0.0, w);
  vec3 level = posed(vec3(0, 0, 1));
  level = tilt(vec3(turned(level.xy, iPlace.x), level.z));
  vNormal = vec4(m, mix(1.0, smoothstep(0.0, 0.55, length(q.xy)), smoothstep(0.35, 1.0, uGlow)));
  vSheet = vec4(sheet, q.xy);
  vMore = vec4(cover, aNormal.w, aEdge.w, iPlace.w * smoothstep(0.02, 0.13, abs(level.z)));
  fTint = iTint; fDip = iDip; fLaid = iLaid; fPulp = iPulp;
}`;

const PAPER_FS = HEAD + `
in vec4 vNormal; in vec4 vSheet; in vec4 vMore; flat in vec4 fTint; flat in vec4 fDip; flat in vec4 fLaid; flat in vec4 fPulp;
uniform sampler2D uPulp; out vec4 o;
void main() {
  if (vMore.y > 0.005) {
    // Paper is a touch thicker where it has been pressed over.
    float near = saturate(1.0 - vMore.z); near *= near;
    float wear = 0.35 + 0.65 * noise(vSheet.xy * 9.0 + fPulp.w);
    o = vec4(-log(max(fTint.rgb, 0.004)) * 0.055 * near * wear * vMore.y * vMore.w, 1.0);
    return;
  }
  vec3 n = normalize(vNormal.xyz); n *= n.z < 0.0 ? -1.0 : 1.0;
  float facing = max(n.z, 0.45);
  vec2 at = vSheet.xy;
  float far = smoothstep(0.12, 0.95, at.y / fTint.w);
  vec3 dye = log(max(fTint.rgb, 0.004));
  if (fDip.a > 0.5) dye = mix(dye, log(max(fDip.rgb, 0.004)), far);
  vec2 cut = at * 0.55, uv = vec2(cut.x * fLaid.x + cut.y * fLaid.y, cut.y * fLaid.x - cut.x * fLaid.y) + fLaid.zw;
  vec4 fibre = texture(uPulp, uv);
  float fibrous = fPulp.y, pulpy = mix(0.42, fibre.r, mix(0.22, 0.88, fibrous));
  float cloud = texture(uPulp, uv.yx * 0.21 + 0.31 * fract(fPulp.w * vec2(0.71, 0.43))).r - 0.45;
  pulpy = max(pulpy + cloud * fPulp.z, 0.05);
  float thickness = fPulp.x * (0.40 + 1.32 * pulpy) / facing * mix(0.60, 1.0, vNormal.w);
  vec3 t = mix(exp(dye * thickness), vec3(0.80, 0.77, 0.72), mix(0.03, 0.07, fibrous)) * exp(-0.29 * thickness);
  t *= (1.0 - 0.07 * (pulpy - 0.5)) * (1.0 - 0.10 * (fibre.a - 0.5));
  t *= pow(clamp(lampOn(vSheet.zw, n.xy) / lampOn(vSheet.zw, vec2(0)), 0.35, 1.45), 0.8);
  float edge = saturate(vMore.x), cover = edge * edge * (3.0 - 2.0 * edge) * saturate(vMore.w);
  o = vec4(-log(clamp(t, 1e-4, 1.0)) * cover, 1.0 - cover);
}`;

const SCREEN_VS = `#version 300 es
out vec2 uv; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0, 1); }`;

// Kite paper, made once. r: how much pulp the light crosses. a: tooth of the surface.
const PULP_FS = HEAD + `
in vec2 uv; out vec4 o;
void main() {
  vec2 g = uv / 0.55 + 3.7, drift = g + 0.02 * vec2(noise(g * 23.0), noise(g * 23.0 + 6.0));
  float cloud = noise(g * 6.0) * 0.10 + noise(drift * 21.0 + 3.0) * 0.13 + noise(drift * 58.0 + 8.0) * 0.22 + noise(drift * 140.0 + 1.0) * 0.30 + noise(g * 290.0 + 2.0) * 0.25;
  float pool = smoothstep(0.46, 0.80, noise(drift * 9.0 + 11.0) * 0.6 + noise(drift * 31.0 + 5.0) * 0.4);
  float speck = smoothstep(0.60, 0.86, noise(g * 170.0 + 9.0) * 0.6 + noise(g * 310.0 + 4.0) * 0.4);
  vec2 bent = g + 0.03 * vec2(noise(g * 9.0), noise(g * 9.0 + 9.0));
  float strand = 0.0, stray = 0.0, hairs = 0.0;
  for (int i = 0; i < 5; i++) {
    float k = float(i); vec2 u = turned(bent, 0.3 + k * 0.63) * vec2(150, 8) + k * 13.0;
    strand = max(strand, (1.0 - smoothstep(0.0, 0.07, abs(noise(u) - 0.5))) * smoothstep(0.55, 0.8, noise(u * 0.4 + 4.0)));
  }
  for (int i = 0; i < 3; i++) {
    float k = float(i); vec2 u = turned(g, 0.35 + k * 1.15) * 1.9 + k * 7.3;
    float row = floor(u.x), from = hash(vec2(row, k + 3.0));
    float off = abs(fract(u.x) - 0.3 - 0.4 * hash(vec2(row, k + 11.0)) + 0.012 * noise(u * 9.0)) / 1.9, along = fract(u.y * 0.8 + from);
    stray += 0.16 * (1.0 - smoothstep(0.0, 0.0035, off)) * smoothstep(0.0, 0.1, along) * (1.0 - smoothstep(0.12, 0.42, along)) * noise(u * 14.0);
  }
  stray -= 0.16 * smoothstep(0.55, 0.85, noise(g * 3.3 + 21.0)) * noise(drift * 26.0);
  for (int i = 0; i < 4; i++) {
    float k = float(i); vec2 u = turned(g + 0.05 * vec2(noise(g * 3.0 + k), noise(g * 3.0 + k + 5.0)), 0.2 + k * 0.38 + float(i / 2) * 0.9);
    vec2 cell = u * vec2(46, 5.5) + k * 9.0, id = floor(cell), at = fract(cell);
    float there = step(0.62, hash(id + k * 3.1)), bend = 0.5 + 0.28 * sin(at.y * 3.0 + hash(id + 5.0) * 6.28);
    hairs = max(hairs, there * (1.0 - smoothstep(0.02, 0.09, abs(at.x - bend))) * smoothstep(0.0, 0.15, at.y) * (1.0 - smoothstep(0.85, 1.0, at.y)));
  }
  float tooth = noise(g * 330.0) * 0.5 + noise(g * 190.0 + 5.0) * 0.5;
  o = vec4(saturate(0.42 + (cloud - 0.5) * 0.92 + 0.10 * strand + 0.15 * hairs + pool * (0.11 + 0.26 * speck) + 0.05 * speck - stray + (tooth - 0.5) * 0.10), 0.5, 0.5, tooth);
}`;

const LIGHT = `
in vec2 uv; uniform sampler2D uThrough; out vec4 o;
vec2 starSpace(vec2 at) { return (at - (uCentre * 0.5 + 0.5)) * 2.0 / uScale; }
vec3 seen(vec4 t) { float cover = 1.0 - t.a; return exp(-t.rgb / max(cover, 0.01)) * cover; }
`;
const GLOW_FS = HEAD + LIGHT + `
void main() {
  vec2 size = vec2(textureSize(uThrough, 0)), px = 1.0 / size; float top = log2(min(size.x, size.y));
  vec3 spill = vec3(0);
  for (int k = 0; k < 3; k++) {
    float lod = top - 6.4 + float(k) * 1.25; vec3 sum = vec3(0);
    for (int j = 0; j < 14; j++) {
      float a = float(j) * 2.39996 + float(k), reach = sqrt((float(j) + 0.5) / 14.0) * 2.2;
      vec2 at = uv + vec2(cos(a), sin(a)) * reach * px * exp2(lod) * 1.3;
      sum += seen(textureLod(uThrough, at, lod)) * lampOn(starSpace(at), vec2(0));
    }
    spill += sum / 14.0 * (k == 0 ? 0.30 : k == 1 ? 0.32 : 0.38);
  }
  o = vec4(spill * lampColour(), 1);
}`;
const FINAL_FS = HEAD + LIGHT + `
uniform sampler2D uHalo; uniform float uDim;
void main() {
  vec2 p = starSpace(uv);
  vec4 whole = texelFetch(uThrough, ivec2(gl_FragCoord.xy), 0);
  float bare = whole.a, cover = 1.0 - bare; vec3 passed = vec3(0);
  if (cover > 0.004) {
    vec3 soaked = whole.rgb / cover; float least = max(min(min(soaked.r, soaked.g), soaked.b), 1e-3);
    passed = exp(-soaked * 3.7 * (1.0 - exp(-least / 3.7)) / least) * cover;
  }
  vec3 lit = passed * lampColour() * lampOn(p, vec2(0));
  lit *= 1.0 + mix(0.2, 0.55, uDark) * uGlow * exp(-dot(p, p) * 7.0);
  vec3 own = passed / max(max(max(passed.r, passed.g), passed.b), 0.02);
  lit += mix(own, vec3(1, 0.97, 0.92), 0.16) * cover * 0.55 * mix(0.075, 0.020, uDark);
  vec3 sky = mix(uTop.rgb, uBottom.rgb, smoothstep(0.0, 1.0, 1.0 - uv.y)), spill = texture(uHalo, uv).rgb, colour = vec3(0);
  if (uDark > 0.0) {
    vec2 off = p - LAMP * 0.3; vec4 all = textureLod(uThrough, vec2(0.5), 20.0);
    vec3 hue = max(seen(all), 1e-6);
    hue = mix(vec3(1.0, 0.56, 0.30), hue / max(max(hue.r, hue.g), hue.b) * vec3(1.0, 0.82, 1.0), 0.66);
    hue /= max(dot(hue, vec3(0.45, 0.35, 0.20)), 0.05);
    hue *= mix(0.12, 1.0, smoothstep(0.0, 0.07, 1.0 - all.a));
    vec3 night = sky + hue * (0.060 * exp(-dot(off, off) * 1.9) + 0.30 * smoothstep(0.5, 1.0, uGlow) * exp(-dot(p, p) * 34.0)) * mix(0.45, 1.0, uGlow);
    night = night * bare + lit + spill * 0.075 * uGlow * mix(0.45, 1.0, bare);
    colour += uDark * night;
  }
  if (uDark < 1.0) {
    vec3 day = sky * bare + lit, stain = spill * 1.1 / (0.35 + max(max(spill.r, spill.g), spill.b));
    colour += (1.0 - uDark) * mix(day, day * mix(vec3(1), stain, saturate(length(spill) * 1.1)), 0.22 * uGlow * bare);
  }
  // Expose for the folds: a single sheet burns almost to white, and every sheet more is a step darker.
  float peak = max(max(colour.r, colour.g), colour.b), grey = dot(colour, vec3(0.30, 0.55, 0.15));
  colour = mix(vec3(grey), colour, 0.90);
  colour = mix(colour, vec3(max(grey, peak * 0.82)) * vec3(1.0, 0.975, 0.92), 0.36 * smoothstep(0.8, 2.6, peak));
  colour = mix(0.5 + 0.5 * (1.0 - exp(-(colour - 0.5) / 0.5)), colour, vec3(lessThan(colour, vec3(0.5))));
  float grain = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) - 0.5;
  colour = max(colour + grain * (0.0003 + 0.006 * sqrt(max(colour, 0.0))), 0.0) * uDim;
  o = vec4(mix(1.055 * pow(colour, vec3(1.0 / 2.4)) - 0.055, colour * 12.92, vec3(lessThan(colour, vec3(0.0031308)))), 1);
}`;

const UNIFORMS = ['uTop', 'uBottom', 'uScale', 'uCentre', 'uSize', 'uPitch', 'uYaw', 'uGlow', 'uExposure', 'uDark', 'uPulp', 'uThrough', 'uHalo', 'uDim'];
const INSTANCE = 36;
const fract = (x) => x - Math.floor(x), { sin, cos, abs, min, max } = Math;

export class Renderer {
  /** Throws where the browser cannot draw it. */
  constructor(canvas, { pulp = 2048 } = {}) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('No half-float rendering');
    this.canvas = canvas;
    this.paper = this.program(PAPER_VS, PAPER_FS);
    this.glow = this.program(SCREEN_VS, GLOW_FS);
    this.final = this.program(SCREEN_VS, FINAL_FS);
    this.blank = gl.createVertexArray();
    this.instances = gl.createBuffer();
    this.meshes = new Map();
    this.makePulp(min(pulp, gl.getParameter(gl.MAX_TEXTURE_SIZE)));
    this.samples = min(4, gl.getParameter(gl.MAX_SAMPLES));
  }

  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s);
      p['log' + type] = s;
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getShaderInfoLog(p['log' + gl.VERTEX_SHADER]) + gl.getShaderInfoLog(p['log' + gl.FRAGMENT_SHADER]));
    return { p, u: Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(p, n)])) };
  }

  texture(w, h, format, levels, filter) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE);
    return t;
  }
  target(texture) {
    const gl = this.gl, f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return f;
  }

  makePulp(side) {
    const gl = this.gl, made = this.program(SCREEN_VS, PULP_FS);
    this.pulp = this.texture(side, side, gl.RGBA8, Math.floor(Math.log2(side)) + 1, gl.LINEAR_MIPMAP_LINEAR);
    for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.MIRRORED_REPEAT);
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    const f = this.target(this.pulp);
    gl.viewport(0, 0, side, side);
    gl.useProgram(made.p); gl.bindVertexArray(this.blank); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, this.pulp); gl.generateMipmap(gl.TEXTURE_2D);
    gl.deleteFramebuffer(f); gl.deleteProgram(made.p);
  }

  prepare(w, h) {
    if (this.w === w && this.h === h) return;
    const gl = this.gl;
    if (this.sheets) { gl.deleteTexture(this.sheets); gl.deleteTexture(this.halo); gl.deleteRenderbuffer(this.buffer); for (const f of [this.fSamples, this.fSheets, this.fHalo]) gl.deleteFramebuffer(f); }
    this.w = w; this.h = h;
    this.sheets = this.texture(w, h, gl.RGBA16F, Math.floor(Math.log2(max(w, h))) + 1, gl.LINEAR_MIPMAP_LINEAR);
    this.fSheets = this.target(this.sheets);
    const part = max(4, min(w, h) / 270);
    this.hw = max(Math.floor(w / part), 1); this.hh = max(Math.floor(h / part), 1);
    this.halo = this.texture(this.hw, this.hh, gl.RGBA16F, 1, gl.LINEAR);
    this.fHalo = this.target(this.halo);
    this.buffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.buffer);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, gl.RGBA16F, w, h);
    this.fSamples = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fSamples);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.buffer);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('No half-float rendering');
  }

  /** Leaves in the same state share one mesh, and so do leaves that pass through it a moment later. */
  mesh(show, layer, fold) {
    const gl = this.gl, ring = show.rings[layer], l = ring.layer, step = Math.round(fold * 90) / 90;
    const key = `${l.sheet}/${l.folds}/${show.design.points}/${step.toFixed(3)}`;
    let m = this.meshes.get(key);
    if (m) { this.meshes.delete(key); this.meshes.set(key, m); return m; }
    const { data, count } = ring.piece.mesh(step), vao = gl.createVertexArray(), buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [4, 4, 4, 3].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, i * 16); });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    for (let i = 0; i < 9; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribDivisor(4 + i, 1); }
    m = { vao, buffer, count };
    this.meshes.set(key, m);
    if (this.meshes.size > 160) { const [old, { vao: v, buffer: b }] = this.meshes.entries().next().value; gl.deleteVertexArray(v); gl.deleteBuffer(b); this.meshes.delete(old); }
    return m;
  }

  /** One leaf's numbers for the shader. No two are folded, dyed or glued down quite alike. */
  write(out, at, p, show, layer) {
    const ring = show.rings[layer], k = show.seed(layer, p), open = (a) => sin(a) * 0.9 + 0.25, dip = ring.dip;
    const away = abs(p.offset - ring.offset) * 6 + abs(p.scale / ring.scale - 1) * 3 + abs(p.lift) + abs(p.roll) * 2, settled = min(max(1 - away, 0), 1);
    const a = (fract(k * 0.5) < 0.25 ? 0 : Math.PI) + 0.5 * sin(k * 2.7);
    out.set([
      p.angle, p.offset, p.scale, p.opacity, p.lift, p.roll, p.lean, p.z,
      0.026 * sin(k * 12.9), 1 - 0.030 * (0.5 + 0.5 * sin(k * 7.7)), 1 + 0.028 * sin(k * 5.3), 0.011 * sin(k * 9.1),
      open(k * 3.7 - 1), open(k * 8.3 - 2), open(k * 3.7 + 1), open(k * 8.3 + 2),
      settled * (layer === 0 ? 0.014 : 0.011), show.reachAtNotch, p.shiftY, layer === 0 ? 1 : 0,
      p.tint[0], p.tint[1], p.tint[2], ring.piece.height, ...(dip ? [dip[0], dip[1], dip[2], 1] : [0, 0, 0, 0]),
      cos(a), sin(a), 0.30 + 0.40 * fract(k * 0.37 + 0.2), 0.45 + 0.35 * fract(k * 0.61 + 0.3),
      (1 + 0.13 * sin(k * 5.1)) * show.density, min(max(0.55 + 0.45 * sin(k * 4.4), 0), 1), 0.45 + 0.40 * sin(k * 3.3), k,
    ], at);
  }

  use({ p, u }, frame, size, centre) {
    const gl = this.gl, { w, h } = this, short = min(w, h);
    gl.useProgram(p);
    gl.uniform4f(u.uTop, ...frame.sky[0], 1); gl.uniform4f(u.uBottom, ...frame.sky[1], 1);
    gl.uniform2f(u.uScale, size * short / w, size * short / h); gl.uniform2f(u.uCentre, ...centre); gl.uniform2f(u.uSize, w, h);
    gl.uniform1f(u.uPitch, frame.pitch); gl.uniform1f(u.uYaw, frame.yaw); gl.uniform1f(u.uGlow, frame.glow);
    gl.uniform1f(u.uExposure, frame.exposure); gl.uniform1f(u.uDark, frame.dark);
    return u;
  }

  /** `size`: the star's radius as a share of half the shorter side. `centre`: clip space, y up. */
  draw(frame, { size = 0.86, centre = [0, 0], dim = 1 } = {}) {
    const gl = this.gl, w = this.canvas.width, h = this.canvas.height;
    this.prepare(w, h);
    const batches = [];
    let total = 0;
    for (const g of frame.groups) {
      const pieces = g.pieces.filter((p) => p.opacity > 0.004);
      if (!pieces.length) continue;
      const mesh = this.mesh(g.show, g.layer, g.fold), last = batches[batches.length - 1];
      if (last && last.mesh === mesh) last.pieces.push(...pieces.map((p) => [p, g]));
      else batches.push({ mesh, pieces: pieces.map((p) => [p, g]) });
      total += pieces.length;
    }
    if (!this.numbers || this.numbers.length < total * INSTANCE) this.numbers = new Float32Array(max(total, 64) * INSTANCE);
    let at = 0;
    for (const b of batches) { b.from = at; for (const [p, g] of b.pieces) { this.write(this.numbers, at, p, g.show, g.layer); at += INSTANCE; } }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    gl.bufferData(gl.ARRAY_BUFFER, this.numbers.subarray(0, max(at, INSTANCE)), gl.DYNAMIC_DRAW);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fSamples);
    gl.viewport(0, 0, w, h);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 1]);
    gl.enable(gl.BLEND); gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN); gl.blendFunc(gl.ONE, gl.ONE);
    const u = this.use(this.paper, frame, size, centre);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.pulp); gl.uniform1i(u.uPulp, 0);
    for (const b of batches) {
      gl.bindVertexArray(b.mesh.vao);
      for (let i = 0; i < 9; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, INSTANCE * 4, (b.from + i * 4) * 4);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, b.mesh.count, b.pieces.length);
    }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fSamples); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fSheets);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);   // the samples need not be kept
    gl.bindTexture(gl.TEXTURE_2D, this.sheets); gl.generateMipmap(gl.TEXTURE_2D);

    gl.bindVertexArray(this.blank);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fHalo); gl.viewport(0, 0, this.hw, this.hh);
    gl.uniform1i(this.use(this.glow, frame, size, centre).uThrough, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
    const f = this.use(this.final, frame, size, centre);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.halo); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(f.uThrough, 0); gl.uniform1i(f.uHalo, 1); gl.uniform1f(f.uDim, dim);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
