# Mobile App UI/UX Upgrade — Design

**Date:** 2026-08-10
**Scope:** `mobile-app/` (Expo SDK 54, expo-router, NativeWind 4, Tailwind 3)
**Status:** Approved design, pending implementation plan

## Goal

Raise the mobile app from functional-but-flat to a polished, readable product. Three concrete outcomes:

1. A body-weight progress chart and a BMI display driven by real stored data.
2. A shared card and chart component system replacing copy-pasted markup.
3. Screen-level UX repairs: empty states, loading states, information density.

## Problem statement

The app works but reads as a uniform grid of grey boxes. Specific findings from the current codebase:

- **Weight progress has no data source.** `app/(tabs)/progress/calculators.tsx` is stateless: the user types weight, height, and age on every visit, sees a BMI number, and nothing is stored. There is no body-weight table, no history, and no way to plot a trend. The only migration in the repo is `supabase/migrations/20260713_add_fiber_to_nutrition_logs.sql`.
- **No shared card component.** The string `bg-card border border-border rounded-xl p-4` is repeated across roughly eight screens. Every card has identical elevation, so nothing reads as more important than anything else.
- **Chart colors fail accessibility validation.** See "Color" below.
- **Empty and loading states are bare.** Lists render plain grey text such as "No PRs yet. Log your first workout!" with no icon and no action. Screens render zeros while data loads, which reads as "you have no data" rather than "loading."
- **Home is half empty below the fold**, and workout day cards show only a name and a chevron.

Screens are small (1028 lines total across 19 route files), so restyling is cheap once primitives exist.

## Approach

Build the design system first, then features on top of it. The alternative — restyling screen by screen — was rejected because without shared primitives the card, spacing, and typography drift reappears immediately and the extraction work is needed anyway.

Sequencing runs in four phases, each independently shippable:

1. **Foundation** — tokens (surfaces, spacing, typography, chart palette) and the `src/components/ui/` primitives, with the existing screens left working on top of them.
2. **Charts** — the `src/components/charts/` components, built and tested against fixture data before any real data exists.
3. **Weight logging** — `body_metrics` and `profiles` tables, `bodyMetricsService`, the entry sheet, and the calculator migration.
4. **Screen migration** — one screen per step, in order: Progress, Home, Nutrition, Workout, More.

Phases 1 and 2 are pure additions and break nothing. Phase 3 is the only one touching the backend. Phase 4 is where the visible redesign lands.

## Design foundation

### Surfaces

Three levels replace the single flat card:

| Token | Value | Use |
|---|---|---|
| `bg` | `#0f0f0f` | Page background |
| `surface` | `#1a1a1a` | Inset panels, inputs, tab bar |
| `card` | `#222222` | Default card, chart surface |
| `card-elevated` | `#282828` | Hero and primary cards, with a 1px top highlight and a soft shadow |

### Spacing

Standardize on a 4 / 8 / 12 / 16 / 24 rhythm. Screens currently mix `mb-2`, `mb-4`, `mb-6`, and inline `style={{ gap: 8 }}` arbitrarily. A `Screen` wrapper owns page padding so screens stop repeating `contentContainerStyle={{ padding: 16 }}`.

### Typography

Explicit roles replace ad-hoc sizing. Fonts already loaded: Oxanium (display), DM Sans (body), Space Mono (mono).

| Role | Font | Size | Use |
|---|---|---|---|
| `display-lg` | Oxanium 700 | 28 | Screen titles |
| `display-md` | Oxanium 700 | 20 | Card titles |
| `stat` | Space Mono, tabular | 32 | Large metric values |
| `body` | DM Sans | 15 | Default text |
| `label` | DM Sans, uppercase, tracked | 11 | Micro section labels |
| `caption` | DM Sans | 12 | Secondary detail |

All numeric values use tabular figures so digits do not jitter when values change.

### Color

UI chrome keeps the existing brand colors: `primary` `#f97316` for actions and `accent` `#facc15` for achievements.

Chart series colors are a **separate, validated palette**. The existing macro colors were tested with the dataviz validator against the card surface `#222222` and failed:

```
#60a5fa,#fb923c,#facc15 → FAILED
  [FAIL] Normal-vision floor  carbs↔fats ΔE 14.6 (below the 15 floor)
  [FAIL] Lightness band       all three sit above the dark band L 0.48–0.67
```

Carbs `#fb923c` and fats `#facc15` are hard to distinguish even with full color vision. Compounding this, `accent` is byte-identical to fats `#facc15`, and `primary` `#f97316` is nearly identical to carbs `#fb923c` — so the action color and the carbs series read as the same color.

The replacement palette passes every check, both adjacent and all-pairs:

```
#d95926,#3987e5,#199e70,#c98500 → ALL CHECKS PASS
  Lightness band  all 4 inside L 0.48–0.67
  Chroma floor    all 4 ≥ 0.1
  CVD separation  worst adjacent ΔE 8.4 (protan)
  Normal-vision   worst adjacent ΔE 19.8
  Contrast        all 4 ≥ 3:1 against #222222
```

Fixed role assignment — color follows the entity, never its rank, and is never cycled:

| Role | Hex |
|---|---|
| Body weight | `#d95926` |
| Protein | `#3987e5` |
| Carbs | `#199e70` |
| Fats | `#c98500` |

Chart chrome on the dark surface: muted axis and labels `#898781`, gridline hairline `#2c2c2a`, baseline `#383835`.

BMI bands use a diverging ramp (blue ↔ red with a neutral grey midpoint) rather than the status palette, because BMI is an ordered scale centered on "normal," not a set of independent states.

Re-run `scripts/validate_palette.js` against `#222222` before adding any new series color.

### Motion

Reanimated is installed and currently unused in the UI. Motion is added only where it signals meaning:

- Metric values count up on load.
- Cards fade and slide in on mount, staggered about 40ms.
- Tappables scale slightly on press.
- Chart lines draw in on first render.

No decorative animation. All motion respects the reduce-motion system setting.

## Charts and data display

All charts are hand-rolled in `react-native-svg` (already a dependency at 15.12.1), following the existing `src/components/MacroRing.tsx` precedent. No new charting library.

A shared `Chart` base component owns axes, gridlines, and the tooltip layer so the individual chart types do not each reinvent them.

### Weight progress — line chart

Trend over time, single series, so no legend; the card title names it. One hue (`#d95926`), 2px line, markers only on the latest point and any tapped point. The latest value is direct-labeled; no number on every point. The y axis scales to the data range with padding rather than being forced to zero, since a 2kg change on a 0–100 axis is invisible. Range chips above the chart: 1M / 3M / 6M / 1Y. Drag shows a crosshair and tooltip.

### BMI — meter, not a chart

BMI is one ratio against thresholds, so a horizontal banded meter is the correct form. Fixed segments for Underweight / Normal / Overweight / Obese, a marker at the current value, the number as a hero figure beside it, and the category as text. The category is always spelled out — color never carries the meaning alone.

BMI recomputes automatically from the latest logged weight and the height stored in the user profile, so it no longer requires retyping on every visit.

### Weekly calories — bar chart with target line

Seven bars in a single sequential hue — the weight hue `#d95926` is not reused here; calories use the protein blue ramp with `#3987e5` as the base step — a 2px surface gap between bars, and a dashed target line across at the daily calorie target. Bars that exceed target take a darker step of that same blue ramp (`#256abf`) rather than a different hue, so magnitude stays the only thing hue encodes.

### Macros — restyled existing components

`MacroBar` and `MacroRing` keep their current form and gain the validated colors plus a 2px surface gap between stacked segments. Three series, direct-labeled.

### Volume and PR progression — emphasis line

The lift currently in view is drawn in the accent hue; all other lifts are drawn in de-emphasis grey behind it. This answers "am I getting stronger on this lift" without a rainbow of series.

### Stat tiles

Streak and best-streak upgrade from bare numbers to value plus delta plus sparkline. Home gets a KPI row in place of the two flat boxes.

## Weight logging (data layer)

### Schema

New table `body_metrics`:

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | Primary key |
| `user_id` | uuid | FK to auth user |
| `date` | date | One entry per day |
| `weight_kg` | numeric | Required |
| `body_fat_pct` | numeric | Optional |
| `notes` | text | Optional |
| `created_at` | timestamptz | Default now |

Unique constraint on `(user_id, date)` so a same-day re-entry upserts cleanly. Row-level security restricts rows to their owner, matching the existing tables.

New table `profiles` holds near-static values that the calculator currently demands on every visit: `user_id`, `height_cm`, `birth_date`, `sex`, `unit_preference`.

### Service

`src/services/bodyMetricsService.ts` mirrors the existing local-first pattern exactly:

- AsyncStorage is the source of truth for reads.
- Writes go to AsyncStorage, then `upsert` to Supabase.
- Failed writes go into the existing offline queue.
- `hydrateFromSupabase(userId)` pulls remote rows and merges them by id, called on login alongside the workout and nutrition hydration already wired into `app/_layout.tsx`.

No new sync architecture is introduced.

### Entry UX

A "Log weight" action appears in Progress and in Home's quick-log row. It opens a sheet with a number pad, the date defaulting to today, and the last recorded value pre-filled so a 0.3kg change takes two taps rather than a full retype. A kg/lb toggle reads from the profile preference.

### Calculator migration

`calculators.tsx` stops being stateless: weight prefills from the latest logged entry, height from the profile, and age derives from birth date. Manual override is retained for what-if math, but the screen no longer requires three fields before showing anything.

## Component library

New directory `src/components/ui/`:

| Component | Responsibility |
|---|---|
| `Screen` | Safe-area wrapper, page padding, scroll, pull-to-refresh |
| `Card` | Three elevation levels |
| `StatTile` | Value, label, optional delta and sparkline |
| `SectionHeader` | Uppercase label with an optional trailing action |
| `Chip` | Selectable pill, used by mode/goal/range selectors |
| `Button` | Primary, secondary, and ghost variants |
| `EmptyState` | Icon, message, and the action that resolves it |
| `Sheet` | Bottom sheet used by weight entry and meal entry |

New directory `src/components/charts/`:

| Component | Responsibility |
|---|---|
| `Chart` | Axes, gridlines, tooltip layer, drag handling |
| `LineChart` | Single and multi-series lines, emphasis mode |
| `BarChart` | Bars with an optional target line |
| `Meter` | Banded meter with a value marker |
| `Sparkline` | Bare inline trend line for stat tiles |

Each component takes a small explicit prop interface and can be understood without reading its consumers.

## Screen-level changes

**Home** — KPI row, a weight trend sparkline card, today's progress ring, and quick actions. Fills the empty space currently below the fold.

**Progress** — gains the most: weight chart, BMI meter, PR list restyled as ranked cards with progression sparklines, and calculators reachable as a chip.

**Nutrition** — a date strip replaces the `‹ ›` arrows so the week is visible at a glance; the macro card takes the validated colors.

**Workout** — day cards show exercise count, muscle groups, and a last-completed badge instead of only a name and a chevron.

**All screens** — real empty states with an icon, a sentence, and the resolving action; skeleton loaders replacing the current flash of zeros.

## Accessibility

- Every chart is paired with an accessible text summary of its data.
- Tap targets are at least 44px.
- Icon-only buttons carry `accessibilityLabel`.
- Series identity is never conveyed by color alone — direct labels or legends accompany every multi-series chart.
- Color choices are validated against the actual render surface rather than eyeballed.

## Out of scope

- The web app in `fitness-app/` is unchanged.
- No Expo SDK upgrade; the app stays on SDK 54.
- `jest-expo` remains at 53.x pending a separate test-tooling update.
- No new runtime dependencies beyond what is already installed.

## Testing

- Component tests for each primitive using the existing `@testing-library/react-native` setup.
- Pure-function tests for BMI, chart scale, and axis-tick computation.
- Service tests for `bodyMetricsService` covering local write, remote upsert, offline queue on failure, and hydration merge.
- Manual verification on the Android emulator for each migrated screen.
