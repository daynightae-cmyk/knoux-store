/* The golden bag. Gold frame, obsidian panels, stitched inlay, corner guards, four retracting bolts,
   a rotating K seal (the lock), a hinged lid, violet interior - and, inside it, a storm. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { raw, canvasTexture } from './gfx.js';
import { createRibbon } from './effects.js';
import { rand } from './util.js';

const STORM_VERT = `
attribute vec4 aSeed; uniform float uTime,uAmt,uDpr,uScale; varying float vA; varying float vGold;
void main(){
  float life=fract(aSeed.x+uTime*(.18+aSeed.y*.22));
  float ang=aSeed.z*6.2831+uTime*(3.2-life*1.6)+life*5.;
  float rad=(6.+life*life*74.*aSeed.w)*uAmt;
  vec3 p=vec3(cos(ang)*rad, life*118.*uAmt, sin(ang)*rad*.45);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=(1.6+aSeed.w*3.)*uDpr*uScale*(1.-life*.5);
  vA=uAmt*sin(life*3.14159)*(.25+.6*life); vGold=step(.86,aSeed.y);
}`;
const DOT_FRAG = `varying float vA; varying float vGold;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d)*vA;
 gl_FragColor=vec4(mix(vec3(.68,.52,1.),vec3(1.,.78,.36),vGold),a); }`;

export function createBag(L, glowTex, gold, obsidian, fonts, stormCount) {
  const geo = (g) => L.add(g);
  const rbox = (w, h, d, r) => geo(new RoundedBoxGeometry(w, h, d, 4, r));
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const root = new T.Group();
  const interior = L.add(new T.MeshBasicMaterial({ color: 0x000000 }));
  const inkDark = raw(0x07030f), inkLit = raw(0x6b3fd9);

  add(root, rbox(112, 72, 22, 9), gold);
  add(root, rbox(102, 62, 36, 8), obsidian);
  add(root, rbox(92, 2, 26, 0.9), interior, 0, 30.6, 0);
  const inlay = new T.CurvePath(); const W2 = 46, H2 = 26;
  [[-W2, -H2, W2, -H2], [W2, -H2, W2, H2], [W2, H2, -W2, H2], [-W2, H2, -W2, -H2]].forEach(([a, b, c, d]) =>
    inlay.add(new T.LineCurve3(new T.Vector3(a, b, 18.4), new T.Vector3(c, d, 18.4))));
  add(root, geo(new T.TubeGeometry(inlay, 160, 0.55, 5, false)), gold);
  const rivet = geo(new T.SphereGeometry(2.3, 10, 8)), corner = rbox(17, 17, 39, 5);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y]) => {
    add(root, corner, gold, x * 47, y * 28, 0);
    add(root, rivet, gold, x * 47, y * 28, 20.2);
  });
  /* four bolts that slide out of the lid seam before it opens */
  const bolt = rbox(13, 7, 6, 2);
  const bolts = [-36, -19, 19, 36].map((x) => add(root, bolt, gold, x, 33, 18));

  /* the K seal */
  const seal = new T.Group(); seal.position.set(0, 7, 20); root.add(seal);
  add(seal, geo(new T.CylinderGeometry(21, 22, 6, 48)), gold).rotation.x = Math.PI / 2;
  add(seal, geo(new T.CylinderGeometry(17.5, 17.5, 7, 48)), obsidian).rotation.x = Math.PI / 2;
  const tick = rbox(1.6, 4, 2, 0.6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, o = add(seal, tick, gold, Math.sin(a) * 19.6, Math.cos(a) * 19.6, 3.4); o.rotation.z = -a; if (i % 4 === 0) o.scale.set(1.7, 1.4, 1); }
  const kTex = canvasTexture(L, 128, 128, (g) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 92px ${fonts.latin}`; g.fillText('K', 64, 68); });
  const kMat = L.add(new T.MeshBasicMaterial({ map: kTex, transparent: true, color: 0xd9a94a, toneMapped: false }));
  const kFace = add(seal, geo(new T.PlaneGeometry(27, 27)), kMat, 0, 0, 3.8);
  const wordTex = canvasTexture(L, 256, 64, (g) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = `500 40px ${fonts.arabic}`; g.fillText('استجابة', 128, 34); });
  const wordMat = L.add(new T.MeshBasicMaterial({ map: wordTex, transparent: true, opacity: 0, toneMapped: false }));
  add(root, geo(new T.PlaneGeometry(56, 14)), wordMat, 0, -21, 18.8);

  /* lid + handle */
  const lid = new T.Group(); lid.position.set(0, 37, -18); root.add(lid);
  add(lid, rbox(112, 11, 40, 4.5), gold, 0, 0, 18);
  add(lid, rbox(94, 3, 30, 1.4), obsidian, 0, 5.4, 18);
  /* underside of the lid: seen when it swings open */
  add(lid, rbox(96, 3, 30, 1.4), obsidian, 0, -5.6, 18);
  [-11, 11].forEach((z) => add(lid, rbox(84, 1.2, 1.4, 0.5), gold, 0, -7.2, 18 + z));
  add(lid, geo(new T.TorusGeometry(7, 1.1, 8, 32)), gold, 0, -7.2, 18).rotation.x = Math.PI / 2;
  add(lid, geo(new T.TorusGeometry(19, 4, 12, 32, Math.PI)), gold, 0, 6, 18);
  [-19, 19].forEach((x) => add(lid, rbox(10, 6, 10, 2), gold, x, 7, 18));

  const addMat = (o) => L.add(new T.MeshBasicMaterial({ color: 0xb48cff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, ...o }));
  const seamMat = addMat({}), glowMat = L.add(new T.SpriteMaterial({ map: glowTex, color: 0x8b5cf6, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
  add(root, geo(new T.PlaneGeometry(98, 2.6)), seamMat, 0, 32.2, 19.6);
  const halo = new T.Sprite(glowMat); halo.position.set(0, 34, 24); halo.scale.set(220, 110, 1); root.add(halo);
  /* light column when open */
  const beamTex = canvasTexture(L, 64, 128, (g) => {
    const v = g.createLinearGradient(0, 128, 0, 0); v.addColorStop(0, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = v; g.filter = 'blur(5px)'; g.beginPath(); g.moveTo(20, 128); g.lineTo(44, 128); g.lineTo(60, 6); g.lineTo(4, 6); g.fill();
  });
  const beamMat = addMat({ map: beamTex, color: 0x8b5cf6 });
  add(root, geo(new T.PlaneGeometry(130, 170)), beamMat, 0, 116, -4);

  const sg = geo(new T.BufferGeometry()), seed = new Float32Array(stormCount * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = rand(i + 5);
  sg.setAttribute('position', new T.BufferAttribute(new Float32Array(stormCount * 3), 3));
  sg.setAttribute('aSeed', new T.BufferAttribute(seed, 4));
  const stormMat = L.add(new T.ShaderMaterial({ vertexShader: STORM_VERT, fragmentShader: DOT_FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAmt: { value: 0 }, uDpr: { value: 1 }, uScale: { value: 1 } } }));
  const storm = new T.Points(sg, stormMat); storm.position.set(0, 30, 6); storm.frustumCulled = false; root.add(storm);

  /* a miniature lightning storm living above the open bag */
  const arcs = createRibbon(L, 40, 0xffffff, 0x8b5cf6); arcs.mesh.position.z = 24; root.add(arcs.mesh);

  const light = new T.PointLight(0x9b6cff, 0, 900, 0);
  light.position.set(0, 46, 110); root.add(light);

  return {
    root,
    apply(b, W, H, time, dpr) {
      root.visible = b.see; if (!b.see) return;
      root.position.set(b.x - W / 2, H / 2 - b.y, 0); root.scale.setScalar(Math.max(b.s, 0.001)); root.rotation.set(0.34 * b.lid, 0, b.rz);
      bolts.forEach((o, i) => { o.position.x = [-36, -19, 19, 36][i] + (i < 2 ? -1 : 1) * b.bolts * 9; o.position.y = 33 - b.bolts * 3.5; });
      seal.rotation.z = -b.seal * Math.PI * 2 / 3;
      kFace.rotation.z = -seal.rotation.z;               /* the K stays upright while the lock turns */
      kMat.color.setHex(0xd9a94a).lerp(WHITE, b.face);
      wordMat.opacity = b.face;
      lid.rotation.x = -1.95 * b.lid;
      seal.visible = true;
      interior.color.copy(inkDark).lerp(inkLit, b.lid);
      seamMat.opacity = b.leak; glowMat.opacity = b.leak * (0.5 - 0.3 * Math.min(1, b.lid));
      beamMat.opacity = b.lid > 0 ? b.storm * 0.55 : 0;
      storm.visible = b.storm > 0.001;
      const u = stormMat.uniforms; u.uTime.value = time; u.uAmt.value = b.storm; u.uDpr.value = dpr; u.uScale.value = b.s;
      light.intensity = b.leak * 0.8 + b.storm * 0.5;
      arcs.mesh.visible = b.storm > 0.3;
      if (arcs.mesh.visible) {
        const n = Math.floor(time * 16);
        arcs.begin();
        for (let j = 0; j < 3; j++) {
          let x = (j - 1) * 14, y = 32;
          for (let i = 1; i <= 9; i++) {
            const nx = (j - 1) * (14 + i * 6) + (rand(n * 3 + j * 17 + i) - 0.5) * 22, ny = 32 + i * (8 + rand(n + j) * 4);
            arcs.seg(x, y, nx, ny, 0, 5 * (1 - i / 12), 5 * (1 - i / 12), 0, 0, rand(n + j * 5) > 0.35 ? 1 : 0);
            x = nx; y = ny;
          }
        }
        arcs.end(); arcs.u.uAlpha.value = b.storm;
      }
    },
  };
}
const WHITE = new T.Color(0xffffff);
