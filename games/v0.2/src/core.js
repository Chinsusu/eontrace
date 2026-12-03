// ---------------------------------------------------------------------------
// 3. Survival simulation. A world minute is deliberately shorter than real time.
//    All numbers below are gameplay rules, NOT real-world survival advice.
// ---------------------------------------------------------------------------
const RULES=Object.freeze({minutesPerSecond:.8,startMinute:930,capacity:28,torchLife:180,
 maxShelters:6,maxMarkers:16,stages:[{wood:3,fiber:0,label:'Dựng khung'},{wood:2,fiber:1,label:'Lợp mái'},{wood:1,fiber:2,label:'Che vách'}]});
const newPlayer=()=>({x:12,z:22,y:walkHeight(12,22),yaw:-.42,pitch:-.025,vx:0,vz:0,vy:0,grounded:true,stamina:100,warmth:82,rest:88,wood:0,fiber:0,distance:0});
const newState=()=>({started:false,playing:false,time:0,minute:RULES.startMinute,traceAge:0,fireFuel:0,everLit:false,visitedIce:false,warmed:false,gathered:0,torchFuel:0,torchOwned:false,torchOn:false,equipped:'hands',stormWarned:false,stormArrived:false,survived:false,builtOnce:false,nextBuildId:2});
let player=newPlayer(),state=newState();
let saveAvailable=true,hasSave=false,quality='auto',soundOn=true,lastTarget=null,footSide=1,stepAccum=0,bob=0,toastTimer=0,uiAccumulator=0,saveAccumulator=0,frames=0,fps=0,fpsT=0,elapsedReal=0;
let velocityIce=false,uiPanel=null,sleeping=null,placement=null,suppressUnlockUntil=0;
const keys=new Set(),stick={x:0,y:0};let touchSprint=false,dragging=false,lastMouseX=0,lastMouseY=0,lookPointer=null,lastLookX=0,lastLookY=0;
let shelters=[{id:1,x:10,z:1,yaw:0,stage:0,preexisting:true}],markers=[],journal=[];
const shelterMesh=gpuMesh(new Builder(),true),markerMesh=gpuMesh(new Builder(),true),previewMesh=gpuMesh(new Builder(),true),heldMesh=gpuMesh(new Builder(),true),torchFlameMesh=gpuMesh(new Builder(),true);
let torchTip=[0,0,0],preview=null;

// Keep the original branch IDs and add deterministic resources. No respawning.
branches.forEach(b=>b.resource='wood');
function addResource(x,z,type){
 const b=new Builder(),y=walkHeight(x,z),a=rand()*TAU;
 if(type==='fiber'){
  for(let j=0;j<9;j++){const q=j*2.399,r=.10+rand()*.17,h=.35+rand()*.32;
   const base=[x+Math.cos(q)*r,y+.02,z+Math.sin(q)*r],tip=[x+Math.cos(q)*r*1.6,y+h,z+Math.sin(q)*r*1.6];
   b.segment(base,tip,.012,[.59,.48,.29],3);b.segment(vadd(tip,[0,-.12,0]),tip,.028,[.75,.63,.39],4);
  }
 }else{
  const p=(u,v,h=0)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+.08+h,z+Math.sin(a)*u+Math.cos(a)*v];
  b.segment(p(-.5,0),p(.6,0,.06),.043,[.34,.23,.13],5);b.segment(p(0,0),p(.32,.3,.04),.03,[.39,.28,.17],5);
 }
 branches.push({id:branches.length,x,z,y:y+.12,resource:type,mesh:gpuMesh(b),taken:false});
}
[[6,18],[3,20],[-2,16],[19,18],[18,11],[4,14],[-3,8],[11,11],[14,3],[1,0],[-5,24],[21,25],[8,27],[2,28],[15,-5],[19,4],[5,-5],[0,-6]].forEach(p=>addResource(...p,'wood'));
[[9,19],[17,16],[2,12],[12,8],[1,5],[18,24],[-3,21],[6,29],[16,0],[-5,3],[23,13],[4,-7]].forEach(p=>addResource(...p,'fiber'));
for(let i=0;i<78;i++){
 const x=(rand()-.5)*148,z=(rand()-.5)*148;
 if(lakeQ(x,z)<1.22||Math.hypot(x-camp.x,z-camp.z)<8||colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.6))continue;
 addResource(x,z,i%3===0?'fiber':'wood');
}
function formatClock(minute=state.minute){const m=((Math.floor(minute+1e-6)%1440)+1440)%1440;return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;}
function dayNumber(minute=state.minute){return Math.floor(minute/1440)+1;}
function formatDuration(seconds){const minutes=Math.max(0,Math.ceil(seconds*RULES.minutesPerSecond));return minutes>=60?`${Math.floor(minutes/60)}g ${String(minutes%60).padStart(2,'0')}p`:`${minutes} phút`;}
function weatherAt(minute){
 const h=((minute/60)%24+24)%24,nightHour=h<6?h+24:h;
 const day=smooth(5,7.3,h)*(1-smooth(17,20.1,h));
 const storm=smooth(18.5,21.3,nightHour)*(1-smooth(25,27.2,nightHour));
 const sunset=Math.exp(-Math.pow((h-18.3)/1.1,2))*.85+Math.exp(-Math.pow((h-6)/.8,2))*.45;
 const windYaw=-.64+Math.sin(minute/370)*.19;
 const label=storm>.63?'BÃO TUYẾT':storm>.15?'GIÓ MẠNH':day<.15?'ĐÊM QUANG':'TUYẾT NHẸ';
 const temperature=Math.round(-15-(1-day)*8-storm*6);
 return {day,storm,sunset,windYaw,label,temperature,h};
}
function logEvent(text){journal.push({minute:state.minute,text});if(journal.length>40)journal.shift();}
function toast(text,seconds=4){$('toast').textContent=text;$('toast').classList.add('show');toastTimer=seconds;}
function shelterLocal(s,x,z){const dx=x-s.x,dz=z-s.z,c=Math.cos(s.yaw),t=Math.sin(s.yaw);return [dx*c+dz*t,-dx*t+dz*c];}
function shelterAt(x=player.x,z=player.z){return shelters.find(s=>{const p=shelterLocal(s,x,z);return s.stage>=2&&Math.abs(p[0])<1.65&&Math.abs(p[1])<1.42})||null;}
function coverage(s,env){if(!s||s.stage<2)return 0;
 const front=[-Math.sin(s.yaw),Math.cos(s.yaw)],from=[Math.sin(env.windYaw),-Math.cos(env.windYaw)];
 const into=Math.max(0,front[0]*from[0]+front[1]*from[1]);
 return clamp((s.stage===3?.91:.60)-into*.29,0,.95);
}
function buildShelter(b,s,ghost=false,valid=true){
 const y=groundHeight(s.x,s.z),c=Math.cos(s.yaw),t=Math.sin(s.yaw);
 const p=(x,h,z)=>[s.x+x*c-z*t,y+h,s.z+x*t+z*c];
 const wc=ghost?(valid?[.40,.77,.59]:[.86,.34,.23]):[.35,.25,.15];
 const color=ghost?wc:[.37,.42,.30],stage=ghost?3:s.stage;
 for(const x of [-1.65,1.65])for(const z of [-1.4,1.4]){
  const top=z>0?2.35:1.9;
  b.segment(p(x,0,z),p(x,stage>0?top:.38,z),ghost?.035:.065,wc,5);
 }
 if(stage===0){
  b.segment(p(-1.65,.055,-1.4),p(1.65,.055,-1.4),.025,[.60,.49,.30],4);
  b.segment(p(-1.65,.055,1.4),p(1.65,.055,1.4),.025,[.60,.49,.30],4);return;
 }
 b.segment(p(-1.78,2.35,1.4),p(1.78,2.35,1.4),.065,wc);
 b.segment(p(-1.78,1.9,-1.4),p(1.78,1.9,-1.4),.065,wc);
 for(let i=0;i<7;i++){const x=-1.7+i*3.4/6;b.segment(p(x,1.9,-1.55),p(x,2.35,1.58),ghost?.024:.04,wc,5);}
 if(ghost){for(const z of [-1.4,1.4])b.segment(p(-1.65,.05,z),p(1.65,.05,z),.025,wc,4);
  // Two short lines point out the entrance and make rotation legible.
  b.segment(p(0,.07,1.5),p(0,.07,2.2),.025,wc,4);b.segment(p(0,.07,2.2),p(.20,.07,1.95),.025,wc,4);return;
 }
 if(stage>=2){
  b.quad(p(-1.83,1.9,-1.62),p(1.83,1.9,-1.62),p(1.83,2.38,1.62),p(-1.83,2.38,1.62),color);
  for(let i=0;i<11;i++){const z=-1.5+i*.29,h=1.96+(z+1.5)/3.12*.47;
   b.segment(p(-1.83,h,z),p(1.83,h,z),.034,[.45,.47,.34],5);
  }
  b.quad(p(-1.80,1.94,-1.57),p(-.55,1.94,-1.57),p(-.55,2.32,1.00),p(-1.80,2.32,1.00),[.80,.87,.89]);
 }
 if(stage>=3){
  b.quad(p(-1.65,0,-1.4),p(1.65,0,-1.4),p(1.65,1.89,-1.4),p(-1.65,1.89,-1.4),[.33,.37,.27]);
  for(const x of [-1.65,1.65])b.quad(p(x,0,-1.4),p(x,0,.8),p(x,2.25,.8),p(x,1.89,-1.4),[.39,.40,.29]);
  for(let i=0;i<8;i++){const z=-.85+i*.2;b.segment(p(-.75,.07,z),p(.75,.07,z),.07,[.54,.46,.28],5);}
 }
}
function buildMarker(b,m,ghost=false,valid=true){const y=groundHeight(m.x,m.z),col=ghost?(valid?[.4,.8,.65]:[.9,.3,.2]):[.39,.28,.16];
 b.segment([m.x,y,m.z],[m.x,y+1.6,m.z],.045,col,5);
 b.segment([m.x-.25,y+1.25,m.z],[m.x+.25,y+1.25,m.z],.035,col,4);
 b.tri([m.x,y+1.58,m.z],[m.x+.48,y+1.38,m.z],[m.x,y+1.19,m.z],ghost?col:[.80,.47,.23]);
}
function rebuildStructures(){const b=new Builder(),m=new Builder();shelters.forEach(s=>buildShelter(b,s));markers.forEach(s=>buildMarker(m,s));updateMesh(shelterMesh,b);updateMesh(markerMesh,m);}
function placementPreview(){
 if(!placement)return null;const distance=placement.type==='shelter'?4.6:2.5;
 const x=player.x+Math.sin(player.yaw)*distance,z=player.z-Math.cos(player.yaw)*distance;
 const candidate={x,z,yaw:placement.angle,stage:3},radius=placement.type==='shelter'?2.4:.4;
 let reason='Vị trí phù hợp';
 if(Math.hypot(x,z)>CONFIG.boundary-4)reason='Quá gần rìa thung lũng';
 else if(onIce(x,z)||lakeQ(x,z)<1.14)reason='Không thể đặt trên hồ băng';
 else if(Math.hypot(x-camp.x,z-camp.z)<radius+1.3)reason='Chừa khoảng trống quanh lửa trại';
 else if(colliders.some(c=>Math.hypot(x-c.x,z-c.z)<radius+c.r))reason='Vướng cây hoặc đá';
 else if(shelters.some(s=>Math.hypot(x-s.x,z-s.z)<radius+2.4))reason='Quá sát mái trú khác';
 else if(markers.some(s=>Math.hypot(x-s.x,z-s.z)<radius+.4))reason='Vướng cọc đã đặt';
 else if(placement.type==='shelter'){
  const hs=[[-1.8,-1.6],[1.8,-1.6],[-1.8,1.6],[1.8,1.6]].map(([dx,dz])=>groundHeight(x+dx,z+dz));
  if(Math.max(...hs)-Math.min(...hs)>.66)reason='Mặt đất quá dốc';
  if(shelters.length>=RULES.maxShelters)reason=`Bản mẫu giới hạn ${RULES.maxShelters} mái trú`;
 }else if(markers.length>=RULES.maxMarkers)reason=`Bản mẫu giới hạn ${RULES.maxMarkers} cọc`;
 return{...candidate,type:placement.type,valid:reason==='Vị trí phù hợp',reason};
}
function updatePreview(){preview=placementPreview();const b=new Builder();if(preview){if(preview.type==='shelter')buildShelter(b,preview,true,preview.valid);else buildMarker(b,preview,true,preview.valid);}updateMesh(previewMesh,b);}
function selectTool(tool){
 if(sleeping)return;if(state.torchOn&&tool!=='torch'){state.torchOn=false;toast('Đã dập đuốc trước khi cất. Phần nhiên liệu còn lại được giữ.',3);}
 if(tool==='torch'&&!state.torchOwned){toast('Chưa có đuốc. Mở túi I: cần 2 cành + 1 sợi.',4);return;}
 if(placement?.type===tool)tool='hands';
 state.equipped=tool;placement=(tool==='shelter'||tool==='marker')?{type:tool,angle:player.yaw}:null;
 updatePreview();lastTarget=findTarget();updateUI();save();
}
function placeObject(){
 const p=placementPreview();if(!p?.valid){toast(p?.reason||'Chọn vị trí khác.',3);return;}
 if(p.type==='shelter'){
  const s={id:state.nextBuildId++,x:p.x,z:p.z,yaw:p.yaw,stage:0,preexisting:false};shelters.push(s);
  logEvent('Đánh dấu một nơi dựng mái trú mới.');toast('Đã đặt bản thiết kế. Lại gần, nhấn E để bổ sung vật liệu.',5);
 }else{
  if(player.wood<1){toast('Cần 1 cành khô để đặt cọc.',3);return;}
  player.wood--;markers.push({x:p.x,z:p.z});logEvent('Đặt cọc đường. Tuyết có thể xóa dấu chân, nhưng không xóa cọc.');toast('Cọc đã được đặt. Bạn có thể đặt thêm hoặc bấm 1 để cất.',4);
 }
 if(p.type==='shelter'){placement=null;state.equipped='hands';}
 rebuildStructures();updatePreview();lastTarget=findTarget();save();updateUI();
}
function findTarget(){
 if(placement)return{type:'placement'};
 let best=3.1,target=null;const fx=Math.sin(player.yaw),fz=-Math.cos(player.yaw);
 const consider=(x,z,max,value)=>{const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);if(d<max&&d<best&&(d<1.05||(dx*fx+dz*fz)/Math.max(d,.001)>.25)){best=d;target={...value,distance:d};}};
 branches.forEach(b=>{if(!b.taken)consider(b.x,b.z,2.6,{type:'branch',branch:b});});
 shelters.forEach(s=>consider(s.x,s.z,3.05,{type:'shelter',shelter:s}));
 consider(camp.x,camp.z,2.8,{type:'fire'});
 return target;
}
function interact(){
 if(!state.playing||uiPanel||sleeping)return;if(placement){placeObject();return;}const t=findTarget();
 if(!t){toast('Approchez une ressource.',2);$('toast').textContent='Lại gần vật liệu, vòng đá hoặc mái trú rồi nhấn E.';return;}
 if(t.type==='branch'){
  if(player.wood+player.fiber>=RULES.capacity){toast('Túi đã đầy. Dùng vật liệu cho công trình hoặc lửa trước.',4);return;}
  const type=t.branch.resource;t.branch.taken=true;player[type]++;state.gathered++;chime(540,.07);
  toast(type==='wood'?`+1 cành khô · Túi ${player.wood+player.fiber}/${RULES.capacity}`:`+1 sợi khô · Dùng để buộc mái trú và làm đuốc.`,2.5);
  if(state.gathered===1)logEvent('Nhặt vật liệu đầu tiên. Cành đã nhặt sẽ không xuất hiện lại.');
 }else if(t.type==='shelter'){
  const s=t.shelter;
  if(s.stage===3){openSleep();return;}
  const cost=RULES.stages[s.stage];
  if(player.wood<cost.wood||player.fiber<cost.fiber){toast(`${cost.label}: cần ${cost.wood} cành${cost.fiber?` + ${cost.fiber} sợi`:''}. Mở I để xem hành trang.`,4);return;}
  player.wood-=cost.wood;player.fiber-=cost.fiber;s.stage++;rebuildStructures();chime(330,.13);
  if(s.stage===3){state.builtOnce=true;logEvent('Hoàn thiện mái trú. Hướng cửa quyết định mức che gió.');toast('Mái trú đã hoàn thiện. Đi vào dưới mái, nhấn G để nghỉ.',5);}
  else toast(s.stage===1?'Khung đã dựng. Bước tiếp: 2 cành + 1 sợi để lợp mái.':'Đã lợp mái. Thêm 1 cành + 2 sợi để che vách; G để nghỉ khi ở bên trong.',5);
 }else if(t.type==='fire'){
  if(state.fireFuel<=0){
   if(player.wood<3){toast(`Nhóm lửa cần 3 cành khô. Bạn có ${player.wood}.`,3);return;}
   player.wood-=3;state.fireFuel=CONFIG.fireFuelPerWood*3;state.everLit=true;logEvent('Nhóm lửa trại. Ngọn lửa bắt đầu tiêu hao củi.');chime(280,.18);toast('Lửa đã cháy. E để thêm củi; T để châm đuốc đang cầm.',5);
  }else if(player.wood>0){player.wood--;state.fireFuel=Math.min(3600,state.fireFuel+CONFIG.fireFuelPerWood);toast(`Đã thêm củi. Khoảng ${formatDuration(state.fireFuel)} trước khi tính gió.`,3);}
  else toast('Đứng gần lửa để sưởi. Cầm đuốc và nhấn T để châm.',4);
 }
 lastTarget=findTarget();save();updateUI();
}
function craftTorch(){
 if(state.torchOwned&&state.torchFuel>1){toast('Bạn đã có một cây đuốc còn nhiên liệu.',3);return;}
 if(player.wood<2||player.fiber<1)return;
 player.wood-=2;player.fiber--;state.torchOwned=true;state.torchFuel=RULES.torchLife;state.torchOn=false;state.equipped='torch';placement=null;
 logEvent('Làm một cây đuốc bằng cành và sợi khô.');closePanel(false);lockMouse();toast('Đuốc đã làm xong. Đến gần lửa trại, nhấn T để châm.',5);save();updateUI();
}
function toggleTorch(){
 if(!state.playing||sleeping||uiPanel)return;
 if(!state.torchOwned||state.torchFuel<=0){toast('Đuốc đã hết hoặc chưa được chế tạo. Mở I để làm đuốc.',4);return;}
 if(state.equipped!=='torch'){selectTool('torch');}
 if(state.torchOn){state.torchOn=false;toast('Đã dập đuốc. Nhiên liệu còn lại được giữ.',3);}
 else if(state.fireFuel>0&&Math.hypot(player.x-camp.x,player.z-camp.z)<3.2){state.torchOn=true;logEvent('Châm đuốc từ lửa trại.');toast('Đuốc đã cháy. T để dập; đổi công cụ cũng sẽ dập đuốc.',4);}
 else toast('Cần đứng gần lửa trại đang cháy để châm đuốc.',4);
 save();updateUI();
}
function resolveCollision(x,z){
 const r=Math.hypot(x,z);if(r>CONFIG.boundary){x=x/r*CONFIG.boundary;z=z/r*CONFIG.boundary;if(state.time>5&&toastTimer<=0)toast('Sương dày ở rìa thung lũng. Bản mẫu kết thúc tại đây.',4);}
 for(const c of colliders){let dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz),min=c.r+.28;if(d<min){if(d<.0001){dx=1;dz=0;d=1;}x=c.x+dx/d*min;z=c.z+dz/d*min;}}
 for(const s of shelters){if(s.stage===0)continue;let [lx,lz]=shelterLocal(s,x,z),changed=false;
  // Four physical posts. The doorway is deliberately kept open.
  for(const px of [-1.65,1.65])for(const pz of [-1.4,1.4]){let dx=lx-px,dz=lz-pz,d=Math.hypot(dx,dz);if(d<.34){if(d<.001){dx=1;dz=0;d=1;}lx=px+dx/d*.34;lz=pz+dz/d*.34;changed=true;}}
  if(s.stage===3){
   if(Math.abs(lx)<1.9&&Math.abs(lz+1.4)<.27){lz=-1.4+(lz>=-1.4?.27:-.27);changed=true;}
   if(lz> -1.6&&lz<.84&&Math.abs(Math.abs(lx)-1.65)<.27){lx=(lx>=0?1:-1)*(Math.abs(lx)>=1.65?1.92:1.38);changed=true;}
  }
  if(changed){const c=Math.cos(s.yaw),t=Math.sin(s.yaw);x=s.x+lx*c-lz*t;z=s.z+lx*t+lz*c;}
 }
 return[x,z];
}
function addFootprint(){if(onIce(player.x,player.z))return;footSide*=-1;const sx=Math.cos(player.yaw)*.135*footSide,sz=Math.sin(player.yaw)*.135*footSide;footprints.push({x:player.x+sx,z:player.z+sz,yaw:player.yaw,time:state.traceAge,side:footSide});if(footprints.length>CONFIG.maxFootprints)footprints.shift();}
function renderFootprints(){const b=new Builder();for(const f of footprints){const fade=clamp(1-(state.traceAge-f.time)/CONFIG.footprintLifetime,0,1);if(!fade)continue;const col=[mix(.83,.49,fade*.65),mix(.91,.65,fade*.65),mix(.94,.72,fade*.65)];let pts=[];for(let i=0;i<8;i++){const a=i*TAU/8,xx=Math.cos(a)*.095,zz=Math.sin(a)*.18;const x=f.x+xx*Math.cos(f.yaw)-zz*Math.sin(f.yaw),z=f.z+xx*Math.sin(f.yaw)+zz*Math.cos(f.yaw);pts.push([x,groundHeight(x,z)+.024,z]);}const c=[f.x,groundHeight(f.x,f.z)+.024,f.z];for(let i=0;i<8;i++)b.tri(c,pts[(i+1)%8],pts[i],col);}updateMesh(footMesh,b);}
function jump(){if(state.playing&&!uiPanel&&!sleeping&&!placement&&player.grounded&&player.stamina>7){player.vy=CONFIG.jumpSpeed;player.grounded=false;player.stamina-=7;}}
// Pure with respect to the DOM: the same update is used by live play and forecasts.
function advanceVitals(p,s,dt,isSleeping=false){
 const env=weatherAt(s.minute+dt*RULES.minutesPerSecond*.5),cover=coverage(shelterAt(p.x,p.z),env);
 const d=Math.hypot(p.x-camp.x,p.z-camp.z),fire=s.fireFuel>0&&d<8;
 const cold=.046*(1+(1-env.day)*.8+env.storm*1.6)*(1-cover*.88)*(onIce(p.x,p.z)?1.15:1);
 const heat=fire?1.06*(1-d/8):0;
 p.warmth=clamp(p.warmth+(heat-cold+(s.torchOn&&!isSleeping?.027:0))*dt,5,100);
 p.rest=clamp(p.rest+(isSleeping?.12:-.012)*dt,5,100);
 if(isSleeping)p.stamina=clamp(p.stamina+dt*.7,0,100);
 s.fireFuel=Math.max(0,s.fireFuel-dt*(1+env.storm*.35));
 if(s.torchOn){s.torchFuel=Math.max(0,s.torchFuel-dt*(1+env.storm*.12));if(s.torchFuel===0)s.torchOn=false;}
 s.time+=dt;s.minute+=dt*RULES.minutesPerSecond;s.traceAge+=dt*(1+env.storm*3.5);
 return env;
}
function simulateWorld(dt,isSleeping=false){
 const before=state.fireFuel,torchBefore=state.torchOn,env=advanceVitals(player,state,dt,isSleeping);
 if(before>0&&state.fireFuel===0){logEvent('Lửa trại đã tắt vì hết nhiên liệu.');if(!isSleeping)toast('Lửa đã hết củi. Muốn nhóm lại cần 3 cành.',5);}
 if(torchBefore&&!state.torchOn&&!isSleeping)toast('Đuốc đã cháy hết. Mở I để làm một cây mới.',4);
 if(!state.stormWarned&&env.storm>.05){state.stormWarned=true;logEvent('Gió bắt đầu mạnh lên. Mây phủ dày trước đợt tuyết.');if(!isSleeping)toast('Gió đang mạnh lên. Chuẩn bị nơi trú và nhiên liệu trước đêm.',6);}
 if(!state.stormArrived&&env.storm>.62){state.stormArrived=true;logEvent('Bão tuyết tràn vào thung lũng; dấu chân bị phủ nhanh hơn.');if(!isSleeping)toast('Bão tuyết: tầm nhìn giảm, dấu chân mờ nhanh. Cọc đường vẫn còn.',6);}
 if(!state.survived&&state.minute>=1800-1e-6){state.minute=Math.max(1800,state.minute);state.survived=true;logEvent('Bình minh thứ hai. Bạn đã đi qua đêm đầu tiên.');if(!isSleeping){toast('Bình minh. Bạn đã sống qua đêm đầu tiên. Hành trình vẫn tiếp tục.',7);chime(520,.5);}}
 if(player.warmth>96&&state.fireFuel>0&&!state.warmed){state.warmed=true;logEvent('Đã tìm lại hơi ấm bên ngọn lửa.');}
}
function forecastSleep(minutes){
 const p={...player},s={...state,torchOn:false};let min=p.warmth;
 for(let sec=0;sec<minutes/RULES.minutesPerSecond;sec+=5){advanceVitals(p,s,Math.min(5,minutes/RULES.minutesPerSecond-sec),true);min=Math.min(min,p.warmth);if(p.warmth<=18)break;}
 return {min,warmth:p.warmth,rest:p.rest,fuel:s.fireFuel,minute:s.minute,interrupted:min<=18};
}
function beginSleep(minutes){
 if(!state.playing||!shelterAt())return;state.torchOn=false;
 const total=minutes/RULES.minutesPerSecond;sleeping={total,remaining:total,from:state.minute,warmth:player.warmth,fuel:state.fireFuel,rest:player.rest};
 closePanel(false);stopInput();suppressUnlockUntil=performance.now()+500;if(document.pointerLockElement===canvas)document.exitPointerLock();
 $('sleepOverlay').hidden=false;$('touchUI').classList.remove('on');$('reticle').style.display='none';logEvent('Nghỉ dưới mái trú; thế giới vẫn tiếp tục vận hành.');
}
function finishSleep(reason='complete'){
 if(!sleeping)return;const data=sleeping;sleeping=null;if(reason==='complete'){state.minute=Math.round((data.from+data.total*RULES.minutesPerSecond)*1e6)/1e6;simulateWorld(0,true);}$('sleepOverlay').hidden=true;
 const elapsed=state.minute-data.from;
 logEvent(reason==='cold'?'Thức dậy vì quá lạnh; phải thay đổi kế hoạch.':`Thức dậy sau ${Math.round(elapsed)} phút trong thế giới.`);
 renderFootprints();save();
 $('reportTitle').textContent=reason==='cold'?'Cái lạnh đánh thức bạn.':state.survived?'Bình minh còn chờ bạn.':'Một khoảng đêm đã qua.';
 $('reportText').textContent=reason==='cold'?'Bạn thức dậy trước dự tính vì độ ấm xuống thấp. Hãy tìm lửa, thêm vách che hoặc chọn lại nơi nghỉ.':reason==='cancel'?'Bạn chủ động thức dậy sớm. Thời gian đã trôi và nhiên liệu đã tiêu hao không được hoàn lại.':'Bạn mở mắt trong cùng một thung lũng, nhưng thời gian, nhiên liệu và những dấu chân đã thay đổi.';
 $('reportStats').replaceChildren();for(const [name,value] of [['Thời điểm',formatClock()],['Độ ấm',`${Math.round(data.warmth)} → ${Math.round(player.warmth)}%`],['Nghỉ ngơi',`${Math.round(data.rest)} → ${Math.round(player.rest)}%`]]){const d=document.createElement('div'),l=document.createElement('span'),v=document.createElement('strong');l.textContent=name;v.textContent=value;d.append(l,v);$('reportStats').append(d);}
 $('reportConsequence').textContent=(data.fuel>0&&state.fireFuel<=0?'Lửa trại đã hết củi trong lúc bạn ngủ. ':state.fireFuel>0?`Lửa còn khoảng ${formatDuration(state.fireFuel)} trước khi tính gió. `:'Không có lửa trại giữ ấm trong khoảng nghỉ. ')+(weatherAt(state.minute).storm>.5?'Ngoài mái trú, bão vẫn đang thổi. ':'Mái trú và cọc đường vẫn ở vị trí bạn đã đặt. ')+ 'Dấu chân cũ mờ dần theo thời gian và tuyết.';
 openPanel('report');
}
function tickSleep(dt){
 if(!sleeping)return;let budget=Math.min(sleeping.remaining,dt*sleeping.total/5.5);
 while(budget>0&&sleeping){const step=Math.min(4,budget);simulateWorld(step,true);sleeping.remaining-=step;budget-=step;if(player.warmth<=18){finishSleep('cold');return;}}
 if(sleeping){$('sleepClock').textContent=`NGÀY ${dayNumber()} · ${formatClock()}`;$('sleepLive').textContent=`Độ ấm ${Math.round(player.warmth)}% · ${state.fireFuel>0?'Lửa đang cháy':'Lửa đã tắt'} · ${weatherAt(state.minute).label.toLowerCase()}`;$('sleepProgress').style.width=(100*(1-sleeping.remaining/sleeping.total))+'%';if(sleeping.remaining<=.01)finishSleep();}
}
function tick(dt){
 if(uiPanel)return;if(sleeping){tickSleep(dt);return;}
 const ice=onIce(player.x,player.z);velocityIce=ice;
 let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stick.y;
 let right=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+stick.x;
 if(keys.has('ArrowLeft'))player.yaw-=dt*1.35;if(keys.has('ArrowRight'))player.yaw+=dt*1.35;
 const mag=Math.hypot(forward,right);if(mag>1){forward/=mag;right/=mag;}
 const moving=mag>.08,sprint=moving&&!placement&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||touchSprint)&&player.stamina>2;
 const speed=(sprint?CONFIG.runSpeed:CONFIG.walkSpeed)*(player.warmth<20?.76:1)*(player.rest<20?.82:1);
 const dx=(Math.sin(player.yaw)*forward+Math.cos(player.yaw)*right)*speed,dz=(-Math.cos(player.yaw)*forward+Math.sin(player.yaw)*right)*speed;
 const factor=1-Math.exp(-dt*(ice?2.3:14));player.vx=mix(player.vx,dx,factor);player.vz=mix(player.vz,dz,factor);
 const oldX=player.x,oldZ=player.z;let [nx,nz]=resolveCollision(player.x+player.vx*dt,player.z+player.vz*dt);
 if(walkHeight(nx,nz)-walkHeight(player.x,player.z)>.58){nx=player.x;nz=player.z;player.vx*=.3;player.vz*=.3;}
 player.x=nx;player.z=nz;const d=Math.hypot(nx-oldX,nz-oldZ);player.distance+=d;
 const floor=walkHeight(nx,nz);if(player.grounded&&player.vy<=0)player.y=floor;else{player.vy-=CONFIG.gravity*dt;player.y+=player.vy*dt;if(player.y<=floor){player.y=floor;player.vy=0;player.grounded=true;}}
 if(player.grounded&&d>.0001){stepAccum+=d;bob+=d*(sprint?1.5:1.7);if(stepAccum>(sprint?1.42:1.14)){stepAccum=0;addFootprint();footstep(ice,sprint);renderFootprints();}}
 player.stamina=clamp(player.stamina+(sprint?-19:13)*dt,0,100);if(sprint)player.rest=Math.max(5,player.rest-.018*dt);
 simulateWorld(dt);
 if(ice&&!state.visitedIce){state.visitedIce=true;toast('Sur la glace',4);$('toast').textContent='Mặt băng trơn: bạn vẫn trượt thêm một đoạn sau khi thả phím.';logEvent('Bước lên hồ băng. Mặt băng không giữ lại dấu chân.');}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
 if(state.time>32)$('helpStrip').classList.remove('visible');
 uiAccumulator+=dt;saveAccumulator+=dt;
 if(uiAccumulator>.1){uiAccumulator=0;lastTarget=findTarget();updatePreview();updateUI();}
 if(saveAccumulator>6){saveAccumulator=0;save();renderFootprints();}
 if(audio.ctx){const e=weatherAt(state.minute),fd=Math.hypot(player.x-camp.x,player.z-camp.z);audio.windGain.gain.setTargetAtTime(soundOn?.025+e.storm*.07:0,audio.ctx.currentTime,.35);audio.fireGain.gain.setTargetAtTime(soundOn&&state.fireFuel>0?Math.max(0,.065-fd*.006):0,audio.ctx.currentTime,.2);}
}
// ---------------------------------------------------------------------------
// Versioned saves. Imported data is bounded and validated before any mutation.
// The v0.1 localStorage slot is intentionally left untouched.
// ---------------------------------------------------------------------------
const saveData=()=>({version:2,seed:CONFIG.seed,player:{x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch,stamina:player.stamina,warmth:player.warmth,rest:player.rest,wood:player.wood,fiber:player.fiber,distance:player.distance},state:{...state,started:false,playing:false},taken:branches.filter(b=>b.taken).map(b=>b.id),shelters:shelters.map(s=>({...s})),markers:markers.map(s=>({...s})),journal:journal.map(s=>({...s})),footprints:footprints.slice(-CONFIG.maxFootprints),settings:{quality,soundOn}});
function save(){try{localStorage.setItem(CONFIG.saveKey,JSON.stringify(saveData()));hasSave=true;saveAvailable=true;return true;}catch(e){saveAvailable=false;return false;}}
function validatedSave(d){
 if(!d||d.version!==2||d.seed!==CONFIG.seed||!d.player||!d.state)throw Error('Chỉ nhận bản lưu EONTRACE v0.2 của Thung lũng Trắng.');
 const number=(v,a,b,fallback)=>Number.isFinite(v)?clamp(v,a,b):fallback;
 if(![d.player.x,d.player.z,d.state.minute].every(Number.isFinite)||Math.hypot(d.player.x,d.player.z)>CONFIG.boundary+1)throw Error('Tọa độ hoặc thời gian bản lưu không hợp lệ.');
 const p=newPlayer(),s=newState();p.x=d.player.x;p.z=d.player.z;
 for(const k of ['stamina','warmth','rest'])p[k]=number(d.player[k],5,100,p[k]);
 p.wood=Math.floor(number(d.player.wood,0,RULES.capacity,0));p.fiber=Math.floor(number(d.player.fiber,0,RULES.capacity-p.wood,0));p.yaw=number(d.player.yaw,-1e6,1e6,0);p.pitch=number(d.player.pitch,-1.4,1.4,0);p.distance=number(d.player.distance,0,1e9,0);p.y=walkHeight(p.x,p.z);
 for(const k of ['time','traceAge','minute'])s[k]=number(d.state[k],0,1e9,s[k]);s.minute=Math.max(RULES.startMinute,s.minute);
 for(const k of ['everLit','visitedIce','warmed','torchOwned','stormWarned','stormArrived','survived','builtOnce'])s[k]=d.state[k]===true;
 s.fireFuel=number(d.state.fireFuel,0,3600,0);s.torchFuel=number(d.state.torchFuel,0,RULES.torchLife,0);s.torchOn=d.state.torchOn===true&&s.torchOwned&&s.torchFuel>0;s.equipped=d.state.equipped==='torch'&&s.torchOwned?'torch':'hands';if(s.equipped!=='torch')s.torchOn=false;
 s.gathered=Math.floor(number(d.state.gathered,0,branches.length,0));
 const validPos=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&Math.hypot(o.x,o.z)<CONFIG.boundary&&lakeQ(o.x,o.z)>1.05;
 const sh=Array.isArray(d.shelters)?d.shelters.slice(0,RULES.maxShelters).filter(validPos).map((o,i)=>({id:i+1,x:o.x,z:o.z,yaw:number(o.yaw,-1e6,1e6,0),stage:Math.floor(number(o.stage,0,3,0)),preexisting:o.preexisting===true})):[];
 if(!sh.length)sh.push({id:1,x:10,z:1,yaw:0,stage:0,preexisting:true});s.nextBuildId=sh.length+1;
 const ma=Array.isArray(d.markers)?d.markers.slice(0,RULES.maxMarkers).filter(validPos).map(o=>({x:o.x,z:o.z})):[];
 const jo=Array.isArray(d.journal)?d.journal.slice(-40).filter(o=>o&&Number.isFinite(o.minute)&&typeof o.text==='string').map(o=>({minute:clamp(o.minute,0,s.minute),text:o.text.slice(0,280)})):[];
 const fp=Array.isArray(d.footprints)?d.footprints.slice(-CONFIG.maxFootprints).filter(f=>f&&[f.x,f.z,f.yaw,f.time,f.side].every(Number.isFinite)&&Math.hypot(f.x,f.z)<CONFIG.boundary+1&&f.time<=s.traceAge).map(f=>({...f})):[];
 const taken=new Set(Array.isArray(d.taken)?d.taken.filter(Number.isInteger):[]);
 return {p,s,sh,ma,jo,fp,taken,quality:['auto','low','high'].includes(d.settings?.quality)?d.settings.quality:'auto',soundOn:d.settings?.soundOn!==false};
}
function applySave(d){const v=validatedSave(d);player=v.p;state=v.s;shelters=v.sh;markers=v.ma;journal=v.jo;footprints.length=0;footprints.push(...v.fp);branches.forEach(b=>b.taken=v.taken.has(b.id));quality=v.quality;soundOn=v.soundOn;hasSave=true;placement=null;rebuildStructures();renderFootprints();}
function load(){try{const text=localStorage.getItem(CONFIG.saveKey);if(text)applySave(JSON.parse(text));}catch(e){saveAvailable=false;console.warn('Bản lưu không được nạp:',e.message);}}
function resetGame(){
 try{localStorage.removeItem(CONFIG.saveKey);}catch(e){}
 player=newPlayer();state=newState();shelters=[{id:1,x:10,z:1,yaw:0,stage:0,preexisting:true}];markers=[];journal=[];placement=null;sleeping=null;uiPanel=null;
 branches.forEach(b=>b.taken=false);footprints.length=0;hasSave=false;lastTarget=null;stepAccum=0;saveAccumulator=0;
 logEvent('Tỉnh dậy lúc 15:30. Một khung trại cũ nằm phía bắc.');rebuildStructures();renderFootprints();updatePreview();$('modalWrap').hidden=true;$('sleepOverlay').hidden=true;updateMenu();updateUI();
}
