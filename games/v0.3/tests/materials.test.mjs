import test from 'node:test';
import assert from 'node:assert/strict';
import { WoodSystem as Wood, WOOD_RULES as Rules } from '../src/simulation/materials.js';
import { ResourceEcology as Ecology } from '../src/simulation/ecology.js';
import { readFileSync } from 'node:fs';
const templates = JSON.parse(readFileSync(new URL('./fixtures/legacy_v02_resources.json', import.meta.url)));
const inventory = (counts = {}, fiber = 0) => {
    const player = { woodItems: [], fiber };
    for (const [kind, count] of Object.entries(counts)) for (let index = 0; index < count; index++) {
        player.woodItems.push({ ...Wood.spec(821, index, kind), id: `${kind}:${index}` });
    }
    return player;
};

for (const kind of ['twig', 'branch', 'pole']) {
    test(`${kind}: sizes stay within bounds for 300 deterministic samples`, () => {
        for (let index = 0; index < 300; index++) {
            const item = Wood.spec(971, index, kind);
            assert.deepEqual(Wood.validateItem(item), item);
            assert.equal(item.kind, kind);
            assert.ok(item.lengthM >= Rules.kinds[kind].length[0]);
            assert.ok(item.lengthM <= Rules.kinds[kind].length[1]);
        }
    });
    test(`${kind}: fuel consumes exactly the selected class`, () => {
        const player = inventory({ twig: 2, branch: 2, pole: 2 });
        const before = structuredClone(player);
        assert.equal(Wood.fuel(player, kind), Rules.kinds[kind].fuel);
        for (const type of ['twig', 'branch', 'pole']) assert.equal(Wood.count(player, type), Wood.count(before, type) - (type === kind ? 1 : 0));
    });
}
test('Material spec is deterministic for the same seed and id', () => assert.deepEqual(Wood.spec(82, 99), Wood.spec(82, 99)));
test('Changing seed changes dimensions', () => assert.notDeepEqual(Wood.spec(82, 99), Wood.spec(83, 99)));
test('Three sizes have distinct load and fuel values', () => assert.deepEqual(Object.values(Rules.kinds).map(x => [x.load, x.fuel]), [[1, 60], [2, 150], [4, 360]]));
test('Frame cannot be built from 20 small twigs', () => assert.equal(Wood.plan(inventory({ twig: 20 }), Rules.shelter[0]).ok, false));
test('Frame cannot be built from medium wood', () => assert.equal(Wood.plan(inventory({ branch: 10 }), Rules.shelter[0]).ok, false));
test('Frame rejects a pole below the minimum length', () => {
    const player = inventory({ pole: 4 }); player.woodItems[0].lengthM = 2.49;
    assert.equal(Wood.plan(player, Rules.shelter[0]).ok, false);
});
test('Frame rejects a pole below the minimum diameter', () => {
    const player = inventory({ pole: 4 }); player.woodItems[0].diameterM = .074;
    assert.equal(Wood.plan(player, Rules.shelter[0]).ok, false);
});
test('Frame accepts exact threshold dimensions', () => {
    const player = inventory({ pole: 4 }); player.woodItems.forEach(item => { item.lengthM = 2.5; item.diameterM = .075; });
    assert.equal(Wood.plan(player, Rules.shelter[0]).ok, true);
});
test('Insufficient construction materials cause no partial consumption', () => {
    const player = inventory({ pole: 3, twig: 8 }, 5), before = structuredClone(player);
    assert.equal(Wood.consume(player, Rules.shelter[0]).ok, false); assert.deepEqual(player, before);
});
test('Missing fibre does not consume otherwise valid roof timbers', () => {
    const player = inventory({ branch: 3 }), before = structuredClone(player);
    assert.equal(Wood.consume(player, Rules.shelter[1]).ok, false); assert.deepEqual(player, before);
});
test('Full shelter consumes four poles, five medium timbers and three fibre', () => {
    const player = inventory({ twig: 3, pole: 4, branch: 5 }, 3);
    for (const recipe of Rules.shelter) assert.equal(Wood.consume(player, recipe).ok, true);
    assert.deepEqual([Wood.count(player, 'pole'), Wood.count(player, 'branch'), Wood.count(player, 'twig'), player.fiber], [0, 0, 3, 0]);
});
test('Ignition needs three twigs, never silently burns poles', () => {
    const player = inventory({ pole: 4, branch: 4 }), before = structuredClone(player);
    assert.equal(Wood.consume(player, Rules.ignition).ok, false); assert.deepEqual(player, before);
});
test('Fuel cannot silently fall back to another class', () => {
    const player = inventory({ pole: 2 }); assert.equal(Wood.fuel(player, 'twig'), 0); assert.equal(Wood.count(player, 'pole'), 2);
});
test('Torch uses one medium timber and one fibre', () => {
    const player = inventory({ branch: 1, pole: 1 }, 1); assert.equal(Wood.consume(player, Rules.torch).ok, true);
    assert.deepEqual([Wood.count(player, 'branch'), Wood.count(player, 'pole'), player.fiber], [0, 1, 0]);
});
test('Capacity respects piece size, not raw count', () => {
    const player = inventory({ pole: 6, branch: 1 }, 1); assert.equal(Wood.load(player), 27);
    assert.equal(Wood.canAdd(player, Wood.spec(4, 1, 'pole')), false); assert.equal(Wood.canAdd(player, Wood.spec(4, 1, 'twig')), true);
});
test('Cutting gives two shorter valid pieces and no fuel exploit', () => {
    const player = inventory({ branch: 1 }); const before = player.woodItems[0]; const load = Wood.load(player);
    assert.equal(Wood.splitMedium(player), true); assert.equal(player.woodItems.length, 2);
    player.woodItems.forEach(item => { Wood.validateItem(item); assert.ok(item.lengthM < before.lengthM); });
    assert.ok(player.woodItems.reduce((sum, item) => sum + item.lengthM, 0) < before.lengthM);
    assert.equal(Wood.load(player), load); assert.ok(Rules.kinds.twig.fuel * 2 < Rules.kinds.branch.fuel);
    assert.equal(new Set(player.woodItems.map(item => item.id)).size, 2);
});
test('Cutting cannot be repeated on small pieces', () => { const player = inventory({ twig: 5 }); assert.equal(Wood.splitMedium(player), false); });
test('Legacy wood is preserved one-to-one as medium timber', () => {
    const list = Wood.legacyInventory(28); assert.equal(list.length, 28);
    list.forEach(item => { assert.equal(item.kind, 'branch'); Wood.validateItem(item); });
});
test('Invalid kinds and unbounded dimensions are rejected', () => {
    for (const change of [{ kind: '__proto__' }, { kind: 'steel' }, { lengthM: NaN }, { diameterM: Infinity }, { lengthM: 999 }, { id: '<script>' }]) {
        assert.throws(() => Wood.validateItem({ ...Wood.spec(2, 1, 'branch'), ...change }));
    }
});
test('New campaign guarantees accessible starting types without adding nodes', () => {
    for (let seed = 1; seed <= 100; seed++) {
        const world = Ecology.create(seed, templates, 930), count = world.nodes.length;
        Wood.prepareWorld(world, true); assert.equal(world.nodes.length, count);
        const near = world.nodes.filter(n => n.resource === 'wood' && n.active).sort((a, b) => Math.hypot(a.x - 12, a.z - 22) - Math.hypot(b.x - 12, b.z - 22)).slice(0, 12);
        const kinds = near.map(n => n.woodSpec.kind);
        assert.equal(kinds.filter(k => k === 'pole').length, 4);
        assert.equal(kinds.filter(k => k === 'branch').length, 5);
        assert.equal(kinds.filter(k => k === 'twig').length, 3);
    }
});
test('Adding a new daily node never rerolls existing wood', () => {
    const world = Wood.prepareWorld(Ecology.create(71, templates, 930), true);
    const before = new Map(world.nodes.filter(n => n.woodSpec).map(n => [n.id, JSON.stringify(n.woodSpec)]));
    Ecology.advance(world, 1800, [{ x: 30, z: 30 }, { x: 40, z: 20 }]); Wood.prepareWorld(world);
    for (const node of world.nodes) if (before.has(node.id)) assert.equal(JSON.stringify(node.woodSpec), before.get(node.id));
});
