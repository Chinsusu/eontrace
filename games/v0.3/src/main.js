/** Composition root: initialize dependencies in a visible, deterministic order. */
import { initializePlatform } from './core/platform.js';
import { initializeTerrain } from './world/terrain.js';
import { initializeScene } from './world/scene.js';
import { initializePipeline } from './render/pipeline.js';
import { initializeState } from './gameplay/state.js';
import { initializeResources } from './world/resources.js';
import { initializeSynth } from './audio/synth.js';
import { initializeHud } from './ui/hud.js';
import { initializeControls } from './input/controls.js';
import { initializeFrame } from './render/frame.js';
import { initializeDiagnostics } from './app/diagnostics.js';

try {
    initializePlatform();
    initializeTerrain();
    initializeScene();
    initializePipeline();
    initializeState();
    initializeResources();
    initializeSynth();
    initializeHud();
    initializeControls();
    initializeFrame();
    initializeDiagnostics();
} catch (error) {
    console.error(error);
    const loading = document.getElementById('loading');
    loading.classList.remove('hidden');
    document.getElementById('loadingText').textContent = 'Không khởi tạo được game: ' + error.message;
    document.querySelector('.loader-line').style.display = 'none';
}
