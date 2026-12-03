/** EONTRACE v0.3 | construction/geometry.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { Builder, updateMesh } from '../render/geometry.js';
import { groundHeight } from '../world/terrain.js';

export function buildShelter(b, s, ghost = false, valid = true) {
    const y = groundHeight(s.x, s.z), c = Math.cos(s.yaw), t = Math.sin(s.yaw);
    const p = (x, h, z) => [s.x + x * c - z * t, y + h, s.z + x * t + z * c];
    const wc = ghost ? (valid ? [.40, .77, .59] : [.86, .34, .23]) : [.35, .25, .15];
    const color = ghost ? wc : [.37, .42, .30], stage = ghost ? 3 : s.stage;
    for (const x of [-1.65, 1.65])
        for (const z of [-1.4, 1.4]) {
            const top = z > 0 ? 2.35 : 1.9;
            b.segment(p(x, 0, z), p(x, stage > 0 ? top : .38, z), ghost ? .035 : .065, wc, 5);
        }
    if (stage === 0) {
        b.segment(p(-1.65, .055, -1.4), p(1.65, .055, -1.4), .025, [.60, .49, .30], 4);
        b.segment(p(-1.65, .055, 1.4), p(1.65, .055, 1.4), .025, [.60, .49, .30], 4);
        return;
    }
    b.segment(p(-1.78, 2.35, 1.4), p(1.78, 2.35, 1.4), .065, wc);
    b.segment(p(-1.78, 1.9, -1.4), p(1.78, 1.9, -1.4), .065, wc);
    for (let i = 0; i < 7; i++) {
        const x = -1.7 + i * 3.4 / 6;
        b.segment(p(x, 1.9, -1.55), p(x, 2.35, 1.58), ghost ? .024 : .04, wc, 5);
    }
    if (ghost) {
        for (const z of [-1.4, 1.4])
            b.segment(p(-1.65, .05, z), p(1.65, .05, z), .025, wc, 4);
        // Two short lines point out the entrance and make rotation legible.
        b.segment(p(0, .07, 1.5), p(0, .07, 2.2), .025, wc, 4);
        b.segment(p(0, .07, 2.2), p(.20, .07, 1.95), .025, wc, 4);
        return;
    }
    if (stage >= 2) {
        b.quad(p(-1.83, 1.9, -1.62), p(1.83, 1.9, -1.62), p(1.83, 2.38, 1.62), p(-1.83, 2.38, 1.62), color);
        for (let i = 0; i < 11; i++) {
            const z = -1.5 + i * .29, h = 1.96 + (z + 1.5) / 3.12 * .47;
            b.segment(p(-1.83, h, z), p(1.83, h, z), .034, [.45, .47, .34], 5);
        }
        b.quad(p(-1.80, 1.94, -1.57), p(-.55, 1.94, -1.57), p(-.55, 2.32, 1.00), p(-1.80, 2.32, 1.00), [.80, .87, .89]);
    }
    if (stage >= 3) {
        b.quad(p(-1.65, 0, -1.4), p(1.65, 0, -1.4), p(1.65, 1.89, -1.4), p(-1.65, 1.89, -1.4), [.33, .37, .27]);
        for (const x of [-1.65, 1.65])
            b.quad(p(x, 0, -1.4), p(x, 0, .8), p(x, 2.25, .8), p(x, 1.89, -1.4), [.39, .40, .29]);
        for (let i = 0; i < 8; i++) {
            const z = -.85 + i * .2;
            b.segment(p(-.75, .07, z), p(.75, .07, z), .07, [.54, .46, .28], 5);
        }
    }
}

export function buildMarker(b, m, ghost = false, valid = true) {
    const y = groundHeight(m.x, m.z), col = ghost ? (valid ? [.4, .8, .65] : [.9, .3, .2]) : [.39, .28, .16];
    b.segment([m.x, y, m.z], [m.x, y + 1.0, m.z], .045, col, 5);
    b.segment([m.x - .25, y + .80, m.z], [m.x + .25, y + .80, m.z], .035, col, 4);
    b.tri([m.x, y + .98, m.z], [m.x + .48, y + .83, m.z], [m.x, y + .68, m.z], ghost ? col : [.80, .47, .23]);
}

export function rebuildStructures() { const b = new Builder(), m = new Builder(); runtime.shelters.forEach(s => buildShelter(b, s)); runtime.markers.forEach(s => buildMarker(m, s)); updateMesh(runtime.shelterMesh, b); updateMesh(runtime.markerMesh, m); runtime.shadowDirty = true; }


