# Mobile Split-Selector Screen — Design

## Goal

Port the fitness-app web split-selector (Programs.jsx) to mobile-app so
choosing a workout split (Full Body, MuscleWiki 5-Day, PPL, Upper/Lower,
Bro Split, Arnold, Recovery, Cardio, Yoga, Rest Day) actually changes what
the Workout tab shows and what `[day].tsx` lets you log — not just a
picker UI with no effect.

## Current state (mobile-app)

- `src/data/splits.js` (SPLITS, SPLIT_META, SPLIT_DATA, `isSplitRestDay`) was
  synced from fitness-app in the prior session but has **zero consuming
  screens** — dead data.
- `app/(tabs)/workout/index.tsx` hardcodes its day list from `DAY_ORDER` /
  `DAY_LABELS` (both from `workouts.js`, i.e. always the `full_body` split),
  with `sunday` hardcoded as the only rest day.
- `app/(tabs)/workout/[day].tsx` always reads `WORKOUT_DATA[day]` and treats
  `isRestDay(day)` (imported from `workouts.js`, `day === 'sunday'`) as the
  only rest check — never looks at any split.
- There is no persisted "active split" state anywhere in mobile-app.

## Design

### 1. `src/hooks/useWorkoutSplit.ts` (new)

Same shape as the existing `useWorkoutMode.ts` hook (AsyncStorage-backed):

```ts
import { useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SPLITS } from '../data/splits'

export function useWorkoutSplit() {
  const [split, setSplit] = useState<string>(SPLITS.FULL_BODY)

  useEffect(() => {
    AsyncStorage.getItem('workoutSplit').then(v => { if (v) setSplit(v) })
  }, [])

  async function applySplit(newSplit: string) {
    await AsyncStorage.setItem('workoutSplit', newSplit)
    setSplit(newSplit)
  }

  return { split, applySplit }
}
```

### 2. `app/(tabs)/workout/programs.tsx` (new screen)

- Header: "Training Split"
- Horizontal scroll of pills, one per split in a local `SPLIT_ORDER` array
  defined inside `programs.tsx` itself (matching fitness-app's
  `Programs.jsx`, where this ordering is a page-local const, not part of
  the shared `splits.js` data module): `full_body` first, then
  `musclewiki_5day`, `ppl`, `upper_lower`, `bro_split`, `arnold`,
  `recovery`, `cardio_only`, `yoga`, `rest_day`.
  Tapping a pill updates local `selSplit` state only (preview, not applied
  yet) — same "preview then commit" pattern as the web version.
- Detail card for `selSplit`: icon + label + frequency, description text,
  and a 7-row Mon–Sun list showing `SPLIT_META[selSplit].dayLabels[day]`,
  each row muted/italic when `isSplitRestDay(selSplit, day)` is true.
- "Apply Split" button (disabled/grey when `selSplit === activeSplit` from
  the hook) calls `applySplit(selSplit)` and shows a brief confirmation,
  matching the web Apply-button pattern.
- Reachable from `workout/index.tsx` via a new button next to the existing
  "📅 Week Plan" / "📚 Library" row.

### 3. `app/(tabs)/workout/index.tsx` (modify)

- Import `useWorkoutSplit`, `SPLIT_META`, `SPLIT_DATA`, `isSplitRestDay`
  from `../../../src/data/splits` and `../../../src/hooks/useWorkoutSplit`.
- Replace the hardcoded `DAYS = [...DAY_ORDER, 'sunday']` /
  `DAY_LABELS[day]` day-list rendering with: iterate all 7 days
  (`monday`..`sunday`), label from `split === SPLITS.FULL_BODY ?
  DAY_LABELS[day] : SPLIT_META[split].dayLabels[day]`, rest styling from
  `isSplitRestDay(split, day)` instead of `day === 'sunday'`.
- Add a "🏋️ Programs" button in the sub-screen links row that routes to
  `/(tabs)/workout/programs`.

### 4. `app/(tabs)/workout/[day].tsx` (modify)

- Import `SPLITS`, `SPLIT_DATA`, `isSplitRestDay` from `../../../src/data/splits`
  and `useWorkoutSplit` from the new hook (replacing the ad-hoc
  `AsyncStorage`-free read it currently has none of — it reads mode from
  `useWorkoutMode` already, split needs the same treatment).
- `dayData` becomes: `split === SPLITS.FULL_BODY ? WORKOUT_DATA[day] :
  SPLIT_DATA[split]?.[day]`.
- `isRest` becomes: `!dayData || isSplitRestDay(split, day)` (replacing the
  `isRestDay` import from `workouts.js`, which stays exported/unchanged for
  any other consumer but is no longer used here).

## Error handling

- If `SPLIT_DATA[split]` is missing a day (shouldn't happen — all splits
  define all 7 days, verified by fitness-app's `splits.test.js`), `?.`
  optional chaining falls through to `undefined`, and the existing
  `dayData?.gym ?? []` / `dayData?.cali ?? []` fallbacks already handle that
  the same way both files already do it for `WORKOUT_DATA`.
- AsyncStorage read failures on mount: same as `useWorkoutMode` today (no
  explicit catch — errors bubble to the promise and are silently ignored,
  leaving the `useState` default). Not changing this behavior; it matches
  existing app conventions and isn't part of this feature's scope.

## Testing

mobile-app has no test runner configured (no `__tests__`, no test script in
`package.json`). Verification for this feature is: `npx tsc --noEmit` (catch
type errors) plus manual code review of the data-flow — same as the color
fix in the prior session. No simulator/device is connected this session, so
no visual/interaction testing is possible; flagging this up front rather
than claiming it was done.

## Out of scope

- No changes to `useWorkoutMode`, `useWorkoutPlan`, nutrition, or progress
  screens.
- No changes to fitness-app (web) — this is mobile-only.
- Not building goal/week-cycle selection for mobile (web's Programs.jsx has
  this; mobile's `workout/index.tsx` already has its own Goal selector
  wired to `useWorkoutPlan`, untouched here).
