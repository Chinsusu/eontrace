/** EONTRACE v0.3 | render/geometry.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { PI, TAU, cross, norm, vadd, vmul, vsub } from '../core/math.js';

export class Builder {
    constructor() { this.data = []; }
    tri(a, b, c, col) {
        const n = norm(cross(vsub(b, a), vsub(c, a)));
        for (const p of [a, b, c])
            this.data.push(...p, ...n, ...col);
        return this;
    }
    quad(a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); return this; }
    cone(x, y, z, r, h, col, sides = 7, topR = 0, rot = 0) {
        for (let i = 0; i < sides; i++) {
            let a = rot + i * TAU / sides, b = rot + (i + 1) * TAU / sides;
            const p = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], q = [x + Math.cos(b) * r, y, z + Math.sin(b) * r], u = [x + Math.cos(a) * topR, y + h, z + Math.sin(a) * topR], v = [x + Math.cos(b) * topR, y + h, z + Math.sin(b) * topR];
            this.quad(p, u, v, q, col);
            if (topR)
                this.tri([x, y + h, z], v, u, col);
        }
        return this;
    }
    segment(a, b, r, col, sides = 6) {
        const axis = norm(vsub(b, a)), u = norm(cross(axis, Math.abs(axis[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = cross(axis, u);
        for (let i = 0; i < sides; i++) {
            let t = i * TAU / sides, s = (i + 1) * TAU / sides;
            let p = vadd(a, vadd(vmul(u, r * Math.cos(t)), vmul(v, r * Math.sin(t)))), q = vadd(a, vadd(vmul(u, r * Math.cos(s)), vmul(v, r * Math.sin(s)))), k = vadd(p, vsub(b, a)), l = vadd(q, vsub(b, a));
            this.quad(p, q, l, k, col);
            this.tri(a, q, p, col);
            this.tri(b, k, l, col);
        }
        return this;
    }
    ellipsoid(x, y, z, rx, ry, rz, col, segments = 8, rings = 4, angle = 0) {
        const p = (a, t) => { const dx = Math.cos(a) * Math.sin(t) * rx, dz = Math.sin(a) * Math.sin(t) * rz; return [x + dx * Math.cos(angle) + dz * Math.sin(angle), y + Math.cos(t) * ry, z - dx * Math.sin(angle) + dz * Math.cos(angle)]; };
        for (let j = 0; j < rings; j++)
            for (let i = 0; i < segments; i++) {
                const a = i * TAU / segments, b = (i + 1) * TAU / segments, t = j * PI / rings, s = (j + 1) * PI / rings;
                this.quad(p(a, t), p(a, s), p(b, s), p(b, t), col);
            }
        return this;
    }
}

export function gpuMesh(builder, dynamic = false) {
    const vao = runtime.gl.createVertexArray(), buffer = runtime.gl.createBuffer();
    runtime.gl.bindVertexArray(vao);
    runtime.gl.bindBuffer(runtime.gl.ARRAY_BUFFER, buffer);
    const data = builder instanceof Builder ? new Float32Array(builder.data) : builder;
    runtime.gl.bufferData(runtime.gl.ARRAY_BUFFER, data, dynamic ? runtime.gl.DYNAMIC_DRAW : runtime.gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
        runtime.gl.enableVertexAttribArray(i);
        runtime.gl.vertexAttribPointer(i, 3, runtime.gl.FLOAT, false, 36, i * 12);
    }
    runtime.gl.bindVertexArray(null);
    return { vao, buffer, count: data.length / 9, dynamic };
}

export function updateMesh(m, b) { const a = new Float32Array(b.data); runtime.gl.bindBuffer(runtime.gl.ARRAY_BUFFER, m.buffer); runtime.gl.bufferData(runtime.gl.ARRAY_BUFFER, a, runtime.gl.DYNAMIC_DRAW); m.count = a.length / 9; }

export function draw(m) {
    if (!m.count)
        return;
    runtime.gl.bindVertexArray(m.vao);
    runtime.gl.drawArrays(runtime.gl.TRIANGLES, 0, m.count);
}


