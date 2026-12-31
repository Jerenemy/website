const e=`
vec3 airAt(AirIn a) {
float h = smoothstep(-0.05, 1.05, a.uv.y + (a.n - 0.5) * 0.22);
float tone = mix(0.66, 0.86, h);
tone -= 0.07 * a.below * a.across * (0.45 + 1.1 * a.n);
float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
tone *= 1.0 - 0.1 * smoothstep(0.35, 0.95, v);
return vec3(tone);
}
`,t=`
float lightCover(LightIn l) {
if (l.part < 0.5) return exp(-l.r * l.r / 0.12) * 0.35 * min(l.power, 1.5);
float core = smoothstep(0.075, 0.05, l.r);
float bloom = exp(-l.r * l.r / 0.01) * 0.5;
return max(core, bloom) * min(l.power, 1.0);
}
vec3 lightAt(LightIn l) {
float cover = lightCover(l);
if (l.part < 0.5) return uAccent * cover;
float lit = smoothstep(0.06, 0.0, length(l.uv * 1.2 - vec2(-0.02, 0.025)));
vec3 c = mix(uAccent, vec3(1.0), lit * 0.45);
return c * cover;
}
`,o=`
vec4 moteAt(MoteIn m) {
float a = smoothstep(1.0, 0.2, length(m.pc)) * m.alpha;
return vec4(uAccent * m.warm * m.chroma * 2.0 * a, 1.0);
}
`;var l={config:{PALETTE:{stoneAlbedo:.86},PLACE:{grain:.006},SHADING:{ambient:.16,key:.82,fill:.22,keyWrapPower:2.6,topLight:.06,bevelGain:-.35,wearGain:-.05,jointDarken:.6,mottling:.06,speckle:.02,blockVariance:.03,mistFloor:1,lanternWhite:[.07,.09,.1],heldKeep:.75},LANTERN:{blend:"over",haloSize:2.4,trailSize:.22,trailGain:.14},DUST:{ambientCount:80,alpha:[.05,.15]}},glsl:{air:e,light:t,mote:o}};export{l as default};
