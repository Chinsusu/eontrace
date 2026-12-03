/** EONTRACE v0.3 | simulation/survival.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { chime } from '../audio/synth.js';
import { coverage, shelterAt } from '../construction/system.js';
import { clamp } from '../core/math.js';
import { RULES } from '../gameplay/rules.js';
import { weatherAt } from './environment.js';
import { logEvent, toast } from '../ui/feedback.js';
import { updateNaturalWorld } from '../world/resources.js';
import { onIce } from '../world/terrain.js';

// Pure with respect to the DOM: the same update is used by live play and forecasts.
export function advanceVitals(p, s, dt, isSleeping = false) {
    const env = weatherAt(s.minute + dt * RULES.minutesPerSecond * .5), cover = coverage(shelterAt(p.x, p.z), env);
    const d = Math.hypot(p.x - runtime.camp.x, p.z - runtime.camp.z), fire = s.fireFuel > 0 && d < 8;
    const cold = .046 * (1 + (1 - env.day) * .8 + env.storm * 1.6) * (1 - cover * .88) * (onIce(p.x, p.z) ? 1.15 : 1);
    const heat = fire ? 1.06 * (1 - d / 8) : 0;
    p.warmth = clamp(p.warmth + (heat - cold + (s.torchOn && !isSleeping ? .027 : 0)) * dt, 5, 100);
    p.rest = clamp(p.rest + (isSleeping ? .12 : -.012) * dt, 5, 100);
    if (isSleeping)
        p.stamina = clamp(p.stamina + dt * .7, 0, 100);
    s.fireFuel = Math.max(0, s.fireFuel - dt * (1 + env.storm * .35));
    if (s.torchOn) {
        s.torchFuel = Math.max(0, s.torchFuel - dt * (1 + env.storm * .12));
        if (s.torchFuel === 0)
            s.torchOn = false;
    }
    s.time += dt;
    s.minute += dt * RULES.minutesPerSecond;
    s.traceAge += dt * (1 + env.storm * 3.5);
    return env;
}

export function simulateWorld(dt, isSleeping = false) {
    const before = runtime.state.fireFuel, torchBefore = runtime.state.torchOn, env = advanceVitals(runtime.player, runtime.state, dt, isSleeping);
    updateNaturalWorld(isSleeping);
    if (before > 0 && runtime.state.fireFuel === 0) {
        logEvent('Lửa trại đã tắt vì hết nhiên liệu.');
        if (!isSleeping)
            toast('Lửa đã hết củi. Muốn nhóm lại cần 3 cành nhỏ.', 5);
    }
    if (torchBefore && !runtime.state.torchOn && !isSleeping)
        toast('Đuốc đã cháy hết. Mở I để làm một cây mới.', 4);
    if (!runtime.state.stormWarned && env.storm > .05) {
        runtime.state.stormWarned = true;
        logEvent('Gió bắt đầu mạnh lên. Mây phủ dày trước đợt tuyết.');
        if (!isSleeping)
            toast('Gió đang mạnh lên. Chuẩn bị nơi trú và nhiên liệu trước đêm.', 6);
    }
    if (!runtime.state.stormArrived && env.storm > .62) {
        runtime.state.stormArrived = true;
        logEvent('Bão tuyết tràn vào thung lũng; dấu chân bị phủ nhanh hơn.');
        if (!isSleeping)
            toast('Bão tuyết: tầm nhìn giảm, dấu chân mờ nhanh. Cọc đường vẫn còn.', 6);
    }
    if (!runtime.state.survived && runtime.state.minute >= 1800 - 1e-6) {
        runtime.state.minute = Math.max(1800, runtime.state.minute);
        runtime.state.survived = true;
        logEvent('Bình minh thứ hai. Bạn đã đi qua đêm đầu tiên.');
        if (!isSleeping) {
            toast('Bình minh. Bạn đã sống qua đêm đầu tiên. Hành trình vẫn tiếp tục.', 7);
            chime(520, .5);
        }
    }
    if (runtime.player.warmth > 96 && runtime.state.fireFuel > 0 && !runtime.state.warmed) {
        runtime.state.warmed = true;
        logEvent('Đã tìm lại hơi ấm bên ngọn lửa.');
    }
}


