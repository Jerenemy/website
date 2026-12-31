const W=384,N=4,I=3,D=64,F=1216,x=Math.PI*2,y="#000",C=l=>()=>{l=l+1831565813|0;let r=Math.imul(l^l>>>15,1|l);return r=r+Math.imul(r^r>>>7,61|r)^r,((r^r>>>14)>>>0)/4294967296},k=["#d3122a","#a80a24","#ef3a2c","#7f0a2c"],S=["#ffb21e","#ff8a12","#ffd563","#f26a10"],g=["#1546d6","#0c2a9e","#2b7bf0","#071a6c"],T=["#0b9c9a","#12c0b0","#067078","#6fe0d0"],O=["#1c9a4a","#0d6b38","#5fc046","#a6d84a"],z=["#7a22c8","#5214a0","#a94be8","#c986f5"],u=["#fdf6e6","#e8f0ee","#fbe0c0","#dfe6f4"],A=[{field:g,bloom:k,spark:S,leaf:T},{field:z,bloom:S,spark:k,leaf:O},{field:k,bloom:u,spark:S,leaf:g}];function q(l,r){const c=f=>f[Math.floor(r()*f.length)],e=(f,d,h=2.1)=>{l.beginPath(),d(),l.fillStyle=f,l.fill(),l.strokeStyle=y,l.lineWidth=h,l.stroke()},t=(f,d,h)=>e(f,()=>{d.forEach((v,m)=>m?l.lineTo(...v):l.moveTo(...v)),l.closePath()},h);return{g:l,roll:r,any:c,pane:e,poly:t,disc:(f,d,h,v,m)=>e(f,()=>l.arc(d,h,v,0,x),m),petal:(f,d,h,v,m,b,p,w)=>{l.save(),l.translate(d,h),l.rotate(v),e(f,()=>{const L=m+(b-m)*.6;l.moveTo(m,0),l.quadraticCurveTo(L,-p*1.5,b,0),l.quadraticCurveTo(L,p*1.5,m,0)},w),l.restore()},line:(f,d=2.1)=>{l.beginPath(),f.forEach((h,v)=>v?l.lineTo(...h):l.moveTo(...h)),l.strokeStyle=y,l.lineWidth=d,l.stroke()},field:(f,d=6,h=.5)=>{const v=100/d;for(let m=-1;m<=d*2;m++)for(let b=-1;b<=d;b++){const p=b*v+(m&1)*v/2,w=m*v*h;t(c(f),[[p,w-v*h],[p+v/2,w],[p,w+v*h],[p-v/2,w]],1.5)}},rays:(f,d,h,v,m=0)=>{for(let b=0;b<v;b++){const p=m+b/v*x,w=m+(b+1)/v*x;t(h[b%h.length],[[f,d],[f+160*Math.cos(p),d+160*Math.sin(p)],[f+160*Math.cos(w),d+160*Math.sin(w)]],1.7)}}}}const E=[({disc:l,petal:r,field:c},e)=>{c(e.field),l(e.field[3],50,50,41);for(let t=0;t<12;t++)r(t%2?e.bloom[0]:e.spark[0],50,50,t/12*x,15,40,7);for(let t=0;t<12;t++)l(t%2?e.spark[2]:e.leaf[1],50+36*Math.cos((t+.5)/12*x),50+36*Math.sin((t+.5)/12*x),3.6,1.5);l(e.bloom[2],50,50,15.5);for(let t=0;t<6;t++)r(e.spark[2],50,50,t/6*x,4,14,3.4,1.5);l(e.spark[1],50,50,4.4)},({rays:l,petal:r,line:c,poly:e,disc:t,any:a},n)=>{l(50,6,[n.field[0],n.field[2],n.field[1],n.field[0],n.field[3]],26,.1),t(n.spark[2],50,6,11);for(const[o,i,s]of[[26,46,1],[52,33,1.12],[77,50,.95]]){c([[o,i],[o+(50-o)*.14,74],[o+(50-o)*.2,101]],4),r(a(n.leaf),o+(50-o)*.18,98,-1,0,34*s,5),r(a(n.leaf),o+(50-o)*.18,98,-2.14,0,34*s,5);for(const[f,d,h]of[[-2.5,0,21],[-.64,0,21],[-2.05,2,25],[-1.09,2,25],[-1.57,1,27]])r(n.bloom[d],o,i+8,f,0,h*s,6*s);e(n.spark[0],[[o-5,i+5],[o+5,i+5],[o,i+14]],1.6)}},({rays:l,poly:r,disc:c,pane:e,g:t},a)=>{l(62,36,[a.spark[2],a.spark[0],a.spark[3],a.spark[1]],22),c(a.bloom[2],62,36,13);const n=[[a.field[2],48,9,.4],[a.field[0],58,10,2],[a.leaf[0],70,8,3.6],[a.leaf[2],82,6,5]];for(const[o,i,s,f]of n)e(o,()=>{t.moveTo(-5,110),t.lineTo(-5,i);for(let d=-5;d<=105;d+=5)t.lineTo(d,i+s*Math.sin(d*.062+f));t.lineTo(105,110),t.closePath()});for(let o=0;o<4;o++)e([u[1],a.field[2],u[3],T[3]][o],()=>{const i=15-o*3.6;t.moveTo(60-i*.3,56),t.bezierCurveTo(30-i,66,74-i,78,40-i*1.4,104),t.lineTo(40+i*1.4,104),t.bezierCurveTo(74+i,78,30+i,66,60+i*.3,56)},1.6)},({field:l,petal:r,disc:c,line:e,any:t},a)=>{l(a.field,5,.6);for(const n of[0,1]){const o=i=>n?Math.PI-i:i;for(const[i,s,f,d]of[[-.85,44,14,0],[.6,36,13,1]]){r(a.bloom[d],50,48,o(i),2,s,f,2.4),r(a.spark[0],50,48,o(i),10,s*.78,f*.55,1.6);const h=50+Math.cos(o(i))*s*.72,v=48+Math.sin(i)*s*.72;c(t(a.leaf),h,v,3.4,1.5)}r(a.spark[2],50,48,o(-.12),3,26,5,1.6),e([[50,36],[n?40:60,18]],1.6)}r(a.leaf[2],50,48,1.571,-14,22,4,2)},({disc:l},r)=>{const c=[r.spark[2],r.spark[0],r.spark[1],r.bloom[0],r.bloom[1],r.field[2],r.field[0],r.field[1],r.field[3],r.field[3],r.field[3]];for(let e=10;e>=0;e--)for(let t=-1;t<7;t++)l(c[(e+(t*7+e*3)%2+11)%11],t*17+(e&1)*8.5,e*10-3,10,1.9)},({poly:l,field:r,disc:c},e)=>{r(e.field,7,.7);const t=(o,i,s,f)=>Array.from({length:o*2},(d,h)=>{const v=f+h/o*Math.PI,m=h%2?s:i;return[50+m*Math.cos(v),50+m*Math.sin(v)]}),a=t(8,46,26,0),n=t(8,26,14,Math.PI/8);for(let o=0;o<16;o++)l(o%2?e.bloom[0]:e.bloom[1],[[50,50],a[o],a[(o+1)%16]],1.8);for(let o=0;o<16;o++)l(o%2?e.spark[0]:e.spark[2],[[50,50],n[o],n[(o+1)%16]],1.5);c(e.leaf[1],50,50,7)},({rays:l,petal:r,disc:c,line:e,any:t,pane:a,g:n},o)=>{l(50,40,[o.field[0],o.field[1],o.field[2]],21,.2),a(o.leaf[2],()=>n.ellipse(50,106,70,18,0,0,x));for(const[i,s]of[[20,40],[32,22],[50,14],[68,22],[80,40],[36,46],[64,46]])e([[50,92],[50,66],[(50+i)/2,(66+s)/2+4],[i,s]],4.2);for(let i=0;i<46;i++){const s=i*2.4,f=4.9*Math.sqrt(i);r(t(o.leaf),50+f*Math.cos(s)*1.15,37+f*Math.sin(s)*.92,s+.5,-6,7,3.6,1.4)}for(const[i,s]of[[24,34],[40,22],[60,28],[76,38],[48,44],[34,50],[66,52]])c(t(o.spark),i,s,4.6,1.8)},({field:l,pane:r,g:c,disc:e,petal:t,any:a,poly:n},o)=>{l(o.field,8,.6);for(let i=0;i<3;i++){const s=18+i*32;r(o.bloom[1],()=>{c.moveTo(s-13,101),c.lineTo(s-13,46),c.quadraticCurveTo(s-12,32,s,24),c.quadraticCurveTo(s+12,32,s+13,46),c.lineTo(s+13,101)},2.6);for(let f=0;f<5;f++)n(a(f%2?o.spark:o.bloom),[[s,38+f*13],[s+9,46+f*13],[s,54+f*13],[s-9,46+f*13]],1.6)}for(const i of[34,66]){e(o.spark[1],i,13,10);for(let s=0;s<4;s++)t(o.spark[2],i,13,s/4*x+.785,1,9,3,1.3)}},({rays:l,disc:r,pane:c,g:e},t)=>{l(40,34,[t.field[3],t.field[1],t.field[0],t.field[1]],25,.3);for(const[a,n]of[[27,t.field[2]],[20,t.leaf[3]]])r(n,40,34,a);r(u[0],40,34,13);for(let a=0;a<6;a++)c([t.leaf[0],t.field[2],t.leaf[2],t.field[0],t.leaf[1],t.field[1]][a],()=>{const n=60+a*7.4;e.moveTo(-5,110);for(let o=-5;o<=105;o+=3)e.lineTo(o,n+3.2*Math.sin(o*.13+a*1.9));e.lineTo(105,110),e.closePath()},1.9);for(let a=0;a<5;a++)c(u[a%4],()=>e.ellipse(40+3*Math.sin(a*2.1),65+a*7.4,9-a,1.9,0,0,x),1.3)}],M=({poly:l,disc:r,any:c,g:e},t)=>{e.fillStyle=u[0],e.fillRect(0,0,100,100);for(let a=0;a<8;a++)for(let n=0;n<4;n++)e.save(),e.translate(50,50),e.rotate(n*Math.PI/2),e.translate(-50,-50),l((a+n)%2?c(t.field):c(t.bloom),[[a*12.5,0],[(a+1)*12.5,0],[Math.min(86.5,(a+1)*12.5),13.5],[Math.max(13.5,a*12.5),13.5]],1.7),e.restore();for(const a of[8,92])for(const n of[8,92])r(t.spark[0],a,n,7.4)};function P(){const c=document.createElement("canvas");c.width=1536,c.height=1216;const e=c.getContext("2d",{willReadFrequently:!0});e.lineCap=e.lineJoin="round",e.fillStyle=y,e.fillRect(0,0,1536,1216);for(let n=0;n<12;n++){const o=q(e,C(913+n*57));e.save(),e.translate(n%4*384,Math.floor(n/4)*384),e.beginPath(),e.rect(0,0,384,384),e.clip(),e.scale(384/100,384/100),n<9?E[n](o,A[n%3]):M(o,A[n-9]),e.restore()}const t=Object.assign(document.createElement("canvas"),{width:18,height:18}),a=t.getContext("2d");a.imageSmoothingQuality=e.imageSmoothingQuality="high";for(let n=0;n<12;n++){const o=Object.assign(document.createElement("canvas"),{width:72,height:72}),i=o.getContext("2d");i.imageSmoothingQuality="high",i.drawImage(c,n%4*384,Math.floor(n/4)*384,384,384,0,0,72,72),a.drawImage(o,0,0,18,18),e.drawImage(t,0,0,18,18,n*64,384*3,64,64)}return{width:1536,height:1216,data:new Uint8Array(e.getImageData(0,0,1536,1216).data.buffer)}}function R(l,r){const[c,e,t]=r.half,a=.034,n=[c-.004,e,t],o=r.side;l.box({at:[0,0,0],half:n.map(i=>i-.022),r:.006,seg:1,part:[0,o,0,0]});for(let i=0;i<3;i++)for(const s of[-1,1])for(const f of[-1,1]){const d=[0,0,0],h=[a,a,a],[v,m]=[(i+1)%3,(i+2)%3];d[v]=s*(n[v]-a),d[m]=f*(n[m]-a),h[i]=n[i],l.box({at:d,half:h,r:.022,seg:2,part:[1,o,0,0]})}}const _=`
uniform sampler2D uPaint;
vec3 windowAt(float cell, vec2 uv, vec2 soft) {
vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), grid = vec2(4.0, 3.0);
#define TAP(o) texture2D(uPaint, (at + clamp(uv + (o) * soft, 0.004, 0.996)) / grid * vec2(1.0, ${(384*3/1216).toFixed(6)})).rgb
return 0.25 * (TAP(vec2(1.0, 0.4)) + TAP(vec2(-0.4, 1.0)) + TAP(vec2(-1.0, -0.4)) + TAP(vec2(0.4, -1.0)));
}
vec3 softWindow(float cell, vec2 uv) { return texture2D(uPaint, vec2((cell * 64.0 + 2.0 + clamp(uv.x, 0.0, 1.0) * 60.0) / ${384*4}.0, (${384*3+2}.0 + clamp(uv.y, 0.0, 1.0) * 60.0) / 1216.0)).rgb; }
vec3 panelOf(vec3 p, vec3 n, vec3 ext, float id, float side, float isStep) {
vec3 a = abs(n);
if (a.y > a.x && a.y > a.z) return vec3(p.xz / (2.0 * ext.xz) + 0.5, isStep > 0.5 || n.y < 0.0 ? 9.0 + side : side);
bool end = a.x > a.z;
return vec3(end ? 0.5 + sign(n.x) * p.z / (2.0 * ext.z) : 0.5 - sign(n.z) * p.x / (2.0 * ext.x), 0.5 - p.y / (2.0 * ext.y), side + 3.0 * mod(id + (end ? 1.0 : 0.0) + (n.x + n.z < 0.0 ? 1.0 : 0.0), 3.0));
}
vec3 panelAt(vec3 p, vec3 n, vec3 ext, float id, float side, float isStep, vec2 soft) { vec3 w = panelOf(p, n, ext, id, side, isStep); return windowAt(w.z, w.xy, soft); }
vec3 softPanel(vec3 p, vec3 n, vec3 ext, float id, float side, float isStep) { vec3 w = panelOf(p, n, ext, id, side, isStep); return softWindow(w.z, w.xy); }
void doorway(BodyIn b, vec3 stuff, float key, inout vec3 tone, inout vec3 glow) {
if (b.door <= 0.0 || dot(b.nBox, b.travel) < 0.7) return;
float hole = 0.14 * b.door, lip = hole + 0.03 * b.door;
vec2 at = b.doorAt.zy, dir = -b.doorView.zy;
float r = length(at), w = fwidth(r) + 1.0e-5;
float a = dot(dir, dir), half_b = dot(at, dir), c = r * r - hole * hole;
float t = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5);
float deep = min(t * b.doorView.x, b.doorDepth);
bool floor_ = t * b.doorView.x > b.doorDepth;
vec3 q = vec3(-deep, (at + dir * deep / max(b.doorView.x, 1.0e-3)).yx);
vec3 nq = floor_ ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz));
vec3 to = b.doorLight.xyz - q;
float e2 = dot(to, to) + 0.004;
vec3 inTone = stuff * (0.05 + 0.30 * key * exp(-deep * 12.0));
vec3 inGlow = (stuff + 0.06) * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, to / sqrt(e2)), 0.0)) * 1.1 / (0.12 + 9.0 * e2);
float inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
tone *= mix(1.0, 0.72 + 0.5 * smoothstep(-lip, lip, -at.y), onLip);
tone = mix(tone, inTone, inside); glow = mix(glow, inGlow, inside);
}
Lit lookAt(BodyIn b) {
vec3 across = 1.0 - b.travel - b.up;
#define OWN(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox);
float id = b.block, side = b.part.y;
float key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2), H = normalize(uKeyDir + b.view);
float day = 0.86 + 0.20 * sin(b.time * 0.23 + id * 1.7) + 0.10 * sin(b.time * 0.61 + id * 4.1);
float flame = b.power * (2.3 / (1.0 + 1.5 * d2) + 0.5 * b.selected) + 1.5 * b.heat + 0.8 * (b.joint.x + b.joint.y) * exp(-2.5 * (ext.x - abs(own.x)));
vec3 tone, glow;
if (b.part.x > 0.5) {
float worn = valueNoise(own * 22.0 + id * 3.0);
vec3 near = softPanel(own * 0.86, no, ext, id, side, b.isStep);
tone = vec3(0.075, 0.078, 0.086) * (0.25 + 1.25 * key) * (0.6 + 0.7 * worn) * ao + vec3(0.55, 0.52, 0.46) * pow(max(dot(b.n, H), 0.0), 26.0) * (0.35 + 0.5 * worn) + near * (0.050 + 0.10 * key);
glow = (vec3(0.07) + near * 0.22) * uAccent * flame * clamp(0.3 + 0.7 * dot(b.n, L), 0.0, 1.0) * 1.6;
doorway(b, vec3(0.3), key, tone, glow);
return Lit(tone, glow);
}
vec3 p = own * 6.0 + id * 7.0, wave = valueNoise3(p) - 0.5;
vec3 fine = valueNoise3(p * 4.3) - 0.5;
vec2 px = vec2(length(fwidth(own)) * 0.3);
vec3 front = panelAt(own + wave * 0.012 * (1.0 - abs(no)), no, ext, id, side, b.isStep, px);
float glass = smoothstep(0.004, 0.05, dot(front, vec3(0.4, 0.4, 0.2)));
vec3 V = OWN(b.view), r = normalize(-V + (wave * 0.16 + fine * 0.05)), wall = (sign(r) * ext - own) / (abs(r) + 1.0e-4) * sign(r);
float t = min(wall.x, min(wall.y, wall.z));
vec3 q = own + r * t, nq = -sign(r) * step(wall, vec3(t + 1.0e-4));
vec3 far = softPanel(q, nq, ext, id, side, b.isStep), halo = softPanel(own, no, ext, id, side, b.isStep);
float sky = 0.66 + 0.40 * smoothstep(-0.7, 0.5, dot(OWN(uKeyDir), r)) + 0.35 * exp(-3.0 * dot(q.xz / ext.xz, q.xz / ext.xz));
vec3 out_ = b.travel * r.x + b.up * r.y + across * r.z, day_ = vec3(sky * day) + airThatWay(toScreen(turn(texel(SLOT, 1), out_))) * 1.5;
float home = abs(nq.x) > 0.5 ? (nq.x < 0.0 ? near0.w : near1.w) : 0.0;
if (home > 0.0) day_ = mix(day_, softWindow(side + 3.0 * mod(id + 2.0, 3.0), vec2(0.5 + q.z / (2.0 * ext.z), 0.5 - q.y / (2.0 * ext.y))) * 1.35 + 0.16, 0.8 * home);
float clear_ = b.isStep > 0.5 && no.y > 0.7 ? smoothstep(0.5, 0.9, min(front.r, min(front.g, front.b))) : 0.0;
vec3 seen = mix(vec3(0.36), pow(far, vec3(0.8)) * 1.45 + 0.10, 0.76 - 0.42 * clear_) * day_;
vec3 wash = far * sqrt(far) + 0.035; wash /= dot(wash, vec3(0.32, 0.44, 0.24)); seen = mix(seen, dot(seen, vec3(0.32, 0.44, 0.24)) * mix(vec3(1.0), min(wash, vec3(2.4)), 0.80), clear_);
vec3 bar = ext - abs(q) + abs(nq) * 9.0; seen *= mix(0.42, 1.0, smoothstep(0.02, 0.17, min(bar.x, min(bar.y, bar.z))));
float seed = smoothstep(0.80, 0.86, valueNoise(own * 46.0 + id * 9.0)) * 0.30, ream = 0.84 + 0.36 * valueNoise(vec3(own.x * 3.0, own.y * 17.0, own.z * 3.0) + id);
float face = mix(0.42, 1.0, smoothstep(0.02, 0.85, key));
vec3 dyed = front * (0.45 + 0.9 * front);
float comes = dot(seen, vec3(0.32, 0.44, 0.24)), hot = smoothstep(0.42, 1.15, comes * ream * (0.82 + 0.5 * wave.z + 0.5 * fine.x)) * (1.0 - clear_);
vec3 own_light = dyed * mix(vec3(comes), seen, 0.45 + 0.50 * clear_);
tone = (own_light * mix(1.30 + 1.75 * hot, 1.62, clear_) + sqrt(front) * front * hot * 0.62) * ream * face * mix(0.55, 1.0, ao) + front * seed * 0.3;
vec3 rim = ext - 0.05 - abs(own) + abs(no); float thin = exp(-9.0 * max(min(rim.x, min(rim.y, rim.z)), 0.0));
vec3 held = (halo * 0.72 + front * 0.28) * (0.16 + 0.55 * thin + 0.16 * day) * face; tone += held * (0.35 + 0.65 * glass) * (1.0 - 0.55 * clear_);
vec2 fall = vec2(dFdx(glass), dFdy(glass)); float edge_ = clamp(dot(fall, vec2(0.55, -0.83)), -1.0, 1.0); tone *= 1.0 + 0.55 * edge_ * glass;
glow = dyed * (vec3(1.0, 0.86, 0.66) * 0.55 + uAccent * 0.7) * flame * (0.75 + 0.5 * ream) * (0.55 + 0.6 * exp(-dot(own, own) * 1.6)) + front * uAccent * seed * flame;
vec3 lamp = lampOwn.xyz - b.box; float ahead = max(dot(lamp, out_), 0.0); vec3 miss = lamp - out_ * ahead; glow += dyed * uAccent * b.power * exp(-5.0 * dot(miss, miss)) * smoothstep(0.0, 0.4, ahead) * 1.4 + held * uAccent * flame * (0.30 + 0.9 * thin);
if (b.isStep > 0.5 && no.y > 0.7) {
float w = 0.7 * length(fwidth(b.box)), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel));
float mark = smoothstep(w, -w, d), halo = smoothstep(0.030 + w, 0.030 - w, d);
vec3 stain = mix(vec3(1.0), vec3(1.0, 0.62, 0.10), halo);
tone *= stain * (1.0 - 0.975 * mark); glow *= stain * (1.0 - 0.96 * mark);
}
vec3 bled = halo * (0.055 + 0.16 * hot) * day * face;
tone = mix(bled + vec3(0.020, 0.021, 0.024) * (0.4 + key) + vec3(0.10) * pow(max(dot(b.n, H), 0.0), 20.0), tone, glass);
glow = mix((vec3(0.02) + halo * 0.16) * uAccent * flame, glow, glass);
vec3 N = normalize(toScreen(b.n + fromScreen(vec3(wave.xy * 0.16 + fine.xy * 0.10, 0.0)) * glass)), W = toScreen(b.view), R = reflect(-W, N);
vec2 at = R.xy / max(R.z + 0.35, 0.1) - vec2(-0.50, 0.62) + b.screen * 0.06;
float lancet = smoothstep(0.16, 0.10, abs(at.x)) * smoothstep(0.55, 0.42, abs(at.y));
tone += vec3(0.72, 0.80, 1.0) * (0.34 * lancet + 0.03) * (0.35 + 0.65 * glass) * ao;
tone *= 1.0 + 0.30 * b.emphasis + 0.6 * b.crest;
glow += uAccent * b.power * b.seen * 1.4 * pow(max(dot(normalize(b.n + fine * 0.12), normalize(L + b.view)), 0.0), 160.0) / (1.0 + d2);
doorway(b, front * 0.6 + 0.1, key, tone, glow);
return Lit(tone, glow);
}
`;var j={config:{PLACE:{grain:.012,noiseScale:1.4,drift:[.01,.006]},SHADING:{ambient:.05,fill:.2,mistFloor:.95,dimSelected:.45,grainAmount:.006,doorWidth:.28},LANTERN:{haloSize:3.8,haloGain:.5},DUST:{ambientCount:260,fall:[.003,.007],wander:.04,size:[1,2],alpha:[.03,.16],twinkle:.6}},glsl:{air:`
vec3 jewel(float k) {
k = floor(fract(k) * 6.0);
return k < 0.5 ? vec3(1.0, 0.05, 0.10) : k < 1.5 ? vec3(0.06, 0.20, 1.25) : k < 2.5 ? vec3(1.05, 0.46, 0.05) : k < 3.5 ? vec3(0.46, 0.10, 1.10) : k < 4.5 ? vec3(0.03, 0.62, 0.58) : vec3(0.10, 0.34, 1.35);
}
vec3 rose(vec2 q, float soft) {
float r = length(q), a = atan(q.y, q.x) / 6.28318;
vec3 c = vec3(0.0);
if (r > 1.35) return c;
for (int i = 0; i < 4; i++) {
float k = float(i), n = i == 0 ? 6.0 : 12.0 * (i == 3 ? 2.0 : 1.0), at = i == 0 ? 0.13 : 0.20 + 0.235 * k, tall = i == 0 ? 0.09 : i == 3 ? 0.075 : 0.10;
float turn = a * n + (mod(k, 2.0) < 0.5 ? 0.0 : 0.5), cell = floor(turn + 0.5), arc = (turn - cell) * 6.28318 * at / n;
vec2 e = vec2(arc / (2.5 * at / n + 0.001), (r - at) / tall);
float light = smoothstep(1.0 + soft / tall * 0.9, 1.0 - soft / tall * 0.9, length(e));
c += light * jewel((mod(cell, 2.0) + 2.0 * mod(k, 2.0) + 0.5) / 6.0 + (i == 3 ? 0.67 : 0.0)) * (1.15 - 0.14 * k);
}
float hub = smoothstep(0.05 + soft, 0.05 - soft, r);
return c + vec3(1.0, 0.75, 0.35) * hub;
}
vec3 airAt(AirIn a) {
vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
vec3 c = mix(vec3(0.0085, 0.0075, 0.0130), vec3(0.0030, 0.0030, 0.0075), smoothstep(0.0, 0.9, a.uv.y));
float bay = abs(fract(a.toCentre.x * 0.62 + 0.5) - 0.5), pier = smoothstep(0.10, 0.02, bay);
c += vec3(0.0060, 0.0052, 0.0068) * pier * smoothstep(0.35, 0.9, abs(a.toCentre.x)) * (0.5 + 0.5 * a.n) * (0.7 + 0.3 * sin(bay * 190.0));
vec2 q = a.toCentre / 1.28;
vec3 wheel = rose(q, 0.030);
c += wheel * vec3(0.040, 0.038, 0.047) * (0.75 + 0.5 * a.n);
c += vec3(0.020, 0.013, 0.036) * exp(-dot(a.toCentre, a.toCentre) / 1.5);
vec2 dir = normalize(vec2(0.62, -0.78));
float along = dot(a.toCentre, dir), off = dot(a.toCentre, vec2(-dir.y, dir.x));
float spread = off / (1.0 + 0.32 * max(along, 0.0)), dust = 0.45 + 0.9 * a.n;
vec3 beam = vec3(0.0);
for (int i = 0; i < 6; i++) { float k = float(i), at = -0.95 + 0.38 * k; beam += jewel(k * 0.23 + 0.08) * exp(-pow((spread - at) / 0.13, 2.0)) * (0.7 + 0.3 * sin(a.time * 0.17 + k * 2.0)); }
c += beam * 0.021 * dust * smoothstep(-0.3, 0.9, along) * exp(-max(along - 0.8, 0.0) * 0.55);
float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
return c * (1.0 - 0.55 * smoothstep(0.4, 0.95, v));
}`,mote:`
vec4 moteAt(MoteIn m) {
float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
vec3 c = 0.55 + 0.45 * cos(6.28318 * (m.seed.x + vec3(0.0, 0.33, 0.67)));
return vec4((mix(c, vec3(1.0), 0.35) + uAccent * m.warm * 3.0) * a, 1.0);
}`},paint:P,body:{kind:"mesh",mesh:R,round:.022,clear:!0,look:_,door:"round",echo:!1}};export{j as default};
