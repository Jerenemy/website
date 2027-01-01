import{b as Ho,c as jn,d as an,e as qo,f as Va}from"./part-YODDRM2D.js";import{A as So,B as Do,a as pt,b as fe,c as Po,d as po,e as ot,f as yn,g as La,h as Qe,i as Qt,j as _o,k as Fa,l as Ct,m as qn,n as Wn,o as Pa,p as tn,q as nt,r as Oa,t as Da,u as Ra,v as Ia,x as $a,y as za,z as Ba}from"./part-UTNMMXXR.js";import{a as Ro,b as To,c as Eo,d as on,e as Gn,f as br,g as Nt,h as Na,i as Un,j as _a,k as Ha,l as Mn,m as nn,p as qa,r as Wa,s as rn,t as Ga,u as Ua,v as Vn}from"./part-QCGFJMPV.js";import{a as ct,b as eo,c as Oo,d as oe,e as Y,f as ie,g as ke,h as wt,i as bt,j as io,k as Ut,l as Fe,m as en,n as Te}from"./part-DIMBRA3N.js";import{f as wn,g as Ca,h as Mr}from"./part-ZXXX677A.js";import"./part-AJJ3ULMT.js";async function Ci(){let e=document.getElementById("site-data");if(!e)return import("../data.js");try{return JSON.parse(e.textContent)}catch(o){return console.error("site-data is not valid JSON; the scene stays off",o),{person:{name:"",links:[]},works:[]}}}var{person:ja,works:Ni}=await Ci(),bn=new URLSearchParams(location.search),_i=64;function Hi(e,o){if(!Number.isFinite(o)||o<1||!e.length)return e;let i=[];for(let r=0;r<o;r++){let l=e[r%e.length],n=Math.floor(r/e.length);i.push(n===0?l:{...l,id:`${l.id}-${n+1}`,title:`${l.title} ${n+1}`})}return i}var kr=Math.min(_i,parseInt(bn.get("n")??"",10)),Yt=Hi(Ni,kr);var kn={scaled:Number.isFinite(kr)&&kr>=1,skipIntro:bn.get("skipIntro")==="1",noGL:bn.get("nogl")==="1",slow:Math.max(1,parseFloat(bn.get("slow")??"")||1),stay:bn.get("stay")==="1"};var mt=[1/Math.sqrt(3),1/Math.sqrt(3),1/Math.sqrt(3)],Go=[1/Math.SQRT2,0,-1/Math.SQRT2],Uo=[-1/Math.sqrt(6),2/Math.sqrt(6),-1/Math.sqrt(6)],Ar=[{a:0,t:2,b:1},{a:1,t:0,b:2},{a:2,t:1,b:0}],to=3,Kt=48,Sr=6,Yn=(e,o)=>[e[0]+o[0],e[1]+o[1],e[2]+o[2]],Ya=(e,o)=>[e[0]-o[0],e[1]-o[1],e[2]-o[2]],Wo=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],An=(e,o,i)=>[e[0]+(o[0]-e[0])*i,e[1]+(o[1]-e[1])*i,e[2]+(o[2]-e[2])*i],sn=e=>[Wo(e,Go),Wo(e,Uo)];function qi(e){let o=Math.floor(e/to),i=e%to;return[0,1,2].map(r=>o+(r<i?1:0))}function Wi(e,o,i,r,l=mt){let n=-1/0,m=1/0;for(let b=0;b<3;b++){let g=o[b]+r[b],M=e[b]-i[b];n=Math.max(n,(M-g)/l[b]),m=Math.min(m,(M+g)/l[b])}return n<=m?[n,m]:null}function Xn(e,o,i,r=[0,0,0]){let l=Math.cos(e),n=Math.sin(e),m=-Math.sin(o)*Math.cos(i),b=Math.sin(i),g=Math.cos(o)*Math.cos(i);for(let M=0;M<3;M++)r[M]=m*(l*Go[M]-n*Uo[M])+b*(n*Go[M]+l*Uo[M])+g*mt[M];return r}function Xa(e,o,i=[0,0]){let r=Math.cos(o),l=Math.sin(o),n=0,m=0,b=0;for(let g=0;g<3;g++)n+=e[g]*(r*Go[g]-l*Uo[g]),m+=e[g]*(l*Go[g]+r*Uo[g]),b+=e[g]*mt[g];return i[0]=Math.atan2(-n,b),i[1]=Math.asin(Math.max(-1,Math.min(1,m))),i}var Ka=Math.exp(-Math.PI*Y.tiltZeta/Math.sqrt(1-Y.tiltZeta*Y.tiltZeta)),Sn=Math.hypot(Y.tiltMax,Y.tiltMax)*(1+Ka)/(1-Ka);function Kn(e,o=[0,0,0]){let{liftReach:i,sinkReach:r}=ct,l=[0,1,2].map(m=>e.center[m]+o[m]+(m===e.tread?(i-r)/2:0)),n=[0,1,2].map(m=>e.half[m]+(m===e.tread?(i+r)/2:0));return{center:l,half:n}}function Za(e){let{beam:o,span:i,rise:r}=ct,l=Math.max(e,ct.minSteps),n=qi(l),m=t=>i-o+(n[(t+1)%to]-1)*r,b=[[0,0,0]];for(let t=0;t<to;t++){let{a,t:d,b:A}=Ar[t],z=b[t].slice();z[a]+=m(t)+o,z[d]+=-(n[t]-1)*r-o/2,z[A]+=o/2,b.push(z)}let g=Ya(b[to],b[0]),M=(t,a,d,A)=>{let{a:z,t:E,b:N}=Ar[t%to],ee=t>=to?Yn(b[t%to],g):b[t].slice();return ee[z]+=a,ee[E]+=d,ee[N]+=A,ee},v=(t,a,d,A,z)=>{let E=M(t,a,A,-o/2),N=M(t,d,z,o/2);return{center:An(E,N,.5),half:[(N[0]-E[0])/2,(N[1]-E[1])/2,(N[2]-E[2])/2]}},f=[],k=[];for(let t=0;t<to;t++){let{a,t:d}=Ar[t],A=m(t)/n[t],z=[0,0,0,0,0,0],E=z.slice();E[d]=2+t,E[3+a]=1,f.push({...v(t,-o,0,-o,0),side:t,step:-1,station:-1,travel:a,tread:d,joints:E});for(let N=0;N<n[t];N++){let ee=z.slice();ee[a]=1,ee[3+a]=N===n[t]-1?2+(t+1)%to:1;let X=k.length;k.push(f.length),f.push({...v(t,N*A,(N+1)*A,-N*r-o,-N*r),side:t,step:N,station:X<e?X:-1,travel:a,tread:d,joints:ee})}}let T=f.length,h=(t,a)=>{let d=t+a,A=[0,0,0];return d>=T&&(d-=T,A=g),d<0&&(d+=T,A=[-g[0],-g[1],-g[2]]),{index:d,shift:A}};f.forEach((t,a)=>{let d=h(a,-1),A=h(a,1);if(t.step>=0&&f[A.index].step<0){let z=h(A.index,1);A={index:z.index,shift:Yn(A.shift,z.shift)}}t.occluders=[d,A].map(z=>({...z,cross:f[z.index].side!==t.side}))});let S=k.map(t=>{let a=f[t],d=m(a.side)/n[a.side];return{block:t,anchor:M(a.side,(a.step+.5)*d,-a.step*r+ct.hover,0),tread:M(a.side,(a.step+.5)*d,-a.step*r,0)}}),p=[];for(let t=0;t<l;t++){let a=f[k[t]],d=f[k[(t+1)%l]],A=a.side,z=t===l-1,E=S[t].anchor,N=[],ee=-1;if(d.side===A&&!z){let ve=S[t+1].anchor;for(let ze=0;ze<=Kt*Sr;ze++)N.push(An(E,ve,ze/(Kt*Sr)));ee=a.tread}else{let ve=m(A)/n[A],ze=m((A+1)%to)/n[(A+1)%to],he=Math.min(ve/2,ct.cornerInset),_e=Math.min(ze/2,ct.cornerInset),je=-(n[A]-1)*r+ct.hover,et=M(A,m(A)-he,je,0),Ne=M(A+1,_e,ct.hover,0),Lt=M(A+1,ze/2,ct.hover,0),rt=M(A,m(A)+(o+ct.hover)*.72,je,0),no=M(A+1,-(o/2+ct.hover)*.72,ct.hover,0),Rt=[Ae=>An(E,et,Ae),Ae=>{let tt=1-Ae;return[0,1,2].map(we=>tt*tt*tt*et[we]+3*tt*tt*Ae*rt[we]+3*tt*Ae*Ae*no[we]+Ae*Ae*Ae*Ne[we])},Ae=>An(Ne,Lt,Ae)],We=Kt*Sr;Rt.forEach((Ae,tt)=>{for(let we=tt?1:0;we<=We;we++)N.push(Ae(we/We))})}let X=[0];for(let ve=1;ve<N.length;ve++){let ze=sn(N[ve-1]),he=sn(N[ve]);X.push(X[ve-1]+Math.hypot(he[0]-ze[0],he[1]-ze[1]))}let de=[],xe=0;for(let ve=0;ve<=Kt;ve++){let ze=X[X.length-1]*ve/Kt;for(;xe<X.length-2&&X[xe+1]<ze;)xe++;let he=X[xe+1]-X[xe]||1;de.push(An(N[xe],N[xe+1],(ze-X[xe])/he))}p.push({points:de,hopAxis:ee,wraps:z,length:X[X.length-1]})}let x=f.filter(t=>t.step<0).map(t=>t.center),s=[0,1,2].map(t=>(x[0][t]+x[1][t]+x[2][t])/3),c=Wo(x[0],mt)+Wo(g,mt)/2;s=Yn(s,mt.map(t=>t*(c-Wo(s,mt))));let u=sn(s),L=new Float32Array(l*Kt+1),I=new Float32Array(l*Kt+1),_=0;for(let t=0;t<l;t++)for(let a=0;a<Kt+(t===l-1?1:0);a++){let d=sn(p[t].points[a]),A=d[0]-u[0],z=d[1]-u[1],E=Math.atan2(z,A),N=t*Kt+a;if(N>0){for(;E-_>Math.PI;)E-=2*Math.PI;for(;E-_<-Math.PI;)E+=2*Math.PI}L[N]=E,I[N]=Math.hypot(A,z),_=E}let H=L[L.length-1]-L[0],O=0;for(let t of f)for(let a=0;a<8;a++){let d=[0,1,2].map(z=>t.center[z]+t.half[z]*(a>>z&1?1:-1)),A=sn(d);O=Math.max(O,Math.hypot(A[0]-u[0],A[1]-u[1]))}let y=1/0,D=0;for(let t=0;t<l;t++){let a=I[t*Kt];y=Math.min(y,a),D=Math.max(D,a)}let G=[];for(let t of f)for(let a=0;a<8;a++){let d=sn([0,1,2].map(A=>t.center[A]+t.half[A]*(a>>A&1?1:-1)));G.push(d[0]-u[0],d[1]-u[1])}let $=0;for(let t=0;t<L.length;t++){let a=-Math.cos(L[t]),d=-Math.sin(L[t]),A=-1/0;for(let z=0;z<G.length;z+=2)A=Math.max(A,G[z]*a+G[z+1]*d);$=Math.max($,I[t]+A)}let q=[0,0,0];function C(t,a=q,d){let A=(t%l+l)%l,z=Math.min(Math.floor(A),l-1),E=p[z],N=(A-z)*Kt,ee=Math.min(Math.floor(N),Kt-1),X=N-ee,de=E.points[ee],xe=E.points[ee+1];a[0]=de[0]+(xe[0]-de[0])*X,a[1]=de[1]+(xe[1]-de[1])*X,a[2]=de[2]+(xe[2]-de[2])*X,E.hopAxis>=0&&(a[E.hopAxis]+=ct.hop*Math.sin(Math.PI*(A-z)));let ve=d===void 0?A-z>=.5:d===1;return E.wraps&&ve&&(a[0]-=g[0],a[1]-=g[1],a[2]-=g[2]),a}function K(t){let d=(t%l+l)%l-(l-1);if(d<0)return 0;let A=Math.min(1,Math.max(0,(d-.5)/Y.seamFade+.5));return A*A*(3-2*A)}let U=(t,a)=>d=>{let A=Math.floor(d/l),z=(d-A*l)*Kt,E=Math.min(Math.floor(z),t.length-2);return t[E]+(t[E+1]-t[E])*(z-E)+A*a},Z=Math.tan(Sn),F=(t,a)=>{let d=Math.abs(Wo(Ya(a.center,t.center),mt))+Wo(Yn(t.half,a.half),mt);return Wi(t.center,t.half.map(A=>A+Z*d),a.center,a.half)!==null},R=[],j=[];f.forEach((t,a)=>{t.side===2&&t.step>=0?R.push(a):t.side===0&&j.push(a)});let J=j.filter(t=>R.some(a=>F(Kn(f[t]),Kn(f[a])))),te=R.filter(t=>j.some(a=>F(Kn(f[a]),Kn(f[t])))),re=[0,1,2].map(t=>{let a=f.filter(d=>d.side===t);return[0,1,2].map(d=>a.reduce((A,z)=>A+z.center[d],0)/a.length)});return{blocks:f,stations:S,stepCount:l,stationCount:e,counts:n,gap:g,pivot:s,radius:O,rhoMin:y,rhoMax:D,reach:$,pathAt:C,seamBlend:K,thetaAt:U(L,H),rhoAt:U(I,0),phantomSources:J,seamBlocks:te,sideCentre:re}}var Zn=1e-5,Gi=Math.SQRT1_2;function Tr(e){let{blocks:o}=e,i=o.length,r=o.map(M=>M.travel),l=o.map(M=>M.side),n=[0,0,0];l.forEach(M=>{n[M]++});let m=[0,1,2].map(M=>l.indexOf(M)),b=[0,0,0],g=[0,0,0];return{n:i,axis:r,side:l,perSide:n,place:o.map((M,v)=>n[l[v]]>1?(v-m[l[v]])/(n[l[v]]-1):0),level(M){g[0]=g[1]=g[2]=0;for(let f=0;f<i;f++)g[l[f]]+=M[f];let v=Math.max(g[0],g[1],g[2]);for(let f=0;f<i;f++)M[f]+=(v-g[l[f]])/n[l[f]];return v},lay(M,v){b[0]=b[1]=b[2]=0;for(let f=0;f<i;f++)v[f*3]=b[0],v[f*3+1]=b[1],v[f*3+2]=b[2],b[r[f]]+=M[f];return v},hold(M,v){let f=e.stepCount,k=(M%f+f)%f,T=Math.min(Math.floor(k),f-1),h=k-T,S=h*h*(3-2*h),p=e.stations[T].block*3,x=e.stations[(T+1)%f].block*3;for(let s=0;s<3;s++)b[s]=v[p+s]+(v[x+s]-v[p+s])*S;for(let s=0;s<i;s++)v[s*3]-=b[0],v[s*3+1]-=b[1],v[s*3+2]-=b[2];return v}}}function Er(e,o,i,r,l){let n=Math.hypot(e,o,i),m=n<1e-9?.5:Math.sin(n/2)/n;r[l]=e*m,r[l+1]=o*m,r[l+2]=i*m,r[l+3]=Math.cos(n/2)}function Vo(e,o,i){let r=e[o],l=e[o+1],n=e[o+2],m=e[o+3];return i[0]=1-2*(l*l+n*n),i[1]=2*(r*l-m*n),i[2]=2*(r*n+m*l),i[3]=2*(r*l+m*n),i[4]=1-2*(r*r+n*n),i[5]=2*(l*n-m*r),i[6]=2*(r*n-m*l),i[7]=2*(l*n+m*r),i[8]=1-2*(r*r+l*l),i}var Jn=(e,o)=>{let i=Math.sin(e*127.1+o*311.7)*43758.5453;return i-Math.floor(i)};function Ja(e){let o=Tr(e),{n:i}=o,r=new Float64Array(i),l=new Float64Array(i),n=new Float64Array(i),m=new Float64Array(i),b=new Float64Array(i*3),g=new Float64Array(i*3),M=new Float32Array(i*3),v=Array.from({length:i},(s,c)=>Y.splayTurnOmega*(.8+.4*Jn(c,1))),f=Array.from({length:i},(s,c)=>[Jn(c,2)-.5,Jn(c,3)-.5,Jn(c,4)-.5]),k=0,T=1e3,h=!1,S=!0,p={chain:o,offset:new Float32Array(i*3),velocity:new Float32Array(i*3),twist:new Float32Array(i*4),gaps:new Float32Array(i),active:!1,contacts:[],force:new Float32Array(i),get resting(){return S},get shut(){return!p.active},get energy(){return k},push(s,c){T=0,k=Math.min(1,k+Math.hypot(s,c)*Y.splayGain)},breathe(s){k=Math.max(k,s),T=0},release(){k=0,T=1e3},step(s,c){if(p.contacts.length=0,c.calm)k=0,r.fill(0),l.fill(0),b.fill(0),g.fill(0),h=!1;else if(c.sample){for(let I=0;I<i;I++){let _=c.sample.gaps[I];r[I]>Zn&&_<=Zn&&(p.contacts.push(I),p.force[I]=1),r[I]=_,l[I]=0}b.set(c.sample.turn),g.fill(0)}else{T+=s;let I=Math.min(1,c.roll/Y.splayRollFull)*Y.splayRoll;k*=Math.exp(-s/Y.splayHold);let _=Math.max(T>Y.splayRest?0:k,I>.05?I:0),H=_>.02;if(H){for(let O=0;O<i;O++){let y=Math.max(c.near(O),c.near((O+1)%i));n[O]=Y.splayGap*_*(Y.splayFar+(1-Y.splayFar)*y)}o.level(n)}else if(h){for(let O=0;O<i;O++)m[O]=(1-o.place[O])*Y.splayCascade;k=0}h=H;for(let O=0;O<i;O++)if(H||(m[O]-=s),H||m[O]>0){let y=H?n[O]:r[O],D=Y.splayOmega,G=(y-r[O])*D*D-2*Y.splayZeta*D*l[O];l[O]+=G*s,r[O]+=l[O]*s,r[O]<0&&(r[O]=0,l[O]=Math.max(0,l[O]))}else if(r[O]>0){if(l[O]>0&&(l[O]*=Math.exp(-s*30)),l[O]-=Y.splayPull*s,r[O]+=l[O]*s,r[O]<=0){let y=Math.min(1,-l[O]/Math.sqrt(2*Y.splayPull*Y.splayGap));y>.2&&(p.contacts.push(O),p.force[O]=y),r[O]=0,l[O]=0}}else l[O]=0;for(let O=0;O<i;O++){let y=Math.min(r[O],r[(O+i-1)%i],r[(O+1)%i],r[(O+i-2)%i])*Y.splayTurn;H?c.toward(O,x):x[0]=x[1]=x[2]=0;let D=v[O],G=0;for(let q=0;q<3;q++){let C=O*3+q,K=(x[q]+f[O][q]*Y.splayAskew)*y;g[C]+=((K-b[C])*D*D-2*Y.splayTurnZeta*D*g[C])*s,b[C]+=g[C]*s,G=Math.max(G,0)+b[C]*b[C]}G=Math.sqrt(G);let $=O===c.still?0:y;if(G>$)for(let q=0;q<3;q++)b[O*3+q]*=$/G,g[O*3+q]*=$/G}}let u=!1;for(let I=0;I<i;I++)(r[I]>Zn||Math.abs(l[I])>Zn)&&(u=!0);if(c.sample&&(u=!0),u||(r.fill(0),l.fill(0),b.fill(0),g.fill(0)),M.set(p.offset),o.lay(r,p.offset),o.hold(c.at,p.offset),c.sample)for(let I=0;I<i*3;I++)p.offset[I]+=c.sample.offset[I];for(let I=0;I<i;I++)Er(b[I*3],b[I*3+1],b[I*3+2],p.twist,I*4),p.gaps[I]=r[I];u||p.offset.fill(0);let L=u||p.active;for(let I=0;I<i*3;I++)p.velocity[I]=L&&s>0?(p.offset[I]-M[I])/s:0;return p.active=u,S=!u&&k<.02&&!h,S&&(k=0),p}},x=[0,0,0];for(let s=0;s<i;s++)p.twist[s*4+3]=1;return p.maxTurn=s=>Math.min(p.gaps[s],p.gaps[(s+i-1)%i])*To(Gi,0,1),p}var Ui=1e-12,Qa=1e-12,Et=new Float64Array(3),Vt=[new Float64Array(3),new Float64Array(3),new Float64Array(3)];function es(e,o,i,r,l,n,m,b=!1){let g=-1/0,M=1/0;for(let f=0;f<3;f++)Vt[f][0]=l[f],Vt[f][1]=l[3+f],Vt[f][2]=l[6+f];let v=b?3:15;for(let f=0;f<v;f++){if(f<3)Et[0]=f===0?1:0,Et[1]=f===1?1:0,Et[2]=f===2?1:0;else if(f<6){let u=Vt[f-3];Et[0]=u[0],Et[1]=u[1],Et[2]=u[2]}else{let u=Math.floor((f-6)/3),L=Vt[(f-6)%3];if(Et[0]=u===0?0:u===1?L[2]:-L[1],Et[1]=u===0?-L[2]:u===1?0:L[0],Et[2]=u===0?L[1]:u===1?-L[0]:0,Et[0]*Et[0]+Et[1]*Et[1]+Et[2]*Et[2]<Qa*Qa)continue}let k=Et[0],T=Et[1],h=Et[2],S=o[0]*Math.abs(k)+o[1]*Math.abs(T)+o[2]*Math.abs(h)+r[0]*Math.abs(k*Vt[0][0]+T*Vt[0][1]+h*Vt[0][2])+r[1]*Math.abs(k*Vt[1][0]+T*Vt[1][1]+h*Vt[1][2])+r[2]*Math.abs(k*Vt[2][0]+T*Vt[2][1]+h*Vt[2][2]),p=k*(i[0]-e[0])+T*(i[1]-e[1])+h*(i[2]-e[2]),x=k*n[0]+T*n[1]+h*n[2];if(Math.abs(x)<=Ui*Math.hypot(k,T,h)){if(Math.abs(p)>S){g=1/0,M=-1/0;break}continue}let s=(p-S)/x,c=(p+S)/x;if(x<0){let u=s;s=c,c=u}s>g&&(g=s),c<M&&(M=c)}return m[0]=g,m[1]=M,m}var Lo=new Float64Array(2);function Lr(e,o,i){if(Math.abs(o)<1e-9)return Math.abs(e)<=i;let r=(-i-e)/o,l=(i-e)/o;if(r>l){let n=r;r=l,l=n}return r>Lo[0]&&(Lo[0]=r),l<Lo[1]&&(Lo[1]=l),!0}function ts(e,o,i,r,l,n,m,b,g,M){return Lo[0]=-1/0,Lo[1]=1/0,!Lr(e-m,r,M[0])||!Lr(o-b,l,M[1])||!Lr(i-g,n,M[2])?-1:Lo[1]>Math.max(Lo[0],1e-4)?Math.max(Lo[0],0):-1}var os=(e,o)=>e<=o?o:2*o-e;function ns(e){let{blocks:o,gap:i,phantomSources:r,seamBlocks:l,sideCentre:n}=e,m=Math.hypot(i[0],i[1],i[2]),b=new Float64Array([1,0,0,0,1,0,0,0,1]),g=[0,0,0],M=new Float32Array(o.length*3),v=o.length-1,f=new Float64Array(3),k=new Float64Array(3),T=new Float64Array(3),h=new Float64Array(2),S=new Float64Array(9),p=new Float64Array(3),x=new Float64Array(3),s=new Float64Array(3),c=new Float64Array(9),u=new Float64Array(9),L=new Float64Array(9),I=new Float64Array(9),_=new Float64Array(3),H=new Float64Array(3),O=new Float64Array(3),y={valid:!1,view:new Float64Array(3),lift:new Float64Array(o.length)},D=K=>{for(let U=0;U<r.length;U++)if(K[r[U]]!==y.lift[r[U]])return!1;for(let U=0;U<l.length;U++)if(K[l[U]]!==y.lift[l[U]])return!1;return!0};function G(K,U,Z,F,R,j){let J=j;for(let te=0;te<r.length;te++){let re=r[te],t=o[re];f[0]=t.center[0],f[1]=t.center[1],f[2]=t.center[2],f[t.tread]+=R[re];for(let a=0;a<l.length;a++){let d=l[a],A=o[d];T[0]=A.center[0],T[1]=A.center[1],T[2]=A.center[2],T[A.tread]+=R[d];for(let E=0;E<3;E++)k[E]=K[3*E]*T[0]+K[3*E+1]*T[1]+K[3*E+2]*T[2]+U[E];es(f,t.half,k,A.half,K,Z,h,F);let z=os(h[0],h[1]);z>J&&(J=z)}}return J}function $(K,U,Z,F,R,j){let J=R;for(let te=0;te<r.length;te++){let re=r[te],t=o[re];if(!(C.away[re]>0)){for(let a=0;a<3;a++)f[a]=t.center[a]+j.offset[re*3+a];f[t.tread]+=F[re],Vo(j.twist,re*4,c);for(let a=0;a<3;a++)_[a]=c[a]*Z[0]+c[3+a]*Z[1]+c[6+a]*Z[2];for(let a=0;a<l.length;a++){let d=l[a],A=o[d];if(C.away[d]>0)continue;for(let E=0;E<3;E++)T[E]=A.center[E]+j.offset[d*3+E];T[A.tread]+=F[d],Vo(j.twist,d*4,u);for(let E=0;E<3;E++)H[E]=K[3*E]*T[0]+K[3*E+1]*T[1]+K[3*E+2]*T[2]+U[E]-f[E];for(let E=0;E<3;E++)for(let N=0;N<3;N++)I[3*E+N]=K[3*E]*u[N]+K[3*E+1]*u[3+N]+K[3*E+2]*u[6+N];for(let E=0;E<3;E++){k[E]=c[E]*H[0]+c[3+E]*H[1]+c[6+E]*H[2];for(let N=0;N<3;N++)L[3*E+N]=c[E]*I[N]+c[3+E]*I[3+N]+c[6+E]*I[6+N]}es(O,t.half,k,A.half,L,_,h,!1);let z=os(h[0],h[1]);z>J&&(J=z)}}}return J}function q(K,U,Z,F,R,j,J,te,re,t){for(let a=0;a<r.length;a++){let d=r[a],A=o[d],z=te[d],E=d*3;if(C.away[d]>0)continue;let N=ts(U-t[E],Z-t[E+1],F-t[E+2],R,j,J,A.center[0]-R*re+(A.tread===0?z:0),A.center[1]-j*re+(A.tread===1?z:0),A.center[2]-J*re+(A.tread===2?z:0),A.half);if(N>=0&&N<=K+1e-6)return!0}return!1}let C={phantoms:r,view:mt.slice(),offset:m,restOffset:m,rot:b.slice(),origin:i.map(K=>-K),dir:mt.slice(),carry:i.slice(),tear:0,away:new Float32Array(o.length),version:0,pick(K,U,Z,F,R,j,J,te,re=M){let t=-1,a=1/0;for(let d=0;d<o.length;d++){let A=o[d],z=J[d],E=d*3;if(C.away[d]>0)continue;let N=ts(K-re[E],U-re[E+1],Z-re[E+2],F,R,j,A.center[0]+(A.tread===0?z:0),A.center[1]+(A.tread===1?z:0),A.center[2]+(A.tread===2?z:0),A.half);N<0||N>=a||A.side===2&&A.step>=0&&q(N,K,U,Z,F,R,j,J,te,re)||(t=d,a=N)}return t},solve(K,U,Z,F=null){let R=!!F&&F.active,j=!U&&!R&&y.valid&&D(Z);if(j&&K[0]===y.view[0]&&K[1]===y.view[1]&&K[2]===y.view[2])return C;C.version++,C.view[0]=K[0],C.view[1]=K[1],C.view[2]=K[2];let J=F?F.chain?.length?F.chain:F.offset:null,te=i[0]*K[0]+i[1]*K[1]+i[2]*K[2];if(R){for(let A=0;A<3;A++)s[A]=J[v*3+A]-J[A];let d=Math.max(s[2],Math.min(s[0],s[1]));te+=s[0]*K[0]+s[1]*K[1]+d*K[2]}let re=!0;if(!U)S.set(b),p[0]=p[1]=p[2]=0,x[0]=K[0],x[1]=K[1],x[2]=K[2];else{let d=U.sideRot[0],A=U.sideRot[2],z=n[0],E=n[2],N=U.sideOff[0],ee=U.sideOff[2];for(let X=0;X<3;X++){for(let de=0;de<3;de++)S[3*X+de]=d[X]*A[de]+d[3+X]*A[3+de]+d[6+X]*A[6+de];s[X]=E[X]-(A[3*X]*E[0]+A[3*X+1]*E[1]+A[3*X+2]*E[2])+ee[X]-z[X]-N[X]}for(let X=0;X<3;X++)p[X]=d[X]*s[0]+d[3+X]*s[1]+d[6+X]*s[2]+z[X],x[X]=d[X]*K[0]+d[3+X]*K[1]+d[6+X]*K[2];re=!1}let t=R?$(S,p,x,Z,te,F):G(S,p,x,re,Z,te);if(C.offset=t,U?C.restOffset=m:j||(C.restOffset=G(b,g,mt,!0,Z,m)),y.valid=!U&&!R,y.valid){y.view[0]=K[0],y.view[1]=K[1],y.view[2]=K[2];for(let d=0;d<r.length;d++)y.lift[r[d]]=Z[r[d]];for(let d=0;d<l.length;d++)y.lift[l[d]]=Z[l[d]]}C.rot.set(S);for(let d=0;d<3;d++)C.dir[d]=x[d],C.origin[d]=p[d]-t*x[d],C.carry[d]=t*x[d]-p[d],s[d]=C.carry[d]-i[d],R&&(s[d]+=J[d]-J[v*3+d]);let a=s[0]*K[0]+s[1]*K[1]+s[2]*K[2];return C.tear=Math.hypot(s[0]-a*K[0],s[1]-a*K[1],s[2]-a*K[2]),C}};return C}var Tn=23.80952380952381,Vi=1e3/60,ji=3,Yi=110,Fr=240,Ki=3,Pr=2,rs=6,Xi=2,Zi=.8,as=.5,En=1,ss=.75,Ji=1e3/28,is=1e3/52,Qi=.88,el=4e3,tl=.5,ol=2*Tn,Or=60,ls="tribar:pace",cs=e=>{try{let[o,i,r]=(sessionStorage.getItem(ls)||"").split(" ");return o===e&&i>0?{moving:+i,still:+r||0}:null}catch{return null}};function us(e,o,i,r=i){let l=cs(e);if(l)return{moving:Math.min(i,l.moving),still:Math.min(i,l.still||r)};let n="";try{n=String(o.getParameter(o.RENDERER));let b=/^webkit webgl$/i.test(n)&&o.getExtension("WEBGL_debug_renderer_info");b&&(n=String(o.getParameter(b.UNMASKED_RENDERER_WEBGL)))}catch{}let m=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(n)?En:Math.min(i,r);return{moving:m,still:m}}function fs(e){let o=null,i=0,r=()=>(o&&(e.isContextLost()||e.getSyncParameter(o,e.SYNC_STATUS)===e.SIGNALED)&&(e.deleteSync(o),o=null),!o);return{time(l){if(o||!(o=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0)))return;e.flush();let n=i=performance.now(),m=()=>{i===n&&(r()?l(performance.now()-n):setTimeout(m,3))};setTimeout(m,3)},forget(){o=null,i=0}}}function ds({start:e,of:o="",most:i=0}){let r=[],{moving:l,still:n}=e;n<l&&(n=l);let m=0,b=0,g=rs,M=0,v=0,f=0,k=0,T=-1,h=null,S=!1,p=0,x=i,s=!!cs(o),c=!1,u=0,L=0,I=0,_=0,H=0,O=0,y=()=>{try{sessionStorage.setItem(ls,`${o} ${l} ${n}`)}catch{}},D=q=>{l=q,q>n&&(n=q)},G=(q,C)=>{h=C,g=Xi,M=v=f=p=H=0,T=-1,r.length=0,m=0,D(q)},$=q=>{let C=q>Ji&&l<=En?ss:Math.min(l,En);return Math.max(C,l*Math.min(Zi,Math.max(as,Math.sqrt(Vi/q))))};return{get moving(){return l},get still(){return n},get breath(){return Math.min(L,Or)/tl},get asks(){return!S&&(I<8||++_%40===0)},drawn(q){q<=Tn?(I++,T=0):(I=0,T++)},frame(q){if(S)return;if(q>Tn?(k=v++?Math.min(k,q):q,f+=q):v=f=0,v>=ji&&f>Yi&&T>=2&&!h){let F=$(k);if(F<l){x=c?x:l,c=!0,G(F,null),y();return}}if(g>0){g--,b+=q,b>=Fr&&(g=0);return}if(b=0,r.push(q),m+=q,r.length<Ki||m<Fr)return;let C=r.sort((F,R)=>F-R)[r.length>>1],K=m,U=l;if(r.length=0,m=0,h){let{typical:F,dpr:R,still:j,up:J}=h;if(h=null,J&&C>(J===!0?Tn:J)){S=!0,D(R),n=j,y();return}if(J){y();return}if(C>F*Qi){S=!0,D(R);return}y()}if(C<=Tn){if(M=0,p+=c||C<=is?K:0,!s&&p>el&&x){s=!0;let F=x;x=0,G(F,{dpr:U,still:n,up:c?!0:Math.max(is,C*1.15)})}return}if(p=0,M+=K>=Fr*Pr?Pr:1,M<Pr)return;let Z=$(C);if(Z>=U){M=0,S=U<=ss;return}x=c?x:U,c=!0,G(Z,{typical:C,dpr:U})},get rests(){return!S&&(H<6||H++%60===0)},rested(q){if(S||(H<6&&H++,L=L?L+(q-L)*.5:q,u=q>Or?u+1:0,O=q>ol?O+1:0,O>=3&&!c&&!h&&l===n&&l>En&&(x=l,c=!0,l=$(q),y()),u<3))return;let C=Math.max(Math.min(n,En),n*Math.max(as,Math.sqrt(.75*Or/q)));u=0,!(C>=n)&&(n=C,l=Math.min(l,n),L=H=0,y())},fix(q){S=!0,l=n=q,L=0},rest(){r.length=0,m=0,g=rs,M=v=f=p=0,T=-1}}}var oo=(()=>{try{return matchMedia("(pointer: coarse)").matches}catch{return!1}})();var Dr=200,nl={alpha:!0,depth:!0,stencil:!!nt.body,antialias:!/[?&]antialias=0(&|$)/.test(location.search),premultipliedAlpha:!0,preserveDrawingBuffer:!1},Rr="tribar:refused";async function hs(e){let o=en.contextWaits;try{sessionStorage.getItem(Rr)&&(o=[])}catch{}for(let i=0;;i++){let r=null;try{r=e.getContext("webgl2",{...nl,powerPreference:i===0?"high-performance":"default"})}catch{}if(r&&!r.isContextLost()){try{sessionStorage.removeItem(Rr)}catch{}return r}if(i>=o.length)break;await new Promise(l=>{setTimeout(l,o[i]*1e3)})}try{sessionStorage.setItem(Rr,"1")}catch{}return null}function ps(e,o,i,{onContextLost:r,onContextRestored:l}={}){let n=Pa(e,o,{lost:()=>r?.(),restored:()=>l?.()}),m=new La({near:1,far:Dr*2,distance:Dr}),b=[],g={position:new fe,quaternion:new po,matrix:new yn,update(){this.matrix.compose(this.position,this.quaternion)}},M={width:1,height:1,dpr:1,ppu:1,portrait:!1,low:!1,restAngle:Math.PI,restPx:{x:0,y:0},rest:{x:0,y:0},dir:{x:-1,y:0},capReach:1/0,railEdge:1/0},v=new ot,f=new po,k=new po,T=new fe,h=new fe,S=new fe,p=new fe,x=new fe,s=mt.slice(),c=i.pivot,u=us(nt.name,o,wt.maxDpr,oo?wt.liteDpr:wt.maxDpr),L=u.moving;function I(){let{width:R,height:j,dpr:J}=M;(e.width!==Math.floor(R*J)||e.height!==Math.floor(j*J))&&n.resize(R,j,J)}function _(R=0,j=0,J=0){let te=e.clientWidth||window.innerWidth,re=e.clientHeight||window.innerHeight,t=Math.min(window.devicePixelRatio||1,L),a=te/re<wt.portraitBelow,d=!a&&re<wt.low.heightBelow&&te<wt.low.widthBelow,A=i.radius+wt.roamPad,z,E,N;if(a){let ee=wt.tall,X=Math.max(ee.topMin,j+ee.topGap),de=Math.max(ee.below,R),xe=i.reach+wt.roamPad,ve=(te-2*ee.side)/(2*A);z=Math.max(ve/4,Math.min(ve*ee.bleed,ee.rise*(re-X-de)/xe));let ze=Math.max(0,re-X-de-xe*z);E=Math.round(te/2),N=Math.round(Math.min(re-de,X+ze*ee.slack+xe*z)),M.restAngle=ee.restAngle}else if(d){let ee=wt.low;E=Math.round(Math.max(te*ee.restX,ee.restMinX)+Math.max(0,J-ee.margin)),N=Math.round(re/2),z=Math.min(re*ee.bleed/(2*A),(te-ee.right-E)/(i.rhoMax+A)),M.restAngle=wt.wide.restAngle,M.capReach=M.railEdge=1/0}else{let ee=wt.wide;E=Math.round(Math.max(te*ee.restX,te<ee.narrowBelow?ee.restMinXNarrow:ee.restMinX)),N=Math.round((ee.top+re-ee.bottom)/2),z=Math.min((re-ee.top-ee.bottom)/(2*A),(te-ee.right-E)/(i.rhoMax+A)),M.restAngle=ee.restAngle,M.capReach=ee.capReach,M.railEdge=E+(i.rhoMax+i.radius)*z+ee.railReach}return Object.assign(M,{width:te,height:re,dpr:t,ppu:z,portrait:a,low:d}),M.restPx.x=E,M.restPx.y=N,M.rest.x=(E-te/2)/z,M.rest.y=(re/2-N)/z,M.dir.x=Math.cos(M.restAngle),M.dir.y=Math.sin(M.restAngle),I(),m.left=-te/(2*z),m.right=te/(2*z),m.top=re/(2*z),m.bottom=-re/(2*z),m.update(),M}function H(R,j,J,te,re,t,a){let d=M.restAngle-i.thetaAt(R)+j;Xn(d,J,te,s);let A=Math.cos(d),z=Math.sin(d),E=Go,N=Uo,ee=mt;v.set(A*E[0]-z*N[0],A*E[1]-z*N[1],A*E[2]-z*N[2],z*E[0]+A*N[0],z*E[1]+A*N[1],z*E[2]+A*N[2],ee[0],ee[1],ee[2]);let X=i.rhoAt(R);x.set(M.rest.x-X*M.dir.x+re,M.rest.y-X*M.dir.y+t,0),f.setFromEuler(te,J,0),k.copy(f).invert(),g.quaternion.copy(f),g.position.copy(x),a&&(O(a,S),p.copy(S).applyQuaternion(f),g.position.add(S).sub(p)),g.update()}function O(R,j){return j.set(R[0]-c[0],R[1]-c[1],R[2]-c[2]).applyMatrix3(v)}let y=R=>R>=M.width/2+x.x*M.ppu?1:-1;function D(R,j){return j.copy(R).applyQuaternion(f).add(g.position)}function G(R,j){return j.x=M.width/2+R.x*M.ppu,j.y=M.height/2-R.y*M.ppu,j}let $=new ot,q=new fe(...c);function C(R,j,J,te,re){return $.copy(v).transpose(),te.set((R-M.width/2)/M.ppu,(M.height/2-j)/M.ppu,Dr),re.set(0,0,-1),J?(te.sub(g.position).applyQuaternion(k),re.applyQuaternion(k)):te.sub(x),te.applyMatrix3($).add(q),re.applyMatrix3($)}function K(R,j,J,te,re=!1,t=void 0){if(F.flights?.airborne){C(R,j,!0,T,h);let a=F.flights.pick(T.toArray(),h.toArray());if(a>=0)return a}return C(R,j,re,T,h),te.pick(T.x,T.y,T.z,h.x,h.y,h.z,J,re?te.offset:te.restOffset,re?t:void 0)}let U=!1;function Z(){U=!0;let R=[];b.forEach(j=>{j.visible||(j.visible=!0,R.push(()=>{j.visible=!1})),j.geometry.instances===0&&(j.geometry.instances=1,R.push(()=>{j.geometry.instances=0}))}),R.length&&n.render(b,{camera:m}),R.forEach(j=>j())}let F={flights:null,gpu:n,gl:o,canvas:e,draws:b,camera:m,rig:g,base:x,layout:M,stageRot:v,view:s,add(...R){b.push(...R)},addToRig(...R){for(let j of R)j.model=g.matrix;b.push(...R)},resize:_,setPose:H,structToStage:O,stageToWorld:D,worldToPx:G,pick:K,sight:C,turnAt:y,get tilted(){return Math.abs(f.x)+Math.abs(f.y)>.5/(i.radius*M.ppu)},depthPerBeam:1/(m.far-m.near),setZoom(R){m.zoom!==R&&(m.zoom=R,m.update())},mistRadii(R){return R.set(oe.mistInner*i.radius,oe.mistOuter*i.radius,oe.mistFloor)},project(R,j){return G(D(O(R,T),h),j)},aside:null,render(){U||Z(),F.aside?.paint(n),n.render(b,{camera:m})},first:u,get reserved(){let R=Math.min(wt.maxDpr,window.devicePixelRatio||1);return u.moving>1&&u.moving<R?R:0},sharpen(R){L=R;let j=Math.min(window.devicePixelRatio||1,R);return j===M.dpr?!1:(M.dpr=j,I(),!0)},ahead(...R){n.compile(R)},warm(R){return Promise.race([n.compile([...b,...F.aside?.painted??[]]).catch(()=>{}),new Promise(j=>{setTimeout(j,R*1e3)})])},loseContext(){n.lose()},restoreContext(){n.restore()},dispose(){n.dispose()}};return F}var mo=`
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
`;function ms(e,o){let i=e.blocks.map(g=>o[g.station]?.id??null),{data:r,width:l,height:n}=Va(i),m=new _o({data:r,width:l,height:n,format:"r8"}),b={uGlyphs:{value:m},uGlyphTurn:{value:0},...nt.uniforms};return nt.paint&&(b.uPaint={value:rl(e.blocks,i,r,l)}),{uniforms:b,dispose:()=>{m.dispose(),b.uPaint?.value.dispose()}}}function rl(e,o,i,r){let l=g=>(M,v)=>{let f=Math.floor((M/jn+.5)*Ho),k=Math.floor((v/jn+.5)*Ho);return f<0||k<0||f>=Ho||k>=Ho?an:(128-i[(Math.floor(g/qo)*Ho+k)*r+g%qo*Ho+f])*an/127},{data:n,width:m,height:b}=nt.paint(e.map((g,M)=>({index:M,id:o[M],side:g.side,step:g.step,mark:l(M),half:[g.half[g.travel],g.half[g.tread],g.half[3-g.travel-g.tread]]})));return new _o({data:n,width:m,height:b,format:"srgb8"})}var Qn=.72,Ln=e=>`
uniform sampler2D uGlyphs;
uniform float uGlyphTurn;
float glyphFit(vec3 ext, vec3 travel) { return min(1.0, 2.0 * dot(ext, travel)); }
vec2 glyphPlace(vec3 box, vec3 travel, vec3 up) {
vec2 p = vec2(dot(box, travel), -dot(box, 1.0 - travel - up));
return mix(p, vec2(p.y, -p.x), uGlyphTurn);
}
float glyphAt(float block, vec2 place, float fit) {
const float FAR = ${(an*Qn/24).toFixed(5)};
vec2 q = place / (fit * ${(Qn*jn/24).toFixed(5)}) + 0.5;
if (q.x <= 0.01 || q.y <= 0.01 || q.x >= 0.99 || q.y >= 0.99) return FAR * fit;
float i = floor(block + 0.5);
q = (q + vec2(mod(i, ${qo.toFixed(1)}), floor(i / ${qo.toFixed(1)}))) / vec2(${qo.toFixed(1)}, ${Math.ceil(e/qo).toFixed(1)});
return (0.50196 - textureLod(uGlyphs, q, 0.0).r) * ${(255/127).toFixed(5)} * FAR * fit;
}
vec2 glyphSlope(float block, vec2 place, float fit) {
const float e = 0.014;
vec2 g = vec2(glyphAt(block, place + vec2(e, 0.0), fit) - glyphAt(block, place - vec2(e, 0.0), fit),
glyphAt(block, place + vec2(0.0, e), fit) - glyphAt(block, place - vec2(0.0, e), fit)) / (2.0 * e);
g = mix(g, vec2(-g.y, g.x), uGlyphTurn);
return vec2(g.x, -g.y);
}
`;var Ir=e=>Math.abs(e)<1e-6?1e-6:e,ln=(oe.doorHeight/2).toFixed(4),lo=(oe.doorWidth/2).toFixed(4),Io=Na.toFixed(4),vs=oe.doorKeySoft.toFixed(4),Fn=oe.doorKnee.toFixed(3),gs=oe.lanternWhite.map(e=>e.toFixed(4)).join(", "),al=`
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
`,xs=`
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
`,sl=(e,o)=>`
#define COUNT ${o}
${al}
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
${xs}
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
`,il=({phantoms:e,count:o,pass:i})=>`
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
${xs}
${mo}
${Do("surface",Ra)}
${Ln(o)}
${nt.glsl.glyph?So("glsl.glyph",nt.glsl.glyph):Ia()}
${Vn}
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
if (m <= ${Fn}) return c;
return c * ((${Fn} + (1.0 - ${Fn}) * (1.0 - exp(-(m - ${Fn}) / (1.0 - ${Fn})))) / m);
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
vec3 glow = shoulder(uAccent * (redOn * lantern)) + vec3(${gs}) * (keyOn * lantern);
tone *= keyOn + ${oe.heldKeep.toFixed(3)} * (1.0 - keyOn);
float doorHo = ${ln} * uDoor.y;
if (abs(blockIndex - uDoor.z) < 0.5 && uDoor.y > 0.0 && dot(uDoorAxes * nS, vec3(0.0, 1.0, 0.0)) > 0.5) {
vec3 q = uDoorAxes * (vStruct + uDoorShift - uDoorO);
vec3 sight = doorSight(q, vec3(0.0, 1.0, 0.0), uDoorLight.xyz, doorHo, ${lo});
float through = doorCover(sight.x, sight.y);
float inCavity = 1.0 - smoothstep(-${Io}, ${Io}, cavityDistance(uDoorLight.xyz, uDoor.w, ${ln}, ${lo}));
float spill = step(1.0e-4, q.x) * (through * inCavity * sight.z + uDoorBounce * openingFactor(q, vec3(0.0, 1.0, 0.0), doorHo, ${lo}));
vec3 spilled = uDoorLight.w * ${oe.glowPower.toFixed(2)} * spill * albedo * ao * uExposure;
glow += uAccent * (redOn * spilled) + vec3(${gs}) * (keyOn * spilled);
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
float keyIn = smoothstep(-${vs}, ${vs}, apertureAngle(p, keyD, doorHo, ${lo})) * pow(0.5 + 0.5 * dot(n, keyD), ${oe.keyWrapPower.toFixed(2)}) * ${oe.key.toFixed(3)};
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
`;function ys(e,o,i=null){let{blocks:r,gap:l,phantomSources:n,seamBlocks:m,sideCentre:b}=e,g=r.length,M=n.length,v=new Float64Array(9),f=qn(),k=new Set(m);function T(s){let c={position:f.position,normal:f.normal},u=(K,U,Z=!1)=>c[K]=new Qe(new Float32Array(s.length*U),U,{instanced:!0,dynamic:Z}),L=u("aCenter",3),I=u("aHalf",3),_=[[u("aOccAC",3),u("aOccAH",3)],[u("aOccBC",3),u("aOccBH",3)]],H=u("aJointNeg",3),O=u("aJointPos",3),y=u("aMeta",4),D=u("aOcc",4),G=u("aDyn",4,!0),$=u("aLight",3,!0),q=u("aOwn",3,!0),C=new Qt({attributes:c,index:f.index,instances:s.length});return s.forEach((K,U)=>{let Z=r[K];L.setXYZ(U,...Z.center),I.setXYZ(U,...Z.half),Z.occluders.forEach((F,R)=>{let j=r[F.index];_[R][0].setXYZ(U,...j.center),_[R][1].setXYZ(U,...j.half),D.array[U*4+R]=j.tread+(F.cross?10:0)+100*F.index+.01,D.array[U*4+2+R]=Math.sign(F.shift[0]*l[0]+F.shift[1]*l[1]+F.shift[2]*l[2])}),H.setXYZ(U,Z.joints[0],Z.joints[1],Z.joints[2]),O.setXYZ(U,Z.joints[3],Z.joints[4],Z.joints[5]),y.setXYZW(U,Z.side,(k.has(K)?1:0)+(Z.step>=0?2:0),Z.tread,K)}),{geometry:C,aDyn:G,aLight:$,aOwn:q,list:s}}let h=[T(i===null?r.map((s,c)=>c):[i]),T(i===null?m:[])],S={lifts:!1,splayed:!1,lift:new Float32Array(r.length),emphasis:new Float32Array(r.length),seam:-1,light:new Float32Array(r.length*3),own:new Float32Array(r.length*3)},p={...o.uniforms,uStageRot:{value:new ot},uPivot:{value:new fe(...e.pivot)},uSideRot:{value:[new ot,new ot,new ot]},uSidePivot:{value:b.map(s=>new fe(...s))},uSideOff:{value:[new fe,new fe,new fe]},uPhC:{value:n.map(s=>new fe(...r[s].center))},uPhH:{value:n.map(s=>new fe(...r[s].half))},uPhR:{value:n.map(()=>new ot)},uSplay:{value:r.map(()=>new fe)},uTwist:{value:r.map(()=>new Po(0,0,0,1))},uShut:{value:new Float32Array(g).fill(1)},uGlow:{value:new Float32Array(g)},uForm:{value:r.map((s,c)=>new Po(1,1,0,c))},uWave:{value:[0,1,2,3].map(()=>new fe)},uLens:{value:0},uLensAt:{value:new pt},uSeamRot:{value:new ot},uSeamOrigin:{value:new fe(-l[0],-l[1],-l[2])},uSeamDir:{value:new fe(1,1,1).normalize()},uSeamCarry:{value:new fe(...l)},uSeamDepth:{value:0},uKeyDir:{value:new fe(...oe.keyDir).normalize()},uFillDir:{value:new fe(...oe.fillDir).normalize()},uRigRot:{value:new ot},uLantern:{value:0},uAccent:{value:new fe(...eo.accentLinear)},uFocus:{value:new pt},uMist:{value:new fe(1,2,oe.mistFloor)},uTime:{value:0},uExposure:{value:1},uDim:{value:0},uSelected:{value:-1},uAssembled:{value:1},uSwell:{value:new pt(0,0)},uCorner:{value:new fe(1,1,1)},uDoor:{value:new Po(-1,0,-1,oe.doorDepth)},uDoorO:{value:new fe},uDoorAxes:{value:new ot},uDoorLight:{value:new Po(0,10,0,0)},uDoorHold:{value:0},uDoorView:{value:new fe(1,1,1).normalize()},uDoorShift:{value:new fe},uDoorBounce:{value:0}};return{draws:["stone","behind"].map((s,c)=>new Ct({name:s,order:0,uniforms:p,geometry:h[c].geometry,vertex:sl(s,g),fragment:il({phantoms:M,count:g,pass:s}),coverage:!0})),uniforms:p,count:g,setDynamics(s,c,u,L,I,_,H=null){let O=!S.lifts;for(let $=0;$<r.length&&!O;$++)O=s[$]!==S.lift[$]||c[$]!==S.emphasis[$];let y=!1;if(L){for(let $=0;$<L.length&&!y;$++)y=L[$]!==0;for(let $=0;$<_.length&&!y;$++)y=$%4!==3&&_[$]!==0}if(y||S.splayed)for(let $=0;$<r.length;$++)p.uSplay.value[$].fromArray(L,$*3),p.uTwist.value[$].fromArray(_,$*4);if(H){for(let $=0;$<r.length;$++)p.uForm.value[$].set(H.stretch[$],H.size[$],H.aloft[$],H.skin[$]+Math.min(H.heat[$],.99));for(let $=0;$<H.waves.length;$++)p.uWave.value[$].fromArray(H.waves[$])}if(O||y||S.splayed){S.lifts=!0,S.lift.set(s),S.emphasis.set(c);for(let $=0;$<h.length;$++){let{aDyn:q,list:C}=h[$];for(let K=0;K<C.length;K++){let U=C[K],Z=r[U].occluders;q.setXYZW(K,s[U],s[Z[0].index],s[Z[1].index],c[U])}q.needsUpdate=!0}for(let $=0;$<M;$++){let q=n[$],C=r[q],K=s[q];p.uPhC.value[$].set(C.center[0]+(C.tread===0?K:0),C.center[1]+(C.tread===1?K:0),C.center[2]+(C.tread===2?K:0)),y?(p.uPhC.value[$].add(p.uSplay.value[q]),Vo(_,q*4,v),p.uPhR.value[$].set(...v)):p.uPhR.value[$].identity();let U=p.uPhH.value[$].fromArray(C.half);H&&(U.multiplyScalar(H.size[q]),U.setComponent(C.travel,U.getComponent(C.travel)*H.stretch[q]))}}if(S.splayed=y,u.version===S.seam)return;S.seam=u.version;let D=u.rot;p.uSeamRot.value.set(D[0],D[1],D[2],D[3],D[4],D[5],D[6],D[7],D[8]),p.uSeamOrigin.value.fromArray(u.origin);let G=u.dir;p.uSeamDir.value.set(Ir(G[0]),Ir(G[1]),Ir(G[2])),p.uSeamCarry.value.fromArray(u.carry)},setLights(s,c){let u=!1;for(let L=0;L<s.length&&!u;L++)u=s[L]!==S.light[L]||c[L]!==S.own[L];if(u){S.light.set(s),S.own.set(c);for(let{aLight:L,aOwn:I,list:_}of h){for(let H=0;H<_.length;H++)for(let O=0;O<3;O++)L.array[H*3+O]=s[_[H]*3+O],I.array[H*3+O]=c[_[H]*3+O];L.needsUpdate=!0,I.needsUpdate=!0}}},dispose(){h.forEach(s=>s.geometry.dispose()),o.dispose()}}}var vt=21,cn=12,ll=.006,ws=5,cl=8e-4,Ms=.3,ul=9e4,zr=.02,fl=1/240,Xt=[-1,1,2],dl=4e-4,hl=1e-4,pl=.012,ml=-.99,vl=-.5,Ue=e=>Number(e).toFixed(5);function gl(e,o,{half:i,step:r},l,n){let m=(h,S,p=.6)=>l?Math.max(Math.min(h,S),Math.round(h*p)):h,b=(h,S)=>Math.min(S,Math.max(1,Math.ceil(Math.PI/8/Math.acos(1-Math.min(dl/h,1))))),g=[0,0,0,0],M=!1,v=(h,S,p)=>(e.position.push(h[0],h[1],h[2]),e.normal.push(S[0],S[1],S[2]),e.block.push(o),e.hold.push(p),e.part.push(g[0],g[1],g[2],g[3]),e.loose.push(M),e.block.length-1),f=(h,S,p,x)=>e.index.push(h,p,S,h,x,p),k=h=>{g=[0,1,2,3].map(S=>h.part&&h.part[S]||0),M=!1,T()},T=()=>e.patch.push(e.index.length);return{box({at:h,half:S,r:p=.02,seg:x=3,...s}){k(s),x=b(p,m(x,2));let c=l&&p<=pl&&Math.max(...S)<.4,u=c?[[-1,1],[1,1]]:[];if(c)p=0;else{for(let L=0;L<=x;L++)u.push([-1,L/x]);for(let L=x;L>=0;L--)u.push([1,L/x])}for(let L=0;L<6;L++){let I=L>>1,_=L&1?1:-1,H=(I+1)%3,O=(I+2)%3,y=e.block.length,D=u.length;T();for(let[G,$]of u)for(let[q,C]of u){let K=Math.tan((1-C)*Math.PI/4)*q,U=Math.tan((1-$)*Math.PI/4)*G,Z=Math.hypot(1,K,U),F=[0,0,0],R=[0,0,0];F[I]=_/Z,F[H]=K/Z,F[O]=U/Z,R[I]=h[I]+_*(S[I]-p)+p*F[I],R[H]=h[H]+q*(S[H]-p)+p*F[H],R[O]=h[O]+G*(S[O]-p)+p*F[O],v(R,F,h[0]+Math.sign(F[0]||R[0]-h[0])*S[0])}for(let G=0;G<D-1;G++)for(let $=0;$<D-1;$++){let q=y+G*D+$;_>0?f(q,q+1,q+D+1,q+D):f(q+1,q,q+D,q+D+1)}}},carve({half:h,field:S,r:p=.1,seg:x=4,grid:s=8,...c}){k(c),x=m(x,2),s=m(s,6);let u=[];for(let D=0;D<=x;D++)u.push([-1,D/x]);for(let D=1;D<s;D++)u.push([2*D/s-1,1]);for(let D=x;D>=0;D--)u.push([1,D/x]);let L=.001,I=u.length,_=[];for(let D=0;D<6;D++){let G=D>>1,$=D&1?1:-1,q=(G+1)%3,C=(G+2)%3;for(let[K,U]of u)for(let[Z,F]of u){let R=F===1?0:Math.tan((1-F)*Math.PI/4)*Z,j=U===1?0:Math.tan((1-U)*Math.PI/4)*K,J=Math.hypot(1,R,j),te=[0,0,0],re=[0,0,0];te[G]=$/J,te[q]=R/J,te[C]=j/J,re[G]=$*(h[G]-p)+p*te[G],re[q]=Z*(h[q]-p)+p*te[q],re[C]=K*(h[C]-p)+p*te[C];let t=()=>{let a=S(re),d=[0,1,2].map(z=>{let E=re.slice();return E[z]+=L,S(E)-a}),A=Math.hypot(...d)||1;return d.map(z=>z/A)};for(let a=0;a<2;a++){let d=t(),A=S(re);for(let z=0;z<3;z++)re[z]-=d[z]*A}_.push([re,t()])}}let H=(D,G,$)=>_[(D*I+$)*I+G],O=(D,G,$)=>{let q=[0,1,2].map(U=>$[0][U]-D[0][U]),C=[0,1,2].map(U=>G[0][U]-D[0][U]),K=(q[0]*C[0]+q[1]*C[1]+q[2]*C[2])/(q[0]**2+q[1]**2+q[2]**2||1);return Math.hypot(...C.map((U,Z)=>U-K*q[Z]))<hl&&Math.hypot(...G[1].map((U,Z)=>U-D[1][Z]))<.002&&Math.hypot(...G[1].map((U,Z)=>U-$[1][Z]))<.002},y=[0,1,2].map(D=>{if(n)return u.map(($,q)=>q);let G=[0];for(let $=1;$<I-1;$++){let q=!1;for(let C=0;C<6&&!q;C++){let K=C>>1;if(K===D)continue;let U=(K+1)%3===D,Z=G[G.length-1];for(let F=0;F<I&&!q;F++)q=U?!O(H(C,Z,F),H(C,$,F),H(C,$+1,F)):!O(H(C,F,Z),H(C,F,$),H(C,F,$+1))}q&&G.push($)}return G.concat(I-1)});for(let D=0;D<6;D++){let G=D>>1,$=y[(G+1)%3],q=y[(G+2)%3],C=e.block.length,K=$.length;T();for(let U of q)for(let Z of $){let[F,R]=H(D,Z,U);v(F,R,F[0])}for(let U=0;U<q.length-1;U++)for(let Z=0;Z<K-1;Z++){let F=C+U*K+Z;D&1?f(F,F+1,F+K+1,F+K):f(F+1,F,F+K,F+K+1)}}},tenon({deep:h=.04,long:S=.09,r:p=.012,seg:x=1,...s}){let[c,u,L]=i,I=r<0,_=r>0?ct.rise:0;I?this.box({at:[0,-u,0],half:[c-h,S,L-h],r:p,seg:x,...s}):this.box({at:[-c,_/2,0],half:[Math.min(S,c*.6),u-_/2-h,L-h],r:p,seg:x,...s})},ball({seg:h=8,round:S=5,...p}){k(p),M=!0,h=m(h,6,.7),S=m(S,4);let x=e.block.length;for(let s=0;s<=S;s++)for(let c=0;c<=h;c++){let u=s/S*Math.PI,L=c/h*2*Math.PI,I=[Math.sin(u)*Math.cos(L),Math.cos(u),Math.sin(u)*Math.sin(L)];v(I,I,0)}for(let s=0;s<S;s++)for(let c=0;c<h;c++){let u=x+s*(h+1)+c;f(u,u+1,u+h+2,u+h+1)}},stud({at:h,radius:S,height:p,r:x=.02,seg:s=40,round:c=4,tip:u=S,...L}){k(L),s=m(s,12),c=m(c,2);let I=Math.atan2(S-u,p),_=[[S,0,Math.cos(I),Math.sin(I)]];for(let y=0;y<=c;y++){let D=I+y/c*(Math.PI/2-I);_.push([u-x+x*Math.cos(D),p-x+x*Math.sin(D),Math.cos(D),Math.sin(D)])}_.push([0,p,0,1]);let H=e.block.length;for(let y=0;y<=s;y++){let D=Math.cos(y/s*2*Math.PI),G=Math.sin(y/s*2*Math.PI);for(let[$,q,C,K]of _)v([h[0]+$*D,h[1]+q,h[2]+$*G],[C*D,K,C*G],h[0])}let O=_.length;for(let y=0;y<s;y++)for(let D=0;D<O-1;D++){let G=H+y*O+D;f(G,G+1,G+O+1,G+O)}}}}function xl(e,o,i,r,l){let n={position:[],normal:[],block:[],hold:[],part:[],index:[],loose:[],patch:[],from:[]};e.blocks.forEach((x,s)=>{if(n.from.push(n.index.length),l!==null&&s!==l)return;let c=3-x.travel-x.tread,u={index:s,count:e.blocks.length,side:x.side,step:x.step,steps:e.counts[x.side],half:[x.half[x.travel],x.half[x.tread],x.half[c]],lite:i};o(gl(n,s,u,i,r),u)}),n.from.push(n.index.length);let m={position:new Qe(new Float32Array(n.position),3),normal:new Qe(new Float32Array(n.normal),3),aBlock:new Qe(new Float32Array(n.block),1),aHold:new Qe(new Float32Array(n.hold),1),aPart:new Qe(new Float32Array(n.part),4)},b=x=>{for(let s=0;s<3;s++){let c=n.index[x+s],u=c*3;if(r&&n.loose[c]||n.normal[u]+n.normal[u+1]+n.normal[u+2]>(r?ml:vl))return!0}return!1},g=x=>x[0]+x[1]+x[2],M=x=>x.side===2&&x.step>=0?1:0,v=[...new Set(n.patch)],f=e.blocks.map((x,s)=>[M(x),-g(x.center),s]).sort((x,s)=>x[0]-s[0]||x[1]-s[1]).map(x=>x[2]),k=[];f.forEach((x,s)=>{k[x]=s});let T={from:[],list:[]},h={from:[],list:[]};for(let x of f){T.from.push(T.list.length),h.from.push(h.list.length);let s=n.from[x+1],c=v.filter(u=>u>=n.from[x]&&u<s).map((u,L,I)=>{let _=I[L+1]??s,H=0;for(let O=u;O<_;O++){let y=n.index[O]*3;H+=n.position[y]+n.position[y+1]+n.position[y+2]}return[H/(_-u),u,_]}).sort((u,L)=>L[0]-u[0]);for(let[,u,L]of c)for(let I=u;I<L;I+=3){let _=[n.index[I],n.index[I+1],n.index[I+2]];T.list.push(..._),b(I)&&h.list.push(..._)}}let[S,p]=[T,h].map(({from:x,list:s})=>({from:[...x,s.length],index:new Qe(new Uint32Array(s),1,{index:!0})}));return{make(){return new Qt({attributes:m,index:S.index,ranges:[]})},dispose(){S.index.dispose(),p.index.dispose()},list(x,s,c=!1){let{from:u,index:L}=c?p:S;x.index=L,x.ranges=[];let I=s.map(_=>k[_]).sort((_,H)=>_-H);for(let _=0;_<I.length;){let H=_;for(;H+1<I.length&&I[H+1]===I[H]+1;)H++;x.ranges.push([u[I[_]],u[I[H]+1]-u[I[_]]]),_=H+1}}}}function yl(e){let o=[],i=[],r=e+1;for(let m=0;m<6;m++){let b=m>>1,g=m&1?1:-1,M=(b+1)%3,v=(b+2)%3,f=o.length/3;for(let k=0;k<r;k++)for(let T=0;T<r;T++){let h=[0,0,0];h[b]=g,h[M]=Math.tan((2*T/e-1)*Math.PI/4),h[v]=Math.tan((2*k/e-1)*Math.PI/4),o.push(...h)}for(let k=0;k<e;k++)for(let T=0;T<e;T++){let h=f+k*r+T,S=[h,h+1,h+r+1,h+r];g>0?i.push(S[0],S[1],S[2],S[0],S[2],S[3]):i.push(S[0],S[2],S[1],S[0],S[3],S[2])}}let l=new Qe(new Float32Array(o),3),n=new Qe(new Uint16Array(i),1,{index:!0});return m=>new Qt({attributes:{position:l,aBlock:new Qe(new Float32Array(m),1,{instanced:!0})},index:n,instances:m.length})}function er(e,o){let i=e.attributes.aBlock,r=e.instances===o.length;for(let l=0;l<o.length;l++)i.array[l]!==o[l]&&(i.array[l]=o[l],r=!1);r||(e.instances=o.length,i.needsUpdate=!0)}var tr=32,$r=null;function wl(){return $r||($r=Ml()),new _o({data:$r,width:tr,height:tr,depth:tr,repeat:!0})}function Ml(){let e=tr,o=new Float32Array(e**3),i=7,r=()=>(i=i*1664525+1013904223>>>0,i/4294967296);for(let[m,b]of[[4,1],[8,.5]]){let g=Float32Array.from({length:m**3*3},()=>r()*2-1),M=e/m,v=new Uint8Array(e),f=new Uint8Array(e),k=new Float32Array(e),T=new Float32Array(e);for(let S=0;S<e;S++){let p=(S+.5)/M;v[S]=p,f[S]=(v[S]+1)%m;let x=k[S]=p-v[S];T[S]=x*x*x*(x*(x*6-15)+10)}let h=(S,p,x,s,c,u)=>{let L=(S+m*(p+m*x))*3;return g[L]*s+g[L+1]*c+g[L+2]*u};for(let S=0,p=0;S<e;S++)for(let x=0;x<e;x++)for(let s=0;s<e;s++,p++){let c=v[s],u=f[s],L=v[x],I=f[x],_=v[S],H=f[S],O=k[s],y=k[x],D=k[S],G=T[s],$=T[x],q=T[S],C=(R,j,J,te)=>{let re=h(c,R,j,O,J,te);return re+G*(h(u,R,j,O-1,J,te)-re)},K=C(L,_,y,D),U=C(L,H,y,D-1),Z=K+$*(C(I,_,y-1,D)-K),F=U+$*(C(I,H,y-1,D-1)-U);o[p]+=b*(Z+q*(F-Z))}}let l=new Uint8Array(e**3*4),n=e-1;for(let m=0,b=0;m<e;m++)for(let g=0;g<e;g++)for(let M=0;M<e;M++)for(let v of[0,11,19,26]){let f=o[(M+v&n)+e*((g+v*5&n)+e*(m+v*3&n))];l[b++]=255*Math.min(1,Math.max(0,.5+.62*f))}return l}var or=(e,o)=>o?{...e.sheer,...e.sheer.lite}:e.sheer;function bl({strands:e,steps:o,core:i=.14,volume:r}){let l=[],n=[],m=[-1,-i,i,1];if(r){for(let[M,v]of[[0,-1],[1,-1],[1,1],[0,1]])l.push(M,v,-1);n.push(0,1,2,0,2,3)}for(let M=0;M<e;M++)for(let v=0;v<=o;v++){let f=l.length/3;for(let k of m)l.push(v/o,k,M);if(v<o)for(let k=0;k<3;k++)n.push(f+k,f+k+1,f+k+5,f+k,f+k+5,f+k+4)}let b=new Qe(new Float32Array(l),3),g=new Qe(new Uint16Array(n),1,{index:!0});return M=>new Qt({attributes:{position:b,aBlock:new Qe(new Float32Array(M),1,{instanced:!0,dynamic:!0})},index:g,instances:0,ranges:[[0,n.length]]})}var Pn=(e,o,i)=>`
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
${Oa}
${Da}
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
return max(min(${Ue(o.merge??.3)}, 0.8 * shortest) * (1.0 - max(drops[a].away, drops[b].away)), 1.0e-3);
}
bool near(int k, vec3 p, float own) {
if (!heard[k]) return false;
vec3 off = max(abs(p - drops[k].at) - drops[k].bound, 0.0);
float most = max(own, 0.0) + ${Ue((o.merge??.3)+.01)};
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
`,bs=`
centroid varying vec3 vP;
centroid varying vec3 vBox;
centroid varying vec3 vN;
varying vec3 vWorld;
flat varying int vBlock;
flat varying vec4 vPart;
`,ks=`
centroid varying vec3 vBox;
centroid varying vec3 vN;
varying vec3 vView;
varying vec3 vToLight;
varying vec4 vPlace;
varying vec4 vMelt;
flat varying vec4 vForm;
`,Br=()=>`
vec4 W = modelMatrix * vec4(uStageRot * (own.xyz + vP - uPivot), 1.0);
vWorld = W.xyz;
float w = 1.0 - uLens * W.z;
vec4 c = projectionMatrix * viewMatrix * W;
vec4 p = projectionMatrix * viewMatrix * vec4(uLensAt, 0.0, 1.0);
gl_Position = vec4(p.xy * w + (c.xy - p.xy), c.z - p.z * (1.0 - w), w);
gl_Position.z += uRestated * projectionMatrix[2][2] * max(uSeamNear - texel(i, 10).z, 0.0) * w;
if (uRestated > 0.5 && uLens > ${zr}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
`,Cr=e=>`
uniform vec2 uSwell;
vec3 toScreen(vec3 v) { return uRigRot * (uStageRot * v); }
vec3 fromScreen(vec3 v) { return (v * uRigRot) * uStageRot; }
float crestAt(float loop) {
if (uSwell.y == 0.0) return 0.0;
float behind = mod(loop - uSwell.x + ${Ue(e/2)}, ${Ue(e)}) - ${Ue(e/2)};
return uSwell.y * exp(-behind * behind / ${Ue(Y.swellWidth*Y.swellWidth)});
}
float waveAt(float loop) {
float s = 0.0;
if (max(max(uWave[0].z, uWave[1].z), max(uWave[2].z, uWave[3].z)) > 0.0) for (int i = 0; i < 4; i++) {
if (uWave[i].z <= 0.0) continue;
float away = abs(mod(loop - uWave[i].x + ${Ue(e/2)}, ${Ue(e)}) - ${Ue(e/2)}) - uWave[i].y;
s += uWave[i].z * exp(-away * away / 0.5);
}
return s;
}
`,Nr=e=>e.notes?`uniform sampler2D uNotes;    // a row a body
  vec4 noteOf(float body, int k) { return texelFetch(uNotes, ivec2(k, int(body + 0.5)), 0); }`:"",kl=(e,o)=>`
${Pn(!1,e,o)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
attribute float aBlock;
attribute vec4 aPart;
attribute float aHold;
${bs}
${e.move?`${Nr(e)}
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
${Br()}
}
`,Al=(e,o)=>`
${Pn(!0,e,o)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
uniform vec2 uFocus;
uniform float uSelected;
${Cr(o)}
attribute float aBlock;
${ks}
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
for (int n = 1; seen && n <= ${ws+4}; n++) {
float a, b, f1 = fieldAt(probe, a, b);
if (asking == 0) {
float g = max(f1, 0.5 * (a - b - ${Ue(ll)}));
if (abs(g) < ${Ue(cl)} || n == ${ws}) {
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
else if (asking == 3) { vN.z = f1 - here; vN = normalize(vN); asking = 4; probe = vP + vN * ${Ue(Ms)}; }
else { open = clamp(f1 / ${Ue(Ms)}, 0.0, 1.0); break; }
}
vBox = unturn(q, vP);
vec3 vWorld;
bool next = after <= before;
float blend = smoothstep(-1.0, 1.0, (mine - min(before, after)) / ${Ue(e.mingle??.24)});
int j = next ? (i + 1) % COUNT : (i + COUNT - 1) % COUNT;
vec3 across = !next && i == 0 ? -uSeamShift : next && i == COUNT - 1 ? uSeamShift : vec3(0.0);
vec4 trade = texel(i, 10), theirs = texel(j, 10);
vToLight = mix(texel(i, 5).xyz, texel(j, 5).xyz + across, blend) - (own.xyz + vP);
float along = float(i) + 0.5 + 0.5 * dot(vBox, drops[2].s.travel) / max(dot(drops[2].s.ext, drops[2].s.travel), 1.0e-4);
vMelt = vec4(next ? blend : -blend, mix(texel(i, 4).w, texel(j, 4).w, blend),
mix(1.0 - min(abs(float(i) - uSelected), 1.0), 1.0 - min(abs(float(j) - uSelected), 1.0), blend), open);
vForm = vec4(drops[2].s.ext / drops[2].grow, float(i));
${Br()}
vPlace = vec4(vWorld.xy - uFocus, mix(trade.y, theirs.y, blend) + 0.85 * waveAt(along), crestAt(along));
vView = fromScreen(vec3((uLensAt - vWorld.xy) * uLens, 1.0 - uLens * vWorld.z));
}
`,As=`
varying vec2 vAlong;
varying vec3 vOwn;
varying vec4 vOne, vTwo;
varying vec2 vPlace;
flat varying vec4 vWhose;
`,Ss=e=>e.sheer.volume?`
flat varying vec4 vExt;
flat varying vec3 vRight, vRise;
`:"",Sl=(e,o,i)=>`
${i?"#define LITE 1":""}
#define STRANDS ${or(e,i).strands}.0
#define STEPS ${or(e,i).steps}.0
${Pn(!1,e,o)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
uniform vec2 uFocus;
uniform vec3 uKeyDir;
uniform float uSelected;
uniform float uLantern;
${Cr(o)}
attribute float aBlock;
${As}${Ss(e)}
${Nr(e)}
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
${Br()}
vPlace = vWorld.xy - uFocus;
}
`,Tl=(e,o,i)=>`
${i?"#define LITE 1":""}
${Pn(!1,e,o)}
uniform vec3 uAccent;
uniform vec3 uMist;
uniform float uExposure;
uniform float uDim;
uniform float uSelected;
${As}${Ss(e)}
${Ln(o)}
const float MARK_FAR = ${Ue(an*Qn/24)};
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
float dim = 1.0 - ${Ue(oe.dimSelected)} * uDim * min(abs(vWhose.y - uSelected), 1.0);
vec3 light = min(toSRGB(c.rgb * mist * dim * uExposure), 1.0);
gl_FragColor = vec4(light, max(clamp(c.a, 0.0, 1.0) * min(uExposure, 1.0), max(light.r, max(light.g, light.b))));
}
`,El=`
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
`,Ll=`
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
`,Fl=(e,o,i,r)=>`
${r?"#define LITE 1":""}
${Pn(!1,o,i)}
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
${Cr(i)}
${e?ks+`
  #define SLOT int(vForm.w + 0.5)`:bs+`
  #define SLOT vBlock`}
${Vn}
float lightFall(vec3 toLight) { return lanternFall(dot(toLight, toLight)); }
const float ROUND = ${Ue(o.round??.02)};
${Xt.map((l,n)=>`vec4 near${n}, wide${n};   // where neighbour ${l>0?"+":""}${l} stands, how much it counts; its half extents, how much it can keep the key from this block`).join(`
  `)}
vec4 sunOwn, lampOwn, lampBy;
float sunlit = 1.0;
void standBeside() {
${Xt.map((l,n)=>`near${n} = texel(SLOT, ${cn+n*2}); wide${n} = texel(SLOT, ${cn+n*2+1});`).join(`
    `)}
sunOwn = texel(SLOT, ${cn+Xt.length*2}); lampOwn = texel(SLOT, ${cn+Xt.length*2+1}); lampBy = texel(SLOT, ${cn+Xt.length*2+2});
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
float rise = dot(oc - p, n) + dot(oh, abs(n)) - ${Ue(oe.aoBias)};
if (rise <= 0.0) return 0.0;
vec3 gap = max(abs(p - oc) - oh, 0.0) * (1.0 - abs(n));
float d = length(gap) + ${Ue(oe.aoBias)};
return 0.5 * (1.0 - d / sqrt(d * d + rise * rise));
}
vec2 shadeOf(vec3 box, vec3 n, vec4 near, vec3 ext) {
vec3 p = box - near.xyz;
float a = clamp(1.0 - skinOf(p + n * 0.022, ext) / 0.022, 0.0, 1.6), c = clamp(1.0 - skinOf(p + n * 0.085, ext) / 0.085, 0.0, 1.6);
return vec2(near.w * wallShadow(box, n, near.xyz, ext), 1.0 - near.w * min(0.36 * a + 0.30 * c, 0.94));
}
float neighbourShade(vec3 box, vec3 n) {
vec2 s = vec2(0.0, 1.0), one;
${Xt.map((l,n)=>`if (near${n}.w > 0.0) { one = shadeOf(box, n, near${n}, wide${n}.xyz); s = vec2(s.x + one.x, s.y * one.y); }`).join(`
    `)}
return 1.0 - (1.0 - min(s.x, 0.62)) * s.y;
}
float inWay(vec3 p, vec3 inv, vec3 ext, float most) {
vec3 h = ext - 0.29 * ROUND, mid = p * inv, w = h * abs(inv), lo = mid - w, hi = mid + w;
float t0 = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(min(hi.x, min(hi.y, hi.z)), most);
return smoothstep(0.0, ${Ue(oe.castSoft[0])} + ${Ue(oe.castSoft[1])} * t0, t1 - t0);
}
vec3 inverse_(vec3 dir) { return 1.0 / mix(dir, vec3(1.0e-4), vec3(lessThan(abs(dir), vec3(1.0e-4)))); }
float openTo(vec3 box, vec3 dir, float most, vec3 by) {
vec3 inv = inverse_(dir);
float open = 1.0;
${Xt.map((l,n)=>`if (by.${"xyz"[n]} > 0.0) open *= 1.0 - by.${"xyz"[n]} * inWay(near${n}.xyz - box, inv, wide${n}.xyz, most);`).join(`
    `)}
return open;
}
float openTo(vec3 box, vec3 dir, float most) { return openTo(box, dir, most, vec3(${Xt.map((l,n)=>`near${n}.w`).join(", ")})); }
float keyTone(vec3 n) {
float key = pow(0.5 + 0.5 * dot(n, uKeyDir), ${Ue(oe.keyWrapPower)});
float fill = pow(0.5 + 0.5 * dot(n, uFillDir), ${Ue(oe.fillWrapPower)});
return ${Ue(oe.ambient)} + ${Ue(oe.key)} * key * sunlit + ${Ue(oe.fill)} * fill;
}
float mirrorOpen(BodyIn b, vec3 n) { return openTo(b.box + b.nBox * 0.012, unturn(texel(SLOT, 1), reflect(-b.view, n)), 1.0e3); }
${Nr(o)}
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
${Xt.map((l,n)=>`if (near${n}.w > 0.0) { vec3 h = wide${n}.xyz, m = (near${n}.xyz - p) * inv, w = h * abs(inv), lo = m - w, hi = m + w; float t0 = max(lo.x, max(lo.y, lo.z)), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 > max(t0, 0.0) && t0 < off) { off = max(t0, 0.0); home = near${n}.w * smoothstep(0.0, 0.06, t1 - max(t0, 0.0)); n = -sign(d) * step(vec3(t0 - 1.0e-4), lo); slot = (SLOT + ${l} + COUNT) % COUNT; } }`).join(`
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
${Ln(i)}
${So("body.look",o.look)}
${e?Ll:El}
void main() {
BodyIn b = pointHere();
b.count = ${Ue(i)}; b.power = uLantern; b.time = uTime;
int before = (SLOT + COUNT - 1) % COUNT;
b.joint = vec2(uGlow[before], uGlow[SLOT]);
b.door = abs(float(SLOT) - uDoor.x) < 0.5 ? uDoor.y : 0.0;
${e?"b.doorAt = vec3(0.0); if (uDoor.x > -0.5) ":""}b.doorAt = uDoorAxes * (b.rest + b.up * texel(SLOT, 0).w - uDoorO);
b.seen = 1.0;
${e?"":`standBeside();
vec3 off = b.box + b.nBox * 0.03;
vec3 sunBy = vec3(${Xt.map((l,n)=>`wide${n}.w`).join(", ")});
if (sunBy.x + sunBy.y + sunBy.z > 0.0) sunlit = mix(1.0, mix(${Ue(1-oe.cast)}, 1.0, openTo(off, sunOwn.xyz, 1.0e3, sunBy)), smoothstep(-0.35, 0.05, dot(b.nBox, sunOwn.xyz)));
if (lampBy.x + lampBy.y + lampBy.z > 0.0) {
vec3 lamp = lampOwn.xyz - b.box;
float far = length(lamp);
b.seen = openTo(off, lamp / max(far, 1.0e-3), max(far - 0.06, 0.0), lampBy.xyz);
}`}
b.doorView = uDoorView; b.doorDepth = uDoor.w; b.doorLight = uDoorLight;
Lit lit = lookAt(b);
float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(b.screen)));
float dim = 1.0 - ${Ue(oe.dimSelected)} * uDim * (1.0 - b.selected);
vec3 color = toSRGB((lit.tone * mist * dim + lit.glow) * uExposure);
color += grain(gl_FragCoord.xy, uTime, ${Ue(oe.grainAmount)});
gl_FragColor = vec4(color, 1.0);
}
`,Pl={stretch:.02,stretchMost:.32,strike:.55,omega:17,zeta:.17,lag:.55,lagMost:.2,lagOmega:15,lagZeta:.2,ripple:.007,rippleMost:.03,rippleDecay:2.2,rippleSpeed:13};function Ol(e,o){let i={...Pl,...o},r=new Float32Array(e*3),l=new Float32Array(e*3),n=new Float32Array(e*3),m=new Float32Array(e*3),b=new Float32Array(e*3),g=new Float32Array(e*3).map((T,h)=>h%3?0:1),M=new Float32Array(e),v=new Float32Array(e),f=new Float32Array(e),k=(T,h)=>h*Math.tanh(T/h);return{grow:l,lag:m,ripple:M,phase:v,from:g,still(){for(let T of[r,l,n,m,b,M])T.fill(0)},step(T,h,S){let p=Math.max(1,Math.ceil(T/fl)),x=T/p;f.fill(0);for(let c=0;c<e;c++){let u=c*3,L=Math.hypot(r[u],r[u+1],r[u+2]),I=Math.hypot(h[u],h[u+1],h[u+2]),_=[Math.abs(h[u]),Math.abs(h[u+1]),Math.abs(h[u+2])],H=(_[0]+_[1]+_[2])/3,O=Math.max(0,L-I);for(let y=0;y<3;y++){let D=h[u+y]-r[u+y];b[u+y]-=D*i.lag,L>.001&&(n[u+y]-=O*i.strike*((r[u+y]/L)**2-1/3)*1.5);let G=k((_[y]-H)*i.stretch,i.stretchMost);for(let $=0;$<p;$++)n[u+y]+=(-(l[u+y]-G)*i.omega*i.omega-2*i.zeta*i.omega*n[u+y])*x,l[u+y]+=n[u+y]*x,b[u+y]+=(-m[u+y]*i.lagOmega*i.lagOmega-2*i.lagZeta*i.lagOmega*b[u+y])*x,m[u+y]+=b[u+y]*x}if(O>.6&&O>L*.25){f[c]=O*i.ripple;for(let y=0;y<3;y++)g[u+y]=r[u+y]/L;v[c]=0}v[c]+=i.rippleSpeed*T;for(let y=0;y<3;y++)r[u+y]=h[u+y]}let s=Math.exp(-i.rippleDecay*T);for(let c=0;c<e;c++){let u=S[c],L=S[(c+e-1)%e],I=S[(c+1)%e],_=.45*Math.max(f[L],f[I]);_>f[u]&&_>M[u]&&(v[u]=0,g.set([f[I]>f[L]?1:-1,0,0],u*3)),M[u]=Math.min(i.rippleMost,M[u]*s+Math.max(f[u],_)),M[u]<1e-5&&(M[u]=0)}},most:{grow:.5,lag:i.lagMost},soft:k}}function Ts(e,o,i=null,r=null){let l=nt.body,n=l.kind==="soft",{blocks:m,gap:b,pivot:g,sideCentre:M}=e,v=m.length,f=new Float32Array(v*vt*4),k=new Float32Array(f.length).fill(NaN),T=new _o({data:f,width:vt,height:v,format:"rgba32f",filter:"nearest"}),h=(B,W,ne,se,ce,ge)=>{let Me=(B*vt+W)*4;f[Me]=ne,f[Me+1]=se,f[Me+2]=ce,f[Me+3]=ge},S=m.map((B,W)=>B.step<0?0:(m[(W+1)%v].step<0?1:0)+(B.step===0?2:0));m.forEach((B,W)=>{h(W,0,...B.center,0),h(W,1,0,0,0,1),h(W,2,...B.center,B.side),h(W,3,...B.half,B.step>=0?1:0),h(W,4,B.travel,B.tread,0,0),h(W,5,0,1e3,0,0),h(W,6,0,0,0,S[W]),h(W,7,0,0,0,0),h(W,8,0,0,0,0),h(W,9,1,0,0,0),h(W,10,W,0,0,0),h(W,11,W,B.half[B.travel],1,0)});let p=()=>{for(let B=0;B<f.length;B++)if(f[B]!==k[B]){k.set(f),T.needsUpdate=!0;return}},x=new fe,s=new po,c=new fe(...oe.keyDir).normalize(),u=new fe,L=new fe,I=(B,W,ne)=>{let se=Math.min(1,Math.max(0,(ne-B)/(W-B)));return se*se*(3-2*se)},_=.012,H=l.seat??0,O=new Float32Array(v);function y(B){for(let W=0;W<v;W++){let ne=W*vt*4,se=ne+cn*4,ce=se+Xt.length*8,ge=ce+4,Me=ce+8;s.set(-f[ne+4],-f[ne+5],-f[ne+6],f[ne+7]),u.copy(c).applyQuaternion(s),L.set(f[ne+20]-f[ne],f[ne+21]-f[ne+1],f[ne+22]-f[ne+2]).applyQuaternion(s),f[ce]=u.x,f[ce+1]=u.y,f[ce+2]=u.z,f[ge]=L.x,f[ge+1]=L.y,f[ge+2]=L.z;let Ge=1-I(3,4.2,L.length()),gt=1;Xt.forEach((He,$t)=>{let ut=(W+He+v)%v,jt=ut*vt*4,pe=se+$t*8,ft=W+He<0?-1:W+He>=v?1:0;x.set(f[jt]-f[ne]+ft*B.x,f[jt+1]-f[ne+1]+ft*B.y,f[jt+2]-f[ne+2]+ft*B.z).applyQuaternion(s);let Ft=(He===2&&m[W].side===m[ut].side?0:1)*(1-f[ne+43])*(1-f[jt+43])*(1-O[ut]),Pt=Ft,Ht=Ft,Pe=0,Ze=-1/0;for(let Ke=0;Ke<3;Ke++){let dt=x.getComponent(Ke),Oe=f[jt+12+Ke]-H,xt=f[ne+12+Ke],ro=u.getComponent(Ke),co=L.getComponent(Ke);f[pe+Ke]=dt,f[pe+4+Ke]=Oe,(ro>0?dt+Oe<=-xt+_:dt-Oe>=xt-_)&&(Pt=0),(dt+Oe<=Math.min(-xt,co)+_||dt-Oe>=Math.max(xt,co)-_)&&(Ht=0);let Bo=Math.abs(co-dt)-Oe;Ze=Math.max(Ze,Bo),Pe+=Math.max(Bo,0)**2}gt*=1-Ft*(1-I(0,.09,Pe>0?Math.sqrt(Pe):Ze)),f[pe+3]=Ft,f[pe+7]=Pt,f[Me+$t]=Ht*Ge});for(let He=0;He<Xt.length;He++)f[Me+He]*=gt}}let D=l.notes?new _o({data:new Float32Array(v*l.notes.count*4),width:l.notes.count,height:v,format:"rgba32f",filter:"nearest"}):null,G=NaN,$={lift:0,emphasis:0,aloft:0},q=B=>{if(!(!D||B===G&&!l.notes.changed?.())){G=B;for(let W=0;W<v;W++){let ne=f[(W*vt+11)*4]*vt*4;$.lift=f[ne+3],$.emphasis=f[ne+19],$.aloft=f[ne+43];for(let se=0;se<l.notes.count;se++)D.data.set(l.notes.at(W,se,B,$),(W*l.notes.count+se)*4)}D.needsUpdate=!0}},C={...o.uniforms,...tn,uBlocks:{value:T},uNotes:{value:D},uStageRot:{value:new ot},uRigRot:{value:new ot},uPivot:{value:new fe(...g)},uSeamShift:{value:new fe(...b)},uSeamNear:{value:Math.hypot(...b)},uLens:{value:0},uLensAt:{value:new pt},uKeyDir:{value:new fe(...oe.keyDir).normalize()},uFillDir:{value:new fe(...oe.fillDir).normalize()},uLantern:{value:0},uAccent:{value:new fe(...eo.accentLinear)},uFocus:{value:new pt},uMist:{value:new fe(1,2,oe.mistFloor)},uTime:{value:0},uExposure:{value:1},uDim:{value:0},uSelected:{value:-1},uSwell:{value:new pt},uGlow:{value:new Float32Array(v)},uDoor:{value:new Po(-1,0,-1,oe.doorDepth)},uDoorO:{value:new fe},uDoorAxes:{value:new ot},uWave:{value:[0,1,2,3].map(()=>new fe)},uDoorLight:{value:new Po(0,10,0,0)},uDoorView:{value:new fe(1,1,1).normalize()},uSideRot:{value:[new ot,new ot,new ot]},uSideOff:{value:[new fe,new fe,new fe]},uAssembled:{value:1},uCorner:{value:new fe(1,1,1)},uSeamDepth:{value:0},uDoorHold:{value:0},uDoorShift:{value:new fe},uDoorBounce:{value:0}},K=m.map((B,W)=>W),U=K.filter(B=>m[B].side===2&&m[B].step>=0),Z=K.filter(B=>m[B].side===0),F=K.filter(B=>!U.includes(B));i!==null&&(F.splice(0,F.length,i),U.length=Z.length=0);let R=Fl(n,l,v,oo),j=(n?Al:kl)(l,v);r?.({name:"bodies",vertex:j,fragment:R});let J,te=null;if(n){let B=Math.round((l.detail??18)*(oo?.7:1));J=yl(Math.max(12,Math.min(B,Math.floor(Math.sqrt(ul/(v*6)))-1)))}else{let B=W=>m[W].center[0]+m[W].center[1]+m[W].center[2];for(let W of[F,U,Z])W.sort((ne,se)=>B(se)-B(ne));te=xl(e,l.mesh,oo,!!l.move,i),J=W=>{let ne=te.make();return te.list(ne,W),ne}}let re={ref:1,test:"always",pass:"replace"},t={ref:1,test:"equal",pass:"keep",...n?{mask:0}:{}},a=[F,U,Z],d=new Float32Array(v),A=[],z=(B,W)=>d[W]-d[B],E=B=>Math.hypot(f[(B*vt+3)*4],f[(B*vt+3)*4+1],f[(B*vt+3)*4+2])*1.35+.2;function N(B){for(let W=0;W<v;W++){let ne=W*vt*4;d[W]=f[ne]*B[0]+f[ne+1]*B[1]+f[ne+2]*B[2]}er(ee[0].geometry,F.sort(z)),er(ee[1].geometry,U.sort(z)),A.length=0;for(let W of Z.sort(z))U.some(se=>{let ce=W*vt*4,ge=se*vt*4,Me=d[W]-d[se],Ge=E(W)+E(se);return(f[ce]-f[ge])**2+(f[ce+1]-f[ge+1])**2+(f[ce+2]-f[ge+2])**2-Me*Me<Ge*Ge})&&A.push(W);er(ee[2].geometry,A)}let ee=[["bodies",!1,null],["bodies: near end",!1,re],["bodies: far start, restated",!0,t]].map(([B,W,ne],se)=>new Ct({name:B,order:se,uniforms:{...C,uRestated:{value:W?1:0}},geometry:J(a[se]),vertex:j,fragment:R,stencil:ne})),X=l.sheer?xe():null,de=X?[...ee,...X.draws]:ee;function xe(){let B=bl(or(l,oo)),W=Sl(l,v,oo),ne=Tl(l,v,oo),se=l.sheer.volume?wl():null,ce=(Ge,gt,He,$t,ut)=>({slots:He,list:[],draw:new Ct({name:Ge,order:gt,geometry:B(Math.max(1,He.length)),vertex:W,fragment:ne,stencil:ut,uniforms:{...C,uRestated:{value:$t},...se?{uStir:{value:se}}:{}},depth:{test:!0,write:!1},blend:"over",twoSided:!0,visible:!1})}),ge=[ce("veils",3,F.concat(Z.filter(Ge=>!F.includes(Ge))),0,null)];if(i!==null)return{parts:ge,hold:null,stir:se,draws:ge.map(Ge=>Ge.draw)};ge.push(ce("veils: near end",3.4,U,0,null),ce("veils: far start, restated",3.6,Z,1,{...t,mask:0}));let Me=new Ct({name:"veils: the far start in depth",order:3.2,geometry:J(Z),vertex:j,fragment:"void main() { gl_FragColor = vec4(1.0); }",uniforms:{...C,uRestated:{value:1}},colour:!1,visible:!1});return{parts:ge,hold:Me,stir:se,draws:[...ge.map(Ge=>Ge.draw),Me]}}let ve="";function ze(B){let W="";for(let ce=0;ce<v;ce++)O[ce]=l.sheer.of(Ne[ce],C.uTime.value),W+=O[ce]>=1?"1":"0";for(let ce=0;ce<v;ce++){let ge=ce*vt*4;d[ce]=f[ge]*B[0]+f[ge+1]*B[1]+f[ge+2]*B[2]}let ne=C.uLens.value>zr;for(let ce of X.parts){ce.list.length=0;for(let ge of ce.slots)O[ge]>0&&ce.list.push(ge);if(ce.list.sort((ge,Me)=>d[ge]-d[Me]),ce.draw.visible=ce.list.length>0,ce.draw.visible){er(ce.draw.geometry,ce.list);let ge=or(l,oo),Me=l.sheer.few?Math.max(...ce.list.map(Ge=>l.sheer.few(Ne[Ge],C.uTime.value)??ge.strands)):ge.strands;ce.draw.geometry.ranges[0][1]=(l.sheer.volume?6:0)+Me*ge.steps*18}}X.hold&&(X.hold.visible=X.parts[1].draw.visible&&!ne,ne&&(X.parts[2].draw.visible=!1));let se=W!==ve;return ve=W,se}let he=n?Ol(v,l.motion):null,_e=new Float32Array(v*3),je=new Float32Array(v*3),et=new Float32Array(v*3),Ne=m.map((B,W)=>W),Lt=new Uint8Array(v),rt=m.map(B=>[B.travel,B.tread,3-B.travel-B.tread]),no=NaN,Rt=!0,We=!1,Ae=0,tt=[0,0,0],we=new fe,It=new po,Ye=new po,P=B=>{let W=B.elements;return W[0]===1&&W[4]===1&&W[8]===1};return{draws:de,uniforms:C,count:v,door:l.door,clear:B=>B>=0&&O[B]>.5,echo:l.echo!==!1,get wobbling(){return Ae>.005},setDynamics(B,W,ne,se,ce,ge,Me=null){let Ge=Math.min(C.uTime.value-no,Y.maxFrame),gt=Ge>0&&!Rt,He=!1;for(let pe=0;pe<3;pe++)(!P(C.uSideRot.value[pe])||C.uSideOff.value[pe].lengthSq()>0)&&(He=!0);let $t=!1;for(let pe=0;pe<v;pe++){let ft=m[pe],Ee=pe*3,Ft=rt[pe];for(let Pe=0;Pe<3;Pe++)we.setComponent(Pe,ft.center[Pe]+(Pe===ft.tread?B[pe]:0)+(se?se[Ee+Pe]:0));if(ge?It.set(ge[pe*4],ge[pe*4+1],ge[pe*4+2],ge[pe*4+3]):It.identity(),He){let Pe=M[ft.side],Ze=C.uSideRot.value[ft.side];we.set(we.x-Pe[0],we.y-Pe[1],we.z-Pe[2]).applyMatrix3(Ze).add(C.uSideOff.value[ft.side]),we.x+=Pe[0],we.y+=Pe[1],we.z+=Pe[2],It.premultiply(Ye.setFromMatrix3(Ze))}h(pe,0,we.x,we.y,we.z,B[pe]),h(pe,1,It.x,It.y,It.z,It.w),f[(pe*vt+4)*4+3]=W[pe];let Pt=Me?Me.depth[pe]:0,Ht=Me?Me.skin[pe]:pe;if(Me){let Pe=Me.size[pe];for(let Ze=0;Ze<3;Ze++)f[(pe*vt+3)*4+Ze]=ft.half[Ze]*Pe*(Ze===ft.travel?Me.stretch[pe]:1);h(pe,10,Ht,Me.heat[pe],Pt,Me.aloft[pe]),f[(pe*vt+11)*4+2]=Pe,Ne[pe]!==Ht&&(Ne[pe]=Ht,$t=!0)}if(he){let Pe=Ht*3,Ze=Me&&Me.stand[pe]>0?1:0,Ke=!Ze&&!Lt[Ht]&&se&&ce,dt=ne.view;for(let Oe=0;Oe<3;Oe++){let xt=we.getComponent(Oe)-Pt*dt[Oe],ro=se?Me?Me.chain[Ee+Oe]:se[Ee+Oe]:0;tt[Oe]=gt?Ke?(xt-ro-(_e[Pe+Oe]-je[Pe+Oe]))/Ge+ce[Ee+Oe]:(xt-_e[Pe+Oe])/Ge:0,_e[Pe+Oe]=xt,je[Pe+Oe]=ro}Lt[Ht]=Ze,It.invert(),we.fromArray(tt).applyQuaternion(It);for(let Oe=0;Oe<3;Oe++)et[Pe+Oe]=we.getComponent(Ft[Oe])}}if(q(C.uTime.value),Me)for(let pe=0;pe<Me.waves.length;pe++)C.uWave.value[pe].fromArray(Me.waves[pe]);if($t&&Ne.forEach((pe,ft)=>{f[(pe*vt+11)*4]=ft}),te){let pe=!He&&C.uLens.value===0&&!(ge&&ge.some((Ee,Ft)=>Ft%4!==3&&Math.abs(Ee)>.001)),ft=X?ze(ne.view):!1;if($t||ft||pe!==We){We=pe;let Ee=Ft=>Ft.filter(Pt=>O[Pt]<1).map(Pt=>Ne[Pt]);ee.forEach((Ft,Pt)=>te.list(Ft.geometry,Ee(a[Pt]),pe)),X?.hold&&te.list(X.hold.geometry,Ee(Z),pe)}}if(he){gt?he.step(Ge,et,Ne):C.uTime.value===no&&he.still();let{grow:pe,lag:ft,ripple:Ee,phase:Ft,from:Pt,most:Ht,soft:Pe}=he;Ae=0;for(let Ze=0;Ze<v;Ze++){let Ke=Ne[Ze],dt=Ke*3,Oe=Ze*vt*4;rt[Ze].forEach((xt,ro)=>{f[Oe+28+xt]=Pe(pe[dt+ro],Ht.grow),f[Oe+32+xt]=Pe(ft[dt+ro],Ht.lag),f[Oe+36+xt]=Pt[dt+ro]}),f[Oe+31]=Ee[Ke],f[Oe+35]=Ft[Ke];for(let xt=0;xt<3;xt++)Ae=Math.max(Ae,Math.abs(pe[dt+xt]),Math.abs(ft[dt+xt]));Ae=Math.max(Ae,2*Ee[Ke])}}no=C.uTime.value,Rt=!1;let ut=ne.view,jt=n&&!He?b[0]*ut[0]+b[1]*ut[1]+b[2]*ut[2]:ne.offset;C.uSeamNear.value=jt,n&&N(ut),de[2].visible=C.uLens.value<=zr&&(!n||A.length>0),C.uSeamShift.value.set(jt*ut[0],jt*ut[1],jt*ut[2]),n||y(C.uSeamShift.value),p()},setLights(B,W){for(let ne=0;ne<v;ne++){we.fromArray(B,ne*3);let se=ne*vt*4;if(f[se+43]>0){let ce=f[se],ge=f[se+1],Me=f[se+2];we.set(we.x-ce,we.y-ge,we.z-Me).applyQuaternion(It.set(f[se+4],f[se+5],f[se+6],f[se+7])),we.x+=ce,we.y+=ge,we.z+=Me}h(ne,5,we.x,we.y,we.z,0),h(ne,6,W[ne*3],W[ne*3+1],W[ne*3+2],S[ne])}n||y(C.uSeamShift.value),p()},dispose(){de.forEach(B=>B.geometry.dispose()),te?.dispose(),T.dispose(),X?.stir?.dispose(),D?.dispose(),o.dispose()}}}var qr=io.haloSize,Dl=oe.lightRadius,Rl=io.bloom,_r=io.trailPoints,Il=io.trailSize,Wr=io.blend==="over",Hr={halo:Wr?2.5:-5,trail:-4,core:10},Es=nt.body?.door,$l=`
varying vec2 vUv;
varying vec2 vWorld;
void main() {
vUv = uv * 2.0 - 1.0;
vWorld = (modelMatrix * vec4(position, 1.0)).xy;
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,zl=`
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
${Do("light",za)}
void main() {
float seen = 1.0;
if (uMaskOn > 0.0) {
vec2 w = vWorld - uMaskO;
float det = uMaskU.x * uMaskV.y - uMaskU.y * uMaskV.x;
vec2 ab = vec2(w.x * uMaskV.y - w.y * uMaskV.x, uMaskU.x * w.y - uMaskU.y * w.x) / det;
${Es==="round"?"vec2 edge = vec2(0.5 - length(ab - 0.5)); edge /= max(fwidth(edge), 1.0e-6);":"vec2 edge = min(ab, 1.0 - ab) / max(fwidth(ab), 1.0e-6);"}
seen = mix(1.0, clamp(min(edge.x, edge.y) + 0.5, 0.0, 1.0), uMaskOn);
}
float r = length(vUv) * ${(qr/2).toFixed(3)};
vec3 c = lightAt(LightIn(r, vUv, gl_FragCoord.xy, uPower, uPart, uTime));
gl_FragColor = vec4(max(c, 0.0) * uWeight * seen, ${Wr?"clamp(lightCover(LightIn(r, vUv, gl_FragCoord.xy, uPower, uPart, uTime)), 0.0, 1.0) * uWeight * seen":"1.0"});
}
`;function Ls(){let e={uAccent:{value:new fe(...eo.accentDisplay)},uTime:{value:0},uMaskO:{value:new pt},uMaskU:{value:new pt(1,0)},uMaskV:{value:new pt(0,1)},uMaskOn:{value:0}},o={...e,uPower:{value:0},uWeight:{value:1}},i={...e,uPower:o.uPower,uWeight:{value:0}},r=Wn(qr,qr),l=new yn,n=new yn,m=(p,x,s,c)=>new Ct({name:p,order:s===1?Hr.core:Hr.halo,uniforms:{...x,uPart:{value:s}},geometry:r,model:c,depth:!1,blend:Wr?"over":"screen",vertex:$l,fragment:zl}),b=m("light: halo",o,0,l),g=m("light: halo, far end",i,0,n),M=m("light: core",o,1,l),v=m("light: core, far end",i,1,n);v.visible=g.visible=!1;let f=new Qe(new Float32Array(_r*2*3),3,{dynamic:!0}),k=new Qe(new Float32Array(_r*2),1,{dynamic:!0}),T=new Qt({attributes:{position:f,aFade:k},mode:"points"}),h={uAccent:e.uAccent,uPixelsPerBeam:{value:100}},S=new Ct({name:"light: trail",order:Hr.trail,uniforms:h,geometry:T,depth:!1,blend:"screen",vertex:`
uniform float uPixelsPerBeam;
attribute float aFade;
varying float vFade;
void main() {
vFade = aFade;
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
gl_PointSize = ${Il.toFixed(2)} * uPixelsPerBeam * (0.35 + 0.65 * aFade);
}
`,fragment:`
precision highp float;
uniform vec3 uAccent;
varying float vFade;
void main() {
float d = length(gl_PointCoord - 0.5) * 2.0;
gl_FragColor = vec4(uAccent * max(exp(-d * d * 3.5) - 0.03, 0.0) * vFade * ${io.trailGain.toFixed(3)}, 1.0);
}
`});return{uniforms:o,trailUniforms:h,trailPoints:_r,coreRadius:Dl,bloomRadius:Math.sqrt(Rl*Math.log(30)),draws:[b,g,M,v,S],setLight(p,x,s,c,u){l.makeTranslation(p.x,p.y,s),o.uPower.value=c,o.uWeight.value=1-u,v.visible=g.visible=u>0,v.visible&&(n.makeTranslation(x.x,x.y,s),i.uWeight.value=u)},setMask(p,x,s,c){Es==="swallow"&&(p=0),e.uMaskOn.value=p,p>0&&(e.uMaskO.value.set(x.x,x.y),e.uMaskU.value.set(s.x,s.y),e.uMaskV.value.set(c.x,c.y))},setTrailPoint(p,x,s,c,u,L){f.setXYZ(2*p,x.x,x.y,c),k.array[2*p]=u*(1-L),f.setXYZ(2*p+1,s.x,s.y,c),k.array[2*p+1]=u*L},commitTrail(){f.needsUpdate=!0,k.needsUpdate=!0},dispose(){r.dispose(),T.dispose()}}}var Fs=Ut.ambientCount,Bl=Ut.burstCount,Gr=Ut.burstLife,Cl=1,vo=e=>e.toFixed(4);function Ps(){let e=Fs+Bl,o=new Float32Array(e*4),i=new Float32Array(e),r=1337,l=()=>(r=r*16807%2147483647)/2147483647;for(let g=0;g<e;g++)o.set([l(),l(),l(),l()],g*4),i[g]=g<Fs?0:1;let n=new Qt({attributes:{position:new Qe(new Float32Array(e*3),3),aSeed:new Qe(o,4),aKind:new Qe(i,1)},mode:"points"}),m={uTime:{value:0},uExtent:{value:new pt(10,6)},uPixelRatio:{value:1},uLight:{value:new fe},uAccent:{value:new fe(...eo.accentDisplay)},uBurstAt:{value:new fe},uBurstTime:{value:-100},uBurstDir:{value:new pt(0,1)},uBurstGain:{value:1},uFade:{value:0},uParallax:{value:new pt},uLens:{value:0},uLensAt:{value:new pt},uDolly:{value:0}};return{draw:new Ct({name:"dust",order:5,uniforms:m,geometry:n,depth:{test:!0,write:!1},blend:"add",vertex:`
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
float life = clamp(age / ${Gr.toFixed(1)}, 0.0, 1.0);
float ang = (aSeed.x - 0.5) * 2.6;
vec2 dir = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * uBurstDir;
float reach = (0.25 + aSeed.y * 1.5) * (1.0 - exp(-age * 3.2));
p = uBurstAt + vec3(dir * reach + vec2(0.0, -0.22 * age * age * (0.4 + aSeed.w)), (aSeed.z - 0.5) * 0.6);
alpha = uBurstGain * (0.14 + 0.3 * aSeed.w) * (1.0 - life) * (1.0 - life) * step(0.0, age) * step(age, ${Gr.toFixed(1)});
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
${Do("mote",Ba)}
void main() {
gl_FragColor = moteAt(MoteIn(gl_PointCoord * 2.0 - 1.0, vAlpha, vWarm, vChroma, vSeed, vKind, uTime));
}
`}),uniforms:m,burst(g,M,v,f,k=1){m.uBurstAt.value.copy(g),(M||v)&&m.uBurstDir.value.set(M,v).normalize(),m.uBurstTime.value=f,m.uBurstGain.value=k},bursting:g=>g-m.uBurstTime.value<Gr,flying:g=>g-m.uBurstTime.value<Cl,dispose(){n.dispose()}}}var Nl=.1,_l=1/3,Ur=oo?wt.liteAir:1,un=e=>e.toFixed(5);function Os(){let e={uViewport:{value:new pt(1,1)},uCenter:{value:new pt(.5,.5)},uRadius:{value:600},uTime:{value:0},uExposure:{value:1},...nt.uniforms},o=Wn(2,2),i="void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",l=[new Ct({name:"air",uniforms:e,geometry:o,depth:!1,vertex:i,fragment:`
precision highp float;
uniform vec2 uViewport;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uTime;
uniform float uExposure;
${mo}
${Do("air",$a)}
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
`})],n=[0,1].map(()=>new Fa),m={width:1,height:1,dpr:1,cx:0,cy:0,radius:1},b=0,g=0,M=NaN,v=0,f=!0,k={uPicture:{value:n[0].texture},uFrame:{value:new pt(1,1)}},T=new Ct({name:"air, laid down",order:-10,uniforms:k,geometry:o,depth:!1,vertex:i,fragment:`
precision highp float;
precision highp sampler2D;
uniform sampler2D uPicture;
uniform vec2 uFrame;
void main() { gl_FragColor = vec4(textureLod(uPicture, gl_FragCoord.xy / uFrame, 0.0).rgb, 1.0); }
`});return tn.uAir.value=n[0].texture,tn.uAirFrame.value=k.uFrame.value,{draw:T,uniforms:e,painted:l,paint(h){let S=e.uTime.value,p=n[1-b];if(!f&&S===M)return;if(f&&(g=0),g===0){let{dpr:I}=m;e.uViewport.value.set(m.width*I,m.height*I),e.uCenter.value.set(m.cx*I,m.cy*I),e.uRadius.value=m.radius*I}let x=Math.ceil(e.uViewport.value.x),s=Math.ceil(e.uViewport.value.y),c=g,u=Math.min(_l,Math.max(0,S-M)/Nl),L=f?s:Math.min(s,c+Math.ceil(s*u));M=S,c===0&&(v=S),(p.width!==x||p.height!==s)&&p.setSize(x,s),e.uTime.value=v,h.render(l,{target:p,scissor:[0,c,x,L-c],clear:!1}),e.uTime.value=S,g=L%s,g===0&&(b=1-b,tn.uAir.value=k.uPicture.value=p.texture),f=!1},renew(){f=!0},place(h,S,p,x){f=!0,m.width=h.width,m.height=h.height,m.cx=S,m.cy=h.height-p,m.radius=x,this.sharpen(h.dpr)},sharpen(h){m.dpr=h*Ur,k.uFrame.value.set(Math.ceil(m.width*m.dpr)/Ur,Math.ceil(m.height*m.dpr)/Ur)},dispose(){o.dispose(),n.forEach(h=>h.dispose())}}}var Zt=0,Ds=1,Rs=2,Is=3,Vr=4,$s=5,jr=6,Hl=.97,ql=24,Wl=.004,nr=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],ar=(e,o)=>[e[1]*o[2]-e[2]*o[1],e[2]*o[0]-e[0]*o[2],e[0]*o[1]-e[1]*o[0]],Yr=e=>{let o=Math.hypot(e[0],e[1],e[2]);return o>1e-9?[e[0]/o,e[1]/o,e[2]/o]:[0,0,0]},rr=(e,o)=>{let i=Math.sin(o/2);return[e[0]*i,e[1]*i,e[2]*i,Math.cos(o/2)]},On=(e,o)=>[e[3]*o[0]+e[0]*o[3]+e[1]*o[2]-e[2]*o[1],e[3]*o[1]-e[0]*o[2]+e[1]*o[3]+e[2]*o[0],e[3]*o[2]+e[0]*o[1]-e[1]*o[0]+e[2]*o[3],e[3]*o[3]-e[0]*o[0]-e[1]*o[1]-e[2]*o[2]],zs=e=>[-e[0],-e[1],-e[2],e[3]],Bs=(e,o)=>{let i=ar(e,o),r=[i[0]+e[3]*o[0],i[1]+e[3]*o[1],i[2]+e[3]*o[2]],l=ar(e,r);return[o[0]+2*l[0],o[1]+2*l[1],o[2]+2*l[2]]};function Cs(e,o,i,r){let l=To((e[0]*o[0]+e[1]*o[1]+e[2]*o[2]+e[3]*o[3])*i,-1,1),n=Math.acos(l),m=n<1e-4?1-r:Math.sin((1-r)*n)/Math.sin(n),b=(n<1e-4?r:Math.sin(r*n)/Math.sin(n))*i,g=[e[0]*m+o[0]*b,e[1]*m+o[1]*b,e[2]*m+o[2]*b,e[3]*m+o[3]*b],M=Math.hypot(...g);return g.map(v=>v/M)}var Ns=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2]+e[3]*o[3]<0?-1:1,Gl=e=>e*(1+e*e*(-6+e*(8-3*e))),_s=e=>e*e*e*(10+e*(6*e-15)),Kr=[0,1,2].map(e=>rr(mt,e*2*Math.PI/3));function Hs(e,o,i=Math.random){let{blocks:r,stations:l}=e,n=r.length,m=l.map(t=>t.block).filter(t=>r[t].station>=0),b=m.length,g=m.map((t,a)=>({id:a,slot:a,to:a,mode:Zt,t:0,group:null,delay:0,P:r[t].center.slice(),V:[0,0,0],G:Kr[r[t].side].slice(),len:r[t].half[r[t].travel],depth:0,layer:0,size:1,aloft:0,heat:0,skin:t,from:null,progress:0,origin:a,spin:[0,0,1],rate:0,sway:[0,0,0],swayRate:[0,0,0],grip:[0,0,0]})),M=g.slice(),v=[],f=null,k=0,T=ie.first,h=!0,S="",p=0,x=new Float32Array(n),s={offset:new Float32Array(n*3),twist:new Float32Array(n*4),depth:new Float32Array(n),chain:o.offset,aloft:new Float32Array(n),stand:new Float32Array(n),heat:new Float32Array(n),stretch:new Float32Array(n).fill(1),size:new Float32Array(n).fill(1),skin:new Float32Array(n).map((t,a)=>a),active:!1,airborne:!1,great:!1,left:[],landed:[],struck:[],commits:[],waves:Array.from({length:4},()=>[0,0,0]),get resting(){return!s.airborne&&!f&&s.waves.every(t=>t[2]===0)&&g.every(t=>t.heat===0)},get holding(){return!!f},offer:-1,count:b,bodyAt:t=>M[t]??null,stationOf:t=>t.slot,ticks(t){for(let a of g)t(a.slot,a.mode===Zt?0:c(a),a.mode===Zt?0:a.out??0,a.heat)}};for(let t=0;t<n;t++)s.twist[t*4+3]=1;let c=t=>{let a=t.progress;return t.slot===t.to?(t.origin-t.to)*(1-a):(t.to-t.slot)*a};function u(t,a=[0,0,0]){let d=m[t],A=r[d];for(let z=0;z<3;z++)a[z]=A.center[z]+o.offset[d*3+z];return a[A.tread]+=x[d],a}let L=t=>{let a=m[t];return On([o.twist[a*4],o.twist[a*4+1],o.twist[a*4+2],o.twist[a*4+3]],Kr[r[a].side])},I=t=>{let a=r[m[t]];return a.half[a.travel]},_=t=>r[m[t]].tread;function H(t){t.mode===Zt&&(t.P=u(t.slot),t.V=[0,0,0],t.G=L(t.slot),t.len=I(t.slot),t.depth=0,t.size=1,t.aloft=0),t.layer=ie.depth+p++%ql*ie.layer}function O(t,a,d){H(t),t.mode=Ds,t.t=0,t.due=0,t.delay=d,t.to=a,t.origin=t.slot,t.progress=0,t.started=!1}function y(t,a,{span:d,turns:A=1,swing:z=1,due:E=0}){t.mode=Rs,t.t=0;let N=u(t.to),ee=t.P.slice(),X=[N[0]-ee[0],N[1]-ee[1],N[2]-ee[2]],de=[nr(X,a.right),nr(X,a.up)],xe=Math.hypot(de[0],de[1]),ve=xe>1e-6?[de[0]/xe,de[1]/xe]:[1,0],ze=z*To(xe*ie.swing,ie.swingMin,ie.swingMax),he=[0,1,2].map(je=>(-ve[1]*a.right[je]+ve[0]*a.up[je])*ze);Math.abs(t.rate)<.5&&(t.spin=Yr([0,1,2].map(je=>-ve[1]*a.right[je]+ve[0]*a.up[je]+a.view[je]*.35)),t.rate=0),t.span=E?Math.max(ie.cruise,E-t.group.t):d+ie.cruisePerBeam*xe;let _e=t.rate?Math.round(t.rate*t.span*.5/(2*Math.PI)):A;t.from={P:ee,V:t.V.slice(),G:t.G.slice(),len:t.len,depth:t.depth,side:he,turn:_e*2*Math.PI,rate:t.rate,sign:Ns(t.G,L(t.to)),progress:t.progress}}function D(t){if(t.done)return;t.done=!0;let a=Int32Array.from({length:b},(d,A)=>A);for(let d of t.members)a[d.slot]=d.to;for(let d of t.members)d.slot=d.to,M[d.slot]=d;s.commits.push(a)}let G=(t,a)=>{a.group=t,t.members.push(a)};function $(t){let a=t.slice();for(let A=a.length-1;A>0;A--){let z=Math.floor(i()*(A+1));[a[A],a[z]]=[a[z],a[A]]}let d=a.map(A=>A.slot);return a.forEach((A,z)=>{A.to=d[(z+1)%d.length],A.origin=A.slot,A.progress=0}),a}let q=t=>t.mode===Zt&&!t.group,C=t=>t.mode!==Zt&&t.mode!==Vr;function K(t,a){let d=t.slice(),A=[];for(;A.length<a&&d.length;)A.push(d.splice(Math.floor(i()*d.length),1)[0]);return A}function U(t,a){if(t.length<2)return!1;let d={members:[],done:!1,t:0,great:!0},A=X=>((X-a)%b+b)%b;v.push(d);let z=t.slice().sort((X,de)=>A(X.slot)-A(de.slot)),E=z.length;$(z),z.forEach((X,de)=>{G(d,X),O(X,X.to,de*ie.ripple)});let N=(E-1)*ie.ripple+ie.rise+ie.aloft,ee=z.slice().sort((X,de)=>A(X.to)-A(de.to));return ee.forEach((X,de)=>{X.due=N+ie.locks*(E>1?de/(E-1):0)**ie.hurry+(de===E-1?ie.last:0)}),d.last=ee[E-1],!0}function Z(t,a){if(t.length<a)return!1;let d=K(t,a),A=d.map(E=>E.id).sort().join();return A===S&&(d=K(t,a),A=d.map(E=>E.id).sort().join()),S=A,(a===4?[d.slice(0,2),d.slice(2)]:[d]).forEach((E,N)=>{let ee={members:[],done:!1,t:0};v.push(ee),$(E).forEach((X,de)=>{G(ee,X),O(X,X.to,N*ie.stagger*2.5+de*ie.stagger)})}),!0}function F(t,a){let d=To(2+Math.floor(t.speed/ie.beamsPerJoin),2,ie.most),A=K(g.filter(z=>q(z)&&!a.spare(z.slot)),Math.max(0,d-t.members.length));for(let z of A)G(t,z);if(t.loose=!1,t.members.length<2){let z=t.members[0];z.to=z.origin=z.slot,t.done=!0,y(z,a,{span:ie.cruise,turns:0});return}$(t.members).forEach((z,E)=>{z.mode===Zt?O(z,z.to,E*ie.stagger*.6):y(z,a,{span:ie.cruise+E*ie.stagger,turns:1})})}function R(t,a,d){t.out=0;let A=1,z=1;if(t.mode===Zt){t.heat*=Math.exp(-a*ie.cool),t.heat<Wl&&(t.heat=0);return}if(t.mode===Ds)if(t.delay>0)t.delay-=a,t.P=u(t.origin),t.G=L(t.origin),A=0;else{t.started||(t.started=!0,s.left.push(t.origin),t.base=t.P.slice(),t.line=_(t.origin)),t.t+=a;let E=Math.min(1,t.t/ie.rise),N=ie.height*E**ie.gather,ee=t.P[t.line];t.P=t.base.slice(),t.P[t.line]+=N,t.V=[0,0,0],t.V[t.line]=a>0?(t.P[t.line]-ee)/a:0,t.aloft=Nt(.03,.95,N),E>=1&&(t.V[t.line]=ie.height*ie.gather/ie.rise,t.aloft=1,y(t,d,{span:ie.cruise,due:t.due}))}else if(t.mode===Rs){t.t+=a;let E=Math.min(1,t.t/t.span),N=_s(E),ee=Gl(E)*t.span,X=t.from,de=u(t.to),xe=_(t.to);de[xe]+=ie.hover;let ve=Math.sin(Math.PI*E)**2,ze=t.P;t.P=[0,1,2].map(he=>X.P[he]+X.V[he]*ee+(de[he]-X.P[he])*N+X.side[he]*ve),a>0&&(t.V=[0,1,2].map(he=>(t.P[he]-ze[he])/a)),t.G=On(rr(t.spin,X.rate*ee+X.turn*N),Cs(X.G,L(t.to),X.sign,N)),t.len=X.len+(I(t.to)-X.len)*N,t.depth=(X.depth+(t.layer-X.depth)*Nt(0,.24,E))*(1-Nt(.8,.97,E)),t.progress=X.progress+(1-X.progress)*N,t.out=ve,t.aloft=Math.min(1,t.aloft+a*ie.loosen),z=1+ie.near*ve,E>=1&&(t.mode=Is,t.t=0,t.rate=0,t.depth=0,t.aloft=1)}else if(t.mode===Is){t.t+=a;let E=Math.min(1,t.t/ie.drop),N=_(t.to),ee=ie.hover*(1-E*E);if(t.P=u(t.to),t.P[N]+=ee,t.G=L(t.to),t.len=I(t.to),t.progress=1,t.aloft=Nt(.03,.95,ee),E>=1){t.mode=Vr,t.t=0,t.aloft=0,s.landed.push({station:t.to,slam:!!t.group?.great&&t.group.last===t});let X=s.waves.reduce((de,xe)=>xe[2]<de[2]?xe:de);X[0]=m[t.to]+.5,X[1]=0,X[2]=1}}else if(t.mode===Vr){t.t+=a;let E=t.t*ie.sinkRate;t.P=u(t.slot),t.P[_(t.slot)]-=ie.sink*E*Math.exp(1-E),t.G=L(t.slot),A=-1,t.aloft=0,E>=6&&(t.mode=Zt,t.group=null,t.progress=0)}else if(t.mode===$s){let E=ie.handOmega,N=ie.handZeta;for(let xe=0;xe<3;xe++){let ve=d.hand?d.hand[xe]+t.grip[xe]:t.P[xe];t.V[xe]+=((ve-t.P[xe])*E*E-2*N*E*t.V[xe])*a,t.P[xe]+=t.V[xe]*a}let ee=ar(d.view,t.V),X=Math.hypot(...ee),de=X>1e-6?Math.min(X*ie.lean,ie.leanMost)/X:0;j(t,ee.map(xe=>xe*de),a),t.depth+=(t.layer-t.depth)*(1-Math.exp(-a*22)),t.aloft+=(1-t.aloft)*(1-Math.exp(-a*ie.loosen)),t.out=.45*t.aloft,z=1+ie.near}else if(t.mode===jr){t.t+=a;let E=Math.exp(-a*ie.drag);for(let N=0;N<3;N++)t.V[N]*=E,t.P[N]+=t.V[N]*a;t.G=On(rr(t.spin,t.rate*a),t.G),d.fence?.(t.P,t.V),t.depth+=(t.layer-t.depth)*(1-Math.exp(-a*22)),t.aloft+=(1-t.aloft)*(1-Math.exp(-a*ie.loosen)),t.out=.45*t.aloft,z=1+ie.near}t.size+=(z-t.size)*(1-Math.exp(-a*9)),A>=0?t.heat+=(A-t.heat)*(1-Math.exp(-a*ie.warm)):t.heat*=Math.exp(-a*ie.cool)}function j(t,a,d){let A=ie.leanOmega;for(let N=0;N<3;N++)t.swayRate[N]+=((a[N]-t.sway[N])*A*A-2*.45*A*t.swayRate[N])*d,t.sway[N]+=t.swayRate[N]*d;t.t=Math.min(1,t.t+d*3.2);let z=Math.hypot(...t.sway),E=Cs(t.from.G,L(t.slot),t.from.sign,_s(t.t));t.G=z>1e-6?On(rr(t.sway.map(N=>N/z),z),E):E}function J(){s.offset.set(o.offset),s.twist.set(o.twist),s.airborne=!1;for(let t of g){let a=m[t.slot],d=r[a];if(s.skin[a]=t.skin,s.heat[a]=t.heat,t.mode===Zt){s.aloft[a]=s.stand[a]=s.depth[a]=0,s.stretch[a]=s.size[a]=1;continue}s.airborne=!0;let A=u(t.slot),z=0;for(let N=0;N<3;N++)s.offset[a*3+N]=t.P[N]-d.center[N]-(N===d.tread?x[a]:0),z+=(t.P[N]-A[N])**2;let E=On(t.G,zs(Kr[d.side]));for(let N=0;N<4;N++)s.twist[a*4+N]=E[N];s.stand[a]=Math.sqrt(z),s.aloft[a]=t.aloft,s.depth[a]=t.depth,s.stretch[a]=t.len/d.half[d.travel],s.size[a]=1+(t.size-1)*t.aloft}s.active=o.active||s.airborne}let te=(t,a,d)=>{let A=[t[0]-a[0],t[1]-a[1],t[2]-a[2]];return Math.hypot(nr(A,d.right),nr(A,d.up))};Object.assign(s,{step(t,a){if(x=a.lifts,a.calm)return s.settle(),J(),s;t*=a.pace??1,k+=a.free&&h?t:0,a.free&&h&&k>=T&&!f&&!v.length&&(k=0,T=ie.every[0]+(ie.every[1]-ie.every[0])*i(),U(g.filter(d=>q(d)&&!a.spare(d.slot)),a.at??0));for(let d of g)R(d,t,a);for(let d of v){if(d.t+=t,d.loose){if(d.t<ie.strikes)for(let A of g){if(!q(A)||a.spare(A.slot,!0)||d.members.length>=ie.most)continue;let z=d.members[0],E=u(A.slot);if(!(te(z.P,E,a)>ie.touch)){H(A),G(d,A),A.mode=jr,A.t=0,A.V=z.V.map(N=>N*ie.passOn),A.V[_(A.slot)]+=ie.kick,A.spin=Yr([i()-.5,i()-.5,i()-.5]),A.rate=ie.tumble*(.6+.6*i());for(let N=0;N<3;N++)z.V[N]*=ie.keep;s.struck.push(A.slot)}}d.t>=ie.loose&&F(d,a)}!d.done&&!d.loose&&d.members.every(A=>A.aloft>=Hl)&&D(d)}v=v.filter(d=>!d.done||d.members.some(A=>A.group===d&&A.mode!==Zt));for(let d of s.waves)d[2]>0&&(d[1]+=t*ie.waveSpeed,d[2]*=Math.exp(-t*ie.waveFade),(d[2]<.01||d[1]>n)&&(d[2]=0));return s.great=v.some(d=>d.great&&C(d.last)),s.offer=f?re(f,a):-1,J(),s},heard(){s.left.length=s.landed.length=s.struck.length=s.commits.length=0},face(t){if(s.airborne){for(let a=0;a<n;a++)if(s.depth[a]>0)for(let d=0;d<3;d++)s.offset[a*3+d]+=t[d]*s.depth[a]}},grab(t,a){if(f)return!1;if(t.group&&!t.group.done){if(t.group.loose)return!1;D(t.group)}return H(t),t.group=null,t.to=t.origin=t.slot,t.progress=1,t.mode=$s,t.t=0,t.rate=0,t.sway=[0,0,0],t.swayRate=[0,0,0],t.grip=[0,1,2].map(d=>t.P[d]-a[d]),t.from={G:t.G.slice(),sign:Ns(t.G,L(t.slot))},f=t,s.left.push(t.slot),!0},release(t,a){let d=f;if(!d)return"";f=null,s.offer=-1;let A=Math.hypot(...t);if(A>ie.throwFrom){let N=Math.min(1,ie.throwMost/A),ee={members:[],done:!1,loose:!0,t:0,speed:A*N};return v.push(ee),G(ee,d),d.mode=jr,d.t=0,d.V=t.map(X=>X*N),d.spin=Yr(ar(a.view,t).map((X,de)=>X+a.view[de]*A*(i()-.5))),d.rate=Math.min(ie.tumble*1.4,A*N*ie.roll),"thrown"}let z=re(d,a);if(z>=0){let N=M[z],ee={members:[],done:!1,t:0};return v.push(ee),G(ee,d),G(ee,N),d.to=z,d.origin=d.slot,d.progress=0,O(N,d.slot,0),y(d,a,{span:ie.cruise,turns:0,swing:.4}),"placed"}let E={members:[],done:!0,t:0};return v.push(E),G(E,d),d.to=d.origin=d.slot,y(d,a,{span:ie.returns,turns:0,swing:0}),"home"},now(t,a){let d=g.filter(A=>q(A)&&!t.spare(A.slot));return a?Z(d,a):U(d,t.at??0)},unasked(t,a){h=t,a&&(k=t?T:0)},settle(){for(let t of v)!t.done&&!t.loose&&D(t);v=[],f=null,s.offer=-1,s.great=!1;for(let t of g)t.mode=Zt,t.group=null,t.heat=t.aloft=t.depth=0,t.size=1,t.to=t.slot,t.progress=0;for(let t of s.waves)t[2]=0},pick(t,a){let d=-1,A=1/0;if(!s.airborne)return d;for(let z of g){if(z.mode===Zt)continue;let E=m[z.slot],N=r[E],ee=zs([s.twist[E*4],s.twist[E*4+1],s.twist[E*4+2],s.twist[E*4+3]]),X=[0,1,2].map(he=>t[he]-N.center[he]-s.offset[E*3+he]-(he===N.tread?x[E]:0)),de=Bs(ee,X),xe=Bs(ee,a),ve=-1/0,ze=1/0;for(let he=0;he<3;he++){let _e=N.half[he]*s.size[E]*(he===N.travel?s.stretch[E]:1);if(Math.abs(xe[he])<1e-9){Math.abs(de[he])>_e&&(ve=1/0);continue}let je=(-_e-de[he])/xe[he],et=(_e-de[he])/xe[he];ve=Math.max(ve,Math.min(je,et)),ze=Math.min(ze,Math.max(je,et))}ve<=ze&&ve<A&&(A=ve,d=E)}return d},bodies:g,seat:u,bearing:L,blockOf:t=>m[t],isAway:C});function re(t,a){let d=-1,A=ie.offerWithin;for(let z=0;z<b;z++){let E=te(t.P,u(z),a);E<A&&(A=E,d=z)}return d>=0&&d!==t.slot&&q(M[d])&&!a.spare(d,!0)?d:-1}return J(),s}function jo(e,o){let i=e.slice();for(let r=0;r<o.length;r++)e[o[r]]=i[r];return e}var sr=e=>String(e).padStart(2,"0"),Ul={about:"About",research:"Research",engineering:"Engineering",product:"Product",play:"Play"},ir=e=>Ul[e]??(e?e[0].toUpperCase()+e.slice(1):""),qs=matchMedia("(prefers-reduced-motion: reduce)");function Ws({person:e,works:o,scaled:i,onFocus:r,onActivate:l,onTravel:n,onOpen:m,onPeek:b=()=>{},onHome:g}){let M=P=>document.getElementById(P),v=document.documentElement,f=M("stage"),k=M("masthead"),T=M("rail"),h=M("links"),S=M("caption"),p=M("head"),x=M("themes"),s=M("sound"),c=M("leader"),u=M("dock"),L=M("tag"),I=M("tag-title"),_=[M("cap-a"),M("cap-b")].map(P=>({el:P,no:P.querySelector(".no"),title:P.querySelector(".title")})),H=M("detail"),O=M("cap-kind"),y=M("cap-line"),D=M("cap-open"),G=M("cap-more"),$=M("announce"),q=M("home"),C=o.length,K=P=>P.metaKey||P.ctrlKey||P.shiftKey||P.altKey||P.button!==0,U=()=>v.classList.contains("gl"),Z=()=>v.classList.contains("is-tall"),F=()=>v.classList.contains("is-close"),R=(P,B,W)=>{let ne=document.createElement(P);return B&&(ne.className=B),W!=null&&(ne.textContent=W),ne};function j(P,B){let W=R("a");W.href=P.href,W.dataset.index=String(B),W.dataset.id=P.id;let ne=R("span","label");return ne.setAttribute("aria-hidden","true"),ne.append(R("span","no",sr(B+1)),R("span","t",P.title)),W.append(ne,R("span","sr",`${P.title}, ${ir(P.kind)}, `),R("span","line",P.line)),W}let J=[...T.querySelectorAll("a[data-index]")],te=J.length===C&&J.every((P,B)=>P.dataset.id===o[B].id&&P.querySelector(".sr")&&P.querySelector(".line"));te||(J.length&&!i&&console.warn("rail rebuilt: the server markup differs from the works data"),T.replaceChildren(...o.map((P,B)=>{let W=R("li");return W.append(j(P,B)),W})),J=[...T.querySelectorAll("a[data-index]")]),v.style.setProperty("--door-fade",`${Y.doorFade}s`),v.style.setProperty("--detail-dip",`${Fe.detailDip}ms`),v.style.setProperty("--cap-fade",`${Fe.capFade}ms`),h.querySelector("a")||h.replaceChildren(...e.links.map(P=>{let B=R("li"),W=R("a",null,P.label);return W.href=P.href,W.rel="noopener",W.setAttribute("aria-label",P.label),B.append(W),B})),q.textContent||(q.textContent=e.name),q.addEventListener("click",P=>{K(P)||!U()||(P.preventDefault(),g())}),D.addEventListener("click",P=>{K(P)||(P.preventDefault(),m(P.detail===0))}),D.addEventListener("pointerenter",P=>{P.pointerType!=="touch"&&b(!0)}),D.addEventListener("pointerleave",()=>b(!1)),D.addEventListener("focus",()=>{D.matches(":focus-visible")&&b(!0)}),D.addEventListener("blur",()=>b(!1));let re=P=>{!U()||K(P)||(F()&&_e>=0&&_e===X?m(!1):l(X,!1))};p.addEventListener("click",re),y.addEventListener("click",P=>{F()&&re(P)});let t=null,a=1/0,d=new Float32Array(C),A=new Array(C).fill("");function z(){if(!t){let P=T.getBoundingClientRect(),B=J[0].parentElement;t=J.map(W=>{let ne=W.parentElement;return Z()?P.left+ne.offsetLeft-B.offsetLeft+ne.offsetWidth/2:P.top+ne.offsetTop-B.offsetTop+ne.offsetHeight/2})}return t.length>1?Math.abs(t[1]-t[0]):0}function E(P,B){let W=Z()?P:B,ne=z(),se=-1,ce=Math.max(Fe.hitRadius,ne/2);for(let ge=0;ge<t.length;ge++){let Me=Math.abs(t[ge]+d[ge]*ne-W);Me<ce&&(ce=Me,se=ge)}return se}let N={id:-1,x:0,y:0,moved:!1,endedAt:-1e9};T.addEventListener("pointerdown",P=>{P.button!==0||!U()||(N.id=P.pointerId,N.x=P.clientX,N.y=P.clientY,N.moved=!1)}),T.addEventListener("pointermove",P=>{if(U()){if(N.id===P.pointerId&&(!N.moved&&Math.hypot(P.clientX-N.x,P.clientY-N.y)>Fe.tapSlop&&(N.moved=!0),N.moved)){let B=E(P.clientX,P.clientY);B>=0&&(r(B),n(B));return}P.pointerType!=="touch"&&r(E(P.clientX,P.clientY))}});let ee=P=>{N.id===P.pointerId&&(N.id=-1,N.moved&&(N.endedAt=P.timeStamp),P.pointerType!=="mouse"&&r(-1))};T.addEventListener("pointerup",ee),T.addEventListener("pointercancel",ee),T.addEventListener("pointerleave",()=>{N.id=-1,r(-1)}),T.addEventListener("dragstart",P=>{U()&&P.preventDefault()}),T.addEventListener("click",P=>{if(K(P)||!U()||(P.preventDefault(),P.timeStamp-N.endedAt<Fe.tapAfterDrag*1e3))return;let B=P.target.closest("a[data-index]"),W=P.detail===0&&B?+B.dataset.index:E(P.clientX,P.clientY);W<0||(J[W].dataset.selected==="1"?m(P.detail===0):l(W,P.detail===0))}),T.addEventListener("focusin",P=>{let B=P.target.closest("a[data-index]");B&&B.matches(":focus-visible")&&r(+B.dataset.index)}),T.addEventListener("focusout",()=>r(-1));let X=-1,de=-1,xe=-1,ve=0,ze=0,he=0,_e=-1,je=0,et=P=>{$.textContent=P};function Ne(P){clearTimeout(he),he=setTimeout(()=>{let B=P>0&&o[P]?`#${o[P].id}`:"",W=history.state&&typeof history.state=="object"?history.state:{},ne=_e>=0&&o[_e]?o[_e].id:null;if(!(location.hash===B&&(W.presented??null)===ne))try{history.replaceState({...W,presented:ne},"",location.pathname+location.search+B)}catch{}},Fe.hashDelay)}let Lt=null,rt=6;function no(){Lt=[u,c,_[ze].el,...document.querySelectorAll(".masthead, .links, .themes, .sound, .view")].map(ne=>{let se=ne.getBoundingClientRect();return[se.left-rt,se.top-rt,se.right+rt,se.bottom+rt]});let P=z(),B=T.getBoundingClientRect(),W=P/2+rt;t.length&&Lt.push(Z()?[t[0]-W,B.top-rt,t[C-1]+W,B.bottom+rt]:[B.right-44-rt,t[0]-W,B.right+rt,t[C-1]+W])}let Rt=0;function We(){if(Lt=null,clearTimeout(Rt),Rt=setTimeout(()=>{Lt=null},500),v.style.setProperty("--cap-no",`${_[ze].no.getBoundingClientRect().width}px`),Z())return;let P=p.getBoundingClientRect().right,B=parseFloat(getComputedStyle(v).getPropertyValue("--rest-x"))-Fe.dockGap;c.style.left=`${Math.round(P+Fe.leaderGap)}px`,c.style.width=`${Math.max(0,Math.round(B-P-Fe.leaderGap))}px`}function Ae(P,B){for(let ce of J)ce!==J[P]&&ce.removeAttribute("aria-current");de=P;let W=o[P];J[P]&&J[P].setAttribute("aria-current","true"),ze=1-ze;let ne=_[ze],se=_[1-ze];ne.no.textContent=W?`${sr(P+1)} / ${sr(C)}`:"",ne.title.textContent=W?W.title:"",B&&(p.classList.add("is-still"),p.offsetWidth),ne.el.classList.add("is-on"),se.el.classList.remove("is-on"),B&&p.classList.remove("is-still"),W&&P!==_e&&et(`${P+1} of ${C}, ${W.title}`),W&&_e<0&&F()&&tt(W,B),We()}function tt(P,B=!1){if(clearTimeout(je),B||qs.matches||y.textContent===P.line){we(P),H.classList.remove("is-dipped");return}H.classList.add("is-dipped"),je=setTimeout(()=>{we(P),H.classList.remove("is-dipped")},Fe.detailDip)}function we(P){O.textContent=ir(P.kind),y.textContent=P.line,D.href=P.href,D.setAttribute("aria-label",`Open ${P.title}`),G&&(G.hidden=!(P.more_label&&P.more_href),!G.hidden&&(G.href=P.more_href,G.firstElementChild.textContent=P.more_label,G.setAttribute("aria-label",`${P.title} ${P.more_label}`)))}let It=new Set;function Ye(P){if(!/^\/(?!\/|static\/)/.test(P)||It.has(P)||!HTMLScriptElement.supports?.("speculationrules"))return;It.add(P);let B=R("script");B.type="speculationrules",B.textContent=JSON.stringify({prefetch:[{urls:[P],eagerness:"immediate"}]}),document.head.append(B)}return{anchors:J,adopted:te,setLayout(P){v.classList.toggle("is-tall",P.portrait),v.classList.toggle("is-low",P.low),v.classList.toggle("is-close",P.portrait||P.low),v.classList.toggle("is-snug",P.portrait&&P.height-P.restPx.y<a),v.style.setProperty("--rest-x",`${P.restPx.x}px`),v.style.setProperty("--rest-y",`${P.restPx.y}px`);let B=parseFloat(getComputedStyle(v).getPropertyValue("--margin"))||40;v.style.setProperty("--cap-x",`${Math.round(Math.max(B,P.restPx.x-P.capReach))}px`),v.style.setProperty("--rail-right",`${Math.round(Math.max(B,P.width-P.railEdge))}px`);let W=Math.max(Fe.rowMin,Math.min(Fe.rowMax,Math.floor((P.height-(P.low?Fe.railReserveLow:Fe.railReserve))/C)));v.style.setProperty("--row",`${W}px`),v.style.setProperty("--hit",`${Math.max(Fe.hitRow,W)}px`),t=null,F()&&_e<0&&de>=0&&tt(o[de],!0),We()},landscapeEdge:()=>k.getBoundingClientRect().left,reorder(P){let B=document.activeElement,W=X>=0?J[X]:null;if(jo(J,P),jo(A,P),_e>=0&&(_e=P[_e]),J.forEach((se,ce)=>{se.dataset.index=String(ce),se.querySelector(".no").textContent=sr(ce+1),T.children[ce]!==se.parentElement&&T.insertBefore(se.parentElement,T.children[ce]??null)}),B!==document.activeElement&&J.includes(B)&&B.focus({preventScroll:!0}),delete L.dataset.index,X<0)return;let ne=J.indexOf(W);ne!==X&&(_e===ne&&(X=xe=ne),clearTimeout(ve),ve=0,xe=X,Ne(X),Ae(X,!1))},driftTick(P,B,W,ne){let se=J[P]?.parentElement;if(!se)return;d[P]=B;let ce="";if(B||W>.001){let ge=B*z(),Me=-W*Fe.tickOut*(B<0?1:.55);ce=Z()?`translate(${ge.toFixed(1)}px, ${Me.toFixed(1)}px)`:`translate(${Me.toFixed(1)}px, ${ge.toFixed(1)}px)`}ce!==A[P]&&(A[P]=ce,se.style.transform=ce),se.classList.toggle("is-trading",ne>.35)},setCurrent(P,B){if(P===X)return;if(X=P,xe=P,Ne(P),B){clearTimeout(ve),ve=0,Ae(P,!0);return}if(ve)return;Ae(P,!1);let W=()=>{ve=0,xe!==de&&(Ae(xe,!1),ve=setTimeout(W,Fe.swapEvery))};ve=setTimeout(W,Fe.swapEvery)},portraitReserve(P){let B=parseFloat(v.style.getPropertyValue("--rest-y"))||0,W=S.getBoundingClientRect().top-B,ne=[O.textContent,y.textContent],se=0,ce=0;for(let gt of o)O.textContent=ir(gt.kind),y.textContent=gt.line,se=Math.max(se,H.offsetTop+D.offsetTop+D.offsetHeight),ce=Math.max(ce,H.offsetTop+y.offsetTop+y.offsetHeight);[O.textContent,y.textContent]=ne;let ge=P;for(let gt of J)ge=Math.min(ge,gt.getBoundingClientRect().top);let Me=W+ce+Fe.stripGap+(P-ge),Ge=W+se+Fe.stripGap;return a=Math.ceil(Ge+(P-ge)),Math.ceil(Math.max(Me,Ge+(P-h.getBoundingClientRect().top)))},portraitCeiling(){let P=0;for(let B of[k,s])B&&(P=Math.max(P,B.getBoundingClientRect().bottom));return Math.ceil(P)},setSelected(P,B){let W=_e;W>=0&&J[W]&&(delete J[W].dataset.selected,J[W].removeAttribute("aria-describedby"));let ne=document.activeElement===D;_e=P,X>=0&&Ne(X);let se=o[P];if(S.classList.toggle("is-selected",!!se),D.tabIndex=se?0:-1,G&&(G.tabIndex=se?0:-1),se)J[P].dataset.selected="1",J[P].setAttribute("aria-describedby","cap-hint"),tt(se,W<0&&!F()),Ye(se.href),et(`${se.title} selected. ${ir(se.kind)}: ${se.line}. Press Enter to open.`),B&&D.focus({preventScroll:!0});else{W>=0&&o[W]&&et(`${o[W].title} closed.`);let ce=J[W>=0?W:X];ne&&ce?ce.focus({preventScroll:!0}):J.includes(document.activeElement)&&document.activeElement.blur()}},setFocus(P,B){let W=P>=0&&B==="rail";W&&J[P].style.setProperty("--reach",`${J[P].querySelector(".label").offsetWidth}px`),J.forEach((ne,se)=>ne.classList.toggle("is-focus",se===P)),T.classList.toggle("is-hot",W)},setTag(P,B,W){if(P<0){L.classList.remove("is-on");return}this.tagSize(P),L.style.transform=`translate3d(${Math.round(B)}px, ${Math.round(W)}px, 0) translate(-50%, -50%)`,L.classList.add("is-on")},onFurniture(P,B,W,ne){Lt||no();let se=P-W/2,ce=B-ne/2,ge=P+W/2,Me=B+ne/2;if(se<rt||ce<rt||ge>innerWidth-rt||Me>innerHeight-rt)return!0;for(let Ge of Lt)if(se<Ge[2]&&ge>Ge[0]&&ce<Ge[3]&&Me>Ge[1])return!0;return!1},tagSize(P,B={}){return L.dataset.index!==String(P)&&(L.dataset.index=String(P),I.textContent=o[P].title,L.dataset.w=L.offsetWidth,L.dataset.h=L.offsetHeight),B.w=+L.dataset.w,B.h=+L.dataset.h,B},cursor(P){f.style.cursor=P},cut(){qs.matches&&(f.classList.remove("is-cut"),f.offsetWidth,f.classList.add("is-cut"))},drawn(P=!0){v.classList.toggle("is-drawn",P)},leaving(P){v.classList.toggle("is-leaving",P)},arrive(){u.classList.remove("is-arrived"),u.offsetWidth,u.classList.add("is-arrived")},href:()=>_e>=0?o[_e].href:null,focusedIndex:()=>J.indexOf(document.activeElement),tickPoint(P){let B=J[P].getBoundingClientRect();return{x:(B.left+B.right)/2,y:(B.top+B.bottom)/2}},withhold(P=!0){for(let B of[T,S,s,...P?[k,h,x]:[]])B&&(B.inert=!0)},reveal(){U()&&v.classList.add("is-live");for(let P of[k,T,S,h,x,s])P&&(P.inert=!1);We()}}}function Xr(e,o,i=null){let r=[],l=(c,u,L,I)=>{c.addEventListener(u,L,I),r.push(()=>c.removeEventListener(u,L,I))},n={last:-1e9,lastSize:0,stream:!1,notching:!1,held:null,timer:0},m=(c,u=1)=>{n.notching=!0;for(let L=0;L<u;L++)o.step(Math.sign(c))},b=c=>{n.stream=!0,o.scrub(c/Y.wheelPerStation,Y.wheelGestureMax)},g=()=>{clearTimeout(n.timer);let c=n.held;return n.held=null,c},M=c=>{clearTimeout(n.timer),n.held=c,n.timer=setTimeout(()=>{let u=g();u&&m(u.deltaY,u.count)},Y.wheelNotchHold*1e3)};l(window,"wheel",c=>{if(c.ctrlKey||Math.abs(c.deltaX)>Math.abs(c.deltaY))return;o.any();let u=Math.abs(c.deltaY),L=(c.timeStamp-n.last)/1e3;if(n.last=c.timeStamp,L>=Y.wheelStreamGap&&(n.stream=n.notching=!1),c.deltaMode!==0)m(c.deltaY);else if(n.held){let I=n.held;u>=Y.wheelNotchMin&&c.deltaY===I.deltaY&&L<Y.wheelNotchGap?(I.count++,M(I)):u>=Y.wheelNotchMin&&u===I.size&&L>=Y.wheelNotchGap?(g(),m(I.deltaY,I.count),m(c.deltaY)):(g(),b(I.deltaY*I.count),b(c.deltaY))}else n.notching&&u>=Y.wheelNotchMin&&u===n.lastSize&&L>=Y.wheelNotchGap?m(c.deltaY):n.stream?b(c.deltaY):u>=Y.wheelNotchMin?M({deltaY:c.deltaY,size:u,count:1}):b(c.deltaY);n.lastSize=u},{passive:!0});let v=null,f=0;function k(c,u){let L=Fe.throwOver*1e3,I=c.way.filter(y=>u-y.t<=L);if(I.length<2)return[0,0];let _=I[0],H=I[I.length-1],O=Math.max(8,u-_.t)/1e3;return[(H.x-_.x)/O,(H.y-_.y)/O]}let T=c=>c.metaKey||c.ctrlKey||c.shiftKey||c.altKey||c.button===1,h={id:-1,x:0,y:0,moved:!1,at:-1e9};l(window,"pointerdown",c=>{h.id=c.pointerType==="touch"?c.pointerId:-1,h.x=c.clientX,h.y=c.clientY,h.moved=!1},!0);let S=c=>{c.pointerId===h.id&&(Math.hypot(c.clientX-h.x,c.clientY-h.y)>Fe.touchSlop&&(h.moved=!0),h.at=c.timeStamp)};for(let c of["pointermove","pointerup"])l(window,c,S,!0);l(window,"click",c=>{c.detail===0||!h.moved||c.timeStamp-h.at>Fe.tapAfterDrag*1e3||(c.preventDefault(),c.stopImmediatePropagation())},!0);let p=c=>{let u=c.currentTarget!==e;if(!(c.button!==0||u&&c.pointerType!=="touch")&&(o.any(),clearTimeout(f),v={id:c.pointerId,onWords:u,t0:0,turn:0,body:u?null:o.press(c.clientX,c.clientY),held:!1,way:[],x0:c.clientX,y0:c.clientY,x:c.clientX,y:c.clientY,moved:!1,axis:0,type:c.pointerType},u||e.setPointerCapture(c.pointerId),c.pointerType==="touch"&&v.body)){let L=v;f=setTimeout(()=>{v===L&&!L.moved&&(L.held=o.grab(L.body,L.x,L.y))},Fe.grabHold*1e3)}},x=c=>{let u=c.movementX??0,L=c.movementY??0;if(v&&v.id===c.pointerId){let I=c.clientX-v.x,_=c.clientY-v.y;if(!v.moved&&Math.hypot(c.clientX-v.x0,c.clientY-v.y0)>(v.type==="touch"?Fe.touchSlop:Fe.tapSlop)&&(v.moved=!0,v.t0=c.timeStamp,v.axis=Math.abs(c.clientX-v.x0)>Math.abs(c.clientY-v.y0)?0:1,v.turn=v.axis===1&&v.type==="touch"?o.turnAt(v.x0):-1),v.moved&&!v.held&&v.type!=="touch"&&v.body&&(v.held=o.grab(v.body,v.x0,v.y0),v.body=v.held?v.body:null),v.held)v.way.push({x:c.clientX,y:c.clientY,t:c.timeStamp}),v.way.length>24&&v.way.shift();else if(v.moved){let H=v.turn*(v.axis===0?I:_)/Y.dragPerStation;v.byHand=v.type==="touch"&&c.timeStamp-v.t0>Y.swipeFor*1e3,o.scrub(H,v.byHand?Y.dragMax:v.type==="touch"?Y.swipeMax:Y.wheelGestureMax)}o.hover(c.clientX,c.clientY,I,_,c.pointerType,!0),v.x=c.clientX,v.y=c.clientY}else c.currentTarget===e&&o.hover(c.clientX,c.clientY,u,L,c.pointerType,!1)},s=c=>{if(!v||v.id!==c.pointerId)return;let u=v;if(v=null,clearTimeout(f),e.hasPointerCapture(c.pointerId)&&e.releasePointerCapture(c.pointerId),u.held){let[L,I]=c.type==="pointercancel"?[0,0]:k(u,c.timeStamp);o.release(L,I),!u.moved&&c.type!=="pointercancel"&&o.tap(c.clientX,c.clientY,c.pointerType,T(c),u.body)}else c.type==="pointercancel"||u.moved?o.settle(u.byHand?Y.dragSnap:void 0):u.onWords||o.tap(c.clientX,c.clientY,c.pointerType,T(c),u.body);c.pointerType!=="mouse"&&o.leave()};for(let c of i?[e,i]:[e])l(c,"pointerdown",p),l(c,"pointermove",x),l(c,"pointerup",s),l(c,"pointercancel",s);return l(e,"pointerleave",c=>{v||o.leave(c)}),l(e,"contextmenu",c=>{v?.type==="touch"&&c.preventDefault()}),l(e,"auxclick",c=>{c.button===1&&(o.any(),o.tap(c.clientX,c.clientY,"mouse",!0))}),l(window,"keydown",c=>{if(!(c.metaKey||c.ctrlKey||c.altKey))switch(c.key){case"ArrowRight":case"ArrowDown":case"PageDown":case"j":o.any(),o.step(1),c.preventDefault();break;case"ArrowLeft":case"ArrowUp":case"PageUp":case"k":o.any(),o.step(-1),c.preventDefault();break;case"Home":o.any(),o.home(),c.preventDefault();break;case"End":o.any(),o.end(),c.preventDefault();break;case"Enter":o.any(),o.enter(c)&&c.preventDefault();break;case"Escape":o.any(),o.escape();break;default:break}}),()=>{r.forEach(c=>c()),clearTimeout(n.timer),clearTimeout(f)}}var Zr=[1,0,0,0,1,0,0,0,1],$o=(e,o)=>{let i=Math.sin(e*12.9898+o*78.233)*43758.5453;return i-Math.floor(i)},Jr=90,Gs=60,Us=.03,Qr=([e,o],i)=>e+(o-e)*i,Yo=[0,0,0];function Vl(e,o){let i=o.c[0]-e.c[0],r=o.c[1]-e.c[1],l=o.c[2]-e.c[2],n=e.r+o.r+Us;if(i*i+r*r+l*l>n*n)return 0;let m=1/0;for(let b=0;b<15;b++){if(b<6){let T=b<3?e.m:o.m,h=b%3;Yo[0]=T[h],Yo[1]=T[3+h],Yo[2]=T[6+h]}else{let T=Math.floor((b-6)/3),h=(b-6)%3,S=e.m,p=o.m;Yo[0]=S[3+T]*p[6+h]-S[6+T]*p[3+h],Yo[1]=S[6+T]*p[h]-S[T]*p[6+h],Yo[2]=S[T]*p[3+h]-S[3+T]*p[h]}let[g,M,v]=Yo,f=Math.hypot(g,M,v);if(f<1e-6)continue;let k=0;for(let T=0;T<3;T++)k+=Math.abs(g*e.m[T]+M*e.m[3+T]+v*e.m[6+T])*e.half[T]+Math.abs(g*o.m[T]+M*o.m[3+T]+v*o.m[6+T])*o.half[T];if(m=Math.min(m,(k-Math.abs(g*i+M*r+v*l))/f+Us),m<=0)return 0}return m}function Vs(e){let{blocks:o,pivot:i}=e,r=o.length,l=mt,n=new Float64Array(r).fill(ke.ringGap),m=Tr(e),b=new Float64Array(r*3),g=new Float64Array(4);m.level(n);let M=o.map(y=>{let D=[0,1,2].map(q=>y.center[q]-i[q]),G=D[0]*l[0]+D[1]*l[1]+D[2]*l[2];for(let q=0;q<3;q++)D[q]-=l[q]*G;let $=Math.hypot(D[0],D[1],D[2])||1;return D.map(q=>q/$)}),v=o.map(()=>[0,0,0]),f=o.map(()=>[0,0,0]);function k(y,D){let G=y+D*57.31,$=Qr(ke.farAcross,$o(G,1)),q=(D<Jr/3?y%2===1:$o(G,7)<.5)?-Qr(ke.farDeep,$o(G,2)):Qr(ke.farNear,$o(G,2)),C=[$o(G,3)-.5,$o(G,4)-.5,$o(G,5)-.5],K=Math.hypot(C[0],C[1],C[2])||1,U=ke.tumble*(.5+.5*$o(G,6))*(1-D/Jr)/K;for(let Z=0;Z<3;Z++)v[y][Z]=M[y][Z]*$+l[Z]*q,f[y][Z]=C[Z]*U}let T=ke.snapFrom/Math.abs(ke.startYaw),h=wt.wide.restAngle-e.thetaAt(0),[S,p]=ke.turnRange,x=new Float64Array(r),s=new Float64Array(r);function c(y){let[D,G]=ke.flight,[$,q]=ke.lock,C=Math.max(y,r-1-y,1);for(let U=0;U<r;U++)x[U]=D+ke.flightSpan+(G-D-ke.flightSpan)*(Math.abs(U-y)/C);Array.from({length:r-1},(U,Z)=>Z).sort((U,Z)=>Math.abs(U+.5-y)-Math.abs(Z+.5-y)).forEach((U,Z)=>{s[U]=$+(q-$)*((Z+1)/r)**ke.lockHurry}),s[r-1]=q,u(y)}function u(y){let D=[],[G,$]=[0,ke.flight[1]],q=o.map(U=>({half:U.half,r:Math.hypot(...U.half),c:[0,0,0],m:new Float64Array(9)}));m.lay(n,b);let C=o.map((U,Z)=>Z).sort((U,Z)=>x[U]-x[Z]),K=(U,Z)=>{let F=L(U,Z);for(let j=0;j<3;j++)q[U].c[j]=o[U].center[j]+b[U*3+j]+v[U][j]*F;let R=I(F)+_(n,U)/ke.tumble;Er(f[U][0]*R,f[U][1]*R,f[U][2]*R,g,0),Vo(g,0,q[U].m)};for(let U of C){let Z=0,F=1/0;for(let R=0;R<Jr&&F>0;R++){k(U,R);let j=0;for(let J=0;J<=Gs&&j<F;J++){let te=G+($-G)*J/Gs;K(U,te);for(let re of D)K(re,te),j=Math.max(j,Vl(q[U],q[re]))}j<F&&(F=j,Z=R)}k(U,Z),D.push(U)}}let L=(y,D)=>(1-Eo(D,x[y]-ke.flightSpan,x[y]))**ke.brake,I=y=>y**1.4,_=(y,D)=>Math.min(y[D],y[(D+r-1)%r],y[(D+1)%r],y[(D+r-2)%r])*Y.splayTurn,H={exposure:0,roll:0,zoom:1,assembled:1,lens:0,view:mt.slice(),gaps:new Float64Array(r),offset:new Float64Array(r*3),turn:new Float64Array(r*3),lift:new Float32Array(r),sideOff:[[0,0,0],[0,0,0],[0,0,0]],sideRot:[Zr,Zr,Zr]},O={duration:ke.duration,turn:0,lands:x,shuts:s,dock(y,D,G){let $=D-e.thetaAt(y)-h+(G?Math.PI/2:0);$-=Math.PI*Math.floor(($-S)/Math.PI),$>p&&($=$-p<S+Math.PI-$?p:S),O.turn=$;let q=e.stepCount;return c(e.stations[(Math.round(y)%q+q)%q].block),$},sample(y){H.exposure=on(Eo(y,ke.fadeIn[0],ke.fadeIn[1]));for(let $=0;$<r;$++){let q=L($,y),C=1-br(Eo(y,s[$]-ke.lockSpan,s[$]));H.gaps[$]=n[$]*C;for(let K=0;K<3;K++)H.offset[$*3+K]=v[$][K]*q,H.turn[$*3+K]=f[$][K]*I(q)}for(let $=0;$<r;$++){let q=_(H.gaps,$);for(let C=0;C<3;C++)H.turn[$*3+C]+=f[$][C]/ke.tumble*q}H.lens=ke.lens*(1-Gn(Eo(y,ke.lensOut[0],ke.lensOut[1])));let D=1-(1-T)*on(Eo(y,ke.swing[0],ke.swing[1])),G=y<ke.snap[0]?D:T*(1-br(Eo(y,ke.snap[0],ke.snap[1])));return H.roll=ke.startRoll*(1-Gn(Eo(y,0,ke.swing[1]))),Xn(h+O.turn+H.roll,ke.startYaw*G,ke.startPitch*G,H.view),H.zoom=ke.startZoom+(1-ke.startZoom)*Gn(Eo(y,0,ke.snap[1])),H}};return O}function ea(e,o,i,r){let l=Math.sign(e),n=l*e/r,m=l*o,b=l*i*r;if(m<0)return!0;let g=m,M=2*m+b,v=30*n-15*m-2.5*b,f=-1e-9*(n+m+Math.abs(b)+1);if(g+M+v<f)return!1;if(v>0){let k=-M/(2*v);if(k>0&&k<1&&g-M*M/(4*v)<f)return!1}return!0}var lr=class{constructor(o=0){this.value=o,this.target=o,this.velocity=0,this.acceleration=0,this.t=0,this.duration=0,this.p0=o,this.v0=0,this.a0=0}snap(o){this.value=this.target=this.p0=o,this.velocity=this.acceleration=this.v0=this.a0=0,this.t=this.duration=0}go(o,i){this.target=o,this.p0=this.value,this.v0=this.velocity,this.a0=this.acceleration;let r=o-this.value;if(r===0&&this.v0===0&&this.a0===0){this.t=this.duration=0;return}let l=Math.max(.12,i);if(r!==0){for(;l>.12&&!ea(r,this.v0,this.a0,l);)l=Math.max(.12,l*.85);if(!ea(r,this.v0,this.a0,l))for(this.a0=0,l=Math.max(.12,i);l>.12&&!ea(r,this.v0,0,l);)l=Math.max(.12,l*.85)}this.duration=l,this.t=0}step(o){if(this.resting)return this.value;this.t+=o;let i=this.duration;if(this.t>=i)return this.value=this.target,this.velocity=this.acceleration=0,this.t=i,this.value;let r=this.t/i,l=r*r,n=l*r,m=n*r,b=m*r,{p0:g,a0:M}=this,v=this.v0*i,f=M*i*i,k=this.target,T=1-10*n+15*m-6*b,h=r-6*n+8*m-3*b,S=.5*l-1.5*n+1.5*m-.5*b,p=10*n-15*m+6*b,x=-30*l+60*n-30*m,s=1-18*l+32*n-15*m,c=r-4.5*l+6*n-2.5*m,u=30*l-60*n+30*m,L=-60*r+180*l-120*n,I=-36*r+96*l-60*n,_=1-9*r+18*l-10*n,H=60*r-180*l+120*n;return this.value=g*T+v*h+f*S+k*p,this.velocity=(g*x+v*s+f*c+k*u)/i,this.acceleration=(g*L+v*I+f*_+k*H)/(i*i),this.value}get resting(){return this.value===this.target&&this.velocity===0&&this.acceleration===0}};function js(e,o,i=0){let r=e.stepCount,l=i,n=new Ro(i,Y.lightOmega,1),m=new lr(i),b={active:!1,from:0,quietFor:0},g=T=>(T%r+r)%r,M=T=>{let h=Math.abs(e.thetaAt(T)-e.thetaAt(m.value))/Math.PI;return Math.min(Y.rollLongest,Y.rollLaunch+Y.rollHalfLap*Math.min(h,1)+Y.rollBeyond*Math.max(0,h-1))},v=T=>{T!==l&&(l=T,o())},f=(T,h)=>{let S=l-T.value,p=Math.sign(S),x=Math.max(0,p*T.velocity)*h,s=p*Math.max(0,Math.floor((p*S-x)/r));s&&(T.value+=s*r,T.target+=s*r,T.p0!==void 0&&(T.p0+=s*r))},k={light:n,stone:m,get position(){return l},get scrubbing(){return b.active},current:()=>g(Math.round(l)),wrap:g,scrub(T,h){b.active||(b.from=Math.round(l),b.raw=0),b.active=!0,b.quietFor=0,b.raw+=T,v(b.from+h*Math.tanh(b.raw/h))},settle(T=Y.snapBias){if(!b.active)return;b.active=!1;let h=l-b.from,S=Math.trunc(h),p=Math.abs(h-S);v(b.from+S+(p>=(S?T:Y.snapBias)?Math.sign(h):0))},goTo(T){b.active=!1,v(T+r*Math.round((l-T)/r))},stepBy(T){b.active=!1,v(Math.round(l)+T)},step(T,{calm:h,hold:S,dragging:p}){if(b.active&&(b.quietFor+=T)>Y.wheelSnapDelay&&!p&&k.settle(),n.target=l,h){n.snap(l),m.snap(l);return}S?m.snap(l):m.target!==l&&(f(m,Y.rollLaunch),f(n,1/Y.lightOmega),n.target=l,m.go(l,M(l))),n.step(T),m.step(T)}};return k}var ta=.004;function Ys(){let e={x:0,y:0},o=new Ro(0,Y.tiltOmega,Y.tiltZeta),i=new Ro(0,Y.tiltOmega,Y.tiltZeta),r=0,l=1e3;return{yaw:o,pitch:i,get amount(){return Math.hypot(o.value,i.value)},get shut(){return Math.hypot(o.value,i.value)<ta},get resting(){return e.x===0&&e.y===0&&o.resting&&i.resting},push(n,m,b){b||(l=0,e.x=To(e.x+n*Y.tiltGain,-Y.tiltMax,Y.tiltMax),e.y=To(e.y+m*Y.tiltGain,-Y.tiltMax,Y.tiltMax))},release(){e.x=e.y=0,l=1e3},step(n,m){if(m)return e.x=e.y=0,o.snap(0),i.snap(0),r=0,l=1e3,0;let b=Math.exp(-n/Y.tiltHold);e.x*=b,e.y*=b,l+=n;let g=l>Y.tiltRest&&Math.hypot(e.x,e.y)<Y.tiltLockBelow;g&&(e.x=e.y=0),o.omega=i.omega=g?Y.tiltLockOmega:Y.tiltOmega,o.target=e.x,i.target=e.y,o.step(n),i.step(n);let M=Math.hypot(o.value,i.value);if(M>Sn){let v=Sn/M;o.value*=v,i.value*=v,M=Sn}if(M>r&&(r=M),r>=ta&&g&&M<ta){let v=r;return r=0,v}return 0}}}var jl=12,Yl=6,Dn=class{constructor(o){this.pace=o,this.value=0,this.target=0,this.from=0,this.to=0,this.t=0,this.phase=0,this.sink=0,this.landed=!1}get resting(){return this.phase===0&&this.value===this.target}snap(o){this.value=this.target=o,this.phase=0,this.landed=!1}step(o){if(this.landed=!1,this.target!==this.to&&(this.from=this.value,this.to=this.target,this.t=0,this.phase=this.to>this.from?1:2),this.phase===0)return this.value;this.t+=o;let i=this.to-this.from;if(this.phase===1){let r=Math.min(1,this.t/this.pace.rise);this.value=this.from+i*(1-(1-r)**3),r>=1&&this.stop(i)}else if(this.phase===2){let r=Math.min(1,this.t/this.pace.fall);this.value=this.to-i*(1-r*r),r>=1&&this.stop(i)}else{let r=Y.stepSinkRate*this.t;this.value=this.to-this.sink*r*Math.exp(1-r),r>=Yl&&(this.phase=0,this.value=this.to)}return this.value}stop(o){this.value=this.to,this.t=0,this.phase=3,this.sink=Y.stepSink*Math.abs(o),this.landed=this.to===0}};function Ks(e){let{blocks:o,stepCount:i}=e,r={rise:Y.stepRise,fall:Y.stepFall},l=o.map(()=>new Dn(r)),n=new Float32Array(o.length),m=new Float32Array(o.length),b=new Float32Array(o.length),g=[],M=new Float32Array(o.length),v=!1;return{now:m,emphasis:b,landed:g,fallen:M,get resting(){return v},trade(f){let k=b.slice();for(let[T,h]of f)b[h]=k[T]},step(f,k){let T=k.calm?0:Y.passLift*Math.min(1,Math.abs(k.light.velocity)/Y.passSpeed),h=1-Math.exp(-f*jl),S=1-Math.exp(-f*Y.passRate);v=!k.settling,g.length=0;for(let p=0;p<l.length;p++){let x=l[p];x.target=p===k.selectedBlock||p===k.heldBlock?Y.selectLift:p===k.focusBlock||p===k.offerBlock?Y.hoverLift:0,k.calm?x.snap(x.target):x.step(f),x.landed&&(g.push(p),M[p]=x.sink/Y.stepSink);let s=0,c=o[p].station;if(T>0&&c>=0&&p!==k.selectedBlock&&p!==k.heldBlock){let L=Math.abs(k.light.value-c)%i;L>i/2&&(L=i-L),L<Y.passReach&&(s=T*(1-L/Y.passReach)**2)}n[p]=k.calm?s:n[p]+(s-n[p])*S,Math.abs(n[p]-s)<1e-6&&(n[p]=s),m[p]=x.value+n[p]+(k.settling?k.settling[p]:0)+(p===k.beatBlock?k.beatLift:0);let u=p===k.focusBlock?1:0;b[p]=k.calm?u:b[p]+(u-b[p])*h,Math.abs(b[p]-u)<1e-6&&(b[p]=u),(!x.resting||n[p]!==s||b[p]!==u)&&(v=!1)}}}}var Kl=io.blend==="over",Xl=1.1;function Xs(e,o){let{blocks:i}=e,r=ie.echoes,l=o.count,n=r*l,m=qn(),b=s=>new Qe(new Float32Array(n*s),s,{instanced:!0,dynamic:!0}),g=b(3),M=b(4),v=b(3),f=b(1),k=new Qt({attributes:{position:m.position,normal:m.normal,aAt:g,aTurn:M,aHalf:v,aFade:f},index:m.index,instances:0}),T={uStageRot:{value:new ot},uPivot:{value:new fe(...e.pivot)},uAccent:{value:new fe(...eo.accentDisplay)}},h=new Ct({name:"echo",order:3,uniforms:T,geometry:k,depth:{test:!0,write:!1},blend:Kl?"over":"screen",visible:!1,vertex:`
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
`}),S=o.bodies.map(()=>[]),p=0,x=!0;return{draw:h,uniforms:T,get resting(){return x},step(s,c,u){if(p+=s,x&&!o.airborne)return;let L=p>=ie.echoEvery;L&&(p%=ie.echoEvery);let I=0;x=!0;let _=r*ie.echoEvery;for(let H=0;H<o.bodies.length;H++){let O=o.bodies[H],y=S[H],D=o.blockOf(O.slot),G=i[D];for(let $=0;$<y.length;$++)y[$].age+=s;for(;y.length&&y[y.length-1].age>_;)y.pop();if(L&&o.aloft[D]>.3){let $=[0,1,2].map(C=>G.center[C]+o.offset[D*3+C]-c[C]*o.depth[D]),q=[0,1,2].map(C=>G.half[C]*o.size[D]*(C===G.travel?o.stretch[D]:1));y.unshift({age:0,at:$,half:q,turn:Array.from(o.twist.subarray(D*4,D*4+4)),depth:o.depth[D],heat:O.heat,moved:Math.hypot(...O.V)})}y.length&&(x=!1);for(let $=0;$<y.length&&I<n;$++){let q=y[$],C=1-q.age/_,K=Math.max(0,q.depth-Xl-q.age);g.setXYZ(I,q.at[0]+c[0]*K,q.at[1]+c[1]*K,q.at[2]+c[2]*K),M.array.set(q.turn,I*4),v.array.set(q.half,I*3),f.setX(I++,ie.echoGain*q.heat*C*C*Math.min(1,q.moved/4))}}if(k.instances=I,h.visible=I>0,I){for(let H of[g,M,v,f])H.needsUpdate=!0;T.uStageRot.value.copy(u)}},clear(){S.forEach(s=>{s.length=0}),k.instances=0,h.visible=!1,x=!0},dispose(){k.dispose()}}}function Zs(e){let{blocks:o}=e,i=o.length,r=o.map((x,s)=>s).filter(x=>o[x].step>=0),l=Math.max(Y.swellMinLap,i/Y.swellSpeed),n=11,m=()=>(n=n*16807%2147483647)/2147483647,b=0,g=Y.liftFirst,M=Y.swellFirst,v=-1,f=new Dn({rise:Y.liftRise,fall:Y.liftFall}),k=-1,T=0,h={t:-1,from:0},S={block:-1,lift:0,swellHead:0,swellAmp:0,landed:-1,resting:!0};function p(){b=0,g=Y.liftFirst,M=Y.swellFirst}return Object.assign(S,{touch:p,stir(){g=b+Y.liftFirst},step(x,s){if(S.landed=-1,s.calm||s.quiet){f.snap(0),k=-1,h.t=-1,p(),S.block=-1,S.lift=0,S.swellAmp=0,S.resting=!0;return}let c=s.selectedBlock>=0?(s.selectedBlock+1)%i:-1,u=L=>L===s.currentBlock||L===s.focusBlock||L===s.selectedBlock||L===c;if(s.seated&&(b+=x),k<0&&b>=g){g+=Y.liftEvery;let L=r.filter(I=>!u(I)&&I!==v);L.length&&(k=L[Math.floor(m()*L.length)],v=k,f.target=Y.liftHeight,T=0)}if(k>=0&&(f.target>0&&f.phase!==1&&(T+=x),f.target>0&&(u(k)||T>=Y.liftHang)&&(f.target=0),f.step(x),f.landed&&(S.landed=k),f.target===0&&f.resting&&(k=-1)),S.block=k,S.lift=k>=0?f.value:0,h.t<0&&b>=M&&(M+=Y.swellEvery,h.t=0,h.from=(s.currentBlock>=0?s.currentBlock:0)+Y.swellCentre),h.t>=0){h.t+=x;let L=h.t/l;L>=1?(h.t=-1,S.swellAmp=0):(S.swellHead=h.from+L*i,S.swellAmp=Math.min(1,Math.min(L,1-L)*Y.swellEnvelope))}S.resting=k<0&&h.t<0}})}function Js({calm:e,skipArrival:o,arrivalDuration:i}){return{phase:"intro",selected:-1,focus:-1,focusSource:"",peek:!1,calm:e,arrival:{time:o?i:0,rate:1,ignited:!1,live:!1,done:!1,sample:null},door:{open:0,block:-1},departure:{t:-1,href:null,gone:!1,left:null,leaves:0,byKeyboard:!1},impact:{age:1e3,scale:0},held:!1,pointer:{x:-1,y:-1,inside:!1,dragging:!1},clock:0,dirty:!0,settled:!1,renders:0}}var Qs=Un(ct.hover*ct.hover),Zl=.04;function ei(e){let{blocks:o}=e,i=o.length,r=oe.lightRadius,[l,n]=oe.lanternHold,m=s=>(s+1)%i,b=(s,c)=>(o[m(s)].step>=0?ct.rise:0)+c[s]-c[m(s)],[g,M]=oe.lanternLetGo,v=oe.lanternReach,f=v*4/3,k=new Int32Array(i),T=new Float64Array(i),h=new Float64Array(i);e.stations.forEach((s,c)=>{k[s.block]=c}),o.forEach((s,c)=>{let u=s.travel;T[c]=s.center[u]-s.half[u],h[c]=s.center[u]+s.half[u],s.step<0&&(k[c]=k[c+1]);let L=s.step<0?c+1:s.step===0?c-1:-1;if(L>=0){let I=o[L];T[c]=Math.min(T[c],I.center[u]-I.half[u]),h[c]=Math.max(h[c],I.center[u]+I.half[u])}});let S=new Float64Array(i*3),p=new Uint8Array(i*3),x=[0,0,0];return o.forEach((s,c)=>{rn(e,k[c],k[c],e.gap,x);for(let u=0;u<3;u++){let L=Math.max(x[u]-s.center[u]-s.half[u],r)**2,I=0;for(let _=0;_<3;_++)_!==u&&(I+=(Math.abs(x[_]-s.center[_])+s.half[_])**2);p[c*3+u]=Un(L+I)*Math.sqrt(L/(L+I))/Qs>=oe.lanternReach?1:0}}),{loopOf:k,riserHeight:b,solve(s,c,u,{strength:L=1,door:I=-1}={}){for(let _=0;_<i;_++){let H=o[_],O=_*3,y=Math.min(n,H.half[H.travel]-.02),D=Math.min(l,y-.01);_===I&&(D=oe.doorPorch+r,y=D+r);for(let G=0;G<3;G++){let $=s[O+G]-H.center[G]-H.half[G]-(G===H.tread?c[_]:0);S[O+G]=Nt(-r,r,$);let q=0,C=0;for(let Z=0;Z<3;Z++){if(Z===G)continue;let F=s[O+Z],R=Z===H.tread?c[_]:0;C+=Math.max(F-(H.center[Z]-H.half[Z]+R),H.center[Z]+H.half[Z]+R-F)**2;let j=G===H.tread&&Z===H.travel?T[_]:H.center[Z]-H.half[Z]+R,J=G===H.tread&&Z===H.travel?h[_]:H.center[Z]+H.half[Z]+R,te=Math.max(j-F,F-J,0);q+=te*te}let K=Math.max($,r)**2,U=Un(K+C)*Math.sqrt(K/(K+C))/Qs;u[O+G]=S[O+G]*(1-Nt(D,y,Math.sqrt(q)))*(_===I?1:p[O+G]?Nt(g,M,U):Nt(v,f,U))}}for(let _=0;_<i;_++){let H=o[_],O=_*3+H.travel;u[O]=H.step>=0?S[O]*u[m(_)*3+H.tread]*Nt(0,Zl,b(_,c)):0}for(let _=0;_<i*3;_++)u[_]*=L;return u}}}var ti=.00196078431372549;function oi(e){let o=new Float32Array(e),i=new Float32Array(e).fill(NaN),r=0;return{begin(){r=0},px(n){o[r++]=n/.1},beams(n,m){let b=m/.1;for(let g=0;g<n.length;g++)o[r++]=n[g]*b},light(n){o[r++]=n/ti},lights(n,m){let b=m/ti;for(let g=0;g<n.length;g++)o[r++]=n[g]*b},changed(){for(let n=0;n<r;n++)if(!(Math.abs(o[n]-i[n])<1))return!0;return!1},keep(){i.set(o)}}}var ni=150,Jl=.05,ri=["pointermove","pointerdown","pointerup","pointercancel","wheel","keydown","focusin"],oa=.004,ai=e=>2*(e.radius+.7);function si(e,o){let{canvas:i,tribar:r,seam:l,stage:n,monument:m,lantern:b,dust:g,backdrop:M,intro:v,voyage:f,tilt:k,splay:T,trade:h,echo:S,lifts:p,idle:x,ui:s,sound:c,state:u,works:L,flags:I}=e,{light:_,stone:H}=f,{arrival:O,door:y,departure:D,impact:G,pointer:$}=u,q=matchMedia("(prefers-reduced-motion: reduce)"),C=new Ro(0,Y.dimOmega,1),K=f.position,U=!1,Z=0,F=0,R=!1,j=0,J=!1,te=!1,re=0,t=!1,a=-1,d=1e3/Y.restHz,A=4,z=11,E=oi(64+r.blocks.length*16),N=!1,ee=!1,X=!1,de=0,xe=!1,ve={x:-2,y:-2,station:-1,still:!1},ze=!1,he={calm:u.calm,hold:!0,quiet:!0,seated:!1,dragging:!1,light:_,clock:0,offerBlock:-1,currentBlock:-1,focusBlock:-1,selectedBlock:-1,heldBlock:-1,settling:null,beatBlock:-1,beatLift:0},_e=new fe,je=new fe,et=new fe,Ne={x:0,y:0},Lt=new fe,rt=new fe,no=new fe,Rt=new fe,We=_a(),Ae=[0,0,0],tt=Ga(),we=new Ro(0,Y.lightOmega,1),It=0,Ye={L:[NaN,0,0],ho:-1,depth:-1,mean:0,share:0,inside:0},P=[0,0,0],B=[new fe,new fe,new fe],W=null,ne=!1,se=-1,ce={x:0,y:0,on:!1},ge=[0,0,0],Me=new ot,Ge=w=>{let V=T.offset,Q=r.blocks[w].center;for(let ae=0;ae<3;ae++)ge[ae]=Q[ae]+V[w*3+ae];return Ko(ge,je)},gt={calm:!1,at:0,roll:0,still:-1,sample:null,near(w){if(!ce.on)return .5;let V=Ge(w),Q=Math.hypot(ce.x-V.x,ce.y-V.y)/Y.splayReach;return Math.exp(-Q*Q)},toward(w,V){if(!ce.on)return V[0]=V[1]=V[2]=0,V;let Q=Ge(w),ae=ce.x-Q.x,le=ce.y-Q.y,ue=1/Math.max(1,Math.hypot(ae,le));return et.set(-le*ue,ae*ue,0).applyMatrix3(Me),V[0]=et.x,V[1]=et.y,V[2]=et.z,V}},He={calm:!1,lifts:p.now,view:[0,0,1],right:[1,0,0],up:[0,1,0],hand:null,free:!1,pace:1,at:0,spare(w,V=!1){let Q=zt(w);return w===u.selected||Q===y.block&&y.open>0?!0:V?!1:w===f.current()||w===u.focus||Q===x.block||Q===he.sillBlock},fence(w,V){n.project(w,Ne);let{width:Q,height:ae}=n.layout,le=Fe.fence,{right:ue,up:be}=He,me=V[0]*ue[0]+V[1]*ue[1]+V[2]*ue[2],Ve=V[0]*be[0]+V[1]*be[1]+V[2]*be[2],Le=Ne.x<le&&me<0||Ne.x>Q-le&&me>0?-1.7*me:0,Be=Ne.y<le&&Ve>0||Ne.y>ae-le&&Ve<0?-1.7*Ve:0;if(Le||Be){for(let Ce=0;Ce<3;Ce++)V[Ce]+=ue[Ce]*Le+be[Ce]*Be;c.contact(.6)}}},$t=new fe,ut=new fe;function jt(w,V,Q){n.sight(w,V,!0,$t,ut);let ae=(Q[0]-$t.x)*ut.x+(Q[1]-$t.y)*ut.y+(Q[2]-$t.z)*ut.z;return[$t.x+ut.x*ae,$t.y+ut.y*ae,$t.z+ut.z*ae]}let pe=null,ft=r.blocks[0].center,Ee=[0,0,0],Ft=[0,0,0],Pt=[0,0,0],Ht=[0,0,0],Pe=[0,0],Ze=ei(r),Ke=new Float32Array(r.blocks.length*3),dt=new Float32Array(r.blocks.length*3),Oe=[0,0,0],xt=[0,0,0],ro=[0,0,0],co={rumble:0,light:0,swell:0,swellHead:0,swellPan:0,blocks:r.blocks.length},Bo=new Float32Array(r.blocks.length),In=-1,dr=0,zt=w=>w>=0?r.stations[w].block:-1,aa=w=>{let V=Math.min(1,w/oe.jointOpen);return 1-V*V*(3-2*V)},Ko=(w,V)=>n.stageToWorld(n.structToStage(w,_e),V);function Bt(){u.dirty=!0,hr()}function hr(){te=!0,J&&(J=!1,clearTimeout(j),!F&&t&&(F=requestAnimationFrame(vn)))}function Ai(){J=!0,F=0,!u.calm&&(j=setTimeout(()=>{J&&!F&&(F=requestAnimationFrame(vn))},Math.max(0,re-z-performance.now())))}let dn=0;function $n(w){G.age=0,G.scale=w,c.thud(w)}function Xo(w){return n.project(w,Ne),Math.max(-1,Math.min(1,Ne.x/n.layout.width*2-1))*.7}function pr(w){let V=r.blocks[w];return Ee[0]=V.center[0],Ee[1]=V.center[1],Ee[2]=V.center[2],Ee[V.tread]+=V.half[V.tread],Ee}function Zo(w,V=1){Ko(w,je),g.burst(je,je.x-n.base.x,je.y-n.base.y,u.clock,V)}function sa(w,V){Zo(pr(w),V),c.contact(V)}let zn=0,Bn=0,hn=!0;function Cn(){if(ee)return;hn=!0;let w=n.resize(zn,Bn);if(s.setLayout(w),w.portrait){let le=s.portraitReserve(w.height),ue=s.portraitCeiling();(le!==zn||ue!==Bn)&&(zn=le,Bn=ue,w=n.resize(zn,Bn)),s.setLayout(w)}else w.low&&(w=n.resize(0,0,s.landscapeEdge()),s.setLayout(w));g.uniforms.uExtent.value.set(w.width/(2*w.ppu),w.height/(2*w.ppu)),g.uniforms.uPixelRatio.value=w.dpr,b.trailUniforms.uPixelsPerBeam.value=w.ppu*w.dpr;let V=(r.rhoMin+r.rhoMax)/2,Q=w.restPx.x-V*w.dir.x*w.ppu,ae=w.restPx.y+V*w.dir.y*w.ppu;M.place(w,Q,ae,r.radius*w.ppu),m.uniforms.uFocus.value.set(w.rest.x-V*oe.mistFocus*w.dir.x,w.rest.y-V*oe.mistFocus*w.dir.y),n.mistRadii(m.uniforms.uMist.value),m.uniforms.uGlyphTurn.value=w.portrait?1:0,ve.still=!1,Bt()}let ia=new ResizeObserver(Cn),uo=ds({start:n.first,of:nt.name,most:n.reserved}),la=fs(n.gl),mr=0,pn=!1;function ca(w){n.sharpen(w)&&(hn=!0,g.uniforms.uPixelRatio.value=n.layout.dpr,b.trailUniforms.uPixelsPerBeam.value=n.layout.ppu*n.layout.dpr,M.sharpen(n.layout.dpr))}function Si(w){if(O.sample=null,O.done)return;O.time===0&&v.dock(f.position,n.layout.restAngle,n.layout.portrait),O.time=Math.min(v.duration,O.time+w*O.rate);let V=O.sample=v.sample(O.time);!O.ignited&&O.time>=ke.ignite&&(O.ignited=!0,!u.calm&&!I.skipIntro&&($n(1),T.breathe(ke.breath),c.ignite(),_.snap(f.position-.5),Zo(ft)),u.phase="idle",o.ready()),!O.live&&O.time>=ke.uiIn&&(O.live=!0,s.reveal()),O.time>=v.duration&&(O.done=!0,O.sample=null,O.ignited||(O.ignited=!0,u.phase="idle",o.ready()),O.live||(O.live=!0,s.reveal()))}function ua(){if(u.selected<0)return 0;let w=Math.abs(_.value-u.selected)%r.stepCount;return w>r.stepCount/2?r.stepCount-w:w}let vr=()=>ua()<Y.doorDocked&&Math.abs(_.velocity)<Y.stoneRestSpeed,go={open:0,block:-1};function fa(){let w=zt(u.selected);if(y.block>=0&&we.value>oa)return go.block=y.block,go.open=1,go;if(y.block>=0&&y.block!==w&&y.open>0)return go.block=y.block,go.open=0,go;go.block=w;let V=w>=0&&(p.now[w]>0||u.calm)&&h.aloft[w]===0;return go.open=w>=0&&(D.t>=0||V&&ua()<Y.doorReach)?1:0,go}function Ti(w){let V=fa();if(y.block=V.block,u.calm?y.open=V.open:y.open=Math.min(1,Math.max(0,y.open+(V.open?w/Y.doorOpen:-w/Y.doorClose))),y.block>=0&&dr===0&&y.open>0?c.door(!0,u.calm?.05:Y.doorOpen,Xo(r.blocks[y.block].center)):y.block>=0&&dr===1&&y.open<1&&c.door(!1,u.calm?.05:Y.doorClose,Xo(r.blocks[y.block].center)),dr=y.open,D.t<0){let Q=u.peek||u.focusSource==="scene"&&u.focus>=0&&u.focus===u.selected,ae=y.block>=0&&y.block===zt(u.selected);we.target=Q&&!u.calm&&ae&&y.open===1&&vr()&&k.shut&&T.shut?1:0,we.omega=ae?Y.lightOmega:Y.lightOmega*Y.leanHome,u.calm||we.target===0&&we.value<oa?we.snap(0):we.step(w)}else D.gone&&we.snap(0);D.t<0&&(se=-1),!(D.t<0||D.gone)&&(D.t===0&&(!k.shut||!T.shut||h.airborne||y.open<1||!vr())||(D.t+=w,se<0&&(Ye.inside>=.5||D.t>=Y.doorTotal-Y.doorFade)&&(se=D.t,s.leaving(!0)),se>=0&&D.t>=se+Y.doorFade&&o.leave()))}function Ei(w,V,Q){return w[0]===Ye.L[0]&&w[1]===Ye.L[1]&&w[2]===Ye.L[2]&&V===Ye.ho&&Q===Ye.depth?Ye:(Ye.L[0]=w[0],Ye.L[1]=w[1],Ye.L[2]=w[2],Ye.ho=V,Ye.depth=Q,qa(w,V,Q,Ye))}function da(w,V,Q,ae){let le=m.uniforms;if(!(y.block>=0&&y.open>0)){le.uDoor.value.set(-1,0,-1,oe.doorDepth),le.uDoorBounce.value=0,Ye.mean=Ye.share=0,Ye.ho=-1;return}let ue=We,be=(y.block+1)%r.blocks.length;le.uDoor.value.set(y.block,w,be,ue.depth),le.uDoorO.value.fromArray(ue.origin),le.uDoorAxes.value.set(ue.x===0?1:0,ue.x===1?1:0,ue.x===2?1:0,ue.y===0?1:0,ue.y===1?1:0,ue.y===2?1:0,ue.z===0?1:0,ue.z===1?1:0,ue.z===2?1:0),le.uDoorLight.value.set(V[0],V[1],V[2],Q),le.uDoorHold.value=ae;let me=n.view;le.uDoorView.value.set(me[ue.x],me[ue.y],me[ue.z]),be===0?le.uDoorShift.value.fromArray(l.carry):le.uDoorShift.value.set(0,0,0),le.uDoorBounce.value=eo.stoneAlbedo*Ei(V,w*oe.doorHeight/2,ue.depth).mean}function ha(w,V){w&&(nn(We,Ae,ro),rn(r,Ze.loopOf[y.block],_.value,l.carry,xt));for(let Q=0;Q<r.blocks.length;Q++){rn(r,Ze.loopOf[Q],_.value,l.carry,Oe);for(let ae=0;ae<3;ae++)Ke[Q*3+ae]=Oe[ae]+(w?ro[ae]-xt[ae]:0)}if(Ze.solve(Ke,p.now,dt,{strength:V,door:w?y.block:-1}),h.airborne)for(let Q=0;Q<r.blocks.length;Q++)h.aloft[Q]>0&&Li(Q);m.setLights(Ke,dt)}function Li(w){let V=r.blocks[w],Q=h.aloft[w],ae=w*3,le=w*4,ue=n.view;for(let be=0;be<3;be++)Ee[be]=V.center[be]+h.offset[ae+be]+(be===V.tread?p.now[w]:0),Oe[be]=Ke[ae+be]-(Ee[be]-ue[be]*h.depth[w])+ue[be]*8*Q,dt[ae+be]*=1-Nt(0,.5,Q);pa.set(-h.twist[le],-h.twist[le+1],-h.twist[le+2],h.twist[le+3]),et.set(Oe[0],Oe[1],Oe[2]).applyQuaternion(pa),Ke[ae]=Ee[0]+et.x,Ke[ae+1]=Ee[1]+et.y,Ke[ae+2]=Ee[2]+et.z}let pa=new po;function ma(w){for(let V=0;V<3;V++)P[0]=0,P[1]=V===1?w:-w,P[2]=V===2?oe.doorWidth/2:-oe.doorWidth/2,Ko(nn(We,P,Ee),B[V]);return B[1].sub(B[0]),B[2].sub(B[0]),B}let va=(w,V)=>Math.max(V,h.stand[w],h.stand[(w+1)%r.blocks.length]);function Fi(){let{clock:w}=u,V=G.scale*Math.exp(-G.age*bt.shakeDecay)*Math.sin(G.age*bt.shakeHz*2*Math.PI)*bt.shakeAmount,Q=G.scale*Math.exp(-G.age*bt.flashDecay),ae=O.sample,le=ae?ae.exposure:1,ue=1+Y.breatheDepth*Math.sin(w*Y.breatheHz*2*Math.PI),be=O.ignited?1-Math.exp(-G.age*bt.igniteRate)+Q*bt.flashLantern:0,me=u.phase==="intro"?be:1+Q*bt.flashLantern,Ve=me*ue,Le=Math.min(me,1);r.pathAt(H.value,Pt,0),r.pathAt(H.value,Ht,1);let Be=r.seamBlend(H.value);for(let Se=0;Se<3;Se++)Ft[Se]=Pt[Se]+(Ht[Se]-Pt[Se])*Be;n.setZoom(ae?ae.zoom:1),ae?Xa(ae.view,n.layout.restAngle-r.thetaAt(H.value)+ae.roll,Pe):Pe[0]=Pe[1]=0,n.setPose(H.value,ae?ae.roll:0,Pe[0]+k.yaw.value,Pe[1]+k.pitch.value,V*bt.shakeX,V,ae?null:Ft),h.face(n.view),l.away.set(h.aloft),l.solve(n.view,null,p.now,h);let Ce=r.seamBlend(_.value);n.structToStage(r.pathAt(_.value,void 0,0),Lt);let De=on(y.open),$e=y.block>=0&&y.open>0;if($e&&(Ha(r.blocks[y.block],p.now[y.block],We),h.active))for(let Se=0;Se<3;Se++)We.origin[Se]+=h.offset[y.block*3+Se];let Re=ne;ne=$e&&D.t>0;let at=!1;$e&&W?(Ae[0]=W[0],Ae[1]=W[1],Ae[2]=W[2],at=!0):$e&&(Mn(We,rn(r,r.blocks[y.block].station,_.value,l.carry,Ee),Ae),ne?(Re||(tt.plan(Ae,We.depth),It=we.value*tt.alongTo(oe.doorLean),c.enter(Y.doorSlide,Xo(We.origin))),tt.at(Ua(D.t/Y.doorSlide,tt.porch,It),Ae),at=!0):we.value>0&&(tt.plan(Ae,We.depth),tt.at(we.value*tt.alongTo(oe.doorLean),Ae),at=!0)),at&&(n.structToStage(nn(We,Ae,Ee),Lt),Ce=0),n.stageToWorld(Lt,rt),n.stageToWorld(n.structToStage(r.pathAt(_.value,void 0,1),_e),no),Rt.lerpVectors(rt,no,Ce);let kt=De*oe.doorHeight/2,Mt=$e?Wa(Ae,kt):0;Ye.inside=Mt;let st=Ve*Nt(.5,1,1-Mt);b.setLight(rt,no,ni,Ve,Ce),Mt>0&&!m.clear?.(y.block)?(ma(kt),b.setMask(Mt,B[0],B[1],B[2])):b.setMask(0),b.uniforms.uTime.value=w;let ht=u.calm||D.t>0?0:Math.min(1,Math.abs(_.velocity)/Y.trailFullSpeed)*Ve;if(ht>0||ze){for(let Se=0;Se<b.trailPoints;Se++){let Ot=(Se+1)/b.trailPoints,Je=_.value-_.velocity*Ot*Y.trailSeconds;Ko(r.pathAt(Je,void 0,0),je),Ko(r.pathAt(Je,void 0,1),et),b.setTrailPoint(Se,je,et,ni,ht*(1-Ot)**2,r.seamBlend(Je))}b.commitTrail(),ze=ht>0}m.setDynamics(p.now,p.emphasis,l,h.offset,T.velocity,h.twist,h);let qe=m.uniforms;if(qe.uShut)for(let Se=0;Se<r.blocks.length;Se++)qe.uShut.value[Se]=aa(va(Se,Se===r.blocks.length-1?0:T.gaps[Se]));if(qe.uGlow){let Se=r.blocks.length,Ot=zt(f.current())+.5;for(let Je=0;Je<Se;Je++){let Wt=Math.abs(Je+1-Ot)%Se;Wt>Se/2&&(Wt=Se-Wt);let ho=Math.max(h.aloft[Je],h.aloft[(Je+1)%Se]);qe.uGlow.value[Je]=h.active?oe.jointGlow*Le*Nt(.02,.22,va(Je,T.gaps[Je]))*Math.max(Math.exp(-((Wt/oe.jointReach)**2)),.75*ho):0}}let yt=ae?ae.lens:0;qe.uLens&&(qe.uLens.value=yt,qe.uLensAt.value.set(n.base.x,n.base.y)),g.uniforms.uLens.value=yt,g.uniforms.uLensAt.value.set(n.base.x,n.base.y),g.uniforms.uDolly.value=yt*60,g.uniforms.uParallax.value.set(Math.sin(Pe[0]+k.yaw.value),-Math.sin(Pe[1]+k.pitch.value));let At=Rt.x,qt=Rt.y;qe.uStageRot.value.copy(n.stageRot),qe.uRigRot.value.setFromMatrix4(n.rig.matrix),qe.uLantern.value=st,qe.uTime.value=w,qe.uExposure.value=le*(1-ie.hush*dn)*(1+Q*bt.flashExposure),qe.uDim.value=C.value,qe.uSelected.value=zt(u.selected),qe.uSwell.value.set(x.swellHead,x.swellAmp),qe.uSeamDepth.value=(l.offset+Jl)*n.depthPerBeam,qe.uCorner.value.set(aa(l.tear),1,1),da(De,Ae,Ve,Le),ha(at,Le),M.uniforms.uTime.value=w,M.uniforms.uExposure.value=1,g.uniforms.uTime.value=w,g.uniforms.uFade.value=le,g.uniforms.uLight.value.set(At,qt,st)}function Pi(){if(u.phase==="intro")return;let w=Math.abs(H.value-f.position)>Y.arriveEps||Math.abs(H.velocity)>Y.stoneRestSpeed;U&&!w&&!f.scrubbing&&f.position!==K&&(K=f.position,s.arrive(),c.seat(f.current()),u.calm||Zo(r.stations[f.current()].tread)),U=w,u.phase=w&&f.position!==K?"travel":"idle"}let xo={focus:-1,a:1,b:0,far:1},fo={x:0,y:0},mn={w:0,h:0},gr=[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]];function ga(w,V){if(s.onFurniture(w,V,mn.w,mn.h))return!0;let Q=mn.w/2-2,ae=mn.h/2-2;for(let le=0;le<gr.length;le++)if(n.pick(w+gr[le][0]*Q,V+gr[le][1]*ae,p.now,l,h.active,h.offset)>=0)return!0;return!1}let Oi=[[1,0],[-1,0],[0,1],[0,-1]],Di=[[0,1],[0,-1],[1,0],[-1,0]];function Ri(){if(u.phase!=="intro"&&$.inside&&!$.dragging){let De=H.resting&&k.resting&&T.resting&&h.resting&&p.resting&&x.block<0&&G.age>bt.life;($.x!==ve.x||$.y!==ve.y||!De||!ve.still)&&(ve.x=$.x,ve.y=$.y,ve.station=o.pickStation($.x,$.y)),ve.still=De;let{station:$e}=ve;$e>=0?o.setFocus($e,"scene"):u.focusSource==="scene"&&o.setFocus(-1,"")}let{focus:w}=u;if(w<0||u.focusSource!=="scene"||!L[w])return;if(w===f.current()){s.setTag(-1);return}let{tread:V}=r.stations[w],Q=zt(w)*3;for(let De=0;De<3;De++)Ee[De]=V[De]+h.offset[Q+De];n.project(Ee,Ne);let{width:ae,height:le,ppu:ue}=n.layout,be=Ne.x-(ae/2+n.base.x*ue),me=Ne.y-(le/2-n.base.y*ue),Ve=Math.hypot(be,me)||1,Le=ct.beam*ue*Fe.tagClearance+Fe.tagOffset;s.tagSize(w,mn);let Be=be/Ve,Ce=me/Ve;if(fo.x=Ne.x+Be*Le,fo.y=Ne.y+Ce*Le,!h.airborne||xo.focus!==w)xo.a=1,xo.b=0,xo.far=1,xo.focus=w;else{let{a:De,b:$e,far:Re}=xo;fo.x=Ne.x+(De*Be-$e*Ce)*Le*Re,fo.y=Ne.y+(De*Ce+$e*Be)*Le*Re}if(ga(fo.x,fo.y)){let De=n.layout.portrait?Di:Oi,$e=!1;e:for(let Re of Fe.tagRetreat)for(let[at,kt]of De){let Mt=at*Be-kt*Ce,st=at*Ce+kt*Be,ht=Ne.x+Mt*Le*Re,qe=Ne.y+st*Le*Re;if(!ga(ht,qe)){fo.x=ht,fo.y=qe,xo.a=at,xo.b=kt,xo.far=Re,$e=!0;break e}}if(!$e&&h.airborne){s.setTag(-1);return}}s.setTag(w,fo.x,fo.y)}function Ii(w){if(!c.live){In=-1,Bo.set(p.now);return}let V=!u.calm&&w>0,Q=0;if(O.sample)for(let ue=0;ue<T.offset.length;ue++)Q+=Math.abs(T.offset[ue]);let ae=V&&In>=0?Math.abs(In-Q)/w/(r.blocks.length*8):0;In=O.sample?Q:-1;let le=0;for(let ue=0;ue<Bo.length;ue++)le+=Math.abs(p.now[ue]-Bo[ue]),Bo[ue]=p.now[ue];co.rumble=V?Math.max(Math.abs(H.velocity)/Te.rollFull,le/w/Te.grindFull,ae):0,co.light=V&&D.t<0?Math.abs(_.velocity)/Y.trailFullSpeed:0,co.swell=x.swellAmp,co.swellHead=x.swellHead,x.swellAmp>0&&(co.swellPan=Xo(r.blocks[Math.floor(x.swellHead)%r.blocks.length].center)),c.step(co)}function vn(w){let V=J;if(J=!1,V&&!te&&w<re-A){J=!0,F=requestAnimationFrame(vn);return}F=requestAnimationFrame(vn);let Q=Z?w-Z:1e3/60,ae=Math.min(Y.maxFrame,(V&&te?Math.min(Q,1e3/60):Q)/1e3)/I.slow;xe&&!pn&&Z&&!V&&uo.frame(Q),Z=w,te=!1;let le=w>=re-A;if(le){let ue=Math.max(d,uo.breath);re=Math.max(re+ue,w+ue/2)}xe=Co(ae,le),u.settled&&!u.dirty&&!te&&(cancelAnimationFrame(F),Ai())}let gn=!1;function Co(w,V=!0){let{calm:Q}=u;Q||(u.clock+=w),he.calm=Q,he.clock=u.clock,he.dragging=$.dragging,he.hold=he.quiet=u.phase==="intro",he.seated=u.phase==="idle",f.step(w,he),Si(w);let ae=k.step(w,Q);if(ae>0&&$.inside&&u.phase!=="intro"&&D.t<0){let me=Nt(bt.tearFrom,bt.tearFull,ae);me>0&&$n(bt.tiltLock*me),ae>=bt.tearDust&&Zo(ft,me)}if(he.currentBlock=zt(f.current()),he.focusBlock=zt(u.focus),he.selectedBlock=zt(u.selected),he.heldBlock=we.value>oa&&y.block!==he.selectedBlock?y.block:-1,he.offerBlock=zt(h.offer),he.sillBlock=he.selectedBlock>=0?(he.selectedBlock+1)%r.blocks.length:-1,he.settling=null,x.step(w,he),he.beatBlock=x.block,he.beatLift=x.lift,p.step(w,he),!Q){for(let me of p.landed)sa(me,Math.min(1,Math.sqrt(p.fallen[me]/Y.selectLift)));x.landed>=0&&sa(x.landed,1)}ce.on=$.inside,ce.x=($.x-n.layout.width/2)/n.layout.ppu,ce.y=(n.layout.height/2-$.y)/n.layout.ppu,Me.copy(n.stageRot).transpose(),gt.calm=Q,gt.at=H.value,gt.roll=Math.abs(H.velocity),gt.still=y.open>0?y.block:-1,gt.sample=O.sample&&!O.ignited?O.sample:null,h.airborne&&!Q&&u.selected<0&&D.t<0&&T.breathe(ie.breath),D.t>=0&&T.release(),T.step(w,gt),zi(w);for(let me of T.contacts){let Ve=gt.sample!==null;c.contact(Ve?1:.35*T.force[me]),Ve&&Zo(pr(me),.5)}C.target=u.selected>=0?1:0,Q?C.snap(C.target):C.step(w),Ti(w),G.age+=w,Fi(),Pi(),Ri(),Ii(w);let le=fa(),ue=y.open===le.open&&y.block===le.block&&D.t<0&&!W&&we.resting;if(u.settled=u.phase!=="intro"&&!f.scrubbing&&!$.dragging&&ue&&_.resting&&H.resting&&k.resting&&T.resting&&h.resting&&S.resting&&C.resting&&p.resting&&x.resting&&G.age>bt.life&&!m.wobbling&&!(!Q&&(u.clock<a||g.bursting(u.clock))),gn)return!1;let be=!u.settled&&$i();return mr=be?0:mr+w,!be&&!u.dirty&&!(V&&!Q)?!1:(pn=Q||!be&&!$.dragging&&x.block<0&&mr>=Y.sharpAfter,ca(pn?uo.still:uo.moving),n.render(),u.renders++,xa(),E.keep(),u.dirty=hn,hn=!1,(pn?uo.rests:uo.asks)&&la.time(pn?uo.rested:uo.drawn),R||(R=!0,s.drawn()),!0)}function $i(){if(O.sample||u.phase==="intro"||h.airborne||x.swellAmp>0||D.t>=0||W||u.clock<a||m.wobbling||g.flying(u.clock)||!S.resting)return!0;for(let w=0;w<h.waves.length;w++)if(h.waves[w][2]>0)return!0;return xa(),E.changed()}function xa(){let{ppu:w}=n.layout,V=r.radius*w,Q=m.uniforms;E.begin();let ae=n.stageRot.elements,le=n.rig.quaternion,ue=n.rig.position;for(let be=0;be<9;be++)E.px(ae[be]*V);E.px(le.x*2*V),E.px(le.y*2*V),E.px(ue.x*w),E.px(ue.y*w),E.px(_.value*w),E.px(Rt.x*w),E.px(Rt.y*w),E.px(we.value*w),E.px(y.open*oe.doorHeight*w),E.px(y.block*1e3),E.px(u.selected*1e3),E.beams(p.now,w),E.beams(h.offset,w),E.beams(h.twist,2*w),E.lights(p.emphasis,.16),E.lights(h.heat,1),E.lights(dt,2),E.light(C.value*oe.dimSelected),E.light(Q.uExposure.value),E.light(G.scale*Math.exp(-G.age*bt.flashDecay)*bt.flashLantern),E.light(Math.exp(-G.age*bt.igniteRate)),E.light(Math.min(1,Math.abs(_.velocity)/Y.trailFullSpeed)*io.trailGain)}function zi(w){let V=n.stageRot.elements;for(let Q=0;Q<3;Q++)He.right[Q]=V[Q*3],He.up[Q]=V[Q*3+1],He.view[Q]=n.view[Q];He.calm=u.calm,He.free=u.phase==="idle"&&O.done&&D.t<0&&!$.dragging&&u.focusSource!=="rail"&&s.focusedIndex()<0,He.at=f.current(),He.pace=D.t>=0?3:1,He.hand=pe?jt($.x,$.y,pe):null,h.step(w,He);for(let Q of h.commits)p.trade(Array.from(Q,(ae,le)=>[zt(le),zt(ae)])),o.traded(Q),ve.still=!1;if(!u.calm){for(let Q of h.left)c.lift(Q,Xo(r.blocks[zt(Q)].center));for(let Q of h.struck)c.contact(1);for(let{station:Q,slam:ae}of h.landed)Zo(pr(zt(Q)),ae?1.6:.9),$n(ae?ie.slam:ie.jolt),ae&&c.ignite(),c.land(Q,Xo(r.blocks[zt(Q)].center))}dn+=((h.great?1:0)-dn)*(1-Math.exp(-w*(h.great?ie.hushRate:9))),!h.great&&dn<.002&&(dn=0),h.heard(),h.ticks(s.driftTick),S.step(w,n.view,n.stageRot)}function yo(w){cancelAnimationFrame(F),clearTimeout(j),Z=F=re=0,xe=J=!1,uo.rest(),t=w&&N&&!X&&!ee,t&&(F=requestAnimationFrame(vn))}let ya=()=>{Bt(),yo(!document.hidden),xr()};function xr(){clearTimeout(de),X&&!document.hidden&&!ee&&(de=setTimeout(()=>{X&&o.abandon()},en.restoreTimeout*1e3))}let wa=()=>{u.calm=q.matches,Bt()};return{mark:Bt,strike:$n,remade(){u.calm?M.renew():a=u.clock+Y.remadeFor,Bt()},blockAt:()=>zt(f.current()),grab(w,V,Q){return pe=w.P.slice(),w.mode===0&&h.seat(w.slot,pe),h.grab(w,jt(V,Q,pe))?(Bt(),!0):(pe=null,!1)},release(w,V){pe=null;let{ppu:Q}=n.layout,{right:ae,up:le}=He,ue=h.release([0,1,2].map(be=>(ae[be]*w-le[be]*V)/Q),He);return ue==="thrown"&&c.toss(Math.min(1,Math.hypot(w,V)/Q/ie.throwMost),0),Bt(),ue},trade(w){let V=!u.calm&&O.done&&D.t<0&&h.now(He,w);return Bt(),V},shuffle(w,V){let Q=w&&V&&!u.calm&&O.done&&D.t<0&&h.resting&&h.now(He);h.unasked(w,V&&!Q),Bt()},depart(){D.t=0,k.release(),Bt()},pause(){yo(!1),c.hush()},resume(){Bt(),yo(!document.hidden)},putAway(w){if(ee=w,w){clearTimeout(de),yo(!1),c.hush(),c.rest(!0);return}c.rest(!1),N&&Cn(),yo(!document.hidden),xr()},start(){N=!0,ia.observe(i),Cn(),document.addEventListener("visibilitychange",ya),q.addEventListener("change",wa);for(let w of ri)window.addEventListener(w,hr,{capture:!0,passive:!0});yo(!document.hidden)},contextLost(){X=!0,yo(!1),R=!1,s.drawn(!1),xr()},contextRestored(){X=!1,hn=!0,M.renew(),la.forget(),clearTimeout(de),Bt(),yo(!document.hidden)},loseContext:()=>n.loseContext(),restoreContext:()=>n.restoreContext(),stepPoint(w,V){let Q=r.blocks[r.stations[w].block];Ee[0]=Q.center[0],Ee[1]=Q.center[1],Ee[2]=Q.center[2],Ee[Q.tread]+=Q.half[Q.tread]+p.now[r.stations[w].block];let ae=r.stations[w].block*3;for(let le=0;le<3;le++)Ee[le]+=h.offset[ae+le];return n.project(Ee,V)},blockPoints(w=-1){w>=0&&n.setPose(w,0,0,0,0,0,null);let{ppu:V,width:Q,height:ae,restAngle:le}=n.layout,ue=n.stageRot.elements,be=le-r.thetaAt(w>=0?w:H.value),me=r.blocks.map((Be,Ce)=>n.project(w>=0?Be.center:Be.center.map((De,$e)=>De+h.offset[Ce*3+$e]),{x:0,y:0,bare:Be.step<0})),Ve=[0,1,2].map(Be=>Math.atan2(ue[Be*3],ue[Be*3+1])*180/Math.PI),Le={x:Q/2+n.base.x*V,y:ae/2-n.base.y*V,side:ai(r)*V,turn:(wt.wide.restAngle-r.thetaAt(0)-be)*180/Math.PI};return{at:me,half:V/2,turns:Ve,whole:Le,width:Q,height:ae}},facePoints(){let w=[];return r.blocks.forEach((V,Q)=>{for(let ae=0;ae<3;ae++){let le=V.center.slice();le[V.tread]+=p.now[Q],le[ae]+=V.half[ae],ae===V.tread&&V.step>=0&&(le[3-V.travel-V.tread]+=.42),w.push({block:Q,side:V.side,step:V.step,axis:ae,...n.project(le,{x:0,y:0})})}}),w},bench(w=90){let{gl:V}=n,Q=new Uint8Array(4),ae=()=>V.readPixels(0,0,1,1,V.RGBA,V.UNSIGNED_BYTE,Q);ae();let le=performance.now();for(let ue=0;ue<w;ue++)Co(1/60)||(n.render(),u.renders++);return ae(),(performance.now()-le)/w},drawn:()=>({...n.gpu.describe(n.draws),aside:n.gpu.describe(n.aside?.painted??[]).draws}),profile(w=8,{without:V=[]}={}){gn=!0;let Q=n.draws.filter(ae=>!V.some(le=>ae.name===le||ae.name.startsWith(`${le}:`)));return n.gpu.profile(Q,{camera:n.camera},w).finally(()=>{gn=!1,n.render()})},cost(w=6,V=5){let{gl:Q,gpu:ae}=n,le=new Uint8Array(4),ue=()=>Q.readPixels(0,0,1,1,Q.RGBA,Q.UNSIGNED_BYTE,le),be=Re=>{let at=Re.map(ht=>[ht,ht.visible]),{aside:kt}=n;Re.includes(M.draw)&&(n.aside=null);let Mt=0;ue();let st=performance.now();for(let ht=0;ht<w;ht++){let qe=performance.now();Co(1/60),u.renders++,Mt+=performance.now()-qe,at.forEach(([yt])=>{yt.visible=!1}),n.render(),at.forEach(([yt,At])=>{yt.visible=At})}return ue(),n.aside=kt,[(performance.now()-st)/w,Mt/w]},me=n.draws.filter(Re=>!m.draws.includes(Re)&&Re!==M.draw),Ve=[],Le=[],Be=[],Ce=[],De=Re=>Re.sort((at,kt)=>at-kt)[Re.length>>1];gn=!0,be([]);for(let Re=0;Re<V;Re++)Ve.push(be([])),Le.push(be(m.draws)[0]),Be.push(be([M.draw])[0]),Ce.push(be([M.draw,...m.draws,...me])[0]);gn=!1,n.render();let $e=De(Ve.map(Re=>Re[0]));return{ms:$e,blocks:$e-De(Le),air:$e-De(Be),bare:De(Ce),script:De(Ve.map(Re=>Re[1])),calls:ae.stats.calls,triangles:ae.stats.triangles,programs:ae.programs,dpr:n.layout.dpr}},sharpness(w){return uo.fix(w),ca(w),Cn(),n.layout.dpr},doorPin(w){return W=w?w.slice(0,3):null,Bt(),y.block>=0&&y.open>0},doorProbe(w,{probeDoor:V}){if(!(y.block>=0&&y.open===1)||D.t>=0)return{error:"no open door: present a work and let the slot open"};let{gl:Q}=n,{width:ae,height:le,dpr:ue}=n.layout,be=[...b.draws,S.draw,g.draw].map(Ce=>[Ce,Ce.visible]),me=m.uniforms,Ve=me.uLantern.value,Le=oe.doorHeight/2,Be=V({depth:We.depth,ho:Le,...w,block:y.block,station:r.blocks[y.block].station,dockError:vr()?(([Ce,De,$e])=>Math.hypot(Ce-Ae[0],De-Ae[1],$e-Ae[2]))(Mn(We,r.stations[r.blocks[y.block].station].anchor,[0,0,0])):NaN,light:Ae.slice(),drawnPx:n.worldToPx(Rt,{x:0,y:0}),lightPx:n.worldToPx(Ko(nn(We,Ae,[0,0,0]),new fe),{x:0,y:0}),view:[me.uDoorView.value.x,me.uDoorView.value.y,me.uDoorView.value.z],render(Ce,{bounce:De=!0,classify:$e=null}={}){be.forEach(([Tt])=>{Tt.visible=!1}),me.uLantern.value=0,da(1,Ce,1,1),De||(me.uDoorBounce.value=0),n.render();let[Re,at,kt]=ma(Le),Mt=Tt=>n.worldToPx(Tt,{x:0,y:0}),st=Mt(Re),ht=Mt(Re.clone().add(at)),qe=Mt(Re.clone().add(kt)),yt=st.x*ue,At=st.y*ue,qt=(ht.x-st.x)*ue,Se=(ht.y-st.y)*ue,Ot=(qe.x-st.x)*ue,Je=(qe.y-st.y)*ue,Wt=[yt,yt+qt,yt+Ot,yt+qt+Ot],ho=[At,At+Se,At+Je,At+Se+Je],wo=Math.max(0,Math.floor(Math.min(...Wt))),xn=Math.min(Math.round(ae*ue),Math.ceil(Math.max(...Wt))),St=Math.max(0,Math.floor(Math.min(...ho))),Mo=Math.min(Math.round(le*ue),Math.ceil(Math.max(...ho))),Dt=Math.max(1,xn-wo),ao=Math.max(1,Mo-St),Ie=new Uint8Array(Dt*ao*4);Q.readPixels(wo,Math.round(le*ue)-Mo,Dt,ao,Q.RGBA,Q.UNSIGNED_BYTE,Ie);let it=qt*Je-Se*Ot,so=Math.hypot(qt,Se),lt=2*Math.hypot(Ot,Je)/Math.abs(it),Xe=2*so/Math.abs(it),Jo=oe.doorWidth/2,No=(Tt,Gt)=>{let ko=wo+Gt+.5-yt,Ao=Mo-Tt-.5-At;return[(ko*Je-Ao*Ot)/it,(qt*Ao-Se*ko)/it]},bo=null;if($e){bo=new Int8Array(Dt*ao).fill(-1);for(let Tt=0;Tt<ao;Tt++)for(let Gt=0;Gt<Dt;Gt++){let[ko,Ao]=No(Tt,Gt);ko>0&&ko<1&&Ao>0&&Ao<1&&(bo[Tt*Dt+Gt]=$e(-Le+2*Le*ko,-Jo+2*Jo*Ao))}}let Nn=0,Ma=0,yr=0,ba=0,ka=0,Aa=0,Sa=0,Ta=0;for(let Tt=0;Tt<ao;Tt++)for(let Gt=0;Gt<Dt;Gt++){let[ko,Ao]=No(Tt,Gt);if(ko<lt||ko>1-lt||Ao<Xe||Ao>1-Xe)continue;let wr=(Tt*Dt+Gt)*4,_n=Ie[wr],Hn=Ie[wr+1],Bi=Ie[wr+2],Ea=_n!==Hn||Hn!==Bi;if(Nn++,ba+=_n,Ea&&Ma++,yr=Math.max(yr,_n-Hn),!bo)continue;let Qo=Tt*Dt+Gt;bo[Qo]===1&&(Sa++,_n>Hn||Ta++),Tt>0&&Gt>0&&Tt<ao-1&&Gt<Dt-1&&bo[Qo]===0&&bo[Qo-1]===0&&bo[Qo+1]===0&&bo[Qo-Dt]===0&&bo[Qo+Dt]===0&&(ka++,Ea&&Aa++)}return{pixels:Nn,chroma:Ma,maxRG:yr,meanR:Nn?ba/Nn:0,bounce:Ye.mean,blindPixels:ka,blindChroma:Aa,litPixels:Sa,litNeutral:Ta}}});return be.forEach(([Ce,De])=>{Ce.visible=De}),me.uLantern.value=Ve,Bt(),Be},skyLook(w,{skyPicture:V}){return Co(1/60),V({stage:n,monument:m,hide:[...b.draws,S.draw,g.draw]},w)},wholeLook(w,{wholePicture:V}){return Co(1/60),ha(!1,0),V({stage:n,monument:m,air:M.draw,hide:[...b.draws,S.draw,g.draw]},{across:ai(r),...w})},doorLook({pin:w,frames:V=1,points:Q=[]}={},{roseIn:ae}){if(!(y.block>=0&&y.open===1))return{error:"no open door: present a work and let the slot open"};w!==void 0&&(W=w?w.slice(0,3):null);for(let Ie=0;Ie<V;Ie++)Co(1/60);let{gl:le}=n,{width:ue,height:be,dpr:me}=n.layout,Ve=[...b.draws,S.draw,g.draw].map(Ie=>[Ie,Ie.visible]);Ve.forEach(([Ie])=>{Ie.visible=!1}),n.render();let Le=(y.block+1)%r.blocks.length,Be=Ie=>n.project(Ie,{x:0,y:0}),Ce=Le===0?l.carry:[0,0,0],De=1/0,$e=1/0,Re=-1/0,at=-1/0;for(let Ie of[y.block,Le]){let it=r.blocks[Ie],so=Ie===Le?Ce:[0,0,0];for(let Jt=0;Jt<8;Jt++){for(let Xe=0;Xe<3;Xe++)Ee[Xe]=it.center[Xe]+so[Xe]+(Jt>>Xe&1?1:-1)*it.half[Xe]+(Xe===it.tread?p.now[Ie]:0);let lt=Be(Ee);De=Math.min(De,lt.x),Re=Math.max(Re,lt.x),$e=Math.min($e,lt.y),at=Math.max(at,lt.y)}}let kt=Math.round(ue*me),Mt=Math.round(be*me),st=Math.max(0,Math.floor(De*me)),ht=Math.min(kt,Math.ceil(Re*me)),qe=Math.max(0,Math.floor($e*me)),yt=Math.min(Mt,Math.ceil(at*me)),At=Math.max(1,ht-st),qt=Math.max(1,yt-qe),Se=new Uint8Array(At*qt*4);le.readPixels(st,Mt-yt,At,qt,le.RGBA,le.UNSIGNED_BYTE,Se);let Ot=Ie=>{let it=Be(nn(We,Ie,Ee)),so=Math.round(it.x*me)-st,Jt=yt-1-Math.round(it.y*me);if(so<2||Jt<2||so>=At-2||Jt>=qt-2)return null;let lt=[0,0,0];for(let Xe=-2;Xe<=2;Xe++)for(let Jo=-2;Jo<=2;Jo++)for(let No=0;No<3;No++)lt[No]+=Se[((Jt+Xe)*At+so+Jo)*4+No];return lt.map(Xe=>Math.round(Xe/25))},Je=oe.doorHeight/2,Wt=oe.doorWidth/2,ho=r.blocks[Le],wo=Mn(We,ho.center.map((Ie,it)=>Ie+Ce[it]),[0,0,0])[1]+ho.half[We.y]+(ho.tread===We.y?p.now[Le]:0),xn=[[0,Je+.04,0],[0,(Math.max(wo,-.5)-Je)/2,0],[0,0,Wt+.08],[0,0,-Wt-.08]].map(Ot),St=Ot([-We.run/2,oe.doorDrop,0]),Mo=Array.from({length:12},(Ie,it)=>Ot([.04+it*.06,wo,0])),Dt=ae(Se,At,qt);Dt.worst.forEach(Ie=>{Ie[4]=(st+Ie[4])/me,Ie[5]=(yt-1-Ie[5])/me});let ao={...Dt,riser:xn,tread:St,spill:Mo,points:Q.map(Ot),inside:Ye.inside,light:Ae.slice(),frontTop:wo};return Ve.forEach(([Ie,it])=>{Ie.visible=it}),Bt(),ao},poolLook({frames:w=0,reach:V=280,rays:Q=120}={},{poolRays:ae}){for(let St=0;St<w;St++)Co(1/60);let{gl:le}=n,{width:ue,height:be,dpr:me,ppu:Ve}=n.layout,Le=m.uniforms,Be=n.worldToPx(Rt,{x:0,y:0}),Ce=Math.round(ue*me),De=Math.round(be*me),$e=Math.round(V*me)+6,Re=Math.max(0,Math.round(Be.x*me)-$e),at=Math.min(Ce,Math.round(Be.x*me)+$e),kt=Math.max(0,Math.round(Be.y*me)-$e),Mt=Math.min(De,Math.round(Be.y*me)+$e),st=at-Re,ht=Mt-kt,qe=()=>{n.render();let St=new Uint8Array(st*ht*4);return le.readPixels(Re,De-Mt,st,ht,le.RGBA,le.UNSIGNED_BYTE,St),St},yt=qe(),At=[...b.draws,S.draw,g.draw].map(St=>[St,St.visible]);At.forEach(([St])=>{St.visible=!1});let qt=qe(),Se=[Le.uLantern.value,Le.uDoorLight.value.w,Le.uDoorHold.value];Le.uLantern.value=0,Le.uDoorLight.value.w=0,Le.uDoorHold.value=0,m.setLights(Ke,new Float32Array(dt.length));let Ot=qe();[Le.uLantern.value,Le.uDoorLight.value.w,Le.uDoorHold.value]=Se,m.setLights(Ke,dt),At.forEach(([St,Mo])=>{St.visible=Mo});let Je=new fe,Wt=new fe,ho=on(y.open)*oe.doorHeight/2,wo=(St,Mo)=>{let Dt=(Re+St+.5)/me,ao=(kt+Mo+.5)/me,Ie=n.pick(Dt,ao,p.now,l,!0);if(Ie<0)return-1;n.sight(Dt,ao,!0,Je,Wt);let it=r.blocks[Ie],so=0,Jt=-1/0;for(let lt=0;lt<3;lt++){let Xe=(it.center[lt]+it.half[lt]+(lt===it.tread?p.now[Ie]:0)-Je.getComponent(lt))/Wt.getComponent(lt);Xe>Jt&&(Jt=Xe,so=lt)}if(Ie===y.block&&y.open>0&&so===it.travel){for(let Xe=0;Xe<3;Xe++)Ee[Xe]=Je.getComponent(Xe)+Jt*Wt.getComponent(Xe);let lt=Mn(We,Ee,P);if(Math.abs(lt[1])<=ho+.02&&Math.abs(lt[2])<=oe.doorWidth/2+.02)return r.blocks.length*3}return Ie*3+so},xn=ae({seen:yt,on:qt,off:Ot},st,ht,{cx:Be.x*me-Re,cy:Be.y*me-kt,reach:$e-6,rays:Q,faceAt:wo,trim:Math.ceil(3*oe.wearWidth*Ve*me)+2,bloom:b.bloomRadius*Ve*me});return Bt(),{...xn,light:[+Be.x.toFixed(1),+Be.y.toFixed(1)]}},snapshot:()=>({current:L[f.current()]?.id??null,selected:u.selected>=0?L[u.selected]?.id??null:null,focus:u.focus>=0?L[u.focus]?.id??null:null,phase:u.phase,position:f.position,stone:H.value,stations:r.stepCount,tilt:k.amount,settled:u.settled,renders:u.renders,context:X?"lost":"ok",order:L.map(w=>w.id),trade:{airborne:h.airborne,holding:h.holding,away:Array.from(h.aloft).map(w=>+w.toFixed(2))},idle:{lifting:x.block>=0?x.block:null,lift:x.lift,swell:x.swellAmp},door:{open:y.open,block:y.block,lit:Ye.mean,patch:Ye.share,inside:Ye.inside,px:y.block>=0?(({x:w,y:V})=>[w,V])(n.project(We.origin,{x:0,y:0})):null,light:y.block>=0?Ae.map(w=>+w.toFixed(4)):null,lean:we.value,departing:D.t>=0?D.t:null,left:D.left,leaves:D.leaves},lifts:Array.from(p.now),light:{x:Lt.x,y:Lt.y,power:b.uniforms.uPower.value,px:(({x:w,y:V})=>[w,V])(n.worldToPx(Rt,{}))},arrival:O.time,impact:{age:G.age,scale:G.scale}}),dispose(){yo(!1),ia.disconnect(),clearTimeout(de),document.removeEventListener("visibilitychange",ya),q.removeEventListener("change",wa);for(let w of ri)window.removeEventListener(w,hr,{capture:!0});m.dispose(),b.dispose(),S.dispose(),g.dispose(),M.dispose(),n.dispose()}}}function ii(e,o){let{tribar:i,seam:r,stage:l,voyage:n,tilt:m,splay:b,trade:g,lifts:M,idle:v,ui:f,state:k,works:T,flags:h}=e,{pointer:S,departure:p}=k,x=i.stepCount,s=-1e9,c=null,u=0,L={at:-1e9,x:0,y:0},I=-1e9,_=()=>k.phase==="intro"||p.t>=0||performance.now()-I<Fe.armDelay,H=()=>performance.now()-s>=Fe.armDelay;function O(){v.touch(),k.arrival.time<ke.duration&&(k.arrival.rate=ke.hurry)}function y(){p.gone&&document.visibilityState==="visible"&&(j(!1),I=performance.now())}function D(a,d=!1){a!==k.selected&&(k.selected=a,s=performance.now(),f.setSelected(a>=0&&T[a]?a:-1,d),f.cut(),o.mark())}function G(a=!1){k.selected<0||p.t>=0||(k.selected=-1,f.setSelected(-1,a),f.cut(),o.mark())}function $(){f.setCurrent(n.current(),k.calm),k.selected>=0&&n.current()!==k.selected&&D(n.current()),f.cut(),o.mark()}function q(a){jo(T,a),k.focus>=0&&k.focus<a.length&&(k.focus=a[k.focus]);let d=k.selected>=0&&a[k.selected]!==k.selected;k.selected>=0&&(k.selected=a[k.selected]),f.reorder(a),d&&n.goTo(k.selected),o.mark()}function C(a){let d=f.focusedIndex()>=0;n.goTo(a),d&&f.anchors[n.current()]?.focus({preventScroll:!0})}function K(a){if(_())return;let d=f.focusedIndex();d>=0?C(n.wrap(d+a)):n.stepBy(a)}function U(a){_()||a<0||a>=x||n.goTo(a)}function Z(a,d=!1){return y(),O(),_()||a<0||a>=x?!1:(D(a,d),n.goTo(a),!0)}function F(a=!1){y(),O();let d=f.href();return!d||_()||!H()?!1:(p.href=d,p.byKeyboard=a,k.calm?R():o.depart(),!0)}function R(){if(!p.gone){if(p.gone=!0,p.left=p.href,p.leaves++,f.leaving(!0),clearTimeout(u),h.stay){u=setTimeout(j,400);return}try{sessionStorage.setItem("tribar:left",T[k.selected]?.id??""),sessionStorage.setItem("tribar:order",JSON.stringify(T.map(a=>a.id))),p.byKeyboard?sessionStorage.setItem("tribar:left-by","keyboard"):sessionStorage.removeItem("tribar:left-by")}catch{}location.assign(p.href),o.pause()}}function j(a=!0){if(clearTimeout(u),!(p.t<0&&!p.gone)){if(a)try{sessionStorage.removeItem("tribar:left"),sessionStorage.removeItem("tribar:left-by")}catch{}p.t=-1,p.href=null,p.gone=!1,f.leaving(!1),o.mark(),o.resume()}}function J(){y(),O(),!_()&&(G(!1),C(0))}function te(a,d){a===k.focus&&d===k.focusSource||(k.focus=a,k.focusSource=a<0?"":d,f.setFocus(a,d),f.cursor(a>=0&&d==="scene"?"pointer":""),(a<0||d!=="scene")&&f.setTag(-1),o.mark())}function re(a,d,A=!1){let z=l.pick(a,d,M.now,r),E=l.tilted||g.active;if(z<0&&E&&(z=l.pick(a,d,M.now,r,!0,g.offset)),z<0&&A&&E){e:for(let N of Fe.tornReach)for(let ee=0;ee<8;ee++)if(z=l.pick(a+N*Math.cos(ee*Math.PI/4),d+N*Math.sin(ee*Math.PI/4),M.now,r,!0,g.offset),z>=0)break e}return z>=0?i.blocks[z].station:-1}let t={any(){y(),O()},scrub(a,d){_()||n.scrub(a,d)},settle(a){S.dragging=!1,n.settle(a)},turnAt:a=>l.turnAt(a),step:K,home(){_()||C(0)},end(){_()||C(x-1)},hover(a,d,A,z,E,N){(A||z)&&v.stir(),S.x=a,S.y=d,S.inside=E!=="touch",S.dragging=N,!k.calm&&!_()&&(k.held||m.push(A,z,k.focusSource==="scene"),b.push(A,z))},leave(){S.inside=!1,k.focusSource==="scene"&&te(-1,"")},press(a,d){let A=_()?-1:re(a,d);return A>=0?g.bodyAt(A):null},grab(a,d,A){return!a||k.calm||_()||!o.grab(a,d,A)?!1:(S.x=d,S.y=A,S.dragging=k.held=!0,te(g.stationOf(a),"scene"),f.cursor("grabbing"),!0)},release(a,d){S.dragging=k.held=!1,o.release(a,d),f.cursor(k.focusSource==="scene"?"pointer":"")},tap(a,d,A,z,E=null){if(S.dragging=!1,_()){k.phase==="intro"&&(c=()=>t.tap(a,d,A,z));return}let N=performance.now();if(N-L.at<Fe.armDelay&&Math.hypot(a-L.x,d-L.y)<=2*Fe.tapSlop)return;L.at=N,L.x=a,L.y=d;let ee=E?g.stationOf(E):re(a,d,!0);if(ee<0)G(!1);else if(z)window.open(T[ee].href,"_blank","noopener");else if(ee!==k.selected)Z(ee);else{if(A==="touch"&&Math.abs(n.position-n.stone.value)>.25)return;F()}},enter(a){return a.target instanceof HTMLAnchorElement||a.target instanceof HTMLButtonElement?!1:k.phase==="intro"?!0:k.selected>=0?(F(!0),!0):Z(n.current(),!0)},escape(){G(!0)}};return{input:t,moved:$,traded:q,activate:Z,open:F,exit:J,travel:U,setFocus:te,pickStation:re,leave:R,returned:j,peek(a){k.peek!==a&&(k.peek=a,o.mark())},focus(a){a>=0&&(O(),_())||te(a,"rail")},ignited(){let a=c;c=null,a?.()}}}var li="tribar:shuffle";function ci(e,o){let i=!0;try{i=!e||localStorage.getItem(li)!=="off"}catch{}let r=()=>e?.setAttribute("aria-pressed",String(i));function l(){i=!i,r();try{localStorage.setItem(li,i?"on":"off")}catch{}o(i,!0)}return e?.addEventListener("click",l),r(),o(i,!1),{dispose(){e?.removeEventListener("click",l)}}}var ui="tribar:sound",fi=e=>Math.min(1,Math.max(0,e)),di=["pointerdown","keydown","touchend"],_t=[293.66,329.63,392,440,523.25,587.33,659.26,783.99];function hi(e){let o=!1,i=!1;try{o=!!e&&localStorage.getItem(ui)==="on"}catch{}let r=null,l=null,n=null,m=null,b=null,g=0,M=-1,v=-1,f=new Map,k=(F=0)=>{let R=r.createGain();return R.gain.value=F,R};function T(F,R,j=.7){let J=r.createBiquadFilter();return J.type=F,J.frequency.value=R,J.Q.value=j,J}function h(F,R=0){if(!R||!r.createStereoPanner)return F;let j=r.createStereoPanner();return j.pan.value=R,j.connect(F),j}let S=(...F)=>{for(let R=1;R<F.length;R++)F[R-1].connect(F[R]);return F[F.length-1]};function p(F,R){let j=r.createOscillator();return j.type=F,j.frequency.value=R,j.start(),j}function x(F,R,j,J=Te.follow){let te=f.get(F);te!==void 0&&Math.abs(te-R)<=j||(f.set(F,R),F.setTargetAtTime(R,r.currentTime,J))}function s(F,R,j,J,te){let re=k(0);return re.connect(F),re.gain.setValueAtTime(0,R),re.gain.linearRampToValueAtTime(j,R+J),re.gain.setTargetAtTime(0,R+J,te),re}let c=(F,R)=>F+R*6;function u(F,R,j,J,te,re="sine"){let t=r.createOscillator();return t.type=re,t.frequency.setValueAtTime(F,J),R!==F&&t.frequency.exponentialRampToValueAtTime(R,J+j),t.start(J),t.stop(J+te),t}function L(F,R,j=r.currentTime,J=0,te=Te.noteDecay){let re=h(l,J),t=Te.noteAttack,a=c(t,te),d=s(re,j,R,t,te);d.connect(n),u(F,F,0,j,a).connect(d),S(u(F*2,F*2,0,j,a),k(.18),d)}function I(F,R,j,J=70,te=38){S(u(J,te,j*1.5,R,c(.012,j)),s(l,R,F,.012,j))}function _(F,R,j,J,te,re=0){let t=r.createBufferSource();t.buffer=m,t.loop=!0;let a=T("lowpass",J,.9);a.frequency.setValueAtTime(J,R),a.frequency.exponentialRampToValueAtTime(te,R+j),S(t,a,s(h(l,re),R,F,j*.5,j*.4)),t.start(R,Math.random()*m.duration),t.stop(R+c(j*.5,j*.4))}function H(){let F=window.AudioContext||window.webkitAudioContext;if(!F)return!1;try{r=new F({latencyHint:"playback"})}catch{r=new F}m=r.createBuffer(1,r.sampleRate*2,r.sampleRate);let R=m.getChannelData(0);for(let N=0,ee=0;N<R.length;N++)ee=(ee+.02*(Math.random()*2-1))/1.02,R[N]=ee*3.5;l=k(0),l.connect(r.destination),n=k(Te.echo);let j=r.createDelay(1),J=k(Te.echoFeedback),te=T("lowpass",1800);S(n,j,te,J,j),j.delayTime.value=Te.echoTime,te.connect(l);let re=r.createBufferSource();re.buffer=m,re.loop=!0,re.start();let t=k(0),a=T("lowpass",120);S(re,a,t,l);let d=k(0),A=T("bandpass",500,.8);S(re,A,d,l);let z=k(0),E=T("lowpass",300);return p("sine",73.42).connect(E),S(p("triangle",110),k(.4),E),S(E,z,l),b={rumble:t,rumbleLow:a,air:d,airBand:A,drone:z,droneTone:E},!0}let O=()=>o&&!!r&&r.state==="running";function y(){return!o||i||!r&&!H()?Promise.resolve(!1):(clearTimeout(g),l.gain.setTargetAtTime(Te.master,r.currentTime,Te.fade),(r.state==="running"?Promise.resolve():r.resume()).then(O,()=>!1))}function D(){r&&(l.gain.setTargetAtTime(0,r.currentTime,Te.fade),clearTimeout(g),g=setTimeout(()=>{(!o||i)&&r.state==="running"&&r.suspend().catch(()=>{})},Te.fade*8e3))}function G(){o&&y().then(F=>{F&&q()})}let $=()=>di.forEach(F=>window.addEventListener(F,G,!0)),q=()=>di.forEach(F=>window.removeEventListener(F,G,!0));function C(){r&&(document.hidden?r.suspend().catch(()=>{}):o&&!i&&r.resume().catch(()=>{}))}function K(){e?.setAttribute("aria-pressed",o?"true":"false")}function U(){o=!o;try{localStorage.setItem(ui,o?"on":"off")}catch{}K(),o?y().then(F=>{F&&(q(),L(_t[0],Te.seat))}):D()}return e&&(K(),e.addEventListener("click",U),document.addEventListener("visibilitychange",C),o&&$()),{get live(){return O()},step(F){if(!O())return;let R=F.swell>0?Math.floor(F.swellHead):-1;if(R!==v&&R>=0&&v>=0){let re=(R%F.blocks+F.blocks)%F.blocks;L(_t[Math.round(re/F.blocks*(_t.length-1))],Te.swell*F.swell,r.currentTime,F.swellPan,Te.noteDecay*.6)}v=R;let j=r.currentTime;if(j-M<1/Te.updateHz)return;M=j;let J=fi(F.rumble),te=fi(F.light);x(b.rumble.gain,Te.rumble*J**1.3,.002),x(b.rumbleLow.frequency,90+90*J,4),x(b.air.gain,Te.air*te**1.5,.002),x(b.airBand.frequency,400+700*te,10),x(b.drone.gain,Te.drone*(1+te),.002,Te.droneFade),x(b.droneTone.frequency,260+500*te,8,Te.droneFade)},hush(){if(r)for(let F of[b.rumble,b.air,b.drone])F.gain.setTargetAtTime(0,r.currentTime,Te.follow),f.delete(F.gain)},rest(F){i=F,F?D():y()},thud(F){if(!O()||!(F>0))return;let R=r.currentTime;I(Te.thud*Math.min(1,F)**.7,R,.12+.25*F)},ignite(){if(!O())return;let F=r.currentTime+.05;for(let R of[_t[0],_t[3],_t[5]])L(R,Te.ignite,F,0,Te.noteDecay*1.6)},contact(F){!O()||!(F>0)||I(Te.contact*F,r.currentTime,.07,95,60)},seat(F){O()&&L(_t[(F%_t.length+_t.length)%_t.length],Te.seat)},lift(F,R=0){if(!O())return;let j=r.currentTime;_(Te.lift*1.6,j,.55,120,520,R),L(_t[F%_t.length]*2,Te.lift*.4,j+.42,R,Te.noteDecay*.8)},land(F,R=0){if(!O())return;let j=r.currentTime;I(Te.contact*1.3,j,.09,105,52),L(_t[F%_t.length],Te.land,j,R,Te.noteDecay*1.3)},toss(F,R=0){O()&&_(Te.lift*(1+2*F),r.currentTime,.4,700,160,R)},door(F,R,j=0){if(!O())return;let[J,te]=F?[140,380]:[380,140];_(Te.door,r.currentTime,Math.max(R,.12),J,te,j)},enter(F,R=0){if(!O())return;let j=r.currentTime;L(_t[5],Te.enter,j,R),L(_t[0],Te.enter,j+F*.6,R,Te.noteDecay*1.4),I(Te.thud*.5,j+F*.85,.15)},dispose(){q(),clearTimeout(g),e?.removeEventListener("click",U),document.removeEventListener("visibilitychange",C),r?.close().catch(()=>{}),r=null}}}function pi(e,o){if(!e||!o)return{dispose(){}};let i=()=>e.classList.contains("is-open");function r(g){e.classList.toggle("is-open",g),o.setAttribute("aria-expanded",String(g))}let l=()=>r(!i()),n=g=>{i()&&!e.contains(g.target)&&r(!1)},m=g=>{g.relatedTarget&&!e.contains(g.relatedTarget)&&r(!1)};function b(g){if(!i())return;let M={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[g.key];if(g.key==="Escape")r(!1),o.focus();else if(M&&e.contains(g.target)){let v=[...e.querySelectorAll("a")],f=v.indexOf(document.activeElement);v[f<0?M>0?0:v.length-1:(f+M+v.length)%v.length].focus()}else return;g.preventDefault(),g.stopPropagation()}return o.addEventListener("click",l),document.addEventListener("pointerdown",n,!0),e.addEventListener("focusout",m),document.addEventListener("keydown",b,!0),{dispose(){o.removeEventListener("click",l),document.removeEventListener("pointerdown",n,!0),e.removeEventListener("focusout",m),document.removeEventListener("keydown",b,!0),r(!1)}}}var Ql=3600*24*30;function mi(e,{at:o,calm:i,changed:r}){if(!e||!nt.choose)return{dispose(){}};let l=document.documentElement,n=e.querySelector("button"),m=[...e.querySelectorAll("a")],b=[...e.querySelectorAll(".bending__forms ul")],g=p=>b.find(x=>x.querySelector(`[data-form="${p}"]`))?.dataset.element??"all",M=()=>l.classList.contains("is-bending");function v(p){l.classList.toggle("is-bending",p),n.setAttribute("aria-expanded",String(p))}function f(p){let x=g(p);for(let c of m)(c.dataset.element?c.dataset.element===x:c.dataset.form===p)?c.setAttribute("aria-current","true"):c.removeAttribute("aria-current");for(let c of b)c.classList.toggle("is-on",c.dataset.element===x);n.replaceChildren(e.querySelector(`a[data-element="${x}"] svg`).cloneNode(!0)),l.dataset.bending=p,document.cookie=`bending=${p}; path=/; max-age=${p==="all"?0:Ql}; samesite=lax`;let s=new URL(location.href);if(s.searchParams.has("bending")){s.searchParams.set("bending",p);try{history.replaceState(history.state,"",s)}catch{}}nt.choose(p,{block:o(),calm:i()}),r()}let k=p=>{let x=p.target.closest("a");!x||p.metaKey||p.ctrlKey||p.shiftKey||p.altKey||(p.preventDefault(),f(x.dataset.form))},T=()=>v(!M()),h=p=>{M()&&!e.contains(p.target)&&v(!1)};function S(p){if(p.key==="Escape"&&M())v(!1),n.focus();else{let x={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[p.key],s=x&&e.contains(p.target)&&p.target.closest("ul");if(!s)return;let c=[...s.querySelectorAll("a")];c[(c.indexOf(p.target)+x+c.length)%c.length].focus()}p.preventDefault(),p.stopPropagation()}return e.addEventListener("click",k),n.addEventListener("click",T),document.addEventListener("pointerdown",h,!0),document.addEventListener("keydown",S,!0),{dispose(){e.removeEventListener("click",k),n.removeEventListener("click",T),document.removeEventListener("pointerdown",h,!0),document.removeEventListener("keydown",S,!0),v(!1)}}}var fr=document.documentElement,vi=matchMedia("(prefers-reduced-motion: reduce)"),ra,xi=new Promise(e=>{ra=e}),ye=null,zo=Ws({person:ja,works:Yt,scaled:kn.scaled,onFocus:e=>ye?.intents.focus(e),onActivate:(e,o)=>ye?.intents.activate(e,o),onTravel:e=>ye?.intents.travel(e),onOpen:e=>ye?.intents.open(e),onPeek:e=>ye?.intents.peek(e),onHome:()=>ye?.intents.exit()}),fn=e=>Yt.findIndex(o=>o.id===e),ec=Yt.map(e=>e.id),Fo=-1,yi=!1;try{Fo=fn(sessionStorage.getItem("tribar:left")),yi=Fo>=0&&sessionStorage.getItem("tribar:left-by")==="keyboard",sessionStorage.removeItem("tribar:left"),sessionStorage.removeItem("tribar:left-by")}catch{}if(Fo>=0)try{let e=JSON.parse(sessionStorage.getItem("tribar:order")||"[]"),o=Yt.map(i=>e.indexOf(i.id));if(e.length===Yt.length&&new Set(o).size===o.length&&!o.includes(-1)&&o.some((i,r)=>i!==r)){let i=Yt[Fo];jo(Yt,o),zo.reorder(o),Fo=Yt.indexOf(i)}}catch{}try{sessionStorage.removeItem("tribar:order")}catch{}var wi="";try{wi=decodeURIComponent(location.hash.slice(1))}catch{}var Mi=performance.getEntriesByType?.("navigation")?.[0]?.type==="back_forward",gi=Mi&&history.state&&typeof history.state=="object"?fn(history.state.presented):-1,cr=Math.max(0,Fo>=0?Fo:fn(wi)),na=Fo>=0?Fo:gi===cr?gi:-1;function ur(){let e=ye;ye=null,e?.dispose(),Mr(null),fr.classList.remove("two-views","gl","is-live","is-tall","is-low","is-close","is-snug","is-drawn","is-leaving"),zo.reveal(),ra(!0)}function bi(){window.__retry?window.__retry(ur):ur()}function tc(e,o){fr.classList.add("gl"),zo.withhold(!wn);let i=Za(Yt.length),r=vi.matches,l=Js({calm:r,skipArrival:kn.skipIntro||r||wn||na>=0||Mi,arrivalDuration:ke.duration}),n=ps(e,o,i,{onContextLost:()=>x.contextLost(),onContextRestored:()=>x.contextRestored()}),m=ms(i,Yt),b=Os();n.ahead(...b.painted);let g=nt.body?Ts(i,m,null,n.ahead):ys(i,m),M=Ls(),v=Ps();n.add(b.draw,v.draw,...M.draws),n.addToRig(...g.draws),n.aside=b;let f=Ja(i),k=Hs(i,f),T=Xs(i,k);g.echo!==!1&&n.addToRig(T.draw),n.flights=k;let h=js(i,()=>s.moved(),cr),S=hi(document.getElementById("sound")),p={canvas:e,tribar:i,seam:ns(i),stage:n,monument:g,lantern:M,dust:v,backdrop:b,voyage:h,ui:zo,sound:S,state:l,works:Yt,flags:kn,intro:Vs(i),tilt:Ys(),splay:f,trade:k,echo:T,lifts:Ks(i),idle:Zs(i)},x=si(p,{pickStation:(H,O)=>s.pickStation(H,O),setFocus:(H,O)=>s.setFocus(H,O),leave:()=>s.leave(),traded:H=>s.traded(H),ready:()=>{ra(!0),s.ignited()},abandon:bi}),s=ii(p,x),c=ci(document.getElementById("shuffle"),x.shuffle),u=pi(document.getElementById("themes"),document.getElementById("themes-button")),L=mi(document.getElementById("bending"),{at:()=>x.blockAt(),calm:()=>vi.matches,changed:x.remade}),I=()=>{};zo.setCurrent(cr,!0);let _=H=>{H.persisted&&s.returned()};return window.addEventListener("pageshow",_),na>=0&&xi.then(()=>s.activate(na,yi)),{intents:s,frame:x,warm:()=>n.warm(en.warmLimit),start(){I=Xr(e,s.input,document.getElementById("caption")),x.start()},putAway(){I(),I=()=>{},s.setFocus(-1,""),x.putAway(!0)},bringBack(H){I=Xr(e,s.input,document.getElementById("caption")),x.putAway(!1),s.travel(H)},dispose(){I(),window.removeEventListener("pageshow",_),x.dispose(),S.dispose(),c.dispose(),u.dispose(),L.dispose()}}}function ki(e){if(ye===e){if(!fr.classList.contains("is-drawn")){requestAnimationFrame(()=>ki(e));return}Mr(e.frame.blockPoints())}}async function oc(){zo.setCurrent(cr,!0),wn&&await Ca();let e=document.getElementById("stage"),o=await hs(e);if(!o){ur();return}try{let i=ye=tc(e,o);await i.warm(),ye===i&&(i.start(),wn&&ki(i))}catch(i){console.error("the scene could not be built",i),bi()}}!kn.noGL&&Yt.length?oc():ur();function Cf(){ye?.putAway()}function Nf(e){if(!ye||!fr.classList.contains("is-live"))return null;let o=e===void 0?-1:Math.max(0,ec.indexOf(e));return{...ye.frame.blockPoints(o),station:o}}function _f(e){ye?.bringBack(fn(e))}var Rn=()=>import("./part-XU6DJQUE.js");window.__demo={ready:xi,goTo(e,{select:o=!0}={}){let i=fn(e);return i<0||!ye?!1:o?ye.intents.activate(i):(ye.intents.focus(i),!0)},open:()=>ye?ye.intents.open():!1,locate(e){let o=fn(e);return o<0?null:{step:ye?ye.frame.stepPoint(o,{x:0,y:0}):null,tick:zo.tickPoint(o)}},state:()=>({...ye?ye.frame.snapshot():{current:null,selected:null,focus:null,phase:"static",settled:!0,renders:0,context:"none"},markup:zo.adopted?"adopted":"built"}),trade:e=>ye?ye.frame.trade(e):!1,facePoints:()=>ye?ye.frame.facePoints():[],loseContext:()=>(ye?.frame.loseContext(),!!ye),restoreContext:()=>(ye?.frame.restoreContext(),!!ye),bench:e=>ye?ye.frame.bench(e):0,cost:(e,o)=>ye?ye.frame.cost(e,o):null,drawn:()=>ye?ye.frame.drawn():null,profile:(e,o)=>ye?ye.frame.profile(e,o):Promise.resolve(null),sharpness:e=>ye?ye.frame.sharpness(e):0,doorProbe:async e=>{let o=await Rn();return ye?ye.frame.doorProbe(e,o):{error:"no scene"}},doorPin:e=>ye?ye.frame.doorPin(e):!1,doorLook:async e=>{let o=await Rn();return ye?ye.frame.doorLook(e,o):{error:"no scene"}},skyLook:async e=>{let o=await Rn();return ye?ye.frame.skyLook(e,o):{error:"no scene"}},wholeLook:async e=>{let o=await Rn();return ye?ye.frame.wholeLook(e,o):{error:"no scene"}},poolLook:async e=>{let o=await Rn();return ye?ye.frame.poolLook(e,o):{error:"no scene"}}};export{Nf as blocks,_f as bringBack,Cf as putAway};
