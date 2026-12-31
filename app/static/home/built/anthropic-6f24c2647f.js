const Y=256,K=4,B=2,q=Math.PI*2,O=e=>()=>{e=e+1831565813|0;let c=Math.imul(e^e>>>15,1|e);return c=c+Math.imul(c^c>>>7,61|c)^c,((c^c>>>14)>>>0)/4294967296};function _(e,c,h,s){const t=(o,b)=>{const d=[],l=o.length,m=p=>b?o[(p+l)%l]:o[Math.max(0,Math.min(l-1,p))];for(let p=0;p<(b?l:l-1);p++)for(let x=0;x<14;x++){const[r,f,g,w]=[m(p-1),m(p),m(p+1),m(p+2)],y=x/14;d.push([0,1].map(u=>.5*(2*f[u]+(g[u]-r[u])*y+(2*r[u]-5*f[u]+4*g[u]-w[u])*y*y+(3*f[u]-r[u]-3*g[u]+w[u])*y*y*y)))}return d.push(m(b?0:l-1)),d};return{line:(o,b=2.4,d=!1)=>{const l=t(o,d),m=s()*6,p=s()*6;e.fillStyle="#fff",e.beginPath();for(let x=0;x<l.length-1;x++){const[r,f]=l[x],[g,w]=l[x+1],y=Math.max(1,Math.ceil(Math.hypot(g-r,w-f)/.55));for(let u=0;u<y;u++){const M=(x+u/y)/l.length,C=.8+.22*Math.sin(M*9+m)+.1*Math.sin(M*31+p)+.08*s(),T=r+(g-r)*u/y+.25*Math.sin(M*40+m),z=f+(w-f)*u/y+.25*Math.sin(M*33+p),S=b/2*C;e.moveTo(T+S,z),e.arc(T,z,S,0,q)}}e.fill()},cut:(o,b)=>{o.fillStyle="#fff",o.beginPath(),t(b,!0).forEach((d,l)=>l?o.lineTo(...d):o.moveTo(...d)),o.fill()},dot:(o,b,d)=>{e.fillStyle="#fff",e.beginPath();for(let l=0;l<=16;l++){const m=l/16*q,p=d*(.9+.2*s());e.lineTo(o+Math.cos(m)*p,b+Math.sin(m)*p)}e.fill()},round:(o,b,d,l=7,m=.16)=>Array.from({length:l},(p,x)=>{const r=x/l*q,f=d*(1-m+2*m*s());return[o+Math.cos(r)*f,b+Math.sin(r)*f]}),ink:e,one:c,two:h,roll:s}}const P=[[30,88],[34,72],[26,62],[20,58],[25,50],[24,36],[34,20],[54,13],[74,22],[81,42],[74,60],[70,72],[73,88]],k=[({line:e,cut:c,one:h,two:s,round:t})=>{c(h,[...P.map(([i,a])=>[i+3,a-1]),[73,104],[30,104]]),e(P,2.6),c(s,t(55,38,13)),e([[42,40],[50,28],[64,30],[66,44],[54,50],[46,42],[54,32],[68,36],[62,50],[48,48],[50,36],[60,38],[57,45]],1.9)},({line:e,cut:c,dot:h,one:s,two:t,round:i})=>{const a=[[18,66],[34,30],[50,56],[66,20],[82,48],[62,80],[32,84]];c(s,i(58,48,30,8)),c(t,i(28,62,15));for(const[n,v]of[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2],[5,6],[6,0],[2,0],[1,3]]){const[o,b]=a[n],[d,l]=a[v];e([[o,b],[(o+d)/2+(l-b)*.06,(b+l)/2-(d-o)*.06],[d,l]],1.9)}a.forEach(([n,v],o)=>h(n,v,o===2?6:4.2))},({ink:e,one:c,cut:h,two:s,line:t,round:i})=>{const a=[[[42,74],[22,54]],[[40,60],[34,24]],[[50,58],[50,16]],[[60,60],[66,24]],[[66,68],[81,42]]],n=(v,o,b,d=0)=>{v.strokeStyle=v.fillStyle=b,v.lineCap="round";for(const[[l,m],[p,x]]of a)v.lineWidth=11+o,v.beginPath(),v.moveTo(l+d,m),v.quadraticCurveTo((l+p)/2+d,(m+x)/2+1,p+d,x),v.stroke();v.beginPath(),v.ellipse(53+d,74,18+o/2,19+o/2,0,0,q),v.fill(),v.fillRect(41-o/2+d,80,24+o,30)};h(s,i(56,46,34,9)),n(c,1,"#fff",2.5),n(e,5,"#fff"),e.globalCompositeOperation="destination-out",n(e,0,"#000"),e.globalCompositeOperation="source-over",t([[40,78],[48,72],[60,74]],1.5),t([[44,88],[47,78],[56,68]],1.5)},({line:e,cut:c,one:h,two:s})=>{e([[46,94],[49,70],[47,46],[53,14]],2.5),[[48,78,-1,24],[49,70,1,26],[48,56,-1,22],[48,46,1,23],[49,34,-1,16],[51,26,1,15]].forEach(([t,i,a,n],v)=>{const o=[[t,i],[t+a*n*.45,i-n*.52],[t+a*n,i-n*.62],[t+a*n*.72,i-n*.12]];c(v%2?h:s,o.map(([b,d])=>[b+2,d+1])),e(o,1.7,!0)})},({line:e,cut:c,one:h,two:s,round:t,dot:i})=>{c(h,t(40,42,25,8)),c(s,t(68,68,17)),e([[10,72],[24,40],[48,18],[62,36],[44,60],[26,50],[36,28],[60,24],[78,42],[66,64],[46,74],[52,88],[74,84],[90,62]],2.6),i(10,72,4),i(90,62,4)},({line:e,cut:c,one:h,two:s,round:t})=>{c(s,t(64,32,15,9,.05)),c(h,[[-4,70],[22,48],[44,62],[70,50],[104,74],[104,106],[-4,106]]),e(t(62,30,14,9,.05),2.1,!0),e([[4,68],[22,47],[46,63],[70,49],[96,70]],2.6),e([[10,82],[36,72],[62,84],[92,80]],2),e([[22,92],[50,90],[78,94]],1.7)},({line:e,cut:c,one:h,two:s})=>{c(h,[[24,22],[68,14],[80,74],[36,84]]),c(s,[[36,34],[58,30],[62,48],[40,52]]),e([[24,26],[66,15],[79,72],[35,85]].flatMap((t,i,a)=>[t,[(t[0]*3+a[(i+1)%4][0])/4,(t[1]*3+a[(i+1)%4][1])/4],[(t[0]+a[(i+1)%4][0]*3)/4,(t[1]+a[(i+1)%4][1]*3)/4]]),2.4,!0);for(const t of[38,47,56,65])e([[36+(t-38)*.2,t],[50,t-3+t%2],[68+(t-38)*.16,t-7]],1.7);e([[84,26],[90,60],[84,82],[48,92]],1.8)},({line:e,cut:c,one:h,two:s})=>{c(h,[[14,88],[16,56],[32,42],[50,56],[52,88]]),c(s,[[50,88],[52,60],[68,48],[84,60],[86,88]]),c(s,[[32,46],[36,22],[52,12],[68,24],[68,46]]);for(const[t,i,a,n]of[[32,88,18,44],[68,88,17,40],[50,44,17,32]])e([[t-a,i],[t-a,i-n*.55],[t,i-n],[t+a,i-n*.55],[t+a,i]],2.4),e([[t-a*.5,i],[t-a*.5,i-n*.42],[t,i-n*.64],[t+a*.5,i-n*.42],[t+a*.5,i]],1.8);e([[8,89],[50,90],[94,88]],2.2)}];function D(){const[h,s,t]=[0,1,2].map(()=>{const n=document.createElement("canvas");return n.width=1024,n.height=512,n.getContext("2d",{willReadFrequently:!0})});k.forEach((n,v)=>{for(const o of[h,s,t])o.save(),o.translate(v%4*256,Math.floor(v/4)*256),o.beginPath(),o.rect(0,0,256,256),o.clip(),o.scale(256/100,256/100);n(_(h,s,t,O(31+v*17)));for(const o of[h,s,t])o.restore()});const i=[h,s,t].map(n=>n.getImageData(0,0,1024,512).data),a=new Uint8Array(1024*512*4);for(let n=0;n<a.length;n+=4)a[n]=i[0][n+3],a[n+1]=i[1][n+3],a[n+2]=i[2][n+3],a[n+3]=255;return{width:1024,height:512,data:a}}const R=(e,c)=>{const h=Math.sin(e*12.9898+c*78.233+1.3)*43758.5453;return h-Math.floor(h)};function F(e,c){const h=c.index,s=c.half.map((r,f)=>r-(f?.026:.012)),t=r=>R(h,r)*2-1,i=Math.min(.15,s[0]*.5),a=Array.from({length:8},(r,f)=>i*(.75+.5*R(h,30+f))),n=[0,1,2,3].map(r=>[t(r*5)*5,t(r*5+1)*5,t(r*5+2)*5,R(h,r*5+3)*q]),v=[0,1,2].map(r=>{const f=[t(60+r)*s[0]*.7,t(63+r)*.34,t(66+r)*.34],g=r===0?0:r;return f[g]=Math.sign(t(70+r))*s[g],f}),[o,b,d]=s,l=(r,f,g)=>r+(f-r)*g,m=r=>r<0?0:r>1?1:r,p=r=>r>0?r:0,x=r=>{const f=r[0],g=r[1],w=r[2],y=m(.5+f/o/2),u=m(.5+g/b/2),M=m(.5+w/d/2),C=Math.min(o*.6,l(l(l(a[0],a[1],y),l(a[2],a[3],y),u),l(l(a[4],a[5],y),l(a[6],a[7],y),u),M)),T=Math.abs(f)-o+C,z=Math.abs(g)-b+C,S=Math.abs(w)-d+C;let E=0;for(let L=0;L<4;L++){const A=n[L];E+=.0042*(1+Math.sin(A[0]*f+A[1]*g+A[2]*w+A[3]))}for(let L=0;L<3;L++){const A=v[L],I=(f-A[0])**2+(g-A[1])**2+(w-A[2])**2;I<.25&&(E+=.018*Math.exp(-I/.03))}return Math.sqrt(p(T)**2+p(z)**2+p(S)**2)+Math.min(Math.max(T,z,S),0)-C+E};e.carve({half:s,field:x,r:i,seg:4,grid:9}),e.tenon({deep:.115,long:.04,part:[1,0,0,0]})}const N=`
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
vec3 drawn(float cell, vec2 uv) {
vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), size = vec2(4.0, 2.0);
#define TAP(o) texture2D(uPaint, (at + clamp(uv + o, 0.01, 0.99)) / size).rgb
#ifdef LITE
vec3 c = TAP(vec2(0.0));
#else
vec2 x = clamp(dFdx(uv), -0.02, 0.02) * 0.25, y = clamp(dFdy(uv), -0.02, 0.02) * 0.25;
vec3 c = 0.25 * (TAP(x + y) + TAP(x - y) + TAP(y - x) + TAP(-x - y));
#endif
return pow(c, vec3(0.4545));
}
Lit lookAt(BodyIn b) {
vec3 across = 1.0 - b.travel - b.up;
vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
float id = b.block, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox), px = 0.7 * length(fwidth(b.box)), d2 = dot(b.toLight, b.toLight);
const vec3 CLAY = vec3(0.60, 0.185, 0.092), KRAFT = vec3(0.66, 0.37, 0.205), IVORY = vec3(0.86, 0.80, 0.70), INK = vec3(0.022, 0.019, 0.017);
if (b.part.x > 0.5) return Lit(CLAY * 0.35 * (0.2 + key) * ao, CLAY * uAccent * (b.joint.x * 1.2 + b.heat * 0.4 + b.power * b.seen / (1.0 + 2.4 * d2)));
float h = hash12(vec2(id, 3.0)), kind = mod(id, 3.0);
vec3 grit = valueNoise3(own * vec3(15.0) + id * 7.0);
float speck = hash13(floor(own * 105.0 + id)), cloud = valueNoise(own * 3.1 + id * 5.0);
vec3 clay = CLAY * (0.82 + 0.26 * cloud + 0.14 * grit.x);
vec3 slip = kind < 1.5 ? IVORY : KRAFT;
bool top = an.y > an.x && an.y > an.z, end = !top && an.x > an.z;
vec2 uv = top ? own.xz : vec2(end ? sign(no.x) * own.z : -sign(no.z) * own.x, -own.y), size = top ? ext.xz : vec2(end ? ext.z : ext.x, ext.y);
vec3 e = ext - abs(own) + an * 9.0; float edge = min(min(e.x, e.y), e.z);
float worn = smoothstep(0.035, 0.085, edge + 0.045 * (cloud - 0.5) + 0.030 * (grit.y - 0.5));
bool bare = kind > 0.5 && kind < 1.5 && !top;
vec3 ground = bare ? clay : mix(clay, slip * (0.93 + 0.12 * cloud), worn * (0.93 + 0.07 * grit.z));
vec3 one = bare ? IVORY : h < 0.45 ? CLAY : h < 0.65 ? vec3(0.20, 0.28, 0.115) : h < 0.85 ? vec3(0.15, 0.32, 0.56) : vec3(0.62, 0.37, 0.05), two = bare ? KRAFT : h < 0.65 ? KRAFT * 1.05 : vec3(0.60, 0.20, 0.10);
if (!(top && b.isStep > 0.5)) {
vec2 q = uv / (2.0 * size) + 0.5; q = (q - 0.5) * 1.10 + 0.5;
vec3 p = drawn(mod(id * 3.0 + (end ? 4.0 : 0.0) + (top ? 6.0 : 0.0), 8.0), q);
ground = mix(ground, one, p.g * (0.88 + 0.12 * grit.x)); ground = mix(ground, two, p.b * (0.88 + 0.12 * grit.y)); ground = mix(ground, INK, p.r * (0.80 + 0.2 * smoothstep(0.2, 0.6, grit.x)));
} else {
float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.010 * (grit.x - 0.5);
ground = mix(ground, INK, smoothstep(px, -px, d) * 0.96);
}
ground *= 1.0 - 0.30 * step(0.972, speck);
vec3 n = normalize(b.n + 0.10 * (grit - 0.5) * (1.0 - an));
key = keyTone(n);
vec3 warm = mix(pow(ground + 0.02, vec3(0.25)) * vec3(1.05, 0.98, 0.90), vec3(1.0), smoothstep(0.1, 0.7, key));
vec3 tone = ground * warm * (0.20 + 0.95 * key) * pow(vec3(ao), vec3(0.85, 1.0, 1.1));
vec3 L = b.toLight / sqrt(d2);
vec3 glow = ground * (uAccent * 0.8 + vec3(0.30, 0.20, 0.07)) * b.power * 1.25 * clamp(0.15 + 0.85 * dot(n, L), 0.0, 1.0) * b.seen * ao / (1.0 + 2.4 * d2) + ground * uAccent * b.heat * 0.4;
doorway(b, clay, key, tone, glow);
return Lit(tone * (1.0 + 0.12 * b.emphasis + 0.25 * b.crest), glow);
}
`;var V={config:{PLACE:{grain:.006,noiseScale:1.4,drift:[.004,.003]},SHADING:{ambient:.06,fill:.26,mistFloor:.96,dimSelected:.28,grainAmount:.004,doorWidth:.28},LANTERN:{blend:"over",haloSize:2.4},DUST:{ambientCount:50,alpha:[.02,.05]}},glsl:{air:`
float shape_(vec2 p, vec2 at, float r, float k) { p -= at; float a = atan(p.y, p.x); return length(p) - r * (1.0 + 0.16 * sin(a * 2.0 + k) + 0.10 * sin(a * 3.0 + k * 2.3) + 0.05 * sin(a * 5.0 + k * 0.7)); }
vec3 airAt(AirIn a) {
vec3 c = mix(vec3(0.735, 0.680, 0.585), vec3(0.855, 0.815, 0.735), smoothstep(-0.1, 1.0, a.uv.y + 0.12 * (a.n - 0.5) - 0.10 * a.uv.x));
vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
float px = 1.2 * a.uv.y / max(a.frag.y, 1.0), slow = a.time * 0.012;
float one = shape_(p, vec2(0.50, 0.30), 0.34, 1.0 + slow), two = shape_(p, vec2(-0.56, -0.40), 0.36, 4.2 - slow), three = shape_(p, vec2(0.62, -0.46), 0.20, 2.6 + slow);
c = mix(c, vec3(0.780, 0.700, 0.585), 0.62 * smoothstep(px, -px, one));
c = mix(c, vec3(0.770, 0.610, 0.480), 0.42 * smoothstep(px, -px, two));
c = mix(c, vec3(0.640, 0.660, 0.520), 0.40 * smoothstep(px, -px, three));
float fibre = vnoise(a.frag * vec2(0.20, 0.55)) + vnoise(a.frag * vec2(0.6, 0.17) + 9.0);
return c * (0.982 + 0.020 * fibre);
}`,light:`
float lightCover(LightIn l) {
float a = atan(l.uv.y, l.uv.x), r = l.r * (1.0 + 0.03 * sin(a * 2.0 + 1.0) + 0.02 * sin(a * 3.0));
return l.part < 0.5 ? 0.42 * exp(-l.r * l.r * 7.0) * min(l.power, 1.4) : smoothstep(0.086, 0.079, r) * min(l.power, 1.0);
}
vec3 lightAt(LightIn l) {
vec2 q = l.uv * 1.2 / 0.082;
vec3 c = uAccent * mix(0.80, 1.0, smoothstep(1.0, -0.5, length(q - vec2(-0.3, 0.35))));
c = mix(c, vec3(1.0, 0.80, 0.62), 0.75 * smoothstep(0.95, 0.0, length(q - vec2(-0.18, 0.22))));
return (l.part < 0.5 ? uAccent : c) * lightCover(l);
}`,mote:`
vec4 moteAt(MoteIn m) { return vec4(vec3(1.0, 0.9, 0.75) * smoothstep(1.0, 0.2, length(m.pc)) * m.alpha, 1.0); }`},paint:D,body:{kind:"mesh",mesh:F,round:.11,seat:.012,look:N,door:"round",echo:!1}};export{V as default};
