# Framer Motion Advanced Patterns

Production-grade animation patterns for React with Framer Motion.

## Table of Contents
1. [Orchestration & Variants](#orchestration)
2. [Layout Animations](#layout)
3. [Shared Element Transitions](#shared-element)
4. [Scroll-Driven Animation (useScroll)](#scroll)
5. [Gesture Interactions](#gestures)
6. [Exit Animations (AnimatePresence)](#exit)
7. [Custom Easing & Springs](#easing)
8. [GSAP + Framer Motion Together](#hybrid)

---

## 1. Orchestration & Variants

### Staggered Children Pattern
```jsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,       // Delay between each child
      delayChildren: 0.3,          // Initial delay
      when: 'beforeChildren',
    }
  },
  exit: {
    opacity: 0,
    transition: { staggerChildren: 0.04, staggerDirection: -1 }  // Reverse on exit
  }
};

const itemVariants = {
  hidden: { y: 40, opacity: 0, filter: 'blur(8px)' },
  visible: {
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 200, damping: 20 }
  },
  exit: { y: -20, opacity: 0 }
};

function StaggeredGrid({ items }) {
  return (
    <motion.ul variants={containerVariants} initial="hidden" animate="visible" exit="exit">
      {items.map(item => (
        <motion.li key={item.id} variants={itemVariants}>
          {item.content}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

### Dynamic Variants Based on Props
```jsx
// Directional slide based on which direction you're navigating
const pageVariants = (direction) => ({
  initial: { x: direction > 0 ? '100%' : '-100%', opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: direction > 0 ? '-100%' : '100%', opacity: 0 },
});

const transition = {
  type: 'tween',
  ease: [0.16, 1, 0.3, 1],  // expo.out
  duration: 0.6
};
```

---

## 2. Layout Animations

### Animated List (items add/remove with layout)
```jsx
function AnimatedList({ items }) {
  return (
    <motion.ul layout>
      <AnimatePresence>
        {items.map(item => (
          <motion.li
            key={item.id}
            layout                          // Animate layout changes
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {item.content}
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}
```

### Accordion with Layout Animation
```jsx
function Accordion({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div layout onClick={() => setIsOpen(!isOpen)} className="accordion">
      <motion.h3 layout="position">{title}</motion.h3>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
```

---

## 3. Shared Element Transitions (layoutId)

```jsx
// Click a card to expand it — elements transition between states
function Gallery() {
  const [selected, setSelected] = useState(null);

  return (
    <>
      <div className="grid">
        {items.map(item => (
          <motion.div
            key={item.id}
            layoutId={`card-${item.id}`}            // Shared ID
            onClick={() => setSelected(item)}
            className="card"
          >
            <motion.img layoutId={`img-${item.id}`} src={item.image} />
            <motion.h3 layoutId={`title-${item.id}`}>{item.title}</motion.h3>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div className="overlay" onClick={() => setSelected(null)}>
            <motion.div
              layoutId={`card-${selected.id}`}    // Same ID — morphs from card
              className="card-expanded"
            >
              <motion.img layoutId={`img-${selected.id}`} src={selected.image} />
              <motion.h3 layoutId={`title-${selected.id}`}>{selected.title}</motion.h3>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {selected.description}
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

---

## 4. Scroll-Driven Animation (useScroll)

### Parallax with useScroll + useTransform
```jsx
import { useScroll, useTransform, useSpring, motion } from 'framer-motion';

function ParallaxHero() {
  const { scrollY } = useScroll();

  // Transform scroll position to style values
  const y = useTransform(scrollY, [0, 500], [0, -200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const scale = useTransform(scrollY, [0, 300], [1, 1.15]);

  // Smooth the transform with spring
  const smoothY = useSpring(y, { stiffness: 100, damping: 30 });

  return (
    <div className="hero">
      <motion.div style={{ y: smoothY, opacity, scale }} className="hero-media">
        <img src="/hero.jpg" alt="" />
      </motion.div>
      <motion.h1 style={{ y: useTransform(scrollY, [0, 300], [0, -100]), opacity }}>
        STUDIO
      </motion.h1>
    </div>
  );
}
```

### Section-Based Progress
```jsx
function ScrollProgress() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],  // When target enters/leaves viewport
  });

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [0.8, 1]);

  return (
    <section ref={ref}>
      <motion.div style={{ opacity, scale }}>
        Content that fades in and out
      </motion.div>
    </section>
  );
}
```

### Horizontal scroll with Framer Motion
```jsx
function HorizontalScroll() {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: targetRef });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-75%']);

  return (
    <section ref={targetRef} style={{ height: '500vh' }}>
      <div style={{ position: 'sticky', top: 0, overflow: 'hidden' }}>
        <motion.div style={{ x, display: 'flex', width: '400%' }}>
          {panels.map(panel => (
            <div key={panel.id} style={{ width: '100vw', height: '100vh' }}>
              {panel.content}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
```

---

## 5. Gesture Interactions

### Drag with Constraints
```jsx
function DraggableCard() {
  const constraintsRef = useRef(null);

  return (
    <div ref={constraintsRef} className="drag-container">
      <motion.div
        drag
        dragConstraints={constraintsRef}
        dragElastic={0.2}
        dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }}
        whileDrag={{ scale: 1.05, rotate: 3, zIndex: 100 }}
        whileHover={{ scale: 1.02 }}
        className="card"
      />
    </div>
  );
}
```

### Magnetic Button (Framer Motion version)
```jsx
function MagneticButton({ children }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 300, damping: 30 });
  const smoothY = useSpring(y, { stiffness: 300, damping: 30 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * 0.3);
    y.set((e.clientY - cy) * 0.3);
  };

  const handleMouseLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.button
      style={{ x: smoothX, y: smoothY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.button>
  );
}
```

### Cursor Follower
```jsx
function CustomCursor() {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 25 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 25 });

  useEffect(() => {
    const move = (e) => { mouseX.set(e.clientX); mouseY.set(e.clientY); };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  return (
    <motion.div
      className="cursor"
      style={{
        position: 'fixed',
        left: smoothX,
        top: smoothY,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  );
}
```

---

## 6. Exit Animations (AnimatePresence)

```jsx
// Page transition wrapper
function PageWrapper({ children, pathname }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, filter: 'blur(8px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(8px)' }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
```

---

## 7. Custom Easing & Springs

```jsx
// Spring configs for different feels
const springs = {
  snappy:  { type: 'spring', stiffness: 400, damping: 30 },
  bouncy:  { type: 'spring', stiffness: 200, damping: 15 },
  slow:    { type: 'spring', stiffness: 80,  damping: 20 },
  wobbly:  { type: 'spring', stiffness: 150, damping: 8  },
};

// Custom cubic bezier eases
const eases = {
  smooth:    [0.16, 1, 0.3, 1],       // expo.out equivalent
  inOut:     [0.87, 0, 0.13, 1],      // expo.inOut equivalent
  backOut:   [0.34, 1.56, 0.64, 1],   // back.out with overshoot
  sineInOut: [0.37, 0, 0.63, 1],
};
```

---

## 8. Text Reveal with Blur (drinksom.eu pattern)

Premium text entrance combining blur + opacity for a focus-pull effect:

```jsx
import { motion } from 'framer-motion';

const blurRevealVariants = {
  hidden: {
    opacity: 0,
    filter: 'blur(4px)',
    y: 10,
  },
  visible: (i) => ({
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      delay: i * 0.05,
    }
  }),
};

function BlurRevealText({ text }) {
  const words = text.split(' ');
  return (
    <motion.p initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-5% 0px -90% 0px' }}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          custom={i}
          variants={blurRevealVariants}
          style={{ display: 'inline-block', marginRight: '0.3em' }}
        >
          {word}
        </motion.span>
      ))}
    </motion.p>
  );
}
```

### IntersectionObserver with Granular Thresholds (drinksom.eu)
```jsx
// For precise scroll-triggered reveals, use granular thresholds
const ref = useRef(null);
const { scrollYProgress } = useScroll({
  target: ref,
  offset: ['start end', 'end start'],
});

// With 11 threshold steps for smooth progress tracking
<motion.div
  whileInView="visible"
  viewport={{
    once: true,
    amount: Array.from({ length: 11 }, (_, i) => i / 10),
    margin: '-5% 0px -90% 0px',
  }}
/>
```

---

## 9. GSAP + Framer Motion Together

```jsx
// Use Framer Motion for React component animations
// Use GSAP for complex scroll sequences and timeline control
// They don't conflict — use both freely

import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

function HybridSection() {
  const gsapRef = useRef(null);

  useEffect(() => {
    // GSAP for complex scroll choreography
    const ctx = gsap.context(() => {
      gsap.from('.gsap-element', {
        yPercent: 100,
        scrollTrigger: {
          trigger: gsapRef.current,
          start: 'top 80%',
        }
      });
    }, gsapRef);
    return () => ctx.revert();  // Always cleanup GSAP in React
  }, []);

  return (
    <section ref={gsapRef}>
      {/* Framer Motion for component-level animations */}
      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        Both libraries, harmoniously
      </motion.h2>
      <div className="gsap-element">GSAP-controlled</div>
    </section>
  );
}
```
