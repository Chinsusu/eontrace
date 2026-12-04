/** EONTRACE v0.3 | ui/panels.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { quietAudio } from '../audio/synth.js';
import { shelterAt } from '../construction/system.js';
import { $ } from '../core/platform.js';
import { findTarget } from '../gameplay/interactions.js';
import { RULES } from '../gameplay/rules.js';
import { lockMouse, stopInput } from '../input/session.js';
import { save } from '../persistence/saves.js';
import { ResourceEcology } from '../simulation/ecology.js';
import { dayNumber, formatClock, formatDuration } from '../simulation/environment.js';
import { WOOD_RULES, WoodSystem } from '../simulation/materials.js';
import { updateUI } from './hud.js';

export function openPanel(name) {
    if (!runtime.state.playing)
        return;
    runtime.uiPanel = name;
    stopInput();
    quietAudio();
    runtime.suppressUnlockUntil = performance.now() + 600;
    $('modalWrap').hidden = false;
    for (const n of ['bag', 'sleep', 'journal', 'report'])
        $(n + 'Panel').hidden = n !== name;
    if (document.pointerLockElement === runtime.canvas)
        document.exitPointerLock();
    $('touchUI').classList.remove('on');
    $('prompt').classList.remove('show');
    $('reticle').style.display = 'none';
    if (name === 'bag')
        refreshBag();
    if (name === 'journal')
        refreshJournal();
    requestAnimationFrame(() => $(name + 'Panel').querySelector('button')?.focus());
    save();
}

export function closePanel(relock = true) {
    runtime.uiPanel = null;
    $('modalWrap').hidden = true;
    if (runtime.state.playing && !runtime.sleeping) {
        $('reticle').style.display = 'block';
        $('touchUI').classList.toggle('on', runtime.mobile);
        runtime.canvas.focus();
        if (relock)
            lockMouse();
    }
    runtime.lastTarget = findTarget();
    updateUI();
}

export function refreshBag() {
    $('bagWood').textContent = WoodSystem.count(runtime.player);
    $('bagFiber').textContent = runtime.player.fiber;
    const load = WoodSystem.load(runtime.player);
    $('bagCapacity').textContent = `${load} / ${RULES.capacity} ô mang vác${load > RULES.capacity ? ' · Giữ nguyên đồ cũ; dùng bớt trước khi nhặt thêm.' : ''}`;
    const hasTorch = runtime.state.torchOwned && runtime.state.torchFuel > 1;
    $('craftTorch').disabled = hasTorch || !WoodSystem.plan(runtime.player, WOOD_RULES.torch).ok;
    $('craftTorch').textContent = hasTorch ? 'Đã có' : 'Chế tạo';
    $('torchRecipe').textContent = hasTorch ? `Còn ${formatDuration(runtime.state.torchFuel)}. T gần lửa để châm.` : '1 thanh vừa + 1 sợi. Cần dài ≥ 1 m, Ø ≥ 3 cm.';
    $('splitWood').disabled = WoodSystem.count(runtime.player, 'branch') === 0;
    const kinds = ['twig', 'branch', 'pole'];
    for (const kind of kinds) {
        $(`count-${kind}`).textContent = WoodSystem.count(runtime.player, kind);
        const button = $(`fuel-${kind}`);
        button.classList.toggle('selected', runtime.state.fuelKind === kind);
        button.setAttribute('aria-pressed', String(runtime.state.fuelKind === kind));
    }
    $('fuelNote').textContent = `E tại lửa sẽ dùng ${WOOD_RULES.kinds[runtime.state.fuelKind].label.toLowerCase()}. ${runtime.state.fuelKind === 'pole' ? 'Cọc dài cũng cần cho lều; không thể hoàn tác khi đốt.' : 'Không tự động dùng loại khác khi hết.'}`;
    $('materialList').replaceChildren();
    for (const item of runtime.player.woodItems) {
        const row = document.createElement('div');
        row.className = `material-row ${item.kind}`;
        const label = document.createElement('span');
        label.textContent = WOOD_RULES.kinds[item.kind].label;
        const size = document.createElement('span');
        size.textContent = `${item.lengthM.toFixed(2)} m · Ø ${(item.diameterM * 100).toFixed(1)} cm`;
        const space = document.createElement('span');
        space.textContent = `${WOOD_RULES.kinds[item.kind].load} ô`;
        row.append(label, size, space);
        $('materialList').append(row);
    }
    if (!runtime.player.woodItems.length)
        $('materialList').textContent = 'Chưa có gỗ. Lại gần một món trên tuyết để xem kích thước rồi nhấn E.';
    $('buildRecipes').replaceChildren();
    WOOD_RULES.shelter.forEach((recipe, index) => {
        const result = WoodSystem.plan(runtime.player, recipe), row = document.createElement('div');
        row.className = 'recipe-check' + (result.ok ? ' ready' : '');
        const title = document.createElement('strong');
        title.textContent = `${index + 1}. ${recipe.label}`;
        const content = document.createElement('span');
        content.textContent = WoodSystem.recipeText(recipe);
        const detail = document.createElement('small');
        detail.textContent = `${WoodSystem.requirementsText(recipe)}. ${result.ok ? 'Đủ cho bước này.' : 'Thiếu: ' + result.missing.join(', ') + '.'}`;
        row.append(title, content, detail);
        $('buildRecipes').append(row);
    });
    $('bagSleep').disabled = !shelterAt();
    $('fileStatus').textContent = '';
    refreshNaturePanel();
}

export function refreshNaturePanel() {
    const next = ResourceEcology.nextDawn(runtime.ecology), last = runtime.ecology.history[runtime.ecology.history.length - 1];
    $('natureSeason').textContent = 'MÙA ĐÔNG · NGUỒN SỐNG CÓ HẠN';
    $('natureNext').textContent = `Đợt tiếp theo: ngày ${dayNumber(next)} · 06:00`;
    $('natureWood').textContent = last ? (last.wood ? `Bình minh gần nhất: ${last.wood} món gỗ mới rụng quanh cây.` : 'Bình minh gần nhất không bổ sung củi: đã đủ trữ lượng hoặc thiếu chỗ rơi.') : 'Lượng củi ban đầu được tạo một lần khi bắt đầu cuộc chơi.';
    $('natureCollected').textContent = `Từ khi áp dụng luật: đã lấy ${runtime.ecology.totals.woodCollected} cành và ${runtime.ecology.totals.fiberCollected} bụi cỏ.`;
    $('natureGrass').textContent = `${runtime.ecology.nodes.filter(n => n.resource === 'fiber' && !n.active && n.harvestedAt !== null).length} gốc đã thu hoạch đang ngủ đông. Ngủ hay tải lại không làm cỏ mọc.`;
}

export function refreshJournal() {
    $('journalList').replaceChildren();
    for (const event of runtime.journal.slice().reverse()) {
        const row = document.createElement('div');
        row.className = 'journal-entry';
        const time = document.createElement('time');
        time.textContent = `Ngày ${dayNumber(event.minute)}\n${formatClock(event.minute)}`;
        time.style.whiteSpace = 'pre-line';
        const text = document.createElement('div');
        text.textContent = event.text;
        row.append(time, text);
        $('journalList').append(row);
    }
}


