/** EONTRACE v0.3 | render/frame.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { CONFIG } from '../core/config.js';
import { PI, TAU, lookAt, matmul, mix, perspective, project, vadd } from '../core/math.js';
import { $ } from '../core/platform.js';
import { tick } from '../gameplay/movement.js';
import { pause } from '../input/session.js';
import { renderParticles, updateFlames, updateHeld } from './effects.js';
import { draw } from './geometry.js';
import { uniform } from './pipeline.js';
import { weatherAt } from '../simulation/environment.js';
import { drawForest, drawForestShadows, forestSnapshot, prepareForestView } from '../world/forest.js';

export function resize() { runtime.shadowDirty = true; const cap = runtime.quality === 'low' ? .85 : runtime.quality === 'high' ? 1.75 : runtime.mobile ? 1.1 : 1.4; runtime.renderScale = Math.min(window.devicePixelRatio || 1, cap); runtime.canvas.width = Math.max(1, Math.round(innerWidth * runtime.renderScale)); runtime.canvas.height = Math.max(1, Math.round(innerHeight * runtime.renderScale)); }

export function refreshShadows() {
    if (!runtime.shadowOK || !runtime.shadowDirty || runtime.quality === 'low')
        return;
    runtime.shadowDirty = false;
    runtime.gl.bindFramebuffer(runtime.gl.FRAMEBUFFER, runtime.shadowFBO);
    runtime.gl.viewport(0, 0, 2048, 2048);
    runtime.gl.enable(runtime.gl.DEPTH_TEST);
    runtime.gl.enable(runtime.gl.POLYGON_OFFSET_FILL);
    runtime.gl.polygonOffset(2, 4);
    runtime.gl.clear(runtime.gl.DEPTH_BUFFER_BIT);
    runtime.gl.useProgram(runtime.shadowProgram);
    runtime.gl.uniformMatrix4fv(uniform(runtime.shadowProgram, 'uVP'), false, runtime.lightVP);
    draw(runtime.terrainMesh);
    draw(runtime.worldMesh);
    drawForestShadows();
    draw(runtime.shelterMesh);
    draw(runtime.markerMesh);
    draw(runtime.stubbleMesh);
    for (const b of runtime.branches)
        if (!b.taken)
            draw(b.mesh);
    runtime.gl.disable(runtime.gl.POLYGON_OFFSET_FILL);
    runtime.gl.bindFramebuffer(runtime.gl.FRAMEBUFFER, null);
}

export function render() {
    refreshShadows();
    const moving = Math.hypot(runtime.player.vx, runtime.player.vz) > .25 && runtime.player.grounded && runtime.state.playing && !runtime.uiPanel;
    const headBob = runtime.reduceMotion ? 0 : moving ? Math.sin(runtime.bob * TAU) * .018 : 0;
    runtime.eye = [runtime.player.x, runtime.player.y + CONFIG.eyeHeight + headBob, runtime.player.z];
    const cy = Math.cos(runtime.player.yaw), sy = Math.sin(runtime.player.yaw), cp = Math.cos(runtime.player.pitch), sp = Math.sin(runtime.player.pitch);
    const forward = [sy * cp, sp, -cy * cp], right = [cy, 0, sy], up = [-sy * sp, cp, cy * sp];
    const fov = 68 * PI / 180, aspect = runtime.canvas.width / runtime.canvas.height, env = weatherAt(runtime.state.minute);
    const fog = [mix(.075, .73, env.day), mix(.12, .83, env.day), mix(.19, .87, env.day)];
    fog[0] += env.sunset * .095;
    fog[1] += env.sunset * .02;
    for (let i = 0; i < 3; i++)
        fog[i] = mix(fog[i], [.19 + env.day * .42, .25 + env.day * .43, .32 + env.day * .41][i], env.storm * .7);
    runtime.VP = matmul(perspective(fov, aspect, .06, 550), lookAt(runtime.eye, vadd(runtime.eye, forward)));
    updateHeld(forward, right, up);
    runtime.gl.bindFramebuffer(runtime.gl.FRAMEBUFFER, null);
    runtime.gl.viewport(0, 0, runtime.canvas.width, runtime.canvas.height);
    runtime.gl.clearColor(...fog, 1);
    runtime.gl.clear(runtime.gl.COLOR_BUFFER_BIT | runtime.gl.DEPTH_BUFFER_BIT);
    runtime.gl.disable(runtime.gl.DEPTH_TEST);
    runtime.gl.disable(runtime.gl.BLEND);
    runtime.gl.bindVertexArray(null);
    runtime.gl.useProgram(runtime.skyProgram);
    runtime.gl.uniform3fv(runtime.su.Forward, forward);
    runtime.gl.uniform3fv(runtime.su.Right, right);
    runtime.gl.uniform3fv(runtime.su.Up, up);
    runtime.gl.uniform1f(runtime.su.Aspect, aspect);
    runtime.gl.uniform1f(runtime.su.TanFov, Math.tan(fov / 2));
    runtime.gl.uniform1f(runtime.su.Time, runtime.state.time);
    runtime.gl.uniform1f(runtime.su.Day, env.day);
    runtime.gl.uniform1f(runtime.su.Storm, env.storm);
    runtime.gl.uniform1f(runtime.su.Sunset, env.sunset);
    runtime.gl.uniform3fv(runtime.su.FogColor, fog);
    runtime.gl.drawArrays(runtime.gl.TRIANGLES, 0, 3);
    runtime.gl.enable(runtime.gl.DEPTH_TEST);
    runtime.gl.useProgram(runtime.meshProgram);
    runtime.gl.uniformMatrix4fv(runtime.mu.VP, false, runtime.VP);
    runtime.gl.uniformMatrix4fv(runtime.mu.LightVP, false, runtime.lightVP);
    runtime.gl.uniform3fv(runtime.mu.Eye, runtime.eye);
    runtime.gl.uniform4f(runtime.mu.Fire, runtime.camp.x, runtime.campY + .6, runtime.camp.z, runtime.state.fireFuel > 0 ? 4.1 + Math.sin(runtime.state.time * 9) * .35 : 0);
    runtime.gl.uniform4f(runtime.mu.Torch, ...runtime.torchTip, runtime.state.torchOn && runtime.state.equipped === 'torch' && runtime.state.playing ? 2.2 : 0);
    runtime.gl.uniform1f(runtime.mu.Day, env.day);
    runtime.gl.uniform1f(runtime.mu.Storm, env.storm);
    runtime.gl.uniform3fv(runtime.mu.FogColor, fog);
    runtime.gl.uniform1f(runtime.mu.Time, runtime.state.time);
    runtime.gl.uniform1f(runtime.mu.Highlight, 0);
    runtime.gl.uniform1f(runtime.mu.Shadows, runtime.shadowOK && runtime.quality !== 'low' && env.day > .1 ? 1 : 0);
    runtime.gl.activeTexture(runtime.gl.TEXTURE0);
    runtime.gl.bindTexture(runtime.gl.TEXTURE_2D, runtime.shadowTex);
    runtime.gl.uniform1i(runtime.mu.Shadow, 0);
    runtime.gl.uniform1i(runtime.mu.Kind, 0);
    draw(runtime.mountainMesh);
    draw(runtime.terrainMesh);
    draw(runtime.worldMesh);
    prepareForestView(runtime.VP, runtime.eye);
    runtime.gl.uniform1i(runtime.mu.Kind, 4);
    drawForest();
    runtime.gl.uniform1i(runtime.mu.Kind, 0);
    draw(runtime.shelterMesh);
    draw(runtime.markerMesh);
    draw(runtime.stubbleMesh);
    runtime.gl.uniform1i(runtime.mu.Kind, 1);
    draw(runtime.iceMesh);
    runtime.gl.uniform1i(runtime.mu.Kind, 0);
    for (const b of runtime.branches) {
        if (b.taken)
            continue;
        runtime.gl.uniform1f(runtime.mu.Highlight, (runtime.lastTarget?.type === 'branch' && runtime.lastTarget.branch === b) ? .65 : 0);
        draw(b.mesh);
    }
    runtime.gl.uniform1f(runtime.mu.Highlight, 0);
    runtime.gl.uniform1i(runtime.mu.Kind, 3);
    draw(runtime.footMesh);
    runtime.gl.uniform1i(runtime.mu.Kind, 2);
    updateFlames();
    draw(runtime.flameMesh);
    if (runtime.placement && runtime.state.playing)
        draw(runtime.previewMesh);
    renderParticles(env);
    // Viewmodel is drawn in a separate depth range so the held torch cannot clip
    // into terrain. It still uses the same world-space lighting uniforms.
    runtime.gl.useProgram(runtime.meshProgram);
    runtime.gl.depthRange(0, .08);
    runtime.gl.uniform1i(runtime.mu.Kind, 0);
    draw(runtime.heldMesh);
    runtime.gl.uniform1i(runtime.mu.Kind, 2);
    draw(runtime.torchFlameMesh);
    runtime.gl.depthRange(0, 1);
    if (runtime.state.playing && !runtime.uiPanel && !runtime.sleeping) {
        const cp = project([runtime.camp.x, runtime.campY + 1.4, runtime.camp.z], runtime.VP), d = Math.hypot(runtime.player.x - runtime.camp.x, runtime.player.z - runtime.camp.z);
        const visible = cp[2] > 0 && Math.abs(cp[0]) < .94 && Math.abs(cp[1]) < .72 && d > 5.4;
        $('campMarker').style.display = visible ? 'block' : 'none';
        if (visible) {
            $('campMarker').style.left = (cp[0] * .5 + .5) * innerWidth + 'px';
            $('campMarker').style.top = (-cp[1] * .5 + .5) * innerHeight + 'px';
            $('campDist').textContent = `TRẠI · ${Math.round(d)} m`;
            $('campMarker').querySelector('b').textContent = runtime.state.fireFuel > 0 ? '♨' : '◇';
        }
    }
    else
        $('campMarker').style.display = 'none';
}

export function frame(now) {
    const realDt = Math.min((now - runtime.last) / 1000, .25);
    runtime.last = now;
    runtime.elapsedReal += realDt;
    runtime.frames++;
    runtime.fpsT += realDt;
    if (runtime.fpsT > 1) {
        runtime.fps = Math.round(runtime.frames / runtime.fpsT);
        runtime.frames = 0;
        runtime.fpsT = 0;
    }
    if (runtime.state.playing && !runtime.uiPanel) {
        runtime.accumulator += realDt;
        let steps = 0;
        while (runtime.accumulator >= 1 / 60 && steps < 10 && !runtime.uiPanel) {
            tick(1 / 60);
            runtime.accumulator -= 1 / 60;
            steps++;
        }
        if (steps === 10)
            runtime.accumulator = 0;
    }
    else
        runtime.accumulator = 0;
    render();
    if (location.search.includes('debug')) {
        $('debug').style.display = 'block';
        $('debug').textContent = `${runtime.fps} FPS · ${Math.round(runtime.renderScale * 100)}% · ${runtime.treeCount + 5} cây · ${forestSnapshot()?.triangles || 0} △ rừng`;
    }
    requestAnimationFrame(frame);
}

export function initializeFrame() {
    runtime.VP = null;
    runtime.eye = null;
    runtime.renderScale = 1;
    window.addEventListener('resize', resize);
    runtime.particleData = new Float32Array(1400 * 8);
    runtime.last = performance.now();
    runtime.accumulator = 0;
    runtime.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); $('loading').style.display = 'flex'; $('loading').classList.remove('hidden'); $('loadingText').textContent = 'Thiết bị đã tạm mất ngữ cảnh đồ họa. Tải lại trang để tiếp tục từ bản lưu.'; });
}
