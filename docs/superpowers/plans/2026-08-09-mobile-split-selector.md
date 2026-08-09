# Mobile Split-Selector Screen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a split-selector screen to mobile-app (Expo Router + NativeWind) so users can browse and apply a workout split, and wire the existing Workout tab (day list + day screen) to actually respect the applied split — porting fitness-app's Programs.jsx/Workout.jsx behavior to mobile.

**Architecture:** One new AsyncStorage-backed hook (`useWorkoutSplit`, same shape as the existing `useWorkoutMode`), one new screen (`programs.tsx`), and two existing screens (`workout/index.tsx`, `workout/[day].tsx`) updated to read from the hook instead of always assuming `full_body`.

**Tech Stack:** Expo Router, React Native, NativeWind (Tailwind classes via `className`), TypeScript (`strict: true`), AsyncStorage. No test runner exists in this project (verified: no `__tests__` dir, no test script in `package.json`) — verification is `npx tsc --noEmit` plus manual code-trace review.

## Global Constraints
- `mobile-app` only — no changes to `fitness-app` (web).
- `strict: true` TypeScript — do not introduce *new* `tsc --noEmit` errors. The project already has 4 pre-existing errors in unrelated files (`workout/index.tsx` two implicit-any index errors, `_layout.tsx` global.css import, `exportService.ts` documentDirectory) — leave those as-is, don't fix or touch them as part of this work.
- `SPLIT_META`/`SPLIT_DATA` are plain JS objects (from `src/data/splits.js`, untyped). TypeScript infers a literal-keyed object type from them, so indexing with a general `string` variable causes the same "no index signature" error already seen elsewhere in this codebase. Avoid *adding* new instances of that error by casting to `Record<string, any>` at the point of dynamic-key access (shown in each step below) — don't index directly with an untyped `string`.
- Follow the existing file's component conventions exactly (functional components, `SafeAreaView` wrapper, NativeWind `className`, no external state libraries).

---

### Task 1: `useWorkoutSplit` hook

**Files:**
- Create: `mobile-app/src/hooks/useWorkoutSplit.ts`

**Interfaces:**
- Produces: `useWorkoutSplit(): { split: string, applySplit: (newSplit: string) => Promise<void> }` — consumed by Task 2, 3, 4.

- [ ] **Step 1: Write the hook**

Create `mobile-app/src/hooks/useWorkoutSplit.ts`:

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

This is an exact structural match of the existing `mobile-app/src/hooks/useWorkoutMode.ts` — same pattern, different AsyncStorage key and data source.

- [ ] **Step 2: Verify with tsc**

Run (from `mobile-app/`): `npx tsc --noEmit`
Expected: same 4 pre-existing errors as before this change, nothing new (this file has no dynamic-string indexing, so it introduces zero new errors).

- [ ] **Step 3: Commit**

```bash
git add mobile-app/src/hooks/useWorkoutSplit.ts
git commit -m "feat(mobile): add useWorkoutSplit hook"
```

---

### Task 2: `programs.tsx` split-selector screen

**Files:**
- Create: `mobile-app/app/(tabs)/workout/programs.tsx`

**Interfaces:**
- Consumes: `useWorkoutSplit()` from Task 1; `SPLITS`, `SPLIT_META`, `isSplitRestDay` from `mobile-app/src/data/splits.js`.

- [ ] **Step 1: Write the screen**

Create `mobile-app/app/(tabs)/workout/programs.tsx`:

```tsx
import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { useWorkoutSplit } from '../../../src/hooks/useWorkoutSplit'
import { SPLITS, SPLIT_META, isSplitRestDay } from '../../../src/data/splits'

const SPLIT_ORDER = [
  SPLITS.FULL_BODY, SPLITS.MUSCLEWIKI, SPLITS.PPL, SPLITS.UPPER_LOWER,
  SPLITS.BRO_SPLIT, SPLITS.ARNOLD, SPLITS.RECOVERY, SPLITS.CARDIO,
  SPLITS.YOGA, SPLITS.REST_DAY,
]

const WEEK_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const META = SPLIT_META as Record<string, any>

export default function ProgramsScreen() {
  const { split: activeSplit, applySplit } = useWorkoutSplit()
  const [selSplit, setSelSplit] = useState(activeSplit)
  const [applied, setApplied] = useState(false)

  const meta = META[selSplit]
  const isDirty = selSplit !== activeSplit

  async function handleApply() {
    await applySplit(selSplit)
    setApplied(true)
    setTimeout(() => setApplied(false), 2000)
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <TouchableOpacity onPress={() => router.back()} className="mb-2">
          <Text className="text-soft font-body">← Back</Text>
        </TouchableOpacity>
        <Text className="text-text font-display text-2xl mb-4">Training Split</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {SPLIT_ORDER.map(key => {
              const m = META[key]
              const isActive = selSplit === key
              return (
                <TouchableOpacity key={key} onPress={() => setSelSplit(key)}
                  className={`px-4 py-2 rounded-full border ${isActive ? 'bg-primary border-primary' : 'border-border'}`}>
                  <Text className={isActive ? 'text-bg font-display text-sm' : 'text-soft font-body text-sm'}>
                    {m.icon} {m.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </ScrollView>

        <View className="bg-card border border-border rounded-xl p-4 mb-4">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-text font-display text-base">{meta.icon} {meta.label}</Text>
            <Text className="text-muted font-body text-xs">{meta.frequency}</Text>
          </View>
          <Text className="text-soft font-body text-xs leading-5 mb-3">{meta.description}</Text>
          {WEEK_DAYS.map(day => {
            const isRest = isSplitRestDay(selSplit, day)
            return (
              <View key={day} className="flex-row items-baseline gap-2 mb-1">
                <Text className="text-muted font-mono text-xs w-8 capitalize">{day.slice(0, 3)}</Text>
                <Text className={`font-body text-xs flex-1 ${isRest ? 'text-muted italic' : 'text-soft'}`}>
                  {meta.dayLabels[day]}
                </Text>
              </View>
            )
          })}
        </View>

        <TouchableOpacity onPress={handleApply} disabled={!isDirty && !applied}
          className={`py-4 rounded-xl items-center ${applied ? 'bg-card border border-primary' : isDirty ? 'bg-primary' : 'bg-card'}`}>
          <Text className={`font-display text-sm ${applied ? 'text-primary' : isDirty ? 'text-bg' : 'text-muted'}`}>
            {applied ? '✓ Split Applied' : isDirty ? 'Apply Split' : 'No Changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
```

- [ ] **Step 2: Verify with tsc**

Run (from `mobile-app/`): `npx tsc --noEmit`
Expected: same 4 pre-existing errors, nothing new. The `META`/`isSplitRestDay(selSplit, day)` calls use `Record<string, any>` casts and the already-untyped `isSplitRestDay(split: any, day: any)` function (from plain-JS `splits.js`), so no new index-signature errors.

- [ ] **Step 3: Commit**

```bash
git add "mobile-app/app/(tabs)/workout/programs.tsx"
git commit -m "feat(mobile): add split-selector screen"
```

---

### Task 3: Wire `workout/index.tsx` to the active split

**Files:**
- Modify: `mobile-app/app/(tabs)/workout/index.tsx`

**Interfaces:**
- Consumes: `useWorkoutSplit()` from Task 1; `SPLITS`, `SPLIT_META`, `isSplitRestDay` from `splits.js`.

- [ ] **Step 1: Add imports and the split hook**

Find (top of file):

```tsx
import { WORKOUT_MODES, MODE_LABELS } from '../../../src/data/programs'
import { GOALS, GOAL_META } from '../../../src/data/variations'
import { DAY_ORDER, DAY_LABELS } from '../../../src/data/workouts'

const DAYS = [...DAY_ORDER, 'sunday']
```

Replace with:

```tsx
import { WORKOUT_MODES, MODE_LABELS } from '../../../src/data/programs'
import { GOALS, GOAL_META } from '../../../src/data/variations'
import { DAY_LABELS } from '../../../src/data/workouts'
import { SPLITS, SPLIT_META, isSplitRestDay } from '../../../src/data/splits'
import { useWorkoutSplit } from '../../../src/hooks/useWorkoutSplit'

const WEEK_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const META = SPLIT_META as Record<string, any>
```

(`DAY_ORDER` and the old `DAYS` const are removed — `WEEK_DAYS` replaces both, covering every split including `full_body`.)

- [ ] **Step 2: Call the hook**

Find:

```tsx
export default function WorkoutScreen() {
  const { mode, applyMode } = useWorkoutMode()
  const { goal, setGoal, weekIndex, modifier } = useWorkoutPlan()
```

Replace with:

```tsx
export default function WorkoutScreen() {
  const { mode, applyMode } = useWorkoutMode()
  const { goal, setGoal, weekIndex, modifier } = useWorkoutPlan()
  const { split } = useWorkoutSplit()
```

- [ ] **Step 3: Replace the day-list rendering**

Find:

```tsx
        {/* Day buttons */}
        <Text className="text-soft font-body text-xs uppercase mb-2">Days</Text>
        {DAYS.map(day => (
          <TouchableOpacity key={day} onPress={() => router.push(`/(tabs)/workout/${day}` as any)}
            className="bg-card border border-border rounded-xl p-4 mb-2 flex-row justify-between items-center">
            <View>
              <Text className="text-text font-display text-sm capitalize">{day}</Text>
              {DAY_LABELS[day as keyof typeof DAY_LABELS] && (
                <Text className="text-soft font-body text-xs">{DAY_LABELS[day as keyof typeof DAY_LABELS]}</Text>
              )}
              {day === 'sunday' && <Text className="text-soft font-body text-xs">Rest Day</Text>}
            </View>
            <Text className="text-muted font-body text-lg">›</Text>
          </TouchableOpacity>
        ))}
```

Replace with:

```tsx
        {/* Day buttons */}
        <Text className="text-soft font-body text-xs uppercase mb-2">
          Days · {META[split]?.label ?? 'Full Body'}
        </Text>
        {WEEK_DAYS.map(day => {
          const label = split === SPLITS.FULL_BODY
            ? DAY_LABELS[day as keyof typeof DAY_LABELS]
            : META[split]?.dayLabels?.[day]
          const isRest = isSplitRestDay(split, day)
          return (
            <TouchableOpacity key={day} onPress={() => router.push(`/(tabs)/workout/${day}` as any)}
              className="bg-card border border-border rounded-xl p-4 mb-2 flex-row justify-between items-center">
              <View>
                <Text className="text-text font-display text-sm capitalize">{day}</Text>
                {label && (
                  <Text className={`font-body text-xs ${isRest ? 'text-muted italic' : 'text-soft'}`}>{label}</Text>
                )}
              </View>
              <Text className="text-muted font-body text-lg">›</Text>
            </TouchableOpacity>
          )
        })}
```

- [ ] **Step 4: Add the Programs button**

Find:

```tsx
        {/* Sub-screen links */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
          <TouchableOpacity onPress={() => router.push('/(tabs)/workout/week-plan' as any)}
            className="flex-1 bg-card border border-border rounded-xl py-3 items-center">
            <Text className="text-text font-display text-sm">📅 Week Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(tabs)/workout/exercise-library' as any)}
            className="flex-1 bg-card border border-border rounded-xl py-3 items-center">
            <Text className="text-text font-display text-sm">📚 Library</Text>
          </TouchableOpacity>
        </View>
```

Replace with:

```tsx
        {/* Sub-screen links */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
          <TouchableOpacity onPress={() => router.push('/(tabs)/workout/programs' as any)}
            className="flex-1 bg-card border border-border rounded-xl py-3 items-center">
            <Text className="text-text font-display text-sm">🏋️ Programs</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(tabs)/workout/week-plan' as any)}
            className="flex-1 bg-card border border-border rounded-xl py-3 items-center">
            <Text className="text-text font-display text-sm">📅 Week Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(tabs)/workout/exercise-library' as any)}
            className="flex-1 bg-card border border-border rounded-xl py-3 items-center">
            <Text className="text-text font-display text-sm">📚 Library</Text>
          </TouchableOpacity>
        </View>
```

- [ ] **Step 5: Verify with tsc**

Run (from `mobile-app/`): `npx tsc --noEmit`
Expected: same 4 pre-existing errors, nothing new.

- [ ] **Step 6: Commit**

```bash
git add "mobile-app/app/(tabs)/workout/index.tsx"
git commit -m "feat(mobile): wire workout tab day list to the active split"
```

---

### Task 4: Wire `[day].tsx` to the active split

**Files:**
- Modify: `mobile-app/app/(tabs)/workout/[day].tsx`

**Interfaces:**
- Consumes: `useWorkoutSplit()` from Task 1; `SPLITS`, `SPLIT_DATA`, `isSplitRestDay` from `splits.js`.

- [ ] **Step 1: Update imports**

Find:

```tsx
import { useWorkoutMode } from '../../../src/hooks/useWorkoutMode'
import ExerciseCard from '../../../src/components/ExerciseCard'
import SetLogger from '../../../src/components/SetLogger'
import RestTimer from '../../../src/components/RestTimer'
import { WORKOUT_DATA, DAY_LABELS, isRestDay } from '../../../src/data/workouts'
```

Replace with:

```tsx
import { useWorkoutMode } from '../../../src/hooks/useWorkoutMode'
import { useWorkoutSplit } from '../../../src/hooks/useWorkoutSplit'
import ExerciseCard from '../../../src/components/ExerciseCard'
import SetLogger from '../../../src/components/SetLogger'
import RestTimer from '../../../src/components/RestTimer'
import { WORKOUT_DATA, DAY_LABELS } from '../../../src/data/workouts'
import { SPLITS, SPLIT_DATA, isSplitRestDay } from '../../../src/data/splits'

const SPLIT_DATA_ANY = SPLIT_DATA as Record<string, any>
```

(`isRestDay` is dropped from this import — `workouts.js` keeps exporting it unchanged for other consumers, it's just no longer used here.)

- [ ] **Step 2: Call the hook and branch on split**

Find:

```tsx
  const { day } = useLocalSearchParams<{ day: string }>()
  const { mode } = useWorkoutMode()
  const { session, logs, recordSet, editSet, getLastSet } = useWorkout(day, 'gym')
  const { newPR, checkAndSavePR } = useProgress()

  const [lastSets, setLastSets]         = useState<Record<string, any>>({})
  const [setLoggerState, setSetLoggerState] = useState<SetLoggerState>(null)
  const [restSeconds, setRestSeconds]   = useState<number | null>(null)
  const [showRest, setShowRest]         = useState(false)

  // Determine which exercises to show based on mode
  const dayData = WORKOUT_DATA[day as keyof typeof WORKOUT_DATA]
  const isRest  = !dayData || isRestDay(day)
```

Replace with:

```tsx
  const { day } = useLocalSearchParams<{ day: string }>()
  const { mode } = useWorkoutMode()
  const { split } = useWorkoutSplit()
  const { session, logs, recordSet, editSet, getLastSet } = useWorkout(day, 'gym')
  const { newPR, checkAndSavePR } = useProgress()

  const [lastSets, setLastSets]         = useState<Record<string, any>>({})
  const [setLoggerState, setSetLoggerState] = useState<SetLoggerState>(null)
  const [restSeconds, setRestSeconds]   = useState<number | null>(null)
  const [showRest, setShowRest]         = useState(false)

  // Determine which exercises to show based on mode + active split
  const dayData = split === SPLITS.FULL_BODY
    ? WORKOUT_DATA[day as keyof typeof WORKOUT_DATA]
    : SPLIT_DATA_ANY[split]?.[day as string]
  const isRest  = !dayData || isSplitRestDay(split, day)
```

- [ ] **Step 3: Add `split` to the last-sets effect dependency array**

Find:

```tsx
  }, [session, day, mode])
```

Replace with:

```tsx
  }, [session, day, mode, split])
```

(Without this, switching splits while already on a day screen wouldn't refresh `lastSets` for the new exercise list — same reasoning as the existing `mode` dependency.)

- [ ] **Step 4: Verify with tsc**

Run (from `mobile-app/`): `npx tsc --noEmit`
Expected: same 4 pre-existing errors, nothing new (`SPLIT_DATA_ANY[split]?.[day as string]` avoids the index-signature error via the `Record<string, any>` cast).

- [ ] **Step 5: Manual verification (no simulator available this session — for you to run)**

```bash
cd mobile-app
npx expo start
```

In Expo Go / simulator:
1. Open Workout tab → tap "🏋️ Programs" → confirm it opens, shows pills for all 10 splits, MuscleWiki 5-Day included.
2. Tap MuscleWiki 5-Day pill → confirm detail card shows its description and Mon/Sun as muted "Rest Day", Tue-Sat with real day labels.
3. Tap "Apply Split" → confirm button shows "✓ Split Applied".
4. Go back to Workout tab → confirm the day list now shows MuscleWiki's day labels, Monday/Sunday marked as rest.
5. Tap Tuesday → confirm it shows the MuscleWiki Tuesday exercises (Barbell Bench Press, Landmine Thruster, etc), not the old full_body Tuesday.
6. Tap Monday → confirm it shows the "Rest Day" screen, not an exercise list.
7. Switch back to Full Body split in Programs, confirm Workout tab and day screens revert to the original behavior — no regression.

- [ ] **Step 6: Commit**

```bash
git add "mobile-app/app/(tabs)/workout/[day].tsx"
git commit -m "feat(mobile): wire day screen to the active split"
```
