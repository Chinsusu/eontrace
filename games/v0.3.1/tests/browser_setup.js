// TEST ONLY: deterministic storage/input/clock adapters. WebGL is NOT mocked.
(() => {
    const store = Object.assign({}, window.__INITIAL_STORAGE__ || {});
    window.__TEST_STORAGE__ = store;
    Object.defineProperty(window, 'localStorage', { configurable: true, value: {
        getItem: key => Object.hasOwn(store, key) ? store[key] : null,
        setItem: (key, value) => { store[key] = String(value); },
        removeItem: key => { delete store[key]; },
        clear: () => { for (const key of Object.keys(store)) delete store[key]; },
    }});
    HTMLCanvasElement.prototype.requestPointerLock = () => Promise.resolve();
    window.requestAnimationFrame = () => 0;
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
})();
