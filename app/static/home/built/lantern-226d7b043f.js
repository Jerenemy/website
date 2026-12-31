const A=320,z=4,C=3,p=Math.PI*2,y=e=>()=>{e=e+1831565813|0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296};function g(e,o){const n=(l=1)=>`rgba(255,0,0,${l})`;return{g:e,roll:o,ink:n,line:(l,r,h=1)=>{e.strokeStyle=n(h),e.lineWidth=r,e.beginPath(),l.forEach((f,v)=>{if(!v)return e.moveTo(...f);const d=l[v+1];return d?e.quadraticCurveTo(...f,(f[0]+d[0])/2,(f[1]+d[1])/2):e.lineTo(...f)}),e.stroke()},bough:(l,r,h,f=1)=>{for(let v=0;v<l.length-1;v++)for(let m=0;m<12;m++){const w=(v+m/12)/(l.length-1),x=l[v],b=l[v+1],u=m/12;e.fillStyle=n(f),e.beginPath(),e.arc(x[0]+(b[0]-x[0])*u,x[1]+(b[1]-x[1])*u,(r+(h-r)*w)/2,0,p),e.fill()}},dot:(l,r,h,f=1)=>{e.fillStyle=n(f),e.beginPath(),e.arc(l,r,h,0,p),e.fill()},leaf:(l,r,h,f,v,d=1)=>{e.save(),e.translate(l,r),e.rotate(h),e.fillStyle=n(d),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(f*.4,-v,f,0),e.quadraticCurveTo(f*.4,v,0,0),e.fill(),e.restore()},wood:(l,r=2.2)=>{e.strokeStyle="rgb(0,255,0)",e.lineWidth=r,e.beginPath(),l.forEach((h,f)=>f?e.lineTo(...h):e.moveTo(...h)),e.stroke()}}}const k=[({bough:e,line:o,roll:n})=>{e([[102,22],[78,30],[60,26],[42,38],[24,36]],7,2),e([[78,30],[70,46],[54,56]],4,1.6),e([[60,26],[50,16],[36,14]],3,1.2);for(const[i,a,t]of[[24,34,14],[42,34,13],[56,54,14],[37,12,12],[72,22,13],[70,46,10]])for(let s=0;s<34;s++){const c=-Math.PI+Math.PI*n()*1-0,l=t*(.7+.4*n());o([[i,a],[i+l*Math.cos(c)*1.15,a+l*Math.sin(c)*.8]],.7,.9)}},({line:e,leaf:o,dot:n,g:i,roll:a})=>{i.fillStyle="rgba(255,0,0,0.20)",i.beginPath(),i.arc(64,34,19,0,p),i.fill();for(let t=0;t<24;t++){const s=-4+t*4.6+3*a(),c=34+46*a(),l=(a()-.25)*34;if(e([[s,102],[s+l*.15,102-c*.6],[s+l,102-c]],1.1+a(),.95),t%3===0)for(let r=0;r<9;r++)o(s+l-r*l*.04,102-c+r*2.2,(r%2?.4:2.7)+.2*a(),5,1.2,.9)}for(let t=0;t<5;t++)n(14+70*a(),30+30*a(),.8,.8)},({g:e,leaf:o,dot:n,line:i})=>{const a=(t,s,c,l,r)=>{e.save(),e.translate(t,s),e.rotate(l),e.scale(c,c),o(15,0,Math.PI,32,11,r);for(const h of[2.5,2.95,3.4,3.85])o(-10,0,h,21,4.6,r*.62);o(3,-5,-2.3,11,3.6,r*.6),o(4,5,2.2,10,3.2,r*.6),e.globalCompositeOperation="destination-out",n(10.5,-1.8,1),e.restore()};a(58,36,1.35,-.35,1),a(34,68,.95,.5,.9);for(const[t,s,c]of[[82,20,2.4],[87,13,1.5],[20,48,1.8],[80,70,9],[74,78,6],[88,80,5]])e.strokeStyle="rgba(255,0,0,0.7)",e.lineWidth=.9,e.beginPath(),e.arc(t,s,c,0,p),e.stroke();for(const t of[8,14,90])i([[t,102],[t+4,84],[t-3,70],[t+2,56]],1.8,.8)},({bough:e,leaf:o,g:n,roll:i})=>{for(const[a,t,s,c]of[[22,4,.4,5],[76,7,1,-4],[58,4.5,.75,3]])for(let l=0;l<6;l++)e([[a+c*l/6,101-l*18],[a+c*(l+1)/6,85-l*18]],t,t*.94,s);for(const[a,t,s,c]of[[76,36,1.2,1],[58,22,1,.95],[60,60,1,.9],[24,44,.9,.5],[80,72,1,1]])for(const l of[.4,.9,1.45,2.1,2.7,3.1])o(a,t,l+.25*i(),21*s,3*s,c)},({g:e,bough:o,leaf:n,roll:i})=>{o([[-3,14],[22,22],[46,18],[70,30],[92,28]],3.6,1),o([[22,22],[36,44],[34,62]],2,.9),o([[70,30],[74,50]],1.6,.8);for(const[a,t,s,c]of[[30,36,1,1],[56,28,1.1,.95],[82,36,1,1],[38,66,1.15,.9],[74,60,1,.8],[58,82,.8,.45],[16,82,.7,.35],[88,88,.7,.4]]){const l=i()*p;for(const[r,h]of[[0,14],[.75,12],[-.75,12],[1.5,8.5],[-1.5,8.5],[2.15,5],[-2.15,5]])n(a,t,l+r,h*s,2.6*s,c);n(a,t,l+Math.PI,8*s,.6,c)}},({g:e,line:o,ink:n})=>{for(const[i,a,t,s]of[[60,14,.28,.05],[74,11,.55,.075],[88,7,.95,.06]]){e.fillStyle=n(t),e.beginPath(),e.moveTo(0,101);for(let c=0;c<=100;c+=2)e.lineTo(c,i-a*Math.abs(Math.sin(c*s+i))-2*Math.sin(c*.31+i));e.lineTo(100,101),e.fill()}for(const[i,a,t]of[[26,20,1.2],[38,26,1.1],[50,33,1],[40,14,1],[53,19,.9],[66,25,.85],[79,32,.8]])o([[i-7*t,a-2*t],[i-3*t,a-3.5*t],[i,a]],1.6*t),o([[i,a],[i+3*t,a-4.5*t],[i+8*t,a-4*t]],1.6*t),o([[i-2*t,a+1.4*t],[i+5*t,a]],1.8*t)},({wood:e})=>{const n=25*Math.sqrt(3)/2;for(let i=-1;i<6;i++)for(let a=-1;a<6;a++){const t=a*25+(i&1)*25/2,s=i*n;for(const[c,l,r]of[[[t,s],[t+25,s],[t+25/2,s+n]],[[t,s],[t+25/2,s+n],[t-25/2,s+n]]]){const h=[(c[0]+l[0]+r[0])/3,(c[1]+l[1]+r[1])/3];e([c,l,r,c],1.7);for(const f of[c,l,r])e([f,h],1.1)}}},({wood:e})=>{for(const o of[20,40,60,80])e([[o,0],[o,100]],1.7),e([[0,o],[100,o]],1.7);for(let o=0;o<5;o++)for(let n=0;n<5;n++)(o+n)%2&&e([[o*20+10,n*20],[o*20+20,n*20+10],[o*20+10,n*20+20],[o*20,n*20+10],[o*20+10,n*20]],1.1)},({g:e})=>{e.strokeStyle="rgb(0,255,0)",e.lineWidth=1.7;for(let o=-1;o<7;o++)for(let n=-1;n<7;n++)e.beginPath(),e.arc(n*20+(o&1)*10,o*10,10*Math.SQRT2*.72,0,p),e.stroke()}];function q(){const n=document.createElement("canvas");n.width=1280,n.height=960;const i=n.getContext("2d",{willReadFrequently:!0});i.lineCap=i.lineJoin="round",k.forEach((t,s)=>{i.save(),i.translate(s%4*320,Math.floor(s/4)*320),i.beginPath(),i.rect(0,0,320,320),i.clip(),i.scale(320/100,320/100),t(g(i,y(31+s*211))),i.restore()});const a=new Uint8Array(i.getImageData(0,0,1280,960).data.buffer);for(let t=0;t<a.length;t+=4)a[t]=Math.round(a[t]*a[t+3]/255),a[t+1]=Math.round(a[t+1]*a[t+3]/255),a[t+3]=255;return{width:1280,height:960,data:a}}function S(e,o){const[n,i,a]=o.half,t=[n-.012,i-.004,a-.004],s=.026;e.box({at:[0,0,0],half:t.map(c=>c-.034),r:.014,seg:2,part:[0,o.side,0,0]});for(let c=0;c<3;c++)for(const l of[-1,1])for(const r of[-1,1]){const h=[0,0,0],f=[s,s,s],[v,d]=[(c+1)%3,(c+2)%3];h[v]=l*(t[v]-s),h[d]=r*(t[d]-s),f[c]=t[c]+(c===1?.018:0),e.box({at:h,half:f,r:.01,seg:2,part:[1,o.side,0,0]})}}const L=`
uniform sampler2D uPaint;
vec2 pictureAt(float cell, vec2 uv, float soft) {
vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), grid = vec2(4.0, 3.0);
#define TAP(o) texture2D(uPaint, (at + clamp(uv + (o) * soft, 0.004, 0.996)) / grid).rg
return sqrt(max(0.25 * (TAP(vec2(1.0, 0.4)) + TAP(vec2(-0.4, 1.0)) + TAP(vec2(-1.0, -0.4)) + TAP(vec2(0.4, -1.0))), 0.0));
}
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
vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox), an = abs(no);
float id = b.block, side = b.part.y, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2);
float beat = b.time * (1.0 + 0.3 * hash12(vec2(id, 4.0))) + id * 9.0;
float burn = 0.90 + 0.10 * sin(beat * 2.3) * sin(beat * 1.1) + 0.09 * (valueNoise(vec3(beat * 2.6, id, 0.5)) - 0.5) + 0.05 * (valueNoise(vec3(beat * 11.0, id, 1.5)) - 0.5);
burn *= 0.92 + 0.28 * b.emphasis + 0.45 * b.crest + 0.30 * b.selected + 0.9 * b.heat;
vec3 flameAt = vec3(0.02 * sin(beat * 1.7), -0.20 + 0.01 * sin(beat * 2.9), 0.02 * cos(beat * 1.3));
vec3 tone, glow = vec3(0.0);
if (b.part.x > 0.5) {
float grain_ = valueNoise(own * vec3(5.0, 60.0, 60.0) + id * 5.0);
vec3 stuff = mix(vec3(0.030, 0.014, 0.012), vec3(0.075, 0.030, 0.020), grain_);
tone = stuff * (0.35 + 1.6 * key) * ao + vec3(0.30, 0.34, 0.55) * 0.18 * pow(max(dot(b.n, normalize(uKeyDir + b.view)), 0.0), 18.0) + vec3(1.0, 0.36, 0.10) * 0.030 * burn * mix(0.4, 1.0, key);
glow = (stuff + 0.03) * uAccent * b.power * b.seen * 5.0 * clamp(0.2 + 0.8 * dot(b.n, L), 0.0, 1.0) / (1.0 + 3.0 * d2) + stuff * vec3(1.0, 0.5, 0.2) * b.heat * 2.0;
doorway(b, vec3(0.6, 0.35, 0.18), key, tone, glow);
return Lit(tone, glow);
}
vec2 uv; float cell; bool lid = an.y > an.x && an.y > an.z;
if (lid) { uv = own.xz / (2.0 * ext.xz) + 0.5; cell = b.isStep > 0.5 ? -1.0 : 6.0 + side; }
else {
bool end = an.x > an.z;
uv = vec2(end ? 0.5 + sign(no.x) * own.z / (2.0 * ext.z) : 0.5 - sign(no.z) * own.x / (2.0 * ext.x), 0.5 - own.y / (2.0 * ext.y));
cell = mod(id * 4.0 + (end ? 1.0 : 0.0) + floor(id / 9.0) * 2.0, 9.0);
}
vec2 seen = cell < -0.5 ? vec2(0.0) : pictureAt(cell, uv, length(fwidth(uv)) * 0.25 + 0.001);
vec3 q = own * 9.0 + id * 11.0;
float thick = 0.55 * valueNoise(q) + 0.45 * valueNoise(q * 2.7);
float fibre = smoothstep(0.045, 0.0, abs(valueNoise(q * vec3(1.1, 1.4, 1.3) + 4.0) - 0.5)) + smoothstep(0.035, 0.0, abs(valueNoise(q * vec3(1.9, 1.3, 1.7) + 24.0) - 0.5));
float h = hash12(vec2(id, 8.0));
vec3 dye = side < 0.5 ? mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.58, 0.22), h) : side < 1.5 ? mix(vec3(1.0, 0.30, 0.085), vec3(1.0, 0.42, 0.12), h) : mix(vec3(1.0, 0.36, 0.30), vec3(1.0, 0.50, 0.40), h);
if (lid && b.isStep > 0.5) dye = mix(dye, vec3(1.0, 0.64, 0.27), 0.62);
vec3 from = own - flameAt;
float near = 1.0 / (0.16 + dot(from, from) * 2.1), square = clamp(abs(dot(normalize(from), no)), 0.0, 1.0);
float through = near * (0.35 + 0.65 * square) * 0.62;
float family = mix(0.50, 1.0, smoothstep(0.05, 0.85, key)) * (lid ? 1.75 : 1.0);
float light = burn * through * family * (1.06 - 0.30 * thick) * (1.0 - 0.13 * min(fibre, 1.0));
vec3 lit = pow(dye, vec3(1.0 + 0.8 * smoothstep(1.2, 0.2, through))) * light * 1.75 + vec3(1.0, 0.80, 0.48) * 0.40 * pow(light, 2.4);
vec3 room = (ext - 0.05 - abs(own)) + an * 9.0;
lit *= mix(0.40, 1.0, smoothstep(0.0, 0.10, min(room.x, min(room.y, room.z))));
vec3 night = vec3(0.06, 0.07, 0.16) * (0.10 + 0.55 * key) * (0.75 + 0.3 * thick) * ao;
float ink = seen.x, wood = seen.y;
if (b.isStep > 0.5 && no.y > 0.7) {
float w = 0.7 * length(fwidth(b.box)), dry = valueNoise(own * vec3(70.0, 1.0, 24.0) + id);
float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.008 * (valueNoise(own * 30.0 + id) - 0.5);
ink = smoothstep(w, -w, d) * (0.95 - 0.16 * smoothstep(0.62, 0.8, dry) * smoothstep(-0.05, -0.01, d));
}
tone = (lit + night * dye) * (1.0 - 0.955 * ink) * (1.0 - 0.97 * wood);
glow = (dye * 0.6 + 0.2) * uAccent * b.power * b.seen * 1.3 * clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0) / (1.0 + 3.2 * d2) * (1.0 - 0.9 * max(ink, wood));
if (b.joint.x + b.joint.y > 0.0) glow += dye * lit * (b.joint.x + b.joint.y) * 0.6 * smoothstep(0.7, 0.95, an.x);
glow += lit * b.doorLight.w * b.selected * 0.8;
doorway(b, vec3(0.9, 0.6, 0.3), key, tone, glow);
return Lit(tone, glow);
}
`;var P={config:{PLACE:{grain:.01,noiseScale:1.8,drift:[.012,.004]},SHADING:{ambient:.05,fill:.2,mistFloor:.95,dimSelected:.42,grainAmount:.006,doorWidth:.28},LANTERN:{haloSize:3,haloGain:.5,trailGain:.34},DUST:{ambientCount:90,fall:[-.006,-.014],wander:.05,size:[1.2,2.2],alpha:[.08,.3],twinkle:.9}},glsl:{air:`
float ridge(float x, float k) { return vnoise(vec2(x * 2.1 + k * 17.0, k)) * 0.62 + vnoise(vec2(x * 5.3 + k * 9.0, k + 3.0)) * 0.27 + vnoise(vec2(x * 14.0 + k * 5.0, k + 6.0)) * 0.11; }
vec3 flight(vec2 p, float time, float size, float k, float line) {
p.x += 0.02 * time * (0.4 + 0.2 * k) * 0.25;
vec2 g = p / size; g.y -= time * 0.045 / (1.0 + 0.5 * k); g.x += 0.5 * mod(floor(g.y), 2.0);
vec2 cell = floor(g); vec3 c = vec3(0.0);
if (hash12(cell + k * 41.0) > 0.40) return c;
vec2 at = 0.32 + 0.36 * vec2(hash12(cell + 5.0 + k), hash12(cell + 9.0 + k));
at.x += 0.05 * sin(time * 0.35 + hash12(cell) * 40.0);
vec2 q = (g - cell - at) / 0.105;
float half_ = mix(0.50, 0.74, smoothstep(-1.0, 0.45, q.y)) * sqrt(max(1.0 - pow(max(q.y - 0.35, 0.0) / 0.65, 2.0), 0.0));
float px = 1.4 * line / size / 0.105, body = smoothstep(px, -px, abs(q.x) - half_) * smoothstep(-1.0 - px, -1.0 + px, q.y) * smoothstep(1.0 + px, 1.0 - px, q.y);
float burn = 0.8 + 0.2 * sin(time * 1.7 + hash12(cell + 3.0) * 50.0);
vec3 hot = mix(vec3(1.0, 0.24, 0.045), vec3(1.0, 0.66, 0.24), smoothstep(0.6, -1.0, q.y));
return burn * (hot * body * mix(0.40, 1.2, smoothstep(0.8, -0.95, q.y)) + vec3(1.0, 0.30, 0.07) * 0.10 * exp(-dot(q, q) * 0.20) * smoothstep(4.0, 1.5, length(q)));
}
vec3 heaven(vec2 p, float horizon, float time, float n, float px) {
float up = p.y - horizon;
vec3 c = mix(vec3(0.150, 0.046, 0.074), vec3(0.046, 0.026, 0.092), smoothstep(0.0, 0.17, up));
c = mix(c, vec3(0.0115, 0.0150, 0.056), smoothstep(0.10, 0.44, up));
c = mix(c, vec3(0.0035, 0.0060, 0.0260), smoothstep(0.36, 0.85, up));
c += vec3(0.20, 0.060, 0.022) * exp(-up * 15.0) * exp(-pow(p.x + 0.34, 2.0) * 2.2);
float bar = smoothstep(0.50, 0.80, vnoise(vec2(p.x * 1.5 + time * 0.006, p.y * 13.0)) * 0.7 + 0.3 * n);
c = mix(c, c * 0.7 + vec3(0.050, 0.018, 0.034), bar * 0.6 * smoothstep(0.02, 0.10, up) * smoothstep(0.42, 0.18, up));
vec2 s = p * 62.0, sc = floor(s); float mag = hash12(sc + 2.0);
float star = smoothstep(0.92, 1.0, mag) * exp(-pow(length(s - sc - 0.2 - 0.6 * vec2(hash12(sc + 7.0), hash12(sc + 13.0))) * 11.0, 2.0));
c += vec3(0.85, 0.90, 1.0) * star * 0.8 * (0.6 + 0.4 * sin(time * 1.3 + mag * 900.0)) * smoothstep(0.16, 0.42, up) * (1.0 - bar);
vec2 m = p - vec2(0.50, 0.33); float r = length(m), disc = smoothstep(0.034 + px, 0.034 - px, r), bite = smoothstep(0.033 - px, 0.033 + px, length(m - vec2(-0.012, 0.010)));
c = mix(c, c + vec3(0.012, 0.014, 0.024), disc); c += vec3(1.0, 0.90, 0.72) * 0.85 * disc * bite + vec3(0.050, 0.044, 0.060) * exp(-r * r / 0.012);
for (int i = 0; i < 3; i++) {
float k = float(i), top = 0.150 - 0.046 * k; top *= ridge(p.x + 3.0 * k, k + 1.0) * 1.5;
float in_ = smoothstep(px, -px, up - top);
vec3 hill = mix(vec3(0.036, 0.017, 0.050), vec3(0.0045, 0.0045, 0.0150), k * 0.5);
c = mix(c, hill + vec3(0.050, 0.020, 0.036) * (1.0 - 0.3 * k) * exp(-up * 34.0), in_);
}
return c;
}
vec3 airAt(AirIn a) {
float vh = a.frag.y / max(a.uv.y, 1.0e-4), px = 1.0 / vh, horizon = -0.215;
vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
float down = horizon - p.y;
vec3 c;
if (down <= 0.0) {
c = heaven(p, horizon, a.time, a.n, px);
float clear_ = smoothstep(0.0, 0.10, -down);
c += flight(p, a.time, 0.30, 0.0, px) * clear_ * 0.95 + flight(p + 0.37, a.time, 0.175, 1.0, px) * clear_ * 0.62 + flight(p + 0.81, a.time, 0.10, 2.0, px) * clear_ * 0.36;
} else {
float far = 0.050 / (down + 0.012);
vec2 w = vec2(p.x * far * 9.0, far * 42.0);
float swell = vnoise(w * vec2(1.0, 1.0) + vec2(a.time * 0.10, a.time * 0.55)) - 0.5, chop = vnoise(w * vec2(2.7, 2.3) + vec2(-a.time * 0.22, a.time * 0.9)) - 0.5;
float bend = (swell + 0.5 * chop);
vec2 q = vec2(p.x + bend * 0.045 * down * 4.0, horizon + down * (1.0 + 0.4 * bend) + 0.004);
c = heaven(q, horizon, a.time, a.n, px * 3.0) * vec3(0.62, 0.66, 0.80);
c += (flight(q, a.time, 0.30, 0.0, px) * 0.55 + flight(q + 0.37, a.time, 0.175, 1.0, px) * 0.36) * smoothstep(0.02, 0.12, down);
c += vec3(0.030, 0.034, 0.075) * smoothstep(0.16, 0.42, bend) * smoothstep(0.0, 0.06, down);
float road = exp(-pow(a.toCentre.x / 0.62, 2.0)) * smoothstep(-0.18, 0.40, bend + 0.10) * smoothstep(0.0, 0.05, down);
c += vec3(1.0, 0.33, 0.085) * 0.17 * road * exp(-down * 2.4);
for (int i = 0; i < 3; i++) {
float k = float(i), y = 0.018 + 0.026 * k + 0.021 * k * k, s = 0.006 + 0.0062 * k + 0.0018 * k * k, gap = s * 15.0;
float x = p.x + a.time * 0.0022 * (1.0 + k) + k * 0.37, cell = floor(x / gap);
if (hash12(vec2(cell, k + 60.0)) > 0.62) continue;
vec2 at = vec2((cell + 0.25 + 0.5 * hash12(vec2(cell, k + 70.0))) * gap, y + s * 0.5 * hash12(vec2(cell, k + 80.0)) + 0.0012 * sin(a.time * 0.9 + cell * 3.0));
vec2 e = vec2(x - at.x, at.y - down) / s;
float edge = 1.4 * px / s, box = smoothstep(0.62 + edge, 0.62 - edge, abs(e.x) * (1.0 + 0.10 * e.y)) * smoothstep(-edge, edge, e.y) * smoothstep(1.35 + edge, 1.35 - edge, e.y);
float raft = smoothstep(0.95 + edge, 0.95 - edge, abs(e.x)) * smoothstep(-0.22 - edge, -0.22 + edge, e.y) * smoothstep(edge, -edge, e.y);
vec3 hot = mix(vec3(1.0, 0.32, 0.07), vec3(1.0, 0.66, 0.26), smoothstep(1.3, 0.1, e.y));
c = mix(c, hot * (1.05 - 0.35 * e.y), box); c = mix(c, vec3(0.01, 0.006, 0.010), raft);
float under = max(-e.y - 0.2, 0.0);
c += vec3(1.0, 0.34, 0.08) * (0.55 * exp(-pow((e.x + bend * 1.6 * under * 0.4) / 0.62, 2.0)) * exp(-under * 0.62) * step(0.2, -e.y) * (0.55 + 0.9 * smoothstep(-0.1, 0.3, bend)) + 0.07 * exp(-dot(e, e) * 0.10));
}
c += vec3(0.055, 0.020, 0.032) * exp(-down * 60.0);
}
float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
return c * (1.0 - 0.40 * smoothstep(0.45, 0.95, v));
}`,light:`
vec3 lightAt(LightIn l) {
vec2 q = l.uv * 1.5;
float pulse = 0.82 + 0.18 * sin(l.time * 2.1);
float halo = 0.045 / (l.r * l.r + 0.045) * smoothstep(1.5, 0.6, l.r);
if (l.part < 0.5) return uAccent * halo * 0.46 * l.power * pulse + grain(l.frag, l.time, 0.010) * step(0.004, halo);
float body = smoothstep(0.060, 0.030, length(q * vec2(1.0, 0.86))), flap = 0.55 + 0.25 * sin(l.time * 31.0);
vec2 w = vec2(abs(q.x), q.y) - vec2(0.062, 0.058);
w = mat2(0.80, 0.60, -0.60, 0.80) * w;
float wing = smoothstep(1.0, 0.72, length(w / vec2(0.072, 0.026 + 0.012 * flap)));
return uAccent * exp(-l.r * l.r / 0.016) * 0.95 * l.power * pulse + vec3(0.97, 1.0, 0.80) * body * min(l.power, 1.0) + vec3(0.70, 0.86, 0.62) * wing * 0.40 * min(l.power, 1.0);
}`,mote:`
vec4 moteAt(MoteIn m) {
float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
return vec4((mix(vec3(1.0, 0.46, 0.14), vec3(0.72, 1.0, 0.30), step(0.7, m.seed.z)) + uAccent * m.warm * 2.0) * a, 1.0);
}`},paint:q,body:{kind:"mesh",mesh:S,round:.014,look:L,door:"round",echo:!1}};export{P as default};
