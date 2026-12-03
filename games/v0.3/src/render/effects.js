/** EONTRACE v0.3 | render/effects.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { shelterAt } from '../construction/system.js';
import { CONFIG } from '../core/config.js';
import { TAU, clamp, mix, vadd, vmul } from '../core/math.js';
import { Builder, updateMesh } from './geometry.js';
import { weatherAt } from '../simulation/environment.js';
import { groundHeight } from '../world/terrain.js';

export function renderFootprints() {
    const b = new Builder();
    for (const f of runtime.footprints) {
        const fade = clamp(1 - (runtime.state.traceAge - f.time) / CONFIG.footprintLifetime, 0, 1);
        if (!fade)
            continue;
        const col = [mix(.83, .49, fade * .65), mix(.91, .65, fade * .65), mix(.94, .72, fade * .65)];
        let pts = [];
        for (let i = 0; i < 8; i++) {
            const a = i * TAU / 8, xx = Math.cos(a) * .095, zz = Math.sin(a) * .18;
            const x = f.x + xx * Math.cos(f.yaw) - zz * Math.sin(f.yaw), z = f.z + xx * Math.sin(f.yaw) + zz * Math.cos(f.yaw);
            pts.push([x, groundHeight(x, z) + .024, z]);
        }
        const c = [f.x, groundHeight(f.x, f.z) + .024, f.z];
        for (let i = 0; i < 8; i++)
            b.tri(c, pts[(i + 1) % 8], pts[i], col);
    }
    updateMesh(runtime.footMesh, b);
}

export function updateFlames() {
    const b = new Builder();
    if (runtime.state.fireFuel > 0) {
        const env = weatherAt(runtime.state.minute);
        for (let i = 0; i < 6; i++) {
            const a = i * TAU / 6 + runtime.state.time * .3, h = .45 + .26 * Math.sin(runtime.state.time * (4 + i * .3) + i) + .35 * (i === 0), r = .17 + (i === 0 ? .12 : 0), x = runtime.camp.x + Math.cos(a) * .22, z = runtime.camp.z + Math.sin(a) * .22, y = runtime.campY + .19;
            b.cone(x, y, z, r, h, [1, .44 + .04 * i, .065], 5, 0, runtime.state.time * .2);
            b.cone(x + env.storm * .06, y + .02, z, r * .53, h * .58, [1, .85, .38], 5);
        }
    }
    updateMesh(runtime.flameMesh, b);
}

export function updateHeld(forward, right, up) {
    const b = new Builder(), f = new Builder();
    if (runtime.state.playing && runtime.state.equipped === 'torch' && runtime.state.torchOwned && !runtime.placement) {
        const sway = runtime.reduceMotion ? 0 : Math.sin(runtime.bob * TAU) * .009;
        const at = (r, u, d) => vadd(runtime.eye, vadd(vmul(right, r), vadd(vmul(up, u + sway), vmul(forward, d))));
        const base = at(.34, -.72, .66), tip = at(.43, -.06, .69);
        runtime.torchTip = tip;
        b.segment(base, tip, .027, [.31, .21, .13], 7);
        const headBase = at(.415, -.19, .683);
        b.segment(headBase, tip, .052, [.31, .27, .18], 7);
        const hand = at(.36, -.55, .665);
        b.ellipsoid(...hand, .065, .093, .072, [.37, .32, .24], 8, 4);
        b.segment(at(.34, -.76, .67), at(.36, -.59, .67), .063, [.28, .31, .30], 7);
        if (runtime.state.torchOn) {
            const h = .18 + Math.sin(runtime.state.time * 14) * .045;
            f.cone(tip[0], tip[1] - .02, tip[2], .066, h, [1, .48, .11], 6, 0, runtime.state.time);
            f.cone(tip[0], tip[1] - .015, tip[2], .038, h * .67, [1, .87, .44], 5);
        }
    }
    updateMesh(runtime.heldMesh, b);
    updateMesh(runtime.torchFlameMesh, f);
}

export function renderParticles(env) {
    let count = 0;
    const append = (x, y, z, r, g, b, size, alpha) => {
        if (count >= 1400)
            return;
        const i = count++ * 8;
        runtime.particleData[i] = x;
        runtime.particleData[i + 1] = y;
        runtime.particleData[i + 2] = z;
        runtime.particleData[i + 3] = r;
        runtime.particleData[i + 4] = g;
        runtime.particleData[i + 5] = b;
        runtime.particleData[i + 6] = size;
        runtime.particleData[i + 7] = alpha;
    };
    const t = runtime.state.time, n = Math.floor((runtime.quality === 'low' ? 120 : runtime.mobile ? 200 : 360) * (1 + env.storm)), snowLight = .38 + .62 * env.day;
    for (let i = 0; i < n; i++) {
        const s = runtime.snowSeeds[i], span = env.storm > .5 ? 38 : 47;
        let x = s[0] * span + t * (.35 + s[3] * .4 + env.storm * 3.2), z = s[2] * span + t * (.2 + env.storm * 2.2);
        x += Math.floor((runtime.player.x - x + span / 2) / span) * span;
        z += Math.floor((runtime.player.z - z + span / 2) / span) * span;
        const y = runtime.player.y + ((s[1] * 21 - t * (.55 + s[3] * .5 + env.storm * .9)) % 21 + 21) % 21 - 3;
        const cover = shelterAt(x, z);
        if (cover && y < groundHeight(cover.x, cover.z) + 2.3)
            continue;
        append(x + Math.sin(t * .4 + s[2] * 6) * .32, y, z, .88 * snowLight, .95 * snowLight, snowLight, .028 + s[3] * .025, .42 + s[3] * .25);
    }
    if (runtime.state.fireFuel > 0) {
        append(runtime.camp.x, runtime.campY + .55, runtime.camp.z, 1, .43, .08, 1.4, .14);
        for (let i = 0; i < 25; i++) {
            const s = runtime.snowSeeds[i], life = (t * .35 + s[0]) % 1, a = s[2] * TAU;
            append(runtime.camp.x + Math.cos(a) * life * .55 + env.storm * life * .8, runtime.campY + .45 + life * 2.2, runtime.camp.z + Math.sin(a) * life * .55, 1, .58 + .3 * s[1], .13, .015 + s[3] * .017, (1 - life) * .9);
        }
        for (let i = 0; i < 10; i++) {
            const life = (t * .11 + i * .1) % 1;
            append(runtime.camp.x + life * (.7 + env.storm * 2) + Math.sin(life * 6 + i) * .14, runtime.campY + .85 + life * 4.7, runtime.camp.z + life * .2, .39, .45, .49, .45 + life * .8, (1 - life) * .105);
        }
    }
    if (runtime.state.torchOn && runtime.state.equipped === 'torch' && runtime.state.playing)
        append(runtime.torchTip[0], runtime.torchTip[1] + .08, runtime.torchTip[2], 1, .5, .13, .21, .12);
    for (const b of runtime.branches) {
        if (b.taken || Math.hypot(b.x - runtime.player.x, b.z - runtime.player.z) > 8)
            continue;
        append(b.x, b.y + .20 + Math.sin(t * 2 + b.id) * .04, b.z, b.resource === 'fiber' ? .81 : 1, .80, .40, .055, .5);
    }
    runtime.gl.useProgram(runtime.particleProgram);
    runtime.gl.uniformMatrix4fv(runtime.pu.VP, false, runtime.VP);
    runtime.gl.uniform3fv(runtime.pu.Eye, runtime.eye);
    runtime.gl.uniform1f(runtime.pu.Height, runtime.canvas.height);
    runtime.gl.bindVertexArray(runtime.particleVAO);
    runtime.gl.bindBuffer(runtime.gl.ARRAY_BUFFER, runtime.particleBuffer);
    runtime.gl.bufferData(runtime.gl.ARRAY_BUFFER, runtime.particleData.subarray(0, count * 8), runtime.gl.DYNAMIC_DRAW);
    runtime.gl.enable(runtime.gl.BLEND);
    runtime.gl.blendFunc(runtime.gl.SRC_ALPHA, runtime.gl.ONE_MINUS_SRC_ALPHA);
    runtime.gl.depthMask(false);
    runtime.gl.drawArrays(runtime.gl.POINTS, 0, count);
    runtime.gl.depthMask(true);
    runtime.gl.disable(runtime.gl.BLEND);
}


