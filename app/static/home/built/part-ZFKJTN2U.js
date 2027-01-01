import{b as No,c as Un,d as an,e as _o,f as Ga}from"./part-YODDRM2D.js";import{A as So,B as Do,a as pt,b as fe,c as Po,d as po,e as ot,f as yn,g as Ea,h as Qe,i as Jt,j as Co,k as La,l as Ct,m as _n,n as Hn,o as Fa,p as tn,q as nt,r as Pa,t as Oa,u as Da,v as Ra,x as Ia,y as $a,z as za}from"./part-UTNMMXXR.js";import{a as Ro,b as To,c as Eo,d as on,e as qn,f as Mr,g as Nt,h as Ba,i as Wn,j as Ca,k as Na,l as wn,m as nn,p as _a,r as Ha,s as rn,t as qa,u as Wa,v as Gn}from"./part-QCGFJMPV.js";import{a as ct,b as Qt,c as Oo,d as oe,e as Y,f as ie,g as ke,h as Tt,i as Mt,j as io,k as Ut,l as Le,m as en,n as Te}from"./part-DIMBRA3N.js";import{b as yr,c as wr}from"./part-D5AF5O6L.js";import"./part-AJJ3ULMT.js";async function zi(){let e=document.getElementById("site-data");if(!e)return import("../data.js");try{return JSON.parse(e.textContent)}catch(o){return console.error("site-data is not valid JSON; the scene stays off",o),{person:{name:"",links:[]},works:[]}}}var{person:Ua,works:Bi}=await zi(),Mn=new URLSearchParams(location.search),Ci=64;function Ni(e,o){if(!Number.isFinite(o)||o<1||!e.length)return e;let i=[];for(let r=0;r<o;r++){let l=e[r%e.length],n=Math.floor(r/e.length);i.push(n===0?l:{...l,id:`${l.id}-${n+1}`,title:`${l.title} ${n+1}`})}return i}var br=Math.min(Ci,parseInt(Mn.get("n")??"",10)),eo=Ni(Bi,br);var bn={scaled:Number.isFinite(br)&&br>=1,skipIntro:Mn.get("skipIntro")==="1",noGL:Mn.get("nogl")==="1",slow:Math.max(1,parseFloat(Mn.get("slow")??"")||1),stay:Mn.get("stay")==="1"};var mt=[1/Math.sqrt(3),1/Math.sqrt(3),1/Math.sqrt(3)],qo=[1/Math.SQRT2,0,-1/Math.SQRT2],Wo=[-1/Math.sqrt(6),2/Math.sqrt(6),-1/Math.sqrt(6)],kr=[{a:0,t:2,b:1},{a:1,t:0,b:2},{a:2,t:1,b:0}],to=3,Yt=48,Ar=6,Vn=(e,o)=>[e[0]+o[0],e[1]+o[1],e[2]+o[2]],Va=(e,o)=>[e[0]-o[0],e[1]-o[1],e[2]-o[2]],Ho=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],kn=(e,o,i)=>[e[0]+(o[0]-e[0])*i,e[1]+(o[1]-e[1])*i,e[2]+(o[2]-e[2])*i],sn=e=>[Ho(e,qo),Ho(e,Wo)];function _i(e){let o=Math.floor(e/to),i=e%to;return[0,1,2].map(r=>o+(r<i?1:0))}function Hi(e,o,i,r,l=mt){let n=-1/0,m=1/0;for(let M=0;M<3;M++){let g=o[M]+r[M],w=e[M]-i[M];n=Math.max(n,(w-g)/l[M]),m=Math.min(m,(w+g)/l[M])}return n<=m?[n,m]:null}function Yn(e,o,i,r=[0,0,0]){let l=Math.cos(e),n=Math.sin(e),m=-Math.sin(o)*Math.cos(i),M=Math.sin(i),g=Math.cos(o)*Math.cos(i);for(let w=0;w<3;w++)r[w]=m*(l*qo[w]-n*Wo[w])+M*(n*qo[w]+l*Wo[w])+g*mt[w];return r}function Ya(e,o,i=[0,0]){let r=Math.cos(o),l=Math.sin(o),n=0,m=0,M=0;for(let g=0;g<3;g++)n+=e[g]*(r*qo[g]-l*Wo[g]),m+=e[g]*(l*qo[g]+r*Wo[g]),M+=e[g]*mt[g];return i[0]=Math.atan2(-n,M),i[1]=Math.asin(Math.max(-1,Math.min(1,m))),i}var ja=Math.exp(-Math.PI*Y.tiltZeta/Math.sqrt(1-Y.tiltZeta*Y.tiltZeta)),An=Math.hypot(Y.tiltMax,Y.tiltMax)*(1+ja)/(1-ja);function jn(e,o=[0,0,0]){let{liftReach:i,sinkReach:r}=ct,l=[0,1,2].map(m=>e.center[m]+o[m]+(m===e.tread?(i-r)/2:0)),n=[0,1,2].map(m=>e.half[m]+(m===e.tread?(i+r)/2:0));return{center:l,half:n}}function Ka(e){let{beam:o,span:i,rise:r}=ct,l=Math.max(e,ct.minSteps),n=_i(l),m=t=>i-o+(n[(t+1)%to]-1)*r,M=[[0,0,0]];for(let t=0;t<to;t++){let{a,t:d,b:A}=kr[t],z=M[t].slice();z[a]+=m(t)+o,z[d]+=-(n[t]-1)*r-o/2,z[A]+=o/2,M.push(z)}let g=Va(M[to],M[0]),w=(t,a,d,A)=>{let{a:z,t:E,b:N}=kr[t%to],ee=t>=to?Vn(M[t%to],g):M[t].slice();return ee[z]+=a,ee[E]+=d,ee[N]+=A,ee},v=(t,a,d,A,z)=>{let E=w(t,a,A,-o/2),N=w(t,d,z,o/2);return{center:kn(E,N,.5),half:[(N[0]-E[0])/2,(N[1]-E[1])/2,(N[2]-E[2])/2]}},f=[],b=[];for(let t=0;t<to;t++){let{a,t:d}=kr[t],A=m(t)/n[t],z=[0,0,0,0,0,0],E=z.slice();E[d]=2+t,E[3+a]=1,f.push({...v(t,-o,0,-o,0),side:t,step:-1,station:-1,travel:a,tread:d,joints:E});for(let N=0;N<n[t];N++){let ee=z.slice();ee[a]=1,ee[3+a]=N===n[t]-1?2+(t+1)%to:1;let X=b.length;b.push(f.length),f.push({...v(t,N*A,(N+1)*A,-N*r-o,-N*r),side:t,step:N,station:X<e?X:-1,travel:a,tread:d,joints:ee})}}let S=f.length,h=(t,a)=>{let d=t+a,A=[0,0,0];return d>=S&&(d-=S,A=g),d<0&&(d+=S,A=[-g[0],-g[1],-g[2]]),{index:d,shift:A}};f.forEach((t,a)=>{let d=h(a,-1),A=h(a,1);if(t.step>=0&&f[A.index].step<0){let z=h(A.index,1);A={index:z.index,shift:Vn(A.shift,z.shift)}}t.occluders=[d,A].map(z=>({...z,cross:f[z.index].side!==t.side}))});let T=b.map(t=>{let a=f[t],d=m(a.side)/n[a.side];return{block:t,anchor:w(a.side,(a.step+.5)*d,-a.step*r+ct.hover,0),tread:w(a.side,(a.step+.5)*d,-a.step*r,0)}}),p=[];for(let t=0;t<l;t++){let a=f[b[t]],d=f[b[(t+1)%l]],A=a.side,z=t===l-1,E=T[t].anchor,N=[],ee=-1;if(d.side===A&&!z){let me=T[t+1].anchor;for(let $e=0;$e<=Yt*Ar;$e++)N.push(kn(E,me,$e/(Yt*Ar)));ee=a.tread}else{let me=m(A)/n[A],$e=m((A+1)%to)/n[(A+1)%to],he=Math.min(me/2,ct.cornerInset),Ne=Math.min($e/2,ct.cornerInset),Ve=-(n[A]-1)*r+ct.hover,et=w(A,m(A)-he,Ve,0),Be=w(A+1,Ne,ct.hover,0),Lt=w(A+1,$e/2,ct.hover,0),rt=w(A,m(A)+(o+ct.hover)*.72,Ve,0),no=w(A+1,-(o/2+ct.hover)*.72,ct.hover,0),Rt=[Ae=>kn(E,et,Ae),Ae=>{let tt=1-Ae;return[0,1,2].map(ye=>tt*tt*tt*et[ye]+3*tt*tt*Ae*rt[ye]+3*tt*Ae*Ae*no[ye]+Ae*Ae*Ae*Be[ye])},Ae=>kn(Be,Lt,Ae)],qe=Yt*Ar;Rt.forEach((Ae,tt)=>{for(let ye=tt?1:0;ye<=qe;ye++)N.push(Ae(ye/qe))})}let X=[0];for(let me=1;me<N.length;me++){let $e=sn(N[me-1]),he=sn(N[me]);X.push(X[me-1]+Math.hypot(he[0]-$e[0],he[1]-$e[1]))}let de=[],xe=0;for(let me=0;me<=Yt;me++){let $e=X[X.length-1]*me/Yt;for(;xe<X.length-2&&X[xe+1]<$e;)xe++;let he=X[xe+1]-X[xe]||1;de.push(kn(N[xe],N[xe+1],($e-X[xe])/he))}p.push({points:de,hopAxis:ee,wraps:z,length:X[X.length-1]})}let x=f.filter(t=>t.step<0).map(t=>t.center),s=[0,1,2].map(t=>(x[0][t]+x[1][t]+x[2][t])/3),c=Ho(x[0],mt)+Ho(g,mt)/2;s=Vn(s,mt.map(t=>t*(c-Ho(s,mt))));let u=sn(s),L=new Float32Array(l*Yt+1),I=new Float32Array(l*Yt+1),_=0;for(let t=0;t<l;t++)for(let a=0;a<Yt+(t===l-1?1:0);a++){let d=sn(p[t].points[a]),A=d[0]-u[0],z=d[1]-u[1],E=Math.atan2(z,A),N=t*Yt+a;if(N>0){for(;E-_>Math.PI;)E-=2*Math.PI;for(;E-_<-Math.PI;)E+=2*Math.PI}L[N]=E,I[N]=Math.hypot(A,z),_=E}let H=L[L.length-1]-L[0],O=0;for(let t of f)for(let a=0;a<8;a++){let d=[0,1,2].map(z=>t.center[z]+t.half[z]*(a>>z&1?1:-1)),A=sn(d);O=Math.max(O,Math.hypot(A[0]-u[0],A[1]-u[1]))}let y=1/0,D=0;for(let t=0;t<l;t++){let a=I[t*Yt];y=Math.min(y,a),D=Math.max(D,a)}let G=[];for(let t of f)for(let a=0;a<8;a++){let d=sn([0,1,2].map(A=>t.center[A]+t.half[A]*(a>>A&1?1:-1)));G.push(d[0]-u[0],d[1]-u[1])}let $=0;for(let t=0;t<L.length;t++){let a=-Math.cos(L[t]),d=-Math.sin(L[t]),A=-1/0;for(let z=0;z<G.length;z+=2)A=Math.max(A,G[z]*a+G[z+1]*d);$=Math.max($,I[t]+A)}let q=[0,0,0];function B(t,a=q,d){let A=(t%l+l)%l,z=Math.min(Math.floor(A),l-1),E=p[z],N=(A-z)*Yt,ee=Math.min(Math.floor(N),Yt-1),X=N-ee,de=E.points[ee],xe=E.points[ee+1];a[0]=de[0]+(xe[0]-de[0])*X,a[1]=de[1]+(xe[1]-de[1])*X,a[2]=de[2]+(xe[2]-de[2])*X,E.hopAxis>=0&&(a[E.hopAxis]+=ct.hop*Math.sin(Math.PI*(A-z)));let me=d===void 0?A-z>=.5:d===1;return E.wraps&&me&&(a[0]-=g[0],a[1]-=g[1],a[2]-=g[2]),a}function K(t){let d=(t%l+l)%l-(l-1);if(d<0)return 0;let A=Math.min(1,Math.max(0,(d-.5)/Y.seamFade+.5));return A*A*(3-2*A)}let U=(t,a)=>d=>{let A=Math.floor(d/l),z=(d-A*l)*Yt,E=Math.min(Math.floor(z),t.length-2);return t[E]+(t[E+1]-t[E])*(z-E)+A*a},Z=Math.tan(An),F=(t,a)=>{let d=Math.abs(Ho(Va(a.center,t.center),mt))+Ho(Vn(t.half,a.half),mt);return Hi(t.center,t.half.map(A=>A+Z*d),a.center,a.half)!==null},R=[],V=[];f.forEach((t,a)=>{t.side===2&&t.step>=0?R.push(a):t.side===0&&V.push(a)});let J=V.filter(t=>R.some(a=>F(jn(f[t]),jn(f[a])))),te=R.filter(t=>V.some(a=>F(jn(f[a]),jn(f[t])))),re=[0,1,2].map(t=>{let a=f.filter(d=>d.side===t);return[0,1,2].map(d=>a.reduce((A,z)=>A+z.center[d],0)/a.length)});return{blocks:f,stations:T,stepCount:l,stationCount:e,counts:n,gap:g,pivot:s,radius:O,rhoMin:y,rhoMax:D,reach:$,pathAt:B,seamBlend:K,thetaAt:U(L,H),rhoAt:U(I,0),phantomSources:J,seamBlocks:te,sideCentre:re}}var Kn=1e-5,qi=Math.SQRT1_2;function Sr(e){let{blocks:o}=e,i=o.length,r=o.map(w=>w.travel),l=o.map(w=>w.side),n=[0,0,0];l.forEach(w=>{n[w]++});let m=[0,1,2].map(w=>l.indexOf(w)),M=[0,0,0],g=[0,0,0];return{n:i,axis:r,side:l,perSide:n,place:o.map((w,v)=>n[l[v]]>1?(v-m[l[v]])/(n[l[v]]-1):0),level(w){g[0]=g[1]=g[2]=0;for(let f=0;f<i;f++)g[l[f]]+=w[f];let v=Math.max(g[0],g[1],g[2]);for(let f=0;f<i;f++)w[f]+=(v-g[l[f]])/n[l[f]];return v},lay(w,v){M[0]=M[1]=M[2]=0;for(let f=0;f<i;f++)v[f*3]=M[0],v[f*3+1]=M[1],v[f*3+2]=M[2],M[r[f]]+=w[f];return v},hold(w,v){let f=e.stepCount,b=(w%f+f)%f,S=Math.min(Math.floor(b),f-1),h=b-S,T=h*h*(3-2*h),p=e.stations[S].block*3,x=e.stations[(S+1)%f].block*3;for(let s=0;s<3;s++)M[s]=v[p+s]+(v[x+s]-v[p+s])*T;for(let s=0;s<i;s++)v[s*3]-=M[0],v[s*3+1]-=M[1],v[s*3+2]-=M[2];return v}}}function Tr(e,o,i,r,l){let n=Math.hypot(e,o,i),m=n<1e-9?.5:Math.sin(n/2)/n;r[l]=e*m,r[l+1]=o*m,r[l+2]=i*m,r[l+3]=Math.cos(n/2)}function Go(e,o,i){let r=e[o],l=e[o+1],n=e[o+2],m=e[o+3];return i[0]=1-2*(l*l+n*n),i[1]=2*(r*l-m*n),i[2]=2*(r*n+m*l),i[3]=2*(r*l+m*n),i[4]=1-2*(r*r+n*n),i[5]=2*(l*n-m*r),i[6]=2*(r*n-m*l),i[7]=2*(l*n+m*r),i[8]=1-2*(r*r+l*l),i}var Xn=(e,o)=>{let i=Math.sin(e*127.1+o*311.7)*43758.5453;return i-Math.floor(i)};function Xa(e){let o=Sr(e),{n:i}=o,r=new Float64Array(i),l=new Float64Array(i),n=new Float64Array(i),m=new Float64Array(i),M=new Float64Array(i*3),g=new Float64Array(i*3),w=new Float32Array(i*3),v=Array.from({length:i},(s,c)=>Y.splayTurnOmega*(.8+.4*Xn(c,1))),f=Array.from({length:i},(s,c)=>[Xn(c,2)-.5,Xn(c,3)-.5,Xn(c,4)-.5]),b=0,S=1e3,h=!1,T=!0,p={chain:o,offset:new Float32Array(i*3),velocity:new Float32Array(i*3),twist:new Float32Array(i*4),gaps:new Float32Array(i),active:!1,contacts:[],force:new Float32Array(i),get resting(){return T},get shut(){return!p.active},get energy(){return b},push(s,c){S=0,b=Math.min(1,b+Math.hypot(s,c)*Y.splayGain)},breathe(s){b=Math.max(b,s),S=0},release(){b=0,S=1e3},step(s,c){if(p.contacts.length=0,c.calm)b=0,r.fill(0),l.fill(0),M.fill(0),g.fill(0),h=!1;else if(c.sample){for(let I=0;I<i;I++){let _=c.sample.gaps[I];r[I]>Kn&&_<=Kn&&(p.contacts.push(I),p.force[I]=1),r[I]=_,l[I]=0}M.set(c.sample.turn),g.fill(0)}else{S+=s;let I=Math.min(1,c.roll/Y.splayRollFull)*Y.splayRoll;b*=Math.exp(-s/Y.splayHold);let _=Math.max(S>Y.splayRest?0:b,I>.05?I:0),H=_>.02;if(H){for(let O=0;O<i;O++){let y=Math.max(c.near(O),c.near((O+1)%i));n[O]=Y.splayGap*_*(Y.splayFar+(1-Y.splayFar)*y)}o.level(n)}else if(h){for(let O=0;O<i;O++)m[O]=(1-o.place[O])*Y.splayCascade;b=0}h=H;for(let O=0;O<i;O++)if(H||(m[O]-=s),H||m[O]>0){let y=H?n[O]:r[O],D=Y.splayOmega,G=(y-r[O])*D*D-2*Y.splayZeta*D*l[O];l[O]+=G*s,r[O]+=l[O]*s,r[O]<0&&(r[O]=0,l[O]=Math.max(0,l[O]))}else if(r[O]>0){if(l[O]>0&&(l[O]*=Math.exp(-s*30)),l[O]-=Y.splayPull*s,r[O]+=l[O]*s,r[O]<=0){let y=Math.min(1,-l[O]/Math.sqrt(2*Y.splayPull*Y.splayGap));y>.2&&(p.contacts.push(O),p.force[O]=y),r[O]=0,l[O]=0}}else l[O]=0;for(let O=0;O<i;O++){let y=Math.min(r[O],r[(O+i-1)%i],r[(O+1)%i],r[(O+i-2)%i])*Y.splayTurn;H?c.toward(O,x):x[0]=x[1]=x[2]=0;let D=v[O],G=0;for(let q=0;q<3;q++){let B=O*3+q,K=(x[q]+f[O][q]*Y.splayAskew)*y;g[B]+=((K-M[B])*D*D-2*Y.splayTurnZeta*D*g[B])*s,M[B]+=g[B]*s,G=Math.max(G,0)+M[B]*M[B]}G=Math.sqrt(G);let $=O===c.still?0:y;if(G>$)for(let q=0;q<3;q++)M[O*3+q]*=$/G,g[O*3+q]*=$/G}}let u=!1;for(let I=0;I<i;I++)(r[I]>Kn||Math.abs(l[I])>Kn)&&(u=!0);if(c.sample&&(u=!0),u||(r.fill(0),l.fill(0),M.fill(0),g.fill(0)),w.set(p.offset),o.lay(r,p.offset),o.hold(c.at,p.offset),c.sample)for(let I=0;I<i*3;I++)p.offset[I]+=c.sample.offset[I];for(let I=0;I<i;I++)Tr(M[I*3],M[I*3+1],M[I*3+2],p.twist,I*4),p.gaps[I]=r[I];u||p.offset.fill(0);let L=u||p.active;for(let I=0;I<i*3;I++)p.velocity[I]=L&&s>0?(p.offset[I]-w[I])/s:0;return p.active=u,T=!u&&b<.02&&!h,T&&(b=0),p}},x=[0,0,0];for(let s=0;s<i;s++)p.twist[s*4+3]=1;return p.maxTurn=s=>Math.min(p.gaps[s],p.gaps[(s+i-1)%i])*To(qi,0,1),p}var Wi=1e-12,Za=1e-12,Et=new Float64Array(3),Vt=[new Float64Array(3),new Float64Array(3),new Float64Array(3)];function Ja(e,o,i,r,l,n,m,M=!1){let g=-1/0,w=1/0;for(let f=0;f<3;f++)Vt[f][0]=l[f],Vt[f][1]=l[3+f],Vt[f][2]=l[6+f];let v=M?3:15;for(let f=0;f<v;f++){if(f<3)Et[0]=f===0?1:0,Et[1]=f===1?1:0,Et[2]=f===2?1:0;else if(f<6){let u=Vt[f-3];Et[0]=u[0],Et[1]=u[1],Et[2]=u[2]}else{let u=Math.floor((f-6)/3),L=Vt[(f-6)%3];if(Et[0]=u===0?0:u===1?L[2]:-L[1],Et[1]=u===0?-L[2]:u===1?0:L[0],Et[2]=u===0?L[1]:u===1?-L[0]:0,Et[0]*Et[0]+Et[1]*Et[1]+Et[2]*Et[2]<Za*Za)continue}let b=Et[0],S=Et[1],h=Et[2],T=o[0]*Math.abs(b)+o[1]*Math.abs(S)+o[2]*Math.abs(h)+r[0]*Math.abs(b*Vt[0][0]+S*Vt[0][1]+h*Vt[0][2])+r[1]*Math.abs(b*Vt[1][0]+S*Vt[1][1]+h*Vt[1][2])+r[2]*Math.abs(b*Vt[2][0]+S*Vt[2][1]+h*Vt[2][2]),p=b*(i[0]-e[0])+S*(i[1]-e[1])+h*(i[2]-e[2]),x=b*n[0]+S*n[1]+h*n[2];if(Math.abs(x)<=Wi*Math.hypot(b,S,h)){if(Math.abs(p)>T){g=1/0,w=-1/0;break}continue}let s=(p-T)/x,c=(p+T)/x;if(x<0){let u=s;s=c,c=u}s>g&&(g=s),c<w&&(w=c)}return m[0]=g,m[1]=w,m}var Lo=new Float64Array(2);function Er(e,o,i){if(Math.abs(o)<1e-9)return Math.abs(e)<=i;let r=(-i-e)/o,l=(i-e)/o;if(r>l){let n=r;r=l,l=n}return r>Lo[0]&&(Lo[0]=r),l<Lo[1]&&(Lo[1]=l),!0}function Qa(e,o,i,r,l,n,m,M,g,w){return Lo[0]=-1/0,Lo[1]=1/0,!Er(e-m,r,w[0])||!Er(o-M,l,w[1])||!Er(i-g,n,w[2])?-1:Lo[1]>Math.max(Lo[0],1e-4)?Math.max(Lo[0],0):-1}var es=(e,o)=>e<=o?o:2*o-e;function ts(e){let{blocks:o,gap:i,phantomSources:r,seamBlocks:l,sideCentre:n}=e,m=Math.hypot(i[0],i[1],i[2]),M=new Float64Array([1,0,0,0,1,0,0,0,1]),g=[0,0,0],w=new Float32Array(o.length*3),v=o.length-1,f=new Float64Array(3),b=new Float64Array(3),S=new Float64Array(3),h=new Float64Array(2),T=new Float64Array(9),p=new Float64Array(3),x=new Float64Array(3),s=new Float64Array(3),c=new Float64Array(9),u=new Float64Array(9),L=new Float64Array(9),I=new Float64Array(9),_=new Float64Array(3),H=new Float64Array(3),O=new Float64Array(3),y={valid:!1,view:new Float64Array(3),lift:new Float64Array(o.length)},D=K=>{for(let U=0;U<r.length;U++)if(K[r[U]]!==y.lift[r[U]])return!1;for(let U=0;U<l.length;U++)if(K[l[U]]!==y.lift[l[U]])return!1;return!0};function G(K,U,Z,F,R,V){let J=V;for(let te=0;te<r.length;te++){let re=r[te],t=o[re];f[0]=t.center[0],f[1]=t.center[1],f[2]=t.center[2],f[t.tread]+=R[re];for(let a=0;a<l.length;a++){let d=l[a],A=o[d];S[0]=A.center[0],S[1]=A.center[1],S[2]=A.center[2],S[A.tread]+=R[d];for(let E=0;E<3;E++)b[E]=K[3*E]*S[0]+K[3*E+1]*S[1]+K[3*E+2]*S[2]+U[E];Ja(f,t.half,b,A.half,K,Z,h,F);let z=es(h[0],h[1]);z>J&&(J=z)}}return J}function $(K,U,Z,F,R,V){let J=R;for(let te=0;te<r.length;te++){let re=r[te],t=o[re];if(!(B.away[re]>0)){for(let a=0;a<3;a++)f[a]=t.center[a]+V.offset[re*3+a];f[t.tread]+=F[re],Go(V.twist,re*4,c);for(let a=0;a<3;a++)_[a]=c[a]*Z[0]+c[3+a]*Z[1]+c[6+a]*Z[2];for(let a=0;a<l.length;a++){let d=l[a],A=o[d];if(B.away[d]>0)continue;for(let E=0;E<3;E++)S[E]=A.center[E]+V.offset[d*3+E];S[A.tread]+=F[d],Go(V.twist,d*4,u);for(let E=0;E<3;E++)H[E]=K[3*E]*S[0]+K[3*E+1]*S[1]+K[3*E+2]*S[2]+U[E]-f[E];for(let E=0;E<3;E++)for(let N=0;N<3;N++)I[3*E+N]=K[3*E]*u[N]+K[3*E+1]*u[3+N]+K[3*E+2]*u[6+N];for(let E=0;E<3;E++){b[E]=c[E]*H[0]+c[3+E]*H[1]+c[6+E]*H[2];for(let N=0;N<3;N++)L[3*E+N]=c[E]*I[N]+c[3+E]*I[3+N]+c[6+E]*I[6+N]}Ja(O,t.half,b,A.half,L,_,h,!1);let z=es(h[0],h[1]);z>J&&(J=z)}}}return J}function q(K,U,Z,F,R,V,J,te,re,t){for(let a=0;a<r.length;a++){let d=r[a],A=o[d],z=te[d],E=d*3;if(B.away[d]>0)continue;let N=Qa(U-t[E],Z-t[E+1],F-t[E+2],R,V,J,A.center[0]-R*re+(A.tread===0?z:0),A.center[1]-V*re+(A.tread===1?z:0),A.center[2]-J*re+(A.tread===2?z:0),A.half);if(N>=0&&N<=K+1e-6)return!0}return!1}let B={phantoms:r,view:mt.slice(),offset:m,restOffset:m,rot:M.slice(),origin:i.map(K=>-K),dir:mt.slice(),carry:i.slice(),tear:0,away:new Float32Array(o.length),version:0,pick(K,U,Z,F,R,V,J,te,re=w){let t=-1,a=1/0;for(let d=0;d<o.length;d++){let A=o[d],z=J[d],E=d*3;if(B.away[d]>0)continue;let N=Qa(K-re[E],U-re[E+1],Z-re[E+2],F,R,V,A.center[0]+(A.tread===0?z:0),A.center[1]+(A.tread===1?z:0),A.center[2]+(A.tread===2?z:0),A.half);N<0||N>=a||A.side===2&&A.step>=0&&q(N,K,U,Z,F,R,V,J,te,re)||(t=d,a=N)}return t},solve(K,U,Z,F=null){let R=!!F&&F.active,V=!U&&!R&&y.valid&&D(Z);if(V&&K[0]===y.view[0]&&K[1]===y.view[1]&&K[2]===y.view[2])return B;B.version++,B.view[0]=K[0],B.view[1]=K[1],B.view[2]=K[2];let J=F?F.chain?.length?F.chain:F.offset:null,te=i[0]*K[0]+i[1]*K[1]+i[2]*K[2];if(R){for(let A=0;A<3;A++)s[A]=J[v*3+A]-J[A];let d=Math.max(s[2],Math.min(s[0],s[1]));te+=s[0]*K[0]+s[1]*K[1]+d*K[2]}let re=!0;if(!U)T.set(M),p[0]=p[1]=p[2]=0,x[0]=K[0],x[1]=K[1],x[2]=K[2];else{let d=U.sideRot[0],A=U.sideRot[2],z=n[0],E=n[2],N=U.sideOff[0],ee=U.sideOff[2];for(let X=0;X<3;X++){for(let de=0;de<3;de++)T[3*X+de]=d[X]*A[de]+d[3+X]*A[3+de]+d[6+X]*A[6+de];s[X]=E[X]-(A[3*X]*E[0]+A[3*X+1]*E[1]+A[3*X+2]*E[2])+ee[X]-z[X]-N[X]}for(let X=0;X<3;X++)p[X]=d[X]*s[0]+d[3+X]*s[1]+d[6+X]*s[2]+z[X],x[X]=d[X]*K[0]+d[3+X]*K[1]+d[6+X]*K[2];re=!1}let t=R?$(T,p,x,Z,te,F):G(T,p,x,re,Z,te);if(B.offset=t,U?B.restOffset=m:V||(B.restOffset=G(M,g,mt,!0,Z,m)),y.valid=!U&&!R,y.valid){y.view[0]=K[0],y.view[1]=K[1],y.view[2]=K[2];for(let d=0;d<r.length;d++)y.lift[r[d]]=Z[r[d]];for(let d=0;d<l.length;d++)y.lift[l[d]]=Z[l[d]]}B.rot.set(T);for(let d=0;d<3;d++)B.dir[d]=x[d],B.origin[d]=p[d]-t*x[d],B.carry[d]=t*x[d]-p[d],s[d]=B.carry[d]-i[d],R&&(s[d]+=J[d]-J[v*3+d]);let a=s[0]*K[0]+s[1]*K[1]+s[2]*K[2];return B.tear=Math.hypot(s[0]-a*K[0],s[1]-a*K[1],s[2]-a*K[2]),B}};return B}var Sn=23.80952380952381,Gi=1e3/60,Ui=3,Vi=110,Lr=240,ji=3,Fr=2,os=6,Yi=2,Ki=.8,ns=.5,Tn=1,rs=.75,Xi=1e3/28,as=1e3/52,Zi=.88,Ji=4e3,Qi=.5,el=2*Sn,Pr=60,ss="tribar:pace",is=e=>{try{let[o,i,r]=(sessionStorage.getItem(ss)||"").split(" ");return o===e&&i>0?{moving:+i,still:+r||0}:null}catch{return null}};function ls(e,o,i,r=i){let l=is(e);if(l)return{moving:Math.min(i,l.moving),still:Math.min(i,l.still||r)};let n="";try{n=String(o.getParameter(o.RENDERER));let M=/^webkit webgl$/i.test(n)&&o.getExtension("WEBGL_debug_renderer_info");M&&(n=String(o.getParameter(M.UNMASKED_RENDERER_WEBGL)))}catch{}let m=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(n)?Tn:Math.min(i,r);return{moving:m,still:m}}function cs(e){let o=null,i=0,r=()=>(o&&(e.isContextLost()||e.getSyncParameter(o,e.SYNC_STATUS)===e.SIGNALED)&&(e.deleteSync(o),o=null),!o);return{time(l){if(o||!(o=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0)))return;e.flush();let n=i=performance.now(),m=()=>{i===n&&(r()?l(performance.now()-n):setTimeout(m,3))};setTimeout(m,3)},forget(){o=null,i=0}}}function us({start:e,of:o="",most:i=0}){let r=[],{moving:l,still:n}=e;n<l&&(n=l);let m=0,M=0,g=os,w=0,v=0,f=0,b=0,S=-1,h=null,T=!1,p=0,x=i,s=!!is(o),c=!1,u=0,L=0,I=0,_=0,H=0,O=0,y=()=>{try{sessionStorage.setItem(ss,`${o} ${l} ${n}`)}catch{}},D=q=>{l=q,q>n&&(n=q)},G=(q,B)=>{h=B,g=Yi,w=v=f=p=H=0,S=-1,r.length=0,m=0,D(q)},$=q=>{let B=q>Xi&&l<=Tn?rs:Math.min(l,Tn);return Math.max(B,l*Math.min(Ki,Math.max(ns,Math.sqrt(Gi/q))))};return{get moving(){return l},get still(){return n},get breath(){return Math.min(L,Pr)/Qi},get asks(){return!T&&(I<8||++_%40===0)},drawn(q){q<=Sn?(I++,S=0):(I=0,S++)},frame(q){if(T)return;if(q>Sn?(b=v++?Math.min(b,q):q,f+=q):v=f=0,v>=Ui&&f>Vi&&S>=2&&!h){let F=$(b);if(F<l){x=c?x:l,c=!0,G(F,null),y();return}}if(g>0){g--,M+=q,M>=Lr&&(g=0);return}if(M=0,r.push(q),m+=q,r.length<ji||m<Lr)return;let B=r.sort((F,R)=>F-R)[r.length>>1],K=m,U=l;if(r.length=0,m=0,h){let{typical:F,dpr:R,still:V,up:J}=h;if(h=null,J&&B>(J===!0?Sn:J)){T=!0,D(R),n=V,y();return}if(J){y();return}if(B>F*Zi){T=!0,D(R);return}y()}if(B<=Sn){if(w=0,p+=c||B<=as?K:0,!s&&p>Ji&&x){s=!0;let F=x;x=0,G(F,{dpr:U,still:n,up:c?!0:Math.max(as,B*1.15)})}return}if(p=0,w+=K>=Lr*Fr?Fr:1,w<Fr)return;let Z=$(B);if(Z>=U){w=0,T=U<=rs;return}x=c?x:U,c=!0,G(Z,{typical:B,dpr:U})},get rests(){return!T&&(H<6||H++%60===0)},rested(q){if(T||(H<6&&H++,L=L?L+(q-L)*.5:q,u=q>Pr?u+1:0,O=q>el?O+1:0,O>=3&&!c&&!h&&l===n&&l>Tn&&(x=l,c=!0,l=$(q),y()),u<3))return;let B=Math.max(Math.min(n,Tn),n*Math.max(ns,Math.sqrt(.75*Pr/q)));u=0,!(B>=n)&&(n=B,l=Math.min(l,n),L=H=0,y())},fix(q){T=!0,l=n=q,L=0},rest(){r.length=0,m=0,g=os,w=v=f=p=0,S=-1}}}var oo=(()=>{try{return matchMedia("(pointer: coarse)").matches}catch{return!1}})();var Or=200,tl={alpha:!0,depth:!0,stencil:!!nt.body,antialias:!/[?&]antialias=0(&|$)/.test(location.search),premultipliedAlpha:!0,preserveDrawingBuffer:!1},Dr="tribar:refused";async function fs(e){let o=en.contextWaits;try{sessionStorage.getItem(Dr)&&(o=[])}catch{}for(let i=0;;i++){let r=null;try{r=e.getContext("webgl2",{...tl,powerPreference:i===0?"high-performance":"default"})}catch{}if(r&&!r.isContextLost()){try{sessionStorage.removeItem(Dr)}catch{}return r}if(i>=o.length)break;await new Promise(l=>{setTimeout(l,o[i]*1e3)})}try{sessionStorage.setItem(Dr,"1")}catch{}return null}function ds(e,o,i,{onContextLost:r,onContextRestored:l}={}){let n=Fa(e,o,{lost:()=>r?.(),restored:()=>l?.()}),m=new Ea({near:1,far:Or*2,distance:Or}),M=[],g={position:new fe,quaternion:new po,matrix:new yn,update(){this.matrix.compose(this.position,this.quaternion)}},w={width:1,height:1,dpr:1,ppu:1,portrait:!1,low:!1,restAngle:Math.PI,restPx:{x:0,y:0},rest:{x:0,y:0},dir:{x:-1,y:0},capReach:1/0,railEdge:1/0},v=new ot,f=new po,b=new po,S=new fe,h=new fe,T=new fe,p=new fe,x=new fe,s=mt.slice(),c=i.pivot,u=ls(nt.name,o,Tt.maxDpr,oo?Tt.liteDpr:Tt.maxDpr),L=u.moving;function I(){let{width:R,height:V,dpr:J}=w;(e.width!==Math.floor(R*J)||e.height!==Math.floor(V*J))&&n.resize(R,V,J)}function _(R=0,V=0,J=0){let te=e.clientWidth||window.innerWidth,re=e.clientHeight||window.innerHeight,t=Math.min(window.devicePixelRatio||1,L),a=te/re<Tt.portraitBelow,d=!a&&re<Tt.low.heightBelow&&te<Tt.low.widthBelow,A=i.radius+Tt.roamPad,z,E,N;if(a){let ee=Tt.tall,X=Math.max(ee.topMin,V+ee.topGap),de=Math.max(ee.below,R),xe=i.reach+Tt.roamPad,me=(te-2*ee.side)/(2*A);z=Math.max(me/4,Math.min(me*ee.bleed,ee.rise*(re-X-de)/xe));let $e=Math.max(0,re-X-de-xe*z);E=Math.round(te/2),N=Math.round(Math.min(re-de,X+$e*ee.slack+xe*z)),w.restAngle=ee.restAngle}else if(d){let ee=Tt.low;E=Math.round(Math.max(te*ee.restX,ee.restMinX)+Math.max(0,J-ee.margin)),N=Math.round(re/2),z=Math.min(re*ee.bleed/(2*A),(te-ee.right-E)/(i.rhoMax+A)),w.restAngle=Tt.wide.restAngle,w.capReach=w.railEdge=1/0}else{let ee=Tt.wide;E=Math.round(Math.max(te*ee.restX,te<ee.narrowBelow?ee.restMinXNarrow:ee.restMinX)),N=Math.round((ee.top+re-ee.bottom)/2),z=Math.min((re-ee.top-ee.bottom)/(2*A),(te-ee.right-E)/(i.rhoMax+A)),w.restAngle=ee.restAngle,w.capReach=ee.capReach,w.railEdge=E+(i.rhoMax+i.radius)*z+ee.railReach}return Object.assign(w,{width:te,height:re,dpr:t,ppu:z,portrait:a,low:d}),w.restPx.x=E,w.restPx.y=N,w.rest.x=(E-te/2)/z,w.rest.y=(re/2-N)/z,w.dir.x=Math.cos(w.restAngle),w.dir.y=Math.sin(w.restAngle),I(),m.left=-te/(2*z),m.right=te/(2*z),m.top=re/(2*z),m.bottom=-re/(2*z),m.update(),w}function H(R,V,J,te,re,t,a){let d=w.restAngle-i.thetaAt(R)+V;Yn(d,J,te,s);let A=Math.cos(d),z=Math.sin(d),E=qo,N=Wo,ee=mt;v.set(A*E[0]-z*N[0],A*E[1]-z*N[1],A*E[2]-z*N[2],z*E[0]+A*N[0],z*E[1]+A*N[1],z*E[2]+A*N[2],ee[0],ee[1],ee[2]);let X=i.rhoAt(R);x.set(w.rest.x-X*w.dir.x+re,w.rest.y-X*w.dir.y+t,0),f.setFromEuler(te,J,0),b.copy(f).invert(),g.quaternion.copy(f),g.position.copy(x),a&&(O(a,T),p.copy(T).applyQuaternion(f),g.position.add(T).sub(p)),g.update()}function O(R,V){return V.set(R[0]-c[0],R[1]-c[1],R[2]-c[2]).applyMatrix3(v)}let y=R=>R>=w.width/2+x.x*w.ppu?1:-1;function D(R,V){return V.copy(R).applyQuaternion(f).add(g.position)}function G(R,V){return V.x=w.width/2+R.x*w.ppu,V.y=w.height/2-R.y*w.ppu,V}let $=new ot,q=new fe(...c);function B(R,V,J,te,re){return $.copy(v).transpose(),te.set((R-w.width/2)/w.ppu,(w.height/2-V)/w.ppu,Or),re.set(0,0,-1),J?(te.sub(g.position).applyQuaternion(b),re.applyQuaternion(b)):te.sub(x),te.applyMatrix3($).add(q),re.applyMatrix3($)}function K(R,V,J,te,re=!1,t=void 0){if(F.flights?.airborne){B(R,V,!0,S,h);let a=F.flights.pick(S.toArray(),h.toArray());if(a>=0)return a}return B(R,V,re,S,h),te.pick(S.x,S.y,S.z,h.x,h.y,h.z,J,re?te.offset:te.restOffset,re?t:void 0)}let U=!1;function Z(){U=!0;let R=[];M.forEach(V=>{V.visible||(V.visible=!0,R.push(()=>{V.visible=!1})),V.geometry.instances===0&&(V.geometry.instances=1,R.push(()=>{V.geometry.instances=0}))}),R.length&&n.render(M,{camera:m}),R.forEach(V=>V())}let F={flights:null,gpu:n,gl:o,canvas:e,draws:M,camera:m,rig:g,base:x,layout:w,stageRot:v,view:s,add(...R){M.push(...R)},addToRig(...R){for(let V of R)V.model=g.matrix;M.push(...R)},resize:_,setPose:H,structToStage:O,stageToWorld:D,worldToPx:G,pick:K,sight:B,turnAt:y,get tilted(){return Math.abs(f.x)+Math.abs(f.y)>.5/(i.radius*w.ppu)},depthPerBeam:1/(m.far-m.near),setZoom(R){m.zoom!==R&&(m.zoom=R,m.update())},mistRadii(R){return R.set(oe.mistInner*i.radius,oe.mistOuter*i.radius,oe.mistFloor)},project(R,V){return G(D(O(R,S),h),V)},aside:null,render(){U||Z(),F.aside?.paint(n),n.render(M,{camera:m})},first:u,get reserved(){let R=Math.min(Tt.maxDpr,window.devicePixelRatio||1);return u.moving>1&&u.moving<R?R:0},sharpen(R){L=R;let V=Math.min(window.devicePixelRatio||1,R);return V===w.dpr?!1:(w.dpr=V,I(),!0)},ahead(...R){n.compile(R)},warm(R){return Promise.race([n.compile([...M,...F.aside?.painted??[]]).catch(()=>{}),new Promise(V=>{setTimeout(V,R*1e3)})])},loseContext(){n.lose()},restoreContext(){n.restore()},dispose(){n.dispose()}};return F}var mo=`
vec3 toSRGB(vec3 c) {
c = max(c, 0.0);
return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
float hash12(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
float grain(vec2 frag, float time, float amount) {
float t = floor(time * 24.0);
float a = hash12(frag + t * 17.13), b = hash12(frag * 1.37 + 91.7 + t * 5.71);
return (a + b - 1.0) * amount;
}
`;function hs(e,o){let i=e.blocks.map(g=>o[g.station]?.id??null),{data:r,width:l,height:n}=Ga(i),m=new Co({data:r,width:l,height:n,format:"r8"}),M={uGlyphs:{value:m},uGlyphTurn:{value:0},...nt.uniforms};return nt.paint&&(M.uPaint={value:ol(e.blocks,i,r,l)}),{uniforms:M,dispose:()=>{m.dispose(),M.uPaint?.value.dispose()}}}function ol(e,o,i,r){let l=g=>(w,v)=>{let f=Math.floor((w/Un+.5)*No),b=Math.floor((v/Un+.5)*No);return f<0||b<0||f>=No||b>=No?an:(128-i[(Math.floor(g/_o)*No+b)*r+g%_o*No+f])*an/127},{data:n,width:m,height:M}=nt.paint(e.map((g,w)=>({index:w,id:o[w],side:g.side,step:g.step,mark:l(w),half:[g.half[g.travel],g.half[g.tread],g.half[3-g.travel-g.tread]]})));return new Co({data:n,width:m,height:M,format:"srgb8"})}var Zn=.72,En=e=>`
uniform sampler2D uGlyphs;
uniform float uGlyphTurn;
float glyphFit(vec3 ext, vec3 travel) { return min(1.0, 2.0 * dot(ext, travel)); }
vec2 glyphPlace(vec3 box, vec3 travel, vec3 up) {
vec2 p = vec2(dot(box, travel), -dot(box, 1.0 - travel - up));
return mix(p, vec2(p.y, -p.x), uGlyphTurn);
}
float glyphAt(float block, vec2 place, float fit) {
const float FAR = ${(an*Zn/24).toFixed(5)};
vec2 q = place / (fit * ${(Zn*Un/24).toFixed(5)}) + 0.5;
if (q.x <= 0.01 || q.y <= 0.01 || q.x >= 0.99 || q.y >= 0.99) return FAR * fit;
float i = floor(block + 0.5);
q = (q + vec2(mod(i, ${_o.toFixed(1)}), floor(i / ${_o.toFixed(1)}))) / vec2(${_o.toFixed(1)}, ${Math.ceil(e/_o).toFixed(1)});
return (0.50196 - textureLod(uGlyphs, q, 0.0).r) * ${(255/127).toFixed(5)} * FAR * fit;
}
vec2 glyphSlope(float block, vec2 place, float fit) {
const float e = 0.014;
vec2 g = vec2(glyphAt(block, place + vec2(e, 0.0), fit) - glyphAt(block, place - vec2(e, 0.0), fit),
glyphAt(block, place + vec2(0.0, e), fit) - glyphAt(block, place - vec2(0.0, e), fit)) / (2.0 * e);
g = mix(g, vec2(-g.y, g.x), uGlyphTurn);
return vec2(g.x, -g.y);
}
`;var Rr=e=>Math.abs(e)<1e-6?1e-6:e,ln=(oe.doorHeight/2).toFixed(4),lo=(oe.doorWidth/2).toFixed(4),Io=Ba.toFixed(4),ps=oe.doorKeySoft.toFixed(4),Ln=oe.doorKnee.toFixed(3),ms=oe.lanternWhite.map(e=>e.toFixed(4)).join(", "),nl=`
uniform mat3 uStageRot;
uniform vec3 uPivot;
uniform mat3 uSideRot[3];
uniform vec3 uSidePivot[3];
uniform vec3 uSideOff[3];
uniform vec3 uSplay[COUNT];
uniform vec4 uTwist[COUNT];
uniform vec4 uForm[COUNT];
uniform float uLens;
uniform vec2 uLensAt;
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 toStage(vec3 p, int side) {
vec3 g = uSideRot[side] * (p - uSidePivot[side]) + uSidePivot[side] + uSideOff[side];
return uStageRot * (g - uPivot);
}
`,vs=`
varying vec3 vStruct;
varying vec3 vRest;
varying vec2 vScreen;
varying vec3 vNormalMon;
varying vec3 vNormalWorld;
varying vec3 vBox;
varying vec3 vNormalStruct;
flat varying vec3 vHalf;
flat varying vec3 vOccAC;
flat varying vec3 vOccAH;
flat varying vec3 vOccBC;
flat varying vec3 vOccBH;
flat varying vec3 vJointNeg;
flat varying vec3 vJointPos;
flat varying vec4 vMeta;
flat varying vec3 vExtra;
flat varying vec3 vLight;
flat varying vec3 vOwn;
flat varying vec3 vToEye;
`,rl=(e,o)=>`
#define COUNT ${o}
${nl}
attribute vec3 aCenter;
attribute vec3 aHalf;
attribute vec3 aOccAC;
attribute vec3 aOccAH;
attribute vec3 aOccBC;
attribute vec3 aOccBH;
attribute vec3 aJointNeg;
attribute vec3 aJointPos;
attribute vec4 aMeta;
attribute vec4 aOcc;
attribute vec4 aDyn;
attribute vec3 aLight;
attribute vec3 aOwn;
uniform vec3 uSeamCarry;
uniform float uAssembled;
uniform float uSeamDepth;
${vs}
vec3 axisVec(float i) { return vec3(1.0) - min(abs(vec3(i) - vec3(0.0, 1.0, 2.0)), 1.0); }
void main() {
int self = int(aMeta.w + 0.5);
vec4 form = uForm[self];
vec3 ext = aHalf * form.y * (1.0 + axisVec(aMeta.x) * (form.x - 1.0));
vec3 box = position * 2.0 * ext;
vec3 rest = aCenter + box;
vec4 q = uTwist[self];
vec3 p = rest + axisVec(aMeta.z) * aDyn.x + uSplay[self];
int side = int(aMeta.x + 0.5);
vec3 st = toStage(p - box + turned(q, box), side);
vStruct = p; vRest = rest; vBox = box;
vScreen = (modelMatrix * vec4(st, 1.0)).xy;
vNormalStruct = normal;
vNormalMon = uSideRot[side] * turned(q, normal);
vNormalWorld = mat3(modelMatrix) * (uStageRot * vNormalMon);
vHalf = ext;
vOccAC = aOccAC + aOcc.z * uSeamCarry + axisVec(mod(aOcc.x, 10.0)) * aDyn.y + uSplay[int(aOcc.x / 100.0)]; vOccAH = aOccAH;
vOccBC = aOccBC + aOcc.w * uSeamCarry + axisVec(mod(aOcc.y, 10.0)) * aDyn.z + uSplay[int(aOcc.y / 100.0)]; vOccBH = aOccBH;
vJointNeg = aJointNeg; vJointPos = aJointPos;
vMeta = aMeta;
vec2 near = (1.0 - form.z) * (1.0 - vec2(uForm[int(aOcc.x / 100.0)].z, uForm[int(aOcc.y / 100.0)].z));
vExtra = vec3(near * mix(vec2(1.0), vec2(uAssembled), vec2(step(9.5, mod(aOcc.x, 100.0)), step(9.5, mod(aOcc.y, 100.0)))), aDyn.w);
vLight = aLight;
vOwn = vec3(dot(aOwn, max(normal, 0.0)), fract(form.w), floor(form.w));
vToEye = turned(vec4(-q.xyz, q.w), normalize(((vec3(0.0, 0.0, 1.0) * mat3(modelMatrix)) * uStageRot) * uSideRot[side]));
gl_Position = projectionMatrix * modelViewMatrix * vec4(st, 1.0);
if (uLens > 0.0) {
float w = 1.0 - uLens * (modelMatrix * vec4(st, 1.0)).z;
vec4 c = projectionMatrix * viewMatrix * vec4(uLensAt, 0.0, 1.0);
gl_Position = vec4(c.xy * w + gl_Position.xy - c.xy, gl_Position.z - c.z * (1.0 - w), w);
}
${e==="behind"?"gl_Position.z += 2.0 * uSeamDepth;   // NDC spans two depth units":""}
}
`,al=({phantoms:e,count:o,pass:i})=>`
precision highp float;
uniform mat3 uPhR[${e}];
uniform vec4 uTwist[${o}];
uniform float uShut[${o}];
uniform float uGlow[${o}];
uniform float uLens;
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
uniform vec3 uPhC[${e}];
uniform vec3 uPhH[${e}];
uniform mat3 uSeamRot;
uniform vec3 uSeamOrigin;
uniform vec3 uSeamDir;
uniform vec3 uKeyDir;
uniform vec3 uFillDir;
uniform float uLantern;
uniform vec3 uAccent;
uniform vec2 uFocus;
uniform vec3 uMist;
uniform float uTime;
uniform float uExposure;
uniform float uDim;
uniform float uSelected;
uniform vec3 uWave[4];
uniform vec2 uSwell;
uniform vec3 uCorner;
uniform vec4 uDoor;
uniform vec3 uDoorO;
uniform mat3 uDoorAxes;
uniform vec4 uDoorLight;
uniform float uDoorHold;
uniform vec3 uDoorView;
uniform vec3 uDoorShift;
uniform float uDoorBounce;
uniform mat3 uSideRot[3];
uniform mat3 uStageRot;
uniform mat3 uRigRot;
${vs}
${mo}
${Do("surface",Da)}
${En(o)}
${nt.glsl.glyph?So("glsl.glyph",nt.glsl.glyph):Ra()}
${Gn}
vec3 axisVec(float i) { return vec3(1.0) - min(abs(vec3(i) - vec3(0.0, 1.0, 2.0)), 1.0); }
float shadowOf(vec3 o, vec3 d, int i) {
vec3 ob = (o - uPhC[i]) * uPhR[i], db = d * uPhR[i];
db = mix(db, vec3(1.0e-6), vec3(lessThan(abs(db), vec3(1.0e-6))));
vec3 t0 = (-uPhH[i] - ob) / db;
vec3 t1 = (uPhH[i] - ob) / db;
vec3 enter = min(t0, t1), leave = max(t0, t1);
float near = max(max(enter.x, enter.y), max(enter.z, 0.0));
float far = min(min(leave.x, leave.y), leave.z);
return far - near;
}
float phantomChord(vec3 p) {
vec3 o = uSeamRot * p + uSeamOrigin;
float f = -1.0e3;
for (int i = 0; i < ${e}; i++) f = max(f, shadowOf(o, uSeamDir, i));
return f;
}
vec3 shoulder(vec3 c) {
float m = max(c.r, max(c.g, c.b));
if (m <= ${Ln}) return c;
return c * ((${Ln} + (1.0 - ${Ln}) * (1.0 - exp(-(m - ${Ln}) / (1.0 - ${Ln})))) / m);
}
float shut(float j) { return j < 1.5 ? j : j < 2.5 ? uCorner.x : j < 3.5 ? uCorner.y : uCorner.z; }
float wallShadow(vec3 p, vec3 n, vec3 oc, vec3 oh) {
float rise = dot(oc - p, n) + dot(oh, abs(n)) - ${oe.aoBias.toFixed(4)};
if (rise <= 0.0) return 0.0;
vec3 gap = max(abs(p - oc) - oh, 0.0) * (1.0 - abs(n));
float d = length(gap) + ${oe.aoBias.toFixed(4)};
return 0.5 * (1.0 - d / sqrt(d * d + rise * rise));
}
float keptBy(vec3 p, vec3 oc, vec3 oh) {
vec3 inv = 1.0 / uKeyDir, mid = (oc - p) * inv, wide = oh * abs(inv), lo = mid - wide, hi = mid + wide;
float t0 = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(hi.x, min(hi.y, hi.z));
return smoothstep(0.0, ${oe.castSoft[0].toFixed(4)} + ${oe.castSoft[1].toFixed(4)} * t0, t1 - t0);
}
void main() {
float flags = vMeta.y;
bool seam = mod(flags, 2.0) > 0.5;
bool isStep = flags > 1.5;
float blockIndex = vMeta.w;
if (seam) {
float f = phantomChord(vStruct - vBox + turned(uTwist[int(blockIndex + 0.5)], vBox));
bool hidden = f > -max(fwidth(f), 1.0e-5) && uLens <= 0.0;
${i==="stone"?"if (hidden) discard;":"if (!hidden) discard;"}
}
vec3 nS = normalize(vNormalStruct);
vec3 axisN = abs(nS);
vec3 travel = axisVec(vMeta.x);
vec3 tread = axisVec(vMeta.z);
vec3 toEdge = vHalf - abs(vBox) + axisN * 1.0e3;
SurfaceIn sIn = SurfaceIn(vRest, vBox, vHalf, nS, toEdge, travel, tread, step(0.5, dot(nS, tread)), dot(vHalf - vBox, tread), vOwn.z, isStep ? 1.0 : 0.0, uTime, vToEye);
Surface sf = surfaceAt(sIn);
if (isStep && sIn.onTop > 0.5) sf = glyphOn(sf, sIn);
float cover = surfaceCover(sIn);
if (cover <= 0.0) discard;
int side = int(vMeta.x + 0.5);
vec3 bumpM = uSideRot[side] * turned(uTwist[int(blockIndex + 0.5)], sf.bump);
vec3 nM = normalize(normalize(vNormalMon) + bumpM);
vec3 N = normalize(normalize(vNormalWorld) + uRigRot * (uStageRot * bumpM));
vec3 nSb = normalize(nS + sf.bump);
float key = pow(0.5 + 0.5 * dot(nM, uKeyDir), ${oe.keyWrapPower.toFixed(2)});
if (dot(nS, uKeyDir) > 0.0) {
vec3 off = vStruct + nS * 0.012;
key *= 1.0 - ${oe.cast.toFixed(3)} * (1.0 - (1.0 - vExtra.x * keptBy(off, vOccAC, vOccAH)) * (1.0 - vExtra.y * keptBy(off, vOccBC, vOccBH)));
}
float fill = pow(0.5 + 0.5 * dot(nM, uFillDir), ${oe.fillWrapPower.toFixed(2)});
float top = pow(0.5 + 0.5 * N.y, 2.0);
float light = ${oe.ambient.toFixed(3)} + ${oe.key.toFixed(3)} * key + ${oe.fill.toFixed(3)} * fill + ${oe.topLight.toFixed(3)} * top;
float sA = wallShadow(vStruct, nS, vOccAC, vOccAH) * vExtra.x;
float sB = wallShadow(vStruct, nS, vOccBC, vOccBH) * vExtra.y;
float ao = 1.0 - ${oe.aoStrength.toFixed(2)} * min(sA + sB, 0.62);
vec3 px = toEdge / max(fwidth(toEdge), 1.0e-6);
vec3 line = 1.0 - smoothstep(${(oe.lineWidthPx-.5).toFixed(2)}, ${(oe.lineWidthPx+.5).toFixed(2)}, px);
vec3 joint = mix(vJointNeg, vJointPos, step(0.0, vBox));
joint = vec3(shut(joint.x), shut(joint.y), shut(joint.z));
int self = int(blockIndex + 0.5);
joint *= mix(vec3(uShut[(self + ${o-1}) % ${o}]), vec3(uShut[self]), step(0.0, vBox));
if (isStep) {
float onTread = step(0.5, dot(nS, tread));
joint *= 1.0 - onTread * travel * step(0.0, vBox);
}
float jointLine = max(max(line.x * joint.x, line.y * joint.y), line.z * joint.z);
float bevelLine = max(max(line.x * (1.0 - joint.x), line.y * (1.0 - joint.y)), line.z * (1.0 - joint.z));
vec3 worn = exp(-toEdge / ${oe.wearWidth.toFixed(3)}) * (1.0 - joint);
float wear = max(max(worn.x, worn.y), worn.z);
vec3 albedo = sf.albedo;
float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(vScreen - uFocus)));
float selected = 1.0 - min(abs(blockIndex - uSelected), 1.0);
float dim = 1.0 - ${oe.dimSelected.toFixed(2)} * uDim * (1.0 - selected);
vec3 tone = albedo * light * ao;
tone *= 1.0 - ${oe.jointDarken.toFixed(2)} * jointLine;
tone += (${oe.bevelGain.toFixed(2)} * bevelLine + ${oe.wearGain.toFixed(2)} * wear) * (0.2 + key) * albedo;
tone *= 1.0 + 0.16 * vExtra.z;
float along = 0.5 + 0.5 * dot(vBox, travel) / max(dot(vHalf, travel), 1.0e-4);
float crest = 0.0;
if (uSwell.y != 0.0) {
float behind = mod(blockIndex + along - uSwell.x + ${(o/2).toFixed(1)}, ${o.toFixed(1)}) - ${(o/2).toFixed(1)};
crest = uSwell.y * exp(-behind * behind / ${(Y.swellWidth*Y.swellWidth).toFixed(3)});
}
tone *= 1.0 + ${Y.swellGain.toFixed(2)} * crest * (${Y.swellFace.toFixed(2)} + 2.0 * bevelLine + 1.5 * wear);
vec3 V = vec3(0.0, 0.0, 1.0);
if (sf.gloss > 0.0) {
vec3 Lk = normalize(uRigRot * (uStageRot * uKeyDir));
tone += vec3(sf.gloss * ${oe.key.toFixed(3)} * pow(max(dot(N, normalize(Lk + V)), 0.0), sf.shine) * ao);
}
tone *= mist * dim * uExposure;
vec3 toL = vLight - vStruct;
float d2 = dot(toL, toL);
float ahead = dot(nS, toL);
float fall = lanternFall(d2);
float facing = max(dot(nSb, toL), 0.0) * inversesqrt(max(d2, 1.0e-8)) * smoothstep(-${Io}, ${Io}, ahead);
float form = (1.0 - ${oe.jointDarken.toFixed(2)} * jointLine) * (1.0 + ${oe.lanternEdge.toFixed(2)} * max(bevelLine, wear));
vec3 lantern = uLantern * ${oe.glowPower.toFixed(2)} * fall * facing * albedo * ao * form * uExposure;
if (sf.gloss > 0.0) {
vec3 Ll = normalize(uRigRot * (uStageRot * (uSideRot[side] * toL)));
lantern += vec3(sf.gloss * uLantern * ${oe.glowPower.toFixed(2)} * fall * smoothstep(-${Io}, ${Io}, ahead) * pow(max(dot(N, normalize(Ll + V)), 0.0), sf.shine) * ao * uExposure);
}
float keyOn = 1.0 - smoothstep(0.4, 0.5, vOwn.x);
float redOn = smoothstep(0.5, 0.6, vOwn.x);
vec3 glow = shoulder(uAccent * (redOn * lantern)) + vec3(${ms}) * (keyOn * lantern);
tone *= keyOn + ${oe.heldKeep.toFixed(3)} * (1.0 - keyOn);
float doorHo = ${ln} * uDoor.y;
if (abs(blockIndex - uDoor.z) < 0.5 && uDoor.y > 0.0 && dot(uDoorAxes * nS, vec3(0.0, 1.0, 0.0)) > 0.5) {
vec3 q = uDoorAxes * (vStruct + uDoorShift - uDoorO);
vec3 sight = doorSight(q, vec3(0.0, 1.0, 0.0), uDoorLight.xyz, doorHo, ${lo});
float through = doorCover(sight.x, sight.y);
float inCavity = 1.0 - smoothstep(-${Io}, ${Io}, cavityDistance(uDoorLight.xyz, uDoor.w, ${ln}, ${lo}));
float spill = step(1.0e-4, q.x) * (through * inCavity * sight.z + uDoorBounce * openingFactor(q, vec3(0.0, 1.0, 0.0), doorHo, ${lo}));
vec3 spilled = uDoorLight.w * ${oe.glowPower.toFixed(2)} * spill * albedo * ao * uExposure;
glow += uAccent * (redOn * spilled) + vec3(${ms}) * (keyOn * spilled);
}
float inJoint = uGlow[self];
if (inJoint > 0.0 && dot(nS, travel) > 0.5) {
float deep = min(min(toEdge.x, toEdge.y), toEdge.z);
float inner = inJoint * (0.3 + 1.5 * smoothstep(0.0, 0.42, deep));
tone *= 1.0 - 0.95 * smoothstep(0.0, 0.3, inner);
glow = glow * (1.0 - smoothstep(0.0, 0.3, inner)) + shoulder(uAccent * (inner * uExposure));
}
float wave = 0.0;
if (max(max(uWave[0].z, uWave[1].z), max(uWave[2].z, uWave[3].z)) > 0.0) for (int i = 0; i < 4; i++) {
if (uWave[i].z <= 0.0) continue;
float away = abs(mod(blockIndex + along - uWave[i].x + ${(o/2).toFixed(1)}, ${o.toFixed(1)}) - ${(o/2).toFixed(1)}) - uWave[i].y;
wave += uWave[i].z * exp(-away * away / 0.5);
}
float aglow = vOwn.y + 0.85 * wave;
if (aglow > 0.004) {
float arris = min(min(toEdge.x, toEdge.y), toEdge.z);
float pxl = min(min(px.x, px.y), px.z);
float run = fract(along * 0.5 - uTime * 0.55 + vOwn.z * 0.37) - 0.5;
float lineOf = 1.0 - smoothstep(1.0, 2.4, pxl);
float inner = aglow * lineOf + ${oe.heldKeep>0?"1.0":"0.5"} * (aglow * (0.62 * exp(-arris / 0.055) + 0.16 * exp(-arris / 0.2)) + vOwn.y * 0.3 * exp(-run * run / 0.0022));
float give = clamp(inner, 0.0, 1.0);
tone *= 1.0 - mix(smoothstep(0.0, 0.3, inner), give, ${oe.heldKeep>0?"1.0":"0.0"});
glow = glow * (1.0 - give) + shoulder(uAccent * (inner * uExposure));
}
vec3 lin = tone + glow + sf.emit * dim * uExposure;
if (isStep && abs(blockIndex - uDoor.x) < 0.5 && uDoor.y > 0.0 && dot(nS, travel) > 0.5) {
vec3 q = uDoorAxes * (vStruct - uDoorO);
float depth = uDoor.w;
vec2 d = abs(q.yz) - vec2(doorHo, ${lo});
float edge = -max(d.x, d.y);
float door = clamp(edge / max(fwidth(edge), 1.0e-5) + 0.5, 0.0, 1.0);
vec3 dir = -uDoorView;
vec3 e = vec3(0.0, clamp(q.y, -${ln}, ${ln}), clamp(q.z, -${lo}, ${lo}));
vec3 safe = vec3(min(dir.x, -1.0e-4), abs(dir.y) < 1.0e-6 ? 1.0e-6 : dir.y, abs(dir.z) < 1.0e-6 ? 1.0e-6 : dir.z);
vec3 hits = (vec3(-depth, sign(safe.y) * ${ln}, sign(safe.z) * ${lo}) - e) / safe;
float t = min(hits.x, min(hits.y, hits.z));
vec3 p = e + t * safe;
vec3 n = hits.x <= min(hits.y, hits.z) ? vec3(1.0, 0.0, 0.0) : hits.y <= hits.z ? vec3(0.0, -sign(safe.y), 0.0) : vec3(0.0, 0.0, -sign(safe.z));
vec3 sight = doorSight(p, n, uDoorLight.xyz, doorHo, ${lo});
float through = doorCover(sight.x, sight.y);
float inCavity = 1.0 - smoothstep(-${Io}, ${Io}, cavityDistance(uDoorLight.xyz, depth, ${ln}, ${lo}));
float form = openingFactor(p, n, doorHo, ${lo});
float lit = max(through, inCavity) * sight.z + uDoorBounce * (1.0 - form);
vec3 wallAxis = vec3(1.0) - travel - tread;
vec3 rest = vRest - vBox + travel * (p.x + dot(vHalf, travel)) + tread * (p.y + dot(vHalf, tread) - ${oe.doorDrop.toFixed(3)}) + wallAxis * p.z;
vec3 keyD = uDoorAxes * uKeyDir;
float keyIn = smoothstep(-${ps}, ${ps}, apertureAngle(p, keyD, doorHo, ${lo})) * pow(0.5 + 0.5 * dot(n, keyD), ${oe.keyWrapPower.toFixed(2)}) * ${oe.key.toFixed(3)};
float own = smoothstep(0.0, ${oe.doorOwn.toFixed(4)}, lit * uDoorHold);
float neutral = (${oe.doorAmbient.toFixed(4)} * form + keyIn) * (1.0 - own) * mist * dim;
vec3 nIn = n * uDoorAxes;
vec3 inner = surfaceAt(SurfaceIn(rest, vBox, vHalf, nIn, vec3(1.0e3), travel, tread, step(0.5, dot(nIn, tread)), dot(vHalf - vBox, tread), vOwn.z, 1.0, uTime, vToEye)).albedo
* (vec3(neutral) + uAccent * (uDoorLight.w * ${oe.glowPower.toFixed(2)} * lit)) * uExposure;
lin = mix(lin, shoulder(inner), door);
}
vec3 color = toSRGB(lin);
color += grain(gl_FragCoord.xy, uTime, ${oe.grainAmount.toFixed(4)});
gl_FragColor = vec4(color, cover);
}
`;function gs(e,o,i=null){let{blocks:r,gap:l,phantomSources:n,seamBlocks:m,sideCentre:M}=e,g=r.length,w=n.length,v=new Float64Array(9),f=_n(),b=new Set(m);function S(s){let c={position:f.position,normal:f.normal},u=(K,U,Z=!1)=>c[K]=new Qe(new Float32Array(s.length*U),U,{instanced:!0,dynamic:Z}),L=u("aCenter",3),I=u("aHalf",3),_=[[u("aOccAC",3),u("aOccAH",3)],[u("aOccBC",3),u("aOccBH",3)]],H=u("aJointNeg",3),O=u("aJointPos",3),y=u("aMeta",4),D=u("aOcc",4),G=u("aDyn",4,!0),$=u("aLight",3,!0),q=u("aOwn",3,!0),B=new Jt({attributes:c,index:f.index,instances:s.length});return s.forEach((K,U)=>{let Z=r[K];L.setXYZ(U,...Z.center),I.setXYZ(U,...Z.half),Z.occluders.forEach((F,R)=>{let V=r[F.index];_[R][0].setXYZ(U,...V.center),_[R][1].setXYZ(U,...V.half),D.array[U*4+R]=V.tread+(F.cross?10:0)+100*F.index+.01,D.array[U*4+2+R]=Math.sign(F.shift[0]*l[0]+F.shift[1]*l[1]+F.shift[2]*l[2])}),H.setXYZ(U,Z.joints[0],Z.joints[1],Z.joints[2]),O.setXYZ(U,Z.joints[3],Z.joints[4],Z.joints[5]),y.setXYZW(U,Z.side,(b.has(K)?1:0)+(Z.step>=0?2:0),Z.tread,K)}),{geometry:B,aDyn:G,aLight:$,aOwn:q,list:s}}let h=[S(i===null?r.map((s,c)=>c):[i]),S(i===null?m:[])],T={lifts:!1,splayed:!1,lift:new Float32Array(r.length),emphasis:new Float32Array(r.length),seam:-1,light:new Float32Array(r.length*3),own:new Float32Array(r.length*3)},p={...o.uniforms,uStageRot:{value:new ot},uPivot:{value:new fe(...e.pivot)},uSideRot:{value:[new ot,new ot,new ot]},uSidePivot:{value:M.map(s=>new fe(...s))},uSideOff:{value:[new fe,new fe,new fe]},uPhC:{value:n.map(s=>new fe(...r[s].center))},uPhH:{value:n.map(s=>new fe(...r[s].half))},uPhR:{value:n.map(()=>new ot)},uSplay:{value:r.map(()=>new fe)},uTwist:{value:r.map(()=>new Po(0,0,0,1))},uShut:{value:new Float32Array(g).fill(1)},uGlow:{value:new Float32Array(g)},uForm:{value:r.map((s,c)=>new Po(1,1,0,c))},uWave:{value:[0,1,2,3].map(()=>new fe)},uLens:{value:0},uLensAt:{value:new pt},uSeamRot:{value:new ot},uSeamOrigin:{value:new fe(-l[0],-l[1],-l[2])},uSeamDir:{value:new fe(1,1,1).normalize()},uSeamCarry:{value:new fe(...l)},uSeamDepth:{value:0},uKeyDir:{value:new fe(...oe.keyDir).normalize()},uFillDir:{value:new fe(...oe.fillDir).normalize()},uRigRot:{value:new ot},uLantern:{value:0},uAccent:{value:new fe(...Qt.accentLinear)},uFocus:{value:new pt},uMist:{value:new fe(1,2,oe.mistFloor)},uTime:{value:0},uExposure:{value:1},uDim:{value:0},uSelected:{value:-1},uAssembled:{value:1},uSwell:{value:new pt(0,0)},uCorner:{value:new fe(1,1,1)},uDoor:{value:new Po(-1,0,-1,oe.doorDepth)},uDoorO:{value:new fe},uDoorAxes:{value:new ot},uDoorLight:{value:new Po(0,10,0,0)},uDoorHold:{value:0},uDoorView:{value:new fe(1,1,1).normalize()},uDoorShift:{value:new fe},uDoorBounce:{value:0}};return{draws:["stone","behind"].map((s,c)=>new Ct({name:s,order:0,uniforms:p,geometry:h[c].geometry,vertex:rl(s,g),fragment:al({phantoms:w,count:g,pass:s}),coverage:!0})),uniforms:p,count:g,setDynamics(s,c,u,L,I,_,H=null){let O=!T.lifts;for(let $=0;$<r.length&&!O;$++)O=s[$]!==T.lift[$]||c[$]!==T.emphasis[$];let y=!1;if(L){for(let $=0;$<L.length&&!y;$++)y=L[$]!==0;for(let $=0;$<_.length&&!y;$++)y=$%4!==3&&_[$]!==0}if(y||T.splayed)for(let $=0;$<r.length;$++)p.uSplay.value[$].fromArray(L,$*3),p.uTwist.value[$].fromArray(_,$*4);if(H){for(let $=0;$<r.length;$++)p.uForm.value[$].set(H.stretch[$],H.size[$],H.aloft[$],H.skin[$]+Math.min(H.heat[$],.99));for(let $=0;$<H.waves.length;$++)p.uWave.value[$].fromArray(H.waves[$])}if(O||y||T.splayed){T.lifts=!0,T.lift.set(s),T.emphasis.set(c);for(let $=0;$<h.length;$++){let{aDyn:q,list:B}=h[$];for(let K=0;K<B.length;K++){let U=B[K],Z=r[U].occluders;q.setXYZW(K,s[U],s[Z[0].index],s[Z[1].index],c[U])}q.needsUpdate=!0}for(let $=0;$<w;$++){let q=n[$],B=r[q],K=s[q];p.uPhC.value[$].set(B.center[0]+(B.tread===0?K:0),B.center[1]+(B.tread===1?K:0),B.center[2]+(B.tread===2?K:0)),y?(p.uPhC.value[$].add(p.uSplay.value[q]),Go(_,q*4,v),p.uPhR.value[$].set(...v)):p.uPhR.value[$].identity();let U=p.uPhH.value[$].fromArray(B.half);H&&(U.multiplyScalar(H.size[q]),U.setComponent(B.travel,U.getComponent(B.travel)*H.stretch[q]))}}if(T.splayed=y,u.version===T.seam)return;T.seam=u.version;let D=u.rot;p.uSeamRot.value.set(D[0],D[1],D[2],D[3],D[4],D[5],D[6],D[7],D[8]),p.uSeamOrigin.value.fromArray(u.origin);let G=u.dir;p.uSeamDir.value.set(Rr(G[0]),Rr(G[1]),Rr(G[2])),p.uSeamCarry.value.fromArray(u.carry)},setLights(s,c){let u=!1;for(let L=0;L<s.length&&!u;L++)u=s[L]!==T.light[L]||c[L]!==T.own[L];if(u){T.light.set(s),T.own.set(c);for(let{aLight:L,aOwn:I,list:_}of h){for(let H=0;H<_.length;H++)for(let O=0;O<3;O++)L.array[H*3+O]=s[_[H]*3+O],I.array[H*3+O]=c[_[H]*3+O];L.needsUpdate=!0,I.needsUpdate=!0}}},dispose(){h.forEach(s=>s.geometry.dispose()),o.dispose()}}}var vt=21,cn=12,sl=.006,xs=5,il=8e-4,ys=.3,ll=9e4,$r=.02,cl=1/240,Kt=[-1,1,2],ul=4e-4,fl=1e-4,dl=.012,hl=-.99,pl=-.5,Ge=e=>Number(e).toFixed(5);function ml(e,o,{half:i,step:r},l,n){let m=(h,T,p=.6)=>l?Math.max(Math.min(h,T),Math.round(h*p)):h,M=(h,T)=>Math.min(T,Math.max(1,Math.ceil(Math.PI/8/Math.acos(1-Math.min(ul/h,1))))),g=[0,0,0,0],w=!1,v=(h,T,p)=>(e.position.push(h[0],h[1],h[2]),e.normal.push(T[0],T[1],T[2]),e.block.push(o),e.hold.push(p),e.part.push(g[0],g[1],g[2],g[3]),e.loose.push(w),e.block.length-1),f=(h,T,p,x)=>e.index.push(h,p,T,h,x,p),b=h=>{g=[0,1,2,3].map(T=>h.part&&h.part[T]||0),w=!1,S()},S=()=>e.patch.push(e.index.length);return{box({at:h,half:T,r:p=.02,seg:x=3,...s}){b(s),x=M(p,m(x,2));let c=l&&p<=dl&&Math.max(...T)<.4,u=c?[[-1,1],[1,1]]:[];if(c)p=0;else{for(let L=0;L<=x;L++)u.push([-1,L/x]);for(let L=x;L>=0;L--)u.push([1,L/x])}for(let L=0;L<6;L++){let I=L>>1,_=L&1?1:-1,H=(I+1)%3,O=(I+2)%3,y=e.block.length,D=u.length;S();for(let[G,$]of u)for(let[q,B]of u){let K=Math.tan((1-B)*Math.PI/4)*q,U=Math.tan((1-$)*Math.PI/4)*G,Z=Math.hypot(1,K,U),F=[0,0,0],R=[0,0,0];F[I]=_/Z,F[H]=K/Z,F[O]=U/Z,R[I]=h[I]+_*(T[I]-p)+p*F[I],R[H]=h[H]+q*(T[H]-p)+p*F[H],R[O]=h[O]+G*(T[O]-p)+p*F[O],v(R,F,h[0]+Math.sign(F[0]||R[0]-h[0])*T[0])}for(let G=0;G<D-1;G++)for(let $=0;$<D-1;$++){let q=y+G*D+$;_>0?f(q,q+1,q+D+1,q+D):f(q+1,q,q+D,q+D+1)}}},carve({half:h,field:T,r:p=.1,seg:x=4,grid:s=8,...c}){b(c),x=m(x,2),s=m(s,6);let u=[];for(let D=0;D<=x;D++)u.push([-1,D/x]);for(let D=1;D<s;D++)u.push([2*D/s-1,1]);for(let D=x;D>=0;D--)u.push([1,D/x]);let L=.001,I=u.length,_=[];for(let D=0;D<6;D++){let G=D>>1,$=D&1?1:-1,q=(G+1)%3,B=(G+2)%3;for(let[K,U]of u)for(let[Z,F]of u){let R=F===1?0:Math.tan((1-F)*Math.PI/4)*Z,V=U===1?0:Math.tan((1-U)*Math.PI/4)*K,J=Math.hypot(1,R,V),te=[0,0,0],re=[0,0,0];te[G]=$/J,te[q]=R/J,te[B]=V/J,re[G]=$*(h[G]-p)+p*te[G],re[q]=Z*(h[q]-p)+p*te[q],re[B]=K*(h[B]-p)+p*te[B];let t=()=>{let a=T(re),d=[0,1,2].map(z=>{let E=re.slice();return E[z]+=L,T(E)-a}),A=Math.hypot(...d)||1;return d.map(z=>z/A)};for(let a=0;a<2;a++){let d=t(),A=T(re);for(let z=0;z<3;z++)re[z]-=d[z]*A}_.push([re,t()])}}let H=(D,G,$)=>_[(D*I+$)*I+G],O=(D,G,$)=>{let q=[0,1,2].map(U=>$[0][U]-D[0][U]),B=[0,1,2].map(U=>G[0][U]-D[0][U]),K=(q[0]*B[0]+q[1]*B[1]+q[2]*B[2])/(q[0]**2+q[1]**2+q[2]**2||1);return Math.hypot(...B.map((U,Z)=>U-K*q[Z]))<fl&&Math.hypot(...G[1].map((U,Z)=>U-D[1][Z]))<.002&&Math.hypot(...G[1].map((U,Z)=>U-$[1][Z]))<.002},y=[0,1,2].map(D=>{if(n)return u.map(($,q)=>q);let G=[0];for(let $=1;$<I-1;$++){let q=!1;for(let B=0;B<6&&!q;B++){let K=B>>1;if(K===D)continue;let U=(K+1)%3===D,Z=G[G.length-1];for(let F=0;F<I&&!q;F++)q=U?!O(H(B,Z,F),H(B,$,F),H(B,$+1,F)):!O(H(B,F,Z),H(B,F,$),H(B,F,$+1))}q&&G.push($)}return G.concat(I-1)});for(let D=0;D<6;D++){let G=D>>1,$=y[(G+1)%3],q=y[(G+2)%3],B=e.block.length,K=$.length;S();for(let U of q)for(let Z of $){let[F,R]=H(D,Z,U);v(F,R,F[0])}for(let U=0;U<q.length-1;U++)for(let Z=0;Z<K-1;Z++){let F=B+U*K+Z;D&1?f(F,F+1,F+K+1,F+K):f(F+1,F,F+K,F+K+1)}}},tenon({deep:h=.04,long:T=.09,r:p=.012,seg:x=1,...s}){let[c,u,L]=i,I=r<0,_=r>0?ct.rise:0;I?this.box({at:[0,-u,0],half:[c-h,T,L-h],r:p,seg:x,...s}):this.box({at:[-c,_/2,0],half:[Math.min(T,c*.6),u-_/2-h,L-h],r:p,seg:x,...s})},ball({seg:h=8,round:T=5,...p}){b(p),w=!0,h=m(h,6,.7),T=m(T,4);let x=e.block.length;for(let s=0;s<=T;s++)for(let c=0;c<=h;c++){let u=s/T*Math.PI,L=c/h*2*Math.PI,I=[Math.sin(u)*Math.cos(L),Math.cos(u),Math.sin(u)*Math.sin(L)];v(I,I,0)}for(let s=0;s<T;s++)for(let c=0;c<h;c++){let u=x+s*(h+1)+c;f(u,u+1,u+h+2,u+h+1)}},stud({at:h,radius:T,height:p,r:x=.02,seg:s=40,round:c=4,tip:u=T,...L}){b(L),s=m(s,12),c=m(c,2);let I=Math.atan2(T-u,p),_=[[T,0,Math.cos(I),Math.sin(I)]];for(let y=0;y<=c;y++){let D=I+y/c*(Math.PI/2-I);_.push([u-x+x*Math.cos(D),p-x+x*Math.sin(D),Math.cos(D),Math.sin(D)])}_.push([0,p,0,1]);let H=e.block.length;for(let y=0;y<=s;y++){let D=Math.cos(y/s*2*Math.PI),G=Math.sin(y/s*2*Math.PI);for(let[$,q,B,K]of _)v([h[0]+$*D,h[1]+q,h[2]+$*G],[B*D,K,B*G],h[0])}let O=_.length;for(let y=0;y<s;y++)for(let D=0;D<O-1;D++){let G=H+y*O+D;f(G,G+1,G+O+1,G+O)}}}}function vl(e,o,i,r,l){let n={position:[],normal:[],block:[],hold:[],part:[],index:[],loose:[],patch:[],from:[]};e.blocks.forEach((x,s)=>{if(n.from.push(n.index.length),l!==null&&s!==l)return;let c=3-x.travel-x.tread,u={index:s,count:e.blocks.length,side:x.side,step:x.step,steps:e.counts[x.side],half:[x.half[x.travel],x.half[x.tread],x.half[c]],lite:i};o(ml(n,s,u,i,r),u)}),n.from.push(n.index.length);let m={position:new Qe(new Float32Array(n.position),3),normal:new Qe(new Float32Array(n.normal),3),aBlock:new Qe(new Float32Array(n.block),1),aHold:new Qe(new Float32Array(n.hold),1),aPart:new Qe(new Float32Array(n.part),4)},M=x=>{for(let s=0;s<3;s++){let c=n.index[x+s],u=c*3;if(r&&n.loose[c]||n.normal[u]+n.normal[u+1]+n.normal[u+2]>(r?hl:pl))return!0}return!1},g=x=>x[0]+x[1]+x[2],w=x=>x.side===2&&x.step>=0?1:0,v=[...new Set(n.patch)],f=e.blocks.map((x,s)=>[w(x),-g(x.center),s]).sort((x,s)=>x[0]-s[0]||x[1]-s[1]).map(x=>x[2]),b=[];f.forEach((x,s)=>{b[x]=s});let S={from:[],list:[]},h={from:[],list:[]};for(let x of f){S.from.push(S.list.length),h.from.push(h.list.length);let s=n.from[x+1],c=v.filter(u=>u>=n.from[x]&&u<s).map((u,L,I)=>{let _=I[L+1]??s,H=0;for(let O=u;O<_;O++){let y=n.index[O]*3;H+=n.position[y]+n.position[y+1]+n.position[y+2]}return[H/(_-u),u,_]}).sort((u,L)=>L[0]-u[0]);for(let[,u,L]of c)for(let I=u;I<L;I+=3){let _=[n.index[I],n.index[I+1],n.index[I+2]];S.list.push(..._),M(I)&&h.list.push(..._)}}let[T,p]=[S,h].map(({from:x,list:s})=>({from:[...x,s.length],index:new Qe(new Uint32Array(s),1,{index:!0})}));return{make(){return new Jt({attributes:m,index:T.index,ranges:[]})},dispose(){T.index.dispose(),p.index.dispose()},list(x,s,c=!1){let{from:u,index:L}=c?p:T;x.index=L,x.ranges=[];let I=s.map(_=>b[_]).sort((_,H)=>_-H);for(let _=0;_<I.length;){let H=_;for(;H+1<I.length&&I[H+1]===I[H]+1;)H++;x.ranges.push([u[I[_]],u[I[H]+1]-u[I[_]]]),_=H+1}}}}function gl(e){let o=[],i=[],r=e+1;for(let m=0;m<6;m++){let M=m>>1,g=m&1?1:-1,w=(M+1)%3,v=(M+2)%3,f=o.length/3;for(let b=0;b<r;b++)for(let S=0;S<r;S++){let h=[0,0,0];h[M]=g,h[w]=Math.tan((2*S/e-1)*Math.PI/4),h[v]=Math.tan((2*b/e-1)*Math.PI/4),o.push(...h)}for(let b=0;b<e;b++)for(let S=0;S<e;S++){let h=f+b*r+S,T=[h,h+1,h+r+1,h+r];g>0?i.push(T[0],T[1],T[2],T[0],T[2],T[3]):i.push(T[0],T[2],T[1],T[0],T[3],T[2])}}let l=new Qe(new Float32Array(o),3),n=new Qe(new Uint16Array(i),1,{index:!0});return m=>new Jt({attributes:{position:l,aBlock:new Qe(new Float32Array(m),1,{instanced:!0})},index:n,instances:m.length})}function Jn(e,o){let i=e.attributes.aBlock,r=e.instances===o.length;for(let l=0;l<o.length;l++)i.array[l]!==o[l]&&(i.array[l]=o[l],r=!1);r||(e.instances=o.length,i.needsUpdate=!0)}var Qn=32,Ir=null;function xl(){return Ir||(Ir=yl()),new Co({data:Ir,width:Qn,height:Qn,depth:Qn,repeat:!0})}function yl(){let e=Qn,o=new Float32Array(e**3),i=7,r=()=>(i=i*1664525+1013904223>>>0,i/4294967296);for(let[m,M]of[[4,1],[8,.5]]){let g=Float32Array.from({length:m**3*3},()=>r()*2-1),w=e/m,v=new Uint8Array(e),f=new Uint8Array(e),b=new Float32Array(e),S=new Float32Array(e);for(let T=0;T<e;T++){let p=(T+.5)/w;v[T]=p,f[T]=(v[T]+1)%m;let x=b[T]=p-v[T];S[T]=x*x*x*(x*(x*6-15)+10)}let h=(T,p,x,s,c,u)=>{let L=(T+m*(p+m*x))*3;return g[L]*s+g[L+1]*c+g[L+2]*u};for(let T=0,p=0;T<e;T++)for(let x=0;x<e;x++)for(let s=0;s<e;s++,p++){let c=v[s],u=f[s],L=v[x],I=f[x],_=v[T],H=f[T],O=b[s],y=b[x],D=b[T],G=S[s],$=S[x],q=S[T],B=(R,V,J,te)=>{let re=h(c,R,V,O,J,te);return re+G*(h(u,R,V,O-1,J,te)-re)},K=B(L,_,y,D),U=B(L,H,y,D-1),Z=K+$*(B(I,_,y-1,D)-K),F=U+$*(B(I,H,y-1,D-1)-U);o[p]+=M*(Z+q*(F-Z))}}let l=new Uint8Array(e**3*4),n=e-1;for(let m=0,M=0;m<e;m++)for(let g=0;g<e;g++)for(let w=0;w<e;w++)for(let v of[0,11,19,26]){let f=o[(w+v&n)+e*((g+v*5&n)+e*(m+v*3&n))];l[M++]=255*Math.min(1,Math.max(0,.5+.62*f))}return l}var er=(e,o)=>o?{...e.sheer,...e.sheer.lite}:e.sheer;function wl({strands:e,steps:o,core:i=.14,volume:r}){let l=[],n=[],m=[-1,-i,i,1];if(r){for(let[w,v]of[[0,-1],[1,-1],[1,1],[0,1]])l.push(w,v,-1);n.push(0,1,2,0,2,3)}for(let w=0;w<e;w++)for(let v=0;v<=o;v++){let f=l.length/3;for(let b of m)l.push(v/o,b,w);if(v<o)for(let b=0;b<3;b++)n.push(f+b,f+b+1,f+b+5,f+b,f+b+5,f+b+4)}let M=new Qe(new Float32Array(l),3),g=new Qe(new Uint16Array(n),1,{index:!0});return w=>new Jt({attributes:{position:M,aBlock:new Qe(new Float32Array(w),1,{instanced:!0,dynamic:!0})},index:g,instances:0,ranges:[[0,n.length]]})}var Fn=(e,o,i)=>`
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D uBlocks;   // ${vt} texels a row, a row a block (src/body.js write)
uniform mat3 uStageRot;
uniform mat3 uRigRot;
uniform float uTime;
uniform vec3 uSeamShift;
uniform vec4 uDoor;
uniform vec3 uDoorO;
uniform mat3 uDoorAxes;
uniform float uLens;
uniform vec2 uLensAt;
const int COUNT = ${i};
${mo}
${Pa}
${Oa}
uniform vec3 uWave[4];
vec4 texel(int i, int k) { return texelFetch(uBlocks, ivec2(k, i), 0); }
vec3 axisVec(float i) { return vec3(1.0) - min(abs(vec3(i) - vec3(0.0, 1.0, 2.0)), 1.0); }
vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 unturn(vec4 q, vec3 v) { return turn(vec4(-q.xyz, q.w), v); }
float skinOf(int i) { return texel(i, 10).x; }
${e?`
struct Drop { vec3 at; vec4 q; vec3 lag; vec3 grow; ShapeIn s; vec3 toDoor; vec3 bound; float away; };
Drop drops[5];
bool heard[5];
float apart[5];
${So("body.shape",o.shape)}
Drop readDrop(int i, vec3 from) {
Drop d;
vec4 c = texel(i, 0), h = texel(i, 3), a = texel(i, 4), g = texel(i, 7), l = texel(i, 8), r = texel(i, 9);
d.at = c.xyz - from; d.q = texel(i, 1); d.lag = l.xyz; d.grow = exp(-g.xyz);
float open = abs(float(i) - uDoor.x) < 0.5 ? uDoor.y : 0.0;
vec4 trade = texel(i, 10);
d.away = trade.w;
d.s = ShapeIn(h.xyz, axisVec(a.x), axisVec(a.y), trade.x, h.w, uTime, g.w, l.w, r.xyz, open, vec3(0.0));
d.toDoor = texel(i, 2).xyz + axisVec(a.y) * c.w - uDoorO;
float most = max(1.0 / d.grow.x, max(1.0 / d.grow.y, 1.0 / d.grow.z));
d.bound = h.xyz * max(most, 1.0) * 1.08 + 0.06 + length(l.xyz) + g.w + 2.0 * length(d.q.xyz) * length(h.xyz);
return d;
}
bool readOther(out Drop d, int j, vec3 own, vec3 dir, bool pick) {
vec3 from = j < 0 ? own + uSeamShift : j >= COUNT ? own - uSeamShift : own;
j = (j + COUNT) % COUNT;
if (pick && dot(texel(j, 0).xyz - from, dir) < 0.0) return false;
d = readDrop(j, from);
return true;
}
void readDrops(int i, vec3 dir) {
vec3 own = texel(i, 0).xyz;
vec4 corner = texel(i, 6);
heard[0] = corner.w > 1.5; heard[4] = mod(corner.w, 2.0) > 0.5; heard[1] = heard[2] = heard[3] = true;
${[0,1,2,3,4].map(r=>r===2?"drops[2] = readDrop(i, own);":`if (heard[${r}]) heard[${r}] = readOther(drops[${r}], i + ${r-2}, own, dir, corner.w < 0.5);`).join(`
    `)}
}
float dropAt(int k, vec3 p) {
vec3 q = unturn(drops[k].q, p - drops[k].at);
vec3 u = q / drops[k].s.ext;
q -= drops[k].lag * clamp(1.0 - 0.3 * dot(u, u), 0.0, 1.0);
vec3 grow = drops[k].grow;
ShapeIn s = drops[k].s;
if (s.door > 0.0) s.doorAt = uDoorAxes * (q + drops[k].toDoor);
return shapeAt(q * grow, s) / max(grow.x, max(grow.y, grow.z));
}
float join(float a, float b, float k) {
float h = max(k - abs(a - b), 0.0) / k;
return min(a, b) - h * h * h * k / 6.0;
}
float reach(int a, int b) {
float shortest = min(dot(drops[a].s.ext, drops[a].s.travel), dot(drops[b].s.ext, drops[b].s.travel));
return max(min(${Ge(o.merge??.3)}, 0.8 * shortest) * (1.0 - max(drops[a].away, drops[b].away)), 1.0e-3);
}
bool near(int k, vec3 p, float own) {
if (!heard[k]) return false;
vec3 off = max(abs(p - drops[k].at) - drops[k].bound, 0.0);
float most = max(own, 0.0) + ${Ge((o.merge??.3)+.01)};
return dot(off, off) < most * most;
}
float fieldAt(vec3 p, out float own, out float others) {
own = dropAt(2, p);
float a = near(1, p, own) ? dropAt(1, p) : 1.0e3, b = near(3, p, own) ? dropAt(3, p) : 1.0e3, d = a;
others = min(a, b);
apart[0] = apart[4] = 1.0e3;
if (near(0, p, own)) { apart[0] = dropAt(0, p); others = min(others, apart[0]); d = join(apart[0], d, reach(0, 1)); }
d = join(d, own, reach(1, 2));
d = join(d, b, reach(2, 3));
if (near(4, p, own)) { apart[4] = dropAt(4, p); others = min(others, apart[4]); d = join(d, apart[4], reach(3, 4)); }
apart[1] = a; apart[2] = own; apart[3] = b;
return d;
}
`:""}
`,ws=`
centroid varying vec3 vP;
centroid varying vec3 vBox;
centroid varying vec3 vN;
varying vec3 vWorld;
flat varying int vBlock;
flat varying vec4 vPart;
`,Ms=`
centroid varying vec3 vBox;
centroid varying vec3 vN;
varying vec3 vView;
varying vec3 vToLight;
varying vec4 vPlace;
varying vec4 vMelt;
flat varying vec4 vForm;
`,zr=()=>`
vec4 W = modelMatrix * vec4(uStageRot * (own.xyz + vP - uPivot), 1.0);
vWorld = W.xyz;
float w = 1.0 - uLens * W.z;
vec4 c = projectionMatrix * viewMatrix * W;
vec4 p = projectionMatrix * viewMatrix * vec4(uLensAt, 0.0, 1.0);
gl_Position = vec4(p.xy * w + (c.xy - p.xy), c.z - p.z * (1.0 - w), w);
gl_Position.z += uRestated * projectionMatrix[2][2] * max(uSeamNear - texel(i, 10).z, 0.0) * w;
if (uRestated > 0.5 && uLens > ${$r}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
`,Br=e=>`
uniform vec2 uSwell;
vec3 toScreen(vec3 v) { return uRigRot * (uStageRot * v); }
vec3 fromScreen(vec3 v) { return (v * uRigRot) * uStageRot; }
float crestAt(float loop) {
if (uSwell.y == 0.0) return 0.0;
float behind = mod(loop - uSwell.x + ${Ge(e/2)}, ${Ge(e)}) - ${Ge(e/2)};
return uSwell.y * exp(-behind * behind / ${Ge(Y.swellWidth*Y.swellWidth)});
}
float waveAt(float loop) {
float s = 0.0;
if (max(max(uWave[0].z, uWave[1].z), max(uWave[2].z, uWave[3].z)) > 0.0) for (int i = 0; i < 4; i++) {
if (uWave[i].z <= 0.0) continue;
float away = abs(mod(loop - uWave[i].x + ${Ge(e/2)}, ${Ge(e)}) - ${Ge(e/2)}) - uWave[i].y;
s += uWave[i].z * exp(-away * away / 0.5);
}
return s;
}
`,Cr=e=>e.notes?`uniform sampler2D uNotes;    // a row a body
  vec4 noteOf(float body, int k) { return texelFetch(uNotes, ivec2(k, int(body + 0.5)), 0); }`:"",Ml=(e,o)=>`
${Fn(!1,e,o)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
attribute float aBlock;
attribute vec4 aPart;
attribute float aHold;
${ws}
${e.move?`${Cr(e)}
struct MoveIn { vec3 ext; vec3 rise; float block; float time; };
${So("body.move",e.move)}`:""}
void main() {
vec4 stands = texel(int(aBlock + 0.5), 11);
int i = int(stands.x + 0.5);
vec4 own = texel(i, 0), q = texel(i, 1);
vBlock = i;
vec4 axes = texel(i, 4), ext = texel(i, 3);
vec3 A = axisVec(axes.x), U = axisVec(axes.y), W_ = 1.0 - A - U;
float size = texel(i, 11).z;
vec3 at = position;
at.x += aHold * (dot(ext.xyz, A) / (size * stands.y) - 1.0);
vec3 out_ = normal;
vPart = aPart;
${e.move?`vec3 lift = unturn(q, (vec3(0.0, 1.0, 0.0) * uRigRot) * uStageRot);
moveAt(at, out_, vPart, MoveIn(vec3(dot(ext.xyz, A), dot(ext.xyz, U), dot(ext.xyz, W_)) / size, vec3(dot(lift, A), dot(lift, U), dot(lift, W_)), aBlock, uTime));`:""}
vP = turn(q, (A * at.x + U * at.y + W_ * at.z) * size);
vN = turn(q, A * out_.x + U * out_.y + W_ * out_.z);
vBox = unturn(q, vP);
${zr()}
}
`,bl=(e,o)=>`
${Fn(!0,e,o)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
uniform vec2 uFocus;
uniform float uSelected;
${Br(o)}
attribute float aBlock;
${Ms}
void main() {
int i = int(aBlock + 0.5);
vec4 own = texel(i, 0), q = texel(i, 1);
vec3 dir = turn(q, position * texel(i, 3).xyz);
float len = length(dir);
dir /= len;
readDrops(i, dir);
const float e = 0.004;
int asking = 0;
float t0 = 0.0, f0 = -min(drops[2].s.ext.x, min(drops[2].s.ext.y, drops[2].s.ext.z));
vec3 u2 = position * position;
float t = len / sqrt(sqrt(dot(u2, u2)));
vec3 probe = dir * t, vP = probe * 0.95;
float here, mine = 0.0, before = 1.0e3, after = 1.0e3, open = 1.0;
vN = dir;
bool seen = dot(dir, fromScreen(vec3(0.0, 0.0, 1.0))) > -0.7;
for (int n = 1; seen && n <= ${xs+4}; n++) {
float a, b, f1 = fieldAt(probe, a, b);
if (asking == 0) {
float g = max(f1, 0.5 * (a - b - ${Ge(sl)}));
if (abs(g) < ${Ge(il)} || n == ${xs}) {
vP = probe; here = f1; mine = a; before = apart[1]; after = apart[3];
asking = 1; probe = vP + vec3(e, 0.0, 0.0);
} else {
float slope = (g - f0) / (abs(t - t0) < 1.0e-5 ? 1.0e-5 : t - t0);
float go = n == 1 || slope < 0.15 ? -g : -g / slope;
t0 = t; f0 = g;
t = max(t + clamp(go, -0.25, 0.35), 0.02);
probe = dir * t;
}
}
else if (asking == 1) { vN.x = f1 - here; asking = 2; probe = vP + vec3(0.0, e, 0.0); }
else if (asking == 2) { vN.y = f1 - here; asking = 3; probe = vP + vec3(0.0, 0.0, e); }
else if (asking == 3) { vN.z = f1 - here; vN = normalize(vN); asking = 4; probe = vP + vN * ${Ge(ys)}; }
else { open = clamp(f1 / ${Ge(ys)}, 0.0, 1.0); break; }
}
vBox = unturn(q, vP);
vec3 vWorld;
bool next = after <= before;
float blend = smoothstep(-1.0, 1.0, (mine - min(before, after)) / ${Ge(e.mingle??.24)});
int j = next ? (i + 1) % COUNT : (i + COUNT - 1) % COUNT;
vec3 across = !next && i == 0 ? -uSeamShift : next && i == COUNT - 1 ? uSeamShift : vec3(0.0);
vec4 trade = texel(i, 10), theirs = texel(j, 10);
vToLight = mix(texel(i, 5).xyz, texel(j, 5).xyz + across, blend) - (own.xyz + vP);
float along = float(i) + 0.5 + 0.5 * dot(vBox, drops[2].s.travel) / max(dot(drops[2].s.ext, drops[2].s.travel), 1.0e-4);
vMelt = vec4(next ? blend : -blend, mix(texel(i, 4).w, texel(j, 4).w, blend),
mix(1.0 - min(abs(float(i) - uSelected), 1.0), 1.0 - min(abs(float(j) - uSelected), 1.0), blend), open);
vForm = vec4(drops[2].s.ext / drops[2].grow, float(i));
${zr()}
vPlace = vec4(vWorld.xy - uFocus, mix(trade.y, theirs.y, blend) + 0.85 * waveAt(along), crestAt(along));
vView = fromScreen(vec3((uLensAt - vWorld.xy) * uLens, 1.0 - uLens * vWorld.z));
}
`,bs=`
varying vec2 vAlong;
varying vec3 vOwn;
varying vec4 vOne, vTwo;
varying vec2 vPlace;
flat varying vec4 vWhose;
`,ks=e=>e.sheer.volume?`
flat varying vec4 vExt;
flat varying vec3 vRight, vRise;
`:"",kl=(e,o,i)=>`
${i?"#define LITE 1":""}
#define STRANDS ${er(e,i).strands}.0
#define STEPS ${er(e,i).steps}.0
${Fn(!1,e,o)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
uniform vec2 uFocus;
uniform vec3 uKeyDir;
uniform float uSelected;
uniform float uLantern;
${Br(o)}
attribute float aBlock;
${bs}${ks(e)}
${Cr(e)}
${So("body.sheer.strand",e.sheer.strand)}
void main() {
int i = int(aBlock + 0.5);
vec4 own = texel(i, 0), q = texel(i, 1), axes = texel(i, 4), ext = texel(i, 3), trade = texel(i, 10);
vec3 A = axisVec(axes.x), U = axisVec(axes.y), W_ = 1.0 - A - U;
#define INTO(v) vec3(dot(v, A), dot(v, U), dot(v, W_))
vec3 toLight = texel(i, 5).xyz - own.xyz;
StrandIn s;
s.strand = position.z; s.along = position.x; s.side = position.y;
s.size = texel(i, 11).z; s.ext = INTO(ext.xyz) / s.size;
s.right = INTO(unturn(q, fromScreen(vec3(1.0, 0.0, 0.0)))); s.rise = INTO(unturn(q, fromScreen(vec3(0.0, 1.0, 0.0)))); s.eye = INTO(unturn(q, fromScreen(vec3(0.0, 0.0, 1.0))));
s.key = INTO(unturn(q, uKeyDir)); s.toLight = INTO(unturn(q, toLight)) / s.size;
s.block = trade.x; s.isStep = ext.w; s.time = uTime;
s.near = uLantern * 1.25 / (1.0 + 1.6 * dot(toLight, toLight));
s.wake = clamp(s.near, 0.0, 1.0) + 0.30 * axes.w + 0.55 * crestAt(float(i) + 0.5) + trade.y + 0.85 * waveAt(float(i) + 0.5) + 0.25 * (1.0 - min(abs(float(i) - uSelected), 1.0));
vec3 at = vec3(0.0);
vOne = vTwo = vec4(0.0);
strandAt(s, at, vOne, vTwo);
${e.sheer.volume?`
vExt = vec4(s.ext, 0.0); vRight = s.right; vRise = s.rise;
if (position.z < -0.5 && at != vec3(0.0)) {
vec2 span = vec2(dot(s.ext, abs(s.right)), dot(s.ext, abs(s.rise)));
at = s.right * (position.x * 2.0 - 1.0) * (span.x + at.x) + s.rise * (position.y < 0.0 ? -span.y - at.y : span.y + at.z) + s.eye * 0.29;
vExt.w = 1.0;
}`:""}
vOwn = at; vAlong = position.xy; vWhose = vec4(trade.x, float(i), s.wake, s.near);
vec3 vP = turn(q, (A * at.x + U * at.y + W_ * at.z) * s.size);
vec3 vWorld;
${zr()}
vPlace = vWorld.xy - uFocus;
}
`,Al=(e,o,i)=>`
${i?"#define LITE 1":""}
${Fn(!1,e,o)}
uniform vec3 uAccent;
uniform vec3 uMist;
uniform float uExposure;
uniform float uDim;
uniform float uSelected;
${bs}${ks(e)}
${En(o)}
const float MARK_FAR = ${Ge(an*Zn/24)};
float markAt(vec3 own, float block, float isStep) {
vec4 axes = texel(int(vWhose.y + 0.5), 4), ext = texel(int(vWhose.y + 0.5), 3);
vec3 A = axisVec(axes.x), U = axisVec(axes.y);
float fit = glyphFit(ext.xyz, A);
return isStep < 0.5 ? MARK_FAR : glyphAt(block, glyphPlace(A * own.x + U * own.y + (1.0 - A - U) * own.z, A, U), fit) / fit;
}
${e.sheer.volume?`
precision highp sampler3D;
uniform sampler3D uStir;
vec4 stirAt(vec3 p) { return textureLod(uStir, p, 0.0); }
vec2 insideOf(vec3 o, vec3 d, vec3 E) { vec3 k = 1.0 / (d + vec3(1.0e-5)), a = -o * k, b = E * abs(k); vec3 n = a - b, f_ = a + b; return vec2(max(n.x, max(n.y, n.z)), min(f_.x, min(f_.y, f_.z))); }
${So("body.sheer.volume",e.sheer.volume)}`:""}
${So("body.sheer.look",e.sheer.look)}
void main() {
vec4 ext = texel(int(vWhose.y + 0.5), 3);
vec4 c;
${e.sheer.volume?`
if (vExt.w > 0.5) {
VolumeIn v;
v.ext = vExt.xyz; v.right = vRight; v.rise = vRise; v.eye = cross(vRight, vRise);
v.at = vec2(dot(vOwn, vRight), dot(vOwn, vRise)); v.from = v.right * v.at.x + v.rise * v.at.y; v.way = -v.eye;
v.one = vOne; v.two = vTwo; v.block = vWhose.x; v.wake = vWhose.z; v.near = vWhose.w; v.time = uTime; v.isStep = ext.w;
v.grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
c = volumeAt(v);
} else`:""} {
SheerIn s;
s.along = vAlong.x; s.side = vAlong.y; s.own = vOwn; s.one = vOne; s.two = vTwo;
s.block = vWhose.x; s.wake = vWhose.z; s.near = vWhose.w; s.time = uTime; s.isStep = ext.w;
c = sheerAt(s);
}
float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(vPlace)));
float dim = 1.0 - ${Ge(oe.dimSelected)} * uDim * min(abs(vWhose.y - uSelected), 1.0);
vec3 light = min(toSRGB(c.rgb * mist * dim * uExposure), 1.0);
gl_FragColor = vec4(light, max(clamp(c.a, 0.0, 1.0) * min(uExposure, 1.0), max(light.r, max(light.g, light.b))));
}
`,Sl=`
BodyIn pointHere() {
vec4 rest = texel(vBlock, 2), half_ = texel(vBlock, 3), axes = texel(vBlock, 4), light = texel(vBlock, 5), trade = texel(vBlock, 10), q = texel(vBlock, 1);
vec3 eye = normalize(vec3((uLensAt - vWorld.xy) * uLens, 1.0 - uLens * vWorld.z));
BodyIn b;
b.p = vP; b.n = normalize(vN); b.view = fromScreen(eye);
b.box = unturn(q, b.p); b.nBox = unturn(q, b.n); b.rest = rest.xyz + b.box; b.ext = b.form = half_.xyz;
b.travel = axisVec(axes.x); b.up = axisVec(axes.y);
b.screen = vWorld.xy - uFocus;
b.block = b.other = trade.x; b.blend = 0.0; b.open = 1.0; b.isStep = half_.w; b.made = texel(int(trade.x + 0.5), 11).y;
b.toLight = light.xyz - (texel(vBlock, 0).xyz + b.p); b.hold = texel(vBlock, 6).xyz;
float along = float(vBlock) + 0.5 + 0.5 * dot(b.box, b.travel) / max(dot(half_.xyz, b.travel), 1.0e-4);
b.emphasis = axes.w; b.selected = 1.0 - min(abs(float(vBlock) - uSelected), 1.0); b.crest = crestAt(along);
b.heat = trade.y + 0.85 * waveAt(along); b.away = trade.w;
b.part = vPart;
return b;
}
`,Tl=`
BodyIn pointHere() {
int i = SLOT;
vec4 half_ = texel(i, 3), axes = texel(i, 4), trade = texel(i, 10), q = texel(i, 1);
BodyIn b;
b.box = vBox; b.p = turn(q, vBox); b.rest = texel(i, 2).xyz + vBox; b.ext = half_.xyz; b.form = vForm.xyz;
b.n = normalize(vN); b.nBox = unturn(q, b.n); b.view = normalize(vView);
b.travel = axisVec(axes.x); b.up = axisVec(axes.y);
b.screen = vPlace.xy;
b.block = trade.x; b.other = skinOf((i + (vMelt.x < 0.0 ? COUNT - 1 : 1)) % COUNT); b.blend = abs(vMelt.x); b.open = vMelt.w;
b.isStep = half_.w; b.made = texel(int(trade.x + 0.5), 11).y;
b.toLight = vToLight; b.hold = texel(i, 6).xyz;
b.emphasis = vMelt.y; b.selected = vMelt.z; b.crest = vPlace.w;
b.heat = vPlace.z; b.away = trade.w;
b.part = vec4(0.0);
return b;
}
`,El=(e,o,i,r)=>`
${r?"#define LITE 1":""}
${Fn(!1,o,i)}
uniform vec3 uKeyDir;
uniform vec3 uFillDir;
uniform float uLantern;
uniform vec3 uAccent;
uniform vec2 uFocus;
uniform vec3 uMist;
uniform float uExposure;
uniform float uDim;
uniform float uSelected;
uniform vec4 uDoorLight;
uniform vec3 uDoorView;
uniform float uGlow[COUNT];
${Br(i)}
${e?Ms+`
  #define SLOT int(vForm.w + 0.5)`:ws+`
  #define SLOT vBlock`}
${Gn}
float lightFall(vec3 toLight) { return lanternFall(dot(toLight, toLight)); }
const float ROUND = ${Ge(o.round??.02)};
${Kt.map((l,n)=>`vec4 near${n}, wide${n};   // where neighbour ${l>0?"+":""}${l} stands, how much it counts; its half extents, how much it can keep the key from this block`).join(`
  `)}
vec4 sunOwn, lampOwn, lampBy;
float sunlit = 1.0;
void standBeside() {
${Kt.map((l,n)=>`near${n} = texel(SLOT, ${cn+n*2}); wide${n} = texel(SLOT, ${cn+n*2+1});`).join(`
    `)}
sunOwn = texel(SLOT, ${cn+Kt.length*2}); lampOwn = texel(SLOT, ${cn+Kt.length*2+1}); lampBy = texel(SLOT, ${cn+Kt.length*2+2});
}
float neighbour(int k, out vec3 at, out vec3 ext) {
at = k < 0 ? near0.xyz : near1.xyz; ext = k < 0 ? wide0.xyz : wide1.xyz;
return k < 0 ? near0.w : near1.w;
}
float skinOf(vec3 p, vec3 ext) {
vec3 d = abs(p) - ext + ROUND;
return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0) - ROUND;
}
float wallShadow(vec3 p, vec3 n, vec3 oc, vec3 oh) {
float rise = dot(oc - p, n) + dot(oh, abs(n)) - ${Ge(oe.aoBias)};
if (rise <= 0.0) return 0.0;
vec3 gap = max(abs(p - oc) - oh, 0.0) * (1.0 - abs(n));
float d = length(gap) + ${Ge(oe.aoBias)};
return 0.5 * (1.0 - d / sqrt(d * d + rise * rise));
}
vec2 shadeOf(vec3 box, vec3 n, vec4 near, vec3 ext) {
vec3 p = box - near.xyz;
float a = clamp(1.0 - skinOf(p + n * 0.022, ext) / 0.022, 0.0, 1.6), c = clamp(1.0 - skinOf(p + n * 0.085, ext) / 0.085, 0.0, 1.6);
return vec2(near.w * wallShadow(box, n, near.xyz, ext), 1.0 - near.w * min(0.36 * a + 0.30 * c, 0.94));
}
float neighbourShade(vec3 box, vec3 n) {
vec2 s = vec2(0.0, 1.0), one;
${Kt.map((l,n)=>`if (near${n}.w > 0.0) { one = shadeOf(box, n, near${n}, wide${n}.xyz); s = vec2(s.x + one.x, s.y * one.y); }`).join(`
    `)}
return 1.0 - (1.0 - min(s.x, 0.62)) * s.y;
}
float inWay(vec3 p, vec3 inv, vec3 ext, float most) {
vec3 h = ext - 0.29 * ROUND, mid = p * inv, w = h * abs(inv), lo = mid - w, hi = mid + w;
float t0 = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(min(hi.x, min(hi.y, hi.z)), most);
return smoothstep(0.0, ${Ge(oe.castSoft[0])} + ${Ge(oe.castSoft[1])} * t0, t1 - t0);
}
vec3 inverse_(vec3 dir) { return 1.0 / mix(dir, vec3(1.0e-4), vec3(lessThan(abs(dir), vec3(1.0e-4)))); }
float openTo(vec3 box, vec3 dir, float most, vec3 by) {
vec3 inv = inverse_(dir);
float open = 1.0;
${Kt.map((l,n)=>`if (by.${"xyz"[n]} > 0.0) open *= 1.0 - by.${"xyz"[n]} * inWay(near${n}.xyz - box, inv, wide${n}.xyz, most);`).join(`
    `)}
return open;
}
float openTo(vec3 box, vec3 dir, float most) { return openTo(box, dir, most, vec3(${Kt.map((l,n)=>`near${n}.w`).join(", ")})); }
float keyTone(vec3 n) {
float key = pow(0.5 + 0.5 * dot(n, uKeyDir), ${Ge(oe.keyWrapPower)});
float fill = pow(0.5 + 0.5 * dot(n, uFillDir), ${Ge(oe.fillWrapPower)});
return ${Ge(oe.ambient)} + ${Ge(oe.key)} * key * sunlit + ${Ge(oe.fill)} * fill;
}
float mirrorOpen(BodyIn b, vec3 n) { return openTo(b.box + b.nBox * 0.012, unturn(texel(SLOT, 1), reflect(-b.view, n)), 1.0e3); }
${Cr(o)}
${o.clear?`uniform sampler2D uAir;
uniform vec2 uAirFrame;
vec3 airBehind(vec2 bent) { return pow(textureLod(uAir, gl_FragCoord.xy / uAirFrame + bent * vec2(uAirFrame.y / uAirFrame.x, 1.0), 0.0).rgb, vec3(2.2)); }
struct Crossing {
float far;
vec3 at, wall;
vec3 from, way;
float held;
};
float wallAhead(vec3 p, vec3 d, vec3 ext) { vec3 t = (sign(d) * ext - p) / (abs(d) + 1.0e-4) * sign(d); return max(min(t.x, min(t.y, t.z)), 0.0); }
vec3 wallNormal(vec3 q, vec3 ext, float round_) { vec3 e = max(abs(q) - ext + round_, 0.0); e *= e; return normalize(e * sign(q) + 1.0e-6); }
Crossing cross_(vec3 p, vec3 n, vec3 v, vec3 ext, float round_, float ior) {
Crossing c; vec3 r = refract(v, n, 1.0 / ior);
c.far = wallAhead(p, r, ext); c.at = p + r * c.far; c.wall = wallNormal(c.at, ext, round_);
float a = max(dot(r, c.wall), 0.0), k = 1.0 - ior * ior * (1.0 - a * a);
c.held = smoothstep(0.10, -0.02, k); c.from = c.at; c.way = ior * r + (sqrt(max(k, 0.0)) - ior * a) * c.wall;
if (c.held > 0.5) {
vec3 b = reflect(r, -c.wall); float t = wallAhead(c.at * 0.999, b, ext); c.far += t; c.from = c.at + b * t;
vec3 w = wallNormal(c.from, ext, round_); a = max(dot(b, w), 0.0); k = 1.0 - ior * ior * (1.0 - a * a);
c.way = k > 0.0 ? ior * b + (sqrt(k) - ior * a) * w : reflect(b, -w);
}
c.way = normalize(c.way);
return c;
}
float besideThat(vec3 p, vec3 d, out int slot, out vec3 n, out float off) {
vec3 inv = inverse_(d); float home = 0.0; off = 1.0e3; n = vec3(0.0); slot = 0;
${Kt.map((l,n)=>`if (near${n}.w > 0.0) { vec3 h = wide${n}.xyz, m = (near${n}.xyz - p) * inv, w = h * abs(inv), lo = m - w, hi = m + w; float t0 = max(lo.x, max(lo.y, lo.z)), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 > max(t0, 0.0) && t0 < off) { off = max(t0, 0.0); home = near${n}.w * smoothstep(0.0, 0.06, t1 - max(t0, 0.0)); n = -sign(d) * step(vec3(t0 - 1.0e-4), lo); slot = (SLOT + ${l} + COUNT) % COUNT; } }`).join(`
    `)}
return home;
}
vec2 airPlace(vec3 d, float reach) { d.y *= d.y < 0.0 ? 0.45 : 1.0; vec2 at = gl_FragCoord.xy / uAirFrame + d.xy / (abs(d.z) + 0.55) * reach * vec2(uAirFrame.y / uAirFrame.x, 1.0); return 1.0 - abs(1.0 - abs(at)); }
vec3 linearNear(vec3 c) { return c * c * (0.8 + 0.2 * c); }
vec3 airThatWay(vec3 d) { return linearNear(textureLod(uAir, airPlace(d, 0.26), 0.0).rgb); }
vec3 airParted(vec3 d, float much) {
#ifdef LITE
return airThatWay(d);
#else
vec4 c = vec4(textureLod(uAir, airPlace(d, 0.26 * (1.0 - much)), 0.0).rg, textureLod(uAir, airPlace(d, 0.26 * (1.0 + much)), 0.0).gb);
return linearNear(vec3(c.x, 0.5 * (c.y + c.z), c.w));
#endif
}`:""}
${En(i)}
${So("body.look",o.look)}
${e?Tl:Sl}
void main() {
BodyIn b = pointHere();
b.count = ${Ge(i)}; b.power = uLantern; b.time = uTime;
int before = (SLOT + COUNT - 1) % COUNT;
b.joint = vec2(uGlow[before], uGlow[SLOT]);
b.door = abs(float(SLOT) - uDoor.x) < 0.5 ? uDoor.y : 0.0;
${e?"b.doorAt = vec3(0.0); if (uDoor.x > -0.5) ":""}b.doorAt = uDoorAxes * (b.rest + b.up * texel(SLOT, 0).w - uDoorO);
b.seen = 1.0;
${e?"":`standBeside();
vec3 off = b.box + b.nBox * 0.03;
vec3 sunBy = vec3(${Kt.map((l,n)=>`wide${n}.w`).join(", ")});
if (sunBy.x + sunBy.y + sunBy.z > 0.0) sunlit = mix(1.0, mix(${Ge(1-oe.cast)}, 1.0, openTo(off, sunOwn.xyz, 1.0e3, sunBy)), smoothstep(-0.35, 0.05, dot(b.nBox, sunOwn.xyz)));
if (lampBy.x + lampBy.y + lampBy.z > 0.0) {
vec3 lamp = lampOwn.xyz - b.box;
float far = length(lamp);
b.seen = openTo(off, lamp / max(far, 1.0e-3), max(far - 0.06, 0.0), lampBy.xyz);
}`}
b.doorView = uDoorView; b.doorDepth = uDoor.w; b.doorLight = uDoorLight;
Lit lit = lookAt(b);
float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(b.screen)));
float dim = 1.0 - ${Ge(oe.dimSelected)} * uDim * (1.0 - b.selected);
vec3 color = toSRGB((lit.tone * mist * dim + lit.glow) * uExposure);
color += grain(gl_FragCoord.xy, uTime, ${Ge(oe.grainAmount)});
gl_FragColor = vec4(color, 1.0);
}
`,Ll={stretch:.02,stretchMost:.32,strike:.55,omega:17,zeta:.17,lag:.55,lagMost:.2,lagOmega:15,lagZeta:.2,ripple:.007,rippleMost:.03,rippleDecay:2.2,rippleSpeed:13};function Fl(e,o){let i={...Ll,...o},r=new Float32Array(e*3),l=new Float32Array(e*3),n=new Float32Array(e*3),m=new Float32Array(e*3),M=new Float32Array(e*3),g=new Float32Array(e*3).map((S,h)=>h%3?0:1),w=new Float32Array(e),v=new Float32Array(e),f=new Float32Array(e),b=(S,h)=>h*Math.tanh(S/h);return{grow:l,lag:m,ripple:w,phase:v,from:g,still(){for(let S of[r,l,n,m,M,w])S.fill(0)},step(S,h,T){let p=Math.max(1,Math.ceil(S/cl)),x=S/p;f.fill(0);for(let c=0;c<e;c++){let u=c*3,L=Math.hypot(r[u],r[u+1],r[u+2]),I=Math.hypot(h[u],h[u+1],h[u+2]),_=[Math.abs(h[u]),Math.abs(h[u+1]),Math.abs(h[u+2])],H=(_[0]+_[1]+_[2])/3,O=Math.max(0,L-I);for(let y=0;y<3;y++){let D=h[u+y]-r[u+y];M[u+y]-=D*i.lag,L>.001&&(n[u+y]-=O*i.strike*((r[u+y]/L)**2-1/3)*1.5);let G=b((_[y]-H)*i.stretch,i.stretchMost);for(let $=0;$<p;$++)n[u+y]+=(-(l[u+y]-G)*i.omega*i.omega-2*i.zeta*i.omega*n[u+y])*x,l[u+y]+=n[u+y]*x,M[u+y]+=(-m[u+y]*i.lagOmega*i.lagOmega-2*i.lagZeta*i.lagOmega*M[u+y])*x,m[u+y]+=M[u+y]*x}if(O>.6&&O>L*.25){f[c]=O*i.ripple;for(let y=0;y<3;y++)g[u+y]=r[u+y]/L;v[c]=0}v[c]+=i.rippleSpeed*S;for(let y=0;y<3;y++)r[u+y]=h[u+y]}let s=Math.exp(-i.rippleDecay*S);for(let c=0;c<e;c++){let u=T[c],L=T[(c+e-1)%e],I=T[(c+1)%e],_=.45*Math.max(f[L],f[I]);_>f[u]&&_>w[u]&&(v[u]=0,g.set([f[I]>f[L]?1:-1,0,0],u*3)),w[u]=Math.min(i.rippleMost,w[u]*s+Math.max(f[u],_)),w[u]<1e-5&&(w[u]=0)}},most:{grow:.5,lag:i.lagMost},soft:b}}function As(e,o,i=null,r=null){let l=nt.body,n=l.kind==="soft",{blocks:m,gap:M,pivot:g,sideCentre:w}=e,v=m.length,f=new Float32Array(v*vt*4),b=new Float32Array(f.length).fill(NaN),S=new Co({data:f,width:vt,height:v,format:"rgba32f",filter:"nearest"}),h=(C,W,ne,se,ce,ve)=>{let Me=(C*vt+W)*4;f[Me]=ne,f[Me+1]=se,f[Me+2]=ce,f[Me+3]=ve},T=m.map((C,W)=>C.step<0?0:(m[(W+1)%v].step<0?1:0)+(C.step===0?2:0));m.forEach((C,W)=>{h(W,0,...C.center,0),h(W,1,0,0,0,1),h(W,2,...C.center,C.side),h(W,3,...C.half,C.step>=0?1:0),h(W,4,C.travel,C.tread,0,0),h(W,5,0,1e3,0,0),h(W,6,0,0,0,T[W]),h(W,7,0,0,0,0),h(W,8,0,0,0,0),h(W,9,1,0,0,0),h(W,10,W,0,0,0),h(W,11,W,C.half[C.travel],1,0)});let p=()=>{for(let C=0;C<f.length;C++)if(f[C]!==b[C]){b.set(f),S.needsUpdate=!0;return}},x=new fe,s=new po,c=new fe(...oe.keyDir).normalize(),u=new fe,L=new fe,I=(C,W,ne)=>{let se=Math.min(1,Math.max(0,(ne-C)/(W-C)));return se*se*(3-2*se)},_=.012,H=l.seat??0,O=new Float32Array(v);function y(C){for(let W=0;W<v;W++){let ne=W*vt*4,se=ne+cn*4,ce=se+Kt.length*8,ve=ce+4,Me=ce+8;s.set(-f[ne+4],-f[ne+5],-f[ne+6],f[ne+7]),u.copy(c).applyQuaternion(s),L.set(f[ne+20]-f[ne],f[ne+21]-f[ne+1],f[ne+22]-f[ne+2]).applyQuaternion(s),f[ce]=u.x,f[ce+1]=u.y,f[ce+2]=u.z,f[ve]=L.x,f[ve+1]=L.y,f[ve+2]=L.z;let We=1-I(3,4.2,L.length()),gt=1;Kt.forEach((_e,$t)=>{let ut=(W+_e+v)%v,jt=ut*vt*4,pe=se+$t*8,ft=W+_e<0?-1:W+_e>=v?1:0;x.set(f[jt]-f[ne]+ft*C.x,f[jt+1]-f[ne+1]+ft*C.y,f[jt+2]-f[ne+2]+ft*C.z).applyQuaternion(s);let Ft=(_e===2&&m[W].side===m[ut].side?0:1)*(1-f[ne+43])*(1-f[jt+43])*(1-O[ut]),Pt=Ft,Ht=Ft,Fe=0,Ze=-1/0;for(let Ye=0;Ye<3;Ye++){let dt=x.getComponent(Ye),Pe=f[jt+12+Ye]-H,xt=f[ne+12+Ye],ro=u.getComponent(Ye),co=L.getComponent(Ye);f[pe+Ye]=dt,f[pe+4+Ye]=Pe,(ro>0?dt+Pe<=-xt+_:dt-Pe>=xt-_)&&(Pt=0),(dt+Pe<=Math.min(-xt,co)+_||dt-Pe>=Math.max(xt,co)-_)&&(Ht=0);let zo=Math.abs(co-dt)-Pe;Ze=Math.max(Ze,zo),Fe+=Math.max(zo,0)**2}gt*=1-Ft*(1-I(0,.09,Fe>0?Math.sqrt(Fe):Ze)),f[pe+3]=Ft,f[pe+7]=Pt,f[Me+$t]=Ht*We});for(let _e=0;_e<Kt.length;_e++)f[Me+_e]*=gt}}let D=l.notes?new Co({data:new Float32Array(v*l.notes.count*4),width:l.notes.count,height:v,format:"rgba32f",filter:"nearest"}):null,G=NaN,$={lift:0,emphasis:0,aloft:0},q=C=>{if(!(!D||C===G&&!l.notes.changed?.())){G=C;for(let W=0;W<v;W++){let ne=f[(W*vt+11)*4]*vt*4;$.lift=f[ne+3],$.emphasis=f[ne+19],$.aloft=f[ne+43];for(let se=0;se<l.notes.count;se++)D.data.set(l.notes.at(W,se,C,$),(W*l.notes.count+se)*4)}D.needsUpdate=!0}},B={...o.uniforms,...tn,uBlocks:{value:S},uNotes:{value:D},uStageRot:{value:new ot},uRigRot:{value:new ot},uPivot:{value:new fe(...g)},uSeamShift:{value:new fe(...M)},uSeamNear:{value:Math.hypot(...M)},uLens:{value:0},uLensAt:{value:new pt},uKeyDir:{value:new fe(...oe.keyDir).normalize()},uFillDir:{value:new fe(...oe.fillDir).normalize()},uLantern:{value:0},uAccent:{value:new fe(...Qt.accentLinear)},uFocus:{value:new pt},uMist:{value:new fe(1,2,oe.mistFloor)},uTime:{value:0},uExposure:{value:1},uDim:{value:0},uSelected:{value:-1},uSwell:{value:new pt},uGlow:{value:new Float32Array(v)},uDoor:{value:new Po(-1,0,-1,oe.doorDepth)},uDoorO:{value:new fe},uDoorAxes:{value:new ot},uWave:{value:[0,1,2,3].map(()=>new fe)},uDoorLight:{value:new Po(0,10,0,0)},uDoorView:{value:new fe(1,1,1).normalize()},uSideRot:{value:[new ot,new ot,new ot]},uSideOff:{value:[new fe,new fe,new fe]},uAssembled:{value:1},uCorner:{value:new fe(1,1,1)},uSeamDepth:{value:0},uDoorHold:{value:0},uDoorShift:{value:new fe},uDoorBounce:{value:0}},K=m.map((C,W)=>W),U=K.filter(C=>m[C].side===2&&m[C].step>=0),Z=K.filter(C=>m[C].side===0),F=K.filter(C=>!U.includes(C));i!==null&&(F.splice(0,F.length,i),U.length=Z.length=0);let R=El(n,l,v,oo),V=(n?bl:Ml)(l,v);r?.({name:"bodies",vertex:V,fragment:R});let J,te=null;if(n){let C=Math.round((l.detail??18)*(oo?.7:1));J=gl(Math.max(12,Math.min(C,Math.floor(Math.sqrt(ll/(v*6)))-1)))}else{let C=W=>m[W].center[0]+m[W].center[1]+m[W].center[2];for(let W of[F,U,Z])W.sort((ne,se)=>C(se)-C(ne));te=vl(e,l.mesh,oo,!!l.move,i),J=W=>{let ne=te.make();return te.list(ne,W),ne}}let re={ref:1,test:"always",pass:"replace"},t={ref:1,test:"equal",pass:"keep",...n?{mask:0}:{}},a=[F,U,Z],d=new Float32Array(v),A=[],z=(C,W)=>d[W]-d[C],E=C=>Math.hypot(f[(C*vt+3)*4],f[(C*vt+3)*4+1],f[(C*vt+3)*4+2])*1.35+.2;function N(C){for(let W=0;W<v;W++){let ne=W*vt*4;d[W]=f[ne]*C[0]+f[ne+1]*C[1]+f[ne+2]*C[2]}Jn(ee[0].geometry,F.sort(z)),Jn(ee[1].geometry,U.sort(z)),A.length=0;for(let W of Z.sort(z))U.some(se=>{let ce=W*vt*4,ve=se*vt*4,Me=d[W]-d[se],We=E(W)+E(se);return(f[ce]-f[ve])**2+(f[ce+1]-f[ve+1])**2+(f[ce+2]-f[ve+2])**2-Me*Me<We*We})&&A.push(W);Jn(ee[2].geometry,A)}let ee=[["bodies",!1,null],["bodies: near end",!1,re],["bodies: far start, restated",!0,t]].map(([C,W,ne],se)=>new Ct({name:C,order:se,uniforms:{...B,uRestated:{value:W?1:0}},geometry:J(a[se]),vertex:V,fragment:R,stencil:ne})),X=l.sheer?xe():null,de=X?[...ee,...X.draws]:ee;function xe(){let C=wl(er(l,oo)),W=kl(l,v,oo),ne=Al(l,v,oo),se=l.sheer.volume?xl():null,ce=(We,gt,_e,$t,ut)=>({slots:_e,list:[],draw:new Ct({name:We,order:gt,geometry:C(Math.max(1,_e.length)),vertex:W,fragment:ne,stencil:ut,uniforms:{...B,uRestated:{value:$t},...se?{uStir:{value:se}}:{}},depth:{test:!0,write:!1},blend:"over",twoSided:!0,visible:!1})}),ve=[ce("veils",3,F.concat(Z.filter(We=>!F.includes(We))),0,null)];if(i!==null)return{parts:ve,hold:null,stir:se,draws:ve.map(We=>We.draw)};ve.push(ce("veils: near end",3.4,U,0,null),ce("veils: far start, restated",3.6,Z,1,{...t,mask:0}));let Me=new Ct({name:"veils: the far start in depth",order:3.2,geometry:J(Z),vertex:V,fragment:"void main() { gl_FragColor = vec4(1.0); }",uniforms:{...B,uRestated:{value:1}},colour:!1,visible:!1});return{parts:ve,hold:Me,stir:se,draws:[...ve.map(We=>We.draw),Me]}}let me="";function $e(C){let W="";for(let ce=0;ce<v;ce++)O[ce]=l.sheer.of(Be[ce],B.uTime.value),W+=O[ce]>=1?"1":"0";for(let ce=0;ce<v;ce++){let ve=ce*vt*4;d[ce]=f[ve]*C[0]+f[ve+1]*C[1]+f[ve+2]*C[2]}let ne=B.uLens.value>$r;for(let ce of X.parts){ce.list.length=0;for(let ve of ce.slots)O[ve]>0&&ce.list.push(ve);if(ce.list.sort((ve,Me)=>d[ve]-d[Me]),ce.draw.visible=ce.list.length>0,ce.draw.visible){Jn(ce.draw.geometry,ce.list);let ve=er(l,oo),Me=l.sheer.few?Math.max(...ce.list.map(We=>l.sheer.few(Be[We],B.uTime.value)??ve.strands)):ve.strands;ce.draw.geometry.ranges[0][1]=(l.sheer.volume?6:0)+Me*ve.steps*18}}X.hold&&(X.hold.visible=X.parts[1].draw.visible&&!ne,ne&&(X.parts[2].draw.visible=!1));let se=W!==me;return me=W,se}let he=n?Fl(v,l.motion):null,Ne=new Float32Array(v*3),Ve=new Float32Array(v*3),et=new Float32Array(v*3),Be=m.map((C,W)=>W),Lt=new Uint8Array(v),rt=m.map(C=>[C.travel,C.tread,3-C.travel-C.tread]),no=NaN,Rt=!0,qe=!1,Ae=0,tt=[0,0,0],ye=new fe,It=new po,je=new po,P=C=>{let W=C.elements;return W[0]===1&&W[4]===1&&W[8]===1};return{draws:de,uniforms:B,count:v,door:l.door,clear:C=>C>=0&&O[C]>.5,echo:l.echo!==!1,get wobbling(){return Ae>.005},setDynamics(C,W,ne,se,ce,ve,Me=null){let We=Math.min(B.uTime.value-no,Y.maxFrame),gt=We>0&&!Rt,_e=!1;for(let pe=0;pe<3;pe++)(!P(B.uSideRot.value[pe])||B.uSideOff.value[pe].lengthSq()>0)&&(_e=!0);let $t=!1;for(let pe=0;pe<v;pe++){let ft=m[pe],Ee=pe*3,Ft=rt[pe];for(let Fe=0;Fe<3;Fe++)ye.setComponent(Fe,ft.center[Fe]+(Fe===ft.tread?C[pe]:0)+(se?se[Ee+Fe]:0));if(ve?It.set(ve[pe*4],ve[pe*4+1],ve[pe*4+2],ve[pe*4+3]):It.identity(),_e){let Fe=w[ft.side],Ze=B.uSideRot.value[ft.side];ye.set(ye.x-Fe[0],ye.y-Fe[1],ye.z-Fe[2]).applyMatrix3(Ze).add(B.uSideOff.value[ft.side]),ye.x+=Fe[0],ye.y+=Fe[1],ye.z+=Fe[2],It.premultiply(je.setFromMatrix3(Ze))}h(pe,0,ye.x,ye.y,ye.z,C[pe]),h(pe,1,It.x,It.y,It.z,It.w),f[(pe*vt+4)*4+3]=W[pe];let Pt=Me?Me.depth[pe]:0,Ht=Me?Me.skin[pe]:pe;if(Me){let Fe=Me.size[pe];for(let Ze=0;Ze<3;Ze++)f[(pe*vt+3)*4+Ze]=ft.half[Ze]*Fe*(Ze===ft.travel?Me.stretch[pe]:1);h(pe,10,Ht,Me.heat[pe],Pt,Me.aloft[pe]),f[(pe*vt+11)*4+2]=Fe,Be[pe]!==Ht&&(Be[pe]=Ht,$t=!0)}if(he){let Fe=Ht*3,Ze=Me&&Me.stand[pe]>0?1:0,Ye=!Ze&&!Lt[Ht]&&se&&ce,dt=ne.view;for(let Pe=0;Pe<3;Pe++){let xt=ye.getComponent(Pe)-Pt*dt[Pe],ro=se?Me?Me.chain[Ee+Pe]:se[Ee+Pe]:0;tt[Pe]=gt?Ye?(xt-ro-(Ne[Fe+Pe]-Ve[Fe+Pe]))/We+ce[Ee+Pe]:(xt-Ne[Fe+Pe])/We:0,Ne[Fe+Pe]=xt,Ve[Fe+Pe]=ro}Lt[Ht]=Ze,It.invert(),ye.fromArray(tt).applyQuaternion(It);for(let Pe=0;Pe<3;Pe++)et[Fe+Pe]=ye.getComponent(Ft[Pe])}}if(q(B.uTime.value),Me)for(let pe=0;pe<Me.waves.length;pe++)B.uWave.value[pe].fromArray(Me.waves[pe]);if($t&&Be.forEach((pe,ft)=>{f[(pe*vt+11)*4]=ft}),te){let pe=!_e&&B.uLens.value===0&&!(ve&&ve.some((Ee,Ft)=>Ft%4!==3&&Math.abs(Ee)>.001)),ft=X?$e(ne.view):!1;if($t||ft||pe!==qe){qe=pe;let Ee=Ft=>Ft.filter(Pt=>O[Pt]<1).map(Pt=>Be[Pt]);ee.forEach((Ft,Pt)=>te.list(Ft.geometry,Ee(a[Pt]),pe)),X?.hold&&te.list(X.hold.geometry,Ee(Z),pe)}}if(he){gt?he.step(We,et,Be):B.uTime.value===no&&he.still();let{grow:pe,lag:ft,ripple:Ee,phase:Ft,from:Pt,most:Ht,soft:Fe}=he;Ae=0;for(let Ze=0;Ze<v;Ze++){let Ye=Be[Ze],dt=Ye*3,Pe=Ze*vt*4;rt[Ze].forEach((xt,ro)=>{f[Pe+28+xt]=Fe(pe[dt+ro],Ht.grow),f[Pe+32+xt]=Fe(ft[dt+ro],Ht.lag),f[Pe+36+xt]=Pt[dt+ro]}),f[Pe+31]=Ee[Ye],f[Pe+35]=Ft[Ye];for(let xt=0;xt<3;xt++)Ae=Math.max(Ae,Math.abs(pe[dt+xt]),Math.abs(ft[dt+xt]));Ae=Math.max(Ae,2*Ee[Ye])}}no=B.uTime.value,Rt=!1;let ut=ne.view,jt=n&&!_e?M[0]*ut[0]+M[1]*ut[1]+M[2]*ut[2]:ne.offset;B.uSeamNear.value=jt,n&&N(ut),de[2].visible=B.uLens.value<=$r&&(!n||A.length>0),B.uSeamShift.value.set(jt*ut[0],jt*ut[1],jt*ut[2]),n||y(B.uSeamShift.value),p()},setLights(C,W){for(let ne=0;ne<v;ne++){ye.fromArray(C,ne*3);let se=ne*vt*4;if(f[se+43]>0){let ce=f[se],ve=f[se+1],Me=f[se+2];ye.set(ye.x-ce,ye.y-ve,ye.z-Me).applyQuaternion(It.set(f[se+4],f[se+5],f[se+6],f[se+7])),ye.x+=ce,ye.y+=ve,ye.z+=Me}h(ne,5,ye.x,ye.y,ye.z,0),h(ne,6,W[ne*3],W[ne*3+1],W[ne*3+2],T[ne])}n||y(B.uSeamShift.value),p()},dispose(){de.forEach(C=>C.geometry.dispose()),te?.dispose(),S.dispose(),X?.stir?.dispose(),D?.dispose(),o.dispose()}}}var Hr=io.haloSize,Pl=oe.lightRadius,Ol=io.bloom,Nr=io.trailPoints,Dl=io.trailSize,qr=io.blend==="over",_r={halo:qr?2.5:-5,trail:-4,core:10},Ss=nt.body?.door,Rl=`
varying vec2 vUv;
varying vec2 vWorld;
void main() {
vUv = uv * 2.0 - 1.0;
vWorld = (modelMatrix * vec4(position, 1.0)).xy;
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,Il=`
precision highp float;
uniform vec3 uAccent;
uniform float uPower;
uniform float uWeight;
uniform float uTime;
uniform vec2 uMaskO, uMaskU, uMaskV;
uniform float uMaskOn;
uniform float uPart;
varying vec2 vUv;
varying vec2 vWorld;
${mo}
${Do("light",$a)}
void main() {
float seen = 1.0;
if (uMaskOn > 0.0) {
vec2 w = vWorld - uMaskO;
float det = uMaskU.x * uMaskV.y - uMaskU.y * uMaskV.x;
vec2 ab = vec2(w.x * uMaskV.y - w.y * uMaskV.x, uMaskU.x * w.y - uMaskU.y * w.x) / det;
${Ss==="round"?"vec2 edge = vec2(0.5 - length(ab - 0.5)); edge /= max(fwidth(edge), 1.0e-6);":"vec2 edge = min(ab, 1.0 - ab) / max(fwidth(ab), 1.0e-6);"}
seen = mix(1.0, clamp(min(edge.x, edge.y) + 0.5, 0.0, 1.0), uMaskOn);
}
float r = length(vUv) * ${(Hr/2).toFixed(3)};
vec3 c = lightAt(LightIn(r, vUv, gl_FragCoord.xy, uPower, uPart, uTime));
gl_FragColor = vec4(max(c, 0.0) * uWeight * seen, ${qr?"clamp(lightCover(LightIn(r, vUv, gl_FragCoord.xy, uPower, uPart, uTime)), 0.0, 1.0) * uWeight * seen":"1.0"});
}
`;function Ts(){let e={uAccent:{value:new fe(...Qt.accentDisplay)},uTime:{value:0},uMaskO:{value:new pt},uMaskU:{value:new pt(1,0)},uMaskV:{value:new pt(0,1)},uMaskOn:{value:0}},o={...e,uPower:{value:0},uWeight:{value:1}},i={...e,uPower:o.uPower,uWeight:{value:0}},r=Hn(Hr,Hr),l=new yn,n=new yn,m=(p,x,s,c)=>new Ct({name:p,order:s===1?_r.core:_r.halo,uniforms:{...x,uPart:{value:s}},geometry:r,model:c,depth:!1,blend:qr?"over":"screen",vertex:Rl,fragment:Il}),M=m("light: halo",o,0,l),g=m("light: halo, far end",i,0,n),w=m("light: core",o,1,l),v=m("light: core, far end",i,1,n);v.visible=g.visible=!1;let f=new Qe(new Float32Array(Nr*2*3),3,{dynamic:!0}),b=new Qe(new Float32Array(Nr*2),1,{dynamic:!0}),S=new Jt({attributes:{position:f,aFade:b},mode:"points"}),h={uAccent:e.uAccent,uPixelsPerBeam:{value:100}},T=new Ct({name:"light: trail",order:_r.trail,uniforms:h,geometry:S,depth:!1,blend:"screen",vertex:`
uniform float uPixelsPerBeam;
attribute float aFade;
varying float vFade;
void main() {
vFade = aFade;
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
gl_PointSize = ${Dl.toFixed(2)} * uPixelsPerBeam * (0.35 + 0.65 * aFade);
}
`,fragment:`
precision highp float;
uniform vec3 uAccent;
varying float vFade;
void main() {
float d = length(gl_PointCoord - 0.5) * 2.0;
gl_FragColor = vec4(uAccent * max(exp(-d * d * 3.5) - 0.03, 0.0) * vFade * ${io.trailGain.toFixed(3)}, 1.0);
}
`});return{uniforms:o,trailUniforms:h,trailPoints:Nr,coreRadius:Pl,bloomRadius:Math.sqrt(Ol*Math.log(30)),draws:[M,g,w,v,T],setLight(p,x,s,c,u){l.makeTranslation(p.x,p.y,s),o.uPower.value=c,o.uWeight.value=1-u,v.visible=g.visible=u>0,v.visible&&(n.makeTranslation(x.x,x.y,s),i.uWeight.value=u)},setMask(p,x,s,c){Ss==="swallow"&&(p=0),e.uMaskOn.value=p,p>0&&(e.uMaskO.value.set(x.x,x.y),e.uMaskU.value.set(s.x,s.y),e.uMaskV.value.set(c.x,c.y))},setTrailPoint(p,x,s,c,u,L){f.setXYZ(2*p,x.x,x.y,c),b.array[2*p]=u*(1-L),f.setXYZ(2*p+1,s.x,s.y,c),b.array[2*p+1]=u*L},commitTrail(){f.needsUpdate=!0,b.needsUpdate=!0},dispose(){r.dispose(),S.dispose()}}}var Es=Ut.ambientCount,$l=Ut.burstCount,Wr=Ut.burstLife,zl=1,vo=e=>e.toFixed(4);function Ls(){let e=Es+$l,o=new Float32Array(e*4),i=new Float32Array(e),r=1337,l=()=>(r=r*16807%2147483647)/2147483647;for(let g=0;g<e;g++)o.set([l(),l(),l(),l()],g*4),i[g]=g<Es?0:1;let n=new Jt({attributes:{position:new Qe(new Float32Array(e*3),3),aSeed:new Qe(o,4),aKind:new Qe(i,1)},mode:"points"}),m={uTime:{value:0},uExtent:{value:new pt(10,6)},uPixelRatio:{value:1},uLight:{value:new fe},uAccent:{value:new fe(...Qt.accentDisplay)},uBurstAt:{value:new fe},uBurstTime:{value:-100},uBurstDir:{value:new pt(0,1)},uBurstGain:{value:1},uFade:{value:0},uParallax:{value:new pt},uLens:{value:0},uLensAt:{value:new pt},uDolly:{value:0}};return{draw:new Ct({name:"dust",order:5,uniforms:m,geometry:n,depth:{test:!0,write:!1},blend:"add",vertex:`
uniform float uTime;
uniform vec2 uExtent;
uniform float uPixelRatio;
uniform vec3 uLight;
uniform vec3 uBurstAt;
uniform float uBurstTime;
uniform vec2 uBurstDir;
uniform float uBurstGain;
uniform float uFade;
uniform vec2 uParallax;
uniform float uLens;
uniform vec2 uLensAt;
uniform float uDolly;
attribute vec4 aSeed;
attribute float aKind;
varying float vAlpha;
varying float vWarm;
varying float vChroma;
varying vec4 vSeed;
varying float vKind;
void main() {
vec3 p;
float alpha;
float size;
if (aKind < 0.5) {
float speed = ${vo(Ut.fall[0])} + aSeed.w * ${vo(Ut.fall[1])};
vec2 q = aSeed.xy * 2.0 - 1.0;
q.y = fract(q.y * 0.5 + 0.5 - uTime * speed) * 2.0 - 1.0;
q.x += ${vo(Ut.wander)} * sin(uTime * (0.11 + aSeed.z * 0.13) + aSeed.w * 40.0);
p = vec3(q * uExtent * 1.05, (aSeed.z - 0.5) * ${vo(Ut.depth)});
p.xy += uParallax * p.z;
p.z += uDolly * (0.4 + aSeed.x);
float twinkle = ${vo(1-Ut.twinkle)} + ${vo(Ut.twinkle)} * sin(uTime * (0.4 + aSeed.x) + aSeed.y * 30.0);
alpha = (${vo(Ut.alpha[0])} + ${vo(Ut.alpha[1])} * aSeed.w * aSeed.w) * twinkle * smoothstep(1.0, 0.8, abs(q.y));
size = ${vo(Ut.size[0])} + ${vo(Ut.size[1])} * aSeed.z * aSeed.z;
} else {
float age = uTime - uBurstTime;
float life = clamp(age / ${Wr.toFixed(1)}, 0.0, 1.0);
float ang = (aSeed.x - 0.5) * 2.6;
vec2 dir = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * uBurstDir;
float reach = (0.25 + aSeed.y * 1.5) * (1.0 - exp(-age * 3.2));
p = uBurstAt + vec3(dir * reach + vec2(0.0, -0.22 * age * age * (0.4 + aSeed.w)), (aSeed.z - 0.5) * 0.6);
alpha = uBurstGain * (0.14 + 0.3 * aSeed.w) * (1.0 - life) * (1.0 - life) * step(0.0, age) * step(age, ${Wr.toFixed(1)});
size = 1.0 + 1.8 * aSeed.z;
}
vec2 toLight = uLight.xy - p.xy;
vWarm = uLight.z / (1.0 + dot(toLight, toLight) * 1.6);
vChroma = 1.0 - smoothstep(${oe.moteRed[0].toFixed(3)}, ${oe.moteRed[1].toFixed(3)}, length(toLight));
vAlpha = alpha * uFade;
vSeed = aSeed; vKind = aKind;
gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
gl_PointSize = size * uPixelRatio;
if (uLens > 0.0) {
float w = 1.0 - uLens * p.z;
vec4 c = projectionMatrix * viewMatrix * vec4(uLensAt, 0.0, 1.0);
gl_Position = vec4(c.xy * w + gl_Position.xy - c.xy, gl_Position.z - c.z * (1.0 - w), w);
gl_PointSize = min(size / max(w, 0.05), 9.0) * uPixelRatio;
vAlpha *= smoothstep(0.08, 0.35, w);
}
}
`,fragment:`
precision highp float;
uniform vec3 uAccent;
uniform float uTime;
varying float vAlpha;
varying float vWarm;
varying float vChroma;
varying vec4 vSeed;
varying float vKind;
${mo}
${Do("mote",za)}
void main() {
gl_FragColor = moteAt(MoteIn(gl_PointCoord * 2.0 - 1.0, vAlpha, vWarm, vChroma, vSeed, vKind, uTime));
}
`}),uniforms:m,burst(g,w,v,f,b=1){m.uBurstAt.value.copy(g),(w||v)&&m.uBurstDir.value.set(w,v).normalize(),m.uBurstTime.value=f,m.uBurstGain.value=b},bursting:g=>g-m.uBurstTime.value<Wr,flying:g=>g-m.uBurstTime.value<zl,dispose(){n.dispose()}}}var Bl=.1,Cl=1/3,Gr=oo?Tt.liteAir:1,un=e=>e.toFixed(5);function Fs(){let e={uViewport:{value:new pt(1,1)},uCenter:{value:new pt(.5,.5)},uRadius:{value:600},uTime:{value:0},uExposure:{value:1},...nt.uniforms},o=Hn(2,2),i="void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",l=[new Ct({name:"air",uniforms:e,geometry:o,depth:!1,vertex:i,fragment:`
precision highp float;
uniform vec2 uViewport;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uTime;
uniform float uExposure;
${mo}
${Do("air",Ia)}
void main() {
vec2 frag = gl_FragCoord.xy;
vec2 uv = frag / uViewport;
float aspect = uViewport.x / uViewport.y;
vec2 q = vec2(uv.x * aspect, uv.y) * ${un(Oo.noiseScale)};
vec2 run = vec2(${un(Oo.drift[0])}, -${un(Oo.drift[1])}) * uTime;
float n = vnoise(q + run) * 0.65 + vnoise(q * 2.7 - run * 1.6 + 7.3) * 0.35;
vec2 toCentre = (frag - uCenter) / uRadius;
float foot = uCenter.y - uRadius * ${un(Oo.footDepth)};
float below = smoothstep(foot + 0.4 * uRadius, foot - 0.7 * uRadius, frag.y);
float across = exp(-toCentre.x * toCentre.x / ${un(Oo.mistReach*Oo.mistReach)});
vec3 tone = airAt(AirIn(uv, frag, aspect, toCentre, uRadius, below, across, n, uTime));
vec3 c = toSRGB(tone * uExposure) + grain(frag, uTime, ${un(Oo.grain)});
gl_FragColor = vec4(c, 1.0);
}
`})],n=[0,1].map(()=>new La),m={width:1,height:1,dpr:1,cx:0,cy:0,radius:1},M=0,g=0,w=NaN,v=0,f=!0,b={uPicture:{value:n[0].texture},uFrame:{value:new pt(1,1)}},S=new Ct({name:"air, laid down",order:-10,uniforms:b,geometry:o,depth:!1,vertex:i,fragment:`
precision highp float;
precision highp sampler2D;
uniform sampler2D uPicture;
uniform vec2 uFrame;
void main() { gl_FragColor = vec4(textureLod(uPicture, gl_FragCoord.xy / uFrame, 0.0).rgb, 1.0); }
`});return tn.uAir.value=n[0].texture,tn.uAirFrame.value=b.uFrame.value,{draw:S,uniforms:e,painted:l,paint(h){let T=e.uTime.value,p=n[1-M];if(!f&&T===w)return;if(f&&(g=0),g===0){let{dpr:I}=m;e.uViewport.value.set(m.width*I,m.height*I),e.uCenter.value.set(m.cx*I,m.cy*I),e.uRadius.value=m.radius*I}let x=Math.ceil(e.uViewport.value.x),s=Math.ceil(e.uViewport.value.y),c=g,u=Math.min(Cl,Math.max(0,T-w)/Bl),L=f?s:Math.min(s,c+Math.ceil(s*u));w=T,c===0&&(v=T),(p.width!==x||p.height!==s)&&p.setSize(x,s),e.uTime.value=v,h.render(l,{target:p,scissor:[0,c,x,L-c],clear:!1}),e.uTime.value=T,g=L%s,g===0&&(M=1-M,tn.uAir.value=b.uPicture.value=p.texture),f=!1},renew(){f=!0},place(h,T,p,x){f=!0,m.width=h.width,m.height=h.height,m.cx=T,m.cy=h.height-p,m.radius=x,this.sharpen(h.dpr)},sharpen(h){m.dpr=h*Gr,b.uFrame.value.set(Math.ceil(m.width*m.dpr)/Gr,Math.ceil(m.height*m.dpr)/Gr)},dispose(){o.dispose(),n.forEach(h=>h.dispose())}}}var Xt=0,Ps=1,Os=2,Ds=3,Ur=4,Rs=5,Vr=6,Nl=.97,_l=24,Hl=.004,tr=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],nr=(e,o)=>[e[1]*o[2]-e[2]*o[1],e[2]*o[0]-e[0]*o[2],e[0]*o[1]-e[1]*o[0]],jr=e=>{let o=Math.hypot(e[0],e[1],e[2]);return o>1e-9?[e[0]/o,e[1]/o,e[2]/o]:[0,0,0]},or=(e,o)=>{let i=Math.sin(o/2);return[e[0]*i,e[1]*i,e[2]*i,Math.cos(o/2)]},Pn=(e,o)=>[e[3]*o[0]+e[0]*o[3]+e[1]*o[2]-e[2]*o[1],e[3]*o[1]-e[0]*o[2]+e[1]*o[3]+e[2]*o[0],e[3]*o[2]+e[0]*o[1]-e[1]*o[0]+e[2]*o[3],e[3]*o[3]-e[0]*o[0]-e[1]*o[1]-e[2]*o[2]],Is=e=>[-e[0],-e[1],-e[2],e[3]],$s=(e,o)=>{let i=nr(e,o),r=[i[0]+e[3]*o[0],i[1]+e[3]*o[1],i[2]+e[3]*o[2]],l=nr(e,r);return[o[0]+2*l[0],o[1]+2*l[1],o[2]+2*l[2]]};function zs(e,o,i,r){let l=To((e[0]*o[0]+e[1]*o[1]+e[2]*o[2]+e[3]*o[3])*i,-1,1),n=Math.acos(l),m=n<1e-4?1-r:Math.sin((1-r)*n)/Math.sin(n),M=(n<1e-4?r:Math.sin(r*n)/Math.sin(n))*i,g=[e[0]*m+o[0]*M,e[1]*m+o[1]*M,e[2]*m+o[2]*M,e[3]*m+o[3]*M],w=Math.hypot(...g);return g.map(v=>v/w)}var Bs=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2]+e[3]*o[3]<0?-1:1,ql=e=>e*(1+e*e*(-6+e*(8-3*e))),Cs=e=>e*e*e*(10+e*(6*e-15)),Yr=[0,1,2].map(e=>or(mt,e*2*Math.PI/3));function Ns(e,o,i=Math.random){let{blocks:r,stations:l}=e,n=r.length,m=l.map(t=>t.block).filter(t=>r[t].station>=0),M=m.length,g=m.map((t,a)=>({id:a,slot:a,to:a,mode:Xt,t:0,group:null,delay:0,P:r[t].center.slice(),V:[0,0,0],G:Yr[r[t].side].slice(),len:r[t].half[r[t].travel],depth:0,layer:0,size:1,aloft:0,heat:0,skin:t,from:null,progress:0,origin:a,spin:[0,0,1],rate:0,sway:[0,0,0],swayRate:[0,0,0],grip:[0,0,0]})),w=g.slice(),v=[],f=null,b=0,S=ie.first,h=!0,T="",p=0,x=new Float32Array(n),s={offset:new Float32Array(n*3),twist:new Float32Array(n*4),depth:new Float32Array(n),chain:o.offset,aloft:new Float32Array(n),stand:new Float32Array(n),heat:new Float32Array(n),stretch:new Float32Array(n).fill(1),size:new Float32Array(n).fill(1),skin:new Float32Array(n).map((t,a)=>a),active:!1,airborne:!1,great:!1,left:[],landed:[],struck:[],commits:[],waves:Array.from({length:4},()=>[0,0,0]),get resting(){return!s.airborne&&!f&&s.waves.every(t=>t[2]===0)&&g.every(t=>t.heat===0)},get holding(){return!!f},offer:-1,count:M,bodyAt:t=>w[t]??null,stationOf:t=>t.slot,ticks(t){for(let a of g)t(a.slot,a.mode===Xt?0:c(a),a.mode===Xt?0:a.out??0,a.heat)}};for(let t=0;t<n;t++)s.twist[t*4+3]=1;let c=t=>{let a=t.progress;return t.slot===t.to?(t.origin-t.to)*(1-a):(t.to-t.slot)*a};function u(t,a=[0,0,0]){let d=m[t],A=r[d];for(let z=0;z<3;z++)a[z]=A.center[z]+o.offset[d*3+z];return a[A.tread]+=x[d],a}let L=t=>{let a=m[t];return Pn([o.twist[a*4],o.twist[a*4+1],o.twist[a*4+2],o.twist[a*4+3]],Yr[r[a].side])},I=t=>{let a=r[m[t]];return a.half[a.travel]},_=t=>r[m[t]].tread;function H(t){t.mode===Xt&&(t.P=u(t.slot),t.V=[0,0,0],t.G=L(t.slot),t.len=I(t.slot),t.depth=0,t.size=1,t.aloft=0),t.layer=ie.depth+p++%_l*ie.layer}function O(t,a,d){H(t),t.mode=Ps,t.t=0,t.due=0,t.delay=d,t.to=a,t.origin=t.slot,t.progress=0,t.started=!1}function y(t,a,{span:d,turns:A=1,swing:z=1,due:E=0}){t.mode=Os,t.t=0;let N=u(t.to),ee=t.P.slice(),X=[N[0]-ee[0],N[1]-ee[1],N[2]-ee[2]],de=[tr(X,a.right),tr(X,a.up)],xe=Math.hypot(de[0],de[1]),me=xe>1e-6?[de[0]/xe,de[1]/xe]:[1,0],$e=z*To(xe*ie.swing,ie.swingMin,ie.swingMax),he=[0,1,2].map(Ve=>(-me[1]*a.right[Ve]+me[0]*a.up[Ve])*$e);Math.abs(t.rate)<.5&&(t.spin=jr([0,1,2].map(Ve=>-me[1]*a.right[Ve]+me[0]*a.up[Ve]+a.view[Ve]*.35)),t.rate=0),t.span=E?Math.max(ie.cruise,E-t.group.t):d+ie.cruisePerBeam*xe;let Ne=t.rate?Math.round(t.rate*t.span*.5/(2*Math.PI)):A;t.from={P:ee,V:t.V.slice(),G:t.G.slice(),len:t.len,depth:t.depth,side:he,turn:Ne*2*Math.PI,rate:t.rate,sign:Bs(t.G,L(t.to)),progress:t.progress}}function D(t){if(t.done)return;t.done=!0;let a=Int32Array.from({length:M},(d,A)=>A);for(let d of t.members)a[d.slot]=d.to;for(let d of t.members)d.slot=d.to,w[d.slot]=d;s.commits.push(a)}let G=(t,a)=>{a.group=t,t.members.push(a)};function $(t){let a=t.slice();for(let A=a.length-1;A>0;A--){let z=Math.floor(i()*(A+1));[a[A],a[z]]=[a[z],a[A]]}let d=a.map(A=>A.slot);return a.forEach((A,z)=>{A.to=d[(z+1)%d.length],A.origin=A.slot,A.progress=0}),a}let q=t=>t.mode===Xt&&!t.group,B=t=>t.mode!==Xt&&t.mode!==Ur;function K(t,a){let d=t.slice(),A=[];for(;A.length<a&&d.length;)A.push(d.splice(Math.floor(i()*d.length),1)[0]);return A}function U(t,a){if(t.length<2)return!1;let d={members:[],done:!1,t:0,great:!0},A=X=>((X-a)%M+M)%M;v.push(d);let z=t.slice().sort((X,de)=>A(X.slot)-A(de.slot)),E=z.length;$(z),z.forEach((X,de)=>{G(d,X),O(X,X.to,de*ie.ripple)});let N=(E-1)*ie.ripple+ie.rise+ie.aloft,ee=z.slice().sort((X,de)=>A(X.to)-A(de.to));return ee.forEach((X,de)=>{X.due=N+ie.locks*(E>1?de/(E-1):0)**ie.hurry+(de===E-1?ie.last:0)}),d.last=ee[E-1],!0}function Z(t,a){if(t.length<a)return!1;let d=K(t,a),A=d.map(E=>E.id).sort().join();return A===T&&(d=K(t,a),A=d.map(E=>E.id).sort().join()),T=A,(a===4?[d.slice(0,2),d.slice(2)]:[d]).forEach((E,N)=>{let ee={members:[],done:!1,t:0};v.push(ee),$(E).forEach((X,de)=>{G(ee,X),O(X,X.to,N*ie.stagger*2.5+de*ie.stagger)})}),!0}function F(t,a){let d=To(2+Math.floor(t.speed/ie.beamsPerJoin),2,ie.most),A=K(g.filter(z=>q(z)&&!a.spare(z.slot)),Math.max(0,d-t.members.length));for(let z of A)G(t,z);if(t.loose=!1,t.members.length<2){let z=t.members[0];z.to=z.origin=z.slot,t.done=!0,y(z,a,{span:ie.cruise,turns:0});return}$(t.members).forEach((z,E)=>{z.mode===Xt?O(z,z.to,E*ie.stagger*.6):y(z,a,{span:ie.cruise+E*ie.stagger,turns:1})})}function R(t,a,d){t.out=0;let A=1,z=1;if(t.mode===Xt){t.heat*=Math.exp(-a*ie.cool),t.heat<Hl&&(t.heat=0);return}if(t.mode===Ps)if(t.delay>0)t.delay-=a,t.P=u(t.origin),t.G=L(t.origin),A=0;else{t.started||(t.started=!0,s.left.push(t.origin),t.base=t.P.slice(),t.line=_(t.origin)),t.t+=a;let E=Math.min(1,t.t/ie.rise),N=ie.height*E**ie.gather,ee=t.P[t.line];t.P=t.base.slice(),t.P[t.line]+=N,t.V=[0,0,0],t.V[t.line]=a>0?(t.P[t.line]-ee)/a:0,t.aloft=Nt(.03,.95,N),E>=1&&(t.V[t.line]=ie.height*ie.gather/ie.rise,t.aloft=1,y(t,d,{span:ie.cruise,due:t.due}))}else if(t.mode===Os){t.t+=a;let E=Math.min(1,t.t/t.span),N=Cs(E),ee=ql(E)*t.span,X=t.from,de=u(t.to),xe=_(t.to);de[xe]+=ie.hover;let me=Math.sin(Math.PI*E)**2,$e=t.P;t.P=[0,1,2].map(he=>X.P[he]+X.V[he]*ee+(de[he]-X.P[he])*N+X.side[he]*me),a>0&&(t.V=[0,1,2].map(he=>(t.P[he]-$e[he])/a)),t.G=Pn(or(t.spin,X.rate*ee+X.turn*N),zs(X.G,L(t.to),X.sign,N)),t.len=X.len+(I(t.to)-X.len)*N,t.depth=(X.depth+(t.layer-X.depth)*Nt(0,.24,E))*(1-Nt(.8,.97,E)),t.progress=X.progress+(1-X.progress)*N,t.out=me,t.aloft=Math.min(1,t.aloft+a*ie.loosen),z=1+ie.near*me,E>=1&&(t.mode=Ds,t.t=0,t.rate=0,t.depth=0,t.aloft=1)}else if(t.mode===Ds){t.t+=a;let E=Math.min(1,t.t/ie.drop),N=_(t.to),ee=ie.hover*(1-E*E);if(t.P=u(t.to),t.P[N]+=ee,t.G=L(t.to),t.len=I(t.to),t.progress=1,t.aloft=Nt(.03,.95,ee),E>=1){t.mode=Ur,t.t=0,t.aloft=0,s.landed.push({station:t.to,slam:!!t.group?.great&&t.group.last===t});let X=s.waves.reduce((de,xe)=>xe[2]<de[2]?xe:de);X[0]=m[t.to]+.5,X[1]=0,X[2]=1}}else if(t.mode===Ur){t.t+=a;let E=t.t*ie.sinkRate;t.P=u(t.slot),t.P[_(t.slot)]-=ie.sink*E*Math.exp(1-E),t.G=L(t.slot),A=-1,t.aloft=0,E>=6&&(t.mode=Xt,t.group=null,t.progress=0)}else if(t.mode===Rs){let E=ie.handOmega,N=ie.handZeta;for(let xe=0;xe<3;xe++){let me=d.hand?d.hand[xe]+t.grip[xe]:t.P[xe];t.V[xe]+=((me-t.P[xe])*E*E-2*N*E*t.V[xe])*a,t.P[xe]+=t.V[xe]*a}let ee=nr(d.view,t.V),X=Math.hypot(...ee),de=X>1e-6?Math.min(X*ie.lean,ie.leanMost)/X:0;V(t,ee.map(xe=>xe*de),a),t.depth+=(t.layer-t.depth)*(1-Math.exp(-a*22)),t.aloft+=(1-t.aloft)*(1-Math.exp(-a*ie.loosen)),t.out=.45*t.aloft,z=1+ie.near}else if(t.mode===Vr){t.t+=a;let E=Math.exp(-a*ie.drag);for(let N=0;N<3;N++)t.V[N]*=E,t.P[N]+=t.V[N]*a;t.G=Pn(or(t.spin,t.rate*a),t.G),d.fence?.(t.P,t.V),t.depth+=(t.layer-t.depth)*(1-Math.exp(-a*22)),t.aloft+=(1-t.aloft)*(1-Math.exp(-a*ie.loosen)),t.out=.45*t.aloft,z=1+ie.near}t.size+=(z-t.size)*(1-Math.exp(-a*9)),A>=0?t.heat+=(A-t.heat)*(1-Math.exp(-a*ie.warm)):t.heat*=Math.exp(-a*ie.cool)}function V(t,a,d){let A=ie.leanOmega;for(let N=0;N<3;N++)t.swayRate[N]+=((a[N]-t.sway[N])*A*A-2*.45*A*t.swayRate[N])*d,t.sway[N]+=t.swayRate[N]*d;t.t=Math.min(1,t.t+d*3.2);let z=Math.hypot(...t.sway),E=zs(t.from.G,L(t.slot),t.from.sign,Cs(t.t));t.G=z>1e-6?Pn(or(t.sway.map(N=>N/z),z),E):E}function J(){s.offset.set(o.offset),s.twist.set(o.twist),s.airborne=!1;for(let t of g){let a=m[t.slot],d=r[a];if(s.skin[a]=t.skin,s.heat[a]=t.heat,t.mode===Xt){s.aloft[a]=s.stand[a]=s.depth[a]=0,s.stretch[a]=s.size[a]=1;continue}s.airborne=!0;let A=u(t.slot),z=0;for(let N=0;N<3;N++)s.offset[a*3+N]=t.P[N]-d.center[N]-(N===d.tread?x[a]:0),z+=(t.P[N]-A[N])**2;let E=Pn(t.G,Is(Yr[d.side]));for(let N=0;N<4;N++)s.twist[a*4+N]=E[N];s.stand[a]=Math.sqrt(z),s.aloft[a]=t.aloft,s.depth[a]=t.depth,s.stretch[a]=t.len/d.half[d.travel],s.size[a]=1+(t.size-1)*t.aloft}s.active=o.active||s.airborne}let te=(t,a,d)=>{let A=[t[0]-a[0],t[1]-a[1],t[2]-a[2]];return Math.hypot(tr(A,d.right),tr(A,d.up))};Object.assign(s,{step(t,a){if(x=a.lifts,a.calm)return s.settle(),J(),s;t*=a.pace??1,b+=a.free&&h?t:0,a.free&&h&&b>=S&&!f&&!v.length&&(b=0,S=ie.every[0]+(ie.every[1]-ie.every[0])*i(),U(g.filter(d=>q(d)&&!a.spare(d.slot)),a.at??0));for(let d of g)R(d,t,a);for(let d of v){if(d.t+=t,d.loose){if(d.t<ie.strikes)for(let A of g){if(!q(A)||a.spare(A.slot,!0)||d.members.length>=ie.most)continue;let z=d.members[0],E=u(A.slot);if(!(te(z.P,E,a)>ie.touch)){H(A),G(d,A),A.mode=Vr,A.t=0,A.V=z.V.map(N=>N*ie.passOn),A.V[_(A.slot)]+=ie.kick,A.spin=jr([i()-.5,i()-.5,i()-.5]),A.rate=ie.tumble*(.6+.6*i());for(let N=0;N<3;N++)z.V[N]*=ie.keep;s.struck.push(A.slot)}}d.t>=ie.loose&&F(d,a)}!d.done&&!d.loose&&d.members.every(A=>A.aloft>=Nl)&&D(d)}v=v.filter(d=>!d.done||d.members.some(A=>A.group===d&&A.mode!==Xt));for(let d of s.waves)d[2]>0&&(d[1]+=t*ie.waveSpeed,d[2]*=Math.exp(-t*ie.waveFade),(d[2]<.01||d[1]>n)&&(d[2]=0));return s.great=v.some(d=>d.great&&B(d.last)),s.offer=f?re(f,a):-1,J(),s},heard(){s.left.length=s.landed.length=s.struck.length=s.commits.length=0},face(t){if(s.airborne){for(let a=0;a<n;a++)if(s.depth[a]>0)for(let d=0;d<3;d++)s.offset[a*3+d]+=t[d]*s.depth[a]}},grab(t,a){if(f)return!1;if(t.group&&!t.group.done){if(t.group.loose)return!1;D(t.group)}return H(t),t.group=null,t.to=t.origin=t.slot,t.progress=1,t.mode=Rs,t.t=0,t.rate=0,t.sway=[0,0,0],t.swayRate=[0,0,0],t.grip=[0,1,2].map(d=>t.P[d]-a[d]),t.from={G:t.G.slice(),sign:Bs(t.G,L(t.slot))},f=t,s.left.push(t.slot),!0},release(t,a){let d=f;if(!d)return"";f=null,s.offer=-1;let A=Math.hypot(...t);if(A>ie.throwFrom){let N=Math.min(1,ie.throwMost/A),ee={members:[],done:!1,loose:!0,t:0,speed:A*N};return v.push(ee),G(ee,d),d.mode=Vr,d.t=0,d.V=t.map(X=>X*N),d.spin=jr(nr(a.view,t).map((X,de)=>X+a.view[de]*A*(i()-.5))),d.rate=Math.min(ie.tumble*1.4,A*N*ie.roll),"thrown"}let z=re(d,a);if(z>=0){let N=w[z],ee={members:[],done:!1,t:0};return v.push(ee),G(ee,d),G(ee,N),d.to=z,d.origin=d.slot,d.progress=0,O(N,d.slot,0),y(d,a,{span:ie.cruise,turns:0,swing:.4}),"placed"}let E={members:[],done:!0,t:0};return v.push(E),G(E,d),d.to=d.origin=d.slot,y(d,a,{span:ie.returns,turns:0,swing:0}),"home"},now(t,a){let d=g.filter(A=>q(A)&&!t.spare(A.slot));return a?Z(d,a):U(d,t.at??0)},unasked(t,a){h=t,a&&(b=t?S:0)},settle(){for(let t of v)!t.done&&!t.loose&&D(t);v=[],f=null,s.offer=-1,s.great=!1;for(let t of g)t.mode=Xt,t.group=null,t.heat=t.aloft=t.depth=0,t.size=1,t.to=t.slot,t.progress=0;for(let t of s.waves)t[2]=0},pick(t,a){let d=-1,A=1/0;if(!s.airborne)return d;for(let z of g){if(z.mode===Xt)continue;let E=m[z.slot],N=r[E],ee=Is([s.twist[E*4],s.twist[E*4+1],s.twist[E*4+2],s.twist[E*4+3]]),X=[0,1,2].map(he=>t[he]-N.center[he]-s.offset[E*3+he]-(he===N.tread?x[E]:0)),de=$s(ee,X),xe=$s(ee,a),me=-1/0,$e=1/0;for(let he=0;he<3;he++){let Ne=N.half[he]*s.size[E]*(he===N.travel?s.stretch[E]:1);if(Math.abs(xe[he])<1e-9){Math.abs(de[he])>Ne&&(me=1/0);continue}let Ve=(-Ne-de[he])/xe[he],et=(Ne-de[he])/xe[he];me=Math.max(me,Math.min(Ve,et)),$e=Math.min($e,Math.max(Ve,et))}me<=$e&&me<A&&(A=me,d=E)}return d},bodies:g,seat:u,bearing:L,blockOf:t=>m[t],isAway:B});function re(t,a){let d=-1,A=ie.offerWithin;for(let z=0;z<M;z++){let E=te(t.P,u(z),a);E<A&&(A=E,d=z)}return d>=0&&d!==t.slot&&q(w[d])&&!a.spare(d,!0)?d:-1}return J(),s}function Uo(e,o){let i=e.slice();for(let r=0;r<o.length;r++)e[o[r]]=i[r];return e}var rr=e=>String(e).padStart(2,"0"),Wl={about:"About",research:"Research",engineering:"Engineering",product:"Product",play:"Play"},ar=e=>Wl[e]??(e?e[0].toUpperCase()+e.slice(1):""),_s=matchMedia("(prefers-reduced-motion: reduce)");function Hs({person:e,works:o,scaled:i,onFocus:r,onActivate:l,onTravel:n,onOpen:m,onPeek:M=()=>{},onHome:g}){let w=P=>document.getElementById(P),v=document.documentElement,f=w("stage"),b=w("masthead"),S=w("rail"),h=w("links"),T=w("caption"),p=w("head"),x=w("themes"),s=w("sound"),c=w("leader"),u=w("dock"),L=w("tag"),I=w("tag-title"),_=[w("cap-a"),w("cap-b")].map(P=>({el:P,no:P.querySelector(".no"),title:P.querySelector(".title")})),H=w("detail"),O=w("cap-kind"),y=w("cap-line"),D=w("cap-open"),G=w("cap-more"),$=w("announce"),q=w("home"),B=o.length,K=P=>P.metaKey||P.ctrlKey||P.shiftKey||P.altKey||P.button!==0,U=()=>v.classList.contains("gl"),Z=()=>v.classList.contains("is-tall"),F=()=>v.classList.contains("is-close"),R=(P,C,W)=>{let ne=document.createElement(P);return C&&(ne.className=C),W!=null&&(ne.textContent=W),ne};function V(P,C){let W=R("a");W.href=P.href,W.dataset.index=String(C),W.dataset.id=P.id;let ne=R("span","label");return ne.setAttribute("aria-hidden","true"),ne.append(R("span","no",rr(C+1)),R("span","t",P.title)),W.append(ne,R("span","sr",`${P.title}, ${ar(P.kind)}, `),R("span","line",P.line)),W}let J=[...S.querySelectorAll("a[data-index]")],te=J.length===B&&J.every((P,C)=>P.dataset.id===o[C].id&&P.querySelector(".sr")&&P.querySelector(".line"));te||(J.length&&!i&&console.warn("rail rebuilt: the server markup differs from the works data"),S.replaceChildren(...o.map((P,C)=>{let W=R("li");return W.append(V(P,C)),W})),J=[...S.querySelectorAll("a[data-index]")]),v.style.setProperty("--door-fade",`${Y.doorFade}s`),v.style.setProperty("--detail-dip",`${Le.detailDip}ms`),v.style.setProperty("--cap-fade",`${Le.capFade}ms`),h.querySelector("a")||h.replaceChildren(...e.links.map(P=>{let C=R("li"),W=R("a",null,P.label);return W.href=P.href,W.rel="noopener",W.setAttribute("aria-label",P.label),C.append(W),C})),q.textContent||(q.textContent=e.name),q.addEventListener("click",P=>{K(P)||!U()||(P.preventDefault(),g())}),D.addEventListener("click",P=>{K(P)||(P.preventDefault(),m(P.detail===0))}),D.addEventListener("pointerenter",P=>{P.pointerType!=="touch"&&M(!0)}),D.addEventListener("pointerleave",()=>M(!1)),D.addEventListener("focus",()=>{D.matches(":focus-visible")&&M(!0)}),D.addEventListener("blur",()=>M(!1));let re=P=>{!U()||K(P)||(F()&&Ne>=0&&Ne===X?m(!1):l(X,!1))};p.addEventListener("click",re),y.addEventListener("click",P=>{F()&&re(P)});let t=null,a=1/0,d=new Float32Array(B),A=new Array(B).fill("");function z(){if(!t){let P=S.getBoundingClientRect(),C=J[0].parentElement;t=J.map(W=>{let ne=W.parentElement;return Z()?P.left+ne.offsetLeft-C.offsetLeft+ne.offsetWidth/2:P.top+ne.offsetTop-C.offsetTop+ne.offsetHeight/2})}return t.length>1?Math.abs(t[1]-t[0]):0}function E(P,C){let W=Z()?P:C,ne=z(),se=-1,ce=Math.max(Le.hitRadius,ne/2);for(let ve=0;ve<t.length;ve++){let Me=Math.abs(t[ve]+d[ve]*ne-W);Me<ce&&(ce=Me,se=ve)}return se}let N={id:-1,x:0,y:0,moved:!1,endedAt:-1e9};S.addEventListener("pointerdown",P=>{P.button!==0||!U()||(N.id=P.pointerId,N.x=P.clientX,N.y=P.clientY,N.moved=!1)}),S.addEventListener("pointermove",P=>{if(U()){if(N.id===P.pointerId&&(!N.moved&&Math.hypot(P.clientX-N.x,P.clientY-N.y)>Le.tapSlop&&(N.moved=!0),N.moved)){let C=E(P.clientX,P.clientY);C>=0&&(r(C),n(C));return}P.pointerType!=="touch"&&r(E(P.clientX,P.clientY))}});let ee=P=>{N.id===P.pointerId&&(N.id=-1,N.moved&&(N.endedAt=P.timeStamp),P.pointerType!=="mouse"&&r(-1))};S.addEventListener("pointerup",ee),S.addEventListener("pointercancel",ee),S.addEventListener("pointerleave",()=>{N.id=-1,r(-1)}),S.addEventListener("dragstart",P=>{U()&&P.preventDefault()}),S.addEventListener("click",P=>{if(K(P)||!U()||(P.preventDefault(),P.timeStamp-N.endedAt<Le.tapAfterDrag*1e3))return;let C=P.target.closest("a[data-index]"),W=P.detail===0&&C?+C.dataset.index:E(P.clientX,P.clientY);W<0||(J[W].dataset.selected==="1"?m(P.detail===0):l(W,P.detail===0))}),S.addEventListener("focusin",P=>{let C=P.target.closest("a[data-index]");C&&C.matches(":focus-visible")&&r(+C.dataset.index)}),S.addEventListener("focusout",()=>r(-1));let X=-1,de=-1,xe=-1,me=0,$e=0,he=0,Ne=-1,Ve=0,et=P=>{$.textContent=P};function Be(P){clearTimeout(he),he=setTimeout(()=>{let C=P>0&&o[P]?`#${o[P].id}`:"",W=history.state&&typeof history.state=="object"?history.state:{},ne=Ne>=0&&o[Ne]?o[Ne].id:null;if(!(location.hash===C&&(W.presented??null)===ne))try{history.replaceState({...W,presented:ne},"",location.pathname+location.search+C)}catch{}},Le.hashDelay)}let Lt=null,rt=6;function no(){Lt=[u,c,_[$e].el,...document.querySelectorAll(".masthead, .links, .themes, .sound, .view")].map(ne=>{let se=ne.getBoundingClientRect();return[se.left-rt,se.top-rt,se.right+rt,se.bottom+rt]});let P=z(),C=S.getBoundingClientRect(),W=P/2+rt;t.length&&Lt.push(Z()?[t[0]-W,C.top-rt,t[B-1]+W,C.bottom+rt]:[C.right-44-rt,t[0]-W,C.right+rt,t[B-1]+W])}let Rt=0;function qe(){if(Lt=null,clearTimeout(Rt),Rt=setTimeout(()=>{Lt=null},500),v.style.setProperty("--cap-no",`${_[$e].no.getBoundingClientRect().width}px`),Z())return;let P=p.getBoundingClientRect().right,C=parseFloat(getComputedStyle(v).getPropertyValue("--rest-x"))-Le.dockGap;c.style.left=`${Math.round(P+Le.leaderGap)}px`,c.style.width=`${Math.max(0,Math.round(C-P-Le.leaderGap))}px`}function Ae(P,C){for(let ce of J)ce!==J[P]&&ce.removeAttribute("aria-current");de=P;let W=o[P];J[P]&&J[P].setAttribute("aria-current","true"),$e=1-$e;let ne=_[$e],se=_[1-$e];ne.no.textContent=W?`${rr(P+1)} / ${rr(B)}`:"",ne.title.textContent=W?W.title:"",C&&(p.classList.add("is-still"),p.offsetWidth),ne.el.classList.add("is-on"),se.el.classList.remove("is-on"),C&&p.classList.remove("is-still"),W&&P!==Ne&&et(`${P+1} of ${B}, ${W.title}`),W&&Ne<0&&F()&&tt(W,C),qe()}function tt(P,C=!1){if(clearTimeout(Ve),C||_s.matches||y.textContent===P.line){ye(P),H.classList.remove("is-dipped");return}H.classList.add("is-dipped"),Ve=setTimeout(()=>{ye(P),H.classList.remove("is-dipped")},Le.detailDip)}function ye(P){O.textContent=ar(P.kind),y.textContent=P.line,D.href=P.href,D.setAttribute("aria-label",`Open ${P.title}`),G&&(G.hidden=!(P.more_label&&P.more_href),!G.hidden&&(G.href=P.more_href,G.firstElementChild.textContent=P.more_label,G.setAttribute("aria-label",`${P.title} ${P.more_label}`)))}let It=new Set;function je(P){if(!/^\/(?!\/|static\/)/.test(P)||It.has(P)||!HTMLScriptElement.supports?.("speculationrules"))return;It.add(P);let C=R("script");C.type="speculationrules",C.textContent=JSON.stringify({prefetch:[{urls:[P],eagerness:"immediate"}]}),document.head.append(C)}return{anchors:J,adopted:te,setLayout(P){v.classList.toggle("is-tall",P.portrait),v.classList.toggle("is-low",P.low),v.classList.toggle("is-close",P.portrait||P.low),v.classList.toggle("is-snug",P.portrait&&P.height-P.restPx.y<a),v.style.setProperty("--rest-x",`${P.restPx.x}px`),v.style.setProperty("--rest-y",`${P.restPx.y}px`);let C=parseFloat(getComputedStyle(v).getPropertyValue("--margin"))||40;v.style.setProperty("--cap-x",`${Math.round(Math.max(C,P.restPx.x-P.capReach))}px`),v.style.setProperty("--rail-right",`${Math.round(Math.max(C,P.width-P.railEdge))}px`);let W=Math.max(Le.rowMin,Math.min(Le.rowMax,Math.floor((P.height-(P.low?Le.railReserveLow:Le.railReserve))/B)));v.style.setProperty("--row",`${W}px`),v.style.setProperty("--hit",`${Math.max(Le.hitRow,W)}px`),t=null,F()&&Ne<0&&de>=0&&tt(o[de],!0),qe()},landscapeEdge:()=>b.getBoundingClientRect().left,reorder(P){let C=document.activeElement,W=X>=0?J[X]:null;if(Uo(J,P),Uo(A,P),Ne>=0&&(Ne=P[Ne]),J.forEach((se,ce)=>{se.dataset.index=String(ce),se.querySelector(".no").textContent=rr(ce+1),S.children[ce]!==se.parentElement&&S.insertBefore(se.parentElement,S.children[ce]??null)}),C!==document.activeElement&&J.includes(C)&&C.focus({preventScroll:!0}),delete L.dataset.index,X<0)return;let ne=J.indexOf(W);ne!==X&&(Ne===ne&&(X=xe=ne),clearTimeout(me),me=0,xe=X,Be(X),Ae(X,!1))},driftTick(P,C,W,ne){let se=J[P]?.parentElement;if(!se)return;d[P]=C;let ce="";if(C||W>.001){let ve=C*z(),Me=-W*Le.tickOut*(C<0?1:.55);ce=Z()?`translate(${ve.toFixed(1)}px, ${Me.toFixed(1)}px)`:`translate(${Me.toFixed(1)}px, ${ve.toFixed(1)}px)`}ce!==A[P]&&(A[P]=ce,se.style.transform=ce),se.classList.toggle("is-trading",ne>.35)},setCurrent(P,C){if(P===X)return;if(X=P,xe=P,Be(P),C){clearTimeout(me),me=0,Ae(P,!0);return}if(me)return;Ae(P,!1);let W=()=>{me=0,xe!==de&&(Ae(xe,!1),me=setTimeout(W,Le.swapEvery))};me=setTimeout(W,Le.swapEvery)},portraitReserve(P){let C=parseFloat(v.style.getPropertyValue("--rest-y"))||0,W=T.getBoundingClientRect().top-C,ne=[O.textContent,y.textContent],se=0,ce=0;for(let gt of o)O.textContent=ar(gt.kind),y.textContent=gt.line,se=Math.max(se,H.offsetTop+D.offsetTop+D.offsetHeight),ce=Math.max(ce,H.offsetTop+y.offsetTop+y.offsetHeight);[O.textContent,y.textContent]=ne;let ve=P;for(let gt of J)ve=Math.min(ve,gt.getBoundingClientRect().top);let Me=W+ce+Le.stripGap+(P-ve),We=W+se+Le.stripGap;return a=Math.ceil(We+(P-ve)),Math.ceil(Math.max(Me,We+(P-h.getBoundingClientRect().top)))},portraitCeiling(){let P=0;for(let C of[b,s])C&&(P=Math.max(P,C.getBoundingClientRect().bottom));return Math.ceil(P)},setSelected(P,C){let W=Ne;W>=0&&J[W]&&(delete J[W].dataset.selected,J[W].removeAttribute("aria-describedby"));let ne=document.activeElement===D;Ne=P,X>=0&&Be(X);let se=o[P];if(T.classList.toggle("is-selected",!!se),D.tabIndex=se?0:-1,G&&(G.tabIndex=se?0:-1),se)J[P].dataset.selected="1",J[P].setAttribute("aria-describedby","cap-hint"),tt(se,W<0&&!F()),je(se.href),et(`${se.title} selected. ${ar(se.kind)}: ${se.line}. Press Enter to open.`),C&&D.focus({preventScroll:!0});else{W>=0&&o[W]&&et(`${o[W].title} closed.`);let ce=J[W>=0?W:X];ne&&ce?ce.focus({preventScroll:!0}):J.includes(document.activeElement)&&document.activeElement.blur()}},setFocus(P,C){let W=P>=0&&C==="rail";W&&J[P].style.setProperty("--reach",`${J[P].querySelector(".label").offsetWidth}px`),J.forEach((ne,se)=>ne.classList.toggle("is-focus",se===P)),S.classList.toggle("is-hot",W)},setTag(P,C,W){if(P<0){L.classList.remove("is-on");return}this.tagSize(P),L.style.transform=`translate3d(${Math.round(C)}px, ${Math.round(W)}px, 0) translate(-50%, -50%)`,L.classList.add("is-on")},onFurniture(P,C,W,ne){Lt||no();let se=P-W/2,ce=C-ne/2,ve=P+W/2,Me=C+ne/2;if(se<rt||ce<rt||ve>innerWidth-rt||Me>innerHeight-rt)return!0;for(let We of Lt)if(se<We[2]&&ve>We[0]&&ce<We[3]&&Me>We[1])return!0;return!1},tagSize(P,C={}){return L.dataset.index!==String(P)&&(L.dataset.index=String(P),I.textContent=o[P].title,L.dataset.w=L.offsetWidth,L.dataset.h=L.offsetHeight),C.w=+L.dataset.w,C.h=+L.dataset.h,C},cursor(P){f.style.cursor=P},cut(){_s.matches&&(f.classList.remove("is-cut"),f.offsetWidth,f.classList.add("is-cut"))},drawn(P=!0){v.classList.toggle("is-drawn",P)},leaving(P){v.classList.toggle("is-leaving",P)},arrive(){u.classList.remove("is-arrived"),u.offsetWidth,u.classList.add("is-arrived")},href:()=>Ne>=0?o[Ne].href:null,focusedIndex:()=>J.indexOf(document.activeElement),tickPoint(P){let C=J[P].getBoundingClientRect();return{x:(C.left+C.right)/2,y:(C.top+C.bottom)/2}},withhold(){for(let P of[b,S,T,h,x,s])P&&(P.inert=!0)},reveal(){U()&&v.classList.add("is-live");for(let P of[b,S,T,h,x,s])P&&(P.inert=!1);qe()}}}function Kr(e,o,i=null){let r=[],l=(c,u,L,I)=>{c.addEventListener(u,L,I),r.push(()=>c.removeEventListener(u,L,I))},n={last:-1e9,lastSize:0,stream:!1,notching:!1,held:null,timer:0},m=(c,u=1)=>{n.notching=!0;for(let L=0;L<u;L++)o.step(Math.sign(c))},M=c=>{n.stream=!0,o.scrub(c/Y.wheelPerStation,Y.wheelGestureMax)},g=()=>{clearTimeout(n.timer);let c=n.held;return n.held=null,c},w=c=>{clearTimeout(n.timer),n.held=c,n.timer=setTimeout(()=>{let u=g();u&&m(u.deltaY,u.count)},Y.wheelNotchHold*1e3)};l(window,"wheel",c=>{if(c.ctrlKey||Math.abs(c.deltaX)>Math.abs(c.deltaY))return;o.any();let u=Math.abs(c.deltaY),L=(c.timeStamp-n.last)/1e3;if(n.last=c.timeStamp,L>=Y.wheelStreamGap&&(n.stream=n.notching=!1),c.deltaMode!==0)m(c.deltaY);else if(n.held){let I=n.held;u>=Y.wheelNotchMin&&c.deltaY===I.deltaY&&L<Y.wheelNotchGap?(I.count++,w(I)):u>=Y.wheelNotchMin&&u===I.size&&L>=Y.wheelNotchGap?(g(),m(I.deltaY,I.count),m(c.deltaY)):(g(),M(I.deltaY*I.count),M(c.deltaY))}else n.notching&&u>=Y.wheelNotchMin&&u===n.lastSize&&L>=Y.wheelNotchGap?m(c.deltaY):n.stream?M(c.deltaY):u>=Y.wheelNotchMin?w({deltaY:c.deltaY,size:u,count:1}):M(c.deltaY);n.lastSize=u},{passive:!0});let v=null,f=0;function b(c,u){let L=Le.throwOver*1e3,I=c.way.filter(y=>u-y.t<=L);if(I.length<2)return[0,0];let _=I[0],H=I[I.length-1],O=Math.max(8,u-_.t)/1e3;return[(H.x-_.x)/O,(H.y-_.y)/O]}let S=c=>c.metaKey||c.ctrlKey||c.shiftKey||c.altKey||c.button===1,h={id:-1,x:0,y:0,moved:!1,at:-1e9};l(window,"pointerdown",c=>{h.id=c.pointerType==="touch"?c.pointerId:-1,h.x=c.clientX,h.y=c.clientY,h.moved=!1},!0);let T=c=>{c.pointerId===h.id&&(Math.hypot(c.clientX-h.x,c.clientY-h.y)>Le.touchSlop&&(h.moved=!0),h.at=c.timeStamp)};for(let c of["pointermove","pointerup"])l(window,c,T,!0);l(window,"click",c=>{c.detail===0||!h.moved||c.timeStamp-h.at>Le.tapAfterDrag*1e3||(c.preventDefault(),c.stopImmediatePropagation())},!0);let p=c=>{let u=c.currentTarget!==e;if(!(c.button!==0||u&&c.pointerType!=="touch")&&(o.any(),clearTimeout(f),v={id:c.pointerId,onWords:u,t0:0,turn:0,body:u?null:o.press(c.clientX,c.clientY),held:!1,way:[],x0:c.clientX,y0:c.clientY,x:c.clientX,y:c.clientY,moved:!1,axis:0,type:c.pointerType},u||e.setPointerCapture(c.pointerId),c.pointerType==="touch"&&v.body)){let L=v;f=setTimeout(()=>{v===L&&!L.moved&&(L.held=o.grab(L.body,L.x,L.y))},Le.grabHold*1e3)}},x=c=>{let u=c.movementX??0,L=c.movementY??0;if(v&&v.id===c.pointerId){let I=c.clientX-v.x,_=c.clientY-v.y;if(!v.moved&&Math.hypot(c.clientX-v.x0,c.clientY-v.y0)>(v.type==="touch"?Le.touchSlop:Le.tapSlop)&&(v.moved=!0,v.t0=c.timeStamp,v.axis=Math.abs(c.clientX-v.x0)>Math.abs(c.clientY-v.y0)?0:1,v.turn=v.axis===1&&v.type==="touch"?o.turnAt(v.x0):-1),v.moved&&!v.held&&v.type!=="touch"&&v.body&&(v.held=o.grab(v.body,v.x0,v.y0),v.body=v.held?v.body:null),v.held)v.way.push({x:c.clientX,y:c.clientY,t:c.timeStamp}),v.way.length>24&&v.way.shift();else if(v.moved){let H=v.turn*(v.axis===0?I:_)/Y.dragPerStation;v.byHand=v.type==="touch"&&c.timeStamp-v.t0>Y.swipeFor*1e3,o.scrub(H,v.byHand?Y.dragMax:v.type==="touch"?Y.swipeMax:Y.wheelGestureMax)}o.hover(c.clientX,c.clientY,I,_,c.pointerType,!0),v.x=c.clientX,v.y=c.clientY}else c.currentTarget===e&&o.hover(c.clientX,c.clientY,u,L,c.pointerType,!1)},s=c=>{if(!v||v.id!==c.pointerId)return;let u=v;if(v=null,clearTimeout(f),e.hasPointerCapture(c.pointerId)&&e.releasePointerCapture(c.pointerId),u.held){let[L,I]=c.type==="pointercancel"?[0,0]:b(u,c.timeStamp);o.release(L,I),!u.moved&&c.type!=="pointercancel"&&o.tap(c.clientX,c.clientY,c.pointerType,S(c),u.body)}else c.type==="pointercancel"||u.moved?o.settle(u.byHand?Y.dragSnap:void 0):u.onWords||o.tap(c.clientX,c.clientY,c.pointerType,S(c),u.body);c.pointerType!=="mouse"&&o.leave()};for(let c of i?[e,i]:[e])l(c,"pointerdown",p),l(c,"pointermove",x),l(c,"pointerup",s),l(c,"pointercancel",s);return l(e,"pointerleave",c=>{v||o.leave(c)}),l(e,"contextmenu",c=>{v?.type==="touch"&&c.preventDefault()}),l(e,"auxclick",c=>{c.button===1&&(o.any(),o.tap(c.clientX,c.clientY,"mouse",!0))}),l(window,"keydown",c=>{if(!(c.metaKey||c.ctrlKey||c.altKey))switch(c.key){case"ArrowRight":case"ArrowDown":case"PageDown":case"j":o.any(),o.step(1),c.preventDefault();break;case"ArrowLeft":case"ArrowUp":case"PageUp":case"k":o.any(),o.step(-1),c.preventDefault();break;case"Home":o.any(),o.home(),c.preventDefault();break;case"End":o.any(),o.end(),c.preventDefault();break;case"Enter":o.any(),o.enter(c)&&c.preventDefault();break;case"Escape":o.any(),o.escape();break;default:break}}),()=>{r.forEach(c=>c()),clearTimeout(n.timer),clearTimeout(f)}}var Xr=[1,0,0,0,1,0,0,0,1],$o=(e,o)=>{let i=Math.sin(e*12.9898+o*78.233)*43758.5453;return i-Math.floor(i)},Zr=90,qs=60,Ws=.03,Jr=([e,o],i)=>e+(o-e)*i,Vo=[0,0,0];function Gl(e,o){let i=o.c[0]-e.c[0],r=o.c[1]-e.c[1],l=o.c[2]-e.c[2],n=e.r+o.r+Ws;if(i*i+r*r+l*l>n*n)return 0;let m=1/0;for(let M=0;M<15;M++){if(M<6){let S=M<3?e.m:o.m,h=M%3;Vo[0]=S[h],Vo[1]=S[3+h],Vo[2]=S[6+h]}else{let S=Math.floor((M-6)/3),h=(M-6)%3,T=e.m,p=o.m;Vo[0]=T[3+S]*p[6+h]-T[6+S]*p[3+h],Vo[1]=T[6+S]*p[h]-T[S]*p[6+h],Vo[2]=T[S]*p[3+h]-T[3+S]*p[h]}let[g,w,v]=Vo,f=Math.hypot(g,w,v);if(f<1e-6)continue;let b=0;for(let S=0;S<3;S++)b+=Math.abs(g*e.m[S]+w*e.m[3+S]+v*e.m[6+S])*e.half[S]+Math.abs(g*o.m[S]+w*o.m[3+S]+v*o.m[6+S])*o.half[S];if(m=Math.min(m,(b-Math.abs(g*i+w*r+v*l))/f+Ws),m<=0)return 0}return m}function Gs(e){let{blocks:o,pivot:i}=e,r=o.length,l=mt,n=new Float64Array(r).fill(ke.ringGap),m=Sr(e),M=new Float64Array(r*3),g=new Float64Array(4);m.level(n);let w=o.map(y=>{let D=[0,1,2].map(q=>y.center[q]-i[q]),G=D[0]*l[0]+D[1]*l[1]+D[2]*l[2];for(let q=0;q<3;q++)D[q]-=l[q]*G;let $=Math.hypot(D[0],D[1],D[2])||1;return D.map(q=>q/$)}),v=o.map(()=>[0,0,0]),f=o.map(()=>[0,0,0]);function b(y,D){let G=y+D*57.31,$=Jr(ke.farAcross,$o(G,1)),q=(D<Zr/3?y%2===1:$o(G,7)<.5)?-Jr(ke.farDeep,$o(G,2)):Jr(ke.farNear,$o(G,2)),B=[$o(G,3)-.5,$o(G,4)-.5,$o(G,5)-.5],K=Math.hypot(B[0],B[1],B[2])||1,U=ke.tumble*(.5+.5*$o(G,6))*(1-D/Zr)/K;for(let Z=0;Z<3;Z++)v[y][Z]=w[y][Z]*$+l[Z]*q,f[y][Z]=B[Z]*U}let S=ke.snapFrom/Math.abs(ke.startYaw),h=Tt.wide.restAngle-e.thetaAt(0),[T,p]=ke.turnRange,x=new Float64Array(r),s=new Float64Array(r);function c(y){let[D,G]=ke.flight,[$,q]=ke.lock,B=Math.max(y,r-1-y,1);for(let U=0;U<r;U++)x[U]=D+ke.flightSpan+(G-D-ke.flightSpan)*(Math.abs(U-y)/B);Array.from({length:r-1},(U,Z)=>Z).sort((U,Z)=>Math.abs(U+.5-y)-Math.abs(Z+.5-y)).forEach((U,Z)=>{s[U]=$+(q-$)*((Z+1)/r)**ke.lockHurry}),s[r-1]=q,u(y)}function u(y){let D=[],[G,$]=[0,ke.flight[1]],q=o.map(U=>({half:U.half,r:Math.hypot(...U.half),c:[0,0,0],m:new Float64Array(9)}));m.lay(n,M);let B=o.map((U,Z)=>Z).sort((U,Z)=>x[U]-x[Z]),K=(U,Z)=>{let F=L(U,Z);for(let V=0;V<3;V++)q[U].c[V]=o[U].center[V]+M[U*3+V]+v[U][V]*F;let R=I(F)+_(n,U)/ke.tumble;Tr(f[U][0]*R,f[U][1]*R,f[U][2]*R,g,0),Go(g,0,q[U].m)};for(let U of B){let Z=0,F=1/0;for(let R=0;R<Zr&&F>0;R++){b(U,R);let V=0;for(let J=0;J<=qs&&V<F;J++){let te=G+($-G)*J/qs;K(U,te);for(let re of D)K(re,te),V=Math.max(V,Gl(q[U],q[re]))}V<F&&(F=V,Z=R)}b(U,Z),D.push(U)}}let L=(y,D)=>(1-Eo(D,x[y]-ke.flightSpan,x[y]))**ke.brake,I=y=>y**1.4,_=(y,D)=>Math.min(y[D],y[(D+r-1)%r],y[(D+1)%r],y[(D+r-2)%r])*Y.splayTurn,H={exposure:0,roll:0,zoom:1,assembled:1,lens:0,view:mt.slice(),gaps:new Float64Array(r),offset:new Float64Array(r*3),turn:new Float64Array(r*3),lift:new Float32Array(r),sideOff:[[0,0,0],[0,0,0],[0,0,0]],sideRot:[Xr,Xr,Xr]},O={duration:ke.duration,turn:0,lands:x,shuts:s,dock(y,D,G){let $=D-e.thetaAt(y)-h+(G?Math.PI/2:0);$-=Math.PI*Math.floor(($-T)/Math.PI),$>p&&($=$-p<T+Math.PI-$?p:T),O.turn=$;let q=e.stepCount;return c(e.stations[(Math.round(y)%q+q)%q].block),$},sample(y){H.exposure=on(Eo(y,ke.fadeIn[0],ke.fadeIn[1]));for(let $=0;$<r;$++){let q=L($,y),B=1-Mr(Eo(y,s[$]-ke.lockSpan,s[$]));H.gaps[$]=n[$]*B;for(let K=0;K<3;K++)H.offset[$*3+K]=v[$][K]*q,H.turn[$*3+K]=f[$][K]*I(q)}for(let $=0;$<r;$++){let q=_(H.gaps,$);for(let B=0;B<3;B++)H.turn[$*3+B]+=f[$][B]/ke.tumble*q}H.lens=ke.lens*(1-qn(Eo(y,ke.lensOut[0],ke.lensOut[1])));let D=1-(1-S)*on(Eo(y,ke.swing[0],ke.swing[1])),G=y<ke.snap[0]?D:S*(1-Mr(Eo(y,ke.snap[0],ke.snap[1])));return H.roll=ke.startRoll*(1-qn(Eo(y,0,ke.swing[1]))),Yn(h+O.turn+H.roll,ke.startYaw*G,ke.startPitch*G,H.view),H.zoom=ke.startZoom+(1-ke.startZoom)*qn(Eo(y,0,ke.snap[1])),H}};return O}function Qr(e,o,i,r){let l=Math.sign(e),n=l*e/r,m=l*o,M=l*i*r;if(m<0)return!0;let g=m,w=2*m+M,v=30*n-15*m-2.5*M,f=-1e-9*(n+m+Math.abs(M)+1);if(g+w+v<f)return!1;if(v>0){let b=-w/(2*v);if(b>0&&b<1&&g-w*w/(4*v)<f)return!1}return!0}var sr=class{constructor(o=0){this.value=o,this.target=o,this.velocity=0,this.acceleration=0,this.t=0,this.duration=0,this.p0=o,this.v0=0,this.a0=0}snap(o){this.value=this.target=this.p0=o,this.velocity=this.acceleration=this.v0=this.a0=0,this.t=this.duration=0}go(o,i){this.target=o,this.p0=this.value,this.v0=this.velocity,this.a0=this.acceleration;let r=o-this.value;if(r===0&&this.v0===0&&this.a0===0){this.t=this.duration=0;return}let l=Math.max(.12,i);if(r!==0){for(;l>.12&&!Qr(r,this.v0,this.a0,l);)l=Math.max(.12,l*.85);if(!Qr(r,this.v0,this.a0,l))for(this.a0=0,l=Math.max(.12,i);l>.12&&!Qr(r,this.v0,0,l);)l=Math.max(.12,l*.85)}this.duration=l,this.t=0}step(o){if(this.resting)return this.value;this.t+=o;let i=this.duration;if(this.t>=i)return this.value=this.target,this.velocity=this.acceleration=0,this.t=i,this.value;let r=this.t/i,l=r*r,n=l*r,m=n*r,M=m*r,{p0:g,a0:w}=this,v=this.v0*i,f=w*i*i,b=this.target,S=1-10*n+15*m-6*M,h=r-6*n+8*m-3*M,T=.5*l-1.5*n+1.5*m-.5*M,p=10*n-15*m+6*M,x=-30*l+60*n-30*m,s=1-18*l+32*n-15*m,c=r-4.5*l+6*n-2.5*m,u=30*l-60*n+30*m,L=-60*r+180*l-120*n,I=-36*r+96*l-60*n,_=1-9*r+18*l-10*n,H=60*r-180*l+120*n;return this.value=g*S+v*h+f*T+b*p,this.velocity=(g*x+v*s+f*c+b*u)/i,this.acceleration=(g*L+v*I+f*_+b*H)/(i*i),this.value}get resting(){return this.value===this.target&&this.velocity===0&&this.acceleration===0}};function Us(e,o,i=0){let r=e.stepCount,l=i,n=new Ro(i,Y.lightOmega,1),m=new sr(i),M={active:!1,from:0,quietFor:0},g=S=>(S%r+r)%r,w=S=>{let h=Math.abs(e.thetaAt(S)-e.thetaAt(m.value))/Math.PI;return Math.min(Y.rollLongest,Y.rollLaunch+Y.rollHalfLap*Math.min(h,1)+Y.rollBeyond*Math.max(0,h-1))},v=S=>{S!==l&&(l=S,o())},f=(S,h)=>{let T=l-S.value,p=Math.sign(T),x=Math.max(0,p*S.velocity)*h,s=p*Math.max(0,Math.floor((p*T-x)/r));s&&(S.value+=s*r,S.target+=s*r,S.p0!==void 0&&(S.p0+=s*r))},b={light:n,stone:m,get position(){return l},get scrubbing(){return M.active},current:()=>g(Math.round(l)),wrap:g,scrub(S,h){M.active||(M.from=Math.round(l),M.raw=0),M.active=!0,M.quietFor=0,M.raw+=S,v(M.from+h*Math.tanh(M.raw/h))},settle(S=Y.snapBias){if(!M.active)return;M.active=!1;let h=l-M.from,T=Math.trunc(h),p=Math.abs(h-T);v(M.from+T+(p>=(T?S:Y.snapBias)?Math.sign(h):0))},goTo(S){M.active=!1,v(S+r*Math.round((l-S)/r))},stepBy(S){M.active=!1,v(Math.round(l)+S)},step(S,{calm:h,hold:T,dragging:p}){if(M.active&&(M.quietFor+=S)>Y.wheelSnapDelay&&!p&&b.settle(),n.target=l,h){n.snap(l),m.snap(l);return}T?m.snap(l):m.target!==l&&(f(m,Y.rollLaunch),f(n,1/Y.lightOmega),n.target=l,m.go(l,w(l))),n.step(S),m.step(S)}};return b}var ea=.004;function Vs(){let e={x:0,y:0},o=new Ro(0,Y.tiltOmega,Y.tiltZeta),i=new Ro(0,Y.tiltOmega,Y.tiltZeta),r=0,l=1e3;return{yaw:o,pitch:i,get amount(){return Math.hypot(o.value,i.value)},get shut(){return Math.hypot(o.value,i.value)<ea},get resting(){return e.x===0&&e.y===0&&o.resting&&i.resting},push(n,m,M){M||(l=0,e.x=To(e.x+n*Y.tiltGain,-Y.tiltMax,Y.tiltMax),e.y=To(e.y+m*Y.tiltGain,-Y.tiltMax,Y.tiltMax))},release(){e.x=e.y=0,l=1e3},step(n,m){if(m)return e.x=e.y=0,o.snap(0),i.snap(0),r=0,l=1e3,0;let M=Math.exp(-n/Y.tiltHold);e.x*=M,e.y*=M,l+=n;let g=l>Y.tiltRest&&Math.hypot(e.x,e.y)<Y.tiltLockBelow;g&&(e.x=e.y=0),o.omega=i.omega=g?Y.tiltLockOmega:Y.tiltOmega,o.target=e.x,i.target=e.y,o.step(n),i.step(n);let w=Math.hypot(o.value,i.value);if(w>An){let v=An/w;o.value*=v,i.value*=v,w=An}if(w>r&&(r=w),r>=ea&&g&&w<ea){let v=r;return r=0,v}return 0}}}var Ul=12,Vl=6,On=class{constructor(o){this.pace=o,this.value=0,this.target=0,this.from=0,this.to=0,this.t=0,this.phase=0,this.sink=0,this.landed=!1}get resting(){return this.phase===0&&this.value===this.target}snap(o){this.value=this.target=o,this.phase=0,this.landed=!1}step(o){if(this.landed=!1,this.target!==this.to&&(this.from=this.value,this.to=this.target,this.t=0,this.phase=this.to>this.from?1:2),this.phase===0)return this.value;this.t+=o;let i=this.to-this.from;if(this.phase===1){let r=Math.min(1,this.t/this.pace.rise);this.value=this.from+i*(1-(1-r)**3),r>=1&&this.stop(i)}else if(this.phase===2){let r=Math.min(1,this.t/this.pace.fall);this.value=this.to-i*(1-r*r),r>=1&&this.stop(i)}else{let r=Y.stepSinkRate*this.t;this.value=this.to-this.sink*r*Math.exp(1-r),r>=Vl&&(this.phase=0,this.value=this.to)}return this.value}stop(o){this.value=this.to,this.t=0,this.phase=3,this.sink=Y.stepSink*Math.abs(o),this.landed=this.to===0}};function js(e){let{blocks:o,stepCount:i}=e,r={rise:Y.stepRise,fall:Y.stepFall},l=o.map(()=>new On(r)),n=new Float32Array(o.length),m=new Float32Array(o.length),M=new Float32Array(o.length),g=[],w=new Float32Array(o.length),v=!1;return{now:m,emphasis:M,landed:g,fallen:w,get resting(){return v},trade(f){let b=M.slice();for(let[S,h]of f)M[h]=b[S]},step(f,b){let S=b.calm?0:Y.passLift*Math.min(1,Math.abs(b.light.velocity)/Y.passSpeed),h=1-Math.exp(-f*Ul),T=1-Math.exp(-f*Y.passRate);v=!b.settling,g.length=0;for(let p=0;p<l.length;p++){let x=l[p];x.target=p===b.selectedBlock||p===b.heldBlock?Y.selectLift:p===b.focusBlock||p===b.offerBlock?Y.hoverLift:0,b.calm?x.snap(x.target):x.step(f),x.landed&&(g.push(p),w[p]=x.sink/Y.stepSink);let s=0,c=o[p].station;if(S>0&&c>=0&&p!==b.selectedBlock&&p!==b.heldBlock){let L=Math.abs(b.light.value-c)%i;L>i/2&&(L=i-L),L<Y.passReach&&(s=S*(1-L/Y.passReach)**2)}n[p]=b.calm?s:n[p]+(s-n[p])*T,Math.abs(n[p]-s)<1e-6&&(n[p]=s),m[p]=x.value+n[p]+(b.settling?b.settling[p]:0)+(p===b.beatBlock?b.beatLift:0);let u=p===b.focusBlock?1:0;M[p]=b.calm?u:M[p]+(u-M[p])*h,Math.abs(M[p]-u)<1e-6&&(M[p]=u),(!x.resting||n[p]!==s||M[p]!==u)&&(v=!1)}}}}var jl=io.blend==="over",Yl=1.1;function Ys(e,o){let{blocks:i}=e,r=ie.echoes,l=o.count,n=r*l,m=_n(),M=s=>new Qe(new Float32Array(n*s),s,{instanced:!0,dynamic:!0}),g=M(3),w=M(4),v=M(3),f=M(1),b=new Jt({attributes:{position:m.position,normal:m.normal,aAt:g,aTurn:w,aHalf:v,aFade:f},index:m.index,instances:0}),S={uStageRot:{value:new ot},uPivot:{value:new fe(...e.pivot)},uAccent:{value:new fe(...Qt.accentDisplay)}},h=new Ct({name:"echo",order:3,uniforms:S,geometry:b,depth:{test:!0,write:!1},blend:jl?"over":"screen",visible:!1,vertex:`
uniform mat3 uStageRot;
uniform vec3 uPivot;
attribute vec3 aAt;
attribute vec4 aTurn;
attribute vec3 aHalf;
attribute float aFade;
varying vec3 vBox;
flat varying vec3 vHalf;
flat varying vec3 vN;
varying float vFade;
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
vBox = position * 2.0 * aHalf; vHalf = aHalf; vN = abs(normal); vFade = aFade;
gl_Position = projectionMatrix * modelViewMatrix * vec4(uStageRot * (aAt + turned(aTurn, vBox) - uPivot), 1.0);
}
`,fragment:`
precision highp float;
uniform vec3 uAccent;
varying vec3 vBox;
flat varying vec3 vHalf;
flat varying vec3 vN;
varying float vFade;
void main() {
vec3 e = vHalf - abs(vBox) + vN * 1.0e3;
float d = min(min(e.x, e.y), e.z), w = max(fwidth(d), 1.0e-5);
float line = (1.0 - smoothstep(0.5 * w, 1.7 * w, d)) + 0.28 * exp(-d / 0.09) + 0.035;
float a = clamp(line * vFade, 0.0, 1.0);
gl_FragColor = vec4(uAccent * a, a);
}
`}),T=o.bodies.map(()=>[]),p=0,x=!0;return{draw:h,uniforms:S,get resting(){return x},step(s,c,u){if(p+=s,x&&!o.airborne)return;let L=p>=ie.echoEvery;L&&(p%=ie.echoEvery);let I=0;x=!0;let _=r*ie.echoEvery;for(let H=0;H<o.bodies.length;H++){let O=o.bodies[H],y=T[H],D=o.blockOf(O.slot),G=i[D];for(let $=0;$<y.length;$++)y[$].age+=s;for(;y.length&&y[y.length-1].age>_;)y.pop();if(L&&o.aloft[D]>.3){let $=[0,1,2].map(B=>G.center[B]+o.offset[D*3+B]-c[B]*o.depth[D]),q=[0,1,2].map(B=>G.half[B]*o.size[D]*(B===G.travel?o.stretch[D]:1));y.unshift({age:0,at:$,half:q,turn:Array.from(o.twist.subarray(D*4,D*4+4)),depth:o.depth[D],heat:O.heat,moved:Math.hypot(...O.V)})}y.length&&(x=!1);for(let $=0;$<y.length&&I<n;$++){let q=y[$],B=1-q.age/_,K=Math.max(0,q.depth-Yl-q.age);g.setXYZ(I,q.at[0]+c[0]*K,q.at[1]+c[1]*K,q.at[2]+c[2]*K),w.array.set(q.turn,I*4),v.array.set(q.half,I*3),f.setX(I++,ie.echoGain*q.heat*B*B*Math.min(1,q.moved/4))}}if(b.instances=I,h.visible=I>0,I){for(let H of[g,w,v,f])H.needsUpdate=!0;S.uStageRot.value.copy(u)}},clear(){T.forEach(s=>{s.length=0}),b.instances=0,h.visible=!1,x=!0},dispose(){b.dispose()}}}function Ks(e){let{blocks:o}=e,i=o.length,r=o.map((x,s)=>s).filter(x=>o[x].step>=0),l=Math.max(Y.swellMinLap,i/Y.swellSpeed),n=11,m=()=>(n=n*16807%2147483647)/2147483647,M=0,g=Y.liftFirst,w=Y.swellFirst,v=-1,f=new On({rise:Y.liftRise,fall:Y.liftFall}),b=-1,S=0,h={t:-1,from:0},T={block:-1,lift:0,swellHead:0,swellAmp:0,landed:-1,resting:!0};function p(){M=0,g=Y.liftFirst,w=Y.swellFirst}return Object.assign(T,{touch:p,stir(){g=M+Y.liftFirst},step(x,s){if(T.landed=-1,s.calm||s.quiet){f.snap(0),b=-1,h.t=-1,p(),T.block=-1,T.lift=0,T.swellAmp=0,T.resting=!0;return}let c=s.selectedBlock>=0?(s.selectedBlock+1)%i:-1,u=L=>L===s.currentBlock||L===s.focusBlock||L===s.selectedBlock||L===c;if(s.seated&&(M+=x),b<0&&M>=g){g+=Y.liftEvery;let L=r.filter(I=>!u(I)&&I!==v);L.length&&(b=L[Math.floor(m()*L.length)],v=b,f.target=Y.liftHeight,S=0)}if(b>=0&&(f.target>0&&f.phase!==1&&(S+=x),f.target>0&&(u(b)||S>=Y.liftHang)&&(f.target=0),f.step(x),f.landed&&(T.landed=b),f.target===0&&f.resting&&(b=-1)),T.block=b,T.lift=b>=0?f.value:0,h.t<0&&M>=w&&(w+=Y.swellEvery,h.t=0,h.from=(s.currentBlock>=0?s.currentBlock:0)+Y.swellCentre),h.t>=0){h.t+=x;let L=h.t/l;L>=1?(h.t=-1,T.swellAmp=0):(T.swellHead=h.from+L*i,T.swellAmp=Math.min(1,Math.min(L,1-L)*Y.swellEnvelope))}T.resting=b<0&&h.t<0}})}function Xs({calm:e,skipArrival:o,arrivalDuration:i}){return{phase:"intro",selected:-1,focus:-1,focusSource:"",peek:!1,calm:e,arrival:{time:o?i:0,rate:1,ignited:!1,live:!1,done:!1,sample:null},door:{open:0,block:-1},departure:{t:-1,href:null,gone:!1,left:null,leaves:0,byKeyboard:!1},impact:{age:1e3,scale:0},held:!1,pointer:{x:-1,y:-1,inside:!1,dragging:!1},clock:0,dirty:!0,settled:!1,renders:0}}var Zs=Wn(ct.hover*ct.hover),Kl=.04;function Js(e){let{blocks:o}=e,i=o.length,r=oe.lightRadius,[l,n]=oe.lanternHold,m=s=>(s+1)%i,M=(s,c)=>(o[m(s)].step>=0?ct.rise:0)+c[s]-c[m(s)],[g,w]=oe.lanternLetGo,v=oe.lanternReach,f=v*4/3,b=new Int32Array(i),S=new Float64Array(i),h=new Float64Array(i);e.stations.forEach((s,c)=>{b[s.block]=c}),o.forEach((s,c)=>{let u=s.travel;S[c]=s.center[u]-s.half[u],h[c]=s.center[u]+s.half[u],s.step<0&&(b[c]=b[c+1]);let L=s.step<0?c+1:s.step===0?c-1:-1;if(L>=0){let I=o[L];S[c]=Math.min(S[c],I.center[u]-I.half[u]),h[c]=Math.max(h[c],I.center[u]+I.half[u])}});let T=new Float64Array(i*3),p=new Uint8Array(i*3),x=[0,0,0];return o.forEach((s,c)=>{rn(e,b[c],b[c],e.gap,x);for(let u=0;u<3;u++){let L=Math.max(x[u]-s.center[u]-s.half[u],r)**2,I=0;for(let _=0;_<3;_++)_!==u&&(I+=(Math.abs(x[_]-s.center[_])+s.half[_])**2);p[c*3+u]=Wn(L+I)*Math.sqrt(L/(L+I))/Zs>=oe.lanternReach?1:0}}),{loopOf:b,riserHeight:M,solve(s,c,u,{strength:L=1,door:I=-1}={}){for(let _=0;_<i;_++){let H=o[_],O=_*3,y=Math.min(n,H.half[H.travel]-.02),D=Math.min(l,y-.01);_===I&&(D=oe.doorPorch+r,y=D+r);for(let G=0;G<3;G++){let $=s[O+G]-H.center[G]-H.half[G]-(G===H.tread?c[_]:0);T[O+G]=Nt(-r,r,$);let q=0,B=0;for(let Z=0;Z<3;Z++){if(Z===G)continue;let F=s[O+Z],R=Z===H.tread?c[_]:0;B+=Math.max(F-(H.center[Z]-H.half[Z]+R),H.center[Z]+H.half[Z]+R-F)**2;let V=G===H.tread&&Z===H.travel?S[_]:H.center[Z]-H.half[Z]+R,J=G===H.tread&&Z===H.travel?h[_]:H.center[Z]+H.half[Z]+R,te=Math.max(V-F,F-J,0);q+=te*te}let K=Math.max($,r)**2,U=Wn(K+B)*Math.sqrt(K/(K+B))/Zs;u[O+G]=T[O+G]*(1-Nt(D,y,Math.sqrt(q)))*(_===I?1:p[O+G]?Nt(g,w,U):Nt(v,f,U))}}for(let _=0;_<i;_++){let H=o[_],O=_*3+H.travel;u[O]=H.step>=0?T[O]*u[m(_)*3+H.tread]*Nt(0,Kl,M(_,c)):0}for(let _=0;_<i*3;_++)u[_]*=L;return u}}}var Qs=.00196078431372549;function ei(e){let o=new Float32Array(e),i=new Float32Array(e).fill(NaN),r=0;return{begin(){r=0},px(n){o[r++]=n/.1},beams(n,m){let M=m/.1;for(let g=0;g<n.length;g++)o[r++]=n[g]*M},light(n){o[r++]=n/Qs},lights(n,m){let M=m/Qs;for(let g=0;g<n.length;g++)o[r++]=n[g]*M},changed(){for(let n=0;n<r;n++)if(!(Math.abs(o[n]-i[n])<1))return!0;return!1},keep(){i.set(o)}}}var ti=150,Xl=.05,oi=["pointermove","pointerdown","pointerup","pointercancel","wheel","keydown","focusin"],ta=.004;function ni(e,o){let{canvas:i,tribar:r,seam:l,stage:n,monument:m,lantern:M,dust:g,backdrop:w,intro:v,voyage:f,tilt:b,splay:S,trade:h,echo:T,lifts:p,idle:x,ui:s,sound:c,state:u,works:L,flags:I}=e,{light:_,stone:H}=f,{arrival:O,door:y,departure:D,impact:G,pointer:$}=u,q=matchMedia("(prefers-reduced-motion: reduce)"),B=new Ro(0,Y.dimOmega,1),K=f.position,U=!1,Z=0,F=0,R=!1,V=0,J=!1,te=!1,re=0,t=!1,a=-1,d=1e3/Y.restHz,A=4,z=11,E=ei(64+r.blocks.length*16),N=!1,ee=!1,X=!1,de=0,xe=!1,me={x:-2,y:-2,station:-1,still:!1},$e=!1,he={calm:u.calm,hold:!0,quiet:!0,seated:!1,dragging:!1,light:_,clock:0,offerBlock:-1,currentBlock:-1,focusBlock:-1,selectedBlock:-1,heldBlock:-1,settling:null,beatBlock:-1,beatLift:0},Ne=new fe,Ve=new fe,et=new fe,Be={x:0,y:0},Lt=new fe,rt=new fe,no=new fe,Rt=new fe,qe=Ca(),Ae=[0,0,0],tt=qa(),ye=new Ro(0,Y.lightOmega,1),It=0,je={L:[NaN,0,0],ho:-1,depth:-1,mean:0,share:0,inside:0},P=[0,0,0],C=[new fe,new fe,new fe],W=null,ne=!1,se=-1,ce={x:0,y:0,on:!1},ve=[0,0,0],Me=new ot,We=k=>{let j=S.offset,Q=r.blocks[k].center;for(let ae=0;ae<3;ae++)ve[ae]=Q[ae]+j[k*3+ae];return Yo(ve,Ve)},gt={calm:!1,at:0,roll:0,still:-1,sample:null,near(k){if(!ce.on)return .5;let j=We(k),Q=Math.hypot(ce.x-j.x,ce.y-j.y)/Y.splayReach;return Math.exp(-Q*Q)},toward(k,j){if(!ce.on)return j[0]=j[1]=j[2]=0,j;let Q=We(k),ae=ce.x-Q.x,le=ce.y-Q.y,ue=1/Math.max(1,Math.hypot(ae,le));return et.set(-le*ue,ae*ue,0).applyMatrix3(Me),j[0]=et.x,j[1]=et.y,j[2]=et.z,j}},_e={calm:!1,lifts:p.now,view:[0,0,1],right:[1,0,0],up:[0,1,0],hand:null,free:!1,pace:1,at:0,spare(k,j=!1){let Q=zt(k);return k===u.selected||Q===y.block&&y.open>0?!0:j?!1:k===f.current()||k===u.focus||Q===x.block||Q===he.sillBlock},fence(k,j){n.project(k,Be);let{width:Q,height:ae}=n.layout,le=Le.fence,{right:ue,up:be}=_e,ge=j[0]*ue[0]+j[1]*ue[1]+j[2]*ue[2],Ke=j[0]*be[0]+j[1]*be[1]+j[2]*be[2],Oe=Be.x<le&&ge<0||Be.x>Q-le&&ge>0?-1.7*ge:0,Ue=Be.y<le&&Ke>0||Be.y>ae-le&&Ke<0?-1.7*Ke:0;if(Oe||Ue){for(let Ce=0;Ce<3;Ce++)j[Ce]+=ue[Ce]*Oe+be[Ce]*Ue;c.contact(.6)}}},$t=new fe,ut=new fe;function jt(k,j,Q){n.sight(k,j,!0,$t,ut);let ae=(Q[0]-$t.x)*ut.x+(Q[1]-$t.y)*ut.y+(Q[2]-$t.z)*ut.z;return[$t.x+ut.x*ae,$t.y+ut.y*ae,$t.z+ut.z*ae]}let pe=null,ft=r.blocks[0].center,Ee=[0,0,0],Ft=[0,0,0],Pt=[0,0,0],Ht=[0,0,0],Fe=[0,0],Ze=Js(r),Ye=new Float32Array(r.blocks.length*3),dt=new Float32Array(r.blocks.length*3),Pe=[0,0,0],xt=[0,0,0],ro=[0,0,0],co={rumble:0,light:0,swell:0,swellHead:0,swellPan:0,blocks:r.blocks.length},zo=new Float32Array(r.blocks.length),Dn=-1,ur=0,zt=k=>k>=0?r.stations[k].block:-1,aa=k=>{let j=Math.min(1,k/oe.jointOpen);return 1-j*j*(3-2*j)},Yo=(k,j)=>n.stageToWorld(n.structToStage(k,Ne),j);function Bt(){u.dirty=!0,fr()}function fr(){te=!0,J&&(J=!1,clearTimeout(V),!F&&t&&(F=requestAnimationFrame(vn)))}function Mi(){J=!0,F=0,!u.calm&&(V=setTimeout(()=>{J&&!F&&(F=requestAnimationFrame(vn))},Math.max(0,re-z-performance.now())))}let dn=0;function Rn(k){G.age=0,G.scale=k,c.thud(k)}function Ko(k){return n.project(k,Be),Math.max(-1,Math.min(1,Be.x/n.layout.width*2-1))*.7}function dr(k){let j=r.blocks[k];return Ee[0]=j.center[0],Ee[1]=j.center[1],Ee[2]=j.center[2],Ee[j.tread]+=j.half[j.tread],Ee}function Xo(k,j=1){Yo(k,Ve),g.burst(Ve,Ve.x-n.base.x,Ve.y-n.base.y,u.clock,j)}function sa(k,j){Xo(dr(k),j),c.contact(j)}let In=0,$n=0,hn=!0;function zn(){if(ee)return;hn=!0;let k=n.resize(In,$n);if(s.setLayout(k),k.portrait){let le=s.portraitReserve(k.height),ue=s.portraitCeiling();(le!==In||ue!==$n)&&(In=le,$n=ue,k=n.resize(In,$n)),s.setLayout(k)}else k.low&&(k=n.resize(0,0,s.landscapeEdge()),s.setLayout(k));g.uniforms.uExtent.value.set(k.width/(2*k.ppu),k.height/(2*k.ppu)),g.uniforms.uPixelRatio.value=k.dpr,M.trailUniforms.uPixelsPerBeam.value=k.ppu*k.dpr;let j=(r.rhoMin+r.rhoMax)/2,Q=k.restPx.x-j*k.dir.x*k.ppu,ae=k.restPx.y+j*k.dir.y*k.ppu;w.place(k,Q,ae,r.radius*k.ppu),m.uniforms.uFocus.value.set(k.rest.x-j*oe.mistFocus*k.dir.x,k.rest.y-j*oe.mistFocus*k.dir.y),n.mistRadii(m.uniforms.uMist.value),m.uniforms.uGlyphTurn.value=k.portrait?1:0,me.still=!1,Bt()}let ia=new ResizeObserver(zn),uo=us({start:n.first,of:nt.name,most:n.reserved}),la=cs(n.gl),hr=0,pn=!1;function ca(k){n.sharpen(k)&&(hn=!0,g.uniforms.uPixelRatio.value=n.layout.dpr,M.trailUniforms.uPixelsPerBeam.value=n.layout.ppu*n.layout.dpr,w.sharpen(n.layout.dpr))}function bi(k){if(O.sample=null,O.done)return;O.time===0&&v.dock(f.position,n.layout.restAngle,n.layout.portrait),O.time=Math.min(v.duration,O.time+k*O.rate);let j=O.sample=v.sample(O.time);!O.ignited&&O.time>=ke.ignite&&(O.ignited=!0,!u.calm&&!I.skipIntro&&(Rn(1),S.breathe(ke.breath),c.ignite(),_.snap(f.position-.5),Xo(ft)),u.phase="idle",o.ready()),!O.live&&O.time>=ke.uiIn&&(O.live=!0,s.reveal()),O.time>=v.duration&&(O.done=!0,O.sample=null,O.ignited||(O.ignited=!0,u.phase="idle",o.ready()),O.live||(O.live=!0,s.reveal()))}function ua(){if(u.selected<0)return 0;let k=Math.abs(_.value-u.selected)%r.stepCount;return k>r.stepCount/2?r.stepCount-k:k}let pr=()=>ua()<Y.doorDocked&&Math.abs(_.velocity)<Y.stoneRestSpeed,go={open:0,block:-1};function fa(){let k=zt(u.selected);if(y.block>=0&&ye.value>ta)return go.block=y.block,go.open=1,go;if(y.block>=0&&y.block!==k&&y.open>0)return go.block=y.block,go.open=0,go;go.block=k;let j=k>=0&&(p.now[k]>0||u.calm)&&h.aloft[k]===0;return go.open=k>=0&&(D.t>=0||j&&ua()<Y.doorReach)?1:0,go}function ki(k){let j=fa();if(y.block=j.block,u.calm?y.open=j.open:y.open=Math.min(1,Math.max(0,y.open+(j.open?k/Y.doorOpen:-k/Y.doorClose))),y.block>=0&&ur===0&&y.open>0?c.door(!0,u.calm?.05:Y.doorOpen,Ko(r.blocks[y.block].center)):y.block>=0&&ur===1&&y.open<1&&c.door(!1,u.calm?.05:Y.doorClose,Ko(r.blocks[y.block].center)),ur=y.open,D.t<0){let Q=u.peek||u.focusSource==="scene"&&u.focus>=0&&u.focus===u.selected,ae=y.block>=0&&y.block===zt(u.selected);ye.target=Q&&!u.calm&&ae&&y.open===1&&pr()&&b.shut&&S.shut?1:0,ye.omega=ae?Y.lightOmega:Y.lightOmega*Y.leanHome,u.calm||ye.target===0&&ye.value<ta?ye.snap(0):ye.step(k)}else D.gone&&ye.snap(0);D.t<0&&(se=-1),!(D.t<0||D.gone)&&(D.t===0&&(!b.shut||!S.shut||h.airborne||y.open<1||!pr())||(D.t+=k,se<0&&(je.inside>=.5||D.t>=Y.doorTotal-Y.doorFade)&&(se=D.t,s.leaving(!0)),se>=0&&D.t>=se+Y.doorFade&&o.leave()))}function Ai(k,j,Q){return k[0]===je.L[0]&&k[1]===je.L[1]&&k[2]===je.L[2]&&j===je.ho&&Q===je.depth?je:(je.L[0]=k[0],je.L[1]=k[1],je.L[2]=k[2],je.ho=j,je.depth=Q,_a(k,j,Q,je))}function da(k,j,Q,ae){let le=m.uniforms;if(!(y.block>=0&&y.open>0)){le.uDoor.value.set(-1,0,-1,oe.doorDepth),le.uDoorBounce.value=0,je.mean=je.share=0,je.ho=-1;return}let ue=qe,be=(y.block+1)%r.blocks.length;le.uDoor.value.set(y.block,k,be,ue.depth),le.uDoorO.value.fromArray(ue.origin),le.uDoorAxes.value.set(ue.x===0?1:0,ue.x===1?1:0,ue.x===2?1:0,ue.y===0?1:0,ue.y===1?1:0,ue.y===2?1:0,ue.z===0?1:0,ue.z===1?1:0,ue.z===2?1:0),le.uDoorLight.value.set(j[0],j[1],j[2],Q),le.uDoorHold.value=ae;let ge=n.view;le.uDoorView.value.set(ge[ue.x],ge[ue.y],ge[ue.z]),be===0?le.uDoorShift.value.fromArray(l.carry):le.uDoorShift.value.set(0,0,0),le.uDoorBounce.value=Qt.stoneAlbedo*Ai(j,k*oe.doorHeight/2,ue.depth).mean}function Si(k,j){k&&(nn(qe,Ae,ro),rn(r,Ze.loopOf[y.block],_.value,l.carry,xt));for(let Q=0;Q<r.blocks.length;Q++){rn(r,Ze.loopOf[Q],_.value,l.carry,Pe);for(let ae=0;ae<3;ae++)Ye[Q*3+ae]=Pe[ae]+(k?ro[ae]-xt[ae]:0)}if(Ze.solve(Ye,p.now,dt,{strength:j,door:k?y.block:-1}),h.airborne)for(let Q=0;Q<r.blocks.length;Q++)h.aloft[Q]>0&&Ti(Q);m.setLights(Ye,dt)}function Ti(k){let j=r.blocks[k],Q=h.aloft[k],ae=k*3,le=k*4,ue=n.view;for(let be=0;be<3;be++)Ee[be]=j.center[be]+h.offset[ae+be]+(be===j.tread?p.now[k]:0),Pe[be]=Ye[ae+be]-(Ee[be]-ue[be]*h.depth[k])+ue[be]*8*Q,dt[ae+be]*=1-Nt(0,.5,Q);ha.set(-h.twist[le],-h.twist[le+1],-h.twist[le+2],h.twist[le+3]),et.set(Pe[0],Pe[1],Pe[2]).applyQuaternion(ha),Ye[ae]=Ee[0]+et.x,Ye[ae+1]=Ee[1]+et.y,Ye[ae+2]=Ee[2]+et.z}let ha=new po;function pa(k){for(let j=0;j<3;j++)P[0]=0,P[1]=j===1?k:-k,P[2]=j===2?oe.doorWidth/2:-oe.doorWidth/2,Yo(nn(qe,P,Ee),C[j]);return C[1].sub(C[0]),C[2].sub(C[0]),C}let ma=(k,j)=>Math.max(j,h.stand[k],h.stand[(k+1)%r.blocks.length]);function Ei(){let{clock:k}=u,j=G.scale*Math.exp(-G.age*Mt.shakeDecay)*Math.sin(G.age*Mt.shakeHz*2*Math.PI)*Mt.shakeAmount,Q=G.scale*Math.exp(-G.age*Mt.flashDecay),ae=O.sample,le=ae?ae.exposure:1,ue=1+Y.breatheDepth*Math.sin(k*Y.breatheHz*2*Math.PI),be=O.ignited?1-Math.exp(-G.age*Mt.igniteRate)+Q*Mt.flashLantern:0,ge=u.phase==="intro"?be:1+Q*Mt.flashLantern,Ke=ge*ue,Oe=Math.min(ge,1);r.pathAt(H.value,Pt,0),r.pathAt(H.value,Ht,1);let Ue=r.seamBlend(H.value);for(let Se=0;Se<3;Se++)Ft[Se]=Pt[Se]+(Ht[Se]-Pt[Se])*Ue;n.setZoom(ae?ae.zoom:1),ae?Ya(ae.view,n.layout.restAngle-r.thetaAt(H.value)+ae.roll,Fe):Fe[0]=Fe[1]=0,n.setPose(H.value,ae?ae.roll:0,Fe[0]+b.yaw.value,Fe[1]+b.pitch.value,j*Mt.shakeX,j,ae?null:Ft),h.face(n.view),l.away.set(h.aloft),l.solve(n.view,null,p.now,h);let Ce=r.seamBlend(_.value);n.structToStage(r.pathAt(_.value,void 0,0),Lt);let Ie=on(y.open),ze=y.block>=0&&y.open>0;if(ze&&(Na(r.blocks[y.block],p.now[y.block],qe),h.active))for(let Se=0;Se<3;Se++)qe.origin[Se]+=h.offset[y.block*3+Se];let De=ne;ne=ze&&D.t>0;let at=!1;ze&&W?(Ae[0]=W[0],Ae[1]=W[1],Ae[2]=W[2],at=!0):ze&&(wn(qe,rn(r,r.blocks[y.block].station,_.value,l.carry,Ee),Ae),ne?(De||(tt.plan(Ae,qe.depth),It=ye.value*tt.alongTo(oe.doorLean),c.enter(Y.doorSlide,Ko(qe.origin))),tt.at(Wa(D.t/Y.doorSlide,tt.porch,It),Ae),at=!0):ye.value>0&&(tt.plan(Ae,qe.depth),tt.at(ye.value*tt.alongTo(oe.doorLean),Ae),at=!0)),at&&(n.structToStage(nn(qe,Ae,Ee),Lt),Ce=0),n.stageToWorld(Lt,rt),n.stageToWorld(n.structToStage(r.pathAt(_.value,void 0,1),Ne),no),Rt.lerpVectors(rt,no,Ce);let bt=Ie*oe.doorHeight/2,wt=ze?Ha(Ae,bt):0;je.inside=wt;let st=Ke*Nt(.5,1,1-wt);M.setLight(rt,no,ti,Ke,Ce),wt>0&&!m.clear?.(y.block)?(pa(bt),M.setMask(wt,C[0],C[1],C[2])):M.setMask(0),M.uniforms.uTime.value=k;let ht=u.calm||D.t>0?0:Math.min(1,Math.abs(_.velocity)/Y.trailFullSpeed)*Ke;if(ht>0||$e){for(let Se=0;Se<M.trailPoints;Se++){let Ot=(Se+1)/M.trailPoints,Je=_.value-_.velocity*Ot*Y.trailSeconds;Yo(r.pathAt(Je,void 0,0),Ve),Yo(r.pathAt(Je,void 0,1),et),M.setTrailPoint(Se,Ve,et,ti,ht*(1-Ot)**2,r.seamBlend(Je))}M.commitTrail(),$e=ht>0}m.setDynamics(p.now,p.emphasis,l,h.offset,S.velocity,h.twist,h);let He=m.uniforms;if(He.uShut)for(let Se=0;Se<r.blocks.length;Se++)He.uShut.value[Se]=aa(ma(Se,Se===r.blocks.length-1?0:S.gaps[Se]));if(He.uGlow){let Se=r.blocks.length,Ot=zt(f.current())+.5;for(let Je=0;Je<Se;Je++){let Wt=Math.abs(Je+1-Ot)%Se;Wt>Se/2&&(Wt=Se-Wt);let ho=Math.max(h.aloft[Je],h.aloft[(Je+1)%Se]);He.uGlow.value[Je]=h.active?oe.jointGlow*Oe*Nt(.02,.22,ma(Je,S.gaps[Je]))*Math.max(Math.exp(-((Wt/oe.jointReach)**2)),.75*ho):0}}let yt=ae?ae.lens:0;He.uLens&&(He.uLens.value=yt,He.uLensAt.value.set(n.base.x,n.base.y)),g.uniforms.uLens.value=yt,g.uniforms.uLensAt.value.set(n.base.x,n.base.y),g.uniforms.uDolly.value=yt*60,g.uniforms.uParallax.value.set(Math.sin(Fe[0]+b.yaw.value),-Math.sin(Fe[1]+b.pitch.value));let kt=Rt.x,qt=Rt.y;He.uStageRot.value.copy(n.stageRot),He.uRigRot.value.setFromMatrix4(n.rig.matrix),He.uLantern.value=st,He.uTime.value=k,He.uExposure.value=le*(1-ie.hush*dn)*(1+Q*Mt.flashExposure),He.uDim.value=B.value,He.uSelected.value=zt(u.selected),He.uSwell.value.set(x.swellHead,x.swellAmp),He.uSeamDepth.value=(l.offset+Xl)*n.depthPerBeam,He.uCorner.value.set(aa(l.tear),1,1),da(Ie,Ae,Ke,Oe),Si(at,Oe),w.uniforms.uTime.value=k,w.uniforms.uExposure.value=1,g.uniforms.uTime.value=k,g.uniforms.uFade.value=le,g.uniforms.uLight.value.set(kt,qt,st)}function Li(){if(u.phase==="intro")return;let k=Math.abs(H.value-f.position)>Y.arriveEps||Math.abs(H.velocity)>Y.stoneRestSpeed;U&&!k&&!f.scrubbing&&f.position!==K&&(K=f.position,s.arrive(),c.seat(f.current()),u.calm||Xo(r.stations[f.current()].tread)),U=k,u.phase=k&&f.position!==K?"travel":"idle"}let xo={focus:-1,a:1,b:0,far:1},fo={x:0,y:0},mn={w:0,h:0},mr=[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]];function va(k,j){if(s.onFurniture(k,j,mn.w,mn.h))return!0;let Q=mn.w/2-2,ae=mn.h/2-2;for(let le=0;le<mr.length;le++)if(n.pick(k+mr[le][0]*Q,j+mr[le][1]*ae,p.now,l,h.active,h.offset)>=0)return!0;return!1}let Fi=[[1,0],[-1,0],[0,1],[0,-1]],Pi=[[0,1],[0,-1],[1,0],[-1,0]];function Oi(){if(u.phase!=="intro"&&$.inside&&!$.dragging){let Ie=H.resting&&b.resting&&S.resting&&h.resting&&p.resting&&x.block<0&&G.age>Mt.life;($.x!==me.x||$.y!==me.y||!Ie||!me.still)&&(me.x=$.x,me.y=$.y,me.station=o.pickStation($.x,$.y)),me.still=Ie;let{station:ze}=me;ze>=0?o.setFocus(ze,"scene"):u.focusSource==="scene"&&o.setFocus(-1,"")}let{focus:k}=u;if(k<0||u.focusSource!=="scene"||!L[k])return;if(k===f.current()){s.setTag(-1);return}let{tread:j}=r.stations[k],Q=zt(k)*3;for(let Ie=0;Ie<3;Ie++)Ee[Ie]=j[Ie]+h.offset[Q+Ie];n.project(Ee,Be);let{width:ae,height:le,ppu:ue}=n.layout,be=Be.x-(ae/2+n.base.x*ue),ge=Be.y-(le/2-n.base.y*ue),Ke=Math.hypot(be,ge)||1,Oe=ct.beam*ue*Le.tagClearance+Le.tagOffset;s.tagSize(k,mn);let Ue=be/Ke,Ce=ge/Ke;if(fo.x=Be.x+Ue*Oe,fo.y=Be.y+Ce*Oe,!h.airborne||xo.focus!==k)xo.a=1,xo.b=0,xo.far=1,xo.focus=k;else{let{a:Ie,b:ze,far:De}=xo;fo.x=Be.x+(Ie*Ue-ze*Ce)*Oe*De,fo.y=Be.y+(Ie*Ce+ze*Ue)*Oe*De}if(va(fo.x,fo.y)){let Ie=n.layout.portrait?Pi:Fi,ze=!1;e:for(let De of Le.tagRetreat)for(let[at,bt]of Ie){let wt=at*Ue-bt*Ce,st=at*Ce+bt*Ue,ht=Be.x+wt*Oe*De,He=Be.y+st*Oe*De;if(!va(ht,He)){fo.x=ht,fo.y=He,xo.a=at,xo.b=bt,xo.far=De,ze=!0;break e}}if(!ze&&h.airborne){s.setTag(-1);return}}s.setTag(k,fo.x,fo.y)}function Di(k){if(!c.live){Dn=-1,zo.set(p.now);return}let j=!u.calm&&k>0,Q=0;if(O.sample)for(let ue=0;ue<S.offset.length;ue++)Q+=Math.abs(S.offset[ue]);let ae=j&&Dn>=0?Math.abs(Dn-Q)/k/(r.blocks.length*8):0;Dn=O.sample?Q:-1;let le=0;for(let ue=0;ue<zo.length;ue++)le+=Math.abs(p.now[ue]-zo[ue]),zo[ue]=p.now[ue];co.rumble=j?Math.max(Math.abs(H.velocity)/Te.rollFull,le/k/Te.grindFull,ae):0,co.light=j&&D.t<0?Math.abs(_.velocity)/Y.trailFullSpeed:0,co.swell=x.swellAmp,co.swellHead=x.swellHead,x.swellAmp>0&&(co.swellPan=Ko(r.blocks[Math.floor(x.swellHead)%r.blocks.length].center)),c.step(co)}function vn(k){let j=J;if(J=!1,j&&!te&&k<re-A){J=!0,F=requestAnimationFrame(vn);return}F=requestAnimationFrame(vn);let Q=Z?k-Z:1e3/60,ae=Math.min(Y.maxFrame,(j&&te?Math.min(Q,1e3/60):Q)/1e3)/I.slow;xe&&!pn&&Z&&!j&&uo.frame(Q),Z=k,te=!1;let le=k>=re-A;if(le){let ue=Math.max(d,uo.breath);re=Math.max(re+ue,k+ue/2)}xe=Zo(ae,le),u.settled&&!u.dirty&&!te&&(cancelAnimationFrame(F),Mi())}let gn=!1;function Zo(k,j=!0){let{calm:Q}=u;Q||(u.clock+=k),he.calm=Q,he.clock=u.clock,he.dragging=$.dragging,he.hold=he.quiet=u.phase==="intro",he.seated=u.phase==="idle",f.step(k,he),bi(k);let ae=b.step(k,Q);if(ae>0&&$.inside&&u.phase!=="intro"&&D.t<0){let ge=Nt(Mt.tearFrom,Mt.tearFull,ae);ge>0&&Rn(Mt.tiltLock*ge),ae>=Mt.tearDust&&Xo(ft,ge)}if(he.currentBlock=zt(f.current()),he.focusBlock=zt(u.focus),he.selectedBlock=zt(u.selected),he.heldBlock=ye.value>ta&&y.block!==he.selectedBlock?y.block:-1,he.offerBlock=zt(h.offer),he.sillBlock=he.selectedBlock>=0?(he.selectedBlock+1)%r.blocks.length:-1,he.settling=null,x.step(k,he),he.beatBlock=x.block,he.beatLift=x.lift,p.step(k,he),!Q){for(let ge of p.landed)sa(ge,Math.min(1,Math.sqrt(p.fallen[ge]/Y.selectLift)));x.landed>=0&&sa(x.landed,1)}ce.on=$.inside,ce.x=($.x-n.layout.width/2)/n.layout.ppu,ce.y=(n.layout.height/2-$.y)/n.layout.ppu,Me.copy(n.stageRot).transpose(),gt.calm=Q,gt.at=H.value,gt.roll=Math.abs(H.velocity),gt.still=y.open>0?y.block:-1,gt.sample=O.sample&&!O.ignited?O.sample:null,h.airborne&&!Q&&u.selected<0&&D.t<0&&S.breathe(ie.breath),D.t>=0&&S.release(),S.step(k,gt),Ii(k);for(let ge of S.contacts){let Ke=gt.sample!==null;c.contact(Ke?1:.35*S.force[ge]),Ke&&Xo(dr(ge),.5)}B.target=u.selected>=0?1:0,Q?B.snap(B.target):B.step(k),ki(k),G.age+=k,Ei(),Li(),Oi(),Di(k);let le=fa(),ue=y.open===le.open&&y.block===le.block&&D.t<0&&!W&&ye.resting;if(u.settled=u.phase!=="intro"&&!f.scrubbing&&!$.dragging&&ue&&_.resting&&H.resting&&b.resting&&S.resting&&h.resting&&T.resting&&B.resting&&p.resting&&x.resting&&G.age>Mt.life&&!m.wobbling&&!(!Q&&(u.clock<a||g.bursting(u.clock))),gn)return!1;let be=!u.settled&&Ri();return hr=be?0:hr+k,!be&&!u.dirty&&!(j&&!Q)?!1:(pn=Q||!be&&!$.dragging&&x.block<0&&hr>=Y.sharpAfter,ca(pn?uo.still:uo.moving),n.render(),u.renders++,ga(),E.keep(),u.dirty=hn,hn=!1,(pn?uo.rests:uo.asks)&&la.time(pn?uo.rested:uo.drawn),R||(R=!0,s.drawn()),!0)}function Ri(){if(O.sample||u.phase==="intro"||h.airborne||x.swellAmp>0||D.t>=0||W||u.clock<a||m.wobbling||g.flying(u.clock)||!T.resting)return!0;for(let k=0;k<h.waves.length;k++)if(h.waves[k][2]>0)return!0;return ga(),E.changed()}function ga(){let{ppu:k}=n.layout,j=r.radius*k,Q=m.uniforms;E.begin();let ae=n.stageRot.elements,le=n.rig.quaternion,ue=n.rig.position;for(let be=0;be<9;be++)E.px(ae[be]*j);E.px(le.x*2*j),E.px(le.y*2*j),E.px(ue.x*k),E.px(ue.y*k),E.px(_.value*k),E.px(Rt.x*k),E.px(Rt.y*k),E.px(ye.value*k),E.px(y.open*oe.doorHeight*k),E.px(y.block*1e3),E.px(u.selected*1e3),E.beams(p.now,k),E.beams(h.offset,k),E.beams(h.twist,2*k),E.lights(p.emphasis,.16),E.lights(h.heat,1),E.lights(dt,2),E.light(B.value*oe.dimSelected),E.light(Q.uExposure.value),E.light(G.scale*Math.exp(-G.age*Mt.flashDecay)*Mt.flashLantern),E.light(Math.exp(-G.age*Mt.igniteRate)),E.light(Math.min(1,Math.abs(_.velocity)/Y.trailFullSpeed)*io.trailGain)}function Ii(k){let j=n.stageRot.elements;for(let Q=0;Q<3;Q++)_e.right[Q]=j[Q*3],_e.up[Q]=j[Q*3+1],_e.view[Q]=n.view[Q];_e.calm=u.calm,_e.free=u.phase==="idle"&&O.done&&D.t<0&&!$.dragging&&u.focusSource!=="rail"&&s.focusedIndex()<0,_e.at=f.current(),_e.pace=D.t>=0?3:1,_e.hand=pe?jt($.x,$.y,pe):null,h.step(k,_e);for(let Q of h.commits)p.trade(Array.from(Q,(ae,le)=>[zt(le),zt(ae)])),o.traded(Q),me.still=!1;if(!u.calm){for(let Q of h.left)c.lift(Q,Ko(r.blocks[zt(Q)].center));for(let Q of h.struck)c.contact(1);for(let{station:Q,slam:ae}of h.landed)Xo(dr(zt(Q)),ae?1.6:.9),Rn(ae?ie.slam:ie.jolt),ae&&c.ignite(),c.land(Q,Ko(r.blocks[zt(Q)].center))}dn+=((h.great?1:0)-dn)*(1-Math.exp(-k*(h.great?ie.hushRate:9))),!h.great&&dn<.002&&(dn=0),h.heard(),h.ticks(s.driftTick),T.step(k,n.view,n.stageRot)}function yo(k){cancelAnimationFrame(F),clearTimeout(V),Z=F=re=0,xe=J=!1,uo.rest(),t=k&&N&&!X&&!ee,t&&(F=requestAnimationFrame(vn))}let xa=()=>{Bt(),yo(!document.hidden),vr()};function vr(){clearTimeout(de),X&&!document.hidden&&!ee&&(de=setTimeout(()=>{X&&o.abandon()},en.restoreTimeout*1e3))}let ya=()=>{u.calm=q.matches,Bt()};return{mark:Bt,strike:Rn,remade(){u.calm?w.renew():a=u.clock+Y.remadeFor,Bt()},blockAt:()=>zt(f.current()),grab(k,j,Q){return pe=k.P.slice(),k.mode===0&&h.seat(k.slot,pe),h.grab(k,jt(j,Q,pe))?(Bt(),!0):(pe=null,!1)},release(k,j){pe=null;let{ppu:Q}=n.layout,{right:ae,up:le}=_e,ue=h.release([0,1,2].map(be=>(ae[be]*k-le[be]*j)/Q),_e);return ue==="thrown"&&c.toss(Math.min(1,Math.hypot(k,j)/Q/ie.throwMost),0),Bt(),ue},trade(k){let j=!u.calm&&O.done&&D.t<0&&h.now(_e,k);return Bt(),j},shuffle(k,j){let Q=k&&j&&!u.calm&&O.done&&D.t<0&&h.resting&&h.now(_e);h.unasked(k,j&&!Q),Bt()},depart(){D.t=0,b.release(),Bt()},pause(){yo(!1),c.hush()},resume(){Bt(),yo(!document.hidden)},putAway(k){if(ee=k,k){clearTimeout(de),yo(!1),c.hush(),c.rest(!0);return}c.rest(!1),N&&zn(),yo(!document.hidden),vr()},start(){N=!0,ia.observe(i),zn(),document.addEventListener("visibilitychange",xa),q.addEventListener("change",ya);for(let k of oi)window.addEventListener(k,fr,{capture:!0,passive:!0});yo(!document.hidden)},contextLost(){X=!0,yo(!1),R=!1,s.drawn(!1),vr()},contextRestored(){X=!1,hn=!0,w.renew(),la.forget(),clearTimeout(de),Bt(),yo(!document.hidden)},loseContext:()=>n.loseContext(),restoreContext:()=>n.restoreContext(),stepPoint(k,j){let Q=r.blocks[r.stations[k].block];Ee[0]=Q.center[0],Ee[1]=Q.center[1],Ee[2]=Q.center[2],Ee[Q.tread]+=Q.half[Q.tread]+p.now[r.stations[k].block];let ae=r.stations[k].block*3;for(let le=0;le<3;le++)Ee[le]+=h.offset[ae+le];return n.project(Ee,j)},blockPoints(){return{at:r.blocks.map((j,Q)=>n.project(j.center.map((ae,le)=>ae+h.offset[Q*3+le]),{x:0,y:0,bare:j.step<0})),half:n.layout.ppu/2}},facePoints(){let k=[];return r.blocks.forEach((j,Q)=>{for(let ae=0;ae<3;ae++){let le=j.center.slice();le[j.tread]+=p.now[Q],le[ae]+=j.half[ae],ae===j.tread&&j.step>=0&&(le[3-j.travel-j.tread]+=.42),k.push({block:Q,side:j.side,step:j.step,axis:ae,...n.project(le,{x:0,y:0})})}}),k},bench(k=90){let{gl:j}=n,Q=new Uint8Array(4),ae=()=>j.readPixels(0,0,1,1,j.RGBA,j.UNSIGNED_BYTE,Q);ae();let le=performance.now();for(let ue=0;ue<k;ue++)Zo(1/60)||(n.render(),u.renders++);return ae(),(performance.now()-le)/k},drawn:()=>({...n.gpu.describe(n.draws),aside:n.gpu.describe(n.aside?.painted??[]).draws}),profile(k=8,{without:j=[]}={}){gn=!0;let Q=n.draws.filter(ae=>!j.some(le=>ae.name===le||ae.name.startsWith(`${le}:`)));return n.gpu.profile(Q,{camera:n.camera},k).finally(()=>{gn=!1,n.render()})},cost(k=6,j=5){let{gl:Q,gpu:ae}=n,le=new Uint8Array(4),ue=()=>Q.readPixels(0,0,1,1,Q.RGBA,Q.UNSIGNED_BYTE,le),be=De=>{let at=De.map(ht=>[ht,ht.visible]),{aside:bt}=n;De.includes(w.draw)&&(n.aside=null);let wt=0;ue();let st=performance.now();for(let ht=0;ht<k;ht++){let He=performance.now();Zo(1/60),u.renders++,wt+=performance.now()-He,at.forEach(([yt])=>{yt.visible=!1}),n.render(),at.forEach(([yt,kt])=>{yt.visible=kt})}return ue(),n.aside=bt,[(performance.now()-st)/k,wt/k]},ge=n.draws.filter(De=>!m.draws.includes(De)&&De!==w.draw),Ke=[],Oe=[],Ue=[],Ce=[],Ie=De=>De.sort((at,bt)=>at-bt)[De.length>>1];gn=!0,be([]);for(let De=0;De<j;De++)Ke.push(be([])),Oe.push(be(m.draws)[0]),Ue.push(be([w.draw])[0]),Ce.push(be([w.draw,...m.draws,...ge])[0]);gn=!1,n.render();let ze=Ie(Ke.map(De=>De[0]));return{ms:ze,blocks:ze-Ie(Oe),air:ze-Ie(Ue),bare:Ie(Ce),script:Ie(Ke.map(De=>De[1])),calls:ae.stats.calls,triangles:ae.stats.triangles,programs:ae.programs,dpr:n.layout.dpr}},sharpness(k){return uo.fix(k),ca(k),zn(),n.layout.dpr},doorPin(k){return W=k?k.slice(0,3):null,Bt(),y.block>=0&&y.open>0},doorProbe(k,{probeDoor:j}){if(!(y.block>=0&&y.open===1)||D.t>=0)return{error:"no open door: present a work and let the slot open"};let{gl:Q}=n,{width:ae,height:le,dpr:ue}=n.layout,be=[...M.draws,T.draw,g.draw].map(Ce=>[Ce,Ce.visible]),ge=m.uniforms,Ke=ge.uLantern.value,Oe=oe.doorHeight/2,Ue=j({depth:qe.depth,ho:Oe,...k,block:y.block,station:r.blocks[y.block].station,dockError:pr()?(([Ce,Ie,ze])=>Math.hypot(Ce-Ae[0],Ie-Ae[1],ze-Ae[2]))(wn(qe,r.stations[r.blocks[y.block].station].anchor,[0,0,0])):NaN,light:Ae.slice(),drawnPx:n.worldToPx(Rt,{x:0,y:0}),lightPx:n.worldToPx(Yo(nn(qe,Ae,[0,0,0]),new fe),{x:0,y:0}),view:[ge.uDoorView.value.x,ge.uDoorView.value.y,ge.uDoorView.value.z],render(Ce,{bounce:Ie=!0,classify:ze=null}={}){be.forEach(([St])=>{St.visible=!1}),ge.uLantern.value=0,da(1,Ce,1,1),Ie||(ge.uDoorBounce.value=0),n.render();let[De,at,bt]=pa(Oe),wt=St=>n.worldToPx(St,{x:0,y:0}),st=wt(De),ht=wt(De.clone().add(at)),He=wt(De.clone().add(bt)),yt=st.x*ue,kt=st.y*ue,qt=(ht.x-st.x)*ue,Se=(ht.y-st.y)*ue,Ot=(He.x-st.x)*ue,Je=(He.y-st.y)*ue,Wt=[yt,yt+qt,yt+Ot,yt+qt+Ot],ho=[kt,kt+Se,kt+Je,kt+Se+Je],wo=Math.max(0,Math.floor(Math.min(...Wt))),xn=Math.min(Math.round(ae*ue),Math.ceil(Math.max(...Wt))),At=Math.max(0,Math.floor(Math.min(...ho))),Mo=Math.min(Math.round(le*ue),Math.ceil(Math.max(...ho))),Dt=Math.max(1,xn-wo),ao=Math.max(1,Mo-At),Re=new Uint8Array(Dt*ao*4);Q.readPixels(wo,Math.round(le*ue)-Mo,Dt,ao,Q.RGBA,Q.UNSIGNED_BYTE,Re);let it=qt*Je-Se*Ot,so=Math.hypot(qt,Se),lt=2*Math.hypot(Ot,Je)/Math.abs(it),Xe=2*so/Math.abs(it),Jo=oe.doorWidth/2,Bo=(St,Gt)=>{let ko=wo+Gt+.5-yt,Ao=Mo-St-.5-kt;return[(ko*Je-Ao*Ot)/it,(qt*Ao-Se*ko)/it]},bo=null;if(ze){bo=new Int8Array(Dt*ao).fill(-1);for(let St=0;St<ao;St++)for(let Gt=0;Gt<Dt;Gt++){let[ko,Ao]=Bo(St,Gt);ko>0&&ko<1&&Ao>0&&Ao<1&&(bo[St*Dt+Gt]=ze(-Oe+2*Oe*ko,-Jo+2*Jo*Ao))}}let Bn=0,wa=0,gr=0,Ma=0,ba=0,ka=0,Aa=0,Sa=0;for(let St=0;St<ao;St++)for(let Gt=0;Gt<Dt;Gt++){let[ko,Ao]=Bo(St,Gt);if(ko<lt||ko>1-lt||Ao<Xe||Ao>1-Xe)continue;let xr=(St*Dt+Gt)*4,Cn=Re[xr],Nn=Re[xr+1],$i=Re[xr+2],Ta=Cn!==Nn||Nn!==$i;if(Bn++,Ma+=Cn,Ta&&wa++,gr=Math.max(gr,Cn-Nn),!bo)continue;let Qo=St*Dt+Gt;bo[Qo]===1&&(Aa++,Cn>Nn||Sa++),St>0&&Gt>0&&St<ao-1&&Gt<Dt-1&&bo[Qo]===0&&bo[Qo-1]===0&&bo[Qo+1]===0&&bo[Qo-Dt]===0&&bo[Qo+Dt]===0&&(ba++,Ta&&ka++)}return{pixels:Bn,chroma:wa,maxRG:gr,meanR:Bn?Ma/Bn:0,bounce:je.mean,blindPixels:ba,blindChroma:ka,litPixels:Aa,litNeutral:Sa}}});return be.forEach(([Ce,Ie])=>{Ce.visible=Ie}),ge.uLantern.value=Ke,Bt(),Ue},skyLook(k,{skyPicture:j}){return Zo(1/60),j({stage:n,monument:m,hide:[...M.draws,T.draw,g.draw]},k)},doorLook({pin:k,frames:j=1,points:Q=[]}={},{roseIn:ae}){if(!(y.block>=0&&y.open===1))return{error:"no open door: present a work and let the slot open"};k!==void 0&&(W=k?k.slice(0,3):null);for(let Re=0;Re<j;Re++)Zo(1/60);let{gl:le}=n,{width:ue,height:be,dpr:ge}=n.layout,Ke=[...M.draws,T.draw,g.draw].map(Re=>[Re,Re.visible]);Ke.forEach(([Re])=>{Re.visible=!1}),n.render();let Oe=(y.block+1)%r.blocks.length,Ue=Re=>n.project(Re,{x:0,y:0}),Ce=Oe===0?l.carry:[0,0,0],Ie=1/0,ze=1/0,De=-1/0,at=-1/0;for(let Re of[y.block,Oe]){let it=r.blocks[Re],so=Re===Oe?Ce:[0,0,0];for(let Zt=0;Zt<8;Zt++){for(let Xe=0;Xe<3;Xe++)Ee[Xe]=it.center[Xe]+so[Xe]+(Zt>>Xe&1?1:-1)*it.half[Xe]+(Xe===it.tread?p.now[Re]:0);let lt=Ue(Ee);Ie=Math.min(Ie,lt.x),De=Math.max(De,lt.x),ze=Math.min(ze,lt.y),at=Math.max(at,lt.y)}}let bt=Math.round(ue*ge),wt=Math.round(be*ge),st=Math.max(0,Math.floor(Ie*ge)),ht=Math.min(bt,Math.ceil(De*ge)),He=Math.max(0,Math.floor(ze*ge)),yt=Math.min(wt,Math.ceil(at*ge)),kt=Math.max(1,ht-st),qt=Math.max(1,yt-He),Se=new Uint8Array(kt*qt*4);le.readPixels(st,wt-yt,kt,qt,le.RGBA,le.UNSIGNED_BYTE,Se);let Ot=Re=>{let it=Ue(nn(qe,Re,Ee)),so=Math.round(it.x*ge)-st,Zt=yt-1-Math.round(it.y*ge);if(so<2||Zt<2||so>=kt-2||Zt>=qt-2)return null;let lt=[0,0,0];for(let Xe=-2;Xe<=2;Xe++)for(let Jo=-2;Jo<=2;Jo++)for(let Bo=0;Bo<3;Bo++)lt[Bo]+=Se[((Zt+Xe)*kt+so+Jo)*4+Bo];return lt.map(Xe=>Math.round(Xe/25))},Je=oe.doorHeight/2,Wt=oe.doorWidth/2,ho=r.blocks[Oe],wo=wn(qe,ho.center.map((Re,it)=>Re+Ce[it]),[0,0,0])[1]+ho.half[qe.y]+(ho.tread===qe.y?p.now[Oe]:0),xn=[[0,Je+.04,0],[0,(Math.max(wo,-.5)-Je)/2,0],[0,0,Wt+.08],[0,0,-Wt-.08]].map(Ot),At=Ot([-qe.run/2,oe.doorDrop,0]),Mo=Array.from({length:12},(Re,it)=>Ot([.04+it*.06,wo,0])),Dt=ae(Se,kt,qt);Dt.worst.forEach(Re=>{Re[4]=(st+Re[4])/ge,Re[5]=(yt-1-Re[5])/ge});let ao={...Dt,riser:xn,tread:At,spill:Mo,points:Q.map(Ot),inside:je.inside,light:Ae.slice(),frontTop:wo};return Ke.forEach(([Re,it])=>{Re.visible=it}),Bt(),ao},poolLook({frames:k=0,reach:j=280,rays:Q=120}={},{poolRays:ae}){for(let At=0;At<k;At++)Zo(1/60);let{gl:le}=n,{width:ue,height:be,dpr:ge,ppu:Ke}=n.layout,Oe=m.uniforms,Ue=n.worldToPx(Rt,{x:0,y:0}),Ce=Math.round(ue*ge),Ie=Math.round(be*ge),ze=Math.round(j*ge)+6,De=Math.max(0,Math.round(Ue.x*ge)-ze),at=Math.min(Ce,Math.round(Ue.x*ge)+ze),bt=Math.max(0,Math.round(Ue.y*ge)-ze),wt=Math.min(Ie,Math.round(Ue.y*ge)+ze),st=at-De,ht=wt-bt,He=()=>{n.render();let At=new Uint8Array(st*ht*4);return le.readPixels(De,Ie-wt,st,ht,le.RGBA,le.UNSIGNED_BYTE,At),At},yt=He(),kt=[...M.draws,T.draw,g.draw].map(At=>[At,At.visible]);kt.forEach(([At])=>{At.visible=!1});let qt=He(),Se=[Oe.uLantern.value,Oe.uDoorLight.value.w,Oe.uDoorHold.value];Oe.uLantern.value=0,Oe.uDoorLight.value.w=0,Oe.uDoorHold.value=0,m.setLights(Ye,new Float32Array(dt.length));let Ot=He();[Oe.uLantern.value,Oe.uDoorLight.value.w,Oe.uDoorHold.value]=Se,m.setLights(Ye,dt),kt.forEach(([At,Mo])=>{At.visible=Mo});let Je=new fe,Wt=new fe,ho=on(y.open)*oe.doorHeight/2,wo=(At,Mo)=>{let Dt=(De+At+.5)/ge,ao=(bt+Mo+.5)/ge,Re=n.pick(Dt,ao,p.now,l,!0);if(Re<0)return-1;n.sight(Dt,ao,!0,Je,Wt);let it=r.blocks[Re],so=0,Zt=-1/0;for(let lt=0;lt<3;lt++){let Xe=(it.center[lt]+it.half[lt]+(lt===it.tread?p.now[Re]:0)-Je.getComponent(lt))/Wt.getComponent(lt);Xe>Zt&&(Zt=Xe,so=lt)}if(Re===y.block&&y.open>0&&so===it.travel){for(let Xe=0;Xe<3;Xe++)Ee[Xe]=Je.getComponent(Xe)+Zt*Wt.getComponent(Xe);let lt=wn(qe,Ee,P);if(Math.abs(lt[1])<=ho+.02&&Math.abs(lt[2])<=oe.doorWidth/2+.02)return r.blocks.length*3}return Re*3+so},xn=ae({seen:yt,on:qt,off:Ot},st,ht,{cx:Ue.x*ge-De,cy:Ue.y*ge-bt,reach:ze-6,rays:Q,faceAt:wo,trim:Math.ceil(3*oe.wearWidth*Ke*ge)+2,bloom:M.bloomRadius*Ke*ge});return Bt(),{...xn,light:[+Ue.x.toFixed(1),+Ue.y.toFixed(1)]}},snapshot:()=>({current:L[f.current()]?.id??null,selected:u.selected>=0?L[u.selected]?.id??null:null,focus:u.focus>=0?L[u.focus]?.id??null:null,phase:u.phase,position:f.position,stone:H.value,stations:r.stepCount,tilt:b.amount,settled:u.settled,renders:u.renders,context:X?"lost":"ok",order:L.map(k=>k.id),trade:{airborne:h.airborne,holding:h.holding,away:Array.from(h.aloft).map(k=>+k.toFixed(2))},idle:{lifting:x.block>=0?x.block:null,lift:x.lift,swell:x.swellAmp},door:{open:y.open,block:y.block,lit:je.mean,patch:je.share,inside:je.inside,px:y.block>=0?(({x:k,y:j})=>[k,j])(n.project(qe.origin,{x:0,y:0})):null,light:y.block>=0?Ae.map(k=>+k.toFixed(4)):null,lean:ye.value,departing:D.t>=0?D.t:null,left:D.left,leaves:D.leaves},lifts:Array.from(p.now),light:{x:Lt.x,y:Lt.y,power:M.uniforms.uPower.value,px:(({x:k,y:j})=>[k,j])(n.worldToPx(Rt,{}))},arrival:O.time,impact:{age:G.age,scale:G.scale}}),dispose(){yo(!1),ia.disconnect(),clearTimeout(de),document.removeEventListener("visibilitychange",xa),q.removeEventListener("change",ya);for(let k of oi)window.removeEventListener(k,fr,{capture:!0});m.dispose(),M.dispose(),T.dispose(),g.dispose(),w.dispose(),n.dispose()}}}function ri(e,o){let{tribar:i,seam:r,stage:l,voyage:n,tilt:m,splay:M,trade:g,lifts:w,idle:v,ui:f,state:b,works:S,flags:h}=e,{pointer:T,departure:p}=b,x=i.stepCount,s=-1e9,c=null,u=0,L={at:-1e9,x:0,y:0},I=-1e9,_=()=>b.phase==="intro"||p.t>=0||performance.now()-I<Le.armDelay,H=()=>performance.now()-s>=Le.armDelay;function O(){v.touch(),b.arrival.time<ke.duration&&(b.arrival.rate=ke.hurry)}function y(){p.gone&&document.visibilityState==="visible"&&(V(!1),I=performance.now())}function D(a,d=!1){a!==b.selected&&(b.selected=a,s=performance.now(),f.setSelected(a>=0&&S[a]?a:-1,d),f.cut(),o.mark())}function G(a=!1){b.selected<0||p.t>=0||(b.selected=-1,f.setSelected(-1,a),f.cut(),o.mark())}function $(){f.setCurrent(n.current(),b.calm),b.selected>=0&&n.current()!==b.selected&&D(n.current()),f.cut(),o.mark()}function q(a){Uo(S,a),b.focus>=0&&b.focus<a.length&&(b.focus=a[b.focus]);let d=b.selected>=0&&a[b.selected]!==b.selected;b.selected>=0&&(b.selected=a[b.selected]),f.reorder(a),d&&n.goTo(b.selected),o.mark()}function B(a){let d=f.focusedIndex()>=0;n.goTo(a),d&&f.anchors[n.current()]?.focus({preventScroll:!0})}function K(a){if(_())return;let d=f.focusedIndex();d>=0?B(n.wrap(d+a)):n.stepBy(a)}function U(a){_()||a<0||a>=x||n.goTo(a)}function Z(a,d=!1){return y(),O(),_()||a<0||a>=x?!1:(D(a,d),n.goTo(a),!0)}function F(a=!1){y(),O();let d=f.href();return!d||_()||!H()?!1:(p.href=d,p.byKeyboard=a,b.calm?R():o.depart(),!0)}function R(){if(!p.gone){if(p.gone=!0,p.left=p.href,p.leaves++,f.leaving(!0),clearTimeout(u),h.stay){u=setTimeout(V,400);return}try{sessionStorage.setItem("tribar:left",S[b.selected]?.id??""),sessionStorage.setItem("tribar:order",JSON.stringify(S.map(a=>a.id))),p.byKeyboard?sessionStorage.setItem("tribar:left-by","keyboard"):sessionStorage.removeItem("tribar:left-by")}catch{}location.assign(p.href),o.pause()}}function V(a=!0){if(clearTimeout(u),!(p.t<0&&!p.gone)){if(a)try{sessionStorage.removeItem("tribar:left"),sessionStorage.removeItem("tribar:left-by")}catch{}p.t=-1,p.href=null,p.gone=!1,f.leaving(!1),o.mark(),o.resume()}}function J(){y(),O(),!_()&&(G(!1),B(0))}function te(a,d){a===b.focus&&d===b.focusSource||(b.focus=a,b.focusSource=a<0?"":d,f.setFocus(a,d),f.cursor(a>=0&&d==="scene"?"pointer":""),(a<0||d!=="scene")&&f.setTag(-1),o.mark())}function re(a,d,A=!1){let z=l.pick(a,d,w.now,r),E=l.tilted||g.active;if(z<0&&E&&(z=l.pick(a,d,w.now,r,!0,g.offset)),z<0&&A&&E){e:for(let N of Le.tornReach)for(let ee=0;ee<8;ee++)if(z=l.pick(a+N*Math.cos(ee*Math.PI/4),d+N*Math.sin(ee*Math.PI/4),w.now,r,!0,g.offset),z>=0)break e}return z>=0?i.blocks[z].station:-1}let t={any(){y(),O()},scrub(a,d){_()||n.scrub(a,d)},settle(a){T.dragging=!1,n.settle(a)},turnAt:a=>l.turnAt(a),step:K,home(){_()||B(0)},end(){_()||B(x-1)},hover(a,d,A,z,E,N){(A||z)&&v.stir(),T.x=a,T.y=d,T.inside=E!=="touch",T.dragging=N,!b.calm&&!_()&&(b.held||m.push(A,z,b.focusSource==="scene"),M.push(A,z))},leave(){T.inside=!1,b.focusSource==="scene"&&te(-1,"")},press(a,d){let A=_()?-1:re(a,d);return A>=0?g.bodyAt(A):null},grab(a,d,A){return!a||b.calm||_()||!o.grab(a,d,A)?!1:(T.x=d,T.y=A,T.dragging=b.held=!0,te(g.stationOf(a),"scene"),f.cursor("grabbing"),!0)},release(a,d){T.dragging=b.held=!1,o.release(a,d),f.cursor(b.focusSource==="scene"?"pointer":"")},tap(a,d,A,z,E=null){if(T.dragging=!1,_()){b.phase==="intro"&&(c=()=>t.tap(a,d,A,z));return}let N=performance.now();if(N-L.at<Le.armDelay&&Math.hypot(a-L.x,d-L.y)<=2*Le.tapSlop)return;L.at=N,L.x=a,L.y=d;let ee=E?g.stationOf(E):re(a,d,!0);if(ee<0)G(!1);else if(z)window.open(S[ee].href,"_blank","noopener");else if(ee!==b.selected)Z(ee);else{if(A==="touch"&&Math.abs(n.position-n.stone.value)>.25)return;F()}},enter(a){return a.target instanceof HTMLAnchorElement||a.target instanceof HTMLButtonElement?!1:b.phase==="intro"?!0:b.selected>=0?(F(!0),!0):Z(n.current(),!0)},escape(){G(!0)}};return{input:t,moved:$,traded:q,activate:Z,open:F,exit:J,travel:U,setFocus:te,pickStation:re,leave:R,returned:V,peek(a){b.peek!==a&&(b.peek=a,o.mark())},focus(a){a>=0&&(O(),_())||te(a,"rail")},ignited(){let a=c;c=null,a?.()}}}var ai="tribar:shuffle";function si(e,o){let i=!0;try{i=!e||localStorage.getItem(ai)!=="off"}catch{}let r=()=>e?.setAttribute("aria-pressed",String(i));function l(){i=!i,r();try{localStorage.setItem(ai,i?"on":"off")}catch{}o(i,!0)}return e?.addEventListener("click",l),r(),o(i,!1),{dispose(){e?.removeEventListener("click",l)}}}var ii="tribar:sound",li=e=>Math.min(1,Math.max(0,e)),ci=["pointerdown","keydown","touchend"],_t=[293.66,329.63,392,440,523.25,587.33,659.26,783.99];function ui(e){let o=!1,i=!1;try{o=!!e&&localStorage.getItem(ii)==="on"}catch{}let r=null,l=null,n=null,m=null,M=null,g=0,w=-1,v=-1,f=new Map,b=(F=0)=>{let R=r.createGain();return R.gain.value=F,R};function S(F,R,V=.7){let J=r.createBiquadFilter();return J.type=F,J.frequency.value=R,J.Q.value=V,J}function h(F,R=0){if(!R||!r.createStereoPanner)return F;let V=r.createStereoPanner();return V.pan.value=R,V.connect(F),V}let T=(...F)=>{for(let R=1;R<F.length;R++)F[R-1].connect(F[R]);return F[F.length-1]};function p(F,R){let V=r.createOscillator();return V.type=F,V.frequency.value=R,V.start(),V}function x(F,R,V,J=Te.follow){let te=f.get(F);te!==void 0&&Math.abs(te-R)<=V||(f.set(F,R),F.setTargetAtTime(R,r.currentTime,J))}function s(F,R,V,J,te){let re=b(0);return re.connect(F),re.gain.setValueAtTime(0,R),re.gain.linearRampToValueAtTime(V,R+J),re.gain.setTargetAtTime(0,R+J,te),re}let c=(F,R)=>F+R*6;function u(F,R,V,J,te,re="sine"){let t=r.createOscillator();return t.type=re,t.frequency.setValueAtTime(F,J),R!==F&&t.frequency.exponentialRampToValueAtTime(R,J+V),t.start(J),t.stop(J+te),t}function L(F,R,V=r.currentTime,J=0,te=Te.noteDecay){let re=h(l,J),t=Te.noteAttack,a=c(t,te),d=s(re,V,R,t,te);d.connect(n),u(F,F,0,V,a).connect(d),T(u(F*2,F*2,0,V,a),b(.18),d)}function I(F,R,V,J=70,te=38){T(u(J,te,V*1.5,R,c(.012,V)),s(l,R,F,.012,V))}function _(F,R,V,J,te,re=0){let t=r.createBufferSource();t.buffer=m,t.loop=!0;let a=S("lowpass",J,.9);a.frequency.setValueAtTime(J,R),a.frequency.exponentialRampToValueAtTime(te,R+V),T(t,a,s(h(l,re),R,F,V*.5,V*.4)),t.start(R,Math.random()*m.duration),t.stop(R+c(V*.5,V*.4))}function H(){let F=window.AudioContext||window.webkitAudioContext;if(!F)return!1;try{r=new F({latencyHint:"playback"})}catch{r=new F}m=r.createBuffer(1,r.sampleRate*2,r.sampleRate);let R=m.getChannelData(0);for(let N=0,ee=0;N<R.length;N++)ee=(ee+.02*(Math.random()*2-1))/1.02,R[N]=ee*3.5;l=b(0),l.connect(r.destination),n=b(Te.echo);let V=r.createDelay(1),J=b(Te.echoFeedback),te=S("lowpass",1800);T(n,V,te,J,V),V.delayTime.value=Te.echoTime,te.connect(l);let re=r.createBufferSource();re.buffer=m,re.loop=!0,re.start();let t=b(0),a=S("lowpass",120);T(re,a,t,l);let d=b(0),A=S("bandpass",500,.8);T(re,A,d,l);let z=b(0),E=S("lowpass",300);return p("sine",73.42).connect(E),T(p("triangle",110),b(.4),E),T(E,z,l),M={rumble:t,rumbleLow:a,air:d,airBand:A,drone:z,droneTone:E},!0}let O=()=>o&&!!r&&r.state==="running";function y(){return!o||i||!r&&!H()?Promise.resolve(!1):(clearTimeout(g),l.gain.setTargetAtTime(Te.master,r.currentTime,Te.fade),(r.state==="running"?Promise.resolve():r.resume()).then(O,()=>!1))}function D(){r&&(l.gain.setTargetAtTime(0,r.currentTime,Te.fade),clearTimeout(g),g=setTimeout(()=>{(!o||i)&&r.state==="running"&&r.suspend().catch(()=>{})},Te.fade*8e3))}function G(){o&&y().then(F=>{F&&q()})}let $=()=>ci.forEach(F=>window.addEventListener(F,G,!0)),q=()=>ci.forEach(F=>window.removeEventListener(F,G,!0));function B(){r&&(document.hidden?r.suspend().catch(()=>{}):o&&!i&&r.resume().catch(()=>{}))}function K(){e?.setAttribute("aria-pressed",o?"true":"false")}function U(){o=!o;try{localStorage.setItem(ii,o?"on":"off")}catch{}K(),o?y().then(F=>{F&&(q(),L(_t[0],Te.seat))}):D()}return e&&(K(),e.addEventListener("click",U),document.addEventListener("visibilitychange",B),o&&$()),{get live(){return O()},step(F){if(!O())return;let R=F.swell>0?Math.floor(F.swellHead):-1;if(R!==v&&R>=0&&v>=0){let re=(R%F.blocks+F.blocks)%F.blocks;L(_t[Math.round(re/F.blocks*(_t.length-1))],Te.swell*F.swell,r.currentTime,F.swellPan,Te.noteDecay*.6)}v=R;let V=r.currentTime;if(V-w<1/Te.updateHz)return;w=V;let J=li(F.rumble),te=li(F.light);x(M.rumble.gain,Te.rumble*J**1.3,.002),x(M.rumbleLow.frequency,90+90*J,4),x(M.air.gain,Te.air*te**1.5,.002),x(M.airBand.frequency,400+700*te,10),x(M.drone.gain,Te.drone*(1+te),.002,Te.droneFade),x(M.droneTone.frequency,260+500*te,8,Te.droneFade)},hush(){if(r)for(let F of[M.rumble,M.air,M.drone])F.gain.setTargetAtTime(0,r.currentTime,Te.follow),f.delete(F.gain)},rest(F){i=F,F?D():y()},thud(F){if(!O()||!(F>0))return;let R=r.currentTime;I(Te.thud*Math.min(1,F)**.7,R,.12+.25*F)},ignite(){if(!O())return;let F=r.currentTime+.05;for(let R of[_t[0],_t[3],_t[5]])L(R,Te.ignite,F,0,Te.noteDecay*1.6)},contact(F){!O()||!(F>0)||I(Te.contact*F,r.currentTime,.07,95,60)},seat(F){O()&&L(_t[(F%_t.length+_t.length)%_t.length],Te.seat)},lift(F,R=0){if(!O())return;let V=r.currentTime;_(Te.lift*1.6,V,.55,120,520,R),L(_t[F%_t.length]*2,Te.lift*.4,V+.42,R,Te.noteDecay*.8)},land(F,R=0){if(!O())return;let V=r.currentTime;I(Te.contact*1.3,V,.09,105,52),L(_t[F%_t.length],Te.land,V,R,Te.noteDecay*1.3)},toss(F,R=0){O()&&_(Te.lift*(1+2*F),r.currentTime,.4,700,160,R)},door(F,R,V=0){if(!O())return;let[J,te]=F?[140,380]:[380,140];_(Te.door,r.currentTime,Math.max(R,.12),J,te,V)},enter(F,R=0){if(!O())return;let V=r.currentTime;L(_t[5],Te.enter,V,R),L(_t[0],Te.enter,V+F*.6,R,Te.noteDecay*1.4),I(Te.thud*.5,V+F*.85,.15)},dispose(){q(),clearTimeout(g),e?.removeEventListener("click",U),document.removeEventListener("visibilitychange",B),r?.close().catch(()=>{}),r=null}}}function fi(e,o){if(!e||!o)return{dispose(){}};let i=()=>e.classList.contains("is-open");function r(g){e.classList.toggle("is-open",g),o.setAttribute("aria-expanded",String(g))}let l=()=>r(!i()),n=g=>{i()&&!e.contains(g.target)&&r(!1)},m=g=>{g.relatedTarget&&!e.contains(g.relatedTarget)&&r(!1)};function M(g){if(!i())return;let w={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[g.key];if(g.key==="Escape")r(!1),o.focus();else if(w&&e.contains(g.target)){let v=[...e.querySelectorAll("a")],f=v.indexOf(document.activeElement);v[f<0?w>0?0:v.length-1:(f+w+v.length)%v.length].focus()}else return;g.preventDefault(),g.stopPropagation()}return o.addEventListener("click",l),document.addEventListener("pointerdown",n,!0),e.addEventListener("focusout",m),document.addEventListener("keydown",M,!0),{dispose(){o.removeEventListener("click",l),document.removeEventListener("pointerdown",n,!0),e.removeEventListener("focusout",m),document.removeEventListener("keydown",M,!0),r(!1)}}}var Zl=3600*24*30;function di(e,{at:o,calm:i,changed:r}){if(!e||!nt.choose)return{dispose(){}};let l=document.documentElement,n=e.querySelector("button"),m=[...e.querySelectorAll("a")],M=[...e.querySelectorAll(".bending__forms ul")],g=p=>M.find(x=>x.querySelector(`[data-form="${p}"]`))?.dataset.element??"all",w=()=>l.classList.contains("is-bending");function v(p){l.classList.toggle("is-bending",p),n.setAttribute("aria-expanded",String(p))}function f(p){let x=g(p);for(let c of m)(c.dataset.element?c.dataset.element===x:c.dataset.form===p)?c.setAttribute("aria-current","true"):c.removeAttribute("aria-current");for(let c of M)c.classList.toggle("is-on",c.dataset.element===x);n.replaceChildren(e.querySelector(`a[data-element="${x}"] svg`).cloneNode(!0)),l.dataset.bending=p,document.cookie=`bending=${p}; path=/; max-age=${p==="all"?0:Zl}; samesite=lax`;let s=new URL(location.href);if(s.searchParams.has("bending")){s.searchParams.set("bending",p);try{history.replaceState(history.state,"",s)}catch{}}nt.choose(p,{block:o(),calm:i()}),r()}let b=p=>{let x=p.target.closest("a");!x||p.metaKey||p.ctrlKey||p.shiftKey||p.altKey||(p.preventDefault(),f(x.dataset.form))},S=()=>v(!w()),h=p=>{w()&&!e.contains(p.target)&&v(!1)};function T(p){if(p.key==="Escape"&&w())v(!1),n.focus();else{let x={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[p.key],s=x&&e.contains(p.target)&&p.target.closest("ul");if(!s)return;let c=[...s.querySelectorAll("a")];c[(c.indexOf(p.target)+x+c.length)%c.length].focus()}p.preventDefault(),p.stopPropagation()}return e.addEventListener("click",b),n.addEventListener("click",S),document.addEventListener("pointerdown",h,!0),document.addEventListener("keydown",T,!0),{dispose(){e.removeEventListener("click",b),n.removeEventListener("click",S),document.removeEventListener("pointerdown",h,!0),document.removeEventListener("keydown",T,!0),v(!1)}}}var cr=document.documentElement,hi=matchMedia("(prefers-reduced-motion: reduce)"),ra,mi=new Promise(e=>{ra=e}),we=null,jo=Hs({person:Ua,works:eo,scaled:bn.scaled,onFocus:e=>we?.intents.focus(e),onActivate:(e,o)=>we?.intents.activate(e,o),onTravel:e=>we?.intents.travel(e),onOpen:e=>we?.intents.open(e),onPeek:e=>we?.intents.peek(e),onHome:()=>we?.intents.exit()}),fn=e=>eo.findIndex(o=>o.id===e),Fo=-1,vi=!1;try{Fo=fn(sessionStorage.getItem("tribar:left")),vi=Fo>=0&&sessionStorage.getItem("tribar:left-by")==="keyboard",sessionStorage.removeItem("tribar:left"),sessionStorage.removeItem("tribar:left-by")}catch{}if(Fo>=0)try{let e=JSON.parse(sessionStorage.getItem("tribar:order")||"[]"),o=eo.map(i=>e.indexOf(i.id));if(e.length===eo.length&&new Set(o).size===o.length&&!o.includes(-1)&&o.some((i,r)=>i!==r)){let i=eo[Fo];Uo(eo,o),jo.reorder(o),Fo=eo.indexOf(i)}}catch{}try{sessionStorage.removeItem("tribar:order")}catch{}var gi="";try{gi=decodeURIComponent(location.hash.slice(1))}catch{}var xi=performance.getEntriesByType?.("navigation")?.[0]?.type==="back_forward",pi=xi&&history.state&&typeof history.state=="object"?fn(history.state.presented):-1,na=Math.max(0,Fo>=0?Fo:fn(gi)),oa=Fo>=0?Fo:pi===na?pi:-1;function lr(){let e=we;we=null,e?.dispose(),wr(null),cr.classList.remove("two-views","gl","is-live","is-tall","is-low","is-close","is-snug","is-drawn","is-leaving"),jo.reveal(),ra(!0)}function yi(){window.__retry?window.__retry(lr):lr()}function Jl(e,o){cr.classList.add("gl"),jo.withhold();let i=Ka(eo.length),r=hi.matches,l=Xs({calm:r,skipArrival:bn.skipIntro||r||yr||oa>=0||xi,arrivalDuration:ke.duration}),n=ds(e,o,i,{onContextLost:()=>x.contextLost(),onContextRestored:()=>x.contextRestored()}),m=hs(i,eo),M=Fs();n.ahead(...M.painted);let g=nt.body?As(i,m,null,n.ahead):gs(i,m),w=Ts(),v=Ls();n.add(M.draw,v.draw,...w.draws),n.addToRig(...g.draws),n.aside=M;let f=Xa(i),b=Ns(i,f),S=Ys(i,b);g.echo!==!1&&n.addToRig(S.draw),n.flights=b;let h=Us(i,()=>s.moved(),na),T=ui(document.getElementById("sound")),p={canvas:e,tribar:i,seam:ts(i),stage:n,monument:g,lantern:w,dust:v,backdrop:M,voyage:h,ui:jo,sound:T,state:l,works:eo,flags:bn,intro:Gs(i),tilt:Vs(),splay:f,trade:b,echo:S,lifts:js(i),idle:Ks(i)},x=ni(p,{pickStation:(H,O)=>s.pickStation(H,O),setFocus:(H,O)=>s.setFocus(H,O),leave:()=>s.leave(),traded:H=>s.traded(H),ready:()=>{ra(!0),s.ignited()},abandon:yi}),s=ri(p,x),c=si(document.getElementById("shuffle"),x.shuffle),u=fi(document.getElementById("themes"),document.getElementById("themes-button")),L=di(document.getElementById("bending"),{at:()=>x.blockAt(),calm:()=>hi.matches,changed:x.remade}),I=()=>{};jo.setCurrent(na,!0);let _=H=>{H.persisted&&s.returned()};return window.addEventListener("pageshow",_),oa>=0&&mi.then(()=>s.activate(oa,vi)),{intents:s,frame:x,warm:()=>n.warm(en.warmLimit),start(){I=Kr(e,s.input,document.getElementById("caption")),x.start()},putAway(){I(),I=()=>{},s.setFocus(-1,""),x.putAway(!0)},bringBack(H){I=Kr(e,s.input,document.getElementById("caption")),x.putAway(!1),s.travel(H)},dispose(){I(),window.removeEventListener("pageshow",_),x.dispose(),T.dispose(),c.dispose(),u.dispose(),L.dispose()}}}function wi(e){if(we===e){if(!cr.classList.contains("is-drawn")){requestAnimationFrame(()=>wi(e));return}wr(e.frame.blockPoints())}}async function Ql(){let e=document.getElementById("stage"),o=await fs(e);if(!o){lr();return}try{let i=we=Jl(e,o);await i.warm(),we===i&&(i.start(),yr&&wi(i))}catch(i){console.error("the scene could not be built",i),yi()}}!bn.noGL&&eo.length?Ql():lr();function $f(){we?.putAway()}function zf(){return we&&cr.classList.contains("is-live")?we.frame.blockPoints():null}function Bf(e){we?.bringBack(fn(e))}var ir=()=>import("./part-3O54BEYU.js");window.__demo={ready:mi,goTo(e,{select:o=!0}={}){let i=fn(e);return i<0||!we?!1:o?we.intents.activate(i):(we.intents.focus(i),!0)},open:()=>we?we.intents.open():!1,locate(e){let o=fn(e);return o<0?null:{step:we?we.frame.stepPoint(o,{x:0,y:0}):null,tick:jo.tickPoint(o)}},state:()=>({...we?we.frame.snapshot():{current:null,selected:null,focus:null,phase:"static",settled:!0,renders:0,context:"none"},markup:jo.adopted?"adopted":"built"}),trade:e=>we?we.frame.trade(e):!1,facePoints:()=>we?we.frame.facePoints():[],loseContext:()=>(we?.frame.loseContext(),!!we),restoreContext:()=>(we?.frame.restoreContext(),!!we),bench:e=>we?we.frame.bench(e):0,cost:(e,o)=>we?we.frame.cost(e,o):null,drawn:()=>we?we.frame.drawn():null,profile:(e,o)=>we?we.frame.profile(e,o):Promise.resolve(null),sharpness:e=>we?we.frame.sharpness(e):0,doorProbe:async e=>{let o=await ir();return we?we.frame.doorProbe(e,o):{error:"no scene"}},doorPin:e=>we?we.frame.doorPin(e):!1,doorLook:async e=>{let o=await ir();return we?we.frame.doorLook(e,o):{error:"no scene"}},skyLook:async e=>{let o=await ir();return we?we.frame.skyLook(e,o):{error:"no scene"}},poolLook:async e=>{let o=await ir();return we?we.frame.poolLook(e,o):{error:"no scene"}}};export{zf as blocks,Bf as bringBack,$f as putAway};
