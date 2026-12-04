/** EONTRACE v0.3 | core/platform.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from './runtime.js';

export const $ = id => document.getElementById(id);

export function initializePlatform() {
    runtime.canvas = $('world');
    runtime.mobile = matchMedia('(pointer: coarse)').matches;
    runtime.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    runtime.gl = runtime.canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!runtime.gl) {
        $('loadingText').textContent = 'Trình duyệt chưa bật WebGL 2. Hãy mở file bằng trình duyệt desktop có tăng tốc phần cứng, hoặc kiểm tra cài đặt đồ họa.';
        document.querySelector('.loader-line').style.display = 'none';
        throw new Error('Thiết bị chưa khởi tạo được WebGL 2.');
    }
}
