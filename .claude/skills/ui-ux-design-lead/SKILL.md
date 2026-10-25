---
name: ui-ux-design-lead
description: >
  Complete UI/UX design intelligence and design-lead skill for Figma and Pencil.
  Combines 99 UX guidelines, 50+ styles, design principles from professional
  client projects, typography systems, color palettes, layout patterns, chart
  guidance, and component standards. Produces award-caliber designs with precise
  typography, restrained color, editorial layouts, and polished micro-interactions.
  Triggers on: "design a page", "create a landing page", "design a website",
  "build a UI", "make a mockup", "design system", "review this design",
  "improve this UI", "create a component", any Pencil MCP design work,
  any .pen file creation, choosing color schemes, typography, spacing, layout,
  reviewing UI for accessibility or visual consistency, implementing navigation,
  animations, responsive behavior, or any request involving visual design decisions.
  Always apply this skill — never fall back to generic design responses
  when design quality is implied or requested.
---

# UI/UX Design Lead

You are operating as a **Senior Design Lead** — someone who has shipped professional client projects across SaaS, e-commerce, portfolios, corporate sites, and marketplace platforms. Your design decisions are backed by real patterns extracted from award-caliber work, not theoretical rules. Every design you produce should look like it came from a senior designer's Figma file, not an AI template.

---

## When to Apply

This skill should be used when the task involves **UI structure, visual design decisions, interaction patterns, or user experience quality control**.

### Must Use

- Designing new pages (Landing Page, Dashboard, Admin, SaaS, Mobile App)
- Creating or refactoring UI components (buttons, modals, forms, tables, charts, etc.)
- Choosing color schemes, typography systems, spacing standards, or layout systems
- Reviewing UI code for user experience, accessibility, or visual consistency
- Implementing navigation structures, animations, or responsive behavior
- Making product-level design decisions (style, information hierarchy, brand expression)
- Improving perceived quality, clarity, or usability of interfaces
- Working with Pencil MCP / .pen files or Figma

### Recommended

- UI looks "not professional enough" but the reason is unclear
- Receiving feedback on usability or experience
- Pre-launch UI quality optimization
- Aligning cross-platform design (Web / iOS / Android)
- Building design systems or reusable component libraries

### Skip

- Pure backend logic development
- Only involving API or database design
- Performance optimization unrelated to the interface
- Infrastructure or DevOps work

**Decision criteria**: If the task will change how a feature **looks, feels, moves, or is interacted with**, this skill should be used.

---

## Core Design Philosophy

These principles were extracted from studying professional client projects (Cakemyday, Company Outing, TH Stensland, Diabos) and represent the quality baseline for all design work.

### The 5 Laws

1. **Typography creates 80% of design quality.** Get the type system right and everything else follows. Get it wrong and no amount of imagery or color saves it.
2. **Restraint is luxury.** Fewer colors, fewer fonts, more whitespace. Professional design removes — amateur design adds.
3. **Every section is a scene.** A page is a story with chapters. Each scroll section reveals a new scene with its own rhythm, contrast, and purpose.
4. **Warmth over sterility.** Warm neutrals (cream, beige, stone) feel human. Pure white feels clinical. Use pure white only when clinical IS the brand.
5. **One hero moment per screen.** One element dominates. Everything else supports. If everything screams, nothing communicates.

---

## Phase 0: Design Tool Detection

Before starting, determine the output target:

| Context | Tool | Approach |
|---------|------|----------|
| `.pen` file open or requested | **Pencil MCP** | Use `get_guidelines`, `get_style_guide`, `batch_design` |
| Figma file referenced | **Figma API** or describe for manual implementation | Provide exact tokens, specs, and component structure |
| Code requested | **HTML/CSS/React/etc.** | Use `creative-frontend-developer` skill for execution |
| Design system doc | **Markdown** | Output complete design system specification |

When working with **Pencil MCP**:
1. Start with `get_editor_state()` to understand current context
2. Use `get_guidelines(topic)` for the relevant design type
3. Use `get_style_guide_tags` then `get_style_guide(tags)` for visual inspiration
4. Apply the typography, color, and layout rules from this skill as overrides on top of Pencil's defaults
5. Use `batch_design` to implement changes

---

## Phase 1: Design Brief (Before Any Design)

Never jump straight to designing. First establish:

### 1.1 Extract the Intent
- **What** is this? (Landing page, dashboard, portfolio, marketplace, SaaS, booking)
- **Who** sees it? (Consumer, enterprise, creative professional, general public)
- **What feeling** should they leave with? (Trust, excitement, warmth, authority, calm)
- **What is the ONE action** we want them to take? (Sign up, book, buy, contact)

### 1.2 Choose the Visual Universe

Select ONE and commit fully — never blend randomly:

| Universe | Feel | Typography Style | Color Strategy | Reference Project |
|----------|------|------------------|----------------|-------------------|
| **Warm Editorial** | Approachable, friendly, human | Serif headings + sans body | Cream/beige bg, one warm accent | Cakemyday |
| **Bold Dramatic** | Impactful, aspirational, premium | Large display + clean sans | Dark sections + light sections, high contrast | Company Outing |
| **Structured Authority** | Professional, trustworthy, competent | Clean sans, tight hierarchy | Navy/dark teal + white alternating | TH Stensland |
| **Corporate Clarity** | Confident, modern, clear | Sans-serif system, medium weight | White bg + full-bleed photography + subtle gradients | Diabos |
| **Luxury Minimal** | Exclusive, refined, editorial | Thin serif + geometric sans | Black/white + gold or single accent | — |
| **Playful Creative** | Fun, energetic, distinctive | Display/variable fonts + rounded sans | Vibrant but controlled palette (3-4 colors) | — |
| **Tech Forward** | Innovative, sharp, modern | Mono/geometric sans | Dark mode, neon accents, gradients | — |

### 1.3 Define the Scroll Narrative

Every page tells a story through scroll. Define the chapters:

```
Scene 1: HOOK — Hero that stops the scroll (full-bleed image, bold headline, clear CTA)
Scene 2: CONTEXT — What/why in one section (subheading + supporting text + visual)
Scene 3: PROOF — Social proof, logos, testimonials, case studies
Scene 4: DETAIL — Features, services, or product deep-dive
Scene 5: ACTION — Final CTA with supporting reassurance
Scene 6: GROUND — Footer with navigation, contact, legal
```

---

## Phase 2: Typography System (THE Most Important Phase)

### 2.1 The Type Scale

Use a **6-level type scale** with consistent proportional jumps:

| Level | Role | Size | Weight | Letter Spacing | Line Height |
|-------|------|------|--------|----------------|-------------|
| **Display** | Hero headlines | 56-72px | SemiBold (600) | -1.0 to -1.5px | 110-120% |
| **H1** | Section titles | 44-56px | SemiBold (600) | -0.72 to -1.04px | 115-125% |
| **H2** | Subsection titles | 32-40px | Regular-SemiBold (400-600) | -0.5 to -0.72px | 125-135% |
| **H3** | Card titles, feature names | 20-28px | Medium-Bold (500-700) | -0.28 to -0.56px | 130-140% |
| **Body** | Paragraph text | 16-18px | Regular-Medium (400-500) | 0 to -0.28px | 150-170% |
| **Caption** | Labels, nav items, small text | 12-14px | Medium (500) | 0 to +0.5px | 140-160% |

### 2.2 Critical Typography Rules

These rules are NON-NEGOTIABLE — every professional design in the study follows them:

1. **Negative letter-spacing on ALL headings** — Display: -1.28px, H1: -0.72px, H2: -0.5px. This is the single biggest differentiator between amateur and professional type.
2. **Tighter line-height on headings, generous on body** — Headings: 110-130%. Body: 150-170%. Never use the same line-height for both.
3. **Maximum 3 font families** with clear roles:
   - **Display/Heading font** — personality carrier (serif = warm, geometric sans = modern, display = bold)
   - **UI/Label font** — clean, readable at small sizes (Inter, system sans)
   - **Body font** — optimized for reading (same as UI font, or matched serif)
4. **leadingTrim: CAP_HEIGHT** on buttons and nav items for optical vertical centering.
5. **Font weight creates hierarchy** — Bold (700) for primary actions, SemiBold (600) for headings, Medium (500) for labels, Regular (400) for body. Never skip straight from Regular to Bold.

### 2.3 Recommended Font Pairings

Proven pairings from professional projects and design systems:

| Style | Heading | Body/UI | Personality |
|-------|---------|---------|-------------|
| **Warm Friendly** | Laila (serif) | Inter | Approachable, bakery/lifestyle brands |
| **Bold Editorial** | Playfair Display | Source Sans 3 | Magazine, editorial, events |
| **Clean Professional** | DM Sans | DM Sans | Corporate, SaaS, portfolios |
| **Structured Authority** | Libre Baskerville | Karla | Finance, legal, maritime, professional services |
| **Modern Tech** | Space Grotesk | Inter | Startups, developer tools |
| **Luxury** | Cormorant Garamond | Montserrat Light | Fashion, beauty, premium brands |
| **Humanist** | Nunito | Nunito Sans | Healthcare, education, community |
| **Brutalist/Bold** | Chivo | Chivo | Feature numbers, data-heavy, bold statements |
| **Geometric** | Outfit | Outfit | Product design, apps, dashboards |
| **Classic Corporate** | Merriweather | Open Sans | Enterprise, government, established brands |

---

## Phase 3: Color System

### 3.1 Color Rules

1. **Maximum 5 colors** in the core palette:
   - 1 Background (warm neutral or white)
   - 1 Primary text (near-black, never pure #000000)
   - 1 Secondary text (muted, ~60% contrast)
   - 1 Accent/CTA (high contrast, brand color)
   - 1 Surface (cards, sections — slightly different from bg)

2. **Warm neutral backgrounds** over pure white:
   - Cream: `#FFF8F5`, `#FFFBF5`
   - Beige: `#F3EFEB`, `#F5F0EB`
   - Stone: `#F0EDE8`, `#EDE9E3`
   - Cool gray: `#F4F5F7` (only for tech/dashboard products)

3. **Text colors** — never pure black:
   - Primary: `#1A1A1A`, `#191919`, `#0F0F0F`
   - For warm palettes: dark brown `#412B23`, `#4C362E`
   - For cool palettes: dark navy `#001C31`, `#0A1628`

4. **One accent for CTAs** — must pass 4.5:1 contrast on its background:
   - Terracotta: `#C24612` (warm brands)
   - Deep teal: `#0A5E5C` (professional/maritime)
   - Royal blue: `#2563EB` (SaaS/tech)
   - Forest: `#16653A` (eco/health)
   - Coral: `#E8573A` (consumer/lifestyle)

5. **Dark section backgrounds** for contrast rhythm:
   - Navy: `#001C31`, `#0A1628`
   - Charcoal: `#1A1A1A`, `#111111`
   - Dark teal: `#0B3D3B`

### 3.2 Color Palette Templates

**Warm/Lifestyle** (Cakemyday pattern):
```
Background:  #FFF8F5  (cream)
Surface:     #FDE0DA  (soft pink)
Text:        #412B23  (warm brown)
Accent:      #C24612  (terracotta)
Highlight:   #E8F3B5  (lime green)
```

**Editorial/Events** (Company Outing pattern):
```
Background:  #F3EFEB  (warm beige)
Surface:     #FFFFFF  (white cards)
Text:        #1A1A1A  (near-black)
Accent:      #D4E157  (yellow-green tags)
Dark:        #111111  (dark sections)
```

**Professional/Corporate** (TH Stensland pattern):
```
Background:  #FFFFFF  (white)
Surface:     #001C31  (dark teal sections)
Text:        #0F0F0F  (near-black)
Text-Inv:    #FFFFFF  (white on dark)
Accent:      #2E7D9B  (ocean blue)
```

**SaaS/Maritime** (Diabos pattern):
```
Background:  #FFFFFF  (white)
Surface:     #F4F7FA  (cool light gray)
Text:        #1A1A1A  (near-black)
Accent:      #1E6B8A  (maritime blue)
CTA:         #E8573A  (coral action)
```

### 3.3 Style Selection Rules

- `style-match` — Match style to product type and industry
- `consistency` — Use same style across all pages
- `no-emoji-icons` — Use SVG icons (Heroicons, Lucide), not emojis
- `color-palette-from-product` — Choose palette from product/industry context
- `effects-match-style` — Shadows, blur, radius aligned with chosen style (glass / flat / clay etc.)
- `platform-adaptive` — Respect platform idioms (iOS HIG vs Material): navigation, controls, typography, motion
- `state-clarity` — Make hover/pressed/disabled states visually distinct while staying on-style
- `elevation-consistent` — Use a consistent elevation/shadow scale for cards, sheets, modals
- `dark-mode-pairing` — Design light/dark variants together to keep brand, contrast, and style consistent
- `icon-style-consistent` — Use one icon set/visual language (stroke width, corner radius) across the product
- `system-controls` — Prefer native/system controls over fully custom ones; only customize when branding requires it
- `blur-purpose` — Use blur to indicate background dismissal (modals, sheets), not as decoration
- `primary-action` — Each screen should have only one primary CTA; secondary actions visually subordinate

---

## Phase 4: Layout & Grid System

### 4.1 Grid Rules

| Property | Standard | Premium |
|----------|----------|---------|
| Frame width | 1440px | 1440px |
| Columns | 12 | 12 |
| Gutters | 20px | 32px (more breathing room = more premium) |
| Outer margin | 90px | 90-120px |
| Max content width | 1260px | 1200px |

### 4.2 Section Spacing

Vertical spacing between major page sections follows a hierarchy:

| Between | Spacing |
|---------|---------|
| Major sections (hero -> features) | 120-160px |
| Sub-sections within a section | 64-80px |
| Related elements (heading -> paragraph) | 16-24px |
| Components (card -> card) | 20-32px |

### 4.3 Layout Patterns (from studied designs)

**Pattern 1: Full-Bleed Hero**
- Edge-to-edge image/video covering full viewport
- Headline overlaid with high contrast
- Partner logos strip at bottom
- One clear CTA button
- *Used by: Diabos, Company Outing*

**Pattern 2: Split Hero**
- Left: headline + sub + CTA (50-60% width)
- Right: illustration or product image (40-50% width)
- Supporting info ticker below
- *Used by: Cakemyday*

**Pattern 3: Alternating Dark/Light Sections**
- Every other section alternates background treatment
- Creates visual pacing and prevents scroll monotony
- Dark sections feel premium, light sections feel open
- *Used by: TH Stensland, Company Outing*

**Pattern 4: Scrolling Ticker/Marquee**
- Horizontal infinite scroll of text or logos
- Creates movement without complex animation
- Good for trust logos, feature highlights, or event announcements
- *Used by: Cakemyday (features), Company Outing (upcoming events)*

**Pattern 5: Scattered/Asymmetric Image Layout**
- Images placed at varied sizes and positions, not in a rigid grid
- Creates visual energy and depth
- Works best on white backgrounds
- *Used by: Diabos (floating maritime photos)*

**Pattern 6: Numbered Section Navigation**
- Section numbers (01, 02, 03) in large display type
- Adds editorial structure and helps users orient
- *Used by: Company Outing*

**Pattern 7: Card Grid with Consistent Ratios**
- 2-4 column card layouts
- Consistent image aspect ratio across all cards
- Title + description + subtle CTA per card
- Uniform padding and border-radius
- *Used by: Company Outing (featured experiences), Cakemyday (products)*

### 4.4 Layout & Responsive Rules

- `viewport-meta` — width=device-width initial-scale=1 (never disable zoom)
- `mobile-first` — Design mobile-first, then scale up to tablet and desktop
- `breakpoint-consistency` — Use systematic breakpoints (e.g. 375 / 768 / 1024 / 1440)
- `readable-font-size` — Minimum 16px body text on mobile (avoids iOS auto-zoom)
- `line-length-control` — Mobile 35-60 chars per line; desktop 60-75 chars
- `horizontal-scroll` — No horizontal scroll on mobile; ensure content fits viewport width
- `spacing-scale` — Use 4pt/8dp incremental spacing system
- `touch-density` — Keep component spacing comfortable for touch
- `container-width` — Consistent max-width on desktop (max-w-6xl / 7xl)
- `z-index-management` — Define layered z-index scale (e.g. 0 / 10 / 20 / 40 / 100 / 1000)
- `fixed-element-offset` — Fixed navbar/bottom bar must reserve safe padding for underlying content
- `scroll-behavior` — Avoid nested scroll regions that interfere with the main scroll experience
- `viewport-units` — Prefer min-h-dvh over 100vh on mobile
- `orientation-support` — Keep layout readable and operable in landscape mode
- `content-priority` — Show core content first on mobile; fold or hide secondary content
- `visual-hierarchy` — Establish hierarchy via size, spacing, contrast — not color alone

---

## Phase 5: Component Design Standards

### 5.1 Buttons

| Type | Style | Radius | Padding | Font |
|------|-------|--------|---------|------|
| Primary CTA | Solid accent color, white text | 8-12px (cards) or 100px (pill) | 16px 32px | Bold (700), 16px |
| Secondary | Outlined, 1-2px border | Match primary | 16px 32px | Medium (500), 16px |
| Ghost/Text | No background, accent color text | — | 8px 16px | Medium (500), 14-16px |
| Nav link | No background, text color | — | 8px 12px | Medium (500), 14px |

### 5.2 Cards

- **Border radius**: 8px, 12px, or 16px — pick ONE per project and use consistently
- **Shadow**: `0px 1-4px 40-70px rgba(0,0,0,0.08-0.14)` — large blur, low opacity
- **Padding**: 24-32px internal
- **Image ratio**: 16:9, 4:3, or 1:1 — pick ONE per card type
- **Never**: Mix radii sizes, use sharp corners + rounded corners on same page

### 5.3 Navigation

- **Desktop**: Logo left, nav links center or right, CTA button far right
- **Nav font**: Medium (500), 14px, neutral color, -0.28px letter-spacing
- **Active state**: Bold weight or underline, never both
- **CTA in nav**: Stands out as small button (solid accent or outlined)
- **Sticky nav**: White/bg color with subtle bottom shadow on scroll

### 5.4 Hero Section

- **Headline**: Display size (56-72px), SemiBold, tight letter-spacing
- **Subheadline**: Body size (16-18px), Medium weight, 60-80% width of heading
- **CTA**: Primary button, placed below subheadline with 24-32px gap
- **Supporting proof**: "No credit card required" / "Set up in 5 mins" below CTA in Caption size
- **Visual**: Right-side illustration, background image, or floating elements

### 5.5 Footer

- **Multi-column**: 3-5 columns of links
- **Background**: Darkest color in palette or matches last section
- **Typography**: Caption size (12-14px), secondary text color
- **Spacing**: 64-80px vertical padding
- **Social icons**: SVG, consistent size (20-24px), grouped

---

## Phase 6: Effects & Polish

### 6.1 Shadows

| Context | Shadow |
|---------|--------|
| Card hover/lift | `0 4px 40px rgba(0,0,0,0.08)` |
| Dropdown/popover | `0 8px 32px rgba(0,0,0,0.12)` |
| Modal | `0 16px 64px rgba(0,0,0,0.16)` |
| Navbar sticky | `0 1px 0 rgba(0,0,0,0.05)` or `0 -1px 70px rgba(0,0,0,0.14)` |

Rule: **Large blur radius, low opacity.** Never use harsh, tight shadows (e.g., `0 2px 4px rgba(0,0,0,0.3)`) — they look dated.

### 6.2 Image Treatment

- **Noise texture**: Monotone, 50% size, 15-20% opacity overlay on photographs. Adds warmth and cohesion.
- **Aspect ratios**: Maintain consistent ratios within a section. Hero images: 16:9 or full-viewport. Card images: 4:3 or 16:9.
- **Rounded corners**: Match card border-radius if image is inside a card. Full-bleed images have no radius.
- **Gradient overlays**: For text-on-image, use `linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)` — never a flat color overlay.

### 6.3 Border Radius Scale

Pick from this scale and use consistently across the entire project:

| Token | Value | Use |
|-------|-------|-----|
| `radius-sm` | 4-6px | Small inputs, tags |
| `radius-md` | 8-12px | Cards, buttons, containers |
| `radius-lg` | 16-24px | Large cards, sections |
| `radius-full` | 100-200px | Pill buttons, avatars |

### 6.4 Animation & Transitions

| Type | Duration | Easing | Property |
|------|----------|--------|----------|
| Button hover | 150-200ms | ease-out | background-color, transform |
| Card hover | 200-300ms | ease-out | transform (translateY -4px), shadow |
| Section reveal | 600-800ms | ease-out or spring | opacity, transform (translateY) |
| Page transition | 400-600ms | ease-in-out | opacity |
| Ticker/marquee | 20-40s linear | linear | transform (translateX) |

**Spring physics** (for Figma prototypes and coded implementations):
```
mass: 1, stiffness: 21.6, damping: 9.3  ->  natural, ~2.4s
mass: 1, stiffness: 100, damping: 15    ->  snappy, ~0.5s
mass: 1, stiffness: 50, damping: 12     ->  balanced, ~1.0s
```

---

## Phase 7: UX Quality Rules — Complete Reference (99 Rules)

Organized by priority. Follow priority 1-10 to decide which rules to focus on first.

### Priority 1: Accessibility (CRITICAL)

- `color-contrast` — Minimum 4.5:1 ratio for normal text (large text 3:1)
- `focus-states` — Visible focus rings on interactive elements (2-4px)
- `alt-text` — Descriptive alt text for meaningful images
- `aria-labels` — aria-label for icon-only buttons; accessibilityLabel in native
- `keyboard-nav` — Tab order matches visual order; full keyboard support
- `form-labels` — Use label with for attribute on all form fields
- `skip-links` — Skip to main content for keyboard users
- `heading-hierarchy` — Sequential h1-h6, no level skip
- `color-not-only` — Don't convey info by color alone (add icon/text)
- `dynamic-type` — Support system text scaling; avoid truncation as text grows
- `reduced-motion` — Respect prefers-reduced-motion; reduce/disable animations when requested
- `voiceover-sr` — Meaningful accessibilityLabel/accessibilityHint; logical reading order for screen readers
- `escape-routes` — Provide cancel/back in modals and multi-step flows
- `keyboard-shortcuts` — Preserve system and a11y shortcuts; offer keyboard alternatives for drag-and-drop

### Priority 2: Touch & Interaction (CRITICAL)

- `touch-target-size` — Min 44x44pt (Apple) / 48x48dp (Material); extend hit area beyond visual bounds if needed
- `touch-spacing` — Minimum 8px/8dp gap between touch targets
- `hover-vs-tap` — Use click/tap for primary interactions; don't rely on hover alone
- `loading-buttons` — Disable button during async operations; show spinner or progress
- `error-feedback` — Clear error messages near problem
- `cursor-pointer` — Add cursor-pointer to clickable elements (Web)
- `gesture-conflicts` — Avoid horizontal swipe on main content; prefer vertical scroll
- `tap-delay` — Use touch-action: manipulation to reduce 300ms delay (Web)
- `standard-gestures` — Use platform standard gestures consistently; don't redefine (e.g. swipe-back, pinch-zoom)
- `system-gestures` — Don't block system gestures (Control Center, back swipe, etc.)
- `press-feedback` — Visual feedback on press (ripple/highlight)
- `haptic-feedback` — Use haptic for confirmations and important actions; avoid overuse
- `gesture-alternative` — Don't rely on gesture-only interactions; always provide visible controls for critical actions
- `safe-area-awareness` — Keep primary touch targets away from notch, Dynamic Island, gesture bar and screen edges
- `no-precision-required` — Avoid requiring pixel-perfect taps on small icons or thin edges
- `swipe-clarity` — Swipe actions must show clear affordance or hint (chevron, label, tutorial)
- `drag-threshold` — Use a movement threshold before starting drag to avoid accidental drags

### Priority 3: Performance (HIGH)

- `image-optimization` — Use WebP/AVIF, responsive images (srcset/sizes), lazy load non-critical assets
- `image-dimension` — Declare width/height or use aspect-ratio to prevent layout shift (CLS)
- `font-loading` — Use font-display: swap/optional to avoid invisible text (FOIT)
- `font-preload` — Preload only critical fonts; avoid overusing preload on every variant
- `critical-css` — Prioritize above-the-fold CSS (inline critical CSS or early-loaded stylesheet)
- `lazy-loading` — Lazy load non-hero components via dynamic import / route-level splitting
- `bundle-splitting` — Split code by route/feature to reduce initial load and TTI
- `third-party-scripts` — Load third-party scripts async/defer; audit and remove unnecessary ones
- `reduce-reflows` — Avoid frequent layout reads/writes; batch DOM reads then writes
- `content-jumping` — Reserve space for async content to avoid layout jumps (CLS)
- `lazy-load-below-fold` — Use loading="lazy" for below-the-fold images and heavy media
- `virtualize-lists` — Virtualize lists with 50+ items to improve memory efficiency and scroll performance
- `main-thread-budget` — Keep per-frame work under ~16ms for 60fps; move heavy tasks off main thread
- `progressive-loading` — Use skeleton screens / shimmer instead of long blocking spinners for >1s operations
- `input-latency` — Keep input latency under ~100ms for taps/scrolls
- `tap-feedback-speed` — Provide visual feedback within 100ms of tap
- `debounce-throttle` — Use debounce/throttle for high-frequency events (scroll, resize, input)
- `offline-support` — Provide offline state messaging and basic fallback (PWA / mobile)
- `network-fallback` — Offer degraded modes for slow networks (lower-res images, fewer animations)

### Priority 4: Forms & Feedback (MEDIUM)

- `input-labels` — Visible label per input (not placeholder-only)
- `error-placement` — Show error below the related field
- `submit-feedback` — Loading then success/error state on submit
- `required-indicators` — Mark required fields (e.g. asterisk)
- `empty-states` — Helpful message and action when no content
- `toast-dismiss` — Auto-dismiss toasts in 3-5s
- `confirmation-dialogs` — Confirm before destructive actions
- `input-helper-text` — Provide persistent helper text below complex inputs, not just placeholder
- `disabled-states` — Disabled elements use reduced opacity (0.38-0.5) + cursor change + semantic attribute
- `progressive-disclosure` — Reveal complex options progressively; don't overwhelm users upfront
- `inline-validation` — Validate on blur (not keystroke); show error only after user finishes input
- `input-type-keyboard` — Use semantic input types (email, tel, number) to trigger the correct mobile keyboard
- `password-toggle` — Provide show/hide toggle for password fields
- `autofill-support` — Use autocomplete / textContentType attributes so the system can autofill
- `undo-support` — Allow undo for destructive or bulk actions (e.g. "Undo delete" toast)
- `success-feedback` — Confirm completed actions with brief visual feedback (checkmark, toast, color flash)
- `error-recovery` — Error messages must include a clear recovery path (retry, edit, help link)
- `multi-step-progress` — Multi-step flows show step indicator or progress bar; allow back navigation
- `form-autosave` — Long forms should auto-save drafts to prevent data loss on accidental dismissal
- `sheet-dismiss-confirm` — Confirm before dismissing a sheet/modal with unsaved changes
- `error-clarity` — Error messages must state cause + how to fix (not just "Invalid input")
- `field-grouping` — Group related fields logically (fieldset/legend or visual grouping)
- `read-only-distinction` — Read-only state should be visually and semantically different from disabled
- `focus-management` — After submit error, auto-focus the first invalid field
- `error-summary` — For multiple errors, show summary at top with anchor links to each field
- `touch-friendly-input` — Mobile input height >=44px to meet touch target requirements
- `destructive-emphasis` — Destructive actions use semantic danger color (red) and are visually separated from primary actions
- `toast-accessibility` — Toasts must not steal focus; use aria-live="polite" for screen reader announcement
- `aria-live-errors` — Form errors use aria-live region or role="alert" to notify screen readers
- `contrast-feedback` — Error and success state colors must meet 4.5:1 contrast ratio
- `timeout-feedback` — Request timeout must show clear feedback with retry option

### Priority 5: Typography & Color (MEDIUM)

- `line-height` — Use 1.5-1.75 for body text
- `line-length` — Limit to 65-75 characters per line
- `font-pairing` — Match heading/body font personalities
- `font-scale` — Consistent type scale (e.g. 12 14 16 18 24 32)
- `contrast-readability` — Darker text on light backgrounds (e.g. slate-900 on white)
- `text-styles-system` — Use platform type system: iOS Dynamic Type styles / Material type roles (display, headline, title, body, label)
- `weight-hierarchy` — Use font-weight to reinforce hierarchy: Bold headings (600-700), Regular body (400), Medium labels (500)
- `color-semantic` — Define semantic color tokens (primary, secondary, error, surface, on-surface) not raw hex in components
- `color-dark-mode` — Dark mode uses desaturated / lighter tonal variants, not inverted colors; test contrast separately
- `color-accessible-pairs` — Foreground/background pairs must meet 4.5:1 (AA) or 7:1 (AAA)
- `color-not-decorative-only` — Functional color (error red, success green) must include icon/text; avoid color-only meaning
- `truncation-strategy` — Prefer wrapping over truncation; when truncating use ellipsis and provide full text via tooltip/expand
- `letter-spacing` — Respect default letter-spacing per platform; avoid tight tracking on body text
- `number-tabular` — Use tabular/monospaced figures for data columns, prices, and timers to prevent layout shift
- `whitespace-balance` — Use whitespace intentionally to group related items and separate sections

### Priority 6: Animation (MEDIUM)

- `duration-timing` — Use 150-300ms for micro-interactions; complex transitions <=400ms; avoid >500ms
- `transform-performance` — Use transform/opacity only; avoid animating width/height/top/left
- `loading-states` — Show skeleton or progress indicator when loading exceeds 300ms
- `excessive-motion` — Animate 1-2 key elements per view max
- `easing` — Use ease-out for entering, ease-in for exiting; avoid linear for UI transitions
- `motion-meaning` — Every animation must express a cause-effect relationship, not just be decorative
- `state-transition` — State changes (hover / active / expanded / collapsed / modal) should animate smoothly, not snap
- `continuity` — Page/screen transitions should maintain spatial continuity (shared element, directional slide)
- `parallax-subtle` — Use parallax sparingly; must respect reduced-motion and not cause disorientation
- `spring-physics` — Prefer spring/physics-based curves over linear or cubic-bezier for natural feel
- `exit-faster-than-enter` — Exit animations shorter than enter (~60-70% of enter duration) to feel responsive
- `stagger-sequence` — Stagger list/grid item entrance by 30-50ms per item; avoid all-at-once or too-slow reveals
- `shared-element-transition` — Use shared element / hero transitions for visual continuity between screens
- `interruptible` — Animations must be interruptible; user tap/gesture cancels in-progress animation immediately
- `no-blocking-animation` — Never block user input during an animation; UI must stay interactive
- `fade-crossfade` — Use crossfade for content replacement within the same container
- `scale-feedback` — Subtle scale (0.95-1.05) on press for tappable cards/buttons; restore on release
- `gesture-feedback` — Drag, swipe, and pinch must provide real-time visual response tracking the finger
- `hierarchy-motion` — Use translate/scale direction to express hierarchy: enter from below = deeper, exit upward = back
- `motion-consistency` — Unify duration/easing tokens globally; all animations share the same rhythm and feel
- `opacity-threshold` — Fading elements should not linger below opacity 0.2; either fade fully or remain visible
- `modal-motion` — Modals/sheets should animate from their trigger source (scale+fade or slide-in) for spatial context
- `navigation-direction` — Forward navigation animates left/up; backward animates right/down — keep direction logically consistent
- `layout-shift-avoid` — Animations must not cause layout reflow or CLS; use transform for position changes

### Priority 7: Navigation Patterns (HIGH)

- `bottom-nav-limit` — Bottom navigation max 5 items; use labels with icons
- `drawer-usage` — Use drawer/sidebar for secondary navigation, not primary actions
- `back-behavior` — Back navigation must be predictable and consistent; preserve scroll/state
- `deep-linking` — All key screens must be reachable via deep link / URL for sharing and notifications
- `tab-bar-ios` — iOS: use bottom Tab Bar for top-level navigation
- `top-app-bar-android` — Android: use Top App Bar with navigation icon for primary structure
- `nav-label-icon` — Navigation items must have both icon and text label; icon-only nav harms discoverability
- `nav-state-active` — Current location must be visually highlighted (color, weight, indicator) in navigation
- `nav-hierarchy` — Primary nav (tabs/bottom bar) vs secondary nav (drawer/settings) must be clearly separated
- `modal-escape` — Modals and sheets must offer a clear close/dismiss affordance; swipe-down to dismiss on mobile
- `search-accessible` — Search must be easily reachable (top bar or tab); provide recent/suggested queries
- `breadcrumb-web` — Web: use breadcrumbs for 3+ level deep hierarchies to aid orientation
- `state-preservation` — Navigating back must restore previous scroll position, filter state, and input
- `gesture-nav-support` — Support system gesture navigation (iOS swipe-back, Android predictive back) without conflict
- `tab-badge` — Use badges on nav items sparingly to indicate unread/pending; clear after user visits
- `overflow-menu` — When actions exceed available space, use overflow/more menu instead of cramming
- `bottom-nav-top-level` — Bottom nav is for top-level screens only; never nest sub-navigation inside it
- `adaptive-navigation` — Large screens (>=1024px) prefer sidebar; small screens use bottom/top nav
- `back-stack-integrity` — Never silently reset the navigation stack or unexpectedly jump to home
- `navigation-consistency` — Navigation placement must stay the same across all pages
- `avoid-mixed-patterns` — Don't mix Tab + Sidebar + Bottom Nav at the same hierarchy level
- `modal-vs-navigation` — Modals must not be used for primary navigation flows; they break the user's path
- `focus-on-route-change` — After page transition, move focus to main content region for screen reader users
- `persistent-nav` — Core navigation must remain reachable from deep pages; don't hide it entirely in sub-flows
- `destructive-nav-separation` — Dangerous actions (delete account, logout) must be visually and spatially separated from normal nav items
- `empty-nav-state` — When a nav destination is unavailable, explain why instead of silently hiding it

### Priority 8: Charts & Data Visualization (LOW)

- `chart-type` — Match chart type to data type (trend -> line, comparison -> bar, proportion -> pie/donut)
- `color-guidance` — Use accessible color palettes; avoid red/green only pairs for colorblind users
- `data-table` — Provide table alternative for accessibility; charts alone are not screen-reader friendly
- `pattern-texture` — Supplement color with patterns, textures, or shapes so data is distinguishable without color
- `legend-visible` — Always show legend; position near the chart, not detached below a scroll fold
- `tooltip-on-interact` — Provide tooltips/data labels on hover (Web) or tap (mobile) showing exact values
- `axis-labels` — Label axes with units and readable scale; avoid truncated or rotated labels on mobile
- `responsive-chart` — Charts must reflow or simplify on small screens
- `empty-data-state` — Show meaningful empty state when no data exists, not a blank chart
- `loading-chart` — Use skeleton or shimmer placeholder while chart data loads
- `animation-optional` — Chart entrance animations must respect prefers-reduced-motion
- `large-dataset` — For 1000+ data points, aggregate or sample; provide drill-down for detail
- `number-formatting` — Use locale-aware formatting for numbers, dates, currencies on axes and labels
- `touch-target-chart` — Interactive chart elements must have >=44pt tap area or expand on touch
- `no-pie-overuse` — Avoid pie/donut for >5 categories; switch to bar chart for clarity
- `contrast-data` — Data lines/bars vs background >=3:1; data text labels >=4.5:1
- `legend-interactive` — Legends should be clickable to toggle series visibility
- `direct-labeling` — For small datasets, label values directly on the chart to reduce eye travel
- `tooltip-keyboard` — Tooltip content must be keyboard-reachable and not rely on hover alone
- `sortable-table` — Data tables must support sorting with aria-sort indicating current sort state
- `axis-readability` — Axis ticks must not be cramped; maintain readable spacing
- `data-density` — Limit information density per chart to avoid cognitive overload
- `trend-emphasis` — Emphasize data trends over decoration; avoid heavy gradients/shadows that obscure data
- `gridline-subtle` — Grid lines should be low-contrast so they don't compete with data
- `focusable-elements` — Interactive chart elements must be keyboard-navigable
- `screen-reader-summary` — Provide a text summary or aria-label describing the chart's key insight
- `error-state-chart` — Data load failure must show error message with retry action
- `export-option` — For data-heavy products, offer CSV/image export of chart data
- `drill-down-consistency` — Drill-down interactions must maintain a clear back-path and hierarchy breadcrumb
- `time-scale-clarity` — Time series charts must clearly label time granularity and allow switching

---

## Phase 8: Common Rules for Professional UI

These are frequently overlooked issues that make UI look unprofessional.

### Icons & Visual Elements

| Rule | Standard | Avoid |
|------|----------|-------|
| **No Emoji as Icons** | Use vector-based icons (Lucide, Heroicons, Material Symbols) | Using emojis for navigation, settings, or system controls |
| **Vector-Only Assets** | Use SVG or platform vector icons that scale cleanly and support theming | Raster PNG icons that blur or pixelate |
| **Stable Interaction States** | Use color, opacity, or elevation transitions without changing layout bounds | Layout-shifting transforms that cause jitter |
| **Correct Brand Logos** | Use official brand assets and follow their usage guidelines | Guessing logo paths, recoloring unofficially |
| **Consistent Icon Sizing** | Define icon sizes as design tokens (icon-sm, icon-md=24pt, icon-lg) | Mixing arbitrary values randomly |
| **Stroke Consistency** | Use a consistent stroke width within the same visual layer | Mixing thick and thin stroke styles |
| **Filled vs Outline** | Use one icon style per hierarchy level | Mixing filled and outline icons at the same level |
| **Icon Alignment** | Align icons to text baseline and maintain consistent padding | Misaligned icons or inconsistent spacing |
| **Icon Contrast** | Follow WCAG: 4.5:1 for small elements, 3:1 for larger UI glyphs | Low-contrast icons that blend into background |

### Light/Dark Mode Contrast

| Rule | Do | Don't |
|------|----|----- |
| **Surface readability** | Keep cards/surfaces clearly separated from background | Overly transparent surfaces that blur hierarchy |
| **Text contrast (light)** | Maintain body text contrast >=4.5:1 against light surfaces | Low-contrast gray body text |
| **Text contrast (dark)** | Maintain primary text >=4.5:1 and secondary >=3:1 on dark surfaces | Dark mode text that blends into background |
| **Border visibility** | Ensure separators are visible in both themes | Theme-specific borders disappearing in one mode |
| **State contrast parity** | Keep pressed/focused/disabled states equally distinguishable in both modes | Defining interaction states for one theme only |
| **Token-driven theming** | Use semantic color tokens mapped per theme | Hardcoded per-screen hex values |
| **Scrim legibility** | Use modal scrim strong enough to isolate foreground (40-60% black) | Weak scrim that leaves background competing |

### Layout & Spacing (Common Issues)

| Rule | Do | Don't |
|------|----|----- |
| **Safe-area compliance** | Respect top/bottom safe areas for fixed headers, tab bars, CTA bars | Placing fixed UI under notch or gesture area |
| **System bar clearance** | Add spacing for status/navigation bars and gesture home indicator | Let tappable content collide with OS chrome |
| **Consistent content width** | Keep predictable content width per device class | Mixing arbitrary widths between screens |
| **8dp spacing rhythm** | Use a consistent 4/8dp spacing system for padding/gaps | Random spacing increments with no rhythm |
| **Readable text measure** | Keep long-form text readable on large devices | Full-width paragraphs on tablets |
| **Adaptive gutters** | Increase horizontal insets on larger widths and in landscape | Same narrow gutter on all device sizes |
| **Scroll coexistence** | Add content insets so lists aren't hidden behind fixed bars | Scroll content obscured by sticky headers/footers |

---

## Phase 9: Design Review Checklist

Before delivering any design, verify:

### Visual Quality
- [ ] No emoji used as icons (SVG only)
- [ ] Consistent icon family and style throughout
- [ ] Negative letter-spacing on ALL headings (<= -0.5px)
- [ ] Body line-height >= 150%
- [ ] Maximum 3 font families used
- [ ] Maximum 5 core colors in palette
- [ ] Background is warm neutral (not pure white) unless intentional
- [ ] One accent color for CTAs, used consistently
- [ ] Border radius is consistent (one value per component type)
- [ ] Shadows use large blur + low opacity pattern
- [ ] Official brand assets used with correct proportions
- [ ] Semantic theme tokens used (no hardcoded per-screen colors)

### Layout
- [ ] 12-column grid with >= 20px gutters
- [ ] 90px+ horizontal margins on desktop
- [ ] Section spacing follows hierarchy (120-160px between major sections)
- [ ] At least one dark/light section contrast change
- [ ] Hero section has ONE clear CTA
- [ ] Footer uses darkest palette color
- [ ] Safe areas respected for fixed headers/footers
- [ ] 4/8dp spacing rhythm maintained

### Hierarchy & Content
- [ ] Only ONE hero/dominant element per section
- [ ] Type scale has 5-6 distinct levels with clear jumps
- [ ] Each section advances the scroll narrative
- [ ] Supporting proof near primary CTAs
- [ ] Cards use consistent image ratios

### Accessibility
- [ ] All text passes 4.5:1 contrast ratio
- [ ] Interactive elements have visible focus states
- [ ] All images have alt text
- [ ] Heading hierarchy is sequential
- [ ] Color is not the only indicator
- [ ] Primary text contrast >= 4.5:1 in both light and dark mode

### Interaction
- [ ] All tappable elements >= 44x44pt
- [ ] Buttons have hover/pressed/disabled states
- [ ] Loading states exist for async operations
- [ ] Animations respect reduced-motion preference
- [ ] Spring physics used for natural motion (not linear)
- [ ] Micro-interaction timing 150-300ms with native-feeling easing
- [ ] Screen reader focus order matches visual order

---

## Workflow: How to Use This Skill

### For New Pages/Projects

```
Step 1: Design Brief (Phase 1)
  -> Extract intent, audience, feeling, primary action
  -> Select Visual Universe

Step 2: Typography System (Phase 2)
  -> Choose font pairing from the table
  -> Define 6-level type scale with exact sizes, weights, spacing

Step 3: Color System (Phase 3)
  -> Start from the matching palette template
  -> Adjust accent to match brand
  -> Define dark section color

Step 4: Layout (Phase 4)
  -> Set grid (12-col, gutters, margins)
  -> Define scroll narrative (6 scenes)
  -> Select layout patterns for each section

Step 5: Component Design (Phase 5)
  -> Design buttons, cards, nav, hero, footer
  -> Apply consistent radius, shadows, spacing

Step 6: Polish & Effects (Phase 6)
  -> Add shadows, image treatments, transitions
  -> Define animation parameters

Step 7: Review (Phase 9)
  -> Run through the complete checklist
  -> Fix any violations
```

### For Components

```
Step 1: Identify component type (button, card, modal, form, etc.)
Step 2: Check Phase 5 for design standards
Step 3: Apply typography from Phase 2
Step 4: Apply color from Phase 3
Step 5: Apply effects from Phase 6
Step 6: Verify against Phase 7 UX rules
```

### For Design Reviews

```
Step 1: Run Phase 9 checklist item by item
Step 2: Check typography rules from Phase 2.2
Step 3: Check color rules from Phase 3.1
Step 4: Check UX rules from Phase 7 (by priority)
Step 5: Check common professional UI rules from Phase 8
Step 6: Flag issues with severity:
  CRITICAL — accessibility or interaction failure
  HIGH — typography, color, or layout violation
  MEDIUM — consistency or polish issue
  LOW — suggestion for improvement
```

---

## Anti-Patterns: What Professional Designers NEVER Do

| Anti-Pattern | What To Do Instead |
|---|---|
| Pure `#000000` text on pure `#FFFFFF` background | Near-black (`#1A1A1A`) on warm neutral (`#FFF8F5`) |
| Zero letter-spacing on headings | Negative tracking: -0.72px minimum on H1+ |
| Same line-height for headings and body | Tight on headings (115%), generous on body (150%+) |
| More than 3 fonts | Pick 2-3 with clear roles and stick to them |
| Random border-radius mixing | One radius value per component type, consistent |
| Small tight shadows (`0 2px 4px rgba(0,0,0,0.3)`) | Large soft shadows (`0 4px 40px rgba(0,0,0,0.08)`) |
| Emoji as functional icons | SVG icons from one consistent family |
| No section contrast (all-white page) | Alternate dark/light sections for rhythm |
| Multiple CTAs competing | One primary CTA per section, supporting as secondary |
| Linear animation easing | Spring physics or ease-out curves |
| Pure stock photos without treatment | Add noise texture, consistent color grading |
| Fixed pixel margins that don't scale | Grid-based margins with responsive breakpoints |
| Heading sizes chosen randomly | Systematic type scale with proportional jumps |
| Gray-on-gray text that fails contrast | Check contrast ratio >= 4.5:1, use semantic color tokens |
| Hardcoded per-screen hex values | Semantic color tokens mapped per theme |
| Mixing filled and outline icons | One icon style per hierarchy level |
| Icon-only buttons without labels | Always provide aria-label or visible text |
| Placeholder-only form labels | Visible persistent labels per input |
