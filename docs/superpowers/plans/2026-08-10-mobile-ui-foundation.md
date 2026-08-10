# Mobile UI Foundation Implementation Plan (Phase 1 of 4)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish the design tokens, validated chart palette, and shared UI primitives that the rest of the mobile UI upgrade is built on, with a working test harness underneath them.

**Architecture:** A single tokens module holds every color, spacing, and typography value as typed constants; Tailwind config consumes the same values so `className` strings and inline styles never drift. Eight presentational primitives in `src/components/ui/` replace markup currently copy-pasted across eight screens. Nothing in this phase changes existing screen behavior — the primitives are added alongside, and screens migrate in Phase 4.

**Tech Stack:** Expo SDK 54, expo-router 6, React Native 0.81.5, React 19.1.0, NativeWind 4.2.6, Tailwind 3.4.19, TypeScript 5.9 (strict), Jest via jest-expo, `@testing-library/react-native` 14.

## Global Constraints

- Target Expo SDK 54. Do **not** upgrade the SDK, React Native, or React.
- No new runtime dependencies. `react-native-svg` (15.12.1) and `react-native-reanimated` (4.1.1) are already installed and are the only libraries permitted for charts and motion. Test-only dev dependencies are permitted in Task 1.
- All chart series colors come from `CHART_COLORS` in `src/theme/tokens.ts`. Adding a new series color requires re-running the dataviz validator against surface `#222222` first.
- Validated chart palette, exact values: weight `#d95926`, protein `#3987e5`, carbs `#199e70`, fats `#c98500`.
- Chart chrome, exact values: surface `#222222`, muted `#898781`, gridline `#2c2c2a`, baseline `#383835`.
- Surface ladder, exact values: `bg` `#0f0f0f`, `surface` `#1a1a1a`, `card` `#222222`, `card-elevated` `#282828`.
- Existing brand colors are unchanged: `primary` `#f97316`, `accent` `#facc15`.
- Spacing rhythm is 4 / 8 / 12 / 16 / 24 only.
- Tap targets are at least 44px. Icon-only controls carry `accessibilityLabel`.
- TypeScript runs in `strict` mode; no `any` in new files.
- Every primitive accepts an optional `testID` and forwards it to its root element.
- Tests assert structure, props, and accessibility — never resolved `className` output, because NativeWind class resolution is not reliable under jest-expo.
- **Where a task's sample code contradicts these Global Constraints, the constraint governs** (ruling, 2026-08-10). The code written into each task was authored before the constraints were fully exercised and is not self-consistent everywhere. Add whatever token the constraint implies, use it, and treat the sample code as the thing to correct.
- **Every prop in a component's interface gets at least one test** (ruling, 2026-08-10). The test code written into each task below is a floor, not a ceiling: where it leaves an interface prop unexercised, extend it. These primitives are imported by every screen in Phase 4, so an untested prop becomes a regression discovered late. Optional props need both the supplied and omitted case where the behavior differs.
- **RNTL 14 is async** (verified against the installed package, 2026-08-10). Both `render()` and `fireEvent` return Promises:
  ```
  export declare function render<T>(element, options?): Promise<{...}>
  var press: (instance: TestInstance, eventProps?: EventProps) => Promise<void>
  ```
  Every `it()` that renders must be `async`, and every `render(...)` and `fireEvent.*(...)` call must be `await`ed. Forgetting the `await` produces a test that races its own assertions and passes or fails nondeterministically. The test code in each task below already reflects this.

## Phase scope

This plan covers **Phase 1 only**. Phases 2–4 from the spec get their own plans, written after this one lands:

- **Phase 2 — Charts:** `Chart`, `LineChart`, `BarChart`, `Meter`, `Sparkline`.
- **Phase 3 — Weight logging:** `body_metrics` and `profiles` tables, `bodyMetricsService`, entry sheet, calculator migration.
- **Phase 4 — Screen migration:** Progress, Home, Nutrition, Workout, More.

Splitting here is deliberate: each phase produces working, testable software on its own, and Phase 1 is a pure addition that cannot break existing screens.

---

### Task 1: Repair the test harness

No tests can be written until Jest runs. `jest` itself is not installed, `jest-expo` is at 53.x against SDK 54, and the renderer `@testing-library/react-native` 14 requires is absent. There is no `test` script.

**Renderer note (corrected 2026-08-10 after Task 1 round 1):** RNTL 14.0.1 declares its peer dependencies as `{"jest":">=29.0.0","react":">=19.0.0","react-native":">=0.78","test-renderer":"^1.0.0"}`. It needs the standalone package **`test-renderer`**, *not* `react-test-renderer`. Installing `react-test-renderer` succeeds but leaves RNTL unable to resolve its renderer, failing with `Cannot find module 'test-renderer' from node_modules/@testing-library/react-native/dist/render.js`. Install `test-renderer@^1.0.0` and do not install `react-test-renderer`.

Verified current state: `npx jest --listTests` fails with `Error: Cannot find module 'jest/package.json'`.

**Files:**
- Modify: `mobile-app/package.json` (dependencies, `scripts`, `jest.transformIgnorePatterns`)
- Create: `mobile-app/src/theme/__tests__/smoke.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: a working `npm test` command in `mobile-app/`. Every later task depends on it.

- [ ] **Step 1: Install the missing test dependencies**

The repo has a pre-existing peer-dependency conflict between `react` 19.1.0 and `react-dom` 19.2.8, so `--legacy-peer-deps` is required.

```bash
cd mobile-app
npm install --save-dev --legacy-peer-deps jest@^29.7.0 jest-expo@~54.0.17 test-renderer@^1.0.0
```

If `react-test-renderer` was installed by an earlier attempt, remove it — RNTL 14 does not use it and it would sit unused:

```bash
npm uninstall --save-dev --legacy-peer-deps react-test-renderer
```

- [ ] **Step 2: Add the test script**

In `mobile-app/package.json`, add to the `scripts` object:

```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 3: Allow NativeWind through the transform ignore list**

The existing `jest.transformIgnorePatterns` entry does not include NativeWind or its runtime, so importing any component with a `className` prop fails to transform. Replace the `jest` block in `mobile-app/package.json` with:

```json
"jest": {
  "preset": "jest-expo",
  "transformIgnorePatterns": [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|nativewind|react-native-css-interop)"
  ]
}
```

- [ ] **Step 4: Write a smoke test**

Create `mobile-app/src/theme/__tests__/smoke.test.ts`:

```typescript
describe('test harness', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2)
  })
})
```

- [ ] **Step 5: Write a component smoke test**

The arithmetic test above proves Jest runs, but not that a TSX component using NativeWind `className` props transforms and renders — which is what every later task's tests actually do, and what Step 3's `transformIgnorePatterns` change exists to enable. Prove it against an existing component.

Create `mobile-app/src/components/__tests__/harness.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react-native'
import MacroBar from '../MacroBar'

describe('test harness', () => {
  it('renders a component that uses NativeWind className props', async () => {
    await render(<MacroBar label="Protein" value={50} target={100} color="#3987e5" />)
    expect(screen.getByText('Protein')).toBeTruthy()
  })
})
```

This file is a permanent regression guard on the harness, not a throwaway — keep it.

- [ ] **Step 6: Run both and confirm the harness works**

Run: `cd mobile-app && npm test`
Expected: PASS, 2 suites, 2 tests, no warnings.

Two failures to recognize:
- `Cannot find module 'jest/package.json'` — the Step 1 install did not take; re-run it.
- `Cannot find module 'test-renderer' from node_modules/@testing-library/react-native/dist/render.js` — `test-renderer` is missing or `react-test-renderer` was installed in its place. See the renderer note at the top of this task.

- [ ] **Step 7: Commit**

```bash
git add mobile-app/package.json mobile-app/package-lock.json mobile-app/src/theme/__tests__/smoke.test.ts mobile-app/src/components/__tests__/harness.test.tsx
git commit -m "test: repair jest harness for SDK 54"
```

---

### Task 2: Design tokens module

A single typed source of truth for colors, spacing, and typography. Tailwind config imports from it so class names and inline styles cannot drift apart.

**Files:**
- Create: `mobile-app/src/theme/tokens.ts`
- Create: `mobile-app/src/theme/__tests__/tokens.test.ts`
- Modify: `mobile-app/tailwind.config.js`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `SURFACES: { bg: string; surface: string; card: string; cardElevated: string }`
  - `BRAND: { primary: string; accent: string }`
  - `TEXT: { primary: string; soft: string; muted: string }`
  - `CHART_COLORS: { weight: string; protein: string; carbs: string; fats: string }`
  - `CHART_CHROME: { surface: string; muted: string; grid: string; baseline: string }`
  - `BORDER: string`
  - `STATUS: { good: string; bad: string }`
  - `TYPE: { displayLg: number; displayMd: number; stat: number; body: number; label: number; caption: number }`
  - `SPACING: { xs: 4; sm: 8; md: 12; lg: 16; xl: 24 }`
  - `type SpacingKey = keyof typeof SPACING`

- [ ] **Step 1: Write the failing test**

Create `mobile-app/src/theme/__tests__/tokens.test.ts`:

```typescript
import { SURFACES, CHART_COLORS, CHART_CHROME, SPACING } from '../tokens'

describe('tokens', () => {
  it('exposes the four-level surface ladder', () => {
    expect(SURFACES).toEqual({
      bg: '#0f0f0f',
      surface: '#1a1a1a',
      card: '#222222',
      cardElevated: '#282828',
    })
  })

  it('uses the validated chart palette', () => {
    expect(CHART_COLORS).toEqual({
      weight: '#d95926',
      protein: '#3987e5',
      carbs: '#199e70',
      fats: '#c98500',
    })
  })

  it('renders charts on the card surface', () => {
    expect(CHART_CHROME.surface).toBe(SURFACES.card)
  })

  it('exposes only the 4/8/12/16/24 spacing rhythm', () => {
    expect(Object.values(SPACING)).toEqual([4, 8, 12, 16, 24])
  })

  it('exposes the typography ramp', () => {
    expect(TYPE).toEqual({
      displayLg: 28,
      displayMd: 20,
      stat: 32,
      body: 15,
      label: 11,
      caption: 12,
    })
  })
})
```

Update the import line at the top of that test file to include the new exports:

```typescript
import { SURFACES, CHART_COLORS, CHART_CHROME, SPACING, TYPE } from '../tokens'
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile-app && npm test -- tokens`
Expected: FAIL with "Cannot find module '../tokens'"

- [ ] **Step 3: Write the implementation**

Create `mobile-app/src/theme/tokens.ts`:

```typescript
export const SURFACES = {
  bg: '#0f0f0f',
  surface: '#1a1a1a',
  card: '#222222',
  cardElevated: '#282828',
} as const

export const BRAND = {
  primary: '#f97316',
  accent: '#facc15',
} as const

export const TEXT = {
  primary: '#f5f5f5',
  soft: '#a1a1aa',
  muted: '#52525b',
} as const

export const BORDER = '#2a2a2a'

/** Elevation cues. Overlay is the top highlight on a raised surface. */
export const ELEVATION = {
  shadow: '#000000',
  overlay: 'rgba(255,255,255,0.06)',
} as const

/** Delta and state cues. Always paired with an arrow, icon, or label — never colour alone. */
export const STATUS = {
  good: '#0ca30c',
  bad: '#d03b3b',
} as const

/** Font sizes for the typography ramp. Families stay on Tailwind classes. */
export const TYPE = {
  displayLg: 28,
  displayMd: 20,
  stat: 32,
  body: 15,
  label: 11,
  caption: 12,
} as const

/**
 * Validated against surface #222222 with the dataviz validator.
 * Worst adjacent CVD dE 8.4, worst normal-vision dE 19.8, all >= 3:1 contrast.
 * Re-run the validator before adding a colour here.
 */
export const CHART_COLORS = {
  weight: '#d95926',
  protein: '#3987e5',
  carbs: '#199e70',
  fats: '#c98500',
} as const

export const CHART_CHROME = {
  surface: '#222222',
  muted: '#898781',
  grid: '#2c2c2a',
  baseline: '#383835',
} as const

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const

export type SpacingKey = keyof typeof SPACING
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile-app && npm test -- tokens`
Expected: PASS, 4 tests.

- [ ] **Step 5: Wire the tokens into Tailwind**

Replace the `colors` block in `mobile-app/tailwind.config.js` so classes resolve to the same values. Keep every existing key so current screens keep working; add the new ones.

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg:        '#0f0f0f',
        surface:   '#1a1a1a',
        card:      '#222222',
        'card-elevated': '#282828',
        border:    '#2a2a2a',
        primary:   '#f97316',
        accent:    '#facc15',
        text:      '#f5f5f5',
        soft:      '#a1a1aa',
        muted:     '#52525b',
        danger:    '#ef4444',
        protein:   '#3987e5',
        carbs:     '#199e70',
        fats:      '#c98500',
        weight:    '#d95926',
      },
      fontFamily: {
        display: ['Oxanium_700Bold'],
        mono:    ['SpaceMono_400Regular'],
        body:    ['DMSans_400Regular'],
      },
    },
  },
}
```

Note this changes `protein`, `carbs`, and `fats` from their old values — that is the accessibility fix from the spec, and `MacroBar`/`MacroRing` callers pass hex directly today, so they are updated in Task 9.

- [ ] **Step 6: Commit**

```bash
git add mobile-app/src/theme/tokens.ts mobile-app/src/theme/__tests__/tokens.test.ts mobile-app/tailwind.config.js
git commit -m "feat(ui): add design tokens with validated chart palette"
```

---

### Task 3: Screen primitive

Every screen currently repeats `<SafeAreaView className="flex-1 bg-bg">` wrapping `<ScrollView contentContainerStyle={{ padding: 16 }}>`, and several hand-roll their own `RefreshControl`. `Screen` owns all of it.

**Files:**
- Create: `mobile-app/src/components/ui/Screen.tsx`
- Create: `mobile-app/src/components/ui/__tests__/Screen.test.tsx`

**Interfaces:**
- Consumes: `SPACING` from `src/theme/tokens.ts`.
- Produces: `Screen` (default export) with props:
  ```typescript
  type ScreenProps = {
    children: React.ReactNode
    scroll?: boolean          // default true
    onRefresh?: () => Promise<void>
    padded?: boolean          // default true
    testID?: string
  }
  ```

- [ ] **Step 1: Write the failing test**

Create `mobile-app/src/components/ui/__tests__/Screen.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'
import Screen from '../Screen'

describe('Screen', () => {
  it('renders its children', async () => {
    await render(<Screen><Text>hello</Text></Screen>)
    expect(screen.getByText('hello')).toBeTruthy()
  })

  it('forwards testID to the root', async () => {
    await render(<Screen testID="my-screen"><Text>hi</Text></Screen>)
    expect(screen.getByTestId('my-screen')).toBeTruthy()
  })

  it('renders a scroll view by default', async () => {
    await render(<Screen testID="s"><Text>hi</Text></Screen>)
    expect(screen.getByTestId('screen-scroll')).toBeTruthy()
  })

  it('omits the scroll view when scroll is false', async () => {
    await render(<Screen testID="s" scroll={false}><Text>hi</Text></Screen>)
    expect(screen.queryByTestId('screen-scroll')).toBeNull()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile-app && npm test -- Screen`
Expected: FAIL with "Cannot find module '../Screen'"

- [ ] **Step 3: Write the implementation**

Create `mobile-app/src/components/ui/Screen.tsx`:

```typescript
import { useState, useCallback } from 'react'
import { View, ScrollView, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SPACING, BRAND } from '../../theme/tokens'

type Props = {
  children: React.ReactNode
  scroll?: boolean
  onRefresh?: () => Promise<void>
  padded?: boolean
  testID?: string
}

export default function Screen({ children, scroll = true, onRefresh, padded = true, testID }: Props) {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = useCallback(async () => {
    if (!onRefresh) return
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }, [onRefresh])

  const padding = padded ? SPACING.lg : 0

  if (!scroll) {
    return (
      <SafeAreaView className="flex-1 bg-bg" testID={testID}>
        <View style={{ flex: 1, padding }}>{children}</View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-bg" testID={testID}>
      <ScrollView
        testID="screen-scroll"
        contentContainerStyle={{ padding }}
        refreshControl={
          onRefresh
            ? <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={BRAND.primary} />
            : undefined
        }
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile-app && npm test -- Screen`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add mobile-app/src/components/ui/Screen.tsx mobile-app/src/components/ui/__tests__/Screen.test.tsx
git commit -m "feat(ui): add Screen primitive"
```

---

### Task 4: Card primitive

Replaces `bg-card border border-border rounded-xl p-4`, repeated across eight screens, and introduces the elevation hierarchy so not every card reads with equal weight.

**Files:**
- Create: `mobile-app/src/components/ui/Card.tsx`
- Create: `mobile-app/src/components/ui/__tests__/Card.test.tsx`

**Interfaces:**
- Consumes: `SURFACES`, `SPACING` from `src/theme/tokens.ts`.
- Produces: `Card` (default export) with props:
  ```typescript
  type CardProps = {
    children: React.ReactNode
    elevation?: 'flat' | 'default' | 'elevated'   // default 'default'
    onPress?: () => void
    testID?: string
  }
  ```
  When `onPress` is supplied the root is a `Pressable` with `accessibilityRole="button"`; otherwise a plain `View`.

- [ ] **Step 1: Write the failing test**

Create `mobile-app/src/components/ui/__tests__/Card.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react-native'
import { Text } from 'react-native'
import Card from '../Card'
import { SURFACES } from '../../../theme/tokens'

function backgroundOf(testID: string) {
  const style = screen.getByTestId(testID).props.style
  return (Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style).backgroundColor
}

describe('Card', () => {
  it('renders its children', async () => {
    await render(<Card><Text>content</Text></Card>)
    expect(screen.getByText('content')).toBeTruthy()
  })

  it('uses the card surface by default', async () => {
    await render(<Card testID="c"><Text>x</Text></Card>)
    expect(backgroundOf('c')).toBe(SURFACES.card)
  })

  it('uses the elevated surface when elevation is elevated', async () => {
    await render(<Card testID="c" elevation="elevated"><Text>x</Text></Card>)
    expect(backgroundOf('c')).toBe(SURFACES.cardElevated)
  })

  it('is a button and fires onPress when pressable', async () => {
    const onPress = jest.fn()
    await render(<Card testID="c" onPress={onPress}><Text>x</Text></Card>)
    expect(screen.getByTestId('c').props.accessibilityRole).toBe('button')
    await fireEvent.press(screen.getByTestId('c'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('is not a button when not pressable', async () => {
    await render(<Card testID="c"><Text>x</Text></Card>)
    expect(screen.getByTestId('c').props.accessibilityRole).toBeUndefined()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile-app && npm test -- Card`
Expected: FAIL with "Cannot find module '../Card'"

- [ ] **Step 3: Write the implementation**

Create `mobile-app/src/components/ui/Card.tsx`:

```typescript
import { View, Pressable, type ViewStyle } from 'react-native'
import { SURFACES, SPACING, BORDER, ELEVATION } from '../../theme/tokens'

type Elevation = 'flat' | 'default' | 'elevated'

type Props = {
  children: React.ReactNode
  elevation?: Elevation
  onPress?: () => void
  testID?: string
}

const SURFACE_BY_ELEVATION: Record<Elevation, string> = {
  flat: SURFACES.surface,
  default: SURFACES.card,
  elevated: SURFACES.cardElevated,
}

function styleFor(elevation: Elevation): ViewStyle {
  const base: ViewStyle = {
    backgroundColor: SURFACE_BY_ELEVATION[elevation],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    padding: SPACING.lg,
  }
  if (elevation !== 'elevated') return base
  return {
    ...base,
    borderTopColor: ELEVATION.overlay,
    shadowColor: ELEVATION.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  }
}

export default function Card({ children, elevation = 'default', onPress, testID }: Props) {
  const style = styleFor(elevation)

  if (!onPress) {
    return <View style={style} testID={testID}>{children}</View>
  }

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [style, pressed && { opacity: 0.7, transform: [{ scale: 0.99 }] }]}
    >
      {children}
    </Pressable>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile-app && npm test -- Card`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add mobile-app/src/components/ui/Card.tsx mobile-app/src/components/ui/__tests__/Card.test.tsx
git commit -m "feat(ui): add Card primitive with elevation levels"
```

---

### Task 5: StatTile primitive

Replaces the bare number-plus-label boxes on Home. Takes an optional delta so a value can show direction without a chart.

**Files:**
- Create: `mobile-app/src/components/ui/StatTile.tsx`
- Create: `mobile-app/src/components/ui/__tests__/StatTile.test.tsx`

**Interfaces:**
- Consumes: `Card` from `src/components/ui/Card.tsx`; `BRAND`, `TEXT` from `src/theme/tokens.ts`.
- Produces: `StatTile` (default export) with props:
  ```typescript
  type StatTileProps = {
    label: string
    value: number | string
    unit?: string
    delta?: number            // positive renders as up, negative as down
    deltaGoodWhen?: 'up' | 'down'   // default 'up'
    accent?: 'primary' | 'accent'   // default 'primary'
    testID?: string
  }
  ```
  The `Sparkline` slot is deliberately absent — it arrives in Phase 2 and is added to this component then.

- [ ] **Step 1: Write the failing test**

Create `mobile-app/src/components/ui/__tests__/StatTile.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react-native'
import StatTile from '../StatTile'

describe('StatTile', () => {
  it('renders label and value', async () => {
    await render(<StatTile label="Day streak" value={7} />)
    expect(screen.getByText('Day streak')).toBeTruthy()
    expect(screen.getByText('7')).toBeTruthy()
  })

  it('renders the unit when given', async () => {
    await render(<StatTile label="Weight" value={82.4} unit="kg" />)
    expect(screen.getByText('kg')).toBeTruthy()
  })

  it('renders a positive delta with an up arrow', async () => {
    await render(<StatTile label="Weight" value={82.4} delta={1.2} />)
    expect(screen.getByText('▲ 1.2')).toBeTruthy()
  })

  it('renders a negative delta with a down arrow', async () => {
    await render(<StatTile label="Weight" value={82.4} delta={-1.2} />)
    expect(screen.getByText('▼ 1.2')).toBeTruthy()
  })

  it('omits the delta row when delta is undefined', async () => {
    await render(<StatTile label="Weight" value={82.4} testID="t" />)
    expect(screen.queryByTestId('t-delta')).toBeNull()
  })

  it('describes itself for screen readers', async () => {
    await render(<StatTile label="Day streak" value={7} testID="t" />)
    expect(screen.getByTestId('t').props.accessibilityLabel).toBe('Day streak: 7')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile-app && npm test -- StatTile`
Expected: FAIL with "Cannot find module '../StatTile'"

- [ ] **Step 3: Write the implementation**

Create `mobile-app/src/components/ui/StatTile.tsx`:

```typescript
import { View, Text } from 'react-native'
import Card from './Card'
import { BRAND, STATUS, TYPE } from '../../theme/tokens'

type Props = {
  label: string
  value: number | string
  unit?: string
  delta?: number
  deltaGoodWhen?: 'up' | 'down'
  accent?: 'primary' | 'accent'
  testID?: string
}

export default function StatTile({
  label,
  value,
  unit,
  delta,
  deltaGoodWhen = 'up',
  accent = 'primary',
  testID,
}: Props) {
  const valueColor = accent === 'primary' ? BRAND.primary : BRAND.accent
  const accessibilityLabel = `${label}: ${value}${unit ? ` ${unit}` : ''}`

  let deltaColor = STATUS.good
  let deltaText = ''
  if (delta !== undefined && delta !== 0) {
    const up = delta > 0
    const good = deltaGoodWhen === 'up' ? up : !up
    deltaColor = good ? STATUS.good : STATUS.bad
    deltaText = `${up ? '▲' : '▼'} ${Math.abs(delta)}`
  }

  return (
    <Card testID={testID}>
      <View accessible accessibilityLabel={accessibilityLabel}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text className="font-mono" style={{ color: valueColor, fontSize: TYPE.stat }}>{value}</Text>
          {unit ? <Text className="text-soft font-body" style={{ marginLeft: 4 }}>{unit}</Text> : null}
        </View>
        <Text className="text-soft font-body text-xs">{label}</Text>
        {deltaText ? (
          <Text testID={testID ? `${testID}-delta` : undefined} className="font-mono text-xs" style={{ color: deltaColor, marginTop: 4 }}>
            {deltaText}
          </Text>
        ) : null}
      </View>
    </Card>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile-app && npm test -- StatTile`
Expected: PASS, 6 tests. If the accessibility test fails because the label sits on the inner `View` rather than the root, move `accessible` and `accessibilityLabel` onto the `Card` call by threading them through — do not weaken the assertion.

- [ ] **Step 5: Commit**

```bash
git add mobile-app/src/components/ui/StatTile.tsx mobile-app/src/components/ui/__tests__/StatTile.test.tsx
git commit -m "feat(ui): add StatTile primitive"
```

---

### Task 6: SectionHeader and Chip primitives

Both are small, both are used by the same screens, and neither is independently rejectable — so they share a task.

**Files:**
- Create: `mobile-app/src/components/ui/SectionHeader.tsx`
- Create: `mobile-app/src/components/ui/Chip.tsx`
- Create: `mobile-app/src/components/ui/__tests__/SectionHeader.test.tsx`
- Create: `mobile-app/src/components/ui/__tests__/Chip.test.tsx`

**Interfaces:**
- Consumes: `SPACING` from `src/theme/tokens.ts`.
- Produces:
  ```typescript
  type SectionHeaderProps = {
    title: string
    actionLabel?: string
    onAction?: () => void
    testID?: string
  }

  type ChipProps = {
    label: string
    selected?: boolean        // default false
    onPress: () => void
    testID?: string
  }
  ```
  `Chip` replaces the mode, goal, and (in Phase 2) chart-range selectors.

- [ ] **Step 1: Write the failing tests**

Create `mobile-app/src/components/ui/__tests__/SectionHeader.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react-native'
import SectionHeader from '../SectionHeader'

describe('SectionHeader', () => {
  it('renders the title', async () => {
    await render(<SectionHeader title="Personal Records" />)
    expect(screen.getByText('Personal Records')).toBeTruthy()
  })

  it('renders no action when none is given', async () => {
    await render(<SectionHeader title="Meals" testID="h" />)
    expect(screen.queryByTestId('h-action')).toBeNull()
  })

  it('fires onAction when the action is pressed', async () => {
    const onAction = jest.fn()
    await render(<SectionHeader title="Meals" actionLabel="Add" onAction={onAction} testID="h" />)
    await fireEvent.press(screen.getByTestId('h-action'))
    expect(onAction).toHaveBeenCalledTimes(1)
  })
})
```

Create `mobile-app/src/components/ui/__tests__/Chip.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react-native'
import Chip from '../Chip'

describe('Chip', () => {
  it('renders its label', async () => {
    await render(<Chip label="Strength" onPress={() => {}} />)
    expect(screen.getByText('Strength')).toBeTruthy()
  })

  it('fires onPress', async () => {
    const onPress = jest.fn()
    await render(<Chip label="Strength" onPress={onPress} testID="c" />)
    await fireEvent.press(screen.getByTestId('c'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('reports selection state to screen readers', async () => {
    await render(<Chip label="Strength" selected onPress={() => {}} testID="c" />)
    expect(screen.getByTestId('c').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true })
    )
  })

  it('meets the 44px minimum tap target', async () => {
    await render(<Chip label="Strength" onPress={() => {}} testID="c" />)
    const style = screen.getByTestId('c').props.style
    const flat = Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd mobile-app && npm test -- SectionHeader Chip`
Expected: FAIL with "Cannot find module '../SectionHeader'" and "Cannot find module '../Chip'"

- [ ] **Step 3: Write the implementations**

Create `mobile-app/src/components/ui/SectionHeader.tsx`:

```typescript
import { View, Text, Pressable } from 'react-native'
import { SPACING } from '../../theme/tokens'

type Props = {
  title: string
  actionLabel?: string
  onAction?: () => void
  testID?: string
}

export default function SectionHeader({ title, actionLabel, onAction, testID }: Props) {
  return (
    <View
      testID={testID}
      style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm }}
    >
      <Text className="text-soft font-body text-xs uppercase" style={{ letterSpacing: 1 }}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable
          testID={testID ? `${testID}-action` : undefined}
          onPress={onAction}
          accessibilityRole="button"
          hitSlop={12}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Text className="text-primary font-body text-xs">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}
```

Create `mobile-app/src/components/ui/Chip.tsx`:

```typescript
import { Pressable, Text } from 'react-native'
import { BRAND, SPACING, BORDER, SURFACES } from '../../theme/tokens'

type Props = {
  label: string
  selected?: boolean
  onPress: () => void
  testID?: string
}

export default function Chip({ label, selected = false, onPress, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: SPACING.lg,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: selected ? BRAND.primary : BORDER,
        backgroundColor: selected ? BRAND.primary : 'transparent',
      }}
    >
      <Text
        className={selected ? 'font-display text-sm' : 'text-soft font-body text-sm'}
        style={selected ? { color: SURFACES.bg } : undefined}
      >
        {label}
      </Text>
    </Pressable>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd mobile-app && npm test -- SectionHeader Chip`
Expected: PASS, 7 tests total.

- [ ] **Step 5: Commit**

```bash
git add mobile-app/src/components/ui/SectionHeader.tsx mobile-app/src/components/ui/Chip.tsx mobile-app/src/components/ui/__tests__/SectionHeader.test.tsx mobile-app/src/components/ui/__tests__/Chip.test.tsx
git commit -m "feat(ui): add SectionHeader and Chip primitives"
```

---

### Task 7: Button primitive

**Files:**
- Create: `mobile-app/src/components/ui/Button.tsx`
- Create: `mobile-app/src/components/ui/__tests__/Button.test.tsx`

**Interfaces:**
- Consumes: `BRAND`, `SPACING` from `src/theme/tokens.ts`.
- Produces:
  ```typescript
  type ButtonProps = {
    label: string
    onPress: () => void
    variant?: 'primary' | 'secondary' | 'ghost'   // default 'primary'
    disabled?: boolean                            // default false
    testID?: string
  }
  ```

- [ ] **Step 1: Write the failing test**

Create `mobile-app/src/components/ui/__tests__/Button.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react-native'
import Button from '../Button'

describe('Button', () => {
  it('renders its label', async () => {
    await render(<Button label="Log weight" onPress={() => {}} />)
    expect(screen.getByText('Log weight')).toBeTruthy()
  })

  it('fires onPress', async () => {
    const onPress = jest.fn()
    await render(<Button label="Save" onPress={onPress} testID="b" />)
    await fireEvent.press(screen.getByTestId('b'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('does not fire onPress when disabled', async () => {
    const onPress = jest.fn()
    await render(<Button label="Save" onPress={onPress} disabled testID="b" />)
    await fireEvent.press(screen.getByTestId('b'))
    expect(onPress).not.toHaveBeenCalled()
  })

  it('reports disabled state to screen readers', async () => {
    await render(<Button label="Save" onPress={() => {}} disabled testID="b" />)
    expect(screen.getByTestId('b').props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    )
  })

  it('meets the 44px minimum tap target', async () => {
    await render(<Button label="Save" onPress={() => {}} testID="b" />)
    const style = screen.getByTestId('b').props.style
    const flat = Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile-app && npm test -- Button`
Expected: FAIL with "Cannot find module '../Button'"

- [ ] **Step 3: Write the implementation**

Create `mobile-app/src/components/ui/Button.tsx`:

```typescript
import { Pressable, Text, type ViewStyle } from 'react-native'
import { BRAND, SPACING, SURFACES, TEXT } from '../../theme/tokens'

type Variant = 'primary' | 'secondary' | 'ghost'

type Props = {
  label: string
  onPress: () => void
  variant?: Variant
  disabled?: boolean
  testID?: string
}

const CONTAINER: Record<Variant, ViewStyle> = {
  primary:   { backgroundColor: BRAND.primary, borderColor: BRAND.primary, borderWidth: 1 },
  secondary: { backgroundColor: 'transparent', borderColor: BRAND.primary, borderWidth: 1 },
  ghost:     { backgroundColor: 'transparent', borderColor: 'transparent', borderWidth: 1 },
}

const LABEL_COLOR: Record<Variant, string> = {
  primary: SURFACES.bg,
  secondary: BRAND.primary,
  ghost: TEXT.soft,
}

export default function Button({ label, onPress, variant = 'primary', disabled = false, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        {
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: SPACING.lg,
          borderRadius: 12,
          opacity: disabled ? 0.4 : 1,
        },
        CONTAINER[variant],
        pressed && !disabled ? { transform: [{ scale: 0.98 }] } : null,
      ]}
    >
      <Text className="font-display text-base" style={{ color: LABEL_COLOR[variant] }}>{label}</Text>
    </Pressable>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile-app && npm test -- Button`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add mobile-app/src/components/ui/Button.tsx mobile-app/src/components/ui/__tests__/Button.test.tsx
git commit -m "feat(ui): add Button primitive"
```

---

### Task 8: EmptyState primitive

Replaces bare grey strings such as "No PRs yet. Log your first workout!" in `app/(tabs)/progress/index.tsx:24` and "No meals logged" in `app/(tabs)/nutrition/index.tsx:52` with an icon, a sentence, and the action that resolves the emptiness.

**Files:**
- Create: `mobile-app/src/components/ui/EmptyState.tsx`
- Create: `mobile-app/src/components/ui/__tests__/EmptyState.test.tsx`

**Interfaces:**
- Consumes: `Button` from `src/components/ui/Button.tsx`; `SPACING` from `src/theme/tokens.ts`.
- Produces:
  ```typescript
  type EmptyStateProps = {
    icon: string              // an emoji or single glyph
    message: string
    actionLabel?: string
    onAction?: () => void
    testID?: string
  }
  ```

- [ ] **Step 1: Write the failing test**

Create `mobile-app/src/components/ui/__tests__/EmptyState.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react-native'
import EmptyState from '../EmptyState'

describe('EmptyState', () => {
  it('renders the message', async () => {
    await render(<EmptyState icon="🏋️" message="No PRs yet" />)
    expect(screen.getByText('No PRs yet')).toBeTruthy()
  })

  it('hides the decorative icon from screen readers', async () => {
    await render(<EmptyState icon="🏋️" message="No PRs yet" testID="e" />)
    expect(screen.getByTestId('e-icon').props.accessibilityElementsHidden).toBe(true)
  })

  it('renders no action when none is given', async () => {
    await render(<EmptyState icon="🍽️" message="No meals logged" testID="e" />)
    expect(screen.queryByTestId('e-action')).toBeNull()
  })

  it('fires onAction when the action is pressed', async () => {
    const onAction = jest.fn()
    await render(<EmptyState icon="🍽️" message="No meals logged" actionLabel="Add meal" onAction={onAction} testID="e" />)
    await fireEvent.press(screen.getByTestId('e-action'))
    expect(onAction).toHaveBeenCalledTimes(1)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile-app && npm test -- EmptyState`
Expected: FAIL with "Cannot find module '../EmptyState'"

- [ ] **Step 3: Write the implementation**

Create `mobile-app/src/components/ui/EmptyState.tsx`:

```typescript
import { View, Text } from 'react-native'
import Button from './Button'
import { SPACING } from '../../theme/tokens'

type Props = {
  icon: string
  message: string
  actionLabel?: string
  onAction?: () => void
  testID?: string
}

export default function EmptyState({ icon, message, actionLabel, onAction, testID }: Props) {
  return (
    <View testID={testID} style={{ alignItems: 'center', paddingVertical: SPACING.xl * 2 }}>
      <Text
        testID={testID ? `${testID}-icon` : undefined}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ fontSize: 40, marginBottom: SPACING.md }}
      >
        {icon}
      </Text>
      <Text className="text-soft font-body text-sm" style={{ textAlign: 'center', marginBottom: SPACING.lg }}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" testID={testID ? `${testID}-action` : undefined} />
      ) : null}
    </View>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile-app && npm test -- EmptyState`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add mobile-app/src/components/ui/EmptyState.tsx mobile-app/src/components/ui/__tests__/EmptyState.test.tsx
git commit -m "feat(ui): add EmptyState primitive"
```

---

### Task 9: Sheet primitive and macro colour migration

`Sheet` is needed by Phase 3's weight entry. The macro colour migration lands here because Task 2 changed the Tailwind `protein`/`carbs`/`fats` values, but `app/(tabs)/nutrition/index.tsx:38-40` passes the **old hex values as props** — so until this task the new palette is defined but unused, and the two sources disagree.

**Files:**
- Create: `mobile-app/src/components/ui/Sheet.tsx`
- Create: `mobile-app/src/components/ui/__tests__/Sheet.test.tsx`
- Modify: `mobile-app/app/(tabs)/nutrition/index.tsx:38-40`
- Modify: `mobile-app/src/components/MacroRing.tsx:16`

**Interfaces:**
- Consumes: `SURFACES`, `SPACING`, `CHART_COLORS` from `src/theme/tokens.ts`.
- Produces:
  ```typescript
  type SheetProps = {
    visible: boolean
    onClose: () => void
    title: string
    children: React.ReactNode
    testID?: string
  }
  ```

- [ ] **Step 1: Write the failing test**

Create `mobile-app/src/components/ui/__tests__/Sheet.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react-native'
import { Text } from 'react-native'
import Sheet from '../Sheet'

describe('Sheet', () => {
  it('renders nothing when not visible', async () => {
    await render(<Sheet visible={false} onClose={() => {}} title="Log weight"><Text>body</Text></Sheet>)
    expect(screen.queryByText('body')).toBeNull()
  })

  it('renders title and children when visible', async () => {
    await render(<Sheet visible onClose={() => {}} title="Log weight"><Text>body</Text></Sheet>)
    expect(screen.getByText('Log weight')).toBeTruthy()
    expect(screen.getByText('body')).toBeTruthy()
  })

  it('fires onClose from the close control', async () => {
    const onClose = jest.fn()
    await render(<Sheet visible onClose={onClose} title="Log weight" testID="s"><Text>body</Text></Sheet>)
    await fireEvent.press(screen.getByTestId('s-close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('labels the icon-only close control', async () => {
    await render(<Sheet visible onClose={() => {}} title="Log weight" testID="s"><Text>body</Text></Sheet>)
    expect(screen.getByTestId('s-close').props.accessibilityLabel).toBe('Close')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile-app && npm test -- Sheet`
Expected: FAIL with "Cannot find module '../Sheet'"

- [ ] **Step 3: Write the implementation**

Create `mobile-app/src/components/ui/Sheet.tsx`:

```typescript
import { Modal, View, Text, Pressable } from 'react-native'
import { SURFACES, SPACING } from '../../theme/tokens'

type Props = {
  visible: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  testID?: string
}

export default function Sheet({ visible, onClose, title, children, testID }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' }}>
        <View
          testID={testID}
          style={{
            backgroundColor: SURFACES.card,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: SPACING.xl,
            paddingBottom: SPACING.xl * 2,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg }}>
            <Text className="text-text font-display text-lg">{title}</Text>
            <Pressable
              testID={testID ? `${testID}-close` : undefined}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={12}
              style={{ minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' }}
            >
              <Text className="text-soft text-xl">✕</Text>
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile-app && npm test -- Sheet`
Expected: PASS, 4 tests.

- [ ] **Step 5: Migrate the macro colours to the validated palette**

In `mobile-app/app/(tabs)/nutrition/index.tsx`, add the import and replace the three hard-coded hex props on lines 38–40:

```typescript
import { CHART_COLORS } from '../../../src/theme/tokens'
```

```typescript
          <MacroBar label="Protein" value={totals.protein} target={TARGETS.protein} color={CHART_COLORS.protein} />
          <MacroBar label="Carbs"   value={totals.carbs}   target={TARGETS.carbs}   color={CHART_COLORS.carbs} />
          <MacroBar label="Fats"    value={totals.fats}    target={TARGETS.fats}    color={CHART_COLORS.fats} />
```

In `mobile-app/src/components/MacroRing.tsx`, add the import and replace the hard-coded `stroke="#f97316"` on line 16 and the track `stroke="#2a2a2a"` on line 15:

```typescript
import { BRAND, CHART_CHROME } from '../theme/tokens'
```

```typescript
        <Circle cx={size/2} cy={size/2} r={radius} stroke={CHART_CHROME.grid} strokeWidth={8} fill="none" />
        <Circle cx={size/2} cy={size/2} r={radius} stroke={BRAND.primary} strokeWidth={8} fill="none"
```

- [ ] **Step 6: Verify the whole suite still passes**

Run: `cd mobile-app && npm test`
Expected: PASS, all tests across all files.

- [ ] **Step 7: Verify the app still builds and renders**

Run: `cd mobile-app && npx expo start -c`
Expected: bundle completes without error. Open the Nutrition tab on the emulator and confirm the three macro bars now render as blue / green / amber rather than blue / orange / yellow.

- [ ] **Step 8: Commit**

```bash
git add mobile-app/src/components/ui/Sheet.tsx mobile-app/src/components/ui/__tests__/Sheet.test.tsx mobile-app/app/\(tabs\)/nutrition/index.tsx mobile-app/src/components/MacroRing.tsx
git commit -m "feat(ui): add Sheet primitive, migrate macros to validated palette"
```

---

## Done criteria for Phase 1

- `npm test` in `mobile-app/` passes with tests covering every primitive.
- `src/theme/tokens.ts` is the only place chart colours are defined.
- `src/components/ui/` contains `Screen`, `Card`, `StatTile`, `SectionHeader`, `Chip`, `Button`, `EmptyState`, `Sheet`.
- The app bundles and every existing screen still works — no screen has been migrated yet, by design.
- The macro chart colours pass the dataviz validator against surface `#222222`.
