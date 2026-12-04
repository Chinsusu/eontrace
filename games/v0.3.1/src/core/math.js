/** EONTRACE v0.3 | core/math.js. See docs/ARCHITECTURE.md for state ownership. */


export const PI = Math.PI;

export const TAU = PI * 2;

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const mix = (a, b, t) => a + (b - a) * t;

export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const len = (x, z) => Math.hypot(x, z);

export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export const vmul = (a, s) => a.map(v => v * s);

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

export function matmul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++)
            o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
}

export function perspective(fov, aspect, n, f) { const a = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return new Float32Array([a / aspect, 0, 0, 0, 0, a, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]); }

export function lookAt(eye, target, up = [0, 1, 0]) { const z = norm(vsub(eye, target)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); }

export function ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); }

export function project(p, m) { let x = p[0], y = p[1], z = p[2]; const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w]; }


