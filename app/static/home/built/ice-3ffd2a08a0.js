var e={config:{PALETTE:{coreDisplay:[.92,.99,1]},PLACE:{grain:.004,noiseScale:2.2,drift:[.02,.012],vignette:.12},SHADING:{key:.95,ambient:.05,fill:.2,keyWrapPower:2.8,topLight:.06,bevelGain:0,lineWidthPx:1.3,jointDarken:.15,wearWidth:.08,wearGain:0,lanternEdge:.1,grainAmount:.003,lanternWhite:[.14,.17,.2],lanternEdge:.4,mistFloor:.7},LANTERN:{blend:"over",haloSize:2.8,haloGain:.5,haloGrain:.004,bloom:.01,bloomGain:.9,trailSize:.28},DUST:{ambientCount:120,burstCount:70,fall:[-.004,-.008],wander:.05,size:[1.6,3.5],alpha:[.3,.5],twinkle:0,depth:14}},glsl:{surface:`
vec2 onFace(vec3 p, vec3 n) { return n.x > 0.5 ? p.yz : (n.y > 0.5 ? p.zx : p.xy); }
float nz(float v) { return abs(v) < 1.0e-4 ? (v < 0.0 ? -1.0e-4 : 1.0e-4) : v; }
float worleyEdge(vec2 q, float w) {
vec2 i = floor(q), f = fract(q);
float d1 = 8.0, d2 = 8.0;
for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
vec2 c = vec2(float(x), float(y));
vec2 o = vec2(hash12(i + c), hash12(i + c + 17.0));
float d = length(c + o - f);
if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
}
return 1.0 - smoothstep(0.0, w, d2 - d1);
}
float bubbles(vec2 q, float density, float px) {
vec2 i = floor(q), f = fract(q);
float h = hash12(i + 0.5);
vec2 c = vec2(hash12(i + 3.1), hash12(i + 7.7)) * 0.5 + 0.25;
float r = 0.05 + 0.07 * hash12(i + 11.3);
float d = length(f - c);
float lens = smoothstep(r + px, max(r - px, 0.0), d) * (0.55 + 0.45 * smoothstep(r * 0.3, r * 0.8, d));
return lens * step(1.0 - density, h);
}
vec3 undulation(vec3 p) {
float e = 0.01;
float u0 = valueNoise(p);
return vec3(valueNoise(p + vec3(e, 0.0, 0.0)) - u0, valueNoise(p + vec3(0.0, e, 0.0)) - u0, valueNoise(p + vec3(0.0, 0.0, e)) - u0) / e;
}
vec3 envAt(vec3 d) {
vec3 zenith = vec3(0.20, 0.40, 0.85), horizon = vec3(0.80, 0.86, 0.92), ground = vec3(0.78, 0.74, 0.66);
vec3 sky = mix(horizon, zenith, smoothstep(0.0, 0.85, d.y));
return mix(ground, sky, smoothstep(-0.1, 0.1, d.y));
}
vec3 inflow(vec3 n) {
vec3 SUN = vec3(-0.3856, 0.7711, 0.5067);
return envAt(n) * 0.85 + vec3(1.0, 0.96, 0.88) * 0.8 * max(dot(n, SUN), 0.0);
}
Surface surfaceAt(SurfaceIn s) {
vec3 p = s.rest + vec3(s.block * 0.37);
vec3 tg = vec3(1.0) - abs(s.n);
vec3 E = normalize(vec3(1.0));
vec3 SUN = vec3(-0.3856, 0.7711, 0.5067);
float top = step(0.5, s.n.y), wall = 1.0 - top;
vec3 across = vec3(s.n.z, 0.0, -s.n.x);
float rr = 0.15 + 0.07 * valueNoise(p * 5.0 + 3.0);
vec3 t = clamp(1.0 - s.edge / rr, 0.0, 1.0);
float nearEdge = max(max(t.x, t.y), t.z);
vec3 u = 1.0 - t;
vec3 roundB = tan(0.785 * (1.0 - u * u)) * sign(s.box) * tg;
vec3 bump = -(undulation(p * 1.6 + 31.0) * 0.07 + undulation(p * 5.0 + 67.0) * 0.02) * tg;
bump -= undulation(p * 9.0 + vec3(0.0, s.time * 0.06, 0.0) + 90.0) * 0.007 * tg;
float puddle = smoothstep(0.5, 0.62, valueNoise(p * 2.3 + 51.0)) * top;
float x = dot(s.rest, across) + s.block * 0.53;
float down = s.ext.y - s.box.y, height = 2.0 * s.ext.y;
float cols = 4.0, col = floor(x * cols);
float hc = hash12(vec2(col, s.block + 0.5));
float dx = (fract(x * cols) - 0.5) / cols - 0.02 * sin(down * 11.0 + hc * 20.0);
float w = 0.03 + 0.02 * hash12(vec2(col + 3.0, s.block));
float run = smoothstep(w, w * 0.3, abs(dx)) * step(0.6, hc) * wall * smoothstep(0.1, 0.4, down);
float foot = smoothstep(height - 0.18, height - 0.03, down) * wall;
bump = mix(bump, bump * 0.1, puddle);
bump += across * clamp(dx / w, -1.0, 1.0) * 0.25 * run;
bump -= roundB;
vec3 Nb = normalize(s.n + bump);
float cosE = dot(E, Nb);
if (cosE < 0.08) { Nb = normalize(Nb + E * (0.08 - cosE) * 2.0); cosE = dot(E, Nb); }
vec3 I = -E;
vec3 r = refract(I, Nb, 1.0 / 1.31);
vec3 rs = vec3(nz(r.x), nz(r.y), nz(r.z));
vec3 tx = (sign(rs) * s.ext - s.box) / rs;
float tExit = max(min(min(tx.x, tx.y), tx.z), 0.0);
vec3 pe = s.box + r * tExit;
vec3 ea = step(tx, vec3(tExit + 1.0e-4));
vec3 nExit = sign(rs) * ea;
vec3 pass = exp(-vec3(0.95, 0.38, 0.1) * tExit);
vec3 de = (s.ext - abs(pe)) * (1.0 - ea) + ea * 10.0;
float dEdge = min(min(de.x, de.y), de.z);
float farEdge = exp(-dEdge / 0.025);
vec3 seen = (inflow(nExit) + vec3(0.9, 0.97, 1.0) * farEdge * 0.45) * pass;
vec3 pin = p + r * 0.3;
vec2 q = onFace(pin, s.n) + s.block * 0.61;
float pxq = max(fwidth(q.x), fwidth(q.y));
vec3 rel = abs(s.box) / max(s.ext, vec3(1.0e-4)) * tg;
float cloud = valueNoise(pin * 1.9 + 5.0) * 0.6 + valueNoise(pin * 4.7 + 9.0) * 0.4;
float rad = length(rel) * (0.8 + 0.3 * hash12(vec2(s.block, 1.5)));
float core = (1.0 - smoothstep(0.1, 0.8, rad + (cloud - 0.5) * 0.8)) * (0.4 + 0.6 * cloud);
float cloudy = core * 0.25;
float inside = smoothstep(0.05, 0.5, core);
float bub = bubbles(q * 11.0, 0.2 * inside, pxq * 11.0) + 0.6 * bubbles(q * 23.0 + 4.0, 0.15 * inside, pxq * 23.0);
float where = smoothstep(0.58, 0.66, valueNoise(p * 0.9 + 23.0));
float crack = worleyEdge(q * 0.8 + 3.7, max(0.012, 1.4 * pxq * 0.8)) * where;
float F = 0.02 + 0.98 * pow(1.0 - max(cosE, 0.0), 5.0);
vec3 R = reflect(I, Nb);
vec3 refl = envAt(R) * F * 0.55;
vec3 GLARE = vec3(-0.538, 0.651, -0.538);
float sunR = max(dot(R, GLARE), 0.0);
float wetness = 0.6 + 0.4 * max(max(puddle, foot), run);
vec3 glint = vec3(1.0, 0.97, 0.9) * (pow(sunR, 900.0) * 2.5 + pow(sunR, 40.0) * 0.1) * wetness * (0.5 + F * 6.0);
float white = min(cloudy + crack * 0.35 + bub * 0.8 + nearEdge * nearEdge * 0.1, 1.0);
vec3 albedo = mix(vec3(0.25, 0.48, 0.76), vec3(0.55, 0.72, 0.9), white);
albedo *= mix(vec3(1.0), vec3(0.8, 0.9, 1.0), max(puddle * 0.5, foot * 0.4));
float fam = pow(0.5 + 0.5 * dot(s.n, SUN), 2.8);
vec3 emit = seen * (1.0 - F) * (0.35 + 0.65 * fam) * 0.34
+ refl + glint
+ vec3(0.03, 0.05, 0.07) * bub + vec3(0.05, 0.07, 0.09) * crack;
float wet = max(max(puddle, foot), run);
float gloss = mix(0.8, 1.0, wet);
float shine = mix(120.0, 220.0, max(puddle, foot));
return Surface(albedo, bump, gloss, shine, emit);
}
float surfaceCover(SurfaceIn s) {
vec3 p = s.rest + vec3(s.block * 0.37);
return silhouetteCover(s, 0.15 + 0.07 * valueNoise(p * 5.0 + 3.0));
}`,air:`
vec3 airAt(AirIn a) {
float t = a.uv.y + (a.n - 0.5) * 0.05;
vec3 zenith = vec3(0.16, 0.36, 0.82), mid = vec3(0.45, 0.62, 0.88), low = vec3(0.82, 0.87, 0.92);
vec3 tone = mix(mix(low, mid, smoothstep(0.0, 0.5, t)), zenith, smoothstep(0.5, 1.05, t));
vec2 sun = vec2(0.14, 0.95);
vec2 d = (a.uv - sun) * vec2(a.aspect, 1.0);
float dd = dot(d, d);
tone += vec3(1.0, 0.95, 0.85) * (0.7 * exp(-dd / 0.05) + 0.3 * exp(-dd / 0.9));
tone += vec3(0.08, 0.09, 0.1) * exp(-dot(a.toCentre, a.toCentre) / 1.7);
tone += vec3(0.07, 0.07, 0.07) * a.below * a.across * (0.5 + 0.6 * a.n);
float v = length((a.uv - 0.5) * vec2(1.0, 1.2));
tone *= 1.0 - 0.12 * smoothstep(0.5, 1.0, v);
return tone;
}`,light:`
void orb(LightIn l, out vec3 c, out float a) {
float core = smoothstep(0.08, 0.04, l.r);
float bloom = exp(-l.r * l.r / 0.012);
float halo = 0.03 / (l.r * l.r + 0.03) * smoothstep(1.4, 0.4, l.r);
float ang = atan(l.uv.y, l.uv.x);
float rays = pow(abs(cos(ang * 2.0)), 40.0) * exp(-l.r * 2.4) * smoothstep(0.02, 0.1, l.r);
if (l.part < 0.5) {
a = halo * 0.6 * min(l.power, 1.5);
c = mix(uAccent, vec3(1.0), 0.15);
} else {
a = clamp(core + bloom * 0.9 + rays * 0.7, 0.0, 1.0) * min(l.power, 1.0);
c = mix(uAccent, vec3(0.92, 0.99, 1.0), core);
}
}
vec3 lightAt(LightIn l) { vec3 c; float a; orb(l, c, a); return c * a; }
float lightCover(LightIn l) { vec3 c; float a; orb(l, c, a); return a; }`,mote:`
vec4 moteAt(MoteIn m) {
float d = length(m.pc);
float disc = smoothstep(0.55, 0.1, d);
if (m.kind > 0.5) return vec4(vec3(0.9, 0.95, 1.0) * disc * m.alpha, 1.0);
float period = 1.4 + 2.2 * m.seed.z;
float ph = fract(m.time / period + m.seed.x);
float on = smoothstep(0.0, 0.07, ph) * (1.0 - smoothstep(0.1, 0.32, ph));
float star = max(smoothstep(0.1, 0.0, abs(m.pc.x)), smoothstep(0.1, 0.0, abs(m.pc.y))) * smoothstep(1.0, 0.15, d);
float a = (disc + star * 0.6 * on) * m.alpha * (0.2 + on);
vec3 tint = mix(vec3(dot(uAccent, vec3(0.2126, 0.7152, 0.0722))), uAccent, m.chroma);
vec3 c = vec3(1.0, 0.98, 0.93) + tint * m.warm * 1.5;
return vec4(c * a, 1.0);
}`}};export{e as default};
