/* The K mascot: same silhouette as the original (gold rounded shell, dark face, seven crown spikes,
   two luminous eyes, violet core, gold hands and boots) with finer construction and a nervous system:
   springs for weight and follow-through, and shader eyes that can blink, squint, smile and widen. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { raw } from './gfx.js';
import { clamp } from './util.js';

const EYE_VERT = `varying vec2 vP; void main(){ vP=(uv-.5)*vec2(84.,52.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const EYE_FRAG = `
uniform vec3 uColor; uniform float uOpen,uSquint,uHappy,uSide,uPower; varying vec2 vP;
void main(){
  float open=max(uOpen,.04);
  vec2 r=vec2(16.5,9.*open);
  float d=(length(vP/r)-1.)*min(r.x,r.y);
  float lid=vP.y-(r.y*(1.-uSquint*1.1)+vP.x*uSide*uSquint*.42);
  d=max(d,lid);
  float arc=abs(length(vP-vec2(0.,-9.))-15.5)-2.6; arc=max(arc,-vP.y-1.);
  d=mix(d,arc,uHappy);
  float core=1.-smoothstep(-.8,.8,d);
  float halo=exp(-max(d,0.)/6.5)*.42*(.35+.65*min(open,1.));
  vec3 c=mix(uColor,vec3(1.),core*.45*(1.-smoothstep(0.,7.,length(vP*vec2(.6,1.4)))));
  gl_FragColor=vec4(c,(core+halo*(1.-core))*uPower);
}`;

class Spring {
  constructor(k, d) { this.k = k; this.d = d; this.x = 0; this.v = 0; }
  step(target, dt) { this.v += ((target - this.x) * this.k - this.v * this.d) * dt; this.x += this.v * dt; return this.x; }
  reset() { this.x = 0; this.v = 0; }
}

export function createCharacter(L) {
  const gold = L.add(new T.MeshPhysicalMaterial({ color: 0xe0a63c, metalness: 1, roughness: 0.27, clearcoat: 0.6, clearcoatRoughness: 0.25, emissive: 0x1a0f00 }));
  const goldSoft = L.add(new T.MeshStandardMaterial({ color: 0x9c742c, metalness: 1, roughness: 0.46 }));
  const obsidian = L.add(new T.MeshPhysicalMaterial({ color: 0x1d1140, metalness: 0.65, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0x05020b }));
  const visor = L.add(new T.MeshPhysicalMaterial({ color: 0x05030d, metalness: 0.2, roughness: 0.06, clearcoat: 1, envMapIntensity: 0.7 }));
  const core = L.add(new T.MeshStandardMaterial({ color: 0x8b5cf6, metalness: 0.3, roughness: 0.15, emissive: 0x6a32e0, emissiveIntensity: 0.9, flatShading: true }));
  const geo = (g) => L.add(g);
  const rbox = (w, h, d, r, seg = 4) => geo(new RoundedBoxGeometry(w, h, d, seg, r));
  const sphere = geo(new T.SphereGeometry(10, 20, 14));
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };

  const root = new T.Group(), body = new T.Group(), head = new T.Group(), skull = new T.Group(), crown = new T.Group();
  root.add(body, head); head.add(skull); skull.add(crown);

  /* head */
  add(skull, rbox(132, 112, 40, 19, 5), gold);
  add(skull, rbox(116, 96, 56, 24, 6), obsidian);
  add(skull, rbox(98, 66, 8, 4), visor, 0, 0, 27);
  const rim = geo(new T.TorusGeometry(19, 2.2, 8, 36));
  const disc = geo(new T.CylinderGeometry(15, 17, 9, 32));
  [-1, 1].forEach((s) => {                                   /* ear hubs */
    add(skull, disc, obsidian, s * 68, -2, -2).rotation.z = Math.PI / 2;
    add(skull, rim, gold, s * 73, -2, -2).rotation.y = Math.PI / 2;
    add(skull, geo(new T.SphereGeometry(5, 14, 10)), core, s * 73, -2, -2);
  });
  add(skull, rbox(34, 3.4, 3, 1.5), goldSoft, 0, -41, 27.5);  /* chin seam */
  add(skull, rbox(3, 12, 3, 1.4), goldSoft, 0, 42, 27.5);     /* brow seam */
  const spikes = [90, 52, 128, 18, 162, -18, 198].map((a) => {
    const r = a * Math.PI / 180, len = a === 90 ? 50 : 38, pivot = new T.Group();
    pivot.position.set(Math.cos(r) * 63, Math.sin(r) * 55, -8); pivot.rotation.z = r - Math.PI / 2;
    const cone = geo(new T.ConeGeometry(11, len, 4, 1)); cone.translate(0, len / 2 - 5, 0);
    add(pivot, cone, gold); add(pivot, geo(new T.TorusGeometry(8.6, 1.5, 6, 4)), goldSoft, 0, 0, 0).rotation.x = Math.PI / 2;
    crown.add(pivot); pivot.userData.base = pivot.rotation.z; return pivot;
  });
  const eyeGeo = geo(new T.PlaneGeometry(84, 52));
  const eyeColor = raw(0xffffff);
  const eyes = [-1, 1].map((side) => {
    const m = L.add(new T.ShaderMaterial({ vertexShader: EYE_VERT, fragmentShader: EYE_FRAG, transparent: true, depthWrite: false,
      blending: T.AdditiveBlending, uniforms: { uColor: { value: eyeColor }, uOpen: { value: 1 }, uSquint: { value: 0 }, uHappy: { value: 0 }, uSide: { value: side }, uPower: { value: 1 } } }));
    const o = add(head, eyeGeo, m, side * 25, 0, 33); o.renderOrder = 3; return o;
  });

  /* body */
  const torso = new T.Group(); body.add(torso);
  add(torso, rbox(64, 54, 42, 17, 5), obsidian, 0, 2);
  add(torso, rbox(72, 11, 46, 5), gold, 0, -20);
  add(torso, geo(new T.TorusGeometry(17, 2.6, 8, 40)), gold, 0, 7, 21.5);
  const gem = add(torso, geo(new T.OctahedronGeometry(9.5)), core, 0, 7, 23);
  add(torso, geo(new T.CylinderGeometry(19, 23, 9, 32)), goldSoft, 0, 31, 0);
  const seg = geo(new T.CylinderGeometry(7, 8, 1, 18)), cuff = geo(new T.TorusGeometry(8.4, 2, 8, 24));
  function limb(x, y, len, foot) {
    const g = new T.Group(); g.position.set(x, y, 0);
    add(g, sphere, gold);
    add(g, seg, obsidian, 0, -len / 2).scale.y = len;
    add(g, cuff, gold, 0, -len * 0.55).rotation.x = Math.PI / 2;
    if (foot) { add(g, rbox(28, 17, 40, 7.5), gold, 0, -len, 7); add(g, rbox(29, 4, 41, 1.8), obsidian, 0, -len - 7, 7); }
    else {
      add(g, sphere, gold, 0, -len).scale.setScalar(1.15);
      add(g, sphere, gold, x < 0 ? 8 : -8, -len + 2, 5).scale.setScalar(0.5);
    }
    body.add(g); return g;
  }
  const arms = [limb(-42, 16, 34), limb(42, 16, 34)];
  const legs = [limb(-18, -26, 41, true), limb(18, -26, 41, true)];

  const sw = new Spring(90, 9), bob = new Spring(160, 11), rx = new Spring(110, 15), ry = new Spring(110, 15), rz = new Spring(90, 12);
  const gx = new Spring(260, 26), gy = new Spring(260, 26);
  let px = null, py = 0;

  return {
    root, head, body,
    /** pose: see timeline.createState().char ; W,H viewport ; calm = reduced motion */
    apply(c, W, H, dt, time, calm) {
      root.visible = c.see; if (!c.see) { px = null; return; }
      const solid = c.full;
      body.visible = solid; skull.visible = solid;
      const s = Math.max(c.s, 0.001);
      root.position.set(c.x - W / 2, H / 2 - c.y, 0); root.scale.setScalar(s);
      let vx = 0, vy = 0;
      if (px !== null && dt > 0 && !calm) { vx = clamp((c.x - px) / dt / s, -600, 600); vy = clamp((c.y - py) / dt / s, -600, 600); }
      px = c.x; py = c.y;
      const d = Math.min(dt, 1 / 30) || 0;
      const sway = calm ? 0 : sw.step(-vx * 0.0007, d);
      const squash = calm ? 0 : bob.step(c.squash + clamp(vy * 0.0004, -0.2, 0.2), d);
      const breathe = calm ? 0 : Math.sin(time * 2.1);
      body.scale.set(1 + squash * 0.07, 1 - squash * 0.1, 1 + squash * 0.07);
      body.position.y = -squash * 7;
      body.rotation.z = c.rz + sway * 0.35 + c.lean;
      head.position.set(-Math.sin(c.lean) * 78, 78 + breathe * 1.3 - squash * 14, 0);
      head.rotation.set(rx.step(c.rx, d || 0), ry.step(c.ry, d || 0), rz.step(c.rz + sway * 0.5 + c.lean, d || 0));
      if (calm || !d) head.rotation.set(c.rx, c.ry, c.rz);
      torso.scale.setScalar(1 + breathe * 0.007);
      gem.rotation.y = calm ? 0.4 : time * 0.9;
      core.emissiveIntensity = 0.75 + breathe * 0.25;
      spikes.forEach((p, i) => { p.rotation.z = p.userData.base + sway * (0.5 + (i % 3) * 0.25) + (calm ? 0 : Math.sin(time * 2.1 - i * 0.7) * 0.012) + squash * (Math.cos(p.userData.base) < 0 ? 0 : 0.1) * Math.sign(p.userData.base); });
      const swing = Math.sin(c.walk);
      arms[0].rotation.set(c.walk ? -swing * 0.5 : 0, 0, c.armL - 0.07 - breathe * 0.025 - sway * 0.6);
      arms[1].rotation.set(c.walk ? swing * 0.5 : 0, 0, c.armR + 0.07 + breathe * 0.025 - sway * 0.6);
      legs[0].rotation.x = c.walk ? swing * 0.55 : 0;
      legs[1].rotation.x = c.walk ? -swing * 0.55 : 0;
      const ex = calm || !d ? c.gazeX : gx.step(c.gazeX, d), ey = calm || !d ? c.gazeY : gy.step(c.gazeY, d);
      eyeColor.setHex(0xffffff, T.LinearSRGBColorSpace);
      if (c.red > 0) eyeColor.lerp(RED, c.red);
      eyes.forEach((o, i) => {
        o.position.set((i ? 25 : -25) + ex * 6, -ey * 4.5, 33);
        o.rotation.y = head.rotation.y * 0.0;
        const u = o.material.uniforms; u.uOpen.value = c.open; u.uSquint.value = c.squint; u.uHappy.value = c.happy;
      });
    },
    reset() { px = null; [sw, bob, rx, ry, rz, gx, gy].forEach((s) => s.reset()); },
  };
}
const RED = raw(0xff2a4d);
