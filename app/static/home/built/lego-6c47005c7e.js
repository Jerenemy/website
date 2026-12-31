const b=a=>[1,3,5].map(e=>{const o=parseInt(a.slice(e,e+2),16)/255;return o<=.04045?o/12.92:((o+.055)/1.055)**2.4}),S=[["#d3140c","#e8380f","#b80d10"].map(b),["#f7b500","#ffcb1f","#f59a00"].map(b),["#0a5cc4","#1580dc","#0b479f"].map(b)],A=b("#f1ece2"),p=.004,L={radius:.15,height:.11,r:.016},w=(a,e,o)=>{const t=Math.sin(a*12.9898+e*78.233+3.7)*43758.5453;return Math.floor((t-Math.floor(t))*o)};function _(a,e){const[o,t,v]=e.half,h=e.index,f=S[e.side],r=Math.max(1,Math.round(o*2/.5)),i=o*2/r;a.box({at:[0,0,0],half:[o-.03,t-.03,v-.03],r:.01,seg:1,part:[.012,.011,.01,2]});const m=(s,l,q,y)=>{const u=[0,...q.filter(n=>n>0&&n<r),r];for(let n=0;n<u.length-1;n++){const k=-o+u[n]*i,z=-o+u[n+1]*i;a.box({at:[(k+z)/2,(s+l)/2,0],half:[(z-k)/2-p,(l-s)/2-p,v-p],r:.02,seg:3,part:[...y[n%y.length],0]})}},c=f[e.step<0?0:[0,1,0,2][(e.step+e.side)%4]],g=f[(f.indexOf(c)+1+w(h,1,2))%3],x=1+w(h,2,Math.max(1,r-1)),d=t-.6;if(m(d,t,r>2?[x]:[],[c,c]),m(d-.2,d,[r-x],[g,c]),m(-t,d-.2,r>2?[x]:[],e.step<0?[A]:[c,w(h,3,3)===0?A:g]),e.step>=0){a.box({at:[0,t+.034,0],half:[o-.022,.038,v-.022],r:.018,seg:3,part:[...c,3]});return}for(let s=0;s<r;s++)for(const l of[-.25,.25])a.stud({at:[-o+(s+.5)*i,t-p,l],...L,radius:Math.min(L.radius,.45*i),part:[...c,1]})}const I=`
float panel(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u);
float z = dot(d, n);
if (z <= 0.0) return 0.0;
vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
return smoothstep(edge, -edge, max(q.x, q.y));
}
vec3 studio(vec3 d) {
vec3 c = mix(vec3(0.14, 0.20, 0.22), vec3(0.75, 0.80, 0.88), smoothstep(-0.7, 0.8, d.y));
c += vec3(1.0, 0.98, 0.94) * 5.0 * panel(d, vec3(-0.45, 0.75, 0.5), vec3(1.0, 0.25, 0.0), vec2(0.42, 0.26), 0.05);
c += vec3(1.0, 0.98, 0.95) * 2.2 * panel(d, vec3(0.85, 0.25, 0.25), vec3(0.0, 0.0, 1.0), vec2(0.5, 0.22), 0.10);
c += vec3(1.0, 0.95, 0.88) * 0.8 * panel(d, vec3(-0.85, -0.25, 0.2), vec3(0.0, 0.0, 1.0), vec2(0.6, 0.20), 0.12);
return c;
}
float studShade(vec2 at, float len, float made, vec2 key) {
float studs = max(1.0, floor(made / 0.5 + 0.5)), pitch = len / studs, radius = min(0.15, 0.45 * pitch), shade = 0.0, round_ = 0.0;
float mine = floor((at.x + 0.5 * len) / pitch);
for (int i = -1; i <= 1; i++) for (int j = 0; j < 2; j++) {
float s = mine + float(i);
if (s < 0.0 || s > studs - 1.0) continue;
vec2 q = at - vec2((s + 0.5) * pitch - 0.5 * len, j == 0 ? -0.25 : 0.25);
round_ = max(round_, exp(-max(length(q) - radius, 0.0) * 22.0));
float t = clamp(dot(q, key) / dot(key, key), 0.0, 1.0);
shade = max(shade, smoothstep(0.03 + 0.05 * t, -0.02, length(q - key * t) - radius));
}
return (1.0 - 0.42 * shade) * (1.0 - 0.38 * round_);
}
Lit lookAt(BodyIn b) {
vec3 albedo = b.part.rgb;
if (b.part.w > 2.5) {
float px = 0.7 * length(fwidth(b.box));
float ink = smoothstep(px, -px, glyphAt(b.block, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel))) * step(0.7, dot(b.nBox, b.up));
albedo = mix(albedo, dot(albedo, vec3(0.2126, 0.7152, 0.0722)) > 0.3 ? vec3(0.022, 0.018, 0.016) : vec3(0.87, 0.83, 0.74), ink);
}
vec3 across = 1.0 - b.travel - b.up;
float len = 2.0 * dot(b.ext, b.travel);
vec3 bn = b.nBox, n = b.n;
vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across));
float brick = floor(own.x / 0.5 + 40.0) + 90.0 * b.block;
vec3 warp = (vec3(hash12(vec2(brick, 1.7)), hash12(vec2(brick, 5.1)), hash12(vec2(brick, 9.4))) - 0.5) * 0.09
+ 0.09 * (valueNoise3(own * 1.9 + b.block * 3.7) - 0.5);
vec3 N = normalize(toScreen(n + warp)), V = toScreen(b.view);
float key = keyTone(n), ao = 1.0 - neighbourShade(b.box, bn);
float topward = dot(bn, b.up), y = dot(b.box, b.up);
if (b.part.w < 0.5 && b.isStep < 0.5 && topward > 0.6) {
vec3 k = uKeyDir;
vec2 thrown = -vec2(dot(k, b.travel), dot(k, across)) / max(dot(k, b.up), 0.25) * 0.11;
ao *= studShade(vec2(dot(b.box, b.travel), dot(b.box, across)), len, 2.0 * b.made, thrown + 1.0e-4);
}
if (b.part.w > 0.5 && b.part.w < 1.5) ao *= mix(0.62, 1.0, smoothstep(0.0, 0.06, y - dot(b.ext, b.up)));
vec3 body = albedo * mix(pow(albedo + 0.02, vec3(0.45)) * 1.2, vec3(1.0), smoothstep(0.1, 0.75, key));
vec3 tone = body * (0.20 + 1.12 * key) * ao;
float cosv = max(dot(N, V), 0.0), fres = 0.055 + 0.7 * pow(1.0 - cosv, 5.0);
vec3 R = reflect(-V, N);
R = normalize(R + vec3(b.screen * 0.13, 0.0));
tone += mix(body * 0.30, studio(R), mirrorOpen(b, n)) * fres * (0.35 + 0.65 * ao) * (b.part.w > 1.5 ? 0.0 : 1.0);
tone *= 1.0 + 0.20 * b.emphasis + 0.40 * b.crest;
float d2 = dot(b.toLight, b.toLight);
vec3 L = b.toLight / sqrt(d2);
float facing = clamp(0.12 + 0.88 * dot(n, L), 0.0, 1.0);
vec3 glow = (albedo + 0.03) * uAccent * b.power * 6.0 * facing * b.seen * ao / (1.0 + 2.6 * d2);
glow += uAccent * b.power * b.seen * 1.6 * pow(max(dot(n, normalize(L + b.view)), 0.0), 180.0) / (1.0 + d2);
float ending = smoothstep(0.7, 0.95, dot(bn, b.travel));
vec2 rim = abs(vec2(dot(b.box, across), y));
glow += (albedo + 0.05) * uAccent * b.joint.y * ending * (0.5 + 1.8 * smoothstep(0.5, 0.0, max(rim.x, rim.y)));
if (b.heat > 0.004) {
vec3 e = b.ext - abs(b.box) + abs(bn) * 1.0e3;
float arris = min(min(e.x, e.y), e.z);
glow += (albedo + 0.06) * uAccent * b.heat * (0.10 + 0.9 * exp(-max(arris, 0.0) / 0.07) + 0.25 * step(0.5, b.part.w) * step(b.part.w, 1.5));
}
if (b.door > 0.0 && ending > 0.5) {
float hole = 0.13 * b.door, lip = hole + 0.028 * b.door;
vec2 at = b.doorAt.zy;
float r = length(at), w = fwidth(r) + 1.0e-5;
vec2 dir = -b.doorView.zy;
float a = dot(dir, dir), half_b = dot(at, dir), c = r * r - hole * hole;
float t = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5);
float deep = min(t * b.doorView.x, b.doorDepth);
bool floor_ = t * b.doorView.x > b.doorDepth;
vec3 q = vec3(-deep, (at + dir * deep / max(b.doorView.x, 1.0e-3)).yx);
vec3 nq = floor_ ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz));
vec3 to = b.doorLight.xyz - q;
float e2 = dot(to, to) + 0.004;
vec3 inTone = body * (0.05 + 0.30 * key * exp(-deep * 12.0));
vec3 inGlow = (albedo + 0.06) * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, to / sqrt(e2)), 0.0)) * 1.1 / (0.12 + 9.0 * e2);
float inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
tone *= mix(1.0, 0.72 + 0.5 * smoothstep(-lip, lip, at.y * -1.0), onLip);
tone = mix(tone, inTone, inside); glow = mix(glow, inGlow, inside);
}
return Lit(tone, glow);
}
`;var M={config:{PLACE:{grain:.006},SHADING:{mistFloor:1,grainAmount:.004,dimSelected:.42,doorWidth:.26},LANTERN:{blend:"over"}},glsl:{air:`
vec3 airAt(AirIn a) {
float y = a.uv.y + (a.n - 0.5) * 0.06;
vec3 c = mix(vec3(0.33, 0.56, 0.60), vec3(0.22, 0.50, 0.62), smoothstep(-0.1, 1.0, y));
c = mix(c, vec3(0.52, 0.76, 0.78), 0.8 * exp(-dot(a.toCentre, a.toCentre) / 1.6));
float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
return c * (1.0 - 0.24 * smoothstep(0.35, 0.95, v));
}`,light:`
float lightCover(LightIn l) {
return l.part < 0.5 ? 0.5 * exp(-l.r * l.r * 9.0) * min(l.power, 1.4) : max(smoothstep(0.075, 0.055, l.r), 0.85 * exp(-l.r * l.r * 90.0)) * min(l.power, 1.0);
}
vec3 lightAt(LightIn l) {
vec3 warm = mix(uAccent, vec3(1.0, 0.98, 0.9), l.part < 0.5 ? 0.35 : smoothstep(0.11, 0.05, l.r));
return warm * lightCover(l);
}`},body:{kind:"mesh",mesh:_,round:.02,seat:.006,look:I,door:"round"}};export{M as default};
