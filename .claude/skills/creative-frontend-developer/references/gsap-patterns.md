# GSAP Complete Patterns Reference

Complete recipe library for award-level GSAP animation — timelines, ScrollTrigger, SplitText, morphing, Flip, cursor effects, page transitions, and debugging.

## Table of Contents
1. [Plugin Registration & Setup](#setup)
2. [Timeline Orchestration](#timelines)
3. [ScrollTrigger Patterns](#scrolltrigger)
4. [SplitText Typography](#splittext)
5. [Morphing & Shape Animation](#morphing)
6. [Flip Plugin (Layout Animation)](#flip)
7. [Magnetic & Cursor Effects](#cursor)
8. [SVG Animation](#svg)
9. [Scroll-Driven Parallax](#parallax)
10. [Advanced Easing](#easing)
11. [Page Transitions](#transitions)
12. [Responsive Animation](#responsive)
13. [Performance Debugging](#debugging)

---

## 1. Setup

```javascript
// Always register all plugins at the top
gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  MorphSVGPlugin,
  DrawSVGPlugin,
  Flip,
  MotionPathPlugin
);

// Lenis + ScrollTrigger sync (critical — never skip this)
const lenis = new Lenis({
  lerp: 0.08,           // Lower = smoother but more sluggish
  wheelMultiplier: 1,
  infinite: false,
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

---

## 2. Timeline Orchestration

### Master Page Entry Timeline
```javascript
function initPageEntry() {
  const tl = gsap.timeline({
    defaults: { ease: 'expo.out', duration: 1 },
    onComplete: () => initScrollAnimations()
  });

  // Phase 1: Reveal structure
  tl.from('.nav', { yPercent: -100, duration: 0.8 })
    // Phase 2: Hero text with stagger
    .from('.hero-title .word', {
      yPercent: 120,
      rotation: 3,
      stagger: 0.07,
      duration: 1.1,
    }, '-=0.5')
    // Phase 3: Supporting elements
    .from('.hero-sub', { opacity: 0, yPercent: 20, duration: 0.7 }, '-=0.6')
    .from('.hero-cta', { opacity: 0, scale: 0.9, duration: 0.5 }, '-=0.4')
    // Phase 4: Background/media
    .from('.hero-media', { scale: 1.15, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.2);

  return tl;
}
```

### Nested Timelines for Modular Scenes
```js
function heroScene() {
  const tl = gsap.timeline();
  tl.from(".hero-bg", { scale: 1.2, duration: 1.5, ease: "power2.out" })
    .from(".hero-title span", { yPercent: 100, stagger: 0.05, duration: 0.8, ease: "power3.out" }, "-=1")
    .from(".hero-line", { scaleX: 0, transformOrigin: "left", duration: 0.6, ease: "power2.inOut" }, "-=0.3");
  return tl;
}

function contentScene() {
  const tl = gsap.timeline();
  tl.from(".content-block", { y: 60, opacity: 0, stagger: 0.15, duration: 0.8, ease: "power2.out" });
  return tl;
}

// Master timeline
const master = gsap.timeline();
master.add(heroScene())
      .add(contentScene(), "-=0.3");
```

### Stagger with Custom Distribution
```javascript
// Radial stagger from center
gsap.from('.grid-item', {
  scale: 0,
  opacity: 0,
  stagger: {
    amount: 1.2,
    from: 'center',  // 'start' | 'end' | 'center' | 'edges' | 'random' | index
    grid: 'auto',
    ease: 'power2.inOut'
  },
  ease: 'back.out(2)',
  duration: 0.8
});
```

---

## 3. ScrollTrigger Patterns

### Pinned Scrollytelling Section
```javascript
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '.story-section',
    start: 'top top',
    end: '+=300%',          // Section holds for 3x its height
    pin: true,
    scrub: 1.5,             // Smoothing lag in seconds
    anticipatePin: 1,
  }
});

tl.from('.story-word', { yPercent: 100, stagger: 0.1 })
  .to('.story-bg', { scale: 1.3, filter: 'blur(8px)' }, 0)
  .to('.story-overlay', { opacity: 0.8 })
  .from('.next-panel', { xPercent: 100 });
```

### Horizontal Scroll Section
```javascript
function initHorizontalScroll() {
  const sections = gsap.utils.toArray('.h-section');
  const totalWidth = sections.length * window.innerWidth;

  gsap.to('.h-track', {
    x: -(totalWidth - window.innerWidth),
    ease: 'none',
    scrollTrigger: {
      trigger: '.h-wrapper',
      start: 'top top',
      end: () => `+=${totalWidth}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    }
  });
}
```

### Clip-Path Reveal
```javascript
gsap.from('.reveal-clip', {
  clipPath: 'inset(0 100% 0 0)',
  ease: 'expo.inOut',
  duration: 1.4,
  scrollTrigger: {
    trigger: '.reveal-clip',
    start: 'top 80%',
    toggleActions: 'play none none reverse',
  }
});
```

### Counter Animation
```javascript
gsap.to('.counter', {
  textContent: 100,
  duration: 2,
  snap: { textContent: 1 },
  ease: 'power2.out',
  scrollTrigger: { trigger: '.counter', start: 'top 80%' },
  onUpdate() {
    this.targets()[0].textContent = Math.round(this.targets()[0].textContent) + '%';
  }
});
```

---

## 4. SplitText Typography

### Character-Level Reveal (Award standard)
```javascript
function revealText(selector, options = {}) {
  const elements = gsap.utils.toArray(selector);

  elements.forEach(el => {
    const split = new SplitText(el, { type: 'chars,words,lines', linesClass: 'line-mask' });

    // Wrap lines in a mask div for clean reveals
    split.lines.forEach(line => {
      const wrapper = document.createElement('div');
      wrapper.style.overflow = 'hidden';
      line.parentNode.insertBefore(wrapper, line);
      wrapper.appendChild(line);
    });

    gsap.from(split.chars, {
      yPercent: 120,
      opacity: 0,
      rotation: options.rotate || 0,
      stagger: { amount: options.staggerAmount || 0.5, from: options.from || 'start' },
      ease: 'expo.out',
      duration: options.duration || 1.2,
      scrollTrigger: options.scrollTrigger || undefined,
      delay: options.delay || 0,
    });
  });
}

// Usage
revealText('.hero-h1', { staggerAmount: 0.8, from: 'random', rotate: 5 });
revealText('.section-title', {
  scrollTrigger: { trigger: '.section-title', start: 'top 85%' }
});
```

### Character-by-Character with rotateX
```js
const split = new SplitText(".headline", { type: "chars" });
gsap.from(split.chars, {
  opacity: 0,
  y: 20,
  rotateX: -90,
  stagger: 0.02,
  duration: 0.5,
  ease: "back.out(1.7)",
  onComplete: () => split.revert() // Clean up DOM
});
```

### Scramble Text Effect
```javascript
// Vanilla fallback (no ScrambleTextPlugin needed):
function scrambleText(el, finalText, duration = 1.2) {
  const chars = '!@#$%^&*ABCDEFGHIJabcdefghij0123456789';
  let iteration = 0;
  const interval = setInterval(() => {
    el.textContent = finalText
      .split('')
      .map((char, i) => {
        if (i < iteration) return finalText[i];
        return chars[Math.floor(Math.random() * chars.length)];
      })
      .join('');
    if (iteration >= finalText.length) clearInterval(interval);
    iteration += 1 / 3;
  }, 30);
}
```

### Kinetic Type on Scroll
```javascript
const split = new SplitText('.kinetic-text', { type: 'chars' });
gsap.to(split.chars, {
  fontVariationSettings: '"wdth" 200, "wght" 900',  // Variable font axes
  stagger: { amount: 0.4, from: 'start' },
  ease: 'none',
  scrollTrigger: {
    trigger: '.kinetic-section',
    start: 'top bottom',
    end: 'bottom top',
    scrub: 1,
  }
});
```

---

## 5. Morphing & Shape Animation

### SVG Path Morphing
```javascript
// MorphSVGPlugin
gsap.to('#shape-a', {
  morphSVG: '#shape-b',
  duration: 1.5,
  ease: 'power2.inOut',
  scrollTrigger: { trigger: '.morph-section', start: 'top center' }
});

// Morph loop
gsap.timeline({ repeat: -1, yoyo: true })
  .to('#blob', { morphSVG: '#blob-2', duration: 3, ease: 'sine.inOut' })
  .to('#blob', { morphSVG: '#blob-3', duration: 3, ease: 'sine.inOut' });
```

### CSS Clip-Path Morphing (No plugin needed)
```css
.blob {
  clip-path: polygon(50% 0%, 85% 15%, 100% 50%, 85% 85%, 50% 100%, 15% 85%, 0% 50%, 15% 15%);
  transition: clip-path 2s cubic-bezier(0.37, 0, 0.63, 1);
}
.blob:hover {
  clip-path: polygon(30% 0%, 70% 10%, 100% 30%, 95% 70%, 70% 100%, 30% 90%, 5% 70%, 0% 30%);
}
```

---

## 6. Flip Plugin (Layout Animation)

```javascript
// Animate between two completely different layout states
function animateToState() {
  const state = Flip.getState('.card');      // Capture current state
  container.classList.toggle('grid-view');   // Change layout
  Flip.from(state, {                         // Animate from old to new
    duration: 0.8,
    ease: 'expo.inOut',
    stagger: 0.04,
    absolute: true,
    onEnter: (elements) => gsap.fromTo(elements, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5 }),
    onLeave: (elements) => gsap.to(elements, { opacity: 0, scale: 0.8, duration: 0.5 })
  });
}
```

---

## 7. Magnetic & Cursor Effects

### Magnetic Button with quickTo
```js
const button = document.querySelector(".magnetic-btn");
const xTo = gsap.quickTo(button, "x", { duration: 0.4, ease: "power3.out" });
const yTo = gsap.quickTo(button, "y", { duration: 0.4, ease: "power3.out" });

button.addEventListener("mousemove", (e) => {
  const { left, top, width, height } = button.getBoundingClientRect();
  const x = (e.clientX - (left + width / 2)) * 0.3;
  const y = (e.clientY - (top + height / 2)) * 0.3;
  xTo(x);
  yTo(y);
});

button.addEventListener("mouseleave", () => {
  xTo(0);
  yTo(0);
});
```

### Custom Cursor with Hover States
```js
const cursor = document.querySelector(".custom-cursor");
const xTo = gsap.quickTo(cursor, "x", { duration: 0.2, ease: "power2.out" });
const yTo = gsap.quickTo(cursor, "y", { duration: 0.2, ease: "power2.out" });

window.addEventListener("mousemove", (e) => {
  xTo(e.clientX);
  yTo(e.clientY);
});

// Scale on hover targets
document.querySelectorAll("[data-cursor-hover]").forEach(el => {
  el.addEventListener("mouseenter", () => gsap.to(cursor, { scale: 2, duration: 0.3 }));
  el.addEventListener("mouseleave", () => gsap.to(cursor, { scale: 1, duration: 0.3 }));
});
```

---

## 8. SVG Animation

### Path Drawing
```js
gsap.from(".svg-path", {
  drawSVG: "0%",
  duration: 1.5,
  ease: "power2.inOut",
  stagger: 0.2
});
```

### Shape Morphing
```js
gsap.to(".shape", {
  morphSVG: ".target-shape",
  duration: 1,
  ease: "power2.inOut"
});
```

---

## 9. Scroll-Driven Parallax

```js
// Multi-layer parallax using data attributes
gsap.utils.toArray("[data-speed]").forEach(el => {
  const speed = parseFloat(el.dataset.speed);
  gsap.to(el, {
    yPercent: speed * 50,
    ease: "none",
    scrollTrigger: {
      trigger: el.closest("section"),
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true
    }
  });
});
```

---

## 10. Advanced Easing

```javascript
// Custom eases — use these instead of defaults
gsap.registerEase('flicker', (t) => {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
});

// Best eases for premium feel:
// Entrances:   expo.out, power4.out, back.out(1.5)
// Exits:       expo.in, power4.in
// Scrub/loops: sine.inOut, power1.inOut, none
// Spring:      elastic.out(1, 0.4), back.out(2)

// CustomEase for signature feel
CustomEase.create('premium', 'M0,0 C0.16,1 0.3,1 1,1'); // Very quick with no overshoot
CustomEase.create('bounce-in', 'M0,0 C0.8,0 0.2,1.4 1,1'); // Slight overshoot
```

---

## 11. Page Transitions

```javascript
// Barba.js-compatible page transition with GSAP
const pageTransition = {
  leave(data) {
    return gsap.to(data.current.container, {
      opacity: 0,
      yPercent: -5,
      duration: 0.5,
      ease: 'power2.in'
    });
  },
  enter(data) {
    gsap.set(data.next.container, { opacity: 0, yPercent: 5 });
    return gsap.to(data.next.container, {
      opacity: 1,
      yPercent: 0,
      duration: 0.8,
      ease: 'expo.out'
    });
  }
};

// Curtain transition (more dramatic)
const curtainTransition = {
  leave() {
    return gsap.to('.curtain', {
      scaleY: 1,
      transformOrigin: 'bottom center',
      duration: 0.6,
      ease: 'expo.in'
    });
  },
  enter() {
    return gsap.to('.curtain', {
      scaleY: 0,
      transformOrigin: 'top center',
      duration: 0.8,
      ease: 'expo.out',
      delay: 0.1
    });
  }
};
```

---

## 12. Responsive Animation with matchMedia

```js
ScrollTrigger.matchMedia({
  // Desktop
  "(min-width: 1024px)": function() {
    gsap.to(".parallax-element", {
      yPercent: -30,
      scrollTrigger: { trigger: ".section", scrub: true }
    });
  },
  // Mobile — simpler animation
  "(max-width: 1023px)": function() {
    gsap.from(".parallax-element", {
      opacity: 0,
      y: 20,
      scrollTrigger: { trigger: ".section", toggleActions: "play none none none" }
    });
  },
  // Reduced motion — minimal or no animation
  "(prefers-reduced-motion: reduce)": function() {
    gsap.set(".parallax-element", { clearProps: "all" });
  }
});
```

---

## 13. Performance Debugging

### ScrollTrigger Debugging
```js
ScrollTrigger.defaults({
  markers: true // Enable in dev only — shows trigger points
});

// Monitor active instances
console.log("Active ScrollTriggers:", ScrollTrigger.getAll().length);
```

### Memory Leak Detection
```js
// Log active GSAP instances periodically during dev
setInterval(() => {
  console.log({
    tweens: gsap.globalTimeline.getChildren(true).length,
    scrollTriggers: ScrollTrigger.getAll().length
  });
}, 5000);
```

---

## 14. GSAP + Lenis + Framer Motion Triple-Stack (drinksom.eu)

All three libraries coexist. Each handles what it does best:

```javascript
// 1. Lenis — smooth scroll, synced to GSAP ticker
const lenis = new Lenis({
  lerp: 0.1,
  smoothWheel: true,
  syncTouch: false,
  autoRaf: false,  // CRITICAL: manual RAF via GSAP ticker
});

// 2. Sync Lenis to GSAP ticker
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);  // Prevents frame-time normalization jank

// 3. GSAP handles complex scroll timelines
gsap.to('.parallax', {
  yPercent: -30,
  scrollTrigger: { trigger: '.section', scrub: 1.5 }
});

// 4. Framer Motion handles React component mount/unmount
// (in JSX — see motion-patterns.md)
```

### When to use which:
- **Lenis**: Smooth scroll feel, scroll locking, scroll-to navigation
- **GSAP**: Complex timelines, pinned sections, scroll-scrub, SVG, batch reveals
- **Framer Motion**: Component enter/exit, layout animations, gestures, `whileInView`

---

## 15. Barba.js + GSAP Page Transitions (apes.bahaasamir.me)

SPA-like navigation between pages with coordinated GSAP animations:

```javascript
import barba from '@barba/core';

barba.init({
  transitions: [{
    name: 'default',
    async leave(data) {
      // Animate out current page
      await gsap.to(data.current.container, {
        opacity: 0,
        yPercent: -5,
        duration: 0.5,
        ease: 'power2.in'
      });
      // Kill all current page ScrollTriggers
      ScrollTrigger.getAll().forEach(t => t.kill());
    },
    async enter(data) {
      // Set initial state
      gsap.set(data.next.container, { opacity: 0, yPercent: 5 });
      // Animate in new page
      await gsap.to(data.next.container, {
        opacity: 1,
        yPercent: 0,
        duration: 0.8,
        ease: 'expo.out'
      });
      // Re-initialize scroll animations for new page
      initScrollAnimations();
    },
    async once(data) {
      // First page load — run preloader then entry
      await initPreloader();
      initScrollAnimations();
    }
  }]
});
```

---

## 16. Blob URL Image Optimization (apes.bahaasamir.me)

Fetch images and convert to blob URLs for card grids — avoids re-requests:

```javascript
async function loadImageAsBlob(url) {
  const response = await fetch(url);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

// Pre-load all card images as blobs
async function initCardGrid() {
  const cards = document.querySelectorAll('.card');
  const urls = Array.from(cards).map(c => c.dataset.image);

  const blobUrls = await Promise.all(urls.map(loadImageAsBlob));

  cards.forEach((card, i) => {
    card.querySelector('.card__face--front').style.backgroundImage = `url(${blobUrls[i]})`;
  });
}
```

---

## 17. Custom Easing Collection from Award Sites

```javascript
// From apes.bahaasamir.me — primary site-wide ease
const apesEase = "cubic-bezier(.22, .61, .36, 1)";

// From drinksom.eu — GSAP ease names used
// power2.out, power3.out, expo.out, sine.inOut
// Custom lerp for smooth transitions:
function lerp(current, target, factor = 0.1) {
  return current + (target - current) * factor;
}
// Quint ease-out via math:
function quintOut(t) {
  return 1 - Math.pow(1 - t, 5);
}

// From obsidianassembly.com — CSS variable easing system
// See SKILL.md section 5.11 for full table
```
