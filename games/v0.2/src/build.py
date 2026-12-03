from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
original=(ROOT/'src/base_v01.html').read_text()
html=original[:original.index('<script>')]
js=original[original.index('<script>')+8:original.index('// ---------------------------------------------------------------------------\n// 3. Player')]
# Keep the exact v0.1 terrain, math, meshes, and renderer scaffolding.
js=js.replace('White Valley, prototype 0.1','White Valley, prototype 0.2')
js=js.replace('fireFuelPerWood: 75, maxFootprints: 180, footprintLifetime: 210','fireFuelPerWood: 120, maxFootprints: 180, footprintLifetime: 900')
js=js.replace("saveKey: 'eontrace.whitevalley.v1'","saveKey: 'eontrace.whitevalley.v2'")
js=js[:js.index('const sx=10,sz=1')]+js[js.index('const worldMesh=gpuMesh(worldB)'):]
# Environment parameters are shared by every world-space material.
js=js.replace('uniform vec3 uEye;uniform vec4 uFire;uniform sampler2D uShadow;', 'uniform vec3 uEye,uFogColor;uniform vec4 uFire,uTorch;uniform float uDay,uStorm;uniform sampler2D uShadow;')
js=js.replace(' if(uKind==2){col=vColor;}\n if(uKind==3){col=vColor;}', ''' col*=mix(vec3(.18,.26,.38),vec3(1.0),uDay)*(1.0-uStorm*.12);
 if(uKind==3){col=vColor*mix(vec3(.20,.28,.40),vec3(.95),uDay);}
 if(uKind==2){col=vColor;}''')
js=js.replace(' col+=uHighlight*vec3(.18,.12,.04);', ''' float td=length(vPosition-uTorch.xyz);col+=vec3(1.0,.48,.13)*uTorch.w/(1.0+td*td*.65)*max(.28,dot(n,normalize(uTorch.xyz-vPosition)));
 col+=uHighlight*vec3(.18,.12,.04);''')
js=js.replace('float fog=1.0-exp(-pow(dist/225.0,1.65));col=mix(col,vec3(.73,.83,.87),clamp(fog,0.0,.98));', 'float fog=1.0-exp(-pow(dist/mix(225.0,40.0,uStorm),1.65));col=mix(col,uFogColor,clamp(fog,0.0,.98));')
js=js.replace("['VP','LightVP','Eye','Fire','Shadow','Kind','Time','Highlight','Shadows']", "['VP','LightVP','Eye','Fire','Torch','Day','Storm','FogColor','Shadow','Kind','Time','Highlight','Shadows']")
start=js.index('const skyProgram=')
end=js.index('const particleProgram=', start)
sky='''const skyProgram=makeProgram(`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUV=p;gl_Position=vec4(p*2.0-1.0,1.0,1.0);}`,`#version 300 es
precision highp float;in vec2 vUV;out vec4 outColor;
uniform vec3 uForward,uRight,uUp,uFogColor;uniform float uAspect,uTanFov,uTime,uDay,uStorm,uSunset;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec2 p=vUV*2.0-1.0;vec3 ray=normalize(uForward+uRight*p.x*uAspect*uTanFov+uUp*p.y*uTanFov);
 float t=smoothstep(-.06,.76,ray.y);
 vec3 horizon=mix(vec3(.10,.16,.23),vec3(.76,.85,.88),uDay);
 horizon=mix(horizon,vec3(.70,.42,.28),uSunset*.48);
 vec3 top=mix(vec3(.018,.035,.075),vec3(.24,.43,.56),uDay);
 vec3 col=mix(horizon,top,t);
 vec3 sun=normalize(vec3(-.55,.46,-.72));float d=max(dot(ray,sun),0.0);
 col+=vec3(.23,.16,.06)*pow(d,18.0)*uDay;
 float disc=smoothstep(.99925,.99965,d);col=mix(col,mix(vec3(1.,.97,.86),vec3(1.,.64,.28),uSunset),disc*uDay*.95);
 vec3 moon=normalize(vec3(-.28,.67,-.59));float md=max(dot(ray,moon),0.0);
 col+=vec3(.14,.20,.26)*pow(md,80.0)*(1.-uDay);
 col=mix(col,vec3(.80,.88,.91),smoothstep(.9994,.9997,md)*(1.-uDay)*.85);
 vec2 starUV=ray.xz/(abs(ray.y)+.65)*190.;vec2 cell=floor(starUV),f=fract(starUV)-.5;
 float star=step(.987,hash(cell))*(1.-smoothstep(.035,.17,length(f)));
 col+=star*(.5+.3*sin(uTime*.35+hash(cell)*20.))*smoothstep(.07,.3,ray.y)*(1.-uDay);
 float band=sin(ray.x*9.+ray.z*7.+sin(ray.z*5.)*2.+uTime*.003);
 float cloud=smoothstep(.45,.94,band)*smoothstep(.02,.25,ray.y)*(1.-smoothstep(.28,.6,ray.y))*.13;
 col=mix(col,mix(vec3(.13,.20,.27),vec3(.86,.9,.91),uDay),cloud);
 col=mix(col,uFogColor,uStorm*.84);
 outColor=vec4(col,1.);
}`);
const su={};for(const n of ['Forward','Right','Up','Aspect','TanFov','Time','Day','Storm','Sunset','FogColor'])su[n]=uniform(skyProgram,'u'+n);
'''
js=js[:start]+sky+js[end:]
js=js.replace('length:520','length:900')
audio=original[original.index('const audio='):original.index('// ---------------------------------------------------------------------------\n// 5. HUD')]
core=(ROOT/'src/core.js').read_text().replace("updateMesh(markerMesh,m);}","updateMesh(markerMesh,m);shadowDirty=true;}")
# Remove temporary authoring strings, leaving all UX in Vietnamese.
core=core.replace("toast('Approchez une ressource.',2);$('toast').textContent='Lại gần vật liệu, vòng đá hoặc mái trú rồi nhấn E.';", "toast('Lại gần vật liệu, vòng đá hoặc mái trú rồi nhấn E.',3);")
core=core.replace("toast('Sur la glace',4);$('toast').textContent='Mặt băng trơn: bạn vẫn trượt thêm một đoạn sau khi thả phím.';", "toast('Mặt băng trơn: bạn vẫn trượt thêm một đoạn sau khi thả phím.',4);")
controls=(ROOT/'src/controls.js').read_text().replace("$('bagCapacity').textContent=`${player.wood+player.fiber}/${RULES.capacity} unités de matière`;",'')
controls=controls.replace("$('bagCapacity').textContent=`${player.wood+player.fiber} / ${RULES.capacity} unités de matière`;",'')
js+=core+'\n'+audio+'\n'+controls+'\n'+(ROOT/'src/render.js').read_text()
html=html.replace('<title>EONTRACE · Thung lũng Trắng</title>','<title>EONTRACE · Đêm đầu tiên · v0.2</title>')
html=html.replace('</style>',(ROOT/'src/ui.css').read_text()+'''\n#touchRotate,#touchTorch{right:90px;bottom:244px;width:48px;height:48px;font-size:9px} @media(min-width:801px){#touchRotate,#touchTorch{bottom:215px}} @media(max-height:560px){#touchRotate,#touchTorch{bottom:210px;right:85px}}\n</style>''',1)
html=html.replace('<div class="temp">−18°</div><div class="weather-label">TUYẾT NHẸ · <span id="clock">08:17</span></div>', '<div class="temp" id="temperature">−15°</div><div class="weather-label"><span id="weatherType">TUYẾT NHẸ</span> · <span id="clock">15:30</span><br><span id="dayCount">NGÀY 1</span></div>')
html=html.replace('<div class="inventory"><span class="wood-mark">╱╱</span><strong id="woodNum">0</strong><span>cành khô</span></div>', '''<div class="vital"><div class="vital-row"><span class="vital-name">NGHỈ NGƠI</span><span id="restNum" class="vital-num">88%</span></div><div class="bar rest"><span id="restBar"></span></div></div><div class="inventory"><strong id="woodNum">0</strong><span>cành</span><span> · </span><strong id="fiberNum">0</strong><span>sợi khô</span></div><div id="packInfo" class="pack-info"></div>''')
html=html.replace('BẢN THỬ NGHIỆM 0.1 · CHƠI ĐƠN','ĐÊM ĐẦU TIÊN · v0.2<br>TỰ LƯU · THẾ GIỚI KHÔNG ĐẶT LẠI')
html=html.replace('<div id="debug"></div>', '''<div id="statusLine" class="status-line"></div>
<div id="buildInfo" class="build-info" hidden><span id="buildReason"></span><small id="buildDetails"></small></div>
<nav id="quickbar" class="quickbar" aria-label="Công cụ và hành trang" hidden>
<button data-tool="hands" title="Tay không (1)"><small>1</small><span class="glyph">◇</span><span class="label">Tay không</span></button>
<button id="torchTool" data-tool="torch" title="Cầm đuốc (2)"><small>2</small><span class="glyph">♨</span><span class="label">Đuốc</span><i id="torchMeter" class="meter"></i></button>
<button data-tool="shelter" title="Dựng mái trú (3 hoặc B)"><small>3</small><span class="glyph">⌂</span><span class="label">Mái trú</span></button>
<button data-tool="marker" title="Đặt cọc (4)"><small>4</small><span class="glyph">⚑</span><span class="label">Cọc đường</span></button>
<button id="bagButton" title="Hành trang (I)"><small>I</small><span class="glyph">▣</span><span class="label">Túi đồ</span></button>
<button id="sleepButton" title="Nghỉ dưới mái trú (G)"><small>G</small><span class="glyph">☾</span><span class="label">Nghỉ</span></button>
</nav><div id="debug"></div>''')
html=html.replace('<button id="touchPause" class="touch-btn" aria-label="Tạm dừng">Ⅱ</button>', '<button id="touchPause" class="touch-btn" aria-label="Tạm dừng">Ⅱ</button><button id="touchRotate" class="touch-btn" hidden>XOAY</button><button id="touchTorch" class="touch-btn" hidden>CHÂM / T</button>')
html=html.replace('<div id="loading" class="loading">',(ROOT/'src/ui.html').read_text()+'\n<div id="loading" class="loading">')
html=html.replace('Đang hình thành thung lũng…','Đang chuẩn bị đêm đầu tiên…')
html=html.replace('<span class="key">SPACE</span> Nhảy <span class="key">E</span> Tương tác <span class="key">ESC</span> Tạm dừng','<span class="key">E</span> Tương tác <span class="key">I</span> Túi <span class="key">G</span> Nghỉ <span class="key">ESC</span> Tạm dừng')
result=html+'<script>\n'+js+'\n</script>\n</body></html>\n'
(ROOT/'index.html').write_text(result)
(ROOT/'qa').mkdir(exist_ok=True)
(ROOT/'qa/game.js').write_text(js)
print('Built',len(result.encode()),'bytes')
