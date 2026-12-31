const H={reef:0,desert:1,pines:2,snow:3,city:4,volcano:5,meadow:6,lavender:7,canyon:8,autumn:9,cherry:10},F=["reef","desert","pines","city","cherry","snow","volcano","meadow","canyon","lavender","autumn","reef","city","pines","desert","cherry"],K=["snow","reef","meadow"],J=0,k=1,S=2,A=3,I=4,G=5,y=6,Q=7,X=i=>()=>{i=i+1831565813|0;let h=Math.imul(i^i>>>15,1|i);return h=h+Math.imul(h^h>>>7,61|h)^h,((h^h>>>14)>>>0)/4294967296};function Y(i,h){const[_,z,q]=h.half,u=h.step<0,f=u?K[h.side%3]:F[(h.index-h.side-1)%F.length],B=H[f],v=X(501+h.index*97),C=h.count>30,U=C?10:20,V=Math.min(1,2*_),D=6.28*v(),R=6.28*v(),M=z-.05,E=(o,t)=>{const e=Math.min(1,Math.max(0,(Math.max(Math.abs(o)/_,Math.abs(t)/q)-.62)/.38)),s=Math.sin(o*7+D)*Math.cos(t*6+R)+.5*Math.sin(o*15+t*11+R);return f==="reef"?.006*Math.sin(o*24+D)*Math.sin(t*21+R):f==="desert"?(.012+.055*e)*(1-Math.abs(Math.sin(o*5+t*3.4+D+.5*Math.sin(t*7))))+.006*s:f==="city"?0:(.006+.032*e)*s+(f==="snow"||f==="canyon"?.03*e:.014*e)},O=[_-.012,z,q-.004],N=.022,P=o=>{const t=[Math.abs(o[0])-O[0]+N,Math.abs(o[1]+(z-M)/2)-(z+M)/2+N,Math.abs(o[2])-O[2]+N];return Math.hypot(...t.map(e=>Math.max(e,0)))+Math.min(Math.max(...t),0)-N};i.carve({half:[O[0],z,O[2]],r:N,seg:2,grid:U,part:[J,B,v(),0],field:o=>P([o[0],o[1]-E(o[0],o[2])*Math.min(1,Math.max(0,(o[1]+.1)/.4)),o[2]])});const m=(o,t,e=0)=>[o,M+E(o,t)+e-.006,t],c=(o,t=v(),e=0)=>[o,B,t,e],j=(o=.075)=>{const t=v()*4,e=Math.floor(t),s=(t-e)*2-1,a=o+.05*v(),n=s*(1-o*2),p=1-2*a,[b,g]=e===0?[n,p]:e===1?[n,-p]:e===2?[p,n]:[-p,n];return[b*_,g*q]},W=(o,t,e,s=k)=>{const a=m(o,t),n=v();i.stud({at:a,radius:.008*e,height:.03*e,r:.002,seg:6,round:1,part:c(y)});for(let p=0;p<3;p++)i.stud({at:[a[0],a[1]+(.022+p*.03)*e,a[2]],radius:(.045-p*.01)*e,tip:(.013-p*.004)*e,height:.046*e,r:.003*e,seg:7,round:1,part:c(s,n,p/2)})},T=(o,t,e)=>{const s=m(o,t),a=v();i.stud({at:s,radius:.008*e,height:.05*e,r:.002,seg:6,round:1,part:c(y)});for(const[n,p,b,g]of[[0,.034,0,1],[.022,.026,.012,.72],[-.018,.028,-.016,.78]])i.stud({at:[s[0]+n*e,s[1]+p*e,s[2]+b*e],radius:.03*g*e,tip:.036*g*e,height:.056*g*e,r:.034*g*e,seg:9,round:4,part:c(k,a,g)})},d=(o,t,e,s=1.4)=>{const a=m(o,t),n=.032*e;i.box({at:[a[0],a[1]+.022*e,a[2]],half:[n*s,.026*e,n],r:.002,seg:1,part:c(S)});for(let p=0;p<5;p++)i.box({at:[a[0],a[1]+(.05+p*.0068)*e,a[2]],half:[n*s*1.12,.0036*e,n*(1.2-p*.25)],r:.001,seg:1,part:c(A,.5)})},x=(o,t,e,s,a=I)=>{const n=m(o,t,-.02);i.stud({at:n,radius:e,tip:e*.05,height:s,r:e*.03,seg:6,round:1,part:c(a,v(),s)})},L=(o,t,e)=>{const s=m(o,t);i.stud({at:s,radius:.007*e,tip:.005*e,height:.082*e,r:.002,seg:6,round:1,part:c(y)});for(const[a,n]of[[.024,0],[-.024,0],[0,.024],[0,-.024]])i.box({at:[s[0]+a*e,s[1]+.082*e,s[2]+n*e],half:[a?.026*e:.007*e,.003*e,n?.026*e:.007*e],r:.002,seg:1,part:c(k,.6,1)})},w=(o,t)=>{for(let e=0;e<(C?Math.ceil(o/3):o);e++)t(...j(),e)},l=_-.12*V,r=q-.12;if(f==="reef"){const[o,t,e]=u?[0,0,1.75]:[-l,-r,1];for(let a=0;a<(u?8:5);a++){const n=a*2.4;x(o+.045*e*Math.cos(n)*(a?1:0),t+.045*e*Math.sin(n)*(a?1:0),(.06-.004*a)*e,(.06-.006*a)*e)}const s=m(o,t,.022*e);for(let a=0;a<4;a++)i.stud({at:[s[0],s[1]+a*.036*e,s[2]],radius:(.023-a*.0022)*e,tip:(.0208-a*.0022)*e,height:.036*e,r:.001,seg:14,round:1,part:c(Q,a%2)});if(i.stud({at:[s[0],s[1]+.144*e,s[2]],radius:.021*e,height:.005*e,r:.001,seg:14,round:1,part:c(y)}),i.stud({at:[s[0],s[1]+.149*e,s[2]],radius:.011*e,height:.018*e,r:.003,seg:12,round:2,part:c(G)}),i.stud({at:[s[0],s[1]+.167*e,s[2]],radius:.017*e,tip:.002*e,height:.018*e,r:.001,seg:12,round:1,part:c(A,.1)}),u)L(.13,.11,1.3),L(-.15,.1,1.1),d(.1,-.12,1.1);else{const a=m(l-.02,r,.004);i.box({at:[a[0],a[1],a[2]],half:[.03,.008,.011],r:.005,seg:2,part:c(y)}),i.stud({at:[a[0],a[1],a[2]],radius:.022,tip:.001,height:.075,r:5e-4,seg:3,round:1,part:c(S,2)})}}else if(f==="desert"){const o=m(-l+.02,-r+.02,-.01);for(let e=0;e<9;e++)i.box({at:[o[0],o[1]+.008+e*.013,o[2]],half:[.092-e*.0102,.0068,.092-e*.0102],r:.001,seg:1,part:c(I,.5,.2)});const t=m(-l+.2,-r-.01,-.006);for(let e=0;e<6;e++)i.box({at:[t[0],t[1]+.006+e*.01,t[2]],half:[.05-e*.0085,.0052,.05-e*.0085],r:.001,seg:1,part:c(I,.7,.2)});L(l,r,1.25),L(l-.07,r+.02,.95),L(l+.02,r-.09,1.05)}else if(f==="pines")w(34,(o,t)=>W(o,t,.8+.9*v())),d(l-.02,-r,1);else if(f==="snow")u?(x(0,-.02,.34,.44),x(-.2,.16,.2,.25),x(.2,.15,.19,.21),x(.22,-.22,.17,.17),w(12,(o,t)=>W(o,t,.8+.5*v()))):(x(-l-.01,-r,.135,.24),x(-l+.13,-r-.03,.095,.15),x(-l-.03,-r+.14,.09,.13),w(13,(o,t)=>{(o>-.1||t>.1)&&W(o,t,.75+.6*v())}),d(l,r,1.05));else if(f==="city")for(const o of[-1,1])for(let t=0;t<7;t++)for(const e of[0,1]){const s=t/6*2-1,a=Math.abs(s)>.72;if(v()<.12)continue;const n=e?o*(_-.05):s*(_-.05),p=e?s*(q-.05):o*(q-.05);if(e&&Math.abs(s)>.9)continue;const b=(a?.12:.045)+(a?.17:.07)*v()**1.4;i.box({at:[n,M+b/2-.004,p],half:[.03+.012*v(),b/2,.03+.012*v()],r:.002,seg:1,part:c(S,10+v())}),a&&v()<.5&&i.stud({at:[n,M+b-.006,p],radius:.0035,tip:.001,height:.05,r:5e-4,seg:5,round:1,part:c(y)})}else if(f==="volcano"){const o=m(-l+.03,-r+.03,-.02);i.stud({at:o,radius:.165,tip:.04,height:.2,r:.008,seg:11,round:2,part:c(I,.3,.2)}),i.stud({at:[o[0],o[1]+.196,o[2]],radius:.03,height:.007,r:.004,seg:11,round:2,part:c(G)}),w(12,(t,e)=>{(t>0||e>0)&&x(t,e,.022+.022*v(),.03+.05*v())})}else if(f==="meadow"){const[o,t,e]=u?[-.04,-.06,1.9]:[-l+.01,-r+.01,1],s=m(o,t);i.stud({at:s,radius:.036*e,tip:.025*e,height:.1*e,r:.002,seg:10,round:1,part:c(S,2)}),i.stud({at:[s[0],s[1]+.098*e,s[2]],radius:.032*e,tip:.003*e,height:.034*e,r:.001,seg:10,round:1,part:c(A,.2)});const a=[s[0],s[1]+.092*e,s[2]+.036*e];for(const[n,p]of[[.075,.0065],[.0065,.075]])i.box({at:a,half:[n*e,p*e,.0022*e],r:.001,seg:1,part:c(S,2)});u?(d(.22,.14,1.5),d(.05,.25,1.3,1.2),d(-.24,.2,1.3)):d(l-.01,-r+.02,1.1),w(u?16:11,(n,p)=>{Math.hypot(n-o,p-t)>.13&&T(n,p,.8+.5*v())})}else if(f==="lavender"){d(-l+.02,-r+.01,1.35,1.6);for(let o=0;o<4;o++){const t=m(-l+.13+o*.045,-r);i.stud({at:t,radius:.012,tip:.004,height:.1+.03*v(),r:.003,seg:7,round:2,part:c(k,.9,1)})}w(5,(o,t)=>{t>0&&T(o,t,.8+.3*v())})}else if(f==="canyon")for(const[o,t,e,s]of[[-l,-r,.105,.17],[-l+.17,-r-.02,.066,.11],[l+.01,-r,.072,.13],[-l-.02,r,.062,.085],[l+.02,r+.01,.055,.055],[l+.03,.02,.04,.05]]){const a=m(o,t,-.02);i.stud({at:a,radius:e,tip:e*.8,height:s*.6,r:.004,seg:9,round:1,part:c(I,.2,s)}),i.stud({at:[a[0],a[1]+s*.58,a[2]],radius:e*.72,tip:e*.62,height:s*.42,r:.004,seg:9,round:1,part:c(I,.6,s)})}else if(f==="autumn")w(24,(o,t)=>T(o,t,.85+.6*v())),d(l-.01,-r,1.05);else if(f==="cherry"){w(17,(s,a)=>T(s,a,.95+.6*v()));const o=m(l-.05,r+.02),t=(s,a,n,p,b)=>i.box({at:[o[0]+s,o[1]+a,o[2]],half:[n,p,b],r:.0015,seg:1,part:c(A,.1)});t(-.04,.048,.0055,.05,.0055),t(.04,.048,.0055,.05,.0055),t(0,.079,.052,.0045,.0045),t(0,.101,.066,.0062,.0075);const e=m(-l+.01,-r+.01);for(let s=0;s<3;s++)i.box({at:[e[0],e[1]+.018+s*.046,e[2]],half:[.03-s*.006,.02,.03-s*.006],r:.001,seg:1,part:c(S,2)}),i.stud({at:[e[0],e[1]+.036+s*.046,e[2]],radius:.056-s*.01,tip:.026-s*.006,height:.014,r:.001,seg:12,round:1,part:c(A,.1)});i.stud({at:[e[0],e[1]+.14,e[2]],radius:.004,tip:.001,height:.035,r:5e-4,seg:5,round:1,part:c(y)})}}const Z=`
float fbm_(vec3 p) { return valueNoise(p) * 0.55 + valueNoise(p * 2.3 + 7.0) * 0.29 + valueNoise(p * 5.1 + 19.0) * 0.16; }
float atTop = 0.0;
vec3 strata(vec2 w, float id, vec3 soil, vec3 clay, vec3 rock) {
if (atTop >= 1.0) return soil;
float bend = 0.10 * (vnoise(vec2(w.x * 2.4 + id * 5.0, 1.0)) - 0.5) + 0.035 * (vnoise(vec2(w.x * 9.0 + id, 4.0)) - 0.5), y = w.y + bend;
vec3 c = mix(soil, clay, smoothstep(0.13, 0.15, y));
c = mix(c, mix(clay, rock, 0.5) * 1.12, smoothstep(0.33, 0.345, y + 0.4 * bend));
c = mix(c, rock, smoothstep(0.50, 0.52, y - 0.6 * bend)); c = mix(c, rock * 0.72, smoothstep(0.76, 0.79, y + 0.8 * bend));
c *= 0.86 + 0.28 * vnoise(vec2(w.x * 6.0, y * 60.0)) ;
vec2 g = vec2(w.x * 6.5, y * 9.0) + vec2(id * 0.37, 0.0); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 cell = floor(g), at = 0.35 + 0.3 * vec2(hash12(cell + 3.0), hash12(cell + 8.0));
vec2 e = (g - cell - at) * vec2(0.85, 1.25); float r = 0.13 + 0.17 * hash12(cell + 13.0) + 0.05 * vnoise(g * 5.0), in_ = smoothstep(r, r - 0.05, length(e)) * step(hash12(cell + 21.0), 0.34) * smoothstep(0.15, 0.2, y);
return mix(c, mix(rock, clay, 0.35) * (1.0 + 0.9 * clamp(-e.y + 0.05, -0.25, 0.4)), in_ * 0.8);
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
#define OUT(v) (b.travel * (v).x + b.up * (v).y + across * (v).z)
vec3 own = OWN(b.box), ext = OWN(b.ext), no = OWN(b.nBox);
float id = b.block, kind = floor(b.part.x + 0.5), lie = floor(b.part.y + 0.5), mine = b.part.z, t = b.time;
float px = 0.7 * length(fwidth(b.box)), d2 = dot(b.toLight, b.toLight), corner = 1.0 - b.isStep;
vec3 L = b.toLight / sqrt(d2), n = b.n, stuff = vec3(0.5), lit = vec3(0.0);
float wet = 0.0, soft = 0.0, ao = 1.0 - 0.75 * neighbourShade(b.box, b.nBox);
float day = clamp(b.power * 1.7 / (1.0 + 1.1 * d2), 0.0, 1.0), lamps = 1.0 - 0.75 * smoothstep(0.25, 0.9, day);
#define IS(k) (abs(lie - (k)) < 0.5)
if (kind < 0.5) {
float topward = smoothstep(0.45, 0.70, no.y), deep = ext.y - 0.05 - own.y; atTop = topward;
bool above = topward > 0.0 || deep < 0.06, beside = topward < 1.0;
vec2 side_ = vec2(abs(no.x) > abs(no.z) ? own.z : own.x + 3.0, deep);
float d = b.isStep > 0.5 ? glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel)) : 0.12;
float rag = above ? 0.010 * (fbm_(own * 22.0 + id) - 0.5) : 0.0;
float g = d + rag, big = above ? fbm_(own * 4.2 + id * 3.0) : 0.5, fine = above || IS(0.0) ? valueNoise(own * 48.0 + id) : 0.5, grain_ = hash13(floor(own * 150.0) + id);
vec3 top_ = vec3(0.3), wall = vec3(0.3);
float water = 0.0; vec3 shoal = vec3(0.10, 0.62, 0.62), pool = vec3(0.010, 0.13, 0.27);
if (IS(0.0)) {
if (above) {
float bed = smoothstep(0.0, 0.115, g + 0.05 * (big - 0.5)); if (corner > 0.5) bed = smoothstep(0.17, 0.42, length(own.xz) + 0.10 * (big - 0.5));
top_ = mix(vec3(0.16, 0.74, 0.66), vec3(0.012, 0.19, 0.36), bed); top_ = mix(top_, vec3(0.004, 0.09, 0.24), smoothstep(0.45, 0.75, big) * bed * 0.7);
top_ = mix(top_, vec3(0.05, 0.30, 0.24), 0.55 * smoothstep(0.62, 0.72, valueNoise(own * 17.0 + id)) * bed);
float net = abs(valueNoise(own * 15.0 + vec3(t * 0.25, 0.0, -t * 0.2)) - valueNoise(own * 15.0 + vec3(-t * 0.2, 5.0, t * 0.25)));
top_ += vec3(0.20, 0.32, 0.28) * smoothstep(0.10, 0.0, net) * (1.0 - 0.75 * bed);
float lap = 0.008 + 0.006 * sin(t * 0.8 + own.x * 20.0 + own.z * 14.0), sand = smoothstep(px, -px, g + 0.002), shore = corner > 0.5 ? length(own.xz) - 0.21 + 0.05 * (big - 0.5) : g;
sand = corner > 0.5 ? smoothstep(px, -px, shore) : sand;
top_ = mix(top_, vec3(0.92, 0.98, 0.96), smoothstep(0.0055 + px, 0.0, abs(shore - lap)) * 0.85); top_ = mix(top_, vec3(0.88, 0.95, 0.94), smoothstep(0.003 + px, 0.0, abs(shore - lap - 0.022)) * 0.4);
top_ = mix(top_, vec3(0.93, 0.79, 0.54) * (0.90 + 0.16 * fine), sand); wet = 1.0 - sand;
}
soft = 0.30;
if (beside) {
float bottom = 0.80 + 0.07 * sin(side_.x * 6.0 + id) + 0.03 * sin(side_.x * 17.0), low = smoothstep(bottom - px, bottom + px, deep);
wall = mix(vec3(0.05, 0.56, 0.60), vec3(0.004, 0.085, 0.24), smoothstep(0.0, 0.70, deep));
wall += vec3(0.10, 0.26, 0.24) * smoothstep(0.55, 0.95, vnoise(vec2((side_.x + deep * 0.35) * 9.0 + 0.3 * sin(t * 0.3), t * 0.12))) * exp(-deep * 3.2);
for (int i = 0; i < 6; i++) { float k = float(i); vec2 f = side_ - vec2(mod(0.12 * k + 0.035 * t * (1.0 + 0.2 * k) + id, 1.4) - 0.7 + (abs(no.x) > abs(no.z) ? 0.0 : 3.0), 0.24 + 0.075 * k + 0.02 * sin(t * 0.8 + k * 2.0)); f /= 0.026; float fish = max(length(f * vec2(0.62, 1.7)) - 1.0, -9.0); fish = min(fish, max(abs(f.y) - (-f.x - 1.2) * 0.8, max(-f.x - 2.4, f.x + 1.1))); wall = mix(wall, k < 2.0 ? vec3(1.0, 0.36, 0.08) : vec3(0.70, 0.90, 0.92), 0.85 * smoothstep(0.12, -0.05, fish)); }
float reef_ = bottom - 0.10 * pow(vnoise(vec2(side_.x * 16.0, id)), 2.0) - 0.03 * vnoise(vec2(side_.x * 50.0, id));
wall = mix(wall, mix(vec3(0.70, 0.13, 0.20), vec3(0.80, 0.42, 0.16), vnoise(vec2(side_.x * 9.0, 2.0))) * (0.5 + 0.5 * vnoise(side_ * 60.0)), smoothstep(reef_ - px, reef_ + px, deep));
wall = mix(wall, vec3(0.66, 0.55, 0.37) * (0.62 + 0.4 * fine) * (1.0 - 0.8 * (deep - bottom)), low);
wall = mix(wall, vec3(0.86, 0.97, 0.96), smoothstep(0.010 + px, 0.004, deep + 0.004) * 0.8); soft = 0.30 * (1.0 - low);
}
} else if (IS(1.0)) {
if (above) {
float wind = sin((own.x * 0.8 + own.z * 0.5 + 0.07 * big) * 150.0 + 5.0 * big);
top_ = mix(vec3(0.84, 0.47, 0.19), vec3(0.93, 0.62, 0.31), big) * (0.95 + 0.05 * wind * smoothstep(0.012, 0.004, px)) * (0.94 + 0.10 * grain_);
top_ = mix(top_, mix(vec3(0.20, 0.36, 0.08), vec3(0.36, 0.48, 0.13), fine), smoothstep(0.036, 0.014, g + 0.016 * (fine - 0.5)));
}
water = 1.0; shoal = vec3(0.09, 0.60, 0.56);
wall = strata(side_, id, vec3(0.86, 0.55, 0.27), vec3(0.72, 0.36, 0.17), vec3(0.50, 0.24, 0.14));
} else if (IS(2.0)) { top_ = mix(vec3(0.060, 0.150, 0.045), vec3(0.17, 0.27, 0.070), big) * (0.72 + 0.5 * fine); water = 1.0; shoal = vec3(0.12, 0.45, 0.45); wall = strata(side_, id, vec3(0.13, 0.075, 0.042), vec3(0.32, 0.20, 0.115), vec3(0.27, 0.25, 0.245)); }
else if (IS(3.0)) {
if (above) {
top_ = mix(vec3(0.70, 0.80, 0.95), vec3(0.96, 0.97, 1.0), smoothstep(0.25, 0.65, big)) * (0.97 + 0.05 * grain_);
float in_ = smoothstep(px, -px, g), crack_ = smoothstep(0.035, 0.0, abs(valueNoise(own * 13.0 + id) - 0.5)) * 0.6 + smoothstep(0.03, 0.0, abs(valueNoise(own * 21.0 + 9.0) - 0.5)) * 0.4;
vec3 ice_ = mix(vec3(0.22, 0.60, 0.80), vec3(0.030, 0.22, 0.46), smoothstep(0.0, -0.045, g)); ice_ = mix(ice_, vec3(0.72, 0.90, 0.98), crack_ * 0.6);
top_ = mix(top_ * (1.0 - 0.22 * smoothstep(0.018, 0.0, g)), ice_, in_); wet = in_ * 0.8;
}
if (beside) wall = mix(strata(side_, id, vec3(0.42, 0.50, 0.62), vec3(0.30, 0.36, 0.47), vec3(0.20, 0.235, 0.32)), vec3(0.90, 0.94, 1.0), smoothstep(0.002, -0.002, deep - 0.085 - 0.05 * vnoise(vec2(side_.x * 8.0, id)) - 0.05 * pow(vnoise(vec2(side_.x * 26.0, id)), 3.0)));
} else if (IS(4.0)) {
vec2 q = own.xz * 11.0, c_ = abs(fract(q) - 0.5); float street = smoothstep(0.43, 0.46, max(c_.x, c_.y));
top_ = mix(vec3(0.040, 0.050, 0.085) * (0.7 + 0.8 * hash12(floor(q))), vec3(0.10, 0.10, 0.13), street);
float in_ = smoothstep(px, -px, d), flow = 0.72 + 0.28 * sin(own.x * 70.0 + own.z * 62.0 - t * 3.0);
top_ = mix(top_, vec3(0.16, 0.13, 0.11), in_); lit += topward * vec3(1.0, 0.56, 0.17) * (in_ * (0.70 + 0.45 * flow) + 0.26 * exp(-max(d, 0.0) * 34.0) * (1.0 - in_)) * (0.65 + 0.35 * lamps);
lit += topward * vec3(1.0, 0.62, 0.26) * street * 0.10 * step(0.72, hash12(floor(own.xz * 60.0))) * lamps;
wall = strata(side_, id, vec3(0.16, 0.165, 0.20), vec3(0.20, 0.19, 0.22), vec3(0.13, 0.13, 0.17));
if (beside) {
float tube = abs(deep - 0.27) - 0.052, run = fract(side_.x * 0.8 - t * 0.10 + id * 0.3);
wall = mix(wall, vec3(0.030, 0.032, 0.045), smoothstep(px, -px, tube)); float car = smoothstep(px, -px, abs(deep - 0.275) - 0.032) * step(run, 0.52); wall = mix(wall, vec3(0.45, 0.50, 0.56), car); lit += vec3(1.0, 0.80, 0.45) * car * smoothstep(px, -px, abs(deep - 0.265) - 0.012) * step(0.28, fract(run * 26.0)) * 0.95;
}
} else if (IS(5.0)) {
if (above) {
float plate = smoothstep(0.05, 0.0, abs(valueNoise(own * 9.0 + id) - 0.5)); top_ = mix(vec3(0.050, 0.040, 0.046), vec3(0.115, 0.085, 0.085), big) * (0.65 + 0.7 * fine);
float in_ = smoothstep(px, -px, d), crust = smoothstep(0.42, 0.66, valueNoise(own * 26.0 + vec3(t * 0.12, 0.0, t * 0.09))), core = smoothstep(0.0, -0.035, d);
vec3 fire = mix(vec3(0.95, 0.085, 0.008), vec3(1.5, 0.62, 0.10), core) * (1.0 - 0.72 * crust * (1.0 - 0.4 * core));
lit += topward * fire * in_ + topward * vec3(0.75, 0.085, 0.012) * (0.55 * exp(-max(d, 0.0) * 30.0) * (1.0 - in_) + 0.28 * plate * smoothstep(0.35, 0.7, sin(t * 0.5 + big * 9.0)));
top_ *= 1.0 - in_;
}
if (beside) {
wall = strata(side_, id, vec3(0.065, 0.052, 0.058), vec3(0.105, 0.070, 0.070), vec3(0.075, 0.050, 0.055));
float vein = abs(vnoise(vec2(side_.x * 4.0 + id, side_.y * 3.2)) - 0.5) * 0.24, heat_ = smoothstep(0.012, 0.0, vein - 0.020 * deep), chamber = length((side_ - vec2(abs(no.x) > abs(no.z) ? 0.0 : 3.0, 0.92)) * vec2(0.85, 1.6)) - 0.30 - 0.05 * sin(side_.x * 14.0);
heat_ = max(heat_ * smoothstep(0.08, 0.25, deep), smoothstep(0.02, -0.02, chamber)); lit += mix(vec3(0.85, 0.07, 0.008), vec3(1.4, 0.50, 0.07), heat_ * vnoise(side_ * 14.0 + t * 0.2)) * heat_ * (1.0 - topward) + vec3(0.6, 0.05, 0.01) * 0.30 * exp(-max(chamber, 0.0) * 9.0) * (1.0 - topward);
}
} else if (IS(6.0)) {
top_ = mix(vec3(0.20, 0.42, 0.075), vec3(0.40, 0.58, 0.13), big) * (0.80 + 0.32 * fine);
vec2 f = own.xz * 44.0, fc = floor(f); float bloom_ = step(0.70, hash12(fc + id)) * smoothstep(0.34, 0.16, length(f - fc - 0.3 - 0.4 * vec2(hash12(fc + 4.0), hash12(fc + 9.0)))) * smoothstep(0.35, 0.55, big); float hue = hash12(fc + 17.0);
top_ = mix(top_, hue < 0.4 ? vec3(0.98, 0.95, 0.88) : hue < 0.7 ? vec3(0.98, 0.74, 0.10) : vec3(0.86, 0.13, 0.12), bloom_);
if (corner < 0.5) { top_ *= 1.0 - 0.35 * smoothstep(0.016, 0.0, g); top_ = mix(top_, vec3(1.0, 0.89, 0.66) * (0.90 + 0.14 * fine), smoothstep(px, -px, d)); soft = 1.7 * smoothstep(px, -px, d); }
wall = strata(side_, id, vec3(0.20, 0.115, 0.060), vec3(0.50, 0.32, 0.17), vec3(0.44, 0.39, 0.33));
} else if (IS(7.0)) {
float row = sin((own.z + 0.02 * sin(own.x * 7.0)) * 105.0), crop = smoothstep(-0.35, 0.45, row);
top_ = mix(vec3(0.30, 0.33, 0.13), mix(vec3(0.30, 0.12, 0.62), vec3(0.58, 0.32, 0.86), fine), crop * smoothstep(0.004, 0.016, g));
top_ = mix(top_, vec3(1.0, 0.90, 0.68) * (0.90 + 0.14 * fine), smoothstep(px, -px, d)); soft = 1.7 * smoothstep(px, -px, d); wall = strata(side_, id, vec3(0.27, 0.15, 0.085), vec3(0.68, 0.50, 0.32), vec3(0.60, 0.54, 0.45));
} else if (IS(8.0)) {
top_ = mix(vec3(0.72, 0.26, 0.105), vec3(0.88, 0.44, 0.20), big) * (0.82 + 0.26 * fine); top_ = mix(top_, vec3(0.30, 0.36, 0.13), 0.7 * smoothstep(0.030, 0.012, g + 0.02 * (fine - 0.5))); water = 1.0; shoal = vec3(0.10, 0.66, 0.60); pool = vec3(0.010, 0.25, 0.32);
if (beside) { float band = side_.y * 17.0 + 1.6 * vnoise(vec2(side_.x * 2.6 + id, 1.0)), bi = floor(band); wall = mix(mix(vec3(0.62, 0.17, 0.075), vec3(0.92, 0.56, 0.32), hash12(vec2(bi, 3.0))), mix(vec3(0.62, 0.17, 0.075), vec3(0.92, 0.56, 0.32), hash12(vec2(bi + 1.0, 3.0))), smoothstep(0.86, 1.0, fract(band))) * (0.80 + 0.3 * vnoise(vec2(side_.x * 34.0, side_.y * 7.0))); }
} else if (IS(9.0)) { top_ = mix(vec3(0.33, 0.25, 0.060), vec3(0.62, 0.32, 0.070), big) * (0.74 + 0.45 * fine); top_ = mix(top_, vec3(0.80, 0.17, 0.035), 0.65 * step(0.80, hash12(floor(own.xz * 70.0) + id))); water = 1.0; shoal = vec3(0.16, 0.42, 0.50); pool = vec3(0.012, 0.085, 0.20); wall = strata(side_, id, vec3(0.16, 0.085, 0.050), vec3(0.42, 0.23, 0.115), vec3(0.30, 0.25, 0.24)); }
else { top_ = mix(vec3(0.27, 0.42, 0.13), vec3(0.46, 0.56, 0.22), big) * (0.82 + 0.28 * fine); top_ = mix(top_, vec3(0.98, 0.66, 0.74), 0.85 * step(0.70, hash12(floor(own.xz * 62.0) + id)) * smoothstep(0.30, 0.55, big)); water = 1.0; shoal = vec3(0.20, 0.55, 0.58); pool = vec3(0.020, 0.17, 0.30); wall = strata(side_, id, vec3(0.20, 0.11, 0.075), vec3(0.47, 0.31, 0.22), vec3(0.38, 0.35, 0.36)); }
if (water > 0.5 && above) {
float in_ = smoothstep(px, -px, g); vec3 w = mix(shoal, pool, smoothstep(-0.004, -0.042, g)); w += 0.10 * shoal * sin(own.x * 60.0 + own.z * 50.0 + t * 1.2 + 9.0 * fine);
top_ *= 1.0 - 0.38 * smoothstep(0.014, 0.0, g) * (1.0 - in_); top_ = mix(top_, w, in_); top_ = mix(top_, vec3(0.86, 0.95, 0.93), 0.75 * smoothstep(0.0035 + px, 0.0, abs(g + 0.005))); wet = in_;
}
float hem = 0.018 + 0.030 * vnoise(vec2(side_.x * 30.0, id)) * (IS(0.0) || IS(4.0) ? 0.0 : 1.0);
if (IS(0.0) || IS(4.0)) hem = 0.0;
stuff = mix(wall, top_, max(topward, smoothstep(hem + px, hem - px, deep) * step(0.001, hem)));
wet *= topward;
if (wet > 0.0) { vec3 q = own * 30.0; n = normalize(n + OUT(vec3(valueNoise(q + vec3(t * 0.9, 0.0, 0.0)) - 0.5, 0.0, valueNoise(q + vec3(9.0, 0.0, t * 0.8)) - 0.5)) * 0.20 * wet); }
ao *= mix(1.0, 0.80 + 0.20 * smoothstep(0.0, 0.10, deep), 1.0 - topward);
} else if (kind < 1.5) {
float h = 0.7 + 0.6 * mine; soft = 0.35;
stuff = IS(2.0) ? mix(vec3(0.030, 0.135, 0.075), vec3(0.090, 0.25, 0.095), mine) * (0.85 + 0.35 * b.part.w) : IS(3.0) ? mix(vec3(0.045, 0.13, 0.11), vec3(0.93, 0.96, 1.0), smoothstep(0.25, 0.62, no.y + 0.35 * valueNoise(own * 60.0))) : IS(6.0) ? mix(vec3(0.13, 0.35, 0.060), vec3(0.36, 0.52, 0.10), mine)
: IS(7.0) ? vec3(0.085, 0.20, 0.075) * h : IS(9.0) ? (mine < 0.33 ? vec3(0.86, 0.20, 0.035) : mine < 0.66 ? vec3(0.95, 0.47, 0.055) : vec3(0.70, 0.085, 0.045)) : IS(10.0) ? mix(vec3(0.96, 0.50, 0.62), vec3(1.0, 0.76, 0.82), mine) : vec3(0.13, 0.33, 0.085);
stuff *= 0.80 + 0.36 * valueNoise(own * 70.0 + mine * 9.0); ao *= 0.72 + 0.28 * smoothstep(-0.4, 0.6, no.y);
} else if (kind < 2.5) {
if (mine > 9.0) {
float own_ = fract(mine) + 0.01; stuff = mix(vec3(0.10, 0.125, 0.19), vec3(0.30, 0.28, 0.32), own_);
if (abs(no.y) < 0.5) { vec2 w = vec2((abs(no.x) > 0.5 ? own.z : own.x) * 58.0, own.y * 50.0), c_ = floor(w); vec2 f = abs(fract(w) - 0.5); float pane = smoothstep(0.36, 0.28, f.x) * smoothstep(0.34, 0.26, f.y); float on = step(0.52, hash12(c_ + floor(mine * 97.0) + 3.0 * floor(t * 0.03 + hash12(c_) * 5.0))); stuff = mix(stuff, vec3(0.10, 0.17, 0.27), pane); lit += mix(vec3(1.0, 0.66, 0.28), vec3(0.72, 0.86, 1.0), step(0.86, hash12(c_ + 41.0))) * pane * on * (0.25 + 0.75 * lamps); wet = pane * 0.35; }
} else if (mine > 1.5) stuff = vec3(0.93, 0.90, 0.83);
else { stuff = IS(3.0) || IS(2.0) ? vec3(0.36, 0.19, 0.10) : vec3(0.92, 0.85, 0.72); if (abs(no.y) < 0.5) { vec2 f = abs(fract(vec2((abs(no.x) > 0.5 ? own.z : own.x) * 31.0, 0.5)) - 0.5); lit += vec3(1.0, 0.62, 0.22) * smoothstep(0.26, 0.20, f.x) * smoothstep(0.012, 0.008, abs(own.y - ext.y + 0.018)) * lamps; } }
} else if (kind < 3.5) stuff = IS(3.0) ? vec3(0.95, 0.97, 1.0) : mine < 0.15 ? (IS(10.0) ? vec3(0.78, 0.105, 0.045) : vec3(0.72, 0.08, 0.05)) : mine < 0.3 ? vec3(0.42, 0.21, 0.12) : IS(7.0) ? vec3(0.82, 0.36, 0.18) : vec3(0.66, 0.20, 0.10);
else if (kind < 4.5) {
vec3 facet = normalize(cross(dFdx(b.box), dFdy(b.box))); facet *= sign(dot(facet, b.nBox)); if (!IS(8.0) && !IS(5.0) && !IS(1.0)) n = normalize(mix(b.n, normalize(b.n + facet - b.nBox), 0.85));
float up_ = own.y - ext.y + 0.07; stuff = vec3(0.34, 0.32, 0.33) * (0.75 + 0.5 * valueNoise(own * 24.0));
if (IS(3.0)) stuff = mix(mix(vec3(0.24, 0.27, 0.36), vec3(0.38, 0.41, 0.50), valueNoise(own * 19.0)), vec3(0.97, 0.98, 1.0), smoothstep(-0.02, 0.02, up_ - 0.36 * b.part.w - 0.075 * (valueNoise(own * vec3(26.0, 5.0, 26.0)) - 0.5)));
else if (IS(1.0)) stuff = vec3(0.90, 0.64, 0.34) * (0.88 + 0.2 * valueNoise(own * 40.0));
else if (IS(8.0)) { float band = own.y * 34.0 + valueNoise(own * 6.0); stuff = mix(vec3(0.60, 0.16, 0.070), vec3(0.94, 0.56, 0.31), hash12(vec2(floor(band), 3.0))) * (0.82 + 0.3 * valueNoise(own * vec3(40.0, 4.0, 40.0))); if (no.y > 0.7) stuff = vec3(0.86, 0.46, 0.22); }
else if (IS(5.0)) { stuff = vec3(0.085, 0.062, 0.068) * (0.6 + 0.8 * valueNoise(own * 26.0)); float an_ = valueNoise(own * vec3(20.0, 3.0, 20.0) + id), stream = smoothstep(0.045, 0.0, abs(an_ - 0.5)) * smoothstep(0.02, 0.16, up_); lit += mix(vec3(0.85, 0.07, 0.008), vec3(1.4, 0.5, 0.07), stream * up_ * 5.0) * stream * (0.75 + 0.25 * sin(t * 1.7 - own.y * 40.0)); }
} else if (kind < 5.5) { stuff = vec3(0.8); lit = IS(5.0) ? vec3(1.7, 0.55, 0.08) * (0.85 + 0.15 * sin(t * 2.3)) : vec3(1.6, 1.15, 0.50) * (0.55 + 0.45 * pow(0.5 + 0.5 * sin(t * 1.3 + id), 4.0)); }
else if (kind < 6.5) stuff = vec3(0.17, 0.095, 0.055);
else stuff = mine > 0.5 ? vec3(0.78, 0.075, 0.050) : vec3(0.95, 0.94, 0.90);
float key = keyTone(n), shade = smoothstep(0.03, 0.80, key);
vec3 sky = mix(vec3(0.23, 0.265, 0.47), vec3(1.06, 0.90, 0.80), shade) * (0.52 + 0.66 * key);
vec3 tone = stuff * sky * pow(vec3(ao), vec3(1.12, 1.0, 0.82)) + stuff * soft * vec3(0.10, 0.12, 0.10);
tone += vec3(0.92, 0.80, 0.86) * wet * (0.030 + 0.55 * pow(1.0 - max(dot(n, b.view), 0.0), 4.0)) * (0.3 + 0.7 * shade);
tone *= 1.0 + 0.12 * b.emphasis + 0.32 * b.crest;
float faces = clamp((0.24 + 0.76 * dot(n, L)) * (1.0 + soft), 0.0, 1.0);
vec3 sunlight = mix(vec3(1.0, 0.55, 0.22), vec3(1.0, 0.90, 0.68), smoothstep(0.1, 0.8, day));
vec3 glow = stuff * sunlight * b.power * 1.45 * faces * b.seen * mix(1.0, ao, 0.6) / (1.0 + 1.25 * d2);
glow += vec3(1.0, 0.86, 0.56) * wet * b.power * b.seen * (1.6 * pow(max(dot(n, normalize(L + b.view)), 0.0), 60.0) + 0.16 * pow(max(dot(n, normalize(L + b.view)), 0.0), 8.0)) / (1.0 + 0.6 * d2);
glow += lit + stuff * uAccent * (b.heat * 0.35 + (b.joint.x + b.joint.y) * 0.5 * exp(-5.0 * (ext.x - abs(own.x))));
if (kind < 0.5) doorway(b, vec3(0.34, 0.24, 0.18), key, tone, glow);
return Lit(tone, glow);
}
`;var $={config:{PLACE:{grain:.005,noiseScale:1.6,drift:[.01,.003]},SHADING:{ambient:.05,fill:.24,mistFloor:1,dimSelected:.3,grainAmount:.004,doorWidth:.3},LANTERN:{blend:"over",haloSize:4.2,trailGain:.1},DUST:{ambientCount:60,fall:[-.002,-.006],wander:.05,size:[1.2,2],alpha:[.1,.25],twinkle:.8}},glsl:{air:`
float puff(float x, float k) {
float h = vnoise(vec2(x * 0.9 + k * 7.0, k)) * 0.55, s = 2.1, w = 0.30;
for (int i = 0; i < 4; i++) { float v = vnoise(vec2(x * s + k * 11.0, k + float(i) * 3.0)); h += w * sqrt(max(1.0 - pow(abs(v * 2.0 - 1.0), 1.5), 0.0)); s *= 2.35; w *= 0.42; }
return h;
}
void balloon(inout vec3 c, vec2 q, vec3 one, vec3 two, float haze, float px) {
if (max(abs(q.x), abs(q.y + 0.45)) > 1.47 + px) return;
float neck = smoothstep(0.1, -1.25, q.y), wide = mix(1.0, 0.24, neck * neck * (3.0 - 2.0 * neck));
float bag = q.y > 0.0 ? length(q) - 1.0 : max(abs(q.x) - wide, -1.25 - q.y);
float u = q.x / max(q.y > 0.0 ? sqrt(max(1.0 - q.y * q.y, 0.001)) : wide, 0.05), gore = sin(asin(clamp(u, -1.0, 1.0)) * 7.0);
vec3 cloth = mix(one, two, smoothstep(-0.2, 0.2, gore)) * (0.58 + 0.62 * smoothstep(1.1, -0.9, u - 0.35 * q.y));
cloth = mix(cloth, vec3(1.0, 0.92, 0.78), 0.8 * smoothstep(0.10, 0.06, abs(q.y - 0.05)));
c = mix(c, mix(cloth, c, haze), smoothstep(px, -px, bag));
vec2 e = abs(q - vec2(0.0, -1.78)) - vec2(0.15, 0.12); c = mix(c, mix(vec3(0.24, 0.12, 0.07), c, haze), smoothstep(px, -px, max(e.x, e.y)));
c = mix(c, mix(vec3(0.24, 0.12, 0.07), c, haze), 0.7 * smoothstep(px, -px, abs(abs(q.x) - 0.18) - 0.012) * step(-1.68, q.y) * step(q.y, -1.22));
}
vec3 airAt(AirIn a) {
float vh = a.frag.y / max(a.uv.y, 1.0e-4), px = 1.0 / vh, t = a.time;
vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5);
vec2 s = p - vec2(-0.36, -0.20); float sun = dot(s, s);
vec3 sea = vec3(0.0); float open_ = 1.0;
for (int i = 5; i >= 0; i--) {
float k = float(i), z = 1.0 + 0.0 * k, near = k / 5.0, wide = mix(5.5, 1.35, near), x = p.x * wide + t * mix(0.006, 0.020, near) + k * 3.7;
if (p.y > -0.222 - 0.056 * k + 0.432 * mix(0.050, 0.185, near)) continue;
float h = -0.235 - 0.056 * k + mix(0.050, 0.185, near) * (puff(x, k) - 0.62), d = h - p.y; if (d < -0.012) continue;
float body = vnoise(vec2(x * 3.2, p.y * wide * 4.4) + k) * 0.58 + vnoise(vec2(x * 8.0, p.y * wide * 10.0) + k) * 0.42, head = d / mix(0.05, 0.17, near);
float slope = (puff(x + 0.05, k) - puff(x - 0.05, k)) * 1.7;
float light = clamp(1.04 - 0.80 * head - 0.85 * (body - 0.5) + slope * (s.x > 0.0 ? 0.42 : -0.42), 0.0, 1.0);
vec3 cloud = mix(vec3(0.41, 0.33, 0.62), vec3(0.93, 0.56, 0.55), smoothstep(0.0, 0.50, light)); cloud = mix(cloud, vec3(1.08, 0.86, 0.70), smoothstep(0.42, 0.95, light));
cloud += vec3(0.20, 0.10, 0.01) * exp(-sun / 0.16); cloud = mix(cloud, vec3(0.98, 0.66, 0.56), 0.50 * (1.0 - near));
float in_ = smoothstep(-0.0035 - 0.004 * near, 0.0035 + 0.004 * near, d); sea += cloud * in_ * open_; open_ *= 1.0 - in_;
if (in_ >= 1.0) break;
}
vec3 c = vec3(0.0);
if (open_ > 0.0) {
c = mix(vec3(1.02, 0.66, 0.40), vec3(0.98, 0.52, 0.46), smoothstep(-0.30, -0.10, p.y));
c = mix(c, vec3(0.66, 0.47, 0.66), smoothstep(-0.14, 0.12, p.y)); c = mix(c, vec3(0.33, 0.43, 0.74), smoothstep(0.04, 0.34, p.y)); c = mix(c, vec3(0.20, 0.34, 0.68), smoothstep(0.28, 0.56, p.y));
c += vec3(0.42, 0.24, 0.08) * exp(-sun / 0.085) + vec3(0.30, 0.13, 0.03) * exp(-sun / 0.5);
float turn = atan(s.x, s.y + 0.10); c += vec3(0.15, 0.085, 0.045) * smoothstep(0.45, 0.9, vnoise(vec2(turn * 5.0 + 3.0, t * 0.03))) * exp(-sun / 0.45) * smoothstep(-0.02, 0.12, s.y);
if (p.y > -0.05) {
vec2 w = vec2(p.x * 1.1 + p.y * 0.8 + t * 0.003, p.y * 4.6 - p.x * 0.75);
float hair = vnoise(w * vec2(1.6, 2.2) + 0.9 * vnoise(w * 2.0)) * 0.6 + vnoise(w * vec2(3.0, 13.0) + 4.0) * 0.4;
c = mix(c, vec3(1.02, 0.80, 0.74), 0.62 * smoothstep(0.50, 0.86, hair) * smoothstep(-0.05, 0.16, p.y)); }
for (int i = 0; i < 3; i++) {
float k = float(i), size = i == 0 ? 0.085 : i == 1 ? 0.050 : 0.034; vec2 at = i == 0 ? vec2(0.40 * a.aspect, -0.055) : i == 1 ? vec2(-0.335 * a.aspect, 0.185) : vec2(0.27 * a.aspect, 0.30);
vec2 q = (p - at - vec2(0.0, 0.004 * sin(t * 0.25 + k * 2.0))) / size; if (abs(q.x) > 1.3 || abs(q.y) > 2.4) continue;
float cut = 1.0 - q.x * q.x, crown = 0.16 * vnoise(vec2(q.x * 3.0 + k, k)) * step(0.0, cut) + 0.13 * vnoise(vec2(q.x * 13.0, k + 2.0)) * smoothstep(0.0, 0.3, cut), root = -max(cut, 0.0) * (0.55 + 0.50 * vnoise(vec2(q.x * 4.5 + k * 3.0, 5.0)) + 0.18 * vnoise(vec2(q.x * 17.0, 8.0)));
float in_ = smoothstep(px / size, -px / size, max(q.y - crown * smoothstep(0.0, 0.2, cut), root - q.y)) * step(0.0, cut);
vec3 far = mix(vec3(0.27, 0.23, 0.42), vec3(0.24, 0.33, 0.33), smoothstep(-0.05, 0.03, q.y)) * (0.92 + 0.30 * smoothstep(0.4, -0.8, q.x));
c = mix(c, mix(far, c, 0.42 + 0.10 * k), in_);
float fall = smoothstep(0.045, 0.015, abs(q.x - 0.42)) * smoothstep(0.03, -0.02, q.y) * smoothstep(-2.3, -0.3, q.y); c = mix(c, vec3(1.0, 0.90, 0.86), 0.55 * fall * (0.7 + 0.3 * vnoise(vec2(q.x * 30.0, q.y * 9.0 + t * 2.2))));
}
balloon(c, (p - vec2(0.345 * a.aspect + 0.010 * sin(t * 0.05), 0.115 + 0.008 * sin(t * 0.16))) / 0.034, vec3(0.82, 0.12, 0.10), vec3(0.98, 0.70, 0.30), 0.10, px / 0.034);
balloon(c, (p - vec2(-0.29 * a.aspect + 0.008 * sin(t * 0.04 + 2.0), 0.335 + 0.006 * sin(t * 0.13 + 1.0))) / 0.021, vec3(0.10, 0.32, 0.52), vec3(0.96, 0.90, 0.80), 0.22, px / 0.021);
balloon(c, (p - vec2(-0.42 * a.aspect + 0.006 * sin(t * 0.05 + 4.0), 0.265 + 0.007 * sin(t * 0.15 + 3.0))) / 0.026, vec3(0.90, 0.42, 0.10), vec3(0.52, 0.12, 0.30), 0.18, px / 0.026);
for (int i = 0; i < 6; i++) { float k = float(i); vec2 q = (p - vec2(mod(0.55 + t * 0.010, 2.8) - 1.4 - 0.030 * k + 0.012 * sin(k * 3.0), 0.045 + 0.013 * sin(k * 2.4) + 0.012 * k)) / 0.0085; if (max(abs(q.x) - 1.1, abs(q.y - 0.2) - 0.75) > px / 0.0085) continue; float beat = sin(t * 5.0 + k * 1.7), e = abs(q.y - (0.25 + 0.5 * beat) * (abs(q.x) - 0.25 * q.x * q.x)) - 0.13; c = mix(c, vec3(0.13, 0.10, 0.22), 0.8 * smoothstep(px / 0.0085, -px / 0.0085, max(e, abs(q.x) - 1.1))); }
}
c = sea + c * open_;
c += vec3(0.05, 0.03, 0.035) * exp(-dot(a.toCentre, a.toCentre) / 1.2);
return c;
}`,light:`
float lightCover(LightIn l) {
float on = min(l.power, 1.0);
if (l.part < 0.5) return clamp(0.80 * exp(-l.r * l.r * 3.4) * min(l.power, 1.4), 0.0, 1.0) * smoothstep(2.05, 1.2, l.r);
float a = atan(l.uv.y, l.uv.x), flare = 0.5 + 0.5 * vnoise(vec2(cos(a) * 3.0 + l.time * 0.12, sin(a) * 3.0 - l.time * 0.10));
return max(smoothstep(0.100, 0.086, l.r), 0.85 * exp(-max(l.r - 0.085, 0.0) * mix(30.0, 11.0, flare * flare))) * on;
}
vec3 lightAt(LightIn l) {
vec3 c = l.part < 0.5 ? mix(uAccent, vec3(1.0, 0.93, 0.70), 0.62) : mix(uAccent, vec3(1.0, 0.99, 0.90), smoothstep(0.20, 0.07, l.r));
return c * lightCover(l);
}`,mote:`
vec4 moteAt(MoteIn m) { return vec4(vec3(1.0, 0.86, 0.62) * smoothstep(1.0, 0.2, length(m.pc)) * m.alpha * (0.6 + 2.0 * m.warm), 1.0); }`},body:{kind:"mesh",mesh:Y,round:.03,look:Z,door:"round",echo:!1}};export{$ as default};
