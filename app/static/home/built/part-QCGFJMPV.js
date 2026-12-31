import{d as v,e as B}from"./part-DIMBRA3N.js";var E=class{constructor(n=0,e=10,o=1){this.value=n,this.target=n,this.velocity=0,this.omega=e,this.zeta=o}snap(n){this.value=this.target=n,this.velocity=0}step(n){let{omega:e,zeta:o}=this,r=this.value-this.target;if(o>=1){let a=this.velocity+e*r,s=Math.exp(-e*n);this.value=this.target+(r+a*n)*s,this.velocity=(a-e*(r+a*n))*s}else{let a=e*Math.sqrt(1-o*o),s=(this.velocity+o*e*r)/a,i=Math.exp(-o*e*n),c=Math.cos(a*n),h=Math.sin(a*n);this.value=this.target+i*(r*c+s*h),this.velocity=i*((s*a-o*e*r)*c-(r*a+o*e*s)*h)}return Math.abs(this.value-this.target)<1e-6&&Math.abs(this.velocity)<1e-6&&(this.value=this.target,this.velocity=0),this.value}get resting(){return this.value===this.target&&this.velocity===0}},U=(t,n,e)=>Math.min(e,Math.max(n,t)),C=t=>U(t,0,1),st=(t,n,e)=>C((t-n)/(e-n)),it=t=>1-(1-t)**3,ct=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,ht=t=>t*t;var D=(t,n,e)=>{let o=C((e-t)/(n-t));return o*o*(3-2*o)};var Y=v.lightRadius,A=Y,R=v.doorWidth/2,q=v.doorHeight/2,Q=v.glowRadius*v.glowRadius,Z=t=>{let n=t/Q;return 1/(1+n*n*4+n*1.5)},j=()=>({origin:[0,0,0],x:0,y:1,z:2,depth:0,run:0});function dt(t,n,e=j()){let o=t.travel,r=t.tread,a=3-o-r;return e.x=o,e.y=r,e.z=a,e.origin[0]=t.center[0],e.origin[1]=t.center[1],e.origin[2]=t.center[2],e.origin[o]+=t.half[o],e.origin[r]+=t.half[r]-v.doorDrop+n,e.run=2*t.half[o],e.depth=Math.min(v.doorDepth,v.doorDepthMax*e.run),e}function ft(t,n,e=[0,0,0]){return e[0]=n[t.x]-t.origin[t.x],e[1]=n[t.y]-t.origin[t.y],e[2]=n[t.z]-t.origin[t.z],e}function mt(t,n,e=[0,0,0]){return e[t.x]=n[0]+t.origin[t.x],e[t.y]=n[1]+t.origin[t.y],e[t.z]=n[2]+t.origin[t.z],e}var T=[new Float64Array(3),new Float64Array(3),new Float64Array(3),new Float64Array(3)],J=[-1,1,1,-1],K=[-1,-1,1,1],M=new Float64Array(3),L=new Float64Array(3),G=new Float64Array(3),P=(t,n,e)=>(e[0]=t[1]*n[2]-t[2]*n[1],e[1]=t[2]*n[0]-t[0]*n[2],e[2]=t[0]*n[1]-t[1]*n[0],e),I=(t,n)=>t[0]*n[0]+t[1]*n[1]+t[2]*n[2],k=t=>Math.min(1,Math.max(-1,t));function V(t,n,e){if(Math.abs(t[0])<1e-7)return!1;for(let o=0;o<4;o++){let r=T[o];r[0]=-t[0],r[1]=J[o]*n-t[1],r[2]=K[o]*e-t[2];let a=Math.hypot(r[0],r[1],r[2]);r[0]/=a,r[1]/=a,r[2]/=a}return!0}function X(t,n,e,o=R){if(!V(t,e,o)||e<=0)return-Math.PI;let r=t[0]<0?1:-1,a=!0,s=1/0,i=1/0;for(let c=0;c<4;c++){let h=T[c],d=T[c+1&3];P(h,d,M);let u=Math.hypot(M[0],M[1],M[2]);M[0]/=u,M[1]/=u,M[2]/=u;let l=r*I(n,M);l<0&&(a=!1),s=Math.min(s,l);let p=I(n,M);L[0]=n[0]-p*M[0],L[1]=n[1]-p*M[1],L[2]=n[2]-p*M[2];let F=I(P(h,L,G),M)>=0&&I(P(L,d,G),M)>=0?Math.asin(Math.min(1,Math.abs(l))):Math.min(Math.acos(k(I(n,h))),Math.acos(k(I(n,d))));i=Math.min(i,F)}return a?Math.asin(Math.min(1,s)):-i}function tt(t,n,e=q,o=R){let r=Math.abs(t[0]+n/2)-n/2,a=Math.abs(t[1])-e,s=Math.abs(t[2])-o,i=Math.max(r,0),c=Math.max(a,0),h=Math.max(s,0);return Math.hypot(i,c,h)+Math.min(Math.max(r,a,s),0)}var f=new Float64Array(3);function et(t,n,e,o,r){f[0]=e[0]-t[0],f[1]=e[1]-t[1],f[2]=e[2]-t[2];let a=f[0]*f[0]+f[1]*f[1]+f[2]*f[2],s=Math.sqrt(a);f[0]/=s,f[1]/=s,f[2]/=s;let i=n[0]*f[0]+n[1]*f[1]+n[2]*f[2];if(i<=0)return 0;let c=Math.asin(Math.min(1,A/s)),h=X(t,f,o),d=h<=-c?0:D(-c,c,h),u=tt(e,r),l=u>=A?0:1-D(-A,A,u);return Math.max(d,l)*i*Z(a)}var N=[{n:[1,0,0],axis:0,at:"back",span:[1,2]},{n:[0,1,0],axis:1,at:-1,span:[0,2]},{n:[0,-1,0],axis:1,at:1,span:[0,2]},{n:[0,0,1],axis:2,at:-1,span:[0,1]},{n:[0,0,-1],axis:2,at:1,span:[0,1]}],nt=6,S=new Float64Array(3),b=new Float64Array(3),O=new Float64Array(3);function ot(t,n,e=nt){b[0]=t/2,b[1]=q,b[2]=R,O[0]=-t/2;for(let o=0;o<N.length;o++){let r=N[o],[a,s]=r.span,i=2*b[a]/e*(2*b[s]/e);for(let c=0;c<e;c++)for(let h=0;h<e;h++)S[r.axis]=r.at==="back"?-t:r.at*b[r.axis],S[a]=O[a]+b[a]*(2*(c+.5)/e-1),S[s]=O[s]+b[s]*(2*(h+.5)/e-1),n(S,r.n,i)}}var m={L:null,ho:0,depth:0,sum:0,area:0,litArea:0},at=(t,n,e)=>{let o=et(t,n,m.L,m.ho,m.depth);m.sum+=o*e,m.area+=e,o>0&&(m.litArea+=e)};function rt(t,n,e,o={mean:0,share:0}){return m.L=t,m.ho=n,m.depth=e,m.sum=m.area=m.litArea=0,ot(e,at),o.mean=m.sum/m.area,o.share=m.litArea/m.area,o}var xt=(t,n,e)=>rt(t,n,e).mean;function Mt(t,n,e=R){let o=1-D(-A,A,t[0]),r=D(-A,A,Math.min(n-Math.abs(t[1]),e-Math.abs(t[2])));return o*r}var W=[0,0,0],_=[0,0,0];function vt(t,n,e,o,r=[0,0,0]){let a=t.stepCount,s=((e-n)%a+a)%a;s>a/2&&(s-=a);let i=n+s,c=(e%a+a)%a>=a-1,h=0,d=0;c?i>=n?d=1:h=-1:i>=a?h=d=1:i<0&&(h=d=-1);let u=t.seamBlend(e);t.pathAt(e,W,0),t.pathAt(e,_,1);for(let l=0;l<3;l++)r[l]=(1-u)*(W[l]+h*o[l])+u*(_[l]+d*o[l]);return r}var g=64;function gt(){let t=[0,0,0],n=[0,0,0],e=[0,0,0],o=[0,0,0],r=[0,0,0],a=new Float64Array(g+1),s=0,i=0,c=(u,l)=>{let p=1-u,x=p*p*p,F=3*p*p*u,z=3*p*u*u,w=u*u*u;for(let y=0;y<3;y++)l[y]=x*t[y]+F*n[y]+z*e[y]+w*o[y];return l},h=[0,0,0],d=[0,0,0];return{plan(u,l){for(let p=0;p<3;p++)t[p]=u[p];o[0]=v.doorPorch,o[1]=0,o[2]=0,n[0]=v.doorPorch*.17,n[1]=u[1]+v.doorArc,n[2]=u[2],e[0]=v.doorPorch*2,e[1]=0,e[2]=0,r[0]=-l/2,r[1]=0,r[2]=0,c(0,d),a[0]=0;for(let p=1;p<=g;p++)c(p/g,h),a[p]=a[p-1]+Math.hypot(h[0]-d[0],h[1]-d[1],h[2]-d[2]),d[0]=h[0],d[1]=h[1],d[2]=h[2];s=a[g],i=s+Math.hypot(o[0]-r[0],o[1]-r[1],o[2]-r[2])},get length(){return i},get porch(){return i>0?s/i:1},alongTo(u){let l=1;for(;l<=g&&c(l/g,h)[0]<u;)l++;if(l>g)return this.porch;let p=(l-1)/g,x=l/g;for(let w=0;w<30;w++){let y=(p+x)/2;c(y,h)[0]<u?p=y:x=y}let F=x*g,z=Math.min(Math.floor(F),g-1);return(a[z]+(a[z+1]-a[z])*(F-z))/i},at(u,l){let p=Math.min(1,Math.max(0,u))*i;if(p>=s){let z=i>s?(p-s)/(i-s):1;for(let w=0;w<3;w++)l[w]=o[w]+(r[w]-o[w])*z;return l}let x=1;for(;x<g&&a[x]<p;)x++;let F=(x-1+(p-a[x-1])/Math.max(a[x]-a[x-1],1e-12))/g;return c(F,l)}}}function $(t,n){let e=Math.min(1,Math.max(0,t)),o=B.doorLineUp,r=n,a=1-r,s=Math.min(3*r/o,B.doorEnter*a/(1-o));if(e<=o){let c=e/o;return r*(3*c*c-2*c*c*c)+(c*c*c-c*c)*s*o}let i=(e-o)/(1-o);return r+a*(3*i*i-2*i*i*i)+(i*i*i-2*i*i+i)*s*(1-o)}function wt(t,n,e=0){return e<=0?$(t,n):e+(1-e)*$(t,(n-e)/(1-e))}var H=t=>t.toFixed(4),yt=`
// radius ${H(A)} at L. Returns the signed angular distance from u to the opening (exact, for a
float apertureAngle(vec3 p, vec3 u, float ho, float hw) {
if (abs(p.x) < 1.0e-7 || ho <= 0.0) return -3.14159;
vec3 a[4];
a[0] = normalize(vec3(0.0, -ho, -hw) - p); a[1] = normalize(vec3(0.0, ho, -hw) - p);
a[2] = normalize(vec3(0.0, ho, hw) - p); a[3] = normalize(vec3(0.0, -ho, hw) - p);
float side = p.x < 0.0 ? 1.0 : -1.0;
bool within = true;
float inside = 1.0e3, outside = 1.0e3;
for (int i = 0; i < 4; i++) {
vec3 A = a[i], B = a[(i + 1) & 3];
vec3 n = normalize(cross(A, B));
float t = dot(u, n), s = side * t;
if (s < 0.0) within = false;
inside = min(inside, s);
vec3 w = u - t * n;
bool between = dot(cross(A, w), n) >= 0.0 && dot(cross(w, B), n) >= 0.0;
float arc = between ? asin(min(1.0, abs(s))) : min(acos(clamp(dot(u, A), -1.0, 1.0)), acos(clamp(dot(u, B), -1.0, 1.0)));
outside = min(outside, arc);
}
return within ? asin(min(1.0, inside)) : -outside;
}
float cavityDistance(vec3 q, float depth, float hh, float hw) {
vec3 d = abs(q - vec3(-0.5 * depth, 0.0, 0.0)) - vec3(0.5 * depth, hh, hw);
return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0);
}
float lanternFall(float d2) { float r2 = d2 / ${H(Q)}; return 1.0 / (1.0 + r2 * r2 * 4.0 + r2 * 1.5); }
vec3 doorSight(vec3 p, vec3 n, vec3 L, float ho, float hw) {
vec3 toL = L - p;
float d2 = dot(toL, toL), d = sqrt(d2);
vec3 u = toL / d;
return vec3(apertureAngle(p, u, ho, hw), asin(min(1.0, ${H(A)} / d)), max(dot(n, u), 0.0) * lanternFall(d2));
}
float doorCover(float sigma, float alpha) {
return sigma <= -alpha ? 0.0 : smoothstep(-alpha, alpha, sigma);
}
float edgeFactor(vec3 A, vec3 B, vec3 n) {
vec3 c = cross(A, B);
float l = length(c);
return l < 1.0e-9 ? 0.0 : atan(l, dot(A, B)) * dot(n, c) / l;
}
float openingFactor(vec3 p, vec3 n, float ho, float hw) {
if (abs(p.x) < 1.0e-7 || ho <= 0.0) return 0.0;
vec3 a0 = normalize(vec3(0.0, -ho, -hw) - p), a1 = normalize(vec3(0.0, ho, -hw) - p);
vec3 a2 = normalize(vec3(0.0, ho, hw) - p), a3 = normalize(vec3(0.0, -ho, hw) - p);
return abs(edgeFactor(a0, a1, n) + edgeFactor(a1, a2, n) + edgeFactor(a2, a3, n) + edgeFactor(a3, a0, n)) / 6.2831853;
}
`;export{E as a,U as b,st as c,it as d,ct as e,ht as f,D as g,Y as h,Z as i,j,dt as k,ft as l,mt as m,et as n,ot as o,rt as p,xt as q,Mt as r,vt as s,gt as t,wt as u,yt as v};
