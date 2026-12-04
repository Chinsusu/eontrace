/** EONTRACE v0.3 | construction/system.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { buildMarker, buildShelter, rebuildStructures } from './geometry.js';
import { CONFIG } from '../core/config.js';
import { PI, clamp } from '../core/math.js';
import { findTarget } from '../gameplay/interactions.js';
import { RULES } from '../gameplay/rules.js';
import { save } from '../persistence/saves.js';
import { Builder, updateMesh } from '../render/geometry.js';
import { WOOD_RULES, WoodSystem } from '../simulation/materials.js';
import { logEvent, toast } from '../ui/feedback.js';
import { updateUI } from '../ui/hud.js';
import { groundHeight, lakeQ, onIce } from '../world/terrain.js';

export function shelterLocal(s, x, z) { const dx = x - s.x, dz = z - s.z, c = Math.cos(s.yaw), t = Math.sin(s.yaw); return [dx * c + dz * t, -dx * t + dz * c]; }

export function shelterAt(x = runtime.player.x, z = runtime.player.z) { return runtime.shelters.find(s => { const p = shelterLocal(s, x, z); return s.stage >= 2 && Math.abs(p[0]) < 1.65 && Math.abs(p[1]) < 1.42; }) || null; }

export function coverage(s, env) {
    if (!s || s.stage < 2)
        return 0;
    const front = [-Math.sin(s.yaw), Math.cos(s.yaw)], from = [Math.sin(env.windYaw), -Math.cos(env.windYaw)];
    const into = Math.max(0, front[0] * from[0] + front[1] * from[1]);
    return clamp((s.stage === 3 ? .91 : .60) - into * .29, 0, .95);
}

export function placementPreview() {
    if (!runtime.placement)
        return null;
    const distance = runtime.placement.type === 'shelter' ? 4.6 : 2.5;
    const x = runtime.player.x + Math.sin(runtime.player.yaw) * distance, z = runtime.player.z - Math.cos(runtime.player.yaw) * distance;
    const candidate = { x, z, yaw: runtime.placement.angle, stage: 3 }, radius = runtime.placement.type === 'shelter' ? 2.4 : .4;
    let reason = 'Vị trí phù hợp';
    if (Math.hypot(x, z) > CONFIG.boundary - 4)
        reason = 'Quá gần rìa thung lũng';
    else if (onIce(x, z) || lakeQ(x, z) < 1.14)
        reason = 'Không thể đặt trên hồ băng';
    else if (Math.hypot(x - runtime.camp.x, z - runtime.camp.z) < radius + 1.3)
        reason = 'Chừa khoảng trống quanh lửa trại';
    else if (runtime.colliders.some(c => Math.hypot(x - c.x, z - c.z) < radius + c.r))
        reason = 'Vướng cây hoặc đá';
    else if (runtime.shelters.some(s => Math.hypot(x - s.x, z - s.z) < radius + 2.4))
        reason = 'Quá sát mái trú khác';
    else if (runtime.markers.some(s => Math.hypot(x - s.x, z - s.z) < radius + .4))
        reason = 'Vướng cọc đã đặt';
    else if (runtime.placement.type === 'shelter') {
        const hs = [[-1.8, -1.6], [1.8, -1.6], [-1.8, 1.6], [1.8, 1.6]].map(([dx, dz]) => groundHeight(x + dx, z + dz));
        if (Math.max(...hs) - Math.min(...hs) > .66)
            reason = 'Mặt đất quá dốc';
        if (runtime.shelters.length >= RULES.maxShelters)
            reason = `Bản mẫu giới hạn ${RULES.maxShelters} mái trú`;
    }
    else if (runtime.markers.length >= RULES.maxMarkers)
        reason = `Bản mẫu giới hạn ${RULES.maxMarkers} cọc`;
    return { ...candidate, type: runtime.placement.type, valid: reason === 'Vị trí phù hợp', reason };
}

export function updatePreview() {
    runtime.preview = placementPreview();
    const b = new Builder();
    if (runtime.preview) {
        if (runtime.preview.type === 'shelter')
            buildShelter(b, runtime.preview, true, runtime.preview.valid);
        else
            buildMarker(b, runtime.preview, true, runtime.preview.valid);
    }
    updateMesh(runtime.previewMesh, b);
}

export function selectTool(tool) {
    if (runtime.sleeping)
        return;
    if (runtime.state.torchOn && tool !== 'torch') {
        runtime.state.torchOn = false;
        toast('Đã dập đuốc trước khi cất. Phần nhiên liệu còn lại được giữ.', 3);
    }
    if (tool === 'torch' && !runtime.state.torchOwned) {
        toast('Chưa có đuốc. Mở túi I: cần 1 thanh vừa + 1 sợi.', 4);
        return;
    }
    if (runtime.placement?.type === tool)
        tool = 'hands';
    runtime.state.equipped = tool;
    runtime.placement = (tool === 'shelter' || tool === 'marker') ? { type: tool, angle: runtime.player.yaw } : null;
    updatePreview();
    runtime.lastTarget = findTarget();
    updateUI();
    save();
}

export function placeObject() {
    const planned = placementPreview();
    if (!planned?.valid) {
        toast(planned?.reason || 'Chọn vị trí khác.', 3);
        return;
    }
    if (planned.type === 'shelter') {
        runtime.shelters.push({ id: runtime.state.nextBuildId++, x: planned.x, z: planned.z, yaw: planned.yaw, stage: 0, preexisting: false });
        logEvent('Đặt bản thiết kế. Khung cần 4 cọc dài đúng kích thước.');
        toast('Đã đặt bản thiết kế. Khung cần 4 cọc dài ≥ 2,5 m; cành nhỏ không thay được.', 6);
        runtime.placement = null;
        runtime.state.equipped = 'hands';
    }
    else {
        const result = WoodSystem.consume(runtime.player, WOOD_RULES.marker);
        if (!result.ok) {
            toast('Cần 1 thanh vừa dài ít nhất 1 m để đặt cọc đường.', 4);
            return;
        }
        runtime.markers.push({ x: planned.x, z: planned.z });
        logEvent('Đặt cọc đường bằng thanh vừa. Cọc vẫn còn khi dấu chân bị tuyết phủ.');
        toast('Đã đặt cọc. Bấm 1 để cất công cụ.', 3);
    }
    rebuildStructures();
    updatePreview();
    runtime.lastTarget = findTarget();
    save();
    updateUI();
}

export function rotatePlacement() {
    if (runtime.placement) {
        runtime.placement.angle += PI / 8;
        updatePreview();
        updateUI();
    }
}


