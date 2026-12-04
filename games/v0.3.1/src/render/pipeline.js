/** EONTRACE v0.3 | render/pipeline.js. See docs/ARCHITECTURE.md for state ownership. */
import { runtime } from '../core/runtime.js';
import { lookAt, matmul, ortho } from '../core/math.js';
import { draw } from './geometry.js';
import { meshFS, meshVS } from './shaders.js';
import { drawForestShadows } from '../world/forest.js';

// ---------------------------------------------------------------------------
// 2. WebGL programs: physical geometry, soft shadows, sky and particles
// ---------------------------------------------------------------------------
export function makeProgram(vs, fs) {
    const compile = (type, text) => {
        const s = runtime.gl.createShader(type);
        runtime.gl.shaderSource(s, text);
        runtime.gl.compileShader(s);
        if (!runtime.gl.getShaderParameter(s, runtime.gl.COMPILE_STATUS))
            throw Error(runtime.gl.getShaderInfoLog(s));
        return s;
    };
    const v = compile(runtime.gl.VERTEX_SHADER, vs), f = compile(runtime.gl.FRAGMENT_SHADER, fs), p = runtime.gl.createProgram();
    runtime.gl.attachShader(p, v);
    runtime.gl.attachShader(p, f);
    runtime.gl.linkProgram(p);
    runtime.gl.deleteShader(v);
    runtime.gl.deleteShader(f);
    if (!runtime.gl.getProgramParameter(p, runtime.gl.LINK_STATUS))
        throw Error(runtime.gl.getProgramInfoLog(p));
    return p;
}

export const uniform = (program, n) => runtime.gl.getUniformLocation(program, n);

export function initializePipeline() {
    runtime.meshProgram = makeProgram(meshVS, meshFS);
    runtime.mu = {};
    for (const n of ['VP', 'LightVP', 'Eye', 'Fire', 'Torch', 'Day', 'Storm', 'FogColor', 'Shadow', 'Kind', 'Time', 'Highlight', 'Shadows'])
        runtime.mu[n] = uniform(runtime.meshProgram, 'u' + n);
    runtime.shadowProgram = makeProgram(`#version 300 es
    layout(location=0) in vec3 aPosition;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aPosition,1.);}`, `#version 300 es
    precision highp float;void main(){}`);
    runtime.lightVP = matmul(ortho(-110, 110, -110, 110, 1, 330), lookAt([-96, 145, -68], [0, 0, 0]));
    runtime.shadowTex = runtime.gl.createTexture();
    runtime.gl.bindTexture(runtime.gl.TEXTURE_2D, runtime.shadowTex);
    runtime.gl.texImage2D(runtime.gl.TEXTURE_2D, 0, runtime.gl.DEPTH_COMPONENT24, 2048, 2048, 0, runtime.gl.DEPTH_COMPONENT, runtime.gl.UNSIGNED_INT, null);
    runtime.gl.texParameteri(runtime.gl.TEXTURE_2D, runtime.gl.TEXTURE_MIN_FILTER, runtime.gl.NEAREST);
    runtime.gl.texParameteri(runtime.gl.TEXTURE_2D, runtime.gl.TEXTURE_MAG_FILTER, runtime.gl.NEAREST);
    runtime.gl.texParameteri(runtime.gl.TEXTURE_2D, runtime.gl.TEXTURE_WRAP_S, runtime.gl.CLAMP_TO_EDGE);
    runtime.gl.texParameteri(runtime.gl.TEXTURE_2D, runtime.gl.TEXTURE_WRAP_T, runtime.gl.CLAMP_TO_EDGE);
    runtime.shadowFBO = runtime.gl.createFramebuffer();
    runtime.gl.bindFramebuffer(runtime.gl.FRAMEBUFFER, runtime.shadowFBO);
    runtime.gl.framebufferTexture2D(runtime.gl.FRAMEBUFFER, runtime.gl.DEPTH_ATTACHMENT, runtime.gl.TEXTURE_2D, runtime.shadowTex, 0);
    runtime.gl.drawBuffers([runtime.gl.NONE]);
    runtime.gl.readBuffer(runtime.gl.NONE);
    runtime.shadowOK = runtime.gl.checkFramebufferStatus(runtime.gl.FRAMEBUFFER) === runtime.gl.FRAMEBUFFER_COMPLETE;
    runtime.gl.bindFramebuffer(runtime.gl.FRAMEBUFFER, null);
    if (runtime.shadowOK) {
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
        runtime.gl.disable(runtime.gl.POLYGON_OFFSET_FILL);
        runtime.gl.bindFramebuffer(runtime.gl.FRAMEBUFFER, null);
    }
    runtime.skyProgram = makeProgram(`#version 300 es
    out vec2 vUV;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUV=p;gl_Position=vec4(p*2.0-1.0,1.0,1.0);}`, `#version 300 es
    precision highp float;
    in vec2 vUV;
    out vec4 outColor;
    uniform vec3 uForward,uRight,uUp,uFogColor;
    uniform float uAspect,uTanFov,uTime,uDay,uStorm,uSunset;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.0),f.x),f.y);}
    float clouds(vec2 p){return noise(p)*.53+noise(p*2.1)*.28+noise(p*4.3)*.13+noise(p*8.0)*.06;}
    void main(){
        vec2 p=vUV*2.0-1.0;
        vec3 ray=normalize(uForward+uRight*p.x*uAspect*uTanFov+uUp*p.y*uTanFov);
        float height=smoothstep(-.06,.78,ray.y);
        vec3 horizon=mix(vec3(.07,.12,.20),vec3(.77,.85,.87),uDay);
        horizon=mix(horizon,vec3(.81,.48,.28),uSunset*.58);
        vec3 zenith=mix(vec3(.012,.025,.059),vec3(.19,.37,.51),uDay);
        vec3 col=mix(horizon,zenith,height);
        vec3 sun=normalize(vec3(-.55,.46,-.72));float sd=max(dot(ray,sun),0.0);
        col+=vec3(.28,.18,.07)*pow(sd,24.0)*uDay;
        col+=vec3(.34,.22,.09)*pow(sd,180.0)*uDay;
        col=mix(col,mix(vec3(1.,.98,.87),vec3(1.,.66,.31),uSunset),smoothstep(.99925,.99965,sd)*uDay);
        float md=max(dot(ray,normalize(vec3(-.28,.67,-.59))),0.0);
        col+=vec3(.12,.19,.28)*pow(md,90.0)*(1.0-uDay);
        col=mix(col,vec3(.80,.89,.94),smoothstep(.9994,.9997,md)*(1.0-uDay)*.85);
        vec2 starUV=ray.xz/(abs(ray.y)+.65)*190.0,cell=floor(starUV),f=fract(starUV)-.5;
        float star=step(.987,hash(cell))*(1.0-smoothstep(.035,.17,length(f)));
        col+=star*(.5+.25*sin(uTime*.35+hash(cell)*20.0))*smoothstep(.07,.3,ray.y)*(1.0-uDay);
        if(ray.y>.005){
            vec2 cloudUV=ray.xz/(ray.y+.19)*1.65+vec2(uTime*.0014,uTime*.0005);
            float cloud=smoothstep(.43,.77,clouds(cloudUV));
            cloud*=smoothstep(.015,.12,ray.y)*(1.0-uStorm*.5);
            col=mix(col,mix(vec3(.13,.19,.27),vec3(.88,.90,.89),uDay),cloud*.5);
            float curtain=sin(ray.x*13.0+ray.z*8.0+sin(ray.z*6.0+uTime*.016)*2.0);
            float aurora=exp(-pow((ray.y-(.25+.055*curtain))/.065,2.0));
            aurora*=smoothstep(.0,.4,noise(vec2(ray.x*8.0+uTime*.008,ray.z*7.0)))*.13*(1.0-uDay)*(1.0-uStorm);
            col+=vec3(.20,.75,.58)*aurora;
        }
        col=mix(col,uFogColor,uStorm*.88);
        outColor=vec4(col,1.0);
    }`);
    runtime.su = {};
    for (const n of ['Forward', 'Right', 'Up', 'Aspect', 'TanFov', 'Time', 'Day', 'Storm', 'Sunset', 'FogColor'])
        runtime.su[n] = uniform(runtime.skyProgram, 'u' + n);
    runtime.particleProgram = makeProgram(`#version 300 es
    precision highp float;layout(location=0) in vec3 aPosition;layout(location=1) in vec3 aColor;layout(location=2) in float aSize;layout(location=3) in float aAlpha;uniform mat4 uVP;uniform vec3 uEye;uniform float uHeight;out vec3 vColor;out float vAlpha;
    void main(){gl_Position=uVP*vec4(aPosition,1.0);gl_PointSize=clamp(aSize*uHeight/max(1.,distance(aPosition,uEye)),1.,90.);vColor=aColor;vAlpha=aAlpha;}`, `#version 300 es
    precision highp float;in vec3 vColor;in float vAlpha;out vec4 outColor;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=(1.-smoothstep(.1,1.,d))*vAlpha;outColor=vec4(vColor,a);}`);
    runtime.particleVAO = runtime.gl.createVertexArray();
    runtime.particleBuffer = runtime.gl.createBuffer();
    runtime.gl.bindVertexArray(runtime.particleVAO);
    runtime.gl.bindBuffer(runtime.gl.ARRAY_BUFFER, runtime.particleBuffer);
    [3, 3, 1, 1].forEach((size, i) => { runtime.gl.enableVertexAttribArray(i); runtime.gl.vertexAttribPointer(i, size, runtime.gl.FLOAT, false, 32, [0, 12, 24, 28][i]); });
    runtime.gl.bindVertexArray(null);
    runtime.pu = {};
    for (const n of ['VP', 'Eye', 'Height'])
        runtime.pu[n] = uniform(runtime.particleProgram, 'u' + n);
    runtime.snowSeeds = Array.from({ length: 900 }, () => [runtime.rand(), runtime.rand(), runtime.rand(), runtime.rand()]);
}
