const T0=384,q0=4,O0=3,N0=9,i0=Math.PI*2,L0=e=>()=>{e=e+1831565813|0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296},i=e=>e.split(" ").map(o=>[0,2,4].map(t=>parseInt(o.slice(t,t+2),16))),c0=i("101d4e 16296b 1f3f92 2f62b4 5f95cf 1a2f7a"),x=i("f6d65a fbe99a eab32f f3f0c8 e0a02a"),f0=i("8fb7da b9d6ea 6d9fd0 dfe9ea 9cc4cf"),F=i("e2a92f f0c650 c98a1e f7dd86 a86f1c d99a28"),T=i("2b6a44 4c8a4c 7fab55 1c4a38 a8bf62 37784a"),J=i("123a33 1c4d3a 0f2a2e 2f6644 24503f"),r0=i("2f77bd 5b9fd6 8fc0e2 3d88c9 b8dbe8"),l0=i("2f9d9c 57b8ae 8fd0c2 2a8590 46aaa6 a8dccb"),D=i("fbf4e6 f6e3d8 ffffff f1cfc8 fdf0c9"),s0=i("5a3f9e 7b5cc0 3f2f86 9f86d6 4a55b0"),d0=i("b5502e d47a45 8e3524 e6a06a 6f2a26"),A0=i("14507e 1f6f96 3a97ad 7cc4c4 0f3c66 d3ebe2"),X=i("f0a870 f5c795 e58a62 f7dfb4 cf6f5c"),u=(...e)=>(o,t)=>{let a=1,n=.12*Math.sin(o*.07);for(const[c,N,A,g]of e){const m=o-c,l=t-N,d=A*Math.exp(-(m*m+l*l)/(g*g))*9/(Math.hypot(m,l)+1);a+=-l*d,n+=m*d}return[a,n]},f=(e,o,t=0)=>(a,n)=>[1,o*Math.cos(a/e+n*.09)+t],L=e=>(o,t)=>[e*Math.sin(t*.11+o*.05),-1],v=(e,o)=>(t,a)=>[-(a-o),t-e],M0=(e,o)=>(t,a)=>[t-e,a-o],q=e=>[e()*108-4,e()*108-4],r=e=>o=>{const t=o()*108-4,a=e(t);return[t,a+(104-a)*o()]},O=e=>o=>{const t=o()*108-4;return[t,e(t)*o()*1.05-3]},h=(e,o,t)=>a=>{const n=a()*i0,c=Math.sqrt(a())*t;return[e+c*Math.cos(n),o+c*Math.sin(n)]},b=(e,o,t)=>[{of:f0,way:v(e,o),at:h(e,o,t*2.1),n:t*5,wide:3,long:9},{of:x,way:v(e,o),at:h(e,o,t*1.3),n:t*5,wide:2.8,long:7},{of:D,way:v(e,o),at:h(e,o,t*.4),n:7,wide:2.8,long:3}],U=(e,o,t,a,n,c=7)=>[...Array.from({length:c},(N,A)=>{const g=A/c*i0+e;return{of:a,way:M0(e,o),at:h(e+Math.cos(g)*t*.42,o+Math.sin(g)*t*.42,t*.16),n:4,wide:t*.34,long:t*.55}}),{of:n,way:v(e,o),at:h(e,o,t*.26),n:7,wide:t*.2,long:t*.3}],Y=e=>66+7*Math.sin(e*.07+1)+3*Math.sin(e*.19),S0=[[{of:c0,way:u([34,34,1,24],[72,44,-1,20]),at:O(Y),n:330,wide:4.4,long:17},{of:f0,way:u([34,34,1,24],[72,44,-1,20]),at:h(50,40,34),n:40,wide:3.4,long:20},...b(20,18,7),...b(80,17,9),...b(52,26,5),...b(90,48,4),{of:J,way:f(14,.35),at:r(Y),n:120,wide:5,long:14},{of:i("1f4f8f 2f6fa8 173d74"),way:f(14,.4),at:e=>{const o=e()*108-4;return[o,Y(o)+2+6*e()]},n:40,wide:4,long:14}],[{of:r0,way:u([28,18,1,18],[70,26,-1,16]),at:O(()=>46),n:190,wide:5,long:16},{of:D,way:u([28,18,1,18],[70,26,-1,16]),at:h(60,22,24),n:34,wide:5,long:13},{of:T,way:f(18,.2),at:e=>[e()*108-4,44+6*e()],n:46,wide:4.4,long:12},{of:F,way:L(.8),at:r(()=>52),n:330,wide:3.4,long:15},{of:d0,way:L(.8),at:r(()=>62),n:36,wide:2.4,long:11}],[{of:X,way:f(16,.3),at:O(()=>78),n:260,wide:5,long:17},{of:x,way:v(74,28),at:h(74,28,12),n:46,wide:4,long:9},{of:T,way:f(12,.3),at:r(e=>76+3*Math.sin(e*.1)),n:110,wide:4.4,long:13},{of:J,way:L(.9),at:e=>{const o=8+88*e();return[30+(e()-.5)*24*Math.min(1,(o-2)/40),o]},n:170,wide:3.8,long:15},{of:J,way:L(.9),at:e=>{const o=36+60*e();return[54+(e()-.5)*15*Math.min(1,(o-30)/26),o]},n:80,wide:3.4,long:12}],[{of:l0,way:f(20,.5,.3),at:q,n:330,wide:5,long:15},...[[[4,88],[1,-.55]],[[40,66],[.8,-1]],[[30,72],[1,.05]],[[58,40],[1,-.2]],[[62,72],[.9,-.7]]].map(([[e,o],[t,a]])=>({of:i("4a3a34 6a5444 2f2a33"),way:(n,c)=>[t,a+.25*Math.sin(n*.2+c*.1)],at:n=>{const c=n()*34;return[e+t*c,o+a*c+n()*2]},n:14,wide:3.4,long:14})),...[[22,62,12],[44,40,14],[70,28,13],[82,52,11],[60,62,12],[30,26,10],[84,82,10],[16,86,9]].flatMap(([e,o,t])=>U(e,o,t,D,x,5))],[{of:F,way:f(20,.4),at:q,n:180,wide:5.6,long:15},{of:T,way:L(1),at:r(()=>26),n:190,wide:4,long:21},...[[24,30,15],[56,22,15],[82,38,14],[40,52,14],[70,64,14],[16,66,12]].flatMap(([e,o,t])=>U(e,o,t,s0,x,6))],[{of:X,way:f(20,.2),at:O(()=>34),n:110,wide:5,long:17},{of:x,way:v(66,22),at:h(66,22,9),n:30,wide:3.6,long:8},{of:A0,way:f(11,.42),at:r(()=>32),n:330,wide:4.6,long:18},{of:D,way:f(11,.42),at:r(()=>40),n:52,wide:2.6,long:13},{of:x,way:f(11,.42),at:e=>[60+14*e(),36+34*e()],n:18,wide:2.4,long:7}],[{of:l0,way:f(16,.4),at:q,n:250,wide:5.6,long:15},{of:T,way:L(1),at:r(()=>46),n:90,wide:4.4,long:16},...[[32,32,24],[72,42,24],[40,74,22],[84,82,17],[82,10,14]].flatMap(([e,o,t])=>U(e,o,t,F,d0,13))],[{of:r0,way:f(18,.3),at:O(()=>30),n:110,wide:5,long:15},{of:T,way:L(.7),at:r(()=>28),n:330,wide:4,long:14},{of:i("d23a22 e8542f f07a4a b3261c"),way:f(9,.5),at:r(()=>40),n:26,wide:4,long:5},...[[18,52,9],[42,44,7],[66,50,9],[88,46,6],[30,76,12],[58,74,11],[84,72,11],[10,92,11],[48,96,11],[76,94,10]].flatMap(([e,o,t])=>U(e,o,t,i("d23a22 e8542f f07a4a b3261c"),i("2a1420 3a1a20 1c1018"),5))],[{of:X,way:u([60,26,1,26]),at:O(()=>58),n:210,wide:5,long:17},{of:x,way:v(60,24),at:h(60,24,14),n:60,wide:4,long:10},{of:s0,way:f(14,.4),at:e=>[e()*108-4,50+9*e()],n:70,wide:4.4,long:14},{of:F,way:(e,o)=>[e-52,26],at:r(()=>60),n:170,wide:4.4,long:14},{of:T,way:(e,o)=>[e-52,26],at:r(()=>66),n:46,wide:3.4,long:13}],[{of:i("1b3a8a 214a9f 16307a 2a5cb2 1a4296"),way:u([50,50,.7,40]),at:q,n:400,wide:5.6,long:19}],[{of:i("1f6f78 25808a 185c69 2f9298 1c6a7a"),way:u([30,30,.8,34],[72,70,-.8,30]),at:q,n:400,wide:5.6,long:19}],[{of:c0,way:v(50,50),at:q,n:330,wide:5,long:19},...b(50,50,22),...b(12,14,5),...b(88,84,6),...b(86,14,4),...b(13,86,4)]];function _0(){const t=new Uint32Array(1769472),a=384/100,n=2.2,c=.8,N=new Uint32Array(64),A=new Float32Array(64),g=new Float32Array(64),m=(l,d,s)=>(Math.min(255,l[0]*d)|Math.min(255,l[1]*d)<<8|Math.min(255,l[2]*d)<<16|s<<24)>>>0;return S0.forEach((l,d)=>{const s=L0(31+d*97),W=d%4*384,V=Math.floor(d/4)*384,h0=m(l[0].of[0],1,90);for(let y=0;y<384;y++)t.fill(h0,(V+y)*1536+W,(V+y)*1536+W+384);for(const{of:y,way:Z,at:w0,n:p0,wide:b0,long:g0}of l)for(let e0=0;e0<p0;e0++){let[M,S]=w0(s);const v0=y[Math.floor(s()**1.25*y.length)],o0=b0*(.75+.5*s())*a,G=Math.min(64,Math.ceil(o0/c)),t0=Math.max(2,Math.round(g0*(.7+.6*s())/n)),a0=t0*n*a;let k=s();for(let w=0;w<G;w++){const p=Math.abs(w/(G-1)*2-1),z=Math.max(0,p*5-4);k=.45*k+.55*s(),N[w]=m(v0,.8+.34*k+.16*z,60+130*k+60*z),A[w]=(.02+.07*p*p+.05*s())*a0,g[w]=(1-.1*p*p-.2*s()*s())*a0}let[_,E]=Z(M,S),R=Math.hypot(_,E)||1,H=0;_/=R,E/=R,M*=a,S*=a;for(let w=0;w<t0;w++){const p=M+_*n*a,z=S+E*n*a;let[I,$]=Z(p/a,z/a);R=Math.hypot(I,$)||1,I/=R,$/=R;const K=Math.ceil(n*a/c);for(let j=0;j<K;j++,H+=n*a/K){const P=j/K,m0=M+(p-M)*P,y0=S+(z-S)*P,x0=-(E+($-E)*P),u0=_+(I-_)*P;for(let C=0;C<G;C++){if(H<A[C]||H>g[C])continue;const n0=C*c-o0*.5,B=m0+x0*n0|0,Q=y0+u0*n0|0;B>=0&&Q>=0&&B<384&&Q<384&&(t[(V+Q)*1536+W+B]=N[C])}}M=p,S=z,_=I,E=$}}}),{width:1536,height:1152,data:new Uint8Array(t.buffer)}}function E0(e,o){const[t,a,n]=o.half;e.box({at:[0,0,0],half:[t-.005,a,n],r:.045,seg:5,part:[0,o.step<0?1:0,0,0]}),e.tenon({deep:.03,long:.03,part:[1,0,0,0]})}const z0=`
uniform sampler2D uPaint;
Lit lookAt(BodyIn b) {
vec3 across = 1.0 - b.travel - b.up;
#define MINE(v) vec3(dot(v, b.travel), dot(v, b.up), dot(v, across))
vec3 own = MINE(b.box), no = MINE(b.nBox), ext = MINE(b.ext), an = abs(no);
float id = b.block, ao = 1.0 - neighbourShade(b.box, b.nBox), d2 = dot(b.toLight, b.toLight);
vec3 L = b.toLight / sqrt(d2);
if (b.part.x > 0.5) {
vec3 linen = vec3(0.50, 0.40, 0.27) * (0.8 + 0.2 * sin(own.y * 240.0) * sin(own.z * 240.0));
return Lit(linen * (0.10 + keyTone(b.n)) * ao, linen * uAccent * (b.power * b.seen * 1.4 / (1.0 + 2.4 * d2) + 0.9 * b.joint.x + 0.3 * b.heat));
}
float face = an.y > an.x && an.y > an.z ? 1.0 : an.x > an.z ? 0.0 : 2.0, flip = face == 0.0 ? -sign(no.x) : sign(no.z), cell;
vec2 p = face == 1.0 ? vec2(own.x, -own.z) : face == 0.0 ? vec2(flip * own.z, own.y) : vec2(flip * own.x, own.y), size = face == 1.0 ? ext.xz : face == 0.0 ? ext.zy : ext.xy;
vec2 uv = vec2(0.5 + 0.5 * p.x / max(size.x, size.y), 0.5 - 0.5 * p.y / max(size.x, size.y));
cell = face != 1.0 ? mod(id * 2.0 + (face == 0.0 ? 4.0 : 0.0) + floor(id / 9.0), 9.0) : b.part.y > 0.5 ? 11.0 : 9.0 + mod(id, 2.0);
vec2 at = vec2(mod(cell, 4.0), floor(cell / 4.0));
#define TAP(o) textureLod(uPaint, (at + clamp(uv + o, 0.004, 0.996)) / vec2(4.0, 3.0), 0.0)
vec2 wide = vec2(fwidth(uv.x), fwidth(uv.y));
vec2 e = max(vec2(0.0034), 0.8 * wide);
vec4 here = TAP(vec2(-e.x, -e.y) * 0.5), right = TAP(vec2(e.x, -e.y) * 0.5), low = TAP(vec2(-e.x, e.y) * 0.5);
vec3 paint_ = (here.rgb + right.rgb + low.rgb) * 0.3333;
vec2 slope = vec2(right.a - here.a, low.a - here.a) * vec2(1.0, -1.0) * 0.95 * 0.0034 / e;
float ridge = (here.a + right.a + low.a) * 0.3333;
float px = 0.7 * length(fwidth(b.box));
if (b.isStep > 0.5 && no.y > 0.6) {
float fit = glyphFit(b.ext, b.travel), d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), fit) + 0.05 * (ridge - 0.45);
vec2 g = glyphSlope(id, glyphPlace(b.box, b.travel, b.up), fit);
float in_ = smoothstep(px, -px, d), drag = valueNoise(vec3(own.x * 60.0 + own.z * 34.0, own.z * 9.0 - own.x * 16.0, id));
paint_ = mix(paint_ * (1.0 - 0.5 * smoothstep(0.035, 0.0, d)), vec3(0.93, 0.89, 0.76) * (0.84 + 0.22 * drag), in_);
slope = mix(slope, vec2(g.x, -g.y) * 0.95 * smoothstep(-0.045, 0.0, d) + (drag - 0.5) * vec2(0.5, 0.35), in_);
}
vec3 lean = face == 1.0 ? vec3(slope.x, 0.0, -slope.y) : face == 0.0 ? vec3(0.0, slope.y, flip * slope.x) : vec3(flip * slope.x, slope.y, 0.0);
vec3 bent = normalize(no - lean), n = turn(texel(SLOT, 1), b.travel * bent.x + b.up * bent.y + across * bent.z);
float key = keyTone(n);
vec3 tone = paint_ * (0.13 + 1.02 * key) * mix(vec3(0.80, 0.86, 1.08), vec3(1.0), smoothstep(0.05, 0.6, key)) * ao;
vec3 N = toScreen(n), V = toScreen(b.view), R = reflect(-V, N);
float gleam = smoothstep(0.55, 0.98, dot(R, vec3(-0.46, 0.76, 0.46)));
tone += (vec3(1.0, 0.97, 0.90) * 0.42 * gleam * gleam + 0.035 * smoothstep(0.0, 0.9, R.y)) * ao * (0.35 + 0.65 * sunlit);
tone *= 1.0 + 0.16 * b.emphasis + 0.35 * b.crest;
float to = clamp(0.12 + 0.88 * dot(n, L), 0.0, 1.0);
vec3 glow = (paint_ + 0.02) * uAccent * b.power * 2.6 * to * b.seen * ao / (1.0 + 2.2 * d2);
glow += uAccent * b.power * b.seen * 1.3 * pow(max(dot(n, normalize(L + b.view)), 0.0), 60.0) / (1.0 + 1.5 * d2);
glow += paint_ * uAccent * (b.heat * 0.5 + 1.1 * b.joint.y * smoothstep(0.7, 0.95, no.x));
if (b.door > 0.0 && no.x > 0.7) {
float hole = 0.14 * b.door, lip = hole + 0.022 * b.door;
vec2 q0 = b.doorAt.zy, dir = -b.doorView.zy;
float r = length(q0), w = fwidth(r) + 1.0e-5, a = dot(dir, dir), half_b = dot(q0, dir), c = r * r - hole * hole;
float far = (-half_b + sqrt(max(half_b * half_b - a * c, 0.0))) / max(a, 1.0e-5), down = min(far * b.doorView.x, b.doorDepth);
vec3 q = vec3(-down, (q0 + dir * down / max(b.doorView.x, 1.0e-3)).yx), nq = far * b.doorView.x > b.doorDepth ? vec3(1.0, 0.0, 0.0) : normalize(vec3(0.0, -q.yz)), in3 = b.doorLight.xyz - q;
float e2 = dot(in3, in3) + 0.004, inside = smoothstep(hole + w, hole - w, r), onLip = smoothstep(lip + w, lip - w, r) * (1.0 - inside);
vec3 linen = vec3(0.50, 0.40, 0.27) * (0.85 + 0.15 * sin(q.x * 220.0));
tone = mix(mix(tone, linen * (0.13 + key) * ao, onLip), linen * 0.10 * exp(-down * 9.0), inside);
glow = mix(glow, linen * uAccent * b.doorLight.w * (0.25 + 0.75 * max(dot(nq, in3 / sqrt(e2)), 0.0)) * 1.2 / (0.12 + 9.0 * e2), inside);
}
return Lit(tone, glow);
}
`,C0=[[-1.08,.46,.27,2.7],[.24,.72,.15,-2.3],[1.08,.58,.2,-2.5],[1.08,-.56,.26,2.6],[-.7,-.62,.19,-2.4]];var R0={config:{PLACE:{grain:.006,noiseScale:1.4,drift:[.01,0]},SHADING:{ambient:.05,fill:.24,mistFloor:.95,dimSelected:.36,grainAmount:.004,doorWidth:.28},LANTERN:{haloSize:3.2,trailGain:.22},DUST:{ambientCount:0,burstCount:60}},glsl:{air:`
vec3 airAt(AirIn a) {
vec2 p = vec2((a.uv.x - 0.5) * a.aspect, a.uv.y - 0.5) * 2.0, w = p, near = vec2(9.0);
float narrow = smoothstep(0.5, 1.4, a.aspect), small = mix(0.62, 1.0, narrow), best = 9.0, who_ = 0.0;
${C0.map(([e,o,t,a],n)=>`{ vec2 c = vec2(clamp(${e.toFixed(2)}, -a.aspect, a.aspect), ${o.toFixed(2)}${o<0?" + 0.36 * (1.0 - narrow)":""}), e = w - c; float r2 = dot(e, e) / (${(t*t).toFixed(4)} * small * small), t = (${a.toFixed(1)} + 0.12 * sin(a.time * 0.05 + ${n}.0)) * exp(-r2 * 0.42), k = cos(t), s = sin(t); w = c + vec2(k * e.x - s * e.y, s * e.x + k * e.y); e = (p - c) / (${t.toFixed(2)} * small); r2 = dot(e, e); if (r2 < best) { best = r2; near = e; who_ = ${(n*5.3).toFixed(1)}; } }`).join(`
      `)}
w.x += a.time * 0.004;
float lane = w.y * 30.0 + 2.2 * vnoise(vec2(w.x * 1.6, w.y * 2.4)), row = floor(lane), in_ = lane - row, at = w.x * 4.6 + hash12(vec2(row, 3.0)) * 9.0, run = fract(at);
vec2 who = vec2(floor(at), row);
float h0 = mix(hash12(who), hash12(who + vec2(1.0, 0.0)), run * run * (3.0 - 2.0 * run)), big = vnoise(w * vec2(1.1, 3.0) + 3.0), hairs = vnoise(vec2(at * 2.0 + row * 7.0, lane * 5.0)), t = big * 0.80 + h0 * 0.36;
vec3 c = mix(vec3(0.0052, 0.0095, 0.046), vec3(0.0115, 0.030, 0.118), smoothstep(0.25, 0.75, t));
c = mix(c, vec3(0.034, 0.092, 0.235), smoothstep(0.70, 0.98, t)); c = mix(c, vec3(0.13, 0.24, 0.34), smoothstep(0.98, 1.12, t) * 0.8);
c = mix(c, vec3(0.055, 0.125, 0.26) * (0.6 + 0.8 * h0), 0.6 * exp(-best * 0.55) * smoothstep(0.2, 0.7, h0));
float ridge = (0.76 + 0.44 * hairs) * (0.84 + 0.32 * smoothstep(0.0, 0.35, in_) * smoothstep(1.0, 0.72, in_));
float r = sqrt(best);
if (r < 1.5) {
float turn_ = atan(near.y, near.x) / 6.2831853 + 0.5, coil = r * 11.0 - turn_ + 0.5 * vnoise(near * 2.2 + who_) + a.time * 0.02, no = floor(coil), f2 = coil - no, go = (no + turn_) * 4.0, f1 = fract(go);
vec2 dab = vec2(floor(go), who_);
float h = mix(hash12(dab), hash12(dab + vec2(1.0, 0.0)), f1 * f1 * (3.0 - 2.0 * f1)), hair = vnoise(vec2(go * 2.5, f2 * 6.0)), out_ = r + 0.34 * (h - 0.5);
vec3 gold = mix(vec3(0.95, 0.80, 0.42), vec3(0.66, 0.36, 0.045), smoothstep(0.06, 0.36, out_));
gold = mix(gold, vec3(0.20, 0.27, 0.22), smoothstep(0.36, 0.60, out_)); gold = mix(gold, vec3(0.055, 0.125, 0.25), smoothstep(0.60, 0.95, out_));
float there = smoothstep(1.25, 0.62, r + 0.25 * (h - 0.5));
c = mix(c, gold * (0.82 + 0.36 * h), there); ridge = mix(ridge, (0.72 + 0.48 * hair) * (0.84 + 0.32 * smoothstep(0.0, 0.35, f2) * smoothstep(1.0, 0.72, f2)), there);
}
c *= ridge * (1.0 - 0.40 * exp(-dot(a.toCentre, a.toCentre) / 0.6));
return c * (1.0 - 0.35 * smoothstep(0.45, 1.0, length((a.uv - 0.5) * vec2(1.0, 1.15))));
}`,light:`
vec3 lightAt(LightIn l) {
vec2 q = l.uv * 1.6; float r = l.r, turn_ = atan(q.y, q.x) / 6.2831853;
if (l.part < 0.5) return uAccent * 0.05 / (r * r + 0.06) * smoothstep(1.6, 0.5, r) * 0.45 * l.power;
float ring = floor(r * 34.0), dabs = floor(5.0 + ring * 3.0), at = turn_ * dabs + 0.37 * ring + l.time * 0.12 * (mod(ring, 2.0) * 2.0 - 1.0), h = hash12(vec2(mod(floor(at), dabs), ring));
float ridge = 0.65 + 0.35 * sin(fract(at) * 3.1416) * sin(fract(r * 34.0) * 3.1416);
vec3 c = mix(vec3(1.0, 0.98, 0.86), uAccent * vec3(1.0, 0.92, 0.8), smoothstep(0.02, 0.10, r + 0.03 * (h - 0.5)));
float body = smoothstep(0.125, 0.105, r) + 0.75 * smoothstep(0.24, 0.10, r) * step(0.45 + 1.6 * max(r - 0.12, 0.0), h);
return (c * min(body, 1.0) * ridge + uAccent * 0.35 * exp(-r * r / 0.03)) * min(l.power, 1.3);
}`},paint:_0,body:{kind:"mesh",mesh:E0,round:.045,look:z0,door:"round",echo:!1}};export{R0 as default};
