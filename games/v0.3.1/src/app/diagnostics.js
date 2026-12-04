/** EONTRACE v0.3 | app/diagnostics.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { rebuildStructures } from '../construction/geometry.js';
import { coverage, placeObject, rotatePlacement, selectTool, shelterAt, updatePreview } from '../construction/system.js';
import { CONFIG } from '../core/config.js';
import { clamp } from '../core/math.js';
import { $ } from '../core/platform.js';
import { chooseFuel, craftTorch, findTarget, interact, splitWood, toggleTorch } from '../gameplay/interactions.js';
import { jump, resolveCollision, tick } from '../gameplay/movement.js';
import { RULES } from '../gameplay/rules.js';
import { pause, start } from '../input/session.js';
import { applySave, load, resetGame, save, saveData, validatedSave } from '../persistence/saves.js';
import { renderFootprints } from '../render/effects.js';
import { frame, render, resize } from '../render/frame.js';
import { NATURE_RULES, ResourceEcology } from '../simulation/ecology.js';
import { weatherAt } from '../simulation/environment.js';
import { WOOD_RULES, WoodSystem } from '../simulation/materials.js';
import { beginSleep, finishSleep, forecastSleep, openSleep } from '../simulation/sleep.js';
import { simulateWorld } from '../simulation/survival.js';
import { logEvent } from '../ui/feedback.js';
import { updateMenu, updateUI } from '../ui/hud.js';
import { closePanel, openPanel } from '../ui/panels.js';
import { forestSnapshot, prepareForestView } from '../world/forest.js';
import { harvestNaturalResource, natureSnapshot, syncResourceWorld, updateNaturalWorld } from '../world/resources.js';
import { groundHeight, onIce, walkHeight } from '../world/terrain.js';

export function initializeDiagnostics() {
    window.EONTRACE = { version: '0.3.1', config: CONFIG, rules: RULES, natureRules: NATURE_RULES, snapshot: () => ({ nature: natureSnapshot(), forest: forestSnapshot(), player: { ...runtime.player, woodItems: runtime.player.woodItems.map(item => ({ ...item })), wood: WoodSystem.count(runtime.player), load: WoodSystem.load(runtime.player) }, state: { ...runtime.state }, shelters: runtime.shelters.map(s => ({ ...s })), markers: runtime.markers.map(m => ({ ...m })), journal: runtime.journal.map(j => ({ ...j })), footprints: runtime.footprints.filter(f => runtime.state.traceAge - f.time < CONFIG.footprintLifetime).length, resourcesRemaining: { wood: runtime.branches.filter(b => !b.taken && b.resource === 'wood').length, fiber: runtime.branches.filter(b => !b.taken && b.resource === 'fiber').length }, onIce: onIce(runtime.player.x, runtime.player.z), shelter: shelterAt(), cover: coverage(shelterAt(), weatherAt(runtime.state.minute)), weather: weatherAt(runtime.state.minute), preview: runtime.preview, modal: runtime.uiPanel, sleeping: runtime.sleeping ? { ...runtime.sleeping } : null, saveAvailable: runtime.saveAvailable, webgl: runtime.gl.getParameter(runtime.gl.VERSION), fps: runtime.fps }), save, exportData: saveData };
    // Mutating hooks are absent in ordinary play; they are enabled only with ?test=1.
    if (new URLSearchParams(location.search).get('test') === '1')
        window.EONTRACE.test = {
            teleport(x, z, yaw = runtime.player.yaw, pitch = runtime.player.pitch) { [runtime.player.x, runtime.player.z] = resolveCollision(x, z); runtime.player.y = walkHeight(runtime.player.x, runtime.player.z); runtime.player.vx = runtime.player.vz = runtime.player.vy = 0; runtime.player.grounded = true; runtime.player.yaw = yaw; runtime.player.pitch = pitch; runtime.lastTarget = findTarget(); updatePreview(); updateUI(); render(); },
            tick(dt) {
                for (let t = 0; t < dt; t += 1 / 60)
                    tick(Math.min(1 / 60, dt - t));
                render();
            },
            advance(seconds) {
                for (let t = 0; t < seconds; t += 4)
                    simulateWorld(Math.min(4, seconds - t));
                updateUI();
                renderFootprints();
                render();
            },
            grant(w, f) { runtime.player.woodItems = WoodSystem.legacyInventory(clamp(Math.floor(w), 0, 28)); runtime.player.fiber = clamp(Math.floor(f), 0, 28); updateUI(); },
            grantKinds(counts, fiber = 0) {
                runtime.player.woodItems = [];
                for (const kind of ['twig', 'branch', 'pole'])
                    for (let i = 0; i < (counts[kind] || 0); i++) {
                        const item = WoodSystem.spec(492, i, kind);
                        item.id = `test:${kind}:${i}`;
                        runtime.player.woodItems.push(item);
                    }
                runtime.player.fiber = fiber;
                updateUI();
            }, splitWood, chooseFuel, WoodSystem, WOOD_RULES,
            setClock(m) {
                if (m < runtime.state.minute)
                    throw Error('Test: reset trước khi quay ngược thời gian.');
                runtime.state.minute = m;
                updateNaturalWorld(true);
                updateUI();
                render();
            }, setWarmth(w) { runtime.player.warmth = clamp(w, 5, 100); }, setFuel(t) { runtime.state.fireFuel = Math.max(0, t); },
            interact, jump, start, pause, reset: resetGame,
            keys: runtime.keys,
            branches: runtime.branches,
            colliders: runtime.colliders,
            groundHeight, walkHeight, findTarget, selectTool, rotatePlacement, placeObject, craftTorch, toggleTorch, openSleep, beginSleep, finishSleep, forecastSleep, openPanel, closePanel,
            natureModel: () => ResourceEcology.serialize(runtime.ecology), natureTemplates: runtime.resourceTemplates, natureTrees: runtime.resourceTrees,
            setNatureSeed(seed) { runtime.ecology = WoodSystem.prepareWorld(ResourceEcology.create(seed, runtime.resourceTemplates, runtime.state.minute), true); syncResourceWorld(); },
            harvestById(id) { const b = runtime.branches.find(b => b.id === id); return !!b && harvestNaturalResource(b); },
            forestTrees: () => runtime.forest.trees.map(tree => ({ id: tree.id, x: tree.x, y: tree.y, z: tree.z, heightM: tree.heightM, seed: tree.seed, hero: tree.hero, lod: tree.lod })),
            warmForest(frames = 45) { for (let i = 0; i < Math.min(100, frames); i++) { prepareForestView(runtime.VP, runtime.eye); } render(); return forestSnapshot(); },
            gpuStatus() { return { error: runtime.gl.getError(), version: runtime.gl.getParameter(runtime.gl.VERSION), shadowOK: runtime.shadowOK, shadowSize: 2048, contextLost: runtime.gl.isContextLost() }; },
            render, renderFootprints, setQuality(q) { runtime.quality = q; resize(); }, saveData, applySave, validatedSave
        };
    load();
    if (!runtime.journal.length)
        logEvent('Tỉnh dậy lúc 15:30. Củi và cỏ khô có hạn. Cành mới rụng lúc 06:00; cỏ không mọc trong mùa đông.');
    rebuildStructures();
    renderFootprints();
    resize();
    updateMenu();
    updateUI();
    $('soundBtn').style.opacity = runtime.soundOn ? '1' : '.45';
    render();
    $('loading').classList.add('hidden');
    setTimeout(() => $('loading').style.display = 'none', 500);
    requestAnimationFrame(frame);
}
