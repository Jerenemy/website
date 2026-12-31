function h(a,l){const[o,r,e]=l.half,n=l.index,i=.045;a.box({at:[0,-i/2,0],half:[o-.005,r-i/2,e],r:.045,seg:4,part:[0,0,0,0]}),a.tenon({deep:.05,long:.03,part:[9,0,0,0]});const d=r-i;if(l.step>=0){const t=n%5===2?2:n%7===1?3:1;a.box({at:[0,d+.035,0],half:[o-.07,.045,e-.075],r:.032,seg:4,part:[t,0,0,0]})}else{const t=Math.min(o,e)*.3;[[-1,-1,4],[1,-1,5],[-1,1,6],[1,1,7]].forEach(([b,s,c])=>{a.stud({at:[b*o*.46,d,s*e*.46],radius:t,height:.13,r:.02,seg:40,tip:t*.93,part:[c,b*o*.46,s*e*.46,t]})})}}const p=`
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
vec3 own = vec3(dot(b.box, b.travel), dot(b.box, b.up), dot(b.box, across)), ext = vec3(dot(b.ext, b.travel), dot(b.ext, b.up), dot(b.ext, across));
vec3 no = vec3(dot(b.nBox, b.travel), dot(b.nBox, b.up), dot(b.nBox, across)), an = abs(no);
float id = b.block, key = keyTone(b.n), ao = 1.0 - neighbourShade(b.box, b.nBox), px = 0.7 * length(fwidth(b.box)), k = b.part.x;
if (k > 8.5) return Lit(vec3(0.02) * key, uAccent * (b.joint.x * 0.6 + b.heat * 0.4));
float d2 = dot(b.toLight, b.toLight); vec3 L = b.toLight / sqrt(d2);
vec3 grey = vec3(0.70, 0.70, 0.685), albedo = grey; float gloss = 0.10;
if (k < 0.5) {
if (an.z > 0.7) {
vec2 g = own.xy / 0.0745, c = floor(g) + 0.5, f = g - c;
vec2 room = ext.xy - 0.14 - abs(c * 0.0745);
float w = px / 0.0745, in_ = min(room.x, room.y) > 0.0 ? 1.0 : 0.0;
float hole = in_ * mix(smoothstep(0.29 + w, 0.29 - w, length(f)), 0.26, smoothstep(0.35, 0.7, w));
float lip = in_ * smoothstep(0.42, 0.30, length(f)) * smoothstep(0.1, -0.3, f.y) * (1.0 - smoothstep(0.2, 0.4, w));
albedo = mix(albedo * (1.0 + 0.25 * lip * (1.0 - hole)), vec3(0.030) + 0.05 * smoothstep(0.0, -0.3, f.y), hole);
}
if (no.y > 0.7) { vec2 r = ext.xz - 0.07 - abs(own.xz); albedo *= mix(0.55, 1.0, smoothstep(0.03, -0.01, min(r.x, r.y))); }
} else if (k < 3.5) {
albedo = k < 1.5 ? vec3(0.86, 0.86, 0.84) : k < 2.5 ? vec3(0.95, 0.16, 0.015) : vec3(0.10, 0.10, 0.105);
vec2 r = own.xz / (ext.xz - 0.1);
if (no.y > 0.8) {
float dish = 1.0 - 0.10 * smoothstep(1.0, 0.1, length(r)); albedo *= dish;
float d = glyphAt(id, glyphPlace(b.box, b.travel, b.up), glyphFit(b.ext, b.travel));
albedo = mix(albedo, k > 2.5 || (k > 1.5 && k < 2.5) ? vec3(0.9) : vec3(0.03), smoothstep(px, -px, d));
}
} else {
vec3 cap = k < 4.5 ? vec3(0.02, 0.14, 0.55) : k < 5.5 ? vec3(0.62, 0.36, 0.05) : k < 6.5 ? vec3(0.42, 0.42, 0.42) : vec3(0.95, 0.16, 0.015);
vec2 at = own.xz - b.part.yz; float r = length(at) / b.part.w;
albedo = cap;
if (no.y > 0.8) { float a = id * 1.7 + k * 2.1; vec2 dir = vec2(cos(a), sin(a)); float l = max(abs(dot(at, vec2(-dir.y, dir.x))) - 0.012, abs(dot(at, dir) - b.part.w * 0.5) - b.part.w * 0.38);
albedo = mix(albedo, vec3(0.92), smoothstep(px, -px, l)); albedo *= 1.0 - 0.12 * smoothstep(0.86, 0.9, r); }
else albedo *= 0.85;
}
#ifndef LITE
albedo *= 0.975 + 0.05 * hash13(floor(own * 130.0));
#endif
vec3 tone = albedo * (0.17 + 0.98 * key) * (0.35 + 0.65 * ao);
vec3 H = normalize(uKeyDir + b.view); tone += gloss * pow(max(dot(b.n, H), 0.0), 22.0) * ao * sunlit;
vec3 glow = albedo * (uAccent * 0.8 + vec3(0.25, 0.17, 0.10)) * b.power * 1.9 * clamp(0.15 + 0.85 * dot(b.n, L), 0.0, 1.0) * b.seen * ao / (1.0 + 2.4 * d2) + albedo * b.heat * 0.3;
doorway(b, vec3(0.7), key, tone, glow);
return Lit(tone * (1.0 + 0.12 * b.emphasis + 0.2 * b.crest), glow);
}
`;var v={config:{PLACE:{grain:.006,noiseScale:1.2,drift:[.004,.003]},SHADING:{ambient:.05,fill:.25,mistFloor:.97,dimSelected:.3,grainAmount:.004,doorWidth:.28},LANTERN:{blend:"over",haloSize:2.4},DUST:{ambientCount:40,alpha:[.02,.05]}},glsl:{air:`
vec3 airAt(AirIn a) {
vec3 c = mix(vec3(0.66, 0.066, 0.006), vec3(0.88, 0.115, 0.012), smoothstep(-0.1, 1.0, a.uv.y + 0.06 * (a.n - 0.5)));
c += vec3(0.07, 0.040, 0.010) * exp(-dot(a.toCentre, a.toCentre) / 1.4);
float v = length((a.uv - 0.5) * vec2(1.0, 1.1));
return c * (1.0 - 0.14 * smoothstep(0.4, 1.0, v));
}`,light:`
float lightCover(LightIn l) { return l.part < 0.5 ? 0.38 * exp(-l.r * l.r * 8.0) * min(l.power, 1.4) : smoothstep(0.078, 0.071, l.r) * min(l.power, 1.0); }
vec3 lightAt(LightIn l) {
vec3 c = mix(vec3(1.0, 0.80, 0.52), vec3(1.0, 0.99, 0.95), smoothstep(0.066, 0.040, l.r));
return (l.part < 0.5 ? vec3(1.0, 0.86, 0.62) : c) * lightCover(l);
}`},body:{kind:"mesh",mesh:h,round:.045,look:p,door:"round",echo:!1}};export{v as default};
