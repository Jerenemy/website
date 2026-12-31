const v=`
float shapeAt(vec3 q, ShapeIn s) {
vec3 across = 1.0 - s.travel;
vec3 h = s.ext * (1.0 + 0.07 * across) + 0.035 * s.travel;
q += 0.02 * vec3(sin(q.y * 3.1 + s.time * 0.8 + s.block * 2.1), sin(q.z * 3.4 - s.time * 0.7 + s.block * 1.3), sin(q.x * 2.9 + s.time * 0.9 + s.block * 0.7));
float d = cushion(q, h);
if (s.ripple > 0.0) {
float a = acos(clamp(dot(normalize(q + 1.0e-4), s.from), -1.0, 1.0));
d -= s.ripple * sin(a * 5.5 - s.phase) * exp(-a * 0.35) * smoothstep(0.0, 0.6, a) * smoothstep(3.1, 2.2, a);
}
if (s.door > 0.0) {
vec3 m = s.doorAt / vec3(0.17, 0.12, 0.16);
d = smoothMax(d, (1.0 - length(m)) * 0.13 + (1.0 - s.door) * 0.16, 0.16);
}
return d;
}
`,h=6,s=(n,i)=>{const l=r=>r-Math.floor(r);let t=l(n*.1031),d=l(i*.1031),e=t;const o=t*(d+33.33)+d*(e+33.33)+e*(t+33.33);return t+=o,d+=o,e+=o,l((t+d)*e)},m=(n,i,l)=>{const t=i+n*7;return[...[1.3,7.7,4.1].map(e=>s(t,e)*2-1).map(e=>e*.62+.04*Math.sin(l*(.4+.3*e)+t)),.018+.05*s(t,9.2)**3]},f=`
#ifdef LITE
const int FEW = 4;
#else
const int FEW = 6;
#endif
float card(vec3 d, vec3 n, vec3 u, vec3 v, vec2 size, float edge, float far) {
float z = dot(d, n);
if (z <= far) return 0.0;
vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size + 0.1;
return smoothstep(edge, -edge, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.1);
}
vec3 studio(vec3 d) {
const vec3 low = vec3(0.07, 0.015, 0.10), mid = vec3(0.17, 0.06, 0.33), high = vec3(0.22, 0.20, 0.70);
${[["A",[-.5,.72,.55],[1,.3,0]],["B",[.9,-.15,.2],[0,0,1]],["C",[-.9,-.4,-.1],[0,0,1]]].map(([n,i,l])=>{const t=(a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2],d=a=>a.map(c=>c/Math.sqrt(t(a,a))),e=d(i),o=d(l.map((a,c)=>a-e[c]*t(l,e))),r=[e[1]*o[2]-e[2]*o[1],e[2]*o[0]-e[0]*o[2],e[0]*o[1]-e[1]*o[0]];return[["N",e],["U",o],["V",r]].map(([a,c])=>`const vec3 ${a}${n} = vec3(${c.map(b=>b.toFixed(6)).join(", ")});`).join(" ")}).join(`
    `)}
vec3 c = d.y < 0.1 ? mix(low, mid, smoothstep(-0.9, 0.1, d.y)) : mid;
c = mix(c, high, smoothstep(0.0, 1.0, d.y));
c += vec3(13.0, 12.61, 13.65) * card(d, NA, UA, VA, vec2(0.30, 0.17), 0.035, 0.93);
c += vec3(1.6, 0.64, 1.152) * card(d, NB, UB, VB, vec2(0.20, 0.8), 0.16, 0.69);
c += vec3(0.325, 0.91, 1.56) * card(d, NC, UC, VC, vec2(0.35, 0.8), 0.3, 0.61);
return c;
}
vec3 hueOf(float i, float n) {
float a = 6.2831853 * i / n;
return vec3(0.60 + 0.36 * cos(a), 0.30 + 0.16 * cos(a + 2.6), 0.90 + 0.08 * cos(a + 3.6));
}
vec2 bubbles(float block, vec3 ext, vec3 o, vec3 d, float far, vec3 glint, float px) {
float rim = 0.0, dark = 0.0;
for (int i = 0; i < FEW; i++) {
vec4 at = noteOf(block, i);
vec3 e = o - at.xyz * ext;
e += d * clamp(-dot(e, d), 0.0, far);
float w = px / at.w + 0.02, most = (1.0 + w) * at.w, x = dot(e, e);
if (x > most * most) continue;
x = sqrt(x) / at.w;
float in_ = smoothstep(1.0 + w, 1.0 - w, x);
rim += in_ * (smoothstep(0.55, 0.98, x) * 0.8 + pow(max(dot(e, glint) / (x * at.w + 1.0e-5), 0.0), 14.0) * 2.5 * step(0.2, x));
dark += in_ * 0.25;
}
return vec2(rim, dark);
}
float leaves(vec3 u0, vec3 du) {
vec3 wall = (sign(du) - u0) / (abs(du) + 1.0e-4) * sign(du);
float t = max(min(wall.x, min(wall.y, wall.z)), 0.05);
for (int i = 0; i < 3; i++) { vec3 u = u0 + du * t, u2 = u * u; t -= (dot(u2, u2) - 1.0) / max(4.0 * dot(u2 * u, du), 0.5); }
return clamp(t, 0.03, 3.0);
}
Lit lookAt(BodyIn b) {
vec3 N = toScreen(b.n), V = toScreen(b.view);
N = normalize(N + V * max(0.16 - dot(N, V), 0.0));
vec3 dye = hueOf(b.block, b.count);
if (b.blend > 0.0) dye = mix(dye, hueOf(b.other, b.count), b.blend);
float cosv = max(dot(N, V), 0.0), graze = 1.0 - cosv;
float fres = 0.035 + 0.8 * graze * graze * graze * graze * graze;
vec3 refl = studio(reflect(-V, N));
const float IOR = 1.33;
vec3 rs = refract(-V, N, 1.0 / IOR), rd = fromScreen(rs);
vec4 tw = texel(SLOT, 1);
vec3 h = b.form * (1.07 - 0.07 * b.travel) + 0.035 * b.travel;
vec3 r = unturn(tw, rd), u0 = b.box / h, du = r / h;
float t = leaves(u0, du);
vec3 u = u0 + du * t, wall = normalize(u * u * u / h);
#ifndef LITE
float end = dot(u, b.travel);
if (abs(end) > 0.5) {
vec3 at, h2;
float home = neighbour(end < 0.0 ? -1 : 1, at, h2);
h2 = h2 * (1.07 - 0.07 * b.travel) + 0.035 * b.travel;
vec3 v0 = (b.box - at) / h2, dv = r / h2, v = v0 + dv * t, v2 = v * v;
float into = home * smoothstep(1.5, 0.1, dot(v2, v2) - 1.0);
if (into > 0.0) {
float t2 = max(leaves(v0, dv), t);
v = v0 + dv * t2;
wall = normalize(mix(wall, normalize(v * v * v / h2), into));
t = mix(t, t2, into);
}
}
#endif
vec3 nq = toScreen(turn(tw, wall));
float c1 = max(dot(rs, nq), 0.0), k2 = 1.0 - IOR * IOR * (1.0 - c1 * c1);
float held = smoothstep(0.35, 0.0, k2), told = smoothstep(0.05, 0.4, c1);
vec3 behind = vec3(0.0);
if (held < 1.0) behind += studio(normalize(IOR * rs + (sqrt(max(k2, 0.0)) - IOR * c1) * nq)) * (1.0 - held);
if (held > 0.0) behind += studio(reflect(rs, -nq)) * held;
if (told < 1.0) behind = mix(studio(rs), behind, told);
vec3 through = exp(-(1.04 - dye) * t * 1.9);
float ao = 0.35 + 0.65 * b.open;
vec3 milk = dye * dye * (0.10 + 0.95 * keyTone(b.n)) * (1.0 - exp(-t * 1.1));
vec3 body = behind * through + milk * 0.75;
vec3 across = 1.0 - b.travel - b.up;
#define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
vec3 glint = unturn(tw, fromScreen(vec3(-0.527046, 0.737865, 0.421637)));
vec2 bub = bubbles(b.block, OWN(b.ext), OWN(b.box), OWN(r), t, OWN(glint), length(fwidth(b.box)) * 0.6) * smoothstep(0.4, 0.1, b.blend);
body = body * (1.0 - min(bub.y, 0.6)) + (0.25 + dye) * bub.x * 0.45;
if (b.isStep > 0.5) {
float down = -dot(r, b.up), k = (dot(b.box, b.up) - 0.33) / max(down, 0.05);
if (down > 0.05 && k > 0.0 && k < t) {
vec3 at = (b.box + r * k) * b.ext / b.form;
float px = length(fwidth(b.box)) * 0.8;
float d = glyphAt(b.block, glyphPlace(at, b.travel, b.up), glyphFit(b.ext, b.travel));
float shade_ = glyphAt(b.block, glyphPlace(at - 0.05 * b.up, b.travel, b.up) + vec2(-0.02, -0.03), glyphFit(b.ext, b.travel));
body *= 1.0 - 0.35 * smoothstep(0.03, -0.03, shade_);
body = mix(body, (0.55 + 0.45 * dye) * (0.42 + 0.75 * keyTone(turn(tw, b.up))), 0.88 * smoothstep(px, -px, d));
}
}
vec3 tone = mix(body * ao, refl, fres);
tone *= 1.0 + 0.22 * b.emphasis + 0.7 * b.crest;
float d2 = dot(b.toLight, b.toLight);
vec3 L = b.toLight / sqrt(d2);
float facing = dot(b.n, L);
vec3 exitTo = b.toLight - rd * t;
float soak = pow(clamp(0.45 + 0.55 * facing, 0.0, 1.0), 1.5) / (1.0 + 2.0 * d2) + 0.5 * t / (1.0 + 3.0 * dot(exitTo, exitTo));
vec3 glow = uAccent * b.power * 2.0 * soak * mix(vec3(1.0), dye, 0.35) * ao;
glow += uAccent * b.power * 3.0 * pow(max(dot(b.n, normalize(L + b.view)), 0.0), 260.0) / (1.0 + d2);
if (b.joint.x + b.joint.y > 0.0) {
float along = dot(b.box, b.travel) / dot(b.ext, b.travel);
glow += uAccent * mix(vec3(1.0), dye * 1.3, 0.85) * (b.joint.y * pow(clamp(along, 0.0, 1.0), 3.0) + b.joint.x * pow(clamp(-along, 0.0, 1.0), 3.0)) * 0.7;
}
if (b.heat > 0.0) glow += uAccent * mix(vec3(1.0), dye * 1.3, 0.6) * b.heat * (0.10 + 0.55 * (1.0 - exp(-t * 0.9)) + 0.5 * graze * graze * graze);
if (b.doorLight.w * b.selected > 0.0) {
vec3 in_ = b.doorLight.xyz - b.doorAt;
glow += uAccent * mix(vec3(1.0), dye, 0.5) * b.doorLight.w * b.selected * 1.6 / (1.0 + 7.0 * dot(in_, in_));
}
return Lit(tone, glow);
}
`;var u={config:{PLACE:{grain:.008},SHADING:{mistFloor:1,grainAmount:.006,dimSelected:.35}},glsl:{air:`
vec3 airAt(AirIn a) {
float y = a.uv.y + (a.n - 0.5) * 0.18;
vec3 c = mix(vec3(0.030, 0.008, 0.050), vec3(0.010, 0.006, 0.034), smoothstep(0.0, 0.55, y));
c = mix(c, vec3(0.003, 0.003, 0.013), smoothstep(0.4, 1.05, y));
c += vec3(0.016, 0.007, 0.046) * exp(-dot(a.toCentre, a.toCentre) / 0.9);
return c;
}`},body:{kind:"soft",shape:v,look:f,notes:{count:6,at:m},merge:.26,detail:16,door:"swallow",echo:!1}};export{u as default};
