/** Geometry tools for texture-free winter trees. Builders contain position/normal/colour. */
import { PI, TAU, cross, norm, rng, vadd, vmul, vsub } from '../core/math.js';
import { TREE_COLORS } from '../world/tree-species.js';

export function treeColor(color, factor) { return color.map(value => value * factor); }

export function treeVertex(builder, point, normal, color) {
    builder.data.push(point[0], point[1], point[2], normal[0], normal[1], normal[2], color[0], color[1], color[2]);
}

export function treeSmoothQuad(builder, points, normals, color) {
    for (const index of [0, 1, 2, 0, 2, 3]) { treeVertex(builder, points[index], normals[index], color); }
}

/** Tapered swept tube. Open ends are intentional where branches join the trunk. */
export function treeTube(builder, points, radii, sides, color, flute = 0, phase = 0, cap = false) {
    const rings = [], normals = [];
    for (let ring = 0; ring < points.length; ring++) {
        const tangent = norm(vsub(points[Math.min(points.length - 1, ring + 1)], points[Math.max(0, ring - 1)]));
        const axis = Math.abs(tangent[1]) > .92 ? [1, 0, 0] : [0, 1, 0];
        const u = norm(cross(tangent, axis)), v = norm(cross(tangent, u));
        const row = [], normalRow = [];
        for (let side = 0; side < sides; side++) {
            const angle = TAU * side / sides + phase;
            const radial = vadd(vmul(u, Math.cos(angle)), vmul(v, Math.sin(angle)));
            const ridge = 1 + flute * (Math.sin(angle * 7 + ring * .31) * .64 + Math.sin(angle * 11 - ring * .21) * .36);
            row.push(vadd(points[ring], vmul(radial, radii[ring] * ridge)));
            normalRow.push(radial);
        }
        rings.push(row); normals.push(normalRow);
    }
    for (let ring = 0; ring < points.length - 1; ring++) {
        for (let side = 0; side < sides; side++) {
            const next = (side + 1) % sides;
            const tint = .94 + .06 * Math.sin(side * 2.4 + phase) + ring * .006;
            treeSmoothQuad(builder,
                [rings[ring][side], rings[ring][next], rings[ring + 1][next], rings[ring + 1][side]],
                [normals[ring][side], normals[ring][next], normals[ring + 1][next], normals[ring + 1][side]], treeColor(color, tint));
        }
    }
    if (cap) {
        const last = points.length - 1;
        for (let side = 0; side < sides; side++) {
            builder.tri(points[last], rings[last][side], rings[last][(side + 1) % sides], TREE_COLORS.cut);
        }
    }
}

/** A jagged fir spray, not a solid cone. Near LOD adds individual needle triangles. */
export function treeSpray(builder, a, b, widthM, lod, seed) {
    const random = rng(seed), delta = vsub(b, a), forward = norm(delta);
    const lateral = norm(cross(forward, Math.abs(forward[1]) > .93 ? [1, 0, 0] : [0, 1, 0]));
    const vertical = norm(cross(lateral, forward));
    if (lod === 0) {
        // Broad, serrated silhouettes only at a distance, where single needles are sub-pixel.
        for (let pair = 0; pair < 4; pair++) {
            const fraction = .08 + pair * .22, center = vadd(a, vmul(delta, fraction));
            const width = widthM * (.6 + .4 * Math.sin(fraction * PI));
            for (const side of [-1, 1]) {
                const tip = vadd(vadd(center, vmul(lateral, side * width)), vmul(forward, width * .28));
                tip[1] -= width * .18;
                builder.tri(vadd(center, vmul(forward, -.08)), tip, vadd(center, vmul(forward, .17)),
                    treeColor(TREE_COLORS.needles, .83 + random() * .28));
            }
        }
        return;
    }
    // True three-dimensional needle sprays. Nothing is an image or an alpha card.
    const stations = lod === 2 ? 11 : 5, needlesPerStation = lod === 2 ? 5 : 3;
    const needleSize = Math.max(.075, Math.min(.19, widthM * .65));
    treeTube(builder, [a, b], [lod === 2 ? .012 : .018, .004], 3, TREE_COLORS.bark);
    // Medium LOD keeps a very thin rounded core. Close LOD is only needles,
    // avoiding the broad, solid leaf silhouette that would look unlike a conifer.
    if (lod === 1) {
        const coreMid = vadd(a, vmul(delta, .52));
        treeTube(builder, [vadd(a, vmul(delta, .08)), coreMid, b], [.012, needleSize * .22, .004],
            4, treeColor(TREE_COLORS.needles, .88));
    }
    for (let station = 0; station < stations; station++) {
        const t = .03 + station / stations * .94;
        const center = vadd(a, vmul(delta, t));
        const envelope = .64 + .36 * Math.sin(t * PI);
        for (let needle = 0; needle < needlesPerStation; needle++) {
            const angle = needle * TAU / needlesPerStation + station * 2.4 + random() * .55;
            const radial = vadd(vmul(lateral, Math.cos(angle)), vmul(vertical, Math.sin(angle) * .72));
            const origin = vadd(center, vmul(forward, (random() - .5) * .045));
            const length = needleSize * envelope * (.72 + random() * .52);
            const tip = vadd(vadd(origin, vmul(radial, length)), vmul(forward, length * (.45 + random() * .25)));
            const crossNeedle = norm(cross(radial, forward));
            const halfWidth = lod === 2 ? .013 : .021;
            const left = vadd(origin, vmul(crossNeedle, halfWidth));
            const right = vadd(origin, vmul(crossNeedle, -halfWidth));
            const color = random() > .78 ? TREE_COLORS.newNeedles : TREE_COLORS.needles;
            builder.tri(left, right, tip, treeColor(color, .85 + random() * .32));
        }
    }
}

/** Snow is a rounded cap on top of a bough, never an entire white conical skirt. */
export function treeSnowCap(builder, a, b, widthM, thicknessM, lod, seed) {
    const random = rng(seed), delta = vsub(b, a);
    const lateral = norm(cross(norm(delta), [0, 1, 0]));
    const rows = lod === 2 ? 4 : 2;
    const columns = lod === 2 ? 6 : lod === 1 ? 4 : 3, points = [], normals = [];
    const bulgePhase = random() * TAU;
    for (let row = 0; row <= rows; row++) {
        const t = row / rows;
        const profile = Math.pow(Math.sin(PI * (.025 + t * .95)), .58);
        const wobble = .9 + .1 * Math.sin(t * 13 + bulgePhase);
        const center = vadd(a, vmul(delta, t));
        const rowPoints = [], rowNormals = [];
        for (let column = 0; column <= columns; column++) {
            const s = column / columns * PI;
            const side = Math.cos(s), top = Math.sin(s);
            const point = vadd(center, vmul(lateral, widthM * profile * side * wobble));
            point[1] += .024 + thicknessM * profile * top * (.9 + .12 * Math.sin(t * 17 + column * .65 + bulgePhase));
            rowPoints.push(point);
            rowNormals.push(norm(vadd(vmul(lateral, side * thicknessM), [0, Math.max(.12, top) * widthM, 0])));
        }
        points.push(rowPoints); normals.push(rowNormals);
    }
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            const tint = .94 + .045 * Math.sin(row * .9 + col * .3 + bulgePhase);
            treeSmoothQuad(builder,
                [points[row][col], points[row + 1][col], points[row + 1][col + 1], points[row][col + 1]],
                [normals[row][col], normals[row + 1][col], normals[row + 1][col + 1], normals[row][col + 1]],
                treeColor(TREE_COLORS.snow, tint));
        }
    }
}

/** Small hanging cone with geometric overlapping scales at close distance. */
export function treeCone(builder, center, scale, lod, seed) {
    const random = rng(seed), sides = lod === 2 ? 8 : 6, rows = lod === 2 ? 7 : 4;
    for (let row = 0; row < rows; row++) {
        const t = row / rows, y = center[1] - t * .29 * scale;
        const radius = .070 * scale * Math.pow(Math.sin(PI * (.12 + t * .83)), .8);
        for (let side = 0; side < sides; side++) {
            const angle = side * TAU / sides + row * .39;
            const a = [center[0] + Math.cos(angle) * radius, y, center[2] + Math.sin(angle) * radius];
            const b = [center[0] + Math.cos(angle + TAU / sides) * radius, y, center[2] + Math.sin(angle + TAU / sides) * radius];
            const tip = [center[0] + Math.cos(angle + PI / sides) * radius * 1.13, y - .055 * scale, center[2] + Math.sin(angle + PI / sides) * radius * 1.13];
            builder.tri(a, b, tip, treeColor(TREE_COLORS.cone, .75 + random() * .55));
            if (lod === 2) {
                builder.tri(a, tip, [center[0], y - .06 * scale, center[2]], treeColor(TREE_COLORS.cone, .55));
            }
        }
    }
}
