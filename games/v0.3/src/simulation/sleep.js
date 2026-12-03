/** EONTRACE v0.3 | simulation/sleep.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { coverage, shelterAt } from '../construction/system.js';
import { $ } from '../core/platform.js';
import { RULES } from '../gameplay/rules.js';
import { stopInput } from '../input/session.js';
import { save } from '../persistence/saves.js';
import { renderFootprints } from '../render/effects.js';
import { dayNumber, formatClock, formatDuration, weatherAt } from './environment.js';
import { advanceVitals, simulateWorld } from './survival.js';
import { logEvent, toast } from '../ui/feedback.js';
import { closePanel, openPanel } from '../ui/panels.js';
import { natureSleepSummary } from '../world/resources.js';

export function forecastSleep(minutes) {
    const p = { ...runtime.player }, s = { ...runtime.state, torchOn: false };
    let min = p.warmth;
    for (let sec = 0; sec < minutes / RULES.minutesPerSecond; sec += 5) {
        advanceVitals(p, s, Math.min(5, minutes / RULES.minutesPerSecond - sec), true);
        min = Math.min(min, p.warmth);
        if (p.warmth <= 18)
            break;
    }
    return { min, warmth: p.warmth, rest: p.rest, fuel: s.fireFuel, minute: s.minute, interrupted: min <= 18 };
}

export function beginSleep(minutes) {
    if (!runtime.state.playing || !shelterAt())
        return;
    runtime.state.torchOn = false;
    const total = minutes / RULES.minutesPerSecond;
    runtime.sleeping = { total, remaining: total, from: runtime.state.minute, warmth: runtime.player.warmth, fuel: runtime.state.fireFuel, rest: runtime.player.rest, nature: { woodBorn: runtime.ecology.totals.woodBorn, pulse: runtime.ecology.lastPulse } };
    closePanel(false);
    stopInput();
    runtime.suppressUnlockUntil = performance.now() + 500;
    if (document.pointerLockElement === runtime.canvas)
        document.exitPointerLock();
    $('sleepOverlay').hidden = false;
    $('touchUI').classList.remove('on');
    $('reticle').style.display = 'none';
    logEvent('Nghỉ dưới mái trú; thế giới vẫn tiếp tục vận hành.');
}

export function finishSleep(reason = 'complete') {
    if (!runtime.sleeping)
        return;
    const data = runtime.sleeping;
    runtime.sleeping = null;
    if (reason === 'complete') {
        runtime.state.minute = Math.round((data.from + data.total * RULES.minutesPerSecond) * 1e6) / 1e6;
        simulateWorld(0, true);
    }
    $('sleepOverlay').hidden = true;
    const elapsed = runtime.state.minute - data.from;
    logEvent(reason === 'cold' ? 'Thức dậy vì quá lạnh; phải thay đổi kế hoạch.' : `Thức dậy sau ${Math.round(elapsed)} phút trong thế giới.`);
    renderFootprints();
    save();
    $('reportTitle').textContent = reason === 'cold' ? 'Cái lạnh đánh thức bạn.' : runtime.state.survived ? 'Bình minh còn chờ bạn.' : 'Một khoảng đêm đã qua.';
    $('reportText').textContent = reason === 'cold' ? 'Bạn thức dậy trước dự tính vì độ ấm xuống thấp. Hãy tìm lửa, thêm vách che hoặc chọn lại nơi nghỉ.' : reason === 'cancel' ? 'Bạn chủ động thức dậy sớm. Thời gian đã trôi và nhiên liệu đã tiêu hao không được hoàn lại.' : 'Bạn mở mắt trong cùng một thung lũng, nhưng thời gian, nhiên liệu và những dấu chân đã thay đổi.';
    $('reportStats').replaceChildren();
    for (const [name, value] of [['Thời điểm', formatClock()], ['Độ ấm', `${Math.round(data.warmth)} → ${Math.round(runtime.player.warmth)}%`], ['Nghỉ ngơi', `${Math.round(data.rest)} → ${Math.round(runtime.player.rest)}%`]]) {
        const d = document.createElement('div'), l = document.createElement('span'), v = document.createElement('strong');
        l.textContent = name;
        v.textContent = value;
        d.append(l, v);
        $('reportStats').append(d);
    }
    $('reportConsequence').textContent = (data.fuel > 0 && runtime.state.fireFuel <= 0 ? 'Lửa trại đã hết củi trong lúc bạn ngủ. ' : runtime.state.fireFuel > 0 ? `Lửa còn khoảng ${formatDuration(runtime.state.fireFuel)} trước khi tính gió. ` : 'Không có lửa trại giữ ấm trong khoảng nghỉ. ') + (weatherAt(runtime.state.minute).storm > .5 ? 'Ngoài mái trú, bão vẫn đang thổi. ' : 'Mái trú và cọc đường vẫn ở vị trí bạn đã đặt. ') + 'Dấu chân cũ mờ dần theo thời gian và tuyết.' + natureSleepSummary(data.nature);
    openPanel('report');
}

export function tickSleep(dt) {
    if (!runtime.sleeping)
        return;
    let budget = Math.min(runtime.sleeping.remaining, dt * runtime.sleeping.total / 5.5);
    while (budget > 0 && runtime.sleeping) {
        const step = Math.min(4, budget);
        simulateWorld(step, true);
        runtime.sleeping.remaining -= step;
        budget -= step;
        if (runtime.player.warmth <= 18) {
            finishSleep('cold');
            return;
        }
    }
    if (runtime.sleeping) {
        $('sleepClock').textContent = `NGÀY ${dayNumber()} · ${formatClock()}`;
        $('sleepLive').textContent = `Độ ấm ${Math.round(runtime.player.warmth)}% · ${runtime.state.fireFuel > 0 ? 'Lửa đang cháy' : 'Lửa đã tắt'} · ${weatherAt(runtime.state.minute).label.toLowerCase()}`;
        $('sleepProgress').style.width = (100 * (1 - runtime.sleeping.remaining / runtime.sleeping.total)) + '%';
        if (runtime.sleeping.remaining <= .01)
            finishSleep();
    }
}

export function openSleep() {
    if (!runtime.state.playing || runtime.sleeping)
        return;
    const shelter = shelterAt();
    if (!shelter) {
        toast('Cần đi vào dưới mái trú đã lợp trước khi nghỉ. Khung gỗ chưa đủ.', 5);
        return;
    }
    if (runtime.player.warmth <= 20) {
        toast('Bạn đang quá lạnh để ngủ. Hãy sưởi ấm trước.', 5);
        return;
    }
    const env = weatherAt(runtime.state.minute), cover = coverage(shelter, env), fd = Math.hypot(runtime.player.x - runtime.camp.x, runtime.player.z - runtime.camp.z);
    $('sleepStatus').textContent = `Ngày ${dayNumber()}, ${formatClock()} · Che gió ${Math.round(cover * 100)}% · Độ ấm ${Math.round(runtime.player.warmth)}% · Nghỉ ngơi ${Math.round(runtime.player.rest)}%`;
    $('sleepWarning').textContent = runtime.state.fireFuel > 0 && fd < 8 ? `Lửa đủ gần để sưởi, còn khoảng ${formatDuration(runtime.state.fireFuel / (1 + env.storm * .35))}. Gió mạnh có thể làm lửa tắt sớm hơn.` : 'Không có nguồn lửa đang cháy trong phạm vi sưởi. Vách che và độ ấm hiện tại sẽ quyết định giấc ngủ dài được bao lâu.';
    const h = runtime.state.minute % 1440, dawn = h < 360 ? 360 - h : 1800 - h;
    $('sleepOptions').replaceChildren();
    for (const [label, mins] of [['2 giờ', 120], ['4 giờ', 240], ['Tới 06:00', dawn]]) {
        const forecast = forecastSleep(mins), button = document.createElement('button');
        button.className = 'sleep-option';
        const title = document.createElement('strong');
        title.textContent = label;
        const info = document.createElement('span');
        info.textContent = `${Math.round(mins / 60 * 10) / 10} giờ trong game · độ ấm ~${Math.round(forecast.warmth)}%`;
        const warning = document.createElement('span');
        warning.textContent = forecast.interrupted ? 'Dự kiến phải thức sớm vì lạnh' : forecast.fuel <= 0 ? 'Lửa có thể hết trước khi thức' : 'Lửa còn khi thức dậy';
        if (forecast.interrupted)
            warning.className = 'warning';
        button.append(title, info, warning);
        button.addEventListener('click', () => beginSleep(mins));
        $('sleepOptions').append(button);
    }
    $('sleepWarning').textContent += ' Cành mới chỉ được bổ sung khi qua 06:00; cỏ không mọc thêm trong mùa đông.';
    openPanel('sleep');
}


