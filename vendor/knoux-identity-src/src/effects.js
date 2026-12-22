/* Atmosphere: volumetric backdrop (low resolution), wet floor, living lightning, dust,
   and the K signature (three lightning strokes -> ring -> glyph -> particles -> wordmark). */
import * as T from 'three';
import { raw, canvasTexture } from './gfx.js';
import { rand, mix, clamp, ease } from './util.js';

const FULL_VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const FOG_FRAG = `
precision highp float; varying vec2 vUv;
uniform float uTime,uLit,uFlash,uSignal,uEnergy,uRed,uAspect; uniform vec2 uFlashPos;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*n(p); p=p*2.03+17.1; a*=.5; } return s; }
void main(){
  vec2 uv=vUv; uv.y=1.-uv.y;                               /* screen space, y down */
  vec2 p=vec2((uv.x-.5)*uAspect,uv.y-.5);
  vec3 col=vec3(.006,.003,.014);
  float far=fbm(p*2.1+vec2(uTime*.018,0.));
  float near=fbm(p*3.6+vec2(-uTime*.05,uTime*.012)+far);
  float ground=smoothstep(.45,1.,uv.y);
  col+=vec3(.10,.05,.22)*far*far*(.25+uLit*.5+uEnergy*.35);
  col+=vec3(.16,.09,.34)*near*near*ground*(.3+uLit*.6);
  float src=exp(-dot(p*vec2(1.,1.35),p*vec2(1.,1.35))*7.);    /* the source drawing closer */
  col+=vec3(.20,.10,.46)*src*uEnergy*(.45+.55*near);
  vec2 fp=vec2((uFlashPos.x-.5)*uAspect,uFlashPos.y-.5);
  float fd=length(p-fp);
  col+=vec3(.42,.30,.78)*uFlash*(exp(-fd*3.2)*.7+near*near*.55*exp(-fd*.9));
  for(int i=0;i<6;i++){                                       /* distant signals */
    float fi=float(i);
    vec2 sp=vec2((h(vec2(fi,1.))-.5)*uAspect*.9,(h(vec2(fi,2.))-.62)*.6);
    float pulse=pow(max(0.,sin(uTime*(1.1+h(vec2(fi,3.)))+fi*2.3)),12.);
    float d=length(p-sp);
    col+=mix(vec3(.55,.40,1.),vec3(1.,.74,.3),step(4.5,fi))*uSignal*pulse*(exp(-d*260.)+exp(-d*22.)*.12*(.4+near));
  }
  col=mix(col,col*vec3(1.7,.35,.55)+vec3(.035,0.,.008),uRed);
  col+=(h(gl_FragCoord.xy+fract(uTime))-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;
const COMP_FRAG = `
varying vec2 vUv; uniform sampler2D uMap; uniform float uDark,uPortal,uTime; uniform vec2 uRes,uCenter;
void main(){
  vec3 c=texture2D(uMap,vUv).rgb;
  vec2 px=vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y);
  float a=uDark>0.?1.:0., ring=0.;
  if(uPortal>0.){                                             /* the K ring opens into the platform */
    float R=pow(uPortal,1.6)*length(uRes)*1.08;
    vec2 q=px-uCenter; float d=length(q);
    float wob=sin(atan(q.y,q.x)*9.+uTime*7.)*3.*(1.-uPortal);
    a*=smoothstep(R-70.,R+4.,d+wob);
    a*=1.-smoothstep(.78,1.,uPortal);
    ring=exp(-abs(d+wob-R)/5.)*(1.-smoothstep(.55,1.,uPortal))*min(1.,uPortal*9.);
  }
  vec3 rc=mix(vec3(.62,.45,1.),vec3(1.,.78,.38),.45);
  gl_FragColor=vec4(c*a+rc*ring*.85,max(a,ring*.85));
}`;
const FLOOR_VERT = `varying vec2 vP; uniform vec2 uRes; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=vec2(w.x+uRes.x*.5,uRes.y*.5-w.y); gl_Position=projectionMatrix*viewMatrix*w; }`;
const FLOOR_FRAG = `
precision highp float; varying vec2 vP; uniform float uTime,uAmt,uFlash,uScale,uEye,uRed; uniform vec2 uRes; uniform float uY,uX,uBoltX,uBagX,uLeak; uniform vec3 uRip[3];
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  float dy=vP.y-uY; float s=uScale;
  if(dy<-30.*s) discard;
  float depth=max(dy,0.)/max(uRes.y-uY,1.);
  float wave=n(vec2(vP.x/(46.*s),dy/(5.*s)-uTime*.7))-.5;
  float x=vP.x+wave*16.*s*(.3+depth);
  float fade=smoothstep(-30.*s,8.*s,dy)*(1.-smoothstep(.45,1.,depth));
  float pool=exp(-pow((x-uRes.x*.5)/(uRes.x*.34),2.)-pow((dy-24.*s)/(70.*s),2.));
  vec3 c=vec3(.30,.19,.62)*pool*uAmt*(.45+.55*n(vec2(x/(90.*s),dy/(9.*s))));
  for(int i=0;i<3;i++){                                  /* eyes and bolt reflected in wet stone */
    float ex=i==0?uX-25.*s:i==1?uX+25.*s:uBoltX;
    float wdt=i==2?26.*s:7.*s; float amp=i==2?uFlash*.8:uEye;
    c+=(i==2?vec3(.62,.48,1.):mix(vec3(.8,.7,1.),vec3(1.,.2,.3),uRed))*exp(-pow((x-ex)/wdt,2.))*amp*exp(-depth*3.)*step(0.,dy)*(.55+.45*wave);
  }
  c+=vec3(.55,.34,1.)*exp(-pow((x-uBagX)/(52.*s),2.)-pow(dy/(34.*s),2.))*uLeak*.6;
  for(int i=0;i<3;i++){                                  /* each spark leaves a ring, closer than the last */
    float age=uRip[i].z; if(age<0.||age>2.4) continue;
    vec2 q=vec2(vP.x-uRip[i].x,(vP.y-uRip[i].y)*3.6);
    float r=length(q), R=age*190.*s;
    c+=mix(vec3(.55,.38,1.),vec3(1.,.76,.36),.35)*exp(-abs(r-R)/(2.6*s))*pow(1.-age/2.4,2.)*.8;
  }
  gl_FragColor=vec4(c*fade,1.);
}`;

/* ---------- ribbons: thick anti-aliased polylines with pre-allocated buffers ---------- */
const RIB_VERT = `attribute float aU,aV,aW; varying float vU,vV,vW; void main(){ vU=aU; vV=aV; vW=aW; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const RIB_FRAG = `varying float vU,vV,vW; uniform vec3 uCore,uHalo; uniform float uAlpha,uProg;
void main(){
  float show=1.-smoothstep(uProg-.012,uProg+.012,vU); if(uProg>=1.)show=1.;
  float v=abs(vV); float core=1.-smoothstep(.10,.20,v); float halo=pow(max(0.,1.-v),2.6)*.6;
  float head=uProg<1.?exp(-abs(uProg-vU)*26.):0.;
  vec3 c=uHalo*halo+uCore*core+vec3(1.)*head*(core+halo);
  gl_FragColor=vec4(c,(core+halo)*show*uAlpha*vW);
}`;
export function createRibbon(L, maxSeg, core = 0xf4eeff, halo = 0x8b5cf6) {
  const g = L.add(new T.BufferGeometry());
  const pos = new Float32Array(maxSeg * 4 * 3), u = new Float32Array(maxSeg * 4), v = new Float32Array(maxSeg * 4), w = new Float32Array(maxSeg * 4);
  const idx = new Uint16Array(maxSeg * 6);
  for (let i = 0; i < maxSeg; i++) { const a = i * 4; idx.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], i * 6); v.set([-1, 1, -1, 1], a); }
  const attr = (arr, n) => new T.BufferAttribute(arr, n).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', attr(pos, 3)); g.setAttribute('aU', attr(u, 1)); g.setAttribute('aV', attr(v, 1)); g.setAttribute('aW', attr(w, 1));
  g.setIndex(new T.BufferAttribute(idx, 1));
  const m = L.add(new T.ShaderMaterial({ vertexShader: RIB_VERT, fragmentShader: RIB_FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { uCore: { value: raw(core) }, uHalo: { value: raw(halo) }, uAlpha: { value: 0 }, uProg: { value: 1 } } }));
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5;
  let n = 0;
  return {
    mesh, u: m.uniforms,
    begin() { n = 0; },
    /* world-space segment */
    seg(x0, y0, x1, y1, z, w0, w1, u0, u1, a = 1) {
      if (n >= maxSeg) return;
      let dx = x1 - x0, dy = y1 - y0; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const e = w0 * 0.12, b = n * 4;
      x0 -= dx * e; y0 -= dy * e; x1 += dx * e; y1 += dy * e;
      pos.set([x0 - dy * w0, y0 + dx * w0, z, x0 + dy * w0, y0 - dx * w0, z, x1 - dy * w1, y1 + dx * w1, z, x1 + dy * w1, y1 - dx * w1, z], b * 3);
      u[b] = u[b + 1] = u0; u[b + 2] = u[b + 3] = u1; w[b] = w[b + 1] = w[b + 2] = w[b + 3] = a; n++;
    },
    end() { g.setDrawRange(0, n * 6); for (const k in g.attributes) g.attributes[k].needsUpdate = true; },
  };
}

const PTS_VERT = `
attribute vec4 aSeed; attribute vec2 aFrom,aTo;
uniform float uTime,uProg,uDpr,uMode,uAlpha,uFlash; uniform vec2 uRes,uPointer;
varying float vA; varying float vGold;
void main(){
  vec2 p; float size, a;
  if(uMode<.5){                                  /* living dust: drifts, gathers light, shies from the pointer */
    float depth=aSeed.z;
    p=vec2(fract(aSeed.x+sin(uTime*.07+aSeed.w*6.)*.03+uTime*.004*(depth-.5)),fract(aSeed.y-uTime*(.004+.012*depth)))*uRes;
    vec2 d=p-uPointer; float l=length(d); p+=d/max(l,1.)*max(0.,110.-l)*.45*depth;
    float twinkle=.5+.5*sin(uTime*(.6+aSeed.w*2.)+aSeed.x*40.);
    size=.8+depth*depth*3.4; a=(.10+.34*twinkle*depth)+uFlash*.55*depth+max(0.,1.-l/170.)*.3;
  } else {                                       /* signature: K sigil -> wordmark */
    float t=clamp((uProg-aSeed.x*.34)/.66,0.,1.); float e=t*t*(3.-2.*t);
    p=mix(aFrom,aTo,e);
    float sw=sin(e*3.14159);
    p+=vec2(cos(aSeed.y*6.28+e*5.),sin(aSeed.y*6.28+e*5.))*sw*(18.+aSeed.z*86.);
    size=1.4+aSeed.z*2.2+sw*1.6; a=smoothstep(0.,.06,uProg)*(.55+.45*aSeed.w);
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x-uRes.x*.5,uRes.y*.5-p.y,0.,1.);
  gl_PointSize=size*uDpr; vA=a*uAlpha; vGold=step(.84,aSeed.w);
}`;
const PTS_FRAG = `varying float vA; varying float vGold; void main(){ float d=length(gl_PointCoord-.5);
 gl_FragColor=vec4(mix(vec3(.72,.60,1.),vec3(1.,.77,.36),vGold),smoothstep(.5,.08,d)*vA); }`;

function createPoints(L, count, mode) {
  const g = L.add(new T.BufferGeometry()), seed = new Float32Array(count * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = rand(i * 1.37 + mode * 11);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('aSeed', new T.BufferAttribute(seed, 4));
  g.setAttribute('aFrom', new T.BufferAttribute(new Float32Array(count * 2), 2));
  g.setAttribute('aTo', new T.BufferAttribute(new Float32Array(count * 2), 2));
  const m = L.add(new T.ShaderMaterial({ vertexShader: PTS_VERT, fragmentShader: PTS_FRAG, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uProg: { value: 0 }, uDpr: { value: 1 }, uMode: { value: mode }, uAlpha: { value: 0 }, uFlash: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uPointer: { value: new T.Vector2(-999, -999) } } }));
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6;
  return { pts, u: m.uniforms, g, count };
}

/* K skeleton inside the glyph's bounding box (x,y in 0..1, y down): stem, arm, leg */
const STROKES = [[0.13, 0, 0.13, 1], [0.86, 0, 0.19, 0.63], [0.45, 0.42, 0.86, 1]];

export function createEffects(L, quality, fonts) {
  const background = new T.Group(), foreground = new T.Group();
  const quad = L.add(new T.PlaneGeometry(2, 2));
  /* fog at low resolution, composited full screen */
  const fogCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fogScene = new T.Scene();
  const fogMat = L.add(new T.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: FOG_FRAG, defines: { OCT: quality.octaves },
    uniforms: { uTime: { value: 0 }, uLit: { value: 0 }, uFlash: { value: 0 }, uSignal: { value: 0 }, uEnergy: { value: 0 }, uRed: { value: 0 }, uAspect: { value: 1 }, uFlashPos: { value: new T.Vector2(0.5, 0.3) } } }));
  fogScene.add(new T.Mesh(quad, fogMat));
  const rt = L.add(new T.WebGLRenderTarget(4, 4, { depthBuffer: false }));
  const compMat = L.add(new T.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: COMP_FRAG, depthTest: false, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { uMap: { value: rt.texture }, uDark: { value: 1 }, uPortal: { value: 0 }, uTime: { value: 0 }, uRes: { value: new T.Vector2() }, uCenter: { value: new T.Vector2() } } }));
  const comp = new T.Mesh(quad, compMat); comp.frustumCulled = false; comp.renderOrder = -10; background.add(comp);

  const floorMat = L.add(new T.ShaderMaterial({ vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    uniforms: { uTime: { value: 0 }, uAmt: { value: 0 }, uFlash: { value: 0 }, uScale: { value: 1 }, uEye: { value: 0 }, uRed: { value: 0 }, uRes: { value: new T.Vector2() }, uY: { value: 0 }, uX: { value: 0 }, uBoltX: { value: 0 }, uBagX: { value: 0 }, uLeak: { value: 0 }, uRip: { value: [new T.Vector3(0, 0, -1), new T.Vector3(0, 0, -1), new T.Vector3(0, 0, -1)] } } }));
  const floor = new T.Mesh(L.add(new T.PlaneGeometry(1, 1)), floorMat); floor.renderOrder = -5; floor.frustumCulled = false; background.add(floor);

  const bolt = createRibbon(L, 96); foreground.add(bolt.mesh);
  const dust = createPoints(L, quality.dust, 0), sign = createPoints(L, quality.sign, 1);
  foreground.add(dust.pts, sign.pts);

  /* signature: ring, three strokes, glyph */
  const sigil = new T.Group(); foreground.add(sigil);
  const strokes = [0, 1, 2].map(() => { const r = createRibbon(L, 16, 0xfff1d0, 0x8b5cf6); sigil.add(r.mesh); return r; });
  const ring = createRibbon(L, 120, 0xf4c46a, 0x7a4a10); sigil.add(ring.mesh);
  const inner = createRibbon(L, 120, 0xb99aff, 0x4a22b0); sigil.add(inner.mesh);
  const glyphTex = canvasTexture(L, 384, 384, (g) => {
    g.font = `800 320px ${fonts.latin}`; const m = g.measureText('K');
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    g.translate(32, 32); g.scale(320 / w, 320 / h);
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fbf7ff'); gr.addColorStop(0.55, '#cbb8ff'); gr.addColorStop(1, '#8b5cf6');
    g.fillStyle = gr; g.fillText('K', m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  });
  const glyphMat = L.add(new T.MeshBasicMaterial({ map: glyphTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false }));
  const glyph = new T.Mesh(L.add(new T.PlaneGeometry(1, 1)), glyphMat); glyph.renderOrder = 4; sigil.add(glyph);

  let W = 1, H = 1, boltSeed = -1;
  const box = { x: 0, y: 0, w: 1, h: 1 };                   /* glyph box in screen px */
  const wx = (x) => x - W / 2, wy = (y) => H / 2 - y;
  function setSigilBox(cx, cy, R) { box.h = R * 1.02; box.w = box.h * 0.96; box.x = cx - box.w / 2; box.y = cy - box.h / 2; }

  function jagged(rib, x0, y0, x1, y1, z, parts, jit, width, seed, u0, u1, a) {
    let px = x0, py = y0; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    for (let i = 1; i <= parts; i++) {
      const q = i / parts, o = i < parts ? (rand(seed + i * 3.1) - 0.5) * jit + (rand(seed + i * 7.7) - 0.5) * jit * 0.4 : 0;
      const x = x0 + dx * q + nx * o, y = y0 + dy * q + ny * o;
      rib.seg(px, py, x, y, z, width, width, mix(u0, u1, (i - 1) / parts), mix(u0, u1, q), a);
      px = x; py = y;
    }
  }
  /* living lightning: recursive kinks, two branches, re-struck ~18 times a second; sits behind the mascot */
  function strike(S, camZ) {
    if (S.boltSeed === boltSeed) return; boltSeed = S.boltSeed;
    const z = -140, k = (camZ - z) / camZ;
    const tx = wx(S.boltX) * k, ty = wy(S.boltY) * k, sx = tx + (rand(boltSeed) - 0.5) * W * 0.28, sy = wy(-20) * k;
    bolt.begin();
    let px = sx, py = sy;
    const N = 9;
    for (let i = 1; i <= N; i++) {
      const q = i / N, x = i < N ? mix(sx, tx, q) + (rand(boltSeed + i) - 0.5) * 74 : tx, y = mix(sy, ty, q) + (i < N ? (rand(boltSeed + i + 40) - 0.5) * 24 : 0);
      jagged(bolt, px, py, x, y, z, 4, 26, 18 - q * 6, boltSeed * 3 + i * 13, 0, 0, 1);
      if (i === 3 || i === 6) {
        const d = i === 3 ? 1 : -1, ex = x + d * W * (0.08 + rand(boltSeed + i) * 0.1), ey = y - H * (0.08 + rand(boltSeed + i * 2) * 0.12);
        jagged(bolt, x, y, ex, ey, z, 9, 44, 8.5, boltSeed + i * 91, 0, 0, 0.6);
      }
      px = x; py = y;
    }
    bolt.end();
  }

  function drawSigil(S, time, calm) {
    const vis = S.sigilA > 0.001; sigil.visible = vis; if (!vis) return;
    const cx = S.sigilX, cy = S.sigilY, grow = 1 + S.portal * 5, R = S.sigilR * grow;
    setSigilBox(cx, cy, S.sigilR);
    const total = S.sigil;
    strokes.forEach((r, i) => {
      const p = clamp((total - i * 0.29) / 0.36), s = STROKES[i];
      const jit = (1 - ease((total - i * 0.29 - 0.2) / 0.25)) * (1 - ease((total - 0.8) / 0.18)) * S.sigilR * 0.1 * (calm ? 0 : 1);
      r.begin();
      jagged(r, wx(box.x + s[0] * box.w), wy(box.y + s[1] * box.h), wx(box.x + s[2] * box.w), wy(box.y + s[3] * box.h), 0, 14, jit, S.sigilR * 0.24, i * 31 + Math.floor(time * 18), 0, 1, 1);
      r.end(); r.u.uProg.value = p; r.u.uAlpha.value = p > 0 ? S.sigilA * (1 - ease((total - 0.86) / 0.14)) : 0;
    });
    const circle = (r, rad, w, turns) => {
      r.begin();
      for (let i = 0; i < 120; i++) {
        const a0 = -Math.PI / 2 + i / 120 * Math.PI * 2 * turns, a1 = -Math.PI / 2 + (i + 1) / 120 * Math.PI * 2 * turns;
        r.seg(wx(cx) + Math.cos(a0) * rad, wy(cy) - Math.sin(a0) * rad, wx(cx) + Math.cos(a1) * rad, wy(cy) - Math.sin(a1) * rad, 0, w, w, i / 120, (i + 1) / 120);
      }
      r.end();
    };
    circle(ring, R, S.sigilR * 0.06, 1); circle(inner, R * 0.9, S.sigilR * 0.035, -1);
    ring.u.uProg.value = ease((total - 0.35) / 0.65); ring.u.uAlpha.value = total > 0.35 ? S.sigilA*Math.max(0,Math.min(1,(1-total)*8)):0;
    inner.u.uProg.value = ease((total - 0.55) / 0.45); inner.u.uAlpha.value = total > 0.55 ? S.sigilA *0 : 0;
    const gw = box.w * 384 / 320, gh = box.h * 384 / 320;
    glyph.position.set(wx(cx), wy(cy), 0); glyph.scale.set(gw, gh, 1);
    glyphMat.opacity = ease((total - 0.82) / 0.18) * S.sigilA;
  }

  return {
    background, foreground, dust, sign, bolt, floor: floorMat,
    resize(w, h, rtScale) {
      W = w; H = h; boltSeed = -1;
      rt.setSize(Math.max(2, Math.round(w * rtScale)), Math.max(2, Math.round(h * rtScale)));
      fogMat.uniforms.uAspect.value = w / h;
      compMat.uniforms.uRes.value.set(w, h); floorMat.uniforms.uRes.value.set(w, h);
      dust.u.uRes.value.set(w, h); sign.u.uRes.value.set(w, h);
      floor.scale.set(w * 1.1, h, 1); floor.position.set(0, -h * 0.5 + h * 0.02, 0);
    },
    /* targets: K strokes -> the real DOM positions of the wordmark letters */
    setSignature(S, targets) {
      setSigilBox(S.sigilX, S.sigilY, S.sigilR);
      const from = sign.g.attributes.aFrom, to = sign.g.attributes.aTo, n = targets.length / 2;
      for (let i = 0; i < sign.count; i++) {
        const s = STROKES[i % 3], q = rand(i * 2.3), j = box.w * 0.09;
        from.setXY(i, box.x + mix(s[0], s[2], q) * box.w + (rand(i + 9) - 0.5) * j, box.y + mix(s[1], s[3], q) * box.h + (rand(i + 19) - 0.5) * j);
        const k = n ? Math.floor(rand(i * 5.9 + 3) * n) : 0;
        to.setXY(i, targets[k * 2] || S.sigilX, targets[k * 2 + 1] || S.sigilY);
      }
      from.needsUpdate = to.needsUpdate = true;
    },
    update(renderer, S, v, time, dpr, camZ, calm) {
      const dark = S.dark > 0.001;
      comp.visible = dark || (S.portal > 0 && S.portal < 1);
      floor.visible = S.floor > 0.001;
      if (comp.visible) {
        const u = fogMat.uniforms;
        u.uTime.value = calm ? 3 : time; u.uLit.value = S.lit; u.uFlash.value = S.flash; u.uSignal.value = S.signal; u.uEnergy.value = S.energy; u.uRed.value = S.red;
        u.uFlashPos.value.set(S.flashX, S.flashY);
        renderer.setRenderTarget(rt); renderer.render(fogScene, fogCam); renderer.setRenderTarget(null);
        const c = compMat.uniforms; c.uDark.value = dark ? 1 : 0; c.uPortal.value = S.portal; c.uTime.value = time; c.uCenter.value.set(S.sigilX, S.sigilY);
      }
      if (S.boltA > 0.01) strike(S, camZ);
      bolt.mesh.visible = S.boltA > 0.01; bolt.u.uAlpha.value = S.boltA;
      dust.pts.visible = dark && S.chrome > 0.01; dust.u.uTime.value = time; dust.u.uDpr.value = dpr; dust.u.uFlash.value = S.flash;
      dust.u.uAlpha.value = S.chrome; dust.u.uPointer.value.set(v.px, v.py);
      sign.pts.visible = S.formA > 0.001 && S.portal === 0; sign.u.uProg.value = S.form; sign.u.uAlpha.value = S.formA; sign.u.uDpr.value = dpr; sign.u.uTime.value = time;
      drawSigil(S, time, calm);
    },
  };
}
