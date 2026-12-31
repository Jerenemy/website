const D=384,F=4,j=9,G=9,V=10,u="#10257c",w="#2a4db0",x="rgba(70, 112, 200, 0.34)",z="rgba(92, 134, 210, 0.18)",g="#f5f7f5",E=e=>()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},L=Math.PI*2;function q(e,t){const c=(f,d,s=u)=>{const v=[],p=f.length;for(let k=0;k<p-1;k++)for(let T=0;T<10;T++){const[A,M,C,R]=[f[Math.max(0,k-1)],f[k],f[k+1],f[Math.min(p-1,k+2)]],P=T/10;v.push([0,1].map(S=>.5*(2*M[S]+(C[S]-A[S])*P+(2*A[S]-5*M[S]+4*C[S]-R[S])*P*P+(3*M[S]-A[S]-3*C[S]+R[S])*P*P*P)))}v.push(f[p-1]);const m=[],y=[];v.forEach((k,T)=>{const A=v[Math.min(T+1,v.length-1)],M=v[Math.max(T-1,0)],C=Math.hypot(A[0]-M[0],A[1]-M[1])||1,R=.5*d(T/(v.length-1))*(.92+.16*t()),P=-(A[1]-M[1])/C*R,S=(A[0]-M[0])/C*R;m.push([k[0]+P,k[1]+S]),y.unshift([k[0]-P,k[1]-S])}),l([...m,...y],s)},l=(f,d)=>{e.fillStyle=d,e.beginPath(),f.forEach((s,v)=>v?e.lineTo(...s):e.moveTo(...s)),e.closePath(),e.fill()},r=f=>d=>f*(.25+1.5*Math.sin(Math.PI*Math.min(1,.12+d*.88))**.8)*.6,n=(f,d,s,v=u)=>{e.fillStyle=v,e.beginPath(),e.arc(f,d,s,0,L),e.fill()},a=(f,d,s,v=.8,p=u,m=0,y=L)=>{e.strokeStyle=p,e.lineWidth=v,e.beginPath(),e.arc(f,d,s,m,y),e.stroke()},o=(f,d,s,v,p,m=x,y=!0)=>{e.save(),e.translate(f,d),e.rotate(s),e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(v*.25,-p,v*.8,-p*.9,v,0),e.bezierCurveTo(v*.8,p*.9,v*.25,p,0,0),e.fillStyle=g,e.fill(),e.fillStyle=m,e.fill(),e.strokeStyle=u,e.lineWidth=.75,e.stroke(),y&&(e.beginPath(),e.moveTo(v*.12,0),e.lineTo(v*.72,0),e.lineWidth=.55,e.strokeStyle=w,e.stroke()),e.restore()};return{g:e,roll:t,stroke:c,shape:l,taper:r,dot:n,ring:a,petal:o,blossom:(f,d,s,v=t()*L,p=5)=>{for(let m=0;m<p;m++){const y=v+m/p*L;e.beginPath(),e.arc(f+Math.cos(y)*s*.55,d+Math.sin(y)*s*.55,s*.5,0,L),e.fillStyle=g,e.fill(),e.fillStyle=z,e.fill(),e.strokeStyle=u,e.lineWidth=.7,e.stroke()}n(f,d,s*.34,g);for(let m=0;m<p*2;m++){const y=v+.3+m/p/2*L;c([[f,d],[f+Math.cos(y)*s*.5,d+Math.sin(y)*s*.5]],()=>.35,w),n(f+Math.cos(y)*s*.55,d+Math.sin(y)*s*.55,.55)}n(f,d,s*.13)},peony:(f,d,s,v=0)=>{[[1,11,.3],[.74,9,.28],[.48,7,.24]].forEach(([p,m,y],k)=>{for(let T=0;T<m;T++)o(f,d,v+k*.3+T/m*L,s*p,s*y*p,k===1?x:z,k<2)}),n(f,d,s*.16,w),n(f,d,s*.09)},cloud:(f,d,s,v=1)=>{c([[f-14*s*v,d+2*s],[f-7*s*v,d+3*s],[f,d+2*s],[f+9*s*v,d+3*s],[f+18*s*v,d+1*s]],r(1.3),w);for(const[p,m,y]of[[-6,0,3.6],[1,-2.6,4.6],[8,-.4,3.4]])n(f+p*s*v,d+m*s,y*s,z),a(f+p*s*v,d+m*s,y*s,.8,u,Math.PI*.95,Math.PI*2.05),a(f+p*s*v,d+m*s,y*s*.5,.6,w,Math.PI*.6,Math.PI*1.9)}}}function W({g:e,dot:t}){e.strokeStyle=u,e.lineWidth=1.3,e.strokeRect(6.5,6.5,87,87),e.lineWidth=.55,e.strokeRect(8.6,8.6,82.8,82.8),e.fillStyle=g,e.fillRect(9,80,82,11),e.fillRect(9,9,82,6.4),e.lineWidth=.7;for(const c of[15.4,80])e.beginPath(),e.moveTo(8.6,c),e.lineTo(91.4,c),e.stroke();for(let c=0;c<10;c++){const l=9+8.2*c;e.beginPath(),e.moveTo(l+.7,91),e.lineTo(l+.7,85),e.quadraticCurveTo(l+1,82.2,l+4.1,81.2),e.quadraticCurveTo(l+7.2,82.2,l+7.5,85),e.lineTo(l+7.5,91),e.fillStyle=x,e.fill(),e.strokeStyle=u,e.lineWidth=.7,e.stroke(),e.beginPath(),e.ellipse(l+4.1,88,1.3,3,0,0,L),e.fillStyle=u,e.fill(),e.lineWidth=.75,e.beginPath(),e.moveTo(l+.6,13.9),e.lineTo(l+.6,10.6),e.lineTo(l+6.2,10.6),e.lineTo(l+6.2,13.9),e.lineTo(l+2.8,13.9),e.lineTo(l+2.8,12.2),e.lineTo(l+4.4,12.2),e.stroke()}}const N=[e=>{const{stroke:t,taper:c,blossom:l,dot:r,roll:n}=e;t([[4,74],[20,66],[30,54],[46,50],[58,38],[76,34],[92,22]],a=>6*(1-a)+1.1),t([[4,76],[21,69],[31,57],[46,53]],c(1.1),"rgba(160,190,240,0.5)");for(const a of[[[30,54],[34,40],[30,26],[36,18]],[[46,50],[58,58],[72,60],[84,70]],[[58,38],[58,28],[66,20]],[[20,66],[32,72],[44,74]],[[76,34],[84,42],[88,50]]])t(a,o=>2*(1-o)+.6);for(const[a,o,i]of[[33,32,8],[60,36,9],[74,60,8.5],[46,66,7],[80,27,7],[48,24,6],[20,56,7],[86,52,5.5]])l(a,o,i);for(let a=0;a<9;a++)r(14+74*n(),20+56*n(),.9+n(),w)},e=>{const{stroke:t,petal:c,g:l}=e;for(const[n,a,o,i]of[[26,6,3,x],[44,-5,5.2,w],[66,5,4.4,u],[82,-3,2.4,x]])for(let h=0;h<5;h++){const b=82-h*15;t([[n+a*h/5,b],[n+a*(h+.5)/5,b-7],[n+a*(h+1)/5,b-13.8]],f=>o*(1+.24*(Math.abs(f-.5)*2)**5),i)}const r=(n,a,o,i,h)=>{l.save(),l.translate(n,a),l.rotate(o),l.beginPath(),l.moveTo(0,0),l.quadraticCurveTo(i*.35,-i*.17,i,0),l.quadraticCurveTo(i*.35,i*.13,0,0),l.fillStyle=h,l.fill(),l.restore()};for(const[n,a,o]of[[44,38,1],[66,50,1.1],[68,24,1],[30,56,.9],[44,66,.8],[82,42,.8],[24,28,.8]])for(const[i,h]of[[.35,19],[.85,21],[1.35,17],[2,18],[2.6,20],[3,14]])r(n,a,i+.2*e.roll(),h*o,e.roll()<.3?w:u)},e=>{const{ring:t,dot:c,g:l,cloud:r}=e;t(68,32,10,1.1),c(68,32,10,z),r(34,28,1),r(74,40,.8,-1);for(let n=0;n<7;n++)for(let a=-1;a<9;a++){const o=a*13+n%2*6.5,i=52+n*6-3*Math.sin(a*1.3+n);l.beginPath(),l.arc(o,i,7.4,Math.PI,L),l.fillStyle=g,l.fill(),l.fillStyle=n%3===1?x:z,l.fill();for(const h of[7.4,5.4,3.5,1.7])t(o,i,h,h>7?1.1:.7,h>7?u:w,Math.PI,L)}for(const[n,a]of[[22,50],[50,48],[80,52]])for(let o=0;o<5;o++)t(n+o*2.6,a-3+Math.abs(o-2)*1.2,1.8,.8,u,Math.PI*.8,L*1.05)},e=>{const{stroke:t,taper:c,dot:l,g:r,shape:n}=e,a=(o,i)=>{r.beginPath(),r.moveTo(...o[0]);for(let b=1;b<o.length-1;b++)r.quadraticCurveTo(...o[b],(o[b][0]+o[b+1][0])/2,(o[b][1]+o[b+1][1])/2);r.lineTo(...o.at(-1));const h=r.createLinearGradient(0,18,0,66);h.addColorStop(0,i),h.addColorStop(1,"rgba(90,130,210,0)"),r.fillStyle=h,r.fill(),r.strokeStyle=u,r.lineWidth=1,r.stroke()};a([[8,52],[22,30],[30,34],[40,18],[50,30],[58,26],[72,50],[76,54]],"rgba(42,77,176,0.55)"),a([[46,60],[62,36],[70,40],[80,24],[90,40],[94,60]],"rgba(42,77,176,0.75)");for(let o=0;o<26;o++){const i=20+66*e.roll(),h=34+20*e.roll();t([[i,h],[i+1.4,h+4]],()=>.5,w)}n([[14,58],[22,53],[30,58]],u),n([[16,64],[22,59.5],[28,64]],w),r.strokeStyle=u,r.lineWidth=.8;for(const o of[17,20.5,24,27])r.beginPath(),r.moveTo(o,58),r.lineTo(o,70),r.stroke();t([[8,71],[20,69.5],[36,72]],c(2),w);for(const[o,i]of[[36,66],[40,63],[33,62]]){t([[36,74],[o,i]],()=>.9);for(let h=0;h<6;h++)l(o+3*e.roll()-1.5,i+2*e.roll()-1,1.7,h%2?u:x)}t([[58,71],[64,74],[74,74],[80,70]],c(2.2)),t([[69,73],[69,62]],()=>.7),n([[69.5,62],[69.5,71],[77,71]],x);for(let o=0;o<9;o++){const i=40+48*e.roll(),h=66+13*e.roll();t([[i,h],[i+4,h-.4],[i+9,h]],()=>.45,w)}for(const[o,i]of[[20,24],[25,21],[16,20]])t([[o-2,i-1],[o,i],[o+2,i-1.2]],()=>.6)},e=>{const{stroke:t,taper:c,petal:l,peony:r}=e;t([[8,24],[24,20],[30,34],[18,44],[14,60],[28,74],[50,76],[72,72],[86,58],[80,42],[90,26]],c(1.8));for(const[n,a,o,i]of[[24,21,-.7,14],[29,32,.1,12],[16,48,3.4,9],[16,62,.4,14],[30,74,-1.1,12],[66,74,-.9,12],[84,60,.5,9],[81,44,3.8,13],[87,32,-2.4,14],[78,70,-.1,12],[48,76,-2.4,12]])l(n,a,o,i,i*.3,"rgba(24,52,150,0.72)"),l(n,a,o+.9,i*.7,i*.22,x);r(51,46,23,.4),e.blossom(76,24,7),e.blossom(24,62,6)},e=>{const{stroke:t,taper:c,petal:l,cloud:r,dot:n,g:a}=e;r(26,28,.9),r(76,66,1,-1),r(24,72,.8),r(80,24,.7,-1);const o=(i,h,b,f)=>{a.save(),a.translate(i,h),a.rotate(f),a.scale(b,b);for(const d of[-1,1])for(let s=0;s<8;s++)l(-1+s*.9,d*1.5,d*(.85+s*.13),21-s*1.7,2.1,s<2?"rgba(16,37,124,0.85)":z,!1);l(-9,0,0,20,4.2,z,!1),l(-8,0,Math.PI,9,2.6,u,!1),t([[9,0],[16,-2.4],[22,.6],[27,-.6]],d=>2.2-1.2*d),t([[27,-.6],[33,-.2]],d=>1-.8*d),n(27,-.8,1.5),t([[-14,1],[-26,3]],()=>.6),t([[-14,-1],[-26,-1]],()=>.6),a.restore()};o(44,52,1.06,-.5),o(70,40,.6,-.7),t([[12,50],[16,50]],c(1))},e=>{const{g:t,blossom:c,roll:l}=e;t.fillStyle="rgba(26,56,158,0.86)",t.fillRect(8,15,84,66);const r=Array.from({length:34},()=>[8+84*l(),15+66*l()]);t.fillStyle="rgba(214,226,250,0.92)";for(let n=15;n<81;n+=.33)for(let a=8;a<92;a+=.33){let o=1e9,i=1e9;for(const h of r){const b=Math.hypot(h[0]-a,h[1]-n);b<o?(i=o,o=b):b<i&&(i=b)}i-o<.55&&t.fillRect(a,n,.4,.4)}for(const[n,a,o]of[[26,32,9],[60,26,7],[44,54,10.5],[76,48,9],[22,66,7],[66,72,7.5]])c(n,a,o)},e=>{const{g:t,stroke:c,taper:l,petal:r,dot:n,ring:a}=e;for(const o of[14,20,82,87,76])c([[o,80],[o+4,66],[o-3,52],[o+3,38+o/10]],l(1.8),o%2?x:w);t.save(),t.translate(50,48),t.rotate(-.42),r(-20,0,2.7,20,7,x),r(-20,0,3.6,20,7,x),r(2,-9,-2.2,14,5,x),r(6,8,1.9,12,4,x),r(-10,7,2.1,9,3,x),t.beginPath(),t.moveTo(-23,0),t.bezierCurveTo(-8,-17,18,-14,29,1),t.bezierCurveTo(18,13,-8,13,-23,0),t.fillStyle=g,t.fill(),t.fillStyle=z,t.fill(),t.save(),t.clip();for(let o=-6;o<5;o++)for(let i=-4;i<5;i++)t.beginPath(),t.arc(o*4+(i&1)*2,i*3,2.7,-1.5,1.5),t.strokeStyle=w,t.lineWidth=.9,t.stroke();t.restore(),t.strokeStyle=u,t.lineWidth=1.2,t.stroke(),a(12,0,11,1,u,-.95,.95),n(21,-3,1.8,g),a(21,-3,1.8,.8),n(21,-3,.9),c([[28,2],[32,6],[31,10]],()=>.6),t.restore();for(const[o,i,h]of[[80,26,1.8],[84,21,1.2],[77,20,.9]])a(o,i,h,.6);for(let o=0;o<7;o++)c([[12+o*11,22+o%3*3],[17+o*11,21+o%3*3],[22+o*11,22+o%3*3]],()=>.5,w)},e=>{const{g:t,stroke:c,petal:l,peony:r,taper:n}=e;t.fillStyle="rgba(22,48,146,0.92)",t.fillRect(8,15,84,66);for(const a of[1,-1])for(const o of[32,64]){c([[50,48],[50+a*14,o],[50+a*30,o],[50+a*36,48]],()=>1.5,g);for(const[i,h,b]of[[14,o,-1.2],[24,o-3,1.2],[33,o+2,-.4]])l(50+a*i,h,a>0?b:Math.PI-b,9,2.8,"rgba(120,160,230,0.35)",!1)}r(50,48,17),r(19,48,8.5),r(81,48,8.5),n(1)}],I=e=>t=>{const{g:c,ring:l,petal:r,peony:n,dot:a}=t;c.strokeStyle=u,c.lineWidth=1.4,c.strokeRect(6.5,6.5,87,87),c.lineWidth=.6,c.strokeRect(9,9,82,82);for(let o=0;o<4;o++){c.save(),c.translate(50,50),c.rotate(o*Math.PI/2),c.translate(-50,-50),r(11.5,11.5,Math.PI/4,13,4.6,"rgba(24,52,150,0.75)"),r(12,12,.12,14,3.2,x),r(12,12,Math.PI/2-.12,14,3.2,x),a(11.8,11.8,1.7);for(let i=0;i<7;i++)c.beginPath(),c.arc(31+i*6.4,9,2.7,0,Math.PI),c.fillStyle=i%2?x:"rgba(24,52,150,0.8)",c.fill();c.restore()}if(e){l(50,50,32,1.2),l(50,50,29.5,.6);for(let o=0;o<16;o++)r(50+21*Math.cos(o/16*L),50+21*Math.sin(o/16*L),o/16*L,8,3,o%2?x:"rgba(24,52,150,0.75)",!1);n(50,50,20)}};function _(){const c=document.createElement("canvas");c.width=1536,c.height=1152;const l=c.getContext("2d",{willReadFrequently:!0});return l.fillStyle=g,l.fillRect(0,0,1536,1152),l.lineCap=l.lineJoin="round",[...N,I(!1),I(!0)].forEach((r,n)=>{l.save(),l.translate(n%4*384,Math.floor(n/4)*384),l.beginPath(),l.rect(0,0,384,384),l.clip(),l.scale(384/100,384/100);const a=q(l,E(77+n*131));l.save(),n<9&&(l.beginPath(),l.rect(8.6,15.4,82.8,64.6),l.clip()),r(a),l.restore(),n<9&&W(a),l.restore()}),{width:1536,height:1152,data:new Uint8Array(l.getImageData(0,0,1536,1152).data.buffer)}}function O(e,t){const[c,l,r]=t.half;e.box({at:[0,0,0],half:[c-.004,l,r],r:.105,seg:8,part:[t.step<0?1:0,0,0,0]}),e.tenon({deep:.044,long:.034,r:.02,seg:3,part:[0,1,t.step<0?1:0,0]})}const B=`
uniform sampler2D uPaint;
vec3 painted(float cell, vec2 uv) {
vec2 x = clamp(dFdx(uv), -0.02, 0.02) * 0.25, y = clamp(dFdy(uv), -0.02, 0.02) * 0.25;
vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0)), grid = vec2(4.0, 3.0);
#define TAP(o) texture2D(uPaint, (at + clamp(uv + o, 0.004, 0.996)) / grid).rgb
return 0.25 * (TAP(x + y) + TAP(x - y) + TAP(y - x) + TAP(-x - y));
}
float panel(vec3 d, vec3 at, vec3 across, vec2 size, float edge) {
vec3 n = normalize(at), u = normalize(across - n * dot(across, n)), v = cross(n, u);
float z = dot(d, n);
if (z <= 0.0) return 0.0;
vec2 q = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
return smoothstep(edge, -edge, max(q.x, q.y));
}
vec3 room(vec3 d) {
vec3 c = mix(vec3(0.10, 0.012, 0.008), vec3(0.42, 0.16, 0.11), smoothstep(-0.6, 0.8, d.y));
for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++)
c += vec3(1.0, 0.97, 0.92) * 6.0 * panel(d, vec3(-0.52 + 0.19 * float(i), 0.62 + 0.21 * float(j), 0.55), vec3(1.0, 0.2, 0.0), vec2(0.085, 0.10), 0.025);
c += vec3(1.0, 0.86, 0.70) * 0.9 * panel(d, vec3(0.9, 0.1, 0.2), vec3(0.0, 0.0, 1.0), vec2(0.4, 0.5), 0.2);
return c;
}
float mend(vec3 p, float id) {
p += 0.05 * (valueNoise3(p * 5.0 + id) - 0.5) + 0.016 * (valueNoise(p * 19.0 + id) - 0.5);
float a = 9.0, c = 9.0; vec3 pa = vec3(0.0), pc = vec3(0.0);
for (int i = 0; i < 5; i++) {
float k = id * 7.0 + float(i);
vec3 s = (vec3(hash12(vec2(k, 1.3)), hash12(vec2(k, 5.7)), hash12(vec2(k, 9.1))) - 0.5) * 1.15, e = p - s;
float d = dot(e, e);
if (d < a) { c = a; pc = pa; a = d; pa = s; } else if (d < c) { c = d; pc = s; }
}
return (c - a) / (2.0 * length(pa - pc) + 1.0e-4);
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
Lit seamed(BodyIn b) {
float d2 = dot(b.toLight, b.toLight), swell = valueNoise(b.box * 21.0 + b.block * 3.0);
vec3 way = b.part.z > 0.5 ? b.up : b.travel;
float off = clamp((dot(b.box, way) + dot(b.ext, way)) / 0.026, -1.0, 1.0);
vec3 n = normalize(b.n + 1.3 * off * way + 0.40 * fromScreen(vec3(swell - 0.5, valueNoise(b.box * 21.0 + 40.0) - 0.5, 0.0))), metal = vec3(1.0, 0.56, 0.14);
float key = keyTone(n), ao = 0.45 + 0.55 * (1.0 - neighbourShade(b.box, b.nBox));
vec3 tone = metal * (0.16 + 0.95 * key + 0.55 * room(reflect(-toScreen(b.view), toScreen(n)))) * ao * (0.75 + 0.5 * swell) * (1.0 - 0.72 * off * off);
float run = 0.5 + 0.5 * sin(dot(b.box, vec3(9.0, 7.0, -8.0)) - b.time * 2.2 + b.block);
vec3 glow = metal * (0.03 + b.power * 1.5 * (0.5 + 0.7 * run) / (1.0 + 0.9 * d2) + 1.8 * b.heat + 0.9 * b.selected * run);
vec3 room_ = b.ext - 0.044 - abs(b.box), at = abs(b.nBox) * 9.0 + room_;
float raw = smoothstep(0.75, 0.95, -dot(b.nBox, way)) * smoothstep(0.03, 0.05, min(at.x, min(at.y, at.z)));
vec3 clay = vec3(0.66, 0.53, 0.41) * (0.86 + 0.28 * valueNoise(b.box * 60.0));
tone = mix(tone, clay * (0.14 + key) * ao, raw); glow = mix(glow, clay * uAccent * (b.power * b.seen * 1.4 / (1.0 + 2.4 * d2) + 0.25 * b.heat + 0.8 * b.joint.x), raw);
return Lit(tone * (1.0 + 0.16 * b.emphasis + 0.35 * b.crest), glow);
}
Lit lookAt(BodyIn b) {
if (b.part.y > 0.5) return seamed(b);
vec3 across = 1.0 - b.travel - b.up;
vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
float id = b.block, corner = b.part.x;
vec2 uv; float cell;
if (an.y > an.x && an.y > an.z) {
uv = b.isStep > 0.5 ? glyphPlace(b.box, b.travel, b.up) / vec2(uGlyphTurn > 0.5 ? 1.0 : 2.0 * ext.x, uGlyphTurn > 0.5 ? 2.0 * ext.x : 1.0) + 0.5 : own.xz / (2.0 * ext.xz) + 0.5;
cell = corner > 0.5 ? 10.0 : 9.0;
} else {
bool end = an.x > an.z;
uv = vec2(end ? 0.5 + sign(no.x) * own.z / (2.0 * ext.z) : 0.5 - sign(no.z) * own.x / (2.0 * ext.x), 0.5 - own.y / (2.0 * ext.y));
cell = mod(id * 2.0 + (end ? 5.0 : 0.0) + floor(id / 9.0), 9.0);
}
vec3 paint_ = painted(cell, uv);
if (b.isStep > 0.5 && no.y > 0.7) {
float px = 0.7 * length(fwidth(b.box)), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) + 0.006 * (valueNoise(own * 26.0 + id) - 0.5);
vec3 cobalt = mix(vec3(0.010, 0.030, 0.30), vec3(0.004, 0.014, 0.17), smoothstep(-0.035, -0.004, d));
paint_ = mix(paint_, cobalt, smoothstep(px, -px, d));
}
float ink = 1.0 - smoothstep(0.05, 0.75, dot(paint_, vec3(0.3, 0.55, 0.15)));
float heap = valueNoise(own * 34.0 + id * 3.0) * 0.6 + valueNoise(own * 11.0 + id) * 0.4;
vec3 albedo = paint_ * mix(vec3(1.0), vec3(0.72 + 0.62 * heap), ink);
albedo *= mix(vec3(0.90, 0.915, 0.91), vec3(0.93, 0.92, 0.885), hash12(vec2(id, 3.0)));
float gold = 0.0, raise = 0.0; vec3 tilt = vec3(0.0);
if (hash12(vec2(id, 21.0)) < 0.46) {
vec3 q = vec3(own.x, own.y, own.z);
float d = mend(q, id), wide = 0.013 + 0.012 * valueNoise(own * 7.0 + 3.0 * id), px = length(fwidth(own)) * 0.6;
gold = smoothstep(wide + px, wide - px, d);
raise = smoothstep(wide, 0.0, d);
tilt = vec3(dFdx(d), dFdy(d), 0.0) / max(length(vec2(dFdx(d), dFdy(d))), 1.0e-6) * (1.0 - raise) * 0.8 * gold;
}
vec3 wave = 0.035 * (valueNoise3(own * 2.3 + id * 5.0) - 0.5);
vec3 N = normalize(toScreen(b.n) + wave + tilt), V = toScreen(b.view);
float key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox);
float cosv = max(dot(N, V), 0.0), fres = 0.045 + 0.75 * pow(1.0 - cosv, 5.0);
vec3 R = normalize(reflect(-V, N) + vec3(b.screen * 0.11, 0.0)), seen = room(R);
seen = mix(vec3(0.20, 0.22, 0.28) * (0.4 + key), seen, mirrorOpen(b, b.n));
vec3 body = albedo * mix(vec3(0.50, 0.62, 0.98), vec3(1.0, 0.985, 0.95), smoothstep(0.08, 0.75, key));
vec3 tone = body * (0.15 + 1.0 * key) * pow(vec3(ao), vec3(1.15, 1.0, 0.72)) + seen * fres * (0.3 + 0.7 * ao);
vec3 metal = vec3(1.0, 0.54, 0.12);
vec3 leaf = metal * (0.16 + 0.85 * key * ao + 0.8 * seen) * (0.8 + 0.4 * valueNoise(own * 60.0));
tone = mix(tone, leaf, gold);
tone *= 1.0 + 0.16 * b.emphasis + 0.35 * b.crest;
float d2 = dot(b.toLight, b.toLight);
vec3 L = b.toLight / sqrt(d2);
float facing = clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0);
vec3 glow = albedo * uAccent * b.power * 2.6 * facing * b.seen * ao / (1.0 + 2.4 * d2);
glow += uAccent * b.power * b.seen * 2.0 * pow(max(dot(normalize(b.n + fromScreen(wave)), normalize(L + b.view)), 0.0), 220.0) / (1.0 + d2);
float run = 0.5 + 0.5 * sin(own.x * 9.0 + own.y * 7.0 - own.z * 8.0 - b.time * 2.2 + id);
glow += metal * gold * (0.05 + b.power * 1.6 * (0.5 + 0.7 * run) / (1.0 + 0.7 * d2) + 1.8 * b.heat + 0.9 * b.selected * run);
glow += albedo * uAccent * (b.joint.y * smoothstep(0.7, 0.95, no.x) * 1.1 + b.heat * 0.28);
doorway(b, vec3(0.86, 0.80, 0.72), key, tone, glow);
return Lit(tone, glow);
}
`;var $={config:{PLACE:{grain:.006,noiseScale:1.5,drift:[.008,.006]},SHADING:{ambient:.05,fill:.24,mistFloor:.95,dimSelected:.36,grainAmount:.004,doorWidth:.28},LANTERN:{blend:"over",haloSize:2.8},DUST:{ambientCount:130,fall:[.004,.008],wander:.03,size:[1.3,2.4],alpha:[.1,.3],twinkle:.8}},glsl:{air:`
vec3 airAt(AirIn a) {
vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
vec3 c = mix(vec3(0.085, 0.0045, 0.0036), vec3(0.185, 0.0115, 0.0075), smoothstep(-0.1, 1.0, a.uv.y + (a.n - 0.5) * 0.12));
c += vec3(0.13, 0.0125, 0.0065) * exp(-dot(a.toCentre, a.toCentre) / 1.1);
vec2 w = p - vec2(-0.55, 0.42);
c += vec3(0.15, 0.038, 0.021) * exp(-dot(w, w) / 0.35);
float vh = a.frag.y / max(a.uv.y, 1.0e-4), fine = vh / 900.0;
float bank = 0.0;
for (int i = 0; i < 3; i++) {
float k = float(i), y = -0.36 + 0.40 * k + 0.05 * vnoise(vec2(p.x * 1.3 + k * 7.0, k)) + 0.03 * vnoise(vec2(p.x * 5.0 + k * 3.0, 2.0));
float over = p.y - y, there = smoothstep(0.42, 0.72, vnoise(vec2(p.x * 0.9 + k * 13.0 + a.time * 0.004, k * 3.0)));
bank += there * smoothstep(-0.004, 0.004, over) * exp(-max(over, 0.0) * 13.0);
}
float grains = 0.0, shine = 0.0;
for (int i = 0; i < 2; i++) {
float size = (i == 0 ? 3.2 : 6.5) * fine, k = float(i) * 31.0;
vec2 g = a.frag / size, cell = floor(g);
if (hash12(cell + k) < 1.0 - (i == 0 ? 0.62 : 0.16) * bank - 0.002) continue;
vec2 at = 0.3 + 0.4 * vec2(hash12(cell + 3.0 + k), hash12(cell + 11.0 + k));
float r = 0.17 + 0.16 * hash12(cell + 23.0 + k), here = smoothstep(0.5 / size, -0.5 / size, length(g - cell - at) - r);
shine = mix(shine, 0.45 + 0.75 * pow(0.5 + 0.5 * sin(hash12(cell + 7.0 + k) * 60.0 + a.time * 0.5 + p.x * 4.0), 3.0), here);
grains = max(grains, here);
}
c += vec3(0.10, 0.034, 0.004) * bank;
c = mix(c, vec3(0.85, 0.42, 0.085) * shine, grains * 0.85);
float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
return c * (1.0 - 0.45 * smoothstep(0.35, 0.95, v));
}`,light:`
float lightCover(LightIn l) {
return l.part < 0.5 ? 0.45 * exp(-l.r * l.r * 5.5) * min(l.power, 1.4) : max(smoothstep(0.090, 0.078, l.r), 0.7 * exp(-l.r * l.r * 60.0)) * min(l.power, 1.0);
}
vec3 lightAt(LightIn l) {
vec2 q = l.uv * 1.4 / 0.085;
vec3 c = mix(uAccent, vec3(1.0, 0.97, 0.80), smoothstep(1.3, 0.1, length(q - vec2(-0.18, 0.25))));
c = mix(c, vec3(1.0), smoothstep(0.32, 0.12, length(q - vec2(-0.32, 0.42))));
return (l.part < 0.5 ? uAccent : c) * lightCover(l);
}`,mote:`
vec4 moteAt(MoteIn m) {
float a = smoothstep(1.0, 0.3, length(m.pc)) * m.alpha;
return vec4(vec3(1.0, 0.70, 0.28) * a * (0.7 + 2.5 * m.warm), 1.0);
}`},paint:_,body:{kind:"mesh",mesh:O,round:.105,look:B,door:"round",echo:!1}};export{$ as default};
