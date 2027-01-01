import{b as _e,c as Se,d as ie,j as Te,o as fe}from"./part-DIMBRA3N.js";var Re=class o{constructor(e=0,r=0){this.x=e,this.y=r}set(e,r){return this.x=e,this.y=r,this}copy(e){return this.x=e.x,this.y=e.y,this}clone(){return new o(this.x,this.y)}add(e){return this.x+=e.x,this.y+=e.y,this}sub(e){return this.x-=e.x,this.y-=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}dot(e){return this.x*e.x+this.y*e.y}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}normalize(){return this.multiplyScalar(1/(this.length()||1))}fromArray(e,r=0){return this.x=e[r],this.y=e[r+1],this}toArray(e=[],r=0){return e[r]=this.x,e[r+1]=this.y,e}},ke=class o{constructor(e=0,r=0,i=0){this.x=e,this.y=r,this.z=i}set(e,r,i){return this.x=e,this.y=r,this.z=i,this}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}clone(){return new o(this.x,this.y,this.z)}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}cross(e){let{x:r,y:i,z:s}=this;return this.x=i*e.z-s*e.y,this.y=s*e.x-r*e.z,this.z=r*e.y-i*e.x,this}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}normalize(){return this.multiplyScalar(1/(this.length()||1))}lerpVectors(e,r,i){return this.x=e.x+(r.x-e.x)*i,this.y=e.y+(r.y-e.y)*i,this.z=e.z+(r.z-e.z)*i,this}getComponent(e){return e===0?this.x:e===1?this.y:this.z}setComponent(e,r){return e===0?this.x=r:e===1?this.y=r:this.z=r,this}applyMatrix3(e){let{x:r,y:i,z:s}=this,a=e.elements;return this.x=a[0]*r+a[3]*i+a[6]*s,this.y=a[1]*r+a[4]*i+a[7]*s,this.z=a[2]*r+a[5]*i+a[8]*s,this}applyMatrix4(e){let{x:r,y:i,z:s}=this,a=e.elements;return this.x=a[0]*r+a[4]*i+a[8]*s+a[12],this.y=a[1]*r+a[5]*i+a[9]*s+a[13],this.z=a[2]*r+a[6]*i+a[10]*s+a[14],this}applyQuaternion(e){let r=this.x,i=this.y,s=this.z,a=e.x,d=e.y,u=e.z,p=e.w,E=2*(d*s-u*i),_=2*(u*r-a*s),A=2*(a*i-d*r);return this.x=r+p*E+d*A-u*_,this.y=i+p*_+u*E-a*A,this.z=s+p*A+a*_-d*E,this}fromArray(e,r=0){return this.x=e[r],this.y=e[r+1],this.z=e[r+2],this}toArray(e=[],r=0){return e[r]=this.x,e[r+1]=this.y,e[r+2]=this.z,e}},ge=class o{constructor(e=0,r=0,i=0,s=1){this.x=e,this.y=r,this.z=i,this.w=s}set(e,r,i,s){return this.x=e,this.y=r,this.z=i,this.w=s,this}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w,this}clone(){return new o(this.x,this.y,this.z,this.w)}fromArray(e,r=0){return this.x=e[r],this.y=e[r+1],this.z=e[r+2],this.w=e[r+3],this}toArray(e=[],r=0){return e[r]=this.x,e[r+1]=this.y,e[r+2]=this.z,e[r+3]=this.w,e}},ze=class o{constructor(e=0,r=0,i=0,s=1){this.x=e,this.y=r,this.z=i,this.w=s}set(e,r,i,s){return this.x=e,this.y=r,this.z=i,this.w=s,this}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w,this}clone(){return new o(this.x,this.y,this.z,this.w)}identity(){return this.set(0,0,0,1)}invert(){return this.x*=-1,this.y*=-1,this.z*=-1,this}multiplyQuaternions(e,r){let i=e.x,s=e.y,a=e.z,d=e.w,u=r.x,p=r.y,E=r.z,_=r.w;return this.x=i*_+d*u+s*E-a*p,this.y=s*_+d*p+a*u-i*E,this.z=a*_+d*E+i*p-s*u,this.w=d*_-i*u-s*p-a*E,this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}setFromEuler(e,r,i){let s=Math.cos(e/2),a=Math.cos(r/2),d=Math.cos(i/2),u=Math.sin(e/2),p=Math.sin(r/2),E=Math.sin(i/2);return this.x=u*a*d+s*p*E,this.y=s*p*d-u*a*E,this.z=s*a*E+u*p*d,this.w=s*a*d-u*p*E,this}setFromMatrix3(e){let r=e.elements,i=r[0],s=r[3],a=r[6],d=r[1],u=r[4],p=r[7],E=r[2],_=r[5],A=r[8],v=i+u+A;if(v>0){let f=.5/Math.sqrt(v+1);this.w=.25/f,this.x=(_-p)*f,this.y=(a-E)*f,this.z=(d-s)*f}else if(i>u&&i>A){let f=2*Math.sqrt(1+i-u-A);this.w=(_-p)/f,this.x=.25*f,this.y=(s+d)/f,this.z=(a+E)/f}else if(u>A){let f=2*Math.sqrt(1+u-i-A);this.w=(a-E)/f,this.x=(s+d)/f,this.y=.25*f,this.z=(p+_)/f}else{let f=2*Math.sqrt(1+A-i-u);this.w=(d-s)/f,this.x=(a+E)/f,this.y=(p+_)/f,this.z=.25*f}return this}fromArray(e,r=0){return this.x=e[r],this.y=e[r+1],this.z=e[r+2],this.w=e[r+3],this}toArray(e=[],r=0){return e[r]=this.x,e[r+1]=this.y,e[r+2]=this.z,e[r+3]=this.w,e}},Ie=class o{constructor(){this.elements=[1,0,0,0,1,0,0,0,1]}set(e,r,i,s,a,d,u,p,E){let _=this.elements;return _[0]=e,_[1]=s,_[2]=u,_[3]=r,_[4]=a,_[5]=p,_[6]=i,_[7]=d,_[8]=E,this}identity(){return this.set(1,0,0,0,1,0,0,0,1)}copy(e){for(let r=0;r<9;r++)this.elements[r]=e.elements[r];return this}clone(){return new o().copy(this)}transpose(){let e=this.elements,r;return r=e[1],e[1]=e[3],e[3]=r,r=e[2],e[2]=e[6],e[6]=r,r=e[5],e[5]=e[7],e[7]=r,this}setFromMatrix4(e){let r=e.elements;return this.set(r[0],r[4],r[8],r[1],r[5],r[9],r[2],r[6],r[10])}},X=class o{constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}identity(){let e=this.elements;return e.fill(0),e[0]=e[5]=e[10]=e[15]=1,this}copy(e){for(let r=0;r<16;r++)this.elements[r]=e.elements[r];return this}clone(){return new o().copy(this)}compose(e,r){let i=this.elements,{x:s,y:a,z:d,w:u}=r,p=s+s,E=a+a,_=d+d,A=s*p,v=s*E,f=s*_,k=a*E,$=a*_,z=d*_,I=u*p,O=u*E,L=u*_;return i[0]=1-(k+z),i[1]=v+L,i[2]=f-O,i[3]=0,i[4]=v-L,i[5]=1-(A+z),i[6]=$+I,i[7]=0,i[8]=f+O,i[9]=$-I,i[10]=1-(A+k),i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}makeTranslation(e,r,i){this.identity();let s=this.elements;return s[12]=e,s[13]=r,s[14]=i,this}multiplyMatrices(e,r){let i=e.elements,s=r.elements,a=this.elements,d=i[0],u=i[4],p=i[8],E=i[12],_=i[1],A=i[5],v=i[9],f=i[13],k=i[2],$=i[6],z=i[10],I=i[14],O=i[3],L=i[7],D=i[11],G=i[15],V=s[0],P=s[4],M=s[8],W=s[12],Y=s[1],Q=s[5],K=s[9],H=s[13],re=s[2],J=s[6],ne=s[10],Z=s[14],ee=s[3],q=s[7],B=s[11],j=s[15];return a[0]=d*V+u*Y+p*re+E*ee,a[4]=d*P+u*Q+p*J+E*q,a[8]=d*M+u*K+p*ne+E*B,a[12]=d*W+u*H+p*Z+E*j,a[1]=_*V+A*Y+v*re+f*ee,a[5]=_*P+A*Q+v*J+f*q,a[9]=_*M+A*K+v*ne+f*B,a[13]=_*W+A*H+v*Z+f*j,a[2]=k*V+$*Y+z*re+I*ee,a[6]=k*P+$*Q+z*J+I*q,a[10]=k*M+$*K+z*ne+I*B,a[14]=k*W+$*H+z*Z+I*j,a[3]=O*V+L*Y+D*re+G*ee,a[7]=O*P+L*Q+D*J+G*q,a[11]=O*M+L*K+D*ne+G*B,a[15]=O*W+L*H+D*Z+G*j,this}makeOrthographic(e,r,i,s,a,d){let u=this.elements;return u[0]=2/(r-e),u[4]=0,u[8]=0,u[12]=-(r+e)/(r-e),u[1]=0,u[5]=2/(i-s),u[9]=0,u[13]=-(i+s)/(i-s),u[2]=0,u[6]=0,u[10]=-2/(d-a),u[14]=-(d+a)/(d-a),u[3]=0,u[7]=0,u[11]=0,u[15]=1,this}},Oe=class{constructor({left:e=-1,right:r=1,top:i=1,bottom:s=-1,near:a=0,far:d=1,distance:u=0}={}){Object.assign(this,{left:e,right:r,top:i,bottom:s,near:a,far:d,distance:u,zoom:1}),this.projection=new X,this.view=new X,this.update()}update(){let e=(this.right-this.left)/(2*this.zoom),r=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;return this.projection.makeOrthographic(i-e,i+e,s+r,s-r,this.near,this.far),this.view.makeTranslation(0,0,-this.distance),this}},F=class{constructor(e,r=1,{instanced:i=!1,dynamic:s=!1,index:a=!1}={}){if(!ArrayBuffer.isView(e))throw new TypeError("flint: a Buffer is made from a typed array");if(a&&!(e instanceof Uint16Array||e instanceof Uint32Array))throw new TypeError("flint: an index is a Uint16Array or a Uint32Array");Object.assign(this,{array:e,size:r,instanced:i,dynamic:s,index:a,needsUpdate:!1}),this._handle=null,this._made=0,this._gpu=null}get count(){return this.array.length/this.size}setX(e,r){return this.array[e*this.size]=r,this}setXYZ(e,r,i,s){let a=e*this.size;return this.array[a]=r,this.array[a+1]=i,this.array[a+2]=s,this}setXYZW(e,r,i,s,a){let d=e*this.size;return this.array[d]=r,this.array[d+1]=i,this.array[d+2]=s,this.array[d+3]=a,this}dispose(){this._gpu?.forget(this)}},ce=class{constructor({attributes:e={},index:r=null,mode:i="triangles",instances:s=null,ranges:a=null}={}){if(i!=="triangles"&&i!=="points")throw new Error(`flint: a geometry's mode is 'triangles' or 'points', not '${i}'`);for(let[d,u]of Object.entries(e))if(!(u instanceof F))throw new TypeError(`flint: attribute ${d} is not a Buffer`);Object.assign(this,{attributes:e,index:r,mode:i,instances:s,ranges:a}),this._arrays=new Map,this._made=0,this._gpu=null}get count(){for(let e of Object.values(this.attributes))if(!e.instanced)return e.count;return 0}dispose(){this._gpu?.forget(this),Object.values(this.attributes).forEach(e=>e.dispose()),this.index?.dispose()}},de={rgba8:["RGBA8","RGBA","UNSIGNED_BYTE",4],srgb8:["SRGB8_ALPHA8","RGBA","UNSIGNED_BYTE",4],r8:["R8","RED","UNSIGNED_BYTE",1],rgba32f:["RGBA32F","RGBA","FLOAT",4]},he=class{constructor({data:e=null,width:r=1,height:i=1,depth:s=0,format:a="rgba8",filter:d="linear",repeat:u=!1}={}){if(!de[a])throw new Error(`flint: unknown texture format '${a}' (${Object.keys(de).join(", ")})`);if(d!=="linear"&&d!=="nearest")throw new Error(`flint: a texture's filter is 'linear' or 'nearest', not '${d}'`);let p=r*i*(s||1)*de[a][3];if(e&&e.length!==p)throw new Error(`flint: a ${r} x ${i}${s?` x ${s}`:""} ${a} texture needs ${p} numbers, not ${e.length}`);Object.assign(this,{data:e,width:r,height:i,depth:s,format:a,filter:d,repeat:u,needsUpdate:!0}),this._handle=null,this._made=0,this._gpu=null}dispose(){this._gpu?.forget(this)}},me=class{constructor({width:e=1,height:r=1,filter:i="linear",depth:s=!1}={}){this.width=e,this.height=r,this.depth=!!s,this._depth=null,this._depthSize="",this.texture=new he({width:e,height:r,filter:i}),this._handle=null,this._made=0,this._gpu=null}setSize(e,r){e===this.width&&r===this.height||(this.width=this.texture.width=e,this.height=this.texture.height=r)}dispose(){this._gpu?.forget(this),this.texture.dispose()}},ve={add:["SRC_ALPHA","ONE","ONE","ONE"],screen:["ONE_MINUS_DST_COLOR","ONE","ONE_MINUS_DST_COLOR","ONE"],over:["ONE","ONE_MINUS_SRC_ALPHA","ONE","ONE_MINUS_SRC_ALPHA"]},we={always:"ALWAYS",equal:"EQUAL",notequal:"NOTEQUAL"},be={keep:"KEEP",replace:"REPLACE"},$e=class{constructor({name:e,order:r=0,vertex:i,fragment:s,uniforms:a={},geometry:d,model:u=null,depth:p=!0,blend:E=null,stencil:_=null,coverage:A=!1,colour:v=!0,behind:f=null,twoSided:k=!1,visible:$=!0}){if(!e)throw new Error("flint: a draw needs a name (errors are reported by it)");if(typeof i!="string"||typeof s!="string")throw new TypeError(`flint: draw "${e}" needs a vertex and a fragment shader (strings)`);if(!(d instanceof ce))throw new TypeError(`flint: draw "${e}" needs a Geometry`);if(E!==null&&!ve[E])throw new Error(`flint: draw "${e}": unknown blend '${E}' (${Object.keys(ve).join(", ")}, or null)`);if(_&&(!we[_.test]||!be[_.pass]))throw new Error(`flint: draw "${e}": a stencil is { ref, test: ${Object.keys(we).join(" | ")}, pass: ${Object.keys(be).join(" | ")} }`);if(f!==null&&!(f instanceof me))throw new TypeError(`flint: draw "${e}": behind is a Target (what was drawn so far is copied into it)`);for(let[I,O]of Object.entries(a))if(O===null||typeof O!="object"||!("value"in O))throw new TypeError(`flint: draw "${e}": uniform ${I} must be a cell, { value }`);let z=p===!0?{test:!0,write:!0}:p===!1?{test:!1,write:!1}:{test:p.test!==!1,write:p.write!==!1};Object.assign(this,{name:e,order:r,vertex:i,fragment:s,uniforms:a,geometry:d,model:u,depth:z,blend:E,stencil:_,coverage:A,colour:v,behind:f,twoSided:k,visible:$}),this._program=null,this._cells=null,this._made=0}};function tt(){let o=[],e=[],r=[],i=[],s=(a,d,u,p,E,_)=>{let A=o.length/3;for(let v=0;v<2;v++)for(let f=0;f<2;f++){let k=[0,0,0],$=[0,0,0];k[a]=(f-.5)*p,k[d]=(v-.5)*E,k[u]=.5*_,$[u]=_,o.push(...k),e.push(...$),r.push(f,1-v)}i.push(A,A+2,A+1,A+2,A+3,A+1)};return s(2,1,0,-1,-1,1),s(2,1,0,1,-1,-1),s(0,2,1,1,1,1),s(0,2,1,1,-1,-1),s(0,1,2,1,-1,1),s(0,1,2,-1,-1,-1),{position:new F(new Float32Array(o),3),normal:new F(new Float32Array(e),3),uv:new F(new Float32Array(r),2),index:new F(new Uint16Array(i),1,{index:!0})}}function rt(o=1,e=1){let r=o/2,i=e/2;return new ce({attributes:{position:new F(new Float32Array([-r,i,0,r,i,0,-r,-i,0,r,-i,0]),3),normal:new F(new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1]),3),uv:new F(new Float32Array([0,1,1,1,0,0,1,0]),2)},index:new F(new Uint16Array([0,2,1,2,3,1]),1,{index:!0})})}var Le=`precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;
`,ue={vertex:`#version 300 es
#define attribute in
#define varying out
#define texture2D texture
${Le}uniform mat4 modelMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
`,fragment:`#version 300 es
#define varying in
layout(location = 0) out highp vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
#define texture2D texture
${Le}uniform mat4 viewMatrix;
`},qe=["modelMatrix","modelViewMatrix","projectionMatrix","viewMatrix"],Ne=/\/\*#flint (.*?)\*\//g,ae=".";function pe(o,e){return`/*#flint ${String(o).replace(/\s+/g," ").replace(/\*\//g,"* /")}*/
${e}
/*#flint ${ae}*/`}function Xe(o,e,r=""){let i=(r+o).split(`
`),s=r.split(`
`).length-1,a=[],d=[{name:e,line:0}];return i.forEach((u,p)=>{if(p<s){a.push({name:"flint: the prelude",line:p+1,text:u});return}let E=[...u.matchAll(Ne)].map(v=>v[1]);for(let v of E)if(v===ae&&d.length>1)d.pop();else if(v!==ae)break;let _=d[d.length-1];(!E.length||E[0]!==ae)&&_.line++,a.push({name:_.name,line:_.line,text:u.replace(Ne,"").trimEnd()});let A=!0;for(let v of E){if(v===ae){!A&&d.length>1&&d.pop();continue}A=!1,d.push({name:v,line:0})}}),a}function We(o,e){let r=[];for(let i of String(o||"").split(`
`)){let s=/^\s*(ERROR|WARNING):\s*\d+:(\d+):\s*(.*)$/.exec(i);if(!s||s[1]!=="ERROR")continue;let a=Number(s[2])-1,d=e[a];if(!d){r.push({source:"?",line:Number(s[2]),message:s[3],excerpt:""});continue}let u=[];for(let p=Math.max(0,a-2);p<=Math.min(e.length-1,a+2);p++)e[p].name!==d.name||!e[p].text.trim()&&p!==a||u.push(`${p===a?">":" "} ${String(e[p].line).padStart(4)} | ${e[p].text}`);r.push({source:d.name,line:d.line,message:s[3],excerpt:u.join(`
`)})}return r}function nt(o,e,{lost:r,restored:i}={}){let s=1,a=null,d=null,u=null,p=null,E=new Map,_=[],A=new Set,v={calls:0,triangles:0,points:0,copies:0},f={},k=new X,$=new X,z=[],I=new Int32Array(16),O=new Int32Array(16),L=o.width,D=o.height,G=1,V=0,P=null,M=(t,h,n,c={})=>{let l=`${t}|${h}|${n}|${c.source??""}|${c.line??""}`;if(A.has(l))return;A.add(l),_.push({level:t,where:h,message:n,...c});let m=`flint: ${t==="error"?"shader error":"warning"} in ${h}: ${c.source?`${c.source}, line ${c.line}: `:""}${n}${c.excerpt?`
${c.excerpt}`:""}`;t==="error"?console.error(m):console.warn(m)};function W(){a=e.getExtension("KHR_parallel_shader_compile"),d=e.getExtension("WEBGL_multi_draw"),u=e.getExtension("WEBGL_lose_context"),p=null;for(let t of Object.keys(f))delete f[t];f.units=[],e.clearDepth(1),e.clearStencil(0),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),f.depthTest=!0,e.frontFace(e.CCW),e.cullFace(e.BACK),e.enable(e.CULL_FACE),f.cull=!0,e.blendEquation(e.FUNC_ADD),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE)}W();let Y=t=>{t.preventDefault(),r?.()},Q=()=>{s++,E.clear(),W(),i?.()};o.addEventListener("webglcontextlost",Y,!1),o.addEventListener("webglcontextrestored",Q,!1);function K(t,h){let n=e.createShader(t);return e.shaderSource(n,h),e.compileShader(n),n}function H(t){let h=`${t.vertex}\0${t.fragment}`,n=E.get(h);if(n)return n;let c=e.createProgram(),l=K(e.VERTEX_SHADER,ue.vertex+t.vertex),m=K(e.FRAGMENT_SHADER,ue.fragment+t.fragment);return e.attachShader(c,l),e.attachShader(c,m),e.bindAttribLocation(c,0,"position"),e.linkProgram(c),n={handle:c,vs:l,fs:m,name:t.name,vertex:t.vertex,fragment:t.fragment,checked:!1,ok:!1,uniforms:[],samplers:[],attributes:[],names:[]},E.set(h,n),n}let re=t=>t.checked||!a||e.getProgramParameter(t.handle,a.COMPLETION_STATUS_KHR);function J(t){if(t.checked=!0,t.ok=e.getProgramParameter(t.handle,e.LINK_STATUS),!t.ok){let n=`draw "${t.name}"`,c=0;for(let[l,m,x,b]of[["vertex",t.vs,t.vertex,ue.vertex],["fragment",t.fs,t.fragment,ue.fragment]])if(!e.getShaderParameter(m,e.COMPILE_STATUS))for(let y of We(e.getShaderInfoLog(m),Xe(x,`${t.name} (${l} shader)`,b)))M("error",`${n} (${l})`,y.message,y),c++;c||M("error",n,(e.getProgramInfoLog(t.handle)||"the program did not link").trim())}if(e.deleteShader(t.vs),e.deleteShader(t.fs),!t.ok)return;let h=0;for(let n=0,c=e.getProgramParameter(t.handle,e.ACTIVE_UNIFORMS);n<c;n++){let l=e.getActiveUniform(t.handle,n),m=l.name.replace(/\[0\]$/,""),x=e.getUniformLocation(t.handle,l.name);if(!x)continue;let b=ne[l.type];if(!b){M("error",`draw "${t.name}"`,`uniform ${m} has a type flint does not set (0x${l.type.toString(16)}): float, int, bool, vec2/3/4, mat3, mat4, sampler2D and sampler3D are understood`);continue}let y={name:m,at:x,size:l.size,kind:b[0],parts:b[1],given:qe.indexOf(m),deep:l.type===35679,unit:-1,sent:null,next:null};y.kind==="t"?y.unit=h++:(y.next=new Float32Array(y.parts*y.size),y.sent=new Float32Array(y.parts*y.size).fill(NaN)),t.uniforms.push(y),t.names.push(m),y.kind==="t"&&t.samplers.push(y)}for(let n=0,c=e.getProgramParameter(t.handle,e.ACTIVE_ATTRIBUTES);n<c;n++){let l=e.getActiveAttrib(t.handle,n),m=e.getAttribLocation(t.handle,l.name);m>=0&&t.attributes.push({name:l.name,at:m})}}let ne={5126:["f",1],35664:["f",2],35665:["f",3],35666:["f",4],5124:["i",1],35670:["i",1],35675:["m",9],35676:["m",16],35678:["t",1],35679:["t",1]};function Z(t,h,n,c){if(c===1)t[h]=n;else if(n.elements)for(let l=0;l<c;l++)t[h+l]=n.elements[l];else if(n.x!==void 0)t[h]=n.x,t[h+1]=n.y,c>2&&(t[h+2]=n.z),c>3&&(t[h+3]=n.w);else for(let l=0;l<c;l++)t[h+l]=n[l]}function ee(t,h){let n=t.next,c=t.sent,l=n.length;if(t.size===1)Z(n,0,h,t.parts);else if(typeof h[0]=="number")for(let x=0,b=Math.min(l,h.length);x<b;x++)n[x]=h[x];else for(let x=0,b=Math.min(t.size,h.length);x<b;x++)Z(n,x*t.parts,h[x],t.parts);let m=!0;for(let x=0;x<l;x++)if(n[x]!==c[x]){m=!1;break}m||(c.set(n),t.kind==="m"?t.parts===9?e.uniformMatrix3fv(t.at,!1,n):e.uniformMatrix4fv(t.at,!1,n):t.kind==="i"?e.uniform1i(t.at,n[0]):t.parts===1?e.uniform1fv(t.at,n):t.parts===2?e.uniform2fv(t.at,n):t.parts===3?e.uniform3fv(t.at,n):e.uniform4fv(t.at,n))}function q(t){let h=t.index?e.ELEMENT_ARRAY_BUFFER:e.ARRAY_BUFFER;return t._made===s&&!t.needsUpdate||(t.index&&(e.bindVertexArray(null),f.array=null),t._made!==s?(t._handle=e.createBuffer(),t._made=s,t._gpu=te,t._bytes=t.array.byteLength,e.bindBuffer(h,t._handle),e.bufferData(h,t.array,t.dynamic?e.DYNAMIC_DRAW:e.STATIC_DRAW)):(e.bindBuffer(h,t._handle),t.array.byteLength===t._bytes?e.bufferSubData(h,0,t.array):(e.bufferData(h,t.array,t.dynamic?e.DYNAMIC_DRAW:e.STATIC_DRAW),t._bytes=t.array.byteLength)),t.needsUpdate=!1),t._handle}function B(t){if(t._made===s&&!t.needsUpdate)return t._handle;let[h,n,c]=de[t.format].map(m=>e[m]??m),l=t.depth?e.TEXTURE_3D:e.TEXTURE_2D;if(t._made!==s||t._width!==t.width||t._height!==t.height){t._made===s&&e.deleteTexture(t._handle),t._handle=e.createTexture(),t._made=s,t._gpu=te,t._width=t.width,t._height=t.height,j(0,t._handle,l,!0),t.depth?e.texStorage3D(l,1,h,t.width,t.height,t.depth):e.texStorage2D(l,1,h,t.width,t.height);let m=t.filter==="nearest"?e.NEAREST:e.LINEAR,x=t.repeat?e.REPEAT:e.CLAMP_TO_EDGE;e.texParameteri(l,e.TEXTURE_MIN_FILTER,m),e.texParameteri(l,e.TEXTURE_MAG_FILTER,m),e.texParameteri(l,e.TEXTURE_WRAP_S,x),e.texParameteri(l,e.TEXTURE_WRAP_T,x),t.depth&&e.texParameteri(l,e.TEXTURE_WRAP_R,x)}else j(0,t._handle,l,!0);return t.data&&t.depth?e.texSubImage3D(l,0,0,0,0,t.width,t.height,t.depth,n,c,t.data):t.data&&e.texSubImage2D(l,0,0,0,t.width,t.height,n,c,t.data),t.needsUpdate=!1,t._handle}function j(t,h,n=e.TEXTURE_2D,c=!1){f.units[t]===h&&!(c&&f.unit!==t)||(f.unit!==t&&(e.activeTexture(e.TEXTURE0+t),f.unit=t),e.bindTexture(n,h),f.units[t]=h)}function Be(){return p||(p=new he({data:new Uint8Array([0,0,0,255])})),B(p)}function je(t){let h=t.texture,n=h._made!==s||h._width!==h.width||h._height!==h.height;if(t._made===s&&!n)return t._handle;n&&(h.needsUpdate=!0);let c=B(h);if(t._made!==s&&(t._handle=e.createFramebuffer(),t._made=s,t._gpu=te,t._depth=null),e.bindFramebuffer(e.FRAMEBUFFER,t._handle),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,c,0),t.depth){let l=`${h.width}x${h.height}`;t._depth||(t._depth=e.createRenderbuffer(),t._depthSize=""),t._depthSize!==l&&(e.bindRenderbuffer(e.RENDERBUFFER,t._depth),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH24_STENCIL8,h.width,h.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.RENDERBUFFER,t._depth),t._depthSize=l)}return f.frame=t._handle,t._handle}function Ge(t,h,n,c,l){let m=t.behind;if(m._turn=V,m===h){M("error",`draw "${t.name}"`,"its `behind` is the Target the frame is being drawn into: a picture cannot be copied into itself");return}m.setSize(n,c);let x=m.texture;(x._made!==s||x._width!==n||x._height!==c)&&(x.needsUpdate=!0);let b=B(x);j(0,b,void 0,!0),l&&e.disable(e.SCISSOR_TEST),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,n,c),l&&e.enable(e.SCISSOR_TEST),v.copies++}function Ve(t,h){let n=t.geometry;n._made!==s&&(n._arrays.clear(),n._made=s,n._gpu=te);let c=n._arrays.get(h);if(!c){c={handle:e.createVertexArray(),index:null,buffers:[]},e.bindVertexArray(c.handle),f.array=c;for(let{name:l,at:m}of h.attributes){let x=n.attributes[l];if(!x){M("warning",`draw "${t.name}"`,`its shader reads the attribute ${l}, which its geometry does not have (${Object.keys(n.attributes).join(", ")}): it reads as zero`);continue}e.bindBuffer(e.ARRAY_BUFFER,q(x)),e.enableVertexAttribArray(m),e.vertexAttribPointer(m,x.size,e.FLOAT,!1,0,0),x.instanced&&e.vertexAttribDivisor(m,1),c.buffers.push(x)}n._arrays.set(h,c)}for(let l=0;l<c.buffers.length;l++){let m=c.buffers[l];(m.needsUpdate||m._made!==s)&&q(m)}return n.index&&(n.index.needsUpdate||n.index._made!==s)&&(q(n.index),c.index=null),f.array!==c&&(e.bindVertexArray(c.handle),f.array=c),c.index!==n.index&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.index?n.index._handle:null),c.index=n.index),c}let se=(t,h,n)=>{f[t]!==n&&(n?e.enable(h):e.disable(h),f[t]=n)};function He(t){if(se("depthTest",e.DEPTH_TEST,t.depth.test),f.depthWrite!==t.depth.write&&(e.depthMask(t.depth.write),f.depthWrite=t.depth.write),se("blend",e.BLEND,t.blend!==null),t.blend!==null&&f.blendAs!==t.blend){let n=ve[t.blend];e.blendFuncSeparate(e[n[0]],e[n[1]],e[n[2]],e[n[3]]),f.blendAs=t.blend}se("coverage",e.SAMPLE_ALPHA_TO_COVERAGE,t.coverage),se("cull",e.CULL_FACE,!t.twoSided),f.colour!==t.colour&&(e.colorMask(t.colour,t.colour,t.colour,t.colour),f.colour=t.colour);let h=t.stencil;se("stencil",e.STENCIL_TEST,!!h),h&&f.stencilAs!==h&&(e.stencilMask(h.mask??255),e.stencilFunc(e[we[h.test]],h.ref??0,255),e.stencilOp(e.KEEP,e.KEEP,e[be[h.pass]]),f.stencilAs=h,f.stencilMask=h.mask??255)}function ye(t,h){let n=t.geometry;if(n.instances===0||n.ranges&&n.ranges.length===0)return;let c=t._program;if(t._made!==s&&(c=t._program=H(t),t._cells=null,t._made=s),c.checked||J(c),!c.ok)return;t._cells||(t._cells=c.uniforms.map(b=>{if(b.given>=0)return null;let y=t.uniforms[b.name];return y||M("warning",`draw "${t.name}"`,`its shader reads the uniform ${b.name}, which it was not given: it reads as zero`),y??null})),f.program!==c&&(e.useProgram(c.handle),f.program=c),He(t);for(let b=0;b<c.uniforms.length;b++){let y=c.uniforms[b];if(y.given>=0){let T=y.given===0?t.model:y.given===1?t.model?k.multiplyMatrices(h.view,t.model):h.view:y.given===2?h.projection:h.view;ee(y,T??$);continue}let g=t._cells[b];if(y.kind==="t"){y.sent!==y.unit&&(e.uniform1i(y.at,y.unit),y.sent=y.unit),y.reads=g?.value?B(g.value):y.deep?null:Be();continue}g&&g.value!==null&&g.value!==void 0&&ee(y,g.value)}for(let b=0;b<c.samplers.length;b++)j(c.samplers[b].unit,c.samplers[b].reads,c.samplers[b].deep?e.TEXTURE_3D:e.TEXTURE_2D);Ve(t,c);let l=n.mode==="points"?e.POINTS:e.TRIANGLES,m=0,x=n.instances===null?1:n.instances;if(n.index){let b=n.index.array instanceof Uint32Array,y=b?e.UNSIGNED_INT:e.UNSIGNED_SHORT,g=b?4:2;if(n.ranges){let T=n.ranges.length;if(n.instances!==null)for(let w=0;w<T;w++)e.drawElementsInstanced(l,n.ranges[w][1],y,n.ranges[w][0]*g,x),m+=n.ranges[w][1],v.calls++;else if(d&&T>1){I.length<T&&(I=new Int32Array(T*2),O=new Int32Array(T*2));for(let w=0;w<T;w++)O[w]=n.ranges[w][0]*g,I[w]=n.ranges[w][1],m+=I[w];d.multiDrawElementsWEBGL(l,I,0,y,O,0,T),v.calls++}else for(let w=0;w<T;w++)e.drawElements(l,n.ranges[w][1],y,n.ranges[w][0]*g),m+=n.ranges[w][1],v.calls++}else m=n.index.array.length,n.instances===null?e.drawElements(l,m,y,0):e.drawElementsInstanced(l,m,y,0,x),v.calls++}else m=n.count,n.instances===null?e.drawArrays(l,0,m):e.drawArraysInstanced(l,0,m,x),v.calls++;l===e.POINTS?v.points+=m*x:v.triangles+=m/3*x}function Ee(t){z.length=0;for(let h of t){let n=z.length;for(;n>0&&z[n-1].order>h.order;)n--;z.splice(n,0,h)}return z}let te={gl:e,canvas:o,problems:_,stats:v,get clearAlpha(){return G},set clearAlpha(t){G=t},get programs(){return E.size},get lost(){return e.isContextLost()},resize(t,h,n=1){o.width=Math.floor(t*n),o.height=Math.floor(h*n),L=Math.round(t*n),D=Math.round(h*n)},render(t,{camera:h=Ye,target:n=null,scissor:c=null,clear:l=!0}={}){if(e.isContextLost())return;let m=n?je(n):null;f.frame!==m&&(e.bindFramebuffer(e.FRAMEBUFFER,m),f.frame=m),e.viewport(0,0,n?n.width:L,n?n.height:D),se("scissor",e.SCISSOR_TEST,!!c),c&&e.scissor(c[0],c[1],c[2],c[3]),l&&(f.depthWrite!==!0&&(e.depthMask(!0),f.depthWrite=!0),f.stencilMask!==255&&(e.stencilMask(255),f.stencilMask=255,f.stencilAs=null),f.colour!==!0&&(e.colorMask(!0,!0,!0,!0),f.colour=!0),e.clearColor(0,0,0,G),e.clear((l==="depth"?0:e.COLOR_BUFFER_BIT)|e.DEPTH_BUFFER_BIT|e.STENCIL_BUFFER_BIT)),v.calls=v.triangles=v.points=v.copies=0,V++;let x=n?n.width:L,b=n?n.height:D;for(let y of Ee(t)){if(!y.visible)continue;let g=y.geometry;if(g.instances===0||g.ranges&&g.ranges.length===0)continue;let T=y.behind&&y.behind._turn!==V?()=>Ge(y,n,x,b,c):null;P?P(y,h,T):(T&&T(),ye(y,h))}},compile(t){if(e.isContextLost())return Promise.resolve();let h=t.map(n=>(n._made!==s&&(n._program=H(n),n._cells=null,n._made=s),n._program));return a?new Promise(n=>{let c=s,l=()=>{c!==s||e.isContextLost()||h.every(re)?n():setTimeout(l,10)};l()}):Promise.resolve()},describe(t){let h=e.isContextLost();return{size:[L,D],lost:h,programs:E.size,calls:v.calls,triangles:v.triangles,draws:Ee(t).map(n=>{let c=null;h||(n._made!==s&&(n._program=H(n),n._cells=null,n._made=s),c=n._program,c.checked||J(c));let l=n.geometry;return{name:n.name,order:n.order,visible:n.visible,built:c?c.ok:null,depth:n.depth,blend:n.blend,stencil:n.stencil,coverage:n.coverage,colour:n.colour,behind:!!n.behind,twoSided:n.twoSided,geometry:{mode:l.mode,attributes:Object.fromEntries(Object.entries(l.attributes).map(([m,x])=>[m,`${x.count} x ${x.size}${x.instanced?" an instance":""}`])),indices:l.index?l.index.array.length:0,instances:l.instances,ranges:l.ranges?l.ranges.length:null},reads:c?c.names.slice():[],given:Object.keys(n.uniforms).length}}),problems:_.slice()}},profile(t,h={},n=8){if(e.isContextLost())return Promise.resolve(null);let c=e.getExtension("EXT_disjoint_timer_query_webgl2"),l=new Uint8Array(4),m=new Map,x=[],b=(w,U)=>{m.has(w)||m.set(w,[]),m.get(w).push(U)},y=()=>e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,l),g=c?(w,U,N)=>{let S=e.createQuery();e.beginQuery(c.TIME_ELAPSED_EXT,S),N&&N(),ye(w,U),e.endQuery(c.TIME_ELAPSED_EXT),x.push([w,S])}:(w,U,N)=>{y();let S=performance.now();N&&N(),ye(w,U),y(),b(w,performance.now()-S)};te.render(t,h),c&&e.getParameter(c.GPU_DISJOINT_EXT),P=g;try{for(let w=0;w<n;w++)te.render(t,h)}finally{P=null}let T=()=>{let w=S=>S.slice().sort((oe,le)=>oe-le)[S.length>>1],U=Ee(t).filter(S=>m.has(S)).map(S=>({name:S.name,order:S.order,ms:w(m.get(S))})),N=U.reduce((S,oe)=>S+oe.ms,0);for(let S of U)S.share=N>0?S.ms/N:0;return{timer:c?"gpu":"wait",frames:n,total:N,draws:U}};return c?new Promise(w=>{let U=s,N=()=>{if(U!==s||e.isContextLost()){w(T());return}let S=e.getParameter(c.GPU_DISJOINT_EXT);for(;x.length&&e.getQueryParameter(x[0][1],e.QUERY_RESULT_AVAILABLE);){let[oe,le]=x.shift();S||b(oe,e.getQueryParameter(le,e.QUERY_RESULT)/1e6),e.deleteQuery(le)}x.length?setTimeout(N,4):w(T())};N()}):Promise.resolve(T())},lose(){u?.loseContext()},restore(){u?.restoreContext()},forget(t){if(t._made!==s||e.isContextLost()){t._made=0;return}if(t instanceof F)e.deleteBuffer(t._handle);else if(t instanceof he){e.deleteTexture(t._handle);for(let h=0;h<f.units.length;h++)f.units[h]===t._handle&&(f.units[h]=void 0)}else if(t instanceof me)e.deleteFramebuffer(t._handle),t._depth&&e.deleteRenderbuffer(t._depth),t._depth=null;else if(t instanceof ce){for(let h of t._arrays.values())e.deleteVertexArray(h.handle);t._arrays.clear(),f.array=null}t._made=0,t._handle=null},dispose(){if(o.removeEventListener("webglcontextlost",Y,!1),o.removeEventListener("webglcontextrestored",Q,!1),!e.isContextLost())for(let t of E.values())e.deleteProgram(t.handle);E.clear()}};return te}var Ye={projection:new X,view:new X};var ot={uAir:{value:null},uAirFrame:{value:{x:1,y:1}}},R={name:"void",glsl:{surface:"",glyph:"",air:"",light:"",mote:""},body:null,paint:null},Qe=`
float hash13(vec3 p) {
p = fract(p * 0.1031);
p += dot(p, p.zyx + 31.32);
return fract((p.x + p.y) * p.z);
}
float valueNoise(vec3 p) {
vec3 i = floor(p), f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return mix(
mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
f.z);
}
vec3 hash33(vec3 p) {
p = fract(p * vec3(0.1031, 0.1030, 0.0973));
p += dot(p, p.yxz + 33.33);
return fract((p.xxy + p.yxx) * p.zyx);
}
vec3 valueNoise3(vec3 p) {
vec3 i = floor(p), f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return mix(
mix(mix(hash33(i), hash33(i + vec3(1, 0, 0)), f.x), mix(hash33(i + vec3(0, 1, 0)), hash33(i + vec3(1, 1, 0)), f.x), f.y),
mix(mix(hash33(i + vec3(0, 0, 1)), hash33(i + vec3(1, 0, 1)), f.x), mix(hash33(i + vec3(0, 1, 1)), hash33(i + vec3(1, 1, 1)), f.x), f.y),
f.z);
}
float vnoise(vec2 p) {
vec2 i = floor(p), f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}
`,Ke=Qe+`
struct SurfaceIn {
vec3 rest;
vec3 box;
vec3 ext;
vec3 n;
vec3 edge;
vec3 travel;
vec3 up;
float onTop;
float fromTop;
float block;
float isStep;
float time;
vec3 view;
};
struct Surface {
vec3 albedo;
vec3 bump;
float gloss;
float shine;
vec3 emit;
};
struct AirIn {
vec2 uv;
vec2 frag;
float aspect;
vec2 toCentre;
float radius;
float below;
float across;
float n;
float time;
};
struct LightIn {
float r;
vec2 uv;
vec2 frag;
float power;
float part;
float time;
};
struct MoteIn {
vec2 pc;
float alpha;
float warm;
float chroma;
vec4 seed;
float kind;
float time;
};
float silhouetteCover(SurfaceIn s, float r) {
vec3 V = s.view;
vec3 a = abs(V.x) < 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
vec3 e1 = normalize(cross(V, a)), e2 = cross(V, e1);
vec3 h = max(s.ext - r, 0.0);
vec2 g0 = h.x * vec2(e1.x, e2.x), g1 = h.y * vec2(e1.y, e2.y), g2 = h.z * vec2(e1.z, e2.z);
g0 *= g0.y < 0.0 || (g0.y == 0.0 && g0.x < 0.0) ? -1.0 : 1.0;
g1 *= g1.y < 0.0 || (g1.y == 0.0 && g1.x < 0.0) ? -1.0 : 1.0;
g2 *= g2.y < 0.0 || (g2.y == 0.0 && g2.x < 0.0) ? -1.0 : 1.0;
vec2 t;
if (g0.x * g1.y - g0.y * g1.x < 0.0) { t = g0; g0 = g1; g1 = t; }
if (g1.x * g2.y - g1.y * g2.x < 0.0) { t = g1; g1 = g2; g2 = t; }
if (g0.x * g1.y - g0.y * g1.x < 0.0) { t = g0; g0 = g1; g1 = t; }
vec2 v[6];
v[0] = -(g0 + g1 + g2); v[1] = v[0] + 2.0 * g0; v[2] = v[1] + 2.0 * g1;
v[3] = v[2] + 2.0 * g2; v[4] = v[3] - 2.0 * g0; v[5] = v[4] - 2.0 * g1;
vec2 p = vec2(dot(s.box, e1), dot(s.box, e2));
float d2 = dot(p - v[0], p - v[0]);
float sgn = 1.0;
vec2 prev = v[5];
for (int i = 0; i < 6; i++) {
vec2 e = prev - v[i], w = p - v[i];
vec2 b = w - e * clamp(dot(w, e) / max(dot(e, e), 1.0e-12), 0.0, 1.0);
d2 = min(d2, dot(b, b));
bvec3 c = bvec3(p.y >= v[i].y, p.y < prev.y, e.x * w.y > e.y * w.x);
if (all(c) || all(not(c))) sgn = -sgn;
prev = v[i];
}
float d = sgn * sqrt(d2) - r;
return clamp(-d / max(fwidth(d), 1.0e-6) + 0.5, 0.0, 1.0);
}
`,at=`
struct ShapeIn {
vec3 ext;
vec3 travel;
vec3 up;
float block;
float isStep;
float time;
float ripple;
float phase;
vec3 from;
float door;
vec3 doorAt;
};
struct BodyIn {
vec3 p;
vec3 box;
vec3 rest;
vec3 ext;
vec3 form;
vec3 n;
vec3 nBox;
vec3 view;
vec3 travel;
vec3 up;
vec2 screen;
float block;
float other;
float blend;
float open;
float isStep, count;
vec3 toLight;
float seen;
float power;
vec3 hold;
float emphasis;
float selected;
float crest;
float time;
float heat;
float away;
float made;
vec4 part;
vec2 joint;
float door;
vec3 doorAt, doorView;
float doorDepth;
vec4 doorLight;
};
struct StrandIn {
float strand;
float along, side;
vec3 ext;
float size;
vec3 right, rise, eye;
vec3 key;
vec3 toLight;
float block, isStep, time;
float near;
float wake;
};
struct SheerIn {
float along, side;
vec3 own;
vec4 one, two;
float block, isStep, time, near, wake;
};
struct VolumeIn {
vec3 from, way;
vec2 at;
vec3 ext;
vec3 right, rise, eye;
vec4 one, two;
float block, isStep, time, near, wake;
float grain;
};
struct Lit {
vec3 tone;
vec3 glow;
};
float cushion(vec3 q, vec3 h) {
vec3 u = q / h, u2 = u * u;
float s = sqrt(dot(u2, u2)), k = sqrt(s);
vec3 g = u2 * u / h / max(k * s, 1.0e-6);
return k < 0.05 ? -min(h.x, min(h.y, h.z)) * (1.0 - k) : (k - 1.0) / max(length(g), 1.0e-3);
}
float roundBox(vec3 q, vec3 h, float r) {
vec3 d = abs(q) - h + r;
return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0) - r;
}
float smoothMin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * h * k / 6.0; }
float smoothMax(float a, float b, float k) { return -smoothMin(-a, -b, k); }
`,ct=()=>`
Surface surfaceAt(SurfaceIn s) {
float mottle = valueNoise(s.rest * 1.7) * 0.6 + valueNoise(s.rest * 6.3 + 11.0) * 0.3 + valueNoise(s.rest * 23.0) * 0.1;
float speckle = hash13(floor(s.rest * 90.0)) - 0.5;
float quarry = hash13(vec3(s.block, 7.0, 3.0)) - 0.5;
float albedo = ${_e.stoneAlbedo.toFixed(3)} * (1.0 + (mottle - 0.5) * ${(ie.mottling*2).toFixed(3)} + speckle * ${(ie.speckle*2).toFixed(3)} + quarry * ${(ie.blockVariance*2).toFixed(3)});
return Surface(vec3(albedo), vec3(0.0), 0.0, 1.0, vec3(0.0));
}
`,ht=()=>{let o=ie,e=r=>r.toFixed(4);return`
Surface glyphOn(Surface m, SurfaceIn s) {
float fit = glyphFit(s.ext, s.travel), px = 0.7 * length(fwidth(s.box));
vec2 at = glyphPlace(s.box, s.travel, s.up);
float d = glyphAt(s.block, at, fit);
if (d > 0.05) return m;
float cut = smoothstep(px, -px, d);
float wall = cut * smoothstep(-0.05, -0.02, d);
vec2 out_ = glyphSlope(s.block, at, fit);
vec3 across = 1.0 - s.travel - s.up;
m.bump = m.bump * (1.0 - cut) - (s.travel * out_.x + across * out_.y) * ${e(o.glyphLean)} * wall;
m.albedo *= mix(1.0, ${e(o.glyphShade)}, cut);
m.albedo *= 1.0 + ${e(o.glyphRim)} * smoothstep(px + 0.012, px, d) * (1.0 - cut);
m.gloss *= 1.0 - cut;
return m;
}
`},Je=`
float surfaceCover(SurfaceIn s) { return 1.0; }
`,lt=()=>{let o=Se,e=r=>r.toFixed(5);return`
vec3 airAt(AirIn a) {
float h = smoothstep(-0.05, 1.05, a.uv.y + (a.n - 0.5) * ${e(o.rampDrift)});
float tone = mix(${e(o.airLift)}, ${e(o.airDeep)}, h);
tone += ${e(o.pocket)} * exp(-dot(a.toCentre, a.toCentre) / ${e(o.pocketReach*o.pocketReach)});
tone += ${e(o.mist)} * a.below * a.across * (0.45 + 1.1 * a.n);
float v = length((a.uv - 0.5) * vec2(1.0, 1.15));
tone *= 1.0 - ${e(o.vignette)} * smoothstep(0.35, 0.95, v);
return vec3(tone);
}
`},ft=()=>{let o=Te,e=ie.lightRadius,r=_e.coreDisplay.map(i=>i.toFixed(3)).join(", ");return`
vec3 lightAt(LightIn l) {
float edge = smoothstep(${(o.haloSize/2).toFixed(3)}, ${(o.haloSize/2*.55).toFixed(3)}, l.r);
float halo = 0.055 / (l.r * l.r + 0.055) * edge;
float bloom = exp(-l.r * l.r / ${o.bloom.toFixed(3)});
float core = smoothstep(${(e*1.25).toFixed(4)}, ${(e*.55).toFixed(4)}, l.r);
return l.part < 0.5
? uAccent * halo * ${o.haloGain.toFixed(3)} * l.power + grain(l.frag, l.time, ${o.haloGrain.toFixed(4)}) * step(0.004, halo)
: uAccent * bloom * ${o.bloomGain.toFixed(3)} * l.power + vec3(${r}) * core * min(l.power, 1.0);
}
`},ut=()=>`
vec4 moteAt(MoteIn m) {
float d = length(m.pc);
float a = smoothstep(1.0, 0.2, d) * m.alpha;
vec3 tint = mix(vec3(dot(uAccent, vec3(0.2126, 0.7152, 0.0722))), uAccent, m.chroma);
vec3 c = vec3(0.75) + tint * m.warm * 2.5;
return vec4(c * a, 1.0);
}
`,Ze=(o,e)=>pe(`theme ${R.name}: ${o}`,e);function dt(o,e){let r=R.glsl[o],i=r||e(),s=o==="surface"&&!/\bsurfaceCover\s*\(/.test(i)?Je:"";return pe("src/theme.js: what every hook is given",Ke)+(r?Ze(`glsl.${o}`,r):pe(`src/theme.js: the void's ${o}`,i))+s}var C=o=>o!==null&&typeof o=="object"&&!Array.isArray(o);function Ue(o,e){for(let r of Object.keys(e))C(o[r])&&C(e[r])?Ue(o[r],e[r]):o[r]=e[r];return o}function et(){let o=document.documentElement;if(o.dataset.scene)return o.dataset.scene;if(o.dataset.theme)return"";let e=new URLSearchParams(location.search).get("theme")||"";return/^[a-z0-9-]+$/.test(e)&&e!=="void"?new URL(`../site/themes/${e}/scene.js`,import.meta.url).href:""}function Ce(o,e="theme"){if(!C(o))throw new TypeError("a theme is an object");let r=o.config||{};for(let s of Object.keys(r)){if(!C(fe[s]))throw new Error(`unknown config object ${s}`);if(!C(r[s]))throw new Error(`config.${s} must be an object`);Ue(fe[s],r[s])}let i=o.glsl||{};for(let s of Object.keys(i)){if(!(s in R.glsl))throw new Error(`unknown shader hook ${s}`);if(typeof i[s]!="string")throw new Error(`glsl.${s} must be a string`);R.glsl[s]=i[s]}if(o.body){let{kind:s,look:a,shape:d,mesh:u}=o.body;if(s!=="soft"&&s!=="mesh")throw new Error("body.kind is soft or mesh");if(typeof a!="string")throw new Error("body.look must be a string");if(s==="soft"&&typeof d!="string")throw new Error("a soft body needs a shape (a string)");if(s==="mesh"&&typeof u!="function")throw new Error("a mesh body needs a mesh (a function)");R.body=o.body}if(o.paint){if(typeof o.paint!="function")throw new Error("paint is a function");R.paint=o.paint}return o.uniforms&&(R.uniforms=o.uniforms),o.choose&&(R.choose=o.choose),R.name=e,R}var xe=o=>Object.fromEntries(Object.entries(o).map(([e,r])=>[e,C(r)?xe(r):r]));function Ae(o,e){for(let r of Object.keys(o))r in e||delete o[r];for(let[r,i]of Object.entries(e))C(i)&&C(o[r])?Ae(o[r],i):o[r]=C(i)?xe(i):i}var De=()=>Object.fromEntries(Object.entries(fe).filter(([,o])=>C(o))),Pe=()=>({...R,glsl:{...R.glsl}});function Fe(o){for(let e of Object.keys(R))delete R[e];Object.assign(R,o,{glsl:{...o.glsl}})}var Me={config:xe(De()),theme:Pe()};function mt(o,e,r){let i=De(),s={config:xe(i),theme:Pe()};try{return Ae(i,Me.config),Fe(Me.theme),Ce(o,e),r()}finally{Ae(i,s.config),Fe(s.theme)}}async function pt(){let o=et();if(!o)return R;try{let e=await import(o),r=document.documentElement.dataset.theme||new URLSearchParams(location.search).get("theme")||"theme";return Ce(e.default??e.theme,r)}catch(e){return console.warn(`theme ${o} could not be loaded; the scene keeps its own world`,e),R}}export{Re as a,ke as b,ge as c,ze as d,Ie as e,X as f,Oe as g,F as h,ce as i,he as j,me as k,$e as l,tt as m,rt as n,nt as o,ot as p,R as q,Qe as r,Ke as s,at as t,ct as u,ht as v,Je as w,lt as x,ft as y,ut as z,Ze as A,dt as B,Ue as C,et as D,Ce as E,mt as F,pt as G};
