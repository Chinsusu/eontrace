/** EONTRACE v0.3 | simulation/materials.js. See docs/ARCHITECTURE.md for state ownership. */
import { ResourceEcology } from './ecology.js';

/**
 * @typedef {'twig' | 'branch' | 'pole'} WoodKind
 * @typedef {{id: string, kind: WoodKind, lengthM: number, diameterM: number}} WoodItem
 * @typedef {{woodItems: WoodItem[], fiber: number}} Inventory
 * @typedef {{kind: WoodKind, count: number, minLength: number, minDiameter: number}} WoodNeed
 * @typedef {{wood: WoodNeed[], fiber: number}} WoodRecipe
 * @typedef {{ok: boolean, ids: string[], missing: string[]}} MaterialPlan
 * Dimensions use metres; fuel uses simulation seconds. No UI or GPU references.
 */
export const WOOD_RULES = Object.freeze({
    kinds: Object.freeze({
        twig: Object.freeze({ label: 'Cành nhỏ', length: [.35, .85], diameter: [.012, .037], load: 1, fuel: 60 }),
        branch: Object.freeze({ label: 'Thanh vừa', length: [1.05, 1.65], diameter: [.035, .055], load: 2, fuel: 150 }),
        pole: Object.freeze({ label: 'Cọc dài', length: [2.5, 3.2], diameter: [.075, .105], load: 4, fuel: 360 }),
    }),
    capacity: 28,
    // Legacy saves can exceed the weighted limit; preserve their items on import.
    maxImportedItems: 56,
    ignition: Object.freeze({ wood: [{ kind: 'twig', count: 3, minLength: .3, minDiameter: .01 }], fiber: 0 }),
    torch: Object.freeze({ wood: [{ kind: 'branch', count: 1, minLength: 1, minDiameter: .03 }], fiber: 1 }),
    marker: Object.freeze({ wood: [{ kind: 'branch', count: 1, minLength: 1, minDiameter: .03 }], fiber: 0 }),
    shelter: Object.freeze([
        Object.freeze({ label: 'Dựng khung chịu lực', wood: [{ kind: 'pole', count: 4, minLength: 2.5, minDiameter: .075 }], fiber: 0 }),
        Object.freeze({ label: 'Ghép thanh và lợp mái', wood: [{ kind: 'branch', count: 3, minLength: 1.05, minDiameter: .035 }], fiber: 1 }),
        Object.freeze({ label: 'Gia cố và che vách', wood: [{ kind: 'branch', count: 2, minLength: 1.05, minDiameter: .035 }], fiber: 2 }),
    ]),
});

export const WoodSystem = (() => {
    const kinds = WOOD_RULES.kinds;
    const round = value => Math.round(value * 1000) / 1000;
    /** @param {number} seed @param {number} id @param {WoodKind|null} forcedKind @returns {WoodItem} */
    function spec(seed, id, forcedKind = null) {
        const random = ResourceEcology.rng(ResourceEcology.hash(seed, id, 0x771));
        const chance = random();
        const kind = forcedKind || (chance < .5 ? 'twig' : chance < .83 ? 'branch' : 'pole');
        const rule = kinds[kind];
        if (!rule)
            throw new Error('Loại gỗ không hợp lệ.');
        return { id: `wood:${id}`, kind, lengthM: round(rule.length[0] + random() * (rule.length[1] - rule.length[0])),
            diameterM: round(rule.diameter[0] + random() * (rule.diameter[1] - rule.diameter[0])) };
    }
    /** Validate at the persistence boundary; return a whitelist copy, never the untrusted object.
     * @param {unknown} item @returns {WoodItem} */
    function validateItem(item) {
        if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9:_-]{1,96}$/.test(item.id) || !Object.hasOwn(kinds, item.kind)) {
            throw new Error('Mã hoặc loại vật liệu không hợp lệ.');
        }
        const rule = kinds[item.kind];
        if (!Number.isFinite(item.lengthM) || !Number.isFinite(item.diameterM) ||
            item.lengthM < rule.length[0] - .001 || item.lengthM > rule.length[1] + .001 ||
            item.diameterM < rule.diameter[0] - .001 || item.diameterM > rule.diameter[1] + .001) {
            throw new Error('Kích thước vật liệu không hợp lệ.');
        }
        return { id: item.id, kind: item.kind, lengthM: round(item.lengthM), diameterM: round(item.diameterM) };
    }
    function prepareWorld(world, guaranteeStart = false) {
        for (const node of world.nodes) {
            if (node.resource === 'wood' && !node.woodSpec)
                node.woodSpec = spec(world.seed, node.id);
        }
        if (guaranteeStart && world.origin === 'fresh' && world.lastPulse === 0) {
            const near = world.nodes.filter(node => node.active && node.resource === 'wood')
                .sort((a, b) => Math.hypot(a.x - 12, a.z - 22) - Math.hypot(b.x - 12, b.z - 22));
            const startKinds = ['twig', 'branch', 'pole', 'twig', 'pole', 'branch', 'pole', 'twig', 'branch', 'pole', 'branch', 'branch'];
            near.slice(0, startKinds.length).forEach((node, index) => { node.woodSpec = spec(world.seed, node.id, startKinds[index]); });
        }
        return world;
    }
    function count(player, kind = null) { return player.woodItems.filter(item => !kind || item.kind === kind).length; }
    function load(player) { return player.fiber + player.woodItems.reduce((sum, item) => sum + kinds[item.kind].load, 0); }
    function canAdd(player, item) { return load(player) + kinds[item.kind].load <= WOOD_RULES.capacity; }
    function matches(item, need) {
        return item.kind === need.kind && Number.isFinite(item.lengthM) && Number.isFinite(item.diameterM) &&
            item.lengthM + 1e-6 >= need.minLength && item.diameterM + 1e-6 >= need.minDiameter;
    }
    /** Read-only selection. Prefer the shortest valid stock and keep results deterministic.
     * @param {Inventory} player @param {WoodRecipe} recipe @returns {MaterialPlan} */
    function plan(player, recipe) {
        const chosen = new Set(), missing = [];
        for (const need of recipe.wood) {
            const candidates = player.woodItems.filter(item => !chosen.has(item.id) && matches(item, need))
                .sort((a, b) => a.lengthM - b.lengthM || a.id.localeCompare(b.id));
            candidates.slice(0, need.count).forEach(item => chosen.add(item.id));
            if (candidates.length < need.count)
                missing.push(`${need.count - candidates.length} ${kinds[need.kind].label.toLowerCase()}`);
        }
        if (player.fiber < recipe.fiber)
            missing.push(`${recipe.fiber - player.fiber} sợi`);
        return { ok: missing.length === 0, ids: [...chosen], missing };
    }
    /** Atomic command: insufficient wood OR fibre must leave the inventory unchanged.
     * @param {Inventory} player @param {WoodRecipe} recipe @returns {MaterialPlan} */
    function consume(player, recipe) {
        const result = plan(player, recipe);
        if (!result.ok)
            return result;
        const ids = new Set(result.ids);
        player.woodItems = player.woodItems.filter(item => !ids.has(item.id));
        player.fiber -= recipe.fiber;
        return result;
    }
    function fuel(player, kind) {
        const index = player.woodItems.findIndex(item => item.kind === kind);
        if (index < 0)
            return 0;
        player.woodItems.splice(index, 1);
        return kinds[kind].fuel;
    }
    function splitMedium(player) {
        const index = player.woodItems.findIndex(item => item.kind === 'branch');
        if (index < 0)
            return false;
        const item = player.woodItems[index];
        const lengthM = round(item.lengthM / 2 - .025), diameterM = round(item.diameterM * .6);
        const pieces = ['a', 'b'].map(suffix => validateItem({ id: `${item.id}:${suffix}`, kind: 'twig', lengthM, diameterM }));
        // 2 load units become 2 load units; cutting never grants energy or length.
        player.woodItems.splice(index, 1, ...pieces);
        return true;
    }
    function legacyInventory(amount) {
        return Array.from({ length: amount }, (_, index) => ({ id: `legacy:${index}`, kind: 'branch', lengthM: 1.25, diameterM: .045 }));
    }
    function describe(item) { return `${kinds[item.kind].label} · ${item.lengthM.toFixed(2)} m × Ø ${(item.diameterM * 100).toFixed(1)} cm`; }
    function recipeText(recipe) {
        return recipe.wood.map(need => `${need.count} ${kinds[need.kind].label.toLowerCase()}`).concat(recipe.fiber ? [`${recipe.fiber} sợi`] : []).join(' + ');
    }
    function requirementsText(recipe) {
        return recipe.wood.map(need => `${kinds[need.kind].label}: dài ≥ ${need.minLength} m, Ø ≥ ${(need.minDiameter * 100).toFixed(1)} cm`).join(' · ');
    }
    return Object.freeze({ spec, validateItem, prepareWorld, count, load, canAdd, matches, plan, consume, fuel,
        splitMedium, legacyInventory, describe, recipeText, requirementsText });
})();


