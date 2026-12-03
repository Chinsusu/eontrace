/** EONTRACE v0.3 | world/scene.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { CONFIG } from '../core/config.js';
import { PI, TAU, norm, rng, vadd, vmul } from '../core/math.js';
import { Builder, gpuMesh } from '../render/geometry.js';
import { groundHeight, lakeQ, walkHeight } from './terrain.js';

// Layered snowy pines. All tree triangles are batched into a single draw call.
export function pineTree(x, z, height) {
    const y = groundHeight(x, z), rotation = runtime.rand() * TAU;
    // Preserve the legacy generator's random stream: 1 rotation + 12 colour draws.
    const caps = Array.from({ length: 4 }, () => runtime.snow.map(value => value * (.95 + runtime.rand() * .04)));
    const detail = rng((Math.floor(x * 119 + z * 331) ^ 0x4a91) >>> 0);
    runtime.worldB.cone(x, y - .12, z, .16 * height / 6, height * .9, [.24, .17, .115], 8, .055, rotation);
    for (let layer = 0; layer < 6; layer++) {
        const t = layer / 6, baseY = y + height * (.14 + t * .66);
        const radius = height * .19 * (1 - t * .82), tierHeight = height * (.32 - t * .10);
        const spin = rotation + layer * .27;
        runtime.worldB.cone(x, baseY, z, radius, tierHeight, [.10 + t * .035, .20 + t * .025, .21 + t * .025], 9, 0, spin);
        runtime.worldB.cone(x - .03, baseY + tierHeight * .17, z + .02, radius * .89, tierHeight * .85, caps[layer % 4], 9, 0, spin);
        if (layer < 3)
            for (let branch = 0; branch < 4; branch++) {
                const angle = spin + branch * TAU / 4, reach = radius * (.89 + detail() * .13);
                const start = [x, baseY + tierHeight * .20, z];
                const end = [x + Math.cos(angle) * reach, baseY + tierHeight * .04, z + Math.sin(angle) * reach];
                runtime.worldB.segment(start, end, .025 * (1 - t), [.21, .16, .12], 4);
            }
    }
    // Small snow collar visually anchors the trunk without adding a collider.
    runtime.worldB.ellipsoid(x, y + .04, z, .35, .12, .32, [.79, .87, .90], 8, 3);
    runtime.colliders.push({ x, z, r: .25 + height * .018, kind: 'tree' });
}

export function initializeScene() {
    runtime.terrainB = new Builder();
    for (let z = 0; z < runtime.N; z++)
        for (let x = 0; x < runtime.N; x++) {
            const p = (dx, dz) => [(x + dx) * 2 - 112, runtime.heights[(z + dz) * (runtime.N + 1) + x + dx], (z + dz) * 2 - 112];
            const c = runtime.snow.map((v, i) => v * (.985 + Math.sin(x * 1.19 + z * .41) * .014));
            runtime.terrainB.tri(p(0, 0), p(0, 1), p(1, 0), c);
            runtime.terrainB.tri(p(1, 1), p(1, 0), p(0, 1), c);
        }
    for (let i = 0; i < runtime.terrainB.data.length; i += 9) {
        const x = runtime.terrainB.data[i], z = runtime.terrainB.data[i + 2], epsilon = .45;
        const n = norm([groundHeight(x - epsilon, z) - groundHeight(x + epsilon, z), epsilon * 2, groundHeight(x, z - epsilon) - groundHeight(x, z + epsilon)]);
        runtime.terrainB.data[i + 3] = n[0];
        runtime.terrainB.data[i + 4] = n[1];
        runtime.terrainB.data[i + 5] = n[2];
    }
    runtime.terrainMesh = gpuMesh(runtime.terrainB);
    runtime.terrainB.data = null;
    runtime.worldB = new Builder();
    runtime.mountB = new Builder();
    runtime.colliders = [];
    runtime.treeCount = 0;
    for (let i = 0; i < 620 && runtime.treeCount < 260; i++) {
        const x = (runtime.rand() - .5) * 208, z = (runtime.rand() - .5) * 208;
        if (lakeQ(x, z) < 1.18 || Math.hypot(x - 6, z - 8) < 13 || Math.hypot(x - 12, z - 22) < 8 || Math.hypot(x, z) > 107)
            continue;
        if (z > -7 && z < 28 && x > -16 && x < 7 && runtime.rand() < .87)
            continue;
        pineTree(x, z, 4.5 + runtime.rand() * 6.2);
        runtime.treeCount++;
    }
    // Deliberate foreground framing, with open sightlines toward the lake.
    [[-9, 21, 8.3], [24, 12, 9.8], [25, 4, 7.2], [-12, 10, 6.8], [18, -10, 8.1]].forEach(v => pineTree(...v));
    for (let i = 0; i < 49; i++) {
        const x = (runtime.rand() - .5) * 187, z = (runtime.rand() - .5) * 187;
        if (lakeQ(x, z) < 1.08 || Math.hypot(x - 6, z - 10) < 12)
            continue;
        const r = .7 + runtime.rand() * 2.2, y = groundHeight(x, z), ry = r * (.6 + runtime.rand() * .3);
        runtime.worldB.ellipsoid(x, y + ry * .36, z, r, ry, r * .77, runtime.stone, 7, 3, runtime.rand());
        runtime.worldB.ellipsoid(x - .08, y + ry * .79, z, r * .79, ry * .34, r * .6, runtime.snow, 7, 2);
        runtime.colliders.push({ x, z, r: r * .83 });
    }
    // Hand-shaped, faceted far mountains surround the playable valley.
    for (let i = 0; i < 31; i++) {
        const a = i * TAU / 31 + runtime.rand() * .07, r = 157 + runtime.rand() * 65, x = Math.cos(a) * r, z = Math.sin(a) * r;
        const base = -7, width = 45 + runtime.rand() * 35, h = 32 + runtime.rand() * 38, pts = [];
        for (let j = 0; j < 9; j++) {
            const q = j * TAU / 9;
            pts.push([x + Math.cos(q) * width * (.75 + runtime.rand() * .3), base, z + Math.sin(q) * width]);
        }
        const peak = [x + (runtime.rand() - .5) * 17, h, z + (runtime.rand() - .5) * 13];
        for (let j = 0; j < 9; j++) {
            const p = pts[j], q = pts[(j + 1) % 9], m = vadd(vmul(vadd(p, q), .5), [0, h * (.20 + runtime.rand() * .08), 0]);
            const c = [.62 + runtime.rand() * .12, .74 + runtime.rand() * .10, .81 + runtime.rand() * .08];
            runtime.mountB.tri(p, peak, m, c);
            runtime.mountB.tri(m, peak, q, runtime.snow.map(v => v * (.88 + runtime.rand() * .08)));
        }
    }
    runtime.mountainMesh = gpuMesh(runtime.mountB);
    runtime.mountB.data = null;
    runtime.iceB = new Builder();
    runtime.L = CONFIG.lake;
    for (let i = 0; i < 100; i++) {
        const a = i * TAU / 100, b = (i + 1) * TAU / 100;
        runtime.iceB.tri([runtime.L.x, runtime.L.y, runtime.L.z], [runtime.L.x + Math.cos(b) * runtime.L.rx * 1.015, runtime.L.y, runtime.L.z + Math.sin(b) * runtime.L.rz * 1.015], [runtime.L.x + Math.cos(a) * runtime.L.rx * 1.015, runtime.L.y, runtime.L.z + Math.sin(a) * runtime.L.rz * 1.015], [.24, .53, .63]);
    }
    runtime.iceMesh = gpuMesh(runtime.iceB);
    runtime.camp = CONFIG.camp;
    runtime.campY = groundHeight(runtime.camp.x, runtime.camp.z);
    for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10;
        runtime.worldB.ellipsoid(runtime.camp.x + Math.cos(a) * .78, runtime.campY + .11, runtime.camp.z + Math.sin(a) * .78, .24, .17, .2, [.30, .34, .34], 6, 3);
    }
    for (let i = 0; i < 3; i++) {
        const a = i * PI / 3;
        runtime.worldB.segment([runtime.camp.x - Math.cos(a) * .62, runtime.campY + .14, runtime.camp.z - Math.sin(a) * .62], [runtime.camp.x + Math.cos(a) * .62, runtime.campY + .15, runtime.camp.z + Math.sin(a) * .62], .12, [.16, .105, .065], 7);
    }
    runtime.worldMesh = gpuMesh(runtime.worldB);
    runtime.worldB.data = null;
    runtime.branchLocations = [[10.7, 18], [15.4, 17.5], [8.0, 12.2], [2, 10], [-1, 4], [15, 7], [17, -1], [-7, 14], [-11, -2], [-30, 10], [29, -19], [31, 29], [-8, 35], [-43, 3], [33, 10], [1, -13], [-38, -52], [-50, -20], [38, -41], [9, 36]];
    runtime.branches = runtime.branchLocations.map(([x, z], id) => {
        const b = new Builder(), y = walkHeight(x, z) + .095, a = runtime.rand() * TAU;
        const p = (u, v, h = 0) => [x + Math.cos(a) * u - Math.sin(a) * v, y + h, z + Math.sin(a) * u + Math.cos(a) * v];
        b.segment(p(-.52, 0), p(.55, 0, .04), .042, [.34, .23, .13], 5);
        b.segment(p(-.02, 0), p(.28, .35, .04), .029, [.39, .28, .17], 5);
        b.segment(p(.20, 0), p(.44, -.22, .02), .026, [.32, .22, .13], 5);
        return { id, x, z, y, mesh: gpuMesh(b), taken: false };
    });
    runtime.footprints = [];
    runtime.footMesh = gpuMesh(new Builder(), true);
    runtime.flameMesh = gpuMesh(new Builder(), true);
}
