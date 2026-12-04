/** Winter conifer morphology. Pure, seeded visual data; never consumes gameplay RNG.
 * Lengths are metres, angles radians. Botanical stylisation, not a species model.
 */
import { TAU, clamp, rng } from '../core/math.js';

export const TREE_RULES = Object.freeze({
    revision: 1,
    chunkSizeM: 32,
    maxCacheBytes: 48 * 1024 * 1024,
    maxUploadsPerFrame: 1,
    estimatedDetailBytes: Object.freeze([0, 9500 * 108, 60000 * 108]),
    low: Object.freeze({ nearM: 0, mediumM: 28, nearCount: 0, mediumCount: 12, cacheEntries: 20 }),
    auto: Object.freeze({ nearM: 21, mediumM: 60, nearCount: 4, mediumCount: 24, cacheEntries: 42 }),
    high: Object.freeze({ nearM: 30, mediumM: 78, nearCount: 6, mediumCount: 36, cacheEntries: 64 }),
    mobile: Object.freeze({ nearM: 14, mediumM: 40, nearCount: 2, mediumCount: 16, cacheEntries: 26 })
});

export const TREE_COLORS = Object.freeze({
    bark: [.37, .253, .168], barkLight: [.46, .322, .212], cut: [.55, .374, .21],
    needles: [.17, .265, .183], newNeedles: [.24, .335, .216],
    snow: [.88, .935, .96], snowShade: [.71, .81, .845],
    moss: [.22, .265, .133], earth: [.23, .20, .16], cone: [.35, .224, .115]
});

/** A visual tree seed cannot move resource anchors or change the saved world. */
export function winterTreeSeed(x, z, heightM) {
    return (Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(z * 100), 19349663)
        ^ Math.imul(Math.round(heightM * 100), 83492791) ^ 0x77ab319f) >>> 0;
}

/** @returns {{id:number,x:number,z:number,y:number,heightM:number,radiusM:number,seed:number,branches:object[],roots:object[]}} */
export function createWinterTree(id, x, z, y, baseHeightM, rotation, hero = false) {
    const seed = winterTreeSeed(x, z, baseHeightM), random = rng(seed);
    const heightM = baseHeightM * (hero ? 1.48 : 1.04);
    // Match the legacy trunk collider; roots are deliberately non-blocking scenery.
    const radiusM = (.25 + baseHeightM * .018) * .91;
    const leanX = (random() - .5) * .42, leanZ = (random() - .5) * .42;
    const branches = [], roots = [], tiers = hero ? 8 : 7;
    for (let tier = 0; tier < tiers; tier++) {
        const fraction = tier / (tiers - 1);
        const atM = heightM * (.24 + fraction * .67);
        const count = tier === tiers - 1 ? 4 : 5 + Math.floor(random() * 3);
        const spread = heightM * (.285 * Math.pow(1 - fraction * .9, .88));
        for (let index = 0; index < count; index++) {
            const angle = rotation + tier * 1.63 + index * TAU / count + (random() - .5) * .3;
            const reachM = spread * (.73 + random() * .40);
            const branchY = atM + (random() - .5) * heightM * .035;
            branches.push({
                tier, index, angle, atM: branchY, reachM,
                dropM: reachM * (.12 + random() * .13),
                thicknessM: clamp(reachM * .032, .018, .115),
                snow: .65 + random() * .34,
                seed: Math.floor(random() * 4294967295) >>> 0
            });
        }
    }
    for (let index = 0; index < 7; index++) {
        roots.push({ angle: rotation + index * TAU / 7 + (random() - .5) * .38,
            lengthM: radiusM * (2.9 + random() * 2.6), radiusM: radiusM * (.3 + random() * .16) });
    }
    return { id, x, z, y, heightM, baseHeightM, radiusM, seed, rotation, hero, leanX, leanZ,
        branches, roots, crownRadiusM: heightM * .33 };
}

export function treeQuality(quality, mobile = false) {
    if (quality === 'low') { return TREE_RULES.low; }
    if (quality === 'high') { return TREE_RULES.high; }
    return mobile ? TREE_RULES.mobile : TREE_RULES.auto;
}

/** Distance hysteresis stops flicker around a level-of-detail boundary. */
export function desiredTreeLOD(distanceM, quality, previousLOD = 0) {
    if (quality.nearM > 0 && distanceM < quality.nearM + (previousLOD === 2 ? 3 : 0)) { return 2; }
    if (distanceM < quality.mediumM + (previousLOD >= 1 ? 5 : 0)) { return 1; }
    return 0;
}

/** Conservative bounding-sphere test against clip-space planes. No GPU queries. */
export function treeInView(tree, matrix) {
    const center = [tree.x, tree.y + tree.heightM * .5, tree.z];
    const radius = Math.hypot(tree.heightM * .5, tree.crownRadiusM) + 1;
    for (let axis = 0; axis < 3; axis++) {
        for (const sign of [-1, 1]) {
            const a = matrix[3] + sign * matrix[axis];
            const b = matrix[7] + sign * matrix[4 + axis];
            const c = matrix[11] + sign * matrix[8 + axis];
            const d = matrix[15] + sign * matrix[12 + axis];
            if (a * center[0] + b * center[1] + c * center[2] + d < -radius * Math.hypot(a, b, c)) { return false; }
        }
    }
    return true;
}
