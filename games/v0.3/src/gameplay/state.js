/** EONTRACE v0.3 | gameplay/state.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { RULES } from './rules.js';
import { Builder, gpuMesh } from '../render/geometry.js';
import { walkHeight } from '../world/terrain.js';

export const newPlayer = () => ({ x: 12, z: 22, y: walkHeight(12, 22), yaw: -.42, pitch: -.025, vx: 0, vz: 0, vy: 0, grounded: true, stamina: 100, warmth: 82, rest: 88, woodItems: [], fiber: 0, distance: 0 });

export const newState = () => ({ started: false, playing: false, time: 0, minute: RULES.startMinute, traceAge: 0, fireFuel: 0, everLit: false, visitedIce: false, warmed: false, gathered: 0, torchFuel: 0, torchOwned: false, torchOn: false, equipped: 'hands', fuelKind: 'twig', stormWarned: false, stormArrived: false, survived: false, builtOnce: false, nextBuildId: 2 });

export function initializeState() {
    runtime.player = newPlayer();
    runtime.state = newState();
    runtime.saveAvailable = true;
    runtime.hasSave = false;
    runtime.quality = 'auto';
    runtime.soundOn = true;
    runtime.lastTarget = null;
    runtime.footSide = 1;
    runtime.stepAccum = 0;
    runtime.bob = 0;
    runtime.toastTimer = 0;
    runtime.uiAccumulator = 0;
    runtime.saveAccumulator = 0;
    runtime.frames = 0;
    runtime.fps = 0;
    runtime.fpsT = 0;
    runtime.elapsedReal = 0;
    runtime.velocityIce = false;
    runtime.uiPanel = null;
    runtime.sleeping = null;
    runtime.placement = null;
    runtime.suppressUnlockUntil = 0;
    runtime.keys = new Set();
    runtime.stick = { x: 0, y: 0 };
    runtime.touchSprint = false;
    runtime.dragging = false;
    runtime.lastMouseX = 0;
    runtime.lastMouseY = 0;
    runtime.lookPointer = null;
    runtime.lastLookX = 0;
    runtime.lastLookY = 0;
    runtime.shelters = [{ id: 1, x: 10, z: 1, yaw: 0, stage: 0, preexisting: true }];
    runtime.markers = [];
    runtime.journal = [];
    runtime.shelterMesh = gpuMesh(new Builder(), true);
    runtime.markerMesh = gpuMesh(new Builder(), true);
    runtime.previewMesh = gpuMesh(new Builder(), true);
    runtime.heldMesh = gpuMesh(new Builder(), true);
    runtime.torchFlameMesh = gpuMesh(new Builder(), true);
    runtime.torchTip = [0, 0, 0];
    runtime.preview = null;
    runtime.shadowDirty = true;
}
