/** EONTRACE v0.3 | simulation/environment.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { smooth } from '../core/math.js';
import { RULES } from '../gameplay/rules.js';

export function formatClock(minute = runtime.state.minute) { const m = ((Math.floor(minute + 1e-6) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }

export function dayNumber(minute = runtime.state.minute) { return Math.floor(minute / 1440) + 1; }

export function formatDuration(seconds) { const minutes = Math.max(0, Math.ceil(seconds * RULES.minutesPerSecond)); return minutes >= 60 ? `${Math.floor(minutes / 60)}g ${String(minutes % 60).padStart(2, '0')}p` : `${minutes} phút`; }

export function weatherAt(minute) {
    const h = ((minute / 60) % 24 + 24) % 24, nightHour = h < 6 ? h + 24 : h;
    const day = smooth(5, 7.3, h) * (1 - smooth(17, 20.1, h));
    const storm = smooth(18.5, 21.3, nightHour) * (1 - smooth(25, 27.2, nightHour));
    const sunset = Math.exp(-Math.pow((h - 18.3) / 1.1, 2)) * .85 + Math.exp(-Math.pow((h - 6) / .8, 2)) * .45;
    const windYaw = -.64 + Math.sin(minute / 370) * .19;
    const label = storm > .63 ? 'BÃO TUYẾT' : storm > .15 ? 'GIÓ MẠNH' : day < .15 ? 'ĐÊM QUANG' : 'TUYẾT NHẸ';
    const temperature = Math.round(-15 - (1 - day) * 8 - storm * 6);
    return { day, storm, sunset, windYaw, label, temperature, h };
}


