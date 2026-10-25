# WebGL, Three.js, R3F & Shader Reference

Complete implementation library for 3D and WebGL experiences.

## Table of Contents
1. [Three.js Scene Boilerplate](#threejs-boilerplate)
2. [React Three Fiber (R3F)](#r3f)
3. [GLSL Shader Library](#glsl-shaders)
4. [Particle Systems](#particles)
5. [Post-Processing](#post-processing)
6. [Scroll-Synced 3D](#scroll-synced)
7. [Image Distortion Effects](#image-distortion)
8. [3D Text & Typography](#3d-type)

---

## 1. Three.js Scene Boilerplate

```javascript
// Full Three.js setup with resize handling + GSAP integration
class WebGLScene {
  constructor(container) {
    this.container = container;
    this.width = container.offsetWidth;
    this.height = container.offsetHeight;
    this.clock = new THREE.Clock();
    this.mouse = new THREE.Vector2();

    this.initRenderer();
    this.initCamera();
    this.initScene();
    this.initLights();
    this.initEvents();
    this.render();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,       // Transparent background
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(60, this.width / this.height, 0.1, 100);
    this.camera.position.z = 3;
  }

  initScene() {
    this.scene = new THREE.Scene();
  }

  initLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    const directional = new THREE.DirectionalLight(0xffffff, 2);
    directional.position.set(5, 5, 5);
    this.scene.add(ambient, directional);
  }

  initEvents() {
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
  }

  onResize() {
    this.width = this.container.offsetWidth;
    this.height = this.container.offsetHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  render() {
    const tick = () => {
      this.time = this.clock.getElapsedTime();
      this.update(this.time);
      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(tick);
    };
    tick();
  }

  update(time) {
    // Override in subclass
  }
}
```

---

## 2. React Three Fiber (R3F)

### Standard R3F Scene Setup
```jsx
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Float, MeshDistortMaterial, useTexture } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import { useRef } from 'react';

// Main canvas wrapper
export function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={2} />
      <Environment preset="city" />
      <FloatingMesh />
      <EffectComposer>
        <Bloom luminanceThreshold={0.8} intensity={0.5} />
        <ChromaticAberration offset={[0.001, 0.001]} />
      </EffectComposer>
    </Canvas>
  );
}

// Animated mesh with distortion
function FloatingMesh() {
  const meshRef = useRef();

  useFrame((state) => {
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.5, 4]} />
        <MeshDistortMaterial
          color="#ff3c00"
          distort={0.4}
          speed={2}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    </Float>
  );
}
```

### useScroll + R3F for scroll-driven 3D
```jsx
import { useScroll, ScrollControls, Scroll } from '@react-three/drei';

function ScrollDrivenScene() {
  return (
    <Canvas>
      <ScrollControls pages={5} damping={0.1}>
        <ScrollContent />
        <Scroll html>
          {/* HTML content layered over 3D */}
          <div style={{ position: 'absolute', top: '100vh', left: '10vw' }}>
            <h2>Section 2</h2>
          </div>
        </Scroll>
      </ScrollControls>
    </Canvas>
  );
}

function ScrollContent() {
  const scroll = useScroll();
  const meshRef = useRef();

  useFrame(() => {
    const offset = scroll.offset; // 0 to 1
    meshRef.current.rotation.y = offset * Math.PI * 4;
    meshRef.current.position.z = -offset * 10;
  });

  return <mesh ref={meshRef}><torusKnotGeometry /><meshStandardMaterial /></mesh>;
}
```

---

## 3. GLSL Shader Library

### Animated Noise Background (Liquid feel)
```glsl
// vertex.glsl
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// fragment.glsl — Simplex noise liquid background
varying vec2 vUv;
uniform float uTime;
uniform vec3 uColorA;  // e.g. vec3(0.04, 0.04, 0.04)
uniform vec3 uColorB;  // e.g. vec3(1.0, 0.24, 0.0)

// Simplex 2D noise
vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0+h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = vUv;
  float n = snoise(uv * 3.0 + vec2(uTime * 0.1, uTime * 0.08));
  float n2 = snoise(uv * 6.0 - vec2(uTime * 0.05));
  float combined = n * 0.7 + n2 * 0.3;
  vec3 color = mix(uColorA, uColorB, combined * 0.5 + 0.5);
  gl_FragColor = vec4(color, 1.0);
}
```

```javascript
// Three.js usage
const geometry = new THREE.PlaneGeometry(2, 2);
const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color('#0a0a0a') },
    uColorB: { value: new THREE.Color('#ff3c00') },
  }
});
// In render loop: material.uniforms.uTime.value = clock.getElapsedTime();
```

### Image Distortion / Hover Warp Shader
```glsl
// fragment.glsl — Image distortion on hover
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float uTime;
uniform vec2 uMouse;    // Normalized mouse position
uniform float uHover;   // 0 to 1 lerped value

void main() {
  vec2 uv = vUv;
  vec2 toMouse = uMouse - uv;
  float dist = length(toMouse);
  float strength = smoothstep(0.5, 0.0, dist) * uHover;

  // Ripple distortion toward mouse
  uv += toMouse * strength * 0.15;
  // Add subtle wave
  uv.x += sin(uv.y * 10.0 + uTime * 2.0) * 0.002 * uHover;

  vec4 color = texture2D(uTexture, uv);
  // Chromatic aberration on hover
  float r = texture2D(uTexture, uv + vec2(0.005, 0.0) * uHover).r;
  float b = texture2D(uTexture, uv - vec2(0.005, 0.0) * uHover).b;
  gl_FragColor = vec4(r, color.g, b, color.a);
}
```

### Wireframe + Particle Morph Shader
```glsl
// vertex.glsl — Particle system that morphs between shapes
attribute vec3 aPositionTarget;  // Target shape positions
uniform float uProgress;         // 0 to 1 morph progress
uniform float uTime;

void main() {
  // Lerp between shapes
  vec3 pos = mix(position, aPositionTarget, uProgress);
  // Add turbulence
  pos.x += sin(pos.y * 5.0 + uTime) * 0.02 * (1.0 - uProgress);
  pos.y += cos(pos.x * 5.0 + uTime) * 0.02 * (1.0 - uProgress);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = 2.0 * (300.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}

// fragment.glsl — Soft round particles
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float alpha = 1.0 - smoothstep(0.4, 0.5, d);
  gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
}
```

---

## 4. Particle Systems

### GPU Particle System (Thousands of particles)
```javascript
function createParticleSystem(scene, count = 5000) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const randoms = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Sphere distribution
    const radius = Math.random() * 2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
    randoms[i] = Math.random();
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    uniforms: { uTime: { value: 0 }, uSize: { value: 3.0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,  // Glowing additive particles
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);
  return { particles, material };
}
```

---

## 5. Post-Processing

### R3F Post-Processing Stack
```jsx
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
  Scanline,
  Glitch,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

function PostProcessing({ isGlitching }) {
  return (
    <EffectComposer>
      {/* Bloom for glow effects */}
      <Bloom
        luminanceThreshold={0.6}
        luminanceSmoothing={0.9}
        intensity={1.5}
        blendFunction={BlendFunction.SCREEN}
      />
      {/* Film grain */}
      <Noise opacity={0.04} blendFunction={BlendFunction.SOFT_LIGHT} />
      {/* Vignette */}
      <Vignette offset={0.3} darkness={0.8} />
      {/* Chromatic aberration — always on, slightly */}
      <ChromaticAberration offset={[0.0008, 0.0008]} />
      {/* Glitch on trigger */}
      {isGlitching && <Glitch delay={[0, 0.1]} duration={[0.1, 0.3]} strength={[0.2, 0.5]} />}
    </EffectComposer>
  );
}
```

### Vanilla Three.js Post-Processing
```javascript
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(width, height),
  1.5,   // strength
  0.4,   // radius
  0.85   // threshold
));

// Custom film grain pass
const grainPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uIntensity: { value: 0.035 } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uIntensity;
    varying vec2 vUv;
    float random(vec2 p) { return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453 + uTime); }
    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      float grain = random(vUv) * uIntensity;
      gl_FragColor = vec4(color.rgb + grain - uIntensity * 0.5, color.a);
    }
  `
});
composer.addPass(grainPass);
// In render: grainPass.uniforms.uTime.value = clock.getElapsedTime();
// Use composer.render() instead of renderer.render()
```

---

## 6. Scroll-Synced 3D

```javascript
// Sync Three.js camera with scroll via GSAP ScrollTrigger
const cameraPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 5),
  new THREE.Vector3(2, 1, 3),
  new THREE.Vector3(-1, -1, 1),
  new THREE.Vector3(0, 0, 0),
]);

let scrollProgress = 0;

ScrollTrigger.create({
  trigger: '.webgl-section',
  start: 'top top',
  end: 'bottom bottom',
  scrub: 1,
  onUpdate: (self) => { scrollProgress = self.progress; }
});

// In render loop:
function update() {
  const point = cameraPath.getPoint(scrollProgress);
  camera.position.lerp(point, 0.05);
  camera.lookAt(scene.position);
}
```

---

## 7. Image Distortion (WebGL hover effect)

```javascript
// Full image distortion effect using Three.js + shader
class ImageDistortion {
  constructor(img) {
    this.img = img;
    this.mouse = { x: 0, y: 0, vX: 0, vY: 0 };
    this.init();
  }

  init() {
    const bounds = this.img.getBoundingClientRect();

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.renderer = new THREE.WebGLRenderer({ alpha: true });
    this.renderer.setSize(bounds.width, bounds.height);

    // Replace img with canvas
    this.img.parentNode.insertBefore(this.renderer.domElement, this.img);
    this.img.style.display = 'none';

    const texture = new THREE.TextureLoader().load(this.img.src);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: texture },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: /* inline vertex shader */,
      fragmentShader: /* inline distortion fragment shader */,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    this.scene.add(mesh);
    this.material = material;
    this.animate();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.material.uniforms.uTime.value += 0.016;
    this.renderer.render(this.scene, this.camera);
  }
}
```

---

## 8. 3D Text & Typography

### R3F Text with Drei
```jsx
import { Text, Text3D, Center, Float } from '@react-three/drei';

// Flat text with custom font
function HeroText() {
  return (
    <Text
      font="/fonts/PPEditorialNew-Regular.woff"
      fontSize={1.5}
      letterSpacing={-0.05}
      color="#f0ede8"
      anchorX="center"
      anchorY="middle"
    >
      CREATIVE
    </Text>
  );
}

// Extruded 3D text
function ExtrudedText() {
  return (
    <Center>
      <Text3D
        font="/fonts/optimer_bold.typeface.json"
        size={1}
        height={0.3}
        curveSegments={12}
        bevelEnabled
        bevelThickness={0.02}
        bevelSize={0.02}
      >
        STUDIO
        <meshStandardMaterial metalness={1} roughness={0.1} color="#888" />
      </Text3D>
    </Center>
  );
}
```
