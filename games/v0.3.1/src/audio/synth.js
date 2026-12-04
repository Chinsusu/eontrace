/** EONTRACE v0.3 | audio/synth.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { $ } from '../core/platform.js';
import { save } from '../persistence/saves.js';

export function startAudio() {
    try {
        if (!runtime.audio.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC)
                return;
            const ctx = runtime.audio.ctx = new AC();
            const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), arr = noise.getChannelData(0);
            let prev = 0;
            for (let i = 0; i < arr.length; i++) {
                prev = (prev + Math.random() * .12 - .06) / 1.02;
                arr[i] = prev * 3.2;
            }
            for (const kind of ['wind', 'fire']) {
                const src = ctx.createBufferSource();
                src.buffer = noise;
                src.loop = true;
                src.playbackRate.value = kind === 'wind' ? .65 : 1.7;
                const filter = ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = kind === 'wind' ? 570 : 1300;
                const gain = ctx.createGain();
                gain.gain.value = 0;
                src.connect(filter).connect(gain).connect(ctx.destination);
                src.start();
                runtime.audio[kind + 'Gain'] = gain;
            }
        }
        runtime.audio.ctx.resume().catch(() => { });
    }
    catch (e) {
        console.info('Audio unavailable:', e.message);
    }
}

export function footstep(ice, sprint) {
    if (!runtime.soundOn || !runtime.audio.ctx || runtime.audio.ctx.state !== 'running')
        return;
    const ctx = runtime.audio.ctx, duration = ice ? .075 : .135, b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) {
        const t = i / a.length;
        a[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2) * (ice ? .25 : .65);
    }
    const src = ctx.createBufferSource();
    src.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = ice ? 1800 : 720;
    const g = ctx.createGain();
    g.gain.value = sprint ? .22 : .15;
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
    src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
}

export function chime(hz, duration) {
    if (!runtime.soundOn || !runtime.audio.ctx)
        return;
    const c = runtime.audio.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(hz, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(hz * .6, c.currentTime + duration);
    g.gain.setValueAtTime(.045, c.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, c.currentTime + duration);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + duration);
    o.onended = () => { o.disconnect(); g.disconnect(); };
}

export function mute() {
    runtime.soundOn = !runtime.soundOn;
    $('soundBtn').style.opacity = runtime.soundOn ? '1' : '.45';
    $('soundBtn').setAttribute('aria-pressed', String(runtime.soundOn));
    if (runtime.audio.ctx) {
        runtime.audio.windGain.gain.setTargetAtTime(0, runtime.audio.ctx.currentTime, .05);
        runtime.audio.fireGain.gain.setTargetAtTime(0, runtime.audio.ctx.currentTime, .05);
    }
    save();
}

export function quietAudio() {
    if (runtime.audio.ctx) {
        runtime.audio.windGain.gain.setTargetAtTime(0, runtime.audio.ctx.currentTime, .15);
        runtime.audio.fireGain.gain.setTargetAtTime(0, runtime.audio.ctx.currentTime, .15);
    }
}

export function initializeSynth() {
    runtime.audio = { ctx: null, windGain: null, fireGain: null };
}
