/** Assemble a winter conifer from a stable skeleton. No DOM, storage or gameplay writes. */
import { PI, TAU, rng, vadd, vmul, vsub } from '../core/math.js';
import { Builder } from './geometry.js';
import { treeColor, treeCone, treeSnowCap, treeSpray, treeTube } from './tree-shapes.js';
import { TREE_COLORS } from '../world/tree-species.js';

export function treeTrunkPoint(tree, heightM) {
    const ratio = heightM / tree.heightM;
    return [tree.x + tree.leanX * ratio * ratio, tree.y + heightM, tree.z + tree.leanZ * ratio * ratio];
}

export function treeTrunkRadius(tree, heightM) {
    const ratio = Math.max(0, heightM / tree.heightM);
    return tree.radiusM * Math.pow(Math.max(.015, 1 - ratio), .87)
        * (1 + .17 * Math.exp(-heightM * 3));
}

export function appendTreeTrunk(builder, tree, lod) {
    const rings = lod === 2 ? 18 : lod === 1 ? 10 : 6;
    const sides = lod === 2 ? 18 : lod === 1 ? 10 : 7;
    const points = [], radii = [];
    for (let ring = 0; ring <= rings; ring++) {
        const height = tree.heightM * ring / rings - (ring === 0 ? .10 : 0);
        points.push(treeTrunkPoint(tree, height)); radii.push(treeTrunkRadius(tree, height));
    }
    treeTube(builder, points, radii, sides, TREE_COLORS.bark, lod === 2 ? .055 : .035, tree.rotation);
    if (lod !== 2) { return; }
    // Raised, broken bark strips on the lower trunk remain true geometry up close.
    const random = rng(tree.seed ^ 0x66b61);
    for (let flake = 0; flake < 62; flake++) {
        const y = .12 + random() * Math.min(4.4, tree.heightM * .4);
        const angle = random() * TAU, length = .14 + random() * .49;
        const width = .035 + random() * .065;
        const center = treeTrunkPoint(tree, y), radial = [Math.cos(angle), 0, Math.sin(angle)];
        const across = [-Math.sin(angle) * width, 0, Math.cos(angle) * width];
        const base = vadd(center, vmul(radial, treeTrunkRadius(tree, y) * 1.025));
        const upper = vadd(vadd(treeTrunkPoint(tree, y + length), vmul(radial, treeTrunkRadius(tree, y + length))), [0, 0, 0]);
        const ridge = vadd(vmul(vadd(base, upper), .5), vmul(radial, .014));
        builder.tri(vadd(base, across), vsub(base, across), ridge, treeColor(TREE_COLORS.barkLight, .65 + random() * .38));
        builder.tri(vadd(base, across), ridge, upper, treeColor(TREE_COLORS.bark, .83));
        builder.tri(vsub(base, across), upper, ridge, treeColor(TREE_COLORS.barkLight, .8));
    }
    // Short snapped limbs. No dropped items: these are scenery, not harvest nodes.
    for (let index = 0; index < 5; index++) {
        const angle = tree.rotation + index * 2.1;
        const a = treeTrunkPoint(tree, .85 + index * .31);
        const b = [a[0] + Math.cos(angle) * (.48 + (index % 2) * .25), a[1] + .09, a[2] + Math.sin(angle) * (.48 + (index % 2) * .25)];
        treeTube(builder, [a, b], [.065, .029], 7, TREE_COLORS.bark, .1, angle, true);
    }
}

export function appendTreeRoots(builder, tree, lod, groundAt) {
    for (const root of tree.roots) {
        const cosine = Math.cos(root.angle), sine = Math.sin(root.angle);
        const points = [], radii = [], count = lod === 2 ? 5 : 3;
        for (let part = 0; part <= count; part++) {
            const t = part / count;
            const distance = tree.radiusM * .45 + root.lengthM * t;
            const x = tree.x + cosine * distance + Math.sin(t * PI) * .09 * sine;
            const z = tree.z + sine * distance - Math.sin(t * PI) * .09 * cosine;
            const radius = root.radiusM * Math.pow(1 - t, 1.2) + .012;
            points.push([x, groundAt(x, z) + radius * .36 - .012 + (1 - t) ** 4 * .16, z]);
            radii.push(radius);
        }
        treeTube(builder, points, radii, lod === 2 ? 7 : 5, TREE_COLORS.bark, .06, root.angle);
        if (lod > 0) {
            const a = vadd(points[1], [0, radii[1] * .75, 0]);
            const b = vadd(points[count - 1], [0, radii[count - 1] * .65, 0]);
            treeSnowCap(builder, a, b, root.radiusM * .57, .035, 0, tree.seed + Math.floor(root.angle * 901));
        }
        if (lod === 2) {
            const p = points[1], r = radii[1];
            builder.ellipsoid(p[0] + sine * r * .65, p[1] + r * .55, p[2] - cosine * r * .65,
                r * .37, .03, r * .52, treeColor(TREE_COLORS.moss, .8), 5, 2, root.angle);
        }
    }
}

/** Distant bough: a broken-edged green spray and a snow cap, not nested cones. */
export function appendFarTreeBough(builder, tree, branch) {
    const a = treeTrunkPoint(tree, branch.atM);
    const direction = [Math.cos(branch.angle), 0, Math.sin(branch.angle)];
    const start = vadd(a, vmul(direction, branch.reachM * .2));
    const end = vadd(a, vmul(direction, branch.reachM));
    start[1] -= branch.dropM * .4; end[1] -= branch.dropM * .64;
    treeTube(builder, [a, end], [branch.thicknessM, .01], 3, TREE_COLORS.bark);
    treeSpray(builder, start, end, branch.reachM * .31, 0, branch.seed);
    treeSnowCap(builder, vadd(start, [0, .045, 0]), vadd(end, [0, .055, 0]), branch.reachM * .29,
        .10 + branch.reachM * .035, 0, branch.seed);
}

export function appendTreeBough(builder, tree, branch, lod) {
    const random = rng(branch.seed), direction = [Math.cos(branch.angle), 0, Math.sin(branch.angle)];
    const lateral = [-direction[2], 0, direction[0]];
    const a = treeTrunkPoint(tree, branch.atM);
    const bend = vadd(a, vmul(direction, branch.reachM * .52));
    bend[1] -= branch.dropM;
    const end = vadd(a, vmul(direction, branch.reachM));
    end[1] -= branch.dropM * .64;
    const thickness = branch.thicknessM;
    treeTube(builder, [a, bend, end], [thickness, thickness * .55, .008], lod === 2 ? 7 : 3, TREE_COLORS.bark, 0, branch.angle);
    const shootCount = lod === 2 ? 3 : 1;
    for (let shoot = 0; shoot < shootCount; shoot++) {
        const fraction = .23 + shoot / shootCount * .7;
        const center = vadd(a, vmul(direction, branch.reachM * fraction));
        center[1] -= branch.dropM * Math.sin(fraction * PI * .83);
        for (const side of [-1, 1]) {
            const widthM = branch.reachM * (.21 * (1 - fraction) + .075);
            const tip = vadd(vadd(center, vmul(lateral, side * widthM * 1.6)), vmul(direction, branch.reachM * .20));
            tip[1] -= .07 + widthM * .12;
            const seed = branch.seed + shoot * 117 + side * 19;
            if (lod > 0) { treeTube(builder, [center, tip], [thickness * .22, .006], 4, TREE_COLORS.bark); }
            treeSpray(builder, center, tip, Math.max(.12, widthM * .53), lod, seed);
            if ((shoot + (side === 1 ? 1 : 0) + branch.index) % 2 === 0) {
                const snowA = vadd(center, vmul(vsub(tip, center), .12));
                const snowB = vadd(tip, vmul(direction, .09));
                snowA[1] += .025; snowB[1] += .03;
                treeSnowCap(builder, snowA, snowB, widthM * .54, .065 + widthM * .1, lod, seed);
            }
        }
    }
    const middle = vadd(a, vmul(direction, branch.reachM * .28));
    middle[1] -= branch.dropM * .67;
    const tipStart = vadd(bend, vmul(direction, branch.reachM * .18));
    treeSpray(builder, middle, end, branch.reachM * .13, lod, branch.seed ^ 0x3ee);
    treeSpray(builder, tipStart, vadd(end, vmul(direction, .14)), branch.reachM * .09 + .07, lod, branch.seed ^ 0x5af);
    if (branch.snow > .67) {
        const snowLength = vsub(end, middle);
        const pillows = lod === 2 && branch.reachM > 1.8 ? 3 : 2;
        for (let pillow = 0; pillow < pillows; pillow++) {
            const start = vadd(vadd(middle, vmul(snowLength, pillow / pillows)), [0, .05, 0]);
            const finish = vadd(vadd(middle, vmul(snowLength, Math.min(1, (pillow + 1.14) / pillows))), [0, .05, 0]);
            treeSnowCap(builder, start, finish, branch.reachM * (.135 - pillow * .013),
                .13 + branch.reachM * .035, lod, branch.seed ^ (0xa901 + pillow * 17));
        }
    }
    if (lod === 2 && branch.tier < 3 && branch.index % 2 === 0) {
        const coneAt = vadd(bend, vmul(direction, branch.reachM * .18));
        coneAt[1] -= .09;
        treeCone(builder, coneAt, .86 + random() * .24, lod, branch.seed);
    }
}

/** Append one tree, allowing far trees to share a spatially batched GPU buffer. */
export function appendWinterTree(builder, tree, lod, groundAt) {
    appendTreeTrunk(builder, tree, lod);
    if (lod > 0) { appendTreeRoots(builder, tree, lod, groundAt); }
    for (const branch of tree.branches) {
        // Keep the same skeleton across levels. Far LOD thins rearward tiers only.
        if (lod === 0 && branch.index % 2 === 1 && branch.tier > 0) { continue; }
        if (lod === 1 && branch.tier > 0 && branch.index % 3 === 2) { continue; }
        if (lod === 0) { appendFarTreeBough(builder, tree, branch); }
        else { appendTreeBough(builder, tree, branch, lod); }
    }
    const top = treeTrunkPoint(tree, tree.heightM * .95);
    treeSpray(builder, top, treeTrunkPoint(tree, tree.heightM + .12), .14, lod, tree.seed);
    return builder;
}

export function buildWinterTree(tree, lod, groundAt) {
    return appendWinterTree(new Builder(), tree, lod, groundAt);
}
