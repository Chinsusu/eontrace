/** EONTRACE v0.3 | world/resources.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { CONFIG } from '../core/config.js';
import { TAU, norm, vadd, vmul, vsub } from '../core/math.js';
import { Builder, gpuMesh, updateMesh } from '../render/geometry.js';
import { NATURE_RULES, ResourceEcology } from '../simulation/ecology.js';
import { WoodSystem } from '../simulation/materials.js';
import { toast } from '../ui/feedback.js';
import { lakeQ, walkHeight } from './terrain.js';

export function addResource(x, z, type) {
    const b = new Builder(), y = walkHeight(x, z), a = runtime.rand() * TAU;
    if (type === 'fiber') {
        for (let j = 0; j < 9; j++) {
            const q = j * 2.399, r = .10 + runtime.rand() * .17, h = .35 + runtime.rand() * .32;
            const base = [x + Math.cos(q) * r, y + .02, z + Math.sin(q) * r], tip = [x + Math.cos(q) * r * 1.6, y + h, z + Math.sin(q) * r * 1.6];
            b.segment(base, tip, .012, [.59, .48, .29], 3);
            b.segment(vadd(tip, [0, -.12, 0]), tip, .028, [.75, .63, .39], 4);
        }
    }
    else {
        const p = (u, v, h = 0) => [x + Math.cos(a) * u - Math.sin(a) * v, y + .08 + h, z + Math.sin(a) * u + Math.cos(a) * v];
        b.segment(p(-.5, 0), p(.6, 0, .06), .043, [.34, .23, .13], 5);
        b.segment(p(0, 0), p(.32, .3, .04), .03, [.39, .28, .17], 5);
    }
    runtime.branches.push({ id: runtime.branches.length, x, z, y: y + .12, resource: type, mesh: gpuMesh(b), taken: false });
}

export function freshNatureSeed() {
    try {
        const a = new Uint32Array(1);
        crypto.getRandomValues(a);
        return a[0];
    }
    catch (e) {
        return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
    }
}

export function naturalSpawnAllowed(x, z) {
    return Math.hypot(x, z) < CONFIG.boundary - 3 && lakeQ(x, z) > 1.22 && Math.hypot(x - runtime.camp.x, z - runtime.camp.z) > 4 &&
        !runtime.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + .65) &&
        !runtime.shelters.some(s => Math.hypot(x - s.x, z - s.z) < 3) && !runtime.markers.some(m => Math.hypot(x - m.x, z - m.z) < .6);
}

export function natureMesh(node) {
    const builder = new Builder();
    const random = ResourceEcology.rng(ResourceEcology.hash(runtime.ecology.seed, node.id, 0x4d));
    const x = node.x, z = node.z, y = walkHeight(x, z);
    if (node.resource === 'fiber') {
        for (let index = 0; index < 14; index++) {
            const angle = index * 2.399, radius = .08 + random() * .23, height = .3 + random() * .42;
            const base = [x + Math.cos(angle) * radius, y + .02, z + Math.sin(angle) * radius];
            const tip = [x + Math.cos(angle) * radius * 1.7, y + height, z + Math.sin(angle) * radius * 1.7];
            builder.segment(base, tip, .008, [.49, .38, .21], 3);
            builder.segment(vadd(tip, [0, -.13, 0]), tip, .027, [.74, .59, .32], 5);
        }
    }
    else {
        const item = node.woodSpec, angle = random() * TAU;
        const radius = item.diameterM / 2, length = item.lengthM;
        const point = (along, side = 0, up = 0) => {
            const xx = x + Math.cos(angle) * along - Math.sin(angle) * side;
            const zz = z + Math.sin(angle) * along + Math.cos(angle) * side;
            return [xx, walkHeight(xx, zz) + radius + .018 + up, zz];
        };
        const start = point(-length / 2), end = point(length / 2);
        const bark = item.kind === 'pole' ? [.27, .17, .095] : item.kind === 'branch' ? [.35, .23, .13] : [.40, .28, .17];
        builder.segment(start, end, radius, bark, item.kind === 'pole' ? 10 : 7);
        // Pale broken ends and bark ridges make each size legible without a texture.
        const direction = norm(vsub(end, start));
        builder.segment(vadd(start, vmul(direction, -.001)), vadd(start, vmul(direction, -.006)), radius * .82, [.67, .49, .29], 9);
        builder.segment(vadd(end, vmul(direction, .001)), vadd(end, vmul(direction, .006)), radius * .82, [.70, .54, .33], 9);
        if (item.kind === 'twig') {
            builder.segment(point(-.05), point(length * .28, length * .28, .035), radius * .65, bark, 4);
        }
        else {
            for (let index = 0; index < 3; index++) {
                const along = (index - 1) * length * .23;
                builder.segment(point(along, radius * .6, radius * .28), point(along + .08, radius * 1.8, radius * .75), radius * .44, bark, 5);
            }
            const upperStart = point(-length * .38, -.006, radius * .77);
            const upperEnd = point(length * .37, -.006, radius * .77);
            builder.segment(upperStart, upperEnd, radius * .22, [.78, .86, .88], 5);
        }
    }
    return gpuMesh(builder);
}

export function rebuildStubble() {
    const b = new Builder();
    for (const n of runtime.ecology.nodes) {
        if (n.resource !== 'fiber' || n.active || n.harvestedAt === null)
            continue;
        const y = walkHeight(n.x, n.z);
        for (let j = 0; j < 6; j++) {
            const a = j * 2.399, dx = Math.cos(a) * .13, dz = Math.sin(a) * .13;
            b.segment([n.x + dx, y + .02, n.z + dz], [n.x + dx * 1.1, y + .10 + (j % 3) * .025, n.z + dz * 1.1], .016, [.41, .33, .21], 3);
        }
    }
    updateMesh(runtime.stubbleMesh, b);
}

export function syncResourceWorld() {
    WoodSystem.prepareWorld(runtime.ecology);
    const old = new Map(runtime.branches.map(b => [b.id, b])), next = [];
    for (const n of runtime.ecology.nodes) {
        let b = old.get(n.id);
        if (b && (b.x !== n.x || b.z !== n.z || b.resource !== n.resource || b.materialKey !== JSON.stringify(n.woodSpec || null))) {
            runtime.gl.deleteBuffer(b.mesh.buffer);
            runtime.gl.deleteVertexArray(b.mesh.vao);
            old.delete(n.id);
            b = null;
        }
        if (!b)
            b = { id: n.id, x: n.x, z: n.z, y: walkHeight(n.x, n.z) + .12, resource: n.resource, materialKey: JSON.stringify(n.woodSpec || null), mesh: natureMesh(n) };
        b.taken = !n.active;
        b.ecologyNode = n;
        next.push(b);
        old.delete(n.id);
    }
    for (const b of old.values()) {
        runtime.gl.deleteBuffer(b.mesh.buffer);
        runtime.gl.deleteVertexArray(b.mesh.vao);
    }
    runtime.branches.splice(0, runtime.branches.length, ...next);
    rebuildStubble();
    runtime.shadowDirty = true;
}

export function harvestNaturalResource(b) {
    if (!ResourceEcology.harvest(runtime.ecology, b.id, runtime.state.minute))
        return false;
    b.taken = true;
    runtime.shadowDirty = true;
    if (b.resource === 'fiber')
        rebuildStubble();
    return true;
}

export function updateNaturalWorld(isSleeping = false) {
    if (ResourceEcology.pulseAt(runtime.state.minute) <= runtime.ecology.lastPulse)
        return;
    const events = ResourceEcology.advance(runtime.ecology, runtime.state.minute, runtime.resourceTrees, naturalSpawnAllowed);
    syncResourceWorld();
    for (const e of events) {
        const text = e.wood ? `Bình minh: ${e.wood} món gỗ mới rụng quanh cây. Củi cũ chưa nhặt vẫn còn.` :
            e.capped ? 'Bình minh: củi còn nhiều trên mặt đất; không bổ sung thêm.' : 'Bình minh: không có vị trí phù hợp cho đợt món gỗ mới rụng.';
        runtime.journal.push({ minute: e.minute, text: text + ' Mùa đông: cỏ không mọc thêm.' });
        if (runtime.journal.length > 40)
            runtime.journal.shift();
    }
    if (!isSleeping && events.length) {
        const e = events[events.length - 1];
        toast(e.wood ? `06:00 · Có ${e.wood} món gỗ mới rụng trong rừng. Cỏ vẫn ngủ đông.` : '06:00 · Cỏ vẫn ngủ đông. Củi trên mặt đất được giữ lại.', 6);
    }
}

export function natureSnapshot() { return { season: runtime.ecology.season, label: NATURE_RULES.seasonLabels[runtime.ecology.season], seed: runtime.ecology.seed, lastPulse: runtime.ecology.lastPulse, nextDawn: ResourceEcology.nextDawn(runtime.ecology), initial: { ...runtime.ecology.initial }, totals: { ...runtime.ecology.totals }, lastDawn: runtime.ecology.history.length ? { ...runtime.ecology.history[runtime.ecology.history.length - 1] } : null, grassDormant: runtime.ecology.nodes.filter(n => n.resource === 'fiber' && !n.active && n.harvestedAt !== null).length }; }

export function natureSleepSummary(before) {
    if (!before)
        return '';
    const born = runtime.ecology.totals.woodBorn - before.woodBorn, pulses = runtime.ecology.lastPulse - before.pulse;
    return pulses > 0 ? ` Qua ${pulses} bình minh: ${born} món gỗ mới rụng. Cỏ đã hái không mọc lại trong mùa đông.` : ' Chưa qua 06:00 hôm sau: chưa có đợt củi mới; cỏ vẫn ngủ đông.';
}

export function initializeResources() {
    // Build the exact legacy resource templates so v0.2 saves retain their IDs.
    runtime.branches.forEach(b => b.resource = 'wood');
    [[6, 18], [3, 20], [-2, 16], [19, 18], [18, 11], [4, 14], [-3, 8], [11, 11], [14, 3], [1, 0], [-5, 24], [21, 25], [8, 27], [2, 28], [15, -5], [19, 4], [5, -5], [0, -6]].forEach(p => addResource(...p, 'wood'));
    [[9, 19], [17, 16], [2, 12], [12, 8], [1, 5], [18, 24], [-3, 21], [6, 29], [16, 0], [-5, 3], [23, 13], [4, -7]].forEach(p => addResource(...p, 'fiber'));
    for (let i = 0; i < 78; i++) {
        const x = (runtime.rand() - .5) * 148, z = (runtime.rand() - .5) * 148;
        if (lakeQ(x, z) < 1.22 || Math.hypot(x - runtime.camp.x, z - runtime.camp.z) < 8 || runtime.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + .6))
            continue;
        addResource(x, z, i % 3 === 0 ? 'fiber' : 'wood');
    }
    runtime.resourceTemplates = runtime.branches.map(b => ({ id: b.id, x: b.x, z: b.z, resource: b.resource }));
    runtime.resourceTrees = runtime.colliders.filter(c => c.kind === 'tree');
    runtime.stubbleMesh = gpuMesh(new Builder(), true);
    runtime.ecology = WoodSystem.prepareWorld(ResourceEcology.create(freshNatureSeed(), runtime.resourceTemplates, runtime.state.minute), true);
    syncResourceWorld();
}
