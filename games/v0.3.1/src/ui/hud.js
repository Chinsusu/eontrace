/** EONTRACE v0.3 | ui/hud.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { coverage, shelterAt } from '../construction/system.js';
import { PI, clamp } from '../core/math.js';
import { $ } from '../core/platform.js';
import { findTarget } from '../gameplay/interactions.js';
import { RULES } from '../gameplay/rules.js';
import { dayNumber, formatClock, formatDuration, weatherAt } from '../simulation/environment.js';
import { WOOD_RULES, WoodSystem } from '../simulation/materials.js';
import { onIce } from '../world/terrain.js';

export function renderCompass() {
    runtime.cc.clearRect(0, 0, 600, 76);
    const heading = ((runtime.player.yaw * 180 / PI) % 360 + 360) % 360, center = 300;
    for (let k = -8; k <= 8; k++) {
        const value = Math.round(heading / 15) * 15 + k * 15, diff = value - heading, x = center + diff * 3.2;
        if (x < 5 || x > 595)
            continue;
        const a = 1 - Math.abs(x - center) / 310;
        const dir = ((value % 360) + 360) % 360, cardinal = dir % 90 === 0;
        runtime.cc.globalAlpha = a;
        runtime.cc.strokeStyle = '#d9e7e9';
        runtime.cc.lineWidth = 1;
        runtime.cc.beginPath();
        runtime.cc.moveTo(x, 42);
        runtime.cc.lineTo(x, cardinal ? 29 : 35);
        runtime.cc.stroke();
        runtime.cc.textAlign = 'center';
        runtime.cc.fillStyle = cardinal ? '#f4e7d0' : '#c4d7de';
        runtime.cc.font = cardinal ? '16px Segoe UI, sans-serif' : '11px monospace';
        if (cardinal)
            runtime.cc.fillText(['B', 'Đ', 'N', 'T'][dir / 90], x, 19);
        else if (dir % 30 === 0)
            runtime.cc.fillText(String(dir), x, 22);
    }
    runtime.cc.globalAlpha = 1;
}

export function updateUI() {
    $('warmNum').textContent = `${Math.round(runtime.player.warmth)}%`;
    $('warmBar').style.width = runtime.player.warmth + '%';
    $('staminaNum').textContent = `${Math.round(runtime.player.stamina)}%`;
    $('staminaBar').style.width = runtime.player.stamina + '%';
    $('restNum').textContent = `${Math.round(runtime.player.rest)}%`;
    $('restBar').style.width = runtime.player.rest + '%';
    $('woodNum').textContent = WoodSystem.count(runtime.player);
    $('fiberNum').textContent = runtime.player.fiber;
    $('packInfo').textContent = `Hành trang ${WoodSystem.load(runtime.player)}/${RULES.capacity} · I để mở`;
    $('frost').style.opacity = String(clamp((50 - runtime.player.warmth) / 80, 0, .50));
    $('coord').textContent = `X ${Math.round(runtime.player.x)} · Z ${Math.round(runtime.player.z)} · ${Math.round(runtime.player.distance)} m đã đi`;
    const fd = Math.hypot(runtime.player.x - runtime.camp.x, runtime.player.z - runtime.camp.z), s = shelterAt(), e = weatherAt(runtime.state.minute), cover = coverage(s, e);
    $('location').textContent = s ? 'Dưới mái trú' : onIce(runtime.player.x, runtime.player.z) ? 'Hồ Gương Băng' : fd < 9 ? 'Khu trại đầu tiên' : runtime.player.x > 25 ? 'Rừng Tuyết' : 'Thung lũng Trắng';
    $('clock').textContent = formatClock();
    $('weatherType').textContent = e.label;
    $('dayCount').textContent = `NGÀY ${dayNumber()} · MÙA ĐÔNG`;
    $('temperature').textContent = e.temperature + '°';
    $('quickbar').hidden = !runtime.state.playing || !!runtime.sleeping;
    document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === runtime.state.equipped));
    $('torchMeter').style.width = (56 * runtime.state.torchFuel / RULES.torchLife) + 'px';
    $('torchTool').title = runtime.state.torchOwned ? `Đuốc: ${formatDuration(runtime.state.torchFuel)} · T để ${runtime.state.torchOn ? 'dập' : 'châm gần lửa'}` : 'Chế tạo trong túi I: 1 thanh vừa + 1 sợi';
    const status = s ? `<b>Che gió ${Math.round(cover * 100)}%</b> · G để nghỉ` : runtime.player.warmth < 20 ? '<b>Quá lạnh</b> · tìm chỗ sưởi' : e.storm > .15 ? '<b>Gió đang mạnh</b> · tìm nơi trú' : 'Gió từ tây bắc · tuyết nhẹ';
    // This HTML is assembled exclusively from game-owned strings and numbers.
    $('statusLine').innerHTML = status + (runtime.state.torchOn ? `<br>Đuốc · ${formatDuration(runtime.state.torchFuel)}` : fd < 8 && runtime.state.fireFuel > 0 ? `<br>Lửa trại · ~${formatDuration(runtime.state.fireFuel / (1 + e.storm * .35))}` : '');
    const t = runtime.lastTarget = findTarget(), show = !!t && runtime.state.playing && !runtime.uiPanel && !runtime.sleeping;
    $('prompt').classList.toggle('show', show);
    $('prompt').classList.toggle('placing', !!runtime.placement);
    $('reticle').classList.toggle('target', show);
    if (t) {
        if (t.type === 'placement') {
            $('promptText').textContent = runtime.placement.type === 'shelter' ? 'Đặt bản thiết kế mái trú' : 'Đặt cọc đánh dấu';
            $('promptSub').textContent = runtime.placement.type === 'shelter' ? 'R / nút Xoay: xoay cửa · 1: cất công cụ' : 'Cần 1 thanh vừa ≥ 1 m · 1: cất công cụ';
        }
        else if (t.type === 'branch') {
            $('promptText').textContent = t.branch.resource === 'fiber' ? 'Gom sợi khô' : `Nhặt ${WOOD_RULES.kinds[t.branch.ecologyNode.woodSpec.kind].label.toLowerCase()}`;
            $('promptSub').textContent = WoodSystem.load(runtime.player) >= RULES.capacity ? 'Túi đã đầy. Dùng bớt vật liệu trước.' : t.branch.resource === 'fiber' ? 'Lấy 1 sợi. Gốc không mọc lại trong mùa đông.' : WoodSystem.describe(t.branch.ecologyNode.woodSpec) + ' · ' + WOOD_RULES.kinds[t.branch.ecologyNode.woodSpec.kind].load + ' ô';
        }
        else if (t.type === 'stubble') {
            $('promptText').textContent = 'Gốc cỏ đã thu hoạch';
            $('promptSub').textContent = 'Ngủ đông · không có sợi mới để lấy';
        }
        else if (t.type === 'shelter') {
            const h = t.shelter, cost = RULES.stages[h.stage];
            $('promptText').textContent = cost ? `${cost.label} · ${h.stage + 1}/3` : 'Nghỉ dưới mái trú';
            $('promptSub').textContent = cost ? WoodSystem.recipeText(cost) + ' · ' + (WoodSystem.plan(runtime.player, cost).ok ? 'Đủ vật liệu đúng cỡ' : 'Thiếu ' + WoodSystem.plan(runtime.player, cost).missing.join(', ')) : 'Đi vào dưới mái · G để chọn thời gian ngủ';
        }
        else {
            $('promptText').textContent = runtime.state.fireFuel > 0 ? `Thêm ${WOOD_RULES.kinds[runtime.state.fuelKind].label.toLowerCase()} vào lửa` : 'Nhóm lửa trại';
            $('promptSub').textContent = runtime.state.fireFuel > 0 ? `Q đổi loại · Có ${WoodSystem.count(runtime.player, runtime.state.fuelKind)} · Còn ~${formatDuration(runtime.state.fireFuel / (1 + e.storm * .35))}` : `Cần 3 cành nhỏ · Đang có ${WoodSystem.count(runtime.player, 'twig')}`;
        }
    }
    const anyRoof = runtime.shelters.some(h => h.stage >= 2), complete = runtime.shelters.some(h => h.stage === 3);
    let title = 'TRƯỚC KHI TRỜI TỐI', text = 'Gom cành và sợi khô. Mở I xem cách chuẩn bị.';
    if (runtime.state.survived) {
        title = 'BẠN ĐÃ ĐI QUA ĐÊM ĐẦU TIÊN';
        text = 'Thế giới vẫn mở. Tiếp tục khám phá và để lại dấu vết.';
    }
    else if (!runtime.state.everLit && WoodSystem.plan(runtime.player, WOOD_RULES.ignition).ok) {
        title = 'MỘT NGỌN LỬA ĐỂ TRỞ VỀ';
        text = 'Đến vòng đá ở khu trại. E để nhóm lửa bằng 3 cành nhỏ.';
    }
    else if (runtime.state.everLit && !anyRoof) {
        title = 'MỘT MÁI TRÚ TRƯỚC ĐÊM';
        text = 'Hoàn thiện khung cũ ở trại, hoặc B để chọn nơi dựng mới.';
    }
    else if (anyRoof && !complete) {
        title = 'THÊM MỘT LỚP CHE GIÓ';
        text = 'Lợp mái chưa đủ kín. Thêm vách để giảm mất nhiệt.';
    }
    else if (complete) {
        title = 'CHUẨN BỊ CHO MỘT GIẤC NGỦ';
        text = 'Chia củi cho lửa. Đi dưới mái trú, G để nghỉ tới sáng.';
    }
    $('objLabel').textContent = title;
    $('objText').textContent = text;
    $('buildInfo').hidden = !runtime.placement || !runtime.state.playing;
    $('toast').style.visibility = runtime.placement ? 'hidden' : '';
    if (runtime.placement && runtime.preview) {
        $('buildInfo').classList.toggle('invalid', !runtime.preview.valid);
        $('buildReason').textContent = runtime.preview.reason;
        $('buildDetails').textContent = runtime.placement.type === 'shelter' ? `Mái hoàn thiện: che gió ${Math.round(coverage(runtime.preview, e) * 100)}% · 4 cọc dài + 5 thanh vừa + 3 sợi` : 'Cọc không bị xóa khi tuyết phủ dấu chân.';
    }
    $('touchUse').textContent = runtime.placement ? 'ĐẶT / E' : t?.type === 'shelter' ? 'DỰNG / E' : t?.type === 'fire' ? 'LỬA / E' : 'NHẶT / E';
    $('touchRotate').hidden = !runtime.placement;
    $('touchTorch').hidden = runtime.state.equipped !== 'torch' || !!runtime.placement;
    renderCompass();
}

export function updateMenu() {
    const resumed = runtime.state.started || runtime.hasSave;
    $('introTag').textContent = resumed ? '03 / THUNG LŨNG ĐANG TẠM DỪNG' : '03.1 / RỪNG TUYẾT';
    $('introTitle').innerHTML = resumed ? 'Thế giới<br><em>đợi bước bạn.</em>' : 'Dưới tán rừng.<br><em>Dấu chân mới.</em>';
    $('introDesc').textContent = resumed ? 'Thế giới giữ dấu vết của bạn. Cành mới chỉ rụng mỗi bình minh; cỏ đã hái không mọc lại trong mùa đông.' : 'Thân cây sần vỏ, rễ nổi dưới tuyết, nón thông giữa những chùm lá kim. Đi sát để quan sát rừng. Giữ cọc dài cho mái trú và cành nhỏ cho đêm đang đến.';
    $('startText').textContent = resumed ? 'TIẾP TỤC HÀNH TRÌNH' : 'BƯỚC VÀO THẾ GIỚI';
    $('reset').style.display = resumed ? 'block' : 'none';
    $('saveNote').style.display = resumed ? 'block' : 'none';
    $('saveNote').textContent = runtime.saveAvailable ? 'Tự lưu cục bộ. Có thể xuất bản lưu trong túi I.' : 'Lưu cục bộ bị chặn. Mở túi I và xuất bản lưu để giữ tiến trình.';
    $('qualityBtn').textContent = runtime.quality === 'auto' ? 'Tự động' : runtime.quality === 'high' ? 'Cao' : 'Nhẹ';
    $('introControls').innerHTML = runtime.mobile ? '<b>CẦN TRÁI / VUỐT PHẢI</b><span>Di chuyển / Nhìn quanh</span><b>THANH CÔNG CỤ</b><span>Đuốc, dựng mái, cọc, túi, nghỉ</span><b>CÁC NÚT TRÒN</b><span>Tương tác, nhảy và chạy</span>' : '<b>WASD / CHUỘT</b><span>Di chuyển / Nhìn quanh</span><b>E / I / B</b><span>Tương tác / Hành trang / Dựng mái</span><b>T / G / R</b><span>Châm đuốc / Nghỉ / Xoay bản thiết kế</span><b>1–4 / ESC</b><span>Chọn công cụ / Tạm dừng</span>';
}

export function initializeHud() {
    runtime.cc = $('compassCanvas').getContext('2d');
    runtime.everLocked = false;
}
