const S=.17,m=.17*(1-Math.SQRT1_2),f=.025;function g(a,l){const c=l.half,t=[.036,.052,.052],e=c.map((o,n)=>o-t[n]),i=o=>{const[n,r,s]=o.map((h,d)=>Math.max(0,1-(h/e[d])**2));return n*r+r*s+s*n},p=o=>{const n=o.map((r,s)=>Math.abs(r)-e[s]+.17);return Math.hypot(...n.map(r=>Math.max(r,0)))+Math.min(Math.max(...n),0)-.17-.058*i(o)};a.carve({half:e,field:p,r:.17,seg:5,grid:8}),a.tenon({deep:l.step<0?.25:.2,long:.05,part:[1,0,0,0]});for(let o=0;o<3;o++)for(const n of[-1,1])for(const r of[-1,1]){const s=(o+1)%3,h=(o+2)%3,d=[0,0,0],b=[f,f,f];d[s]=n*(e[s]-m),d[h]=r*(e[h]-m),b[o]=e[o]-m+f,a.box({at:d,half:b,r:f-5e-4,seg:2,part:[2,o,0,0]})}}const y=.55,w=3.2,x=new Map;function _(a,l,c,t){let e=x.get(a);(!e||c<e.time)&&x.set(a,e={time:c,lift:t.lift,emphasis:t.emphasis,aloft:t.aloft,ahead:0,behind:0,front:1});const i=Math.min(c-e.time,.1);if(i>0){const p=Math.abs(t.lift-e.lift)/i+.8*Math.abs(t.emphasis-e.emphasis)/i+4*Math.abs(t.aloft-e.aloft)/i,o=Math.exp(-i/w);e.ahead*=o,e.behind*=o,e.front<1?(e.front=Math.min(1,e.front+i/y),e.front===1&&(e.ahead=e.behind)):p>.25&&e.behind<.8&&(e.front=0,e.ahead=e.behind,e.behind=1),e.time=c,e.lift=t.lift,e.emphasis=t.emphasis,e.aloft=t.aloft}return[e.ahead,e.behind,e.front,0]}const v=[[.011,.042,.3],[.005,.125,.056],[.3,.006,.02],[.25,.096,.006],[.12,.015,.25]],u=a=>`vec3(${a.map(l=>l.toFixed(4)).join(", ")})`,z=`
Lit lookAt(BodyIn b) {
vec3 across = 1.0 - b.travel - b.up;
#define MINE(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
#define THEIRS(v) (b.travel * (v).x + b.up * (v).y + across * (v).z)
vec4 q = texel(SLOT, 1);
vec3 own = MINE(b.box), no = MINE(b.nBox), ext = MINE(b.ext), an = abs(no), eye = MINE(unturn(q, b.view)), dye;
float id = b.block, k = mod(id, ${v.length}.0), px = length(fwidth(b.box)), ao = 1.0 - neighbourShade(b.box, b.nBox), d2 = dot(b.toLight, b.toLight);
dye = ${v.slice(0,-1).map((a,l)=>`k < ${l+1}.0 ? ${u(a)} : `).join("")}${u(v.at(-1))};
vec3 L = b.toLight / sqrt(d2), lamp = uAccent * b.power * b.seen * ao / (1.0 + 2.2 * d2);
vec3 bright = mix(dye * 2.3, vec3(dot(dye, vec3(0.5, 0.4, 0.3))) + 0.10, 0.17);
if (b.part.x > 1.5) {
vec3 run = b.part.y < 0.5 ? vec3(1.0, 0.0, 0.0) : b.part.y < 1.5 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0), side = normalize(vec3(1.0) - run - 2.0 * run.zxy);
float turn_ = fract(dot(own, run) * 15.0 + 0.32 * atan(dot(no, side), dot(no, cross(run, side)))) - 0.5, plain = smoothstep(0.35, 0.8, px * 15.0), ply = mix(1.0 - 3.2 * turn_ * turn_, 0.72, plain);
vec3 n = turn(q, normalize(THEIRS(no - run * turn_ * 1.5 * (1.0 - plain))));
float key = keyTone(n), sheen = pow(max(1.0 - abs(dot(normalize(unturn(q, n)), THEIRS(run))), 0.0), 2.0) * pow(max(dot(n, normalize(b.view + vec3(0.2, 1.0, 0.4))), 0.0), 8.0);
vec3 silk = bright * (0.55 + 0.45 * ply);
return Lit((silk * (0.10 + 0.85 * key) * ply + (bright + 0.10) * 0.55 * sheen * key) * ao * (1.0 + 0.2 * b.emphasis), silk * lamp * 2.4 * clamp(0.3 + 0.7 * dot(n, L), 0.0, 1.0));
}
if (b.part.x > 0.5) return Lit(dye * 0.06 * ao, dye * uAccent * b.joint.x * 0.9);
float face = an.y > an.x && an.y > an.z ? 1.0 : an.x > an.z ? 0.0 : 2.0;
vec3 N0 = face == 1.0 ? vec3(0.0, 1.0, 0.0) : face == 0.0 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0);
vec2 p = face == 1.0 ? own.xz : face == 0.0 ? own.zy : own.xy, size = face == 1.0 ? ext.xz : face == 0.0 ? ext.zy : ext.xy;
float slow = vnoise(p * 2.3 + vec2(id * 7.1, face * 5.3)), wander = vnoise(p * 5.1 + vec2(face * 9.7, id * 3.9));
float over_ = 0.0;
for (int i = 0; i < (b.isStep > 0.5 && face == 1.0 ? 1 : 2); i++) {
vec3 own_ = hash33(vec3(id, face, float(i)) * 7.3 + 1.9); float a = 6.2832 * own_.x, c = cos(a), s = sin(a);
vec2 w = mat2(c, -s, s, c) * p; float bow = 0.35 + 0.8 * own_.y;
float to = w.y + bow * w.x * w.x + 0.16 * (slow - 0.5) + (float(i) * 0.46 - 0.30) + 0.03 * (wander - 0.5), broad = 0.20 + 0.14 * own_.z;
over_ = max(over_, smoothstep(-0.008 - px, 0.030 + px, to) * smoothstep(broad * 1.7, broad * 0.2, to) * (0.70 + 0.30 * wander) * (1.0 - 0.45 * float(i)));
}
if (b.isStep > 0.5 && face == 1.0) over_ *= 0.35;
vec4 hand = noteOf(b.block, 0);
float at = 0.5 + 0.42 * own.x / ext.x + 0.30 * (dot(p, p) - 0.12) + 0.10 * (slow - 0.5), gone = smoothstep(at - 0.03, at + 0.03, hand.z * 1.45 - 0.2);
over_ = max(over_, (b.isStep > 0.5 && face == 1.0 ? 0.62 : 0.92) * mix(hand.x, hand.y, gone) * (0.70 + 0.30 * smoothstep(0.25, 0.7, slow)));
vec2 rim = size - abs(p); float in_ = min(rim.x, rim.y), along = rim.x < rim.y ? p.y : p.x, tuck = smoothstep(0.24, 0.05, in_) * smoothstep(0.02, 0.20, max(rim.x, rim.y));
float fold = tuck * (sin(along * 46.0 + 5.0 * slow + id * 2.0) * 0.5 + 0.5 * sin(along * 27.0 + id + face * 3.0));
vec3 round_ = no + 0.13 * fold * (rim.x < rim.y ? (face == 1.0 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0)) : (face == 0.0 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)));
vec2 fan = 0.62 * p / size; round_ = normalize(round_ + (face == 1.0 ? vec3(fan.x, 0.0, fan.y) : face == 0.0 ? vec3(0.0, fan.yx) : vec3(fan, 0.0)));
vec3 aside = normalize(eye - round_ * dot(eye, round_) + 1.0e-3), cross_ = cross(round_, aside);
vec3 thread = normalize(round_ + aside * mix(0.50, -0.62, over_) + cross_ * 0.38 * (wander - 0.5) * (1.0 - 0.5 * over_));
float down = dot(thread, eye), shine = pow(max(1.0 - down * down, 0.0), 1.35), graze = 1.0 - max(dot(round_, eye), 0.0), edge = graze * graze * graze;
#ifndef LITE
float close_ = smoothstep(0.55, 0.22, px * 85.0);
if (close_ > 0.0) shine *= 1.0 + close_ * 0.42 * (valueNoise(own * vec3(85.0) + id) - 0.5);
#endif
float gold = 0.0, lay = 0.0, close = 0.0; vec3 lean = round_;
if (b.isStep > 0.5 && no.y > 0.6) {
float fit = glyphFit(b.ext, b.travel); vec2 on = glyphPlace(b.box, b.travel, b.up), g = glyphSlope(id, on, fit); float d = glyphAt(id, on, fit) - 0.004;
close = smoothstep(0.34, 0.13, px * 26.0); lay = sin((own.x + 0.8 * own.z) * 165.0) * close;
gold = smoothstep(0.7 * px, -0.7 * px, d);
shine *= 1.0 - 0.80 * smoothstep(0.075, 0.0, d);
vec2 up_ = g * 0.85 * smoothstep(-0.05, 0.0, d) + vec2(0.78, 0.62) * lay * 0.32;
lean = normalize(mix(round_, round_ + vec3(up_.x, 0.0, up_.y), gold));
}
vec3 n = turn(q, THEIRS(lean)); float key = keyTone(n), lit = key * (0.52 + 0.80 * key);
vec3 tone = dye * (0.02 + 0.09 * lit) + bright * shine * (0.030 + 0.74 * lit) + (bright + 0.06) * edge * (0.12 + 1.30 * lit);
float facing = clamp(0.30 + 0.70 * dot(n, L), 0.0, 1.0);
vec3 glow = lamp * (bright * 2.0 * facing * (0.22 + 0.78 * shine) + (bright + 0.05) * 1.5 * edge);
if (gold > 0.0) {
vec3 wire = vec3(1.0, 0.60, 0.19); float gleam = pow(max(dot(n, normalize(b.view + vec3(0.25, 1.0, 0.45))), 0.0), 14.0);
tone = mix(tone, wire * (0.10 + 0.80 * key) * (0.86 + 0.22 * lay) + vec3(1.0, 0.82, 0.50) * 0.45 * gleam, gold);
glow = mix(glow, lamp * wire * 2.4 * facing, gold);
}
tone *= ao * (1.0 + 0.18 * b.emphasis + 0.25 * b.crest);
glow += uAccent * (b.heat * 0.6 * (dye + bright * shine) + b.joint.y * smoothstep(0.7, 0.95, no.x) * dye * 1.2);
if (b.door > 0.0 && no.x > 0.7) {
float hole = 0.112 * b.door, lip = hole + 0.026 * b.door;
vec2 o = b.doorAt.zy, dir = -b.doorView.zy;
float r = length(o), w = fwidth(r) + 1.0e-5, a = dot(dir, dir), half_b = dot(o, dir), c = r * r - hole * hole;
float far = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5), depth = min(far * b.doorView.x, b.doorDepth);
vec3 i = vec3(-depth, (o + dir * depth / max(b.doorView.x, 1.0e-3)).yx), ni = far * b.doorView.x > b.doorDepth ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -i.yz)), to = b.doorLight.xyz - i;
float e2 = dot(to, to) + 0.004, inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
vec3 rimmed = vec3(1.0, 0.60, 0.19) * (0.10 + 0.8 * key) * (0.75 + 0.25 * sin(atan(o.y, o.x) * 30.0)) * ao;
tone = mix(mix(tone, rimmed, onLip), dye * 0.05 * exp(-depth * 9.0), inside);
glow = mix(glow, (bright + 0.02) * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(ni, to / sqrt(e2)), 0.0)) * 1.3 / (0.12 + 9.0 * e2), inside);
}
return Lit(tone, glow);
}
`;var k={config:{PLACE:{grain:.007,noiseScale:1.1,drift:[.006,0]},SHADING:{ambient:.05,fill:.24,mistFloor:.95,dimSelected:.36,grainAmount:.004,doorWidth:.28,doorDrop:.245},LANTERN:{haloSize:3,trailGain:.2},DUST:{ambientCount:40,fall:[.002,.006],wander:.05,size:[1,1.8],alpha:[.05,.14],twinkle:.5}},glsl:{air:`
vec3 airAt(AirIn a) {
vec2 d = (a.uv - vec2(0.24, 0.98)) * vec2(a.aspect, 1.0);
float lit = exp(-dot(d, d) / 1.15);
vec3 c = vec3(0.0060, 0.0036, 0.0048) + vec3(0.046, 0.0185, 0.0125) * lit * (0.86 + 0.28 * a.n);
c += vec3(0.0125, 0.0046, 0.0050) * exp(-dot(a.toCentre, a.toCentre) / 0.9);
return c * (1.0 - 0.30 * smoothstep(0.40, 1.0, length((a.uv - 0.5) * vec2(1.0, 1.15))));
}`,light:`
vec3 lightAt(LightIn l) {
float r = l.r;
if (l.part < 0.5) return uAccent * 0.050 / (r * r + 0.07) * smoothstep(1.6, 0.4, r) * 0.42 * l.power;
float glass = smoothstep(0.092, 0.080, r), flame = exp(-dot(l.uv * vec2(1.5, 0.9), l.uv * vec2(1.5, 0.9)) / 0.0011);
return (uAccent * glass * (0.55 + 0.35 * smoothstep(0.0, 0.085, r)) + vec3(1.0, 0.93, 0.78) * flame + uAccent * 0.42 * exp(-r * r / 0.024)) * min(l.power, 1.3);
}`},body:{kind:"mesh",mesh:g,round:.17,seat:.02,look:z,notes:{count:1,at:_},door:"round",echo:!1}};export{k as default};
