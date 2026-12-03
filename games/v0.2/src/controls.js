// ---------------------------------------------------------------------------
// 5. HUD, keyboard, touch, and modal input. Menus pause simulation explicitly.
// ---------------------------------------------------------------------------
const cc=$('compassCanvas').getContext('2d');
function renderCompass(){
 cc.clearRect(0,0,600,76);const heading=((player.yaw*180/PI)%360+360)%360,center=300;
 for(let k=-8;k<=8;k++){const value=Math.round(heading/15)*15+k*15,diff=value-heading,x=center+diff*3.2;if(x<5||x>595)continue;const a=1-Math.abs(x-center)/310;const dir=((value%360)+360)%360,cardinal=dir%90===0;
  cc.globalAlpha=a;cc.strokeStyle='#d9e7e9';cc.lineWidth=1;cc.beginPath();cc.moveTo(x,42);cc.lineTo(x,cardinal?29:35);cc.stroke();cc.textAlign='center';cc.fillStyle=cardinal?'#f4e7d0':'#c4d7de';cc.font=cardinal?'16px Segoe UI, sans-serif':'11px monospace';if(cardinal)cc.fillText(['B','Đ','N','T'][dir/90],x,19);else if(dir%30===0)cc.fillText(String(dir),x,22);
 }cc.globalAlpha=1;
}
function updateUI(){
 $('warmNum').textContent=`${Math.round(player.warmth)}%`;$('warmBar').style.width=player.warmth+'%';$('staminaNum').textContent=`${Math.round(player.stamina)}%`;$('staminaBar').style.width=player.stamina+'%';$('restNum').textContent=`${Math.round(player.rest)}%`;$('restBar').style.width=player.rest+'%';$('woodNum').textContent=player.wood;$('fiberNum').textContent=player.fiber;
 $('packInfo').textContent=`Hành trang ${player.wood+player.fiber}/${RULES.capacity} · I để mở`;
 $('frost').style.opacity=String(clamp((50-player.warmth)/80,0,.50));
 $('coord').textContent=`X ${Math.round(player.x)} · Z ${Math.round(player.z)} · ${Math.round(player.distance)} m đã đi`;
 const fd=Math.hypot(player.x-camp.x,player.z-camp.z),s=shelterAt(),e=weatherAt(state.minute),cover=coverage(s,e);
 $('location').textContent=s?'Dưới mái trú':onIce(player.x,player.z)?'Hồ Gương Băng':fd<9?'Khu trại đầu tiên':player.x>25?'Rừng Tuyết':'Thung lũng Trắng';
 $('clock').textContent=formatClock();$('weatherType').textContent=e.label;$('dayCount').textContent=`NGÀY ${dayNumber()}`;$('temperature').textContent=e.temperature+'°';
 $('quickbar').hidden=!state.playing||!!sleeping;
 document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===state.equipped));
 $('torchMeter').style.width=(56*state.torchFuel/RULES.torchLife)+'px';
 $('torchTool').title=state.torchOwned?`Đuốc: ${formatDuration(state.torchFuel)} · T để ${state.torchOn?'dập':'châm gần lửa'}`:'Chế tạo trong túi I: 2 cành + 1 sợi';
 const status=s?`<b>Che gió ${Math.round(cover*100)}%</b> · G để nghỉ`:player.warmth<20?'<b>Quá lạnh</b> · tìm chỗ sưởi':e.storm>.15?'<b>Gió đang mạnh</b> · tìm nơi trú':'Gió từ tây bắc · tuyết nhẹ';
 // This HTML is assembled exclusively from game-owned strings and numbers.
 $('statusLine').innerHTML=status+(state.torchOn?`<br>Đuốc · ${formatDuration(state.torchFuel)}`:fd<8&&state.fireFuel>0?`<br>Lửa trại · ~${formatDuration(state.fireFuel/(1+e.storm*.35))}`:'');
 const t=lastTarget=findTarget(),show=!!t&&state.playing&&!uiPanel&&!sleeping;
 $('prompt').classList.toggle('show',show);$('reticle').classList.toggle('target',show);
 if(t){
  if(t.type==='placement'){$('promptText').textContent=placement.type==='shelter'?'Đặt bản thiết kế mái trú':'Đặt cọc đánh dấu';$('promptSub').textContent=placement.type==='shelter'?'R / nút Xoay: xoay cửa · 1: cất công cụ':'Cần 1 cành khô · 1: cất công cụ';}
  else if(t.type==='branch'){$('promptText').textContent=t.branch.resource==='fiber'?'Gom sợi khô':'Nhặt cành khô';$('promptSub').textContent=player.wood+player.fiber>=RULES.capacity?'Túi đã đầy. Dùng bớt vật liệu trước.':t.branch.resource==='fiber'?'Buộc mái trú, làm đuốc.':'Lửa trại, mái trú, đuốc: cùng một nguồn củi.';}
  else if(t.type==='shelter'){
   const h=t.shelter,cost=RULES.stages[h.stage];$('promptText').textContent=cost?`${cost.label} · ${h.stage+1}/3`:'Nghỉ dưới mái trú';
   $('promptSub').textContent=cost?`Cần ${cost.wood} cành${cost.fiber?` + ${cost.fiber} sợi`:''} · Đang có ${player.wood} cành, ${player.fiber} sợi`:'Đi vào dưới mái · G để chọn thời gian ngủ';
  }else{$('promptText').textContent=state.fireFuel>0?(player.wood?'Thêm 1 cành vào lửa':'Sưởi bên lửa trại'):'Nhóm lửa trại';$('promptSub').textContent=state.fireFuel>0?`Còn ~${formatDuration(state.fireFuel/(1+e.storm*.35))} · T: châm đuốc đang cầm`:`Cần 3 cành khô · Đang có ${player.wood}`;}
 }
 const anyRoof=shelters.some(h=>h.stage>=2),complete=shelters.some(h=>h.stage===3);
 let title='TRƯỚC KHI TRỜI TỐI',text='Gom cành và sợi khô. Mở I xem cách chuẩn bị.';
 if(state.survived){title='BẠN ĐÃ ĐI QUA ĐÊM ĐẦU TIÊN';text='Thế giới vẫn mở. Tiếp tục khám phá và để lại dấu vết.';}
 else if(!state.everLit&&player.wood>=3){title='MỘT NGỌN LỬA ĐỂ TRỞ VỀ';text='Đến vòng đá ở khu trại. E để nhóm lửa bằng 3 cành.';}
 else if(state.everLit&&!anyRoof){title='MỘT MÁI TRÚ TRƯỚC ĐÊM';text='Hoàn thiện khung cũ ở trại, hoặc B để chọn nơi dựng mới.';}
 else if(anyRoof&&!complete){title='THÊM MỘT LỚP CHE GIÓ';text='Lợp mái chưa đủ kín. Thêm vách để giảm mất nhiệt.';}
 else if(complete){title='CHUẨN BỊ CHO MỘT GIẤC NGỦ';text='Chia củi cho lửa. Đi dưới mái trú, G để nghỉ tới sáng.';}
 $('objLabel').textContent=title;$('objText').textContent=text;
 $('buildInfo').hidden=!placement||!state.playing;$('toast').style.visibility=placement?'hidden':'';
 if(placement&&preview){$('buildInfo').classList.toggle('invalid',!preview.valid);$('buildReason').textContent=preview.reason;$('buildDetails').textContent=placement.type==='shelter'?`Mái hoàn thiện: che gió ${Math.round(coverage(preview,e)*100)}% · Tổng 6 cành + 3 sợi`:'Cọc không bị xóa khi tuyết phủ dấu chân.';}
 $('touchUse').textContent=placement?'ĐẶT / E':t?.type==='shelter'?'DỰNG / E':t?.type==='fire'?'LỬA / E':'NHẶT / E';
 $('touchRotate').hidden=!placement;$('touchTorch').hidden=state.equipped!=='torch'||!!placement;
 renderCompass();
}
function updateMenu(){
 const resumed=state.started||hasSave;
 $('introTag').textContent=resumed?'02 / THUNG LŨNG ĐANG TẠM DỪNG':'02 / ĐÊM ĐẦU TIÊN';
 $('introTitle').innerHTML=resumed?'Thế giới<br><em>đợi bước bạn.</em>':'Trước khi<br><em>tuyết phủ.</em>';
 $('introDesc').textContent=resumed?'Cành đã nhặt, mái trú đã dựng và cọc đường vẫn còn. Trở lại với ngọn lửa, hoặc chọn một nơi ở khác.':'Chiều đang xuống ở Thung lũng Trắng. Chọn chỗ trú, dành củi cho đêm dài và mang một đốm lửa vào bóng tối. Bình minh không đến từ một nút bấm.';
 $('startText').textContent=resumed?'TIẾP TỤC HÀNH TRÌNH':'BƯỚC VÀO THẾ GIỚI';
 $('reset').style.display=resumed?'block':'none';$('saveNote').style.display=resumed?'block':'none';$('saveNote').textContent=saveAvailable?'Tự lưu cục bộ. Có thể xuất bản lưu trong túi I.':'Lưu cục bộ bị chặn. Mở túi I và xuất bản lưu để giữ tiến trình.';
 $('qualityBtn').textContent=quality==='auto'?'Tự động':quality==='high'?'Cao':'Nhẹ';
 $('introControls').innerHTML=mobile?'<b>CẦN TRÁI / VUỐT PHẢI</b><span>Di chuyển / Nhìn quanh</span><b>THANH CÔNG CỤ</b><span>Đuốc, dựng mái, cọc, túi, nghỉ</span><b>CÁC NÚT TRÒN</b><span>Tương tác, nhảy và chạy</span>':'<b>WASD / CHUỘT</b><span>Di chuyển / Nhìn quanh</span><b>E / I / B</b><span>Tương tác / Hành trang / Dựng mái</span><b>T / G / R</b><span>Châm đuốc / Nghỉ / Xoay bản thiết kế</span><b>1–4 / ESC</b><span>Chọn công cụ / Tạm dừng</span>';
}
function stopInput(){keys.clear();stick.x=stick.y=0;touchSprint=false;dragging=false;lookPointer=null;player.vx=player.vz=0;$('thumb').style.transform='';$('touchRun').style.background='#19343d66';}
function quietAudio(){if(audio.ctx){audio.windGain.gain.setTargetAtTime(0,audio.ctx.currentTime,.15);audio.fireGain.gain.setTargetAtTime(0,audio.ctx.currentTime,.15);}}
function openPanel(name){
 if(!state.playing)return;uiPanel=name;stopInput();quietAudio();suppressUnlockUntil=performance.now()+600;
 $('modalWrap').hidden=false;for(const n of ['bag','sleep','journal','report'])$(n+'Panel').hidden=n!==name;
 if(document.pointerLockElement===canvas)document.exitPointerLock();$('touchUI').classList.remove('on');$('prompt').classList.remove('show');$('reticle').style.display='none';
 if(name==='bag')refreshBag();if(name==='journal')refreshJournal();
 requestAnimationFrame(()=>$(name+'Panel').querySelector('button')?.focus());save();
}
function closePanel(relock=true){
 uiPanel=null;$('modalWrap').hidden=true;
 if(state.playing&&!sleeping){$('reticle').style.display='block';$('touchUI').classList.toggle('on',mobile);canvas.focus();if(relock)lockMouse();}
 lastTarget=findTarget();updateUI();
}
function refreshBag(){
 $('bagWood').textContent=player.wood;$('bagFiber').textContent=player.fiber;$('bagCapacity').textContent=`${player.wood+player.fiber} / ${RULES.capacity} unités de matière`;$('bagCapacity').textContent=`Đang mang ${player.wood+player.fiber} / ${RULES.capacity} đơn vị vật liệu`;
 const hasTorch=state.torchOwned&&state.torchFuel>1;$('craftTorch').disabled=hasTorch||player.wood<2||player.fiber<1;$('craftTorch').textContent=hasTorch?'Đã có':state.torchOwned?'Làm lại':'Chế tạo';
 $('torchRecipe').textContent=hasTorch?`Còn ${formatDuration(state.torchFuel)}. Cầm đuốc, T gần lửa để châm.`:'2 cành + 1 sợi. Cầm đuốc, T gần lửa để châm.';
 $('bagSleep').disabled=!shelterAt();$('fileStatus').textContent='';
}
function refreshJournal(){
 $('journalList').replaceChildren();
 for(const event of journal.slice().reverse()){
  const row=document.createElement('div');row.className='journal-entry';const time=document.createElement('time');time.textContent=`Ngày ${dayNumber(event.minute)}\n${formatClock(event.minute)}`;time.style.whiteSpace='pre-line';const text=document.createElement('div');text.textContent=event.text;row.append(time,text);$('journalList').append(row);
 }
}
function openSleep(){
 if(!state.playing||sleeping)return;const shelter=shelterAt();
 if(!shelter){toast('Cần đi vào dưới mái trú đã lợp trước khi nghỉ. Khung gỗ chưa đủ.',5);return;}
 if(player.warmth<=20){toast('Bạn đang quá lạnh để ngủ. Hãy sưởi ấm trước.',5);return;}
 const env=weatherAt(state.minute),cover=coverage(shelter,env),fd=Math.hypot(player.x-camp.x,player.z-camp.z);
 $('sleepStatus').textContent=`Ngày ${dayNumber()}, ${formatClock()} · Che gió ${Math.round(cover*100)}% · Độ ấm ${Math.round(player.warmth)}% · Nghỉ ngơi ${Math.round(player.rest)}%`;
 $('sleepWarning').textContent=state.fireFuel>0&&fd<8?`Lửa đủ gần để sưởi, còn khoảng ${formatDuration(state.fireFuel/(1+env.storm*.35))}. Gió mạnh có thể làm lửa tắt sớm hơn.`:'Không có nguồn lửa đang cháy trong phạm vi sưởi. Vách che và độ ấm hiện tại sẽ quyết định giấc ngủ dài được bao lâu.';
 const h=state.minute%1440,dawn=h<360?360-h:1800-h;
 $('sleepOptions').replaceChildren();
 for(const [label,mins] of [['2 giờ',120],['4 giờ',240],['Tới 06:00',dawn]]){
  const forecast=forecastSleep(mins),button=document.createElement('button');button.className='sleep-option';const title=document.createElement('strong');title.textContent=label;const info=document.createElement('span');info.textContent=`${Math.round(mins/60*10)/10} giờ trong game · độ ấm ~${Math.round(forecast.warmth)}%`;const warning=document.createElement('span');warning.textContent=forecast.interrupted?'Dự kiến phải thức sớm vì lạnh':forecast.fuel<=0?'Lửa có thể hết trước khi thức':'Lửa còn khi thức dậy';if(forecast.interrupted)warning.className='warning';button.append(title,info,warning);button.addEventListener('click',()=>beginSleep(mins));$('sleepOptions').append(button);
 }
 openPanel('sleep');
}
function pause(){
 if(!state.playing)return;if(sleeping)finishSleep('cancel');uiPanel=null;$('modalWrap').hidden=true;$('sleepOverlay').hidden=true;
 state.playing=false;stopInput();$('intro').classList.remove('hidden');$('reticle').style.display='none';$('touchUI').classList.remove('on');$('prompt').classList.remove('show');
 suppressUnlockUntil=performance.now()+500;if(document.pointerLockElement===canvas)document.exitPointerLock();quietAudio();save();updateMenu();updateUI();
}
let everLocked=false;
function lockMouse(){
 if(mobile||uiPanel||sleeping||!state.playing)return;
 try{const p=canvas.requestPointerLock?.();if(p&&typeof p.catch==='function')p.catch(()=>{$('fallbackNote').style.display='block';});if(!canvas.requestPointerLock)$('fallbackNote').style.display='block';}
 catch(e){$('fallbackNote').style.display='block';}
}
function start(){
 startAudio();state.started=true;state.playing=true;uiPanel=null;stopInput();$('modalWrap').hidden=true;$('intro').classList.add('hidden');$('vitals').classList.add('on');$('objective').classList.add('on');$('reticle').style.display='block';$('touchUI').classList.toggle('on',mobile);$('helpStrip').classList.toggle('visible',state.time<32);canvas.focus();lockMouse();lastTarget=findTarget();updateUI();
 if(state.time<1)toast('Cành khô trên đất, sợi khô trong bụi cỏ vàng. Nhấn E để gom; I để xem kế hoạch.',7);save();
}
$('startBtn').addEventListener('click',start);$('helpBtn').addEventListener('click',()=>state.playing?pause():start());$('soundBtn').addEventListener('click',mute);
let resetArmed=false;$('reset').addEventListener('click',()=>{if(!resetArmed){resetArmed=true;$('reset').textContent='Bấm lần nữa để bắt đầu lại v0.2';setTimeout(()=>{resetArmed=false;$('reset').textContent='Bắt đầu lại từ đầu'},4000);return;}resetArmed=false;resetGame();});
$('qualityBtn').addEventListener('click',()=>{quality=quality==='auto'?'high':quality==='high'?'low':'auto';updateMenu();resize();save();});
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>closePanel());
for(const b of document.querySelectorAll('[data-tool]'))b.addEventListener('click',()=>selectTool(b.dataset.tool));
$('bagButton').addEventListener('click',()=>openPanel('bag'));$('sleepButton').addEventListener('click',openSleep);$('journalButton').addEventListener('click',()=>openPanel('journal'));
$('craftTorch').addEventListener('click',craftTorch);$('planShelter').addEventListener('click',()=>{closePanel(false);selectTool('shelter');lockMouse();});$('planMarker').addEventListener('click',()=>{closePanel(false);selectTool('marker');lockMouse();});$('bagSleep').addEventListener('click',openSleep);
$('cancelSleep').addEventListener('click',()=>finishSleep('cancel'));
function rotatePlacement(){if(placement){placement.angle+=PI/8;updatePreview();updateUI();}}
$('touchRotate').addEventListener('click',rotatePlacement);$('touchTorch').addEventListener('click',toggleTorch);
$('exportSave').addEventListener('click',()=>{
 const data=JSON.stringify(saveData(),null,2),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`EONTRACE_v02_ngay${dayNumber()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('fileStatus').textContent='Đã xuất bản lưu v0.2. Giữ file JSON để có thể tiếp tục trên trình duyệt khác.';
});
$('importSave').addEventListener('click',()=>{$('fileImport').value='';$('fileImport').click();});
$('fileImport').addEventListener('change',async()=>{
 const file=$('fileImport').files?.[0];if(!file)return;
 try{
  if(file.size>400000)throw Error('Bản lưu quá lớn; giới hạn 400 KB.');const text=await file.text(),d=JSON.parse(text);validatedSave(d);
  if(!confirm('Nạp bản lưu này sẽ thay thế tiến trình v0.2 hiện tại. Tiếp tục?'))return;
  applySave(d);state.started=true;state.playing=true;resize();save();refreshBag();updateUI();$('fileStatus').textContent='Đã nạp bản lưu. Đóng hành trang để tiếp tục.';
 }catch(e){$('fileStatus').textContent='Không nạp được: '+e.message;}
});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'){
  if(sleeping){finishSleep('cancel');return;}if(uiPanel){closePanel();return;}if(placement){selectTool('hands');return;}if(state.playing)pause();return;
 }
 if(uiPanel){
  if(e.code==='Tab'){
   const elements=[...$(uiPanel+'Panel').querySelectorAll('button:not(:disabled),input:not([type="file"])')].filter(el=>!el.hidden),first=elements[0],last=elements[elements.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  }
  if(e.code==='KeyI'&&uiPanel==='bag'){e.preventDefault();closePanel();}return;
 }
 if(!state.playing||sleeping)return;
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(e.code))e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='Space')jump();if(e.code==='KeyE')interact();if(e.code==='KeyM')mute();if(e.code==='KeyH')$('ui').classList.toggle('hidden-ui');
 if(e.code==='KeyI'||e.code==='Tab')openPanel('bag');if(e.code==='KeyJ')openPanel('journal');if(e.code==='KeyG')openSleep();if(e.code==='KeyT')toggleTorch();
 if(e.code==='KeyB'||e.code==='Digit3')selectTool('shelter');if(e.code==='Digit1')selectTool('hands');if(e.code==='Digit2')selectTool('torch');if(e.code==='Digit4')selectTool('marker');if(e.code==='KeyR')rotatePlacement();
 if(e.code==='KeyF'){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.().catch(()=>{});}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();if(state.playing&&!uiPanel)pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.playing&&!uiPanel)pause();});
document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===canvas;if(locked){everLocked=true;$('fallbackNote').style.display='none';}else if(everLocked&&state.playing&&!uiPanel&&!sleeping&&performance.now()>suppressUnlockUntil){everLocked=false;pause();}});
document.addEventListener('pointerlockerror',()=>{$('fallbackNote').style.display='block';});
function look(dx,dy,s=CONFIG.mouseSensitivity){player.yaw+=dx*s;player.pitch=clamp(player.pitch-dy*s,-1.42,1.40);}
document.addEventListener('mousemove',e=>{if(!state.playing||mobile||uiPanel||sleeping)return;if(document.pointerLockElement===canvas)look(e.movementX,e.movementY);else if(dragging){look(e.clientX-lastMouseX,e.clientY-lastMouseY);lastMouseX=e.clientX;lastMouseY=e.clientY;}});
canvas.addEventListener('mousedown',e=>{if(!state.playing||uiPanel||sleeping||e.button!==0)return;dragging=true;lastMouseX=e.clientX;lastMouseY=e.clientY;});
window.addEventListener('mouseup',()=>dragging=false);canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(!mobile||!state.playing||uiPanel||sleeping||lookPointer!==null)return;lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!state.playing||uiPanel||sleeping||e.pointerId!==lookPointer)return;look(e.clientX-lastLookX,e.clientY-lastLookY,.004);lastLookX=e.clientX;lastLookY=e.clientY;});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(e.pointerId===lookPointer)lookPointer=null;});
let stickPointer=null;
function updateStick(e){const r=$('joystick').getBoundingClientRect(),max=r.width*.32;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y);if(d>max){x*=max/d;y*=max/d;}stick.x=x/max;stick.y=y/max;$('thumb').style.transform=`translate(${x}px,${y}px)`;}
$('joystick').addEventListener('pointerdown',e=>{if(!state.playing||uiPanel||sleeping)return;e.preventDefault();stickPointer=e.pointerId;$('joystick').setPointerCapture(e.pointerId);updateStick(e);});
$('joystick').addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)updateStick(e);});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('joystick').addEventListener(ev,e=>{if(e.pointerId===stickPointer){stickPointer=null;stick.x=stick.y=0;$('thumb').style.transform='';}});
$('touchUse').addEventListener('pointerdown',e=>{e.preventDefault();interact();});$('touchJump').addEventListener('pointerdown',e=>{e.preventDefault();jump();});
$('touchRun').addEventListener('pointerdown',e=>{e.preventDefault();touchSprint=!touchSprint;$('touchRun').style.background=touchSprint?'#947b55aa':'#19343d66';});$('touchPause').addEventListener('click',pause);
window.addEventListener('beforeunload',()=>{if(state.started)save();});
