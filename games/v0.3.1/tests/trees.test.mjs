import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TREE_RULES, createWinterTree, desiredTreeLOD, treeInView, treeQuality, winterTreeSeed } from '../src/world/tree-species.js';
import { beginForest, drawForest, finishForest, forestSnapshot, prepareForestView, registerWinterTree, trimForestCache } from '../src/world/forest.js';
import { pineTree } from '../src/world/scene.js';
import { CONFIG } from '../src/core/config.js';
import { runtime } from '../src/core/runtime.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const speciesSource = read('../src/world/tree-species.js');
const forestSource = read('../src/world/forest.js');

// A scaled orthographic matrix: everything inside a 100 m half-cube stays in view.
const ORTHO = [0.01, 0, 0, 0, 0, 0.01, 0, 0, 0, 0, 0.01, 0, 0, 0, 0, 1];
const EYE = [0, 0, 0];
const GL_STUB = {
    ARRAY_BUFFER: 1, FLOAT: 2, STATIC_DRAW: 3, DYNAMIC_DRAW: 4, TRIANGLES: 5, drawn: [],
    createVertexArray: () => ({}), createBuffer: () => ({}), deleteVertexArray() {}, deleteBuffer() {},
    bindVertexArray() {}, bindBuffer() {}, bufferData() {}, enableVertexAttribArray() {}, vertexAttribPointer() {},
    drawArrays(target, first, count) { GL_STUB.drawn.push([first, count]); }
};

const flatGround = () => {
    runtime.N = 112;
    runtime.heights = new Float32Array(113 * 113);
};

const forestWorld = (count, quality = 'auto') => {
    flatGround();
    runtime.gl = { ...GL_STUB, drawn: [] };
    runtime.quality = quality;
    runtime.mobile = false;
    beginForest();
    for (let index = 0; index < count; index++) {
        registerWinterTree(8 + index * 2 % 60, 40 + index * 7 % 55, 10 + index % 5, index * 0.61, false);
    }
    finishForest();
};

test('Winter tree morphology is pure visual data, not shared-runtime state', () => {
    for (const needle of ['runtime', 'Math.random', 'Date.now', 'document', 'localStorage', 'requestAnimationFrame']) {
        assert.ok(!speciesSource.includes(needle), `tree-species.js must not mention ${needle}`);
    }
    assert.ok(!forestSource.includes('Math.random') && !forestSource.includes('Date.now'));
    assert.ok(!forestSource.includes('runtime.rand('), 'the forest adapter must never advance the gameplay RNG');
});

test('Tree seeds are deterministic from position and height, and never move the world', () => {
    assert.equal(winterTreeSeed(12.34, -56.78, 18.5), winterTreeSeed(12.34, -56.78, 18.5));
    assert.notEqual(winterTreeSeed(12.34, -56.78, 18.5), winterTreeSeed(12.34, -56.78, 18.6));
    const first = createWinterTree(1, 12.34, -56.78, 0, 18.5, 1.2);
    const second = createWinterTree(1, 12.34, -56.78, 0, 18.5, 1.2);
    assert.deepEqual(first, second);
    assert.notDeepEqual(first.branches, createWinterTree(1, 12.34, -56.79, 0, 18.5, 1.2).branches);
});

test('Trunk radius matches the legacy collider so old collision tests still hold', () => {
    for (const baseHeightM of [6, 12, 22]) {
        const tree = createWinterTree(2, 3.5, -4.5, 0, baseHeightM, 0.4);
        assert.ok(Math.abs(tree.radiusM - (.25 + baseHeightM * .018) * .91) < 1e-12);
        assert.ok(tree.heightM > baseHeightM, 'canopy scale must not shrink the trunk silhouette');
    }
    const hero = createWinterTree(3, 3.5, -4.5, 0, 10, 0.4, true);
    const common = createWinterTree(3, 3.5, -4.5, 0, 10, 0.4, false);
    assert.ok(hero.heightM > common.heightM && hero.branches.length > common.branches.length);
});

test('LOD selection has distance hysteresis so trees do not flicker on a boundary', () => {
    const auto = treeQuality('auto', false);
    assert.equal(desiredTreeLOD(20, auto), 2);
    assert.equal(desiredTreeLOD(22, auto, 2), 2, '22 m stays near because of hysteresis');
    assert.equal(desiredTreeLOD(22, auto, 0), 1, '22 m is medium without a recent near lock');
    assert.equal(desiredTreeLOD(63, auto, 1), 1);
    assert.equal(desiredTreeLOD(63, auto, 0), 0);
    const low = treeQuality('low', false);
    assert.equal(desiredTreeLOD(5, low, 2), 1, 'low quality never uses near detail');
});

test('Quality presets grow monotonically and mobile overrides only auto', () => {
    const budgets = ['low', 'mobile', 'auto', 'high'].map(quality => TREE_RULES[quality]);
    for (let index = 1; index < budgets.length; index++) {
        assert.ok(budgets[index].cacheEntries >= budgets[index - 1].cacheEntries);
        assert.ok(budgets[index].mediumCount >= budgets[index - 1].mediumCount);
    }
    assert.equal(treeQuality('low', true), TREE_RULES.low);
    assert.equal(treeQuality('high', true), TREE_RULES.high);
    assert.equal(treeQuality('auto', true), TREE_RULES.mobile);
    assert.equal(treeQuality('auto', false), TREE_RULES.auto);
});

test('View culling keeps nearby trees and rejects trees far outside the frustum', () => {
    const near = createWinterTree(4, 10, 8, 0, 12, 0, false);
    const far = createWinterTree(5, 900, 8, 0, 12, 0, false);
    assert.equal(treeInView(near, ORTHO), true);
    assert.equal(treeInView(far, ORTHO), false);
    assert.equal(treeInView(createWinterTree(6, 0, -900, 0, 12, 0, false), ORTHO), false);
});

test('pineTree consumes exactly the legacy 13 visual RNG draws per tree', () => {
    flatGround();
    runtime.gl = { ...GL_STUB };
    runtime.colliders = [];
    beginForest();
    for (const hero of [false, true]) {
        let draws = 0;
        runtime.rand = () => { draws++; return 0.5; };
        pineTree(20, 20, 14, hero);
        assert.equal(draws, 13, `hero=${hero} must draw exactly 13 values from the world RNG`);
    }
    assert.equal(runtime.forest.trees.length, 2);
    const [first, second] = runtime.forest.trees;
    assert.equal(first.hero, false);
    assert.equal(second.hero, true);
    assert.deepEqual(runtime.colliders.map(c => [c.kind, c.r]), [['tree', .25 + 14 * .018], ['tree', .25 + 14 * .018]],
        'legacy trunk collider must be untouched so saved worlds collide identically');
});

test('prepareForestView respects near and medium budgets under every visible tree', () => {
    forestWorld(80, 'auto');
    for (let frame = 0; frame < 30; frame++) {
        prepareForestView(ORTHO, EYE);
        drawForest();
        const stats = forestSnapshot();
        assert.ok(stats.near <= TREE_RULES.auto.nearCount && stats.medium <= TREE_RULES.auto.mediumCount);
        assert.ok(stats.cacheEntries <= TREE_RULES.auto.cacheEntries);
        assert.ok(stats.cacheBytes <= TREE_RULES.maxCacheBytes);
    }
    assert.ok(0 < forestSnapshot().uploads && forestSnapshot().uploads <= TREE_RULES.maxUploadsPerFrame * 30,
        'at most one upload per frame, but progress must happen');
});

test('LOD cache is bounded and never evicts an entry this frame still draws', () => {
    forestWorld(60, 'high');
    for (let frame = 0; frame < 8; frame++) {
        prepareForestView(ORTHO, EYE);
        const snapshot = forestSnapshot();
        assert.ok(snapshot.cacheBytes <= TREE_RULES.maxCacheBytes);
        for (const item of runtime.forest.visible) {
            if (item.entry) {
                assert.equal(runtime.forest.cache.get(`${item.tree.id}:${item.entry.lod}`), item.entry,
                    'drawn detail meshes must survive the same frame');
            }
        }
    }
    const evictedBefore = runtime.forest.evictions;
    trimForestCache(new Set(), 0);
    assert.equal(runtime.forest.cache.size, 0);
    assert.equal(runtime.forest.bytes, 0);
    assert.ok(runtime.forest.evictions > evictedBefore);
});

test('Far tier is drawn as batched chunk spans and detail meshes as single calls', () => {
    forestWorld(40, 'auto');
    for (let frame = 0; frame < 5; frame++) {
        prepareForestView(ORTHO, EYE);
    }
    prepareForestView(ORTHO, EYE);
    drawForest();
    const snapshot = forestSnapshot();
    assert.ok(snapshot.draws >= snapshot.near + snapshot.medium);
    assert.ok(snapshot.far > 0, 'distance trees must stay in the batched far mesh');
    assert.ok(snapshot.triangles > 0);
});

test('The forest layer adds no player state to the save envelope', () => {
    const savesSource = read('../src/persistence/saves.js');
    assert.match(savesSource, /version: 4, appVersion: '0\.3\.1'/, 'schema stays 4; only appVersion is bumped');
    assert.equal(CONFIG.saveKey, 'eontrace.whitevalley.v030', '0.3.1 keeps the region 0.3.0 used');
    assert.ok(!savesSource.includes('forest'), 'trees rebuild from the world seed, so no forest field may enter a save');
});
