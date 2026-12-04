import test from 'node:test';
import assert from 'node:assert/strict';
import { ResourceEcology as Ecology, NATURE_RULES as Rules } from '../src/simulation/ecology.js';
import { readFileSync } from 'node:fs';
const templates = JSON.parse(readFileSync(new URL('./fixtures/legacy_v02_resources.json', import.meta.url)));
const trees = Array.from({ length: 30 }, (_, index) => ({ x: 20 + (index % 6) * 8, z: 20 + Math.floor(index / 6) * 8 }));
const count = (world, kind) => world.nodes.filter(n => n.active && n.resource === kind).length;
const fresh = (seed = 42) => Ecology.create(seed, templates, 930);

test('Initial resource counts are finite and random within configured limits', () => {
    const totals = new Set();
    for (let seed = 1; seed < 100; seed++) { const world = fresh(seed); assert.ok(count(world, 'wood') >= 26 && count(world, 'wood') <= 34); assert.ok(count(world, 'fiber') >= 14 && count(world, 'fiber') <= 20); totals.add(count(world, 'wood')); }
    assert.ok(totals.size > 1);
});
test('Harvest removes a resource exactly once', () => { const world = fresh(), node = world.nodes.find(n => n.active); assert.equal(Ecology.harvest(world, node.id, 940), true); assert.equal(Ecology.harvest(world, node.id, 940), false); });
test('No new wood before the next 06:00', () => { const world = fresh(); assert.equal(Ecology.advance(world, 1799.9, trees).length, 0); });
test('Dawn produces at most one pulse', () => { const world = fresh(); assert.equal(Ecology.advance(world, 1800, trees).length, 1); assert.equal(Ecology.advance(world, 1800, trees).length, 0); });
test('Daily supply is four to nine when space and locations permit', () => {
    const world = fresh(); const events = Ecology.advance(world, 1800, trees); assert.ok(events[0].wood >= 4 && events[0].wood <= 9);
});
test('Collected branches never respawn under their old ID', () => {
    const world = fresh(), node = world.nodes.find(n => n.active && n.resource === 'wood');
    Ecology.harvest(world, node.id, 940); Ecology.advance(world, 1800, trees);
    assert.equal(world.nodes.some(n => n.id === node.id), false);
});
test('Uncollected wood keeps its location', () => {
    const world = fresh(), node = { ...world.nodes.find(n => n.active && n.resource === 'wood') };
    Ecology.advance(world, 1800, trees); const after = world.nodes.find(n => n.id === node.id);
    assert.deepEqual([after.x, after.z, after.active], [node.x, node.z, true]);
});
test('Ten dawns never exceed ground wood cap', () => { const world = fresh(); Ecology.advance(world, 10 * 1440 + 360, trees); assert.ok(count(world, 'wood') <= 48); });
test('Winter grass never regrows across 100 dawns', () => {
    const world = fresh(), grass = world.nodes.filter(n => n.active && n.resource === 'fiber');
    grass.forEach(n => Ecology.harvest(world, n.id, 940)); Ecology.advance(world, 100 * 1440 + 360, trees);
    assert.equal(count(world, 'fiber'), 0); assert.equal(world.totals.grassRegrown, 0);
    assert.ok(world.nodes.filter(n => n.resource === 'fiber').every(n => n.growth === 0));
});
test('Dawn sequence survives serialization and produces the same next outcomes', () => {
    const first = fresh(); Ecology.advance(first, 1800, trees); const second = Ecology.serialize(first);
    assert.deepEqual(Ecology.advance(first, 3240, trees), Ecology.advance(second, 3240, trees)); assert.deepEqual(first, second);
});
test('Blocked spawn locations yield zero new wood, not invalid placement', () => { const world = fresh(); assert.equal(Ecology.advance(world, 1800, trees, () => false)[0].wood, 0); });
test('Long sleeps process each dawn without duplicates', () => { const world = fresh(); const events = Ecology.advance(world, 3 * 1440 + 360, trees); assert.equal(events.length, 3); assert.deepEqual(events.map(e => e.pulse), [1, 2, 3]); });
test('Invalid duplicate ecology node IDs are rejected', () => { const world = fresh(); world.nodes.push({ ...world.nodes[0] }); assert.throws(() => Ecology.validate(world, templates, 930, 108)); });
test('Invalid season is rejected in winter-only campaign saves', () => { const world = fresh(); world.season = 'spring'; assert.throws(() => Ecology.validate(world, templates, 930, 108)); });
test('Spring growth is slow, never an instant refill', () => {
    const world = fresh(); const grass = world.nodes.find(n => n.active && n.resource === 'fiber'); Ecology.harvest(world, grass.id, 940); world.season = 'spring';
    Ecology.advance(world, 1800, trees); assert.equal(grass.active, false); assert.equal(grass.growth, 0);
    Ecology.advance(world, 3240, trees); assert.equal(grass.active, false); assert.equal(grass.growth, 1);
});
