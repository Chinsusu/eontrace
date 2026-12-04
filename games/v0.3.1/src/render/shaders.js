/** EONTRACE v0.3 | render/shaders.js. See docs/ARCHITECTURE.md for state ownership. */


export const meshVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;layout(location=1) in vec3 aNormal;layout(location=2) in vec3 aColor;
uniform mat4 uVP,uLightVP;out vec3 vPosition,vNormal,vColor;out vec4 vShadow;
void main(){vPosition=aPosition;vNormal=aNormal;vColor=aColor;vShadow=uLightVP*vec4(aPosition,1.0);gl_Position=uVP*vec4(aPosition,1.0);}`;

export const meshFS = `#version 300 es
precision highp float;
in vec3 vPosition, vNormal, vColor;
in vec4 vShadow;
out vec4 outColor;
uniform vec3 uEye, uFogColor;
uniform vec4 uFire, uTorch;
uniform sampler2D uShadow;
uniform int uKind;
uniform float uTime, uHighlight, uShadows, uDay, uStorm;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.0), f.x), f.y);
}
float cracks(vec2 x) {
    vec2 n = floor(x), f = fract(x); float nearest = 8.0, second = 8.0;
    for (int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
        vec2 offset=vec2(float(i),float(j)), r=offset+hash2(n+offset)-f;
        float distance2=dot(r,r);
        if(distance2<nearest) { second=nearest; nearest=distance2; } else second=min(second,distance2);
    }
    return 1.0-smoothstep(.005,.05,second-nearest);
}
float shadow(vec3 normal) {
    if(uShadows<.5) return 1.0;
    vec3 p=vShadow.xyz/vShadow.w*.5+.5;
    if(p.x<.003||p.x>.997||p.y<.003||p.y>.997||p.z>1.0||p.z<0.0) return 1.0;
    float total=0.0, bias=max(.00055,.0013*(1.0-dot(normal,normalize(vec3(-.55,.82,-.39)))));
    vec2 texel=1.0/vec2(textureSize(uShadow,0));
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
        total+=p.z-bias<texture(uShadow,p.xy+vec2(float(i),float(j))*texel).r?1.0:0.0;
    }
    return .23+.77*total/9.0;
}
void main() {
    vec3 n=normalize(vNormal); if(!gl_FrontFacing) n=-n;
    vec3 light=normalize(vec3(-.55,.82,-.39)), view=normalize(uEye-vPosition);
    float diffuse=max(dot(n,light),0.0), sh=shadow(n), distanceToEye=length(vPosition-uEye);
    vec3 albedo=vColor;
    float snowMask=smoothstep(.68,.84,min(min(vColor.r,vColor.g),vColor.b));
    float detailFade=1.0-smoothstep(10.0,45.0,distanceToEye);
    if(uKind==0 || uKind==4) {
        float drift=sin(vPosition.x*2.3+vPosition.z*1.8+noise(vPosition.xz*.6)*4.0);
        float micro=noise(vPosition.xz*32.0);
        albedo*=1.0-snowMask*(.02+.018*drift+.025*micro)*detailFade;
        float woodMask=(1.0-snowMask)*smoothstep(.02,.12,vColor.r-vColor.b);
        float grain=noise(vec2(vPosition.x*20.0+vPosition.z*17.0,vPosition.y*2.0));
        albedo*=1.0-woodMask*grain*.20*detailFade;
    }
    if(uKind==4) {
        // Triplanar-ish world projection gives bark fissures without image textures.
        float woodMask=(1.0-snowMask)*smoothstep(.025,.07,vColor.r-vColor.g);
        if(woodMask>.01 && distanceToEye<35.0) {
            vec2 uv=abs(n.x)>abs(n.z)?vPosition.zy:vPosition.xy;
            float distortion=noise(uv*vec2(18.0,2.75));
            float ridges=sin(uv.x*214.0+distortion*7.0+sin(uv.y*3.5)*.25);
            float fissures=smoothstep(.46,.90,ridges);
            float plates=noise(uv*vec2(55.0,18.5));
            float pores=noise(uv*vec2(250.0,164.0));
            float barkHeight=(1.0-fissures)*.07+plates*.025;
            albedo*=1.0-woodMask*detailFade*(fissures*.30+(1.0-plates)*.12+pores*.07);
            vec3 dx=dFdx(vPosition),dy=dFdy(vPosition);
            vec3 r1=cross(dy,n),r2=cross(n,dx);
            float det=dot(dx,r1);
            vec3 gradient=(r1*dFdx(barkHeight)+r2*dFdy(barkHeight))*sign(det)/max(abs(det),.0001);
            n=normalize(n-clamp(gradient,vec3(-.55),vec3(.55))*woodMask*detailFade*.35);
            diffuse=max(dot(n,light),0.0); sh=shadow(n);
        }
    }
    vec3 ambient=vec3(.38,.50,.64), sunlight=vec3(.73,.65,.49);
    vec3 col=albedo*(ambient+sunlight*diffuse*sh);
    if(uKind==4) {
        // Soft sky fill keeps dense needles and bark legible on the shaded side.
        float foliageMask=(1.0-snowMask)*smoothstep(.015,.06,vColor.g-vColor.r);
        col+=albedo*(.12+foliageMask*.12);
        col=pow(max(col,vec3(0.0)),vec3(.90));
    }
    col+=albedo*snowMask*pow(1.0-max(dot(n,view),0.0),3.0)*.08;
    if(uKind==1) {
        float fracture=cracks(vPosition.xz*.22), fine=cracks(vPosition.xz*.84);
        float depth=noise(vPosition.xz*.11);
        col=mix(vec3(.075,.25,.34),vec3(.18,.40,.47),depth);
        col+=fracture*vec3(.25,.34,.35)+fine*vec3(.025,.045,.05);
        float fresnel=pow(1.0-max(dot(n,view),0.0),4.0);
        vec3 reflected=reflect(-view,n);
        vec3 reflectedSky=mix(vec3(.74,.82,.84),vec3(.20,.38,.51),clamp(reflected.y,0.0,1.0));
        col=mix(col,reflectedSky,.18+fresnel*.58);
        float specular=pow(max(dot(reflect(-light,n),view),0.0),100.0);
        col+=specular*vec3(1.0,.82,.59)*.6*sh;
        float edge=length((vPosition.xz-vec2(-23.0,-25.0))/vec2(21.0,27.0));
        col=mix(col,vec3(.71,.82,.86),smoothstep(.93,1.025,edge)*.78);
        col*=.80+.20*sh;
    }
    col*=mix(vec3(.18,.27,.41),vec3(1.0),uDay)*(1.0-uStorm*.10);
    if((uKind==0 || uKind==4) && snowMask>.5) {
        vec2 cell=floor(vPosition.xz*65.0);
        float sparkle=step(.996,hash(cell))*pow(max(dot(reflect(-light,n),view),0.0),24.0);
        col+=sparkle*detailFade*sh*uDay*.22;
    }
    if(uKind==3) col=vColor*mix(vec3(.17,.25,.36),vec3(.91),uDay);
    if(uKind==2) col=vColor;
    float fd=length(vPosition-uFire.xyz), td=length(vPosition-uTorch.xyz);
    col+=vec3(1.0,.40,.09)*uFire.w/(1.0+fd*fd*.56)*max(.2,dot(n,normalize(uFire.xyz-vPosition)));
    col+=vec3(1.0,.55,.19)*uTorch.w/(1.0+td*td*.58)*max(.24,dot(n,normalize(uTorch.xyz-vPosition)));
    col+=uHighlight*vec3(.21,.14,.06);
    float fog=1.0-exp(-pow(distanceToEye/mix(230.0,38.0,uStorm),1.55));
    float groundMist=exp(-max(vPosition.y,0.0)*.11)*(1.0-exp(-distanceToEye*.004))*.18;
    col=mix(col,uFogColor,clamp(fog+groundMist*(1.0-uStorm),0.0,.98));
    // Gentle highlight compression, not a physically based material model.
    col=col/(1.0+max(col-1.0,0.0)*.22);
    outColor=vec4(col,1.0);
}`;


