/** Forest adapter. Owns visual descriptors, spatial batches and bounded GPU LOD cache.
 * Never mutates colliders, resources, player inventory, clock or gameplay RNG.
 */
import { runtime } from '../core/runtime.js';
import { Builder, draw, gpuMesh } from '../render/geometry.js';
import { appendWinterTree, buildWinterTree } from '../render/tree-geometry.js';
import { groundHeight } from './terrain.js';
import { TREE_RULES, createWinterTree, desiredTreeLOD, treeInView, treeQuality } from './tree-species.js';

export function beginForest() {
    runtime.forest = { trees: [], chunks: [], cache: new Map(), bytes: 0, farBytes: 0,
        frame: 0, visible: [], costs: new Map(), uploads: 0, evictions: 0, stats: { near: 0, medium: 0, far: 0, draws: 0, triangles: 0 } };
}

export function registerWinterTree(x, z, baseHeightM, rotation, hero) {
    const forest = runtime.forest;
    const tree = createWinterTree(forest.trees.length, x, z, groundHeight(x, z), baseHeightM, rotation, hero);
    tree.lod = 0;
    forest.trees.push(tree);
}

export function finishForest() {
    const forest = runtime.forest, groups = new Map();
    for (const tree of forest.trees) {
        const key = `${Math.floor(tree.x / TREE_RULES.chunkSizeM)}:${Math.floor(tree.z / TREE_RULES.chunkSizeM)}`;
        if (!groups.has(key)) { groups.set(key, []); }
        groups.get(key).push(tree);
    }
    for (const [key, trees] of groups) {
        const builder = new Builder();
        for (const tree of trees) {
            tree.first = builder.data.length / 9;
            appendWinterTree(builder, tree, 0, groundHeight);
            tree.count = builder.data.length / 9 - tree.first;
        }
        const mesh = gpuMesh(builder);
        forest.farBytes += builder.data.length * 4;
        forest.chunks.push({ key, trees, mesh });
    }
}

export function deleteForestEntry(entry) {
    runtime.gl.deleteBuffer(entry.mesh.buffer);
    runtime.gl.deleteVertexArray(entry.mesh.vao);
}

export function trimForestCache(protectedKeys, maxEntries, reserveBytes = 0) {
    const forest = runtime.forest;
    if (forest.cache.size <= maxEntries && forest.bytes + reserveBytes <= TREE_RULES.maxCacheBytes) { return; }
    const entries = [...forest.cache.entries()].sort((a, b) => a[1].lastFrame - b[1].lastFrame);
    for (const [key, entry] of entries) {
        if (forest.cache.size <= maxEntries && forest.bytes + reserveBytes <= TREE_RULES.maxCacheBytes) { break; }
        if (protectedKeys.has(key)) { continue; }
        deleteForestEntry(entry);
        forest.bytes -= entry.bytes;
        forest.cache.delete(key);
        forest.evictions++;
    }
}

/** One bounded geometry upload per ordinary frame. All other trees keep a valid far mesh. */
export function prepareForestView(matrix, eye) {
    const forest = runtime.forest;
    if (!forest) { return; }
    forest.frame++;
    const quality = treeQuality(runtime.quality, runtime.mobile);
    const visible = forest.trees.filter(tree => treeInView(tree, matrix)).map(tree => ({ tree,
        distance: Math.hypot(tree.x - eye[0], tree.z - eye[2]), level: 0, entry: null }));
    visible.sort((a, b) => a.distance - b.distance);
    let near = 0, medium = 0, committedBytes = 0;
    const protectedKeys = new Set();
    for (const item of visible) {
        const desired = desiredTreeLOD(item.distance, quality, item.tree.lod);
        let level = desired === 2 && near < quality.nearCount ? 2 : desired >= 1 && medium < quality.mediumCount ? 1 : 0;
        while (level > 0) {
            const key = `${item.tree.id}:${level}`;
            const estimate = forest.costs.get(key) || TREE_RULES.estimatedDetailBytes[level];
            if (committedBytes + estimate <= TREE_RULES.maxCacheBytes * .97) {
                item.level = level; committedBytes += estimate;
                if (level === 2) { near++; } else { medium++; }
                protectedKeys.add(key); break;
            }
            level = level === 2 && medium < quality.mediumCount ? 1 : 0;
        }
    }
    trimForestCache(protectedKeys, quality.cacheEntries);
    let attempts = 0;
    for (const item of visible) {
        const key = `${item.tree.id}:${item.level}`;
        let entry = forest.cache.get(key);
        if (item.level > 0 && !entry && attempts < TREE_RULES.maxUploadsPerFrame) {
            attempts++;
            const builder = buildWinterTree(item.tree, item.level, groundHeight);
            const bytes = builder.data.length * 4;
            forest.costs.set(key, bytes);
            trimForestCache(protectedKeys, quality.cacheEntries - 1, bytes);
            // Hard allocation ceiling, even when all currently selected entries are protected.
            if (forest.bytes + bytes <= TREE_RULES.maxCacheBytes) {
                entry = { mesh: gpuMesh(builder), bytes, lastFrame: forest.frame, lod: item.level };
                forest.cache.set(key, entry); forest.bytes += bytes; forest.uploads++;
            }
        }
        if (!entry && item.level === 2) { entry = forest.cache.get(`${item.tree.id}:1`); }
        if (entry && item.level > 0) {
            entry.lastFrame = forest.frame;
            protectedKeys.add(`${item.tree.id}:${entry.lod}`);
            item.entry = entry; item.tree.lod = entry.lod;
        } else { item.tree.lod = 0; }
    }
    trimForestCache(protectedKeys, quality.cacheEntries);
    forest.visible = visible;
}

export function drawForestShadows() {
    if (!runtime.forest) { return; }
    // Stable, lightweight shadow proxy. No shadow invalidation from walking across LOD thresholds.
    for (const chunk of runtime.forest.chunks) { draw(chunk.mesh); }
}

export function drawForest() {
    const forest = runtime.forest;
    if (!forest) { return; }
    const visibleMap = new Map(forest.visible.map(item => [item.tree.id, item]));
    const stats = { near: 0, medium: 0, far: 0, draws: 0, triangles: 0 };
    for (const chunk of forest.chunks) {
        let first = -1, count = 0;
        const flush = () => {
            if (!count) { return; }
            runtime.gl.bindVertexArray(chunk.mesh.vao);
            runtime.gl.drawArrays(runtime.gl.TRIANGLES, first, count);
            stats.draws++; stats.triangles += count / 3;
            first = -1; count = 0;
        };
        for (const tree of chunk.trees) {
            const item = visibleMap.get(tree.id);
            if (!item || item.entry) { flush(); continue; }
            if (first < 0) { first = tree.first; }
            count += tree.count; stats.far++;
        }
        flush();
    }
    for (const item of forest.visible) {
        if (!item.entry) { continue; }
        draw(item.entry.mesh); stats.draws++; stats.triangles += item.entry.mesh.count / 3;
        if (item.entry.lod === 2) { stats.near++; } else { stats.medium++; }
    }
    forest.stats = stats;
}

export function forestSnapshot() {
    const forest = runtime.forest;
    if (!forest) { return null; }
    return { revision: TREE_RULES.revision, trees: forest.trees.length, chunks: forest.chunks.length,
        cacheEntries: forest.cache.size, cacheBytes: forest.bytes, farBytes: forest.farBytes,
        maxCacheBytes: TREE_RULES.maxCacheBytes, uploads: forest.uploads, evictions: forest.evictions,
        ...forest.stats };
}
