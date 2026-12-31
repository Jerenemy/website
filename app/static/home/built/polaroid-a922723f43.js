const p=256,m=4,x=3,d=e=>()=>{e=e+1831565813|0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296},n=(e,o,t=0,l=100)=>{const a=e.createLinearGradient(0,t,0,l);o.forEach(([i,c])=>a.addColorStop(i,c)),e.fillStyle=a,e.fillRect(0,t,100,l-t)},f=(e,o,t,l,a,i)=>{const c=e.createRadialGradient(o,t,0,o,t,l*6);c.addColorStop(0,i),c.addColorStop(1,"rgba(255,220,160,0)"),e.fillStyle=c,e.fillRect(0,0,100,100),e.fillStyle=a,e.beginPath(),e.arc(o,t,l,0,7),e.fill()},b=[(e,o)=>{n(e,[[0,"#355f8c"],[.5,"#d99a7c"],[1,"#ffd9a0"]],0,60),f(e,62,50,6,"#fff3c8","rgba(255,214,140,.9)"),n(e,[[0,"#c98a6c"],[.4,"#4d6f86"],[1,"#1f3f57"]],60,100);for(let t=0;t<40;t++){const l=61+38*o();e.fillStyle=`rgba(255,232,180,${.7*o()})`,e.fillRect(62+(o()-.5)*(l-50)*.9,l,2+5*o(),.7)}},(e,o)=>{n(e,[[0,"#4aa3b8"],[.7,"#f3c6a0"],[1,"#f79b7c"]]);for(const[t,l,a]of[[30,100,1],[66,100,.8]]){e.strokeStyle="#1d2a2c",e.lineWidth=2.6*a,e.beginPath(),e.moveTo(t,l),e.quadraticCurveTo(t+4*a,70,t+10*a,100-70*a),e.stroke();for(let i=0;i<9;i++){const c=-2.9+i*.33+.1*o(),r=26*a;e.lineWidth=2.2*a,e.beginPath(),e.moveTo(t+10*a,100-70*a),e.quadraticCurveTo(t+10*a+Math.cos(c)*r*.7,100-70*a+Math.sin(c)*r*.8,t+10*a+Math.cos(c)*r,100-70*a+Math.sin(c)*r*.5+10*a),e.stroke()}}},e=>{n(e,[[0,"#7fb0c9"],[1,"#f2e2c8"]],0,62);for(const[o,t,l,a]of[[46,"#8ea6b4",14,0],[54,"#5f7f86",10,2],[60,"#3c5a55",6,4]]){e.fillStyle=t,e.beginPath(),e.moveTo(0,100);for(let i=0;i<=100;i+=4)e.lineTo(i,o-l*Math.abs(Math.sin(i*.055+a))-2*Math.sin(i*.3+a));e.lineTo(100,100),e.fill()}n(e,[[0,"#9db9bd"],[1,"#38606b"]],64,100)},(e,o)=>{n(e,[[0,"#18233f"],[1,"#4b2f4d"]]);for(let t=0;t<46;t++){const l=["255,190,90","255,120,90","120,200,220","255,236,190"][Math.floor(o()*4)];e.fillStyle=`rgba(${l},${.25+.5*o()})`,e.beginPath(),e.arc(100*o(),30+70*o(),2+7*o(),0,7),e.fill()}},e=>{n(e,[[0,"#5fb7c9"],[1,"#a9d8d2"]],0,38),e.fillStyle="#f1ddc4",e.fillRect(0,34,100,12),e.fillStyle="#e88f7a",e.fillRect(56,12,44,24),e.fillStyle="#fbeee0",e.fillRect(64,18,12,10),n(e,[[0,"#49c2cf"],[1,"#1c8fb0"]],46,100),e.strokeStyle="rgba(255,255,255,.65)",e.lineWidth=1.2;for(let o=0;o<9;o++){e.beginPath();for(let t=0;t<=100;t+=3)e.lineTo(t,52+o*6+2*Math.sin(t*.17+o*1.7));e.stroke()}},(e,o)=>{n(e,[[0,"#f5cf9a"],[1,"#e7a07a"]],0,55),n(e,[[0,"#b8894a"],[1,"#5d6b33"]],55,100);for(let t=0;t<90;t++){const l=56+44*o()**.7;e.fillStyle=["#e2502f","#f7c948","#f4efe2","#d9608a"][Math.floor(o()*4)],e.beginPath(),e.arc(100*o(),l,(l-50)*.075,0,7),e.fill()}f(e,24,28,7,"#fff6da","rgba(255,244,200,.9)")},e=>{n(e,[[0,"#20304e"],[.6,"#7d6b8c"],[1,"#d7a59a"]],0,70),e.fillStyle="#f6efdc",e.beginPath(),e.arc(68,26,7,0,7),e.fill();for(const[o,t]of[[62,"#b9795c"],[74,"#8d5242"],[88,"#5a3334"]])e.fillStyle=t,e.beginPath(),e.moveTo(0,100),e.lineTo(0,o),e.bezierCurveTo(30,o-18,45,o+12,100,o-8),e.lineTo(100,100),e.fill()},e=>{n(e,[[0,"#d9e3dc"],[1,"#e9d7b8"]]),e.fillStyle="rgba(255,250,225,.9)";for(let o=0;o<2;o++)for(let t=0;t<3;t++)e.save(),e.transform(1,.25,0,1,18+o*32,8+t*26),e.fillRect(0,0,27,21),e.restore();e.strokeStyle="rgba(70,95,70,.75)",e.lineWidth=1.6;for(let o=0;o<9;o++)e.beginPath(),e.moveTo(74,100),e.quadraticCurveTo(70+o,60,38+o*7,36+Math.abs(o-4)*6),e.stroke()},e=>{n(e,[[0,"#3f7f9c"],[.75,"#f0c9a4"],[1,"#f7ddb4"]],0,52),e.fillStyle="#6d7f8c",e.beginPath(),e.moveTo(0,54),e.lineTo(0,44),e.lineTo(16,36),e.lineTo(30,46),e.lineTo(46,40),e.lineTo(62,47),e.lineTo(80,34),e.lineTo(100,45),e.lineTo(100,54),e.fill(),n(e,[[0,"#c98f5a"],[1,"#9b5f38"]],52,100),e.fillStyle="#4b4a4e",e.beginPath(),e.moveTo(49.4,52),e.lineTo(50.6,52),e.lineTo(84,100),e.lineTo(16,100),e.fill(),e.fillStyle="#f3d27a";for(const[o,t]of[[56,2],[61,3],[69,5],[81,9]]){const l=(o-50)*.045;e.beginPath(),e.moveTo(50-l,o),e.lineTo(50+l,o),e.lineTo(50+l*1.4,o+t),e.lineTo(50-l*1.4,o+t),e.fill()}},e=>{n(e,[[0,"#8cc5cf"],[1,"#e9efe0"]],0,66),n(e,[[0,"#4f9fae"],[1,"#79bfc0"]],66,80),n(e,[[0,"#f0dcb8"],[1,"#d9b88a"]],80,100),e.strokeStyle="rgba(255,255,255,.8)",e.lineWidth=1,e.beginPath();for(let t=0;t<=100;t+=4)e.lineTo(t,80+.8*Math.sin(t*.3));e.stroke();const o=(t,...l)=>{e.fillStyle=t,e.beginPath(),l.forEach(([a,i])=>e.lineTo(a,i)),e.fill()};o("#e4532f",[62,14],[76,26],[62,30]),o("#f3b63d",[62,14],[62,30],[50,24]),o("#c93c50",[62,30],[76,26],[60,46]),o("#f0e3cc",[62,30],[50,24],[60,46]),e.strokeStyle="rgba(60,60,70,.7)",e.lineWidth=.6,e.beginPath(),e.moveTo(60,46),e.bezierCurveTo(48,60,40,60,30,84),e.stroke(),e.fillStyle="#3c3f4c",e.beginPath(),e.arc(30,81,1.8,0,7),e.fill(),e.fillRect(28.6,82,2.8,8)},e=>{n(e,[[0,"#2d6d6a"],[1,"#1f4f52"]]),e.fillStyle="rgba(10,30,34,.4)",e.beginPath(),e.ellipse(56,60,31,29,0,0,7),e.fill();for(const[o,t]of[[30,"#e8792a"],[27.5,"#fbe3bd"],[25.5,"#f49a35"]])e.fillStyle=t,e.beginPath(),e.arc(50,52,o,0,7),e.fill();e.strokeStyle="#fbe3bd",e.lineWidth=1.7;for(let o=0;o<9;o++){const t=o/9*6.283+.2;e.beginPath(),e.moveTo(50,52),e.lineTo(50+26*Math.cos(t),52+26*Math.sin(t)),e.stroke()}e.fillStyle="rgba(255,240,200,.35)",e.beginPath(),e.ellipse(41,40,9,5,-.6,0,7),e.fill()},e=>{n(e,[[0,"#f6b78a"],[1,"#f9dcae"]],0,100);for(let o=0;o<6;o++){const t=o/5;e.fillStyle=`rgb(${Math.round(214-172*t)},${Math.round(134-82*t)},${Math.round(120-38*t)})`,e.beginPath(),e.moveTo(0,100);for(let l=0;l<=100;l+=2)e.lineTo(l,36+o*11-(9-o)*Math.sin(l*.05+o*2.1)-3*Math.sin(l*.13+o*3.7));e.lineTo(100,100),e.fill()}}];function s(){const e=document.createElement("canvas");e.width=256*4,e.height=256*3;const o=e.getContext("2d",{willReadFrequently:!0});return b.forEach((t,l)=>{o.save(),o.translate(l%4*256,Math.floor(l/4)*256),o.beginPath(),o.rect(0,0,256,256),o.clip(),o.scale(256/100,256/100);const a=d(5+l);t(o,a),o.fillStyle="rgba(255,170,90,.10)",o.fillRect(0,0,100,100);const i=o.createRadialGradient(50,48,30,50,50,78);i.addColorStop(0,"rgba(40,20,20,0)"),i.addColorStop(1,"rgba(30,18,30,.45)"),o.fillStyle=i,o.fillRect(0,0,100,100),o.restore()}),{width:e.width,height:e.height,data:new Uint8Array(o.getImageData(0,0,e.width,e.height).data.buffer)}}function h(e,o){e.box({at:[0,0,0],half:[o.half[0]-.005,o.half[1],o.half[2]],r:.045,seg:4}),e.tenon({deep:.05,long:.03,part:[1,0,0,0]})}const v=`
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
uniform sampler2D uPaint;
vec3 photo(float cell, vec2 uv) {
vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), size = vec2(4.0, 3.0);
#define TAP(o) texture2D(uPaint, (at + clamp(uv + o, 0.006, 0.994)) / size).rgb
#ifdef LITE
return TAP(vec2(0.0));
#else
vec2 x = clamp(dFdx(uv), -0.02, 0.02) * 0.25, y = clamp(dFdy(uv), -0.02, 0.02) * 0.25;
return 0.25 * (TAP(x + y) + TAP(x - y) + TAP(y - x) + TAP(-x - y));
#endif
}
Lit lookAt(BodyIn b) {
vec3 across = 1.0 - b.travel - b.up;
vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
float id = b.block, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox), px = 0.7 * length(fwidth(b.box));
if (b.part.x > 0.5) return Lit(vec3(0.02) * key, uAccent * (b.joint.x * 0.6 + b.heat * 0.4));
float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2);
float tooth = 0.0;
#ifndef LITE
tooth = valueNoise(own * 70.0 + id) - 0.5;
#endif
vec3 card = mix(vec3(0.88, 0.865, 0.82), vec3(0.90, 0.89, 0.865), hash12(vec2(id, 3.0))) * (1.0 + 0.05 * tooth), albedo = card;
float gloss = 0.0, up_ = 0.0;
bool top = an.y > an.x && an.y > an.z, end = !top && an.x > an.z;
vec2 uv = top ? own.xz : vec2(end ? sign(no.x) * own.z : -sign(no.z) * own.x, -own.y), size = top ? ext.xz : vec2(end ? ext.z : ext.x, ext.y);
if (!(top && b.isStep > 0.5)) {
vec2 lo = -size + 0.095, hi = size - vec2(0.095, 0.245), q = (uv - lo) / (hi - lo);
float d = max(max(lo.x - uv.x, uv.x - hi.x), max(lo.y - uv.y, uv.y - hi.y));
vec3 p = photo(mod(id * 5.0 + (end ? 4.0 : 0.0) + (top ? 8.0 : 0.0), 12.0), q);
p = mix(p, vec3(0.50, 0.60, 0.56), 0.92 * smoothstep(0.05, 0.7, b.heat));
p *= 1.0 - 0.38 * smoothstep(-0.028, 0.0, d) * step(uv.y, lo.y + 0.03);
float in_ = smoothstep(px, -px, d);
albedo = mix(albedo * (1.0 - 0.16 * smoothstep(0.014, 0.0, d)), p, in_); gloss = in_;
} else {
float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.004 * tooth;
albedo = mix(albedo, mix(vec3(0.050, 0.046, 0.052), vec3(0.020, 0.018, 0.022), smoothstep(-0.03, -0.004, d)), 0.96 * smoothstep(px, -px, d));
}
vec3 warm = mix(vec3(0.80, 0.86, 1.0), vec3(1.0, 0.985, 0.95), smoothstep(0.1, 0.7, key));
vec3 tone = albedo * warm * (0.17 + 0.92 * key) * pow(vec3(ao), vec3(0.9, 1.0, 1.05));
vec3 R = normalize(reflect(-toScreen(b.view), toScreen(b.n)) + vec3(b.screen * 0.14, 0.0));
float glare = smoothstep(0.80, 0.99, dot(R, normalize(vec3(-0.45, 0.62, 0.64)))) * 0.16 + 0.035 * smoothstep(0.0, 0.05, sin((uv.x + uv.y * 0.6) * 3.2 + id * 2.0) - 0.55);
tone += vec3(1.0, 0.97, 0.92) * glare * gloss * ao;
vec3 glow = albedo * (uAccent * 0.75 + vec3(0.25, 0.19, 0.12)) * b.power * 1.9 * clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0) * b.seen * ao / (1.0 + 2.4 * d2);
glow += albedo * (0.5 + 0.5 * uAccent) * (b.heat * 0.35 + b.joint.y * smoothstep(0.7, 0.95, no.x));
doorway(b, card, key, tone, glow);
return Lit(tone * (1.0 + 0.12 * b.emphasis + 0.2 * b.crest), glow);
}
`;var u={config:{PLACE:{grain:.008,noiseScale:1.2,drift:[.004,.003]},SHADING:{ambient:.05,fill:.25,mistFloor:.95,dimSelected:.32,grainAmount:.006,doorWidth:.28},LANTERN:{blend:"over",haloSize:3},DUST:{ambientCount:110,fall:[.004,.008],alpha:[.03,.1],size:[1.2,2.2]}},glsl:{air:`
vec3 airAt(AirIn a) {
float k = 900.0 * a.uv.y / max(a.frag.y, 1.0);
vec2 p = a.frag * k;
float one = abs(vnoise(p * 0.26) - 0.5), two = abs(vnoise(p * vec2(0.36, 0.33) + 31.0) - 0.5);
float crease = smoothstep(0.10, 0.0, min(one, two)), pore = vnoise(p * 0.8 + 7.0);
vec3 c = mix(vec3(0.090, 0.031, 0.011), vec3(0.185, 0.072, 0.028), smoothstep(-0.15, 1.05, a.uv.y - 0.25 * a.uv.x + 0.22 + 0.10 * (a.n - 0.5)));
c *= 1.0 - 0.085 * crease + 0.05 * (pore - 0.5);
c += vec3(0.050, 0.022, 0.009) * exp(-dot(a.toCentre, a.toCentre) / 1.3);
float edge = a.uv.x + 0.012 * sin(a.uv.y * 5.0 + 1.0) + 0.012 * a.n;
c += vec3(0.55, 0.115, 0.012) * exp(-edge * edge / 0.00035) * smoothstep(0.1, 0.95, a.uv.y) + vec3(0.075, 0.022, 0.003) * exp(-edge * edge / 0.010) * smoothstep(-0.1, 0.9, a.uv.y);
float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
return c * (1.0 - 0.36 * smoothstep(0.4, 1.0, v));
}`,light:`
float lightCover(LightIn l) { return l.part < 0.5 ? 0.42 * exp(-l.r * l.r * 5.0) * min(l.power, 1.4) : max(smoothstep(0.082, 0.070, l.r), 0.55 * exp(-l.r * l.r * 60.0)) * min(l.power, 1.0); }
vec3 lightAt(LightIn l) { return (l.part < 0.5 ? mix(uAccent, vec3(1.0, 0.85, 0.6), 0.35) : mix(uAccent, vec3(1.0, 0.985, 0.94), smoothstep(0.12, 0.045, l.r))) * lightCover(l); }`,mote:`
vec4 moteAt(MoteIn m) { return vec4(vec3(1.0, 0.82, 0.58) * smoothstep(1.0, 0.2, length(m.pc)) * m.alpha * (0.8 + 1.8 * m.warm), 1.0); }`},paint:s,body:{kind:"mesh",mesh:h,round:.045,look:v,door:"round",echo:!1}};export{u as default};
