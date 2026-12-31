const z=320,C=4,j=3,p=Math.PI*2;function _(e){const o=n=>{e.strokeStyle="#fff",e.fillStyle="#fff",e.lineWidth=n};return{g:e,line:(n,l)=>{o(l),e.beginPath(),n.forEach((f,r)=>r?e.lineTo(...f):e.moveTo(...f)),e.stroke()},poly:(n,l=!1)=>{e.fillStyle=l?"#000":"#fff",e.beginPath(),n.forEach((f,r)=>r?e.lineTo(...f):e.moveTo(...f)),e.closePath(),e.fill()},arc:(n,l,f,r,k=0,g=p)=>{o(r),e.beginPath(),e.arc(n,l,f,k,g),e.stroke()},disc:(n,l,f,r=!1)=>{e.fillStyle=r?"#000":"#fff",e.beginPath(),e.arc(n,l,f,0,p),e.fill()}}}const $=({g:e,disc:o},i,t,a,s=0)=>{for(let n=0;n<5;n++)e.save(),e.translate(i,t),e.rotate(s+n/5*p),e.fillStyle="#fff",e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(a*.55,-a*.35,a*.5,-a*.95,a*.12,-a),e.lineTo(0,-a*.84),e.lineTo(-a*.12,-a),e.bezierCurveTo(-a*.5,-a*.95,-a*.55,-a*.35,0,0),e.fill(),e.strokeStyle="#000",e.lineWidth=a*.055,e.stroke(),e.restore();for(let n=0;n<5;n++){const l=s+(n+0)/5*p-Math.PI/2;e.strokeStyle="#000",e.lineWidth=a*.05,e.beginPath(),e.moveTo(i,t),e.lineTo(i+Math.cos(l)*a*.42,t+Math.sin(l)*a*.42),e.stroke(),o(i+Math.cos(l)*a*.45,t+Math.sin(l)*a*.45,a*.07,!0)}},q=[e=>{for(let o=-1;o<12;o++)for(let i=-1;i<7;i++){const t=i*20+(o&1)*10,a=o*10+6;e.disc(t,a,11.6,!0);for(const s of[10.6,7.2,3.8])e.arc(t,a,s,1.6)}},e=>{const i=25*Math.sqrt(3)/2;for(let t=-1;t<6;t++)for(let a=-1;a<6;a++){const s=a*25+(t&1)*25/2,n=t*i;for(const l of[[[s,n],[s+25,n],[s+25/2,n+i]],[[s,n],[s+25/2,n+i],[s-25/2,n+i]]]){const f=[0,1].map(r=>(l[0][r]+l[1][r]+l[2][r])/3);e.line([...l,l[0]],1.4);for(const r of l)e.line([r,f],1.4)}}},e=>{for(let o=-1;o<6;o++)for(let i=-1;i<6;i++)for(const t of[0,12.5])e.arc(i*25+t,o*25+t,17.7,1.6);for(let o=0;o<9;o++)for(let i=0;i<9;i++)(i+o)%2&&e.disc(i*12.5,o*12.5,1.7)},e=>{for(const[o,i,t,a]of[[24,26,17,.2],[70,20,11,.9],[84,56,16,.5],[44,62,19,1],[14,78,11,.1],[74,88,12,.7],[48,34,6,.3],[96,18,7,.2]])$(e,o,i,t,a)},e=>{for(let i=0;i<6;i++)for(let t=-1;t<6;t++){const a=t*20+(i&1)*20/2,s=i*17.4;e.poly([[a,s+17.4],[a+20,s+17.4],[a+20/2,s]])}},e=>{for(let o=0;o<5;o++)for(let i=-2;i<6;i++){const t=o*20,a=i*40+(o&1)*20;e.poly([[t,a],[t+10,a+12],[t+10,a+32],[t,a+20]]),e.poly([[t+20,a],[t+10,a+12],[t+10,a+32],[t+20,a+20]]),e.line([[t+10,a+10],[t+10,a+34]],1.2)}e.g.strokeStyle="#000",e.g.lineWidth=1.3;for(let o=0;o<=5;o++)e.g.beginPath(),e.g.moveTo(o*20,0),e.g.lineTo(o*20,100),e.g.stroke(),e.g.beginPath(),e.g.moveTo(o*20+10,0),e.g.lineTo(o*20+10,100),e.g.stroke()},e=>{const o=(i,t,a)=>{e.disc(i,t,a*1.06,!0);for(let s=0;s<16;s++){const n=s/16*p;e.g.save(),e.g.translate(i,t),e.g.rotate(n),e.g.fillStyle="#fff",e.g.beginPath(),e.g.ellipse(a*.62,0,a*.38,a*.105,0,0,p),e.g.fill(),e.g.restore()}e.arc(i,t,a*.15,a*.08)};o(28,30,25),o(78,70,27),o(80,14,15),o(18,82,17),o(55,100,13)},e=>{for(const[o,i,t]of[[24,24,1.1],[72,40,1.25],[26,66,1.2],[80,84,1],[84,8,.8],[-4,94,1]]){for(const[a,s,n]of[[-10,0,6.5],[0,-4.5,9],[10,0,6.5]])e.disc(o+a*t,i+s*t,n*t,!0),e.arc(o+a*t,i+s*t,n*t,1.7,Math.PI*.9,p+.3),e.arc(o+a*t,i+s*t,n*t*.5,1.5,Math.PI*.4,Math.PI*1.9);e.line([[o-20*t,i+6.4*t],[o+20*t,i+6.4*t]],1.7),e.line([[o-11*t,i+10*t],[o+27*t,i+10*t]],1.5)}},e=>{for(let o=0;o<5;o++)for(let i=0;i<5;i++)(i+o)%2?e.poly([[i*20,o*20],[i*20+20,o*20],[i*20+20,o*20+20],[i*20,o*20+20]]):e.arc(i*20+10,o*20+10,5,1.5)},e=>{for(let i=-1;i<7;i++)for(let t=-1;t<6;t++){const a=t*12*Math.sqrt(3)+(i&1)*12*Math.sqrt(3)/2,s=i*12*1.5;for(const[n,l]of[[12,1.8],[12*.62,1.2]])e.line(Array.from({length:7},(f,r)=>[a+n*Math.sin(r*p/6),s+n*Math.cos(r*p/6)]),l);e.disc(a,s,1.8)}},e=>{for(let o=0;o<46;o++){const i=o*37%130-4,t=o*61%120-30,a=26+o*13%34;e.line([[i,t],[i-a*.28,t+a]],.9+o%3*.35)}},e=>{for(const[o,i,t,a]of[[30,34,1.15,.2],[72,66,1.15,.2],[82,20,.72,.2],[18,82,.72,.2]]){const{g:s}=e;s.save(),s.translate(o,i),s.rotate(a),s.scale(t,t);for(const n of[-1,1])for(let l=0;l<7;l++)s.save(),s.rotate(n*(.55+l*.2)-Math.PI/2+(n>0,0)),s.fillStyle="#fff",s.beginPath(),s.ellipse(14-l*.6,0,9.5-l*.55,1.35,0,0,p),s.fill(),s.restore();s.fillStyle="#fff",s.beginPath(),s.ellipse(0,0,3.6,8.5,0,0,p),s.fill(),e.line([[0,-7],[2.5,-13],[0,-18],[2,-23]],1.8),e.line([[0,8],[-1,18]],1.1),e.line([[1,8],[2,18]],1.1),s.restore()}}];function A(){const i=document.createElement("canvas");i.width=1280,i.height=960;const t=i.getContext("2d",{willReadFrequently:!0});return t.fillStyle="#000",t.fillRect(0,0,1280,960),t.lineCap=t.lineJoin="round",q.forEach((a,s)=>{t.save(),t.translate(s%4*320,Math.floor(s/4)*320),t.beginPath(),t.rect(0,0,320,320),t.clip(),t.scale(320/100,320/100),a(_(t)),t.restore()}),{width:1280,height:960,data:new Uint8Array(t.getImageData(0,0,1280,960).data.buffer)}}const c=e=>`vec3(${[1,3,5].map(o=>{const i=parseInt(e.slice(o,o+2),16)/255;return(i<=.04045?i/12.92:((i+.055)/1.055)**2.4).toFixed(4)}).join(", ")})`,m=c("#14203a"),d=c("#f3e8cf"),x=c("#1d3f73"),b=c("#3f7396"),v=c("#a5c6c9"),S=[[["#24497e","#b9d2d0"],["#7fa9b4","#f3e8cf"],["#1c3663","#7fa9b4"]],[["#c98a2b","#f6e3b4"],["#5f7d4a","#dfe0b2"],["#e0b04c","#8c5a22"]],[["#b9695a","#f7dccb"],["#d9a08c","#8a3f3c"],["#73466a","#e6bdb6"]]];function L(e,o){const[i,t,a]=o.half;e.box({at:[0,0,0],half:[i,t,a],r:.012,seg:2,part:[0,o.side,0,0]})}const P=`
uniform sampler2D uPaint;
float cutAt(float cell, vec2 uv, float soft) {
vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), grid = vec2(4.0, 3.0);
#define TAP(o) texture2D(uPaint, (at + clamp(uv + (o) * soft, 0.004, 0.996)) / grid).r
return 0.25 * (TAP(vec2(1.0, 0.4)) + TAP(vec2(-0.4, 1.0)) + TAP(vec2(-1.0, -0.4)) + TAP(vec2(0.4, -1.0)));
}
void inks(float side, float k, out vec3 ground, out vec3 cut_) {
${S.map((e,o)=>`${o?"else ":""}if (side < ${o}.5) { ${e.map(([i,t],a)=>`${a?"else ":""}if (k < ${a}.5) { ground = ${c(i)}; cut_ = ${c(t)}; }`).join(" ")} else { ground = ${c(e[0][0])}; cut_ = ${c(e[0][1])}; } }`).join(`
    `)}
else { ground = ${b}; cut_ = ${d}; }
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
float id = b.block, side = b.part.y, px = length(fwidth(own)) * 0.6;
bool lid = an.y > an.x && an.y > an.z, end = !lid && an.x > an.z;
vec2 uv = lid ? own.xz / (2.0 * ext.xz) + 0.5 : vec2(end ? 0.5 + sign(no.x) * own.z / (2.0 * ext.z) : 0.5 - sign(no.z) * own.x / (2.0 * ext.x), 0.5 - own.y / (2.0 * ext.y));
float key = keyTone(b.n), pick = floor(hash12(vec2(id, 6.0)) * 3.0);
vec3 ground, cut_;
inks(side, pick, ground, cut_);
vec2 slip = (vec2(hash12(vec2(id, 31.0)), hash12(vec2(id, 32.0))) - 0.5) * 0.022;
vec2 at = uv + slip + 0.004 * (vec2(valueNoise(own * 7.0 + id), valueNoise(own * 7.0 + id + 9.0)) - 0.5);
float soft = length(fwidth(uv)) * 0.25 + 0.0008;
vec3 c;
float ink = 0.0;
if (lid && b.isStep > 0.5) {
c = ${d};
float rim = min(min(at.x, 1.0 - at.x), min(at.y, 1.0 - at.y)), e = soft * 4.0;
float band = smoothstep(0.105 + e, 0.105 - e, rim), hair = smoothstep(0.006 + e, 0.006 - e, abs(rim - 0.135));
c = mix(c, mix(ground, cut_, 0.85 * cutAt(mod(id + 4.0, 3.0) < 0.5 ? 8.0 : 4.0, fract(at * 2.0), soft * 2.0)), band);
c = mix(c, ground, hair);
float w = 0.7 * length(fwidth(b.box)), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.007 * (valueNoise(own * 38.0 + id) - 0.5);
float worn = smoothstep(0.80, 0.90, valueNoise(own * vec3(40.0, 1.0, 90.0) + id));
ink = smoothstep(w, -w, d) * (1.0 - 0.45 * worn);
} else {
float cell = mod(id * 5.0 + (end ? 3.0 : lid ? 7.0 : 0.0), 12.0);
float cut = cutAt(cell, at, soft);
float wipe = smoothstep(0.0, 0.62, lid ? uv.y : uv.y + 0.03 * sin(uv.x * 9.0 + id));
vec3 g = mix(mix(ground, ${x}, 0.55), ground, wipe);
c = mix(g, cut_, cut * (0.88 + 0.12 * wipe));
}
vec3 grainAt = lid ? own.xzy : end ? own.zyx : own;
float plank = valueNoise(vec3(grainAt.x * 2.2, grainAt.y * 46.0 + 3.0 * valueNoise(grainAt * 2.4 + id), id));
float fibre = smoothstep(0.86, 0.94, valueNoise(own * vec3(80.0, 34.0, 60.0) + id * 3.0));
c *= 0.93 + 0.13 * plank;
c = mix(c, ${d}, 0.20 * fibre);
float level = smoothstep(0.62, 0.66, key), low = smoothstep(0.34, 0.30, key);
vec3 press = mix(mix(vec3(1.0), vec3(0.60, 0.66, 0.74), 1.0 - level), vec3(0.225, 0.295, 0.42), low);
float ao = smoothstep(0.24, 0.30, neighbourShade(b.box, b.nBox));
press *= mix(vec3(1.0), vec3(0.62, 0.68, 0.80), ao);
vec3 tone = c * press;
vec3 room = ext - abs(own) + an * 9.0;
float edge = min(room.x, min(room.y, room.z)), wander = valueNoise(own * 6.0 + id * 3.0), broad = 0.015 + 0.015 * wander;
float key_ = smoothstep(broad + px, broad - px, edge) * (1.0 - 0.5 * smoothstep(0.78, 0.92, valueNoise(own * 52.0 + id)));
vec3 dark = ${m} * (0.85 + 0.4 * plank);
tone = mix(tone, dark * mix(vec3(1.0), press, 0.4), max(ink * 0.96, key_));
tone *= 1.0 + 0.10 * b.emphasis + 0.22 * b.crest;
float d2 = dot(b.toLight, b.toLight);
float reach = b.power * clamp(0.35 + 0.65 * dot(b.n, b.toLight / sqrt(d2)), 0.0, 1.0) / (0.75 + 1.3 * d2) + 0.75 * b.heat + 0.7 * (b.joint.x + b.joint.y) * exp(-3.0 * (ext.x - abs(own.x)));
float step_ = reach * 5.0 + 0.30 * (plank - 0.5), wash = (floor(step_) + smoothstep(0.0, 0.16, fract(step_))) / 5.0;
float take = clamp(wash, 0.0, 1.0) * (1.0 - 0.9 * max(ink, key_));
vec3 warm = mix(tone, (c * 0.62 + 0.40) * mix(vec3(1.0, 0.72, 0.50), vec3(1.0, 0.36, 0.20), take), min(take * 1.15, 0.86));
vec3 glow = max(warm - tone, vec3(0.0)); tone = min(tone, warm);
doorway(b, ${c("#c4553a")}, key, tone, glow);
return Lit(tone, glow);
}
`,u=[[-.3,-.4],[-.3,.2],[-.22,.3],[-.1,.375],[.03,.402],[.15,.388],[.245,.338],[.295,.272],[.3,.222],[.262,.252],[.205,.274],[.15,.262],[.118,.215],[.118,.15],[.15,.085],[.22,.03],[.34,-.01],[.5,-.03],[.5,-.4]],h=[[-.1,.378,15],[-.05,.394,19],[.005,.404,17],[.055,.404,23],[.108,.398,19],[.155,.386,25],[.204,.362,21],[.243,.332,26],[.275,.293,22],[.297,.25,23],[.305,.21,16],[.268,.236,14],[.235,.257,17],[.196,.262,13],[.284,.186,9],[.314,.176,8],[.25,.206,9],[.33,.226,9],[.216,.228,8]],w=([e,o])=>`vec2(${e.toFixed(4)}, ${o.toFixed(4)})`,y={uWindow:{value:[1440,900]}};if(globalThis.window?.addEventListener){const e=()=>{y.uWindow.value=[innerWidth||1440,innerHeight||900]};e(),addEventListener("resize",e)}const T=`
uniform vec2 uWindow;
float inside_(float d, float px) { return smoothstep(px, -px, d); }
float swell(float x, float t, float k) {
float a = x + t, s = a - 0.16 * sin(a * 2.0 + 0.7);
return pow(1.0 - abs(sin(s)), 1.35) * 0.72 + 0.20 * pow(1.0 - abs(sin(s * 2.3 + k * 2.0)), 1.6) + 0.10 * sin(x * 0.7 - t * 0.6 + k);
}
vec3 row_(vec3 c, vec2 p, float crest_, float base, float tall, float wide, float t, float k, vec3 body, vec3 stripe, vec3 ink, float px) {
float h = base + tall * crest_, d = h - p.y;
float most = 0.0140 * (0.7 + 0.35 * k);
if (p.y > base + 1.02 * tall + most + px) return c;
float w = 0.0011 + 0.0006 * sin(p.x * 31.0 + k);
vec3 sea = body;
float band = sin((d * 62.0 + 1.2 * sin(p.x / wide * 1.7 + k)) * (1.0 - 0.3 * d / tall));
sea = mix(sea, stripe, smoothstep(0.35 - px * 60.0, 0.35 + px * 60.0, band) * smoothstep(tall * 2.4, tall * 0.4, d));
c = mix(c, sea, inside_(-d, px));
if (p.y > base + 0.34 * tall - 1.5 * most - px) for (int i = 0; i < 2; i++) {
float pitch = (i == 0 ? 0.017 : 0.011) * (0.7 + 0.35 * k), x = p.x / pitch + float(i) * 0.5, cell = floor(x);
for (int j = -1; j <= 1; j++) {
float n = cell + float(j), cx = (n + 0.5 - float(i) * 0.5) * pitch, crest = swell(cx / wide, t, k);
float r = pitch * (0.42 + 0.40 * hash12(vec2(n, k * 7.0 + float(i)))) * smoothstep(0.34, 0.66, crest);
if (r < px) continue;
float cy = base + tall * crest - r * (i == 0 ? 0.25 : 1.15), e = length(p - vec2(cx, cy)) - r;
c = mix(c, ${d}, inside_(e, px));
c = mix(c, ink, inside_(abs(e) - w * 0.75, px) * step(-0.2 * r, p.y - cy + 0.4 * r));
}
}
return mix(c, ink, inside_(abs(d) - w * 0.7, px) * smoothstep(0.62, 0.35, crest_));
}
vec3 airAt(AirIn a) {
float vh = a.frag.y / max(a.uv.y, 1.0e-4), css = uWindow.y, px = 0.75 / vh;
vec2 size = vec2(a.aspect, 1.0), p = vec2(a.uv.x * a.aspect, a.uv.y) - 0.5 * size;
vec3 paper = ${d} * (0.955 + 0.07 * vnoise(a.frag / vh * 210.0) + 0.025 * vnoise(vec2(p.x * 40.0, p.y * 420.0)));
vec3 ink = ${m};
float phone = step(uWindow.x, uWindow.y);
vec2 margin = (phone > 0.5 ? vec2(10.0, 141.0) : vec2(20.0, 84.0)) / css, framed = p - vec2(0.0, phone * 77.0 / css);
float out_ = max(abs(framed.x) - 0.5 * size.x + margin.x, abs(framed.y) - 0.5 * size.y + margin.y);
if (out_ > 1.1 / css + px + 0.0007) return paper;
vec2 sheet = p; p.y -= 0.15 * phone;
float t = a.time, top = mix(0.415, 0.30, phone), wood = vnoise(vec2(p.x * 3.0 + 0.6 * vnoise(p * 4.0), p.y * 74.0));
vec4 crest = vec4(swell(p.x / 0.060, t * 0.05, 1.0), swell(p.x / 0.105, -t * 0.065 + 2.0, 2.0), swell(p.x / 0.165, t * 0.085 + 0.6, 3.0), swell(p.x / 0.230, -t * 0.10 + 1.0, 4.0));
vec4 depth = vec4(-0.262, -0.300, -0.372, -0.452) + vec4(0.026, 0.044, 0.062, 0.070) * crest - p.y;
vec3 c = paper;
if (depth.w < px && depth.z < px) {
if (depth.y < px && depth.x < px) {
c = paper * mix(vec3(1.0), vec3(0.985, 0.955, 0.90), wood * 0.6);
c = mix(c, ${c("#88b0b8")} * (0.94 + 0.10 * wood), 0.92 * smoothstep(top - 0.24, top + 0.02, p.y + 0.012 * wood));
c = mix(c, ${c("#eeb79a")} * (0.96 + 0.06 * wood), 0.62 * smoothstep(0.17, -0.16, p.y) );
for (int i = 0; i < 5; i++) {
float k = float(i), y = 0.27 - 0.085 * k + 0.03 * sin(k * 5.0); if (abs(p.y - y) > 0.0225 + px) continue; float x = p.x + 0.0016 * a.time * (1.0 + 0.5 * mod(k, 2.0)) - 0.9 * sin(k * 2.7);
x = mod(x + 1.5, 3.0) - 1.5;
float l = 0.20 + 0.09 * sin(k * 3.1), e = length(vec2(max(abs(x) - l, 0.0), p.y - y)) - 0.0075;
e = min(e, length(vec2(max(abs(x - 0.10) - l * 0.62, 0.0), p.y - y - 0.0150)) - 0.0075); e = min(e, length(vec2(max(abs(x + 0.13) - l * 0.42, 0.0), p.y - y + 0.0150)) - 0.0075);
c = mix(c, mix(paper, c, 0.12), inside_(e, px) * 0.92);
}
vec2 f = p - vec2(mix(0.080, 0.0, phone), -0.232);
float side_ = abs(f.x) / mix(1.0, 0.62, phone), slope = 0.315 * exp(-side_ * 4.6) + 0.016 * exp(-side_ * 40.0) - 0.030;
float rim = min(slope, 0.246 + 0.0045 * sin(f.x * 170.0) + 0.003 * sin(f.x * 71.0));
float m = f.y - rim;
if (m < px + 0.0012) {
vec3 rock = mix(${c("#7e9a86")}, ${c("#c9826a")}, smoothstep(0.02, 0.15, f.y + 0.012 * wood));
rock = mix(rock, ${c("#8d4a48")}, smoothstep(0.13, 0.25, f.y) * 0.75) * (0.93 + 0.12 * wood);
float gully = 0.168 + 0.026 * sin(f.x * 118.0 + 1.0) + 0.020 * sin(f.x * 53.0) + 0.012 * sin(f.x * 211.0) - side_ * 0.12;
rock = mix(rock, paper, smoothstep(gully - px, gully + px, f.y));
c = mix(c, rock, inside_(m, px)); c = mix(c, ink, 0.85 * inside_(abs(m) - 0.0012, px)); }
for (int i = 0; i < 7; i++) {
float k = float(i), beat = sin(a.time * 2.6 + k * 1.3);
vec2 q = p - vec2(mod(0.10 + a.time * 0.0052, 2.6) - 1.3 - 0.030 * abs(k - 2.0) + 0.05, 0.215 + 0.018 * (k - 2.0) + 0.004 * sin(a.time * 0.7 + k));
float s = 0.0125; q /= s; if (max(abs(q.x) - 1.25, abs(q.y) - 1.10) > px / s) continue;
float wing = abs(q.y - (0.55 + 0.35 * beat) * (1.0 - pow(abs(abs(q.x) - 0.62) / 0.62, 2.0)) * step(abs(q.x), 1.25)) - 0.16 * (1.0 - 0.7 * abs(q.x) / 1.25);
c = mix(c, ink, inside_(max(wing, abs(q.x) - 1.25), px / s));
}
}
if (depth.y < px) c = row_(c, p, crest.x, -0.262, 0.026, 0.060, t * 0.05, 1.0, ${v}, ${c("#7fabb8")}, ink, px);
c = row_(c, p, crest.y, -0.300, 0.044, 0.105, -t * 0.065 + 2.0, 2.0, ${c("#6b9db2")}, ${c("#3f7396")}, ink, px);
{
float big = mix(1.0, 0.62, phone);
vec2 q = p - vec2(-0.5 * a.aspect + mix(0.27, 0.13, phone), -0.485);
q /= big; q -= vec2(0.010 * sin(t * 0.42), 0.008 * sin(t * 0.42 + 1.1));
float wpx = px / big;
q += 0.0035 * vec2(sin(q.y * 41.0), sin(q.x * 37.0));
if (q.x < 0.515 && q.y < 0.42) {
const int N = ${u.length};
vec2 v[N]; ${u.map((e,o)=>`v[${o}] = ${w(e)};`).join(" ")}
float d2 = 1.0e3, sgn = 1.0; vec2 prev = v[N - 1];
for (int i = 0; i < N; i++) {
vec2 e = prev - v[i], w = q - v[i], o = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
d2 = min(d2, dot(o, o));
bvec3 k = bvec3(q.y >= v[i].y, q.y < prev.y, e.x * w.y > e.y * w.x);
if (all(k) || all(not(k))) sgn = -sgn;
prev = v[i];
}
float d = sgn * sqrt(d2) - 0.006;
if (d < wpx + 0.0014) {
vec2 hub = q - vec2(0.215, 0.150);
float round_ = length(hub * vec2(0.92, 1.0)), turn = atan(hub.y, hub.x), lines = sin(round_ * 150.0 + 2.0 * turn);
vec3 sea = mix(${x}, ${c("#142c56")}, smoothstep(0.0, 0.20, -d) * 0.8) * (0.93 + 0.14 * wood);
float hollow = smoothstep(0.235, 0.215, round_);
sea = mix(sea, mix(${v}, ${c("#5f93ab")}, smoothstep(0.10, 0.21, round_)), smoothstep(-0.15, 0.35, lines) * hollow);
sea = mix(sea, ${c("#6b9db2")}, smoothstep(0.55, 0.70, sin((q.y - 0.55 * q.x) * 120.0 + 5.0 * q.x)) * (1.0 - hollow) * 0.62);
c = mix(c, sea, inside_(d, wpx)); c = mix(c, ink, inside_(abs(d) - 0.0014, wpx)); }
}
if (q.x > -0.18 && q.x < 0.42 && q.y > 0.09 && q.y < 0.49) {
vec3 fm[${h.length}]; ${h.map(([e,o,i],t)=>`fm[${t}] = vec3(${w([e,o]).slice(5,-1)}, ${(i/1e3).toFixed(4)});`).join(" ")}
for (int i = 0; i < ${h.length}; i++) {
float k = float(i), r = fm[i].z * (1.0 + 0.07 * sin(t * 0.9 + k * 2.1)); vec2 at = q - fm[i].xy - 0.0022 * vec2(sin(t * 0.6 + k), cos(t * 0.5 + k * 1.7));
float l = length(at); if (l > 2.3 * r + 0.0011 + wpx) continue; float an_ = atan(at.y, at.x), scallop = r * (1.0 + 0.17 * abs(sin(an_ * 3.5 + k)));
float claw = 9.0; if (i > 2 && i < 13) for (int j = 0; j < 3; j++) { float an2 = -0.25 - 0.55 * float(j) + 0.06 * sin(t * 0.8 + k); vec2 dir = vec2(cos(an2), sin(an2)), to = at - dir * r * 0.9; float al = clamp(dot(to, dir) / (r * 1.15), 0.0, 1.0); vec2 bend = vec2(-dir.y, dir.x) * -0.35 * r * al * al; claw = min(claw, length(to - dir * al * r * 1.15 - bend) - r * 0.26 * (1.0 - 0.82 * al)); }
float e = min(l - scallop, claw);
c = mix(c, paper, inside_(e, wpx)); c = mix(c, ink, inside_(abs(e) - 0.0011, wpx) * 0.92);
c = mix(c, ${v}, inside_(abs(l - r * 0.50) - 0.0013, wpx) * step(0.1, sin(an_ + k * 1.3)));
}
}
if (q.x > 0.16 && q.x < 0.55 && q.y > 0.06 && q.y < 0.44) {
for (int i = 0; i < 26; i++) { float k = float(i), life = fract(t * 0.045 + hash12(vec2(k, 3.0))); vec2 at = vec2(0.18 + 0.30 * hash12(vec2(k, 1.0)), 0.42 - 0.12 * hash12(vec2(k, 2.0))) + vec2(0.05 * life, -0.22 * life * life); float r = (0.0016 + 0.0032 * hash12(vec2(k, 5.0))) * smoothstep(1.0, 0.7, life) * smoothstep(0.0, 0.1, life); float e = length(q - at) - r; if (e > 0.0007 + wpx) continue; c = mix(c, paper, inside_(e, wpx) * step(0.0003, r)); c = mix(c, ink, inside_(abs(e) - 0.0007, wpx) * step(0.0015, r)); }
}
}
}
if (depth.w < px) c = row_(c, p, crest.z, -0.372, 0.062, 0.165, t * 0.085 + 0.6, 3.0, ${b}, ${x}, ink, px);
c = row_(c, p, crest.w, -0.452, 0.070, 0.230, -t * 0.10 + 1.0, 4.0, ${x}, ${c("#6b9db2")}, ink, px);
for (int i = 0; i < 12; i++) {
float k = float(i), v = 0.012 + 0.010 * hash12(vec2(k, 8.0)), life = fract(t * v + hash12(vec2(k, 9.0)));
vec2 at = vec2((hash12(vec2(k, 10.0)) - 0.2) * a.aspect - 0.35 * life + 0.02 * sin(t * 0.9 + k * 3.0), 0.5 - life * 1.0) - vec2(0.3 * a.aspect, 0.0);
if (dot(p - at, p - at) > 0.00016 + 0.03 * px) continue;
float turn = t * (0.5 + 0.5 * hash12(vec2(k, 11.0))) + k; vec2 q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (p - at) / vec2(1.0, 0.35 + 0.6 * abs(sin(turn * 0.8 + k)));
float e = max(length(q - vec2(0.0035, 0.0)) - 0.0068, length(q + vec2(0.0035, 0.0)) - 0.0068);
c = mix(c, ${c("#e59d94")}, inside_(e, px)); c = mix(c, ${c("#8a3f3c")}, 0.6 * inside_(abs(e) - 0.0005, px));
}
p = framed;
vec2 half_ = 0.5 * size - margin, q = abs(p + 0.0007 * vec2(vnoise(p.yx * 30.0), vnoise(p * 30.0))) - half_;
out_ = max(q.x, q.y);
c = mix(c, paper, smoothstep(-px, px, out_));
c = mix(c, ink, inside_(abs(out_) - 1.1 / css, px) * (0.80 + 0.2 * wood));
return c;
}
`;var E={config:{PLACE:{grain:.004,noiseScale:2,drift:[.004,.004]},SHADING:{ambient:.05,fill:.2,mistFloor:1,dimSelected:.22,grainAmount:.004,doorWidth:.28},LANTERN:{blend:"over",haloSize:2.6,trailGain:0},DUST:{ambientCount:1,burstCount:1,alpha:[0,0]}},glsl:{air:T,light:`
float lightCover(LightIn l) {
float aa = fwidth(l.r) + 1.0e-4, on = min(l.power, 1.0);
if (l.part < 0.5) return 0.42 * smoothstep(0.42 * min(l.power, 1.6), 0.10, l.r) * on;
return smoothstep(0.125 + aa, 0.125 - aa, l.r) * on;
}
vec3 lightAt(LightIn l) {
vec3 c = l.part < 0.5 ? mix(uAccent, vec3(1.0, 0.62, 0.42), 0.55) : uAccent * (0.95 + 0.08 * vnoise(vec2(l.uv.x * 8.0, l.uv.y * 70.0)));
return c * lightCover(l);
}`,mote:"vec4 moteAt(MoteIn m) { return vec4(0.0); }"},uniforms:y,paint:A,body:{kind:"mesh",mesh:L,round:.012,look:P,door:"round",echo:!1}};export{E as default};
