/** EONTRACE v0.3 | gameplay/interactions.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { chime } from '../audio/synth.js';
import { rebuildStructures } from '../construction/geometry.js';
import { placeObject, selectTool } from '../construction/system.js';
import { RULES } from './rules.js';
import { lockMouse } from '../input/session.js';
import { save } from '../persistence/saves.js';
import { formatDuration } from '../simulation/environment.js';
import { WOOD_RULES, WoodSystem } from '../simulation/materials.js';
import { openSleep } from '../simulation/sleep.js';
import { logEvent, toast } from '../ui/feedback.js';
import { updateUI } from '../ui/hud.js';
import { closePanel, refreshBag } from '../ui/panels.js';
import { harvestNaturalResource } from '../world/resources.js';

export function chooseFuel(kind = null) {
    const choices = ['twig', 'branch', 'pole'];
    runtime.state.fuelKind = kind && choices.includes(kind) ? kind : choices[(choices.indexOf(runtime.state.fuelKind) + 1) % choices.length];
    if (runtime.uiPanel === 'bag')
        refreshBag();
    toast(`Củi cho lửa: ${WOOD_RULES.kinds[runtime.state.fuelKind].label}${runtime.state.fuelKind === 'pole' ? '. Chú ý: đây là gỗ dựng khung!' : '.'}`, 4);
    save();
    updateUI();
}

export function splitWood() {
    if (!WoodSystem.splitMedium(runtime.player)) {
        toast('Cần 1 thanh vừa để bẻ thành 2 cành nhỏ.', 4);
        return;
    }
    logEvent('Bẻ 1 thanh vừa thành 2 cành nhỏ. Không ghép ngược thành cọc dài.');
    toast('Đã nhận 2 cành nhỏ. Tổng nhiên liệu giảm một chút sau khi xử lý.', 4);
    save();
    refreshBag();
    updateUI();
}

export function findTarget() {
    if (runtime.placement)
        return { type: 'placement' };
    let best = 3.1, target = null;
    const fx = Math.sin(runtime.player.yaw), fz = -Math.cos(runtime.player.yaw);
    const consider = (x, z, max, value) => {
        const dx = x - runtime.player.x, dz = z - runtime.player.z, d = Math.hypot(dx, dz);
        if (d < max && d < best && (d < 1.05 || (dx * fx + dz * fz) / Math.max(d, .001) > .25)) {
            best = d;
            target = { ...value, distance: d };
        }
    };
    runtime.branches.forEach(b => {
        if (!b.taken)
            consider(b.x, b.z, 2.6, { type: 'branch', branch: b });
        else if (b.resource === 'fiber' && b.ecologyNode.harvestedAt !== null)
            consider(b.x, b.z, 2.2, { type: 'stubble', branch: b });
    });
    runtime.shelters.forEach(s => consider(s.x, s.z, 3.05, { type: 'shelter', shelter: s }));
    consider(runtime.camp.x, runtime.camp.z, 2.8, { type: 'fire' });
    return target;
}

export function interact() {
    if (!runtime.state.playing || runtime.uiPanel || runtime.sleeping)
        return;
    if (runtime.placement) {
        placeObject();
        return;
    }
    const target = findTarget();
    if (!target) {
        toast('Lại gần vật liệu, vòng đá hoặc mái trú rồi nhấn E.', 3);
        return;
    }
    if (target.type === 'branch') {
        const node = target.branch.ecologyNode;
        const isWood = node.resource === 'wood';
        if (isWood ? !WoodSystem.canAdd(runtime.player, node.woodSpec) : WoodSystem.load(runtime.player) + 1 > RULES.capacity) {
            toast(`Không đủ sức chứa. ${isWood ? WOOD_RULES.kinds[node.woodSpec.kind].label + ' chiếm ' + WOOD_RULES.kinds[node.woodSpec.kind].load + ' ô.' : 'Sợi chiếm 1 ô.'} Dùng vật liệu trước.`, 4);
            return;
        }
        if (!harvestNaturalResource(target.branch))
            return;
        if (isWood)
            runtime.player.woodItems.push({ ...node.woodSpec });
        else
            runtime.player.fiber++;
        runtime.state.gathered++;
        chime(540, .07);
        toast(isWood ? `+1 ${WoodSystem.describe(node.woodSpec)} · ${WoodSystem.load(runtime.player)}/${RULES.capacity} ô` : '+1 sợi khô. Gốc cỏ ngủ đông, không mọc lại.', 3);
        if (runtime.state.gathered === 1)
            logEvent('Nhặt vật liệu đầu tiên. Mỗi món gỗ có kích thước riêng; chỉ vật liệu phù hợp mới dựng được lều.');
        if (!isWood && runtime.ecology.totals.fiberCollected === 1)
            logEvent('Gom cỏ khô, để lại gốc. Mùa đông không có sinh trưởng.');
    }
    else if (target.type === 'stubble') {
        toast('Gốc cỏ đang ngủ đông. Không có sợi mới dù chờ thêm nhiều ngày.', 4);
        return;
    }
    else if (target.type === 'shelter') {
        const shelter = target.shelter;
        if (shelter.stage === 3) {
            openSleep();
            return;
        }
        const recipe = WOOD_RULES.shelter[shelter.stage];
        const result = WoodSystem.consume(runtime.player, recipe);
        if (!result.ok) {
            toast(`Thiếu ${result.missing.join(', ')}. ${WoodSystem.requirementsText(recipe)}.`, 6);
            return;
        }
        shelter.stage++;
        rebuildStructures();
        chime(330, .13);
        logEvent(`${recipe.label}: đã dùng ${WoodSystem.recipeText(recipe)} đúng kích thước.`);
        if (shelter.stage === 3) {
            runtime.state.builtOnce = true;
            toast('Mái trú hoàn thiện. Đi vào dưới mái và nhấn G để nghỉ.', 5);
        }
        else
            toast(`Bước tiếp: ${WoodSystem.recipeText(WOOD_RULES.shelter[shelter.stage])}.`, 5);
    }
    else if (target.type === 'fire') {
        if (runtime.state.fireFuel <= 0) {
            const result = WoodSystem.consume(runtime.player, WOOD_RULES.ignition);
            if (!result.ok) {
                toast('Nhóm lửa cần 3 cành nhỏ. Có thể bẻ thanh vừa thành cành nhỏ trong túi I.', 5);
                return;
            }
            runtime.state.fireFuel = 3 * WOOD_RULES.kinds.twig.fuel;
            runtime.state.everLit = true;
            logEvent('Nhóm lửa bằng 3 cành nhỏ. Cọc dài được giữ lại cho khung lều.');
            chime(280, .18);
            toast('Lửa đã cháy. Q đổi loại củi thêm vào lửa; E thêm một món.', 5);
        }
        else {
            const kind = runtime.state.fuelKind;
            if (runtime.state.fireFuel >= 3600 - WOOD_RULES.kinds[kind].fuel) {
                toast('Lửa đã đủ nhiên liệu; không tiêu hao thêm gỗ.', 3);
                return;
            }
            const fuel = WoodSystem.fuel(runtime.player, kind);
            if (fuel) {
                runtime.state.fireFuel += fuel;
                toast(`Đã đốt 1 ${WOOD_RULES.kinds[kind].label.toLowerCase()}. +${formatDuration(fuel)} trước khi tính gió.`, 4);
            }
            else
                toast(`Không có ${WOOD_RULES.kinds[kind].label.toLowerCase()}. Nhấn Q đổi loại, hoặc mở túi I.`, 4);
        }
    }
    runtime.lastTarget = findTarget();
    save();
    updateUI();
}

export function craftTorch() {
    if (runtime.state.torchOwned && runtime.state.torchFuel > 1) {
        toast('Bạn đã có một cây đuốc còn nhiên liệu.', 3);
        return;
    }
    const result = WoodSystem.consume(runtime.player, WOOD_RULES.torch);
    if (!result.ok) {
        toast(`Thiếu ${result.missing.join(', ')}.`, 4);
        return;
    }
    runtime.state.torchOwned = true;
    runtime.state.torchFuel = RULES.torchLife;
    runtime.state.torchOn = false;
    runtime.state.equipped = 'torch';
    runtime.placement = null;
    logEvent('Làm đuốc từ thanh gỗ vừa và sợi khô.');
    closePanel(false);
    lockMouse();
    toast('Đuốc đã sẵn sàng. Đến gần lửa trại và nhấn T để châm.', 5);
    save();
    updateUI();
}

export function toggleTorch() {
    if (!runtime.state.playing || runtime.sleeping || runtime.uiPanel)
        return;
    if (!runtime.state.torchOwned || runtime.state.torchFuel <= 0) {
        toast('Đuốc đã hết hoặc chưa được chế tạo. Mở I để làm đuốc.', 4);
        return;
    }
    if (runtime.state.equipped !== 'torch') {
        selectTool('torch');
    }
    if (runtime.state.torchOn) {
        runtime.state.torchOn = false;
        toast('Đã dập đuốc. Nhiên liệu còn lại được giữ.', 3);
    }
    else if (runtime.state.fireFuel > 0 && Math.hypot(runtime.player.x - runtime.camp.x, runtime.player.z - runtime.camp.z) < 3.2) {
        runtime.state.torchOn = true;
        logEvent('Châm đuốc từ lửa trại.');
        toast('Đuốc đã cháy. T để dập; đổi công cụ cũng sẽ dập đuốc.', 4);
    }
    else
        toast('Cần đứng gần lửa trại đang cháy để châm đuốc.', 4);
    save();
    updateUI();
}


