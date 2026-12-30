'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { readKnouxColor } from '@/lib/knoux-runtime-colors';
import type { WorldSceneProps } from '@/components/worlds/WorldStage';
import { SOCKET_ANGLES, pourState } from './pour';

/**
 * المسبك — the living foundry behind the /products world.
 *
 * One light source, top-right: a crucible pours a molten stream into the mould
 * where the selected system is being cast. The time handle (idea → alloy →
 * release) drives the pour: the stream thickens, the pool heats, and at the
 * release end the metal cools from gold to violet. There is no infinite spin
 * and nothing moves when the visitor is not looking: WorldStage stops the
 * frame loop off-screen, and reduced motion never mounts this scene at all.
 *
 * The scene holds no facts. Every name, logo, status, link and stack icon is
 * real HTML layered over it by FoundryWorld; the canvas is decorative and
 * `aria-hidden`.
 *
 * Geometry is authored in a fixed-height orthographic frustum (10 world units
 * tall, camera centred at 0). The mould centre at y = -2.2 therefore projects
 * to exactly 72% from the top of the stage, which is where the CSS mould disc
 * sits — so the HTML emblem lands inside the 3D ring at every width.
 */

export type FoundrySceneProps = {
  /** 0..1 — the time handle: idea → alloy → release. */
  pour: number;
  activeIndex: number;
  /**
   * RTL pages mirror the whole foundry horizontally so the ladle sits on the
   * inline-start side and leaves the top-inline-end to the headline. The
   * overlay mirrors its socket coordinates to match.
   */
  mirrored: boolean;
};

type Palette = {
  hot: THREE.Color;
  core: THREE.Color;
  violet: THREE.Color;
  pale: THREE.Color;
};

function readPalette(): Palette {
  return {
    hot: new THREE.Color(readKnouxColor('--gold')),
    core: new THREE.Color(readKnouxColor('--text-1')),
    violet: new THREE.Color(readKnouxColor('--brand')),
    pale: new THREE.Color(readKnouxColor('--text-2')),
  };
}

function seeded(index: number, salt: number): number {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const MOLD = [0, -2.2] as const;
const FRUSTUM_HEIGHT = 10;

/* ── Shaders ─────────────────────────────────────────────────────────────── */

const UV_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const POOL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uHeat;
  uniform float uCool;
  uniform vec3 uHot;
  uniform vec3 uCore;
  uniform vec3 uViolet;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float angle = atan(p.y, p.x);
    float swirl = 0.5 + 0.5 * sin(angle * 3.0 + uTime * 0.85 + r * 7.0);
    float core = smoothstep(1.0, 0.06, r);
    float rim = smoothstep(0.7, 0.92, r) * smoothstep(1.0, 0.93, r);
    vec3 molten = mix(uHot * 0.5, mix(uHot, uCore, 0.5), core) + uCore * swirl * core * 0.2;
    vec3 cooled = mix(uViolet * 0.14, uViolet * 0.6, core) + uHot * rim * 0.32;
    float heat = clamp(uHeat, 0.0, 1.0) * (1.0 - clamp(uCool, 0.0, 1.0) * 0.82);
    vec3 colour = mix(cooled, molten, clamp(heat + 0.06, 0.0, 1.0));
    float alpha = smoothstep(1.0, 0.9, r) * (0.5 + 0.44 * core);
    gl_FragColor = vec4(colour, alpha);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform float uHeat;
  uniform float uCool;
  uniform vec3 uHot;
  uniform vec3 uViolet;
  varying vec2 vUv;
  void main() {
    float d = length(vUv * 2.0 - 1.0);
    float band = smoothstep(0.66, 0.82, d) * smoothstep(1.0, 0.86, d);
    vec3 colour = mix(uViolet, uHot, clamp(uHeat * (1.0 - uCool * 0.6), 0.0, 1.0));
    float alpha = band * (0.1 + 0.5 * uHeat);
    gl_FragColor = vec4(colour, alpha);
  }
`;

const STREAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uPour;
  uniform float uSoft;
  uniform vec3 uHot;
  uniform vec3 uCore;
  uniform vec3 uViolet;
  varying vec2 vUv;
  void main() {
    float flow = fract(vUv.y * 8.0 - uTime * 0.95);
    float pulse = smoothstep(0.0, 0.3, flow) * smoothstep(1.0, 0.55, flow);
    float across = 0.78 + 0.22 * sin(vUv.x * 6.2831853);
    float ends = smoothstep(0.0, 0.05, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
    vec3 colour = mix(uHot, uCore, pulse * (0.55 + 0.35 * uSoft));
    colour = mix(colour, uViolet, (1.0 - pulse) * 0.24);
    float body = uSoft > 0.5 ? 0.3 : 0.72;
    float alpha = (body + 0.26 * pulse) * across * ends * clamp(uPour * 1.5, 0.0, 1.0);
    gl_FragColor = vec4(colour, alpha);
  }
`;

const IMPACT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uFlow;
  uniform vec3 uHot;
  uniform vec3 uCore;
  varying vec2 vUv;
  void main() {
    float d = length(vUv * 2.0 - 1.0);
    float core = smoothstep(1.0, 0.0, d);
    float flicker = 0.86 + 0.14 * sin(uTime * 5.2);
    vec3 colour = mix(uHot, uCore, core * core * 0.82);
    gl_FragColor = vec4(colour, core * core * uFlow * flicker * 0.9);
  }
`;

/* ── Camera ──────────────────────────────────────────────────────────────── */

function OrthoRig() {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const cameraRef = useRef(camera);
  useLayoutEffect(() => {
    cameraRef.current = camera;
    const ortho = cameraRef.current as THREE.OrthographicCamera;
    const width = FRUSTUM_HEIGHT * (size.width / Math.max(1, size.height));
    ortho.left = -width / 2;
    ortho.right = width / 2;
    ortho.top = FRUSTUM_HEIGHT / 2;
    ortho.bottom = -FRUSTUM_HEIGHT / 2;
    ortho.position.set(0, 0, 12);
    ortho.near = 0.1;
    ortho.far = 50;
    ortho.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/* ── Backdrop arcs and dust ──────────────────────────────────────────────── */

function Arcs({ palette }: { palette: Palette }) {
  return (
    <group position={[MOLD[0], MOLD[1], -2.4]}>
      {[3.4, 4.6, 5.8].map((radius, index) => (
        <mesh key={radius}>
          <ringGeometry args={[radius, radius + 0.016, 144]} />
          <meshBasicMaterial color={palette.violet} transparent opacity={0.2 - index * 0.045} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Dust({ palette }: { palette: Palette }) {
  const geometry = useMemo(() => {
    const count = 80;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (seeded(index, 11) - 0.5) * 15;
      positions[index * 3 + 1] = (seeded(index, 12) - 0.5) * 10;
      positions[index * 3 + 2] = -2.6 - seeded(index, 13) * 1.4;
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return buffer;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <points geometry={geometry}>
      <pointsMaterial color={palette.pale} size={0.045} sizeAttenuation transparent opacity={0.4} depthWrite={false} toneMapped={false} />
    </points>
  );
}

/* ── The light source: a crucible top-right ──────────────────────────────── */

function Crucible({ palette, pour }: { palette: Palette; pour: number }) {
  const bowl = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(0.62, 0.4, 0.9, 28, 1, true);
    geometry.rotateZ(Math.PI / 2);
    return geometry;
  }, []);
  useEffect(() => () => bowl.dispose(), [bowl]);

  const charge = useRef<THREE.Mesh>(null);
  const rim = useRef<THREE.MeshBasicMaterial>(null);
  const { heat } = pourState(pour);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (rim.current) {
      rim.current.opacity = 0.28 + heat * 0.7;
    }
    if (charge.current) {
      const material = charge.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.16 + heat * 0.84;
      charge.current.scale.setScalar(1 + Math.sin(time * 1.9) * 0.03 * (0.25 + heat));
    }
  });

  return (
    <group position={[1.94, 2.98, 0]} rotation={[0.12, -0.22, -0.5]}>
      {/* The ladle body: open toward -X, where the stream leaves */}
      <mesh geometry={bowl}>
        <meshStandardMaterial
          color={palette.violet}
          emissive={palette.violet}
          emissiveIntensity={0.22}
          metalness={0.82}
          roughness={0.32}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[-0.45, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.62, 0.04, 12, 48]} />
        <meshBasicMaterial ref={rim} color={palette.hot} transparent opacity={0.8} toneMapped={false} />
      </mesh>
      {/* Molten charge inside the cup */}
      <mesh ref={charge} position={[-0.22, -0.02, 0]} scale={[0.58, 1, 1]}>
        <sphereGeometry args={[0.44, 24, 18]} />
        <meshBasicMaterial color={palette.core} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Ladle arm rising out of frame to the top-right */}
      <mesh position={[0.62, 0.42, -0.08]} rotation={[0, 0, 0.82]}>
        <cylinderGeometry args={[0.035, 0.035, 1.7, 10]} />
        <meshStandardMaterial color={palette.violet} emissive={palette.violet} emissiveIntensity={0.18} metalness={0.8} roughness={0.36} />
      </mesh>
      <mesh position={[0.74, 0.28, 0.08]} rotation={[0, 0, 0.82]}>
        <cylinderGeometry args={[0.028, 0.028, 1.7, 10]} />
        <meshStandardMaterial color={palette.violet} emissive={palette.violet} emissiveIntensity={0.18} metalness={0.8} roughness={0.36} />
      </mesh>
      <mesh position={[1.12, 1.06, 0]}>
        <torusGeometry args={[0.13, 0.03, 10, 28]} />
        <meshStandardMaterial color={palette.hot} emissive={palette.hot} emissiveIntensity={0.35} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function FurnaceLight({ palette, pour }: { palette: Palette; pour: number }) {
  const light = useRef<THREE.PointLight>(null);
  const { heat } = pourState(pour);
  useFrame((state) => {
    if (!light.current) return;
    const time = state.clock.elapsedTime;
    light.current.intensity = 4 + heat * 28 + Math.sin(time * 2.3) * 1.6 * heat;
  });
  return <pointLight ref={light} position={[1.3, 2.5, 2.2]} color={palette.hot} intensity={12} distance={16} decay={1.6} />;
}

/* ── The mould ───────────────────────────────────────────────────────────── */

function Mold({ palette, pour, activeIndex }: { palette: Palette; pour: number; activeIndex: number }) {
  const poolUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uHeat: { value: 0 },
    uCool: { value: 0 },
    uHot: { value: palette.hot },
    uCore: { value: palette.core },
    uViolet: { value: palette.violet },
  }), [palette]);
  const haloUniforms = useMemo(() => ({
    uHeat: { value: 0 },
    uCool: { value: 0 },
    uHot: { value: palette.hot },
    uViolet: { value: palette.violet },
  }), [palette]);

  const impactUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uHot: { value: palette.hot },
    uCore: { value: palette.core },
  }), [palette]);

  const poolMaterial = useRef<THREE.ShaderMaterial>(null);
  const haloMaterial = useRef<THREE.ShaderMaterial>(null);
  const ringMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const socketMaterials = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const impactMaterial = useRef<THREE.ShaderMaterial>(null);

  const sockets = useMemo(
    () =>
      SOCKET_ANGLES.map((angle) => [Math.cos(angle) * 1.64, MOLD[1] + Math.sin(angle) * 1.64] as const),
    [],
  );

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const cool = THREE.MathUtils.smoothstep(pour, 0.66, 0.96);
    if (poolMaterial.current) {
      const uniforms = poolMaterial.current.uniforms;
      uniforms.uTime.value = time;
      uniforms.uHeat.value = pour;
      uniforms.uCool.value = cool;
    }
    if (haloMaterial.current) {
      const uniforms = haloMaterial.current.uniforms;
      uniforms.uHeat.value = pour;
      uniforms.uCool.value = cool;
    }
    if (ringMaterial.current) {
      ringMaterial.current.emissive.copy(palette.hot).lerp(palette.violet, cool * 0.72);
      ringMaterial.current.emissiveIntensity = 0.3 + pour * 0.9;
    }
    if (impactMaterial.current) {
      const uniforms = impactMaterial.current.uniforms;
      uniforms.uTime.value = time;
      uniforms.uFlow.value = pour * (1 - cool * 0.92);
    }
    socketMaterials.current.forEach((material, index) => {
      if (!material) return;
      const chosen = index === activeIndex;
      material.color.copy(chosen ? palette.hot : palette.violet);
      material.opacity = chosen ? 0.75 + Math.sin(time * 2.4) * 0.2 * pour : 0.32;
    });
  });

  return (
    <group>
      {/* Molten pool under the HTML emblem */}
      <mesh position={[MOLD[0], MOLD[1], 0.18]}>
        <circleGeometry args={[1.03, 72]} />
        <shaderMaterial
          ref={poolMaterial}
          vertexShader={UV_VERTEX}
          fragmentShader={POOL_FRAGMENT}
          uniforms={poolUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      {/* Halo */}
      <mesh position={[MOLD[0], MOLD[1], 0.14]}>
        <ringGeometry args={[1.05, 1.52, 96]} />
        <shaderMaterial
          ref={haloMaterial}
          vertexShader={UV_VERTEX}
          fragmentShader={HALO_FRAGMENT}
          uniforms={haloUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      {/* Outer cast ring */}
      <mesh position={[MOLD[0], MOLD[1], 0.24]}>
        <torusGeometry args={[1.16, 0.05, 16, 128]} />
        <meshStandardMaterial
          ref={ringMaterial}
          color={palette.violet}
          emissive={palette.violet}
          emissiveIntensity={0.4}
          metalness={0.86}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[MOLD[0], MOLD[1], 0.1]}>
        <torusGeometry args={[1.36, 0.014, 10, 128]} />
        <meshBasicMaterial color={palette.violet} transparent opacity={0.42} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Seven casting sockets, one around each system's ingot. The HTML
          ingot radius is 3.7cqh = 0.37 world units in the 10-unit frustum,
          so a 0.44 ring clears it and reads as the socket it was cast in. */}
      {sockets.map(([x, y], index) => (
        <mesh key={index} position={[x, y, 0.28]}>
          <torusGeometry args={[0.44, 0.018, 10, 48]} />
          <meshBasicMaterial
            ref={(material) => { socketMaterials.current[index] = material; }}
            color={palette.violet}
            transparent
            opacity={0.34}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Impact glow where the stream meets the mould */}
      <mesh position={[0, -1.08, 0.36]}>
        <planeGeometry args={[0.95, 0.95]} />
        <shaderMaterial
          ref={impactMaterial}
          vertexShader={UV_VERTEX}
          fragmentShader={IMPACT_FRAGMENT}
          uniforms={impactUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* ── The molten stream ───────────────────────────────────────────────────── */

function Stream({ palette, pour }: { palette: Palette; pour: number }) {
  const curve = useMemo(
    () => new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(1.5, 3.14, 0.12),
      new THREE.Vector3(1.18, 0.5, 0.4),
      new THREE.Vector3(0, -1.16, 0.26),
    ),
    [],
  );
  const coreGeometry = useMemo(() => new THREE.TubeGeometry(curve, 72, 0.07, 12, false), [curve]);
  const glowGeometry = useMemo(() => new THREE.TubeGeometry(curve, 72, 0.17, 12, false), [curve]);
  const coreUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPour: { value: 0 },
    uSoft: { value: 0 },
    uHot: { value: palette.hot },
    uCore: { value: palette.core },
    uViolet: { value: palette.violet },
  }), [palette]);
  const glowUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPour: { value: 0 },
    uSoft: { value: 1 },
    uHot: { value: palette.hot },
    uCore: { value: palette.core },
    uViolet: { value: palette.violet },
  }), [palette]);
  const coreMaterial = useRef<THREE.ShaderMaterial>(null);
  const glowMaterial = useRef<THREE.ShaderMaterial>(null);

  useEffect(() => () => {
    coreGeometry.dispose();
    glowGeometry.dispose();
  }, [coreGeometry, glowGeometry]);

  const { cool } = pourState(pour);
  const flow = pour * (1 - cool * 0.92);
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (coreMaterial.current) {
      const uniforms = coreMaterial.current.uniforms;
      uniforms.uTime.value = time;
      uniforms.uPour.value = flow;
    }
    if (glowMaterial.current) {
      const uniforms = glowMaterial.current.uniforms;
      uniforms.uTime.value = time;
      uniforms.uPour.value = flow;
    }
  });

  return (
    <group>
      <mesh geometry={glowGeometry}>
        <shaderMaterial
          ref={glowMaterial}
          vertexShader={UV_VERTEX}
          fragmentShader={STREAM_FRAGMENT}
          uniforms={glowUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={coreGeometry}>
        <shaderMaterial
          ref={coreMaterial}
          vertexShader={UV_VERTEX}
          fragmentShader={STREAM_FRAGMENT}
          uniforms={coreUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* ── Sparks ──────────────────────────────────────────────────────────────── */

function Sparks({ palette, pour }: { palette: Palette; pour: number }) {
  const COUNT = 96;
  const data = useMemo(
    () => Array.from({ length: COUNT }, (_, index) => ({
      vx: (seeded(index, 1) - 0.5) * 3.1,
      vy: 1.3 + seeded(index, 2) * 2.9,
      vz: seeded(index, 3) * 0.8,
      phase: seeded(index, 4),
      speed: 0.5 + seeded(index, 5) * 0.55,
    })),
    [],
  );
  const geometry = useMemo(() => {
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    return buffer;
  }, []);
  const material = useRef<THREE.PointsMaterial>(null);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const { cool } = pourState(pour);
  const sparkFlow = Math.min(1, pour) * (1 - cool * 0.92);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const attribute = geometry.getAttribute('position') as THREE.BufferAttribute;
    const array = attribute.array as Float32Array;
    for (let index = 0; index < COUNT; index += 1) {
      const item = data[index];
      const tau = ((time * item.speed + item.phase) % 1) * 1.25;
      array[index * 3] = item.vx * tau;
      array[index * 3 + 1] = -1.35 + item.vy * tau - 2.4 * tau * tau;
      array[index * 3 + 2] = 0.36 + item.vz;
    }
    attribute.needsUpdate = true;
    if (material.current) {
      material.current.opacity = Math.min(1, sparkFlow * 1.4) * 0.85;
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        ref={material}
        color={palette.hot}
        size={0.085}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/* ── Rig ─────────────────────────────────────────────────────────────────── */

function FoundryRig({ pour, activeIndex, active, mirrored }: FoundrySceneProps & WorldSceneProps) {
  const palette = useMemo(() => readPalette(), []);
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!active) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.current.y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [active]);

  // RTL pages mirror the whole foundry (negative X scale flips every child
  // and light), so the ladle rests on the open side opposite the headline.
  const lean = mirrored ? -1 : 1;

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const ease = 1 - Math.exp(-Math.min(delta, 0.05) * 4.5);
    node.rotation.y += (THREE.MathUtils.clamp(pointer.current.x, -1, 1) * lean * 0.05 - node.rotation.y) * ease;
    node.rotation.x += (THREE.MathUtils.clamp(pointer.current.y, -1, 1) * 0.03 - node.rotation.x) * ease;
  });

  return (
    <group ref={group} scale={[lean, 1, 1]}>
      <ambientLight intensity={0.55} color={palette.violet} />
      <FurnaceLight palette={palette} pour={pour} />
      <Arcs palette={palette} />
      <Dust palette={palette} />
      <Crucible palette={palette} pour={pour} />
      <Stream palette={palette} pour={pour} />
      <Mold palette={palette} pour={pour} activeIndex={activeIndex} />
      <Sparks palette={palette} pour={pour} />
    </group>
  );
}

export default function FoundryScene(props: FoundrySceneProps & WorldSceneProps) {
  const { active, quality, pour, activeIndex, mirrored } = props;
  return (
    <Canvas
      orthographic
      flat
      dpr={quality === 'high' ? [1, 1.5] : [1, 1.15]}
      frameloop={active ? 'always' : 'never'}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: quality === 'high' ? 'default' : 'low-power',
      }}
      camera={{ position: [0, 0, 12], zoom: 1, near: 0.1, far: 50 }}
      style={{ position: 'absolute', inset: 0, background: 'transparent' }}
    >
      <OrthoRig />
      <FoundryRig pour={pour} activeIndex={activeIndex} mirrored={mirrored} active={active} quality={quality} />
    </Canvas>
  );
}
