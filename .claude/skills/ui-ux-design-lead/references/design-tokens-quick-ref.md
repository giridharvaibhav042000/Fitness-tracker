# Design Tokens Quick Reference

Shorthand reference for common design decisions. Copy-paste ready.

## Typography Presets

### Warm Friendly (Cakemyday-style)
```
--font-display: 'Laila', serif;
--font-ui: 'Inter', sans-serif;
--font-accent: 'Chivo', sans-serif;

--text-display: 600 64px/74px var(--font-display);  letter-spacing: -1.28px;
--text-h1: 600 52px/78px var(--font-display);        letter-spacing: -1.04px;
--text-h2: 600 36px/46px var(--font-display);         letter-spacing: -0.72px;
--text-h3: 500 24px/37px var(--font-display);         letter-spacing: -0.48px;
--text-body: 500 16px/24px var(--font-display);       letter-spacing: 0;
--text-caption: 500 14px/22px var(--font-display);    letter-spacing: -0.28px;
--text-feature-number: 500 48px/auto var(--font-accent); letter-spacing: -0.96px;
```

### Bold Editorial (Company Outing-style)
```
--font-display: 'Playfair Display', serif;
--font-ui: 'Source Sans 3', sans-serif;

--text-display: 700 64px/72px var(--font-display);   letter-spacing: -1.5px;
--text-h1: 600 48px/56px var(--font-display);         letter-spacing: -1.0px;
--text-h2: 600 36px/44px var(--font-display);         letter-spacing: -0.72px;
--text-h3: 600 24px/32px var(--font-ui);              letter-spacing: -0.48px;
--text-body: 400 16px/26px var(--font-ui);            letter-spacing: 0;
--text-caption: 500 13px/20px var(--font-ui);         letter-spacing: 0.5px;
```

### Clean Professional (TH Stensland-style)
```
--font-display: 'Libre Baskerville', serif;
--font-ui: 'Karla', sans-serif;

--text-display: 400 56px/64px var(--font-display);   letter-spacing: -0.5px;
--text-h1: 700 40px/48px var(--font-ui);              letter-spacing: -0.8px;
--text-h2: 700 28px/36px var(--font-ui);              letter-spacing: -0.56px;
--text-h3: 600 20px/28px var(--font-ui);              letter-spacing: -0.4px;
--text-body: 400 16px/26px var(--font-ui);            letter-spacing: 0;
--text-caption: 500 12px/18px var(--font-ui);         letter-spacing: 0.3px;
```

### Corporate SaaS (Diabos-style)
```
--font-display: 'DM Sans', sans-serif;
--font-ui: 'DM Sans', sans-serif;

--text-display: 700 56px/64px var(--font-display);   letter-spacing: -1.12px;
--text-h1: 700 44px/52px var(--font-display);         letter-spacing: -0.88px;
--text-h2: 500 32px/40px var(--font-ui);              letter-spacing: -0.64px;
--text-h3: 500 22px/30px var(--font-ui);              letter-spacing: -0.44px;
--text-body: 400 16px/26px var(--font-ui);            letter-spacing: 0;
--text-caption: 500 14px/20px var(--font-ui);         letter-spacing: 0;
```

## Color Palette Presets

### Warm Cream
```
--color-bg:       #FFF8F5;
--color-surface:  #FDE0DA;
--color-text:     #412B23;
--color-text-sub: #7C4731;
--color-accent:   #C24612;
--color-highlight: #E8F3B5;
--color-dark-bg:  #4C362E;
```

### Editorial Beige
```
--color-bg:       #F3EFEB;
--color-surface:  #FFFFFF;
--color-text:     #1A1A1A;
--color-text-sub: #6B6B6B;
--color-accent:   #D4E157;
--color-dark-bg:  #111111;
--color-dark-text: #FFFFFF;
```

### Navy Professional
```
--color-bg:       #FFFFFF;
--color-surface:  #001C31;
--color-text:     #0F0F0F;
--color-text-sub: #5A6B7B;
--color-accent:   #2E7D9B;
--color-dark-bg:  #001C31;
--color-dark-text: #FFFFFF;
```

### Maritime Corporate
```
--color-bg:       #FFFFFF;
--color-surface:  #F4F7FA;
--color-text:     #1A1A1A;
--color-text-sub: #5F6B7A;
--color-accent:   #1E6B8A;
--color-cta:      #E8573A;
--color-dark-bg:  #0A1628;
--color-dark-text: #FFFFFF;
```

## Shadow Presets
```
--shadow-card:     0 4px 40px rgba(0,0,0,0.08);
--shadow-card-hover: 0 8px 48px rgba(0,0,0,0.12);
--shadow-dropdown: 0 8px 32px rgba(0,0,0,0.12);
--shadow-modal:    0 16px 64px rgba(0,0,0,0.16);
--shadow-navbar:   0 -1px 70px rgba(0,0,0,0.14);
--shadow-subtle:   0 1px 3px rgba(0,0,0,0.04);
```

## Border Radius Presets
```
--radius-sm:   6px;    /* tags, small inputs */
--radius-md:   12px;   /* cards, buttons, containers */
--radius-lg:   20px;   /* large cards, sections */
--radius-pill: 100px;  /* pill buttons, badges */
--radius-full: 9999px; /* circles, avatars */
```

## Spacing Scale (8px base)
```
--space-1:  4px;
--space-2:  8px;
--space-3:  12px;
--space-4:  16px;
--space-5:  20px;
--space-6:  24px;
--space-8:  32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
--space-30: 120px;
--space-40: 160px;
```

## Grid Preset
```
--grid-cols:    12;
--grid-gutter:  20px;   /* standard */
--grid-gutter-premium: 32px;  /* premium feel */
--grid-margin:  90px;
--grid-width:   1440px;
--grid-content: 1260px; /* 1440 - 2×90 */
```

## Animation Presets
```
/* Micro-interaction */
--transition-fast: 150ms ease-out;

/* UI state change */
--transition-normal: 250ms ease-out;

/* Section reveal */
--transition-reveal: 700ms cubic-bezier(0.16, 1, 0.3, 1);

/* Spring physics (CSS approximation) */
--transition-spring: 600ms cubic-bezier(0.34, 1.56, 0.64, 1);

/* Figma spring params */
/* Natural:  mass=1, stiffness=21.6, damping=9.3,  duration=2.4s */
/* Snappy:   mass=1, stiffness=100,  damping=15,   duration=0.5s */
/* Balanced: mass=1, stiffness=50,   damping=12,   duration=1.0s */

/* Ticker/marquee */
--ticker-speed: 30s linear infinite;
```

## Image Treatment
```
/* Noise overlay (CSS) */
.image-noise::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,..."); /* noise SVG */
  opacity: 0.15;
  mix-blend-mode: multiply;
  pointer-events: none;
}

/* Gradient overlay for text-on-image */
.image-overlay::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%);
}
```
