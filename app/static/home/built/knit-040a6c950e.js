const y=.15,v=[15,19],f=16,c=20,l=(o,t)=>(o%t+t)%t,b=[1,0,1,1,0,0,2,2,0,0,0,1,1,1,0,0,2,0,1,1],d=[(o,t)=>{const e=Math.abs(t),n=Math.max(o,e),a=Math.min(o,e);return e>=8?e===8?1:o%2:o>7?(o+e)%4===0?2:0:a>=1&&n!==a&&n-a<=3&&n+a<=9?1:n===0?2:0},(o,t)=>{const e=l(t+Math.abs(o%8-4),10);return e<2?1:e===5?2:0},(o,t)=>{const e=Math.abs((o+5)%10-5)+Math.abs(l(t+5,10)-5);return e===5||e===4?1:e<2?2:0},(o,t)=>l(t,3)===0&&(o+(l(t,6)?2:0))%4===0?1:0,(o,t)=>b[l(t+9,20)],(o,t)=>{const e=Math.abs((o+3)%6-3),n=Math.abs(l(t+3,6)-3);return e+n===0?2:e+n===1?1:0},(o,t)=>{const e=l(t+9,7);return e<4&&Math.abs((o+4)%8-4)<=3-e?1:e===5?2:0}];function x(){const o=f,t=c*d.length,e=new Uint8Array(o*t*4);return d.forEach((n,a)=>{for(let r=0;r<c;r++)for(let i=0;i<f;i++){const s=((a*c+r)*f+i)*4;e[s+3]=n(i,r-10)*100}}),{width:o,height:t,data:e}}function m(o,t){const[e,n,a]=t.half,r=t.step<0;o.box({at:[0,0,0],half:[e-.004,n,a],r:.15,seg:7}),o.tenon({deep:.075,long:.06,part:[1,0,0,0]});const i=3;for(const s of[-1,1])for(let p=0;p<i;p++){const h=((p+.5)/i-.5)*(r?2*a-.3:2*n-.42)-(r?0:.07);r?o.box({at:[h*(e/a),-n,s*(a-.066)],half:[.023,.082,.023],r:.0225,seg:2,part:[2,0,1,0]}):o.box({at:[-e,h,s*(a-.066)],half:[.082,.023,.023],r:.0225,seg:2,part:[2,0,0,0]})}}const u=`
uniform sampler2D uPaint;
const vec3 OAT = vec3(0.66, 0.57, 0.43), RUST = vec3(0.46, 0.105, 0.040), DENIM = vec3(0.060, 0.115, 0.225), SPRUCE = vec3(0.055, 0.155, 0.125), HEATHER = vec3(0.34, 0.31, 0.30);
void yarns(float id, out vec3 a, out vec3 b, out vec3 c) {
float k = mod(id, 7.0);
if (k < 1.0) { a = OAT; b = RUST; c = DENIM; }
else if (k < 2.0) { a = DENIM; b = OAT; c = RUST; }
else if (k < 3.0) { a = HEATHER; b = OAT; c = DENIM; }
else if (k < 4.0) { a = OAT; b = SPRUCE; c = RUST; }
else if (k < 5.0) { a = SPRUCE; b = OAT; c = RUST; }
else if (k < 6.0) { a = RUST; b = OAT; c = DENIM; }
else { a = OAT; b = DENIM; c = RUST; }
}
vec3 mine(BodyIn b, vec3 v) { return vec3(dot(v, b.travel), dot(v, b.up), dot(v, 1.0 - b.travel - b.up)); }
Lit wool(BodyIn b, vec3 yarn, vec3 own, float deep, float ao) {
vec3 n = turn(texel(SLOT, 1), normalize(b.travel * own.x + b.up * own.y + (1.0 - b.travel - b.up) * own.z));
float key = keyTone(n), graze = 1.0 - max(dot(b.n, b.view), 0.0), haze = graze * graze * graze;
vec3 tone = yarn * mix(vec3(1.10, 0.94, 0.86), vec3(1.0), smoothstep(0.1, 0.7, key)) * (0.13 + 0.98 * key) * deep * ao;
tone += (0.6 * yarn + 0.09) * haze * (0.25 + 0.75 * key) * ao;
tone *= 1.0 + 0.16 * b.emphasis + 0.30 * b.crest;
float d2 = dot(b.toLight, b.toLight), to = clamp(0.25 + 0.75 * dot(n, b.toLight / sqrt(d2)), 0.0, 1.0);
vec3 glow = uAccent * b.power * 2.1 * b.seen * ao / (1.0 + 2.4 * d2) * ((yarn + 0.02) * to * deep + 0.25 * haze);
glow += uAccent * b.heat * (0.30 * yarn * deep + 0.25 * haze);
return Lit(tone, glow);
}
Lit lookAt(BodyIn b) {
vec3 own = mine(b, b.box), no = mine(b, b.nBox), ext = mine(b, b.ext), an = abs(no), ground, second, third;
float id = b.block, ao = 1.0 - neighbourShade(b.box, b.nBox);
yarns(id, ground, second, third);
if (b.part.x > 1.5) {
float s = (b.part.z > 0.5 ? own.y + ext.y : own.x + ext.x), ply = sin(s * 120.0 + (own.z + own.y) * 90.0);
return wool(b, OAT * 1.05, no + 0.25 * ply * vec3(1.0, 0.4, 0.2), (0.86 + 0.14 * ply) * smoothstep(0.088, 0.045, abs(s)), 1.0 - 0.6 * (1.0 - ao));
}
if (b.part.x > 0.5) {
float rib = sin((own.y + own.z) * 95.0);
Lit in_ = wool(b, ground * 0.8, no, 0.62 + 0.25 * rib, ao);
in_.glow += ground * uAccent * b.joint.x * 0.9;
return in_;
}
float face = an.y > an.x && an.y > an.z ? 1.0 : an.x > an.z ? 0.0 : 2.0, flip = face == 0.0 ? -sign(no.x) : sign(no.z);
vec2 p = face == 1.0 ? vec2(own.x, -own.z) : face == 0.0 ? vec2(flip * own.z, own.y) : vec2(flip * own.x, own.y);
vec2 size = face == 1.0 ? ext.xz : face == 0.0 ? ext.zy : ext.xy;
vec2 count = 2.0 * floor(size * vec2(${v.map(o=>o.toFixed(1)).join(", ")})) + 1.0, st = p * count / (2.0 * size) + 0.5;
float px = length(fwidth(b.box)), much = px * 15.0;
float plain = smoothstep(0.55, 1.1, much), fine = 1.0 - smoothstep(0.16, 0.40, much);
float col = floor(st.x), x = fract(st.x) - 0.5, side = sign(x), v = st.y - 1.15 * abs(x) + 0.5, row = floor(v), t = v - row - 0.5, u = abs(x) * 4.0 - 1.0;
float over_ = 1.0 - 0.9 * u * u, along = 1.0 - 3.2 * t * t, hump = over_ * along;
vec2 slope = 0.22 * vec2(side * (6.4 * t * 1.15 * over_ - 7.2 * u * along), -6.4 * t * over_);
float ply = sin((t * 3.0 + u * 1.2) * 6.2832);
#ifdef LITE
float hair = hash12(floor(p * 170.0) + id) - 0.5;
#else
float hair = vnoise(p * 170.0 + id * 7.0) + 0.6 * vnoise(vec2(p.x * 40.0 + p.y * 60.0, p.y * 300.0)) - 0.8;
#endif
slope += fine * (vec2(0.6 * side, 0.8) * ply * 0.13 + 0.45 * hair);
float work = 0.0;
if (face != 1.0 || b.isStep < 0.5) {
float chart = face == 1.0 ? 0.0 : mod(id * 3.0 + face * 2.0 + floor(id / 7.0), ${d.length}.0);
work = floor(textureLod(uPaint, vec2((min(abs(col), 15.0) + 0.5) / ${f}.0, (chart * ${c}.0 + clamp(row, -10.0, 9.0) + 10.5) / ${c*d.length}.0), 0.0).a * 2.55 + 0.5);
}
vec3 yarn = work < 0.5 ? ground : work < 1.5 ? second : third;
yarn *= 0.88 + 0.24 * hash12(vec2(col + id * 31.0, row + face * 17.0));
yarn *= 1.0 + 0.30 * hair * fine;
float deep = mix(0.30 + 0.70 * smoothstep(-0.15, 0.80, hump), 0.72, plain);
slope *= 1.0 - plain;
if (b.isStep > 0.5 && no.y > 0.6) {
float fit = glyphFit(b.ext, b.travel), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), fit), lay = (own.x + 0.8 * own.z) * 165.0;
d += 0.004 * cos(lay) * fine;
float in_ = smoothstep(0.7 * px, -0.7 * px, d - 0.007), pressed = smoothstep(0.045, 0.0, d);
vec2 g = glyphSlope(id, glyphPlace(b.box, b.travel, b.up), fit), thread = vec2(0.78, 0.62) * sin(lay) * 0.42 * fine;
vec2 round_ = g * 0.9 * smoothstep(-0.052, 0.0, d) + thread;
slope = mix(slope * (1.0 - 0.5 * pressed), vec2(round_.x, -round_.y), in_);
vec3 silk = second * (1.02 + 0.14 * cos(lay) * fine);
yarn = mix(yarn * (1.0 - 0.42 * pressed), silk, in_); deep = mix(deep, 1.0, in_);
}
vec3 lean = face == 1.0 ? vec3(slope.x, 0.0, -slope.y) : face == 0.0 ? vec3(0.0, slope.y, flip * slope.x) : vec3(flip * slope.x, slope.y, 0.0);
vec3 n = no - 0.55 * lean;
float least = min(an.x, min(an.y, an.z)), most = max(an.x, max(an.y, an.z)), mid = an.x + an.y + an.z - least - most, off = (most - mid) / 0.27;
if (off < 1.0) {
vec3 run = an.x == least ? vec3(1.0, 0.0, 0.0) : an.y == least ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
vec3 out_ = normalize(no * (1.0 - run)), aside = cross(run, out_) * sign(dot(cross(run, out_), no / most) + 1.0e-4);
float way = dot(an, run.yzx) > dot(an, run.zxy) ? off : -off, turn_ = fract(dot(own, run) * 13.0 + 0.34 * way) - 0.5;
float in_ = smoothstep(1.0, 1.0 - min(0.9, px * 26.0), off), bulge = 1.0 - 3.4 * turn_ * turn_;
vec3 cord = normalize(out_ + (cross(run, out_)) * way * 0.75 - run * turn_ * 1.5 * (1.0 - plain) + 0.16 * hair * fine);
yarn = mix(yarn, mix(second, ground, 0.10) * (0.92 + 0.10 * hair), in_); n = mix(n, cord, in_);
deep = mix(deep * (1.0 - 0.45 * smoothstep(1.9, 1.0, off)), mix(0.42 + 0.58 * bulge, 0.8, plain) * (1.0 - 0.35 * off * off), in_);
} else deep *= 1.0 - 0.45 * smoothstep(1.9, 1.0, off);
Lit lit = wool(b, yarn, n, deep, ao);
lit.glow += yarn * uAccent * b.joint.y * smoothstep(0.7, 0.95, no.x) * deep * 0.9;
if (b.door > 0.0 && no.x > 0.7) {
float hole = 0.14 * b.door, lip = hole + 0.045 * b.door;
vec2 at = b.doorAt.zy, dir = -b.doorView.zy;
float r = length(at), w = fwidth(r) + 1.0e-5, a = dot(dir, dir), half_b = dot(at, dir), c = r * r - hole * hole;
float far = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5), down = min(far * b.doorView.x, b.doorDepth);
vec3 q = vec3(-down, (at + dir * down / max(b.doorView.x, 1.0e-3)).yx), nq = far * b.doorView.x > b.doorDepth ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz)), to = b.doorLight.xyz - q;
float e2 = dot(to, to) + 0.004, inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
float spoke = sin(atan(at.y, at.x) * 26.0);
vec3 rim = second * (0.13 + 0.98 * keyTone(b.n)) * (0.75 + 0.25 * spoke) * ao;
vec3 stuff = ground * (0.75 + 0.25 * sin(q.x * 130.0));
lit.tone = mix(mix(lit.tone, rim, onLip), stuff * 0.10 * exp(-down * 9.0), inside);
lit.glow = mix(lit.glow, (stuff + 0.05) * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, to / sqrt(e2)), 0.0)) * 1.1 / (0.12 + 9.0 * e2), inside);
}
return lit;
}
`;var w={config:{PLACE:{grain:.007,noiseScale:1.4,drift:[.008,.012]},SHADING:{ambient:.06,fill:.24,mistFloor:.95,dimSelected:.32,grainAmount:.004,doorWidth:.28},LANTERN:{blend:"over",haloSize:2.8,trailGain:.16},DUST:{ambientCount:110,fall:[.004,.009],wander:.05,size:[1.4,2.4],alpha:[.05,.13],twinkle:.4}},glsl:{air:`
vec3 airAt(AirIn a) {
float h = smoothstep(-0.1, 1.05, a.uv.y + (a.n - 0.5) * 0.16);
vec3 c = mix(vec3(0.335, 0.262, 0.196), vec3(0.500, 0.425, 0.340), h);
vec2 d = (a.uv - vec2(0.18, 0.92)) * vec2(a.aspect, 1.0);
c += vec3(0.20, 0.165, 0.115) * exp(-dot(d, d) / 0.9) * (0.85 + 0.3 * a.n);
c *= 1.0 - 0.13 * a.below * a.across;
return c * (1.0 - 0.26 * smoothstep(0.40, 1.0, length((a.uv - 0.5) * vec2(1.0, 1.15))));
}`,light:`
float ballOf(LightIn l, out vec3 c) {
const float R = 0.118;
vec2 q = l.uv * 1.4 / R; float r = length(q), aa = max(fwidth(r), 1.0e-3);
vec3 n = vec3(q, sqrt(max(1.0 - r * r, 0.0)));
float t = l.time * 0.25; n.xz = mat2(cos(t), -sin(t), sin(t), cos(t)) * n.xz;
float over_ = 0.0, wound = 0.0;
for (int i = 0; i < 4; i++) {
float k = float(i); vec3 axis = normalize(vec3(sin(k * 2.4 + 0.5), cos(k * 1.7), sin(k * 4.1 + 1.0)));
float w = dot(n, axis), belt = smoothstep(0.42, 0.38, abs(w - 0.1 * sin(k * 5.0))), thread = 0.5 + 0.5 * cos(w * 42.0);
wound = mix(wound, 0.35 + 0.65 * thread, belt); over_ = mix(over_, 1.0 - 0.25 * smoothstep(0.25, 0.40, abs(w)), belt);
}
c = mix(uAccent * vec3(0.95, 0.62, 0.36), mix(uAccent, vec3(1.0, 0.95, 0.80), 0.55), wound * over_) * (1.08 - 0.34 * r * r);
c = mix(c, vec3(1.0, 0.97, 0.88), 0.35 * exp(-r * r * 2.5));
return smoothstep(1.0 + aa, 1.0 - aa, r + 0.012 * sin(atan(q.y, q.x) * 23.0));
}
float lightCover(LightIn l) {
vec3 c; if (l.part < 0.5) return 0.42 * exp(-l.r * l.r * 5.0) * min(l.power, 1.4);
return max(ballOf(l, c), 0.5 * exp(-l.r * l.r * 34.0)) * min(l.power, 1.0);
}
vec3 lightAt(LightIn l) {
if (l.part < 0.5) return uAccent * lightCover(l);
vec3 c; float in_ = ballOf(l, c), haze = 0.5 * exp(-l.r * l.r * 34.0);
return mix(uAccent * haze, c * (1.0 + 0.3 * max(l.power - 1.0, 0.0)), in_) * min(l.power, 1.0);
}`,mote:`
vec4 moteAt(MoteIn m) {
float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
return vec4((vec3(1.0, 0.92, 0.78) * 0.9 + uAccent * m.warm * 1.6) * a, 1.0);
}`},paint:x,body:{kind:"mesh",mesh:m,round:.15,look:u,door:"round",echo:!1}};export{w as default};
