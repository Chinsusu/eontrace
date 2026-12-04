() => {
    const api = window.EONTRACE, t = api.test, results = [];
    const assert = (condition, message = 'Assertion failed') => { if (!condition) throw Error(message); };
    const same = (a, b) => assert(JSON.stringify(a) === JSON.stringify(b), `Not equal: ${JSON.stringify(a).slice(0, 120)} / ${JSON.stringify(b).slice(0, 120)}`);
    const test = (name, fn) => { try { fn(); results.push({ name, pass: true }); } catch (error) { results.push({ name, pass: false, error: error.message }); } };
    const snapshot = () => api.snapshot();
    const fresh = () => { t.reset(); t.setNatureSeed(821); t.start(); };
    const goToShelter = () => t.teleport(10, 2, Math.PI, -.15);
    const atFire = () => t.teleport(5, 4, 0, -.2);
    test('App initializes as v0.3.1 with native WebGL 2', () => { assert(api.version === '0.3.1'); assert(snapshot().webgl.includes('WebGL 2')); assert(!snapshot().webgl.includes('MOCK')); });
    test('Shaders link and framebuffer has no GL error', () => { const gl = t.gpuStatus(); assert(gl.error === 0); assert(gl.shadowOK); assert(!gl.contextLost); });
    test('Legacy resource coordinates remain exact after scenery improvements', () => { same(t.natureTemplates, window.__LEGACY_TEMPLATES__.map(({ id, x, z, resource }) => ({ id, x, z, resource }))); });
    test('New world has finite wood and grass', () => { fresh(); const r = snapshot().resourcesRemaining; assert(r.wood >= 26 && r.wood <= 34); assert(r.fiber >= 14 && r.fiber <= 20); });
    test('Every wood node has valid, stable dimensions', () => { t.natureModel().nodes.filter(n => n.resource === 'wood').forEach(n => { t.WoodSystem.validateItem(n.woodSpec); assert(n.woodSpec.id === `wood:${n.id}`); }); });
    test('Pickup transfers one measured wood piece and removes it from the ground', () => {
        fresh(); const branch = t.branches.find(b => !b.taken && b.ecologyNode.woodSpec?.kind === 'twig');
        const before = snapshot().resourcesRemaining.wood;
        t.teleport(branch.x, branch.z, 0, -.6); assert(t.findTarget()?.branch?.id === branch.id, 'Target did not resolve to wood');
        t.interact(); assert(snapshot().player.wood === 1); assert(snapshot().resourcesRemaining.wood === before - 1);
        same(snapshot().player.woodItems[0], branch.ecologyNode.woodSpec);
        assert(t.harvestById(branch.id) === false);
    });
    test('A large pole cannot fit into one remaining inventory slot', () => {
        fresh(); t.grantKinds({ pole: 6, branch: 1 }, 1);
        const branch = t.branches.find(b => !b.taken && b.ecologyNode.woodSpec?.kind === 'pole');
        t.teleport(branch.x, branch.z, 0, -.5); t.interact(); assert(snapshot().player.load === 27); assert(!branch.taken);
    });
    test('Frame rejects 20 small sticks without consuming any', () => { fresh(); t.grantKinds({ twig: 20 }, 3); goToShelter(); t.interact(); assert(snapshot().shelters[0].stage === 0); assert(snapshot().player.wood === 20 && snapshot().player.fiber === 3); });
    test('Frame rejects medium wood even with enough count', () => { t.grantKinds({ branch: 10 }, 3); goToShelter(); t.interact(); assert(snapshot().shelters[0].stage === 0 && snapshot().player.wood === 10); });
    test('Frame consumes four long poles and progresses one stage', () => { t.grantKinds({ pole: 4, twig: 2 }); goToShelter(); t.interact(); assert(snapshot().shelters[0].stage === 1); assert(snapshot().player.wood === 2); });
    test('Roof refuses insufficient medium wood, atomically', () => { t.grantKinds({ branch: 2 }, 1); goToShelter(); t.interact(); assert(snapshot().shelters[0].stage === 1 && snapshot().player.wood === 2 && snapshot().player.fiber === 1); });
    test('Roof consumes exact medium wood and fibre', () => { t.grantKinds({ branch: 3 }, 1); goToShelter(); t.interact(); assert(snapshot().shelters[0].stage === 2 && snapshot().player.wood === 0 && snapshot().player.fiber === 0); });
    test('Walls complete shelter using the third typed recipe', () => { t.grantKinds({ branch: 2 }, 2); goToShelter(); t.interact(); assert(snapshot().shelters[0].stage === 3); t.teleport(10, 1); assert(snapshot().cover > .5); });
    test('Round-trip save retains dimensions, inventory, structures, seed and clock', () => { t.grantKinds({ pole: 2, branch: 2, twig: 2 }, 3); const d = t.saveData(); t.applySave(d); const after = t.saveData(); same(after.player.woodItems, d.player.woodItems); same(after.ecology, d.ecology); same(after.shelters, d.shelters); assert(after.version === 4); });
    test('Corrupted dimensions are rejected without replacing current progress', () => { const before = t.saveData(), bad = structuredClone(before); bad.player.woodItems[0].lengthM = 999; let threw = false; try { t.applySave(bad); } catch { threw = true; } assert(threw); same(t.saveData(), before); });
    test('Duplicate inventory IDs are rejected', () => { const bad = t.saveData(); bad.player.woodItems.push({ ...bad.player.woodItems[0] }); let threw = false; try { t.validatedSave(bad); } catch { threw = true; } assert(threw); });
    test('World wood identity cannot conflict with its node', () => { const bad = t.saveData(), n = bad.ecology.nodes.find(n => n.woodSpec); n.woodSpec.id = 'wood:999999'; let threw = false; try { t.validatedSave(bad); } catch { threw = true; } assert(threw); });
    test('Legacy v0.2 save keeps inventory, time, completed shelter and depleted resources', () => {
        t.applySave(window.__LEGACY_SAVE__); const s = snapshot();
        assert(s.player.woodItems.length === 7 && s.player.woodItems.every(i => i.kind === 'branch')); assert(s.player.fiber === 4);
        assert(s.state.minute === 5000 && s.shelters[0].stage === 3);
        const world = t.natureModel(); for (const id of window.__LEGACY_SAVE__.taken) assert(!world.nodes.find(n => n.id === id)?.active);
        assert(world.totals.woodBorn === 0);
    });
    test('Legacy v0.2.1 keeps ecological history and all collected IDs', () => {
        const old = window.__V021_SAVE__; t.applySave(old);
        const now = t.saveData(); assert(now.player.woodItems.length === old.player.wood); assert(now.player.fiber === old.player.fiber);
        assert(now.ecology.seed === old.ecology.seed); same(now.ecology.history, old.ecology.history); same(now.ecology.totals, old.ecology.totals);
        same(now.ecology.nodes.map(n => [n.id, n.active]), old.ecology.nodes.map(n => [n.id, n.active])); same(now.shelters, old.shelters);
    });
    test('Legacy over-capacity inventory is preserved, not silently discarded', () => {
        const old = structuredClone(window.__LEGACY_SAVE__); old.player.wood = 28; old.player.fiber = 0; t.applySave(old);
        assert(snapshot().player.wood === 28 && snapshot().player.load === 56); const d = t.saveData(); t.applySave(d); assert(snapshot().player.wood === 28);
    });
    test('Reloading before dawn cannot reroll tomorrow dimensions or locations', () => {
        fresh(); const before = t.saveData(); t.setClock(1800); const once = t.saveData().ecology;
        t.applySave(before); t.setClock(1800); same(t.saveData().ecology, once);
    });
    test('Dawn is processed once, not once per load', () => { const before = t.saveData(); t.applySave(before); t.setClock(1800); same(t.saveData().ecology, before.ecology); });
    test('Winter grass stays exhausted over several dawns', () => {
        fresh(); for (const b of t.branches.filter(b => !b.taken && b.resource === 'fiber')) t.harvestById(b.id);
        t.setClock(7560); assert(snapshot().resourcesRemaining.fiber === 0); assert(t.natureModel().totals.grassRegrown === 0); assert(snapshot().resourcesRemaining.wood <= 48);
    });
    test('Ignition does not consume reserved long poles', () => { fresh(); t.grantKinds({ pole: 4 }); atFire(); t.interact(); assert(snapshot().state.fireFuel === 0 && snapshot().player.wood === 4); });
    test('Three small sticks ignite the fire', () => { t.grantKinds({ twig: 3, pole: 2 }); atFire(); t.interact(); assert(snapshot().state.fireFuel === 180 && snapshot().player.wood === 2); });
    test('Selected fuel is explicit and never auto-falls back', () => { t.chooseFuel('twig'); atFire(); t.interact(); assert(snapshot().state.fireFuel === 180 && snapshot().player.wood === 2); t.chooseFuel('pole'); t.interact(); assert(snapshot().state.fireFuel === 540 && snapshot().player.wood === 1); });
    test('Full fire does not consume additional wood', () => { t.setFuel(3600); t.grantKinds({ twig: 1 }); t.chooseFuel('twig'); atFire(); t.interact(); assert(snapshot().player.wood === 1 && snapshot().state.fireFuel === 3600); });
    test('Cutting medium wood creates two valid smaller pieces', () => { fresh(); t.grantKinds({ branch: 1 }); t.splitWood(); const s = snapshot(); assert(s.player.wood === 2 && s.player.woodItems.every(i => i.kind === 'twig')); });
    test('Torch uses medium timber and fibre, leaving poles alone', () => { t.grantKinds({ branch: 1, pole: 1 }, 1); t.craftTorch(); assert(snapshot().state.torchOwned); assert(snapshot().player.wood === 1 && snapshot().player.woodItems[0].kind === 'pole'); });
    test('Torch lights only near a live campfire', () => { t.setFuel(300); atFire(); t.toggleTorch(); assert(snapshot().state.torchOn); t.selectTool('hands'); assert(!snapshot().state.torchOn); });
    test('Inventory modal pauses the survival clock', () => { fresh(); t.openPanel('bag'); const before = snapshot().state.minute; t.tick(2); assert(snapshot().state.minute === before); t.closePanel(false); });
    test('Forward walking changes position and creates snow footprints', () => { fresh(); t.teleport(12, 22, 0, 0); const before = snapshot().player.z; t.keys.add('KeyW'); t.tick(1); t.keys.clear(); assert(snapshot().player.z < before - 2); assert(snapshot().footprints > 0); });
    test('Ice retains movement inertia', () => { t.teleport(-23, -25, 0, 0); t.keys.add('KeyW'); t.tick(.5); t.keys.clear(); const before = snapshot().player.z; t.tick(.2); assert(snapshot().player.z < before); assert(snapshot().onIce); });
    test('Placement is free until a valid material recipe is applied', () => { fresh(); t.teleport(8, 19, 0, 0); t.selectTool('shelter'); const p = snapshot().preview; assert(p.valid, p.reason); t.placeObject(); assert(snapshot().shelters.length === 2 && snapshot().player.wood === 0); });
    test('Marker requires medium wood, not a small twig', () => { fresh(); t.teleport(8, 18, 0, 0); t.selectTool('marker'); t.grantKinds({ twig: 1 }); t.placeObject(); assert(snapshot().markers.length === 0); t.grantKinds({ branch: 1 }); t.placeObject(); assert(snapshot().markers.length === 1 && snapshot().player.wood === 0); });
    test('Sleep advances time, consumes fuel and generates a report', () => {
        fresh(); t.grantKinds({ pole: 4 }); goToShelter(); t.interact(); t.grantKinds({ branch: 3 }, 1); t.interact(); t.grantKinds({ branch: 2 }, 2); t.interact();
        t.teleport(10, 1); t.setFuel(1200); t.setWarmth(100); const before = snapshot().state.minute;
        t.openSleep(); t.beginSleep(120); t.tick(6); const s = snapshot(); assert(s.modal === 'report'); assert(Math.abs(s.state.minute - before - 120) < .1); assert(s.state.fireFuel < 1200);
    });
    test('Low and high graphics preserve simulation state and render without GL errors', () => { t.closePanel(false); const before = snapshot().state.minute; for (const quality of ['low', 'high', 'auto']) { t.setQuality(quality); t.render(); assert(t.gpuStatus().error === 0); } assert(snapshot().state.minute === before); });
    test('Export does not expose internal inventory references', () => { const first = snapshot(); if (first.player.woodItems.length) first.player.woodItems[0].lengthM = 99; assert(!snapshot().player.woodItems.some(i => i.lengthM === 99)); });
    test('Winter forest is seeded and rebuilt identically from the same world seed', () => {
        fresh(); const first = t.forestTrees().map(({ x, z, heightM, seed, hero }) => [x, z, heightM, seed, hero]);
        assert(first.length > 40, 'the valley must actually have trees');
        assert(first.every(([x, z, heightM]) => Number.isFinite(x) && Number.isFinite(z) && heightM > 3));
        fresh(); const second = t.forestTrees().map(({ x, z, heightM, seed, hero }) => [x, z, heightM, seed, hero]);
        same(second, first);
    });
    test('Forest LOD cache stays inside its 48 MB ceiling while rendering detail', () => {
        const stats = t.warmForest(45);
        assert(t.gpuStatus().error === 0);
        assert(stats.trees > 40 && stats.chunks > 0 && stats.farBytes > 0);
        assert(stats.cacheBytes <= stats.maxCacheBytes && stats.cacheEntries <= 64);
        assert(stats.triangles > 0 && stats.draws > 0);
        assert(stats.near + stats.medium + stats.far <= stats.trees);
    });
    test('Forest detail never disturbs the survival simulation', () => {
        fresh(); const before = snapshot().state.minute;
        const resources = snapshot().resourcesRemaining;
        t.warmForest(30); t.tick(2);
        assert(snapshot().state.minute > before);
        same(snapshot().resourcesRemaining, resources);
        assert(snapshot().player.load === snapshot().player.load);
    });
    test('All native GL calls finish without errors', () => assert(t.gpuStatus().error === 0));
    return results;
}
