var e={config:{PALETTE:{coreDisplay:[1,1,.82]},PLACE:{drift:[.015,.02],vignette:.3,grain:.012},SHADING:{jointDarken:.15,bevelGain:0,wearGain:0,wearWidth:.09,lineWidthPx:1,lanternEdge:.1,mistFloor:.16,mistOuter:2,glowPower:1.8,lanternWhite:[.14,.16,.11]},LANTERN:{haloGain:.5,haloSize:3.4,bloom:.013,bloomGain:.85,trailGain:.14},DUST:{ambientCount:34,fall:[-.006,-.01],wander:.09,size:[7,5],alpha:[.6,.3],twinkle:0}},glsl:{surface:`
float fbm2(vec2 q) {
mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
float a = 0.0, w = 0.5;
for (int i = 0; i < 3; i++) { a += w * vnoise(q); q = R * q * 2.03 + 7.1; w *= 0.5; }
return a / 0.875;
}
float fbm2b(vec2 q) {
return vnoise(q) * 0.65 + vnoise(mat2(0.8, 0.6, -0.6, 0.8) * q * 2.1 + 3.0) * 0.35;
}
float pits(vec2 q, float density, float seed) {
vec2 i = floor(q), f = fract(q);
vec2 side = step(0.5, f) * 2.0 - 1.0;
float d = 0.0;
for (int k = 0; k < 4; k++) {
vec2 c = vec2(mod(float(k), 2.0), floor(float(k) * 0.5)) * side;
vec2 id = i + c + seed;
vec2 o = c + vec2(hash12(id + 3.3), hash12(id + 7.7)) * 0.6 + 0.2;
float r = 0.2 + 0.28 * hash12(id + 11.1);
vec2 v = (o - f) * vec2(1.0 + 0.6 * hash12(id + 5.5), 1.0 + 0.6 * hash12(id + 9.9));
float dist = length(v) / r;
float sharp = step(0.8, hash12(id + 13.0));
float bowl = mix(smoothstep(1.0, 0.25, dist) * 0.7, max(1.0 - dist * dist * 2.5, 0.0), sharp);
d = max(d, bowl * step(1.0 - density, hash12(id + 0.5)));
}
return d;
}
vec2 gradOnFace(float h, vec2 dqx, vec2 dqy, float det) {
float hx = dFdx(h), hy = dFdy(h);
vec2 g = vec2(hx * dqy.y - hy * dqx.y, hy * dqx.x - hx * dqy.x) / det;
float m = length(g);
return g * min(m, 12.0) / max(m, 1.0e-6);
}
Surface surfaceAt(SurfaceIn s) {
vec3 p = s.rest;
vec3 tangent = vec3(1.0) - abs(s.n);
vec3 t1 = s.n.yzx, t2 = s.n.zxy;
vec2 q = vec2(dot(p, t1), dot(p, t2)) + s.block * 0.73;
vec2 dqx = dFdx(q), dqy = dFdy(q);
float det = dqx.x * dqy.y - dqx.y * dqy.x;
det = sign(det) * max(abs(det), 1.0e-9) + step(abs(det), 1.0e-9) * 1.0e-9;
float pxl = sqrt(abs(det));
float fine = 1.0 - smoothstep(0.008, 0.022, pxl);
float wall = 1.0 - s.onTop;
float r0 = 0.17 + 0.07 * hash13(vec3(s.block, 2.0, 2.0));
vec3 wander = vec3(vnoise(q * 5.5 + 1.0), vnoise(q * 5.5 + 11.0), vnoise(q * 5.5 + 21.0));
float knock = smoothstep(0.6, 0.7, vnoise(q * 3.3 + 50.0));
vec3 rr = r0 * (0.45 + 1.1 * wander) * (1.0 + 1.6 * knock);
vec3 t = clamp(1.0 - s.edge / rr, 0.0, 1.0);
float nearEdge = max(max(t.x, t.y), t.z);
float corner = max(max(t.x * t.y, t.y * t.z), t.z * t.x);
vec3 tt = min(t * (1.0 + 0.5 * knock + 0.4 * corner), 1.0);
vec3 u = 1.0 - tt;
vec3 roundB = tan(0.785 * (1.0 - u * u)) * sign(s.box) * tangent;
vec2 qw = q + 0.06 * vec2(vnoise(q * 7.0 + 2.0), vnoise(q * 7.0 + 12.0)) - 0.03;
float lumps = fbm2(q * 2.1);
float skin = fbm2b(q * 6.5 + 3.0);
float grain = vnoise(q * 36.0 + 9.0);
float pit = pits(qw * 4.0, 0.3, 1.0) * 0.8 + pits(qw * 11.0, 0.22, 2.0) * 0.4;
float pocket = pits(qw * 2.0, 0.14, 4.0);
float h0 = lumps * 0.5 + skin * 0.3 + grain * 0.06 * fine - pit * 0.45 - pocket * 0.7;
vec2 gH = gradOnFace(h0, dqx, dqy, det);
vec2 gL = gradOnFace(lumps, dqx, dqy, det);
vec2 g = gH * 0.12 + gL * 0.4;
vec3 bump = -(g.x * t1 + g.y * t2) * (1.0 - 0.5 * nearEdge) - roundB;
float q1 = hash13(vec3(s.block, 7.0, 3.0)), q2 = hash13(vec3(s.block, 1.0, 2.0));
vec3 grey = vec3(0.285, 0.28, 0.265), buff = vec3(0.34, 0.295, 0.215), cool = vec3(0.24, 0.245, 0.245);
vec3 rock = mix(mix(grey, cool, q1 * 0.7), buff, q2 * 0.45) * (0.9 + 0.2 * hash13(vec3(s.block, 5.0, 9.0)));
float stain = fbm2b(q * 1.6 + 17.0);
rock = mix(rock, vec3(0.37, 0.285, 0.18), smoothstep(0.5, 0.78, stain) * 0.65);
float weather = fbm2b(q * 1.1 + 123.0);
rock *= 0.84 + 0.32 * weather;
float mottle = fbm2b(q * 9.0 + 1.0);
float sand = hash12(floor(q * 64.0) + s.block) - 0.5;
rock *= 1.0 + (mottle - 0.5) * 0.5 + sand * 0.22 * fine;
rock *= 0.74 + 0.4 * smoothstep(0.15, 0.8, h0 + pit * 0.4);
rock *= 1.0 - 0.28 * pit - 0.5 * pocket;
rock *= 1.0 + 0.1 * nearEdge * nearEdge + 0.12 * knock * nearEdge;
vec3 away = t * (1.0 - step(0.0, s.box));
float silhouette = max(max(away.x, away.y), away.z);
rock *= 1.0 - 0.4 * silhouette * silhouette;
vec2 sq = vec2(dot(p, vec3(s.n.z, 0.0, -s.n.x)), p.y);
float streak = vnoise(sq * vec2(18.0, 1.3) + 70.0) * 0.6 + vnoise(sq * vec2(40.0, 2.0) + 80.0) * 0.4;
rock *= 1.0 - 0.14 * smoothstep(0.52, 0.72, streak) * wall;
float lichN = fbm2b(q * 4.2 + 40.0) * 0.7 + fbm2b(q * 14.0 + 44.0) * 0.2 + 0.1 * vnoise(q * 40.0 + 3.0);
float open = (1.0 - smoothstep(0.3, 0.9, nearEdge)) * (1.0 - 0.7 * pit - pocket);
float lichA = smoothstep(0.585, 0.615, lichN) * open;
float lichRim = (smoothstep(0.56, 0.585, lichN) - smoothstep(0.585, 0.63, lichN)) * open;
float pale = step(0.5, hash13(vec3(s.block, 4.0, 4.0)));
float soot = smoothstep(0.6, 0.68, fbm2b(q * 3.1 + 90.0)) * open * (0.4 + 0.6 * wall);
vec3 lichC = mix(mix(vec3(0.36, 0.385, 0.32), vec3(0.45, 0.45, 0.37), vnoise(q * 15.0 + 7.0)), vec3(0.5, 0.5, 0.45), pale * 0.7);
vec3 sootC = vec3(0.10, 0.10, 0.095);
bump += (lichA - 0.5 * lichRim) * -(gH.x * t1 + gH.y * t2) * 0.01;
float edgeMin = min(min(s.edge.x, s.edge.y), s.edge.z);
float seamN = vnoise(q * 9.0 + 5.0);
float seam = 1.0 - smoothstep(0.012, 0.05 + 0.06 * seamN, edgeMin);
float hollow = smoothstep(0.45, 0.2, h0) * s.onTop;
float dirt = clamp(seam * (0.5 + 0.5 * seamN) + hollow * 0.4 + pit * 0.25 * s.onTop + pocket * 0.5, 0.0, 1.0);
vec3 soil = vec3(0.07, 0.048, 0.027) * (0.8 + 0.4 * vnoise(q * 31.0));
float patchN = fbm2b(q * 3.0 + s.block * 3.7) * 0.8 + fbm2b(q * 16.0 + 8.0) * 0.2;
float moss = s.onTop * smoothstep(0.66, 0.74, patchN + 0.25 * hollow) * (1.0 - nearEdge)
+ s.onTop * seam * smoothstep(0.66, 0.76, patchN);
moss = clamp(moss, 0.0, 1.0);
float mossTone = vnoise(q * 19.0 + 7.0) * 0.5 + vnoise(q * 55.0) * 0.5;
vec3 mossC = mix(vec3(0.07, 0.16, 0.03), vec3(0.16, 0.29, 0.06), mossTone);
float pool = smoothstep(0.55, 0.85, pits(q * 2.6, 0.22, 3.0)) * s.onTop;
vec3 waterC = vec3(0.03, 0.035, 0.03);
vec3 albedo = rock;
albedo = mix(albedo, lichC, lichA * 0.8);
albedo = mix(albedo, lichC * 0.6, lichRim * 0.5);
albedo = mix(albedo, sootC, soot * 0.75);
albedo = mix(albedo, soil, dirt);
albedo = mix(albedo, mossC, moss);
albedo = mix(albedo, waterC, pool);
bump = mix(bump, -(gH.x * t1 + gH.y * t2) * 0.02 - roundB, moss);
bump = mix(bump, vec3(0.0), pool);
float gloss = mix(0.05 * (1.0 - 0.6 * dirt), 0.07, moss);
float shine = mix(5.0, 14.0, moss);
gloss = mix(gloss, 0.9, pool);
shine = mix(shine, 90.0, pool);
return Surface(albedo, bump, gloss, shine, vec3(0.0));
}
float surfaceCover(SurfaceIn s) {
float r = 0.12 + 0.08 * valueNoise(s.rest * 5.5 + 1.0) + 0.06 * smoothstep(0.6, 0.7, valueNoise(s.rest * 3.3 + 50.0));
return silhouetteCover(s, r);
}
`,air:`
vec3 airAt(AirIn a) {
float h = smoothstep(-0.05, 1.05, a.uv.y + (a.n - 0.5) * 0.2);
vec3 deep = vec3(0.004, 0.0095, 0.016);
vec3 lift = vec3(0.030, 0.031, 0.015);
vec3 tone = mix(lift, deep, h);
float canopy = smoothstep(0.35, 0.75, a.n);
tone = mix(tone, tone * 0.5, canopy * smoothstep(0.25, 0.9, a.uv.y));
tone += vec3(0.006, 0.009, 0.004) * (1.0 - canopy) * smoothstep(0.4, 1.0, a.uv.y);
tone += vec3(0.0035, 0.004, 0.003) * exp(-dot(a.toCentre, a.toCentre) / 1.6);
tone += vec3(0.013, 0.014, 0.009) * a.below * a.across * (0.45 + 1.1 * a.n);
float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
tone *= 1.0 - 0.3 * smoothstep(0.35, 0.95, v);
return tone;
}
`,light:`
vec3 lightAt(LightIn l) {
float breath = sin(l.time * 1.5) + 0.45 * sin(l.time * 0.61 + 1.0);
float pulse = 0.55 + 0.45 * smoothstep(-0.9, 1.0, breath);
vec3 glowC = mix(uAccent, vec3(0.55, 1.0, 0.35), 0.3);
float edge = smoothstep(1.7, 0.9, l.r);
float halo = 0.06 / (l.r * l.r + 0.06) * edge;
float bloom = exp(-l.r * l.r / 0.013);
float near = exp(-l.r * l.r / 0.0016);
vec2 b = l.uv * 1.7 * vec2(1.0, 0.8);
float body = smoothstep(0.075, 0.03, length(b));
return l.part < 0.5
? glowC * halo * 0.5 * l.power * pulse + grain(l.frag, l.time, 0.012) * step(0.004, halo)
: uAccent * (bloom * 0.85 + near * 0.5) * l.power * pulse + vec3(1.0, 1.0, 0.82) * body * min(l.power, 1.0) * (0.75 + 0.25 * pulse);
}
`,mote:`
vec4 moteAt(MoteIn m) {
float d = length(m.pc);
if (m.kind > 0.5) {
float a = smoothstep(1.0, 0.2, d) * m.alpha;
return vec4(vec3(0.5, 0.45, 0.35) * a, 1.0);
}
float period = 2.4 + 3.4 * m.seed.z;
float ph = fract(m.time / period + m.seed.x);
float on = smoothstep(0.0, 0.06, ph) * (1.0 - smoothstep(0.16, 0.4, ph));
float glow = exp(-d * d * 2.6) * 0.55 + smoothstep(0.45, 0.05, d);
glow *= smoothstep(1.0, 0.7, d);
vec3 c = vec3(0.8, 1.0, 0.34);
float a = m.alpha * (0.03 + on);
return vec4(c * glow * a * 1.8, 1.0);
}
`}};export{e as default};
