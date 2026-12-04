/** EONTRACE v0.3 | world/terrain.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { CONFIG } from '../core/config.js';
import { clamp, mix, rng, smooth } from '../core/math.js';

export function lakeQ(x, z) { const l = CONFIG.lake; return Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz); }

export function rawHeight(x, z) {
    let h = .8 + .88 * Math.sin(x * .046) * Math.cos(z * .058) + .36 * Math.sin(z * .103 + x * .075);
    h += 2.4 * Math.exp(-((x - 40) ** 2 + (z + 30) ** 2) / 700) + 3.5 * Math.exp(-((x + 65) ** 2 + (z - 32) ** 2) / 1100);
    const outer = smooth(67, 111, Math.hypot(x * .89, z));
    h += outer * (7 + 8 * (.5 + .5 * Math.sin(x * .04 + z * .019)));
    return mix(-.58, h, smooth(.91, 1.19, lakeQ(x, z)));
}

export function groundHeight(x, z) {
    const gx = clamp((x + 112) / 2, 0, runtime.N - .0001), gz = clamp((z + 112) / 2, 0, runtime.N - .0001), ix = Math.floor(gx), iz = Math.floor(gz), tx = gx - ix, tz = gz - iz;
    const a = runtime.heights[iz * (runtime.N + 1) + ix], b = runtime.heights[iz * (runtime.N + 1) + ix + 1], c = runtime.heights[(iz + 1) * (runtime.N + 1) + ix], d = runtime.heights[(iz + 1) * (runtime.N + 1) + ix + 1];
    return tx + tz <= 1 ? a + (b - a) * tx + (c - a) * tz : d + (c - d) * (1 - tx) + (b - d) * (1 - tz);
}

export const onIce = (x, z) => lakeQ(x, z) < 1.012 && groundHeight(x, z) < CONFIG.lake.y + .01;

export const walkHeight = (x, z) => onIce(x, z) ? CONFIG.lake.y : groundHeight(x, z);

export function initializeTerrain() {
    runtime.rand = rng(CONFIG.seed);
    runtime.N = CONFIG.worldHalf * 2 / CONFIG.terrainStep;
    runtime.heights = new Float32Array((runtime.N + 1) * (runtime.N + 1));
    for (let iz = 0; iz <= runtime.N; iz++)
        for (let ix = 0; ix <= runtime.N; ix++)
            runtime.heights[iz * (runtime.N + 1) + ix] = rawHeight(ix * 2 - 112, iz * 2 - 112);
    runtime.snow = [.83, .91, .94];
    runtime.pine = [.15, .28, .29];
    runtime.wood = [.28, .20, .14];
    runtime.stone = [.33, .42, .46];
}
