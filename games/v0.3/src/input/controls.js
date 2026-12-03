/** EONTRACE v0.3 | input/controls.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { mute } from '../audio/synth.js';
import { rotatePlacement, selectTool } from '../construction/system.js';
import { CONFIG } from '../core/config.js';
import { clamp } from '../core/math.js';
import { $ } from '../core/platform.js';
import { chooseFuel, craftTorch, interact, splitWood, toggleTorch } from '../gameplay/interactions.js';
import { jump } from '../gameplay/movement.js';
import { lockMouse, pause, start } from './session.js';
import { applySave, resetGame, save, saveData, validatedSave } from '../persistence/saves.js';
import { resize } from '../render/frame.js';
import { dayNumber } from '../simulation/environment.js';
import { finishSleep, openSleep } from '../simulation/sleep.js';
import { updateMenu, updateUI } from '../ui/hud.js';
import { closePanel, openPanel, refreshBag } from '../ui/panels.js';

export function look(dx, dy, s = CONFIG.mouseSensitivity) { runtime.player.yaw += dx * s; runtime.player.pitch = clamp(runtime.player.pitch - dy * s, -1.42, 1.40); }

export function updateStick(e) {
    const r = $('joystick').getBoundingClientRect(), max = r.width * .32;
    let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y);
    if (d > max) {
        x *= max / d;
        y *= max / d;
    }
    runtime.stick.x = x / max;
    runtime.stick.y = y / max;
    $('thumb').style.transform = `translate(${x}px,${y}px)`;
}

export function initializeControls() {
    $('startBtn').addEventListener('click', start);
    $('helpBtn').addEventListener('click', () => runtime.state.playing ? pause() : start());
    $('soundBtn').addEventListener('click', mute);
    runtime.resetArmed = false;
    $('reset').addEventListener('click', () => {
        if (!runtime.resetArmed) {
            runtime.resetArmed = true;
            $('reset').textContent = 'Bấm lần nữa để bắt đầu lại v0.2';
            setTimeout(() => { runtime.resetArmed = false; $('reset').textContent = 'Bắt đầu lại từ đầu'; }, 4000);
            return;
        }
        runtime.resetArmed = false;
        resetGame();
    });
    $('qualityBtn').addEventListener('click', () => { runtime.quality = runtime.quality === 'auto' ? 'high' : runtime.quality === 'high' ? 'low' : 'auto'; updateMenu(); resize(); save(); });
    for (const b of document.querySelectorAll('[data-close]'))
        b.addEventListener('click', () => closePanel());
    for (const b of document.querySelectorAll('[data-tool]'))
        b.addEventListener('click', () => selectTool(b.dataset.tool));
    $('bagButton').addEventListener('click', () => openPanel('bag'));
    $('sleepButton').addEventListener('click', openSleep);
    $('journalButton').addEventListener('click', () => openPanel('journal'));
    $('craftTorch').addEventListener('click', craftTorch);
    $('splitWood').addEventListener('click', splitWood);
    for (const kind of ['twig', 'branch', 'pole'])
        $('fuel-' + kind).addEventListener('click', () => chooseFuel(kind));
    $('planShelter').addEventListener('click', () => { closePanel(false); selectTool('shelter'); lockMouse(); });
    $('planMarker').addEventListener('click', () => { closePanel(false); selectTool('marker'); lockMouse(); });
    $('bagSleep').addEventListener('click', openSleep);
    $('cancelSleep').addEventListener('click', () => finishSleep('cancel'));
    $('touchRotate').addEventListener('click', rotatePlacement);
    $('touchTorch').addEventListener('click', toggleTorch);
    $('exportSave').addEventListener('click', () => {
        const data = JSON.stringify(saveData(), null, 2), blob = new Blob([data], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url;
        a.download = `EONTRACE_v030_ngay${dayNumber()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        $('fileStatus').textContent = 'Đã xuất bản lưu v0.3 (kích thước gỗ và trạng thái sinh thái). Giữ file JSON để có thể tiếp tục trên trình duyệt khác.';
    });
    $('importSave').addEventListener('click', () => { $('fileImport').value = ''; $('fileImport').click(); });
    $('fileImport').addEventListener('change', async () => {
        const file = $('fileImport').files?.[0];
        if (!file)
            return;
        try {
            if (file.size > 400000)
                throw Error('Bản lưu quá lớn; giới hạn 400 KB.');
            const text = await file.text(), d = JSON.parse(text);
            validatedSave(d);
            if (!confirm('Nạp bản lưu này sẽ thay thế tiến trình v0.3 hiện tại. Tiếp tục?'))
                return;
            applySave(d);
            runtime.state.started = true;
            runtime.state.playing = true;
            resize();
            save();
            refreshBag();
            updateUI();
            $('fileStatus').textContent = 'Đã nạp bản lưu. Đóng hành trang để tiếp tục.';
        }
        catch (e) {
            $('fileStatus').textContent = 'Không nạp được: ' + e.message;
        }
    });
    window.addEventListener('keydown', e => {
        if (e.code === 'Escape') {
            if (runtime.sleeping) {
                finishSleep('cancel');
                return;
            }
            if (runtime.uiPanel) {
                closePanel();
                return;
            }
            if (runtime.placement) {
                selectTool('hands');
                return;
            }
            if (runtime.state.playing)
                pause();
            return;
        }
        if (runtime.uiPanel) {
            if (e.code === 'Tab') {
                const elements = [...$(runtime.uiPanel + 'Panel').querySelectorAll('button:not(:disabled),input:not([type="file"])')].filter(el => !el.hidden), first = elements[0], last = elements[elements.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last?.focus();
                }
                else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first?.focus();
                }
            }
            if (e.code === 'KeyI' && runtime.uiPanel === 'bag') {
                e.preventDefault();
                closePanel();
            }
            return;
        }
        if (!runtime.state.playing || runtime.sleeping)
            return;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code))
            e.preventDefault();
        runtime.keys.add(e.code);
        if (e.repeat)
            return;
        if (e.code === 'Space')
            jump();
        if (e.code === 'KeyE')
            interact();
        if (e.code === 'KeyM')
            mute();
        if (e.code === 'KeyH')
            $('ui').classList.toggle('hidden-ui');
        if (e.code === 'KeyI' || e.code === 'Tab')
            openPanel('bag');
        if (e.code === 'KeyJ')
            openPanel('journal');
        if (e.code === 'KeyG')
            openSleep();
        if (e.code === 'KeyT')
            toggleTorch();
        if (e.code === 'KeyQ')
            chooseFuel();
        if (e.code === 'KeyB' || e.code === 'Digit3')
            selectTool('shelter');
        if (e.code === 'Digit1')
            selectTool('hands');
        if (e.code === 'Digit2')
            selectTool('torch');
        if (e.code === 'Digit4')
            selectTool('marker');
        if (e.code === 'KeyR')
            rotatePlacement();
        if (e.code === 'KeyF') {
            if (!document.fullscreenElement)
                document.documentElement.requestFullscreen?.().catch(() => { });
            else
                document.exitFullscreen?.().catch(() => { });
        }
    });
    window.addEventListener('keyup', e => runtime.keys.delete(e.code));
    window.addEventListener('blur', () => {
        runtime.keys.clear();
        if (runtime.state.playing && !runtime.uiPanel)
            pause();
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && runtime.state.playing && !runtime.uiPanel)
            pause();
    });
    document.addEventListener('pointerlockchange', () => {
        const locked = document.pointerLockElement === runtime.canvas;
        if (locked) {
            runtime.everLocked = true;
            $('fallbackNote').style.display = 'none';
        }
        else if (runtime.everLocked && runtime.state.playing && !runtime.uiPanel && !runtime.sleeping && performance.now() > runtime.suppressUnlockUntil) {
            runtime.everLocked = false;
            pause();
        }
    });
    document.addEventListener('pointerlockerror', () => { $('fallbackNote').style.display = 'block'; });
    document.addEventListener('mousemove', e => {
        if (!runtime.state.playing || runtime.mobile || runtime.uiPanel || runtime.sleeping)
            return;
        if (document.pointerLockElement === runtime.canvas)
            look(e.movementX, e.movementY);
        else if (runtime.dragging) {
            look(e.clientX - runtime.lastMouseX, e.clientY - runtime.lastMouseY);
            runtime.lastMouseX = e.clientX;
            runtime.lastMouseY = e.clientY;
        }
    });
    runtime.canvas.addEventListener('mousedown', e => {
        if (!runtime.state.playing || runtime.uiPanel || runtime.sleeping || e.button !== 0)
            return;
        runtime.dragging = true;
        runtime.lastMouseX = e.clientX;
        runtime.lastMouseY = e.clientY;
    });
    window.addEventListener('mouseup', () => runtime.dragging = false);
    runtime.canvas.addEventListener('contextmenu', e => e.preventDefault());
    runtime.canvas.addEventListener('pointerdown', e => {
        if (!runtime.mobile || !runtime.state.playing || runtime.uiPanel || runtime.sleeping || runtime.lookPointer !== null)
            return;
        runtime.lookPointer = e.pointerId;
        runtime.lastLookX = e.clientX;
        runtime.lastLookY = e.clientY;
        runtime.canvas.setPointerCapture(e.pointerId);
    });
    runtime.canvas.addEventListener('pointermove', e => {
        if (!runtime.state.playing || runtime.uiPanel || runtime.sleeping || e.pointerId !== runtime.lookPointer)
            return;
        look(e.clientX - runtime.lastLookX, e.clientY - runtime.lastLookY, .004);
        runtime.lastLookX = e.clientX;
        runtime.lastLookY = e.clientY;
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
        runtime.canvas.addEventListener(event, e => {
            if (e.pointerId === runtime.lookPointer)
                runtime.lookPointer = null;
        });
    runtime.stickPointer = null;
    $('joystick').addEventListener('pointerdown', e => {
        if (!runtime.state.playing || runtime.uiPanel || runtime.sleeping)
            return;
        e.preventDefault();
        runtime.stickPointer = e.pointerId;
        $('joystick').setPointerCapture(e.pointerId);
        updateStick(e);
    });
    $('joystick').addEventListener('pointermove', e => {
        if (e.pointerId === runtime.stickPointer)
            updateStick(e);
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
        $('joystick').addEventListener(ev, e => {
            if (e.pointerId === runtime.stickPointer) {
                runtime.stickPointer = null;
                runtime.stick.x = runtime.stick.y = 0;
                $('thumb').style.transform = '';
            }
        });
    $('touchUse').addEventListener('pointerdown', e => { e.preventDefault(); interact(); });
    $('touchJump').addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
    $('touchRun').addEventListener('pointerdown', e => { e.preventDefault(); runtime.touchSprint = !runtime.touchSprint; $('touchRun').style.background = runtime.touchSprint ? '#947b55aa' : '#19343d66'; });
    $('touchPause').addEventListener('click', pause);
    window.addEventListener('beforeunload', () => {
        if (runtime.state.started)
            save();
    });
}
