/** EONTRACE v0.3 | input/session.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { quietAudio, startAudio } from '../audio/synth.js';
import { $ } from '../core/platform.js';
import { findTarget } from '../gameplay/interactions.js';
import { save } from '../persistence/saves.js';
import { finishSleep } from '../simulation/sleep.js';
import { toast } from '../ui/feedback.js';
import { updateMenu, updateUI } from '../ui/hud.js';

export function stopInput() { runtime.keys.clear(); runtime.stick.x = runtime.stick.y = 0; runtime.touchSprint = false; runtime.dragging = false; runtime.lookPointer = null; runtime.player.vx = runtime.player.vz = 0; $('thumb').style.transform = ''; $('touchRun').style.background = '#19343d66'; }

export function pause() {
    if (!runtime.state.playing)
        return;
    if (runtime.sleeping)
        finishSleep('cancel');
    runtime.uiPanel = null;
    $('modalWrap').hidden = true;
    $('sleepOverlay').hidden = true;
    runtime.state.playing = false;
    stopInput();
    $('intro').classList.remove('hidden');
    $('reticle').style.display = 'none';
    $('touchUI').classList.remove('on');
    $('prompt').classList.remove('show');
    runtime.suppressUnlockUntil = performance.now() + 500;
    if (document.pointerLockElement === runtime.canvas)
        document.exitPointerLock();
    quietAudio();
    save();
    updateMenu();
    updateUI();
}

export function lockMouse() {
    if (runtime.mobile || runtime.uiPanel || runtime.sleeping || !runtime.state.playing)
        return;
    try {
        const p = runtime.canvas.requestPointerLock?.();
        if (p && typeof p.catch === 'function')
            p.catch(() => { $('fallbackNote').style.display = 'block'; });
        if (!runtime.canvas.requestPointerLock)
            $('fallbackNote').style.display = 'block';
    }
    catch (e) {
        $('fallbackNote').style.display = 'block';
    }
}

export function start() {
    startAudio();
    runtime.state.started = true;
    runtime.state.playing = true;
    runtime.uiPanel = null;
    stopInput();
    $('modalWrap').hidden = true;
    $('intro').classList.add('hidden');
    $('vitals').classList.add('on');
    $('objective').classList.add('on');
    $('reticle').style.display = 'block';
    $('touchUI').classList.toggle('on', runtime.mobile);
    $('helpStrip').classList.toggle('visible', runtime.state.time < 32);
    runtime.canvas.focus();
    lockMouse();
    runtime.lastTarget = findTarget();
    updateUI();
    if (runtime.state.time < 1)
        toast('Cành khô trên đất, sợi khô trong bụi cỏ vàng. Nhấn E để gom; I để xem kế hoạch.', 7);
    save();
}


