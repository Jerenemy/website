const ae=e=>`vec3(${[1,3,5].map(o=>parseInt(e.slice(o,o+2),16)/255).map(o=>o<=.04045?o/12.92:((o+.055)/1.055)**2.4).map(o=>o.toFixed(4)).join(", ")})`,x=e=>`vec3(${[1,3,5].map(t=>(parseInt(e.slice(t,t+2),16)/255).toFixed(3)).join(", ")})`,ne=16,A=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),I=(e,t)=>e.map(o=>Math.max(0,Math.min(255,o*t))),z=e=>()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},T=e=>Array.from({length:256},(t,o)=>e(o%16,Math.floor(o/16)));function C(e,t,o=!1){const n=new Array(256);for(let a=0;a<16;a++)for(let c=0,r=e();c<16;c++)e()<1/t&&(r=e()),n[o?c*16+a:a*16+c]=r;return(a,c)=>n[c*16+a]}const b=e=>{const t=e.map(A);return o=>t[Math.min(t.length-1,Math.floor(o*t.length))]},N=b(["#593d29","#593d29","#79553a","#79553a","#79553a","#966c4a","#966c4a","#966c4a","#b9855c","#b9855c"]),_=b(["#686868","#747474","#747474","#747474","#7f7f7f","#7f7f7f","#7f7f7f","#7f7f7f","#7f7f7f","#8f8f8f"]),$=b(["#527a31","#5f8c39","#699a40","#699a40","#74a848","#74a848","#7fb551","#8dc25e"]),O=b(["#9f844d","#af8f55","#af8f55","#b8945f","#b8945f","#b8945f","#c29d62","#c29d62"]),j=b(["#674d2e","#7e6237","#7e6237"]),U=e=>T(()=>$(e())),G=e=>{const t=C(e,1.35);return T((o,n)=>e()<.035?A(e()<.5?"#878787":"#6c6c6c"):N(t(o,n)))},K=e=>{const t=G(e),o=Array.from({length:16},()=>[2,3,3,3,4,4,5][Math.floor(e()*7)]);return T((n,a)=>a<o[n]?I($(e()),a===o[n]-1?.78:.94):t[a*16+n])},E=e=>{const t=C(e,3.4);return T((o,n)=>_(t(o,n)))},L=e=>{const t=C(e,4.2),o=[7,15,5,13];return T((n,a)=>a%4===3?j(e()):n===o[a>>2]?A(a%4===0?"#967441":"#7e6237"):n===(o[a>>2]+1)%16?A("#c29d62"):O(t(n,a)))},X={grass:{top:U,side:K,bottom:G,cut:.3,lip:1.32},planks:{top:L,side:L,bottom:L,cut:.32,lip:1.22},stone:{top:E,side:E,bottom:E,cut:.32,lip:1.4}},Y=["grass","planks","stone"],B=4,F=2,l=16*F,J=-.1;function Q(e){const t=B*l,o=e.length*l,n=new Uint8Array(t*o*4),a=r=>r.reduce((s,m,g)=>s+[.2126,.7152,.0722][g]*(m/255)**2.2,0),c=(r,s,m,g=null)=>{const M=m.reduce((i,f)=>i+a(f),0)/m.length;for(let i=0;i<l;i++)for(let f=0;f<l;f++){const p=m[Math.floor(i/F)*16+Math.floor(f/F)],[y,d]=g?.(f,i,p)??[p,0],k=((r*l+i)*t+s*l+f)*4;y.forEach((w,D)=>{n[k+D]=Math.round(w)}),n[k+3]=Math.round(255*(d||Math.min(.8,.3*(a(y)/M)**.6)))}};return e.forEach((r,s)=>{const{top:m,side:g,bottom:M,cut:i,lip:f}=X[Y[r.side%3]],p=101+s*977,y=m(z(p));for(const d of[0,1]){if(r.step<0){c(s,d,y);continue}const k=2*r.half[0],w=24/(l*14/16),D=Array.from({length:l*l},(v,u)=>{const S=(u%l-(l-1)/2)*w*Math.max(1,k),W=(Math.floor(u/l)-(l-1)/2)*w/Math.min(1,k);return r.mark(d?W:S,d?-S:W)<J}),q=(v,u)=>v>=0&&u>=0&&v<l&&u<l&&D[u*l+v],[R,H]=d?[1,0]:[0,-1];c(s,d,y,(v,u,S)=>q(v,u)?[I(S,i),.03]:q(v+R,u+H)?[I(S,f),.6]:null)}c(s,2,g(z(p+1))),c(s,3,M(z(p+2)))}),{width:t,height:o,data:n}}const V=`
uniform sampler2D uPaint;
uniform vec3 uDay;
Surface drawn(SurfaceIn s, float tread) {
const float W = ${l}.0;
vec3 q = s.rest - (vRest - vBox), side = 1.0 - s.travel - s.up;
float along = 0.5 + 0.5 * dot(q, s.travel) / dot(s.ext, s.travel);
float down = 0.5 - 0.5 * dot(q, s.up) / dot(s.ext, s.up);
float over = 0.5 - 0.5 * dot(q, side) / dot(s.ext, side);
float lies = dot(s.n, s.up);
bool inside = min(s.edge.x, min(s.edge.y, s.edge.z)) > 9.0e2;
float face = lies > 0.5 && !inside ? tread : abs(lies) > 0.5 ? 3.0 : 2.0;
vec2 at = abs(lies) > 0.5 ? vec2(along, over) : vec2(abs(dot(s.n, s.travel)) > 0.5 ? over : along, down);
vec2 p = at * W, near = floor(p + 0.5);
p = clamp(near + clamp((p - near) / max(fwidth(p), 1.0e-4), -0.5, 0.5), 0.5, W - 0.5);
vec4 texel = texture2D(uPaint, (vec2(face, s.block) * W + p) / vec2(textureSize(uPaint, 0)));
float held = inside ? 1.0 : step(0.5, vOwn.x);
return Surface(mix(texel.rgb * uDay, vec3(texel.a), held), vec3(0.0), 0.0, 1.0, vec3(0.0));
}
Surface surfaceAt(SurfaceIn s) { return drawn(s, 0.0); }
`,Z=`
Surface glyphOn(Surface m, SurfaceIn s) { if (uGlyphTurn > 0.5) return drawn(s, 1.0); return m; }
`,h={uSkyTop:{value:[.19,.39,1]},uSkyLow:{value:[.4,.58,1]},uDisc:{value:[.5,0,0,.5]},uStars:{value:0},uCloud:{value:[.45,.8,1]},uFall:{value:[0,0]},uDay:{value:[1,1,1]}};function P(){const e=globalThis.__sky?.now();if(!e)return;const t=e.kind==="rain"||e.kind==="snow",{linear:o}=globalThis.__sky;h.uSkyTop.value=o(e.top),h.uSkyLow.value=o(e.low),h.uDay.value=o(e.lit),h.uDisc.value=[e.across,e.up?0:1,t?0:1,e.moon],h.uStars.value=t?0:Math.min(1,Math.max(0,(-3-e.high)/9)),h.uCloud.value=[{clear:.36,cloud:.56,rain:.6,snow:.6}[e.kind],e.dark?.5:t?.28:.75,e.dark?.03:1],h.uFall.value=[e.kind==="rain"?1:0,e.kind==="snow"?1:0]}globalThis.document&&(P(),setInterval(P,3e4));const ee=`
uniform vec3 uSkyTop, uSkyLow;
uniform vec4 uDisc;
uniform float uStars;
uniform vec3 uCloud;
uniform vec2 uFall;
vec3 airAt(AirIn a) {
float vh = a.frag.y / max(a.uv.y, 1.0e-4);
float horizon = clamp(a.uv.y + (-0.95 - a.toCentre.y) * a.radius / vh, 0.05, 0.6);
vec3 c = mix(uSkyLow, uSkyTop, smoothstep(horizon, horizon + 0.5, a.uv.y));
float tx = max(1.0, floor(vh / 260.0 + 0.5));
vec2 p = floor(a.frag / tx);
if (uStars > 0.0) {
vec2 cell = floor(p / 11.0), at = floor(vec2(hash12(cell + 3.1), hash12(cell + 71.7)) * 10.0);
float on = step(0.62, hash12(cell + 19.3)) * step(max(abs(p.x - cell.x * 11.0 - at.x), abs(p.y - cell.y * 11.0 - at.y)), 0.5);
c += on * uStars * (0.12 + 0.6 * hash12(cell + 40.9)) * smoothstep(horizon, horizon + 0.25, a.uv.y);
}
if (uDisc.z > 0.0) {
float turn = 3.14159 * uDisc.x, foot = a.aspect < 1.0 ? 0.36 : horizon;
vec2 mid = vec2(0.5 - 0.24 * cos(turn), mix(foot, 0.79, sin(turn))) * vec2(a.aspect, 1.0) * vh;
float side = max(2.0, floor(vh * 0.0085));
vec2 q = floor((a.frag - mid) / side) + 0.5;
float far = max(abs(q.x), abs(q.y));
if (uDisc.y < 0.5) {
c = mix(c, vec3(1.0, 0.86, 0.42), 0.3 * step(far, 7.0) * (1.0 - far / 9.0));
if (far < 4.0) c = far < 3.0 ? vec3(1.0, 0.98, 0.82) : vec3(1.0, 0.87, 0.42);
} else if (far < 4.0) {
float phase = floor(uDisc.w * 8.0 + 0.5), edge = mod(phase, 8.0);
float lit = edge < 4.5 ? step(4.0 - 2.0 * edge, q.x) : step(q.x, 12.0 - 2.0 * edge);
vec3 grey = vec3(0.62, 0.66, 0.74) * (hash12(floor(q) + 5.0) > 0.8 ? 0.72 : 1.0);
c = mix(c, grey, max(lit, 0.05));
}
}
float rise = a.uv.y - horizon;
if (rise > 0.03) {
vec2 lie = vec2((a.uv.x - 0.5) * a.aspect, 1.0) * (1.6 / (rise + 0.12));
vec2 cell = floor(lie * 6.5 + vec2(a.time * 0.06, 0.0));
float thick = vnoise(cell * 0.31 + 11.0) * 0.8 + hash12(cell) * 0.2;
float cover = step(1.0 - uCloud.x, thick) * smoothstep(0.03, 0.3, rise) * uCloud.y;
c = mix(c, uCloud.z * mix(vec3(0.45, 0.65, 1.3), vec3(0.92, 0.96, 1.0), uCloud.z), cover);
}
if (uFall.x > 0.0) {
float own = hash12(vec2(p.x, 3.0)), dash = 5.0 + floor(own * 6.0);
float at = mod(p.y + floor(a.time * (150.0 + 70.0 * own)) + floor(own * 900.0), 46.0 + floor(own * 40.0));
c = mix(c, vec3(0.32, 0.45, 0.85), 0.42 * step(0.6, hash12(vec2(p.x, 9.0))) * step(at, dash));
}
if (uFall.y > 0.0) for (int i = 0; i < 2; i++) {
float k = float(i), wide = 15.0 + 8.0 * k;
vec2 s = p + vec2(floor(sin(a.time * 0.5 + k * 2.0) * 5.0), floor(a.time * (17.0 + 10.0 * k)));
vec2 cell = floor(s / wide), at = floor(vec2(hash12(cell + k * 31.0), hash12(cell + 57.0 + k)) * (wide - 2.0));
vec2 off = s - cell * wide - at;
c = mix(c, vec3(0.95), 0.85 * step(0.35, hash12(cell + 7.7)) * step(0.0, min(off.x, off.y)) * step(max(off.x, off.y), k + 0.5));
}
return c;
}
`,te=`
const float TX = 0.036;
const float H = 1.0;
vec2 orbTexel(LightIn l) {
float bob = floor(sin(l.time * 2.4) * 1.5 + 0.5);
return floor(l.uv * H / TX) - vec2(0.0, bob) + 0.5;
}
float lightCover(LightIn l) {
vec2 m = orbTexel(l);
if (l.part < 0.5) {
float r2 = dot(l.uv * H, l.uv * H);
return exp(-r2 / 0.11) * 0.55 * min(l.power, 1.5);
}
return step(length(m), 4.0) * min(l.power, 1.0);
}
vec3 lightAt(LightIn l) {
float cover = lightCover(l);
if (l.part < 0.5) return ${x("#9dff3c")} * cover;
vec2 m = orbTexel(l);
float d = length(m);
float phase = l.time * 2.2 + (m.x - m.y) * 0.45 + hash12(m) * 0.8;
vec3 c = mix(${x("#7fff00")}, ${x("#fff52a")}, smoothstep(-0.1, 1.0, sin(phase)));
c = mix(c, ${x("#f6ffd0")}, 0.55 * (1.0 - step(1.6, d)));
c *= 1.0 - 0.22 * step(3.1, d);
return c * cover;
}
`,oe=`
vec4 moteAt(MoteIn m) {
float on = step(max(abs(m.pc.x), abs(m.pc.y)), 0.85);
float blink = step(0.35, hash12(vec2(floor(m.time * 3.0 + m.seed.x * 10.0), m.seed.y * 50.0)));
float a = floor(m.alpha * blink * 16.0) / 16.0;
vec3 c = mix(vec3(0.95), mix(uAccent, ${x("#f6ffd0")}, m.seed.z), m.chroma);
c = mix(c, ${x("#e8dcc4")}, m.kind);
return vec4(c * a * on, 1.0);
}
`;var le={config:{PLACE:{grain:.003},SHADING:{keyWrapPower:3.5,fillWrapPower:1,key:1,fill:.15,ambient:.2,topLight:0,aoStrength:.5,grainAmount:0,jointDarken:0,bevelGain:0,wearGain:0,wearWidth:.002,lineWidthPx:.2,mistFloor:1,dimSelected:.3,lanternWhite:[.14,.17,.12],lanternEdge:0,glowRadius:1.25,lightRadius:.14},LANTERN:{blend:"over",haloSize:2,trailSize:.2,trailGain:.12},DUST:{ambientCount:60,burstCount:60,fall:[-.008,-.014],wander:.02,size:[4,2],alpha:[.12,.3],twinkle:0,depth:12}},paint:Q,uniforms:h,glsl:{surface:V,glyph:Z,air:ee,light:te,mote:oe}};export{le as default};
