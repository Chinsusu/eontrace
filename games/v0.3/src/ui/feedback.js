/** EONTRACE v0.3 | ui/feedback.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { $ } from '../core/platform.js';

export function logEvent(text) {
    runtime.journal.push({ minute: runtime.state.minute, text });
    if (runtime.journal.length > 40)
        runtime.journal.shift();
}

export function toast(text, seconds = 4) { $('toast').textContent = text; $('toast').classList.add('show'); runtime.toastTimer = seconds; }


