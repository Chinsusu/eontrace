/** EONTRACE v0.3 | gameplay/movement.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { footstep } from '../audio/synth.js';
import { shelterLocal, updatePreview } from '../construction/system.js';
import { CONFIG } from '../core/config.js';
import { clamp, mix } from '../core/math.js';
import { $ } from '../core/platform.js';
import { findTarget } from './interactions.js';
import { save } from '../persistence/saves.js';
import { renderFootprints } from '../render/effects.js';
import { weatherAt } from '../simulation/environment.js';
import { tickSleep } from '../simulation/sleep.js';
import { simulateWorld } from '../simulation/survival.js';
import { logEvent, toast } from '../ui/feedback.js';
import { updateUI } from '../ui/hud.js';
import { onIce, walkHeight } from '../world/terrain.js';

export function resolveCollision(x, z) {
    const r = Math.hypot(x, z);
    if (r > CONFIG.boundary) {
        x = x / r * CONFIG.boundary;
        z = z / r * CONFIG.boundary;
        if (runtime.state.time > 5 && runtime.toastTimer <= 0)
            toast('Sương dày ở rìa thung lũng. Bản mẫu kết thúc tại đây.', 4);
    }
    for (const c of runtime.colliders) {
        let dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), min = c.r + .28;
        if (d < min) {
            if (d < .0001) {
                dx = 1;
                dz = 0;
                d = 1;
            }
            x = c.x + dx / d * min;
            z = c.z + dz / d * min;
        }
    }
    for (const s of runtime.shelters) {
        if (s.stage === 0)
            continue;
        let [lx, lz] = shelterLocal(s, x, z), changed = false;
        // Four physical posts. The doorway is deliberately kept open.
        for (const px of [-1.65, 1.65])
            for (const pz of [-1.4, 1.4]) {
                let dx = lx - px, dz = lz - pz, d = Math.hypot(dx, dz);
                if (d < .34) {
                    if (d < .001) {
                        dx = 1;
                        dz = 0;
                        d = 1;
                    }
                    lx = px + dx / d * .34;
                    lz = pz + dz / d * .34;
                    changed = true;
                }
            }
        if (s.stage === 3) {
            if (Math.abs(lx) < 1.9 && Math.abs(lz + 1.4) < .27) {
                lz = -1.4 + (lz >= -1.4 ? .27 : -.27);
                changed = true;
            }
            if (lz > -1.6 && lz < .84 && Math.abs(Math.abs(lx) - 1.65) < .27) {
                lx = (lx >= 0 ? 1 : -1) * (Math.abs(lx) >= 1.65 ? 1.92 : 1.38);
                changed = true;
            }
        }
        if (changed) {
            const c = Math.cos(s.yaw), t = Math.sin(s.yaw);
            x = s.x + lx * c - lz * t;
            z = s.z + lx * t + lz * c;
        }
    }
    return [x, z];
}

export function addFootprint() {
    if (onIce(runtime.player.x, runtime.player.z))
        return;
    runtime.footSide *= -1;
    const sx = Math.cos(runtime.player.yaw) * .135 * runtime.footSide, sz = Math.sin(runtime.player.yaw) * .135 * runtime.footSide;
    runtime.footprints.push({ x: runtime.player.x + sx, z: runtime.player.z + sz, yaw: runtime.player.yaw, time: runtime.state.traceAge, side: runtime.footSide });
    if (runtime.footprints.length > CONFIG.maxFootprints)
        runtime.footprints.shift();
}

export function jump() {
    if (runtime.state.playing && !runtime.uiPanel && !runtime.sleeping && !runtime.placement && runtime.player.grounded && runtime.player.stamina > 7) {
        runtime.player.vy = CONFIG.jumpSpeed;
        runtime.player.grounded = false;
        runtime.player.stamina -= 7;
    }
}

export function tick(dt) {
    if (runtime.uiPanel)
        return;
    if (runtime.sleeping) {
        tickSleep(dt);
        return;
    }
    const ice = onIce(runtime.player.x, runtime.player.z);
    runtime.velocityIce = ice;
    let forward = (runtime.keys.has('KeyW') || runtime.keys.has('ArrowUp') ? 1 : 0) - (runtime.keys.has('KeyS') || runtime.keys.has('ArrowDown') ? 1 : 0) - runtime.stick.y;
    let right = (runtime.keys.has('KeyD') ? 1 : 0) - (runtime.keys.has('KeyA') ? 1 : 0) + runtime.stick.x;
    if (runtime.keys.has('ArrowLeft'))
        runtime.player.yaw -= dt * 1.35;
    if (runtime.keys.has('ArrowRight'))
        runtime.player.yaw += dt * 1.35;
    const mag = Math.hypot(forward, right);
    if (mag > 1) {
        forward /= mag;
        right /= mag;
    }
    const moving = mag > .08, sprint = moving && !runtime.placement && (runtime.keys.has('ShiftLeft') || runtime.keys.has('ShiftRight') || runtime.touchSprint) && runtime.player.stamina > 2;
    const speed = (sprint ? CONFIG.runSpeed : CONFIG.walkSpeed) * (runtime.player.warmth < 20 ? .76 : 1) * (runtime.player.rest < 20 ? .82 : 1);
    const dx = (Math.sin(runtime.player.yaw) * forward + Math.cos(runtime.player.yaw) * right) * speed, dz = (-Math.cos(runtime.player.yaw) * forward + Math.sin(runtime.player.yaw) * right) * speed;
    const factor = 1 - Math.exp(-dt * (ice ? 2.3 : 14));
    runtime.player.vx = mix(runtime.player.vx, dx, factor);
    runtime.player.vz = mix(runtime.player.vz, dz, factor);
    const oldX = runtime.player.x, oldZ = runtime.player.z;
    let [nx, nz] = resolveCollision(runtime.player.x + runtime.player.vx * dt, runtime.player.z + runtime.player.vz * dt);
    if (walkHeight(nx, nz) - walkHeight(runtime.player.x, runtime.player.z) > .58) {
        nx = runtime.player.x;
        nz = runtime.player.z;
        runtime.player.vx *= .3;
        runtime.player.vz *= .3;
    }
    runtime.player.x = nx;
    runtime.player.z = nz;
    const d = Math.hypot(nx - oldX, nz - oldZ);
    runtime.player.distance += d;
    const floor = walkHeight(nx, nz);
    if (runtime.player.grounded && runtime.player.vy <= 0)
        runtime.player.y = floor;
    else {
        runtime.player.vy -= CONFIG.gravity * dt;
        runtime.player.y += runtime.player.vy * dt;
        if (runtime.player.y <= floor) {
            runtime.player.y = floor;
            runtime.player.vy = 0;
            runtime.player.grounded = true;
        }
    }
    if (runtime.player.grounded && d > .0001) {
        runtime.stepAccum += d;
        runtime.bob += d * (sprint ? 1.5 : 1.7);
        if (runtime.stepAccum > (sprint ? 1.42 : 1.14)) {
            runtime.stepAccum = 0;
            addFootprint();
            footstep(ice, sprint);
            renderFootprints();
        }
    }
    runtime.player.stamina = clamp(runtime.player.stamina + (sprint ? -19 : 13) * dt, 0, 100);
    if (sprint)
        runtime.player.rest = Math.max(5, runtime.player.rest - .018 * dt);
    simulateWorld(dt);
    if (ice && !runtime.state.visitedIce) {
        runtime.state.visitedIce = true;
        toast('Mặt băng trơn: bạn vẫn trượt thêm một đoạn sau khi thả phím.', 4);
        logEvent('Bước lên hồ băng. Mặt băng không giữ lại dấu chân.');
    }
    if (runtime.toastTimer > 0) {
        runtime.toastTimer -= dt;
        if (runtime.toastTimer <= 0)
            $('toast').classList.remove('show');
    }
    if (runtime.state.time > 32)
        $('helpStrip').classList.remove('visible');
    runtime.uiAccumulator += dt;
    runtime.saveAccumulator += dt;
    if (runtime.uiAccumulator > .1) {
        runtime.uiAccumulator = 0;
        runtime.lastTarget = findTarget();
        updatePreview();
        updateUI();
    }
    if (runtime.saveAccumulator > 6) {
        runtime.saveAccumulator = 0;
        save();
        renderFootprints();
    }
    if (runtime.audio.ctx) {
        const e = weatherAt(runtime.state.minute), fd = Math.hypot(runtime.player.x - runtime.camp.x, runtime.player.z - runtime.camp.z);
        runtime.audio.windGain.gain.setTargetAtTime(runtime.soundOn ? .025 + e.storm * .07 : 0, runtime.audio.ctx.currentTime, .35);
        runtime.audio.fireGain.gain.setTargetAtTime(runtime.soundOn && runtime.state.fireFuel > 0 ? Math.max(0, .065 - fd * .006) : 0, runtime.audio.ctx.currentTime, .2);
    }
}


