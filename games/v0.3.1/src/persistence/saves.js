/** EONTRACE v0.3 | persistence/saves.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { rebuildStructures } from '../construction/geometry.js';
import { updatePreview } from '../construction/system.js';
import { CONFIG } from '../core/config.js';
import { clamp } from '../core/math.js';
import { $ } from '../core/platform.js';
import { RULES } from '../gameplay/rules.js';
import { newPlayer, newState } from '../gameplay/state.js';
import { renderFootprints } from '../render/effects.js';
import { NATURE_RULES, ResourceEcology } from '../simulation/ecology.js';
import { WOOD_RULES, WoodSystem } from '../simulation/materials.js';
import { logEvent } from '../ui/feedback.js';
import { updateMenu, updateUI } from '../ui/hud.js';
import { freshNatureSeed, syncResourceWorld } from '../world/resources.js';
import { lakeQ, walkHeight } from '../world/terrain.js';

export const saveData = () => ({ version: 4, appVersion: '0.3.1', ecology: ResourceEcology.serialize(runtime.ecology), seed: CONFIG.seed, player: { x: runtime.player.x, z: runtime.player.z, yaw: runtime.player.yaw, pitch: runtime.player.pitch, stamina: runtime.player.stamina, warmth: runtime.player.warmth, rest: runtime.player.rest, woodItems: runtime.player.woodItems.map(item => ({ ...item })), fiber: runtime.player.fiber, distance: runtime.player.distance }, state: { ...runtime.state, started: false, playing: false }, taken: runtime.branches.filter(b => b.taken).map(b => b.id), shelters: runtime.shelters.map(s => ({ ...s })), markers: runtime.markers.map(s => ({ ...s })), journal: runtime.journal.map(s => ({ ...s })), footprints: runtime.footprints.slice(-CONFIG.maxFootprints), settings: { quality: runtime.quality, soundOn: runtime.soundOn } });

export function save() {
    try {
        localStorage.setItem(CONFIG.saveKey, JSON.stringify(saveData()));
        runtime.hasSave = true;
        runtime.saveAvailable = true;
        return true;
    }
    catch (e) {
        runtime.saveAvailable = false;
        return false;
    }
}

export function validatedSave(d) {
    if (!d || ![2, 3, 4].includes(d.version) || d.seed !== CONFIG.seed || !d.player || !d.state)
        throw Error('Chỉ nhận bản lưu EONTRACE v0.2, v0.2.1 hoặc v0.3 của Thung lũng Trắng.');
    const number = (v, a, b, fallback) => Number.isFinite(v) ? clamp(v, a, b) : fallback;
    if (![d.player.x, d.player.z, d.state.minute].every(Number.isFinite) || Math.hypot(d.player.x, d.player.z) > CONFIG.boundary + 1)
        throw Error('Tọa độ hoặc thời gian bản lưu không hợp lệ.');
    if (d.state.minute < 0 || d.state.minute > NATURE_RULES.maxDays * 1440)
        throw Error('Thời gian bản lưu vượt phạm vi hỗ trợ.');
    const p = newPlayer(), s = newState();
    p.x = d.player.x;
    p.z = d.player.z;
    for (const k of ['stamina', 'warmth', 'rest'])
        p[k] = number(d.player[k], 5, 100, p[k]);
    if (d.version === 4) {
        if (!Array.isArray(d.player.woodItems) || d.player.woodItems.length > WOOD_RULES.maxImportedItems)
            throw Error('Hành trang gỗ không hợp lệ.');
        p.woodItems = d.player.woodItems.map(item => WoodSystem.validateItem(item));
        if (new Set(p.woodItems.map(item => item.id)).size !== p.woodItems.length)
            throw Error('Bản lưu chứa mã gỗ trùng.');
        p.fiber = Math.floor(number(d.player.fiber, 0, RULES.capacity, 0));
    }
    else {
        const legacyWood = Math.floor(number(d.player.wood, 0, RULES.capacity, 0));
        p.woodItems = WoodSystem.legacyInventory(legacyWood);
        p.fiber = Math.floor(number(d.player.fiber, 0, RULES.capacity - legacyWood, 0));
    }
    s.fuelKind = ['twig', 'branch', 'pole'].includes(d.state.fuelKind) ? d.state.fuelKind : 'twig';
    p.yaw = number(d.player.yaw, -1e6, 1e6, 0);
    p.pitch = number(d.player.pitch, -1.4, 1.4, 0);
    p.distance = number(d.player.distance, 0, 1e9, 0);
    p.y = walkHeight(p.x, p.z);
    for (const k of ['time', 'traceAge', 'minute'])
        s[k] = number(d.state[k], 0, 1e9, s[k]);
    s.minute = Math.max(RULES.startMinute, s.minute);
    for (const k of ['everLit', 'visitedIce', 'warmed', 'torchOwned', 'stormWarned', 'stormArrived', 'survived', 'builtOnce'])
        s[k] = d.state[k] === true;
    s.fireFuel = number(d.state.fireFuel, 0, 3600, 0);
    s.torchFuel = number(d.state.torchFuel, 0, RULES.torchLife, 0);
    s.torchOn = d.state.torchOn === true && s.torchOwned && s.torchFuel > 0;
    s.equipped = d.state.equipped === 'torch' && s.torchOwned ? 'torch' : 'hands';
    if (s.equipped !== 'torch')
        s.torchOn = false;
    s.gathered = Math.floor(number(d.state.gathered, 0, 1e9, 0));
    const validPos = o => o && Number.isFinite(o.x) && Number.isFinite(o.z) && Math.hypot(o.x, o.z) < CONFIG.boundary && lakeQ(o.x, o.z) > 1.05;
    const sh = Array.isArray(d.shelters) ? d.shelters.slice(0, RULES.maxShelters).filter(validPos).map((o, i) => ({ id: i + 1, x: o.x, z: o.z, yaw: number(o.yaw, -1e6, 1e6, 0), stage: Math.floor(number(o.stage, 0, 3, 0)), preexisting: o.preexisting === true })) : [];
    if (!sh.length)
        sh.push({ id: 1, x: 10, z: 1, yaw: 0, stage: 0, preexisting: true });
    s.nextBuildId = sh.length + 1;
    const ma = Array.isArray(d.markers) ? d.markers.slice(0, RULES.maxMarkers).filter(validPos).map(o => ({ x: o.x, z: o.z })) : [];
    const jo = Array.isArray(d.journal) ? d.journal.slice(-40).filter(o => o && Number.isFinite(o.minute) && typeof o.text === 'string').map(o => ({ minute: clamp(o.minute, 0, s.minute), text: o.text.slice(0, 280) })) : [];
    const fp = Array.isArray(d.footprints) ? d.footprints.slice(-CONFIG.maxFootprints).filter(f => f && [f.x, f.z, f.yaw, f.time, f.side].every(Number.isFinite) && Math.hypot(f.x, f.z) < CONFIG.boundary + 1 && f.time <= s.traceAge).map(f => ({ ...f })) : [];
    const taken = new Set(Array.isArray(d.taken) ? d.taken.filter(Number.isInteger) : []);
    const natural = d.version >= 3 ? ResourceEcology.validate(d.ecology, runtime.resourceTemplates, s.minute, CONFIG.boundary + 7) : ResourceEcology.create(ResourceEcology.hash(CONFIG.seed, Math.floor(s.minute), taken.size), runtime.resourceTemplates, s.minute, { legacyTaken: taken });
    if (d.version === 4) {
        const byId = new Map(d.ecology.nodes.map(node => [node.id, node]));
        for (const node of natural.nodes)
            if (node.resource === 'wood') {
                node.woodSpec = WoodSystem.validateItem(byId.get(node.id)?.woodSpec);
                if (node.woodSpec.id !== `wood:${node.id}`)
                    throw Error('Mã gỗ trong thế giới không khớp.');
                if (node.active && p.woodItems.some(item => item.id === node.woodSpec.id))
                    throw Error('Vật liệu đã nằm trong túi không được đồng thời còn trên đất.');
            }
    }
    else
        WoodSystem.prepareWorld(natural);
    return { p, s, sh, ma, jo, fp, taken, natural, migrated: d.version < 4, quality: ['auto', 'low', 'high'].includes(d.settings?.quality) ? d.settings.quality : 'auto', soundOn: d.settings?.soundOn !== false };
}

export function applySave(d) {
    const v = validatedSave(d);
    runtime.player = v.p;
    runtime.state = v.s;
    runtime.shelters = v.sh;
    runtime.markers = v.ma;
    runtime.journal = v.jo;
    runtime.footprints.length = 0;
    runtime.footprints.push(...v.fp);
    runtime.ecology = v.natural;
    syncResourceWorld();
    if (v.migrated)
        logEvent('Nâng lên v0.3: mỗi củi cũ thành 1 thanh vừa. Giữ công trình, đồ đã nhặt và lịch sinh thái; không phát bù cọc dài. Đồ vượt sức chứa vẫn được giữ.');
    runtime.quality = v.quality;
    runtime.soundOn = v.soundOn;
    runtime.hasSave = true;
    runtime.placement = null;
    rebuildStructures();
    renderFootprints();
}

export function load() {
    try {
        const current = localStorage.getItem(CONFIG.saveKey), legacy = current ? null : (localStorage.getItem('eontrace.whitevalley.v021') || localStorage.getItem('eontrace.whitevalley.v2'));
        if (current || legacy) {
            applySave(JSON.parse(current || legacy));
            if (legacy)
                save();
        }
    }
    catch (e) {
        runtime.saveAvailable = false;
        console.warn('Bản lưu không được nạp:', e.message);
    }
}

export function resetGame() {
    try {
        localStorage.removeItem(CONFIG.saveKey);
    }
    catch (e) { }
    runtime.player = newPlayer();
    runtime.state = newState();
    runtime.shelters = [{ id: 1, x: 10, z: 1, yaw: 0, stage: 0, preexisting: true }];
    runtime.markers = [];
    runtime.journal = [];
    runtime.placement = null;
    runtime.sleeping = null;
    runtime.uiPanel = null;
    runtime.ecology = WoodSystem.prepareWorld(ResourceEcology.create(freshNatureSeed(), runtime.resourceTemplates, runtime.state.minute), true);
    syncResourceWorld();
    runtime.footprints.length = 0;
    runtime.hasSave = false;
    runtime.lastTarget = null;
    runtime.stepAccum = 0;
    runtime.saveAccumulator = 0;
    logEvent('Tỉnh dậy lúc 15:30. Củi và cỏ khô quanh thung lũng có hạn. Mùa đông: cỏ không mọc thêm.');
    rebuildStructures();
    renderFootprints();
    updatePreview();
    $('modalWrap').hidden = true;
    $('sleepOverlay').hidden = true;
    save();
    runtime.hasSave = false;
    updateMenu();
    updateUI();
}


