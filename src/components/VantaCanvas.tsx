// Base/src/components/VantaCanvas.tsx
'use client';

import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- SHAPE DEFINITIONS ---

// Helper: sample points on geometry surface
function sampleGeometry(geometry, count) {
    const pos = new Float32Array(count * 3);
    const posAttr = geometry.attributes.position;
    const indexAttr = geometry.index;
    
    // Get triangle data
    const triangles = [];
    const triCount = indexAttr ? indexAttr.count / 3 : posAttr.count / 3;
    const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
    const areas = [];
    let totalArea = 0;

    for (let i = 0; i < triCount; i++) {
        let a, b, c;
        if (indexAttr) {
            a = indexAttr.getX(i * 3);
            b = indexAttr.getX(i * 3 + 1);
            c = indexAttr.getX(i * 3 + 2);
        } else {
            a = i * 3; b = i * 3 + 1; c = i * 3 + 2;
        }
        vA.fromBufferAttribute(posAttr, a);
        vB.fromBufferAttribute(posAttr, b);
        vC.fromBufferAttribute(posAttr, c);
        const area = new THREE.Triangle(vA.clone(), vB.clone(), vC.clone()).getArea();
        areas.push(area);
        totalArea += area;
        triangles.push([vA.clone(), vB.clone(), vC.clone()]);
    }

    // Weighted random sampling
    for (let i = 0; i < count; i++) {
        let r = Math.random() * totalArea;
        let triIdx = 0;
        for (let j = 0; j < areas.length; j++) {
            r -= areas[j];
            if (r <= 0) { triIdx = j; break; }
        }
        const tri = triangles[triIdx];
        let u = Math.random(), v = Math.random();
        if (u + v > 1) { u = 1 - u; v = 1 - v; }
        const w = 1 - u - v;
        pos[i * 3]     = tri[0].x * w + tri[1].x * u + tri[2].x * v;
        pos[i * 3 + 1] = tri[0].y * w + tri[1].y * u + tri[2].y * v;
        pos[i * 3 + 2] = tri[0].z * w + tri[1].z * u + tri[2].z * v;
    }
    return pos;
}

// Shape 0: Dodecahedron
function makeSkull() {
    const geo = new THREE.DodecahedronGeometry(1.2, 1);
    const nonIdx = geo.toNonIndexed();
    const idxGeo = new THREE.BufferGeometry();
    idxGeo.setAttribute('position', nonIdx.attributes.position);
    const idxArr = [];
    for (let i = 0; i < nonIdx.attributes.position.count; i++) idxArr.push(i);
    idxGeo.setIndex(idxArr);
    return sampleGeometry(idxGeo, PARTICLE_COUNT);
}

// Shape 1: Heart
function makeHeart() {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const t = Math.random() * Math.PI * 2;
        const s = Math.random() * Math.PI;
        const scatter = 0.03;
        // Heart parametric surface
        const heartX_mod = 16 * Math.pow(Math.sin(t), 3) / 16;
        const heartY_mod = (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) / 16;
        const depth_mod = Math.sin(s) * 0.5;
        
        pos[i * 3]     = heartX_mod + (Math.random() - 0.5) * scatter;
        pos[i * 3 + 1] = heartY_mod + (Math.random() - 0.5) * scatter;
        pos[i * 3 + 2] = depth_mod + (Math.random() - 0.5) * scatter;
    }
    return pos;
}

// Shape 2: Diamond / Gem (larger, centered, shifted up)
function makeDiamond() {
    const yOffset = 0.35;
    const topGeo = new THREE.ConeGeometry(1.4, 0.9, 8);
    topGeo.translate(0, 0.45 + yOffset, 0);
    const bottomGeo = new THREE.ConeGeometry(1.4, 2.0, 8);
    bottomGeo.rotateX(Math.PI);
    bottomGeo.translate(0, -1.0 + yOffset, 0);

    const topNonIdx = topGeo.toNonIndexed();
    const botNonIdx = bottomGeo.toNonIndexed();
    
    const topIdxGeo = new THREE.BufferGeometry();
    topIdxGeo.setAttribute('position', topNonIdx.attributes.position);
    const topIdx = []; 
    for (let i = 0; i < topNonIdx.attributes.position.count; i++) topIdx.push(i);
    topIdxGeo.setIndex(topIdx);

    const botIdxGeo = new THREE.BufferGeometry();
    botIdxGeo.setAttribute('position', bottomNonIdx.attributes.position);
    const botIdx = []; 
    for (let i = 0; i < botNonIdx.attributes.position.count; i++) botIdx.push(i);
    botIdxGeo.setIndex(botIdx);

    const topCount = Math.floor(PARTICLE_COUNT * 0.4);
    const botCount = PARTICLE_COUNT - topCount;
    const topPts = sampleGeometry(topIdxGeo, topCount);
    const botPts = sampleGeometry(botIdxGeo, botCount);

    const pos = new Float32Array(PARTICLE_COUNT * 3);
    pos.set(topPts);
    for (let i = 0; i < botCount * 3; i++) {
        pos[topCount * 3 + i] = botPts[i];
    }
    return pos;
}

// Shape 3: Double Helix
function makeHelix() {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const helixCount = PARTICLE_COUNT / 2;
    for (let h = 0; h < 2; h++) {
        const offset = h * Math.PI;
        for (let i = 0; i < helixCount; i++) {
            const idx = (h * helixCount + i) * 3;
            const t = (i / helixCount) * Math.PI * 6 - Math.PI * 3;
            const r = 0.6;
            pos[idx]     = r * Math.cos(t + offset) + (Math.random() - 0.5) * 0.04;
            pos[idx + 1] = t * 0.25 + (Math.random() - 0.5) * 0.04;
            pos[idx + 2] = r * Math.sin(t + offset) + (Math.random() - 0.5) * 0.04;

            // Add connecting rungs every so often
            if (i % 200 < 10 && h === 0) {
                const rungT = Math.floor(i / 200) * 200;
                const rungAngle = (rungT / helixCount) * Math.PI * 6 - Math.PI * 3;
                const frac = (i % 200) / 10;
                pos[idx]     = r * Math.cos(rungAngle) * (1 - frac) + r * Math.cos(rungAngle + Math.PI) * frac;
                pos[idx + 2] = r * Math.sin(rungAngle) * (1 - frac) + r * Math.sin(rungAngle + Math.PI) * frac;
            }
        }
    }
    return pos;
}

// --- CANVAS COMPONENT ---\n\nexport default function VantaCanvas() {\n    const containerRef = useRef(null);\n    const morphNameRef = useRef(null);\n    const morphCounterRef = useRef(null);\n    const dotRefs = useRef([]);\n    const [isReady, setIsReady] = useState(false);\n\n    const shapes = [\n        makeSkull(),\n        makeHeart(),\n        makeDiamond(),\n        makeHelix()\n    ];\n    const shapeNames = ['Dodeca', 'Heart', 'Diamond', 'Helix'];\n    const PARTICLE_COUNT = 25000;\n\n    const handleDotClick = (index) => {\n        clearInterval(autoMorphInterval);\n        startMorph(index);\n        autoMorphInterval = setInterval(() => {\n            const next = (currentShape + 1) % shapes.length;\n            startMorph(next);\n        }, 5000);\n    };\n\n    const updateUI = (idx) => {\n        if (morphNameRef.current) morphNameRef.current.textContent = shapeNames[idx];\n        if (morphCounterRef.current) morphCounterRef.current.textContent = `0${idx + 1} / 0${shapes.length}`;\n        dotRefs.current.forEach((dot, i) => dot.classList.toggle('active', i === idx));\n    };\n\n    useEffect(() => {\n        if (!containerRef.current) return;\n\n        // Initialization logic copied from index.html (Renderer, Scene, Camera, Lights)\n        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });\n        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));\n        renderer.setSize(window.innerWidth, window.innerHeight);\n        renderer.toneMapping = THREE.ACESFilmicToneMapping;\n        renderer.toneMappingExposure = 2.5;\n        renderer.powerPreference = 'high-performance';\n        containerRef.current.appendChild(renderer.domElement);\n\n        const scene = new THREE.Scene();\n        scene.background = new THREE.Color(0x0e0e0e);\n        scene.fog = new THREE.FogExp2(0x0e0e0e, 0.02);\n\n        const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);\n        camera.position.set(0, 0, 5);\n\n        // Lights setup (Ambient, Key, Fill, Rim, Front, Bottom)\n        const ambient = new THREE.AmbientLight(0xffeedd, 3); scene.add(ambient);\n        const keyLight = new THREE.PointLight(0xc4a882, 15, 50); keyLight.position.set(3, 3, 4); scene.add(keyLight);\n        const fillLight = new THREE.PointLight(0x4a6fa5, 8, 50); fillLight.position.set(-4, -2, 3); scene.add(fillLight);\n        const rimLight = new THREE.PointLight(0x8b7355, 10, 50); rimLight.position.set(0, 4, -3); scene.add(rimLight);\n        const frontLight = new THREE.PointLight(0xffffff, 12, 40); frontLight.position.set(0, 0, 6); scene.add(frontLight);\n        const bottomLight = new THREE.PointLight(0xc4a882, 8, 40); bottomLight.position.set(0, -3, 3); scene.add(bottomLight);\n\n        const controls = new OrbitControls(camera, renderer.domElement);\n        controls.enableDamping = true;\n        controls.dampingFactor = 0.04;\n        controls.autoRotate = true;\n        controls.autoRotateSpeed = 0.4;\n        controls.enableZoom = false;\n        controls.enablePan = false;\n\n        // Shader Material setup (copied from index.html)\n        const material = new THREE.ShaderMaterial({\n            uniforms: {\n                uTime: { value: 0 },\n                uPixelRatio: { value: window.devicePixelRatio },\n                uMorph: { value: 0 },\n                uMouse3D: { value: new THREE.Vector3(0, 0, 0) },\n                uMouseActive: { value: 0 },\n            },\n            vertexShader: `\n                attribute float aSize;\n                attribute float aRandom;\n                varying vec3 vColor;\n                varying float vAlpha;\n                uniform float uTime;\n                uniform float uPixelRatio;\n                uniform float uMorph;\n                uniform vec3 uMouse3D;\n                uniform float uMouseActive;\n\n                void main() {\n                    vColor = color;\n                    vec3 pos = position;\n                    \n                    // Subtle breathing\n                    float breath = sin(uTime * 0.5 + aRandom * 6.28) * 0.02;\n                    pos += normalize(pos) * breath;\n                    \n                    // During morph, particles scatter outward slightly\n                    float scatter = sin(uMorph * 3.14159) * 0.3;\n                    pos += normalize(pos + vec3(0.001)) * scatter * aRandom;\n\n                    // Mouse influence \n                    vec3 toParticle = pos - uMouse3D;\n                    float xyDist = length(toParticle.xy);\n                    float fullDist = length(toParticle);\n                    float mouseRadius = 1.4;\n                    float influence = 1.0 - smoothstep(0.0, mouseRadius, xyDist);\n                    influence = influence * influence * uMouseActive;\n                    \n                    if (influence > 0.001) {\n                        // Push away from mouse\n                        vec3 pushDir = fullDist > 0.001 ? normalize(toParticle) : vec3(0.0, 1.0, 0.0);\n                        float pushStrength = influence * 0.3;\n                        pos += pushDir * pushStrength;\n                        \n                        // Swirl around mouse (rotate in XY plane around mouse position)\n                        float swirlSpeed = uTime * 2.0 + aRandom * 6.28;\n                        float swirlStrength = influence * 0.25;\n                        vec2 radial = pos.xy - uMouse3D.xy;\n                        float angle = swirlStrength * (1.0 + sin(swirlSpeed) * 0.3);\n                        vec2 rotated = vec2(radial.x * cos(angle) - radial.y * sin(angle), radial.x * sin(angle) + radial.y * cos(angle));\n                        pos.xy = uMouse3D.xy + rotated;\n\n                        // Z-axis gentle orbit for depth feel\n                        pos.z += sin(swirlSpeed * 0.7 + aRandom * 3.14) * influence * 0.15;\n                        \n                        // Organic jitter\n                        float jitter = sin(uTime * 4.0 + aRandom * 18.0) * 0.02 * influence;\n                        pos += pushDir * jitter;\n                    }\n\n                    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);\n                    gl_PointSize = aSize * uPixelRatio * 500.0 / -mvPos.z;\n                    gl_PointSize = max(gl_PointSize, 1.5);\n                    gl_Position = projectionMatrix * mvPos;\n\n                    vAlpha = 0.85 + 0.15 * (1.0 - smoothstep(0.0, 10.0, -mvPos.z));\n                }\n            `,\n            fragmentShader: `\n                varying vec3 vColor;\n                varying float vAlpha;\n\n                void main() {\n                    float d = length(gl_PointCoord - vec2(0.5));\n                    if (d > 0.5) discard;\n                    float alpha = smoothstep(0.5, 0.0, d) * vAlpha;\n                    vec3 brightColor = vColor * 2.2 + 0.15;\n                    gl_FragColor = vec4(brightColor, alpha);\n                }\n            `,\n            transparent: true,\n            depthWrite: false,\n            blending: THREE.AdditiveBlending,\n            vertexColors: true,\n        });\n\n        const geometry = new THREE.BufferGeometry();\n        const positions = new Float32Array(PARTICLE_COUNT * 3);\n        const colors = new Float32Array(PARTICLE_COUNT * 3);\n        const sizes = new Float32Array(PARTICLE_COUNT);\n        const randoms = new Float32Array(PARTICLE_COUNT);\n\n        // Populate data from shapes \n        positions.set(shapes[0]);\n        \n        // Color generation logic (copied from index.html)\n        const c1 = new THREE.Color(0xf0d9b5);\n        const c2 = new THREE.Color(0xd4a574);\n        const c3 = new THREE.Color(0x7eb8e0);\n\n        for (let i = 0; i < PARTICLE_COUNT; i++) {\n            const ratio = i / PARTICLE_COUNT;\n            const color = ratio < 0.5 \n                ? c1.clone().lerp(c2, ratio * 2)\n                : c2.clone().lerp(c3, (ratio - 0.5) * 2);\n            colors[i * 3] = color.r;\n            colors[i * 3 + 1] = color.g;\n            colors[i * 3 + 2] = color.b;\n            sizes[i] = 0.012 + Math.random() * 0.02;\n            randoms[i] = Math.random();\n        }\n\n        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));\n        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));\n        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));\n        geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));\n\n        const particles = new THREE.Points(geometry, material);\n        scene.add(particles);\n\n        // Morphing Logic\n        let currentShape = 0;\n        let targetShape = 0;\n        let morphProgress = 0;\n        let isMorphing = false;\n        const morphDuration = 2.5;\n        let morphStartTime = 0;\n        const clock = new THREE.Clock();\n\n        function startMorph(targetIdx) {\n            if (isMorphing || targetIdx === currentShape) return;\n            targetShape = targetIdx;\n            isMorphing = true;\n            morphStartTime = clock.getElapsedTime();\n        }\n\n        // Auto-morph\n        let autoMorphInterval = setInterval(() => {\n            const next = (currentShape + 1) % shapes.length;\n            startMorph(next);\n        }, 5000);\n\n        // Dot listeners\n        dotRefs.current.forEach((dot, index) => {\n            dot.addEventListener('click', () => {\n                clearInterval(autoMorphInterval);\n                handleDotClick(index);\n                autoMorphInterval = setInterval(() => {\n                    const next = (currentShape + 1) % shapes.length;\n                    startMorph(next);\n                }, 5000);\n            });\n        });\n        \n        // Mouse Raycasting\n        const raycaster = new THREE.Raycaster();\n        const mouseNDC = new THREE.Vector2(9999, 9999);\n        const mousePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);\n        const mouse3D = new THREE.Vector3();\n        let mouseOnScreen = false;\n        let mouseActiveSmooth = 0;\n\n        document.addEventListener('mousemove', (e) => {\n            mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;\n            mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;\n            mouseOnScreen = true;\n        });\n\n        document.addEventListener('mouseleave', () => {\n            mouseNDC.set(9999, 9999);\n            mouseOnScreen = false;\n        });\n\n        // Animation loop\n        const _invMatrix = new THREE.Matrix4();\n        const _localMouse = new THREE.Vector3();\n        const _intersectPoint = new THREE.Vector3();\n\n        function animate() {\n            requestAnimationFrame(animate);\n            controls.update();\n            const elapsed = clock.getElapsedTime();\n            material.uniforms.uTime.value = elapsed;\n\n            // Smooth mouse activation\n            const mouseTarget = mouseOnScreen ? 1 : 0;\n            mouseActiveSmooth += (mouseTarget - mouseActiveSmooth) * 0.08;\n            material.uniforms.uMouseActive.value = mouseActiveSmooth;\n\n            // Raycasting (on Z=0 plane)\n            raycaster.setFromCamera(mouseNDC, camera);\n            raycaster.ray.intersectPlane(mousePlane, _intersectPoint);\n            // Transform to particle local space\n            _invMatrix.copy(particles.matrixWorld).invert();\n            _localMouse.copy(_intersectPoint).applyMatrix4(_invMatrix);\n            material.uniforms.uMouse3D.value.copy(_localMouse);\n\n            if (isMorphing) {\n                const rawProgress = Math.min((elapsed - morphStartTime) / morphDuration, 1);\n                morphProgress = Math.min(rawProgress, 1);\n                material.uniforms.uMorph.value = morphProgress;\n\n                const srcPositions = shapes[currentShape];\n                const tgtPositions = shapes[targetShape];\n                const posArray = geometry.attributes.position.array;\n                const len = PARTICLE_COUNT * 3;\n\n                // Optimized lerp loop\n                for (let i = 0; i < len; i++) {\n                    posArray[i] = srcPositions[i] + (tgtPositions[i] - srcPositions[i]) * morphProgress;\n                }\n                geometry.attributes.position.needsUpdate = true;\n\n                if (rawProgress >= 1) {\n                    isMorphing = false;\n                    currentShape = targetShape;\n                    material.uniforms.uMorph.value = 0;\n                    updateUI(currentShape);\n                }\n\n                // Update UI at midpoint\n                if (rawProgress > 0.4 && rawProgress < 0.6) { \n                    updateUI(targetShape);\n                }\n            }\n\n            particles.rotation.y = elapsed * 0.05;\n            particles.position.y = Math.sin(elapsed * 0.3) * 0.05;\n\n            // Light animation\n            const sinT = Math.sin(elapsed * 0.2);\n            const cosT = Math.cos(elapsed * 0.2);\n            keyLight.position.x = sinT * 4;\n            keyLight.position.z = cosT * 4;\n\n            renderer.render(scene, camera);\n        }\n\n        window.addEventListener('resize', () => {\n            camera.aspect = window.innerWidth / window.innerHeight;\n            camera.updateProjectionMatrix();\n            renderer.setSize(window.innerWidth, window.innerHeight);\n            material.uniforms.uPixelRatio.value = renderer.getPixelRatio();\n        });\n\n        animate();\n        setIsReady(true);\n    }, []);\n\n    return <div ref={containerRef} className=\"w-full h-full\"></div>;\n}\n