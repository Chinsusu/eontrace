/* EONTRACE — White Valley, prototype 0.1
 * A dependency-free WebGL 2 walking / survival sandbox.
 * All geometry, shading, particles and audio are generated in this file.
 * No image files, external libraries, downloads, account, or server are used.
 * This is a small custom prototype renderer, not the proposed production engine.
 */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const CONFIG = Object.freeze({
  seed: 40821, worldHalf: 112, boundary: 101, terrainStep: 2,
  walkSpeed: 3.8, runSpeed: 6.4, eyeHeight: 1.68, gravity: 17, jumpSpeed: 5.5,
  mouseSensitivity: 0.0022, initialWarmth: 82, coldRate: 0.11,
  fireFuelPerWood: 75, maxFootprints: 180, footprintLifetime: 210,
  lake: {x: -23, z: -25, rx: 21, rz: 27, y: 0.08},
  camp: {x: 5, z: 3}, saveKey: 'eontrace.whitevalley.v1'
});
const canvas = $('world');
const mobile = matchMedia('(pointer: coarse)').matches;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl = canvas.getContext('webgl2', {alpha:false, antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:false});
if (!gl) {
 $('loadingText').textContent = 'Trình duyệt chưa bật WebGL 2. Hãy mở file bằng trình duyệt desktop có tăng tốc phần cứng, hoặc kiểm tra cài đặt đồ họa.';
 document.querySelector('.loader-line').style.display='none'; return;
}
try {
// ---------------------------------------------------------------------------
// 1. Math, deterministic terrain, and geometry builders
// ---------------------------------------------------------------------------
const PI=Math.PI, TAU=PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const len=(x,z)=>Math.hypot(x,z);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rand=rng(CONFIG.seed);
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const vmul=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function matmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function perspective(fov,aspect,n,f){const a=1/Math.tan(fov/2),nf=1/(n-f);return new Float32Array([a/aspect,0,0,0,0,a,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0])}
function lookAt(eye,target,up=[0,1,0]){const z=norm(vsub(eye,target)),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])}
function project(p,m){let x=p[0],y=p[1],z=p[2];const w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]}
function lakeQ(x,z){const l=CONFIG.lake;return Math.hypot((x-l.x)/l.rx,(z-l.z)/l.rz)}
function rawHeight(x,z){
 let h=.8+.88*Math.sin(x*.046)*Math.cos(z*.058)+.36*Math.sin(z*.103+x*.075);
 h+=2.4*Math.exp(-((x-40)**2+(z+30)**2)/700)+3.5*Math.exp(-((x+65)**2+(z-32)**2)/1100);
 const outer=smooth(67,111,Math.hypot(x*.89,z));h+=outer*(7+8*(.5+.5*Math.sin(x*.04+z*.019)));
 return mix(-.58,h,smooth(.91,1.19,lakeQ(x,z)));
}
const N=CONFIG.worldHalf*2/CONFIG.terrainStep;
const heights=new Float32Array((N+1)*(N+1));
for(let iz=0;iz<=N;iz++)for(let ix=0;ix<=N;ix++)heights[iz*(N+1)+ix]=rawHeight(ix*2-112,iz*2-112);
function groundHeight(x,z){
 const gx=clamp((x+112)/2,0,N-.0001),gz=clamp((z+112)/2,0,N-.0001),ix=Math.floor(gx),iz=Math.floor(gz),tx=gx-ix,tz=gz-iz;
 const a=heights[iz*(N+1)+ix],b=heights[iz*(N+1)+ix+1],c=heights[(iz+1)*(N+1)+ix],d=heights[(iz+1)*(N+1)+ix+1];
 return tx+tz<=1 ? a+(b-a)*tx+(c-a)*tz : d+(c-d)*(1-tx)+(b-d)*(1-tz);
}
const onIce=(x,z)=>lakeQ(x,z)<1.012 && groundHeight(x,z)<CONFIG.lake.y+.01;
const walkHeight=(x,z)=>onIce(x,z)?CONFIG.lake.y:groundHeight(x,z);
class Builder {
 constructor(){this.data=[];}
 tri(a,b,c,col){const n=norm(cross(vsub(b,a),vsub(c,a)));for(const p of [a,b,c])this.data.push(...p,...n,...col);return this}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col);return this}
 cone(x,y,z,r,h,col,sides=7,topR=0,rot=0){
  for(let i=0;i<sides;i++){let a=rot+i*TAU/sides,b=rot+(i+1)*TAU/sides;
   const p=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],q=[x+Math.cos(b)*r,y,z+Math.sin(b)*r],u=[x+Math.cos(a)*topR,y+h,z+Math.sin(a)*topR],v=[x+Math.cos(b)*topR,y+h,z+Math.sin(b)*topR];
   this.quad(p,u,v,q,col);if(topR)this.tri([x,y+h,z],v,u,col);
  }return this;
 }
 segment(a,b,r,col,sides=6){const axis=norm(vsub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);
  for(let i=0;i<sides;i++){let t=i*TAU/sides,s=(i+1)*TAU/sides;let p=vadd(a,vadd(vmul(u,r*Math.cos(t)),vmul(v,r*Math.sin(t)))),q=vadd(a,vadd(vmul(u,r*Math.cos(s)),vmul(v,r*Math.sin(s)))),k=vadd(p,vsub(b,a)),l=vadd(q,vsub(b,a));this.quad(p,q,l,k,col);this.tri(a,q,p,col);this.tri(b,k,l,col)}return this;
 }
 ellipsoid(x,y,z,rx,ry,rz,col,segments=8,rings=4,angle=0){
  const p=(a,t)=>{const dx=Math.cos(a)*Math.sin(t)*rx,dz=Math.sin(a)*Math.sin(t)*rz;return[x+dx*Math.cos(angle)+dz*Math.sin(angle),y+Math.cos(t)*ry,z-dx*Math.sin(angle)+dz*Math.cos(angle)]};
  for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){const a=i*TAU/segments,b=(i+1)*TAU/segments,t=j*PI/rings,s=(j+1)*PI/rings;this.quad(p(a,t),p(a,s),p(b,s),p(b,t),col)}return this;
 }
}
function gpuMesh(builder,dynamic=false){const vao=gl.createVertexArray(),buffer=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);const data=builder instanceof Builder?new Float32Array(builder.data):builder;gl.bufferData(gl.ARRAY_BUFFER,data,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}gl.bindVertexArray(null);return{vao,buffer,count:data.length/9,dynamic}}
function updateMesh(m,b){const a=new Float32Array(b.data);gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);m.count=a.length/9}
const snow=[.83,.91,.94],pine=[.15,.28,.29],wood=[.28,.20,.14],stone=[.33,.42,.46];
const terrainB=new Builder();
for(let z=0;z<N;z++)for(let x=0;x<N;x++){
 const p=(dx,dz)=>[(x+dx)*2-112,heights[(z+dz)*(N+1)+x+dx],(z+dz)*2-112];
 const c=snow.map((v,i)=>v*(.985+Math.sin(x*1.19+z*.41)*.014));
 terrainB.tri(p(0,0),p(0,1),p(1,0),c);terrainB.tri(p(1,1),p(1,0),p(0,1),c);
}
const terrainMesh=gpuMesh(terrainB);terrainB.data=null;
const worldB=new Builder(),mountB=new Builder();
const colliders=[];
// Layered snowy pines. All tree triangles are batched into a single draw call.
function pineTree(x,z,h){const y=groundHeight(x,z),r=h*.19,rot=rand()*TAU;
 worldB.cone(x,y-.12,z,.16*h/6,h*.83,wood,6,.09,rot);
 for(let j=0;j<4;j++){const k=j/4,yy=y+h*(.14+k*.66),rr=r*(1-k*.72),hh=h*(.47-k*.17);
  worldB.cone(x,yy,z,rr,hh,pine,7,0,rot+j*.13);
  worldB.cone(x,yy+hh*.075,z,rr*.96,hh*.94,snow.map((v,i)=>v*(.95+rand()*.04)),7,0,rot+j*.13);
 }
 colliders.push({x,z,r:.25+h*.018});
}
let treeCount=0;
for(let i=0;i<620&&treeCount<260;i++){
 const x=(rand()-.5)*208,z=(rand()-.5)*208;
 if(lakeQ(x,z)<1.18||Math.hypot(x-6,z-8)<13||Math.hypot(x-12,z-22)<8||Math.hypot(x,z)>107)continue;
 if(z>-7&&z<28&&x>-16&&x<7&&rand()<.87)continue;
 pineTree(x,z,4.5+rand()*6.2);treeCount++;
}
// Deliberate foreground framing, with open sightlines toward the lake.
[[-9,21,8.3],[24,12,9.8],[25,4,7.2],[-12,10,6.8],[18,-10,8.1]].forEach(v=>pineTree(...v));
for(let i=0;i<49;i++){
 const x=(rand()-.5)*187,z=(rand()-.5)*187;
 if(lakeQ(x,z)<1.08||Math.hypot(x-6,z-10)<12)continue;
 const r=.7+rand()*2.2,y=groundHeight(x,z),ry=r*(.6+rand()*.3);
 worldB.ellipsoid(x,y+ry*.36,z,r,ry,r*.77,stone,7,3,rand());
 worldB.ellipsoid(x-.08,y+ry*.79,z,r*.79,ry*.34,r*.6,snow,7,2);
 colliders.push({x,z,r:r*.83});
}
// Hand-shaped, faceted far mountains surround the playable valley.
for(let i=0;i<31;i++){
 const a=i*TAU/31+rand()*.07,r=157+rand()*65,x=Math.cos(a)*r,z=Math.sin(a)*r;
 const base=-7,width=45+rand()*35,h=32+rand()*38,pts=[];
 for(let j=0;j<9;j++){const q=j*TAU/9;pts.push([x+Math.cos(q)*width*(.75+rand()*.3),base,z+Math.sin(q)*width]);}
 const peak=[x+(rand()-.5)*17,h,z+(rand()-.5)*13];
 for(let j=0;j<9;j++){
  const p=pts[j],q=pts[(j+1)%9],m=vadd(vmul(vadd(p,q),.5),[0,h*(.20+rand()*.08),0]);
  const c=[.62+rand()*.12,.74+rand()*.10,.81+rand()*.08];
  mountB.tri(p,peak,m,c);mountB.tri(m,peak,q,snow.map(v=>v*(.88+rand()*.08)));
 }
}
const mountainMesh=gpuMesh(mountB);mountB.data=null;
// Ice is a real walkable surface, shaded with procedural fracture patterns.
const iceB=new Builder(),L=CONFIG.lake;
for(let i=0;i<100;i++){const a=i*TAU/100,b=(i+1)*TAU/100;iceB.tri([L.x,L.y,L.z],[L.x+Math.cos(b)*L.rx*1.015,L.y,L.z+Math.sin(b)*L.rz*1.015],[L.x+Math.cos(a)*L.rx*1.015,L.y,L.z+Math.sin(a)*L.rz*1.015],[.24,.53,.63])}
const iceMesh=gpuMesh(iceB);
// Camp: stone ring, charred logs, and a small hide windbreak.
const camp=CONFIG.camp,campY=groundHeight(camp.x,camp.z);
for(let i=0;i<10;i++){const a=i*TAU/10;worldB.ellipsoid(camp.x+Math.cos(a)*.78,campY+.11,camp.z+Math.sin(a)*.78,.24,.17,.2,[.30,.34,.34],6,3)}
for(let i=0;i<3;i++){const a=i*PI/3;worldB.segment([camp.x-Math.cos(a)*.62,campY+.14,camp.z-Math.sin(a)*.62],[camp.x+Math.cos(a)*.62,campY+.15,camp.z+Math.sin(a)*.62],.12,[.16,.105,.065],7)}
const sx=10,sz=1,sy=groundHeight(sx,sz);
const tentA=[sx-1.8,sy,sz-1.6],tentB=[sx+1.8,sy,sz-1.6],tentC=[sx+1.8,sy,sz+1.4],tentD=[sx-1.8,sy,sz+1.4],ridge1=[sx,sy+2.1,sz-1.8],ridge2=[sx,sy+2.1,sz+1.6];
worldB.quad(tentA,ridge1,ridge2,tentD,[.48,.38,.26]);worldB.quad(ridge1,tentB,tentC,ridge2,[.53,.43,.30]);worldB.tri(tentA,tentB,ridge1,[.37,.29,.20]);
[[tentA,ridge1],[tentB,ridge1],[tentC,ridge2],[tentD,ridge2],[ridge1,ridge2]].forEach(([a,b])=>worldB.segment(a,b,.07,wood));
colliders.push({x:sx,z:sz,r:1.5});
const worldMesh=gpuMesh(worldB);worldB.data=null;
// Collectible branches have persistent IDs, so a collected branch stays gone.
const branchLocations=[[10.7,18],[15.4,17.5],[8.0,12.2],[2,10],[-1,4],[15,7],[17,-1],[-7,14],[-11,-2],[-30,10],[29,-19],[31,29],[-8,35],[-43,3],[33,10],[1,-13],[-38,-52],[-50,-20],[38,-41],[9,36]];
const branches=branchLocations.map(([x,z],id)=>{
 const b=new Builder(),y=walkHeight(x,z)+.095,a=rand()*TAU;
 const p=(u,v,h=0)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+h,z+Math.sin(a)*u+Math.cos(a)*v];
 b.segment(p(-.52,0),p(.55,0,.04),.042,[.34,.23,.13],5);
 b.segment(p(-.02,0),p(.28,.35,.04),.029,[.39,.28,.17],5);
 b.segment(p(.20,0),p(.44,-.22,.02),.026,[.32,.22,.13],5);
 return{id,x,z,y,mesh:gpuMesh(b),taken:false};
});
const footprints=[],footMesh=gpuMesh(new Builder(),true),flameMesh=gpuMesh(new Builder(),true);
// ---------------------------------------------------------------------------
// 2. WebGL programs: physical geometry, soft shadows, sky and particles
// ---------------------------------------------------------------------------
function makeProgram(vs,fs){
 const compile=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs),p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;
}
const meshVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;layout(location=1) in vec3 aNormal;layout(location=2) in vec3 aColor;
uniform mat4 uVP,uLightVP;out vec3 vPosition,vNormal,vColor;out vec4 vShadow;
void main(){vPosition=aPosition;vNormal=aNormal;vColor=aColor;vShadow=uLightVP*vec4(aPosition,1.0);gl_Position=uVP*vec4(aPosition,1.0);}`;
const meshFS=`#version 300 es
precision highp float;
in vec3 vPosition,vNormal,vColor;in vec4 vShadow;out vec4 outColor;
uniform vec3 uEye;uniform vec4 uFire;uniform sampler2D uShadow;uniform int uKind;uniform float uTime,uHighlight,uShadows;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 hash2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float cracks(vec2 x){vec2 n=floor(x),f=fract(x);float d1=8.0,d2=8.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));vec2 r=o+hash2(n+o)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}return 1.0-smoothstep(.005,.055,d2-d1);}
float shadow(vec3 n){if(uShadows<.5)return 1.0;vec3 p=vShadow.xyz/vShadow.w*.5+.5;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.0)return 1.0;float s=0.0;float bias=max(.0011,.0023*(1.0-dot(n,normalize(vec3(-.55,.82,-.39)))));for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 off=(vec2(float(i),float(j))-.5)/1024.0;s+=p.z-bias<texture(uShadow,p.xy+off).r?1.0:0.0;}return .26+.74*s*.25;}
void main(){
 vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;
 vec3 l=normalize(vec3(-.55,.82,-.39));vec3 view=normalize(uEye-vPosition);vec3 col=vColor;
 float diffuse=max(dot(n,l),0.0),sh=shadow(n);
 col*=vec3(.56,.67,.75)+vec3(.65,.57,.44)*diffuse*sh;
 float grain=hash(floor(vPosition.xz*19.0));col*=.993+grain*.015;
 if(uKind==1){float c=cracks(vPosition.xz*.28);float fine=cracks(vPosition.xz*1.15);col=vec3(.22,.47,.57)+c*vec3(.25,.29,.28)+fine*.018;float f=pow(1.0-max(dot(n,view),0.0),3.0);col=mix(col,vec3(.71,.83,.87),f*.6);float spec=pow(max(dot(reflect(-l,n),view),0.0),85.0);col+=spec*vec3(1.0,.83,.59)*.7;col*=.77+.23*sh;}
 if(uKind==2){col=vColor;}
 if(uKind==3){col=vColor;}
 float fd=length(vPosition-uFire.xyz);col+=vec3(1.0,.37,.055)*uFire.w/(1.0+fd*fd*.75)*max(.18,dot(n,normalize(uFire.xyz-vPosition)));
 col+=uHighlight*vec3(.18,.12,.04);
 float dist=length(vPosition-uEye);float fog=1.0-exp(-pow(dist/225.0,1.65));col=mix(col,vec3(.73,.83,.87),clamp(fog,0.0,.98));
 outColor=vec4(col,1.0);
}`;
const meshProgram=makeProgram(meshVS,meshFS);
const uniform=(program,n)=>gl.getUniformLocation(program,n);
const mu={};for(const n of ['VP','LightVP','Eye','Fire','Shadow','Kind','Time','Highlight','Shadows'])mu[n]=uniform(meshProgram,'u'+n);
const shadowProgram=makeProgram(`#version 300 es
layout(location=0) in vec3 aPosition;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aPosition,1.);}`,`#version 300 es
precision highp float;void main(){}`);
const lightVP=matmul(ortho(-110,110,-110,110,1,330),lookAt([-96,145,-68],[0,0,0]));
const shadowTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1024,1024,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const shadowFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFBO);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);const shadowOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
function draw(m){if(!m.count)return;gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)}
if(shadowOK){gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFBO);gl.viewport(0,0,1024,1024);gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shadowProgram);gl.uniformMatrix4fv(uniform(shadowProgram,'uVP'),false,lightVP);draw(terrainMesh);draw(worldMesh);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
const skyProgram=makeProgram(`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUV=p;gl_Position=vec4(p*2.0-1.0,1.0,1.0);}`,`#version 300 es
precision highp float;in vec2 vUV;out vec4 outColor;uniform vec3 uForward,uRight,uUp;uniform float uAspect,uTanFov,uTime;
void main(){vec2 p=vUV*2.0-1.0;vec3 ray=normalize(uForward+uRight*p.x*uAspect*uTanFov+uUp*p.y*uTanFov);float t=smoothstep(-.06,.76,ray.y);vec3 col=mix(vec3(.76,.85,.88),vec3(.24,.43,.56),t);vec3 sun=normalize(vec3(-.55,.46,-.72));float d=max(dot(ray,sun),0.0);col+=vec3(.23,.16,.06)*pow(d,18.0);col+=vec3(.18,.12,.03)*pow(d,190.0);float disc=smoothstep(.99925,.99965,d);col=mix(col,vec3(1.,.97,.86),disc*.95);float band=sin(ray.x*9.+ray.z*7.+sin(ray.z*5.)*2.);float cloud=smoothstep(.55,.94,band)*smoothstep(.02,.25,ray.y)*(1.-smoothstep(.28,.6,ray.y))*.12;col=mix(col,vec3(.86,.9,.91),cloud);outColor=vec4(col,1.);}`);
const su={};for(const n of ['Forward','Right','Up','Aspect','TanFov','Time'])su[n]=uniform(skyProgram,'u'+n);
const particleProgram=makeProgram(`#version 300 es
precision highp float;layout(location=0) in vec3 aPosition;layout(location=1) in vec3 aColor;layout(location=2) in float aSize;layout(location=3) in float aAlpha;uniform mat4 uVP;uniform vec3 uEye;uniform float uHeight;out vec3 vColor;out float vAlpha;
void main(){gl_Position=uVP*vec4(aPosition,1.0);gl_PointSize=clamp(aSize*uHeight/max(1.,distance(aPosition,uEye)),1.,90.);vColor=aColor;vAlpha=aAlpha;}`,`#version 300 es
precision highp float;in vec3 vColor;in float vAlpha;out vec4 outColor;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=(1.-smoothstep(.1,1.,d))*vAlpha;outColor=vec4(vColor,a);}`);
const particleVAO=gl.createVertexArray(),particleBuffer=gl.createBuffer();gl.bindVertexArray(particleVAO);gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);[3,3,1,1].forEach((size,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,32,[0,12,24,28][i])});gl.bindVertexArray(null);
const pu={};for(const n of ['VP','Eye','Height'])pu[n]=uniform(particleProgram,'u'+n);
const snowSeeds=Array.from({length:520},()=>[rand(),rand(),rand(),rand()]);
// ---------------------------------------------------------------------------
// 3. Player, local save, simple warmth and fire simulation
// ---------------------------------------------------------------------------
let player={x:12,z:22,y:walkHeight(12,22),yaw:-.42,pitch:-.025,vx:0,vz:0,vy:0,grounded:true,stamina:100,warmth:CONFIG.initialWarmth,wood:0,distance:0};
let state={started:false,playing:false,time:0,fireFuel:0,everLit:false,visitedIce:false,warmed:false,gathered:0};
let saveAvailable=true,hasSave=false,quality='auto',soundOn=true,lastTarget=null,footSide=1,stepAccum=0,bob=0,toastTimer=0,uiAccumulator=0,saveAccumulator=0,frames=0,fps=0,fpsT=0,elapsedReal=0;
let introTimeout=0,velocityIce=false;
const keys=new Set(),stick={x:0,y:0};let touchSprint=false,dragging=false,lastMouseX=0,lastMouseY=0,lookPointer=null,lastLookX=0,lastLookY=0;
const saveData=()=>({version:1,seed:CONFIG.seed,player:{x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch,stamina:player.stamina,warmth:player.warmth,wood:player.wood,distance:player.distance},state:{time:state.time,fireFuel:state.fireFuel,everLit:state.everLit,visitedIce:state.visitedIce,warmed:state.warmed,gathered:state.gathered},taken:branches.filter(b=>b.taken).map(b=>b.id),footprints:footprints.slice(-CONFIG.maxFootprints),settings:{quality,soundOn}});
function save(){try{localStorage.setItem(CONFIG.saveKey,JSON.stringify(saveData()));hasSave=true;saveAvailable=true;return true}catch(e){saveAvailable=false;return false}}
function load(){try{
 const d=JSON.parse(localStorage.getItem(CONFIG.saveKey)||'null');if(!d||d.version!==1||d.seed!==CONFIG.seed)return;
 const p=d.player;if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.hypot(p.x,p.z)>105)return;
 for(const k of ['x','z','yaw','pitch','stamina','warmth','wood','distance'])if(Number.isFinite(p[k]))player[k]=p[k];
 player.stamina=clamp(player.stamina,0,100);player.warmth=clamp(player.warmth,0,100);player.wood=clamp(Math.floor(player.wood),0,999);player.pitch=clamp(player.pitch,-1.4,1.4);player.y=walkHeight(player.x,player.z);
 const st=d.state||{};for(const k of ['time','fireFuel','gathered'])if(Number.isFinite(st[k]))state[k]=Math.max(0,st[k]);for(const k of ['everLit','visitedIce','warmed'])state[k]=!!st[k];
 if(Array.isArray(d.taken))branches.forEach(b=>b.taken=d.taken.includes(b.id));
 if(Array.isArray(d.footprints))for(const f of d.footprints.slice(-CONFIG.maxFootprints))if([f.x,f.z,f.yaw,f.time,f.side].every(Number.isFinite))footprints.push(f);
 if(d.settings){soundOn=d.settings.soundOn!==false;if(['auto','low','high'].includes(d.settings.quality))quality=d.settings.quality;}
 hasSave=true;
 }catch(e){saveAvailable=false}}
load();
function toast(text,seconds=4){$('toast').textContent=text;$('toast').classList.add('show');toastTimer=seconds;}
function resetGame(){
 try{localStorage.removeItem(CONFIG.saveKey)}catch(e){}
 player={x:12,z:22,y:walkHeight(12,22),yaw:-.42,pitch:-.025,vx:0,vz:0,vy:0,grounded:true,stamina:100,warmth:82,wood:0,distance:0};
 state={started:false,playing:false,time:0,fireFuel:0,everLit:false,visitedIce:false,warmed:false,gathered:0};
 branches.forEach(b=>b.taken=false);footprints.length=0;hasSave=false;lastTarget=null;stepAccum=0;saveAccumulator=0;updateMenu();renderFootprints();updateUI();
}
function findTarget(){
 const cd=Math.hypot(player.x-camp.x,player.z-camp.z);if(cd<2.8)return{type:'fire',distance:cd};
 let target=null,best=2.7;const fx=Math.sin(player.yaw),fz=-Math.cos(player.yaw);
 for(const b of branches){if(b.taken)continue;const dx=b.x-player.x,dz=b.z-player.z,d=Math.hypot(dx,dz);if(d<best&&(d<1.15||(dx*fx+dz*fz)/d>.18)){best=d;target={type:'branch',branch:b,distance:d}}}
 return target;
}
function interact(){if(!state.playing)return;const t=findTarget();if(!t){toast('Lại gần cành khô hoặc vòng đá ở khu trại.',2.5);return}
 if(t.type==='branch'){t.branch.taken=true;player.wood++;state.gathered++;chime(540,.07);toast(player.wood<3?`Nhặt được cành khô. Cần thêm ${3-player.wood} cành để nhóm lửa.`:'Đã có đủ củi. Mang về vòng đá để nhóm lửa.',3);save();}
 else if(state.fireFuel<=0){if(player.wood>=3){player.wood-=3;state.fireFuel=CONFIG.fireFuelPerWood*3;state.everLit=true;chime(280,.18);toast('Lửa đã cháy. Đứng gần để hồi phục độ ấm.',5);save();}else toast(`Cần 3 cành khô để nhóm lửa. Bạn đang có ${player.wood}.`,3);}
 else if(player.wood>0){player.wood--;state.fireFuel+=CONFIG.fireFuelPerWood;toast('Thêm củi: ngọn lửa sẽ cháy lâu hơn.',3);save();}
 else toast('Bạn đang sưởi ấm. Tìm thêm cành khô để duy trì ngọn lửa.',3);
 updateUI();
}
function resolveCollision(x,z){
 const r=Math.hypot(x,z);if(r>CONFIG.boundary){x=x/r*CONFIG.boundary;z=z/r*CONFIG.boundary;if(state.time>5&&toastTimer<=0)toast('Sương dày ở rìa thung lũng. Bản mẫu kết thúc tại đây.',4);}
 for(const c of colliders){let dx=x-c.x,dz=z-c.z,dist=Math.hypot(dx,dz),min=c.r+.28;if(dist<min){if(dist<.0001){dx=1;dz=0;dist=1;}x=c.x+dx/dist*min;z=c.z+dz/dist*min;}}
 return[x,z];
}
function addFootprint(){if(onIce(player.x,player.z))return;footSide*=-1;const sx=Math.cos(player.yaw)*.135*footSide,sz=Math.sin(player.yaw)*.135*footSide;footprints.push({x:player.x+sx,z:player.z+sz,yaw:player.yaw,time:state.time,side:footSide});if(footprints.length>CONFIG.maxFootprints)footprints.shift();}
function renderFootprints(){const b=new Builder();for(const f of footprints){const fade=clamp(1-(state.time-f.time)/CONFIG.footprintLifetime,0,1);if(!fade)continue;const col=[mix(.83,.49,fade*.65),mix(.91,.65,fade*.65),mix(.94,.72,fade*.65)];let pts=[];for(let i=0;i<8;i++){const a=i*TAU/8,xx=Math.cos(a)*.095,zz=Math.sin(a)*.18;const x=f.x+xx*Math.cos(f.yaw)-zz*Math.sin(f.yaw),z=f.z+xx*Math.sin(f.yaw)+zz*Math.cos(f.yaw);pts.push([x,groundHeight(x,z)+.024,z]);}const c=[f.x,groundHeight(f.x,f.z)+.024,f.z];for(let i=0;i<8;i++)b.tri(c,pts[(i+1)%8],pts[i],col);}updateMesh(footMesh,b)}
renderFootprints();
function jump(){if(state.playing&&player.grounded&&player.stamina>7){player.vy=CONFIG.jumpSpeed;player.grounded=false;player.stamina-=7}}
function tick(dt){
 state.time+=dt;const ice=onIce(player.x,player.z);velocityIce=ice;
 let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stick.y;
 let right=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+stick.x;
 if(keys.has('ArrowLeft'))player.yaw-=dt*1.35;if(keys.has('ArrowRight'))player.yaw+=dt*1.35;
 const mag=Math.hypot(forward,right);if(mag>1){forward/=mag;right/=mag;}
 const moving=mag>.08,sprint=moving&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||touchSprint)&&player.stamina>2;
 const speed=(sprint?CONFIG.runSpeed:CONFIG.walkSpeed)*(player.warmth<15?.77:1);
 let dx=(Math.sin(player.yaw)*forward+Math.cos(player.yaw)*right)*speed,dz=(-Math.cos(player.yaw)*forward+Math.sin(player.yaw)*right)*speed;
 const response=ice?2.3:14,factor=1-Math.exp(-dt*response);player.vx=mix(player.vx,dx,factor);player.vz=mix(player.vz,dz,factor);
 const oldX=player.x,oldZ=player.z;let [nx,nz]=resolveCollision(player.x+player.vx*dt,player.z+player.vz*dt);
 // Reject steep steps, but keep sliding along slopes instead of teleporting up cliffs.
 if(walkHeight(nx,nz)-walkHeight(player.x,player.z)>.58){nx=player.x;nz=player.z;player.vx*=.3;player.vz*=.3;}
 player.x=nx;player.z=nz;const d=Math.hypot(nx-oldX,nz-oldZ);player.distance+=d;
 const floor=walkHeight(nx,nz);
 if(player.grounded&&player.vy<=0){player.y=floor;}else{player.vy-=CONFIG.gravity*dt;player.y+=player.vy*dt;if(player.y<=floor){player.y=floor;player.vy=0;player.grounded=true;}}
 if(player.grounded&&d>.0001){stepAccum+=d;bob+=d*(sprint?1.5:1.7);if(stepAccum>(sprint?1.42:1.14)){stepAccum=0;addFootprint();footstep(ice,sprint);renderFootprints();}}
 player.stamina=clamp(player.stamina+(sprint?-19:13)*dt,0,100);
 const fireDistance=Math.hypot(player.x-camp.x,player.z-camp.z),warm=state.fireFuel>0&&fireDistance<5;
 player.warmth=clamp(player.warmth+(warm?8*(1-fireDistance/6):-CONFIG.coldRate*(ice?1.35:1))*dt,5,100);
 if(state.fireFuel>0){state.fireFuel=Math.max(0,state.fireFuel-dt);if(state.fireFuel===0)toast('Ngọn lửa đã tắt. Bạn có thể nhóm lại bằng 3 cành khô.',5);}
 if(warm&&player.warmth>96&&!state.warmed){state.warmed=true;toast('Một nơi để trở về. Khám phá hồ băng, rồi nhìn lại dấu chân mình.',6);save();}
 if(ice&&!state.visitedIce){state.visitedIce=true;toast('Mặt băng trơn: thả phím, bạn vẫn trượt thêm một đoạn.',5);save();}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
 if(state.time>23)$('helpStrip').classList.remove('visible');
 uiAccumulator+=dt;saveAccumulator+=dt;
 if(uiAccumulator>.1){uiAccumulator=0;lastTarget=findTarget();updateUI();}
 if(saveAccumulator>6){saveAccumulator=0;save();renderFootprints();}
 if(audio.ctx){audio.windGain.gain.setTargetAtTime(soundOn?.045:0,audio.ctx.currentTime,.35);audio.fireGain.gain.setTargetAtTime(soundOn&&state.fireFuel>0?Math.max(0,.065-fireDistance*.006):0,audio.ctx.currentTime,.2);}
}
// ---------------------------------------------------------------------------
// 4. Procedural sound. Browsers only start audio after the start-button gesture.
// ---------------------------------------------------------------------------
const audio={ctx:null,windGain:null,fireGain:null};
function startAudio(){
 try{
  if(!audio.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=audio.ctx=new AC();
   const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),arr=noise.getChannelData(0);let prev=0;
   for(let i=0;i<arr.length;i++){prev=(prev+Math.random()*.12-.06)/1.02;arr[i]=prev*3.2;}
   for(const kind of ['wind','fire']){const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;src.playbackRate.value=kind==='wind'?.65:1.7;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=kind==='wind'?570:1300;const gain=ctx.createGain();gain.gain.value=0;src.connect(filter).connect(gain).connect(ctx.destination);src.start();audio[kind+'Gain']=gain;}
  }audio.ctx.resume().catch(()=>{});
 }catch(e){console.info('Audio unavailable:',e.message);}
}
function footstep(ice,sprint){if(!soundOn||!audio.ctx||audio.ctx.state!=='running')return;const ctx=audio.ctx,duration=ice?.075:.135,b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++){const t=i/a.length;a[i]=(Math.random()*2-1)*Math.pow(1-t,2)*(ice?.25:.65)}const src=ctx.createBufferSource();src.buffer=b;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=ice?1800:720;const g=ctx.createGain();g.gain.value=sprint?.22:.15;src.connect(f).connect(g).connect(ctx.destination);src.start();src.onended=()=>{src.disconnect();f.disconnect();g.disconnect()};}
function chime(hz,duration){if(!soundOn||!audio.ctx)return;const c=audio.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(hz,c.currentTime);o.frequency.exponentialRampToValueAtTime(hz*.6,c.currentTime+duration);g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+duration);o.onended=()=>{o.disconnect();g.disconnect()};}
function mute(){soundOn=!soundOn;$('soundBtn').style.opacity=soundOn?'1':'.45';$('soundBtn').setAttribute('aria-pressed',String(soundOn));if(audio.ctx){audio.windGain.gain.setTargetAtTime(0,audio.ctx.currentTime,.05);audio.fireGain.gain.setTargetAtTime(0,audio.ctx.currentTime,.05);}save();}
// ---------------------------------------------------------------------------
// 5. HUD and input. Mouse lock has a drag-to-look fallback for restrictive hosts.
// ---------------------------------------------------------------------------
const cc=$('compassCanvas').getContext('2d');
function renderCompass(){
 cc.clearRect(0,0,600,76);const heading=((player.yaw*180/PI)%360+360)%360,center=300;
 for(let k=-8;k<=8;k++){const value=Math.round(heading/15)*15+k*15,diff=value-heading,x=center+diff*3.2;if(x<5||x>595)continue;const a=1-Math.abs(x-center)/310;const dir=((value%360)+360)%360,cardinal=dir%90===0;
  cc.globalAlpha=a;cc.strokeStyle='#d9e7e9';cc.lineWidth=1;cc.beginPath();cc.moveTo(x,42);cc.lineTo(x,cardinal?29:35);cc.stroke();cc.textAlign='center';cc.fillStyle=cardinal?'#f4e7d0':'#c4d7de';cc.font=cardinal?'16px Segoe UI, sans-serif':'11px monospace';if(cardinal)cc.fillText(['B','Đ','N','T'][dir/90],x,19);else if(dir%30===0)cc.fillText(String(dir),x,22);
 }cc.globalAlpha=1;
}
function updateUI(){
 $('warmNum').textContent=`${Math.round(player.warmth)}%`;$('warmBar').style.width=player.warmth+'%';$('staminaNum').textContent=`${Math.round(player.stamina)}%`;$('staminaBar').style.width=player.stamina+'%';$('woodNum').textContent=player.wood;
 $('frost').style.opacity=String(clamp((50-player.warmth)/80,0,.50));
 $('coord').textContent=`X ${player.x>=0?'+':''}${Math.round(player.x)} · Z ${player.z>=0?'+':''}${Math.round(player.z)} · ${Math.round(player.distance)} m đã đi`;
 const fireDist=Math.hypot(player.x-camp.x,player.z-camp.z);
 $('location').textContent=onIce(player.x,player.z)?'Hồ Gương Băng':fireDist<9?'Khu trại đầu tiên':player.x>25?'Rừng Tuyết':'Thung lũng Trắng';
 const mins=8*60+17+Math.floor(state.time/8);$('clock').textContent=String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
 const t=lastTarget;
 $('prompt').classList.toggle('show',!!t&&state.playing);$('reticle').classList.toggle('target',!!t);
 if(t){if(t.type==='branch'){$('promptText').textContent='Nhặt cành khô';$('promptSub').textContent='Một chút củi, một cơ hội giữ ấm.';}
 else{$('promptText').textContent=state.fireFuel>0?(player.wood?'Thêm 1 cành khô':'Sưởi ấm bên lửa'):'Nhóm lửa trại';$('promptSub').textContent=state.fireFuel>0?`Nhiên liệu còn ${Math.ceil(state.fireFuel)} giây`:`Cần 3 cành khô · Đang có ${player.wood}`;}}
 if(state.fireFuel>0){$('objLabel').textContent='MỘT NƠI ĐỂ TRỞ VỀ';$('objText').textContent=state.warmed?'Khám phá hồ băng. Thế giới ghi nhớ dấu chân bạn.':'Lại gần lửa trại để hồi phục độ ấm.';}
 else if(state.everLit){$('objLabel').textContent='GIỮ NGỌN LỬA';$('objText').textContent='Lửa đã tắt. Dùng 3 cành khô để nhóm lại.';}
 else{$('objLabel').textContent='ĐỐM LỬA ĐẦU TIÊN';$('objText').textContent=player.wood>=3?'Về vòng đá ở trại, nhấn E để nhóm lửa.':`Tìm 3 cành khô quanh khu trại. (${Math.min(player.wood,3)}/3)`;}
 document.querySelectorAll('.steps i').forEach((el,i)=>el.classList.toggle('done',state.everLit||player.wood>i));
 $('touchUse').textContent=t?.type==='fire'?'LỬA / E':'NHẶT / E';
 renderCompass();
}
function updateMenu(){
 const resumed=state.started||hasSave;
 $('introTag').textContent=resumed?'01 / MỘT KHOẢNH KHẮC GIỮA TUYẾT':'01 / KHỞI ĐẦU GIỮA BĂNG TUYẾT';
 $('introTitle').innerHTML=resumed?'Thế giới<br><em>đợi bước bạn.</em>':'Thế giới mới.<br><em>Dấu chân đầu.</em>';
 $('introDesc').textContent=resumed?'Thung lũng đang tạm dừng. Trở lại ngọn lửa, đi tiếp qua hồ băng, hoặc nhìn những dấu chân mình đã để lại.':'Bạn tỉnh dậy trong một thung lũng lạnh giá. Không có gì ngoài đôi chân, chút kiến thức và một thế giới chưa biết tên bạn.';
 $('startText').textContent=resumed?'TIẾP TỤC HÀNH TRÌNH':'BƯỚC VÀO THẾ GIỚI';
 $('reset').style.display=resumed?'block':'none';$('saveNote').style.display=resumed?'block':'none';$('saveNote').textContent=saveAvailable?'Tiến trình được lưu trên trình duyệt này.':'Trình duyệt đang chặn lưu cục bộ. Phiên chơi vẫn hoạt động.';
 $('qualityBtn').textContent=quality==='auto'?'Tự động':quality==='high'?'Cao':'Nhẹ';
 if(mobile)$('introControls').innerHTML='<b>CẦN ĐIỀU KHIỂN</b><span>Bên trái để di chuyển</span><b>VUỐT MÀN HÌNH</b><span>Nửa phải để nhìn quanh</span><b>CÁC NÚT TRÒN</b><span>Nhảy, chạy và tương tác</span>';
}
function pause(){if(!state.playing)return;state.playing=false;keys.clear();stick.x=stick.y=0;touchSprint=false;$('touchRun').style.background='#19343d66';dragging=false;player.vx=player.vz=0;$('thumb').style.transform='';$('intro').classList.remove('hidden');$('reticle').style.display='none';$('touchUI').classList.remove('on');$('prompt').classList.remove('show');if(document.pointerLockElement===canvas)document.exitPointerLock();if(audio.ctx){audio.windGain.gain.setTargetAtTime(0,audio.ctx.currentTime,.15);audio.fireGain.gain.setTargetAtTime(0,audio.ctx.currentTime,.15);}save();updateMenu();}
let everLocked=false;
function lockMouse(){
 if(mobile)return;
 try{const p=canvas.requestPointerLock?.();if(p&&typeof p.catch==='function')p.catch(()=>{if(state.playing)toast('Giữ và kéo chuột trên cảnh để nhìn quanh.',4);$('fallbackNote').style.display='block';});if(!canvas.requestPointerLock)$('fallbackNote').style.display='block';}
 catch(e){$('fallbackNote').style.display='block';toast('Giữ và kéo chuột trên cảnh để nhìn quanh.',4);}
}
function start(){startAudio();state.started=true;state.playing=true;keys.clear();$('intro').classList.add('hidden');$('vitals').classList.add('on');$('objective').classList.add('on');$('reticle').style.display='block';$('touchUI').classList.toggle('on',mobile);$('helpStrip').classList.toggle('visible',state.time<23);canvas.focus();lockMouse();lastTarget=findTarget();updateUI();if(state.time<1)toast('Có cành khô gần nơi bạn đứng. Lại gần và nhấn E để nhặt.',5);save();}
$('startBtn').addEventListener('click',start);$('helpBtn').addEventListener('click',()=>state.playing?pause():start());$('soundBtn').addEventListener('click',mute);
let resetArmed=false;$('reset').addEventListener('click',()=>{if(!resetArmed){resetArmed=true;$('reset').textContent='Bấm lần nữa để xóa bản lưu và bắt đầu lại';setTimeout(()=>{resetArmed=false;$('reset').textContent='Bắt đầu lại từ đầu'},4000);return}resetArmed=false;resetGame();});
$('qualityBtn').addEventListener('click',()=>{quality=quality==='auto'?'high':quality==='high'?'low':'auto';updateMenu();resize();save();});
window.addEventListener('keydown',e=>{
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(e.code)&&state.playing)e.preventDefault();
 if(e.code==='Escape'){if(state.playing)pause();return}
 if(!state.playing)return;keys.add(e.code);if(e.repeat)return;
 if(e.code==='Space')jump();if(e.code==='KeyE')interact();if(e.code==='KeyM')mute();if(e.code==='KeyH')$('ui').classList.toggle('hidden-ui');
 if(e.code==='KeyF'){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.().catch(()=>{});}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();if(state.playing)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.playing)pause()});
document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===canvas;if(locked){everLocked=true;$('fallbackNote').style.display='none';}else if(everLocked&&state.playing){everLocked=false;pause();}});
document.addEventListener('pointerlockerror',()=>{$('fallbackNote').style.display='block';});
function look(dx,dy,s=CONFIG.mouseSensitivity){player.yaw+=dx*s;player.pitch=clamp(player.pitch-dy*s,-1.42,1.40);}
document.addEventListener('mousemove',e=>{if(!state.playing||mobile)return;if(document.pointerLockElement===canvas)look(e.movementX,e.movementY);else if(dragging){look(e.clientX-lastMouseX,e.clientY-lastMouseY);lastMouseX=e.clientX;lastMouseY=e.clientY;}});
canvas.addEventListener('mousedown',e=>{if(!state.playing||e.button!==0)return;dragging=true;lastMouseX=e.clientX;lastMouseY=e.clientY;});
window.addEventListener('mouseup',()=>dragging=false);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(!mobile||!state.playing||lookPointer!==null)return;lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!state.playing||e.pointerId!==lookPointer)return;look(e.clientX-lastLookX,e.clientY-lastLookY,.004);lastLookX=e.clientX;lastLookY=e.clientY;});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(e.pointerId===lookPointer)lookPointer=null;});
let stickPointer=null;
function updateStick(e){const r=$('joystick').getBoundingClientRect(),max=r.width*.32;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y);if(d>max){x*=max/d;y*=max/d;}stick.x=x/max;stick.y=y/max;$('thumb').style.transform=`translate(${x}px,${y}px)`;}
$('joystick').addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;$('joystick').setPointerCapture(e.pointerId);updateStick(e);});
$('joystick').addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)updateStick(e);});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('joystick').addEventListener(ev,e=>{if(e.pointerId===stickPointer){stickPointer=null;stick.x=stick.y=0;$('thumb').style.transform='';}});
$('touchUse').addEventListener('pointerdown',e=>{e.preventDefault();interact()});$('touchJump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
$('touchRun').addEventListener('pointerdown',e=>{e.preventDefault();touchSprint=!touchSprint;$('touchRun').style.background=touchSprint?'#947b55aa':'#19343d66';});$('touchPause').addEventListener('click',pause);
window.addEventListener('beforeunload',()=>{if(state.started)save()});
// ---------------------------------------------------------------------------
// 6. Drawing. Static scenery is batched; only flames, particles and tracks change.
// ---------------------------------------------------------------------------
let VP=null,eye=null,renderScale=1,drawCalls=0;
function resize(){const cap=quality==='low'?.85:quality==='high'?1.75:mobile?1.1:1.4;renderScale=Math.min(window.devicePixelRatio||1,cap);canvas.width=Math.max(1,Math.round(innerWidth*renderScale));canvas.height=Math.max(1,Math.round(innerHeight*renderScale));}
window.addEventListener('resize',resize);resize();
function updateFlames(){const b=new Builder();if(state.fireFuel>0){
 for(let i=0;i<6;i++){const a=i*TAU/6+state.time*.3,h=.45+.26*Math.sin(state.time*(4+i*.3)+i)+.35*(i===0),r=.17+(i===0?.12:0),x=camp.x+Math.cos(a)*.22,z=camp.z+Math.sin(a)*.22,y=campY+.19;
 b.cone(x,y,z,r,h,[1,.44+.04*i,.065],5,0,state.time*.2);b.cone(x,y+.02,z,r*.53,h*.58,[1,.85,.38],5);}
 }updateMesh(flameMesh,b);}
const particleData=new Float32Array((520+64)*8);
function renderParticles(){
 let count=0;const append=(x,y,z,r,g,b,size,alpha)=>{const i=count++*8;particleData[i]=x;particleData[i+1]=y;particleData[i+2]=z;particleData[i+3]=r;particleData[i+4]=g;particleData[i+5]=b;particleData[i+6]=size;particleData[i+7]=alpha;};
 const t=state.time,n=quality==='low'?160:mobile?260:520;
 for(let i=0;i<n;i++){const s=snowSeeds[i],span=47;let x=s[0]*span+t*(.35+s[3]*.4),z=s[2]*span+t*.2;x+=Math.floor((player.x-x+span/2)/span)*span;z+=Math.floor((player.z-z+span/2)/span)*span;const y=player.y+((s[1]*21-t*(.55+s[3]*.5))%21+21)%21-3;append(x+Math.sin(t*.4+s[2]*6)*.32,y,z,.94,.98,1,.028+s[3]*.025,.44+s[3]*.28);}
 if(state.fireFuel>0){
  // Warm soft particles serve as a glow without external sprite textures.
  append(camp.x,campY+.55,camp.z,1,.43,.08,1.45,.12);
  for(let i=0;i<25;i++){const s=snowSeeds[i],life=(t*.35+s[0])%1,a=s[2]*TAU;append(camp.x+Math.cos(a)*life*.55,campY+.45+life*2.2,camp.z+Math.sin(a)*life*.55,1,.58+.3*s[1],.13,.015+s[3]*.017,(1-life)*.9);}
  for(let i=0;i<10;i++){const life=(t*.11+i*.1)%1;append(camp.x+life*.7+Math.sin(life*6+i)*.14,campY+.85+life*4.7,camp.z+life*.2,.55,.59,.60,.45+life*.8,(1-life)*.105);}
 }
 // A faint warm glint helps locate wood, but only within a few meters.
 for(const b of branches){if(b.taken||Math.hypot(b.x-player.x,b.z-player.z)>9)continue;append(b.x,b.y+.20+Math.sin(t*2+b.id)*.04,b.z,1,.80,.40,.07,.65);if(count>=584)break;}
 gl.useProgram(particleProgram);gl.uniformMatrix4fv(pu.VP,false,VP);gl.uniform3fv(pu.Eye,eye);gl.uniform1f(pu.Height,canvas.height);gl.bindVertexArray(particleVAO);gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);gl.bufferData(gl.ARRAY_BUFFER,particleData.subarray(0,count*8),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,count);gl.depthMask(true);gl.disable(gl.BLEND);
}
function render(){
 const moving=Math.hypot(player.vx,player.vz)>.25&&player.grounded&&state.playing;
 const headBob=reduceMotion?0:moving?Math.sin(bob*TAU)*.018:0;
 eye=[player.x,player.y+CONFIG.eyeHeight+headBob,player.z];
 const cy=Math.cos(player.yaw),sy=Math.sin(player.yaw),cp=Math.cos(player.pitch),sp=Math.sin(player.pitch);
 const forward=[sy*cp,sp,-cy*cp],right=[cy,0,sy],up=[-sy*sp,cp,cy*sp];
 const fov=68*PI/180,aspect=canvas.width/canvas.height;
 VP=matmul(perspective(fov,aspect,.08,550),lookAt(eye,vadd(eye,forward)));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.73,.83,.87,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(skyProgram);gl.uniform3fv(su.Forward,forward);gl.uniform3fv(su.Right,right);gl.uniform3fv(su.Up,up);gl.uniform1f(su.Aspect,aspect);gl.uniform1f(su.TanFov,Math.tan(fov/2));gl.uniform1f(su.Time,state.time);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(meshProgram);gl.uniformMatrix4fv(mu.VP,false,VP);gl.uniformMatrix4fv(mu.LightVP,false,lightVP);gl.uniform3fv(mu.Eye,eye);gl.uniform4f(mu.Fire,camp.x,campY+.6,camp.z,state.fireFuel>0?1.1+Math.sin(state.time*9)*.12:0);gl.uniform1f(mu.Time,state.time);gl.uniform1f(mu.Highlight,0);gl.uniform1f(mu.Shadows,shadowOK&&quality!=='low'?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.uniform1i(mu.Shadow,0);
 gl.uniform1i(mu.Kind,0);draw(mountainMesh);draw(terrainMesh);draw(worldMesh);
 gl.uniform1i(mu.Kind,1);draw(iceMesh);gl.uniform1i(mu.Kind,0);
 for(const b of branches){if(b.taken)continue;gl.uniform1f(mu.Highlight,(lastTarget?.type==='branch'&&lastTarget.branch===b) ? .65 : 0);draw(b.mesh)}gl.uniform1f(mu.Highlight,0);
 gl.uniform1i(mu.Kind,3);draw(footMesh);gl.uniform1i(mu.Kind,2);updateFlames();draw(flameMesh);
 renderParticles();
 if(state.playing){const cp=project([camp.x,campY+1.4,camp.z],VP),d=Math.hypot(player.x-camp.x,player.z-camp.z);const visible=cp[2]>0&&Math.abs(cp[0])<.94&&Math.abs(cp[1])<.72&&d>5.4;
  $('campMarker').style.display=visible?'block':'none';if(visible){$('campMarker').style.left=(cp[0]*.5+.5)*innerWidth+'px';$('campMarker').style.top=(-cp[1]*.5+.5)*innerHeight+'px';$('campDist').textContent=`TRẠI · ${Math.round(d)} m`;$('campMarker').querySelector('b').textContent=state.fireFuel>0?'♨':'◇';}
 }else $('campMarker').style.display='none';
}
let last=performance.now(),accumulator=0;
function frame(now){
 const realDt=Math.min((now-last)/1000,.25);last=now;elapsedReal+=realDt;frames++;fpsT+=realDt;if(fpsT>1){fps=Math.round(frames/fpsT);frames=0;fpsT=0;}
 if(state.playing){accumulator+=realDt;let steps=0;while(accumulator>=1/60&&steps<10){tick(1/60);accumulator-=1/60;steps++;}if(steps===10)accumulator=0;}else accumulator=0;
 render();if(location.search.includes('debug')){$('debug').style.display='block';$('debug').textContent=`${fps} FPS · ${Math.round(renderScale*100)}% · ${treeCount+5} cây`;}
 requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();$('loading').classList.remove('hidden');$('loadingText').textContent='Thiết bị đã tạm mất ngữ cảnh đồ họa. Tiến trình đã lưu; tải lại trang để tiếp tục.';});
// Inspectable state is useful for developers. Test mutations exist only with ?test=1.
window.EONTRACE={version:'0.1.0',config:CONFIG,snapshot:()=>({player:{...player},state:{...state},footprints:footprints.length,branchesRemaining:branches.filter(b=>!b.taken).length,onIce:onIce(player.x,player.z),saveAvailable,webgl:gl.getParameter(gl.VERSION),fps}),save};
if(new URLSearchParams(location.search).get('test')==='1')window.EONTRACE.test={
 teleport(x,z,yaw=player.yaw,pitch=player.pitch){[player.x,player.z]=resolveCollision(x,z);player.y=walkHeight(player.x,player.z);player.vx=player.vz=player.vy=0;player.grounded=true;player.yaw=yaw;player.pitch=pitch;lastTarget=findTarget();updateUI();render();},
 tick(dt){for(let t=0;t<dt;t+=1/60)tick(Math.min(1/60,dt-t));render();},interact,jump,start,pause,reset:resetGame,keys,branches,colliders,groundHeight,walkHeight,findTarget,
 setWarmth(w){player.warmth=clamp(w,5,100);},setFuel(t){state.fireFuel=Math.max(0,t);},
 render,renderFootprints,setQuality(q){quality=q;resize()},
};
updateMenu();updateUI();$('soundBtn').style.opacity=soundOn?'1':'.45';
render();$('loading').classList.add('hidden');setTimeout(()=>$('loading').style.display='none',500);requestAnimationFrame(frame);
}catch(error){console.error(error);$('loading').classList.remove('hidden');$('loadingText').textContent='Không khởi tạo được đồ họa: '+error.message;document.querySelector('.loader-line').style.display='none';}
})();
