import{b as tt,c as kt,d as st,e as ot,f as no}from"./part-YODDRM2D.js";import{A as Ve,B as to,a as Je,b as X,c as Ze,d as $t,e as Se,h as Ae,i as nt,j as et,l as rt,m as Jt,p as Zt,q as He,r as Yt,t as Xt,u as Qt,v as eo}from"./part-NMOBTRPY.js";import{b as oo,h as ao,v as zt}from"./part-QCGFJMPV.js";import{a as Me,b as Ot,d as H,e as ae}from"./part-DIMBRA3N.js";var Pe=[1/Math.sqrt(3),1/Math.sqrt(3),1/Math.sqrt(3)],pt=[1/Math.SQRT2,0,-1/Math.SQRT2],xt=[-1/Math.sqrt(6),2/Math.sqrt(6),-1/Math.sqrt(6)],Ct=[{a:0,t:2,b:1},{a:1,t:0,b:2},{a:2,t:1,b:0}],Ne=3,Re=48,_t=6,Ft=(e,r)=>[e[0]+r[0],e[1]+r[1],e[2]+r[2]],ro=(e,r)=>[e[0]-r[0],e[1]-r[1],e[2]-r[2]],at=(e,r)=>e[0]*r[0]+e[1]*r[1]+e[2]*r[2],dt=(e,r,a)=>[e[0]+(r[0]-e[0])*a,e[1]+(r[1]-e[1])*a,e[2]+(r[2]-e[2])*a],it=e=>[at(e,pt),at(e,xt)];function Mo(e){let r=Math.floor(e/Ne),a=e%Ne;return[0,1,2].map(l=>r+(l<a?1:0))}function Ao(e,r,a,l,o=Pe){let i=-1/0,d=1/0;for(let L=0;L<3;L++){let S=r[L]+l[L],z=e[L]-a[L];i=Math.max(i,(z-S)/o[L]),d=Math.min(d,(z+S)/o[L])}return i<=d?[i,d]:null}function ra(e,r,a,l=[0,0,0]){let o=Math.cos(e),i=Math.sin(e),d=-Math.sin(r)*Math.cos(a),L=Math.sin(a),S=Math.cos(r)*Math.cos(a);for(let z=0;z<3;z++)l[z]=d*(o*pt[z]-i*xt[z])+L*(i*pt[z]+o*xt[z])+S*Pe[z];return l}function sa(e,r,a=[0,0]){let l=Math.cos(r),o=Math.sin(r),i=0,d=0,L=0;for(let S=0;S<3;S++)i+=e[S]*(l*pt[S]-o*xt[S]),d+=e[S]*(o*pt[S]+l*xt[S]),L+=e[S]*Pe[S];return a[0]=Math.atan2(-i,L),a[1]=Math.asin(Math.max(-1,Math.min(1,d))),a}var so=Math.exp(-Math.PI*ae.tiltZeta/Math.sqrt(1-ae.tiltZeta*ae.tiltZeta)),$o=Math.hypot(ae.tiltMax,ae.tiltMax)*(1+so)/(1-so);function Dt(e,r=[0,0,0]){let{liftReach:a,sinkReach:l}=Me,o=[0,1,2].map(d=>e.center[d]+r[d]+(d===e.tread?(a-l)/2:0)),i=[0,1,2].map(d=>e.half[d]+(d===e.tread?(a+l)/2:0));return{center:o,half:i}}function ia(e){let{beam:r,span:a,rise:l}=Me,o=Math.max(e,Me.minSteps),i=Mo(o),d=c=>a-r+(i[(c+1)%Ne]-1)*l,L=[[0,0,0]];for(let c=0;c<Ne;c++){let{a:m,t:u,b:p}=Ct[c],N=L[c].slice();N[m]+=d(c)+r,N[u]+=-(i[c]-1)*l-r/2,N[p]+=r/2,L.push(N)}let S=ro(L[Ne],L[0]),z=(c,m,u,p)=>{let{a:N,t:D,b:G}=Ct[c%Ne],fe=c>=Ne?Ft(L[c%Ne],S):L[c].slice();return fe[N]+=m,fe[D]+=u,fe[G]+=p,fe},A=(c,m,u,p,N)=>{let D=z(c,m,p,-r/2),G=z(c,u,N,r/2);return{center:dt(D,G,.5),half:[(G[0]-D[0])/2,(G[1]-D[1])/2,(G[2]-D[2])/2]}},t=[],P=[];for(let c=0;c<Ne;c++){let{a:m,t:u}=Ct[c],p=d(c)/i[c],N=[0,0,0,0,0,0],D=N.slice();D[u]=2+c,D[3+m]=1,t.push({...A(c,-r,0,-r,0),side:c,step:-1,station:-1,travel:m,tread:u,joints:D});for(let G=0;G<i[c];G++){let fe=N.slice();fe[m]=1,fe[3+m]=G===i[c]-1?2+(c+1)%Ne:1;let V=P.length;P.push(t.length),t.push({...A(c,G*p,(G+1)*p,-G*l-r,-G*l),side:c,step:G,station:V<e?V:-1,travel:m,tread:u,joints:fe})}}let I=t.length,f=(c,m)=>{let u=c+m,p=[0,0,0];return u>=I&&(u-=I,p=S),u<0&&(u+=I,p=[-S[0],-S[1],-S[2]]),{index:u,shift:p}};t.forEach((c,m)=>{let u=f(m,-1),p=f(m,1);if(c.step>=0&&t[p.index].step<0){let N=f(p.index,1);p={index:N.index,shift:Ft(p.shift,N.shift)}}c.occluders=[u,p].map(N=>({...N,cross:t[N.index].side!==c.side}))});let h=P.map(c=>{let m=t[c],u=d(m.side)/i[m.side];return{block:c,anchor:z(m.side,(m.step+.5)*u,-m.step*l+Me.hover,0),tread:z(m.side,(m.step+.5)*u,-m.step*l,0)}}),x=[];for(let c=0;c<o;c++){let m=t[P[c]],u=t[P[(c+1)%o]],p=m.side,N=c===o-1,D=h[c].anchor,G=[],fe=-1;if(u.side===p&&!N){let pe=h[c+1].anchor;for(let Oe=0;Oe<=Re*_t;Oe++)G.push(dt(D,pe,Oe/(Re*_t)));fe=m.tread}else{let pe=d(p)/i[p],Oe=d((p+1)%Ne)/i[(p+1)%Ne],Ie=Math.min(pe/2,Me.cornerInset),ft=Math.min(Oe/2,Me.cornerInset),ut=-(i[p]-1)*l+Me.hover,vt=z(p,d(p)-Ie,ut,0),Ce=z(p+1,ft,Me.hover,0),St=z(p+1,Oe/2,Me.hover,0),Mt=z(p,d(p)+(r+Me.hover)*.72,ut,0),ht=z(p+1,-(r/2+Me.hover)*.72,Me.hover,0),At=[me=>dt(D,vt,me),me=>{let _e=1-me;return[0,1,2].map(ne=>_e*_e*_e*vt[ne]+3*_e*_e*me*Mt[ne]+3*_e*me*me*ht[ne]+me*me*me*Ce[ne])},me=>dt(Ce,St,me)],mt=Re*_t;At.forEach((me,_e)=>{for(let ne=_e?1:0;ne<=mt;ne++)G.push(me(ne/mt))})}let V=[0];for(let pe=1;pe<G.length;pe++){let Oe=it(G[pe-1]),Ie=it(G[pe]);V.push(V[pe-1]+Math.hypot(Ie[0]-Oe[0],Ie[1]-Oe[1]))}let he=[],$e=0;for(let pe=0;pe<=Re;pe++){let Oe=V[V.length-1]*pe/Re;for(;$e<V.length-2&&V[$e+1]<Oe;)$e++;let Ie=V[$e+1]-V[$e]||1;he.push(dt(G[$e],G[$e+1],(Oe-V[$e])/Ie))}x.push({points:he,hopAxis:fe,wraps:N,length:V[V.length-1]})}let v=t.filter(c=>c.step<0).map(c=>c.center),n=[0,1,2].map(c=>(v[0][c]+v[1][c]+v[2][c])/3),y=at(v[0],Pe)+at(S,Pe)/2;n=Ft(n,Pe.map(c=>c*(y-at(n,Pe))));let s=it(n),k=new Float32Array(o*Re+1),g=new Float32Array(o*Re+1),B=0;for(let c=0;c<o;c++)for(let m=0;m<Re+(c===o-1?1:0);m++){let u=it(x[c].points[m]),p=u[0]-s[0],N=u[1]-s[1],D=Math.atan2(N,p),G=c*Re+m;if(G>0){for(;D-B>Math.PI;)D-=2*Math.PI;for(;D-B<-Math.PI;)D+=2*Math.PI}k[G]=D,g[G]=Math.hypot(p,N),B=D}let q=k[k.length-1]-k[0],w=0;for(let c of t)for(let m=0;m<8;m++){let u=[0,1,2].map(N=>c.center[N]+c.half[N]*(m>>N&1?1:-1)),p=it(u);w=Math.max(w,Math.hypot(p[0]-s[0],p[1]-s[1]))}let $=1/0,F=0;for(let c=0;c<o;c++){let m=g[c*Re];$=Math.min($,m),F=Math.max(F,m)}let j=[];for(let c of t)for(let m=0;m<8;m++){let u=it([0,1,2].map(p=>c.center[p]+c.half[p]*(m>>p&1?1:-1)));j.push(u[0]-s[0],u[1]-s[1])}let b=0;for(let c=0;c<k.length;c++){let m=-Math.cos(k[c]),u=-Math.sin(k[c]),p=-1/0;for(let N=0;N<j.length;N+=2)p=Math.max(p,j[N]*m+j[N+1]*u);b=Math.max(b,g[c]+p)}let W=[0,0,0];function M(c,m=W,u){let p=(c%o+o)%o,N=Math.min(Math.floor(p),o-1),D=x[N],G=(p-N)*Re,fe=Math.min(Math.floor(G),Re-1),V=G-fe,he=D.points[fe],$e=D.points[fe+1];m[0]=he[0]+($e[0]-he[0])*V,m[1]=he[1]+($e[1]-he[1])*V,m[2]=he[2]+($e[2]-he[2])*V,D.hopAxis>=0&&(m[D.hopAxis]+=Me.hop*Math.sin(Math.PI*(p-N)));let pe=u===void 0?p-N>=.5:u===1;return D.wraps&&pe&&(m[0]-=S[0],m[1]-=S[1],m[2]-=S[2]),m}function O(c){let u=(c%o+o)%o-(o-1);if(u<0)return 0;let p=Math.min(1,Math.max(0,(u-.5)/ae.seamFade+.5));return p*p*(3-2*p)}let T=(c,m)=>u=>{let p=Math.floor(u/o),N=(u-p*o)*Re,D=Math.min(Math.floor(N),c.length-2);return c[D]+(c[D+1]-c[D])*(N-D)+p*m},C=Math.tan($o),_=(c,m)=>{let u=Math.abs(at(ro(m.center,c.center),Pe))+at(Ft(c.half,m.half),Pe);return Ao(c.center,c.half.map(p=>p+C*u),m.center,m.half)!==null},Y=[],re=[];t.forEach((c,m)=>{c.side===2&&c.step>=0?Y.push(m):c.side===0&&re.push(m)});let se=re.filter(c=>Y.some(m=>_(Dt(t[c]),Dt(t[m])))),oe=Y.filter(c=>re.some(m=>_(Dt(t[m]),Dt(t[c])))),te=[0,1,2].map(c=>{let m=t.filter(u=>u.side===c);return[0,1,2].map(u=>m.reduce((p,N)=>p+N.center[u],0)/m.length)});return{blocks:t,stations:h,stepCount:o,stationCount:e,counts:i,gap:S,pivot:n,radius:w,rhoMin:$,rhoMax:F,reach:b,pathAt:M,seamBlend:O,thetaAt:T(k,q),rhoAt:T(g,0),phantomSources:se,seamBlocks:oe,sideCentre:te}}var Tt=1e-5,Oo=Math.SQRT1_2;function zo(e){let{blocks:r}=e,a=r.length,l=r.map(z=>z.travel),o=r.map(z=>z.side),i=[0,0,0];o.forEach(z=>{i[z]++});let d=[0,1,2].map(z=>o.indexOf(z)),L=[0,0,0],S=[0,0,0];return{n:a,axis:l,side:o,perSide:i,place:r.map((z,A)=>i[o[A]]>1?(A-d[o[A]])/(i[o[A]]-1):0),level(z){S[0]=S[1]=S[2]=0;for(let t=0;t<a;t++)S[o[t]]+=z[t];let A=Math.max(S[0],S[1],S[2]);for(let t=0;t<a;t++)z[t]+=(A-S[o[t]])/i[o[t]];return A},lay(z,A){L[0]=L[1]=L[2]=0;for(let t=0;t<a;t++)A[t*3]=L[0],A[t*3+1]=L[1],A[t*3+2]=L[2],L[l[t]]+=z[t];return A},hold(z,A){let t=e.stepCount,P=(z%t+t)%t,I=Math.min(Math.floor(P),t-1),f=P-I,h=f*f*(3-2*f),x=e.stations[I].block*3,v=e.stations[(I+1)%t].block*3;for(let n=0;n<3;n++)L[n]=A[x+n]+(A[v+n]-A[x+n])*h;for(let n=0;n<a;n++)A[n*3]-=L[0],A[n*3+1]-=L[1],A[n*3+2]-=L[2];return A}}}function ko(e,r,a,l,o){let i=Math.hypot(e,r,a),d=i<1e-9?.5:Math.sin(i/2)/i;l[o]=e*d,l[o+1]=r*d,l[o+2]=a*d,l[o+3]=Math.cos(i/2)}function yt(e,r,a){let l=e[r],o=e[r+1],i=e[r+2],d=e[r+3];return a[0]=1-2*(o*o+i*i),a[1]=2*(l*o-d*i),a[2]=2*(l*i+d*o),a[3]=2*(l*o+d*i),a[4]=1-2*(l*l+i*i),a[5]=2*(o*i-d*l),a[6]=2*(l*i-d*o),a[7]=2*(o*i+d*l),a[8]=1-2*(l*l+o*o),a}var Lt=(e,r)=>{let a=Math.sin(e*127.1+r*311.7)*43758.5453;return a-Math.floor(a)};function ua(e){let r=zo(e),{n:a}=r,l=new Float64Array(a),o=new Float64Array(a),i=new Float64Array(a),d=new Float64Array(a),L=new Float64Array(a*3),S=new Float64Array(a*3),z=new Float32Array(a*3),A=Array.from({length:a},(n,y)=>ae.splayTurnOmega*(.8+.4*Lt(y,1))),t=Array.from({length:a},(n,y)=>[Lt(y,2)-.5,Lt(y,3)-.5,Lt(y,4)-.5]),P=0,I=1e3,f=!1,h=!0,x={chain:r,offset:new Float32Array(a*3),velocity:new Float32Array(a*3),twist:new Float32Array(a*4),gaps:new Float32Array(a),active:!1,contacts:[],force:new Float32Array(a),get resting(){return h},get shut(){return!x.active},get energy(){return P},push(n,y){I=0,P=Math.min(1,P+Math.hypot(n,y)*ae.splayGain)},breathe(n){P=Math.max(P,n),I=0},release(){P=0,I=1e3},step(n,y){if(x.contacts.length=0,y.calm)P=0,l.fill(0),o.fill(0),L.fill(0),S.fill(0),f=!1;else if(y.sample){for(let g=0;g<a;g++){let B=y.sample.gaps[g];l[g]>Tt&&B<=Tt&&(x.contacts.push(g),x.force[g]=1),l[g]=B,o[g]=0}L.set(y.sample.turn),S.fill(0)}else{I+=n;let g=Math.min(1,y.roll/ae.splayRollFull)*ae.splayRoll;P*=Math.exp(-n/ae.splayHold);let B=Math.max(I>ae.splayRest?0:P,g>.05?g:0),q=B>.02;if(q){for(let w=0;w<a;w++){let $=Math.max(y.near(w),y.near((w+1)%a));i[w]=ae.splayGap*B*(ae.splayFar+(1-ae.splayFar)*$)}r.level(i)}else if(f){for(let w=0;w<a;w++)d[w]=(1-r.place[w])*ae.splayCascade;P=0}f=q;for(let w=0;w<a;w++)if(q||(d[w]-=n),q||d[w]>0){let $=q?i[w]:l[w],F=ae.splayOmega,j=($-l[w])*F*F-2*ae.splayZeta*F*o[w];o[w]+=j*n,l[w]+=o[w]*n,l[w]<0&&(l[w]=0,o[w]=Math.max(0,o[w]))}else if(l[w]>0){if(o[w]>0&&(o[w]*=Math.exp(-n*30)),o[w]-=ae.splayPull*n,l[w]+=o[w]*n,l[w]<=0){let $=Math.min(1,-o[w]/Math.sqrt(2*ae.splayPull*ae.splayGap));$>.2&&(x.contacts.push(w),x.force[w]=$),l[w]=0,o[w]=0}}else o[w]=0;for(let w=0;w<a;w++){let $=Math.min(l[w],l[(w+a-1)%a],l[(w+1)%a],l[(w+a-2)%a])*ae.splayTurn;q?y.toward(w,v):v[0]=v[1]=v[2]=0;let F=A[w],j=0;for(let W=0;W<3;W++){let M=w*3+W,O=(v[W]+t[w][W]*ae.splayAskew)*$;S[M]+=((O-L[M])*F*F-2*ae.splayTurnZeta*F*S[M])*n,L[M]+=S[M]*n,j=Math.max(j,0)+L[M]*L[M]}j=Math.sqrt(j);let b=w===y.still?0:$;if(j>b)for(let W=0;W<3;W++)L[w*3+W]*=b/j,S[w*3+W]*=b/j}}let s=!1;for(let g=0;g<a;g++)(l[g]>Tt||Math.abs(o[g])>Tt)&&(s=!0);if(y.sample&&(s=!0),s||(l.fill(0),o.fill(0),L.fill(0),S.fill(0)),z.set(x.offset),r.lay(l,x.offset),r.hold(y.at,x.offset),y.sample)for(let g=0;g<a*3;g++)x.offset[g]+=y.sample.offset[g];for(let g=0;g<a;g++)ko(L[g*3],L[g*3+1],L[g*3+2],x.twist,g*4),x.gaps[g]=l[g];s||x.offset.fill(0);let k=s||x.active;for(let g=0;g<a*3;g++)x.velocity[g]=k&&n>0?(x.offset[g]-z[g])/n:0;return x.active=s,h=!s&&P<.02&&!f,h&&(P=0),x}},v=[0,0,0];for(let n=0;n<a;n++)x.twist[n*4+3]=1;return x.maxTurn=n=>Math.min(x.gaps[n],x.gaps[(n+a-1)%a])*oo(Oo,0,1),x}var Fo=1e-12,io=1e-12,ye=new Float64Array(3),Fe=[new Float64Array(3),new Float64Array(3),new Float64Array(3)];function lo(e,r,a,l,o,i,d,L=!1){let S=-1/0,z=1/0;for(let t=0;t<3;t++)Fe[t][0]=o[t],Fe[t][1]=o[3+t],Fe[t][2]=o[6+t];let A=L?3:15;for(let t=0;t<A;t++){if(t<3)ye[0]=t===0?1:0,ye[1]=t===1?1:0,ye[2]=t===2?1:0;else if(t<6){let s=Fe[t-3];ye[0]=s[0],ye[1]=s[1],ye[2]=s[2]}else{let s=Math.floor((t-6)/3),k=Fe[(t-6)%3];if(ye[0]=s===0?0:s===1?k[2]:-k[1],ye[1]=s===0?-k[2]:s===1?0:k[0],ye[2]=s===0?k[1]:s===1?-k[0]:0,ye[0]*ye[0]+ye[1]*ye[1]+ye[2]*ye[2]<io*io)continue}let P=ye[0],I=ye[1],f=ye[2],h=r[0]*Math.abs(P)+r[1]*Math.abs(I)+r[2]*Math.abs(f)+l[0]*Math.abs(P*Fe[0][0]+I*Fe[0][1]+f*Fe[0][2])+l[1]*Math.abs(P*Fe[1][0]+I*Fe[1][1]+f*Fe[1][2])+l[2]*Math.abs(P*Fe[2][0]+I*Fe[2][1]+f*Fe[2][2]),x=P*(a[0]-e[0])+I*(a[1]-e[1])+f*(a[2]-e[2]),v=P*i[0]+I*i[1]+f*i[2];if(Math.abs(v)<=Fo*Math.hypot(P,I,f)){if(Math.abs(x)>h){S=1/0,z=-1/0;break}continue}let n=(x-h)/v,y=(x+h)/v;if(v<0){let s=n;n=y,y=s}n>S&&(S=n),y<z&&(z=y)}return d[0]=S,d[1]=z,d}var Ue=new Float64Array(2);function qt(e,r,a){if(Math.abs(r)<1e-9)return Math.abs(e)<=a;let l=(-a-e)/r,o=(a-e)/r;if(l>o){let i=l;l=o,o=i}return l>Ue[0]&&(Ue[0]=l),o<Ue[1]&&(Ue[1]=o),!0}function co(e,r,a,l,o,i,d,L,S,z){return Ue[0]=-1/0,Ue[1]=1/0,!qt(e-d,l,z[0])||!qt(r-L,o,z[1])||!qt(a-S,i,z[2])?-1:Ue[1]>Math.max(Ue[0],1e-4)?Math.max(Ue[0],0):-1}var fo=(e,r)=>e<=r?r:2*r-e;function da(e){let{blocks:r,gap:a,phantomSources:l,seamBlocks:o,sideCentre:i}=e,d=Math.hypot(a[0],a[1],a[2]),L=new Float64Array([1,0,0,0,1,0,0,0,1]),S=[0,0,0],z=new Float32Array(r.length*3),A=r.length-1,t=new Float64Array(3),P=new Float64Array(3),I=new Float64Array(3),f=new Float64Array(2),h=new Float64Array(9),x=new Float64Array(3),v=new Float64Array(3),n=new Float64Array(3),y=new Float64Array(9),s=new Float64Array(9),k=new Float64Array(9),g=new Float64Array(9),B=new Float64Array(3),q=new Float64Array(3),w=new Float64Array(3),$={valid:!1,view:new Float64Array(3),lift:new Float64Array(r.length)},F=O=>{for(let T=0;T<l.length;T++)if(O[l[T]]!==$.lift[l[T]])return!1;for(let T=0;T<o.length;T++)if(O[o[T]]!==$.lift[o[T]])return!1;return!0};function j(O,T,C,_,Y,re){let se=re;for(let oe=0;oe<l.length;oe++){let te=l[oe],c=r[te];t[0]=c.center[0],t[1]=c.center[1],t[2]=c.center[2],t[c.tread]+=Y[te];for(let m=0;m<o.length;m++){let u=o[m],p=r[u];I[0]=p.center[0],I[1]=p.center[1],I[2]=p.center[2],I[p.tread]+=Y[u];for(let D=0;D<3;D++)P[D]=O[3*D]*I[0]+O[3*D+1]*I[1]+O[3*D+2]*I[2]+T[D];lo(t,c.half,P,p.half,O,C,f,_);let N=fo(f[0],f[1]);N>se&&(se=N)}}return se}function b(O,T,C,_,Y,re){let se=Y;for(let oe=0;oe<l.length;oe++){let te=l[oe],c=r[te];if(!(M.away[te]>0)){for(let m=0;m<3;m++)t[m]=c.center[m]+re.offset[te*3+m];t[c.tread]+=_[te],yt(re.twist,te*4,y);for(let m=0;m<3;m++)B[m]=y[m]*C[0]+y[3+m]*C[1]+y[6+m]*C[2];for(let m=0;m<o.length;m++){let u=o[m],p=r[u];if(M.away[u]>0)continue;for(let D=0;D<3;D++)I[D]=p.center[D]+re.offset[u*3+D];I[p.tread]+=_[u],yt(re.twist,u*4,s);for(let D=0;D<3;D++)q[D]=O[3*D]*I[0]+O[3*D+1]*I[1]+O[3*D+2]*I[2]+T[D]-t[D];for(let D=0;D<3;D++)for(let G=0;G<3;G++)g[3*D+G]=O[3*D]*s[G]+O[3*D+1]*s[3+G]+O[3*D+2]*s[6+G];for(let D=0;D<3;D++){P[D]=y[D]*q[0]+y[3+D]*q[1]+y[6+D]*q[2];for(let G=0;G<3;G++)k[3*D+G]=y[D]*g[G]+y[3+D]*g[3+G]+y[6+D]*g[6+G]}lo(w,c.half,P,p.half,k,B,f,!1);let N=fo(f[0],f[1]);N>se&&(se=N)}}}return se}function W(O,T,C,_,Y,re,se,oe,te,c){for(let m=0;m<l.length;m++){let u=l[m],p=r[u],N=oe[u],D=u*3;if(M.away[u]>0)continue;let G=co(T-c[D],C-c[D+1],_-c[D+2],Y,re,se,p.center[0]-Y*te+(p.tread===0?N:0),p.center[1]-re*te+(p.tread===1?N:0),p.center[2]-se*te+(p.tread===2?N:0),p.half);if(G>=0&&G<=O+1e-6)return!0}return!1}let M={phantoms:l,view:Pe.slice(),offset:d,restOffset:d,rot:L.slice(),origin:a.map(O=>-O),dir:Pe.slice(),carry:a.slice(),tear:0,away:new Float32Array(r.length),version:0,pick(O,T,C,_,Y,re,se,oe,te=z){let c=-1,m=1/0;for(let u=0;u<r.length;u++){let p=r[u],N=se[u],D=u*3;if(M.away[u]>0)continue;let G=co(O-te[D],T-te[D+1],C-te[D+2],_,Y,re,p.center[0]+(p.tread===0?N:0),p.center[1]+(p.tread===1?N:0),p.center[2]+(p.tread===2?N:0),p.half);G<0||G>=m||p.side===2&&p.step>=0&&W(G,O,T,C,_,Y,re,se,oe,te)||(c=u,m=G)}return c},solve(O,T,C,_=null){let Y=!!_&&_.active,re=!T&&!Y&&$.valid&&F(C);if(re&&O[0]===$.view[0]&&O[1]===$.view[1]&&O[2]===$.view[2])return M;M.version++,M.view[0]=O[0],M.view[1]=O[1],M.view[2]=O[2];let se=_?_.chain?.length?_.chain:_.offset:null,oe=a[0]*O[0]+a[1]*O[1]+a[2]*O[2];if(Y){for(let p=0;p<3;p++)n[p]=se[A*3+p]-se[p];let u=Math.max(n[2],Math.min(n[0],n[1]));oe+=n[0]*O[0]+n[1]*O[1]+u*O[2]}let te=!0;if(!T)h.set(L),x[0]=x[1]=x[2]=0,v[0]=O[0],v[1]=O[1],v[2]=O[2];else{let u=T.sideRot[0],p=T.sideRot[2],N=i[0],D=i[2],G=T.sideOff[0],fe=T.sideOff[2];for(let V=0;V<3;V++){for(let he=0;he<3;he++)h[3*V+he]=u[V]*p[he]+u[3+V]*p[3+he]+u[6+V]*p[6+he];n[V]=D[V]-(p[3*V]*D[0]+p[3*V+1]*D[1]+p[3*V+2]*D[2])+fe[V]-N[V]-G[V]}for(let V=0;V<3;V++)x[V]=u[V]*n[0]+u[3+V]*n[1]+u[6+V]*n[2]+N[V],v[V]=u[V]*O[0]+u[3+V]*O[1]+u[6+V]*O[2];te=!1}let c=Y?b(h,x,v,C,oe,_):j(h,x,v,te,C,oe);if(M.offset=c,T?M.restOffset=d:re||(M.restOffset=j(L,S,Pe,!0,C,d)),$.valid=!T&&!Y,$.valid){$.view[0]=O[0],$.view[1]=O[1],$.view[2]=O[2];for(let u=0;u<l.length;u++)$.lift[l[u]]=C[l[u]];for(let u=0;u<o.length;u++)$.lift[o[u]]=C[o[u]]}M.rot.set(h);for(let u=0;u<3;u++)M.dir[u]=v[u],M.origin[u]=x[u]-c*v[u],M.carry[u]=c*v[u]-x[u],n[u]=M.carry[u]-a[u],Y&&(n[u]+=se[u]-se[A*3+u]);let m=n[0]*O[0]+n[1]*O[1]+n[2]*O[2];return M.tear=Math.hypot(n[0]-m*O[0],n[1]-m*O[1],n[2]-m*O[2]),M}};return M}function ga(e,r){let a=e.blocks.map(S=>r[S.station]?.id??null),{data:l,width:o,height:i}=no(a),d=new et({data:l,width:o,height:i,format:"r8"}),L={uGlyphs:{value:d},uGlyphTurn:{value:0},...He.uniforms};return He.paint&&(L.uPaint={value:Do(e.blocks,a,l,o)}),{uniforms:L,dispose:()=>{d.dispose(),L.uPaint?.value.dispose()}}}function Do(e,r,a,l){let o=S=>(z,A)=>{let t=Math.floor((z/kt+.5)*tt),P=Math.floor((A/kt+.5)*tt);return t<0||P<0||t>=tt||P>=tt?st:(128-a[(Math.floor(S/ot)*tt+P)*l+S%ot*tt+t])*st/127},{data:i,width:d,height:L}=He.paint(e.map((S,z)=>({index:z,id:r[z],side:S.side,step:S.step,mark:o(z),half:[S.half[S.travel],S.half[S.tread],S.half[3-S.travel-S.tread]]})));return new et({data:i,width:d,height:L,format:"srgb8"})}var Rt=.72,wt=e=>`
uniform sampler2D uGlyphs;
uniform float uGlyphTurn;
float glyphFit(vec3 ext, vec3 travel) { return min(1.0, 2.0 * dot(ext, travel)); }
vec2 glyphPlace(vec3 box, vec3 travel, vec3 up) {
vec2 p = vec2(dot(box, travel), -dot(box, 1.0 - travel - up));
return mix(p, vec2(p.y, -p.x), uGlyphTurn);
}
float glyphAt(float block, vec2 place, float fit) {
const float FAR = ${(st*Rt/24).toFixed(5)};
vec2 q = place / (fit * ${(Rt*kt/24).toFixed(5)}) + 0.5;
if (q.x <= 0.01 || q.y <= 0.01 || q.x >= 0.99 || q.y >= 0.99) return FAR * fit;
float i = floor(block + 0.5);
q = (q + vec2(mod(i, ${ot.toFixed(1)}), floor(i / ${ot.toFixed(1)}))) / vec2(${ot.toFixed(1)}, ${Math.ceil(e/ot).toFixed(1)});
return (0.50196 - textureLod(uGlyphs, q, 0.0).r) * ${(255/127).toFixed(5)} * FAR * fit;
}
vec2 glyphSlope(float block, vec2 place, float fit) {
const float e = 0.014;
vec2 g = vec2(glyphAt(block, place + vec2(e, 0.0), fit) - glyphAt(block, place - vec2(e, 0.0), fit),
glyphAt(block, place + vec2(0.0, e), fit) - glyphAt(block, place - vec2(0.0, e), fit)) / (2.0 * e);
g = mix(g, vec2(-g.y, g.x), uGlyphTurn);
return vec2(g.x, -g.y);
}
`;var Pt=`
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
`;var Wt=e=>Math.abs(e)<1e-6?1e-6:e,lt=(H.doorHeight/2).toFixed(4),qe=(H.doorWidth/2).toFixed(4),Ye=ao.toFixed(4),uo=H.doorKeySoft.toFixed(4),gt=H.doorKnee.toFixed(3),vo=H.lanternWhite.map(e=>e.toFixed(4)).join(", "),To=`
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
`,ho=`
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
`,Lo=(e,r)=>`
#define COUNT ${r}
${To}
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
${ho}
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
`,Ro=({phantoms:e,count:r,pass:a})=>`
precision highp float;
uniform mat3 uPhR[${e}];
uniform vec4 uTwist[${r}];
uniform float uShut[${r}];
uniform float uGlow[${r}];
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
${ho}
${Pt}
${to("surface",Qt)}
${wt(r)}
${He.glsl.glyph?Ve("glsl.glyph",He.glsl.glyph):eo()}
${zt}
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
if (m <= ${gt}) return c;
return c * ((${gt} + (1.0 - ${gt}) * (1.0 - exp(-(m - ${gt}) / (1.0 - ${gt})))) / m);
}
float shut(float j) { return j < 1.5 ? j : j < 2.5 ? uCorner.x : j < 3.5 ? uCorner.y : uCorner.z; }
float wallShadow(vec3 p, vec3 n, vec3 oc, vec3 oh) {
float rise = dot(oc - p, n) + dot(oh, abs(n)) - ${H.aoBias.toFixed(4)};
if (rise <= 0.0) return 0.0;
vec3 gap = max(abs(p - oc) - oh, 0.0) * (1.0 - abs(n));
float d = length(gap) + ${H.aoBias.toFixed(4)};
return 0.5 * (1.0 - d / sqrt(d * d + rise * rise));
}
float keptBy(vec3 p, vec3 oc, vec3 oh) {
vec3 inv = 1.0 / uKeyDir, mid = (oc - p) * inv, wide = oh * abs(inv), lo = mid - wide, hi = mid + wide;
float t0 = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(hi.x, min(hi.y, hi.z));
return smoothstep(0.0, ${H.castSoft[0].toFixed(4)} + ${H.castSoft[1].toFixed(4)} * t0, t1 - t0);
}
void main() {
float flags = vMeta.y;
bool seam = mod(flags, 2.0) > 0.5;
bool isStep = flags > 1.5;
float blockIndex = vMeta.w;
if (seam) {
float f = phantomChord(vStruct - vBox + turned(uTwist[int(blockIndex + 0.5)], vBox));
bool hidden = f > -max(fwidth(f), 1.0e-5) && uLens <= 0.0;
${a==="stone"?"if (hidden) discard;":"if (!hidden) discard;"}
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
float key = pow(0.5 + 0.5 * dot(nM, uKeyDir), ${H.keyWrapPower.toFixed(2)});
if (dot(nS, uKeyDir) > 0.0) {
vec3 off = vStruct + nS * 0.012;
key *= 1.0 - ${H.cast.toFixed(3)} * (1.0 - (1.0 - vExtra.x * keptBy(off, vOccAC, vOccAH)) * (1.0 - vExtra.y * keptBy(off, vOccBC, vOccBH)));
}
float fill = pow(0.5 + 0.5 * dot(nM, uFillDir), ${H.fillWrapPower.toFixed(2)});
float top = pow(0.5 + 0.5 * N.y, 2.0);
float light = ${H.ambient.toFixed(3)} + ${H.key.toFixed(3)} * key + ${H.fill.toFixed(3)} * fill + ${H.topLight.toFixed(3)} * top;
float sA = wallShadow(vStruct, nS, vOccAC, vOccAH) * vExtra.x;
float sB = wallShadow(vStruct, nS, vOccBC, vOccBH) * vExtra.y;
float ao = 1.0 - ${H.aoStrength.toFixed(2)} * min(sA + sB, 0.62);
vec3 px = toEdge / max(fwidth(toEdge), 1.0e-6);
vec3 line = 1.0 - smoothstep(${(H.lineWidthPx-.5).toFixed(2)}, ${(H.lineWidthPx+.5).toFixed(2)}, px);
vec3 joint = mix(vJointNeg, vJointPos, step(0.0, vBox));
joint = vec3(shut(joint.x), shut(joint.y), shut(joint.z));
int self = int(blockIndex + 0.5);
joint *= mix(vec3(uShut[(self + ${r-1}) % ${r}]), vec3(uShut[self]), step(0.0, vBox));
if (isStep) {
float onTread = step(0.5, dot(nS, tread));
joint *= 1.0 - onTread * travel * step(0.0, vBox);
}
float jointLine = max(max(line.x * joint.x, line.y * joint.y), line.z * joint.z);
float bevelLine = max(max(line.x * (1.0 - joint.x), line.y * (1.0 - joint.y)), line.z * (1.0 - joint.z));
vec3 worn = exp(-toEdge / ${H.wearWidth.toFixed(3)}) * (1.0 - joint);
float wear = max(max(worn.x, worn.y), worn.z);
vec3 albedo = sf.albedo;
float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(vScreen - uFocus)));
float selected = 1.0 - min(abs(blockIndex - uSelected), 1.0);
float dim = 1.0 - ${H.dimSelected.toFixed(2)} * uDim * (1.0 - selected);
vec3 tone = albedo * light * ao;
tone *= 1.0 - ${H.jointDarken.toFixed(2)} * jointLine;
tone += (${H.bevelGain.toFixed(2)} * bevelLine + ${H.wearGain.toFixed(2)} * wear) * (0.2 + key) * albedo;
tone *= 1.0 + 0.16 * vExtra.z;
float along = 0.5 + 0.5 * dot(vBox, travel) / max(dot(vHalf, travel), 1.0e-4);
float crest = 0.0;
if (uSwell.y != 0.0) {
float behind = mod(blockIndex + along - uSwell.x + ${(r/2).toFixed(1)}, ${r.toFixed(1)}) - ${(r/2).toFixed(1)};
crest = uSwell.y * exp(-behind * behind / ${(ae.swellWidth*ae.swellWidth).toFixed(3)});
}
tone *= 1.0 + ${ae.swellGain.toFixed(2)} * crest * (${ae.swellFace.toFixed(2)} + 2.0 * bevelLine + 1.5 * wear);
vec3 V = vec3(0.0, 0.0, 1.0);
if (sf.gloss > 0.0) {
vec3 Lk = normalize(uRigRot * (uStageRot * uKeyDir));
tone += vec3(sf.gloss * ${H.key.toFixed(3)} * pow(max(dot(N, normalize(Lk + V)), 0.0), sf.shine) * ao);
}
tone *= mist * dim * uExposure;
vec3 toL = vLight - vStruct;
float d2 = dot(toL, toL);
float ahead = dot(nS, toL);
float fall = lanternFall(d2);
float facing = max(dot(nSb, toL), 0.0) * inversesqrt(max(d2, 1.0e-8)) * smoothstep(-${Ye}, ${Ye}, ahead);
float form = (1.0 - ${H.jointDarken.toFixed(2)} * jointLine) * (1.0 + ${H.lanternEdge.toFixed(2)} * max(bevelLine, wear));
vec3 lantern = uLantern * ${H.glowPower.toFixed(2)} * fall * facing * albedo * ao * form * uExposure;
if (sf.gloss > 0.0) {
vec3 Ll = normalize(uRigRot * (uStageRot * (uSideRot[side] * toL)));
lantern += vec3(sf.gloss * uLantern * ${H.glowPower.toFixed(2)} * fall * smoothstep(-${Ye}, ${Ye}, ahead) * pow(max(dot(N, normalize(Ll + V)), 0.0), sf.shine) * ao * uExposure);
}
float keyOn = 1.0 - smoothstep(0.4, 0.5, vOwn.x);
float redOn = smoothstep(0.5, 0.6, vOwn.x);
vec3 glow = shoulder(uAccent * (redOn * lantern)) + vec3(${vo}) * (keyOn * lantern);
tone *= keyOn + ${H.heldKeep.toFixed(3)} * (1.0 - keyOn);
float doorHo = ${lt} * uDoor.y;
if (abs(blockIndex - uDoor.z) < 0.5 && uDoor.y > 0.0 && dot(uDoorAxes * nS, vec3(0.0, 1.0, 0.0)) > 0.5) {
vec3 q = uDoorAxes * (vStruct + uDoorShift - uDoorO);
vec3 sight = doorSight(q, vec3(0.0, 1.0, 0.0), uDoorLight.xyz, doorHo, ${qe});
float through = doorCover(sight.x, sight.y);
float inCavity = 1.0 - smoothstep(-${Ye}, ${Ye}, cavityDistance(uDoorLight.xyz, uDoor.w, ${lt}, ${qe}));
float spill = step(1.0e-4, q.x) * (through * inCavity * sight.z + uDoorBounce * openingFactor(q, vec3(0.0, 1.0, 0.0), doorHo, ${qe}));
vec3 spilled = uDoorLight.w * ${H.glowPower.toFixed(2)} * spill * albedo * ao * uExposure;
glow += uAccent * (redOn * spilled) + vec3(${vo}) * (keyOn * spilled);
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
float away = abs(mod(blockIndex + along - uWave[i].x + ${(r/2).toFixed(1)}, ${r.toFixed(1)}) - ${(r/2).toFixed(1)}) - uWave[i].y;
wave += uWave[i].z * exp(-away * away / 0.5);
}
float aglow = vOwn.y + 0.85 * wave;
if (aglow > 0.004) {
float arris = min(min(toEdge.x, toEdge.y), toEdge.z);
float pxl = min(min(px.x, px.y), px.z);
float run = fract(along * 0.5 - uTime * 0.55 + vOwn.z * 0.37) - 0.5;
float lineOf = 1.0 - smoothstep(1.0, 2.4, pxl);
float inner = aglow * lineOf + ${H.heldKeep>0?"1.0":"0.5"} * (aglow * (0.62 * exp(-arris / 0.055) + 0.16 * exp(-arris / 0.2)) + vOwn.y * 0.3 * exp(-run * run / 0.0022));
float give = clamp(inner, 0.0, 1.0);
tone *= 1.0 - mix(smoothstep(0.0, 0.3, inner), give, ${H.heldKeep>0?"1.0":"0.0"});
glow = glow * (1.0 - give) + shoulder(uAccent * (inner * uExposure));
}
vec3 lin = tone + glow + sf.emit * dim * uExposure;
if (isStep && abs(blockIndex - uDoor.x) < 0.5 && uDoor.y > 0.0 && dot(nS, travel) > 0.5) {
vec3 q = uDoorAxes * (vStruct - uDoorO);
float depth = uDoor.w;
vec2 d = abs(q.yz) - vec2(doorHo, ${qe});
float edge = -max(d.x, d.y);
float door = clamp(edge / max(fwidth(edge), 1.0e-5) + 0.5, 0.0, 1.0);
vec3 dir = -uDoorView;
vec3 e = vec3(0.0, clamp(q.y, -${lt}, ${lt}), clamp(q.z, -${qe}, ${qe}));
vec3 safe = vec3(min(dir.x, -1.0e-4), abs(dir.y) < 1.0e-6 ? 1.0e-6 : dir.y, abs(dir.z) < 1.0e-6 ? 1.0e-6 : dir.z);
vec3 hits = (vec3(-depth, sign(safe.y) * ${lt}, sign(safe.z) * ${qe}) - e) / safe;
float t = min(hits.x, min(hits.y, hits.z));
vec3 p = e + t * safe;
vec3 n = hits.x <= min(hits.y, hits.z) ? vec3(1.0, 0.0, 0.0) : hits.y <= hits.z ? vec3(0.0, -sign(safe.y), 0.0) : vec3(0.0, 0.0, -sign(safe.z));
vec3 sight = doorSight(p, n, uDoorLight.xyz, doorHo, ${qe});
float through = doorCover(sight.x, sight.y);
float inCavity = 1.0 - smoothstep(-${Ye}, ${Ye}, cavityDistance(uDoorLight.xyz, depth, ${lt}, ${qe}));
float form = openingFactor(p, n, doorHo, ${qe});
float lit = max(through, inCavity) * sight.z + uDoorBounce * (1.0 - form);
vec3 wallAxis = vec3(1.0) - travel - tread;
vec3 rest = vRest - vBox + travel * (p.x + dot(vHalf, travel)) + tread * (p.y + dot(vHalf, tread) - ${H.doorDrop.toFixed(3)}) + wallAxis * p.z;
vec3 keyD = uDoorAxes * uKeyDir;
float keyIn = smoothstep(-${uo}, ${uo}, apertureAngle(p, keyD, doorHo, ${qe})) * pow(0.5 + 0.5 * dot(n, keyD), ${H.keyWrapPower.toFixed(2)}) * ${H.key.toFixed(3)};
float own = smoothstep(0.0, ${H.doorOwn.toFixed(4)}, lit * uDoorHold);
float neutral = (${H.doorAmbient.toFixed(4)} * form + keyIn) * (1.0 - own) * mist * dim;
vec3 nIn = n * uDoorAxes;
vec3 inner = surfaceAt(SurfaceIn(rest, vBox, vHalf, nIn, vec3(1.0e3), travel, tread, step(0.5, dot(nIn, tread)), dot(vHalf - vBox, tread), vOwn.z, 1.0, uTime, vToEye)).albedo
* (vec3(neutral) + uAccent * (uDoorLight.w * ${H.glowPower.toFixed(2)} * lit)) * uExposure;
lin = mix(lin, shoulder(inner), door);
}
vec3 color = toSRGB(lin);
color += grain(gl_FragCoord.xy, uTime, ${H.grainAmount.toFixed(4)});
gl_FragColor = vec4(color, cover);
}
`;function Da(e,r,a=null){let{blocks:l,gap:o,phantomSources:i,seamBlocks:d,sideCentre:L}=e,S=l.length,z=i.length,A=new Float64Array(9),t=Jt(),P=new Set(d);function I(n){let y={position:t.position,normal:t.normal},s=(O,T,C=!1)=>y[O]=new Ae(new Float32Array(n.length*T),T,{instanced:!0,dynamic:C}),k=s("aCenter",3),g=s("aHalf",3),B=[[s("aOccAC",3),s("aOccAH",3)],[s("aOccBC",3),s("aOccBH",3)]],q=s("aJointNeg",3),w=s("aJointPos",3),$=s("aMeta",4),F=s("aOcc",4),j=s("aDyn",4,!0),b=s("aLight",3,!0),W=s("aOwn",3,!0),M=new nt({attributes:y,index:t.index,instances:n.length});return n.forEach((O,T)=>{let C=l[O];k.setXYZ(T,...C.center),g.setXYZ(T,...C.half),C.occluders.forEach((_,Y)=>{let re=l[_.index];B[Y][0].setXYZ(T,...re.center),B[Y][1].setXYZ(T,...re.half),F.array[T*4+Y]=re.tread+(_.cross?10:0)+100*_.index+.01,F.array[T*4+2+Y]=Math.sign(_.shift[0]*o[0]+_.shift[1]*o[1]+_.shift[2]*o[2])}),q.setXYZ(T,C.joints[0],C.joints[1],C.joints[2]),w.setXYZ(T,C.joints[3],C.joints[4],C.joints[5]),$.setXYZW(T,C.side,(P.has(O)?1:0)+(C.step>=0?2:0),C.tread,O)}),{geometry:M,aDyn:j,aLight:b,aOwn:W,list:n}}let f=[I(a===null?l.map((n,y)=>y):[a]),I(a===null?d:[])],h={lifts:!1,splayed:!1,lift:new Float32Array(l.length),emphasis:new Float32Array(l.length),seam:-1,light:new Float32Array(l.length*3),own:new Float32Array(l.length*3)},x={...r.uniforms,uStageRot:{value:new Se},uPivot:{value:new X(...e.pivot)},uSideRot:{value:[new Se,new Se,new Se]},uSidePivot:{value:L.map(n=>new X(...n))},uSideOff:{value:[new X,new X,new X]},uPhC:{value:i.map(n=>new X(...l[n].center))},uPhH:{value:i.map(n=>new X(...l[n].half))},uPhR:{value:i.map(()=>new Se)},uSplay:{value:l.map(()=>new X)},uTwist:{value:l.map(()=>new Ze(0,0,0,1))},uShut:{value:new Float32Array(S).fill(1)},uGlow:{value:new Float32Array(S)},uForm:{value:l.map((n,y)=>new Ze(1,1,0,y))},uWave:{value:[0,1,2,3].map(()=>new X)},uLens:{value:0},uLensAt:{value:new Je},uSeamRot:{value:new Se},uSeamOrigin:{value:new X(-o[0],-o[1],-o[2])},uSeamDir:{value:new X(1,1,1).normalize()},uSeamCarry:{value:new X(...o)},uSeamDepth:{value:0},uKeyDir:{value:new X(...H.keyDir).normalize()},uFillDir:{value:new X(...H.fillDir).normalize()},uRigRot:{value:new Se},uLantern:{value:0},uAccent:{value:new X(...Ot.accentLinear)},uFocus:{value:new Je},uMist:{value:new X(1,2,H.mistFloor)},uTime:{value:0},uExposure:{value:1},uDim:{value:0},uSelected:{value:-1},uAssembled:{value:1},uSwell:{value:new Je(0,0)},uCorner:{value:new X(1,1,1)},uDoor:{value:new Ze(-1,0,-1,H.doorDepth)},uDoorO:{value:new X},uDoorAxes:{value:new Se},uDoorLight:{value:new Ze(0,10,0,0)},uDoorHold:{value:0},uDoorView:{value:new X(1,1,1).normalize()},uDoorShift:{value:new X},uDoorBounce:{value:0}};return{draws:["stone","behind"].map((n,y)=>new rt({name:n,order:0,uniforms:x,geometry:f[y].geometry,vertex:Lo(n,S),fragment:Ro({phantoms:z,count:S,pass:n}),coverage:!0})),uniforms:x,count:S,setDynamics(n,y,s,k,g,B,q=null){let w=!h.lifts;for(let b=0;b<l.length&&!w;b++)w=n[b]!==h.lift[b]||y[b]!==h.emphasis[b];let $=!1;if(k){for(let b=0;b<k.length&&!$;b++)$=k[b]!==0;for(let b=0;b<B.length&&!$;b++)$=b%4!==3&&B[b]!==0}if($||h.splayed)for(let b=0;b<l.length;b++)x.uSplay.value[b].fromArray(k,b*3),x.uTwist.value[b].fromArray(B,b*4);if(q){for(let b=0;b<l.length;b++)x.uForm.value[b].set(q.stretch[b],q.size[b],q.aloft[b],q.skin[b]+Math.min(q.heat[b],.99));for(let b=0;b<q.waves.length;b++)x.uWave.value[b].fromArray(q.waves[b])}if(w||$||h.splayed){h.lifts=!0,h.lift.set(n),h.emphasis.set(y);for(let b=0;b<f.length;b++){let{aDyn:W,list:M}=f[b];for(let O=0;O<M.length;O++){let T=M[O],C=l[T].occluders;W.setXYZW(O,n[T],n[C[0].index],n[C[1].index],y[T])}W.needsUpdate=!0}for(let b=0;b<z;b++){let W=i[b],M=l[W],O=n[W];x.uPhC.value[b].set(M.center[0]+(M.tread===0?O:0),M.center[1]+(M.tread===1?O:0),M.center[2]+(M.tread===2?O:0)),$?(x.uPhC.value[b].add(x.uSplay.value[W]),yt(B,W*4,A),x.uPhR.value[b].set(...A)):x.uPhR.value[b].identity();let T=x.uPhH.value[b].fromArray(M.half);q&&(T.multiplyScalar(q.size[W]),T.setComponent(M.travel,T.getComponent(M.travel)*q.stretch[W]))}}if(h.splayed=$,s.version===h.seam)return;h.seam=s.version;let F=s.rot;x.uSeamRot.value.set(F[0],F[1],F[2],F[3],F[4],F[5],F[6],F[7],F[8]),x.uSeamOrigin.value.fromArray(s.origin);let j=s.dir;x.uSeamDir.value.set(Wt(j[0]),Wt(j[1]),Wt(j[2])),x.uSeamCarry.value.fromArray(s.carry)},setLights(n,y){let s=!1;for(let k=0;k<n.length&&!s;k++)s=n[k]!==h.light[k]||y[k]!==h.own[k];if(s){h.light.set(n),h.own.set(y);for(let{aLight:k,aOwn:g,list:B}of f){for(let q=0;q<B.length;q++)for(let w=0;w<3;w++)k.array[q*3+w]=n[B[q]*3+w],g.array[q*3+w]=y[B[q]*3+w];k.needsUpdate=!0,g.needsUpdate=!0}}},dispose(){f.forEach(n=>n.geometry.dispose()),r.dispose()}}}var Xe=(()=>{try{return matchMedia("(pointer: coarse)").matches}catch{return!1}})();var ve=21,ct=12,Po=.006,mo=5,Eo=8e-4,po=.3,Io=9e4,Ht=.02,Bo=1/240,Ee=[-1,1,2],No=4e-4,Co=1e-4,_o=.012,qo=-.99,Wo=-.5,ce=e=>Number(e).toFixed(5);function jo(e,r,{half:a,step:l},o,i){let d=(f,h,x=.6)=>o?Math.max(Math.min(f,h),Math.round(f*x)):f,L=(f,h)=>Math.min(h,Math.max(1,Math.ceil(Math.PI/8/Math.acos(1-Math.min(No/f,1))))),S=[0,0,0,0],z=!1,A=(f,h,x)=>(e.position.push(f[0],f[1],f[2]),e.normal.push(h[0],h[1],h[2]),e.block.push(r),e.hold.push(x),e.part.push(S[0],S[1],S[2],S[3]),e.loose.push(z),e.block.length-1),t=(f,h,x,v)=>e.index.push(f,x,h,f,v,x),P=f=>{S=[0,1,2,3].map(h=>f.part&&f.part[h]||0),z=!1,I()},I=()=>e.patch.push(e.index.length);return{box({at:f,half:h,r:x=.02,seg:v=3,...n}){P(n),v=L(x,d(v,2));let y=o&&x<=_o&&Math.max(...h)<.4,s=y?[[-1,1],[1,1]]:[];if(y)x=0;else{for(let k=0;k<=v;k++)s.push([-1,k/v]);for(let k=v;k>=0;k--)s.push([1,k/v])}for(let k=0;k<6;k++){let g=k>>1,B=k&1?1:-1,q=(g+1)%3,w=(g+2)%3,$=e.block.length,F=s.length;I();for(let[j,b]of s)for(let[W,M]of s){let O=Math.tan((1-M)*Math.PI/4)*W,T=Math.tan((1-b)*Math.PI/4)*j,C=Math.hypot(1,O,T),_=[0,0,0],Y=[0,0,0];_[g]=B/C,_[q]=O/C,_[w]=T/C,Y[g]=f[g]+B*(h[g]-x)+x*_[g],Y[q]=f[q]+W*(h[q]-x)+x*_[q],Y[w]=f[w]+j*(h[w]-x)+x*_[w],A(Y,_,f[0]+Math.sign(_[0]||Y[0]-f[0])*h[0])}for(let j=0;j<F-1;j++)for(let b=0;b<F-1;b++){let W=$+j*F+b;B>0?t(W,W+1,W+F+1,W+F):t(W+1,W,W+F,W+F+1)}}},carve({half:f,field:h,r:x=.1,seg:v=4,grid:n=8,...y}){P(y),v=d(v,2),n=d(n,6);let s=[];for(let F=0;F<=v;F++)s.push([-1,F/v]);for(let F=1;F<n;F++)s.push([2*F/n-1,1]);for(let F=v;F>=0;F--)s.push([1,F/v]);let k=.001,g=s.length,B=[];for(let F=0;F<6;F++){let j=F>>1,b=F&1?1:-1,W=(j+1)%3,M=(j+2)%3;for(let[O,T]of s)for(let[C,_]of s){let Y=_===1?0:Math.tan((1-_)*Math.PI/4)*C,re=T===1?0:Math.tan((1-T)*Math.PI/4)*O,se=Math.hypot(1,Y,re),oe=[0,0,0],te=[0,0,0];oe[j]=b/se,oe[W]=Y/se,oe[M]=re/se,te[j]=b*(f[j]-x)+x*oe[j],te[W]=C*(f[W]-x)+x*oe[W],te[M]=O*(f[M]-x)+x*oe[M];let c=()=>{let m=h(te),u=[0,1,2].map(N=>{let D=te.slice();return D[N]+=k,h(D)-m}),p=Math.hypot(...u)||1;return u.map(N=>N/p)};for(let m=0;m<2;m++){let u=c(),p=h(te);for(let N=0;N<3;N++)te[N]-=u[N]*p}B.push([te,c()])}}let q=(F,j,b)=>B[(F*g+b)*g+j],w=(F,j,b)=>{let W=[0,1,2].map(T=>b[0][T]-F[0][T]),M=[0,1,2].map(T=>j[0][T]-F[0][T]),O=(W[0]*M[0]+W[1]*M[1]+W[2]*M[2])/(W[0]**2+W[1]**2+W[2]**2||1);return Math.hypot(...M.map((T,C)=>T-O*W[C]))<Co&&Math.hypot(...j[1].map((T,C)=>T-F[1][C]))<.002&&Math.hypot(...j[1].map((T,C)=>T-b[1][C]))<.002},$=[0,1,2].map(F=>{if(i)return s.map((b,W)=>W);let j=[0];for(let b=1;b<g-1;b++){let W=!1;for(let M=0;M<6&&!W;M++){let O=M>>1;if(O===F)continue;let T=(O+1)%3===F,C=j[j.length-1];for(let _=0;_<g&&!W;_++)W=T?!w(q(M,C,_),q(M,b,_),q(M,b+1,_)):!w(q(M,_,C),q(M,_,b),q(M,_,b+1))}W&&j.push(b)}return j.concat(g-1)});for(let F=0;F<6;F++){let j=F>>1,b=$[(j+1)%3],W=$[(j+2)%3],M=e.block.length,O=b.length;I();for(let T of W)for(let C of b){let[_,Y]=q(F,C,T);A(_,Y,_[0])}for(let T=0;T<W.length-1;T++)for(let C=0;C<O-1;C++){let _=M+T*O+C;F&1?t(_,_+1,_+O+1,_+O):t(_+1,_,_+O,_+O+1)}}},tenon({deep:f=.04,long:h=.09,r:x=.012,seg:v=1,...n}){let[y,s,k]=a,g=l<0,B=l>0?Me.rise:0;g?this.box({at:[0,-s,0],half:[y-f,h,k-f],r:x,seg:v,...n}):this.box({at:[-y,B/2,0],half:[Math.min(h,y*.6),s-B/2-f,k-f],r:x,seg:v,...n})},ball({seg:f=8,round:h=5,...x}){P(x),z=!0,f=d(f,6,.7),h=d(h,4);let v=e.block.length;for(let n=0;n<=h;n++)for(let y=0;y<=f;y++){let s=n/h*Math.PI,k=y/f*2*Math.PI,g=[Math.sin(s)*Math.cos(k),Math.cos(s),Math.sin(s)*Math.sin(k)];A(g,g,0)}for(let n=0;n<h;n++)for(let y=0;y<f;y++){let s=v+n*(f+1)+y;t(s,s+1,s+f+2,s+f+1)}},stud({at:f,radius:h,height:x,r:v=.02,seg:n=40,round:y=4,tip:s=h,...k}){P(k),n=d(n,12),y=d(y,2);let g=Math.atan2(h-s,x),B=[[h,0,Math.cos(g),Math.sin(g)]];for(let $=0;$<=y;$++){let F=g+$/y*(Math.PI/2-g);B.push([s-v+v*Math.cos(F),x-v+v*Math.sin(F),Math.cos(F),Math.sin(F)])}B.push([0,x,0,1]);let q=e.block.length;for(let $=0;$<=n;$++){let F=Math.cos($/n*2*Math.PI),j=Math.sin($/n*2*Math.PI);for(let[b,W,M,O]of B)A([f[0]+b*F,f[1]+W,f[2]+b*j],[M*F,O,M*j],f[0])}let w=B.length;for(let $=0;$<n;$++)for(let F=0;F<w-1;F++){let j=q+$*w+F;t(j,j+1,j+w+1,j+w)}}}}function Ho(e,r,a,l,o){let i={position:[],normal:[],block:[],hold:[],part:[],index:[],loose:[],patch:[],from:[]};e.blocks.forEach((v,n)=>{if(i.from.push(i.index.length),o!==null&&n!==o)return;let y=3-v.travel-v.tread,s={index:n,count:e.blocks.length,side:v.side,step:v.step,steps:e.counts[v.side],half:[v.half[v.travel],v.half[v.tread],v.half[y]],lite:a};r(jo(i,n,s,a,l),s)}),i.from.push(i.index.length);let d={position:new Ae(new Float32Array(i.position),3),normal:new Ae(new Float32Array(i.normal),3),aBlock:new Ae(new Float32Array(i.block),1),aHold:new Ae(new Float32Array(i.hold),1),aPart:new Ae(new Float32Array(i.part),4)},L=v=>{for(let n=0;n<3;n++){let y=i.index[v+n],s=y*3;if(l&&i.loose[y]||i.normal[s]+i.normal[s+1]+i.normal[s+2]>(l?qo:Wo))return!0}return!1},S=v=>v[0]+v[1]+v[2],z=v=>v.side===2&&v.step>=0?1:0,A=[...new Set(i.patch)],t=e.blocks.map((v,n)=>[z(v),-S(v.center),n]).sort((v,n)=>v[0]-n[0]||v[1]-n[1]).map(v=>v[2]),P=[];t.forEach((v,n)=>{P[v]=n});let I={from:[],list:[]},f={from:[],list:[]};for(let v of t){I.from.push(I.list.length),f.from.push(f.list.length);let n=i.from[v+1],y=A.filter(s=>s>=i.from[v]&&s<n).map((s,k,g)=>{let B=g[k+1]??n,q=0;for(let w=s;w<B;w++){let $=i.index[w]*3;q+=i.position[$]+i.position[$+1]+i.position[$+2]}return[q/(B-s),s,B]}).sort((s,k)=>k[0]-s[0]);for(let[,s,k]of y)for(let g=s;g<k;g+=3){let B=[i.index[g],i.index[g+1],i.index[g+2]];I.list.push(...B),L(g)&&f.list.push(...B)}}let[h,x]=[I,f].map(({from:v,list:n})=>({from:[...v,n.length],index:new Ae(new Uint32Array(n),1,{index:!0})}));return{make(){return new nt({attributes:d,index:h.index,ranges:[]})},dispose(){h.index.dispose(),x.index.dispose()},list(v,n,y=!1){let{from:s,index:k}=y?x:h;v.index=k,v.ranges=[];let g=n.map(B=>P[B]).sort((B,q)=>B-q);for(let B=0;B<g.length;){let q=B;for(;q+1<g.length&&g[q+1]===g[q]+1;)q++;v.ranges.push([s[g[B]],s[g[q]+1]-s[g[B]]]),B=q+1}}}}function Vo(e){let r=[],a=[],l=e+1;for(let d=0;d<6;d++){let L=d>>1,S=d&1?1:-1,z=(L+1)%3,A=(L+2)%3,t=r.length/3;for(let P=0;P<l;P++)for(let I=0;I<l;I++){let f=[0,0,0];f[L]=S,f[z]=Math.tan((2*I/e-1)*Math.PI/4),f[A]=Math.tan((2*P/e-1)*Math.PI/4),r.push(...f)}for(let P=0;P<e;P++)for(let I=0;I<e;I++){let f=t+P*l+I,h=[f,f+1,f+l+1,f+l];S>0?a.push(h[0],h[1],h[2],h[0],h[2],h[3]):a.push(h[0],h[2],h[1],h[0],h[3],h[2])}}let o=new Ae(new Float32Array(r),3),i=new Ae(new Uint16Array(a),1,{index:!0});return d=>new nt({attributes:{position:o,aBlock:new Ae(new Float32Array(d),1,{instanced:!0})},index:i,instances:d.length})}function Et(e,r){let a=e.attributes.aBlock,l=e.instances===r.length;for(let o=0;o<r.length;o++)a.array[o]!==r[o]&&(a.array[o]=r[o],l=!1);l||(e.instances=r.length,a.needsUpdate=!0)}var It=32,jt=null;function Uo(){return jt||(jt=Go()),new et({data:jt,width:It,height:It,depth:It,repeat:!0})}function Go(){let e=It,r=new Float32Array(e**3),a=7,l=()=>(a=a*1664525+1013904223>>>0,a/4294967296);for(let[d,L]of[[4,1],[8,.5]]){let S=Float32Array.from({length:d**3*3},()=>l()*2-1),z=e/d,A=new Uint8Array(e),t=new Uint8Array(e),P=new Float32Array(e),I=new Float32Array(e);for(let h=0;h<e;h++){let x=(h+.5)/z;A[h]=x,t[h]=(A[h]+1)%d;let v=P[h]=x-A[h];I[h]=v*v*v*(v*(v*6-15)+10)}let f=(h,x,v,n,y,s)=>{let k=(h+d*(x+d*v))*3;return S[k]*n+S[k+1]*y+S[k+2]*s};for(let h=0,x=0;h<e;h++)for(let v=0;v<e;v++)for(let n=0;n<e;n++,x++){let y=A[n],s=t[n],k=A[v],g=t[v],B=A[h],q=t[h],w=P[n],$=P[v],F=P[h],j=I[n],b=I[v],W=I[h],M=(Y,re,se,oe)=>{let te=f(y,Y,re,w,se,oe);return te+j*(f(s,Y,re,w-1,se,oe)-te)},O=M(k,B,$,F),T=M(k,q,$,F-1),C=O+b*(M(g,B,$-1,F)-O),_=T+b*(M(g,q,$-1,F-1)-T);r[x]+=L*(C+W*(_-C))}}let o=new Uint8Array(e**3*4),i=e-1;for(let d=0,L=0;d<e;d++)for(let S=0;S<e;S++)for(let z=0;z<e;z++)for(let A of[0,11,19,26]){let t=r[(z+A&i)+e*((S+A*5&i)+e*(d+A*3&i))];o[L++]=255*Math.min(1,Math.max(0,.5+.62*t))}return o}var Bt=(e,r)=>r?{...e.sheer,...e.sheer.lite}:e.sheer;function Ko({strands:e,steps:r,core:a=.14,volume:l}){let o=[],i=[],d=[-1,-a,a,1];if(l){for(let[z,A]of[[0,-1],[1,-1],[1,1],[0,1]])o.push(z,A,-1);i.push(0,1,2,0,2,3)}for(let z=0;z<e;z++)for(let A=0;A<=r;A++){let t=o.length/3;for(let P of d)o.push(A/r,P,z);if(A<r)for(let P=0;P<3;P++)i.push(t+P,t+P+1,t+P+5,t+P,t+P+5,t+P+4)}let L=new Ae(new Float32Array(o),3),S=new Ae(new Uint16Array(i),1,{index:!0});return z=>new nt({attributes:{position:L,aBlock:new Ae(new Float32Array(z),1,{instanced:!0,dynamic:!0})},index:S,instances:0,ranges:[[0,i.length]]})}var bt=(e,r,a)=>`
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D uBlocks;   // ${ve} texels a row, a row a block (src/body.js write)
uniform mat3 uStageRot;
uniform mat3 uRigRot;
uniform float uTime;
uniform vec3 uSeamShift;
uniform vec4 uDoor;
uniform vec3 uDoorO;
uniform mat3 uDoorAxes;
uniform float uLens;
uniform vec2 uLensAt;
const int COUNT = ${a};
${Pt}
${Yt}
${Xt}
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
${Ve("body.shape",r.shape)}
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
${[0,1,2,3,4].map(l=>l===2?"drops[2] = readDrop(i, own);":`if (heard[${l}]) heard[${l}] = readOther(drops[${l}], i + ${l-2}, own, dir, corner.w < 0.5);`).join(`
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
return max(min(${ce(r.merge??.3)}, 0.8 * shortest) * (1.0 - max(drops[a].away, drops[b].away)), 1.0e-3);
}
bool near(int k, vec3 p, float own) {
if (!heard[k]) return false;
vec3 off = max(abs(p - drops[k].at) - drops[k].bound, 0.0);
float most = max(own, 0.0) + ${ce((r.merge??.3)+.01)};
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
`,xo=`
centroid varying vec3 vP;
centroid varying vec3 vBox;
centroid varying vec3 vN;
varying vec3 vWorld;
flat varying int vBlock;
flat varying vec4 vPart;
`,yo=`
centroid varying vec3 vBox;
centroid varying vec3 vN;
varying vec3 vView;
varying vec3 vToLight;
varying vec4 vPlace;
varying vec4 vMelt;
flat varying vec4 vForm;
`,Vt=()=>`
vec4 W = modelMatrix * vec4(uStageRot * (own.xyz + vP - uPivot), 1.0);
vWorld = W.xyz;
float w = 1.0 - uLens * W.z;
vec4 c = projectionMatrix * viewMatrix * W;
vec4 p = projectionMatrix * viewMatrix * vec4(uLensAt, 0.0, 1.0);
gl_Position = vec4(p.xy * w + (c.xy - p.xy), c.z - p.z * (1.0 - w), w);
gl_Position.z += uRestated * projectionMatrix[2][2] * max(uSeamNear - texel(i, 10).z, 0.0) * w;
if (uRestated > 0.5 && uLens > ${Ht}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
`,Ut=e=>`
uniform vec2 uSwell;
vec3 toScreen(vec3 v) { return uRigRot * (uStageRot * v); }
vec3 fromScreen(vec3 v) { return (v * uRigRot) * uStageRot; }
float crestAt(float loop) {
if (uSwell.y == 0.0) return 0.0;
float behind = mod(loop - uSwell.x + ${ce(e/2)}, ${ce(e)}) - ${ce(e/2)};
return uSwell.y * exp(-behind * behind / ${ce(ae.swellWidth*ae.swellWidth)});
}
float waveAt(float loop) {
float s = 0.0;
if (max(max(uWave[0].z, uWave[1].z), max(uWave[2].z, uWave[3].z)) > 0.0) for (int i = 0; i < 4; i++) {
if (uWave[i].z <= 0.0) continue;
float away = abs(mod(loop - uWave[i].x + ${ce(e/2)}, ${ce(e)}) - ${ce(e/2)}) - uWave[i].y;
s += uWave[i].z * exp(-away * away / 0.5);
}
return s;
}
`,Gt=e=>e.notes?`uniform sampler2D uNotes;    // a row a body
  vec4 noteOf(float body, int k) { return texelFetch(uNotes, ivec2(k, int(body + 0.5)), 0); }`:"",Jo=(e,r)=>`
${bt(!1,e,r)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
attribute float aBlock;
attribute vec4 aPart;
attribute float aHold;
${xo}
${e.move?`${Gt(e)}
struct MoveIn { vec3 ext; vec3 rise; float block; float time; };
${Ve("body.move",e.move)}`:""}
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
${Vt()}
}
`,Zo=(e,r)=>`
${bt(!0,e,r)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
uniform vec2 uFocus;
uniform float uSelected;
${Ut(r)}
attribute float aBlock;
${yo}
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
for (int n = 1; seen && n <= ${mo+4}; n++) {
float a, b, f1 = fieldAt(probe, a, b);
if (asking == 0) {
float g = max(f1, 0.5 * (a - b - ${ce(Po)}));
if (abs(g) < ${ce(Eo)} || n == ${mo}) {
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
else if (asking == 3) { vN.z = f1 - here; vN = normalize(vN); asking = 4; probe = vP + vN * ${ce(po)}; }
else { open = clamp(f1 / ${ce(po)}, 0.0, 1.0); break; }
}
vBox = unturn(q, vP);
vec3 vWorld;
bool next = after <= before;
float blend = smoothstep(-1.0, 1.0, (mine - min(before, after)) / ${ce(e.mingle??.24)});
int j = next ? (i + 1) % COUNT : (i + COUNT - 1) % COUNT;
vec3 across = !next && i == 0 ? -uSeamShift : next && i == COUNT - 1 ? uSeamShift : vec3(0.0);
vec4 trade = texel(i, 10), theirs = texel(j, 10);
vToLight = mix(texel(i, 5).xyz, texel(j, 5).xyz + across, blend) - (own.xyz + vP);
float along = float(i) + 0.5 + 0.5 * dot(vBox, drops[2].s.travel) / max(dot(drops[2].s.ext, drops[2].s.travel), 1.0e-4);
vMelt = vec4(next ? blend : -blend, mix(texel(i, 4).w, texel(j, 4).w, blend),
mix(1.0 - min(abs(float(i) - uSelected), 1.0), 1.0 - min(abs(float(j) - uSelected), 1.0), blend), open);
vForm = vec4(drops[2].s.ext / drops[2].grow, float(i));
${Vt()}
vPlace = vec4(vWorld.xy - uFocus, mix(trade.y, theirs.y, blend) + 0.85 * waveAt(along), crestAt(along));
vView = fromScreen(vec3((uLensAt - vWorld.xy) * uLens, 1.0 - uLens * vWorld.z));
}
`,wo=`
varying vec2 vAlong;
varying vec3 vOwn;
varying vec4 vOne, vTwo;
varying vec2 vPlace;
flat varying vec4 vWhose;
`,go=e=>e.sheer.volume?`
flat varying vec4 vExt;
flat varying vec3 vRight, vRise;
`:"",Yo=(e,r,a)=>`
${a?"#define LITE 1":""}
#define STRANDS ${Bt(e,a).strands}.0
#define STEPS ${Bt(e,a).steps}.0
${bt(!1,e,r)}
uniform vec3 uPivot;
uniform float uSeamNear;
uniform float uRestated;
uniform vec2 uFocus;
uniform vec3 uKeyDir;
uniform float uSelected;
uniform float uLantern;
${Ut(r)}
attribute float aBlock;
${wo}${go(e)}
${Gt(e)}
${Ve("body.sheer.strand",e.sheer.strand)}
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
${Vt()}
vPlace = vWorld.xy - uFocus;
}
`,Xo=(e,r,a)=>`
${a?"#define LITE 1":""}
${bt(!1,e,r)}
uniform vec3 uAccent;
uniform vec3 uMist;
uniform float uExposure;
uniform float uDim;
uniform float uSelected;
${wo}${go(e)}
${wt(r)}
const float MARK_FAR = ${ce(st*Rt/24)};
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
${Ve("body.sheer.volume",e.sheer.volume)}`:""}
${Ve("body.sheer.look",e.sheer.look)}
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
float dim = 1.0 - ${ce(H.dimSelected)} * uDim * min(abs(vWhose.y - uSelected), 1.0);
vec3 light = min(toSRGB(c.rgb * mist * dim * uExposure), 1.0);
gl_FragColor = vec4(light, max(clamp(c.a, 0.0, 1.0) * min(uExposure, 1.0), max(light.r, max(light.g, light.b))));
}
`,Qo=`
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
`,ea=`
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
`,ta=(e,r,a,l)=>`
${l?"#define LITE 1":""}
${bt(!1,r,a)}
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
${Ut(a)}
${e?yo+`
  #define SLOT int(vForm.w + 0.5)`:xo+`
  #define SLOT vBlock`}
${zt}
float lightFall(vec3 toLight) { return lanternFall(dot(toLight, toLight)); }
const float ROUND = ${ce(r.round??.02)};
${Ee.map((o,i)=>`vec4 near${i}, wide${i};   // where neighbour ${o>0?"+":""}${o} stands, how much it counts; its half extents, how much it can keep the key from this block`).join(`
  `)}
vec4 sunOwn, lampOwn, lampBy;
float sunlit = 1.0;
void standBeside() {
${Ee.map((o,i)=>`near${i} = texel(SLOT, ${ct+i*2}); wide${i} = texel(SLOT, ${ct+i*2+1});`).join(`
    `)}
sunOwn = texel(SLOT, ${ct+Ee.length*2}); lampOwn = texel(SLOT, ${ct+Ee.length*2+1}); lampBy = texel(SLOT, ${ct+Ee.length*2+2});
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
float rise = dot(oc - p, n) + dot(oh, abs(n)) - ${ce(H.aoBias)};
if (rise <= 0.0) return 0.0;
vec3 gap = max(abs(p - oc) - oh, 0.0) * (1.0 - abs(n));
float d = length(gap) + ${ce(H.aoBias)};
return 0.5 * (1.0 - d / sqrt(d * d + rise * rise));
}
vec2 shadeOf(vec3 box, vec3 n, vec4 near, vec3 ext) {
vec3 p = box - near.xyz;
float a = clamp(1.0 - skinOf(p + n * 0.022, ext) / 0.022, 0.0, 1.6), c = clamp(1.0 - skinOf(p + n * 0.085, ext) / 0.085, 0.0, 1.6);
return vec2(near.w * wallShadow(box, n, near.xyz, ext), 1.0 - near.w * min(0.36 * a + 0.30 * c, 0.94));
}
float neighbourShade(vec3 box, vec3 n) {
vec2 s = vec2(0.0, 1.0), one;
${Ee.map((o,i)=>`if (near${i}.w > 0.0) { one = shadeOf(box, n, near${i}, wide${i}.xyz); s = vec2(s.x + one.x, s.y * one.y); }`).join(`
    `)}
return 1.0 - (1.0 - min(s.x, 0.62)) * s.y;
}
float inWay(vec3 p, vec3 inv, vec3 ext, float most) {
vec3 h = ext - 0.29 * ROUND, mid = p * inv, w = h * abs(inv), lo = mid - w, hi = mid + w;
float t0 = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(min(hi.x, min(hi.y, hi.z)), most);
return smoothstep(0.0, ${ce(H.castSoft[0])} + ${ce(H.castSoft[1])} * t0, t1 - t0);
}
vec3 inverse_(vec3 dir) { return 1.0 / mix(dir, vec3(1.0e-4), vec3(lessThan(abs(dir), vec3(1.0e-4)))); }
float openTo(vec3 box, vec3 dir, float most, vec3 by) {
vec3 inv = inverse_(dir);
float open = 1.0;
${Ee.map((o,i)=>`if (by.${"xyz"[i]} > 0.0) open *= 1.0 - by.${"xyz"[i]} * inWay(near${i}.xyz - box, inv, wide${i}.xyz, most);`).join(`
    `)}
return open;
}
float openTo(vec3 box, vec3 dir, float most) { return openTo(box, dir, most, vec3(${Ee.map((o,i)=>`near${i}.w`).join(", ")})); }
float keyTone(vec3 n) {
float key = pow(0.5 + 0.5 * dot(n, uKeyDir), ${ce(H.keyWrapPower)});
float fill = pow(0.5 + 0.5 * dot(n, uFillDir), ${ce(H.fillWrapPower)});
return ${ce(H.ambient)} + ${ce(H.key)} * key * sunlit + ${ce(H.fill)} * fill;
}
float mirrorOpen(BodyIn b, vec3 n) { return openTo(b.box + b.nBox * 0.012, unturn(texel(SLOT, 1), reflect(-b.view, n)), 1.0e3); }
${Gt(r)}
${r.clear?`uniform sampler2D uAir;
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
${Ee.map((o,i)=>`if (near${i}.w > 0.0) { vec3 h = wide${i}.xyz, m = (near${i}.xyz - p) * inv, w = h * abs(inv), lo = m - w, hi = m + w; float t0 = max(lo.x, max(lo.y, lo.z)), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 > max(t0, 0.0) && t0 < off) { off = max(t0, 0.0); home = near${i}.w * smoothstep(0.0, 0.06, t1 - max(t0, 0.0)); n = -sign(d) * step(vec3(t0 - 1.0e-4), lo); slot = (SLOT + ${o} + COUNT) % COUNT; } }`).join(`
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
${wt(a)}
${Ve("body.look",r.look)}
${e?ea:Qo}
void main() {
BodyIn b = pointHere();
b.count = ${ce(a)}; b.power = uLantern; b.time = uTime;
int before = (SLOT + COUNT - 1) % COUNT;
b.joint = vec2(uGlow[before], uGlow[SLOT]);
b.door = abs(float(SLOT) - uDoor.x) < 0.5 ? uDoor.y : 0.0;
${e?"b.doorAt = vec3(0.0); if (uDoor.x > -0.5) ":""}b.doorAt = uDoorAxes * (b.rest + b.up * texel(SLOT, 0).w - uDoorO);
b.seen = 1.0;
${e?"":`standBeside();
vec3 off = b.box + b.nBox * 0.03;
vec3 sunBy = vec3(${Ee.map((o,i)=>`wide${i}.w`).join(", ")});
if (sunBy.x + sunBy.y + sunBy.z > 0.0) sunlit = mix(1.0, mix(${ce(1-H.cast)}, 1.0, openTo(off, sunOwn.xyz, 1.0e3, sunBy)), smoothstep(-0.35, 0.05, dot(b.nBox, sunOwn.xyz)));
if (lampBy.x + lampBy.y + lampBy.z > 0.0) {
vec3 lamp = lampOwn.xyz - b.box;
float far = length(lamp);
b.seen = openTo(off, lamp / max(far, 1.0e-3), max(far - 0.06, 0.0), lampBy.xyz);
}`}
b.doorView = uDoorView; b.doorDepth = uDoor.w; b.doorLight = uDoorLight;
Lit lit = lookAt(b);
float mist = mix(1.0, uMist.z, smoothstep(uMist.x, uMist.y, length(b.screen)));
float dim = 1.0 - ${ce(H.dimSelected)} * uDim * (1.0 - b.selected);
vec3 color = toSRGB((lit.tone * mist * dim + lit.glow) * uExposure);
color += grain(gl_FragCoord.xy, uTime, ${ce(H.grainAmount)});
gl_FragColor = vec4(color, 1.0);
}
`,oa={stretch:.02,stretchMost:.32,strike:.55,omega:17,zeta:.17,lag:.55,lagMost:.2,lagOmega:15,lagZeta:.2,ripple:.007,rippleMost:.03,rippleDecay:2.2,rippleSpeed:13};function aa(e,r){let a={...oa,...r},l=new Float32Array(e*3),o=new Float32Array(e*3),i=new Float32Array(e*3),d=new Float32Array(e*3),L=new Float32Array(e*3),S=new Float32Array(e*3).map((I,f)=>f%3?0:1),z=new Float32Array(e),A=new Float32Array(e),t=new Float32Array(e),P=(I,f)=>f*Math.tanh(I/f);return{grow:o,lag:d,ripple:z,phase:A,from:S,still(){for(let I of[l,o,i,d,L,z])I.fill(0)},step(I,f,h){let x=Math.max(1,Math.ceil(I/Bo)),v=I/x;t.fill(0);for(let y=0;y<e;y++){let s=y*3,k=Math.hypot(l[s],l[s+1],l[s+2]),g=Math.hypot(f[s],f[s+1],f[s+2]),B=[Math.abs(f[s]),Math.abs(f[s+1]),Math.abs(f[s+2])],q=(B[0]+B[1]+B[2])/3,w=Math.max(0,k-g);for(let $=0;$<3;$++){let F=f[s+$]-l[s+$];L[s+$]-=F*a.lag,k>.001&&(i[s+$]-=w*a.strike*((l[s+$]/k)**2-1/3)*1.5);let j=P((B[$]-q)*a.stretch,a.stretchMost);for(let b=0;b<x;b++)i[s+$]+=(-(o[s+$]-j)*a.omega*a.omega-2*a.zeta*a.omega*i[s+$])*v,o[s+$]+=i[s+$]*v,L[s+$]+=(-d[s+$]*a.lagOmega*a.lagOmega-2*a.lagZeta*a.lagOmega*L[s+$])*v,d[s+$]+=L[s+$]*v}if(w>.6&&w>k*.25){t[y]=w*a.ripple;for(let $=0;$<3;$++)S[s+$]=l[s+$]/k;A[y]=0}A[y]+=a.rippleSpeed*I;for(let $=0;$<3;$++)l[s+$]=f[s+$]}let n=Math.exp(-a.rippleDecay*I);for(let y=0;y<e;y++){let s=h[y],k=h[(y+e-1)%e],g=h[(y+1)%e],B=.45*Math.max(t[k],t[g]);B>t[s]&&B>z[s]&&(A[s]=0,S.set([t[g]>t[k]?1:-1,0,0],s*3)),z[s]=Math.min(a.rippleMost,z[s]*n+Math.max(t[s],B)),z[s]<1e-5&&(z[s]=0)}},most:{grow:.5,lag:a.lagMost},soft:P}}function qa(e,r,a=null,l=null){let o=He.body,i=o.kind==="soft",{blocks:d,gap:L,pivot:S,sideCentre:z}=e,A=d.length,t=new Float32Array(A*ve*4),P=new Float32Array(t.length).fill(NaN),I=new et({data:t,width:ve,height:A,format:"rgba32f",filter:"nearest"}),f=(R,E,U,J,Z,Q)=>{let ee=(R*ve+E)*4;t[ee]=U,t[ee+1]=J,t[ee+2]=Z,t[ee+3]=Q},h=d.map((R,E)=>R.step<0?0:(d[(E+1)%A].step<0?1:0)+(R.step===0?2:0));d.forEach((R,E)=>{f(E,0,...R.center,0),f(E,1,0,0,0,1),f(E,2,...R.center,R.side),f(E,3,...R.half,R.step>=0?1:0),f(E,4,R.travel,R.tread,0,0),f(E,5,0,1e3,0,0),f(E,6,0,0,0,h[E]),f(E,7,0,0,0,0),f(E,8,0,0,0,0),f(E,9,1,0,0,0),f(E,10,E,0,0,0),f(E,11,E,R.half[R.travel],1,0)});let x=()=>{for(let R=0;R<t.length;R++)if(t[R]!==P[R]){P.set(t),I.needsUpdate=!0;return}},v=new X,n=new $t,y=new X(...H.keyDir).normalize(),s=new X,k=new X,g=(R,E,U)=>{let J=Math.min(1,Math.max(0,(U-R)/(E-R)));return J*J*(3-2*J)},B=.012,q=o.seat??0,w=new Float32Array(A);function $(R){for(let E=0;E<A;E++){let U=E*ve*4,J=U+ct*4,Z=J+Ee.length*8,Q=Z+4,ee=Z+8;n.set(-t[U+4],-t[U+5],-t[U+6],t[U+7]),s.copy(y).applyQuaternion(n),k.set(t[U+20]-t[U],t[U+21]-t[U+1],t[U+22]-t[U+2]).applyQuaternion(n),t[Z]=s.x,t[Z+1]=s.y,t[Z+2]=s.z,t[Q]=k.x,t[Q+1]=k.y,t[Q+2]=k.z;let de=1-g(3,4.2,k.length()),Qe=1;Ee.forEach((ge,Ge)=>{let De=(E+ge+A)%A,je=De*ve*4,K=J+Ge*8,xe=E+ge<0?-1:E+ge>=A?1:0;v.set(t[je]-t[U]+xe*R.x,t[je+1]-t[U+1]+xe*R.y,t[je+2]-t[U+2]+xe*R.z).applyQuaternion(n);let ze=(ge===2&&d[E].side===d[De].side?0:1)*(1-t[U+43])*(1-t[je+43])*(1-w[De]),Le=ze,Be=ze,le=0,ue=-1/0;for(let be=0;be<3;be++){let ke=v.getComponent(be),ie=t[je+12+be]-q,we=t[U+12+be],Ke=s.getComponent(be),Nt=k.getComponent(be);t[K+be]=ke,t[K+4+be]=ie,(Ke>0?ke+ie<=-we+B:ke-ie>=we-B)&&(Le=0),(ke+ie<=Math.min(-we,Nt)+B||ke-ie>=Math.max(we,Nt)-B)&&(Be=0);let Kt=Math.abs(Nt-ke)-ie;ue=Math.max(ue,Kt),le+=Math.max(Kt,0)**2}Qe*=1-ze*(1-g(0,.09,le>0?Math.sqrt(le):ue)),t[K+3]=ze,t[K+7]=Le,t[ee+Ge]=Be*de});for(let ge=0;ge<Ee.length;ge++)t[ee+ge]*=Qe}}let F=o.notes?new et({data:new Float32Array(A*o.notes.count*4),width:o.notes.count,height:A,format:"rgba32f",filter:"nearest"}):null,j=NaN,b={lift:0,emphasis:0,aloft:0},W=R=>{if(!(!F||R===j&&!o.notes.changed?.())){j=R;for(let E=0;E<A;E++){let U=t[(E*ve+11)*4]*ve*4;b.lift=t[U+3],b.emphasis=t[U+19],b.aloft=t[U+43];for(let J=0;J<o.notes.count;J++)F.data.set(o.notes.at(E,J,R,b),(E*o.notes.count+J)*4)}F.needsUpdate=!0}},M={...r.uniforms,...Zt,uBlocks:{value:I},uNotes:{value:F},uStageRot:{value:new Se},uRigRot:{value:new Se},uPivot:{value:new X(...S)},uSeamShift:{value:new X(...L)},uSeamNear:{value:Math.hypot(...L)},uLens:{value:0},uLensAt:{value:new Je},uKeyDir:{value:new X(...H.keyDir).normalize()},uFillDir:{value:new X(...H.fillDir).normalize()},uLantern:{value:0},uAccent:{value:new X(...Ot.accentLinear)},uFocus:{value:new Je},uMist:{value:new X(1,2,H.mistFloor)},uTime:{value:0},uExposure:{value:1},uDim:{value:0},uSelected:{value:-1},uSwell:{value:new Je},uGlow:{value:new Float32Array(A)},uDoor:{value:new Ze(-1,0,-1,H.doorDepth)},uDoorO:{value:new X},uDoorAxes:{value:new Se},uWave:{value:[0,1,2,3].map(()=>new X)},uDoorLight:{value:new Ze(0,10,0,0)},uDoorView:{value:new X(1,1,1).normalize()},uSideRot:{value:[new Se,new Se,new Se]},uSideOff:{value:[new X,new X,new X]},uAssembled:{value:1},uCorner:{value:new X(1,1,1)},uSeamDepth:{value:0},uDoorHold:{value:0},uDoorShift:{value:new X},uDoorBounce:{value:0}},O=d.map((R,E)=>E),T=O.filter(R=>d[R].side===2&&d[R].step>=0),C=O.filter(R=>d[R].side===0),_=O.filter(R=>!T.includes(R));a!==null&&(_.splice(0,_.length,a),T.length=C.length=0);let Y=ta(i,o,A,Xe),re=(i?Zo:Jo)(o,A);l?.({name:"bodies",vertex:re,fragment:Y});let se,oe=null;if(i){let R=Math.round((o.detail??18)*(Xe?.7:1));se=Vo(Math.max(12,Math.min(R,Math.floor(Math.sqrt(Io/(A*6)))-1)))}else{let R=E=>d[E].center[0]+d[E].center[1]+d[E].center[2];for(let E of[_,T,C])E.sort((U,J)=>R(J)-R(U));oe=Ho(e,o.mesh,Xe,!!o.move,a),se=E=>{let U=oe.make();return oe.list(U,E),U}}let te={ref:1,test:"always",pass:"replace"},c={ref:1,test:"equal",pass:"keep",...i?{mask:0}:{}},m=[_,T,C],u=new Float32Array(A),p=[],N=(R,E)=>u[E]-u[R],D=R=>Math.hypot(t[(R*ve+3)*4],t[(R*ve+3)*4+1],t[(R*ve+3)*4+2])*1.35+.2;function G(R){for(let E=0;E<A;E++){let U=E*ve*4;u[E]=t[U]*R[0]+t[U+1]*R[1]+t[U+2]*R[2]}Et(fe[0].geometry,_.sort(N)),Et(fe[1].geometry,T.sort(N)),p.length=0;for(let E of C.sort(N))T.some(J=>{let Z=E*ve*4,Q=J*ve*4,ee=u[E]-u[J],de=D(E)+D(J);return(t[Z]-t[Q])**2+(t[Z+1]-t[Q+1])**2+(t[Z+2]-t[Q+2])**2-ee*ee<de*de})&&p.push(E);Et(fe[2].geometry,p)}let fe=[["bodies",!1,null],["bodies: near end",!1,te],["bodies: far start, restated",!0,c]].map(([R,E,U],J)=>new rt({name:R,order:J,uniforms:{...M,uRestated:{value:E?1:0}},geometry:se(m[J]),vertex:re,fragment:Y,stencil:U})),V=o.sheer?$e():null,he=V?[...fe,...V.draws]:fe;function $e(){let R=Ko(Bt(o,Xe)),E=Yo(o,A,Xe),U=Xo(o,A,Xe),J=o.sheer.volume?Uo():null,Z=(de,Qe,ge,Ge,De)=>({slots:ge,list:[],draw:new rt({name:de,order:Qe,geometry:R(Math.max(1,ge.length)),vertex:E,fragment:U,stencil:De,uniforms:{...M,uRestated:{value:Ge},...J?{uStir:{value:J}}:{}},depth:{test:!0,write:!1},blend:"over",twoSided:!0,visible:!1})}),Q=[Z("veils",3,_.concat(C.filter(de=>!_.includes(de))),0,null)];if(a!==null)return{parts:Q,hold:null,stir:J,draws:Q.map(de=>de.draw)};Q.push(Z("veils: near end",3.4,T,0,null),Z("veils: far start, restated",3.6,C,1,{...c,mask:0}));let ee=new rt({name:"veils: the far start in depth",order:3.2,geometry:se(C),vertex:re,fragment:"void main() { gl_FragColor = vec4(1.0); }",uniforms:{...M,uRestated:{value:1}},colour:!1,visible:!1});return{parts:Q,hold:ee,stir:J,draws:[...Q.map(de=>de.draw),ee]}}let pe="";function Oe(R){let E="";for(let Z=0;Z<A;Z++)w[Z]=o.sheer.of(Ce[Z],M.uTime.value),E+=w[Z]>=1?"1":"0";for(let Z=0;Z<A;Z++){let Q=Z*ve*4;u[Z]=t[Q]*R[0]+t[Q+1]*R[1]+t[Q+2]*R[2]}let U=M.uLens.value>Ht;for(let Z of V.parts){Z.list.length=0;for(let Q of Z.slots)w[Q]>0&&Z.list.push(Q);if(Z.list.sort((Q,ee)=>u[Q]-u[ee]),Z.draw.visible=Z.list.length>0,Z.draw.visible){Et(Z.draw.geometry,Z.list);let Q=Bt(o,Xe),ee=o.sheer.few?Math.max(...Z.list.map(de=>o.sheer.few(Ce[de],M.uTime.value)??Q.strands)):Q.strands;Z.draw.geometry.ranges[0][1]=(o.sheer.volume?6:0)+ee*Q.steps*18}}V.hold&&(V.hold.visible=V.parts[1].draw.visible&&!U,U&&(V.parts[2].draw.visible=!1));let J=E!==pe;return pe=E,J}let Ie=i?aa(A,o.motion):null,ft=new Float32Array(A*3),ut=new Float32Array(A*3),vt=new Float32Array(A*3),Ce=d.map((R,E)=>E),St=new Uint8Array(A),Mt=d.map(R=>[R.travel,R.tread,3-R.travel-R.tread]),ht=NaN,At=!0,mt=!1,me=0,_e=[0,0,0],ne=new X,We=new $t,bo=new $t,So=R=>{let E=R.elements;return E[0]===1&&E[4]===1&&E[8]===1};return{draws:he,uniforms:M,count:A,door:o.door,clear:R=>R>=0&&w[R]>.5,echo:o.echo!==!1,get wobbling(){return me>.005},setDynamics(R,E,U,J,Z,Q,ee=null){let de=Math.min(M.uTime.value-ht,ae.maxFrame),Qe=de>0&&!At,ge=!1;for(let K=0;K<3;K++)(!So(M.uSideRot.value[K])||M.uSideOff.value[K].lengthSq()>0)&&(ge=!0);let Ge=!1;for(let K=0;K<A;K++){let xe=d[K],Te=K*3,ze=Mt[K];for(let le=0;le<3;le++)ne.setComponent(le,xe.center[le]+(le===xe.tread?R[K]:0)+(J?J[Te+le]:0));if(Q?We.set(Q[K*4],Q[K*4+1],Q[K*4+2],Q[K*4+3]):We.identity(),ge){let le=z[xe.side],ue=M.uSideRot.value[xe.side];ne.set(ne.x-le[0],ne.y-le[1],ne.z-le[2]).applyMatrix3(ue).add(M.uSideOff.value[xe.side]),ne.x+=le[0],ne.y+=le[1],ne.z+=le[2],We.premultiply(bo.setFromMatrix3(ue))}f(K,0,ne.x,ne.y,ne.z,R[K]),f(K,1,We.x,We.y,We.z,We.w),t[(K*ve+4)*4+3]=E[K];let Le=ee?ee.depth[K]:0,Be=ee?ee.skin[K]:K;if(ee){let le=ee.size[K];for(let ue=0;ue<3;ue++)t[(K*ve+3)*4+ue]=xe.half[ue]*le*(ue===xe.travel?ee.stretch[K]:1);f(K,10,Be,ee.heat[K],Le,ee.aloft[K]),t[(K*ve+11)*4+2]=le,Ce[K]!==Be&&(Ce[K]=Be,Ge=!0)}if(Ie){let le=Be*3,ue=ee&&ee.stand[K]>0?1:0,be=!ue&&!St[Be]&&J&&Z,ke=U.view;for(let ie=0;ie<3;ie++){let we=ne.getComponent(ie)-Le*ke[ie],Ke=J?ee?ee.chain[Te+ie]:J[Te+ie]:0;_e[ie]=Qe?be?(we-Ke-(ft[le+ie]-ut[le+ie]))/de+Z[Te+ie]:(we-ft[le+ie])/de:0,ft[le+ie]=we,ut[le+ie]=Ke}St[Be]=ue,We.invert(),ne.fromArray(_e).applyQuaternion(We);for(let ie=0;ie<3;ie++)vt[le+ie]=ne.getComponent(ze[ie])}}if(W(M.uTime.value),ee)for(let K=0;K<ee.waves.length;K++)M.uWave.value[K].fromArray(ee.waves[K]);if(Ge&&Ce.forEach((K,xe)=>{t[(K*ve+11)*4]=xe}),oe){let K=!ge&&M.uLens.value===0&&!(Q&&Q.some((Te,ze)=>ze%4!==3&&Math.abs(Te)>.001)),xe=V?Oe(U.view):!1;if(Ge||xe||K!==mt){mt=K;let Te=ze=>ze.filter(Le=>w[Le]<1).map(Le=>Ce[Le]);fe.forEach((ze,Le)=>oe.list(ze.geometry,Te(m[Le]),K)),V?.hold&&oe.list(V.hold.geometry,Te(C),K)}}if(Ie){Qe?Ie.step(de,vt,Ce):M.uTime.value===ht&&Ie.still();let{grow:K,lag:xe,ripple:Te,phase:ze,from:Le,most:Be,soft:le}=Ie;me=0;for(let ue=0;ue<A;ue++){let be=Ce[ue],ke=be*3,ie=ue*ve*4;Mt[ue].forEach((we,Ke)=>{t[ie+28+we]=le(K[ke+Ke],Be.grow),t[ie+32+we]=le(xe[ke+Ke],Be.lag),t[ie+36+we]=Le[ke+Ke]}),t[ie+31]=Te[be],t[ie+35]=ze[be];for(let we=0;we<3;we++)me=Math.max(me,Math.abs(K[ke+we]),Math.abs(xe[ke+we]));me=Math.max(me,2*Te[be])}}ht=M.uTime.value,At=!1;let De=U.view,je=i&&!ge?L[0]*De[0]+L[1]*De[1]+L[2]*De[2]:U.offset;M.uSeamNear.value=je,i&&G(De),he[2].visible=M.uLens.value<=Ht&&(!i||p.length>0),M.uSeamShift.value.set(je*De[0],je*De[1],je*De[2]),i||$(M.uSeamShift.value),x()},setLights(R,E){for(let U=0;U<A;U++){ne.fromArray(R,U*3);let J=U*ve*4;if(t[J+43]>0){let Z=t[J],Q=t[J+1],ee=t[J+2];ne.set(ne.x-Z,ne.y-Q,ne.z-ee).applyQuaternion(We.set(t[J+4],t[J+5],t[J+6],t[J+7])),ne.x+=Z,ne.y+=Q,ne.z+=ee}f(U,5,ne.x,ne.y,ne.z,0),f(U,6,E[U*3],E[U*3+1],E[U*3+2],h[U])}i||$(M.uSeamShift.value),x()},dispose(){he.forEach(R=>R.geometry.dispose()),oe?.dispose(),I.dispose(),V?.stir?.dispose(),F?.dispose(),r.dispose()}}}export{Pe as a,pt as b,xt as c,ra as d,sa as e,$o as f,ia as g,zo as h,ko as i,yt as j,ua as k,da as l,Xe as m,Pt as n,ga as o,Da as p,qa as q};
