# Performance Reference for Creative Frontend

Optimization strategies for heavy WebGL, shader, and animation sites.

## Critical Rules

1. **Target 60fps always** — profile with Chrome DevTools before shipping
2. **GPU > CPU** — push work to shaders and compositor, not JavaScript
3. **Lazy load WebGL** — don't init Three.js until user reaches that section
4. **Reduce motion** — always respect `prefers-reduced-motion`
5. **Mobile is different** — lower pixel ratio, simpler shaders, no particles

---

## CSS Performance

```css
/* Promote animated elements to GPU layer */
.animated {
  will-change: transform, opacity;  /* Use sparingly — only on actively animating elements */
  transform: translateZ(0);         /* Force GPU composite layer */
}

/* Remove will-change after animation completes to free GPU memory */
/* In GSAP: onComplete: () => el.style.willChange = 'auto' */

/* Use transform instead of position for animation */
/* BAD:  { left: '100px' } — triggers layout */
/* GOOD: { x: 100 } — compositor only */

/* Prefer opacity + transform — the only CSS props that don't trigger layout/paint */
```

## GSAP Performance

```javascript
// Use gsap.set() instead of CSS for initial states (avoids FOUC)
gsap.set('.element', { opacity: 0, yPercent: 20 });

// Batch ScrollTrigger refreshes
ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });

// Always use invalidateOnRefresh for responsive layouts
ScrollTrigger.create({
  trigger: '.section',
  end: () => `+=${document.querySelector('.section').offsetHeight}`,
  invalidateOnRefresh: true,
});

// Kill ScrollTriggers on page leave (SPA critical)
ScrollTrigger.getAll().forEach(t => t.kill());
```

## Three.js Performance

```javascript
// Geometry: reuse, don't recreate
const sharedGeometry = new THREE.BoxGeometry(1, 1, 1);
// Reuse for all boxes — don't create new geometries in loops

// Texture: reuse the TextureLoader instance
const loader = new THREE.TextureLoader();
// loader.load() caches automatically

// Dispose when done (memory leak prevention)
function cleanupScene() {
  scene.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material.dispose();
    }
  });
  renderer.dispose();
}

// Pixel ratio — never exceed 2x on mobile
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Shadows are expensive — only if needed, limit shadow map size
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
light.shadow.mapSize.set(1024, 1024);  // Not 2048 unless necessary

// Freeze geometry that doesn't change
geometry.attributes.position.needsUpdate = false;

// Use InstancedMesh for many identical objects
const mesh = new THREE.InstancedMesh(geometry, material, 1000);
// Update with matrix per instance — massively faster than 1000 separate meshes
```

## Shader Performance

```glsl
// Precision: use mediump where possible
precision mediump float;  // Not highp unless needed for shaders

// Avoid branching (if/else) in fragment shaders
// BAD:
// if (uv.x > 0.5) color = colorA; else color = colorB;
// GOOD:
// color = mix(colorB, colorA, step(0.5, uv.x));

// Precompute values outside loops
// Avoid texture lookups in loops
// Use built-in GLSL functions (sin, cos, dot, mix) — they're hardware-accelerated
```

## Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

```javascript
// Check in JS before initializing heavy animations
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReduced) {
  initParticleSystem();
  initScrollAnimations();
} else {
  // Simple fade-in fallbacks only
  gsap.from('.element', { opacity: 0, duration: 0.3 });
}
```

## Mobile Optimization

```javascript
const isMobile = window.innerWidth < 768;

const config = {
  particleCount: isMobile ? 500 : 5000,
  shaderComplexity: isMobile ? 'simple' : 'full',
  postProcessing: !isMobile,
  pixelRatio: isMobile ? 1 : Math.min(window.devicePixelRatio, 2),
};

// Swap vertex shader complexity based on device
const fragmentShader = isMobile ? simpleFrag : complexFrag;
```

## Lazy WebGL Initialization

```javascript
// Don't init Three.js on page load — wait until section is visible
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      import('./webgl-scene.js').then(({ initScene }) => initScene(entry.target));
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.webgl-section').forEach(el => observer.observe(el));
```

## Loading Strategy

```javascript
// Preload critical assets before animation starts
async function preload(assets) {
  const loader = new THREE.TextureLoader();
  return Promise.all(
    assets.map(url => new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    }))
  );
}

// Don't start animation until assets ready
const textures = await preload(['/hero-texture.jpg', '/env-map.hdr']);
initScene(textures);
```

---

## CSS Containment (obsidianassembly.com)

Aggressive use of `contain` limits browser layout/paint recalculation scope:

```css
/* Paint containment — browser won't repaint outside this element's box */
.scroll-section { contain: paint; }

/* Paint + layout — most restrictive, best performance */
.card-container { contain: paint layout; }

/* Layout only — prevents layout changes from propagating to siblings */
.content-block { contain: layout; }
```

**When to use:**
- `contain: paint` — on any element with scroll-driven animations or transforms
- `contain: layout` — on grid/flex containers whose children animate independently
- `contain: paint layout` — on pinned/sticky sections for maximum isolation

---

## Canvas 2D vs SVG Filter Grain Performance

| Method | CPU | GPU | Bundle | Quality |
|--------|-----|-----|--------|---------|
| SVG filter (`feTurbulence`) | Low | Medium | 0KB (inline) | Static pattern |
| Canvas 2D (`Uint32Array`) | Medium | Low | ~200 bytes JS | Organic, animated |
| WebGL grain (shader) | Low | High | ~1KB shader | Best quality |

**Recommendation:** Canvas 2D grain (drinksom.eu pattern) is best balance — more organic than SVG, lighter than WebGL. Keep opacity at 0.03-0.05.

---

## Blob URL Image Strategy (apes.bahaasamir.me)

Convert fetched images to blob URLs for card grids:

```javascript
// Benefits:
// 1. Images cached as blobs — no re-requests on DOM manipulation
// 2. Enables canvas manipulation without CORS issues
// 3. Background-image changes don't trigger network requests
async function preloadAsBlob(url) {
  const res = await fetch(url);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

// Remember to revoke when done to free memory:
// URL.revokeObjectURL(blobUrl);
```

---

## Single-Bundle Architecture (apes.bahaasamir.me)

For maximum performance on single-page creative sites:
- Inline all CSS as `<style>` tag (~36KB) — eliminates render-blocking stylesheet request
- Bundle all JS into single `app.js` — one request, one parse
- All images WebP format — 25-35% smaller than JPEG
- Preconnect to font CDN: `<link rel="preconnect" href="https://fonts.googleapis.com/">`
- Only external script: analytics beacon

---

## iOS Viewport Height Fix

Both apes.bahaasamir.me and drinksom.eu solve the mobile 100vh problem:

```javascript
// Method 1: --vh variable (apes.bahaasamir.me)
function setVH() {
  document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
}
window.addEventListener('resize', setVH);
setVH();

// CSS usage:
// height: calc(var(--vh, 1vh) * 100);

// Method 2: --vvh variable with ResizeObserver (drinksom.eu)
const ro = new ResizeObserver(() => {
  document.documentElement.style.setProperty('--vvh', `${window.innerHeight * 0.01}px`);
});
ro.observe(document.documentElement);
```

---

## Self-Hosted Assets Strategy (obsidianassembly.com)

Zero CDN dependencies — everything served from same origin:
- All fonts self-hosted at `/fonts/` as WOFF2
- All images at `/images/` as WebP
- No Google Fonts, no CDN, no external dependencies
- **Benefit:** Zero DNS lookups, zero connection overhead, works offline after first load
- **Tradeoff:** Must configure proper cache headers and compression on server

---

## Marquee Sub-Pixel Rendering Hack

```css
@keyframes marquee {
  0%   { transform: translate3d(25%, 0, 0) rotate(.01deg); }
  100% { transform: translate3d(-25%, 0, 0) rotate(.01deg); }
}
```
The `rotate(.01deg)` forces sub-pixel rendering and prevents jank during continuous translate animations. Used on both obsidianassembly.com and apes.bahaasamir.me.
