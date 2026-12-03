// ---------------------------------------------------------------------------
// 6. Rendering: day/night colors, procedural weather, local fire and held torch.
//    Static scenery stays batched. No images, fonts, or network requests.
// ---------------------------------------------------------------------------
let VP=null,eye=null,renderScale=1,shadowDirty=true;
function resize(){const cap=quality==='low'?.85:quality==='high'?1.75:mobile?1.1:1.4;renderScale=Math.min(window.devicePixelRatio||1,cap);canvas.width=Math.max(1,Math.round(innerWidth*renderScale));canvas.height=Math.max(1,Math.round(innerHeight*renderScale));}
window.addEventListener('resize',resize);
function updateFlames(){const b=new Builder();if(state.fireFuel>0){
 const env=weatherAt(state.minute);
 for(let i=0;i<6;i++){const a=i*TAU/6+state.time*.3,h=.45+.26*Math.sin(state.time*(4+i*.3)+i)+.35*(i===0),r=.17+(i===0?.12:0),x=camp.x+Math.cos(a)*.22,z=camp.z+Math.sin(a)*.22,y=campY+.19;
 b.cone(x,y,z,r,h,[1,.44+.04*i,.065],5,0,state.time*.2);b.cone(x+env.storm*.06,y+.02,z,r*.53,h*.58,[1,.85,.38],5);}
 }updateMesh(flameMesh,b);}
function updateHeld(forward,right,up){
 const b=new Builder(),f=new Builder();
 if(state.playing&&state.equipped==='torch'&&state.torchOwned&&!placement){
  const sway=reduceMotion?0:Math.sin(bob*TAU)*.009;
  const at=(r,u,d)=>vadd(eye,vadd(vmul(right,r),vadd(vmul(up,u+sway),vmul(forward,d))));
  const base=at(.34,-.72,.66),tip=at(.43,-.06,.69);torchTip=tip;
  b.segment(base,tip,.027,[.31,.21,.13],7);
  const headBase=at(.415,-.19,.683);b.segment(headBase,tip,.052,[.31,.27,.18],7);
  const hand=at(.36,-.55,.665);b.ellipsoid(...hand,.065,.093,.072,[.37,.32,.24],8,4);b.segment(at(.34,-.76,.67),at(.36,-.59,.67),.063,[.28,.31,.30],7);
  if(state.torchOn){const h=.18+Math.sin(state.time*14)*.045;
   f.cone(tip[0],tip[1]-.02,tip[2],.066,h,[1,.48,.11],6,0,state.time);
   f.cone(tip[0],tip[1]-.015,tip[2],.038,h*.67,[1,.87,.44],5);
  }
 }
 updateMesh(heldMesh,b);updateMesh(torchFlameMesh,f);
}
const particleData=new Float32Array(1400*8);
function renderParticles(env){
 let count=0;const append=(x,y,z,r,g,b,size,alpha)=>{if(count>=1400)return;const i=count++*8;particleData[i]=x;particleData[i+1]=y;particleData[i+2]=z;particleData[i+3]=r;particleData[i+4]=g;particleData[i+5]=b;particleData[i+6]=size;particleData[i+7]=alpha;};
 const t=state.time,n=Math.floor((quality==='low'?120:mobile?200:360)*(1+env.storm)),snowLight=.38+.62*env.day;
 for(let i=0;i<n;i++){
  const s=snowSeeds[i],span=env.storm>.5?38:47;let x=s[0]*span+t*(.35+s[3]*.4+env.storm*3.2),z=s[2]*span+t*(.2+env.storm*2.2);x+=Math.floor((player.x-x+span/2)/span)*span;z+=Math.floor((player.z-z+span/2)/span)*span;
  const y=player.y+((s[1]*21-t*(.55+s[3]*.5+env.storm*.9))%21+21)%21-3;
  const cover=shelterAt(x,z);if(cover&&y<groundHeight(cover.x,cover.z)+2.3)continue;
  append(x+Math.sin(t*.4+s[2]*6)*.32,y,z,.88*snowLight,.95*snowLight,snowLight,.028+s[3]*.025,.42+s[3]*.25);
 }
 if(state.fireFuel>0){
  append(camp.x,campY+.55,camp.z,1,.43,.08,1.4,.14);
  for(let i=0;i<25;i++){const s=snowSeeds[i],life=(t*.35+s[0])%1,a=s[2]*TAU;append(camp.x+Math.cos(a)*life*.55+env.storm*life*.8,campY+.45+life*2.2,camp.z+Math.sin(a)*life*.55,1,.58+.3*s[1],.13,.015+s[3]*.017,(1-life)*.9);}
  for(let i=0;i<10;i++){const life=(t*.11+i*.1)%1;append(camp.x+life*(.7+env.storm*2)+Math.sin(life*6+i)*.14,campY+.85+life*4.7,camp.z+life*.2,.39,.45,.49,.45+life*.8,(1-life)*.105);}
 }
 if(state.torchOn&&state.equipped==='torch'&&state.playing)append(torchTip[0],torchTip[1]+.08,torchTip[2],1,.5,.13,.21,.12);
 for(const b of branches){if(b.taken||Math.hypot(b.x-player.x,b.z-player.z)>8)continue;append(b.x,b.y+.20+Math.sin(t*2+b.id)*.04,b.z,b.resource==='fiber'?.81:1,.80,.40,.055,.5);}
 gl.useProgram(particleProgram);gl.uniformMatrix4fv(pu.VP,false,VP);gl.uniform3fv(pu.Eye,eye);gl.uniform1f(pu.Height,canvas.height);gl.bindVertexArray(particleVAO);gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);gl.bufferData(gl.ARRAY_BUFFER,particleData.subarray(0,count*8),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,count);gl.depthMask(true);gl.disable(gl.BLEND);
}
function refreshShadows(){
 if(!shadowOK||!shadowDirty)return;shadowDirty=false;
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFBO);gl.viewport(0,0,1024,1024);gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shadowProgram);gl.uniformMatrix4fv(uniform(shadowProgram,'uVP'),false,lightVP);draw(terrainMesh);draw(worldMesh);draw(shelterMesh);draw(markerMesh);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
function render(){
 refreshShadows();
 const moving=Math.hypot(player.vx,player.vz)>.25&&player.grounded&&state.playing&&!uiPanel;
 const headBob=reduceMotion?0:moving?Math.sin(bob*TAU)*.018:0;
 eye=[player.x,player.y+CONFIG.eyeHeight+headBob,player.z];
 const cy=Math.cos(player.yaw),sy=Math.sin(player.yaw),cp=Math.cos(player.pitch),sp=Math.sin(player.pitch);
 const forward=[sy*cp,sp,-cy*cp],right=[cy,0,sy],up=[-sy*sp,cp,cy*sp];
 const fov=68*PI/180,aspect=canvas.width/canvas.height,env=weatherAt(state.minute);
 const fog=[mix(.075,.73,env.day),mix(.12,.83,env.day),mix(.19,.87,env.day)];
 fog[0]+=env.sunset*.095;fog[1]+=env.sunset*.02;
 for(let i=0;i<3;i++)fog[i]=mix(fog[i],[.19+env.day*.42,.25+env.day*.43,.32+env.day*.41][i],env.storm*.7);
 VP=matmul(perspective(fov,aspect,.06,550),lookAt(eye,vadd(eye,forward)));updateHeld(forward,right,up);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(skyProgram);gl.uniform3fv(su.Forward,forward);gl.uniform3fv(su.Right,right);gl.uniform3fv(su.Up,up);gl.uniform1f(su.Aspect,aspect);gl.uniform1f(su.TanFov,Math.tan(fov/2));gl.uniform1f(su.Time,state.time);gl.uniform1f(su.Day,env.day);gl.uniform1f(su.Storm,env.storm);gl.uniform1f(su.Sunset,env.sunset);gl.uniform3fv(su.FogColor,fog);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(meshProgram);gl.uniformMatrix4fv(mu.VP,false,VP);gl.uniformMatrix4fv(mu.LightVP,false,lightVP);gl.uniform3fv(mu.Eye,eye);gl.uniform4f(mu.Fire,camp.x,campY+.6,camp.z,state.fireFuel>0?4.1+Math.sin(state.time*9)*.35:0);gl.uniform4f(mu.Torch,...torchTip,state.torchOn&&state.equipped==='torch'&&state.playing?2.2:0);gl.uniform1f(mu.Day,env.day);gl.uniform1f(mu.Storm,env.storm);gl.uniform3fv(mu.FogColor,fog);gl.uniform1f(mu.Time,state.time);gl.uniform1f(mu.Highlight,0);gl.uniform1f(mu.Shadows,shadowOK&&quality!=='low'&&env.day>.1?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.uniform1i(mu.Shadow,0);
 gl.uniform1i(mu.Kind,0);draw(mountainMesh);draw(terrainMesh);draw(worldMesh);draw(shelterMesh);draw(markerMesh);
 gl.uniform1i(mu.Kind,1);draw(iceMesh);gl.uniform1i(mu.Kind,0);
 for(const b of branches){if(b.taken)continue;gl.uniform1f(mu.Highlight,(lastTarget?.type==='branch'&&lastTarget.branch===b) ? .65 : 0);draw(b.mesh);}gl.uniform1f(mu.Highlight,0);
 gl.uniform1i(mu.Kind,3);draw(footMesh);gl.uniform1i(mu.Kind,2);updateFlames();draw(flameMesh);
 if(placement&&state.playing)draw(previewMesh);
 renderParticles(env);
 // Viewmodel is drawn in a separate depth range so the held torch cannot clip
 // into terrain. It still uses the same world-space lighting uniforms.
 gl.useProgram(meshProgram);gl.depthRange(0,.08);gl.uniform1i(mu.Kind,0);draw(heldMesh);gl.uniform1i(mu.Kind,2);draw(torchFlameMesh);gl.depthRange(0,1);
 if(state.playing&&!uiPanel&&!sleeping){const cp=project([camp.x,campY+1.4,camp.z],VP),d=Math.hypot(player.x-camp.x,player.z-camp.z);const visible=cp[2]>0&&Math.abs(cp[0])<.94&&Math.abs(cp[1])<.72&&d>5.4;
  $('campMarker').style.display=visible?'block':'none';if(visible){$('campMarker').style.left=(cp[0]*.5+.5)*innerWidth+'px';$('campMarker').style.top=(-cp[1]*.5+.5)*innerHeight+'px';$('campDist').textContent=`TRẠI · ${Math.round(d)} m`;$('campMarker').querySelector('b').textContent=state.fireFuel>0?'♨':'◇';}
 }else $('campMarker').style.display='none';
}
let last=performance.now(),accumulator=0;
function frame(now){
 const realDt=Math.min((now-last)/1000,.25);last=now;elapsedReal+=realDt;frames++;fpsT+=realDt;if(fpsT>1){fps=Math.round(frames/fpsT);frames=0;fpsT=0;}
 if(state.playing&&!uiPanel){accumulator+=realDt;let steps=0;while(accumulator>=1/60&&steps<10&&!uiPanel){tick(1/60);accumulator-=1/60;steps++;}if(steps===10)accumulator=0;}else accumulator=0;
 render();if(location.search.includes('debug')){$('debug').style.display='block';$('debug').textContent=`${fps} FPS · ${Math.round(renderScale*100)}% · ${treeCount+5} cây`;}
 requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();$('loading').style.display='flex';$('loading').classList.remove('hidden');$('loadingText').textContent='Thiết bị đã tạm mất ngữ cảnh đồ họa. Tải lại trang để tiếp tục từ bản lưu.';});
window.EONTRACE={version:'0.2.0',config:CONFIG,rules:RULES,snapshot:()=>({player:{...player},state:{...state},shelters:shelters.map(s=>({...s})),markers:markers.map(m=>({...m})),journal:journal.map(j=>({...j})),footprints:footprints.filter(f=>state.traceAge-f.time<CONFIG.footprintLifetime).length,resourcesRemaining:{wood:branches.filter(b=>!b.taken&&b.resource==='wood').length,fiber:branches.filter(b=>!b.taken&&b.resource==='fiber').length},onIce:onIce(player.x,player.z),shelter:shelterAt(),cover:coverage(shelterAt(),weatherAt(state.minute)),weather:weatherAt(state.minute),preview,modal:uiPanel,sleeping:sleeping?{...sleeping}:null,saveAvailable,webgl:gl.getParameter(gl.VERSION),fps}),save,exportData:saveData};
// Mutating hooks are absent in ordinary play; they are enabled only with ?test=1.
if(new URLSearchParams(location.search).get('test')==='1')window.EONTRACE.test={
 teleport(x,z,yaw=player.yaw,pitch=player.pitch){[player.x,player.z]=resolveCollision(x,z);player.y=walkHeight(player.x,player.z);player.vx=player.vz=player.vy=0;player.grounded=true;player.yaw=yaw;player.pitch=pitch;lastTarget=findTarget();updatePreview();updateUI();render();},
 tick(dt){for(let t=0;t<dt;t+=1/60)tick(Math.min(1/60,dt-t));render();},
 advance(seconds){for(let t=0;t<seconds;t+=4)simulateWorld(Math.min(4,seconds-t));updateUI();renderFootprints();render();},
 grant(w,f){player.wood=clamp(Math.floor(w),0,RULES.capacity);player.fiber=clamp(Math.floor(f),0,RULES.capacity-player.wood);updateUI();},
 setClock(m){state.minute=m;updateUI();render();},setWarmth(w){player.warmth=clamp(w,5,100);},setFuel(t){state.fireFuel=Math.max(0,t);},
 interact,jump,start,pause,reset:resetGame,keys,branches,colliders,groundHeight,walkHeight,findTarget,selectTool,rotatePlacement,placeObject,craftTorch,toggleTorch,openSleep,beginSleep,finishSleep,forecastSleep,openPanel,closePanel,
 render,renderFootprints,setQuality(q){quality=q;resize();},saveData,applySave,validatedSave
};
load();if(!journal.length)logEvent('Tỉnh dậy lúc 15:30. Một khung trại cũ nằm phía bắc.');rebuildStructures();renderFootprints();resize();updateMenu();updateUI();$('soundBtn').style.opacity=soundOn?'1':'.45';
render();$('loading').classList.add('hidden');setTimeout(()=>$('loading').style.display='none',500);requestAnimationFrame(frame);
}catch(error){console.error(error);$('loading').classList.remove('hidden');$('loadingText').textContent='Không khởi tạo được đồ họa: '+error.message;document.querySelector('.loader-line').style.display='none';}
})();
