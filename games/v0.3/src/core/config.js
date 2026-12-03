/** EONTRACE v0.3 | core/config.js. See docs/ARCHITECTURE.md for state ownership. */


export const CONFIG = Object.freeze({
    seed: 40821, worldHalf: 112, boundary: 101, terrainStep: 2,
    walkSpeed: 3.8, runSpeed: 6.4, eyeHeight: 1.68, gravity: 17, jumpSpeed: 5.5,
    mouseSensitivity: 0.0022, initialWarmth: 82, coldRate: 0.11,
    maxFootprints: 180, footprintLifetime: 900,
    lake: { x: -23, z: -25, rx: 21, rz: 27, y: 0.08 },
    camp: { x: 5, z: 3 }, saveKey: 'eontrace.whitevalley.v030'
});


